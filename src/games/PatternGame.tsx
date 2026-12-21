import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  isSpeaking,
  playClack,
  playDing,
  playErase,
  playNote,
  playPeep,
  playSad,
  playTap,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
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
import { useBox } from "../hooks/useBox";
import { GameFrame, ListenChip, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { ClothesArt, PegArt, type ClothesKind } from "../art/laundry";
import { fx, reducedMotion } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 빨래 널기 (규칙 이어가기).
 * 빨랫줄에 옷이 규칙대로 널려 있다 (티셔츠, 양말, 티셔츠, 양말, ?). 옷마다 제 실로폰 음이 있어서,
 * 병아리가 줄을 박자에 맞춰 짚으면 규칙이 가락으로 들린다 (도 솔 도 솔 도 삐약?). 빈 집게에서 "다음엔 뭘 널까?"
 * 하고 물으면, 아래 빨래 바구니에서 다음 옷을 톡 눌러 이어 넌다.
 * - 판마다 처음 한 번만 줄 끝(빈 집게)까지 짚는 동안 기다린다 (2초 남짓). 다시 짚어 줄 때는 언제든 누를 수 있다
 * - 바구니의 옷은 얼마든지 나온다 (하나를 널어도 바구니에 그대로 있다)
 * - 규칙과 다른 옷을 널면 틀렸다고 하지 않는다. 옷이 고개를 젓듯 흔들리다 바구니로 돌아가고,
 *   병아리가 줄을 처음부터 다시 짚어 준다. 한 집게에서 두 번 그러면 널 옷이 바구니에서 빛난다
 * - 한참 가만히 있으면 다시 짚어 주고, 두 번째에는 널 옷이 빛난다
 * - 줄에 널린 옷을 누르면 그 옷의 음과 이름이, 빈 집게를 누르면 처음부터 다시 짚어 준다 (틀린 것으로 치지 않는다)
 * - 다 널면 줄 끝까지 가락이 한 번 지나가며 "규칙대로 다 널었어!"
 * 같이 하는 판(어려워한 다음 판)은 널 옷이 처음부터 빛나고, 다른 옷은 눌러도 아무 일 없다.
 * 세로로 좁은 화면에서는 줄을 두 줄로 나눠 건다 (윗줄 다음에 아랫줄). 반복 단위에서 끊어서 두 줄이 다 규칙의 처음부터
 * 시작하고, 왼쪽을 맞춰 같은 옷이 위아래로 같은 자리에 온다 (Boss 2026-12-21: "두줄로 할 때에는 반복 단위로 끊어서").
 */

/** 옷 한 가지 (규칙의 글자 하나) */
interface Look {
  kind: ClothesKind;
  color: string;
  /** 옷 이름 ("티셔츠" · "빨강") */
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
  /** 글자 번호마다의 옷 (실로폰 음도 이 번호를 따른다: A 도, B 솔, C 미) */
  looks: Look[];
  /** 바구니에 놓인 옷: looks 의 번호 (규칙에 안 나오는 옷도 looks 끝에 들어 있다) */
  basket: number[];
  ghost: boolean;
  plan: RoundPlan;
}

/** chant: 판의 처음, 줄을 짚는 중 (누를 수 없다) · play: 고르기 · busy: 옷이 날아가거나 흔들리는 중 · win: 다 널었다 */
type Phase = "chant" | "play" | "busy" | "win";

interface Flight {
  key: number;
  look: number;
  left: number;
  top: number;
  size: number;
  dx: number;
  dy: number;
  /** 도착하는 칸 크기 / 떠나는 칸 크기 */
  ratio: number;
  /** 바구니로 돌아가는 중 (흐려진다) */
  back: boolean;
}

/** 한 물음에 이만큼까지 다시 알려 준다 */
const MAX_HINTS = 2;
/** 다 널고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;
/** 옷이 날아가는 시간 */
const FLY_S = 0.4;
/** 줄을 짚는 박자 */
const BEAT_MS = 400;
/** 다 널었을 때 줄 끝까지 지나가는 가락의 한 음 */
const FINALE_MS = 170;

/* ---------- 줄 배치 ---------- */

/** 한 칸의 높이 / 폭 (옷 0.92 + 집게 자리) */
const ROW_H = 1.15;
/** 두 줄일 때 줄 사이 (칸 폭에 대한 비율) */
const ROW_GAP = 0.22;
/** 줄 양 끝 기둥 자리(px) */
const POLES = 28;
/** 한 칸은 이보다 크지 않게(px) */
const MAX_SLOT = 128;
const MAX_BIN = 112;

interface Fit {
  /** 줄마다 걸린 자리 번호 */
  rows: number[][];
  /** 한 칸의 폭(px) */
  s: number;
  /** 바구니 한 칸(px) */
  b: number;
}

function range(from: number, to: number): number[] {
  return Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
}

/** 이렇게 나눈 줄들로 걸 때의 칸 크기: 폭에도 높이에도 들어가게 (바구니 칸은 줄 칸의 0.9 배쯤) */
function fitRows(rows: number[][], binN: number, w: number, h: number): Fit {
  const R = rows.length;
  const cols = Math.max(...rows.map((r) => r.length));
  const lineK = ROW_H * R + ROW_GAP * (R - 1);
  // 세로: 위로 솟은 기둥 12 · 바구니 테두리와 여백 24 · 줄과 바구니 사이 16
  const room = h - 52;
  const s = Math.max(24, Math.min((w - POLES) / cols, room / (lineK + 0.9), MAX_SLOT));
  // 바구니 폭: 칸 binN 개 + 칸 사이(0.12) + 여백·테두리 32 + 양쪽 손잡이 24
  const b = Math.max(44, Math.min((w - 56) / (binN * 1.12 - 0.12), room - lineK * s, MAX_BIN));
  return { rows, s, b };
}

/**
 * 두 줄로 걸 때 윗줄에 거는 자리 수: 반복 단위에서 끊는다 (규칙 길이의 배수).
 * 긴 줄이 가장 짧아지게, 같으면 윗줄을 길게 (A B A B / A ? 처럼 빈 집게 위에 같은 자리의 옷이 오게)
 */
export function unitSplit(n: number, unitLen: number): number {
  let top = unitLen;
  let longest = Infinity;
  for (let t = unitLen; t < n; t += unitLen) {
    const m = Math.max(t, n - t);
    if (m <= longest) {
      top = t;
      longest = m;
    }
  }
  return top;
}

/** 한 줄로 걸면 옷이 너무 작은 화면(세로 폰)이면 두 줄로 (반복 단위에서 끊어서) */
function fitLine(n: number, unitLen: number, binN: number, w: number, h: number): Fit {
  const one = fitRows([range(0, n)], binN, w, h);
  if (n < 5 || one.s >= 64) return one;
  const top = unitSplit(n, unitLen);
  const two = fitRows([range(0, top), range(top, n)], binN, w, h);
  return two.s >= one.s * 1.3 ? two : one;
}

/* ---------- 판 만들기 ---------- */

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
  /** 집게에 막 걸렸거나 눌린 옷이 그네 타듯 흔들린다 */
  const [swing, setSwing] = useState<{ at: number; key: number; amp: number } | null>(null);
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
  const swingKey = useRef(0);
  const lastSlotTap = useRef(0);

  const locked = guard.locked;
  const [chickMood, flashChick] = useMood(
    phase === "win" ? "cheer" : phase === "chant" || beat >= 0 ? "talk" : "idle",
  );

  const wordAt = (i: number): string | null => {
    const h = hungRef.current[i];
    return h === null ? null : P.patternWord(roundRef.current.looks[h].name);
  };

  /** 빈 집게에서 묻는 말 (놀이에 들어와 첫 판은 "규칙대로 이어서 널어 줘!") */
  const askLine = () => askOf(roundRef.current);

  const jiggle = (at: number, amp: number) => setSwing({ at, key: ++swingKey.current, amp });

  /* ---------- 박자에 맞춰 짚기 ---------- */

  /** 지금 짚는 중인 박자의 번호. 멈추면 올라가서, 남은 박자는 아무것도 하지 않는다 */
  const chantGen = useRef(0);
  const chanting = useRef(false);

  const stopChant = () => {
    if (!chanting.current) return;
    chantGen.current += 1;
    chanting.current = false;
    setBeat(-1);
  };

  /** 짚을 자리: 끝에 이어 널 때는 빈 집게까지, 가운데가 비었으면 줄 끝까지 */
  const chantTo = () => {
    const r = roundRef.current;
    return r.gap ? r.letters.length : r.blanks[stepRef.current] + 1;
  };

  /**
   * 줄을 처음부터 짚는다: 널린 옷은 제 실로폰 음, 빈 집게는 "삐약?". 마지막 자리를 짚을 때 onReach, 조금 뒤 done.
   * 누르면 stopChant 로 바로 멈춘다
   */
  const chant = (delay: number, done: () => void, onReach?: () => void) => {
    const gen = ++chantGen.current;
    chanting.current = true;
    const to = chantTo();
    for (let i = 0; i < to; i++) {
      const at = i;
      after(delay + i * BEAT_MS, () => {
        if (gen !== chantGen.current) return;
        setBeat(at);
        const h = hungRef.current[at];
        if (h === null) playPeep();
        else playNote(h);
        if (at === to - 1) onReach?.();
      });
    }
    after(delay + (to - 1) * BEAT_MS + 250, () => {
      if (gen !== chantGen.current) return;
      chanting.current = false;
      setBeat(-1);
      done();
    });
  };

  /** 말이 끝난 뒤에 (적어도 minMs 뒤, 길어도 minMs + 5초 뒤) */
  const whenQuiet = (minMs: number, fn: () => void) => {
    const deadline = performance.now() + minMs + 5000;
    const tick = (ms: number) =>
      after(ms, () => (isSpeaking() && performance.now() < deadline ? tick(100) : fn()));
    tick(minMs);
  };

  /** 빈 집게에 닿았다: 묻고 기다린다 */
  const ask = (say: boolean) => {
    if (say) speak(askLine(), { interrupt: false, pitch: 1.25 });
    scheduleIdle(say ? speakDuration(askLine()) : 0);
  };

  /** 처음부터 다시 짚어 준다 (잠그지 않는다) */
  const reChant = (say: boolean) => {
    clearIdle();
    chant(250, () => ask(say));
  };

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
    if (chanting.current) {
      scheduleIdle();
      return;
    }
    hints.current += 1;
    report.idle();
    // 첫 번째는 다시 짚어 주고, 두 번째는 널 옷이 빛난다
    if (hints.current >= 2) setGlow(true);
    reChant(true);
  };

  /* ---------- 판 ---------- */

  useEffect(() => {
    const r = roundRef.current;
    report.start(r.plan.guided);
    prefetchSpeech([
      ...r.looks.map((l) => P.patternWord(l.name)),
      P.patternIntro,
      P.patternAsk,
      P.patternAskGap,
      P.patternDone,
    ]);
    tries.current = 0;
    hints.current = 0;
    setPhase("chant");
    // 처음 한 번 줄을 짚는 동안만 기다린다 (빈 집게에 닿으면 바로 풀린다. 묻는 말은 그다음에)
    guard.lock(60_000);
    // 새 줄이 들어오고 나서 (도전 판은 북소리 뒤에. 빙글빙글이 "빨래 널기 하러 가자!" 하는 중이면 그 말 뒤에)
    whenQuiet(400 + (r.plan.challenge ? 900 : 0), () =>
      chant(
        0,
        () => ask(true),
        () => {
          guard.unlock();
          setPhase("play");
        },
      ),
    );
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    stopChant();
    guard.resetRound();
    flightDone.current = null;
    setFlight(null);
    setBeat(-1);
    setShake(-1);
    setSwing(null);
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
      ratio: from.size > 0 ? to.size / from.size : 1,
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
    if (phaseRef.current !== "play") {
      guard.noteIgnored();
      return;
    }
    const at = r.blanks[stepRef.current];
    const want = r.letters[at];
    // 같이 하는 판: 빛나는(널) 옷만 받는다
    if (r.plan.guided && look !== want) return;
    if (!guard.accept()) return;
    stopChant();
    clearIdle();
    setGlow(false);
    setPhase("busy");
    playTap();
    fx.haptic(10);
    fly(look, at, false, () => {
      // 집게에 딸깍 걸리며 제 음을 낸다 (규칙대로면 가락이 이어진다)
      hangAt(at, look);
      playClack();
      playNote(look);
      jiggle(at, 16);
      if (look === want) fits(at);
      else misfit(at, look);
    });
  };

  /** 규칙대로 널었다 */
  const fits = (at: number) => {
    const r = roundRef.current;
    flashChick("happy", 1300);
    after(100, () => {
      playDing();
      fx.burstAt(slotRefs.current[at], "stars", { count: 6 });
    });
    const next = stepRef.current + 1;
    if (next >= r.blanks.length) {
      win();
      return;
    }
    // 빈 집게가 더 있으면: 방금 넌 옷 이름을 말하고, 다음 빈 집게가 "삐약?" (처음부터 다시 짚지 않는다)
    const word = wordAt(at);
    if (word) speak(word);
    tries.current = 0;
    hints.current = 0;
    setStep(next);
    after(520, () => {
      setPhase("play");
      setBeat(r.blanks[next]);
      playPeep();
      after(400, () => setBeat((b) => (b === r.blanks[next] ? -1 : b)));
      ask(true);
    });
  };

  /** 규칙과 다른 옷을 널었다: 고개를 젓듯 흔들리다 바구니로 돌아가고, 처음부터 다시 짚어 준다 */
  const misfit = (at: number, look: number) => {
    report.miss();
    tries.current += 1;
    flashChick("hmm", 1600);
    fx.haptic(30);
    after(220, () => {
      setShake(at);
      playSad();
    });
    after(820, () => {
      setShake(-1);
      hangAt(at, null);
      playErase();
      fly(look, at, true, () => {
        setPhase("play");
        // 두 번째부터는 널 옷이 빛난다
        if (tries.current >= 2) setGlow(true);
        reChant(false);
      });
    });
  };

  /** 줄을 다 채웠다: 줄 끝까지 가락이 한 번 지나가며 칭찬 */
  const win = () => {
    setPhase("win");
    clearIdle();
    stopChant();
    const r = roundRef.current;
    const n = r.letters.length;
    const start = 380;
    for (let i = 0; i < n; i++) {
      const at = i;
      after(start + i * FINALE_MS, () => {
        setBeat(at);
        const h = hungRef.current[at];
        if (h !== null) playNote(h);
      });
    }
    const runEnd = start + n * FINALE_MS;
    after(runEnd, () => setBeat(-1));
    after(start + 150, () => {
      speak(P.patternDone, { pitch: 1.25 });
      fx.burstAt(stageRef.current, "confetti", { count: 14 });
    });
    const doneAt = Math.max(runEnd, start + 150 + speakDuration(P.patternDone)) + 100;
    after(doneAt, () => {
      fx.haptic([10, 40, 10]);
      setPraise(randomShortPraise());
      setBanner(true);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      onWin();
    });
    after(doneAt + WIN_SHOW_MS, nextRound);
  };

  /**
   * 줄을 눌렀다 (짚는 중이면 멈춘다).
   * 널린 옷: 제 음을 내며 흔들리고 이름을 말한다 · 빈 집게: 처음부터 다시 짚어 준다 (힌트로 치지 않는다)
   */
  const onSlot = (at: number) => {
    if (phaseRef.current !== "play") return;
    const now = performance.now();
    if (now - lastSlotTap.current < 150) return;
    lastSlotTap.current = now;
    const h = hungRef.current[at];
    if (h === null) {
      if (chanting.current) return;
      playTap();
      reChant(false);
      return;
    }
    stopChant();
    playNote(h);
    jiggle(at, 11);
    const word = wordAt(at);
    if (word) speak(word);
    scheduleIdle();
  };

  /* ---------- 그리기 ---------- */

  const n = round.letters.length;
  const [midRef, mid] = useBox<HTMLDivElement>();
  const unitLen = round.unit.length;
  const { rows, s, b } = useMemo(
    () => fitLine(n, unitLen, round.basket.length, mid.w, mid.h),
    [n, unitLen, round.basket.length, mid.w, mid.h],
  );
  const cols = Math.max(...rows.map((r) => r.length));
  const cur = phase === "win" ? -1 : round.blanks[step];
  const want = cur >= 0 ? round.letters[cur] : -1;
  const playing = phase === "play";
  const lit = (glow || round.plan.guided) && phase !== "win";
  const still = reducedMotion();

  const bubble =
    phase === "win" ? <span className="text-emerald-600">{P.patternDone}</span> : <span>{askOf(round)}</span>;

  const hintText =
    phase === "win" ? (
      <span>
        규칙대로 다 널었어요! <Glyph emoji="🎉" />
      </span>
    ) : locked ? (
      <span className="short:scale-75">
        <ListenChip />
      </span>
    ) : (
      "바구니에서 다음 옷을 눌러요"
    );

  const slot = (i: number) => {
    const letter = round.letters[i];
    const h = hung[i];
    const asked = i === cur;
    const beating = beat === i;
    const look = h === null ? null : round.looks[h];
    const ghost = h === null && asked && round.ghost ? round.looks[letter] : null;
    const swinging = swing && swing.at === i ? swing : null;
    return (
      <button
        key={`${round.id}-${i}`}
        onPointerDown={() => onSlot(i)}
        aria-label={look ? look.name : "빈 집게"}
        className="relative flex shrink-0 flex-col items-center"
        style={{ width: s, height: s * ROW_H, touchAction: "manipulation" }}
      >
        {/* 집게 */}
        <span className="pointer-events-none absolute top-0 z-20 block" style={{ width: s * 0.12, height: s * 0.3 }}>
          <PegArt />
        </span>
        <motion.span
          ref={(el) => {
            slotRefs.current[i] = el;
          }}
          className="relative block aspect-square shrink-0"
          style={{ width: s * 0.92, marginTop: s * 0.1, transformOrigin: "50% 6%" }}
          animate={
            shake === i
              ? { rotate: [0, -16, 13, -10, 6, 0] }
              : beating
                ? { y: [0, -s * 0.12, 0], scale: [1, 1.13, 1] }
                : phase === "win" && !still
                  ? { rotate: [0, 7, -7, 0] }
                  : { rotate: 0, y: 0, scale: 1 }
          }
          transition={
            shake === i
              ? { duration: 0.55 }
              : beating
                ? { duration: 0.3 }
                : phase === "win"
                  ? { duration: 1.1, repeat: Infinity, delay: i * 0.08 }
                  : { duration: 0.2 }
          }
        >
          {look ? (
            // 집게에 걸리거나 눌리면 그네 타듯 흔들리다 멈추고, 평소에는 바람에 살랑
            <motion.span
              key={swinging ? swinging.key : 0}
              className="block h-full w-full"
              style={{ transformOrigin: "50% 3%" }}
              initial={swinging ? { rotate: swinging.amp } : false}
              animate={{ rotate: 0 }}
              transition={{ type: "spring", stiffness: 170, damping: 6 }}
            >
              <span className="flutter block h-full w-full" style={{ animationDelay: `${-i * 0.3}s` }}>
                <ClothesArt kind={look.kind} color={look.color} />
              </span>
            </motion.span>
          ) : (
            <span
              className={`mx-auto flex aspect-square w-full items-center justify-center rounded-3xl border-4 border-dashed ${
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
                  className={`leading-none ${asked ? "text-amber-500" : "text-slate-300"}`}
                  style={{ fontSize: s * 0.45 }}
                  animate={asked && beating ? { scale: [1, 1.35, 1] } : asked ? { scale: [1, 1.08, 1] } : {}}
                  transition={asked && beating ? { duration: 0.35 } : { duration: 1, repeat: Infinity }}
                >
                  ?
                </motion.span>
              )}
            </span>
          )}
          {beating ? <span className="pointer-events-none absolute -inset-1 rounded-3xl ring-4 ring-amber-300/80" /> : null}
        </motion.span>
      </button>
    );
  };

  return (
    <GameFrame scene="town" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="빨래 널기" emoji="👚" />

      <div
        ref={stageRef}
        data-phase={phase}
        className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-2 px-3 pb-3 pt-1 short:gap-1 short:pb-1.5 short:pt-0"
      >
        {/* 병아리가 묻는다 */}
        <div className="flex shrink-0 items-center justify-center gap-3 short:gap-2">
          <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
          <SpeechBubble
            tail="left"
            className="break-keep text-center text-xl sm:text-2xl short:px-4 short:py-1 short:text-base"
          >
            {bubble}
          </SpeechBubble>
        </div>

        {/* 빨랫줄과 바구니 */}
        <div ref={midRef} className="flex min-h-0 w-full flex-1 flex-col items-center justify-evenly">
          {/* 빨랫줄: 양 끝 기둥 사이에 줄을 매고, 자리마다 집게 (판마다 새 줄이 옆에서 들어온다) */}
          <motion.div
            key={round.id}
            className="flex shrink-0 flex-col"
            style={{ width: cols * s + POLES, gap: s * ROW_GAP, marginTop: 12 }}
            initial={still ? false : { x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {rows.map((row, r) => (
              // 두 줄이면 왼쪽을 맞춘다: 두 줄이 다 규칙의 처음에서 시작해서 같은 옷이 위아래로 같은 자리에 온다
              <div key={r} className="relative" style={{ width: row.length * s + POLES }}>
                <span className="absolute -top-3 bottom-[-0.5rem] left-0 w-3 rounded-full border-2 border-amber-900 bg-amber-700" />
                <span className="absolute -top-3 bottom-[-0.5rem] right-0 w-3 rounded-full border-2 border-amber-900 bg-amber-700" />
                <span className="absolute left-1 right-1 rounded-full bg-slate-500" style={{ top: s * 0.08, height: 3 }} />
                <div className="relative flex px-3.5">{row.map(slot)}</div>
              </div>
            ))}
          </motion.div>

          {/* 빨래 바구니 */}
          <div
            className="relative flex shrink-0 items-end justify-center rounded-[2rem] border-4 border-amber-700 px-3 py-2 shadow-[0_6px_0_0_rgba(0,0,0,0.12)] short:rounded-2xl short:py-1"
            style={{ gap: b * 0.12, background: "repeating-linear-gradient(45deg,#fcd9a0 0 10px,#f5c27a 10px 20px)" }}
          >
            {/* 바구니 손잡이 */}
            <span className="pointer-events-none absolute -left-3 top-1/2 h-9 w-3 -translate-y-1/2 rounded-l-full border-4 border-r-0 border-amber-700" />
            <span className="pointer-events-none absolute -right-3 top-1/2 h-9 w-3 -translate-y-1/2 rounded-r-full border-4 border-l-0 border-amber-700" />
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
                  style={{ width: b, height: b, touchAction: "manipulation", opacity: dim ? 0.45 : 1 }}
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
                    className="relative block aspect-square w-[88%]"
                    animate={shine ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                    transition={shine ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
                  >
                    <span className={`block h-full w-full ${playing ? "bob" : ""}`} style={{ animationDelay: `${-look * 0.4}s` }}>
                      <ClothesArt kind={l.kind} color={l.color} />
                    </span>
                  </motion.span>
                </button>
              );
            })}
          </div>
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
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={
                still
                  ? { x: flight.dx, y: flight.dy, scale: flight.ratio }
                  : {
                      x: [0, flight.dx * 0.5, flight.dx],
                      y: [0, Math.min(0, flight.dy) * 0.5 - 40, flight.dy],
                      scale: [1, 1.12, flight.ratio],
                      opacity: flight.back ? [1, 1, 0.3] : 1,
                    }
              }
              transition={{ duration: flight.back ? 0.35 : FLY_S, ease: "easeInOut" }}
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

/** 빈 집게에서 묻는 말: 놀이에 들어와 첫 판은 할 일을 알려 주고 ("규칙대로 이어서 널어 줘!"), 다음 판부터는 묻기만 */
function askOf(r: Round): string {
  if (r.gap) return P.patternAskGap;
  return r.id === 0 ? P.patternIntro : P.patternAsk;
}

/** 판 처음에 줄에 널려 있는 옷 (빈 집게는 null) */
function initialHung(r: Round): (number | null)[] {
  return r.letters.map((letter, i) => (r.blanks.includes(i) ? null : letter));
}
