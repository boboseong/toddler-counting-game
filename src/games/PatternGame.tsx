import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { clipMs, playDing, playPop, playSad, playTap, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P } from "../lib/phrases";
import {
  HINT_WAIT_MS,
  counterPhrase,
  LAUNDRY_COLORS,
  LAUNDRY_COLOR_SHAPES,
  LAUNDRY_KINDS,
  patternLevel,
  patternLength,
  PATTERN_MAX_SLOTS,
  pick,
  randomInt,
  randomShortPraise,
  shuffle,
  type PatternUnit,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { GameFrame, ListenChip, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Glyph } from "../art/Glyph";
import { ClothesArt, PegArt, type ClothesKind } from "../art/laundry";
import { fx, reducedMotion } from "../fx/bus";

/*
 * 빨래 널기 (규칙 이어가기).
 * 빨랫줄에 옷이 규칙대로 널려 있다 (티셔츠, 양말, 티셔츠, 양말, ?). 병아리가 널린 옷을 하나씩 짚으며
 * 박자에 맞춰 이름을 불러 주고 "다음엔 뭘 널까?" 하고 물으면, 아래 빨래 바구니에서 다음 옷을 톡 눌러 이어 넌다.
 * - 바구니의 옷은 얼마든지 나온다 (하나를 널어도 바구니에 그대로 있다)
 * - 규칙과 다른 옷을 널면 틀렸다고 하지 않는다. 옷이 고개를 젓듯 흔들리다 바구니로 돌아가고,
 *   병아리가 "처음부터 다시 불러 볼게!" 하고 박자를 다시 불러 준다. 한 집게에서 두 번 그러면 널 옷이 바구니에서 빛난다
 * - 한참 가만히 있으면 다시 불러 주고, 두 번째에는 널 옷이 빛난다
 * - 줄에 널린 옷을 누르면 그 옷 이름을 말해 준다 (틀린 것으로 치지 않는다)
 * - 다 널면 줄 끝까지 한 번에 불러 주고 "규칙대로 다 널었어!"
 * 같이 하는 판(어려워한 다음 판)은 널 옷이 처음부터 빛나고, 다른 옷은 눌러도 아무 일 없다.
 */

/** 옷 한 가지 (규칙의 글자 하나) */
interface Look {
  kind: ClothesKind;
  color: string;
  /** 박자에 맞춰 부르는 말 ("티셔츠" · "빨강") */
  name: string;
}

interface Round {
  id: number;
  unit: PatternUnit;
  /** 줄의 자리마다 규칙의 글자 번호 (0 = A, 1 = B, 2 = C) */
  letters: number[];
  /** 비어 있는 자리 (채우는 차례대로) */
  blanks: number[];
  /** 줄 가운데가 비어 있다 */
  gap: boolean;
  /** 글자 번호마다의 옷 */
  looks: Look[];
  /** 바구니에 놓인 옷: looks 의 번호 (규칙에 안 나오는 옷도 looks 끝에 들어 있다) */
  basket: number[];
  ghost: boolean;
  plan: RoundPlan;
}

type Phase = "chant" | "play" | "busy" | "win";

interface Flight {
  key: number;
  look: number;
  left: number;
  top: number;
  size: number;
  dx: number;
  dy: number;
  /** 바구니로 돌아가는 중 (흐려지며 작아진다) */
  back: boolean;
}

/** 한 물음에 이만큼까지 다시 알려 준다 */
const MAX_HINTS = 2;
/** 다 널고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1600;
/** 옷이 날아가는 시간 */
const FLY_S = 0.4;

/** 박자 한 번의 길이: 이름 말에 맞춘다 */
function beatMs(word: string): number {
  const ms = clipMs(word);
  if (ms === 0) return 520; // 음성을 껐으면 짚는 것만 빠르게
  if (ms === null) return 760; // 브라우저 TTS
  return Math.max(520, ms + 90);
}

function makeLetters(unit: PatternUnit, length: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < length; i++) out.push(unit.charCodeAt(i % unit.length) - 65);
  return out;
}

