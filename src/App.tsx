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
  playDing,
  playFanfare,
  playHatch,
  playLevelUp,
  playSparkle,
  playTwinkle,
  playWhoosh,
  speak,
  stopSpeaking,
  unlockAudio,
} from "./lib/audio";
import {
  ADVENTURE_BABIES,
  ADVENTURE_MAP_IDS,
  BONUS_CHANCE,
  CHICK_ON_STAGE,
  CYCLE_ORDER,
  CYCLE_RULES,
  FLOW_RULES,
  FRIENDS_BELOW,
  GAME_IDS,
  MAX_LEVELS,
  adventureBaby,
  adventureMap,
  cycleNextOf,
  cycleFrom,
  cycleOrder,
  cycleShouldSwitch,
  cycleWinsFor,
  groupGames,
  groupLap,
  isFollowGame,
  pick,
  followMax,
  type AdventureMapId,
  type CycleReason,
  type GameId,
  type GroupId,
} from "./lib/data";
import {
  bestLevel,
  challengeDue,
  dayKey,
  dayLocked,
  playLevel,
  reviewDue,
  starMeter,
  useProgress,
  type Unlock,
} from "./hooks/useProgress";
import { useAppUpdate } from "./hooks/useAppUpdate";
import { adventureBabyVoice, P } from "./lib/phrases";
import { said } from "./lib/voices";
import { dropHeld, setHeld } from "./lib/hold";
import { useBack, useBackButton } from "./lib/backButton";
import { loadPlayMs, savePlayMs } from "./lib/playTime";
import { getMeta, loadCloud, onRemote, peerPlayMs, setCanApply } from "./sync/state";
import { pulseSync } from "./lib/pulse";
import { flushFeedback } from "./lib/feedback";
import {
  addPlayMs,
  closeRound,
  openRound,
  quitRounds,
  roundEvent,
  roundOpen,
  type Mode as StatsMode,
} from "./lib/stats";
import Home from "./screens/Home";
import GroupPage from "./screens/GroupPage";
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
import HiddenGame from "./games/HiddenGame";
import RaceGame from "./games/RaceGame";
import PatternGame from "./games/PatternGame";
import SquishGame from "./games/SquishGame";
import SeesawGame from "./games/SeesawGame";
import HideSeekGame from "./games/HideSeekGame";
import CompareGame from "./games/CompareGame";
import WakeGame from "./games/WakeGame";
import {
  BalloonRise,
  BonusBadge,
  CheerChick,
  FlyingStars,
  LevelUpBadge,
  ParentGate,
  ParentSettings,
  StickerReveal,
  UnlockChoice,
  UpdatedNote,
  type FlyingStarItem,
} from "./components/overlays";
import { FxLayer } from "./fx/FxLayer";
import { fx } from "./fx/bus";
import { CycleBar, CycleTransition } from "./components/cycle";
import {
  ADVENTURE_EGG_SHOW_MS,
  AdventureBar,
  AdventureMap,
  AdventureMapPicker,
  type AdventureView,
} from "./components/adventure";
import {
  pickAdventureStops,
  restRounds,
  spotBefore,
  stopGame,
  stopLadder,
  type AdventureStep,
  type MapSpot,
} from "./lib/adventure";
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
  hidden: HiddenGame,
  race: RaceGame,
  pattern: PatternGame,
  squish: SquishGame,
  seesaw: SeesawGame,
  hideseek: HideSeekGame,
  compare: CompareGame,
  wake: WakeGame,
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

/**
 * 모험의 길: 고른 지도 · 정류장마다의 놀이(갈림길이면 둘) · 정류장마다 고른 쪽 (lib/adventure.ts 의 stopGame) ·
 * 알에 든 아기 친구(id) · 정류장마다 기다리는 친구 (갈림길이면 길마다 하나씩)
 */
interface AdventureRoute {
  map: AdventureMapId;
  stops: GameId[][];
  picks: number[];
  baby: string;
  friends: string[][];
}

/**
 * 모험 떠나기: 지금 가고 있는 모험.
 * 갈림길 앞(at "fork")에서는 아이가 두세 놀이 가운데 하나를 고르고, 정류장 놀이(at "stop")에서는 ladder 의 판을
 * 차례로 낸다. 정류장 사이(at "rest")에서는 rest 놀이를 restRounds 판 한다.
 * 마지막 정류장을 끝내면 둥지(at "treasure") 앞이다: 알을 두드려 깬다.
 */
interface AdventureRun extends AdventureRoute {
  /** 지금 정류장 (0부터. 사이 놀이에서는 방금 끝낸 정류장) */
  stop: number;
  at: "fork" | "stop" | "rest" | "treasure";
  /** 지금 정류장의 계단과 지금 판 */
  ladder: AdventureStep[];
  step: number;
  /** 정류장 사이에서 하는 놀이 · 그 판 수 · 끝낸 판 수 */
  rest: GameId | null;
  restRounds: number;
  restDone: number;
}

/** 모험에서 지금 하는 정류장 놀이 (정류장 놀이를 하는 중이 아니면 null) */
function adventureGame(a: AdventureRun | null): GameId | null {
  return a && a.at === "stop" ? stopGame(a.stops, a.picks, a.stop) : null;
}

