import confetti from "canvas-confetti";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type PointerEvent,
} from "react";
import {
  afterSpeech,
  playBonus,
  playFanfare,
  playLevelUp,
  playSparkle,
  playTwinkle,
  playWhoosh,
  speak,
  stopSpeaking,
  unlockAudio,
} from "./lib/audio";
import {
  BONUS_CHANCE,
  CYCLE_ORDER,
  CYCLE_RULES,
  FLOW_RULES,
  GAME_IDS,
  cycleNextOf,
  cycleShouldSwitch,
  cycleWinsFor,
  isFollowGame,
  pick,
  problemMax,
  type CycleReason,
  type GameId,
} from "./lib/data";
import {
  bestLevel,
  challengeDue,
  playLevel,
  reviewDue,
  starMeter,
  useProgress,
  type Unlock,
} from "./hooks/useProgress";
import { useAppUpdate } from "./hooks/useAppUpdate";
import { P } from "./lib/phrases";
import { dropHeld, setHeld } from "./lib/hold";
import Home from "./screens/Home";
import StickerBook from "./screens/StickerBook";
import Goodbye from "./screens/Goodbye";
import TapCountGame from "./games/TapCountGame";
import HowManyGame from "./games/HowManyGame";
import StairGame from "./games/StairGame";
import BubbleGame from "./games/BubbleGame";
import FindGame from "./games/FindGame";
import ElevatorGame from "./games/ElevatorGame";
import DialGame from "./games/DialGame";
import ShareGame from "./games/ShareGame";
import BusGame from "./games/BusGame";
import FairGame from "./games/FairGame";
import CrocGame from "./games/CrocGame";
import DentistGame from "./games/DentistGame";
import BlockStairGame from "./games/BlockStairGame";
import BearsGame from "./games/BearsGame";
import PhotoGame from "./games/PhotoGame";
import DollGame from "./games/DollGame";
import {
  BalloonRise,
  BonusBadge,
  CheerChick,
  FlyingStars,
  LevelUpBadge,
  ParentGate,
  ParentSettings,
  StickerReveal,
  UpdatedNote,
  type FlyingStarItem,
} from "./components/overlays";
import { FxLayer } from "./fx/FxLayer";
import { fx } from "./fx/bus";
import { CycleBar, CycleTransition } from "./components/cycle";
import { BuddyContext, type BuddyInfo } from "./components/buddy";
import { FriendVisit, type CheerBy } from "./components/visitor";
import { rollVisit } from "./lib/pororoRoll";
import type { GameProps, ResultHow, RoundPlan, Screen } from "./types";

const GAMES: Record<GameId, ComponentType<GameProps>> = {
  tap: TapCountGame,
  howmany: HowManyGame,
  stairs: StairGame,
  bubbles: BubbleGame,
  find: FindGame,
  elevator: ElevatorGame,
  dial: DialGame,
  share: ShareGame,
  bus: BusGame,
  fair: FairGame,
  croc: CrocGame,
  dentist: DentistGame,
  blocks: BlockStairGame,
  bears: BearsGame,
  photo: PhotoGame,
  dolls: DollGame,
};

function isGame(s: Screen): s is GameId {
  return s in GAMES;
}

interface CycleTransitionState {
  game: GameId;
  reason: CycleReason;
  /** "이번엔 거품 팡팡!" 을 다 말해서 시작 버튼을 누를 수 있다 */
  ready?: boolean;
}

/**
 * 한 판 다녀오기: 하던 놀이 대신 다른 놀이를 딱 한 판 하고 돌아온다 ("다른 놀이 해 볼까? 이번엔 톡톡 세기!").
 * 다녀오는 판은 단계 기록에 넣지 않는다.
 */
interface Detour {
  /** 한 판 하러 가는 놀이 */
  to: GameId;
  /** 다녀와서 갈 놀이 (혼자 고른 놀이면 원래 놀이, 빙글빙글이면 다음 놀이) */
  back: GameId;
  /** 다녀오는 놀이의 단계 (없으면 그 놀이에 저장된 단계) */
  level?: number;
}

/** 혼자 고른 놀이에서: 이번에 이 놀이에 와서(또는 한 판 다녀온 뒤로) 한 판 수 · 어려워한 판 수, 다녀온 뒤 한 판 수 */
interface VisitStats {
  game: GameId | null;
  rounds: number;
  struggles: number;
  sinceDetour: number;
}

function freshVisit(game: GameId | null, sinceDetour = Infinity): VisitStats {
  return { game, rounds: 0, struggles: 0, sinceDetour };
}