function newRoundFor(id: number, level: number, plan: RoundPlan, lastUnit: PatternUnit | null): Round {
  const lv = patternLevel(level);
  const unit = lv.units.length > 1 ? pick(lv.units, lastUnit ?? undefined) : lv.units[0];
  // 마지막 빈 집게가 규칙의 어디에 오는지: 반복을 마치는 자리 (A B A B A ? → B) 가 가장 쉽다
  // (아무 자리면 줄이 여덟 자리를 넘지 않는 자리 가운데서 고른다)
  const fits = [...Array(unit.length).keys()].filter(
    (a) => patternLength(unit, lv.blanks, a, lv.gap) <= PATTERN_MAX_SLOTS,
  );
  const at = lv.end === "complete" ? unit.length - 1 : pick(fits.length > 0 ? fits : [0]);
  const total = patternLength(unit, lv.blanks, at, lv.gap);
  const letters = makeLetters(unit, total);
  // 가운데 빈 곳: 규칙이 한 번 다 나온 뒤부터, 맨 끝 바로 앞까지 (맨 끝이면 이어 널기와 같다)
  const blanks = lv.gap ? [randomInt(unit.length, total - 2)] : letters.map((_, i) => i).slice(total - lv.blanks);
  const distinct = new Set(letters).size;
  const count = Math.max(lv.options, distinct);
  let looks: Look[];
  if (lv.look === "kind") {
    looks = shuffle([...LAUNDRY_KINDS])
      .slice(0, count)
      .map((k) => ({ kind: k.kind, color: k.color, name: k.name }));
  } else {
    const shape = pick([...LAUNDRY_COLOR_SHAPES]);
    looks = shuffle([...LAUNDRY_COLORS])
      .slice(0, count)
      .map((c) => ({ kind: shape, color: c.color, name: c.name }));
  }
  const basket = shuffle(looks.map((_, i) => i));
  return { id, unit, letters, blanks, gap: lv.gap, looks, basket, ghost: lv.ghost, plan };
}

