import { AnimatePresence, MotionConfig, motion, type TargetAndTransition, type Transition } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  playBonk,
  playClack,
  playDing,
  playPop,
  playRattle,
  playSnug,
  playTap,
  playWhoosh,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { HINT_WAIT_MS, counterPhrase, dollLevel, randomShortPraise, shuffle } from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, ListenChip, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Glyph } from "../art/Glyph";
import { INK, LINE } from "../art/palette";
import {
  DOLL_FLOOR,
  DOLL_H,
  DOLL_LOOKS,
  DOLL_W,
  DOLL_WAIST,
  DollBottom,
  DollHole,
  DollTop,
  type DollLook,
  type DollMood,
} from "../art/dolls";
import { fx } from "../fx/bus";

/*
 * 인형 속 인형.
 * 크기가 다른 인형들이 선반에 섞여 있고, 가장 작은 아기 인형이 가운데에 서 있다.
 * 선반에서 인형을 톡 누르면 그 인형이 옆으로 와서 뚜껑을 열고, 가운데 인형이 폴짝 들어간다.
 * - 가운데 인형보다 큰 인형이면 들어가고 뚜껑이 "딸깍" 닫힌 뒤, 그 인형이 가운데로 온다.
 *   바로 다음으로 큰 인형이면 딱 맞고("쏙"), 하나를 건너뛰면 헐렁하지만("달그락") 틀렸다고 하지 않고 그대로 간다.
 * - 건너뛴 인형은 선반에 남는다. 그 작은 인형을 누르면 큰 인형을 담을 수 없어서 통 튕겨 나오고,
 *   그때 틀렸다고 알린 뒤 인형들을 모두 꺼내 처음부터 다시 한다.
 * 이렇게 작은 것부터 차례로 다 넣으면 끝. 숫자는 나오지 않는다 (크기를 견주어 차례로 늘어놓는 놀이).
 * 같이 하는 판(어려워한 다음 판)은 "반짝이는 인형을 눌러 봐!" 하고 처음부터 바로 다음으로 큰 인형이 빛나고,
 * 다른 인형은 눌러도 아무 일 없다 (건너뛰는 일이 없다). 단계 기록에는 넣지 않는다.
 */

interface Round {
  id: number;
  /** 인형 크기 (0: 가장 작은 아기 인형 … 마지막: 가장 큰 인형 = 1) */
  sizes: number[];
  looks: DollLook[];
  /** 선반에 놓인 차례 (왼쪽부터. 아기 인형은 가운데에 있어서 뺀다) */
  order: number[];
  plan: RoundPlan;
}

/** 고른 인형으로 하는 일의 차례 */
type Step =
  /** 고른 인형이 옆으로 온다 */
  | "come"
  /** 뚜껑이 열린다 */
  | "open"
  /** 가운데 인형이 폴짝 뛰어든다 (작은 통이면 들어가지 못하고 통 위에 얹힌다) */
  | "in"
  /** (작은 통) 통 튕겨 나온다 */
  | "off"
  /** 뚜껑이 닫힌다 */
  | "close"
  /** (작은 통) 고른 인형은 선반으로, 가운데 인형은 제자리로 */
  | "home";

interface Act {
  /** 고른 인형 */
  k: number;
  /** 가운데 인형이 들어가는지 (가운데 인형보다 큰 인형). 아니면 작아서 못 들어간다 */
  fits: boolean;
  step: Step;
}

type Phase = "nested" | "play" | "done";

/** 아무것도 안 하고 HINT_WAIT_MS 가 지나면 다시 알려 준다 (한 라운드에 이만큼까지) */
const MAX_HINTS = 2;
/** 다 넣고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;

/* 움직임 하나하나에 걸리는 시간 (ms) */
const T_NESTED = 450;
const T_COME = 440;
const T_OPEN = 240;
const T_HOP = 400;
const T_CLOSE = 240;
const T_HOME = 440;