/** 놀이마다 판 사이에 기억해 두는 것 (앱을 다시 켜면 새로) */
interface FlowState {
  /** 다음 판을 같이 하는 판으로 (어려워한 바로 다음 판) */
  guided: Partial<Record<GameId, boolean>>;
  /** 한참 가만히 있다 힌트를 받은 판이 연달아 몇 판인지 */
  idleRun: Partial<Record<GameId, number>>;
  /** 마지막으로 받은 15초 힌트를 어려워한 것으로 셌는지 (봐주지 않았는지) */
  idleCounted: Partial<Record<GameId, boolean>>;
  /** 지금 판의 계획 (놀이가 새 판을 만들 때 정한 것) */
  current: Partial<Record<GameId, RoundPlan>>;
}

/** 라운드 성공 축하 연출. 매번 같지 않게 돌아가며 쓴다 */
type Celebration = "confetti" | "balloons" | "stars" | "hearts";
const CELEBRATIONS: Celebration[] = ["confetti", "balloons", "stars", "hearts"];
const PARTY_COLORS = ["#F87171", "#FBBF24", "#4ADE80", "#60A5FA", "#A78BFA", "#F472B6"];

/** 성공 뒤 칭찬·레벨업 말이 길어지면 이만큼까지 기다렸다가 스티커 공개·전환으로 넘어간다 */
const CHEER_WAIT_MAX_MS = 4500;
/** 전환 화면의 "이번엔 거품 팡팡!" 이 늦게 끝나면 이만큼까지 기다렸다가 시작 버튼을 보여 준다 */
const TRANSITION_WAIT_MAX_MS = 2500;

function fire(opts: confetti.Options) {
  try {
    void confetti({ zIndex: 55, ...opts });
  } catch {
    /* ignore */
  }
}

