import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  isSpeaking,
  playChomp,
  playDab,
  playGiggle,
  playJump,
  playLand,
  playPeep,
  playScoop,
  playSlurp,
  playSplat,
  playTap,
  playTwinkle,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { said as saidIn } from "../lib/voices";
import { HINT_WAIT_MS, pick, scoopLevel, scoopPlan, shuffle, type ScoopLevel, type ScoopPlan } from "../lib/data";
import { ScoopShop, TUBS, ballY, scoopLayout } from "../lib/scoop";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import {
  COPY_MS,
  FLAVORS,
  FLY_MS,
  SCOOP_PLACES,
  ScoopScene,
  copyGap,
  guestsOf,
  hatAt,
  mouthY,
  type Flyer,
  type Guest,
  type ScoopOp,
  type ScoopPlace,
} from "../art/scoop";
import type { Mood } from "../art/types";
import { fx, reducedMotion } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 아이스크림 하나 더 (옆 친구보다 하나 더 많으면 다음 수, 하나 적으면 앞의 수).
 * 친구들이 한 줄로 와서 아이스크림을 받는다. 앞 친구의 콘과 숫자판이 늘 옆에 남아 있어서, 아이가 만든 콘과 나란히 견줄 수 있다.
 * - same: 새 친구의 콘에 앞 친구와 똑같이 담긴다(셋 옆에 셋). "하나 더!" 하면 통을 눌러 한 덩이를 얹고(넷!), "하나 빼기!" 하면
 *   맨 위 덩이를 눌러 뺀다(둘!). 뺀 덩이는 병아리가 냠 먹는다
 * - build: 콘이 비어 있다. "친구보다 하나 더!" 를 듣고 옆을 보며 처음부터 쌓다가 스스로 멈춘다
 * - numeral: 앞 친구가 벌써 다 먹어서 숫자판만 남았다
 * - 고른 대로 정말 된다. 넘치면 맨 위 덩이가 친구 머리에 철퍽 떨어지고, 빼지 말아야 할 덩이는 병아리가 먹어 버린다. 틀렸다고 하지 않고,
 *   그때부터 모자라는 자리가 점선으로 보이거나 뺄 덩이가 들썩인다. 아이는 거기서 이어서 한다
 * - 다 오면 1 · 2 · 3 · 4 가 계단처럼 한 줄로 서고, 다 같이 냠냠 먹는다
 * - 누르기 전에 한마디(하나 더!), 만든 다음에 한마디(넷!)만 한다. 말하는 동안에도 누를 수 있고 기다리게 하는 잠금은 없다
 * 같이 하는 판(어려워한 다음 판)은 처음부터 빛나고, 거꾸로는 눌러도 통통 튈 뿐이다.
 */

interface Round {
  id: number;
  lv: ScoopLevel;
  plan: RoundPlan;
  story: ScoopPlan;
  place: ScoopPlace;
  /** 통 셋의 맛 */
  flavors: number[];
  guests: Guest[];
}

/** open 처음 친구의 수를 본다 · play 손님이 온다 · end 다 같이 먹는다 */
type Phase = "open" | "play" | "end";

/** 처음 친구의 수를 듣고 나서 다음 친구가 올 때까지 · 친구가 걸어오는 시간 */
const FIRST_MS = 900;
const COME_MS = 340;
/** 딱 맞은 때부터 다음 친구까지 */
const REST_MS = 950;
/** 쌓다가 이만큼 가만히 있으면 다 쌓은 것 */
const STOP_MS = 950;
/** 뺀 덩이가 병아리에게 가는 시간 · 숫자판의 수가 바뀌는 때 */
const EAT_MS = 520;
const OFF_MS = 170;
/** 넘친 덩이: 흔들흔들하다가 · 떨어져서 · 머리에 얹혀 있는 시간 */
const TIP_MS = 430;
const DROP_MS = 380;
const HAT_MS = 1150;
/** 가만히 있으면 한 번 더 말해 주는 때 (쌓다가 멈췄으면 더 일찍) · 손가락이 나오는 때. 빛나는 때는 HINT_WAIT_MS */
const AGAIN_MS = 8000;
const SHORT_MS = 4200;
const FINGER_MS = 23_000;
/** 판의 끝: 숫자판이 차례로 통통 · 한 입 · 별 · 다음 판 */
const WAVE_MS = 240;
const BITE_MS = 125;
const STAR_MS = 500;
const NEXT_MS = 2500;
const FADE_MS = 240;