/* 그림판 (단위는 인형 그림과 같다: 가장 큰 인형의 키가 138) */
const GAP = 9;
/** 인형이 여섯 개부터는 선반이 길어져서 틈을 좁힌다 (폰에서 인형이 너무 작아지지 않게) */
const GAP_TIGHT = 5;
/** 누르는 자리의 높이는 적어도 이만큼 (작은 인형도 누르기 쉽게 위로 넉넉히) */
const HIT_MIN_H = 78;
const M = 6;
/** 선반 널빤지가 양 끝 인형보다 더 나온 길이 */
const PLANK_OVER = 8;
/** 무대: 가운데 인형 · 옆에 온 인형 · 옆으로 든 뚜껑이 들어가는 폭과 높이 */
const STAGE_W = 250;
const STAGE_H = 214;
const PLANK = 9;
/** 뚜껑을 들었을 때 옮겨 가는 자리 · 기울기 (인형 크기 1 기준) */
const LID = { x: 58, y: -26, rotate: 20 };

interface Layout {
  vw: number;
  vh: number;
  /** 무대 바닥 · 선반 바닥의 높이 */
  floor: number;
  shelfY: number;
  /** 선반 널빤지의 왼쪽 끝 · 폭 */
  plankX: number;
  plankW: number;
  /** 가운데 · 들어갈 인형이 비켜서는 자리 · 고른 인형이 오는 자리 (x) */
  C: number;
  A: number;
  B: number;
  /** 인형마다 선반의 자리 (x). 크기를 견주기 쉽게 모두 한 줄에 같은 바닥에 선다 */
  slots: number[];
  /** 선반에서 인형과 인형 사이의 틈 */
  gap: number;
}

/** wide: 선반을 무대 옆에 (가로 화면), 아니면 무대 아래에 (세로 화면) */
function layoutOf(round: Round, wide: boolean): Layout {
  const widths = round.order.map((i) => DOLL_W * round.sizes[i]);
  const gap = round.sizes.length >= 6 ? GAP_TIGHT : GAP;
  const shelfW = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  const floor = M + STAGE_H;
  let vw: number;
  let vh: number;
  let cx: number;
  let shelfX: number;
  let shelfY: number;
  if (wide) {
    cx = M + STAGE_W / 2;
    shelfX = M + STAGE_W + 16 + PLANK_OVER;
    shelfY = floor;
    vw = shelfX + shelfW + PLANK_OVER + M;
    vh = floor + PLANK + M + 6;
  } else {
    vw = Math.max(shelfW + 2 * PLANK_OVER, STAGE_W) + 2 * M;
    cx = vw / 2;
    shelfX = (vw - shelfW) / 2;
    shelfY = floor + 26 + DOLL_H;
    vh = shelfY + PLANK + M;
  }
  const slots: number[] = [];
  let x = shelfX;
  round.order.forEach((i, j) => {
    slots[i] = x + widths[j] / 2;
    x += widths[j] + gap;
  });
  return {
    vw,
    vh,
    floor,
    shelfY,
    plankX: shelfX - PLANK_OVER,
    plankW: shelfW + 2 * PLANK_OVER,
    C: cx,
    A: cx - 70,
    B: cx + 16,
    slots,
    gap,
  };
}

/** 이 화면(놀이판의 폭 w · 높이 h)에서 인형이 더 크게 보이는 쪽 */
function bestLayout(round: Round, w: number, h: number): Layout {
  const tall = layoutOf(round, false);
  if (w <= 0 || h <= 0) return tall;
  const side = layoutOf(round, true);
  const scale = (l: Layout) => Math.min(w / l.vw, h / l.vh);
  return scale(side) > scale(tall) ? side : tall;
}

/** 차례대로(작은 것부터 · 큰 것부터) 놓였는지 */
function inOrder(xs: number[]): boolean {
  return xs.every((v, i) => i === 0 || v > xs[i - 1]) || xs.every((v, i) => i === 0 || v < xs[i - 1]);
}

/** 건너뛰어서 선반에 남은 인형 (가운데 인형보다 작은 것) 가운데 가장 작은 것. 없으면 -1 */
function skippedOf(nest: number[]): number {
  const cur = nest[nest.length - 1];
  for (let i = 1; i < cur; i++) if (!nest.includes(i)) return i;
  return -1;
}

const EASE: Transition = { duration: 0.3, ease: "easeInOut" };