function celebrate(kind: Celebration, bonus: boolean) {
  switch (kind) {
    case "confetti":
      fire({ particleCount: 130, spread: 100, startVelocity: 40, origin: { y: 0.6 }, colors: PARTY_COLORS });
      window.setTimeout(() => {
        fire({ particleCount: 60, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } });
        fire({ particleCount: 60, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } });
      }, 250);
      break;
    case "balloons":
      // 풍선은 BalloonRise 가 그린다. 아래에서 작은 꽃가루만
      fire({ particleCount: 50, spread: 120, startVelocity: 30, origin: { y: 0.95 }, colors: PARTY_COLORS });
      break;
    case "stars":
      // 하늘에서 별이 쏟아진다
      [0.2, 0.5, 0.8].forEach((x, i) =>
        window.setTimeout(
          () =>
            fire({
              particleCount: 45,
              angle: 270,
              spread: 100,
              startVelocity: 12,
              gravity: 0.7,
              ticks: 260,
              origin: { x, y: -0.05 },
              shapes: ["star"],
              colors: ["#FDE68A", "#FBBF24", "#FCD34D", "#ffffff"],
              scalar: 1.4,
            }),
          i * 180,
        ),
      );
      break;
    case "hearts": {
      // 자체 제작 하트 조각이 화면 여기저기서 퐁퐁
      const w = window.innerWidth;
      const h = window.innerHeight;
      [
        [0.5, 0.55],
        [0.22, 0.7],
        [0.78, 0.7],
        [0.35, 0.35],
        [0.65, 0.35],
      ].forEach(([x, y], i) =>
        window.setTimeout(() => fx.burst(w * x, h * y, "hearts", { count: 9 }), i * 140),
      );
      break;
    }
  }
  if (bonus) {
    // 보너스 별: 양쪽에서 금빛 불꽃
    window.setTimeout(() => {
      fire({ particleCount: 90, angle: 60, spread: 80, startVelocity: 55, origin: { x: 0, y: 0.8 }, shapes: ["star"], colors: ["#FBBF24", "#FDE68A", "#F59E0B"] });
      fire({ particleCount: 90, angle: 120, spread: 80, startVelocity: 55, origin: { x: 1, y: 0.8 }, shapes: ["star"], colors: ["#FBBF24", "#FDE68A", "#F59E0B"] });
    }, 450);
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [gateOpen, setGateOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reveal, setReveal] = useState<Unlock | null>(null);
  const [flying, setFlying] = useState<FlyingStarItem[]>([]);
  const flyId = useRef(0);
  const [balloons, setBalloons] = useState(0);
  const [bonusShown, setBonusShown] = useState(false);
  const [levelUpShown, setLevelUpShown] = useState(false);
  const [cheer, setCheer] = useState(0);
  const [cheerBy, setCheerBy] = useState<CheerBy>("chick");
  const rootRef = useRef<HTMLDivElement>(null);
  const lastSparkle = useRef(0);
  const lastCelebration = useRef<Celebration>("confetti");
  const winsThisVisit = useRef(0);

  const {
    progress,
    today,
    visit,
    addStar,
    reportResult,
    noteBest,
    climbingIn,
    noteRide,
    setBuddy,
    placeInScene,
    setSessionMin,
    toggleSound,
    toggleVoice,
    toggleHaptics,
    setTapGap,
    setCycleNext,
    setCyclePace,
    setPororoChance,
    setLevel,
    reset,
  } = useProgress();

  // 별은 즉시 저장하되, 날아가는 별이 항아리에 닿을 때까지 화면의 별 칸은 채우지 않는다
  const meter = starMeter(progress, flying.length);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const todayRef = useRef(today);
  todayRef.current = today;

  /* ---------- 판 사이의 흐름: 같이 하는 판 · 도전 판 · 한 판 다녀오기 ---------- */
  const flow = useRef<FlowState>({ guided: {}, idleRun: {}, idleCounted: {}, current: {} });
  const visitStats = useRef<VisitStats>(freshVisit(null));
  /** 한 판 다녀오는 중 (그리기용 state 와 타이머용 ref) */
  const [detour, setDetourState] = useState<Detour | null>(null);
  const detourRef = useRef<Detour | null>(null);
  const setDetour = useCallback((d: Detour | null) => {
    detourRef.current = d;
    setDetourState(d);
  }, []);
  /** 쉬는 판 차례 (톡톡 세기 · 거품 팡팡 번갈아) */
  const restTurn = useRef(0);
  const nextRest = useCallback((): GameId => {
    const games = FLOW_RULES.restGames;
    const g = games[restTurn.current % games.length];
    restTurn.current += 1;
    return g;
  }, []);

  /**
   * 놀이가 새 판을 만들 때 묻는다: 어려워한 다음 판이면 같이 하는 판, 처음 오른 단계의 첫 판이면 도전 판.
   * 한 판 다녀오는 판은 그냥 판. 정한 계획은 판의 결과를 읽을 때 쓴다
   */
  const planRound = useCallback((game: GameId): RoundPlan => {
    const f = flow.current;
    const d = detourRef.current;
    let plan: RoundPlan;
    if ((d && d.to === game) || isFollowGame(game)) {
      plan = { guided: false, challenge: false };
    } else {
      const guided = !!f.guided[game];
      plan = { guided, challenge: !guided && challengeDue(progressRef.current, game, todayRef.current) };
    }
    f.current[game] = plan;
    return plan;
  }, []);

  /* ---------- 빙글빙글 (놀이 자동 순환) ---------- */
  const [cycleOn, setCycleOn] = useState(false);
  const [transition, setTransition] = useState<CycleTransitionState | null>(null);
  const [cycleWins, setCycleWins] = useState(0);
  // 타이머·인터벌 안에서 최신 값을 보기 위한 ref 들
  const cycleRef = useRef(false);
  cycleRef.current = cycleOn;
  const screenRef = useRef<Screen>(screen);
  screenRef.current = screen;
  const transitionRef = useRef<CycleTransitionState | null>(null);
  transitionRef.current = transition;
  const revealRef = useRef<Unlock | null>(null);
  revealRef.current = reveal;
  const paceRef = useRef(progress.cyclePace);
  paceRef.current = progress.cyclePace;
  /** 지금 놀이에서의 성공·실패 횟수와 시작 시각, 이번에 와서 단계가 올랐는지 */
  const stats = useRef({ wins: 0, misses: 0, startedAt: performance.now(), leveled: false });
  /** 마지막으로 화면을 누른 시각 (흥미를 잃었는지 보는 데 쓴다) */
  const lastTap = useRef(performance.now());
  /** 스티커 화면이 떠 있어서 미뤄 둔 전환 (다음 놀이로 · 한 판 다녀오기 · 돌아오기) */
  const pendingHop = useRef<(() => void) | null>(null);
  const cycleTimers = useRef<number[]>([]);
  const revealTimers = useRef<number[]>([]);

  /* ---------- 놀이 시간 알림 ---------- */
  /** 놀이 화면에 있던 시간(ms). 화면이 꺼져 있던 시간은 빼고 센다 */
  const playMs = useRef(0);
  /** 정해진 시간이 지나서, 다음 성공 직후에 "오늘은 여기까지" 를 보여 줄 차례 */
  const byeDue = useRef(false);
  /** 스티커 화면이 떠 있어서 미뤄 둔 "오늘은 여기까지" */
  const pendingBye = useRef(false);
  const sessionMinRef = useRef(progress.sessionMin);
  sessionMinRef.current = progress.sessionMin;

  const clearCycleTimers = useCallback(() => {
    cycleTimers.current.forEach((t) => window.clearTimeout(t));
    cycleTimers.current = [];
  }, []);

  const later = useCallback((ms: number, fn: () => void) => {
    cycleTimers.current.push(window.setTimeout(fn, ms));
  }, []);

  /** 전환 화면("이번엔 거품 팡팡!")을 보여 준 뒤 그 놀이를 시작한다 (빙글빙글 · 한 판 다녀오기 같이 쓴다) */
  const showTransition = useCallback(
    (game: GameId, reason: CycleReason) => {
      clearCycleTimers();
      pendingHop.current = null;
      stopSpeaking();
      playWhoosh();
      setTransition({ game, reason });
      setScreen(game);
      later(150, () => speak(P.cycle(game, reason), { pitch: 1.2 }));
      // "이번엔 거품 팡팡!" 이 다 끝난 뒤에 시작 버튼이 나온다. 눌러야 놀이가 나오고 첫 안내를 시작한다
      afterSpeech(
        CYCLE_RULES.transitionMs,
        TRANSITION_WAIT_MAX_MS,
        () => setTransition((t) => (t && t.game === game ? { ...t, ready: true } : t)),
        (id) => cycleTimers.current.push(id),
      );
    },
    [clearCycleTimers, later],
  );

  /** 빙글빙글: 다음 놀이로 */
  const cycleGo = useCallback(
    (game: GameId, reason: CycleReason) => {
      stats.current = { wins: 0, misses: 0, startedAt: performance.now(), leveled: false };
      setCycleWins(0);
      setDetour(null);
      visitStats.current = freshVisit(game);
      // 다음에 앱을 열면 이 다음 놀이부터 이어진다
      setCycleNext(CYCLE_ORDER.indexOf(game) + 1);
      showTransition(game, reason);
    },
    [setCycleNext, setDetour, showTransition],
  );

  /** 다른 놀이로 한 판 다녀오기: "다른 놀이 해 볼까? 이번엔 톡톡 세기!" */
  const detourGo = useCallback(
    (d: Detour) => {
      setDetour(d);
      showTransition(d.to, "idle");
    },
    [setDetour, showTransition],
  );

  /** 한 판 다녀왔다: 원래 놀이로 ("이번엔 배고픈 악어!"). 빙글빙글이면 다음 놀이로 */
  const detourBack = useCallback(() => {
    const d = detourRef.current;
    setDetour(null);
    if (!d) return;
    if (cycleRef.current) {
      cycleGo(d.back, "next");
      return;
    }
    // 돌아온 뒤 몇 판은 다시 다녀오지 않는다 (FLOW_RULES.detourCooldown)
    visitStats.current = freshVisit(d.back, 0);
    showTransition(d.back, "next");
  }, [cycleGo, setDetour, showTransition]);

  /** 전환 화면의 시작 버튼 */
  const startCycleGame = useCallback(() => {
    if (!transitionRef.current?.ready) return;
    stopSpeaking();
    setTransition(null);
    dropHeld();
    stats.current.startedAt = performance.now();
    lastTap.current = performance.now();
  }, []);

  /** 빙글빙글: 지금 놀이에서 다음 놀이로 (한 판 다녀오는 중이면 돌아갈 곳으로). 스티커 화면이 떠 있으면 닫힌 뒤에 */
  const requestSwitch = useCallback(
    (reason: CycleReason) => {
      if (!cycleRef.current) return;
      if (byeDue.current) {
        showByeRef.current();
        return;
      }
      const cur = screenRef.current;
      if (!isGame(cur)) return;
      const d = detourRef.current;
      const hop = d && d.to === cur ? detourBack : () => cycleGo(cycleNextOf(cur), reason);
      if (revealRef.current !== null) {
        pendingHop.current = hop;
        return;
      }
      hop();
    },
    [cycleGo, detourBack],
  );

  const startCycle = useCallback(() => {
    unlockAudio();
    setCycleOn(true);
    cycleGo(CYCLE_ORDER[progress.cycleNext % CYCLE_ORDER.length], "start");
  }, [cycleGo, progress.cycleNext]);

  const stopCycle = useCallback(() => {
    clearCycleTimers();
    pendingHop.current = null;
    setCycleOn(false);
    setTransition(null);
    setDetour(null);
  }, [clearCycleTimers, setDetour]);

  // 흥미를 잃었거나(한참 안 누름) 라운드가 끝나지 않고 너무 오래 걸리면 다른 놀이로
  useEffect(() => {
    if (!cycleOn) return;
    const iv = window.setInterval(() => {
      if (document.hidden) return; // 화면이 꺼져 있거나 다른 앱에 가 있는 동안은 세지 않는다
      if (transitionRef.current || revealRef.current !== null) return;
      if (!isGame(screenRef.current)) return;
      const now = performance.now();
      if (now - lastTap.current >= CYCLE_RULES.idleMs) requestSwitch("idle");
      else if (now - stats.current.startedAt >= CYCLE_RULES.hardCapMs) requestSwitch("next");
    }, 1000);
    // 잠깐 다른 데 갔다 돌아온 시간은 "가만히 있던 시간"으로 치지 않는다
    let hiddenAt: number | null = null;
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt = performance.now();
        return;
      }
      const away = hiddenAt === null ? 0 : performance.now() - hiddenAt;
      hiddenAt = null;
      lastTap.current = performance.now();
      stats.current.startedAt += away;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(iv);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [cycleOn, requestSwitch]);

  useEffect(() => clearCycleTimers, [clearCycleTimers]);
  useEffect(
    () => () => {
      revealTimers.current.forEach((t) => window.clearTimeout(t));
      setHeld(false);
    },
    [],
  );
  // 화면이 바뀌면(홈·작별·다음 놀이) 멈춰 둔 놀이는 사라지므로, 미뤄 둔 일은 버리고 멈춤을 푼다
  useEffect(() => dropHeld(), [screen]);

  // 놀이 시간 재기 (놀이 화면에 있고, 화면이 켜져 있을 때만)
  useEffect(() => {
    const iv = window.setInterval(() => {
      if (document.hidden || !isGame(screenRef.current) || transitionRef.current) return;
      playMs.current += 1000;
      const limit = sessionMinRef.current * 60_000;
      if (limit > 0 && playMs.current >= limit) byeDue.current = true;
    }, 1000);
    return () => window.clearInterval(iv);
  }, []);

  // 알림을 끄거나 시간을 바꾸면 다시 판단한다
  useEffect(() => {
    const limit = progress.sessionMin * 60_000;
    byeDue.current = limit > 0 && playMs.current >= limit;
  }, [progress.sessionMin]);

  /* ---------- 화면 이동 ---------- */
  const goHome = useCallback(() => {
    stopSpeaking();
    stopCycle();
    setScreen("home");
  }, [stopCycle]);

  const go = useCallback((s: Screen) => {
    unlockAudio();
    stopSpeaking();
    if (isGame(s)) visitStats.current = freshVisit(s);
    setScreen(s);
  }, []);

  /** "오늘은 여기까지! 내일 또 만나" */
  const showBye = useCallback(() => {
    if (revealRef.current !== null) {
      pendingBye.current = true;
      return;
    }
    pendingBye.current = false;
    byeDue.current = false;
    playMs.current = 0;
    stopSpeaking();
    stopCycle();
    setScreen("bye");
  }, [stopCycle]);
  const showByeRef = useRef(showBye);
  showByeRef.current = showBye;

  /**
   * 혼자 고른 놀이에서 이번 판 뒤에 다른 놀이로 한 판 다녀올지 (FLOW_RULES):
   * - 이 놀이에서 두 번째로 어려워했으면, 같이 하는 판 대신 톡톡 세기·거품 팡팡(번갈아)에서 한 판 쉬고 온다
   * - 이 놀이를 여섯 판쯤 이어서 했으면, 빙글빙글 순서의 다음 놀이를 한 단계 낮춰 한 판 하고 온다.
   *   연달아 맞히며 오르는 중 · 같이 하는 판이나 도전 판을 앞둔 때는 끼우지 않는다
   * - 다녀온 뒤 몇 판 안에는 다시 다녀오지 않는다
   */
  const freeDetour = useCallback(
    (game: GameId): Detour | null => {
      if (visitStats.current.game !== game) visitStats.current = freshVisit(game);
      const v = visitStats.current;
      v.rounds += 1;
      v.sinceDetour += 1;
      if (isFollowGame(game) || v.sinceDetour < FLOW_RULES.detourCooldown) return null;
      const f = flow.current;
      if (v.struggles >= FLOW_RULES.strugglesToRest) {
        f.guided[game] = false; // 같이 하는 판 대신 쉬는 판
        return { to: nextRest(), back: game };
      }
      if (
        v.rounds >= FLOW_RULES.roundsToVisit &&
        !f.guided[game] &&
        !climbingIn(game) &&
        !challengeDue(progressRef.current, game, todayRef.current)
      ) {
        const to = cycleNextOf(game);
        return {
          to,
          back: game,
          level: isFollowGame(to) ? undefined : Math.max(1, progressRef.current.levels[to] - 1),
        };
      }
      return null;
    },
    [climbingIn, nextRest],
  );

  /**
   * 라운드 성공 → 팡파레 + 축하 연출(돌아가며) + 별 + (가끔 보너스 별) + (스티커)
   * + (놀이 시간이 다 됐으면 "오늘은 여기까지") + (빙글빙글이면 다음 놀이 판단)
   * + (한 판 다녀오는 판이면 돌아가기, 혼자 고른 놀이면 한 판 다녀올지 판단)
   */
  const handleWin = useCallback(() => {
    playFanfare();
    winsThisVisit.current += 1;
    const bonus = winsThisVisit.current > 1 && Math.random() < BONUS_CHANCE;
    const kind = pick(CELEBRATIONS, lastCelebration.current);
    lastCelebration.current = kind;
    celebrate(kind, bonus);
    if (bonus) fx.shake(0.8);
    if (kind === "balloons") setBalloons((b) => b + 1);
    setCheer((c) => c + 1);

    const id = ++flyId.current;
    const items: FlyingStarItem[] = [{ id }];
    if (bonus) {
      items.push({ id: ++flyId.current, gold: true });
      playBonus();
      setBonusShown(true);
      window.setTimeout(() => setBonusShown(false), 2200);
    }
    setFlying((f) => [...f, ...items]);
    const unlocked = addStar(bonus ? 2 : 1);
    // 가끔 병아리 대신 뽀로로 친구가 놀러 온다 (선물 상자가 열릴 땐 선물이 주인공이라 쉰다)
    setCheerBy(unlocked === null && rollVisit() ? "friend" : "chick");

    // 이번 성공 뒤에 이어질 일: 오늘은 여기까지 / 다른 놀이로 (빙글빙글 다음 놀이 · 한 판 다녀오기 · 돌아오기)
    let after: "bye" | "hop" | null = null;
    let hop: (() => void) | null = null;
    const winGame = screenRef.current;
    const d = detourRef.current;
    if (byeDue.current) {
      after = "bye";
    } else if (d && winGame === d.to) {
      // 한 판 다녀왔다
      after = "hop";
      hop = detourBack;
    } else if (cycleRef.current) {
      const st = stats.current;
      st.wins += 1;
      setCycleWins(st.wins);
      if (isGame(winGame)) {
        const snapshot = {
          wins: st.wins,
          misses: st.misses,
          elapsedMs: performance.now() - st.startedAt,
          // 연달아 맞히는 중이면 단계가 오를 때까지 머문다 (놀이는 onResult 를 onWin 보다 먼저 부른다)
          climbing: !st.leveled && climbingIn(winGame),
        };
        if (cycleShouldSwitch(snapshot, paceRef.current, winGame)) {
          after = "hop";
          const next = cycleNextOf(winGame);
          // 어려워해서 넘어가면 그 사이에 쉬는 판을 한 판 끼운다 (다음 놀이가 톡톡 세기·거품 팡팡이면 그냥 넘어간다)
          const rest =
            st.misses >= CYCLE_RULES.missesToSwitch && !isFollowGame(winGame) && !isFollowGame(next);
          hop = rest ? () => detourGo({ to: nextRest(), back: next }) : () => cycleGo(next, "next");
        }
      }
    } else if (isGame(winGame)) {
      const to = freeDetour(winGame);
      if (to) {
        after = "hop";
        hop = () => detourGo(to);
      }
    }
    if (unlocked === null && after === null) return;

    // 스티커 공개·전환이 이어지면 놀이 화면이 뒤에서 다음 라운드를 시작하지 않게 멈춰 두고,
    // 칭찬(과 "더 큰 숫자 도전!")이 다 끝난 뒤에 넘어간다
    setHeld(true);
    if (after !== null) clearCycleTimers();
    afterSpeech(
      CYCLE_RULES.afterWinMs,
      CHEER_WAIT_MAX_MS,
      () => {
        const sameScreen = screenRef.current === winGame && isGame(winGame);
        if (unlocked !== null) {
          // 스티커를 닫은 뒤에 "오늘은 여기까지" / 다른 놀이로 (그새 다른 화면으로 갔으면 안 함)
          if (sameScreen && after === "bye") pendingBye.current = true;
          else if (sameScreen && hop) pendingHop.current = hop;
          // 스티커가 떠 있는 동안 뒤의 놀이는 멈춰 둔다 (닫으면 풀림)
          if (isGame(screenRef.current)) setHeld(true);
          setLevelUpShown(false);
          playWhoosh();
          setReveal(unlocked);
          revealRef.current = unlocked;
        } else if (after === "bye") {
          showByeRef.current();
        } else if (hop && sameScreen) {
          hop();
        }
      },
      // 스티커 공개는 홈으로 가도 보여 준다. 전환·작별은 홈으로 가면(stopCycle) 취소
      (id) => (unlocked !== null ? revealTimers : cycleTimers).current.push(id),
    );
  }, [addStar, clearCycleTimers, climbingIn, cycleGo, detourBack, detourGo, freeDetour, nextRest]);

  const levelUpTimers = useRef<number[]>([]);
  useEffect(() => () => levelUpTimers.current.forEach((t) => window.clearTimeout(t)), []);

  /**
   * 판의 결과 (놀이마다 hooks/useRoundReport 가 알린다).
   * - 한 판 다녀오는 판 · 같이 하는 판은 단계 기록에 넣지 않는다
   * - 한참 가만히 있다 받은 힌트는 한 번은 봐주고, 연달아 받으면 어려워한 것으로 친다
   * - 어려워하면 다음 판은 같이 하는 판 (한 단계 내려가는 것은 stepLevel 이 조용히 한다)
   * - 도전 판(처음 오른 단계의 첫 판)을 한 번에 맞히면 "우와, 더 큰 숫자에 도전!" 으로 크게 축하하고,
   *   가 본 단계로 다시 오르면 짧게 반짝 소리만 낸다
   */
  const handleResult = useCallback(
    (game: GameId, ok: boolean, how?: ResultHow) => {
      const d = detourRef.current;
      if (d && d.to === game) return;
      // 톡톡 세기·거품 팡팡: 단계가 없다. 빙글빙글에서 같은 것을 자꾸 누르면 어려워한 것으로만 센다
      if (isFollowGame(game)) {
        if (cycleRef.current && !ok) stats.current.misses += 1;
        return;
      }
      const f = flow.current;
      if (how === "guided") {
        f.guided[game] = false;
        return;
      }
      let fed: boolean | null = ok;
      if (how === "idle") {
        const run = (f.idleRun[game] ?? 0) + 1;
        f.idleRun[game] = run;
        f.idleCounted[game] = run > FLOW_RULES.idleForgive;
        fed = f.idleCounted[game] ? false : null;
      } else {
        f.idleRun[game] = 0;
        // 힌트를 받은 판에서 이어서 틀렸다: 봐준 힌트였으면 이제 어려워한 것으로 (이미 셌으면 또 세지 않는다)
        if (how === "idleMiss" && f.idleCounted[game]) fed = null;
      }
      if (fed === null) return;

      const plan = f.current[game];
      const played = progressRef.current.levels[game];
      const { up, level } = reportResult(game, fed);
      if (!fed) {
        f.guided[game] = true;
        if (visitStats.current.game === game) visitStats.current.struggles += 1;
        if (cycleRef.current) stats.current.misses += 1;
        return;
      }
      if (plan?.challenge) {
        // 도전 판을 한 번에 맞혔다: 축하 말이 먼저 나오고, 그 뒤에 "우와, 더 큰 숫자에 도전!"
        noteBest(game, played);
        levelUpTimers.current.push(
          window.setTimeout(() => {
            playLevelUp();
            setLevelUpShown(true);
            speak(P.levelUp, { interrupt: false, pitch: 1.25 });
          }, 1300),
          window.setTimeout(() => setLevelUpShown(false), 3600),
        );
      }
      if (up) {
        stats.current.leveled = true;
        // 가 본 단계로 다시 올랐으면 짧게 반짝 (처음 오르는 단계는 다음 판을 도전 판으로 꾸민다)
        if (level <= bestLevel(progressRef.current, game)) {
          levelUpTimers.current.push(window.setTimeout(playSparkle, 1300));
        }
      }
    },
    [noteBest, reportResult],
  );

  /** 선물 상자를 열었을 때 */
  const openReveal = useCallback(() => {
    playFanfare();
    fire({
      particleCount: 200,
      spread: 160,
      startVelocity: 55,
      origin: { y: 0.5 },
      zIndex: 65,
      shapes: ["star", "circle"],
      colors: ["#FDE68A", "#FBBF24", "#F472B6", "#A78BFA", "#ffffff"],
    });
  }, []);

  const closeReveal = useCallback(() => {
    setReveal(null);
    revealRef.current = null;
    // 스티커 이름을 말하던 중에 닫았으면 끊고, 멈춰 둔 놀이가 새 라운드 안내를 바로 시작하게 한다
    stopSpeaking();
    if (pendingBye.current) {
      showByeRef.current();
      return;
    }
    const hop = pendingHop.current;
    pendingHop.current = null;
    if (hop && isGame(screenRef.current)) {
      hop();
      return;
    }
    setHeld(false);
  }, []);

  const flyDone = useCallback(
    (id: number) => setFlying((f) => f.filter((x) => x.id !== id)),
    [],
  );

  const onAnyPointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
    unlockAudio();
    const now = performance.now();
    lastTap.current = now;
    // 캐릭터들이 누른 곳을 쳐다본다
    fx.look(e.clientX, e.clientY);
    // 버튼이 아닌 빈 곳을 누르면 반짝 (세기와는 상관없음). 배경 소품이면 소품이 반응한다
    const t = e.target as Element | null;
    if (!t || t.closest("button, [data-no-sparkle]")) return;
    if (now - lastSparkle.current < 120) return;
    lastSparkle.current = now;
    playTwinkle();
    fx.poke(e.clientX, e.clientY);
    fx.burst(e.clientX, e.clientY, "sparkle");
  }, []);

  const countMax = problemMax(progress.levels);
  const buddyInfo = useMemo<BuddyInfo | null>(
    () =>
      progress.buddy === null
        ? null
        : { index: progress.buddy, shiny: progress.buddy < progress.shiny, cheer },
    [progress.buddy, progress.shiny, cheer],
  );

  // 새 버전: 홈 화면에 있고, 창·선물·놀이 전환이 떠 있지 않을 때만 바꾼다 (놀이 중에는 기다린다)
  const justUpdated = useAppUpdate(
    screen === "home" && !transition && !cycleOn && !gateOpen && !settingsOpen && reveal === null,
  );

  let content;
  let contentKey: string = screen;
  if (transition) {
    contentKey = "cycle-transition";
    content = (
      <CycleTransition
        game={transition.game}
        reason={transition.reason}
        ready={!!transition.ready}
        order={cycleOn}
        onStart={startCycleGame}
      />
    );
  } else if (screen === "home") {
    content = (
      <Home
        stars={meter}
        stickerCount={progress.stickers.length}
        todayStars={progress.today.stars}
        visit={visit}
        onSelect={go}
        onCycle={startCycle}
        onOpenSettings={() => setGateOpen(true)}
      />
    );
  } else if (screen === "stickers") {
    content = (
      <StickerBook
        stars={meter}
        unlocked={progress.stickers}
        shiny={progress.shiny}
        scene={progress.scene}
        onPlace={placeInScene}
        onBuddy={setBuddy}
        onHome={goHome}
      />
    );
  } else if (screen === "bye") {
    content = (
      <Goodbye
        todayStars={progress.today.stars}
        todayStickers={progress.today.stickers}
        onDone={goHome}
      />
    );
  } else if (isGame(screen)) {
    const Game = GAMES[screen];
    const game = screen;
    // 날이 바뀐 뒤 첫 판은 한 단계 낮게 복습한다 (한 번에 맞히면 바로 저장된 단계로: playLevel).
    // 다른 놀이로 한 판 다녀오는 판은 그 놀이 단계보다 한 단계 낮게
    const detourLevel = detour && detour.to === game ? detour.level : undefined;
    content = (
      <Game
        level={detourLevel ?? playLevel(progress, game, today)}
        stars={meter}
        tapGap={progress.tapGap}
        countMax={countMax}
        friends={progress.stickers}
        rides={progress.elevatorRides}
        onRide={noteRide}
        onHome={goHome}
        onWin={handleWin}
        plan={() => planRound(game)}
        onResult={(ok, how) => handleResult(game, ok, how)}
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <BuddyContext.Provider value={buddyInfo}>
      <div
        className="relative h-[100dvh] w-screen overflow-hidden bg-sky-100 text-slate-800"
        onPointerDownCapture={onAnyPointerDown}
      >
        {/* 선물 화면이 떠 있는 동안 가려진 놀이 화면의 CSS 움직임은 멈춰 둔다 (index.css 의 .bg-paused) */}
        <div ref={rootRef} className={`h-full w-full ${reveal ? "bg-paused" : ""}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={contentKey}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.25 }}
            className="h-full w-full"
          >
            {content}
          </motion.div>
        </AnimatePresence>

        {cycleOn && !transition && isGame(screen) ? (
          <CycleBar
            current={screen}
            wins={cycleWins}
            needed={cycleWinsFor(screen, progress.cyclePace)}
            onSkip={() =>
              detour && detour.to === screen ? detourBack() : cycleGo(cycleNextOf(screen), "next")
            }
          />
        ) : null}

        </div>

        {isGame(screen) && !transition ? (
          <>
            <CheerChick cheer={cheer} skip={cheerBy === "friend"} />
            <FriendVisit cheer={cheer} by={cheerBy} />
          </>
        ) : null}
        <BalloonRise burst={balloons} />
        <BonusBadge show={bonusShown} />
        <LevelUpBadge show={levelUpShown} />
        <UpdatedNote show={justUpdated && screen === "home"} />
        <FlyingStars items={flying} onDone={flyDone} />
        <StickerReveal unlock={reveal} onOpen={openReveal} onClose={closeReveal} />
        <FxLayer shakeTarget={rootRef} />
        <ParentGate
          open={gateOpen}
          onPass={() => {
            setGateOpen(false);
            setSettingsOpen(true);
          }}
          onClose={() => setGateOpen(false)}
        />
        <ParentSettings
          open={settingsOpen}
          soundOn={progress.soundOn}
          voiceOn={progress.voiceOn}
          levels={progress.levels}
          reviewGames={GAME_IDS.filter((g) => reviewDue(progress, g, today))}
          stars={progress.stars}
          totalRounds={progress.totalRounds}
          tapGap={progress.tapGap}
          cyclePace={progress.cyclePace}
          sessionMin={progress.sessionMin}
          pororoChance={progress.pororoChance}
          onSetPororoChance={setPororoChance}
          onSetSessionMin={setSessionMin}
          onToggleSound={toggleSound}
          onToggleVoice={toggleVoice}
          hapticsOn={progress.hapticsOn}
          onToggleHaptics={toggleHaptics}
          onSetLevel={setLevel}
          onSetTapGap={setTapGap}
          onSetCyclePace={setCyclePace}
          onReset={reset}
          onClose={() => setSettingsOpen(false)}
        />
      </div>
      </BuddyContext.Provider>
    </MotionConfig>
  );
}