/** 지도에서 stop 번째 정류장의 고른 쪽 자리 */
function stopSpot(route: AdventureRoute, stop: number): MapSpot {
  return { at: "stop", stop, side: Math.max(0, route.picks[stop] ?? 0) };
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
/** 모험 지도: 병아리가 다음 자리에 도착할 때까지는 누를 수 없고, 그 뒤에도 말이 늦게 끝나면 이만큼까지 기다린다 */
const ADVENTURE_WALK_MS = 1900;
const ADVENTURE_WAIT_MAX_MS = 4500;
/** 갈림길 앞 · 지도 고르기: 병아리가 걸어가지 않으니 조금만 기다렸다가 (말이 끝나면) 고를 수 있다 */
const ADVENTURE_ASK_MS = 900;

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
  /** 부모님 확인 창: 설정을 열려고 · "오늘은 여기까지" 잠금을 풀려고 */
  const [gate, setGate] = useState<"settings" | "unlock" | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  /** "오늘은 여기까지" 화면에서 부모님 확인을 지났다: 기록 보기 · 다시 놀기 고르기 */
  const [unlockAsk, setUnlockAsk] = useState(false);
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
    lockDay,
    unlockDay,
    toggleSound,
    toggleVoice,
    toggleHaptics,
    setTapGap,
    setCycleNext,
    setCyclePace,
    setGameHidden,
    setGroupTap,
    setHomeView,
    setPororoChance,
    beginAdventure,
    noteAdventurePick,
    noteAdventureStop,
    endAdventure,
    setAdventureStops,
    setLevel,
    setFollowLevel,
    reset,
  } = useProgress();

  // 오늘 "오늘은 여기까지" 가 나왔으면 앱을 다시 열어도 그 화면에서 시작한다
  const [screen, setScreen] = useState<Screen>(() => (dayLocked(progress, today) ? "bye" : "home"));
  const locked = dayLocked(progress, today);

  // 별은 즉시 저장하되, 날아가는 별이 항아리에 닿을 때까지 화면의 별 칸은 채우지 않는다
  const meter = starMeter(progress, flying.length);
  /** 빙글빙글 순서에서 부모님이 숨긴 놀이를 뺀 것 (순서 띠에 보여 준다) */
  const cycleGames = useMemo(() => cycleOrder(progress.hiddenGames), [progress.hiddenGames]);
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
  /** 쉬는 판 차례 (톡톡 세기 · 거품 팡팡 번갈아). 부모님이 둘 다 숨겼으면 null (쉬는 판을 끼우지 않는다) */
  const restTurn = useRef(0);
  const nextRest = useCallback((): GameId | null => {
    const hidden = progressRef.current.hiddenGames;
    const games = FLOW_RULES.restGames.filter((g) => !hidden.includes(g));
    if (games.length === 0) return null;
    const g = games[restTurn.current % games.length];
    restTurn.current += 1;
    return g;
  }, []);

  /* ---------- 모험 떠나기 ---------- */
  const [adv, setAdvState] = useState<AdventureRun | null>(null);
  const advRef = useRef<AdventureRun | null>(null);
  const setAdv = useCallback((a: AdventureRun | null) => {
    advRef.current = a;
    setAdvState(a);
  }, []);
  /** 모험의 지금 판에서 어려워했는지 · 다음 판을 도와주는 판(같이 하는 판)으로 낼지 */
  const advFlags = useRef({ struggled: false, help: false });
  /** 모험 지도에 보여 주는 장면 (그리기용 state 와 타이머용 ref) */
  const [advView, setAdvViewState] = useState<AdventureView | null>(null);
  const advViewRef = useRef<AdventureView | null>(null);
  const setAdvView = useCallback((v: AdventureView | null) => {
    advViewRef.current = v;
    setAdvViewState(v);
  }, []);
  const advViewId = useRef(0);
  /** 새 모험을 떠나기 전에 지도를 고르는 중 (말이 끝나면 ready) */
  const [mapPick, setMapPickState] = useState<{ id: number; ready: boolean } | null>(null);
  const mapPickRef = useRef<{ id: number; ready: boolean } | null>(null);
  const setMapPick = useCallback((m: { id: number; ready: boolean } | null) => {
    mapPickRef.current = m;
    setMapPickState(m);
  }, []);

  /**
   * 놀이가 새 판을 만들 때 묻는다: 어려워한 다음 판이면 같이 하는 판, 처음 오른 단계의 첫 판이면 도전 판.
   * 한 판 다녀오는 판은 그냥 판. 정한 계획은 판의 결과를 읽을 때 쓴다.
   * 모험의 정류장에서는 어려워한 다음 판이 도와주는 판(같이 하는 판)이고, 가 본 적 없는 단계의 판(마지막
   * 정류장의 '다음 단계' 판)이 도전 판이다. 여러 번 물어도 같은 답이 나오게, 여기서는 아무것도 바꾸지 않는다
   */
  /**
   * 부모님 기록: 이 놀이의 새 판을 적기 시작한다 (낸 단계 · 저장된 단계 · 어떻게 노는 판인지).
   * 놀이에 낼 단계는 아래 화면 그리기와 같은 순서로 정한다 (모험의 계단 → 한 판 다녀오기 → 복습)
   */
  const startStatsRound = useCallback((game: GameId, plan?: RoundPlan) => {
    const p = progressRef.current;
    const today = todayRef.current;
    const a = advRef.current;
    const d = detourRef.current;
    const follow = isFollowGame(game);
    let mode: StatsMode = cycleRef.current ? "c" : "f";
    let lv = follow ? 0 : playLevel(p, game, today);
    let review = !follow && reviewDue(p, game, today);
    if (a && a.at === "rest" && a.rest === game) {
      mode = "r";
    } else if (a && adventureGame(a) === game) {
      mode = "a";
      lv = a.ladder[a.step].level;
      review = false;
    } else if (d && d.to === game) {
      mode = "d";
      if (!follow && d.level !== undefined) {
        lv = d.level;
        review = false;
      }
    }
    openRound(game, {
      lv,
      sv: follow ? 0 : p.levels[game],
      m: mode,
      guided: !!plan?.guided,
      challenge: !!plan?.challenge,
      review,
    });
  }, []);

  const planRound = useCallback((game: GameId): RoundPlan => {
    const f = flow.current;
    const d = detourRef.current;
    const a = advRef.current;
    let plan: RoundPlan;
    if (a) {
      if (adventureGame(a) === game) {
        const guided = advFlags.current.help;
        const level = a.ladder[a.step].level;
        plan = { guided, challenge: !guided && level > bestLevel(progressRef.current, game) };
      } else {
        plan = { guided: false, challenge: false };
      }
    } else if ((d && d.to === game) || isFollowGame(game)) {
      plan = { guided: false, challenge: false };
    } else {
      const guided = !!f.guided[game];
      plan = { guided, challenge: !guided && challengeDue(progressRef.current, game, todayRef.current) };
    }
    f.current[game] = plan;
    startStatsRound(game, plan);
    return plan;
  }, [startStatsRound]);

  /* ---------- 빙글빙글 (놀이 자동 순환) ---------- */
  const [cycleOn, setCycleOn] = useState(false);
  const [transition, setTransition] = useState<CycleTransitionState | null>(null);
  const [cycleWins, setCycleWins] = useState(0);
  /**
   * 묶음 섞어 놀기: 빙글빙글과 같은 흐름인데, 그 묶음 놀이만 한 바퀴씩 섞인 차례로 나온다 (null 이면 보통 빙글빙글).
   * 차례는 그리기용 state 와 타이머용 ref 를 같이 바꾼다
   */
  const [cycleGroup, setCycleGroup] = useState<GroupId | null>(null);
  const [groupOrder, setGroupOrder] = useState<GameId[]>([]);
  const groupRef = useRef<GroupId | null>(null);
  const groupOrderRef = useRef<GameId[]>([]);
  /** 홈에서 연 묶음 화면 (부모 설정이 "놀이 골라서" 일 때). 놀이를 하고 홈으로 오면 이 화면으로 돌아온다 */
  const [groupPage, setGroupPage] = useState<GroupId | null>(null);
  const groupPageRef = useRef<GroupId | null>(null);
  groupPageRef.current = groupPage;
  // 홈을 "놀이 다 보기" 로 바꾸면 묶음 화면은 닫는다
  useEffect(() => {
    if (progress.homeView !== "groups") setGroupPage(null);
  }, [progress.homeView]);
  /** 순서 띠에 보여 줄 차례: 묶음 섞어 놀기면 이번 바퀴, 아니면 빙글빙글 순서 */
  const cycleList = useMemo(
    () => (cycleGroup !== null ? groupOrder.filter((g) => !progress.hiddenGames.includes(g)) : cycleGames),
    [cycleGroup, groupOrder, cycleGames, progress.hiddenGames],
  );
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
  /**
   * 오늘 놀이 화면에 있던 시간(ms). 화면이 꺼져 있던 시간은 빼고 센다.
   * 앱을 껐다 켜도 이어서 세게 따로 적어 둔다 (lib/playTime)
   */
  const [startPlayMs] = useState(() => loadPlayMs(progress.playReset));
  const playMs = useRef(startPlayMs);
  /** playMs 를 어느 잠금 풀기(progress.playReset) 뒤부터 셌는지 */
  const playFrom = useRef(progress.playReset);
  /** 오늘 논 시간: 이 폰 + 부모님 계정으로 이어진 다른 폰 (같은 잠금 풀기 뒤부터) */
  const todayPlayMs = useCallback(() => playMs.current + peerPlayMs(dayKey(), playFrom.current), []);
  /** playMs 가 어느 날의 시간인지 (자정이 지나면 0 부터 다시) */
  const playDay = useRef(dayKey());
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
      // 다음에 앱을 열면 이 다음 놀이부터 이어진다 (묶음 섞어 놀기는 빙글빙글 자리를 건드리지 않는다)
      if (groupRef.current === null) setCycleNext(CYCLE_ORDER.indexOf(game) + 1);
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

  /**
   * 빙글빙글의 다음 놀이. 묶음 섞어 놀기면 이번 바퀴의 다음 놀이, 바퀴가 끝났으면 새로 섞은 바퀴의 첫 놀이
   * (방금 한 놀이는 새 바퀴의 처음에 오지 않는다)
   */
  const nextCycleGame = useCallback((cur: GameId): GameId => {
    const hidden = progressRef.current.hiddenGames;
    const group = groupRef.current;
    if (group === null) return cycleNextOf(cur, hidden);
    const order = groupOrderRef.current.filter((g) => !hidden.includes(g));
    const i = order.indexOf(cur);
    if (i >= 0 && i + 1 < order.length) return order[i + 1];
    const games = groupGames(group, hidden);
    if (games.length === 0) return cur;
    const lap = groupLap(games, cur);
    groupOrderRef.current = lap;
    setGroupOrder(lap);
    return lap[0];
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
      const hop =
        d && d.to === cur ? detourBack : () => cycleGo(nextCycleGame(cur), reason);
      if (revealRef.current !== null) {
        pendingHop.current = hop;
        return;
      }
      hop();
    },
    [cycleGo, detourBack, nextCycleGame],
  );

  const startCycle = useCallback(() => {
    unlockAudio();
    groupRef.current = null;
    setCycleGroup(null);
    setCycleOn(true);
    // 부모님이 숨긴 놀이면 그다음 보이는 놀이부터
    cycleGo(cycleFrom(progress.cycleNext, progress.hiddenGames) ?? CYCLE_ORDER[0], "start");
  }, [cycleGo, progress.cycleNext, progress.hiddenGames]);

  const stopCycle = useCallback(() => {
    clearCycleTimers();
    pendingHop.current = null;
    groupRef.current = null;
    setCycleGroup(null);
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
  // 부모님 기록: 끝내지 않은 판을 두고 다른 화면으로 갔으면 그 판은 나간 것으로 (어려워한 판만 적힌다)
  useEffect(() => quitRounds(isGame(screen) ? screen : null), [screen]);
  // 익명 놀이 통계: 켤 때 못 보낸 지난 날들을, 처음 화면으로 돌아올 때 오늘 것을 보낸다 (lib/pulse.ts). 밀린 의견도 보낸다
  useEffect(() => {
    void pulseSync("start");
    void flushFeedback();
  }, []);
  useEffect(() => {
    if (screen === "home" || screen === "bye") void pulseSync("home");
  }, [screen]);
  // 톡톡 세기 · 거품 팡팡은 판을 만들 때 묻지 않으니, 놀이가 화면에 나오면 그때부터 판을 센다
  useEffect(() => {
    if (isGame(screen) && isFollowGame(screen) && !transition && !roundOpen(screen)) startStatsRound(screen);
  }, [screen, startStatsRound, transition]);

  // 놀이 시간 재기 (놀이 화면에 있고, 화면이 켜져 있을 때만). 날이 바뀌면 0 부터
  useEffect(() => {
    const iv = window.setInterval(() => {
      const day = dayKey();
      if (day !== playDay.current) {
        playDay.current = day;
        playMs.current = 0;
        byeDue.current = false;
      }
      if (document.hidden || !isGame(screenRef.current) || transitionRef.current) return;
      playMs.current += 1000;
      addPlayMs(1000);
      savePlayMs(playMs.current, playFrom.current);
      const limit = sessionMinRef.current * 60_000;
      if (limit > 0 && todayPlayMs() >= limit) byeDue.current = true;
    }, 1000);
    return () => window.clearInterval(iv);
  }, [todayPlayMs]);

  // 알림을 끄거나 시간을 바꾸면 다시 판단한다
  useEffect(() => {
    const limit = progress.sessionMin * 60_000;
    byeDue.current = limit > 0 && todayPlayMs() >= limit;
  }, [progress.sessionMin, todayPlayMs]);

  // 잠금을 풀면(이 폰에서든 계정으로 이어진 다른 폰에서든) 놀이 시간을 처음부터 다시 센다
  useEffect(() => {
    if (progress.playReset <= playFrom.current) return;
    playFrom.current = progress.playReset;
    playMs.current = 0;
    savePlayMs(0, playFrom.current);
    byeDue.current = false;
  }, [progress.playReset]);

  // 다른 폰에서 "오늘은 여기까지" 가 나왔다: 이 판이 끝나면 이 폰도 마친다
  useEffect(
    () =>
      onRemote((e) => {
        if (e.kind === "bye") byeDue.current = true;
      }),
    [],
  );

  /* ---------- 화면 이동 ---------- */
  /** 모험을 그만둔다 (끝낸 정류장은 적혀 있어서, 오늘 다시 떠나면 그다음부터 이어서 간다) */
  const leaveAdventure = useCallback(() => {
    setAdv(null);
    setAdvView(null);
    setMapPick(null);
    advFlags.current = { struggled: false, help: false };
  }, [setAdv, setAdvView, setMapPick]);

  const goHome = useCallback(() => {
    stopSpeaking();
    stopCycle();
    leaveAdventure();
    setScreen("home");
  }, [leaveAdventure, stopCycle]);

  const go = useCallback((s: Screen) => {
    unlockAudio();
    stopSpeaking();
    if (isGame(s)) visitStats.current = freshVisit(s);
    setScreen(s);
  }, []);

  /** 묶음 섞어 놀기: 그 묶음 놀이를 섞은 차례로 빙글빙글처럼 돈다 (보이는 놀이가 하나뿐이면 그 놀이로 바로) */
  const startGroup = useCallback(
    (id: GroupId) => {
      const games = groupGames(id, progressRef.current.hiddenGames);
      if (games.length === 0) return;
      if (games.length === 1) {
        go(games[0]);
        return;
      }
      unlockAudio();
      const lap = groupLap(games);
      groupRef.current = id;
      groupOrderRef.current = lap;
      setCycleGroup(id);
      setGroupOrder(lap);
      setCycleOn(true);
      cycleGo(lap[0], "start");
    },
    [cycleGo, go],
  );

  /** 홈의 묶음 카드: 부모 설정에 따라 섞어서 바로 시작하거나, 묶음 화면을 연다 */
  const tapGroup = useCallback(
    (id: GroupId) => {
      if (progressRef.current.groupTap === "pick" && groupGames(id, progressRef.current.hiddenGames).length > 1) {
        unlockAudio();
        playWhoosh();
        setGroupPage(id);
        return;
      }
      startGroup(id);
    },
    [startGroup],
  );

  /** "오늘은 여기까지! 내일 또 만나". 오늘은 이 화면에 머문다 (부모님이 풀 때까지, 또는 다음 날까지) */
  const showBye = useCallback(() => {
    if (revealRef.current !== null) {
      pendingBye.current = true;
      return;
    }
    pendingBye.current = false;
    byeDue.current = false;
    stopSpeaking();
    stopCycle();
    leaveAdventure();
    lockDay();
    setScreen("bye");
  }, [leaveAdventure, lockDay, stopCycle]);
  const showByeRef = useRef(showBye);
  showByeRef.current = showBye;

  /** 부모님이 "오늘은 여기까지" 잠금을 풀었다: 처음으로 가고, 놀이 시간을 처음부터 다시 센다 */
  const unlockBye = useCallback(() => {
    playMs.current = 0;
    savePlayMs(0, playFrom.current);
    byeDue.current = false;
    unlockDay();
    goHome();
  }, [goHome, unlockDay]);

  // 잠긴 날에는 "오늘은 여기까지" 화면에만 머물고, 날이 바뀌면(켜 둔 채 다음 날이 되면) 처음으로 간다
  useEffect(() => {
    if (locked && screen !== "bye") showByeRef.current();
    else if (!locked && screen === "bye") goHome();
  }, [goHome, locked, screen]);

  /* ---------- 모험 떠나기: 지도와 정류장 사이의 이동 ---------- */

  /** 모험 지도의 시작 버튼 (말이 끝난 뒤): 도착한 자리의 놀이가 나온다 */
  const adventureGo = useCallback(() => {
    const v = advViewRef.current;
    const a = advRef.current;
    if (!v?.ready || !a) return;
    const game = a.at === "rest" ? a.rest : adventureGame(a);
    if (!game) return;
    stopSpeaking();
    dropHeld();
    lastTap.current = performance.now();
    setScreen(game);
  }, []);

  /**
   * 모험 지도를 보여 준다: 병아리가 (친구들을 데리고) from 자리에서 to 자리로 걸어가며 말하고, 말이 끝나면 누를 수 있다.
   * auto 면 (갈림길에서 길을 고른 뒤) 말이 끝나는 대로 도착한 자리의 놀이가 저절로 나온다
   */
  const showAdventureMap = useCallback(
    (v: Pick<AdventureView, "from" | "to" | "kind" | "stamped" | "egg">, say: string[], auto = false) => {
      clearCycleTimers();
      pendingHop.current = null;
      stopSpeaking();
      playWhoosh();
      const id = ++advViewId.current;
      setAdvView({ ...v, id, lines: say, ready: false, opened: false });
      setScreen("adventure");
      // 친구가 줄에 들어오는 장면이면 그 소리가 난 다음에 말한다 (알에 금이 가는 때와 말이 맞게)
      later(v.stamped === null ? 250 : 750, () => speak(say, { pitch: 1.2 }));
      afterSpeech(
        // 둥지의 알을 보여 주는 장면(처음 · 금이 갈 때)이 있으면 그만큼 뒤에 걷기 시작한다
        (v.kind === "fork" ? ADVENTURE_ASK_MS : ADVENTURE_WALK_MS) + (v.egg !== null ? ADVENTURE_EGG_SHOW_MS : 0),
        ADVENTURE_WAIT_MAX_MS,
        () => {
          const cur = advViewRef.current;
          if (!cur || cur.id !== id) return;
          setAdvView({ ...cur, ready: true });
          if (auto) adventureGo();
        },
        (tid) => cycleTimers.current.push(tid),
      );
    },
    [adventureGo, clearCycleTimers, later, setAdvView],
  );

  /**
   * 모험: stop 번째 정류장으로 간다. 갈림길이고 아직 길을 고르지 않았으면 갈림길 앞에서 묻고 ("어느 길로 갈까?"),
   * 아니면 그 놀이의 지금 단계를 보고 이 정류장의 계단을 정해서 정류장으로 걸어간다
   */
  const adventureToStop = useCallback(
    (
      route: AdventureRoute,
      stop: number,
      kind: "start" | "resume" | "stop",
      /** 사이 놀이 없이 바로 왔으면 방금 끝낸 정류장: 거기서부터 걸어오며 친구가 줄에 들어오고 알에 금이 간다 */
      stamped: number | null = null,
    ) => {
      const { map, stops, picks, baby, friends } = route;
      const game = stopGame(stops, picks, stop);
      const before = spotBefore(stop);
      const from = stamped !== null ? stopSpot(route, stamped) : before;
      const crack = stamped !== null ? [P.adventureCrack(stamped + 1)] : [];
      const lastStop = stop === stops.length - 1;
      advFlags.current = { struggled: false, help: false };
      const run = { map, stops, picks, baby, friends, stop, step: 0, rest: null, restRounds: 0, restDone: 0 };
      // 떠날 때는 길 끝 둥지의 알을 처음 보여 준다: "풀밭으로 모험을 떠나자! 알에서 누가 나올까?"
      const lead =
        kind === "start"
          ? [P.adventureStartAt(adventureMap(map).to), P.adventureEgg]
          : kind === "resume"
            ? [P.adventureResume]
            : null;
      const egg = kind === "start" ? ("intro" as const) : stamped !== null ? ("crack" as const) : null;
      if (game === null) {
        // 갈림길: 병아리는 길이 갈라지는 자리에 서서 묻고, 아이가 두세 놀이 가운데 하나를 누른다
        setAdv({ ...run, at: "fork", ladder: [] });
        showAdventureMap(
          { from, to: before, kind: "fork", stamped, egg },
          [...crack, ...(lead ?? [lastStop ? P.adventureLast : P.adventureFork]), P.adventureWhich],
        );
        return;
      }
      const ladder = stopLadder(progressRef.current.levels[game], MAX_LEVELS[game], stop, stops.length);
      setAdv({ ...run, at: "stop", ladder });
      showAdventureMap(
        { from, to: stopSpot(route, stop), kind, stamped, egg },
        [
          ...crack,
          ...(lead ?? [lastStop ? P.adventureLast : P.adventureNext]),
          P.cycle(game, kind === "start" ? "start" : "next"),
        ],
      );
    },
    [setAdv, showAdventureMap],
  );

  /**
   * 갈림길에서 한쪽 길을 골랐다 (말이 끝난 뒤): 고른 길을 적어 두고, 병아리가 그 정류장으로 걸어가며
   * "숨은 숫자 찾기 하러 가자!" 하고 나면 놀이가 저절로 나온다 (고르는 것이 곧 시작이라 시작 버튼을 또 누르지 않는다)
   */
  const adventurePick = useCallback(
    (side: number) => {
      const v = advViewRef.current;
      const a = advRef.current;
      if (!v?.ready || !a || a.at !== "fork") return;
      const game = a.stops[a.stop]?.[side];
      if (!game) return;
      playDing();
      fx.haptic(15);
      const picks = [...a.picks];
      picks[a.stop] = side;
      noteAdventurePick(a.stop, side);
      const ladder = stopLadder(progressRef.current.levels[game], MAX_LEVELS[game], a.stop, a.stops.length);
      const run: AdventureRun = { ...a, picks, at: "stop", ladder, step: 0 };
      setAdv(run);
      showAdventureMap(
        { from: spotBefore(a.stop), to: stopSpot(run, a.stop), kind: "stop", stamped: null, egg: null },
        [P.adventureGo(game)],
        true,
      );
    },
    [noteAdventurePick, setAdv, showAdventureMap],
  );

  /** 모험: 길 끝의 둥지 앞으로 (stamped: 방금 끝낸 마지막 정류장). 둥지에서 알을 톡톡 두드려 깬다 */
  const adventureToTreasure = useCallback(
    (route: AdventureRoute, stamped: number | null) => {
      const { map, stops, picks, baby, friends } = route;
      const last = stops.length - 1;
      setAdv({
        map,
        stops,
        picks,
        baby,
        friends,
        stop: last,
        at: "treasure",
        ladder: [],
        step: 0,
        rest: null,
        restRounds: 0,
        restDone: 0,
      });
      showAdventureMap(
        // 마지막 정류장을 끝내고 왔으면 알에 금이 하나 더 간다 (이어서 온 것이면 그대로)
        { from: stopSpot(route, last), to: { at: "chest" }, kind: "treasure", stamped, egg: stamped !== null ? "crack" : null },
        [P.adventureNest],
      );
    },
    [setAdv, showAdventureMap],
  );

  /**
   * 모험: 지금 정류장을 끝냈다. 거기서 기다리던 친구가 줄에 들어오고 알에 금이 간 다음, 사이 놀이(톡톡 세기 ·
   * 거품 팡팡)로 간다 (마지막 정류장이면 둥지로). 사이 놀이는 첫째 정류장 뒤 한 판, 그 뒤로는 두 판 한다
   * (판 수는 말하지 않고 "거품 팡팡 하러 가자!" 하고 놀이 이름만 말한다)
   */
  const adventureStopDone = useCallback(() => {
    const a = advRef.current;
    if (!a || a.at !== "stop") return;
    noteAdventureStop(a.stop + 1);
    if (a.stop + 1 >= a.stops.length) {
      adventureToTreasure(a, a.stop);
      return;
    }
    const rest = nextRest();
    if (!rest) {
      // 부모님이 톡톡 세기 · 거품 팡팡을 둘 다 숨겼으면 사이 놀이 없이 (알에 금이 간 다음) 다음 정류장으로 걸어간다
      adventureToStop(a, a.stop + 1, "stop", a.stop);
      return;
    }
    const rounds = restRounds(a.stop);
    setAdv({ ...a, at: "rest", rest, restRounds: rounds, restDone: 0 });
    showAdventureMap(
      { from: stopSpot(a, a.stop), to: { at: "rest", stop: a.stop }, kind: "rest", stamped: a.stop, egg: "crack" },
      [P.adventureCrack(a.stop + 1), P.adventureRest(rest)],
    );
  }, [adventureToStop, adventureToTreasure, nextRest, noteAdventureStop, setAdv, showAdventureMap]);

  /**
   * 모험 떠나기 카드: 오늘 하다 만 모험이 있으면 끝낸 정류장 다음부터 이어서 간다 (그 정류장의 쉬운 판부터
   * 다시 한다). 없으면 새 모험: 먼저 아이가 지도를 고른다 ("어디로 모험을 떠날까?")
   */
  const startAdventure = useCallback(() => {
    unlockAudio();
    stopSpeaking();
    const p = progressRef.current;
    const saved = p.adventure && p.adventure.day === todayRef.current ? p.adventure : null;
    if (saved && saved.done >= saved.stops.length) {
      adventureToTreasure(saved, null);
      return;
    }
    if (saved) {
      adventureToStop(saved, saved.done, saved.done > 0 ? "resume" : "start");
      return;
    }
    clearCycleTimers();
    pendingHop.current = null;
    playWhoosh();
    const id = ++advViewId.current;
    setAdv(null);
    setAdvView(null);
    setMapPick({ id, ready: false });
    setScreen("adventure");
    later(250, () => speak(P.adventureWhere, { pitch: 1.2 }));
    afterSpeech(
      ADVENTURE_ASK_MS,
      ADVENTURE_WAIT_MAX_MS,
      () => {
        const cur = mapPickRef.current;
        if (cur && cur.id === id) setMapPick({ ...cur, ready: true });
      },
      (tid) => cycleTimers.current.push(tid),
    );
  }, [adventureToStop, adventureToTreasure, clearCycleTimers, later, setAdv, setAdvView, setMapPick]);

  /**
   * 지도를 골랐다 (말이 끝난 뒤): 그 지도로 새 모험을 떠난다. 정류장마다 지도에 정해진 수(둘 또는 셋)만큼
   * 놀이를 골라 놓아서, 아이가 정류장마다 길을 고른다 (lib/adventure.ts 의 pickAdventureStops)
   */
  const adventurePickMap = useCallback(
    (map: AdventureMapId) => {
      if (!mapPickRef.current?.ready) return;
      const p = progressRef.current;
      const stops = pickAdventureStops({
        levels: p.levels,
        played: p.levelDays,
        recent: p.adventureRecent,
        stops: p.adventureStops,
        ways: adventureMap(map).ways[p.adventureStops] ?? [],
        hidden: p.hiddenGames,
      });
      playDing();
      fx.haptic(15);
      // 알에 든 친구와 정류장마다 기다리는 친구는 떠날 때 정해서 같이 적어 둔다
      const route = beginAdventure(map, stops);
      setMapPick(null);
      adventureToStop(route, 0, "start");
    },
    [adventureToStop, beginAdventure, setMapPick],
  );

  /** 지도 고르기에서 한참 안 누르면: 가장 덜 가 본 지도로 떠난다 */
  const adventureAutoMap = useCallback(() => {
    const visits = progressRef.current.adventureMaps;
    const least = Math.min(...ADVENTURE_MAP_IDS.map((id) => visits[id] ?? 0));
    adventurePickMap(pick(ADVENTURE_MAP_IDS.filter((id) => (visits[id] ?? 0) === least)));
  }, [adventurePickMap]);

  /** 한참 가만히 있으면 지도 고르기 · 갈림길에서 한 번 더 물어 준다 */
  const adventureAskAgain = useCallback(() => {
    if (screenRef.current !== "adventure") return;
    if (mapPickRef.current?.ready) speak(P.adventureWhere, { pitch: 1.2 });
    else if (advViewRef.current?.ready && advRef.current?.at === "fork") speak(P.adventureWhich, { pitch: 1.2 });
  }, []);

  /** 모험 띠를 길게 눌렀다 (부모님용): 지금 정류장 · 쉬는 판을 건너뛴다 */
  const adventureSkip = useCallback(() => {
    const a = advRef.current;
    if (!a) return;
    if (a.at === "rest") adventureToStop(a, a.stop + 1, "stop");
    else if (a.at === "stop") adventureStopDone();
  }, [adventureStopDone, adventureToStop]);

  /**
   * 둥지의 알을 다 두드렸다: 알이 깨지면서 아기 친구가 나와 인사하고 ("안녕! 나는 아기 펭귄이야!"), 따라온 친구들이
   * 다 같이 춤춘다. 모험은 여기서 끝난 것으로 적고, 아기 친구는 '내 친구들'에 들어간다.
   * 말이 끝나면 [확인] 버튼이 나온다
   */
  const adventureOpen = useCallback(() => {
    const v = advViewRef.current;
    const a = advRef.current;
    if (!v?.ready || v.kind !== "treasure" || v.opened || !a) return;
    clearCycleTimers();
    const id = v.id;
    const baby = adventureBaby(a.baby) ?? { ...ADVENTURE_BABIES[a.map][0], map: a.map };
    // 전에 만났던 친구가 또 나왔으면 "또 만났네!"
    const again = (progressRef.current.adventureBabies[a.map] ?? []).includes(baby.id);
    const hello = P.adventureHello(baby.name);
    const done = again ? P.adventureDoneAgain : P.adventureDone;
    setAdvView({ ...v, opened: true, ready: false, lines: [hello, done] });
    playHatch();
    playFanfare();
    fx.shake(1);
    celebrate("confetti", true);
    setBalloons((b) => b + 1);
    endAdventure();
    // 아기 친구가 먼저 인사하고 (아기 목소리), 병아리가 이어서 말한다
    later(450, () => speak([said(adventureBabyVoice(baby), hello), done], { pitch: baby.giant ? 0.95 : 1.3 }));
    afterSpeech(
      3200,
      CHEER_WAIT_MAX_MS + 2000,
      () => {
        const cur = advViewRef.current;
        if (cur && cur.id === id) setAdvView({ ...cur, ready: true });
      },
      (tid) => cycleTimers.current.push(tid),
    );
  }, [clearCycleTimers, endAdventure, later, setAdvView]);

  /** 알이 깨진 뒤 [확인]: 홈으로 (놀이 시간이 다 됐으면 "오늘은 여기까지") */
  const adventureFinish = useCallback(() => {
    const v = advViewRef.current;
    if (!v?.ready || !v.opened) return;
    if (byeDue.current) showByeRef.current();
    else goHome();
  }, [goHome]);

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
        const rest = nextRest();
        if (rest) {
          f.guided[game] = false; // 같이 하는 판 대신 쉬는 판
          return { to: rest, back: game };
        }
      }
      if (
        v.rounds >= FLOW_RULES.roundsToVisit &&
        !f.guided[game] &&
        !climbingIn(game) &&
        !challengeDue(progressRef.current, game, todayRef.current)
      ) {
        const to = cycleNextOf(game, progressRef.current.hiddenGames);
        if (to === game) return null; // 보이는 놀이가 이것 하나뿐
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
    // 부모님 기록: 이 판을 끝냈다 (톡톡 세기 · 거품 팡팡은 바로 다음 판을 세기 시작한다)
    const doneGame = screenRef.current;
    if (isGame(doneGame)) {
      if (!roundOpen(doneGame)) startStatsRound(doneGame, flow.current.current[doneGame]);
      closeRound(doneGame);
      if (isFollowGame(doneGame)) startStatsRound(doneGame);
    }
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
    const a = advRef.current;
    if (a) {
      // 모험 떠나기
      if (a.at === "rest" && winGame === a.rest) {
        // 사이 놀이 한 판을 마쳤다: 정해진 판 수를 채웠으면 다음 정류장으로, 아니면 같은 놀이를 한 판 더
        // (그새 놀이 시간이 다 됐으면 "오늘은 여기까지")
        const restDone = a.restDone + 1;
        if (byeDue.current) {
          after = "bye";
        } else if (restDone >= a.restRounds) {
          after = "hop";
          hop = () => adventureToStop(a, a.stop + 1, "stop");
        } else {
          setAdv({ ...a, restDone });
        }
      } else if (isGame(winGame) && adventureGame(a) === winGame) {
        const flags = advFlags.current;
        const helped = !!flow.current.current[winGame]?.guided;
        const struggled = flags.struggled;
        flags.struggled = false;
        let stopDone = false;
        if (helped) {
          // 도와주는 판까지 마쳤다: 이 정류장은 여기까지
          stopDone = true;
        } else if (struggled) {
          // 어려워했다: 같은 단계를 도와주는 판으로 한 번 더 한다 (꼭 성공하고 넘어가게)
          flags.help = true;
        } else if (a.step + 1 < a.ladder.length) {
          // 한 칸 위로: 같은 놀이의 다음 판이 한 단계 높게 나온다
          setAdv({ ...a, step: a.step + 1 });
        } else {
          stopDone = true;
        }
        if (stopDone) {
          // 축하하는 사이에 그만둬도 이어서 갈 수 있게 바로 적어 둔다
          noteAdventureStop(a.stop + 1);
          const last = a.stop + 1 >= a.stops.length;
          // 놀이 시간이 다 됐으면 정류장을 끝낸 김에 "오늘은 여기까지" (둥지 바로 앞이면 알까지 깬다)
          if (byeDue.current && !last) {
            after = "bye";
          } else {
            after = "hop";
            hop = adventureStopDone;
          }
        }
      }
    } else if (byeDue.current) {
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
          const next = nextCycleGame(winGame);
          // 어려워해서 넘어가면 그 사이에 쉬는 판을 한 판 끼운다 (다음 놀이가 톡톡 세기·거품 팡팡이면 그냥 넘어간다.
          // 부모님이 둘 다 숨겼으면 끼우지 않는다)
          const rest =
            st.misses >= CYCLE_RULES.missesToSwitch && !isFollowGame(winGame) && !isFollowGame(next)
              ? nextRest()
              : null;
          hop = rest ? () => detourGo({ to: rest, back: next }) : () => cycleGo(next, "next");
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
    // 칭찬(과 "더 어려운 것도 해냈어!")이 다 끝난 뒤에 넘어간다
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
  }, [
    addStar,
    adventureStopDone,
    adventureToStop,
    clearCycleTimers,
    climbingIn,
    cycleGo,
    detourBack,
    detourGo,
    freeDetour,
    nextCycleGame,
    nextRest,
    noteAdventureStop,
    setAdv,
    startStatsRound,
  ]);

  const levelUpTimers = useRef<number[]>([]);
  useEffect(() => () => levelUpTimers.current.forEach((t) => window.clearTimeout(t)), []);

  /**
   * 판의 결과 (놀이마다 hooks/useRoundReport 가 알린다).
   * - 한 판 다녀오는 판 · 같이 하는 판은 단계 기록에 넣지 않는다
   * - 한참 가만히 있다 받은 힌트는 한 번은 봐주고, 연달아 받으면 어려워한 것으로 친다
   * - 어려워하면 다음 판은 같이 하는 판 (한 단계 내려가는 것은 stepLevel 이 조용히 한다)
   * - 도전 판(처음 오른 단계의 첫 판)을 한 번에 맞히면 "우와, 더 어려운 것도 해냈어!" 로 크게 축하하고,
   *   가 본 단계로 다시 오르면 짧게 반짝 소리만 낸다
   */
  const handleResult = useCallback(
    (game: GameId, ok: boolean, how?: ResultHow) => {
      // 부모님 기록에는 놀이가 알린 그대로 적는다 (단계 기록에 넣지 않는 판도)
      if (!roundOpen(game)) startStatsRound(game, flow.current.current[game]);
      roundEvent(game, ok, how);
      const d = detourRef.current;
      if (d && d.to === game) return;
      // 모험 떠나기: 쉬는 판은 적지 않는다. 정류장의 판은 아래에서 따로 본다
      const a = advRef.current;
      if (a && adventureGame(a) !== game) return;
      // 톡톡 세기·거품 팡팡: 단계가 없다. 빙글빙글에서 같은 것을 자꾸 누르면 어려워한 것으로만 센다
      if (isFollowGame(game)) {
        if (cycleRef.current && !ok) stats.current.misses += 1;
        return;
      }
      const f = flow.current;
      if (how === "guided") {
        if (a) advFlags.current.help = false;
        else f.guided[game] = false;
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
      const saved = progressRef.current.levels[game];
      // 이 판을 낸 단계: 모험의 정류장에서는 계단에 정해 둔 단계
      const played = a ? a.ladder[a.step].level : saved;
      /*
       * 모험의 정류장에서 단계 기록에 넣는 판:
       * - '지금 단계' 판은 평소 규칙 그대로 (한 번에 맞히면 올리기 기록에, 어려워하면 조용히 한 단계 아래로)
       * - '다음 단계' 판은 한 번에 맞혔을 때만 올리기 기록에 넣는다 (어려워해도 손해가 없다)
       * - 쉬운 판 · 익숙한 판은 넣지 않는다
       */
      const counts = !a || (fed ? played >= saved : played === saved);
      const { up, level } = counts ? reportResult(game, fed) : { up: false, level: saved };
      if (!fed) {
        if (a) {
          // 다음 판은 같은 단계의 도와주는 판 (handleWin 이 정한다)
          advFlags.current.struggled = true;
          return;
        }
        f.guided[game] = true;
        if (visitStats.current.game === game) visitStats.current.struggles += 1;
        if (cycleRef.current) stats.current.misses += 1;
        return;
      }
      if (plan?.challenge) {
        // 도전 판을 한 번에 맞혔다: 축하 말이 먼저 나오고, 그 뒤에 "우와, 더 어려운 것도 해냈어!"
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
        // 가 본 단계로 다시 올랐으면 짧게 반짝 (처음 오르는 단계는 다음 판을 도전 판으로 꾸민다.
        // 모험의 '다음 단계' 판을 맞히며 올랐으면 위의 큰 축하가 나오니 겹치지 않게 한다)
        if (!plan?.challenge && level <= bestLevel(progressRef.current, game)) {
          levelUpTimers.current.push(window.setTimeout(playSparkle, 1300));
        }
      }
    },
    [noteBest, reportResult, startStatsRound],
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
    if (hop && (isGame(screenRef.current) || screenRef.current === "adventure")) {
      hop();
      // 모험 지도에서는 뒤에 멈춰 둔 놀이가 없다
      if (!isGame(screenRef.current)) setHeld(false);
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

  const buddyInfo = useMemo<BuddyInfo | null>(
    () =>
      progress.buddy === null
        ? null
        : { index: progress.buddy, shiny: progress.buddy < progress.shiny, cheer },
    [progress.buddy, progress.shiny, cheer],
  );

  // 모험에서 끝낸 정류장 수 (그만큼 친구가 따라오고 알에 금이 갔다): 지금 정류장의 앞까지
  // (사이 놀이 · 둥지로 가는 길이면 방금 끝낸 곳까지)
  const adventureDone = adv
    ? adv.at === "stop" || adv.at === "fork"
      ? adv.stop
      : adv.at === "rest"
        ? adv.stop + 1
        : adv.stops.length
    : 0;
  // 알에 든 아기 친구 · 길가에서 응원하는 친구들 (이 지도의 알에서 나온 친구 가운데 줄에 서지 않는 친구, 새 친구부터)
  const adventureBabyNow = adv ? adventureBaby(adv.baby) : null;
  const advMap = adv?.map;
  const advFriends = adv?.friends;
  const advBaby = adv?.baby;
  const hatchedBabies = progress.adventureBabies;
  const adventureCheer = useMemo(() => {
    if (!advMap || !advFriends) return [];
    const inLine = new Set(advFriends.flat());
    return [...(hatchedBabies[advMap] ?? [])]
      .reverse()
      .filter((id) => id !== advBaby)
      .map((id) => adventureBaby(id)?.emoji)
      .filter((e): e is string => e !== undefined && !inLine.has(e));
  }, [advMap, advFriends, advBaby, hatchedBabies]);
  // 홈의 모험 카드: 오늘 하다 만 모험이 있으면 끝낸 정류장 수를 점으로 보여 준다
  const adventureSaved =
    progress.adventure && progress.adventure.day === today
      ? { done: progress.adventure.done, stops: progress.adventure.stops.length }
      : null;

  // 새 버전: 홈 화면에 있고, 창·선물·놀이 전환이 떠 있지 않을 때만 바꾼다 (놀이 중에는 기다린다)
  // 부모님 계정: 홈 화면(과 "오늘은 여기까지" 화면)에서만 다른 폰의 기록을 합쳐 넣는다 (놀이 중에 단계가 바뀌지 않게)
  useEffect(() => {
    setCanApply((screen === "home" || screen === "bye") && !transition && !cycleOn && reveal === null);
  }, [screen, transition, cycleOn, reveal]);

  /** 기록 초기화: 로그인했으면 계정과 모든 폰의 기록까지 (실패하면 오류 문장) */
  const resetAll = useCallback(async (): Promise<string | null> => {
    if (!getMeta().account) {
      reset();
      return null;
    }
    const cloud = await loadCloud();
    return cloud.resetAccount(reset);
  }, [reset]);

  /* ---------- 폰의 뒤로 가기 버튼: 앱을 닫지 않고 한 단계만 뒤로 ---------- */
  // 열린 창이 있으면 그 창을 닫는다 (나중에 열린 창부터: 설정 위의 의견 보내기 → 설정)
  useBack(gate !== null, () => setGate(null));
  useBack(unlockAsk, () => setUnlockAsk(false));
  useBack(settingsOpen, () => setSettingsOpen(false));
  // 스티커 선물이 떠 있는 동안은 아무것도 하지 않는다 (선물을 열고 확인을 눌러야 놀이가 이어진다)
  useBack(reveal !== null, () => {});
  // 창이 없으면: 놀이 · 모험 지도 · 스티커 화면은 🏠 버튼과 같이 처음 화면으로.
  // 처음 화면과 "오늘은 여기까지" 화면에서는 아무 일도 없다 (앱이 닫히지 않고, 잠금도 그대로)
  useBackButton(() => {
    const s = screenRef.current;
    // 묶음 화면이면 처음 화면으로
    if (s === "home" && groupPageRef.current !== null) {
      setGroupPage(null);
      return;
    }
    if (s === "home" || s === "bye") return;
    goHome();
  });

  const justUpdated = useAppUpdate(
    screen === "home" && !transition && !cycleOn && gate === null && !settingsOpen && reveal === null,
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
        games={cycleList}
        onStart={startCycleGame}
      />
    );
  } else if (screen === "home" && groupPage !== null && progress.homeView === "groups") {
    contentKey = `group-${groupPage}`;
    content = (
      <GroupPage
        group={groupPage}
        stars={meter}
        hidden={progress.hiddenGames}
        onSelect={go}
        onShuffle={() => startGroup(groupPage)}
        onBack={() => setGroupPage(null)}
      />
    );
  } else if (screen === "home") {
    content = (
      <Home
        stars={meter}
        stickerCount={progress.stickers.length}
        // 켜 둔 채 날이 바뀌었으면 (자정에 "오늘은 여기까지" 가 풀려서 왔을 때도) 어제 별은 오늘 별이 아니다
        todayStars={progress.today.day === today ? progress.today.stars : 0}
        visit={visit}
        onSelect={go}
        onCycle={startCycle}
        onAdventure={startAdventure}
        adventure={adventureSaved}
        onOpenSettings={() => setGate("settings")}
        hidden={progress.hiddenGames}
        view={progress.homeView}
        onGroup={tapGroup}
      />
    );
  } else if (screen === "adventure") {
    // 지도 고르기에서 지도로 넘어갈 때도 화면이 바뀌는 느낌이 나게 따로 센다
    if (!adv && mapPick) contentKey = "adventure-maps";
    content =
      adv && advView ? (
        <AdventureMap
          map={adv.map}
          stops={adv.stops}
          picks={adv.picks}
          done={adventureDone}
          fork={adv.at === "fork" ? adv.stop : null}
          rest={adv.at === "rest" ? adv.rest : null}
          restRounds={adv.restRounds}
          baby={adventureBabyNow ?? ADVENTURE_BABIES[adv.map][0]}
          friends={adv.friends}
          cheer={adventureCheer}
          view={advView}
          stars={meter}
          onGo={adventureGo}
          onPick={adventurePick}
          onAskAgain={adventureAskAgain}
          onOpen={adventureOpen}
          onFinish={adventureFinish}
          onHome={goHome}
        />
      ) : mapPick ? (
        <AdventureMapPicker
          ready={mapPick.ready}
          hatched={progress.adventureBabies}
          stars={meter}
          onPick={adventurePickMap}
          onAskAgain={adventureAskAgain}
          onAuto={adventureAutoMap}
          onHome={goHome}
        />
      ) : null;
  } else if (screen === "stickers") {
    content = (
      <StickerBook
        stars={meter}
        unlocked={progress.stickers}
        shiny={progress.shiny}
        babies={progress.adventureBabies}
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
        onUnlock={() => setGate("unlock")}
      />
    );
  } else if (isGame(screen)) {
    const Game = GAMES[screen];
    const game = screen;
    // 날이 바뀐 뒤 첫 판은 한 단계 낮게 복습한다 (한 번에 맞히면 바로 저장된 단계로: playLevel).
    // 다른 놀이로 한 판 다녀오는 판은 그 놀이 단계보다 한 단계 낮게
    const detourLevel = detour && detour.to === game ? detour.level : undefined;
    // 모험의 정류장에서는 계단에 정해 둔 단계로 (쉬운 단계부터 한 칸씩 위로)
    const adventureLevel = adv && adventureGame(adv) === game ? adv.ladder[adv.step].level : undefined;
    content = (
      <Game
        level={adventureLevel ?? detourLevel ?? playLevel(progress, game, today)}
        stars={meter}
        tapGap={progress.tapGap}
        voiceOn={progress.voiceOn}
        countMax={followMax(game, progress.levels, progress.followLevels)}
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
            games={cycleList}
            onSkip={() => (detour && detour.to === screen ? detourBack() : cycleGo(nextCycleGame(screen), "next"))}
          />
        ) : null}

        {adv && (adv.at === "stop" || adv.at === "rest") && !transition && isGame(screen) ? (
          <AdventureBar
            map={adv.map}
            games={adv.stops.map((_, i) => stopGame(adv.stops, adv.picks, i))}
            friends={adv.stops.map((opts, i) =>
              opts.length === 1 || adv.picks[i] >= 0 ? (adv.friends[i]?.[Math.max(0, adv.picks[i])] ?? null) : null,
            )}
            stop={adv.stop}
            rest={adv.at === "rest" ? adv.rest : null}
            steps={adv.at === "rest" ? adv.restRounds : adv.ladder.length}
            step={adv.at === "rest" ? adv.restDone : adv.step}
            onSkip={adventureSkip}
          />
        ) : null}

        </div>

        {isGame(screen) && !transition ? (
          <>
            <CheerChick cheer={cheer} skip={cheerBy === "friend" || CHICK_ON_STAGE.includes(screen)} />
            <FriendVisit cheer={cheer} by={cheerBy} />
          </>
        ) : null}
        <BalloonRise burst={balloons} />
        <BonusBadge show={bonusShown} />
        <LevelUpBadge show={levelUpShown} high={isGame(screen) && FRIENDS_BELOW.includes(screen)} />
        <UpdatedNote show={justUpdated && screen === "home"} />
        <FlyingStars items={flying} onDone={flyDone} />
        <StickerReveal unlock={reveal} onOpen={openReveal} onClose={closeReveal} />
        <FxLayer shakeTarget={rootRef} />
        <ParentGate
          open={gate !== null}
          hint={
            gate === "unlock"
              ? "문제를 풀면 기록을 보거나 오늘 다시 놀 수 있어요"
              : "아이가 열지 못하게 문제를 풀어 주세요"
          }
          onPass={() => {
            setGate(null);
            if (gate === "unlock") setUnlockAsk(true);
            else setSettingsOpen(true);
          }}
          onClose={() => setGate(null)}
        />
        <UnlockChoice
          open={unlockAsk}
          onRecords={() => {
            setUnlockAsk(false);
            setSettingsOpen(true);
          }}
          onPlay={() => {
            setUnlockAsk(false);
            unlockBye();
          }}
          onClose={() => setUnlockAsk(false)}
        />
        <ParentSettings
          open={settingsOpen}
          progress={progress}
          today={today}
          soundOn={progress.soundOn}
          voiceOn={progress.voiceOn}
          levels={progress.levels}
          reviewGames={GAME_IDS.filter((g) => reviewDue(progress, g, today))}
          tapGap={progress.tapGap}
          cyclePace={progress.cyclePace}
          sessionMin={progress.sessionMin}
          pororoChance={progress.pororoChance}
          onSetPororoChance={setPororoChance}
          adventureStops={progress.adventureStops}
          onSetAdventureStops={setAdventureStops}
          hiddenGames={progress.hiddenGames}
          onSetGameHidden={setGameHidden}
          onSetSessionMin={setSessionMin}
          onToggleSound={toggleSound}
          onToggleVoice={toggleVoice}
          hapticsOn={progress.hapticsOn}
          onToggleHaptics={toggleHaptics}
          onSetLevel={setLevel}
          onSetFollowLevel={setFollowLevel}
          onSetTapGap={setTapGap}
          onSetCyclePace={setCyclePace}
          groupTap={progress.groupTap}
          onSetGroupTap={setGroupTap}
          homeView={progress.homeView}
          onSetHomeView={setHomeView}
          onReset={resetAll}
          onClose={() => setSettingsOpen(false)}
        />
      </div>
      </BuddyContext.Provider>
    </MotionConfig>
  );
}
