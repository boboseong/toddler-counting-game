import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  isSpeaking,
  playBubble,
  playDing,
  playFloat,
  playHat,
  playJump,
  playNote,
  playPop,
  playRain,
  playSnowFall,
  playSoft,
  playTap,
  playUmbrella,
  playWhoosh,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P, type Line } from "../lib/phrases";
import { saidBy } from "../lib/voices";
import {
  BALLOON_MOST,
  HINT_WAIT_MS,
  HOWMANY_FRIENDS,
  HOWMANY_GIFTS,
  HOWMANY_THEMES,
  NUM_COLORS,
  TENT_MOST,
  countStepMs,
  counterPhrase,
  howManyChoices,
  howManyLevel,
  mashLimitFor,
  pick,
  randomInt,
  randomIntExcept,
  shuffle,
  type HowManyGameLevel,
  type HowManyKind,
  type HowManyTheme,
} from "../lib/data";
import { Giving, SAY_MOST, howManyLayout, type Folk, type Thing } from "../lib/howmany";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { HowManyScenery, HowManyStage, MiniGifts, type HowManySay } from "../art/howmany";
import type { Mood } from "../art/types";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 몇 개 줄까? (친구가 몇 명인지 알아보고 그 숫자를 누른다).
 * 비가 오면 우산, 눈이 오면 모자, 하늘로 날아갈 때는 풍선을 친구마다 하나씩 준다. 숫자 카드를 누르면 꼭 그 숫자만큼
 * 카드에서 튀어나와 친구들에게 날아가고, 하나 도착할 때마다 하나, 둘, 셋 하고 센다.
 * - 딱 맞으면 다 같이 신난다: 소나기가 쏴아 쏟아졌다 그치고 무지개가 뜬다 · 눈사람이 뿅 나온다 · 다 같이 하늘로 떠오른다
 * - 적으면 못 받은 친구가 흠뻑 젖어 부르르 떨고(눈이 털썩 쌓이고, 혼자 땅에 남고) "나도 우산 줘!" 한다.
 *   많으면 우산이 혼자 남아 폴짝거린다(모자를 두 개 쓴다, 풍선 두 개에 혼자 높이 뜬다). 틀렸다고 하지 않는다
 * - 다르게 누른 숫자는 흐려지고 그 판이 끝날 때까지 다시 눌리지 않는다. 다른 숫자를 누르면 앞서 준 것은 카드로 돌아가고
 *   새로 누른 숫자만큼 처음부터 다시 나온다 (누른 숫자는 늘 그 숫자만큼이다)
 * - 말하는 동안에도, 날아가는 동안에도 누를 수 있다. 친구를 누르면 언제든 하나씩 세어 준다
 * 같이 하는 판(어려워한 다음 판): 친구들이 처음부터 빛나고, 다 눌러 세면 같은 색 숫자가 빛난다. 다른 숫자는 눌러도
 * 까딱할 뿐이고, 단계 기록에는 넣지 않는다.
 */

interface Round {
  id: number;
  lv: HowManyGameLevel;
  plan: RoundPlan;
  theme: HowManyTheme;
  kind: HowManyKind;
  /** 줄 개수 (아직 없는 친구 수) = 답 */
  need: number;
  friends: Folk[];
  choices: number[];
}

type Tent = "none" | "shut" | "open" | "gone";

/** 텐트 문이 열려 있는 시간: 셀 것이 많으면 조금 더 */
const peekMs = (n: number) => 1400 + n * 420;
/** 못 받은 친구가 다시 조르는 간격 · 몇 번까지 */
const BEG_MS = 1500;
const BEG_TIMES = 3;
/** 다 받고 나서 다음 판까지 */
const PARTY_MS = 3500;
const CLEAR_MS = 240;
const MAX_HINTS = 2;

const THEME_FROM = () => randomInt(0, HOWMANY_THEMES.length - 1);

