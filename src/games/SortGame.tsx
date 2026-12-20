import { AnimatePresence, LayoutGroup, MotionConfig, motion, type PanInfo } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { playBonk, playDing, playPop, playTap, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P, type Line } from "../lib/phrases";
import {
  HINT_WAIT_MS,
  NUM_COLORS,
  SORT_COLORS,
  SORT_KINDS,
  SORT_MAX_IN_BASKET,
  SORT_SIZES,
  pick,
  randomInt,
  randomShortPraise,
  shuffle,
  sortLevel,
  type SortRule,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { GameFrame, ListenChip, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { BasketArt, sortKey, type SortColorId, type SortKindId } from "../art/sort";
import type { Mood } from "../art/types";
import { useMood } from "../fx/useMood";
import { fx } from "../fx/bus";

/*
 * 같은 것끼리 모으기.
 * 위쪽 깔개에 색 · 종류 · 크기가 다른 장난감(공 · 블록 · 자동차 · 컵)이 섞여 있고, 아래에 바구니가 둘이나 셋 있다.
 * "같은 색끼리 모아 줘!" (또는 "같은 물건끼리", "큰 것은 큰 바구니에, 작은 것은 작은 바구니에") 하면
 * 장난감을 하나씩 바구니에 넣는다. 장난감을 톡 눌러 들고 바구니를 톡 누르거나, 장난감을 끌어다 바구니에 놓는다.
 * - 바구니 모양이 기준을 알려 준다: 색으로 나누면 바구니가 그 색이고, 물건으로 나누면 이름표에 그 물건이 그려져 있고,
 *   크기로 나누면 큰 바구니와 작은 바구니가 있다
 * - 다른 바구니에 넣으면 장난감이 통 튕겨 나와 깔개로 돌아가고, 병아리가 "이건 빨간색이야!" 하며
 *   넣을 바구니가 바로 노랗게 빛난다 (그 장난감을 넣을 때까지). 다른 바구니에 넣은 판은 어려워한 판으로 친다
 * - 한참 아무것도 안 넣으면 장난감 하나가 들리고 넣을 바구니가 빛난다 ("반짝이는 바구니에 쏙!")
 * - 다 담으면 "다 모았다! 같이 세어 보자!" 하고 바구니마다 "하나, 둘, 셋! 빨간색 세 개!" 하고 세어 준다
 * 같이 하는 판(어려워한 다음 판)은 장난감이 하나씩 저절로 들리고 넣을 바구니가 빛나며, 다른 바구니는 눌러도 아무 일 없다.
 * 단계 기록에는 넣지 않는다.
 */

interface Toy {
  id: number;
  kind: SortKindId;
  color: SortColorId;
  big: boolean;
  /** 넣어야 할 바구니 */
  home: number;
}

interface BasketSpec {
  /** 세어 줄 때의 이름: "빨간색" · "자동차" · "큰 것" */
  label: string;
  counter: string;
  /** 색으로 나눌 때 바구니 색 */
  color?: SortColorId;
  /** 물건 · 크기로 나눌 때 이름표에 그릴 물건 */
  tag?: SortKindId;
  /** 크기로 나눌 때: 큰 바구니인지 작은 바구니인지 */
  size?: "big" | "small";
}

interface Round {
  id: number;
  rule: SortRule;
  baskets: BasketSpec[];
  toys: Toy[];
  plan: RoundPlan;
}

type Phase = "play" | "count" | "done";

const MAX_HINTS = 3;
const WIN_SHOW_MS = 2200;
/** 다른 바구니에 들어갔다가 튕겨 나오기까지 */
const BOUNCE_MS = 650;
/** 바구니 하나를 셀 때 한 개당 */
const COUNT_STEP_MS = 620;
/** 끌어다 놓을 때 바구니 둘레로 이만큼(px)은 넉넉하게 본다 */
const DROP_SLACK_PX = 24;

const COLOR_IDS = SORT_COLORS.map((c) => c.id) as SortColorId[];
const KIND_IDS = SORT_KINDS.map((k) => k.id) as SortKindId[];
const colorName = (c: SortColorId) => SORT_COLORS.find((x) => x.id === c)!.name;
const kindOf = (k: SortKindId) => SORT_KINDS.find((x) => x.id === k)!;

/** total 개를 n 바구니에 나눈다 (바구니마다 하나 이상, max 이하, 될수록 서로 다른 수) */
function splitCounts(total: number, n: number): number[] {
  let best: number[] = [];
  for (let tries = 0; tries < 12; tries++) {
    const c = Array.from({ length: n }, () => 1);
    for (let left = total - n; left > 0; ) {
      const i = randomInt(0, n - 1);
      if (c[i] >= SORT_MAX_IN_BASKET) continue;
      c[i] += 1;
      left -= 1;
    }
    best = c;
    if (new Set(c).size === n) break;
  }
  return best;
}

export default function SortGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;
  const prevRule = useRef<SortRule | undefined>(undefined);

  const newRound = (id: number): Round => {
    const lv = sortLevel(levelRef.current);
    const rule = lv.rules.length > 1 ? pick(lv.rules, prevRule.current) : lv.rules[0];
    prevRule.current = rule;
    const n = rule === "size" ? 2 : lv.baskets;
    // 나누는 기준이 아닌 것: 섞이지 않는 단계에서는 모두 같다
    const baseColor = pick(COLOR_IDS);
    const baseKind = pick(KIND_IDS);
    let baskets: BasketSpec[];
    if (rule === "color") {
      baskets = shuffle(COLOR_IDS)
        .slice(0, n)
        .map((c) => ({ label: colorName(c), counter: "개", color: c }));
    } else if (rule === "kind") {
      baskets = shuffle(KIND_IDS)
        .slice(0, n)
        .map((k) => ({ label: kindOf(k).name, counter: kindOf(k).counter, tag: k }));
    } else {
      baskets = shuffle(SORT_SIZES.map((z) => z.id)).map((z) => ({
        label: SORT_SIZES.find((x) => x.id === z)!.name,
        counter: "개",
        tag: baseKind,
        size: z,
      }));
    }
    const counts = splitCounts(lv.items, n);
    const toys: Toy[] = [];
    baskets.forEach((b, home) => {
      for (let j = 0; j < counts[home]; j++) {
        toys.push({
          id: toys.length,
          home,
          color: b.color ?? (lv.mix ? pick(COLOR_IDS) : baseColor),
          kind: b.tag && rule === "kind" ? b.tag : lv.mix && rule !== "size" ? pick(KIND_IDS) : baseKind,
          big: b.size ? b.size === "big" : lv.mix === "all" ? Math.random() < 0.5 : true,
        });
      }
    });
    // 크기로 나누는 판은 색도 섞어서, 크기 말고는 다르지 않다는 것을 보여 주지 않는다 (섞이는 단계만)
    if (rule === "size" && lv.mix) toys.forEach((t) => (t.color = pick(COLOR_IDS)));
    // 깔개 위 자리는 섞어서
    const order = shuffle(toys.map((t) => t.id));
    return { id, rule, baskets, toys: order.map((i, k) => ({ ...toys[i], id: k })), plan: planRef.current() };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  /** 장난감마다 들어간 바구니 (-1: 깔개 위) */
  const [place, setPlace] = useState<number[]>(() => round.toys.map(() => -1));
  const placeRef = useRef(place);
  placeRef.current = place;
  /** 바구니에 들어간 차례 (세어 줄 때 이 차례로 센다) */
  const order = useRef<number[]>([]);
  /** 들고 있는 장난감 */
  const [held, setHeldState] = useState<number | null>(null);
  const heldRef = useRef<number | null>(null);
  const setHeld = (v: number | null) => {
    heldRef.current = v;
    setHeldState(v);
  };
  /** 다른 바구니에 잠깐 들어간 장난감 (튕겨 나오기 전) */
  const [visit, setVisit] = useState<{ toy: number; basket: number } | null>(null);
  /** 넣을 바구니를 알려 준 장난감 (그 장난감을 들면 바구니가 빛난다) */
  const [shown, setShown] = useState<number[]>([]);
  const [shake, setShake] = useState<{ basket: number; n: number }>({ basket: -1, n: 0 });
  /** 다 담은 뒤 세는 중: 바구니 · 몇까지 셌는지 */
  const [counted, setCounted] = useState<{ basket: number; upTo: number }>({ basket: -1, upTo: 0 });
  /** 다 센 바구니들 (수가 남는다) */
  const [doneBaskets, setDoneBaskets] = useState<number[]>([]);
  const [nudge, setNudge] = useState(0);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");
  const [phase, setPhaseState] = useState<Phase>("play");
  const phaseRef = useRef<Phase>("play");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const roundRef = useRef(round);
  roundRef.current = round;
  const hints = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const basketRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragging = useRef(false);

  const [chickMood, flashChick] = useMood(phase === "count" || guard.locked ? "talk" : "idle");
  const lv = sortLevel(level);
  const guided = round.plan.guided;

  /* ---------- 가만히 있을 때 ---------- */

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  const firstLeft = () => placeRef.current.findIndex((p) => p < 0);

  const giveIdleHint = () => {
    idleTimer.current = null;
    if (phaseRef.current !== "play") return;
    if (guard.lockedRef.current || dragging.current) {
      scheduleIdle();
      return;
    }
    if (hints.current >= MAX_HINTS) return;
    hints.current += 1;
    // 들고 있는 장난감 (없으면 남은 것 하나를 든다) 의 바구니가 빛난다
    const t = heldRef.current ?? firstLeft();
    if (t < 0) return;
    report.idle();
    setHeld(t);
    setShown((s) => (s.includes(t) ? s : [...s, t]));
    guard.lock(speakDuration(P.sortGlow));
    speak(P.sortGlow, { pitch: 1.25 });
    scheduleIdle();
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + extra);
  };

  /* ---------- 판 ---------- */

  /** 같이 하는 판: 남은 장난감 하나를 저절로 든다 */
  const liftNextGuided = () => {
    if (!roundRef.current.plan.guided) return;
    const t = firstLeft();
    if (t >= 0) setHeld(t);
  };

  useEffect(() => {
    report.start(round.plan.guided);
    const ask = P.sortAsk(round.rule);
    const line: Line = round.id === 0 ? [P.sortIntro, ask] : [ask];
    if (round.plan.guided) line.push(P.sortGlow);
    prefetchSpeech([...line, P.sortDone]);
    const ms = 400 + speakDuration(line);
    guard.lock(ms);
    after(400, () => speak(line, { interrupt: false, pitch: 1.25 }));
    // 장난감들이 깔개 위로 통통 쏟아진다
    round.toys.forEach((_, j) => after(150 + j * 70, () => playPop((j % 6) + 1)));
    if (round.plan.guided) after(ms, liftNextGuided);
    scheduleIdle(ms);
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    hints.current = 0;
    order.current = [];
    guard.resetRound();
    const r = newRound(roundRef.current.id + 1);
    setPlace(r.toys.map(() => -1));
    setHeld(null);
    setVisit(null);
    setShown([]);
    setCounted({ basket: -1, upTo: 0 });
    setDoneBaskets([]);
    setBanner(false);
    setPhase("play");
    setRound(r);
  };

  /* ---------- 넣기 ---------- */

  /** 다른 바구니에 넣었을 때 병아리가 하는 말: 나누는 기준에서 이 장난감이 무엇인지 */
  const whatItIs = (t: Toy): string => {
    const rule = roundRef.current.rule;
    if (rule === "color") return P.sortIsColor(colorName(t.color));
    if (rule === "kind") return P.sortIsKind(kindOf(t.kind).name);
    return P.sortIsSize(t.big);
  };

  const put = (toy: number, basket: number) => {
    if (phaseRef.current !== "play" || visit) return;
    if (placeRef.current[toy] !== -1) return;
    if (!guard.accept()) return;
    const r = roundRef.current;
    const t = r.toys[toy];
    clearIdle();
    if (basket === t.home) {
      const next = [...placeRef.current];
      next[toy] = basket;
      placeRef.current = next;
      setPlace(next);
      order.current.push(toy);
      setHeld(null);
      const n = next.filter((p) => p === basket).length;
      playPop(n);
      fx.haptic(12);
      after(260, () => fx.burstAt(basketRefs.current[basket], "sparkle", { count: 5 }));
      if (next.every((p) => p >= 0)) {
        after(500, finish);
        return;
      }
      if (r.plan.guided) after(350, liftNextGuided);
      scheduleIdle();
      return;
    }
    // 같이 하는 판: 다른 바구니는 아무 일 없다
    if (r.plan.guided) {
      scheduleIdle();
      return;
    }
    // 다른 바구니: 들어갔다가 통 튕겨 나오고, 무엇인지 알려 주고, 넣을 바구니가 빛난다
    report.miss();
    setHeld(toy);
    setVisit({ toy, basket });
    playTap();
    const line = whatItIs(t);
    after(BOUNCE_MS * 0.55, () => {
      playBonk();
      fx.haptic(30);
      setShake((s) => ({ basket, n: s.n + 1 }));
      flashChick("hmm", 1300);
    });
    after(BOUNCE_MS, () => {
      setVisit(null);
      setShown((s) => (s.includes(toy) ? s : [...s, toy]));
      speak(line, { pitch: 1.25 });
    });
    const ms = BOUNCE_MS + speakDuration(line);
    guard.lock(ms);
    scheduleIdle(ms);
  };

  /** 다 담았다: 바구니마다 하나씩 세어 준다 */
  const finish = () => {
    setPhase("count");
    clearIdle();
    setHeld(null);
    playDing();
    fx.haptic([10, 40, 10]);
    flashChick("cheer", 1500);
    speak(P.sortDone, { pitch: 1.25 });
    const r = roundRef.current;
    let at = Math.max(1200, speakDuration(P.sortDone) + 200);
    r.baskets.forEach((b, k) => {
      const inside = order.current.filter((t) => r.toys[t].home === k);
      inside.forEach((_, j) => {
        after(at + j * COUNT_STEP_MS, () => {
          setCounted({ basket: k, upTo: j + 1 });
          playPop(j + 1);
          speak(P.count(j + 1), { rate: 0.85, pitch: 1.2 });
        });
      });
      at += inside.length * COUNT_STEP_MS;
      const total = P.sortCount(b.label, inside.length, b.counter);
      after(at, () => {
        setDoneBaskets((d) => [...d, k]);
        fx.burstAt(basketRefs.current[k], "stars", { count: 6 + inside.length });
        speak(total, { interrupt: false, pitch: 1.25 });
      });
      at += speakDuration(total) + 250;
    });
    after(at, () => {
      setPhase("done");
      setCounted({ basket: -1, upTo: 0 });
      setPraise(randomShortPraise());
      setBanner(true);
      flashChick("cheer", 2000);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      onWin();
    });
    after(at + WIN_SHOW_MS, nextRound);
  };

  /* ---------- 누르기 · 끌기 ---------- */

  const tapToy = (toy: number) => {
    if (phaseRef.current !== "play" || visit) return;
    if (guard.lockedRef.current) {
      guard.noteIgnored();
      return;
    }
    if (placeRef.current[toy] !== -1) return;
    // 같이 하는 판은 저절로 든 장난감만
    if (roundRef.current.plan.guided) return;
    setHeld(heldRef.current === toy ? null : toy);
    playTap();
    scheduleIdle();
  };

  const tapBasket = (basket: number) => {
    if (phaseRef.current !== "play") return;
    if (guard.lockedRef.current) {
      guard.noteIgnored();
      return;
    }
    const h = heldRef.current;
    if (h === null) {
      // 아직 아무것도 안 들었다: 깔개 위 장난감들이 들썩인다
      setNudge((v) => v + 1);
      return;
    }
    put(h, basket);
  };

  /** 놓은 곳에 있는 바구니 */
  const basketAt = (x: number, y: number): number => {
    let best = -1;
    let bestD = Infinity;
    basketRefs.current.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (x < r.left - DROP_SLACK_PX || x > r.right + DROP_SLACK_PX) return;
      if (y < r.top - DROP_SLACK_PX * 3 || y > r.bottom + DROP_SLACK_PX) return;
      const d = Math.abs(x - (r.left + r.right) / 2);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  };

  const onDragStart = (toy: number) => {
    if (roundRef.current.plan.guided && heldRef.current !== toy) return;
    dragging.current = true;
    clearIdle();
    setHeld(toy);
  };

  const onDragEnd = (toy: number, e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    dragging.current = false;
    const pt = "clientX" in e ? { x: e.clientX, y: e.clientY } : { x: info.point.x - window.scrollX, y: info.point.y - window.scrollY };
    const b = basketAt(pt.x, pt.y);
    if (b >= 0) put(toy, b);
    else scheduleIdle();
  };

  /* ---------- 그리기 ---------- */

  const { toys, baskets } = round;
  const locked = guard.locked;
  const canTouch = phase === "play" && !locked && !visit;
  /** 빛나는 바구니: 들고 있는 장난감의 바구니 (1단계 · 같이 하는 판 · 알려 준 장난감) */
  const lit = held !== null && phase === "play" && !visit && (lv.hint === "soon" || guided || shown.includes(held)) ? toys[held].home : -1;
  const n = toys.length;
  const three = baskets.length === 3;

  const toyMood = (i: number): Mood => {
    if (phase !== "play") return "happy";
    if (visit?.toy === i) return "surprised";
    if (place[i] >= 0) return "happy";
    if (held === i) return "happy";
    return "idle";
  };

  /** 장난감 하나 (깔개 위 · 바구니 안 모두 이것. layoutId 로 둘 사이를 날아간다) */
  const toyGlyph = (t: Toy, where: "mat" | "basket", badge = 0) => (
    <motion.div
      key={`${round.id}-${t.id}`}
      layoutId={`sort-${round.id}-${t.id}`}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className="relative flex items-center justify-center"
    >
      <Glyph
        emoji={sortKey(t.kind, t.color)}
        mood={toyMood(t.id)}
        className="drop-shadow"
        style={{ fontSize: where === "mat" ? (t.big ? "1em" : "0.6em") : t.big ? "1em" : "0.66em" }}
      />
      {badge > 0 ? (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -right-1 -top-2 flex h-[0.62em] w-[0.62em] items-center justify-center rounded-full border-2 border-white text-[0.42em] leading-none text-white shadow"
          style={{ background: NUM_COLORS[(badge - 1) % NUM_COLORS.length] }}
        >
          {badge}
        </motion.span>
      ) : null}
    </motion.div>
  );

  const prompt =
    phase !== "play" ? (
      <span>하나, 둘, 셋!</span>
    ) : locked ? (
      <ListenChip />
    ) : round.rule === "color" ? (
      "같은 색끼리 모아요"
    ) : round.rule === "kind" ? (
      "같은 물건끼리 모아요"
    ) : (
      "큰 것, 작은 것 나눠요"
    );

  return (
    <GameFrame scene="playroom" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="같은 것끼리" emoji="🧺" />

      {/* 장난감이 바구니로 들어가고 튕겨 나오는 움직임이 이 놀이의 뜻이라서 동작 줄이기에서도 움직인다 */}
      <MotionConfig reducedMotion="never">
        <LayoutGroup id={`sort-${round.id}`}>
          <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-around gap-2 px-3 pb-3 pt-1 short:justify-between short:gap-1 short:pb-1 short:pt-0">
            {/* 무엇을 하는지 */}
            <div className="flex shrink-0 items-center gap-2 short:-mt-1">
              <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
              <div className="rounded-3xl border-4 border-white bg-white/95 px-4 py-1.5 text-2xl text-slate-600 shadow-lg sm:text-3xl short:rounded-2xl short:border-2 short:px-3 short:py-0.5 short:text-lg">
                {prompt}
              </div>
            </div>

            {/* 깔개: 섞여 있는 장난감 */}
            <motion.div
              key={round.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`flex w-full max-w-3xl flex-wrap items-center justify-center gap-x-[0.2em] gap-y-[0.1em] rounded-[2.5rem] border-4 border-white/80 bg-[repeating-linear-gradient(45deg,#fff7ed_0_14px,#ffedd5_14px_28px)] px-4 py-3 shadow-inner short:max-w-[min(52rem,92vw)] short:rounded-3xl short:py-1 ${
                n > 6 ? "text-[clamp(2.6rem,min(15vw,8vh),4.6rem)]" : "text-[clamp(2.8rem,min(18vw,10vh),5rem)]"
              } short:text-[clamp(2.2rem,15vh,3.8rem)]`}
            >
              {toys.map((t, i) => {
                const here = place[i] === -1 && visit?.toy !== i;
                const isHeld = held === i && here;
                return (
                  <div key={`${round.id}-${i}`} className="relative flex h-[1.15em] w-[1.15em] items-center justify-center">
                    {here ? (
                      <motion.div
                        initial={{ y: -40, opacity: 0 }}
                        animate={
                          isHeld
                            ? { y: -8, scale: 1.14, opacity: 1, rotate: [0, -6, 6, 0] }
                            : { y: 0, scale: 1, opacity: 1, rotate: nudge > 0 ? (nudge % 2 ? [0, -10, 10, 0] : [0, 10, -10, 0]) : 0 }
                        }
                        transition={
                          isHeld
                            ? { rotate: { duration: 0.9, repeat: Infinity }, default: { type: "spring", stiffness: 400, damping: 18 } }
                            : { delay: phase === "play" && place.every((p) => p < 0) && nudge === 0 ? 0.15 + i * 0.07 : 0, type: "spring", stiffness: 380, damping: 18 }
                        }
                        drag={canTouch && (!guided || held === i)}
                        dragSnapToOrigin
                        dragElastic={1}
                        dragMomentum={false}
                        whileDrag={{ scale: 1.2, zIndex: 50 }}
                        onDragStart={() => onDragStart(i)}
                        onDragEnd={(e, info) => onDragEnd(i, e, info)}
                        onTap={() => tapToy(i)}
                        className="relative z-10 flex cursor-pointer touch-none items-center justify-center"
                        aria-label="장난감"
                        data-home={t.home}
                      >
                        {isHeld ? (
                          <motion.span
                            className="pointer-events-none absolute -inset-1 rounded-full bg-yellow-200/90"
                            style={{ zIndex: -1 }}
                            animate={{ scale: [0.92, 1.06, 0.92] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          />
                        ) : null}
                        {toyGlyph(t, "mat")}
                      </motion.div>
                    ) : null}
                  </div>
                );
              })}
            </motion.div>

            {/* 바구니 */}
            <div className={`flex w-full max-w-4xl items-end justify-center ${three ? "gap-2 sm:gap-6" : "gap-6 sm:gap-12"} short:gap-4`}>
              {baskets.map((b, k) => {
                const inside = order.current.filter((t) => place[t] === k);
                const visiting = visit?.basket === k ? toys[visit.toy] : null;
                const small = b.size === "small";
                const glow = lit === k;
                const counting = counted.basket === k;
                const doneHere = doneBaskets.includes(k);
                const w = three
                  ? "w-[clamp(96px,30vw,230px)] short:w-[clamp(96px,22vw,200px)]"
                  : small
                    ? "w-[clamp(92px,28vw,190px)] short:w-[clamp(92px,19vw,170px)]"
                    : "w-[clamp(120px,40vw,270px)] short:w-[clamp(120px,27vw,240px)]";
                return (
                  <motion.div
                    key={`${round.id}-b${k}`}
                    ref={(el) => {
                      basketRefs.current[k] = el;
                    }}
                    animate={shake.basket === k ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
                    transition={{ duration: 0.45 }}
                    onTap={() => tapBasket(k)}
                    className={`relative flex cursor-pointer flex-col items-center ${w}`}
                    aria-label={`${b.label} 바구니`}
                    data-basket={k}
                    data-shake={shake.basket === k ? shake.n : undefined}
                  >
                    {/* 담긴 장난감 */}
                    <div
                      className={`relative -mb-[6%] flex min-h-[1.2em] w-[88%] flex-wrap-reverse items-end justify-center gap-x-0.5 ${
                        three ? "text-[clamp(1.6rem,7vw,2.7rem)] short:text-[clamp(1.4rem,7vh,2.2rem)]" : "text-[clamp(1.9rem,9vw,3rem)] short:text-[clamp(1.5rem,8vh,2.5rem)]"
                      }`}
                    >
                      {inside.map((t, j) =>
                        toyGlyph(toys[t], "basket", counting && j < counted.upTo ? j + 1 : 0),
                      )}
                      {visiting ? (
                        <motion.div
                          animate={{ y: [0, 4, -34], rotate: [0, 0, 20] }}
                          transition={{ duration: BOUNCE_MS / 1000, times: [0, 0.5, 1] }}
                        >
                          {toyGlyph(visiting, "basket")}
                        </motion.div>
                      ) : null}
                    </div>
                    {/* 바구니 앞면 */}
                    <div className="relative z-10 aspect-[12/7] w-full">
                      {glow ? (
                        <motion.span
                          className="pointer-events-none absolute -inset-2 rounded-[1.6rem] border-[6px] border-yellow-300 bg-yellow-200/40 shadow-[0_0_24px_8px_rgba(253,224,71,0.8)]"
                          animate={{ scale: [1, 1.06, 1], opacity: [1, 0.6, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        />
                      ) : null}
                      <BasketArt color={b.color} />
                      {/* 이름표: 물건 · 크기로 나눌 때 그 물건 그림 */}
                      {b.tag ? (
                        <span className="absolute left-1/2 top-[42%] flex h-[46%] -translate-x-1/2 items-center justify-center rounded-full border-[3px] border-[#4a3426] bg-white px-[6%] shadow">
                          <Glyph
                            emoji={sortKey(b.tag, "plain")}
                            className={small ? "text-[clamp(0.9rem,3vw,1.4rem)]" : "text-[clamp(1.4rem,5vw,2.3rem)]"}
                          />
                        </span>
                      ) : null}
                      {/* 다 센 바구니: 수 */}
                      <AnimatePresence>
                        {doneHere ? (
                          <motion.span
                            initial={{ scale: 0, y: 10 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0 }}
                            className="absolute -bottom-1 -right-2 flex h-[clamp(2.2rem,8vw,3.4rem)] w-[clamp(2.2rem,8vw,3.4rem)] items-center justify-center rounded-full border-4 border-white text-[clamp(1.4rem,5vw,2.2rem)] leading-none text-white shadow-lg short:h-10 short:w-10 short:text-2xl"
                            style={{ background: NUM_COLORS[(inside.length - 1) % NUM_COLORS.length] }}
                          >
                            {inside.length}
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </LayoutGroup>
      </MotionConfig>

      <AnimatePresence>
        {banner ? (
          <motion.div
            initial={{ scale: 0.3, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-2 rounded-[2.5rem] border-8 border-yellow-300 bg-white/95 px-8 py-5 text-center shadow-2xl short:gap-1 short:rounded-3xl short:border-4 short:px-5 short:py-2">
              <div className="text-3xl text-amber-500 sm:text-4xl short:text-xl">{praise}</div>
              <div className="flex items-end gap-5 short:gap-3">
                {baskets.map((b, k) => {
                  const first = toys.find((t) => t.home === k)!;
                  const cnt = toys.filter((t) => t.home === k).length;
                  return (
                    <div key={k} className="flex flex-col items-center">
                      <Glyph
                        emoji={sortKey(b.tag && round.rule !== "color" ? b.tag : first.kind, b.color ?? first.color)}
                        mood="cheer"
                        className={b.size === "small" ? "text-3xl sm:text-4xl short:text-2xl" : "text-5xl sm:text-6xl short:text-4xl"}
                      />
                      <span
                        className="text-5xl leading-none sm:text-6xl short:text-4xl"
                        style={{ color: NUM_COLORS[(cnt - 1) % NUM_COLORS.length], textShadow: "0 3px 0 rgba(0,0,0,0.12)" }}
                      >
                        {cnt}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
