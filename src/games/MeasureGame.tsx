import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { playDing, playPop, playSoft, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P, type Line } from "../lib/phrases";
import {
  HINT_WAIT_MS,
  MEASURE_THINGS,
  NUM_COLORS,
  counterPhrase,
  countStepMs,
  mashLimitFor,
  measureChoices,
  measureLevel,
  pick,
  randomInt,
  randomIntExcept,
  randomPraise,
  randomSlowPhrase,
  shuffle,
  subj,
  type MeasureLevel,
  type MeasureThingId,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { Dots, GameFrame, SlowBanner, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import type { Mood } from "../art/types";
import { Chick } from "../art/Chick";
import { BlockBoxArt, MeasureBlockArt, MeasureThingArt } from "../art/measure";
import { useMood } from "../fx/useMood";
import { fx } from "../fx/bus";

/*
 * 길이 재기: 블록을 빈틈없이 이어 놓아 길이를 수로 나타낸다.
 * 1) 애벌레 · 뱀 · 연필 · 기차 가운데 하나가 누워 있고, 그 아래 같은 자리에서 블록 줄이 시작한다 (시작 선).
 *    "애벌레는 얼마나 길까? 블록을 놓아 보자!" 하면 아이가 아래 블록 상자를 누른다.
 *    한 번 누를 때마다 블록 하나가 상자에서 날아가 앞 블록 바로 옆에 붙는다.
 *    같이 세는 단계는 병아리가 "하나, 둘" 세고 블록에 번호가 붙는다 (아니면 아이가 혼자 센다).
 * 2) 친구 끝까지 놓으면 상자가 닫히고 "끝까지 왔어! 애벌레는 블록 몇 개만큼 길까?" 하고 숫자를 고른다.
 *    맞히면 "애벌레는 블록 다섯 개만큼 길어!".
 *    틀리면 그 숫자는 흐려져 다시 눌리지 않고(몇 개일까와 같다), 병아리가 블록을 짚으며 같이 센 다음 다시 묻는다.
 * 3) 둘을 재는 단계: 두 친구를 차례로 재고(한 줄을 다 놓으면 "애벌레는 블록 네 개만큼 길어! 이번엔 뱀이야!")
 *    "누가 더 길어?" 하고 친구를 누른다. 짧은 친구를 누르면 그 친구가 "나는 블록 네 개야!" 하고 알려 준다.
 *    시작 자리가 다른 단계는 짧은 친구가 더 오른쪽까지 가서, 끝만 보면 헷갈리고 블록 수를 봐야 안다.
 * 한참 상자를 안 누르면 "상자를 눌러 봐!", 그래도 가만히 있으면 병아리가 대신 놓으며 세어 준다 (힌트로 친다).
 * 같이 하는 판(어려워한 다음 판)은 같이 세고, 맞는 숫자(또는 더 긴 친구)가 처음부터 빛나며 다른 것은 받지 않는다.
 */

interface Row {
  thing: MeasureThingId;
  name: string;
  len: number;
  /** 시작 자리 (블록 칸 단위, 판의 왼쪽 끝에서) */
  start: number;
}

interface Round {
  id: number;
  rows: Row[];
  /** 숫자 보기 (둘을 재는 판은 없음) */
  choices: number[];
  /** 블록 놓을 때 같이 센다 */
  counted: boolean;
  compare: boolean;
  /** 둘을 재는 판에서 더 긴 줄 */
  longer: number;
  /** 판의 가로 칸 수 (블록 크기를 정한다. 단계 안에서는 같게 해서 판마다 블록 크기가 바뀌지 않게) */
  span: number;
  color: string;
  plan: RoundPlan;
}

/** place 블록 놓는 중 · ask 묻는 중 · busy 말하거나 세는 중 · done 맞힘 · slow 막 누름 */
type Phase = "place" | "ask" | "busy" | "done" | "slow";

/** 놓인 블록 하나: 상자에서 날아온 거리 (px) */
interface Placed {
  dx: number;
  dy: number;
}

const BLOCK_COLORS = ["#f87171", "#fbbf24", "#60a5fa", "#34d399", "#c084fc", "#fb923c"];

/** 왼쪽 여백 (칸) */
const PAD = 0.35;

function spanFor(lv: MeasureLevel): number {
  // 시작 자리가 다른 판은 짧은 친구가 한 칸 더 오른쪽으로 간다
  return PAD * 2 + lv.max + (lv.compare === "shifted" ? 1 : 0);
}

function makeRows(lv: MeasureLevel, prev: { thing?: MeasureThingId; len?: number }): { rows: Row[]; longer: number } {
  const first = pick(
    MEASURE_THINGS.filter((t) => t.id !== prev.thing),
    undefined,
  );
  if (!lv.compare) {
    const len = randomIntExcept(lv.min, lv.max, prev.len);
    return { rows: [{ thing: first.id, name: first.name, len, start: PAD }], longer: 0 };
  }
  const second = pick(MEASURE_THINGS.filter((t) => t.id !== first.id));
  // 길이 차이: 같은 자리에서 시작하면 1~2칸, 시작이 다르면 1칸 (끝만 보면 헷갈리게)
  const diff = lv.compare === "shifted" ? 1 : randomInt(1, 2);
  const long = randomInt(lv.min + diff, lv.max);
  const short = long - diff;
  const longFirst = Math.random() < 0.5;
  const longRow: Row = { thing: (longFirst ? first : second).id, name: (longFirst ? first : second).name, len: long, start: PAD };
  const shortRow: Row = {
    thing: (longFirst ? second : first).id,
    name: (longFirst ? second : first).name,
    len: short,
    // 시작이 다르면 짧은 친구의 끝이 긴 친구의 끝보다 한 칸 더 오른쪽
    start: lv.compare === "shifted" ? PAD + long - short + 1 : PAD,
  };
  return longFirst ? { rows: [longRow, shortRow], longer: 0 } : { rows: [shortRow, longRow], longer: 1 };
}

export default function MeasureGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;
  const prev = useRef<{ thing?: MeasureThingId; len?: number; color?: string }>({});

  const newRound = (id: number): Round => {
    const lv = measureLevel(levelRef.current);
    const { rows, longer } = makeRows(lv, prev.current);
    const color = pick(BLOCK_COLORS, prev.current.color);
    prev.current = { thing: rows[0].thing, len: rows[0].len, color };
    const p = planRef.current();
    return {
      id,
      rows,
      longer,
      compare: !!lv.compare,
      // 같이 하는 판은 늘 같이 센다
      counted: lv.counted || p.guided,
      choices: lv.compare ? [] : measureChoices(rows[0].len, lv),
      span: spanFor(lv),
      color,
      plan: p,
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const roundRef = useRef(round);
  roundRef.current = round;
  const [phase, setPhaseState] = useState<Phase>("busy");
  const phaseRef = useRef<Phase>("busy");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  /** 줄마다 놓인 블록 */
  const [placed, setPlaced] = useState<Placed[][]>([[], []]);
  const placedRef = useRef<Placed[][]>([[], []]);
  /** 지금 블록을 놓는 줄 */
  const [activeRow, setActiveRowState] = useState(0);
  const activeRowRef = useRef(0);
  const setActiveRow = (r: number) => {
    activeRowRef.current = r;
    setActiveRowState(r);
  };
  /** 혼자 세는 단계에서 같이 셀 때: 줄마다 번호가 붙은 블록 수 */
  const [numbered, setNumbered] = useState<number[]>([0, 0]);
  /** 같이 셀 때 지금 짚는 블록 [줄, 칸] */
  const [pointing, setPointing] = useState<[number, number] | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  const triedRef = useRef<number[]>([]);
  const [wobble, setWobble] = useState<number | null>(null);
  /** 둘을 재는 판: 눌러서 "나는 블록 네 개야!" 한 친구 (흔들린다) */
  const [shake, setShake] = useState<number | null>(null);
  /** 힌트: 맞는 숫자 · 더 긴 친구가 빛난다 */
  const [glow, setGlow] = useState(false);
  const [nudge, setNudge] = useState(0);
  const [praise, setPraise] = useState("");
  const [slowText, setSlowText] = useState("");
  const [bubble, setBubble] = useState("");
  const wrongPicks = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const idleCount = useRef(0);
  const [chickMood, flashChick] = useMood(phase === "busy" || guard.locked ? "talk" : "idle");

  const [boardRef, board] = useBox<HTMLDivElement>();
  const boxRef = useRef<HTMLButtonElement>(null);

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  /* ---------- 판 시작 ---------- */

  useEffect(() => {
    const r = round;
    report.start(r.plan.guided, r.compare ? undefined : r.rows[0].len);
    idleCount.current = 0;
    wrongPicks.current = 0;
    const intro = r.compare ? P.measureCompareIntro : P.measureIntro(r.rows[0].name);
    setBubble(intro);
    prefetchSpeech(
      r.compare
        ? [intro, P.measureIs(r.rows[0].name, r.rows[0].len), P.measureNext(r.rows[1].name), P.measureWho]
        : [intro, P.measureFull, P.measureAsk(r.rows[0].name), P.measureIs(r.rows[0].name, r.rows[0].len)],
    );
    setPhase("place");
    guard.lock(400 + speakDuration(intro));
    after(400, () => speak(intro, { interrupt: false }));
    schedulePlaceIdle();
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- 블록 놓기 ---------- */

  /** 한참 상자를 안 누르면: 처음엔 다시 알려 주고, 그래도 가만히 있으면 병아리가 대신 놓으며 센다 */
  const schedulePlaceIdle = () => {
    clearIdle();
    idleTimer.current = window.setTimeout(() => {
      if (phaseRef.current !== "place") return;
      idleCount.current += 1;
      if (idleCount.current === 1 || roundRef.current.plan.guided) {
        setNudge((v) => v + 1);
        speak(P.measureBox);
        schedulePlaceIdle();
        return;
      }
      report.idle();
      setPhase("busy");
      speak(P.countTogether);
      after(1100, autoPlace);
    }, HINT_WAIT_MS);
  };

  /** 병아리가 대신 남은 블록을 놓는다 (같이 센다) */
  const autoPlace = () => {
    const r = roundRef.current;
    const row = activeRowRef.current;
    if (placedRef.current[row].length >= r.rows[row].len) return;
    putBlock(row, { dx: 0, dy: -80 }, true);
    if (placedRef.current[row].length < r.rows[row].len) after(650, autoPlace);
  };

  /** 블록 하나를 row 줄의 다음 칸에 놓는다 */
  const putBlock = (row: number, from: Placed, sayCount: boolean) => {
    const r = roundRef.current;
    const next = placedRef.current.map((a, i) => (i === row ? [...a, from] : a));
    placedRef.current = next;
    setPlaced(next);
    const n = next[row].length;
    playPop(n);
    fx.haptic(12);
    if (sayCount) speak(P.count(n), { rate: 0.85, pitch: 1.2 });
    if (n >= r.rows[row].len) rowFull(row);
  };

  const tapBox = (rid: number) => {
    if (rid !== roundRef.current.id) return;
    if (phaseRef.current !== "place") {
      guard.noteIgnored();
      return;
    }
    if (!guard.accept()) return;
    const r = roundRef.current;
    const row = activeRowRef.current;
    const i = placedRef.current[row].length;
    if (i >= r.rows[row].len) return;
    // 상자 가운데에서 그 칸 가운데까지의 거리 (블록이 상자에서 날아간다)
    let from: Placed = { dx: 0, dy: 120 };
    const boxEl = boxRef.current;
    const boardEl = boardRef.current;
    if (boxEl && boardEl) {
      const b = boxEl.getBoundingClientRect();
      const s = slotRect(row, i);
      const o = boardEl.getBoundingClientRect();
      from = { dx: b.left + b.width / 2 - (o.left + s.x + s.size / 2), dy: b.top + b.height * 0.3 - (o.top + s.y + s.size / 2) };
    }
    idleCount.current = 0;
    putBlock(row, from, r.counted);
    if (phaseRef.current === "place") schedulePlaceIdle();
  };

  /** 한 줄을 다 놓았다 */
  const rowFull = (row: number) => {
    clearIdle();
    setPhase("busy");
    const r = roundRef.current;
    after(r.counted ? 700 : 450, () => {
      playDing();
      flashChick("cheer", 1200);
      if (r.compare && row === 0) {
        const line: Line = [P.measureIs(r.rows[0].name, r.rows[0].len), P.measureNext(r.rows[1].name)];
        setBubble(P.measureNext(r.rows[1].name));
        speak(line);
        setActiveRow(1);
        setPhase("place");
        guard.lock(speakDuration(line));
        idleCount.current = 0;
        schedulePlaceIdle();
        return;
      }
      if (r.compare) {
        const line: Line = [P.measureIs(r.rows[1].name, r.rows[1].len), P.measureWho];
        speak(line);
        setBubble(P.measureWho);
        openAsk(line);
        return;
      }
      const line: Line = [P.measureFull, P.measureAsk(r.rows[0].name)];
      speak(line);
      setBubble(P.measureAsk(r.rows[0].name));
      openAsk(line);
    });
  };

  /** 묻기 시작 (말이 끝나면 숫자 보기가 나온다) */
  const openAsk = (line: Line) => {
    const r = roundRef.current;
    guard.lock(speakDuration(line));
    if (r.plan.guided) setGlow(true);
    setPhase("ask");
    scheduleAskIdle();
  };

  /* ---------- 묻기 ---------- */

  const scheduleAskIdle = () => {
    clearIdle();
    const r = roundRef.current;
    idleTimer.current = window.setTimeout(
      () => {
        if (phaseRef.current !== "ask") return;
        if (r.plan.guided) {
          speak(r.compare ? P.measureWho : P.measureAsk(r.rows[0].name));
          scheduleAskIdle();
          return;
        }
        report.idle();
        if (r.compare) {
          setGlow(true);
          speak(P.measureWho);
          scheduleAskIdle();
          return;
        }
        speak(P.countTogether);
        setPhase("busy");
        after(1100, () => countTogether(() => reopen([P.measureAsk(r.rows[0].name)])));
      },
      HINT_WAIT_MS + (r.compare ? 0 : r.rows[0].len * 600),
    );
  };

  /** 병아리가 블록을 하나씩 짚으며 센다 (번호가 붙는다) */
  const countTogether = (done: () => void) => {
    const r = roundRef.current;
    const len = r.rows[0].len;
    const step = countStepMs(len);
    setNumbered([0, 0]);
    for (let i = 0; i < len; i++) {
      after(i * step, () => {
        setPointing([0, i]);
        setNumbered([i + 1, 0]);
        playPop(i + 1);
        speak(P.count(i + 1), { rate: 0.85, pitch: 1.2 });
      });
    }
    after(len * step + 350, () => {
      setPointing(null);
      done();
    });
  };

  const reopen = (line: Line) => {
    setRound((r) => ({ ...r, choices: shuffle(r.choices) }));
    guard.lock(speakDuration(line));
    speak(line, { interrupt: false });
    setPhase("ask");
    scheduleAskIdle();
  };

  const slowRound = () => {
    clearIdle();
    setPhase("slow");
    const s = randomSlowPhrase();
    setSlowText(s);
    playSoft();
    speak(s, { interrupt: false });
    after(3000, () => {
      guard.resetRound();
      reopen([P.measureAsk(roundRef.current.rows[0].name)]);
    });
  };

  const win = (el: HTMLElement | undefined, line: Line) => {
    clearIdle();
    setPhase("done");
    setGlow(false);
    const p = randomPraise();
    setPraise(p);
    playDing();
    flashChick("cheer", 3200);
    fx.burstAt(el, "stars", { count: 14 });
    fx.haptic([10, 40, 10]);
    report.win();
    speak(P.right, { rate: 0.95, pitch: 1.25 });
    after(700, () => {
      speak([...line, p], { interrupt: false });
      onWin();
    });
    after(4200, nextRound);
  };

  const handleChoice = (rid: number, n: number, el?: HTMLElement) => {
    const r = roundRef.current;
    if (rid !== r.id || r.compare) return;
    if (triedRef.current.includes(n)) return;
    const len = r.rows[0].len;
    if (r.plan.guided && n !== len) return;
    if (phaseRef.current !== "ask") {
      guard.noteIgnored();
      return;
    }
    if (!guard.accept()) return;
    clearIdle();
    if (n === len) {
      if (!r.plan.guided && guard.isMashing(mashLimitFor(len))) {
        slowRound();
        return;
      }
      win(el, [P.measureIs(r.rows[0].name, len)]);
      return;
    }
    setPhase("busy");
    playSoft();
    flashChick("hmm", 1300);
    fx.haptic(30);
    setWobble(n);
    triedRef.current = [...triedRef.current, n];
    setTried(triedRef.current);
    report.wrong(n, len);
    report.miss();
    speak(P.wrongCountTogether);
    after(600, () => setWobble(null));
    after(1400, () => countTogether(() => reopen([P.measureAsk(r.rows[0].name)])));
  };

  /** 둘을 재는 판: 친구를 누른다 */
  const tapThing = (rid: number, row: number, el: HTMLElement) => {
    const r = roundRef.current;
    if (rid !== r.id || !r.compare) return;
    if (phaseRef.current !== "ask") return;
    if (r.plan.guided && row !== r.longer) return;
    if (!guard.accept()) return;
    clearIdle();
    if (row === r.longer) {
      win(el, [P.measureLonger(r.rows[row].name)]);
      return;
    }
    // 짧은 친구: "나는 블록 네 개야!" (틀렸다고 하지 않고 알려 준다)
    playSoft();
    flashChick("hmm", 1300);
    setShake(row);
    after(700, () => setShake(null));
    report.miss();
    wrongPicks.current += 1;
    const line: Line = [P.measureMine(r.rows[row].len)];
    if (wrongPicks.current >= 2) setGlow(true);
    speak(line);
    guard.lock(speakDuration(line));
    scheduleAskIdle();
  };

  const nextRound = () => {
    clearAll();
    clearIdle();
    guard.resetRound();
    placedRef.current = [[], []];
    setPlaced([[], []]);
    setActiveRow(0);
    setNumbered([0, 0]);
    setPointing(null);
    triedRef.current = [];
    setTried([]);
    setWobble(null);
    setShake(null);
    setGlow(false);
    setPhase("busy");
    setRound((r) => newRound(r.id + 1));
  };

  /* ---------- 자리 ---------- */

  const rowsN = round.rows.length;
  // 한 줄: 친구 1칸 + 틈 0.12칸 + 블록 1칸. 두 줄 사이는 0.5칸
  const rowH = 2.12;
  const tall = rowsN * rowH + (rowsN - 1) * 0.5 + 0.3;
  const unit = board.w > 0 ? Math.max(24, Math.min(board.w / round.span, board.h / tall, 130)) : 0;
  const offX = (board.w - unit * round.span) / 2;
  const offY = (board.h - unit * tall) / 2 + unit * 0.15;
  const rowTop = (row: number) => offY + row * (rowH + 0.5) * unit;
  /** row 줄 i 번째 블록 칸 (판 안쪽 px) */
  function slotRect(row: number, i: number) {
    const R = roundRef.current.rows[row];
    const u = unit;
    return { x: offX + (R.start + i) * u, y: rowTop(row) + 1.12 * u, size: u };
  }

  const choicesShown = !round.compare && ((phase === "ask" && !guard.locked) || phase === "done");
  const placing = phase === "place";
  const full = (row: number) => placed[row].length >= round.rows[row].len;
  const thingMood = (row: number): Mood =>
    phase === "done" ? (round.compare ? (row === round.longer ? "cheer" : "happy") : "cheer") : shake === row ? "hmm" : placed[row].length > 0 ? "happy" : "idle";
  const winRow = round.compare ? round.rows[round.longer] : round.rows[0];

  return (
    <GameFrame scene="playroom" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="길이 재기" emoji="📏" />
      <MotionConfig reducedMotion="never">
        <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-2 px-3 pb-3 pt-1 short:gap-1 short:pb-1 short:pt-0">
          {/* 묻는 말 */}
          <div className="flex items-center gap-3">
            <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
            <SpeechBubble tail="left" className="break-keep text-2xl sm:text-3xl short:px-4 short:py-1.5 short:text-lg">
              {bubble}
            </SpeechBubble>
          </div>

          {/* 재는 판 */}
          <div ref={boardRef} className="relative min-h-0 w-full max-w-5xl flex-1">
            {unit > 0
              ? round.rows.map((R, row) => {
                  const top = rowTop(row);
                  const left = offX + R.start * unit;
                  const isLonger = round.compare && row === round.longer;
                  const lit = glow && isLonger && phase === "ask";
                  const tappable = round.compare && phase === "ask";
                  return (
                    <div key={`${round.id}-${row}`}>
                      {/* 시작 선 */}
                      <div
                        className="absolute rounded-full bg-rose-400/80"
                        style={{ left: left - 3, top: top - unit * 0.05, width: 6, height: unit * 2.2 }}
                      />
                      {/* 누워 있는 친구 */}
                      <motion.button
                        key={`t-${round.id}-${row}`}
                        type="button"
                        aria-label={R.name}
                        initial={{ opacity: 0, x: -30 }}
                        animate={
                          shake === row
                            ? { opacity: 1, x: [0, -10, 10, -6, 6, 0] }
                            : phase === "done" && (!round.compare || isLonger)
                              ? { opacity: 1, x: 0, y: [0, -14, 0] }
                              : { opacity: 1, x: 0, y: 0 }
                        }
                        transition={{ duration: shake === row ? 0.5 : 0.45, delay: shake === row ? 0 : row * 0.15 }}
                        onPointerDown={(e) => tapThing(round.id, row, e.currentTarget)}
                        className={`absolute ${tappable ? "cursor-pointer" : "cursor-default"}`}
                        style={{ left, top, width: R.len * unit, height: unit }}
                      >
                        {lit ? (
                          <motion.span
                            className="pointer-events-none absolute -inset-2 rounded-3xl bg-yellow-200/80"
                            animate={{ scale: [0.97, 1.04, 0.97], opacity: [0.95, 0.5, 0.95] }}
                            transition={{ duration: 1.1, repeat: Infinity }}
                          />
                        ) : null}
                        <span className="relative block h-full w-full">
                          <MeasureThingArt id={R.thing} len={R.len} mood={thingMood(row)} />
                        </span>
                      </motion.button>
                      {/* 블록 놓을 자리: 바닥 줄 (칸은 보이지 않는다. 몇 칸인지 알려 주지 않게) */}
                      <div
                        className={`absolute rounded-xl border-4 border-dashed ${
                          placing && activeRow === row && !full(row) ? "border-white bg-white/40" : "border-transparent bg-white/20"
                        }`}
                        style={{
                          left: left - 4,
                          top: top + 1.12 * unit - 4,
                          width: (round.span - R.start - PAD * 0.5) * unit,
                          height: unit + 8,
                        }}
                      />
                      {/* 놓인 블록 */}
                      {placed[row].map((b, i) => {
                        const s = slotRect(row, i);
                        const num = round.counted ? i + 1 : i < numbered[row] ? i + 1 : 0;
                        const pointed = pointing?.[0] === row && pointing[1] === i;
                        return (
                          <motion.div
                            key={i}
                            className="pointer-events-none absolute"
                            style={{ left: s.x, top: s.y, width: s.size, height: s.size }}
                            initial={{ x: b.dx, y: b.dy, scale: 0.6, rotate: -20 }}
                            animate={pointed ? { x: 0, y: [0, -12, -6], scale: 1.08, rotate: 0 } : { x: 0, y: 0, scale: 1, rotate: 0 }}
                            transition={{ type: "spring", stiffness: 380, damping: 26 }}
                          >
                            <MeasureBlockArt color={round.color} />
                            {num ? (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="absolute left-1/2 top-[56%] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-white leading-none text-white shadow"
                                style={{
                                  background: NUM_COLORS[(num - 1) % NUM_COLORS.length],
                                  width: s.size * 0.5,
                                  height: s.size * 0.5,
                                  fontSize: s.size * 0.32,
                                }}
                              >
                                {num}
                              </motion.span>
                            ) : null}
                          </motion.div>
                        );
                      })}
                    </div>
                  );
                })
              : null}
          </div>

          {/* 아래: 블록 상자 또는 숫자 보기 */}
          <div className="flex min-h-[clamp(92px,min(24vw,20vh),170px)] items-end justify-center gap-4 sm:gap-8 short:min-h-[84px]">
            <AnimatePresence mode="popLayout">
              {!round.compare && choicesShown ? (
                round.choices.map((n) => {
                  const color = NUM_COLORS[(n - 1) % NUM_COLORS.length];
                  const off = tried.includes(n) && wobble !== n;
                  const lit = glow && n === round.rows[0].len && phase === "ask";
                  return (
                    <motion.button
                      key={`n-${n}`}
                      layout
                      initial={{ scale: 0, opacity: 0 }}
                      animate={
                        wobble === n
                          ? { x: [0, -14, 14, -10, 10, 0], scale: 1, opacity: 1 }
                          : phase === "done" && n === round.rows[0].len
                            ? { scale: [1, 1.25, 1.15], opacity: 1, y: -10 }
                            : off
                              ? { scale: 0.85, opacity: 0.35, x: 0, y: 0 }
                              : { scale: 1, opacity: 1, x: 0, y: 0 }
                      }
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 350, damping: 18 }}
                      whileTap={off ? undefined : { scale: 0.9 }}
                      onPointerDown={(e) => handleChoice(round.id, n, e.currentTarget)}
                      aria-label={`${n}`}
                      aria-disabled={off || undefined}
                      className={`${off ? "pointer-events-none grayscale" : "pressable"} relative flex h-[clamp(92px,min(24vw,20vh),170px)] w-[clamp(80px,min(21vw,17vh),145px)] flex-col items-center justify-center gap-2 rounded-[2rem] border-4 border-white text-white shadow-[0_10px_0_0_rgba(0,0,0,0.15)] short:h-[84px] short:w-[80px] short:gap-1 short:rounded-2xl`}
                      style={{ background: color }}
                    >
                      {lit ? (
                        <motion.span
                          className="pointer-events-none absolute -inset-3 rounded-[2.6rem] border-[6px] border-yellow-300 short:rounded-3xl"
                          animate={{ scale: [1, 1.08, 1], opacity: [1, 0.55, 1] }}
                          transition={{ duration: 1.1, repeat: Infinity }}
                        />
                      ) : null}
                      <span
                        className="text-[clamp(2.8rem,min(12vw,10vh),6rem)] leading-none short:text-5xl"
                        style={{ textShadow: "0 4px 0 rgba(0,0,0,0.15)" }}
                      >
                        {n}
                      </span>
                      <Dots n={n} color="#fff" size={n > 5 ? 9 : 12} />
                    </motion.button>
                  );
                })
              ) : (phase === "place" || phase === "busy") && !round.rows.every((_, r) => full(r)) ? (
                <motion.button
                  key={`box-${round.id}`}
                  ref={boxRef}
                  type="button"
                  aria-label="블록 상자"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={
                    placing && !guard.locked
                      ? { scale: [1, 1.06, 1], opacity: 1, rotate: nudge % 2 ? [0, -8, 8, -4, 0] : [0, 8, -8, 4, 0] }
                      : { scale: 1, opacity: placing ? 0.75 : 0.55, rotate: 0 }
                  }
                  // 계속 흔들리는 중에도 사라질 수 있게 exit 에 따로 transition 을 준다
                  exit={{ scale: 0, opacity: 0, transition: { duration: 0.25 } }}
                  transition={placing && !guard.locked ? { duration: 1.2, repeat: Infinity } : { duration: 0.3 }}
                  whileTap={{ scale: 0.9 }}
                  onPointerDown={() => tapBox(round.id)}
                  className="pressable relative h-[clamp(84px,min(24vw,19vh),160px)] w-[clamp(100px,min(29vw,23vh),190px)] short:h-[80px] short:w-[96px]"
                >
                  {placing && !guard.locked ? (
                    <motion.span
                      className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-yellow-200/70"
                      animate={{ opacity: [0.9, 0.4, 0.9] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    />
                  ) : null}
                  <span className="relative block h-full w-full">
                    <BlockBoxArt color={round.color} />
                  </span>
                </motion.button>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </MotionConfig>

      <AnimatePresence>
        {phase === "done" ? (
          <WinBanner
            emoji="📏"
            n={winRow.len}
            label={round.compare ? `${subj(winRow.name)} 더 길어` : `블록 ${counterPhrase(winRow.len, "개")}`}
            praise={praise}
          />
        ) : phase === "slow" ? (
          <SlowBanner text={slowText} />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