export default function DollGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;

  const newRound = (id: number): Round => {
    const lv = dollLevel(levelRef.current);
    const n = lv.dolls;
    const sizes = Array.from({ length: n }, (_, i) => Math.pow(lv.ratio, n - 1 - i));
    const looks = shuffle(DOLL_LOOKS).slice(0, n);
    // 선반에는 섞어서 놓는다 (셋 이상이면 크기 차례대로 놓이지 않게)
    const rest = Array.from({ length: n - 1 }, (_, i) => i + 1);
    let order = shuffle(rest);
    for (let t = 0; t < 8 && rest.length >= 3 && inOrder(order); t++) order = shuffle(rest);
    return { id, sizes, looks, order, plan: planRef.current() };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("nested");
  /**
   * 속에 차곡차곡 들어간 인형 (넣은 차례대로). 마지막이 지금 가운데에 서 있는 인형이고, 나머지는 그 속에 들어 있다.
   * 하나를 건너뛰고 더 큰 인형에 넣어도 일단 들어간다 (건너뛴 인형은 선반에 남는다).
   */
  const [nest, setNestState] = useState<number[]>([0]);
  const cur = nest[nest.length - 1];
  const [act, setActState] = useState<Act | null>(null);
  /** 활짝 웃는 인형 (딱 맞게 닫혔을 때) */
  const [smile, setSmile] = useState(-1);
  /** 두 번 다시 했거나 한참 가만히 있어서 딱 맞는 인형이 빛난다 */
  const [glow, setGlow] = useState(false);
  /** 가운데 인형을 누르면 폴짝 (놀이와는 상관없음). i: 뛰는 인형, n: 누른 횟수 */
  const [hop, setHop] = useState({ i: -1, n: 0 });
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const roundRef = useRef(round);
  roundRef.current = round;
  const phaseRef = useRef<Phase>("nested");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const nestRef = useRef<number[]>(nest);
  const setNest = (v: number[]) => {
    nestRef.current = v;
    setNestState(v);
  };
  const curNow = () => nestRef.current[nestRef.current.length - 1];
  const actRef = useRef<Act | null>(null);
  const setAct = (a: Act | null) => {
    actRef.current = a;
    setActState(a);
  };
  const stepTo = (step: Step) => {
    const a = actRef.current;
    if (a) setAct({ ...a, step });
  };

  /** 이번 라운드에서 처음부터 다시 한 횟수 */
  const fails = useRef(0);
  const hints = useRef(0);
  const idleTimer = useRef<number | null>(null);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const L = useMemo(() => bestLayout(round, box.w, box.h), [round, box.w, box.h]);
  const LRef = useRef(L);
  LRef.current = L;
  const svgRef = useRef<SVGSVGElement>(null);

  const n = round.sizes.length;
  const locked = guard.locked;

  /** 그림판의 점이 화면의 어디인지 (반짝이 · 하트를 터뜨릴 자리) */
  const burstAt = (x: number, y: number, kind: "sparkle" | "hearts" | "stars", count: number) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return;
    const p = svg.createSVGPoint();
    p.x = x;
    p.y = y;
    const q = p.matrixTransform(m);
    fx.burst(q.x, q.y, kind, { count });
  };

  /* ---------- 가만히 있을 때 다시 알려 주기 ---------- */

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  const giveIdleHint = () => {
    idleTimer.current = null;
    if (phaseRef.current !== "play") return;
    if (guard.lockedRef.current || actRef.current) {
      scheduleIdle();
      return;
    }
    // 건너뛴 인형이 남아 있으면, 그 인형이 스스로 와서 큰 인형을 담아 보려다 안 되는 것을 보여 준다
    const skipped = skippedOf(nestRef.current);
    if (skipped > 0) {
      startPick(skipped);
      return;
    }
    if (hints.current >= MAX_HINTS) return;
    hints.current += 1;
    report.idle();
    // 첫 번째는 다시 물어보고, 두 번째는 딱 맞는 인형이 빛난다 (같이 하는 판은 처음부터 빛나니 "반짝이는 인형을 눌러 봐!")
    const line = hints.current >= 2 || roundRef.current.plan.guided ? P.dollGlow : P.dollAsk;
    if (hints.current >= 2) setGlow(true);
    guard.lock(speakDuration(line));
    speak(line, { pitch: 1.25 });
    scheduleIdle();
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS && skippedOf(nestRef.current) < 0) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + extra);
  };

  /* ---------- 라운드 ---------- */

  useEffect(() => {
    report.start(round.plan.guided);
    // 첫 판은 "인형 속에 인형이 쏙쏙! 작은 인형부터 차례로 넣어 줘!", 다음 판부터는 "누구 속에 쏙 들어갈까?"
    // 같이 하는 판은 "반짝이는 인형을 눌러 봐!" (첫 판이면 처음 말 다음에)
    const line = round.plan.guided
      ? round.id === 0
        ? [P.dollIntro, P.dollGlow]
        : P.dollGlow
      : round.id === 0
        ? P.dollIntro
        : P.dollAsk;
    prefetchSpeech([P.dollIntro, P.dollAsk, P.dollTight, P.dollGlow, P.dollDone]);
    const ms = 400 + speakDuration(line);
    guard.lock(ms);
    after(400, () => speak(line, { interrupt: false, pitch: 1.25 }));
    // 큰 인형 하나로 서 있다가, 속에 든 인형들이 퐁퐁 튀어나와 선반에 선다
    after(T_NESTED, () => {
      setPhase("play");
      playWhoosh();
      round.order.forEach((_, j) => after(120 + j * 90, () => playPop(j + 1)));
    });
    scheduleIdle(ms);
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    fails.current = 0;
    hints.current = 0;
    guard.resetRound();
    setAct(null);
    setNest([0]);
    setSmile(-1);
    setGlow(false);
    setHop({ i: -1, n: 0 });
    setBanner(false);
    setPhase("nested");
    setRound(newRound(roundRef.current.id + 1));
  };

  /** 가장 큰 인형까지 다 닫혔다 */
  const finish = () => {
    setPhase("done");
    clearIdle();
    const { C, floor } = LRef.current;
    playDing();
    fx.haptic([10, 40, 10]);
    burstAt(C, floor - DOLL_H * 0.55, "hearts", 9);
    speak(P.dollDone, { pitch: 1.25 });
    const doneAt = Math.max(900, speakDuration(P.dollDone));
    after(doneAt, () => {
      setPraise(randomShortPraise());
      setBanner(true);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      onWin();
    });
    after(doneAt + WIN_SHOW_MS, nextRound);
  };

  /* ---------- 고르기 ---------- */

  /** 가운데 인형보다 큰 인형: 쏙 들어가고 뚜껑이 딸깍 닫힌 뒤, 그 인형이 가운데로 온다 */
  const fit = (k: number) => {
    const { B, floor } = LRef.current;
    const s = roundRef.current.sizes[k];
    // 바로 다음으로 큰 인형이면 딱 맞고, 하나를 건너뛰었으면 속이 헐렁하다 (그래도 틀렸다고 하지 않고 넣는다)
    const snug = k === curNow() + 1;
    after(T_COME + T_OPEN + T_HOP, () => {
      if (snug) {
        playSnug();
        burstAt(B, floor - DOLL_WAIST * s, "sparkle", 7);
      } else {
        playRattle();
      }
      fx.haptic(12);
      stepTo("close");
    });
    after(T_COME + T_OPEN + T_HOP + T_CLOSE, () => {
      playClack();
      fx.haptic(8);
      const next = [...nestRef.current, k];
      setSmile(snug ? k : -1);
      setNest(next);
      setAct(null);
      setGlow(fails.current >= 2);
      if (next.length === roundRef.current.sizes.length) after(320, finish);
      else scheduleIdle();
    });
  };

  /**
   * 가운데 인형보다 작은 인형 (건너뛰어서 선반에 남은 인형): 작은 인형이 큰 인형을 담을 수는 없어서
   * 통 위에 얹혔다가 통 튕겨 나온다. 이때 틀렸다고 알리고, 인형들을 모두 꺼내 처음부터 다시 한다.
   */
  const tight = () => {
    const landAt = T_COME + T_OPEN + T_HOP;
    const line = P.dollTight;
    after(landAt, () => {
      report.miss();
      fails.current += 1;
      playBonk();
      fx.haptic(30);
      stepTo("off");
      speak(line, { pitch: 1.25 });
    });
    after(landAt + T_HOP, () => stepTo("close"));
    after(landAt + T_HOP + T_CLOSE, () => {
      playWhoosh();
      stepTo("home");
    });
    // "작은 인형 속에는 안 들어가요! 다시 해 보자!" 를 다 듣고 처음부터 다시
    const againAt = Math.max(landAt + T_HOP + T_CLOSE + T_HOME, landAt + speakDuration(line)) + 150;
    after(againAt, () => {
      // 속에 든 인형들이 퐁퐁 튀어나와 선반으로 돌아가고, 아기 인형이 다시 가운데에 선다
      setAct(null);
      setSmile(-1);
      setNest([0]);
      playWhoosh();
      roundRef.current.order.forEach((_, j) => after(120 + j * 90, () => playPop(j + 1)));
      // 두 번 다시 하면 그다음부터는 딱 맞는 인형이 빛난다
      if (fails.current >= 2) setGlow(true);
    });
    const ms = againAt + 500;
    guard.lock(ms);
    scheduleIdle(ms);
  };

  /** 선반의 인형 k 가 옆으로 와서 뚜껑을 열고, 가운데 인형이 뛰어든다 */
  const startPick = (k: number) => {
    clearIdle();
    const fits = k > curNow();
    setHop({ i: -1, n: 0 });
    setSmile(-1);
    setAct({ k, fits, step: "come" });
    playWhoosh();
    fx.haptic(10);
    after(T_COME, () => {
      playPop(2);
      stepTo("open");
    });
    after(T_COME + T_OPEN, () => stepTo("in"));
    if (fits) fit(k);
    else tight();
  };

  const onDoll = (k: number) => {
    if (phaseRef.current !== "play" || actRef.current) return;
    if (k === curNow()) {
      // 가운데 인형은 폴짝 뛰기만 한다
      if (guard.lockedRef.current) return;
      playTap();
      setHop((h) => ({ i: k, n: h.n + 1 }));
      return;
    }
    if (nestRef.current.includes(k)) return;
    // 같이 하는 판: 빛나는(바로 다음으로 큰) 인형만 받는다
    if (roundRef.current.plan.guided && k !== curNow() + 1) return;
    if (!guard.accept()) return;
    startPick(k);
  };

  /* ---------- 그리기 ---------- */

  const { C, A, B, floor, shelfY, slots } = L;

  /** 인형 하나의 자리와 움직임 */
  const poseOf = (i: number): { animate: TargetAndTransition; transition: Transition } => {
    const at = (x: number, y: number, transition: Transition = EASE) => ({ animate: { x, y }, transition });
    if (phase === "nested") return at(C, floor);
    // 속에 들어 있는 인형은 가운데 인형과 같은 자리에 있다 (보이지 않는다)
    if (i !== cur && nest.includes(i)) return at(C, floor, { duration: 0 });
    const k = act?.k ?? -1;
    if (i === cur) {
      if (phase === "done") {
        // 다 넣었다: 큰 인형이 신나서 폴짝폴짝
        return {
          animate: { x: C, y: [floor, floor - 24, floor, floor - 14, floor] },
          transition: { duration: 0.85, ease: "easeInOut" },
        };
      }
      if (!act) return at(C, floor);
      const sk = round.sizes[k];
      const hopT = T_HOP / 1000;
      if (!act.fits) {
        // 작은 통: 들어가지 못하고 통 위에 얹혔다가 통 튕겨 나온다
        const rim = floor - DOLL_WAIST * sk;
        switch (act.step) {
          case "in":
            return {
              animate: { x: [A, B], y: [floor, rim - 30, rim] },
              transition: {
                x: { duration: hopT, ease: "easeInOut" },
                y: { duration: hopT, times: [0, 0.55, 1], ease: ["easeOut", "easeIn"] },
              },
            };
          case "off":
            return {
              animate: { x: [B, A], y: [rim, rim - 28, floor] },
              transition: {
                x: { duration: hopT, ease: "easeOut" },
                y: { duration: hopT, times: [0, 0.38, 1], ease: ["easeOut", "easeIn"] },
              },
            };
          case "home":
            return at(C, floor, { duration: T_HOME / 1000, ease: "easeInOut" });
          default:
            return at(A, floor);
        }
      }
      const inside = floor - DOLL_FLOOR * sk;
      const peak = floor - (DOLL_WAIST * sk + 18);
      switch (act.step) {
        case "in":
          return {
            animate: { x: [A, B], y: [floor, peak, inside] },
            transition: {
              x: { duration: hopT, ease: "easeInOut" },
              y: { duration: hopT, times: [0, 0.48, 1], ease: ["easeOut", "easeIn"] },
            },
          };
        case "close":
          return at(B, inside);
        default:
          return at(A, floor);
      }
    }
    if (i === k && act) {
      const fly = T_COME / 1000;
      const over = Math.min(shelfY, floor) - 34;
      if (act.step === "come") {
        return {
          animate: { x: B, y: [shelfY, over, floor] },
          transition: {
            x: { duration: fly, ease: "easeInOut" },
            y: { duration: fly, times: [0, 0.5, 1], ease: ["easeOut", "easeIn"] },
          },
        };
      }
      if (act.step === "home") {
        return {
          animate: { x: slots[i], y: [floor, over, shelfY] },
          transition: {
            x: { duration: T_HOME / 1000, ease: "easeInOut" },
            y: { duration: T_HOME / 1000, times: [0, 0.5, 1], ease: ["easeOut", "easeIn"] },
          },
        };
      }
      return at(B, floor);
    }
    // 선반: 라운드를 시작할 때 큰 인형 속에서 차례로 튀어나온다
    return at(slots[i], shelfY, {
      type: "spring",
      stiffness: 240,
      damping: 19,
      delay: 0.08 * round.order.indexOf(i),
    });
  };

  const lidOpen = (i: number) =>
    !!act && act.k === i && (act.step === "open" || act.step === "in" || act.step === "off");

  const moodOf = (i: number): DollMood => {
    if (phase === "done" || i === smile) return "happy";
    // 작아서 못 들어갔다: 두 인형 모두 "어?" 하는 얼굴
    if (act && !act.fits && act.step !== "come" && act.step !== "open" && act.step !== "in" && (i === act.k || i === cur))
      return "oops";
    return "idle";
  };

  /** 뚜껑이 열려 있거나 닫히는 중인 통 (통의 속을 인형들보다 먼저 그린다) */
  const holeOf = act && act.step !== "come" && act.step !== "home" ? act.k : -1;
  /** 빛나는 인형 (바로 다음으로 큰 인형. 건너뛴 인형이 남아 있으면 딱 맞는 길이 없어서 빛나지 않는다) */
  const lit = (glow || round.plan.guided) && phase === "play" && !act && skippedOf(nest) < 0 ? cur + 1 : -1;

  const hintText =
    phase === "done" ? (
      <span>
        쏙쏙! <Glyph emoji="🪆" />
      </span>
    ) : locked ? (
      <ListenChip />
    ) : (
      "딱 맞는 인형을 눌러요"
    );

  const dolls = round.sizes.map((_, i) => i);

  return (
    <GameFrame scene="playroom" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="인형 속 인형" emoji="🪆" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-2 px-1 pb-4 pt-1 short:gap-0 short:px-3 short:pb-1 short:pt-0">
        {/* 무엇을 하는지 */}
        <motion.div
          key={round.id}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          // 낮은 가로 화면에서는 줄을 차지하지 않게 선반 위 빈 곳에 띄운다
          className="flex shrink-0 items-center gap-2 rounded-3xl border-4 border-white bg-white/95 px-4 py-1.5 text-2xl text-slate-600 shadow-lg sm:text-3xl short:absolute short:right-3 short:top-0 short:z-10 short:rounded-2xl short:border-2 short:px-3 short:py-0.5 short:text-lg"
        >
          <span>누구 속에 쏙 들어갈까?</span>
        </motion.div>

        {/* 무대와 선반 */}
        <div ref={boxRef} className="flex min-h-0 w-full flex-1 items-center justify-center short:pb-5">
          {/*
            인형이 날아오고 폴짝 들어가고 통 튕겨 나오는 움직임이 이 놀이의 설명이라서,
            기기의 "동작 줄이기" 설정이 켜져 있어도 그대로 움직인다
            (그 설정을 따르면 누르자마자 인형이 순간이동한 것처럼 보인다)
          */}
          <MotionConfig reducedMotion="never">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${L.vw} ${L.vh}`}
            preserveAspectRatio="xMidYMid meet"
            className="block h-full w-full overflow-visible"
            style={{ maxWidth: L.vw * 2.6, maxHeight: L.vh * 2.6, touchAction: "manipulation" }}
          >
            {/* 무대의 깔개 */}
            <ellipse cx={C} cy={floor + 3} rx={118} ry={13} fill="#fbcfe8" stroke="#fff" strokeWidth={3} />
            <ellipse cx={C} cy={floor + 3} rx={96} ry={8.5} fill="none" stroke="#f9a8d4" strokeWidth={2} strokeDasharray="3 7" strokeLinecap="round" />
            {/* 선반 */}
            <rect
              x={L.plankX}
              y={shelfY - 1}
              width={L.plankW}
              height={PLANK}
              rx={4}
              fill="#e0a86a"
              stroke={INK}
              strokeWidth={LINE * 0.8}
            />
            <path
              d={`M ${L.plankX + 6} ${shelfY + 2.2} H ${L.plankX + L.plankW - 6}`}
              stroke="rgba(255,255,255,0.55)"
              strokeWidth={2}
              strokeLinecap="round"
            />

            {/* 딱 맞는 인형이 노랗게 빛난다 */}
            {lit > 0 && lit < n ? (
              <motion.ellipse
                key={`glow-${round.id}-${lit}`}
                cx={slots[lit]}
                cy={shelfY - (DOLL_H * round.sizes[lit]) / 2}
                rx={(DOLL_W * round.sizes[lit]) / 2 + 9}
                ry={(DOLL_H * round.sizes[lit]) / 2 + 9}
                fill="#fde047"
                stroke="#fbbf24"
                strokeWidth={3}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.35, 0.85, 0.35] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            ) : null}

            {/* 열린 통의 속 */}
            {holeOf > 0 ? (
              <g transform={`translate(${B} ${floor}) scale(${round.sizes[holeOf]})`}>
                <DollHole />
              </g>
            ) : null}

            {/* 인형들 (작은 것부터 그려서, 들어가는 인형이 통의 앞쪽 뒤로 숨는다) */}
            {dolls.map((i) => {
              const s = round.sizes[i];
              const pose = poseOf(i);
              const open = lidOpen(i);
              const isCur = i === cur;
              // 다른 인형 속에 들어 있는 인형은 보이지 않고 눌리지 않는다 (다시 할 때 가운데에서 튀어나온다)
              const hidden = phase !== "nested" && !isCur && nest.includes(i);
              const hopping = isCur && hop.i === i && phase === "play" && !act;
              return (
                <motion.g
                  key={`${round.id}-${i}`}
                  initial={false}
                  animate={{ ...pose.animate, opacity: hidden ? 0 : 1 }}
                  transition={{ ...pose.transition, opacity: { duration: 0 } }}
                  onPointerDown={() => onDoll(i)}
                  role="button"
                  aria-label={isCur ? "가운데 인형" : `선반의 인형 ${i + 1}`}
                  data-no-sparkle
                  data-doll={i}
                  style={{ cursor: "pointer", pointerEvents: hidden ? "none" : undefined }}
                >
                  <motion.g
                    key={hopping ? `hop-${hop.n}` : i === lit ? "lit" : "still"}
                    animate={
                      hopping
                        ? { y: [0, -12 * s - 6, 0] }
                        : i === lit
                          ? { y: [0, -8, 0] }
                          : { y: 0 }
                    }
                    transition={i === lit ? { duration: 0.7, repeat: Infinity } : { duration: 0.32 }}
                  >
                    <g transform={`scale(${s})`}>
                      <DollBottom look={round.looks[i]} />
                      <motion.g
                        initial={false}
                        animate={open ? LID : { x: 0, y: 0, rotate: 0 }}
                        transition={{ duration: T_OPEN / 1000, ease: "easeInOut" }}
                        style={{ originX: "50%", originY: "50%" }}
                      >
                        <DollTop look={round.looks[i]} mood={moodOf(i)} />
                      </motion.g>
                    </g>
                    {/* 누르는 자리: 옆 인형과의 틈까지, 작은 인형은 위로 넉넉히 */}
                    <rect
                      x={-(DOLL_W * s + L.gap) / 2}
                      y={-Math.max(DOLL_H * s + 6, HIT_MIN_H)}
                      width={DOLL_W * s + L.gap}
                      height={Math.max(DOLL_H * s + 6, HIT_MIN_H) + 4}
                      fill="transparent"
                    />
                  </motion.g>
                </motion.g>
              );
            })}
          </svg>
          </MotionConfig>
        </div>

        {/* 안내 */}
        <div className="flex h-11 shrink-0 items-center text-xl text-slate-500 sm:text-2xl short:absolute short:bottom-3 short:h-7 short:text-base">
          {hintText}
        </div>
      </div>

      <AnimatePresence>
        {banner ? (
          <WinBanner emoji="🪆" n={n} label={`인형 ${counterPhrase(n, "개")} 쏙쏙`} praise={praise} />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