/** 하나 더만(하나 빼기만) 하는 단계: 누를 곳이 처음부터 보인다 */
const shows = (lv: ScoopLevel) => lv.way === "same" && lv.ops !== "mix";

function makeRound(level: number, plan: RoundPlan, prev: Round | null): Round {
  const lv = scoopLevel(level);
  const story = scoopPlan(lv, prev?.story);
  const hues = new Set<string>();
  const flavors = shuffle(FLAVORS.map((_, i) => i))
    .filter((i) => !hues.has(FLAVORS[i].hue) && hues.add(FLAVORS[i].hue))
    .slice(0, TUBS);
  let n = story.first;
  return {
    id: prev ? prev.id + 1 : 0,
    lv,
    plan,
    story,
    place: pick(SCOOP_PLACES, prev?.place),
    flavors,
    guests: guestsOf([n, ...story.ops.map((op) => (n += op))]),
  };
}

/** 주문하는 말 */
function askLine(lv: ScoopLevel, op: 1 | -1) {
  if (lv.way === "same") return op > 0 ? P.scoopMore : P.scoopLess;
  return op > 0 ? P.scoopMoreThan : P.scoopLessThan;
}

export default function ScoopGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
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
  const { lv } = round;

  const [phase, setPhaseState] = useState<Phase>("open");
  const phaseRef = useRef<Phase>("open");
  const setPhase = (v: Phase) => {
    phaseRef.current = v;
    setPhaseState(v);
  };
  /** 아이 차례 */
  const [asking, setAskingState] = useState(false);
  const askRef = useRef(false);
  const setAsking = (v: boolean) => {
    askRef.current = v;
    setAskingState(v);
  };
  const [helping, setHelpingState] = useState(false);
  const helpRef = useRef(false);
  const setHelping = (v: boolean) => {
    helpRef.current = v;
    setHelpingState(v);
  };
  const [finger, setFinger] = useState(false);
  /** 숫자판에 보이는 수 (덩이가 내려앉은 다음에 바뀐다) */
  const [shown, setShown] = useState<number[]>([]);
  const [moods, setMoods] = useState<Record<number, Mood>>({});
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [hat, setHat] = useState<{ spot: number; flavor: number } | null>(null);
  /** 판의 끝에 이만큼의 친구까지 덩이가 점선으로 떠오른다 (다 먹은 다음에) */
  const [recall, setRecall] = useState(0);
  const [poke, setPoke] = useState<{ tub: number; id: number } | null>(null);
  /** 병아리가 이 판에 먹은 덩이 */
  const [fed, setFed] = useState(0);
  const [fade, setFade] = useState(false);
  /** 가게(shop)가 바뀌었으니 다시 그린다 */
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  const shopRef = useRef<ScoopShop | null>(null);
  if (!shopRef.current) {
    shopRef.current = new ScoopShop();
    shopRef.current.open(round.story, lv.way, round.flavors);
  }
  const shop = shopRef.current;

  const [chickMood, flashChick] = useMood(phase === "end" ? "cheer" : "idle");

  /** 이번 손님에게 벌써 무언가 했다 · 이번 판에서 눌렀다 */
  const touched = useRef(false);
  const moves = useRef(0);
  /** 넘친 덩이가 떨어지는 중이다 · 날아오는 덩이 수 */
  const busy = useRef(false);
  const inAir = useRef(0);
  const idled = useRef(false);
  const lastOp = useRef<ScoopOp>("more");
  const stopTimer = useRef<number | null>(null);
  const idleTimers = useRef<number[]>([]);
  /** 주문하는 말("하나 빼기!")이 끝나는 때 */
  const orderEnd = useRef(0);
  const ids = useRef(0);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  /** 이 판에서 가장 높이 쌓일 때 (넘칠 수 있는 판은 한 덩이 더) */
  const most = Math.max(...round.guests.map((g) => g.n)) + (shows(lv) ? 0 : 1);
  const layout = useMemo(() => (ready ? scoopLayout(box.w, box.h, lv.turns + 1, most) : null), [ready, box.w, box.h, lv.turns, most]);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  const stacks = useRef<(HTMLDivElement | null)[]>([]);
  const plates = useRef<(HTMLElement | null)[]>([]);
  const friends = useRef<(HTMLElement | null)[]>([]);
  const bind = useMemo(() => {
    const keep = <T extends HTMLElement>(list: { current: (HTMLElement | null)[] }) => {
      const fns: ((el: T | null) => void)[] = [];
      return (i: number) => (fns[i] ??= (el) => void (list.current[i] = el));
    };
    return {
      stack: keep<HTMLDivElement>(stacks as { current: (HTMLElement | null)[] }),
      plate: keep<HTMLButtonElement>(plates),
      friend: keep<HTMLElement>(friends),
    };
  }, []);

  /* ---------- 자잘한 도구 ---------- */

  /** 요소를 잠깐 움직인다 (움직임 줄이기 설정이면 그대로) */
  const move = (el: HTMLElement | null | undefined, frames: string[], ms: number) => {
    if (!el?.animate || reducedMotion()) return;
    el.animate(
      frames.map((transform) => ({ transform })),
      { duration: ms, easing: "ease-in-out" },
    );
  };
  const wobble = (i: number, deg: number) => move(stacks.current[i], ["rotate(0)", `rotate(${deg}deg)`, `rotate(${-deg * 0.8}deg)`, `rotate(${deg * 0.45}deg)`, "rotate(0)"], 420);
  const knock = (i: number) => move(plates.current[i], ["scale(1)", "scale(1.3) rotate(-5deg)", "scale(0.94) rotate(3deg)", "scale(1)"], 340);
  const hop = (i: number, k = 1) => move(friends.current[i], ["translateY(0)", `translateY(${-20 * k}%) scale(0.97,1.04)`, "translateY(0) scale(1.05,0.93)", "translateY(0)"], 380);

  const face = (i: number, mood: Mood, ms: number) => {
    setMoods((m) => ({ ...m, [i]: mood }));
    after(ms, () => setMoods((m) => (m[i] === mood ? Object.fromEntries(Object.entries(m).filter(([k]) => Number(k) !== i)) : m)));
  };

  const plateIs = (i: number, n: number) => setShown((list) => Object.assign([...list], { [i]: n }));

  /** 무대의 (x, y) 에서 조각이 터진다 */
  const burst = (x: number, y: number, kind: Parameters<typeof fx.burst>[2], opts: { count: number; color?: string }) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r) fx.burst(r.left + x, r.top + y, kind, opts);
  };

  /** 콘에서 덩이 하나가 빠져나간다 */
  const send = (f: Omit<Flyer, "id">, done?: () => void) => {
    const id = ++ids.current;
    setFlyers((list) => [...list, { ...f, id }]);
    after(f.ms, () => {
      setFlyers((list) => list.filter((v) => v.id !== id));
      done?.();
    });
  };

  /** 앞의 말(칭찬 등)이 끝난 뒤에 한다. 그 전에 still 이 거짓이 되면(아이가 누르기 시작했으면) 하지 않는다 */
  const whenQuiet = (minMs: number, still: () => boolean, fn: () => void, maxWaitMs = 4000) => {
    const deadline = performance.now() + minMs + maxWaitMs;
    const tick = (ms: number) =>
      after(ms, () => {
        if (!still()) return;
        if (isSpeaking() && performance.now() < deadline) tick(100);
        else fn();
      });
    tick(minMs);
  };

  /** 지금 아이가 할 일 (양수면 더, 음수면 빼기. 아이 차례가 아니면 0) */
  const need = () => (askRef.current && !busy.current ? shop.need : 0);

  /* ---------- 도와주기 ---------- */

  const dropIdle = () => {
    idleTimers.current.forEach((t) => window.clearTimeout(t));
    idleTimers.current = [];
  };

  /** 이 손님의 주문을 말한다 */
  const order = () => {
    const { op } = shop.now;
    if (!op) return;
    const line = askLine(roundRef.current.lv, op);
    speak(line, { pitch: 1.25 });
    orderEnd.current = performance.now() + speakDuration(line);
  };

  const askAgain = () => {
    order();
    hop(shop.at, 0.8);
  };

  /** 한참 가만히 있으면: 한 번 더 말하고 → 누를 것이 빛나고 → 손가락이 나온다 */
  const watch = () => {
    dropIdle();
    if (!need()) return;
    const at = (ms: number, fn: () => void) => idleTimers.current.push(after(ms, () => need() && fn()));
    const { way } = roundRef.current.lv;
    at(way !== "same" && moves.current > 0 ? SHORT_MS : AGAIN_MS, askAgain);
    at(HINT_WAIT_MS, () => {
      if (!idled.current) {
        idled.current = true;
        report.idle();
      }
      setHelping(true);
      speak(P.scoopGlow, { pitch: 1.25 });
    });
    at(FINGER_MS, () => setFinger(true));
  };

  /** 누를 때마다: 기다리던 도움을 처음부터 다시 잰다 */
  const touch = () => {
    touched.current = true;
    setFinger(false);
    watch();
  };

  /* ---------- 판 시작 ---------- */

  useLayoutEffect(() => {
    const r = roundRef.current;
    shop.open(r.story, r.lv.way, r.flavors);
    setShown([r.story.first]);
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided);
    let n = r.story.first;
    prefetchSpeech([P.count(n), ...r.story.ops.flatMap((op) => [askLine(r.lv, op), P.count((n += op))]), saidIn("small", P.scoopThanks), P.scoopGlow]);
    // 처음 친구의 수를 보고 나서 다음 친구가 온다. 도전 판은 북소리 뒤에
    whenQuiet(
      r.plan.challenge ? 500 : 160,
      () => true,
      () => {
        setPhase("play");
        speak(P.count(r.story.first), { pitch: 1.25 });
        knock(0);
        face(0, "happy", 1000);
        if (r.lv.way === "numeral") after(FIRST_MS, () => gobble(0, () => after(260, arrive)));
        else after(FIRST_MS, arrive);
      },
    );
    return dropIdle;
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    setFade(true);
    after(FADE_MS, () => {
      clearAll();
      dropIdle();
      guard.resetRound();
      touched.current = false;
      moves.current = 0;
      busy.current = false;
      inAir.current = 0;
      idled.current = false;
      stopTimer.current = null;
      const r = makeRound(levelRef.current, planRef.current(), roundRef.current);
      setPhase("open");
      setAsking(false);
      setHelping(false);
      setFinger(false);
      setMoods({});
      setFlyers([]);
      setHat(null);
      setRecall(0);
      setPoke(null);
      setFed(0);
      setFade(false);
      roundRef.current = r;
      setRound(r);
    });
  };

  /* ---------- 손님이 온다 ---------- */

  const arrive = () => {
    const r = roundRef.current;
    shop.come();
    touched.current = false;
    moves.current = 0;
    setHelping(r.plan.guided || shows(r.lv));
    playJump();
    redraw();
    after(COME_MS, () => {
      const balls = shop.fill(shuffle(r.flavors));
      redraw();
      const at = shop.at;
      const gap = copyGap(balls.length);
      balls.forEach((_, i) =>
        after(gap * i + COPY_MS, () => {
          playDab(i);
          plateIs(at, i + 1);
        }),
      );
      // 아이가 빨라서 앞 친구의 수를 아직 말하는 중이면 그 말까지 듣고
      whenQuiet(balls.length ? gap * (balls.length - 1) + COPY_MS + 60 : 60, () => true, ask, 1600);
    });
  };

  const ask = () => {
    const r = roundRef.current;
    const { op } = shop.now;
    if (!op) return;
    setAsking(true);
    order();
    if (r.lv.way === "same") hop(shop.at);
    else {
      // "친구보다" 에는 옆 친구 것이, "하나 더!" 에는 이 친구가 들썩인다
      const i = shop.at;
      knock(i - 1);
      wobble(i - 1, 2.4);
      after(620, () => hop(i));
    }
    watch();
    // 놀이에 들어와 처음 하는 일에는 누르는 것이라고 손가락으로 알려 준다
    if (r.id === 0 && shop.at === 1 && (shows(r.lv) || r.lv.way === "build")) after(1200, () => !touched.current && need() && setFinger(true));
  };

  /* ---------- 다 됐나 보기 ---------- */

  const dropStop = () => {
    if (stopTimer.current) window.clearTimeout(stopTimer.current);
    stopTimer.current = null;
  };

  /** 덩이가 내려앉거나 빠져나간 다음: 딱 맞으면 기뻐하고, 넘치면 철퍽, 아직이면 이어서 */
  const settle = () => {
    if (!askRef.current || busy.current || inAir.current > 0) return;
    const left = shop.need;
    const { way } = roundRef.current.lv;
    if (left === 0) {
      // 똑같이 담긴 콘은 한 덩이면 되니 바로, 처음부터 쌓는 콘은 아이가 멈추면
      if (way === "same" || helpRef.current) good();
      else {
        dropStop();
        stopTimer.current = after(STOP_MS, good);
      }
      return;
    }
    if (left < 0 && lastOp.current === "more") {
      spill();
      return;
    }
    const op = shop.now.op;
    if (way === "same" && ((op > 0 && lastOp.current === "less") || (op < 0 && lastOp.current === "more"))) askAgain();
    watch();
  };

  const good = () => {
    if (!askRef.current) return;
    const l = layoutRef.current;
    const r = roundRef.current;
    const i = shop.at;
    const s = shop.now;
    dropStop();
    dropIdle();
    s.done = true;
    setAsking(false);
    setFinger(false);
    // 주문하는 말이 아직이면 끊지 않고 이어서 "하나 빼기! 셋!" (끊으면 "하나, 셋" 으로 들린다)
    speak(P.count(s.goal), { pitch: 1.25, interrupt: performance.now() > orderEnd.current });
    face(i, "cheer", 1100);
    flashChick("happy", 800);
    fx.haptic([10, 40, 10]);
    knock(i);
    if (l) burst(l.spots[i].x, ballY(l, s.goal - 1) - l.ball * 0.2, "sparkle", { count: 9 });
    after(130, playTwinkle);
    const go = shop.last ? finish : arrive;
    if (r.lv.way === "numeral") after(750, () => gobble(i, () => after(320, go)));
    else after(REST_MS, go);
    redraw();
  };

  /** 넘쳤다: 흔들흔들하다가 맨 위 덩이가 친구 머리에 철퍽. 틀린 것도 재미있게 */
  const spill = () => {
    const l = layoutRef.current;
    if (!l) return;
    const i = shop.at;
    busy.current = true;
    dropIdle();
    dropStop();
    report.miss();
    face(i, "surprised", TIP_MS + DROP_MS);
    wobble(i, 5);
    after(TIP_MS, () => {
      const from = { x: l.spots[i].x, y: ballY(l, shop.now.balls.length - 1) };
      const b = shop.take();
      if (!b) return;
      redraw();
      playJump();
      plateIs(i, shop.now.balls.length);
      const head = hatAt(l, l.spots[i], roundRef.current.guests[i]);
      send(
        { flavor: b.flavor, from, to: head, ms: DROP_MS, lift: l.ball * 0.3, turn: l.land ? -360 : 360, end: head.s / l.ball },
        () => {
          playSplat();
          fx.haptic(22);
          setHat({ spot: i, flavor: b.flavor });
          burst(head.x, head.y, "pop", { count: 7, color: FLAVORS[b.flavor].base });
          face(i, "full", 620);
          hop(i, 0.5);
          after(520, () => {
            playGiggle(2);
            face(i, "cheer", 700);
          });
          after(HAT_MS, () => {
            setHat(null);
            playSlurp(260);
            busy.current = false;
            if (shop.need === 0) good();
            else {
              setHelping(true);
              askAgain();
              watch();
            }
          });
        },
      );
    });
  };

  /* ---------- 누르기 ---------- */

  /** 통을 톡: 그 맛 한 덩이가 콘 위로 날아간다. 지금 얹을 때가 아니면 통만 통통 튄다 */
  const onTub = (k: number) => {
    touch();
    fx.haptic(10);
    setPoke({ tub: k, id: ++ids.current });
    const { way, ops } = roundRef.current.lv;
    const left = need();
    // 넘치게 얹는 것은 한 덩이까지: 빼 달라는데 얹거나(same), 다 쌓고도 하나 더 얹거나(build)
    const over = !helpRef.current && (way === "same" ? ops === "mix" && left < 0 && !inAir.current : left === 0);
    if (!guard.accept() || !askRef.current || busy.current || !(left > 0 || over)) {
      playTap();
      return;
    }
    dropStop();
    moves.current += 1;
    lastOp.current = "more";
    const i = shop.at;
    shop.add(roundRef.current.flavors[k], k);
    const n = shop.now.balls.length;
    playScoop();
    inAir.current += 1;
    redraw();
    after(FLY_MS, () => {
      inAir.current -= 1;
      playLand(n - 1);
      plateIs(i, n);
      knock(i);
      wobble(i, 1.2 + n * 0.12);
      settle();
    });
  };

  /** 콘(숫자판)을 톡: 지금 손님의 콘이면 맨 위 덩이를 빼고, 아니면 몇인지 말해 준다 */
  const onStand = (i: number) => {
    const s = shop.stands[i];
    if (!s?.came) return;
    touch();
    fx.haptic(8);
    const { way, ops } = roundRef.current.lv;
    const left = need();
    if (i !== shop.at || !askRef.current || busy.current || way !== "same") {
      tell(i);
      return;
    }
    const wrong = left > 0;
    if (!guard.accept() || left === 0 || inAir.current > 0 || !s.balls.length || (wrong && (helpRef.current || ops !== "mix"))) {
      playTap();
      wobble(i, 1.6);
      return;
    }
    if (wrong) report.miss();
    moves.current += 1;
    lastOp.current = "less";
    const l = layoutRef.current;
    if (!l) return;
    const from = { x: l.spots[i].x, y: ballY(l, s.balls.length - 1) };
    const b = shop.take();
    if (!b) return;
    redraw();
    playJump();
    wobble(i, 1.6);
    if (wrong) face(i, "hmm", 1300);
    send({ flavor: b.flavor, from, to: { x: l.chick.x, y: l.chick.y - l.chick.s * 0.42 }, ms: EAT_MS, lift: l.ball * 0.8, turn: 200, end: 0.34 }, () => {
      playChomp();
      setFed((n) => n + 1);
      flashChick("eating", 900);
    });
    after(EAT_MS * 0.7, () => flashChick("surprised", 400));
    if (wrong) {
      setHelping(true);
      dropIdle();
    }
    after(OFF_MS, () => {
      plateIs(i, shop.now.balls.length);
      knock(i);
      if (wrong) after(EAT_MS, settle);
      else settle();
    });
  };

  /** 이 친구는 몇인지: 숫자판이 통통, "셋!" */
  const tell = (i: number) => {
    const s = shop.stands[i];
    const n = s.done ? s.goal : s.balls.length;
    knock(i);
    wobble(i, 1.6);
    if (n < 1) {
      playTap();
      return;
    }
    playLand(n - 1);
    speak(P.count(n), { pitch: 1.25 });
  };

  const onFriend = (i: number) => {
    touch();
    fx.haptic(8);
    playGiggle(i * 2);
    hop(i);
    // 딱 맞게 쌓고 친구를 누르면 건네준 것이다 (기다리지 않아도 되게)
    if (i === shop.at && askRef.current && !busy.current && !inAir.current && shop.need === 0) good();
    else if (phaseRef.current !== "end" && !(i === shop.at && askRef.current)) face(i, "happy", 800);
  };

  const onChick = () => {
    touch();
    fx.haptic(8);
    playPeep();
    flashChick("happy", 900);
  };

  /* ---------- 냠냠 ---------- */

  /** 이 친구들이 맨 위 덩이를 한 입씩 */
  const bite = (list: number[]) => {
    const l = layoutRef.current;
    if (!l) return;
    list.forEach((i) => {
      const s = shop.stands[i];
      const b = s.balls.at(-1);
      if (!b) return;
      const from = { x: l.spots[i].x, y: ballY(l, s.balls.length - 1) };
      s.balls = s.balls.slice(0, -1);
      if (!s.balls.length) s.ate = true;
      send({ flavor: b.flavor, from, to: { x: l.spots[i].friend.x, y: mouthY(l, l.spots[i], roundRef.current.guests[i]) }, ms: 230, lift: 6, turn: 60, end: 0.3 });
    });
    playChomp();
    redraw();
  };

  /** 이 친구가 다 먹어 버리고 숫자만 남는다 */
  const gobble = (i: number, done: () => void) => {
    const s = shop.stands[i];
    const n = s.balls.length;
    const gap = Math.max(60, Math.min(130, 620 / n));
    setMoods((m) => ({ ...m, [i]: "eating" }));
    for (let k = 0; k < n; k++) after(k * gap, () => bite([i]));
    after(n * gap + 200, () => {
      face(i, "happy", 900);
      done();
    });
  };

  const finish = () => {
    const r = roundRef.current;
    const count = shop.stands.length;
    const quick = r.lv.way === "numeral";
    setPhase("end");
    dropIdle();
    // 하나, 둘, 셋, 넷: 숫자판과 친구가 차례로 통통 (수가 하나 커지면 음도 하나 올라간다)
    shop.stands.forEach((s, i) =>
      after(i * WAVE_MS, () => {
        knock(i);
        hop(i);
        wobble(i, 2);
        playLand(s.goal - 1);
        if (quick) setRecall(i + 1);
      }),
    );
    let t = count * WAVE_MS + 420;
    if (!quick) {
      const most = Math.max(...shop.stands.map((s) => s.balls.length));
      const step = Math.max(95, Math.min(BITE_MS, 900 / most));
      after(t, () => setMoods(Object.fromEntries(shop.stands.map((_, i) => [i, "eating" as Mood]))));
      for (let k = 0; k < most; k++) after(t + k * step, () => bite(shop.stands.map((_, i) => i).filter((i) => shop.stands[i].balls.length > 0)));
      t += most * step + 220;
    }
    after(t, () => {
      setMoods({});
      speak(saidIn("small", P.scoopThanks), { pitch: 1.35 });
      fx.haptic([12, 40, 12, 40, 18]);
      const l = layoutRef.current;
      if (l) {
        burst(l.shopW / 2, l.top - l.ball, "confetti", { count: 26 });
        shop.stands.forEach((_, i) => burst(l.spots[i].friend.x, l.spots[i].friend.y - l.friend * 0.8, "hearts", { count: 3 }));
      }
      const mashed = guard.isMashing();
      after(STAR_MS, () => {
        // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
        if (r.plan.guided || !mashed) report.win();
        onWin();
      });
      after(NEXT_MS, nextRound);
    });
  };

  /* ---------- 그리기 ---------- */

  const left = asking && !busy.current ? shop.need : 0;
  const op = shop.now?.op ?? 0;
  const lit: ScoopOp | null = helping && left ? (left > 0 ? "more" : "less") : null;
  const views = shop.stands.map((s, i) => ({
    guest: round.guests[i],
    balls: s.balls,
    came: s.came,
    done: s.done,
    op: s.op,
    shown: shown[i] ?? 0,
    mood: moods[i] ?? (phase === "end" ? "cheer" : i === shop.at && asking ? "hungry" : "idle"),
    look: i === shop.at && asking && i > 0 ? { x: lv.way === "same" ? 0.2 : -1, y: -1 } : undefined,
    // 많이 먹은 친구일수록 배가 볼록
    fullness: s.done ? (1 - s.balls.length / s.goal) * (0.35 + 0.65 * (s.goal / lv.max)) : 0,
    ghosts: lit === "more" && i === shop.at ? left : 0,
  }));
  const tip = finger && left && layout ? (left > 0 ? { x: layout.tubs[1].x, y: layout.tubs[1].y - layout.tub * 0.08 } : { x: layout.spots[shop.at].x, y: ballY(layout, shop.now.balls.length - 1) }) : null;

  return (
    <GameFrame scene="scoop" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="아이스크림 하나 더" emoji="🍦➕" shortTitle={false} />

      <div
        ref={boxRef}
        data-phase={phase}
        data-round={round.id}
        data-turn={shop.at}
        data-turns={lv.turns}
        data-way={lv.way}
        data-first={round.story.first}
        data-op={op}
        data-n={shop.now?.balls.length}
        data-goal={shop.now?.goal}
        data-need={left}
        data-asking={asking}
        data-helping={helping}
        data-guided={round.plan.guided}
        className="relative isolate z-[5] min-h-0 w-full flex-1"
      >
        {layout ? (
          <ScoopScene
            l={layout}
            roundId={round.id}
            place={round.place}
            stands={views}
            now={shop.at}
            flavors={round.flavors}
            call={asking && op && !busy.current ? { op: op > 0 ? "more" : "less", text: askLine(lv, op), stay: lv.way !== "same" } : null}
            glow={lit}
            level={phase === "play" && lv.way === "build" && op && shop.now.came ? (shop.before?.goal ?? 0) : 0}
            flyers={flyers}
            hat={hat}
            recall={recall}
            poke={poke}
            bind={bind}
            onTub={onTub}
            onStand={onStand}
            onFriend={onFriend}
          />
        ) : null}

        {/* 가게 주인 병아리: 뺀 덩이는 병아리가 냠 */}
        {layout ? (
          <button
            type="button"
            aria-label="병아리"
            onPointerDown={onChick}
            className="absolute leading-none"
            style={{
              left: layout.chick.x - layout.chick.s / 2,
              top: layout.chick.y - layout.chick.s,
              width: layout.chick.s,
              height: layout.chick.s,
              fontSize: layout.chick.s * 0.86,
              zIndex: 24,
              transform: `scale(${Math.min(1.24, 1 + fed * 0.05)})`,
              transformOrigin: "50% 100%",
              transition: "transform 0.3s cubic-bezier(0.3,1.6,0.5,1)",
            }}
          >
            <Chick mood={chickMood} wear="paperCap" />
          </button>
        ) : null}

        <AnimatePresence>
          {tip ? (
            <motion.span
              key="finger"
              className="pointer-events-none absolute text-5xl drop-shadow-lg sm:text-6xl short:text-4xl"
              style={{ left: tip.x, top: tip.y, x: "-42%", zIndex: 52 }}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: [16, 0, 16] }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ y: { duration: 0.85, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
            >
              <Glyph emoji="👆" />
            </motion.span>
          ) : null}
        </AnimatePresence>

        {/* 다음 가게로: 잠깐 하얗게 */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-0 -top-32 bg-white"
          style={{ zIndex: 60 }}
          initial={false}
          animate={{ opacity: fade ? 1 : 0 }}
          transition={{ duration: fade ? FADE_MS / 1000 : 0.4 }}
        />
      </div>
    </GameFrame>
  );
}