/** 앞 판(prev)과 날씨 · 수 · 친구가 겹치지 않게 다음 판을 만든다 */
function makeRound(level: number, plan: RoundPlan, prev: Round | null): Round {
  const id = prev ? prev.id + 1 : 0;
  const lv = howManyLevel(level);
  // 같이 하는 판은 다 보이게. 새 단계의 첫 판은 그 단계의 새로운 방식부터
  const kind = plan.guided
    ? "show"
    : !prev || prev.lv !== lv || plan.challenge
      ? lv.kinds[0]
      : pick(lv.kinds, lv.kinds.length > 1 ? prev.kind : undefined);
  const max = kind === "tent" ? Math.min(lv.max, TENT_MOST) : lv.max;
  // 놀이에 들어와 첫 판은 둘부터 (하나면 하나씩 받는다는 것이 보이기 전에 끝난다)
  const need = randomIntExcept(prev ? lv.min : Math.max(2, lv.min), max, prev?.need);
  const has = kind === "have" ? randomInt(1, need > 4 ? 3 : 2) : 0;
  const total = need + has;
  const order = prev ? HOWMANY_THEMES.indexOf(prev.theme) + 1 : THEME_FROM();
  const theme = [0, 1, 2]
    .map((i) => HOWMANY_THEMES[(order + i) % HOWMANY_THEMES.length])
    .find((t) => t !== "balloon" || total <= BALLOON_MOST)!;
  const all = HOWMANY_FRIENDS.map((_, i) => i);
  const one = pick(all, prev?.friends[0].who);
  const mix = shuffle(all);
  const holders = shuffle(Array.from({ length: total }, (_, i) => i)).slice(0, has);
  const friends: Folk[] = Array.from({ length: total }, (_, i) => ({
    id: `${id}-${i}`,
    who: lv.mixed ? mix[i % mix.length] : one,
    has: holders.includes(i),
  }));
  return { id, lv, plan, theme, kind, need, friends, choices: howManyChoices(need, lv).sort((a, b) => a - b) };
}