export default function PatternGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;
  const lastUnit = useRef<PatternUnit | null>(null);

  const newRound = (id: number): Round => {
    const r = newRoundFor(id, levelRef.current, planRef.current(), lastUnit.current);
    lastUnit.current = r.unit;
    return r;
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  /** 자리마다 널린 옷 (looks 번호, 빈 집게는 null) */
  const [hung, setHungState] = useState<(number | null)[]>(() => initialHung(round));
  /** 지금 채우는 빈 집게의 차례 (round.blanks 의 번호) */
  const [step, setStepState] = useState(0);
  const [phase, setPhaseState] = useState<Phase>("chant");
  /** 박자에 맞춰 짚는 자리 (-1: 없음) */
  const [beat, setBeat] = useState(-1);
  /** 규칙과 다른 옷이 걸려 흔들리는 자리 */
  const [shake, setShake] = useState(-1);
  /** 줄에서 눌러 이름을 들은 자리 (톡 튄다) */
  const [poke, setPoke] = useState<{ at: number; key: number } | null>(null);
  /** 널 옷이 바구니에서 빛난다 */
  const [glow, setGlow] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const roundRef = useRef(round);
  roundRef.current = round;
  const hungRef = useRef(hung);
  const setHung = (next: (number | null)[]) => {
    hungRef.current = next;
    setHungState(next);
  };
  const stepRef = useRef(0);
  const setStep = (s: number) => {
    stepRef.current = s;
    setStepState(s);
  };
  const phaseRef = useRef<Phase>("chant");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };

  const tries = useRef(0);
  const hints = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const basketRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const flightKey = useRef(0);
  const flightDone = useRef<(() => void) | null>(null);
  const pokeKey = useRef(0);

  const locked = guard.locked;

  /* ---------- 박자에 맞춰 부르기 ---------- */

  const wordAt = (i: number): string | null => {
    const h = hungRef.current[i];
    return h === null ? null : P.patternWord(roundRef.current.looks[h].name);
  };

  /** 박자 하나의 길이 (빈 집게는 한 박자 쉰다) */
  const slotMs = (i: number) => {
    const w = wordAt(i);
    return w ? beatMs(w) : 700;
  };

  /**
   * 자리 from 부터 to 앞까지 하나씩 짚으며 이름을 부른다 (빈 집게는 짚기만 하고 쉰다). 다 부르면 done.
   * 걸리는 시간(ms)을 돌려준다
   */
  const chant = (from: number, to: number, done: () => void, delay = 0): number => {
    let t = delay;
    for (let i = from; i < to; i++) {
      const at = i;
      after(t, () => {
        setBeat(at);
        const w = wordAt(at);
        if (w) speak(w);
      });
      t += slotMs(i);
    }
    after(t, () => {
      setBeat(-1);
      done();
    });
    return t;
  };

  /** 부를 자리: 끝에 이어 널 때는 빈 집게 앞까지, 가운데가 비었으면 줄 끝까지 */
  const chantEnd = () => {
    const r = roundRef.current;
    return r.gap ? r.letters.length : r.blanks[stepRef.current];
  };

  const askLine = () => (roundRef.current.gap ? P.patternAskGap : P.patternAsk);

  /* ---------- 가만히 있을 때 다시 알려 주기 ---------- */

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + extra);
  };

  const giveIdleHint = () => {
    idleTimer.current = null;
    if (phaseRef.current !== "play") return;
    if (guard.lockedRef.current) {
      scheduleIdle();
      return;
    }
    hints.current += 1;
    report.idle();
    // 첫 번째는 다시 불러 주고, 두 번째는 널 옷이 빛난다
    if (hints.current >= 2) setGlow(true);
    sing(true);
  };

  /** 처음부터 박자를 불러 주고 묻는다 (again: "처음부터 다시 불러 볼게!" 를 앞에 붙인다) */
  const sing = (again: boolean, intro = false) => {
    setPhase("chant");
    clearIdle();
    const lead = intro ? P.patternIntro : again ? P.patternAgain : null;
    const leadMs = lead ? speakDuration(lead) + 150 : 300;
    if (lead) speak(lead, { interrupt: true });
    const end = chantEnd();
    const ms = leadMs + slotsMs(0, end);
    guard.lock(ms + speakDuration(askLine()));
    chant(
      0,
      end,
      () => {
        speak(askLine());
        setPhase("play");
        scheduleIdle(speakDuration(askLine()));
      },
      leadMs,
    );
  };

  const slotsMs = (from: number, to: number) => {
    let t = 0;
    for (let i = from; i < to; i++) t += slotMs(i);
    return t;
  };

  useEffect(() => {
    const r = roundRef.current;
    report.start(r.plan.guided);
    prefetchSpeech([
      ...r.looks.map((l) => P.patternWord(l.name)),
      P.patternAsk,
      P.patternAskGap,
      P.patternAgain,
      P.patternDone,
    ]);
    tries.current = 0;
    hints.current = 0;
    sing(false, r.id === 0);
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    guard.resetRound();
    flightDone.current = null;
    setFlight(null);
    setBeat(-1);
    setShake(-1);
    setGlow(false);
    setBanner(false);
    setStep(0);
    setPhase("chant");
    const r = newRound(roundRef.current.id + 1);
    roundRef.current = r;
    setHung(initialHung(r));
    setRound(r);
  };

  /* ---------- 옷 날리기 ---------- */

  const boxOf = (el: Element | null | undefined) => {
    const b = el?.getBoundingClientRect();
    return b ? { left: b.left, top: b.top, size: b.width } : null;
  };

  /** 바구니의 옷 look 을 자리 at 으로 (back: 자리에서 바구니로) 날려 보낸다 */
  const fly = (look: number, at: number, back: boolean, done: () => void) => {
    const slot = boxOf(slotRefs.current[at]);
    const bin = boxOf(basketRefs.current[look]);
    const stage = stageRef.current?.getBoundingClientRect();
    if (!slot || !bin || !stage) {
      done();
      return;
    }
    const [from, to] = back ? [slot, bin] : [bin, slot];
    flightDone.current = done;
    flightKey.current += 1;
    setFlight({
      key: flightKey.current,
      look,
      left: from.left - stage.left,
      top: from.top - stage.top,
      size: from.size,
      dx: to.left - from.left + (to.size - from.size) / 2,
      dy: to.top - from.top + (to.size - from.size) / 2,
      back,
    });
  };

  const landed = (key: number) => {
    if (key !== flightKey.current) return;
    const done = flightDone.current;
    flightDone.current = null;
    setFlight(null);
    done?.();
  };

  const hangAt = (at: number, look: number | null) => {
    setHung(hungRef.current.map((h, i) => (i === at ? look : h)));
  };

  /* ---------- 널기 ---------- */

  const onBasket = (look: number) => {
    const r = roundRef.current;
    if (phaseRef.current !== "play") return;
    const at = r.blanks[stepRef.current];
    const want = r.letters[at];
    // 같이 하는 판: 빛나는(널) 옷만 받는다
    if (r.plan.guided && look !== want) return;
    if (!guard.accept()) return;
    clearIdle();
    setGlow(false);
    setPhase("busy");
    playPop();
    fx.haptic(10);
    fly(look, at, false, () => {
      hangAt(at, look);
      if (look === want) fits(at);
      else misfit(at, look);
    });
  };

  /** 규칙대로 널었다 */
  const fits = (at: number) => {
    const r = roundRef.current;
    playDing();
    fx.burstAt(slotRefs.current[at], "stars", { count: 6 });
    const word = wordAt(at);
    if (word) speak(word);
    setPoke({ at, key: ++pokeKey.current });
    const next = stepRef.current + 1;
    if (next >= r.blanks.length) {
      after(650, win);
      return;
    }
    // 빈 집게가 더 있으면: 방금 넌 옷 이름 뒤에 "다음엔 뭘 널까?" 만 (처음부터 다시 부르면 너무 길다)
    tries.current = 0;
    hints.current = 0;
    setStep(next);
    const wait = word ? beatMs(word) : 500;
    guard.lock(wait + speakDuration(P.patternAsk));
    after(wait, () => {
      speak(P.patternAsk);
      setPhase("play");
      scheduleIdle(speakDuration(P.patternAsk));
    });
  };

  /** 규칙과 다른 옷을 널었다: 고개를 젓듯 흔들리다 바구니로 돌아가고, 처음부터 다시 불러 준다 */
  const misfit = (at: number, look: number) => {
    report.miss();
    tries.current += 1;
    playSad();
    fx.haptic(30);
    setShake(at);
    after(900, () => {
      setShake(-1);
      hangAt(at, null);
      fly(look, at, true, () => {
        // 두 번째부터는 널 옷이 빛난다
        if (tries.current >= 2) setGlow(true);
        sing(true);
      });
    });
  };

  /** 줄을 다 채웠다: 줄 끝까지 한 번에 불러 주고 칭찬 */
  const win = () => {
    setPhase("win");
    clearIdle();
    const r = roundRef.current;
    const ms = chant(0, r.letters.length, () => {
      speak(P.patternDone);
      fx.burstAt(stageRef.current, "confetti", { count: 14 });
    }, 200);
    const doneAt = ms + Math.max(1000, speakDuration(P.patternDone));
    after(doneAt, () => {
      fx.haptic([10, 40, 10]);
      setPraise(randomShortPraise());
      setBanner(true);
      report.win();
      onWin();
    });
    after(doneAt + WIN_SHOW_MS, nextRound);
  };

  /** 줄에 널린 옷을 눌렀다: 이름을 말해 준다 */
  const onSlot = (at: number) => {
    if (phaseRef.current !== "play" || guard.lockedRef.current) return;
    const word = wordAt(at);
    if (!word) return;
    playTap();
    speak(word);
    setPoke({ at, key: ++pokeKey.current });
  };

  /* ---------- 그리기 ---------- */

  const n = round.letters.length;
  const cur = phase === "win" ? -1 : round.blanks[step];
  const want = cur >= 0 ? round.letters[cur] : -1;
  const playing = phase === "play";
  const lit = (glow || round.plan.guided) && phase !== "win";

  const chip =
    phase === "win" ? (
      <span className="text-emerald-600">{P.patternDone}</span>
    ) : (
      <span>{round.gap ? P.patternAskGap : P.patternAsk}</span>
    );

  const hintText =
    phase === "win" ? (
      <span>
        규칙대로 다 널었어요! <Glyph emoji="🎉" />
      </span>
    ) : locked || phase === "chant" ? (
      <ListenChip />
    ) : (
      "바구니에서 다음 옷을 눌러요"
    );

  return (
    <GameFrame scene="town" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="빨래 널기" emoji="👚" />

      <div
        ref={stageRef}
        className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-around gap-2 px-3 pb-4 pt-1 [--k:0.92] max-[520px]:[--k:1.2] short:gap-1 short:pb-2 short:pt-0"
        style={{
          // 한 자리의 폭: 줄이 화면 폭에 다 들어오고, 세로로도 줄과 바구니가 들어오게
          ["--s" as string]: `min(calc((100vw - 2.25rem) / ${n}), calc((100dvh - 12rem) / 2.15), 8rem)`,
        }}
      >
        {/* 무엇을 묻는지 */}
        <motion.div
          key={`${round.id}-${step}-${phase === "win" ? "win" : "ask"}`}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex shrink-0 items-center gap-2 break-keep rounded-3xl border-4 border-white bg-white/95 px-4 py-1.5 text-center text-2xl text-slate-600 shadow-lg sm:text-3xl short:rounded-2xl short:border-2 short:px-3 short:py-0.5 short:text-lg"
        >
          {chip}
        </motion.div>

        {/* 빨랫줄: 양 끝 기둥 사이에 줄을 매고, 자리마다 집게 */}
        <div className="relative w-full shrink-0" style={{ maxWidth: `calc(var(--s) * ${n} + 1.75rem)` }}>
          <span className="absolute -top-3 bottom-[-0.5rem] left-0 w-3 rounded-full border-2 border-amber-900 bg-amber-700" />
          <span className="absolute -top-3 bottom-[-0.5rem] right-0 w-3 rounded-full border-2 border-amber-900 bg-amber-700" />
          <span
            className="absolute left-1 right-1 rounded-full bg-slate-500"
            style={{ top: "calc(var(--s) * 0.08)", height: 3 }}
          />
          <div className="relative flex justify-center px-3">
            {round.letters.map((letter, i) => {
              const h = hung[i];
              const isBlank = h === null;
              const asked = i === cur && phase !== "win";
              const beating = beat === i;
              const look = h === null ? null : round.looks[h];
              const ghost = isBlank && asked && round.ghost ? round.looks[letter] : null;
              return (
                <button
                  key={`${round.id}-${i}`}
                  onPointerDown={() => onSlot(i)}
                  aria-label={look ? look.name : "빈 집게"}
                  className="relative flex shrink-0 flex-col items-center"
                  style={{ width: "var(--s)", height: "calc(var(--s) * (var(--k) + 0.23))", touchAction: "manipulation" }}
                >
                  {/* 집게 */}
                  <span
                    className="pointer-events-none absolute z-20 block"
                    style={{ top: 0, width: "calc(var(--s) * 0.12)", height: "calc(var(--s) * 0.3)" }}
                  >
                    <PegArt />
                  </span>
                  <motion.span
                    ref={(el) => {
                      slotRefs.current[i] = el;
                    }}
                    className="relative mt-[calc(var(--s)*0.1)] block aspect-square shrink-0"
                    style={{ width: "calc(var(--s) * var(--k))", transformOrigin: "50% 8%" }}
                    animate={
                      shake === i
                        ? { rotate: [0, -16, 14, -12, 10, -6, 0] }
                        : beating
                          ? { y: [0, -10, 0], scale: [1, 1.12, 1] }
                          : phase === "win" && !reducedMotion()
                            ? { rotate: [0, 6, -6, 0] }
                            : { rotate: 0, y: 0, scale: 1 }
                    }
                    transition={
                      shake === i
                        ? { duration: 0.8 }
                        : beating
                          ? { duration: 0.35 }
                          : phase === "win"
                            ? { duration: 1.2, repeat: Infinity, delay: i * 0.08 }
                            : { duration: 0.2 }
                    }
                  >
                    {look ? (
                      <motion.span
                        key={poke && poke.at === i ? poke.key : 0}
                        className="block h-full w-full"
                        initial={poke && poke.at === i ? { scale: 0.8 } : false}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 12 }}
                      >
                        <ClothesArt kind={look.kind} color={look.color} />
                      </motion.span>
                    ) : (
                      <span
                        className={`mx-auto flex aspect-square w-[calc(var(--s)*0.92)] items-center justify-center rounded-3xl border-4 border-dashed ${
                          asked ? "border-amber-400 bg-amber-100/70" : "border-slate-300 bg-white/40"
                        }`}
                      >
                        {ghost ? (
                          <motion.span
                            className="block h-[88%] w-[88%]"
                            style={{ filter: "grayscale(1) brightness(1.4)" }}
                            animate={{ opacity: [0.3, 0.6, 0.3] }}
                            transition={{ duration: 1.2, repeat: Infinity }}
                          >
                            <ClothesArt kind={ghost.kind} color={ghost.color} />
                          </motion.span>
                        ) : (
                          <motion.span
                            className={`text-[calc(var(--s)*0.45)] leading-none ${asked ? "text-amber-500" : "text-slate-300"}`}
                            animate={asked && beating ? { scale: [1, 1.3, 1] } : asked ? { scale: [1, 1.08, 1] } : {}}
                            transition={asked && beating ? { duration: 0.35 } : { duration: 1, repeat: Infinity }}
                          >
                            ?
                          </motion.span>
                        )}
                      </span>
                    )}
                    {beating ? (
                      <span className="pointer-events-none absolute -inset-1 rounded-3xl ring-4 ring-amber-300/80" />
                    ) : null}
                  </motion.span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 빨래 바구니 */}
        <div
          className="relative flex shrink-0 items-end justify-center rounded-[2rem] border-4 border-amber-700 px-3 pb-2 pt-2 shadow-[0_6px_0_0_rgba(0,0,0,0.12)] short:rounded-2xl short:py-1"
          style={{
            gap: "calc(var(--b) * 0.12)",
            background: "repeating-linear-gradient(45deg,#fcd9a0 0 10px,#f5c27a 10px 20px)",
            ["--b" as string]: `min(calc((100vw - 5rem) / ${round.basket.length + 0.6}), calc((100dvh - 12rem) / 2.5), 7rem)`,
          }}
        >
          {round.basket.map((look) => {
            const l = round.looks[look];
            const shine = lit && look === want;
            const dim = round.plan.guided && phase !== "win" && look !== want;
            return (
              <button
                key={`${round.id}-${look}`}
                onPointerDown={() => onBasket(look)}
                aria-label={l.name}
                className={`relative flex items-center justify-center rounded-2xl bg-white/70 p-1 ${shine ? "ring-4 ring-amber-400" : ""}`}
                style={{ width: "var(--b)", height: "var(--b)", touchAction: "manipulation", opacity: dim ? 0.45 : 1 }}
              >
                {shine ? (
                  <motion.span
                    className="pointer-events-none absolute inset-0 rounded-2xl bg-amber-300"
                    animate={{ opacity: [0.35, 0.8, 0.35] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                ) : null}
                <motion.span
                  ref={(el) => {
                    basketRefs.current[look] = el;
                  }}
                  className={`relative block aspect-square w-[88%] ${playing && !locked ? "bob" : ""}`}
                  animate={shine ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                  transition={shine ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
                >
                  <ClothesArt kind={l.kind} color={l.color} />
                </motion.span>
              </button>
            );
          })}
        </div>

        {/* 안내 */}
        <div className="flex h-11 shrink-0 items-center text-xl text-slate-500 sm:text-2xl short:h-7 short:text-base">
          {hintText}
        </div>

        {/* 날아가는 옷 ('동작 줄이기' 설정에서도 곧게 옮겨 간다: 움직임이 곧 놀이의 뜻) */}
        {flight ? (
          <MotionConfig reducedMotion="never">
            <motion.span
              key={flight.key}
              className="pointer-events-none absolute z-40 block"
              style={{ left: flight.left, top: flight.top, width: flight.size, height: flight.size }}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={
                reducedMotion()
                  ? { x: flight.dx, y: flight.dy }
                  : {
                      x: [0, flight.dx * 0.5, flight.dx],
                      y: [0, Math.min(0, flight.dy) * 0.5 - 40, flight.dy],
                      opacity: flight.back ? [1, 1, 0.3] : 1,
                    }
              }
              transition={{ duration: FLY_S, ease: "easeInOut" }}
              onAnimationComplete={() => landed(flight.key)}
            >
              <ClothesArt kind={round.looks[flight.look].kind} color={round.looks[flight.look].color} />
            </motion.span>
          </MotionConfig>
        ) : null}
      </div>

      <AnimatePresence>
        {banner ? <WinBanner emoji="👚" n={n} label={`빨래 ${counterPhrase(n, "벌")} 다 널었어요`} praise={praise} /> : null}
      </AnimatePresence>
    </GameFrame>
  );
}

/** 판 처음에 줄에 널려 있는 옷 (빈 집게는 null) */
function initialHung(r: Round): (number | null)[] {
  return r.letters.map((letter, i) => (r.blanks.includes(i) ? null : letter));
}
