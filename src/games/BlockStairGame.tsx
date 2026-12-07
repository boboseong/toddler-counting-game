import { AnimatePresence, MotionConfig, motion, type Transition } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { playDing, playPlate, playPop, playSoft, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P } from "../lib/phrases";
import {
  BLOCK_COLORS,
  HINT_WAIT_MS,
  blockLevel,
  counterPhrase,
  pick,
  randomShortPraise,
  shuffle,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, ListenChip, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { BlockColumn } from "../art/blocks";
import type { Mood } from "../art/types";
import { useMood } from "../fx/useMood";
import { fx } from "../fx/bus";

/*
 * 계단 만들기: 크기 순서 (작은 것부터 · 큰 것부터 차례로, 하나씩 커지고 작아지는 수).
 * 아래 상자에 블록 기둥이 섞여 있다 (블록 1개 · 2개 · 3개 …). 기둥을 누르면 계단의 다음 자리로 폴짝 옮겨 가서 놓인다.
 * - 올라가는 판: 작은 것부터. 딱 한 칸 높은 기둥이면 병아리가 "하나, 둘, 셋" 하고 한 칸씩 통통 올라가 꼭대기의 별을 딴다.
 *   차례가 아닌(너무 높은) 기둥이면 병아리가 뛰어 보지만 높은 턱에 콩 막히고 "너무 높아서 못 올라가! 더 작은 걸 줘!"
 * - 내려오는 판: 큰 것부터. 가장 높은 기둥은 처음부터 놓여 있고 병아리가 그 위에 서 있다. 나머지를 큰 것부터 놓으면
 *   "둘, 하나" 하고 한 칸씩 내려오고, 마지막에는 땅으로 폴짝 내려와 계단 끝 땅에 있는 별을 딴다.
 *   차례가 아닌(너무 낮은) 기둥이면 병아리가 내려다보고 움찔하며 "너무 낮아서 못 내려가! 더 큰 걸 줘!"
 * 차례가 아닌 기둥은 넘치는(모자라는) 높이가 깜빡인 뒤 상자로 돌아간다.
 * 두 번 틀리거나 한참 가만히 있으면 놓을 차례인 기둥이 노랗게 빛난다.
 * 같이 하는 판(어려워한 다음 판)은 처음부터 놓을 차례인 기둥이 빛나고, 다른 기둥은 눌러도 아무 일 없다. 단계 기록에는 넣지 않는다.
 */

/** 기둥이 있는 곳: 상자, 또는 계단의 i 번째 자리 */
type Spot = "tray" | number;

interface Round {
  id: number;
  /** 기둥 수 */
  n: number;
  /** 내려오는 판 (가장 높은 기둥 위에서 시작해, 큰 것부터 놓아 땅의 별까지 내려온다) */
  down: boolean;
  /** 놓을 자리에 계단 모양 그림자를 보여 준다 */
  ghost: boolean;
  /** 상자에 놓인 차례 (왼쪽부터, 기둥의 블록 수). 내려오는 판에서는 가장 높은 기둥이 빠진다 (처음부터 계단에 놓여 있다) */
  tray: number[];
  /** 기둥마다의 빛깔 (블록 수 - 1 번째) */
  colors: string[];
  plan: RoundPlan;
}

/**
 * play: 기둥을 고르기를 기다린다
 * move: 기둥이 옮겨 가고 병아리가 뛰는 중
 * win:  별을 땄다
 */
type Phase = "play" | "move" | "win";

/** 병아리의 움직임 (없으면 서 있다) */
type Move = { kind: "hop"; from: number } | { kind: "bonk" } | { kind: "peek" } | { kind: "grab" } | null;

/** 아무것도 안 하고 HINT_WAIT_MS 가 지나면 다시 알려 준다 (한 라운드에 이만큼까지) */
const MAX_HINTS = 2;
/** 별을 따고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;
/** 기둥이 상자에서 계단 자리로(또는 되돌아) 폴짝 옮겨 가는 시간 · 그때 떠오르는 높이 (u 의 배수) */
const MOVE_MS = 600;
const MOVE_LIFT = 0.45;
/** 병아리가 한 칸 올라가는 시간 */
const HOP_MS = 520;
/** 병아리가 높은 턱에 막혔다가 내려오는(내려다보고 움찔하는) 시간 · 그중 턱에 닿는(내려다보는) 때 */
const BONK_MS = 760;
const BONK_HIT = 0.4;
/** 그 뒤 넘치는(모자라는) 높이가 깜빡이는 시간 (그 뒤에 기둥이 상자로 돌아간다) */
const FLASH_MS = 900;
/** 병아리가 별을 향해 폴짝 뛰는 시간 */
const GRAB_MS = 520;
/** 새 기둥이 나온 뒤 이만큼은 누르지 못한다 (앞 판 끝에 누르던 손가락이 새 기둥을 고르지 않게) */
const OPEN_GRACE_MS = 450;

/* 화면 배치 (모두 블록 한 칸의 크기 u 에 대한 배수) */
/** 계단 왼쪽, 병아리가 처음 서 있는 땅의 폭 (내려오는 판에서는 계단 오른쪽, 별이 놓인 땅의 폭) */
const START = 1.25;
/** 가장 높은 기둥 위로 남기는 높이 (병아리 + 별) */
const HEAD = 2.15;
/** 바닥 두께 */
const FLOOR = 0.25;
/** 상자 안 기둥 사이 (자리가 남으면 GAP_MAX 까지 벌린다: 작은 손가락이 옆 기둥을 누르지 않게) · 상자 양옆 */
const GAP = 0.3;
const GAP_MAX = 0.7;
const PAD = 0.35;
/** 블록 한 칸의 가장 큰 크기 (px) */
const U_MAX = 104;

interface Layout {
  u: number;
  /** 계단 무대의 왼쪽 · 폭 */
  stageX: number;
  stageW: number;
  /** 계단 바닥의 y (기둥이 서는 선) */
  groundY: number;
  /** 상자의 왼쪽 · 폭 · 기둥이 서는 선 · 기둥 사이 (u 의 배수) */
  trayX: number;
  trayW: number;
  trayY: number;
  gap: number;
}

/**
 * 놀이판 크기(w × h)에 기둥 n 개를 놓는 배치.
 * 계단 위에 상자를 아래로 쌓는 것과 옆으로 나란히 놓는 것 중에서 블록이 더 크게 나오는 쪽을 고른다
 * (세로 화면은 위아래, 가로 화면은 옆으로).
 */
function layoutFor(w: number, h: number, n: number): Layout {
  const stageW = n + START + 0.1;
  const stageH = n + HEAD + FLOOR;
  const trayW = n + (n - 1) * GAP + PAD * 2;
  const trayH = n + FLOOR + 0.25;
  const stackGap = 0.45;
  const sideGap = 0.6;
  const uStack = Math.min(w / Math.max(stageW, trayW), h / (stageH + stackGap + trayH));
  const uSide = Math.min(w / (stageW + sideGap + trayW), h / stageH);
  const side = uSide > uStack;
  const u = Math.max(18, Math.min(U_MAX, side ? uSide : uStack));
  // 옆으로 자리가 남으면 상자 안의 기둥 사이를 벌린다
  const room = w / u - (side ? stageW + sideGap : 0) - n - PAD * 2;
  const gap = Math.max(GAP, Math.min(GAP_MAX, room / (n - 1)));
  const wideTray = n + (n - 1) * gap + PAD * 2;
  if (side) {
    const x0 = (w - (stageW + sideGap + wideTray) * u) / 2;
    const groundY = (h - stageH * u) / 2 + (n + HEAD) * u;
    return {
      u,
      stageX: x0,
      stageW: stageW * u,
      groundY,
      trayX: x0 + (stageW + sideGap) * u,
      trayW: wideTray * u,
      trayY: groundY,
      gap,
    };
  }
  const top = (h - (stageH + stackGap + trayH) * u) / 2;
  return {
    u,
    stageX: (w - stageW * u) / 2,
    stageW: stageW * u,
    groundY: top + (n + HEAD) * u,
    trayX: (w - wideTray * u) / 2,
    trayW: wideTray * u,
    trayY: top + (stageH + stackGap + 0.25 + n) * u,
    gap,
  };
}

export default function BlockStairGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;

  /** last: 바로 앞 판 (없으면 놀이에 들어온 첫 판) */
  const newRound = (id: number, last?: Round): Round => {
    const lv = blockLevel(levelRef.current);
    const n = lv.cols;
    // 번갈아 하는 단계는 바로 앞 판과 반대로 (처음은 올라가기)
    const down = lv.dir === "mix" ? last?.down === false : lv.dir === "down";
    // 내려오는 판은 가장 높은 기둥이 처음부터 계단에 놓여 있으니 상자에는 나머지만
    const heights = Array.from({ length: down ? n - 1 : n }, (_, i) => i + 1);
    // 상자에는 섞어서 놓는다: 이미 차례대로(작은 것부터든 큰 것부터든) 놓여 있거나, 바로 앞 판과 같은 차례는 피한다
    // (두 개뿐일 때는 그냥 섞는다: 피하면 늘 같은 차례가 된다)
    const m = heights.length;
    const sorted = (t: number[]) => t.every((h, i) => h === i + 1) || t.every((h, i) => h === m - i);
    let tray = shuffle(heights);
    for (let k = 0; m > 2 && k < 20 && (sorted(tray) || tray.join() === last?.tray.join()); k++) {
      tray = shuffle(heights);
    }
    return {
      id,
      n,
      down,
      ghost: lv.ghost,
      tray,
      colors: shuffle(BLOCK_COLORS).slice(0, lv.cols),
      plan: planRef.current(),
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("play");
  /** 계단에 차례대로 놓인 기둥 (왼쪽부터). 내려오는 판은 가장 높은 기둥이 처음부터 놓여 있다 */
  const [placed, setPlacedState] = useState<number[]>(() => (round.down ? [round.n] : []));
  /** 차례가 아닌데 놓아 본 기둥 (다음 자리에 잠깐 놓였다가 상자로 돌아간다) */
  const [trial, setTrial] = useState<number | null>(null);
  /** 놓아 본 기둥의 넘치는(모자라는) 높이가 깜빡이는 중 */
  const [flash, setFlash] = useState(false);
  /** 지금 옮겨 가는 중인 기둥이 떠나온 곳 (다 가면 비운다) */
  const [flights, setFlights] = useState<Record<number, Spot>>({});
  /** 병아리가 서 있는 칸 (0: 계단 왼쪽 땅, k: 왼쪽에서 k 번째 기둥 위, n + 1: 내려오는 판에서 계단 오른쪽 땅) */
  const [step, setStep] = useState(() => (round.down ? 1 : 0));
  const [move, setMove] = useState<Move>(null);
  /** 두 번 막혔거나 한참 가만히 있어서 놓을 차례인 기둥이 빛난다 */
  const [glow, setGlow] = useState(false);
  /** 별을 땄다 */
  const [got, setGot] = useState(false);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const roundRef = useRef(round);
  roundRef.current = round;
  const phaseRef = useRef<Phase>("play");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const placedRef = useRef<number[]>(placed);
  const setPlaced = (v: number[]) => {
    placedRef.current = v;
    setPlacedState(v);
  };
  /** 바로 앞 판이 내려오는 판이었는지 (방향이 바뀌면 처음부터 다시 말해 준다) */
  const lastDown = useRef<boolean | null>(null);
  /** 이번 라운드에서 턱에 막힌 횟수 */
  const wrongs = useRef(0);
  const hints = useRef(0);
  const flightId = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const openAt = useRef(0);

  const chickRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLDivElement>(null);

  const locked = guard.locked;
  const chickBase: Mood = phase === "win" ? "cheer" : locked ? "talk" : "idle";
  const [chickMood, flashChick] = useMood(chickBase);

  /* ---------- 가만히 있을 때 다시 알려 주기 ---------- */

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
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
    // 첫 번째는 다시 말해 주고, 두 번째는 놓을 차례인 기둥이 빛난다
    if (hints.current >= 2) setGlow(true);
    const line = roundRef.current.down ? P.blockDownHowTo : P.blockHowTo;
    speak(line, { pitch: 1.25 });
    flashChick("talk", speakDuration(line));
    scheduleIdle();
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + extra);
  };

  /* ---------- 라운드 ---------- */

  useEffect(() => {
    const r = round;
    report.start(r.plan.guided);
    // 첫 판은 "별을 따러 올라가자! 작은 것부터 놓아 줘!" 를 다 듣고 시작하고,
    // 다음 판부터는 "작은 것부터 놓아 줘!" 를 말하는 동안에도 바로 누를 수 있다 (빠르게 이어 가기).
    // 올라가기 ↔ 내려오기가 바뀐 판은 "별을 따러 내려가자! 큰 것부터 놓아 줘!" 처럼 처음부터 말해 준다
    const first = r.id === 0;
    const turned = first || lastDown.current !== r.down;
    lastDown.current = r.down;
    const line = r.down ? (turned ? P.blockDownIntro : P.blockDownAsk) : turned ? P.blockIntro : P.blockAsk;
    prefetchSpeech([
      line,
      ...(r.down ? [P.blockDownAsk, P.blockDownHowTo, P.blockTooLow] : [P.blockAsk, P.blockHowTo, P.blockTooHigh]),
      ...P.blockStar,
      ...Array.from({ length: r.n }, (_, i) => P.count(i + 1)),
    ]);
    const ms = 400 + speakDuration(line);
    if (first) guard.lock(ms);
    after(400, () => {
      speak(line, { interrupt: false, pitch: 1.25 });
      if (!first) flashChick("talk", speakDuration(line));
    });
    scheduleIdle(ms);
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    wrongs.current = 0;
    hints.current = 0;
    guard.resetRound();
    openAt.current = performance.now() + OPEN_GRACE_MS;
    const r = newRound(roundRef.current.id + 1, roundRef.current);
    setPlaced(r.down ? [r.n] : []);
    setTrial(null);
    setFlash(false);
    setFlights({});
    setStep(r.down ? 1 : 0);
    setMove(null);
    setGlow(false);
    setGot(false);
    setBanner(false);
    setPhase("play");
    setRound(r);
  };

  /* ---------- 고르기 ---------- */

  /** 마지막 기둥에 올라섰다: 올라가는 판은 폴짝 뛰어 머리 위의 별을 따고, 내려오는 판은 땅으로 폴짝 내려와 땅의 별을 딴다 */
  const grab = () => {
    setPhase("win");
    clearIdle();
    const r = roundRef.current;
    const line = pick(P.blockStar);
    let hitAt = GRAB_MS * 0.45;
    if (r.down) {
      setStep(r.n + 1);
      setMove({ kind: "hop", from: r.n });
      hitAt = HOP_MS * 0.85;
      after(HOP_MS, () => setMove(null));
    } else {
      setMove({ kind: "grab" });
      after(GRAB_MS, () => setMove(null));
    }
    after(hitAt, () => {
      setGot(true);
      playDing();
      fx.haptic([10, 40, 10]);
      fx.burstAt(starRef.current, "stars", { count: 14 });
      speak(line, { interrupt: false, pitch: 1.25 });
    });
    const doneAt = hitAt + Math.max(900, speakDuration(line));
    after(doneAt, () => {
      setPraise(randomShortPraise());
      setBanner(true);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      onWin();
    });
    after(doneAt + WIN_SHOW_MS, nextRound);
  };

  /** 기둥이 from 에서 떠나 옮겨 가기 시작한다 (다 가면 지운다. 그사이에 다른 기둥이 떠났으면 그쪽에 맡긴다) */
  const fly = (from: Record<number, Spot>) => {
    const id = ++flightId.current;
    setFlights(from);
    after(MOVE_MS + 80, () => {
      if (flightId.current === id) setFlights({});
    });
  };

  const onBlock = (h: number) => {
    if (phaseRef.current !== "play") return;
    if (performance.now() < openAt.current) return;
    const r = roundRef.current;
    /** 지금까지 계단에 놓인 기둥 수 = 이번 기둥이 놓일 자리 (병아리는 그 바로 앞 칸에 서 있다) */
    const s = placedRef.current.length;
    // 같이 하는 판: 빛나는(놓을 차례인) 기둥만 받는다 (다른 기둥은 눌러도 아무 일 없다)
    if (r.plan.guided && h !== (r.down ? r.n - s : s + 1)) return;
    if (!guard.accept()) return;
    clearIdle();
    setPhase("move");
    fx.haptic(10);
    playPlate(s + 1);
    fly({ [h]: "tray" });

    if (h === (r.down ? r.n - s : s + 1)) {
      // 놓을 차례인 기둥 (올라가는 판은 딱 한 칸 높은 것, 내려오는 판은 딱 한 칸 낮은 것):
      // 놓이면 병아리가 그 기둥의 블록 수를 말하며 ("하나, 둘, 셋" · "셋, 둘, 하나") 그 위로 통 옮겨 간다
      setGlow(false);
      setPlaced([...placedRef.current, h]);
      after(MOVE_MS, () => {
        setStep(s + 1);
        setMove({ kind: "hop", from: s });
        flashChick("happy", HOP_MS);
        speak(P.count(h), { rate: 0.9, pitch: 1.2 });
      });
      after(MOVE_MS + HOP_MS, () => {
        setMove(null);
        playPop(s + 1);
        fx.haptic(12);
        fx.burstAt(chickRef.current, "sparkle", { count: 8 });
        if (s + 1 >= r.n) {
          grab();
          return;
        }
        setPhase("play");
        scheduleIdle();
      });
      return;
    }

    // 차례가 아닌 기둥: 올라가는 판에서는 언제나 두 칸 넘게 높고, 내려오는 판에서는 두 칸 넘게 낮다.
    // 병아리가 뛰어 보지만 턱에 콩 막히고 (내려오는 판은 내려다보고 움찔하고),
    // 넘치는(모자라는) 높이가 깜빡인 뒤 기둥이 상자로 돌아간다
    report.miss();
    wrongs.current += 1;
    setTrial(h);
    const hitAt = MOVE_MS + BONK_MS * BONK_HIT;
    after(MOVE_MS, () => {
      setMove({ kind: r.down ? "peek" : "bonk" });
      flashChick("surprised", BONK_MS);
    });
    after(hitAt, () => {
      playSoft();
      fx.haptic(30);
      setFlash(true);
      speak(r.down ? P.blockTooLow : P.blockTooHigh, { pitch: 1.25 });
    });
    after(MOVE_MS + BONK_MS, () => {
      setMove(null);
      flashChick("hmm", 1300);
    });
    after(hitAt + FLASH_MS, () => {
      fly({ [h]: s });
      setTrial(null);
      setFlash(false);
    });
    after(hitAt + FLASH_MS + MOVE_MS, () => {
      // 두 번째부터는 놓을 차례인 기둥이 빛난다
      if (wrongs.current >= 2) setGlow(true);
      setPhase("play");
      scheduleIdle();
    });
  };

  /** 병아리를 누르면 다시 말해 준다 */
  const onChick = () => {
    if (phaseRef.current !== "play" || guard.lockedRef.current) return;
    const line = roundRef.current.down ? P.blockDownAsk : P.blockAsk;
    speak(line, { pitch: 1.25 });
    flashChick("talk", speakDuration(line));
    scheduleIdle();
  };

  /* ---------- 그리기 ---------- */

  const [boardRef, board] = useBox<HTMLDivElement>();
  const { n, down } = round;
  const L = layoutFor(board.w, board.h, n);
  const { u } = L;
  // 올라가는 판은 왼쪽에 병아리가 처음 서 있는 땅, 내려오는 판은 오른쪽에 별이 놓인 땅을 둔다 (서로 거울처럼)
  const slotX = (i: number) => L.stageX + ((down ? 0.1 : START) + i) * u;
  /** 계단 옆 땅의 가운데 (올라가는 판: 처음 서 있는 곳, 내려오는 판: 별이 놓인 곳) */
  const landX = down ? slotX(n) + START * u * 0.5 : L.stageX + START * u * 0.5;
  /** 계단의 i 번째 자리에 놓일 기둥의 블록 수 */
  const want = (i: number) => (down ? n - i : i + 1);
  // 상자의 기둥이 자리 수보다 적으면 (내려오는 판) 가운데로 모은다
  const cellX = (j: number) => L.trayX + (PAD + (j + (n - round.tray.length) / 2) * (1 + L.gap)) * u;

  /** 기둥 h 가 spot 에 있을 때의 왼쪽 위 자리 */
  const spotPos = (h: number, spot: Spot) =>
    spot === "tray"
      ? { x: cellX(round.tray.indexOf(h)), y: L.trayY - h * u }
      : { x: slotX(spot), y: L.groundY - h * u };
  /** 기둥 h 가 지금 있는 곳 */
  const spotOf = (h: number): Spot => {
    const i = placed.indexOf(h);
    if (i >= 0) return i;
    return trial === h ? placed.length : "tray";
  };

  // 병아리: 한 칸 크기. 서 있는 칸의 가운데에 선다.
  // 올라가는 판은 왼쪽 땅(0)에서 시작해 n 번째 기둥까지, 내려오는 판은 첫 기둥(1) 위에서 시작해 오른쪽 땅(n + 1)까지 간다
  const cs = u;
  const onGround = (k: number) => k === 0 || k > n;
  const standAt = (k: number) => ({
    x: (onGround(k) ? landX : slotX(k - 1) + u / 2) - cs / 2,
    y: L.groundY - (onGround(k) ? 0 : want(k - 1)) * u - cs,
  });
  const here = standAt(step);
  let chickTo: { x: number | number[]; y: number | number[] } = here;
  let chickHow: Transition = { duration: 0.25 };
  if (move?.kind === "hop") {
    // 올라갈 때는 닿을 곳보다 높이 뛰어오르고, 내려올 때는 살짝 떠올랐다가 내려앉는다
    const a = standAt(move.from);
    const peak = down ? a.y - u * 0.35 : here.y - u * 0.7;
    chickTo = { x: [a.x, (a.x + here.x) / 2, here.x], y: [a.y, peak, here.y] };
    chickHow = { duration: HOP_MS / 1000, times: [0, down ? 0.4 : 0.55, 1], ease: "easeInOut" };
  } else if (move?.kind === "peek") {
    // 끝으로 다가가 내려다보고는 움찔하며 물러난다
    const edge = here.x + u * 0.3;
    chickTo = {
      x: [here.x, edge, edge, here.x],
      y: [here.y, here.y, here.y - u * 0.16, here.y],
    };
    chickHow = { duration: BONK_MS / 1000, times: [0, BONK_HIT, BONK_HIT + 0.2, 1], ease: "easeOut" };
  } else if (move?.kind === "bonk") {
    // 한 칸 높이까지만 뛰어서 기둥 옆면(턱)에 닿고, 조금 튕겨 나와 제자리로 내려온다
    const wall = slotX(step) - cs * 0.9;
    chickTo = {
      x: [here.x, wall, wall - u * 0.14, here.x],
      y: [here.y, here.y - u * 1.05, here.y - u * 0.75, here.y],
    };
    chickHow = { duration: BONK_MS / 1000, times: [0, BONK_HIT, BONK_HIT + 0.12, 1], ease: "easeOut" };
  } else if (move?.kind === "grab") {
    chickTo = { x: here.x, y: [here.y, here.y - u * 0.5, here.y] };
    chickHow = { duration: GRAB_MS / 1000, times: [0, 0.45, 1], ease: "easeOut" };
  }

  // 별: 올라가는 판은 마지막 자리 위, 꼭대기에 선 병아리의 머리 바로 위에 떠 있고,
  // 내려오는 판은 계단 끝 땅에 놓여 있다. 따면 병아리 머리 위에서 반짝인다
  const ss = u * 0.9;
  const starX = (down ? landX : slotX(n - 1) + u / 2) - ss / 2;
  const starY = down ? L.groundY - ss * 1.08 : L.groundY - (n + 1.55) * u - ss / 2;
  const starGotY = down ? L.groundY - 1.35 * u - ss / 2 : starY + u * 0.2;

  const next = placed.length;
  const hintText =
    phase === "win" ? (
      <span>
        별을 땄다! <Glyph emoji="⭐" />
      </span>
    ) : trial !== null ? (
      down ? (
        "너무 낮아서 못 내려가요!"
      ) : (
        "너무 높아서 못 올라가요!"
      )
    ) : locked ? (
      <ListenChip />
    ) : down ? (
      "제일 큰 것을 눌러요"
    ) : (
      "제일 작은 것을 눌러요"
    );

  return (
    <GameFrame scene="sky" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="계단 만들기" emoji="🧱⭐" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-1 px-3 pb-3 pt-1 short:gap-0 short:pb-2 short:pt-0">
        {/* 무엇을 하는지 */}
        <motion.div
          key={round.id}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex shrink-0 items-center gap-2 rounded-3xl border-4 border-white bg-white/95 px-4 py-1.5 text-2xl text-slate-600 shadow-lg sm:text-3xl short:hidden"
        >
          <span>{down ? "큰 것부터 차례로!" : "작은 것부터 차례로!"}</span>
        </motion.div>

        {/* 놀이판: 위(또는 왼쪽)는 계단, 아래(또는 오른쪽)는 기둥 상자 */}
        <div ref={boardRef} className="relative min-h-0 w-full flex-1">
          {/*
            기둥이 옮겨 가고 병아리가 올라가는 움직임이 곧 놀이라서 기기의 '동작 줄이기' 설정에서도 그대로 움직인다
            (그 설정을 따르면 기둥이 누르자마자 계단에 순간이동한 것처럼 보인다)
          */}
          {board.w > 0 ? (
            <MotionConfig reducedMotion="never">
            <motion.div
              key={round.id}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            >
              {/* 계단 바닥 */}
              <div
                className="absolute rounded-full border-[3px] border-white shadow-md"
                style={{
                  left: L.stageX - u * 0.12,
                  top: L.groundY,
                  width: L.stageW + u * 0.24,
                  height: FLOOR * u,
                  background: "linear-gradient(180deg,#a3e635,#65a30d)",
                }}
              />
              {/* 기둥 상자 */}
              <div
                className="absolute rounded-[1.6rem] border-4 border-white bg-white/60 shadow-lg short:rounded-2xl short:border-2"
                style={{
                  left: L.trayX,
                  top: L.trayY - (n + 0.25) * u,
                  width: L.trayW,
                  height: (n + 0.25 + FLOOR) * u,
                }}
              />

              {/* 놓을 자리: 그림자 도움이 있으면 계단 모양 그림자, 없으면 바닥의 자리 표시 (다음 자리는 두근두근) */}
              {Array.from({ length: n }, (_, i) =>
                i < next ? null : (
                  <motion.div
                    key={`slot-${i}`}
                    className={`pointer-events-none absolute border-dashed ${
                      round.ghost ? "rounded-xl border-[3px]" : "rounded-full border-2"
                    } ${i === next && phase === "play" ? "border-amber-400 bg-amber-100/70" : "border-sky-300 bg-white/45"}`}
                    style={
                      round.ghost
                        ? { left: slotX(i) + u * 0.05, top: L.groundY - want(i) * u, width: u * 0.9, height: want(i) * u }
                        : { left: slotX(i) + u * 0.08, top: L.groundY - u * 0.17, width: u * 0.84, height: u * 0.17 }
                    }
                    animate={i === next && phase === "play" ? { opacity: [1, 0.5, 1] } : { opacity: 1 }}
                    transition={i === next && phase === "play" ? { duration: 1.2, repeat: Infinity } : { duration: 0.2 }}
                  />
                ),
              )}

              {/* 기둥들 (상자 ↔ 계단 자리를 폴짝 떠올랐다가 내려앉으며 옮겨 간다) */}
              {(down ? [n, ...round.tray] : round.tray).map((h, j) => {
                const pos = spotPos(h, spotOf(h));
                const inTray = !placed.includes(h) && trial !== h;
                // 같이 하는 판은 처음부터 끝까지 놓을 차례인 기둥이 빛난다
                const lit = (glow || round.plan.guided) && inTray && h === want(next) && phase === "play";
                const from = flights[h] === undefined ? null : spotPos(h, flights[h]);
                // 옮겨 가는 길: 떠난 곳과 닿을 곳 중 더 높은 쪽보다 조금 위까지 떠올랐다가 내려앉는다
                const peak = from ? Math.min(from.y, pos.y) - MOVE_LIFT * u : 0;
                const rise = from ? from.y - peak : 0;
                const riseT = from ? Math.max(0.35, Math.min(0.75, rise / (rise + pos.y - peak))) : 0;
                return (
                  <motion.div
                    key={h}
                    data-block={h}
                    className="pointer-events-none absolute left-0 top-0"
                    style={{ width: u, height: h * u, zIndex: from || trial === h ? 3 : 2, transformOrigin: "50% 100%" }}
                    initial={{ x: pos.x, y: pos.y, scale: 0 }}
                    animate={{ x: pos.x, y: from ? [from.y, peak, pos.y] : pos.y, scale: 1 }}
                    transition={{
                      x: { duration: MOVE_MS / 1000, ease: "easeInOut" },
                      y: from
                        ? { duration: MOVE_MS / 1000, times: [0, riseT, 1], ease: ["easeOut", "easeIn"] }
                        : { duration: MOVE_MS / 1000, ease: "easeInOut" },
                      scale: { type: "spring", stiffness: 320, damping: 18, delay: 0.05 + j * 0.07 },
                    }}
                  >
                    {lit ? (
                      <motion.span
                        className="absolute -inset-[7%] rounded-2xl bg-yellow-300"
                        animate={{ scale: [1, 1.08, 1], opacity: [0.95, 0.5, 0.95] }}
                        transition={{ duration: 1.1, repeat: Infinity }}
                      />
                    ) : null}
                    {/* 턱에 막히면 기둥이 도리도리 */}
                    <motion.div
                      className="relative h-full w-full"
                      animate={trial === h && flash ? { x: [0, -u * 0.09, u * 0.09, -u * 0.06, u * 0.06, 0] } : { x: 0 }}
                      transition={{ duration: 0.45 }}
                    >
                      <BlockColumn
                        units={h}
                        color={round.colors[h - 1]}
                        flashFrom={trial === h && flash && !down ? want(next) : undefined}
                      />
                      {/* 병아리가 올라선 기둥에는 블록 수가 적힌다 (1, 2, 3 … 이 차례로 놓인 것이 보이게) */}
                      {placed.includes(h) && placed.indexOf(h) < step ? (
                        <motion.span
                          className="absolute inset-x-0 top-0 flex items-center justify-center font-bold leading-none text-white"
                          style={{ height: u, fontSize: u * 0.56, textShadow: "0 2px 0 rgba(0,0,0,0.28)" }}
                          initial={{ scale: 0, rotate: -25 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 420, damping: 14 }}
                        >
                          {h}
                        </motion.span>
                      ) : null}
                    </motion.div>
                  </motion.div>
                );
              })}

              {/* 상자의 기둥을 누르는 자리 (기둥 위의 빈 곳까지 넉넉하게) */}
              {round.tray.map((h, j) =>
                placed.includes(h) || trial === h ? null : (
                  <button
                    key={`tap-${h}`}
                    onPointerDown={() => onBlock(h)}
                    aria-label={`블록 ${h}개 기둥`}
                    className="absolute z-[4]"
                    style={{
                      left: cellX(j) - (L.gap / 2) * u,
                      top: L.trayY - (n + 0.1) * u,
                      width: (1 + L.gap) * u,
                      height: (n + 0.1 + FLOOR * 0.6) * u,
                      touchAction: "manipulation",
                    }}
                  />
                ),
              )}

              {/* 내려오는 판에서 너무 낮은 기둥을 놓았을 때: 모자라는 높이(기둥 위의 빈 곳)가 깜빡인다 */}
              {down && trial !== null && flash ? (
                <motion.div
                  className="pointer-events-none absolute z-[3] rounded-xl border-[3px] border-dashed border-red-400 bg-white/70"
                  style={{
                    left: slotX(next) + u * 0.05,
                    top: L.groundY - want(next) * u,
                    width: u * 0.9,
                    height: (want(next) - trial) * u,
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.25, 1, 0.25, 1] }}
                  transition={{ duration: FLASH_MS / 1000, ease: "easeInOut" }}
                />
              ) : null}

              {locked && phase === "play" ? (
                <div
                  className="pointer-events-none absolute z-[8] hidden -translate-x-1/2 short:block"
                  style={{ left: L.trayX + L.trayW / 2, top: L.trayY - (n + 0.25) * u + 4 }}
                >
                  <div className="origin-top scale-[0.6]">
                    <ListenChip />
                  </div>
                </div>
              ) : null}

              {/* 별 (따면 병아리 머리 위에서 반짝인다) */}
              <motion.div
                ref={starRef}
                className="pointer-events-none absolute left-0 top-0 leading-none"
                style={{ fontSize: ss / 1.15, zIndex: got ? 7 : 5 }}
                initial={{ x: starX, y: starY, scale: 0 }}
                animate={
                  got
                    ? { x: starX, y: starGotY, scale: [1, 1.7, 1.25], rotate: [0, -18, 18, 0] }
                    : { x: starX, y: starY, scale: 1, rotate: 0 }
                }
                transition={got ? { duration: 0.6 } : { type: "spring", stiffness: 260, damping: 16, delay: 0.3 }}
              >
                <span className={`inline-block ${got ? "" : "bob"}`}>
                  <Glyph emoji="⭐" mood={got ? "cheer" : "happy"} className="drop-shadow-lg" />
                </span>
              </motion.div>

              {/* 병아리 (누르면 다시 말해 준다) */}
              <motion.div
                ref={chickRef}
                onPointerDown={onChick}
                className="absolute left-0 top-0 z-[6] cursor-pointer leading-none"
                style={{ fontSize: cs / 1.15, touchAction: "manipulation" }}
                initial={{ x: here.x, y: here.y }}
                animate={chickTo}
                transition={chickHow}
              >
                <Chick mood={chickMood} className="drop-shadow-lg" />
              </motion.div>
            </motion.div>
            </MotionConfig>
          ) : null}
        </div>

        {/* 안내 (세로가 짧은 화면에서는 블록이 작아지지 않게 빼고, 듣는 중 표시만 상자 위에 띄운다) */}
        <div className="flex h-11 shrink-0 items-center text-xl text-slate-500 sm:text-2xl short:hidden">
          {hintText}
        </div>
      </div>

      <AnimatePresence>
        {banner ? (
          <WinBanner emoji="⭐" n={n} label={`계단 ${counterPhrase(n, "칸")}`} praise={praise} />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