export default function HowManyGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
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
  const { theme, need } = round;
  const gift = HOWMANY_GIFTS[theme];

  const [won, setWonState] = useState(false);
  const wonRef = useRef(false);
  const setWon = (v: boolean) => {
    wonRef.current = v;
    setWonState(v);
  };
  /** 지금 준 숫자 */
  const [given, setGivenState] = useState<number | null>(null);
  const givenRef = useRef<number | null>(null);
  const setGiven = (v: number | null) => {
    givenRef.current = v;
    setGivenState(v);
  };
  /** 다르게 누른 숫자 (흐려지고 다시 눌리지 않는다) */
  const [tried, setTriedState] = useState<number[]>([]);
  const triedRef = useRef<number[]>([]);
  const setTried = (v: number[]) => {
    triedRef.current = v;
    setTriedState(v);
  };
  /** 아이가(또는 병아리가) 짚어 센 친구 → 번호 */
  const [counted, setCountedState] = useState<Record<number, number>>({});
  const countedRef = useRef<Record<number, number>>({});
  const setCounted = (v: Record<number, number>) => {
    countedRef.current = v;
    setCountedState(v);
  };
  const [tent, setTentState] = useState<Tent>(round.kind === "tent" ? "shut" : "none");
  const tentRef = useRef<Tent>(tent);
  const setTent = (v: Tent) => {
    tentRef.current = v;
    setTentState(v);
  };
  const [things, setThings] = useState<{ id: number; k: number }[]>([]);
  const [moods, setMoods] = useState<Record<number, Mood>>({});
  const [gaps, setGaps] = useState<number[]>([]);
  const [glowCard, setGlowCard] = useState(false);
  const [help, setHelp] = useState(false);
  const [says, setSays] = useState<HowManySay[]>([]);
  /** 남았을 때 병아리의 말풍선 */
  const [left, setLeft] = useState(false);
  const [finger, setFinger] = useState(false);
  const [wiggle, setWiggle] = useState<{ n: number; at: number } | null>(null);

  const simRef = useRef<Giving | null>(null);
  if (!simRef.current) simRef.current = new Giving();
  const sim = simRef.current;
  const [chickMood, flashChick] = useMood(won ? "cheer" : "idle");

  const tries = useRef(0);
  const hints = useRef(0);
  const taps = useRef(0);
  const touched = useRef(false);
  const sayId = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const tentTimer = useRef<number | null>(null);
  /** 준 다음에 이어질 일 (다른 숫자를 누르면 취소한다) */
  const soonTimers = useRef<number[]>([]);
  /** 병아리가 대신 세어 주는 중 (아무거나 누르면 멈춘다) */
  const showing = useRef<number[]>([]);
  const cardEls = useRef(new Map<number, HTMLSpanElement>());
  /** 이번에 놀러 와서 이미 나온 날씨 ("비가 온다!" 는 처음 한 번만) */
  const seen = useRef(new Set<HowManyTheme>());

  const [stageRef, stage] = useBox<HTMLDivElement>();
  const [restRef, rest] = useBox<HTMLDivElement>();
  const ready = stage.w > 60 && stage.h > 60 && rest.h > 60;
  const top = stage.h - rest.h;
  const layout = useMemo(
    () => (ready ? howManyLayout(stage.w, stage.h, top, round.friends.length, round.choices.length, theme) : null),
    [ready, stage.w, stage.h, top, round.friends.length, round.choices.length, theme],
  );
  useLayoutEffect(() => {
    sim.layout = layout;
    sim.place();
  }, [sim, layout]);

  /* ---------- 자잘한 도구 ---------- */

  const drop = (t: { current: number | null }) => {
    if (t.current) window.clearTimeout(t.current);
    t.current = null;
  };
  const dropAll = (t: { current: number[] }) => {
    t.current.forEach((id) => window.clearTimeout(id));
    t.current = [];
  };
  const soon = (ms: number, fn: () => void) => {
    soonTimers.current.push(after(ms, fn));
  };

  const face = (list: number[], mood: Mood, ms?: number) => {
    setMoods((m) => ({ ...m, ...Object.fromEntries(list.map((i) => [i, mood])) }));
    if (ms)
      after(ms, () =>
        setMoods((m) => ({ ...m, ...Object.fromEntries(list.filter((i) => m[i] === mood).map((i) => [i, "idle" as Mood])) })),
      );
  };

  const burst = (x: number, y: number, kind: Parameters<typeof fx.burst>[2], opts: { count: number; color?: string }) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (r) fx.burst(r.left + x, r.top + y, kind, opts);
  };

  const say = (text: string, who: number, ms: number) => {
    const id = ++sayId.current;
    setSays([{ id, text, who }]);
    after(ms, () => setSays((list) => list.filter((v) => v.id !== id)));
  };

  const nameOf = (i: number) => HOWMANY_FRIENDS[roundRef.current.friends[i].who];

  /** 앞의 말(칭찬 등)이 끝난 뒤에. 그 전에 아이가 누르기 시작했으면 하지 않는다 */
  const askWhenQuiet = (minMs: number, line: Line) => {
    const deadline = performance.now() + minMs + 4000;
    const tick = (ms: number) =>
      after(ms, () => {
        if (touched.current || wonRef.current) return;
        if (isSpeaking() && performance.now() < deadline) tick(100);
        else speak(line, { pitch: 1.25 });
      });
    tick(minMs);
  };

  const askLine = (r: Round) =>
    r.plan.guided ? P.countScene : r.kind === "have" ? P.howManyMore(HOWMANY_GIFTS[r.theme]) : P.howManyAsk(HOWMANY_GIFTS[r.theme]);

  /* ---------- 세기 ---------- */

  /** 이 친구의 번호: 받은 것에 적힌 번호, 이미 센 번호, 아니면 그다음 번호 */
  const orderOf = (i: number): { n: number; fresh: boolean } => {
    const on = sim.things.find((t) => t.owner === sim.bodies[i] && t.slot === 0 && t.k > 0 && t.state === "on");
    if (on) return { n: on.k, fresh: false };
    if (countedRef.current[i]) return { n: countedRef.current[i], fresh: false };
    const held = sim.bare().length - sim.without().length;
    return { n: held + Object.keys(countedRef.current).length + 1, fresh: true };
  };

  const countOne = (i: number) => {
    const { n, fresh } = orderOf(i);
    if (fresh) setCounted({ ...countedRef.current, [i]: n });
    playPop(n);
    speak(P.count(n), { rate: 0.85, pitch: 1.2 });
    const b = sim.bodies[i];
    sim.hop([b], 4.6);
    face([i], "happy", 700);
    if (layout) burst(b.x, b.y - layout.s * 0.6, "pop", { count: 5, color: NUM_COLORS[(n - 1) % NUM_COLORS.length] });
    return n;
  };

  /** 병아리가 대신 하나씩 짚어 센다 */
  const countForChild = (done: () => void) => {
    dropAll(showing);
    setCounted({});
    const list = sim.without();
    const base = sim.bare().length - list.length;
    const step = countStepMs(list.length);
    list.forEach((b, j) => showing.current.push(after(j * step, () => countOne(b.i))));
    showing.current.push(after(list.length * step + 350, done));
    return base;
  };

  /* ---------- 텐트 ---------- */

  const openTent = () => {
    const r = roundRef.current;
    if (tentRef.current !== "shut" && tentRef.current !== "open") return;
    const was = tentRef.current;
    setTent("open");
    drop(tentTimer);
    tentTimer.current = after(peekMs(r.need), () => {
      if (tentRef.current !== "open") return;
      setTent("shut");
      setCounted({});
      if (!touched.current && r.id === 0) setFinger(true);
    });
    if (was === "open") return;
    playWhoosh();
    playJump();
    sim.hop(sim.bodies, 3.6);
    face(sim.bodies.map((b) => b.i), "happy", peekMs(r.need));
    after(120, () => {
      if (!wonRef.current && !sim.busy) speak(saidBy(nameOf(0), P.howManyPeek), { pitch: 1.35 });
    });
  };

  /* ---------- 도와주기 ---------- */

  const scheduleIdle = () => {
    drop(idleTimer);
    if (hints.current >= MAX_HINTS) return;
    const r = roundRef.current;
    idleTimer.current = after(HINT_WAIT_MS + r.need * 350, () => {
      if (wonRef.current || sim.busy) {
        scheduleIdle();
        return;
      }
      hints.current += 1;
      report.idle();
      if (r.plan.guided) {
        // 같이 하는 판: 대신 세어 주지 않고 할 일을 다시 알려 준다
        const all = Object.keys(countedRef.current).length >= r.need;
        speak(all ? P.sameColor : P.countScene, { pitch: 1.25 });
        sim.hop(sim.without(), 3.6);
      } else if (hints.current === 1) {
        if (tentRef.current === "shut") openTent();
        drop(tentTimer);
        speak(P.countTogether, { pitch: 1.25 });
        showing.current.push(after(1100, () => countForChild(() => speak(askLine(r), { interrupt: false, pitch: 1.25 }))));
      } else {
        setGlowCard(true);
        setHelp(true);
        speak(P.lookAndPress, { pitch: 1.25 });
      }
      scheduleIdle();
    });
  };

  /** 누를 때마다: 기다리던 도움을 처음부터 다시 잰다 */
  const touch = () => {
    touched.current = true;
    setFinger(false);
    dropAll(showing);
    scheduleIdle();
  };

  /* ---------- 판 시작 ---------- */

  useLayoutEffect(() => {
    sim.setRound(round.friends, round.theme, round.kind);
    setThings(sim.things.map((t) => ({ id: t.id, k: t.k })));
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    const g = HOWMANY_GIFTS[r.theme];
    guard.unlock();
    report.start(r.plan.guided, r.need);
    prefetchSpeech([
      askLine(r),
      P.howManyLeft(g),
      ...P.howManyFit,
      P.itemCount(g, r.need),
      ...saidBy(HOWMANY_FRIENDS[r.friends[r.friends.length - 1].who], P.howManyMe(g)),
      ...(r.kind === "tent" ? saidBy(HOWMANY_FRIENDS[r.friends[0].who], P.howManyPeek) : []),
      ...Array.from({ length: Math.min(r.need, SAY_MOST) }, (_, i) => P.count(i + 1)),
    ]);
    const first = !seen.current.has(r.theme);
    seen.current.add(r.theme);
    if (r.theme === "rain") playRain(0.25, 1300);
    if (r.kind === "have") setGaps(r.friends.flatMap((f, i) => (f.has ? [] : [i])));
    const wait = 300 + Math.min(700, r.friends.length * 90) + (r.plan.challenge ? 700 : 0);
    askWhenQuiet(wait, [
      ...(first ? [P.howManyScene[r.theme]] : []),
      ...(r.kind === "tent" ? [P.howManyTent] : [askLine(r)]),
    ]);
    if (r.kind === "tent") after(wait + 1500, () => (touched.current ? undefined : openTent()));
    scheduleIdle();
    return () => {
      drop(idleTimer);
      drop(tentTimer);
    };
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    sim.leave();
    after(CLEAR_MS, () => {
      clearAll();
      drop(idleTimer);
      drop(tentTimer);
      soonTimers.current = [];
      showing.current = [];
      guard.resetRound();
      tries.current = 0;
      hints.current = 0;
      taps.current = 0;
      touched.current = false;
      setWon(false);
      setGiven(null);
      setTried([]);
      setCounted({});
      setMoods({});
      setGaps([]);
      setGlowCard(false);
      setHelp(false);
      setSays([]);
      setLeft(false);
      setFinger(false);
      setWiggle(null);
      const r = makeRound(levelRef.current, planRef.current(), roundRef.current);
      setTent(r.kind === "tent" ? "shut" : "none");
      roundRef.current = r;
      setRound(r);
    });
  };

  /* ---------- 누르기 ---------- */

  /** 다 받고 신난 동안 누르면 다 같이 폴짝 */
  const cheerTap = (x?: number, y?: number) => {
    sim.hop(sim.bodies, 4.4);
    playNote(taps.current++);
    if (x !== undefined && y !== undefined) burst(x, y, "sparkle", { count: 5 });
  };

  const onFriend = (i: number) => {
    const r = roundRef.current;
    touch();
    if (wonRef.current) {
      cheerTap();
      return;
    }
    const b = sim.bodies[i];
    if (!b) return;
    if (b.f.has) {
      // 벌써 있는 친구: 빙그르르 자랑만 한다 (세지 않는다)
      sim.hop([b], 4);
      sim.twirl(b);
      face([i], "happy", 700);
      playBubble(1);
      return;
    }
    if (sim.busy) {
      sim.hop([b], 3.6);
      playTap();
      return;
    }
    if (tentRef.current === "open") openTent();
    countOne(i);
    if (r.plan.guided && Object.keys(countedRef.current).length >= r.need && !glowCard) {
      setGlowCard(true);
      soon(650, () => speak(P.sameColor, { interrupt: false, pitch: 1.25 }));
    }
  };

  /** 다르게 누른 숫자를 센다 (흐려지고, 이 판에서는 다시 눌리지 않는다) */
  const countMiss = (n: number) => {
    if (triedRef.current.includes(n)) return;
    tries.current += 1;
    setTried([...triedRef.current, n]);
    report.wrong(n);
    report.miss();
  };

  const onCard = (index: number) => {
    const r = roundRef.current;
    const n = r.choices[index];
    touch();
    if (wonRef.current) {
      cheerTap();
      return;
    }
    if (triedRef.current.includes(n) || !layout) return;
    if (r.plan.guided && n !== r.need) {
      // 같이 하는 판: 다른 숫자는 까딱할 뿐이다
      setWiggle({ n, at: performance.now() });
      playTap();
      return;
    }
    const now = givenRef.current;
    // 이미 맞는 숫자를 눌러서 날아가는 중이면 그대로 둔다
    if (now === n || now === r.need || !guard.accept()) {
      guard.noteIgnored();
      return;
    }
    if (now !== null) countMiss(now);
    dropAll(soonTimers);
    fx.haptic(14);
    playSoft();
    setGiven(n);
    setGaps(r.kind === "have" ? sim.bare().map((b) => b.i) : []);
    setCounted({});
    setSays([]);
    setLeft(false);
    setGlowCard(false);
    setMoods({});
    const card = layout.cards[index];
    const send = () => {
      sim.give(n, { x: card.x + card.w / 2, y: card.y + card.h * 0.42 });
      setThings(sim.things.map((t) => ({ id: t.id, k: t.k })));
      prefetchSpeech([P.itemCount(HOWMANY_GIFTS[r.theme], n)]);
    };
    if (tentRef.current === "shut" || tentRef.current === "open") {
      // 텐트를 휙 걷고 나서
      const shut = tentRef.current === "shut";
      drop(tentTimer);
      setTent("gone");
      sim.sheltered = false;
      playWhoosh();
      sim.takeBack();
      soon(shut ? 520 : 320, send);
    } else send();
  };

  /* ---------- 움직임이 알려 주는 일 ---------- */

  const onLand = (t: Thing) => {
    const r = roundRef.current;
    const n = givenRef.current ?? 0;
    const l = sim.layout;
    if (r.theme === "rain") playUmbrella(t.k);
    else if (r.theme === "snow") playHat(t.k);
    else playFloat(t.k);
    if (n > SAY_MOST) playPop(Math.min(t.k, 14));
    else speak(P.count(t.k), { rate: 0.9, pitch: 1.2 });
    fx.haptic(9);
    // 많이 줄 때는 줄줄이 도착해서 조각까지 터지면 어수선하다 (느린 폰에서는 끊긴다)
    if (l && n <= 10) burst(t.x, t.y - l.s * (r.theme === "snow" ? 0.3 : 0.7), "pop", { count: n <= SAY_MOST ? 5 : 3, color: NUM_COLORS[(t.k - 1) % NUM_COLORS.length] });
    const who = t.owner?.i;
    if (who === undefined) return;
    setGaps((g) => (g.includes(who) ? g.filter((i) => i !== who) : g));
    face([who], t.slot > 0 ? "surprised" : "happy", t.slot > 0 ? 1400 : undefined);
  };

  /** 못 받은 친구들이 있다 */
  const tooFew = (r: Round) => {
    const cold = sim.without();
    if (cold.length === 0) return;
    const ids = cold.map((b) => b.i);
    // 맨 앞줄에 있는 마지막 친구가 말한다 (말풍선이 다른 친구를 가리지 않게)
    const speaker = cold[cold.length - 1].i;
    const g = HOWMANY_GIFTS[r.theme];
    setGaps(ids);
    face(ids, "surprised");
    sim.drench(cold);
    if (r.theme === "rain") playRain(0.9, 800);
    if (r.theme === "snow") playSnowFall();
    if (r.theme === "balloon") {
      playJump();
      sim.hop(cold, 5.4);
    }
    const beat = r.theme === "balloon" ? 300 : 620;
    soon(beat, () => {
      face(ids, "hmm");
      if (r.theme !== "balloon") sim.shake(cold, 0.7);
      speak(saidBy(nameOf(speaker), P.howManyMe(g)), { pitch: 1.35 });
      say(P.howManyMe(g), speaker, 2200);
    });
    for (let i = 1; i <= BEG_TIMES; i++)
      soon(beat + i * BEG_MS, () => {
        sim.hop(cold, 5);
        playTap();
      });
  };

  /** 친구보다 많이 줬다 */
  const tooMany = (r: Round) => {
    const g = HOWMANY_GIFTS[r.theme];
    flashChick("surprised", 1500);
    setLeft(true);
    after(2600, () => setLeft(false));
    const loaded = [...new Set(sim.given().filter((t) => t.slot > 0 && t.owner).map((t) => t.owner!))];
    if (loaded.length > 0) {
      sim.shake(loaded, 0.5);
      face(loaded.map((b) => b.i), "surprised", 1600);
      if (r.theme === "balloon") playWhoosh();
    }
    speak(P.howManyLeft(g), { pitch: 1.25 });
  };

  const onSettle = () => {
    const r = roundRef.current;
    const n = givenRef.current;
    if (n === null || wonRef.current) return;
    if (n === r.need) {
      win();
      return;
    }
    countMiss(n);
    playSoft();
    // 숫자만 있던 카드에는 그 수만큼 점이 나온다
    setHelp(true);
    if (n < r.need) tooFew(r);
    else tooMany(r);
    // 남은 숫자가 하나뿐이거나 두 번 다르게 눌렀으면 맞는 숫자가 빛난다
    if (tries.current >= 2 || r.choices.length - triedRef.current.length <= 1) soon(1900, () => setGlowCard(true));
  };

  /** 딱 맞게 하나씩! */
  const win = () => {
    const r = roundRef.current;
    const l = sim.layout;
    const g = HOWMANY_GIFTS[r.theme];
    setWon(true);
    drop(idleTimer);
    drop(tentTimer);
    dropAll(soonTimers);
    dropAll(showing);
    setGlowCard(false);
    setGaps([]);
    setSays([]);
    setLeft(false);
    playDing();
    fx.haptic([10, 40, 10]);
    sim.celebrate();
    const everyone = sim.bodies.map((b) => b.i);
    face(everyone, "cheer");
    if (r.theme === "rain") {
      sim.storm = 3.4;
      playRain(1, 1100);
      after(900, () => (sim.storm = 0.12));
    } else if (r.theme === "snow") {
      sim.storm = 2.6;
      after(750, () => playJump());
      after(1500, () => (sim.storm = 0.8));
    } else {
      after(350, () => playWhoosh());
    }
    if (l) burst(l.w / 2, l.spots[0].y - l.s, "stars", { count: 12 });
    const line = [P.itemCount(g, r.need), P.howManyFit[r.id % P.howManyFit.length]];
    after(220, () => speak(line, { interrupt: false, pitch: 1.25 }));
    const doneAt = Math.min(2300, 300 + speakDuration(line));
    const mashed = guard.isMashing(mashLimitFor(r.need));
    after(doneAt, () => {
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다). 막 두드리다 맞은 판은 별만 준다
      if (r.plan.guided || !mashed) report.win();
      onWin();
    });
    after(Math.max(PARTY_MS, doneAt + 1200), nextRound);
  };

  // 셈하는 것은 한 번 만들어 계속 쓰므로, 알려 주는 일은 늘 지금의 함수로 받는다
  sim.on = {
    come: (b, order) => {
      if (roundRef.current.kind !== "tent") playPop(Math.min(order, 14));
      if (b.f.has) face([b.i], "happy", 900);
    },
    out: () => {
      const el = cardEls.current.get(givenRef.current ?? -1);
      el?.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.12,.86)" }, { transform: "scale(1)" }], { duration: 170 });
    },
    land: onLand,
    settle: onSettle,
  };

  /* ---------- 그리기 ---------- */

  const short = stage.h > 0 && stage.h < 520;
  const guided = round.plan.guided;
  const glow = guided && !won && given === null ? round.friends.flatMap((f, i) => (f.has || counted[i] ? [] : [i])) : [];
  const total = P.itemCount(gift, need).replace("!", "");
  const question =
    round.kind === "tent" && (tent === "shut" || tent === "open")
      ? P.howManyTent
      : round.kind === "have"
        ? P.howManyMore(gift)
        : P.howManyAsk(gift);

  return (
    <GameFrame buddy={false} challenge={round.plan.challenge}>
      <div
        ref={stageRef}
        data-phase={won ? "win" : "play"}
        data-round={round.id}
        data-need={need}
        data-theme={theme}
        data-kind={round.kind}
        data-given={given ?? ""}
        data-guided={guided}
        onPointerDown={(e) => {
          if (won && e.target === e.currentTarget) cheerTap(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
        }}
        className="absolute inset-0 isolate overflow-hidden"
      >
        <AnimatePresence initial={false}>
          {layout ? <HowManyScenery key={round.id} theme={theme} l={layout} win={won} /> : null}
        </AnimatePresence>
        {layout ? (
          <>
            <HowManyStage
              sim={sim}
              layout={layout}
              theme={theme}
              friends={round.friends}
              gifts={things}
              moods={moods}
              counted={counted}
              glow={glow}
              gaps={gaps}
              tent={tent}
              says={says}
              onFriend={onFriend}
              onTent={() => {
                touch();
                openTent();
              }}
            />
            {round.choices.map((n, i) => {
              const c = layout.cards[i];
              const off = tried.includes(n) && given !== n;
              const chosen = won && n === need;
              const dim = tried.includes(n);
              const pictures = round.lv.pictures || help || guided;
              const color = NUM_COLORS[(n - 1) % NUM_COLORS.length];
              return (
                <motion.button
                  key={`${round.id}-${n}`}
                  initial={{ scale: 0, opacity: 0, y: 40 }}
                  animate={
                    chosen
                      ? { scale: 1.22, opacity: 1, y: -c.h * 0.12, x: layout.w / 2 - (c.x + c.w / 2) }
                      : won
                        ? { scale: 0, opacity: 0, y: 30, x: 0 }
                        : { scale: dim ? 0.86 : 1, opacity: dim ? 0.4 : 1, y: 0, x: 0 }
                  }
                  transition={{ type: "spring", stiffness: 330, damping: 19, delay: given === null && !dim ? 0.25 + i * 0.08 : 0 }}
                  whileTap={dim ? undefined : { scale: 0.92 }}
                  onPointerDown={() => onCard(i)}
                  aria-label={`${n}`}
                  aria-disabled={dim || undefined}
                  data-card={n}
                  className={`absolute touch-manipulation ${dim ? "pointer-events-none grayscale" : ""}`}
                  style={{ left: c.x, top: c.y, width: c.w, height: c.h, zIndex: chosen ? 230 : 220 }}
                >
                  {glowCard && n === need && !won ? (
                    <motion.span
                      className="pointer-events-none absolute -inset-3 rounded-[2.4rem] border-[7px] border-yellow-300"
                      style={{ boxShadow: "0 0 0 3px #fff, 0 0 22px 8px rgba(250,204,21,.85)" }}
                      animate={{ scale: [1, 1.07, 1], opacity: [1, 0.6, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  ) : null}
                  <span
                    ref={(el) => {
                      if (el) cardEls.current.set(n, el);
                      else cardEls.current.delete(n);
                    }}
                    className="absolute inset-0"
                    style={{ transformOrigin: "50% 100%" }}
                  >
                    <motion.span
                      key={wiggle?.n === n ? wiggle.at : 0}
                      animate={wiggle?.n === n ? { rotate: [0, -7, 7, -4, 0] } : {}}
                      transition={{ duration: 0.4 }}
                      className="absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] border-[5px] border-white text-white short:rounded-3xl short:border-4"
                      style={{ background: color, boxShadow: "0 8px 0 0 rgba(30,41,59,.22)", gap: c.h * 0.03, paddingBottom: pictures ? c.h * 0.02 : 0 }}
                    >
                      <span
                        className="leading-none"
                        style={{ fontSize: Math.min(c.h * (pictures ? 0.52 : 0.72), c.w * (n > 9 ? 0.6 : 0.8)), textShadow: "0 4px 0 rgba(0,0,0,.15)" }}
                      >
                        {n}
                      </span>
                      {pictures ? <MiniGifts theme={theme} n={n} w={c.w * 0.8} h={c.h * 0.27} /> : null}
                    </motion.span>
                  </span>
                  {off ? <span className="sr-only">다르게 누른 숫자</span> : null}
                </motion.button>
              );
            })}
            <AnimatePresence>
              {finger && tent === "shut" ? (
                <motion.span
                  key="finger"
                  className="pointer-events-none absolute text-6xl drop-shadow-lg short:text-4xl"
                  style={{ left: layout.w / 2, top: layout.tent.y + layout.tent.h * 0.55, x: "-42%", zIndex: 190 }}
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: [20, 2, 20] }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ y: { duration: 0.85, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
                >
                  <Glyph emoji="👆" />
                </motion.span>
              ) : null}
            </AnimatePresence>
          </>
        ) : null}
      </div>

      <TopBar onHome={onHome} stars={stars} title={short ? undefined : "몇 개 줄까?"} emoji="🔢☂️" />

      {/* 병아리가 묻는다 (가로로 눕힌 폰에서는 위쪽 줄 가운데) */}
      <div className="pointer-events-none relative z-10 flex shrink-0 items-center justify-center gap-3 px-3 pt-1 short:absolute short:left-[5.4rem] short:top-2.5 short:gap-3 short:p-0">
        <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-4xl" />
        <SpeechBubble tail="left" className="break-keep text-center text-2xl sm:text-3xl short:px-4 short:py-1.5 short:text-xl">
          {won ? (
            <span style={{ color: "#059669" }}>{total}!</span>
          ) : left ? (
            <span className="text-orange-600">{P.howManyLeft(gift)}</span>
          ) : (
            question
          )}
        </SpeechBubble>
      </div>
      <div ref={restRef} className="pointer-events-none min-h-0 w-full flex-1" aria-label={won ? `${gift.name} ${counterPhrase(need, gift.counter)}` : undefined} />
    </GameFrame>
  );
}
