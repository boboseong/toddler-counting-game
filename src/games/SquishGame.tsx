import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  isSpeaking,
  playBubble,
  playDing,
  playDrip,
  playErase,
  playHiccup,
  playJoin,
  playPlate,
  playPop,
  playPour,
  playSlosh,
  playSlurp,
  playSneeze,
  playSquish,
  playTap,
  playTrumpet,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { saidBy } from "../lib/voices";
import {
  HINT_WAIT_MS,
  NUM_COLORS,
  SQUISH_PAIR,
  counterPhrase,
  pick,
  randomInt,
  randomIntExcept,
  randomShortPraise,
  shuffle,
  squishChoices,
  squishLevel,
  squishMost,
  squishTop,
  type SquishLevel,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { CupIcon, JellyArt, SquishScene, SquishStage, squishLayout } from "../art/squish";
import type { Mood } from "../art/types";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 말랑말랑 코끼리 (보존: 모양이 바뀌어도 양은 그대로).
 * 속이 비치는 젤리 코끼리가 코로 물을 쭉쭉 마신다. 배 속의 물이 보인다. 코끼리를 꾹 누르면 길쭉해지거나 납작해져서
 * 물이 높아지거나 낮아진다. "배 속에 물이 몇 컵 있을까?" 하고 묻고, 고른 수만큼 컵을 놓아 코로 도로 따라 본다.
 * - 고른 수가 맞으면 컵이 딱 맞게 찬다: "꾹 눌러도 그대로 세 컵!"
 * - 다르면 틀렸다고 하지 않는다. 컵이 모자라면 배 속에 물이 남고, 많으면 빈 컵이 남는다.
 *   빛나는 빈 컵을 눌러 채우거나 치우면 진짜 수가 된다
 * - 코끼리는 언제든 꾹꾹 누를 수 있다 (누른 채 위아래로 끌면 손가락을 따라 늘어난다). 놀이를 멈추거나 틀린 것이 되지 않는다
 * - 화면의 파란 넓이는 어떤 모양이든 정확히 컵에 든 물의 넓이와 같다 (lib/squish)
 * - 말하는 동안에도 누를 수 있다. 기다리게 하는 잠금은 없다
 * - 코끼리가 둘이면 똑같이(또는 다르게) 마신 뒤에 하나는 길쭉, 하나는 납작해지고, 누가 더 많이 마셨는지 고른다
 * 같이 하는 판(어려워한 다음 판)은 물을 한 컵씩 나눠 세어 보여 주고 맞는 카드가 빛난다. 다른 카드는 눌러도 아무 일 없다.
 */

interface Round {
  id: number;
  lv: SquishLevel;
  plan: RoundPlan;
  /** 코끼리마다 처음에 마시는 컵 수 */
  cups: number[];
  /** 그 뒤에 늘거나 주는 컵 수 */
  change: 1 | 0 | -1;
  /** 처음 누르면 길쭉해지는지(1) 납작해지는지(-1) · 둘이면 길쭉해지는 쪽 */
  first: 1 | -1;
  tall: number;
  jellies: number[];
  /** 컵마다의 물 색 */
  waters: number[];
  /** 숫자 보기 (둘이면 0 왼쪽 · 1 똑같이 · 2 오른쪽) */
  choices: number[];
  answer: number;
}

/**
 * drink 물 마시기 · squish 꾹 누르기 · change 한 컵 늘거나 주는 중 · ask 고르기 · pour 따라 보기 ·
 * few 물이 남아서 빈 컵을 채우기 · many 빈 컵이 남아서 치우기 · again 둘을 견주고 다시 고르기 · win
 */
type Phase = "drink" | "squish" | "change" | "ask" | "pour" | "few" | "many" | "again" | "win";

interface Cup {
  i: number;
  ele: number;
  state: "full" | "queued" | "empty" | "filled";
}

/** 코끝이 컵에 닿는 시간 · 한 컵을 마시는 시간 · 따르는 시간 (따른 물이 코를 지나 컵에 다 차기까지는 조금 더) */
const REACH_MS = 190;
const SIP_MS = 400;
const POUR_MS = 330;
const TAIL_MS = 140;
/** 아무것도 안 누르면 코끼리가 먼저 움직인다: 물컵 · 꾹 누르기 · 빈 컵 */
const NUDGE_MS = 5500;
const SELF_SQUISH_MS = 4500;
const FIX_MS = 5000;
/** 물을 한 컵씩 짚어 셀 때의 한 박자 */
const BAND_MS = 640;
const MAX_HINTS = 2;
/** 다 맞히고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;
/** 둘일 때 고르는 카드 */
const LEFT = 0;
const SAME = 1;
const RIGHT = 2;

/** 젤리 색(JELLIES)과 같은 물 색(WATERS): 노랑 · 보라 · 초록 */
const SAME_WATER = [2, 5, 4];

/** 앞 판(prev)과 컵 수 · 모양 · 색이 겹치지 않게 다음 판을 만든다 */
function makeRound(level: number, plan: RoundPlan, prev: Round | null): Round {
  const id = prev ? prev.id + 1 : 0;
  const lv = squishLevel(level);
  const first: 1 | -1 = prev?.first === 1 ? -1 : 1;
  if (lv.friends === 2) {
    const n = randomIntExcept(lv.min, lv.max, prev?.cups[0]);
    let cups = [n, n];
    if (Math.random() >= lv.same) {
      const other = n === lv.max ? n - 1 : n === lv.min ? n + 1 : n + pick([1, -1]);
      cups = shuffle([n, other]);
    }
    const [a, b] = cups;
    // 다르게 마신 판에서 lure 면 적게 마신 쪽이 길쭉해져서 더 많아 보인다
    const tall = a !== b && lv.lure ? (a < b ? 0 : 1) : randomInt(0, 1);
    return {
      id,
      lv,
      plan,
      cups,
      change: 0,
      first,
      tall,
      jellies: [0, 1],
      waters: Array.from({ length: a + b }, () => 0),
      choices: [LEFT, SAME, RIGHT],
      answer: a === b ? SAME : a > b ? LEFT : RIGHT,
    };
  }
  // 놀이에 들어와 첫 판은 두 컵부터 (한 컵이면 무슨 놀이인지 보이기 전에 끝난다)
  const n = randomIntExcept(prev ? lv.min : Math.max(2, lv.min), lv.max, prev?.cups[0]);
  const change = lv.change ? pick([1, -1] as const) : 0;
  const total = n + change;
  const jelly = prev ? pick([0, 1, 2], prev.jellies[0]) : 0;
  return {
    id,
    lv,
    plan,
    cups: [n],
    change,
    first,
    tall: 0,
    jellies: [jelly],
    // 몸과 같은 색 물은 잘 안 보이니 뺀다
    waters: lv.colors
      ? shuffle([1, 2, 3, 4, 5].filter((w) => w !== SAME_WATER[jelly])).slice(0, n)
      : Array.from({ length: n }, () => 0),
    choices: squishChoices(total, lv, first > 0, n),
    answer: total,
  };
}

export default function SquishGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;

  const [round, setRound] = useState<Round>(() => makeRound(level, plan(), null));
  const roundRef = useRef(round);
  roundRef.current = round;
  const [phase, setPhaseState] = useState<Phase>("drink");
  const phaseRef = useRef<Phase>("drink");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  /** 보이는 카드 · 고른 카드 · 빛나는 카드 */
  const [cards, setCards] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [glow, setGlow] = useState(false);
  /** 손가락이 가리키는 곳 (무대 안의 자리) */
  const [finger, setFinger] = useState<{ x: number; y: number } | null>(null);
  const [moods, setMoods] = useState<Mood[]>(["idle", "idle"]);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const stageRef = useRef<SquishStage | null>(null);
  if (!stageRef.current) stageRef.current = new SquishStage();
  const st = stageRef.current;

  const [chickMood, flashChick] = useMood(phase === "win" ? "cheer" : phase === "ask" ? "talk" : "idle");

  /* ----- 식탁 위의 컵 · 코끼리의 모양 · 배 속의 물 (화면은 stage 가 그린다) ----- */

  const table = useRef<Cup[]>([]);
  const nextCup = useRef(0);
  const queue = useRef<Cup[]>([]);
  const busy = useRef(false);
  const sips = useRef(0);
  const shape = useRef<number[]>([0, 0]);
  const squished = useRef(false);
  const inside = useRef<number[]>([0, 0]);
  const hints = useRef(0);
  const wrongPick = useRef(false);
  /** 앞 판의 코끼리 수 (둘째 코끼리는 처음 나올 때만 옆에서 들어온다) */
  const lastFriends = useRef<number>(0);
  /** 지금 채울 빈 컵 (few) */
  const waiting = useRef<Cup | null>(null);
  const idleTimer = useRef<number | null>(null);
  const nudgeTimer = useRef<number | null>(null);
  const moodTimer = useRef<(number | null)[]>([null, null]);
  const bandGen = useRef(0);
  const drag = useRef<{ id: number; ele: number; y: number; from: number; moved: boolean } | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  const friends = round.lv.friends;
  const eles = Array.from({ length: friends }, (_, i) => i);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  const layout = useMemo(
    () => (ready ? squishLayout(box.w, box.h, round.lv.friends, squishMost(round.lv), squishTop(round.lv)) : null),
    [ready, box.w, box.h, round.lv],
  );

  /** 컵 하나를 식탁에 올린다 (그림은 열두 개를 돌려 쓴다) */
  const addCup = (ele: number, state: Cup["state"]): Cup => {
    const used = new Set(table.current.map((c) => c.i));
    let i = nextCup.current;
    while (used.has(i % 12)) i += 1;
    nextCup.current = (i + 1) % 12;
    const cup: Cup = { i: i % 12, ele, state };
    table.current.push(cup);
    return cup;
  };

  const mine = (ele: number) => table.current.filter((c) => c.ele === ele);

  /** 표정을 잠깐 바꾼다 (ms 가 없으면 계속) */
  const face = (ele: number, mood: Mood, ms?: number) => {
    const t = moodTimer.current[ele];
    if (t) window.clearTimeout(t);
    moodTimer.current[ele] = null;
    setMoods((m) => m.map((x, i) => (i === ele ? mood : x)));
    if (ms) moodTimer.current[ele] = after(ms, () => setMoods((m) => m.map((x, i) => (i === ele ? "idle" : x))));
  };

  /** 화면의 요소를 무대 안의 자리로 */
  const spotOf = (el: Element | null | undefined): { x: number; y: number } | null => {
    const a = areaRef.current?.getBoundingClientRect();
    const b = el?.getBoundingClientRect();
    return a && b ? { x: b.left + b.width / 2 - a.left, y: b.bottom - a.top } : null;
  };

  /** 무대 안의 자리에서 조각이 터진다 */
  const burst = (x: number, y: number, kind: Parameters<typeof fx.burst>[2], count: number) => {
    const a = areaRef.current?.getBoundingClientRect();
    if (a) fx.burst(a.left + x, a.top + y, kind, { count });
  };

  const cupMid = (c: Cup) => {
    const s = st.cups[c.i];
    return { x: s.x, y: s.y - (st.layout?.c ?? 40) * 0.7 };
  };

  /** 말이 끝난 뒤에 (적어도 minMs 뒤, 길어도 minMs + 4초 뒤) */
  const whenQuiet = (minMs: number, fn: () => void) => {
    const deadline = performance.now() + minMs + 4000;
    const tick = (ms: number) => after(ms, () => (isSpeaking() && performance.now() < deadline ? tick(100) : fn()));
    tick(minMs);
  };

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };
  const clearNudge = () => {
    if (nudgeTimer.current) window.clearTimeout(nudgeTimer.current);
    nudgeTimer.current = null;
  };
  const nudge = (ms: number, fn: () => void) => {
    clearNudge();
    nudgeTimer.current = after(ms, () => {
      nudgeTimer.current = null;
      fn();
    });
  };

  /* ---------- 판 시작 ---------- */

  useEffect(() => {
    const l = st.layout;
    if (!layout || !l) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided, r.lv.friends === 1 ? r.answer : undefined);
    prefetchSpeech([
      ...[1, 2, 3, 4, 5].map((n) => P.count(n)),
      P.squishPress,
      P.squishTall,
      P.squishFlat,
      r.lv.friends === 2 ? P.squishWho : P.squishAsk,
      winLine(r),
      P.squishLeft,
      P.squishDry,
    ]);
    table.current = [];
    queue.current = [];
    busy.current = false;
    sips.current = 0;
    shape.current = [0, 0];
    squished.current = false;
    inside.current = [0, 0];
    hints.current = 0;
    wrongPick.current = false;
    waiting.current = null;
    st.clearFlows();
    for (let i = 0; i < 12; i++) st.dropCup(i);
    setPhase("drink");
    setMoods(["idle", "idle"]);
    // 첫 판에는 코끼리가 옆에서 들어오고, 다음 판부터는 그 자리에서 원래 모양으로 돌아온다 (색이 뿅 바뀐다)
    r.cups.forEach((_, i) => {
      const side = i === 0 ? -1 : 1;
      const fresh = r.id === 0 || (i === 1 && lastFriends.current === 1);
      st.enter(i, fresh ? side * (l.w * 0.6 + l.bw) : 0);
      if (!fresh) st.jump(i, 0.55);
    });
    lastFriends.current = r.lv.friends;
    // 물컵이 톡톡톡 놓인다
    const k = Math.max(...r.cups);
    let order = 0;
    r.cups.forEach((n, ele) => {
      for (let j = 0; j < n; j++) {
        const c = addCup(ele, "full");
        const at = st.slot(ele, j, k);
        const water = r.waters[order];
        order += 1;
        after(60 + j * 80 + ele * 40, () => {
          st.putCup(c.i, at, 1, water);
          playPlate(j + 1);
        });
      }
    });
    const pair = r.lv.friends === 2;
    const intro = r.id === 0 ? (pair ? P.squishIntroPair : P.squishIntro) : P.squishDrink;
    // 앞 판의 칭찬이 끝나고 나서 (도전 판은 북소리 뒤에). 그 전에 눌러도 된다
    whenQuiet(260 + (r.plan.challenge ? 900 : 0), () => {
      if (phaseRef.current !== "drink" || sips.current > 0 || busy.current) return;
      speak(intro, { pitch: 1.25 });
    });
    after(500, () => {
      if (sips.current === 0 && !busy.current && r.id === 0) pointCup();
    });
    nudge(NUDGE_MS + (r.id === 0 ? 1500 : 0), () => urgeDrink(false));
    return () => {
      clearIdle();
      clearNudge();
    };
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    clearNudge();
    guard.resetRound();
    bandGen.current += 1;
    drag.current = null;
    setCards([]);
    setPicked(null);
    setGlow(false);
    setFinger(null);
    setBanner(false);
    st.bands(0, 0, -1);
    st.bands(1, 0, -1);
    const r = makeRound(levelRef.current, planRef.current(), roundRef.current);
    roundRef.current = r;
    setRound(r);
    playJoin();
    // 코끼리 색이 바뀌며 반짝
    r.cups.forEach((_, i) => {
      const l = st.layout;
      if (l && r.lv.friends === 1) burst(l.xs[i] ?? l.w / 2, l.ground - l.bh * 0.55, "sparkle", 7);
    });
  };

  /* ---------- 물 마시기 ---------- */

  const fullCup = () => table.current.find((c) => c.state === "full");

  const pointCup = () => {
    const c = fullCup();
    if (c) setFinger(cupMid(c));
  };

  /** 한참 물컵을 안 누르면: 먼저 컵이 빛나고, 그래도 안 누르면 코끼리가 알아서 마신다 */
  const urgeDrink = (again: boolean) => {
    const c = fullCup();
    if (!c || busy.current) return;
    if (again) {
      takeCup(c);
      return;
    }
    st.glowCup(c.i, true);
    st.pokeCup(c.i);
    pointCup();
    speak(P.squishDrink, { interrupt: false, pitch: 1.25 });
    nudge(NUDGE_MS, () => urgeDrink(true));
  };

  const takeCup = (c: Cup) => {
    c.state = "queued";
    st.glowCup(c.i, false);
    setFinger(null);
    clearNudge();
    queue.current.push(c);
    if (!busy.current) drinkNext();
  };

  /** 누른 차례대로 한 컵씩 쭉. 둘이면 짝이 되는 컵을 같이 마신다 */
  const drinkNext = () => {
    const r = roundRef.current;
    const c = queue.current.shift();
    if (!c) {
      busy.current = false;
      r.cups.forEach((_, i) => st.pose(i, "rest"));
      nudge(NUDGE_MS, () => urgeDrink(false));
      return;
    }
    busy.current = true;
    const group = [c];
    if (r.lv.friends === 2) {
      const mate = table.current.find((x) => x.ele !== c.ele && (x.state === "queued" || x.state === "full"));
      if (mate) {
        queue.current = queue.current.filter((x) => x !== mate);
        mate.state = "queued";
        group.push(mate);
      }
    }
    group.forEach((g) => {
      st.pose(g.ele, { cup: g.i, inside: true });
      face(g.ele, "hungry");
    });
    after(REACH_MS, () => {
      sips.current += 1;
      // 더 마시는 컵(change)은 세지 않는다: 이제 몇 컵인지는 아이가 생각할 몫
      if (phaseRef.current === "drink") speak(P.count(sips.current), { pitch: 1.3 });
      playSlurp(SIP_MS);
      group.forEach((g) => {
        face(g.ele, "eating");
        st.drink(g.ele, g.i, SIP_MS, !r.lv.colors);
        inside.current[g.ele] += 1;
      });
      after(SIP_MS + TAIL_MS, () => {
        group.forEach((g) => {
          g.state = "empty";
          st.pokeCup(g.i);
        });
        const more = table.current.some((x) => x.state === "full" || x.state === "queued");
        if (more) {
          drinkNext();
          return;
        }
        busy.current = false;
        r.cups.forEach((_, i) => {
          st.pose(i, "rest");
          face(i, "happy", 900);
        });
        if (phaseRef.current === "change") changed();
        else toSquish();
      });
    });
  };

  /** 빈 컵이 옆으로 폴짝폴짝 나간다 */
  const clearTable = () => {
    const l = st.layout;
    if (!l) return;
    table.current.forEach((c, j) => {
      st.hopCup(c.i, null, { x: l.w + l.c * (1 + j), y: l.shelf }, 420 + j * 50, true);
    });
    table.current = [];
  };

  /* ---------- 꾹 누르기 ---------- */

  const toSquish = () => {
    const r = roundRef.current;
    setPhase("squish");
    squished.current = false;
    if (!r.lv.keep && !r.plan.guided) after(150, clearTable);
    speak(P.squishPress, { interrupt: false, pitch: 1.25 });
    after(350, () => {
      if (phaseRef.current === "squish" && !squished.current) pointBelly();
    });
    // 한참 안 누르면 딸꾹! 하고 저절로 모양이 바뀐다
    nudge(SELF_SQUISH_MS, () => {
      playHiccup();
      const i = r.lv.friends === 2 ? r.tall : 0;
      face(i, "surprised", 500);
      st.jump(i, 0.4);
      after(260, () => press(i, 0));
    });
  };

  const pointBelly = () => {
    const l = st.layout;
    if (!l) return;
    const i = roundRef.current.lv.friends === 2 ? roundRef.current.tall : 0;
    setFinger({ x: l.xs[i], y: l.ground - l.bh * 0.36 });
  };

  const setShape = (i: number, to: number, from: number) => {
    shape.current[i] = to;
    st.squash(i, to, from);
    face(i, to < 0 ? "full" : "surprised", 420);
  };

  /** 꾹! 누를 때마다 길쭉 · 납작이 번갈아 된다. 둘이면 하나가 길쭉해질 때 다른 하나는 납작해진다 */
  const press = (i: number, from: number) => {
    const r = roundRef.current;
    const pair = r.lv.friends === 2;
    const now = shape.current[i];
    const to = now !== 0 ? -now : pair ? (i === r.tall ? 1 : -1) : r.first;
    setShape(i, to, from);
    playSquish(to > 0);
    fx.haptic(14);
    if (pair)
      after(190, () => {
        setShape(1 - i, -to, 0);
        playSquish(to < 0);
      });
    if (phaseRef.current === "squish" && !squished.current) {
      squished.current = true;
      clearNudge();
      setFinger(null);
      speak(to > 0 ? P.squishTall : P.squishFlat, { pitch: 1.3 });
      after(pair ? 760 : 560, () => (r.change !== 0 ? toChange() : ask()));
    } else if (phaseRef.current === "ask" || phaseRef.current === "again") scheduleIdle();
  };

  const onBody = (i: number, e: PointerEvent<SVGGElement>, kind: "down" | "move" | "up") => {
    const l = st.layout;
    if (!l) return;
    if (kind === "down") {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* 이미 뗀 손가락 */
      }
      const a = areaRef.current?.getBoundingClientRect();
      const from = a ? Math.max(-1, Math.min(1, (e.clientX - a.left - l.xs[i]) / (l.bw * 0.6))) : 0;
      st.hold(i, true);
      if (phaseRef.current === "win") {
        st.slosh(i);
        playSquish(true);
        return;
      }
      press(i, from);
      drag.current = { id: e.pointerId, ele: i, y: e.clientY, from: shape.current[i], moved: false };
      return;
    }
    const d = drag.current;
    if (kind === "move") {
      if (!d || d.id !== e.pointerId || d.ele !== i) return;
      const dy = d.y - e.clientY;
      if (!d.moved) {
        if (Math.abs(dy) < 14) return;
        d.moved = true;
        // 꾹 눌린 것을 풀어야 손가락만큼 다 늘어난다
        st.hold(i, false);
      }
      // 손가락을 따라 늘었다 줄었다 (물이 오르내리는 것이 그대로 보인다)
      const to = Math.max(-1, Math.min(1, d.from + dy / (l.bh * 0.36)));
      if (Math.sign(to) !== Math.sign(shape.current[i]) && Math.abs(to) > 0.25) {
        shape.current[i] = Math.sign(to);
        playSquish(to > 0);
        if (roundRef.current.lv.friends === 2) setShape(1 - i, -Math.sign(to), 0);
      }
      st.stretch(i, to);
      return;
    }
    st.hold(i, false);
    if (d && d.id === e.pointerId) {
      if (d.moved) st.squash(i, shape.current[i], 0);
      drag.current = null;
    }
  };

  /* ---------- 한 컵 늘거나 줄기 (5단계) ---------- */

  const toChange = () => {
    const r = roundRef.current;
    const l = st.layout;
    if (!l) return;
    setPhase("change");
    clearTable();
    const at = st.slot(0, 0, 1);
    const side = { x: -l.c, y: l.shelf };
    if (r.change > 0) {
      const c = addCup(0, "full");
      st.putCup(c.i, side, 1, 0, false);
      st.hopCup(c.i, side, at, 420);
      speak(saidBy("코끼리", P.squishMore), { interrupt: false });
      after(430, () => {
        if (c.state !== "full") return;
        st.glowCup(c.i, true);
        setFinger({ x: at.x, y: at.y - l.c * 0.7 });
      });
      nudge(FIX_MS, () => takeCup(c));
      return;
    }
    // 재채기: 빈 컵이 폴짝 오고, "에… 취!" 하면서 한 컵이 나온다
    const c = addCup(0, "empty");
    st.putCup(c.i, side, 0, 0, false);
    st.hopCup(c.i, side, at, 360);
    whenQuiet(300, () => {
      st.pose(0, { cup: c.i, inside: false });
      face(0, "hmm");
      playSneeze();
      after(300, () => {
        speak(saidBy("코끼리", P.squishSneeze));
        face(0, "full", 700);
        st.jump(0, 0.35);
        st.pour(0, c.i, 240);
        inside.current[0] -= 1;
        st.splash(at.x, at.y - l.c * 1.3, 0, 7);
        after(620, () => {
          st.pose(0, "rest");
          face(0, "surprised", 900);
          speak(P.squishOut, { interrupt: false, pitch: 1.25 });
          after(700, changed);
        });
      });
    });
  };

  const changed = () => {
    clearTable();
    ask();
  };

  /* ---------- 묻기 ---------- */

  const ask = () => {
    const r = roundRef.current;
    setPhase("ask");
    setCards(r.choices);
    r.choices.forEach((_, j) => after(j * 70, () => playBubble(j + 1)));
    const line = r.lv.friends === 2 ? P.squishWho : P.squishAsk;
    speak(line, { interrupt: false, pitch: 1.25 });
    if (r.plan.guided)
      whenQuiet(500, () => {
        if (phaseRef.current !== "ask") return;
        countBands(() => setGlow(true), true);
      });
    scheduleIdle(speakDuration(line) + 1200);
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = after(HINT_WAIT_MS + extra, giveIdleHint);
  };

  /** 한참 가만히 있으면: 배 속의 물을 한 컵씩 짚어 세어 주고, 두 번째에는 맞는 카드가 빛난다 */
  const giveIdleHint = () => {
    idleTimer.current = null;
    const p = phaseRef.current;
    if (p !== "ask" && p !== "again") return;
    const r = roundRef.current;
    hints.current += 1;
    report.idle();
    countBands(() => {
      if (hints.current >= 2) setGlow(true);
      speak(r.lv.friends === 2 ? P.squishWho : P.squishAsk, { pitch: 1.25 });
      scheduleIdle();
    }, hints.current >= 2);
  };

  /** 배 속의 물을 컵만큼 나눠서 "하나, 둘, 셋". stay 면 나눈 금을 그대로 둔다 */
  const countBands = (done: () => void, stay: boolean) => {
    const gen = ++bandGen.current;
    const r = roundRef.current;
    const most = Math.max(...inside.current);
    const each = (fn: (i: number, n: number) => void) => r.cups.forEach((_, i) => fn(i, inside.current[i]));
    for (let k = 0; k < most; k++)
      after(k * BAND_MS, () => {
        if (gen !== bandGen.current) return;
        speak(P.count(k + 1), { pitch: 1.3 });
        playPop(k + 1);
        each((i, n) => st.bands(i, n, Math.min(k, n - 1)));
      });
    after(most * BAND_MS + 350, () => {
      if (gen !== bandGen.current) return;
      if (stay) each((i, n) => st.bands(i, n, n));
      else each((i) => st.bands(i, 0, -1));
      done();
    });
  };

  const stopBands = () => {
    bandGen.current += 1;
    st.bands(0, 0, -1);
    st.bands(1, 0, -1);
  };

  /* ---------- 고르기 ---------- */

  const choose = (n: number) => {
    const r = roundRef.current;
    const p = phaseRef.current;
    if (p !== "ask" && p !== "again") return;
    const right = n === r.answer;
    if ((r.plan.guided || p === "again") && !right) {
      playTap();
      return;
    }
    if (!guard.accept()) return;
    clearIdle();
    stopBands();
    setGlow(false);
    setPicked(n);
    fx.haptic(14);
    fx.burstAt(cardRefs.current[n], "pop", { count: 6, color: NUM_COLORS[(n - 1 + NUM_COLORS.length) % NUM_COLORS.length] });
    if (p === "again") {
      playDing();
      win();
      return;
    }
    playPop(Math.max(1, n));
    if (!right) {
      wrongPick.current = true;
      report.miss();
      if (r.lv.friends === 1) report.wrong(n);
    }
    setPhase("pour");
    flashChick("surprised", 700);
    if (r.lv.friends === 2) pourPair();
    else pourOne(n);
  };

  /* ---------- 따라 보기: 혼자 ---------- */

  /** 고른 수만큼 컵을 놓고 하나씩 따른다 */
  const pourOne = (n: number) => {
    const row = mine(0);
    const k = Math.max(n, row.length);
    const moved = k !== row.length;
    if (moved) row.forEach((c, j) => st.hopCup(c.i, null, st.slot(0, j, k), 220));
    const from = spotOf(cardRefs.current[n]) ?? { x: (st.layout?.w ?? 0) / 2, y: (st.layout?.h ?? 0) + 60 };
    let fresh = 0;
    for (let j = row.length; j < n; j++) {
      const c = addCup(0, "empty");
      const to = st.slot(0, j, k);
      const wait = fresh * 70;
      fresh += 1;
      after(wait, () => {
        st.putCup(c.i, from, 0, 0, false);
        st.hopCup(c.i, from, to, 320);
        playPlate(j + 1);
      });
    }
    if (fresh > 0)
      after(fresh * 70 + 330, () => {
        // 컵이 다 나오면 카드는 사라진다
        setCards((cs) => cs.filter((x) => x === n));
      });
    after(fresh > 0 ? fresh * 70 + 300 : moved ? 240 : 120, () => pourNext(0, n));
  };

  const pourNext = (j: number, n: number) => {
    const row = mine(0);
    if (j >= n) {
      if (inside.current[0] > 0) tooFew();
      else win();
      return;
    }
    const c = row[j];
    pourInto(c, j + 1, () => pourNext(j + 1, n), () => tooMany());
  };

  /** 컵 하나에 따른다. 배가 비었으면 물방울만 똑 (dry) */
  const pourInto = (c: Cup, nth: number, done: () => void, dry: () => void) => {
    st.pose(c.ele, { cup: c.i, inside: false });
    after(REACH_MS, () => {
      if (inside.current[c.ele] <= 0) {
        st.drip(c.ele);
        playDrip();
        after(430, dry);
        return;
      }
      speak(P.count(nth), { pitch: 1.3 });
      playPour(nth, POUR_MS);
      st.pour(c.ele, c.i, POUR_MS);
      inside.current[c.ele] -= 1;
      c.state = "filled";
      after(POUR_MS + TAIL_MS, () => {
        st.pokeCup(c.i);
        done();
      });
    });
  };

  /** 컵을 더 놓거나 치우면 카드의 수도 따라 바뀐다 (하나씩 늘고 줄어서 진짜 수가 된다) */
  const recount = (n: number) => {
    setCards([n]);
    setPicked(n);
  };

  /** 컵이 모자란다: 배 속에 물이 남아서 출렁. 빈 컵이 빛나고, 누르면 마저 따른다 */
  const tooFew = (again = false) => {
    const l = st.layout;
    if (!l) return;
    setPhase("few");
    st.pose(0, "droop");
    st.slosh(0);
    playSlosh();
    face(0, "hmm");
    flashChick("hmm", 1400);
    if (!again) speak(P.squishLeft, { pitch: 1.25 });
    let c = table.current.find((x) => x.state === "empty");
    if (!c) {
      const row = mine(0);
      c = addCup(0, "empty");
      row.forEach((x, j) => st.hopCup(x.i, null, st.slot(0, j, row.length + 1), 260));
      const side = { x: l.w + l.c, y: l.shelf };
      st.putCup(c.i, side, 0, 0, false);
      st.hopCup(c.i, side, st.slot(0, row.length, row.length + 1), 380);
    }
    const cup = c;
    waiting.current = cup;
    after(400, () => {
      if (waiting.current !== cup) return;
      st.glowCup(cup.i, true);
      setFinger(cupMid(cup));
    });
    nudge(FIX_MS + (again ? 0 : 1500), () => fillWaiting());
  };

  const fillWaiting = () => {
    const c = waiting.current;
    if (!c) return;
    waiting.current = null;
    clearNudge();
    setFinger(null);
    st.glowCup(c.i, false);
    setPhase("pour");
    face(0, "idle");
    const nth = mine(0).filter((x) => x.state === "filled").length + 1;
    after(REACH_MS, () => recount(nth));
    pourInto(
      c,
      nth,
      () => (inside.current[0] > 0 ? tooFew(true) : win()),
      () => win(),
    );
  };

  /** 컵이 남는다: 물이 다 나왔는데 빈 컵이 있다. 빈 컵이 빛나고, 누르면 폴짝 나간다 */
  const tooMany = () => {
    setPhase("many");
    st.pose(0, "droop");
    face(0, "hmm");
    flashChick("hmm", 1400);
    speak(P.squishDry, { pitch: 1.25 });
    const extra = table.current.filter((c) => c.state === "empty");
    extra.forEach((c) => st.glowCup(c.i, true));
    if (extra[0]) setFinger(cupMid(extra[0]));
    nudge(FIX_MS + 1500, () => sweep());
  };

  const sweep = () => {
    const c = table.current.find((x) => x.state === "empty");
    if (c) removeCup(c);
    if (table.current.some((x) => x.state === "empty")) nudge(450, sweep);
  };

  const removeCup = (c: Cup) => {
    const l = st.layout;
    if (!l) return;
    st.hopCup(c.i, null, { x: l.w + l.c * 1.2, y: l.shelf }, 380, true);
    playErase();
    table.current = table.current.filter((x) => x !== c);
    recount(table.current.length);
    const rest = table.current.filter((x) => x.state === "empty");
    if (rest.length > 0) {
      setFinger(cupMid(rest[0]));
      nudge(FIX_MS, sweep);
      return;
    }
    clearNudge();
    setFinger(null);
    const row = mine(0);
    row.forEach((x, j) => st.hopCup(x.i, null, st.slot(0, j, row.length), 260));
    setPhase("pour");
    after(280, win);
  };

  /* ---------- 따라 보기: 둘이 나란히 ---------- */

  const pourPair = () => {
    const l = st.layout;
    if (!l) return;
    const r = roundRef.current;
    const k = Math.max(...r.cups);
    let wait = 120;
    if (table.current.length === 0) {
      // 두 줄에 똑같은 수의 컵을 놓는다 (적게 마신 쪽은 빈 컵이 남아서 한눈에 보인다)
      r.cups.forEach((_, ele) => {
        for (let j = 0; j < k; j++) {
          const c = addCup(ele, "empty");
          const side = { x: ele === 0 ? -l.c : l.w + l.c, y: l.shelf };
          st.putCup(c.i, side, 0, 0, false);
          st.hopCup(c.i, side, st.slot(ele, j, k), 340 + j * 40);
        }
      });
      wait = 420;
    }
    after(wait, () => pairNext(0));
  };

  const pairNext = (j: number) => {
    const r = roundRef.current;
    const k = Math.max(...r.cups);
    if (j >= k) {
      after(120, settlePair);
      return;
    }
    const group = r.cups.map((_, ele) => mine(ele)[j]).filter((c): c is Cup => !!c);
    const wet = group.filter((c) => inside.current[c.ele] > 0);
    group.forEach((c) => st.pose(c.ele, { cup: c.i, inside: false }));
    r.cups.forEach((_, ele) => {
      if (!group.some((c) => c.ele === ele)) st.pose(ele, "droop");
    });
    after(REACH_MS, () => {
      speak(P.count(j + 1), { pitch: 1.3 });
      playPour(j + 1, POUR_MS);
      wet.forEach((c) => {
        st.pour(c.ele, c.i, POUR_MS);
        inside.current[c.ele] -= 1;
        c.state = "filled";
      });
      group
        .filter((c) => !wet.includes(c))
        .forEach((c) => {
          st.drip(c.ele);
          playDrip();
          face(c.ele, "hmm", 900);
        });
      after(POUR_MS + TAIL_MS, () => {
        wet.forEach((c) => st.pokeCup(c.i));
        pairNext(j + 1);
      });
    });
  };

  const settlePair = () => {
    if (!wrongPick.current) {
      win();
      return;
    }
    // 다르게 골랐으면 나란히 놓인 컵을 보고 다시 고른다 (맞는 카드가 빛난다)
    const r = roundRef.current;
    setPhase("again");
    r.cups.forEach((_, i) => st.pose(i, "rest"));
    speak(winLine(r), { pitch: 1.25 });
    setPicked(null);
    setCards(r.choices);
    setGlow(true);
    scheduleIdle(speakDuration(winLine(r)));
  };

  /* ---------- 다 맞혔다 ---------- */

  const win = () => {
    const l = st.layout;
    if (!l) return;
    const r = roundRef.current;
    const said = phaseRef.current === "again";
    setPhase("win");
    clearIdle();
    clearNudge();
    setFinger(null);
    setGlow(false);
    // 카드는 진짜 수로 바뀐다
    setCards([r.answer]);
    setPicked(r.answer);
    r.cups.forEach((_, i) => {
      st.pose(i, "up");
      st.jump(i, 1);
      face(i, "cheer");
    });
    after(430, () => r.cups.forEach((_, i) => st.jump(i, 0.8)));
    playTrumpet();
    table.current.filter((c) => c.state === "filled").forEach((c, j) => after(120 + j * 90, () => st.pokeCup(c.i)));
    burst(l.w / 2, l.ground - l.bh * 0.7, "confetti", 14);
    fx.haptic([10, 40, 10]);
    // 다시 고른 판은 방금 말했으니 칭찬 그림만
    const line = winLine(r);
    if (!said) after(260, () => speak(line, { pitch: 1.25 }));
    const doneAt = said ? 500 : 260 + speakDuration(line) + 60;
    after(doneAt, () => {
      setPraise(randomShortPraise());
      setBanner(true);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      onWin();
    });
    after(doneAt + WIN_SHOW_MS, nextRound);
  };

  /* ---------- 컵 누르기 ---------- */

  const tapCup = (i: number) => {
    const c = table.current.find((x) => x.i === i);
    if (!c) return;
    const p = phaseRef.current;
    st.pokeCup(i);
    fx.haptic(8);
    if ((p === "drink" || p === "change") && c.state === "full") {
      playTap();
      takeCup(c);
      return;
    }
    if (p === "few" && waiting.current && c.state !== "filled") {
      fillWaiting();
      return;
    }
    if (p === "many" && c.state === "empty") {
      removeCup(c);
      return;
    }
    playPlate(1);
  };

  // 무대는 한 번만 그리므로, 누르는 일은 늘 지금의 함수로 넘긴다
  const live = useRef({ tapCup, onBody });
  live.current = { tapCup, onBody };
  const onCup = useCallback((i: number) => live.current.tapCup(i), []);
  const onEle = useCallback(
    (i: number, e: PointerEvent<SVGGElement>, kind: "down" | "move" | "up") => live.current.onBody(i, e, kind),
    [],
  );

  /* ---------- 그리기 ---------- */

  const pair = friends === 2;
  const bubble: Record<Phase, ReactNode> = {
    drink: "물컵을 눌러 줘!",
    squish: "코끼리를 꾹!",
    change: round.change > 0 ? "한 컵 더!" : "에취!",
    ask: pair ? "누가 더 많이 마셨을까?" : "물이 몇 컵 있을까?",
    pour: "컵에 따라 보자!",
    few: "물이 남았네!",
    many: "물이 없네!",
    again: "컵을 봐! 누굴까?",
    win: <span className="text-emerald-600">{pair ? winShort(round) : `그대로 ${counterPhrase(round.answer, "컵")}!`}</span>,
  };
  if (phase === "win" && round.change !== 0) bubble.win = <span className="text-emerald-600">{winLine(round)}</span>;
  if (phase === "again") bubble.again = winShort(round);

  const hint: Partial<Record<Phase, string>> = {
    drink: pair ? "물컵을 누르면 둘이 같이 마셔요" : "물컵을 누르면 코끼리가 마셔요",
    squish: "누르거나 위아래로 끌면 모양이 바뀌어요",
    few: "빛나는 컵을 누르면 마저 따라요",
    many: "빈 컵을 누르면 치워져요",
  };

  return (
    <GameFrame scene="garden" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="말랑말랑 코끼리" emoji="🐘💧" />

      <div
        data-phase={phase}
        className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-1 px-2 pb-3 pt-1 short:grid short:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] short:grid-rows-[auto_1fr] short:gap-x-3 short:pb-1.5 short:pt-0"
      >
        {/* 병아리가 묻는다 */}
        <div className="flex shrink-0 items-center justify-center gap-3 short:col-start-2 short:row-start-1 short:gap-2 short:pt-2.5">
          <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
          <SpeechBubble
            tail="left"
            className="break-keep text-center text-2xl sm:text-3xl short:px-4 short:py-1.5 short:text-lg"
          >
            {bubble[phase]}
          </SpeechBubble>
        </div>

        {/* 코끼리와 컵 */}
        <div
          ref={boxRef}
          className="relative min-h-0 w-full flex-1 short:col-start-1 short:row-span-2 short:row-start-1 short:h-full"
        >
          <div ref={areaRef} className="absolute inset-0">
            {layout ? (
              <SquishScene
                stage={st}
                layout={layout}
                friends={friends}
                jellies={round.jellies}
                moods={moods}
                looks={NO_LOOKS}
                onCup={onCup}
                onBody={onEle}
              />
            ) : null}
            <AnimatePresence>
              {finger ? (
                <motion.span
                  key={`${Math.round(finger.x)}-${Math.round(finger.y)}`}
                  className="pointer-events-none absolute z-10 text-5xl drop-shadow-lg sm:text-6xl short:text-4xl"
                  style={{ left: finger.x, top: finger.y, x: "-42%" }}
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: [20, 2, 20] }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ y: { duration: 0.85, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
                >
                  <Glyph emoji="👆" />
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* 고르는 카드 (카드가 없을 때는 무엇을 하는지 한 줄) */}
        <div className="relative flex min-h-[clamp(96px,min(27vw,18vh),176px)] w-full shrink-0 items-center justify-center gap-3 sm:gap-7 short:col-start-2 short:row-start-2 short:min-h-[92px] short:flex-wrap short:gap-2.5">
          <AnimatePresence mode="popLayout">
            {cards
              .filter((n) => picked === null || n === picked || phase === "again")
              .map((n) => (
                <Card
                  key={`${round.id}-${n}`}
                  n={n}
                  pair={pair}
                  jellies={round.jellies}
                  done={phase === "win"}
                  waiting={phase === "pour" || phase === "few" || phase === "many"}
                  glow={glow && n === round.answer}
                  dim={(round.plan.guided || phase === "again") && glow && n !== round.answer}
                  onPress={() => choose(n)}
                  bind={(el) => {
                    cardRefs.current[n] = el;
                  }}
                />
              ))}
          </AnimatePresence>
          {cards.length === 0 && hint[phase] ? (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center break-keep text-center text-xl text-slate-500 sm:text-2xl short:text-base">
              {hint[phase]}
            </span>
          ) : null}
        </div>
        <span className="sr-only">{eles.map((i) => `코끼리 ${i + 1}: ${round.cups[i]}컵`).join(", ")}</span>
      </div>

      <AnimatePresence>
        {banner ? (
          <WinBanner
            emoji="🐘💧"
            n={pair ? Math.max(...round.cups) : round.answer}
            label={pair ? winShort(round) : round.change !== 0 ? `이제 ${counterPhrase(round.answer, "컵")}` : `그대로 ${counterPhrase(round.answer, "컵")}`}
            praise={praise}
          />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}

const NO_LOOKS = [undefined, undefined];

/** 다 따라 본 뒤에 하는 말 (이 판에서 하는 마지막 말 하나) */
function winLine(r: Round): string {
  if (r.lv.friends === 2) {
    const [a, b] = r.cups;
    return a === b ? P.squishBoth(a) : P.squishWinner(SQUISH_PAIR[a > b ? 0 : 1]);
  }
  return r.change !== 0 ? P.squishNow(r.answer) : P.squishSame(r.answer);
}

/** 둘일 때 말풍선과 칭찬 그림에 쓰는 짧은 말 */
function winShort(r: Round): string {
  const [a, b] = r.cups;
  return a === b ? `똑같이 ${counterPhrase(a, "컵")}` : `${SQUISH_PAIR[a > b ? 0 : 1]} 코끼리가 더 많이`;
}

/* ---------- 고르는 카드 ---------- */

interface CardProps {
  n: number;
  pair: boolean;
  jellies: number[];
  /** 다 맞힌 뒤 (통통 뛴다) · 따라 보는 중 (기다린다) */
  done: boolean;
  waiting: boolean;
  glow: boolean;
  dim: boolean;
  onPress: () => void;
  bind: (el: HTMLButtonElement | null) => void;
}

/** 숫자와 그 수만큼의 컵, 둘일 때는 코끼리 얼굴과 똑같아요(=) */
function Card({ n, pair, jellies, done, waiting, glow, dim, onPress, bind }: CardProps) {
  const color = pair ? ["#fbbf24", "#38bdf8", "#a78bfa"][n] : NUM_COLORS[(n - 1) % NUM_COLORS.length];
  const label = pair ? [`${SQUISH_PAIR[0]} 코끼리`, "똑같이 마셨어요", `${SQUISH_PAIR[1]} 코끼리`][n] : `${n}컵`;
  return (
    <motion.button
      ref={bind}
      layout="position"
      initial={{ scale: 0, opacity: 0 }}
      animate={
        done
          ? { scale: [1, 1.2, 1.08], opacity: 1, y: -6 }
          : { scale: waiting ? 0.92 : 1, opacity: dim ? 0.45 : 1, y: 0 }
      }
      exit={{ scale: 0, opacity: 0, transition: { duration: 0.16 } }}
      transition={{ type: "spring", stiffness: 380, damping: 20 }}
      whileTap={{ scale: 0.9 }}
      onPointerDown={onPress}
      aria-label={label}
      data-card={n}
      className="pressable relative flex h-[clamp(94px,min(26vw,17vh),168px)] w-[clamp(92px,min(28vw,19vh),176px)] shrink-0 flex-col items-center justify-center gap-1.5 rounded-[2rem] border-4 border-white text-white shadow-[0_8px_0_0_rgba(0,0,0,0.15)] short:h-[90px] short:w-[92px] short:gap-1 short:rounded-2xl"
      style={{ background: color, touchAction: "manipulation" }}
    >
      {glow ? (
        <motion.span
          className="pointer-events-none absolute -inset-3 rounded-[2.6rem] border-[6px] border-yellow-300 short:-inset-2 short:rounded-3xl"
          style={{ boxShadow: "0 0 16px 4px rgba(250,204,21,0.7)" }}
          animate={{ scale: [1, 1.07, 1], opacity: [1, 0.6, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      ) : null}
      {pair ? (
        n === SAME ? (
          <>
            <span className="flex items-center gap-0.5">
              <span className="block w-[clamp(32px,min(9.6vw,6.8vh),60px)] short:w-8">
                <JellyArt jelly={jellies[0]} bw={58} mood="happy" />
              </span>
              <span
                className="text-[clamp(1.9rem,min(8vw,6vh),3.4rem)] leading-none short:text-3xl"
                style={{ textShadow: "0 3px 0 rgba(0,0,0,0.15)" }}
              >
                =
              </span>
              <span className="block w-[clamp(32px,min(9.6vw,6.8vh),60px)] short:w-8">
                <JellyArt jelly={jellies[1]} bw={58} mood="happy" />
              </span>
            </span>
            <span className="text-lg leading-none sm:text-2xl short:text-base">똑같아</span>
          </>
        ) : (
          <span className="block w-[clamp(68px,min(21vw,13.5vh),134px)] short:w-[74px]">
            <JellyArt jelly={jellies[n === LEFT ? 0 : 1]} bw={64} mood="cheer" pose="up" />
          </span>
        )
      ) : (
        <>
          <span
            className="text-[clamp(2.7rem,min(12.5vw,8.4vh),5.4rem)] leading-none short:text-[2.6rem]"
            style={{ textShadow: "0 4px 0 rgba(0,0,0,0.15)" }}
          >
            {n}
          </span>
          <span className="flex items-end justify-center gap-[3px]">
            {Array.from({ length: n }, (_, i) => (
              <CupIcon key={i} full className="block" style={{ width: n > 4 ? "clamp(11px,min(3vw,2vh),20px)" : "clamp(13px,min(3.7vw,2.4vh),25px)" }} />
            ))}
          </span>
        </>
      )}
    </motion.button>
  );
}
