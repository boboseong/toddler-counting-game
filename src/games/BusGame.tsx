import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  playDing,
  playHorn,
  playPop,
  playTwinkle,
  playTap,
  playWhistle,
  prefetchSpeech,
  speak,
  speakDuration,
  stopSpeaking,
} from "../lib/audio";
import { P } from "../lib/phrases";
import {
  ANIMALS,
  busLevel,
  counterPhrase,
  countStepMs,
  guestsFrom,
  HINT_WAIT_MS,
  PORORO_GUESTS,
  randomInt,
  randomIntExcept,
  randomPraise,
  shuffle,
  STICKERS,
  type BusKind,
} from "../lib/data";
import { rollPororo } from "../lib/pororoRoll";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, ListenChip, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { said } from "../lib/voices";
import { Chick } from "../art/Chick";
import { Face } from "../art/Face";
import { Glyph } from "../art/Glyph";
import { LINE, stroke } from "../art/palette";
import type { Mood } from "../art/types";
import { centerOf, fx, reducedMotion } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 딱 맞게 태워요.
 * 버스나 기차가 정류장에 오면, 빈자리만큼 정류장의 친구를 눌러서 고른다.
 * 누를 때마다 "하나, 둘, 셋" 하고 세고 고른 친구는 위로 뜨며 색이 칠해지지만, 자리에는 아직 앉지 않는다
 * (자리가 차는 걸 보고 맞추지 않도록). 출발을 누르면 고른 순서로 태워 본다.
 * 자리가 남으면 더 태우고, 친구가 남으면 차 앞에서 정류장으로 돌려보낸다.
 * 끝의 단계들은 다른 친구가 먼저 몇 자리에 타 있어서 남은 자리만큼만 태운다.
 * 같이 하는 판(어려워한 다음 판)은 어느 단계든 도움 단계처럼 빈자리와 태울 친구를 노랗게 비추고, 노란 친구만 눌린다
 * (다른 친구·고른 친구는 눌러도 아무 일 없고, 출발 버튼은 딱 맞게 골랐을 때만 받는다). 단계 기록에는 넣지 않는다.
 */

interface Rider {
  emoji: string;
  name: string;
}

interface Round {
  id: number;
  kind: BusKind;
  /** 차에 있는 자리 전체 (먼저 탄 친구 자리까지) */
  seats: number;
  /** 다른 친구가 먼저 타 있는 자리 (자리 번호) 와 그 친구 */
  taken: number[];
  passengers: Rider[];
  /** 비어 있는 자리 (자리 번호, 앞에서부터). 이만큼 태워야 한다 */
  open: number[];
  /** 정류장에서 기다리는 친구들 (단계마다 정해진 수. 빈자리와 같을 수도 있다) */
  riders: Rider[];
  /** 도움 단계: 빈자리와, 빈자리만큼의 친구(guide)를 노랗게 비춰 준다 */
  help: boolean;
  /** 도움 단계에서 노랗게 비추는 친구 (riders 의 번호, 빈자리 수만큼 아무 자리에서나) */
  guide: number[];
  plan: RoundPlan;
}

/**
 * arrive: 버스가 들어오는 중
 * pick:   친구를 고른다 (안내 말이 끝나야 누를 수 있다)
 * hint:   빈자리를 같이 세는 중
 * board:  선택한 친구들이 한 명씩 타는 중
 * fill:   빈자리에 더 태울 친구를 누른다
 * wait:   차 앞에 남은 친구를 눌러 정류장으로 보낸다
 * cheer:  다 탄 모습과 축하를 보여 준다
 * go:     떠나는 중
 */
type Phase = "arrive" | "pick" | "hint" | "board" | "fill" | "wait" | "cheer" | "go";

/** 정류장에 들어오는 시간 · 떠나는 시간 */
const ARRIVE_MS = 1300;
const DEPART_MS = 1400;
/** 다 탄 뒤 축하 배너가 버스를 가리기 전에 다 탄 모습을 보여 주는 시간 */
const SEATED_LOOK_MS = 1100;
/** 친구 하나가 자리로 날아가는 시간(초) */
const BOARD_FLY_S = 0.45;
/** 아무것도 안 하고 HINT_WAIT_MS 가 지나면 다시 알려 준다 (한 라운드에 이만큼까지) */
const MAX_IDLE_HINTS = 2;
/** 출발 버튼을 연달아 눌러도 한 번만 */
const GO_GAP_MS = 600;

/**
 * 먼저 타 있는 친구: 정류장 친구와 헷갈리지 않게 정류장에 없는 동물 중에서
 * (모으지 않은 스티커 동물도. 엘리베이터 층마다 사는 친구처럼)
 */
function passengerPool(riders: Rider[]): Rider[] {
  const seen = new Set(riders.map((r) => r.name));
  const out: Rider[] = [];
  for (const a of [...ANIMALS, ...STICKERS.filter((st) => st.food)]) {
    if (seen.has(a.name)) continue;
    seen.add(a.name);
    out.push({ emoji: a.emoji, name: a.name });
  }
  return out;
}

/** 정류장에서 기다리는 친구: 동물 친구들 + 모은 스티커 동물 (같은 친구는 한 번만) */
function riderPool(friends: number[]): Rider[] {
  const seen = new Set<string>();
  const out: Rider[] = [];
  for (const a of [...ANIMALS, ...guestsFrom(friends)]) {
    if (seen.has(a.name)) continue;
    seen.add(a.name);
    out.push({ emoji: a.emoji, name: a.name });
  }
  return out;
}

/* ---------- 탈것 그림 ----------
 * 빈자리 수에 맞춰 길이와 줄 수가 바뀐다 (한 줄에 다섯 자리씩, 다섯을 넘으면 두 줄).
 * 그림 단위는 다른 그림(viewBox 100)과 선 굵기·얼굴 크기가 어울리게 잡았다.
 */

/** 자리(창문) 한 칸 · 칸 사이 · 테두리 안쪽 여백 */
const SEAT = 80;
const SEAT_GAP = 14;
const PAD = 20;
const SEAT_COLS = 5;
/** 화면이 넓어도 자리 한 칸은 이만큼(px)까지만 */
const MAX_SEAT_PX = 96;
/** 그림 바깥 여백 (선이 잘리지 않게) */
const M = 4;
const GLASS = "#bfe8ff";
const thin = { ...stroke, strokeWidth: LINE * 0.8 };

interface Spot {
  x: number;
  y: number;
}

interface Shape {
  w: number;
  h: number;
  seats: Spot[];
  body: ReactNode;
}

function seatGrid(n: number, x0: number, y0: number): Spot[] {
  return Array.from({ length: n }, (_, i) => ({
    x: x0 + (i % SEAT_COLS) * (SEAT + SEAT_GAP),
    y: y0 + Math.floor(i / SEAT_COLS) * (SEAT + SEAT_GAP),
  }));
}

function windowsSize(n: number) {
  const cols = Math.min(n, SEAT_COLS);
  const rows = Math.ceil(n / SEAT_COLS);
  return { w: cols * SEAT + (cols - 1) * SEAT_GAP, h: rows * SEAT + (rows - 1) * SEAT_GAP };
}

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#3d3a4a" {...stroke} />
      <circle cx={x} cy={y} r={r * 0.42} fill="#cfd4e0" />
    </g>
  );
}

/** 빈 자리: 창문 너머로 의자가 보인다 */
function SeatArt({ x, y }: Spot) {
  return (
    <g>
      <rect x={x} y={y} width={SEAT} height={SEAT} rx={12} fill={GLASS} {...thin} />
      <rect x={x + 17} y={y + 13} width={SEAT - 34} height={SEAT - 32} rx={10} fill="#ff7a6b" {...thin} />
      <rect x={x + 10} y={y + SEAT - 26} width={SEAT - 20} height={14} rx={7} fill="#e2554a" {...thin} />
    </g>
  );
}

function busShape(n: number, mood: Mood): Shape {
  const FRONT = 84;
  const LOWER = 52;
  const R = 26;
  const win = windowsSize(n);
  const bw = PAD + win.w + PAD + FRONT;
  const bh = PAD + win.h + PAD + LOWER;
  const seats = seatGrid(n, M + PAD, M + PAD);
  const fx0 = M + bw - FRONT;
  const wheelTop = M + bh - R;
  const body = (
    <>
      <rect x={M} y={M} width={bw} height={bh} rx={28} fill="#ffc93c" {...stroke} />
      <path d={`M${M + 2} ${M + bh - 40} H${M + bw - 2}`} stroke="#e8a51c" strokeWidth={12} />
      <circle cx={M + bw - 13} cy={M + bh - 24} r={9} fill="#ffe27a" {...thin} />
      {seats.map((s, i) => (
        <SeatArt key={i} {...s} />
      ))}
      {/* 운전석 창문은 그리지 않는다 (빈 창문이 빈자리처럼 보여 세는 데 헷갈리지 않게) */}
      <Face x={fx0 + FRONT / 2 - 4} y={(M + wheelTop) / 2 - 4} s={1} mood={mood} cheeks={false} />
      <Wheel x={M + 56} y={M + bh} r={R} />
      <Wheel x={M + bw - 50} y={M + bh} r={R} />
    </>
  );
  return { w: bw + M * 2, h: M + bh + R + M, seats, body };
}

function trainShape(n: number, mood: Mood): Shape {
  const TOP = 48; // 굴뚝·연기 자리
  const E = 140; // 기관차 길이
  const CAB = 60;
  const win = windowsSize(n);
  const cw = PAD + win.w + PAD;
  const ch = PAD + win.h + PAD + 30;
  const ground = TOP + ch;
  const x0 = M + cw + 16;
  const cabH = ch + 14;
  const boilerH = Math.round(ch * 0.62);
  const boilerTop = ground - boilerH;
  const seats = seatGrid(n, M + PAD, TOP + PAD);
  const carWheels = cw >= 150 ? [M + 40, M + cw - 40] : [M + cw / 2];
  const body = (
    <>
      {/* 객차 */}
      <rect x={M + cw - 4} y={ground - 34} width={24} height={12} rx={4} fill="#6b6f7a" {...thin} />
      <rect x={M} y={TOP} width={cw} height={ch} rx={22} fill="#5cc98a" {...stroke} />
      <path d={`M${M + 2} ${ground - 18} H${M + cw - 2}`} stroke="#3fa56f" strokeWidth={8} />
      {seats.map((s, i) => (
        <SeatArt key={i} {...s} />
      ))}
      {/* 기관차: 연기 · 굴뚝 · 보일러 · 운전실 */}
      <g fill="#eef1f6" {...thin}>
        <circle cx={x0 + E - 30} cy={boilerTop - 58} r={12} />
        <circle cx={x0 + E - 14} cy={boilerTop - 76} r={9} />
      </g>
      <rect x={x0 + E - 44} y={boilerTop - 36} width={22} height={40} fill="#3d3a4a" {...stroke} />
      <rect x={x0 + E - 50} y={boilerTop - 44} width={34} height={12} rx={4} fill="#ff5a5a" {...thin} />
      <rect x={x0 + CAB - 8} y={boilerTop} width={E - CAB + 8} height={boilerH} rx={Math.min(30, boilerH / 2)} fill="#3f7fe0" {...stroke} />
      <path
        d={`M${x0 + CAB + 22} ${boilerTop + 2} V${ground - 2} M${x0 + CAB + 46} ${boilerTop + 2} V${ground - 2}`}
        stroke="#ffd23f"
        strokeWidth={6}
      />
      <rect x={x0 - 8} y={ground - cabH - 12} width={CAB + 16} height={16} rx={6} fill="#e04848" {...stroke} />
      {/* 운전실 창문은 그리지 않는다 (빈 창문이 빈자리처럼 보여 세는 데 헷갈리지 않게) */}
      <rect x={x0} y={ground - cabH} width={CAB} height={cabH} rx={8} fill="#ff5a5a" {...stroke} />
      <path d={`M${x0 + E - 4} ${ground - 26} L${x0 + E + 22} ${ground + 10} L${x0 + E - 4} ${ground + 10} Z`} fill="#ffd23f" {...stroke} />
      <Face x={x0 + CAB + (E - CAB) / 2 + 6} y={boilerTop + boilerH / 2 - 8} s={0.95} mood={mood} cheeks={false} />
      {carWheels.map((x) => (
        <Wheel key={x} x={x} y={ground} r={22} />
      ))}
      <Wheel x={x0 + 30} y={ground} r={24} />
      <Wheel x={x0 + E - 30} y={ground} r={24} />
      <path d={`M${x0 + 30} ${ground} H${x0 + E - 30}`} stroke="#ff5a5a" strokeWidth={6} strokeLinecap="round" />
    </>
  );
  return { w: x0 + E + 26 + M, h: ground + 24 + M, seats, body };
}

/** 정류장에 있던 원래 자리와 차 앞을 오간다. 돌아간 뒤에도 다른 친구의 위치는 그대로 둔다. */
function WaitingFriend({ rider, origin, index, size, onBack }: {
  rider: Rider;
  origin: string;
  index: number;
  size: number;
  onBack: () => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const flight = useRef<Animation | null>(null);
  const returning = useRef(false);
  const offset = (el: HTMLElement) => {
    const a = centerOf(document.querySelector(`[data-bus-rider="${origin}"]`));
    const b = centerOf(el);
    return a && b ? { x: a.x - b.x, y: a.y - b.y } : { x: 0, y: 0 };
  };

  useLayoutEffect(() => {
    const el = button.current!;
    const { x, y } = offset(el);
    const calm = reducedMotion();
    flight.current = el.animate([
      { transform: `translate(${x}px,${y}px)` },
      { transform: `translate(${x / 2}px,${y / 2 - (calm ? 0 : 38)}px)` },
      { transform: "translate(0,0)" },
    ], { duration: 420, delay: index * 100, fill: "backwards", easing: "ease-out" });
    return () => flight.current?.cancel();
  }, []);

  function goBack() {
    const el = button.current;
    if (!el || returning.current) return;
    returning.current = true;
    stopSpeaking();
    playTwinkle();
    fx.haptic(12);
    const from = centerOf(el)!;
    flight.current?.cancel();
    const start = centerOf(el)!;
    const { x, y } = offset(el);
    const calm = reducedMotion();
    const back = el.animate([
      { transform: `translate(${from.x - start.x}px,${from.y - start.y}px)` },
      { transform: `translate(${x / 2}px,${y / 2 - (calm ? 0 : 30)}px) rotate(${calm ? 0 : -16}deg)` },
      { transform: `translate(${x}px,${y}px)` },
    ], { duration: 450, easing: "ease-in-out", fill: "forwards" });
    flight.current = back;
    back.onfinish = onBack;
  }

  return (
    <button ref={button} type="button" data-bus-waiting={origin} onClick={goBack}
      aria-label={`${rider.name} 정류장으로 보내기`}
      className="relative grid cursor-pointer place-items-center rounded-full border-4 border-amber-400 bg-yellow-100 shadow-lg"
      style={{ width: size, height: size, fontSize: size * 0.66 }}>
      <motion.span className="absolute -inset-1 rounded-full ring-4 ring-yellow-300"
        animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1, repeat: Infinity }} />
      <motion.span className="flex" animate={reducedMotion() ? {} : { rotate: [0, -12, 8, 0], y: [0, -5, 0, 0] }}
        transition={{ duration: 1.35, repeat: Infinity, delay: index * 0.1 }}>
        <Glyph emoji={rider.emoji} mood="surprised" />
      </motion.span>
    </button>
  );
}

/* ---------- 놀이 ---------- */

export default function BusGame({ level, friends, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const prev = useRef<{ seats?: number }>({});
  const levelRef = useRef(level);
  levelRef.current = level;
  const friendsRef = useRef(friends);
  friendsRef.current = friends;

  const newRound = (id: number): Round => {
    const lv = busLevel(levelRef.current);
    // 빈자리가 1~2개뿐일 때 바로 앞과 다른 수만 내면 하나, 둘, 하나, 둘 … 번갈아 나와서 맞힐 수 있으니 그냥 고른다
    const seats =
      lv.max - lv.min >= 2 ? randomIntExcept(lv.min, lv.max, prev.current.seats) : randomInt(lv.min, lv.max);
    prev.current = { seats };
    // 정류장 친구 수는 쏙쏙 나눠 주기의 가진 개수처럼 단계마다 정해져 있다 (동물 친구가 12마리라 늘 모자라지 않다).
    // 가끔 뽀로로 친구들이 줄을 선다 (일곱 명보다 많이 필요하면 나머지는 늘 오는 친구들로 채워서 섞는다)
    const regular = shuffle(riderPool(friendsRef.current));
    const riders = rollPororo()
      ? shuffle([...shuffle(PORORO_GUESTS.map(({ emoji, name }) => ({ emoji, name }))), ...regular].slice(0, lv.riders))
      : regular.slice(0, lv.riders);
    // 먼저 탄 친구는 아무 자리에나 (늘 한 자리는 비어 있게)
    const takenN = randomInt(lv.taken[0], Math.min(lv.taken[1], seats - 1));
    const all = Array.from({ length: seats }, (_, i) => i);
    const taken = shuffle(all).slice(0, takenN).sort((a, b) => a - b);
    const open = all.filter((i) => !taken.includes(i));
    const passengers = shuffle(passengerPool(riders)).slice(0, takenN);
    // 같이 하는 판은 어느 단계든 도움 단계처럼 비춰 준다
    const roundPlan = planRef.current();
    const help = lv.help || roundPlan.guided;
    const guide = help ? shuffle(riders.map((_, i) => i)).slice(0, open.length) : [];
    return {
      id,
      kind: Math.random() < 0.5 ? "bus" : "train",
      seats,
      taken,
      passengers,
      open,
      riders,
      help,
      guide,
      plan: roundPlan,
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("arrive");
  /** 고른 친구 (고른 순서대로, riders 의 번호) */
  const [picked, setPicked] = useState<number[]>([]);
  /** 이번에 앉은 친구 수. 먼저 타 있던 승객은 제외한다. */
  const [seated, setSeated] = useState(0);
  /** 이동 중이거나 차에 타거나 차 앞에 있어서 정류장을 비운 친구 */
  const [leaving, setLeaving] = useState<number[]>([]);
  const [drive, setDrive] = useState<"in" | "out">("in");
  const [moving, setMoving] = useState(true);
  const waiting = useRef(new Set<number>());
  /** 빈자리를 같이 셀 때 이만큼 빛난다 */
  const [glow, setGlow] = useState(0);
  /** 한참 가만히 있어서 "다 골랐으면 출발 버튼" 을 알려 준 뒤 버튼이 두근거린다 */
  const [nudge, setNudge] = useState(false);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const roundRef = useRef(round);
  roundRef.current = round;
  const phaseRef = useRef<Phase>("arrive");
  const pickedRef = useRef<number[]>([]);
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const idleHints = useRef(0);
  const lastGo = useRef(0);
  const idleTimer = useRef<number | null>(null);
  /** 이번에 놀이에 들어와서 이미 한 부탁 (같은 부탁은 판마다 되풀이하지 않는다) */
  const asked = useRef(new Set<string>());

  const { kind, seats, riders } = round;
  /** 태워야 하는 친구 수 (= 빈자리) */
  const need = round.open.length;
  /** 이번 판의 부탁: 먼저 탄 친구가 있으면 "남은 자리만큼 태워 줘!" */
  const askOf = (r: Round) => (r.taken.length > 0 ? P.busAskTaken : P.busAsk);
  const locked = guard.locked;

  const [chickMood, flashChick] = useMood(
    phase === "cheer" || phase === "go" ? "cheer" : locked ? "talk" : "idle",
  );
  const [busMood, flashBus] = useMood(phase === "go" ? "cheer" : phase === "board" || phase === "arrive" ? "happy" : "idle");

  /* ---------- 가만히 있을 때 다시 알려 주기 ---------- */

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  const scheduleIdle = (lead = 0) => {
    clearIdle();
    if (idleHints.current >= MAX_IDLE_HINTS) return;
    idleTimer.current = window.setTimeout(onIdle, lead + HINT_WAIT_MS);
  };

  /** 처음엔 할 일을 다시 알려 주고, 또 가만히 있으면 빈자리를 같이 센다 */
  function onIdle() {
    idleTimer.current = null;
    if (phaseRef.current !== "pick") return;
    if (guard.lockedRef.current) {
      scheduleIdle();
      return;
    }
    idleHints.current += 1;
    // 조작 방법만 알려 줄 때는 어려움으로 기록하지 않는다.
    if (idleHints.current >= MAX_IDLE_HINTS && !roundRef.current.help &&
        pickedRef.current.length !== roundRef.current.open.length) {
      countSeats();
      return;
    }
    // 아직 아무도 안 골랐으면 부탁을 다시, 골랐으면 "다 골랐으면 출발 버튼을 눌러 줘"
    const line = pickedRef.current.length === 0 ? askOf(roundRef.current) : P.busPressGo;
    if (pickedRef.current.length > 0) setNudge(true);
    const ms = speakDuration(line);
    speak(line);
    scheduleIdle(ms);
  }

  // 승차 뒤에는 출발을 또 권하지 않는다. 안내 중에도 바로 손으로 마무리할 수 있다.
  const stillWaiting = phase === "wait" ? leaving.length - need : 0;
  useEffect(() => {
    if (phase !== "fill" && phase !== "wait") return;
    const timer = window.setTimeout(() => {
      if (phaseRef.current === phase) speak(phase === "fill" ? P.busMore : P.busReturn);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [phase, stillWaiting, seated]);

  /* ---------- 라운드 ---------- */

  // 버스(기차)가 들어와서 선다 → "빵빵! 버스가 왔어요! 빈자리에 딱 맞게 친구를 골라 줘!"
  // 부탁은 놀이에 들어와 처음 한 번만 하고, 다음 판부터는 "빵빵! 버스가 왔어요!" 만 (말풍선 글은 그대로).
  // 먼저 탄 친구가 있는 부탁("남은 자리만큼 태워 줘!")도 그런 판이 처음 나올 때 한 번.
  // (도움 단계도 말은 같고, 대신 빈자리와 태울 친구를 노랗게 비춘다)
  useEffect(() => {
    report.start(round.plan.guided, round.open.length);
    const arrive = P.busArrive(kind);
    const ask = askOf(round);
    // 같이 하는 판은 부탁을 늘 같이 한다
    const sayAsk = round.plan.guided || !asked.current.has(ask);
    const counts = Array.from({ length: riders.length }, (_, i) => P.count(i + 1));
    prefetchSpeech([
      arrive,
      ask,
      ...counts,
      P.busFit(need),
      said("vehicle", P.busGo(kind)),
      P.busPickFirst,
      P.busMore,
      P.busFull,
      P.busReturn,
      ...Array.from({ length: need - 1 }, (_, i) => P.busRoom(i + 1)),
      ...Array.from({ length: riders.length - need }, (_, i) => P.busWait(kind, i + 1)),
      P.busPressGo,
      P.busCountSeats,
      P.busSameFriends,
    ]);
    setDrive("in");
    setMoving(true);
    after(ARRIVE_MS - 400, () => (kind === "bus" ? playHorn() : playWhistle()));
    // 부탁을 할지는 버스가 설 때 정한다 (말하기 전에 놀이를 나가면 다음에 다시 한다)
    guard.lock(ARRIVE_MS + speakDuration(sayAsk ? [arrive, ask] : [arrive]));
    after(ARRIVE_MS, () => {
      const intro = sayAsk ? [arrive, ask] : [arrive];
      asked.current.add(ask);
      const ms = speakDuration(intro);
      guard.lock(ms);
      setMoving(false);
      setPhase("pick");
      speak(intro, { interrupt: false });
      scheduleIdle(ms);
    });
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    pickedRef.current = [];
    waiting.current.clear();
    idleHints.current = 0;
    guard.resetRound();
    setPicked([]);
    setSeated(0);
    setLeaving([]);
    setGlow(0);
    setNudge(false);
    setBanner(false);
    setPhase("arrive");
    setRound((r) => newRound(r.id + 1));
  };

  /* ---------- 친구 고르기 ---------- */

  const tapRider = (rid: number, i: number, el: HTMLElement) => {
    if (rid !== roundRef.current.id) return;
    if (phaseRef.current === "fill") {
      const cur = pickedRef.current;
      if (cur.includes(i) || cur.length >= roundRef.current.open.length) return;
      const next = [...cur, i];
      pickedRef.current = next;
      setPicked(next);
      fx.haptic(12);
      board(cur.length);
      return;
    }
    if (phaseRef.current !== "pick") {
      guard.noteIgnored();
      return;
    }
    // 같이 하는 판: 아직 안 고른 노란 친구만 받는다 (다른 친구·고른 친구는 눌러도 아무 일 없다)
    const r0 = roundRef.current;
    if (r0.plan.guided && (!r0.guide.includes(i) || pickedRef.current.includes(i))) return;
    if (!guard.accept()) return;
    const cur = pickedRef.current;
    const on = !cur.includes(i);
    const next = on ? [...cur, i] : cur.filter((x) => x !== i);
    pickedRef.current = next;
    setPicked(next);
    setNudge(false);
    fx.haptic(12);
    if (on) {
      playPop(next.length);
      fx.burstAt(el, "sparkle", { count: 5 });
    } else {
      playTap();
    }
    // 고를 때마다 고른 친구 수를 센다 (내려놓으면 남은 수를 다시)
    if (next.length > 0) speak(P.count(next.length), { rate: 0.85, pitch: 1.2 });
    scheduleIdle();
  };

  /** 버스를 누르면 부탁을 다시 들려준다 */
  const tapBus = () => {
    if (phaseRef.current === "fill") {
      speak([P.busRoom(need - seated), P.busMore]);
      return;
    }
    if (phaseRef.current === "wait") {
      speak([P.busWait(kind, waiting.current.size), P.busReturn]);
      return;
    }
    if (phaseRef.current !== "pick" || guard.lockedRef.current) return;
    const ask = askOf(roundRef.current);
    const ms = speakDuration(ask);
    guard.lock(ms);
    flashBus("talk", ms);
    speak(ask);
    scheduleIdle(ms);
  };

  /** 빈자리를 하나씩 빛내며 같이 센다 → "친구도 똑같이 골라 줘!" */
  function countSeats() {
    report.idle();
    clearIdle();
    setPhase("hint");
    setGlow(0);
    const r = roundRef.current;
    const intro = P.busCountSeats;
    const introMs = speakDuration(intro);
    // 먼저 탄 친구 자리는 빼고 빈자리만 센다
    const n = r.open.length;
    const step = countStepMs(n);
    const endMs = introMs + n * step + 200;
    const total = endMs + speakDuration(P.busSameFriends);
    guard.lock(total);
    speak(intro);
    for (let k = 0; k < n; k++) {
      after(introMs + k * step, () => {
        setGlow(k + 1);
        playPop(k + 1);
        speak(P.count(k + 1), { rate: 0.85, pitch: 1.2 });
      });
    }
    after(endMs, () => speak(P.busSameFriends, { interrupt: false }));
    after(total, () => {
      if (phaseRef.current !== "hint") return;
      setPhase("pick");
      scheduleIdle();
    });
    after(total + 2500, () => setGlow(0));
  }

  /* ---------- 출발 ---------- */

  /** 마지막 한 명이 실제로 앉거나 정류장으로 돌아온 뒤 한 번만 축하한다. */
  function finish() {
    const r = roundRef.current;
    setPhase("cheer");
    const fit = P.busFit(r.open.length);
    speak(fit, { interrupt: false });
    flashBus("cheer", 2400);
    flashChick("cheer", 2400);
    fx.burstAt(document.querySelector("[data-bus-vehicle]"), "stars", { count: 14 });
    fx.haptic([10, 40, 10]);
    setPraise(randomPraise());
    after(SEATED_LOOK_MS, () => setBanner(true));
    const goAt = Math.max(SEATED_LOOK_MS + 2200, speakDuration(fit) + 200);
    after(goAt, () => {
      setBanner(false);
      setPhase("go");
      setDrive("out");
      setMoving(true);
      if (r.kind === "bus") playHorn();
      else playWhistle();
      speak(said("vehicle", P.busGo(r.kind)), { interrupt: false });
      // onWin이 스티커나 다음 놀이를 위해 타이머를 멈추기 전에 출발시킨다.
      report.win();
      onWin();
    });
    after(goAt + DEPART_MS + 300, nextRound);
  }

  function backAtStop(i: number) {
    if (phaseRef.current !== "wait" || !waiting.current.delete(i)) return;
    setLeaving((list) => list.filter((id) => id !== i));
    fx.burstAt(document.querySelector(`[data-bus-rider="${roundRef.current.id}-${i}"]`), "hearts", { count: 4 });
    if (!waiting.current.size) finish();
  }

  /** 처음 출발할 때는 처음부터, 추가 승차 때는 아직 비어 있는 첫 자리부터 태운다. */
  function board(start: number) {
    setPhase("board");
    setGlow(0);
    stopSpeaking();
    const r = roundRef.current;
    const order = pickedRef.current;
    const capacity = r.open.length;
    const end = Math.min(order.length, capacity);
    const step = countStepMs(capacity);

    function compare() {
      if (order.length < capacity) {
        setPhase("fill");
        flashChick("surprised", 900);
        speak([P.busRoom(capacity - end), P.busMore], { interrupt: false });
      } else if (order.length > capacity) {
        waiting.current = new Set(order.slice(capacity));
        setLeaving(order);
        setPhase("wait");
        flashBus("surprised", 1200);
        speak([P.busFull, P.busWait(r.kind, waiting.current.size)], { interrupt: false });
      } else {
        finish();
      }
    }

    function takeSeat(k: number) {
      const ri = order[k];
      const from = centerOf(document.querySelector(`[data-bus-rider="${r.id}-${ri}"]`));
      // 미리 탄 승객은 건너뛰고 창문 줄 아래를 거쳐서 해당 빈자리로 올라온다.
      const seatEl = document.querySelector<HTMLElement>(`[data-bus-seat="${r.id}-${r.open[k]}"]`);
      const seatBox = seatEl?.getBoundingClientRect();
      const rowBottom = Math.max(0, ...Array.from(
        document.querySelectorAll(`[data-bus-seat^="${r.id}-"]`), (el) => el.getBoundingClientRect().bottom,
      ));
      setLeaving((list) => [...list, ri]);
      let done = false;
      const land = () => {
        if (done || r.id !== roundRef.current.id || phaseRef.current !== "board") return;
        done = true;
        setSeated(k + 1);
        playPop(k + 1);
        fx.haptic(10);
        if (seatEl) fx.burstAt(seatEl, "sparkle", { count: 5 });
        speak(P.count(k + 1), { rate: 0.85, pitch: 1.2 });
        // 실제 착석을 기준으로 다음 동작을 시작해 느린 기기에서도 순서가 뒤집히지 않는다.
        if (k + 1 < end) after(step - BOARD_FLY_S * 1000, () => takeSeat(k + 1));
        else after(order.length === capacity ? 420 : 150, compare);
      };
      if (!from || !seatBox) {
        land();
        return;
      }
      fx.fly({
        from,
        to: { x: seatBox.left + seatBox.width / 2, y: rowBottom + seatBox.height * 0.5 },
        emoji: r.riders[ri].emoji,
        size: seatBox.width * 0.75,
        arc: 24,
        duration: BOARD_FLY_S,
        essential: true,
        onArrive: land,
      });
      after(BOARD_FLY_S * 1000 + 500, land);
    }

    if (start === 0) after(200, () => takeSeat(start));
    else takeSeat(start);
  }

  const handleGo = () => {
    if (phaseRef.current !== "pick" || guard.lockedRef.current) return;
    // 같이 하는 판: 딱 맞게 골랐을 때만 출발한다 (아니면 눌러도 아무 일 없다)
    if (roundRef.current.plan.guided && pickedRef.current.length !== roundRef.current.open.length) return;
    const now = performance.now();
    if (now - lastGo.current < GO_GAP_MS) return;
    lastGo.current = now;
    clearIdle();
    setNudge(false);
    const n = pickedRef.current.length;
    if (n === 0) {
      speak(P.busPickFirst);
      scheduleIdle(speakDuration(P.busPickFirst));
      return;
    }
    if (n !== roundRef.current.open.length) {
      report.wrong(n);
      report.miss();
    }
    playDing();
    board(0);
  };

  /* ---------- 화면 ---------- */

  const [colRef, col] = useBox<HTMLDivElement>();
  const [roadRef, road] = useBox<HTMLDivElement>();
  const [standRef, stand] = useBox<HTMLDivElement>();

  const shape = kind === "bus" ? busShape(seats, busMood) : trainShape(seats, busMood);
  // 좁은 화면에선 차 바로 아래, 가로 화면에선 차 오른쪽에 줄을 세운다.
  const extra = phase === "wait" ? picked.slice(need) : [];
  const spacing = 8;
  // 6단계에는 한 자리에 열 명을 고를 수도 있다. 좁은 화면에서는 최대 아홉 명을 두 줄로 나눈다.
  const beside = road.w >= 270 && road.w > road.h * 1.6;
  const available = beside ? road.w - Math.min(215, road.w * 0.2) : road.w;
  const rows = extra.length * (40 + spacing) > available ? 2 : 1;
  const columns = Math.max(1, Math.ceil(extra.length / rows));
  const waitPx = Math.max(40, Math.floor(Math.min(82, road.h * 0.32, available / columns - spacing)));
  const lineWidth = columns * (waitPx + spacing) - spacing;
  const side = extra.length && beside ? lineWidth + 12 : 0;
  const below = extra.length && !beside ? rows * (waitPx + spacing) : 0;
  // 자리 한 칸이 MAX_SEAT_PX 를 넘지 않게 (빈자리가 적은 버스가 화면을 다 덮지 않도록)
  const k = Math.max(0, Math.min(((road.w - side) * 0.94) / shape.w,
    ((road.h - below) * 0.82) / shape.h, MAX_SEAT_PX / SEAT));
  const vw = shape.w * k;
  const vh = shape.h * k;
  const seatPx = SEAT * k;
  const off = road.w / 2 + vw / 2 + 40;
  const lineLeft = beside ? (road.w + vw - side) / 2 + 12
    : Math.min(road.w - lineWidth - 4, (road.w - lineWidth) / 2 + vw * 0.24);

  // 정류장 친구 크기: 한 줄과 두 줄 중 친구가 더 크게 보이는 쪽 (두 줄은 꽤 커질 때만)
  const n = riders.length;
  const gap = 10;
  const sizeFor = (rows: number) => {
    const perRow = Math.ceil(n / rows);
    const byW = (stand.w - (perRow - 1) * gap) / perRow;
    const byH = col.h * (rows === 1 ? 0.15 : 0.095);
    return Math.floor(Math.max(40, Math.min(byW, byH, 96)));
  };
  const riderPx = Math.max(sizeFor(1), sizeFor(2) > sizeFor(1) * 1.15 ? sizeFor(2) : 0);

  const bubble: ReactNode =
    phase === "wait" ? (
      P.busWait(kind, stillWaiting)
    ) : phase === "fill" ? (
      P.busRoom(need - seated)
    ) : phase === "hint" ? (
      "빈자리를 같이 세어 봐요"
    ) : phase === "board" ? (
      "한 명씩 타 볼까?"
    ) : phase === "cheer" || phase === "go" ? (
      <span>
        딱 맞아요! <Glyph emoji="🎉" />
      </span>
    ) : (
      "빈자리에 딱 맞게 태워 줘!"
    );

  const hintText =
    phase === "fill" ? (
      <span className="text-sky-900">정류장에서 친구를 더 태워 줘!</span>
    ) : phase === "wait" ? (
      <span className="text-sky-900">{P.busReturn}</span>
    ) : phase === "cheer" ? (
      "모두 자리에 앉았어요!"
    ) : phase === "board" ? (
      "친구들이 타요"
    ) : phase === "go" ? (
      <span>
        출발! <Glyph emoji="🎉" />
      </span>
    ) : locked || phase === "arrive" || phase === "hint" ? (
      <ListenChip />
    ) : picked.length === 0 ? (
      round.help ? "노란 친구를 눌러요" : "탈 친구를 눌러요"
    ) : (
      "다 골랐으면 출발!"
    );

  const showGo = phase === "pick" || phase === "hint";
  // 도움 단계: 빈자리와 빈자리만큼의 친구를 노랗게 비추고, 다 고르면 출발 버튼도 노랗게
  const helpOn = round.help && (phase === "arrive" || phase === "pick");
  const goGlow = helpOn && phase === "pick" && picked.length === need;
  const guides = phase === "fill"
    ? riders.map((_, i) => i).filter((i) => !picked.includes(i)).slice(0, 1)
    : helpOn ? round.guide.filter((i) => !picked.includes(i)).slice(0, Math.max(0, need - picked.length)) : [];

  return (
    <GameFrame scene="station" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="딱 맞게 태워요" emoji="🚌" />

      <div
        ref={colRef}
        data-bus-phase={phase}
        className="relative z-10 flex min-h-0 flex-1 flex-col items-center px-3 pb-3 pt-1 sm:px-4 short:pb-1.5 short:pt-0"
      >
        {/* 고른 친구를 실제로 태워 본 뒤에만 차이를 알려 준다. */}
        <div className="flex shrink-0 items-center justify-center gap-3 short:gap-2">
          <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
          <SpeechBubble
            tail="left"
            className="break-keep text-center text-xl sm:text-2xl short:px-4 short:py-1 short:text-base"
          >
            {bubble}
          </SpeechBubble>
        </div>

        {/* 길: 버스·기차가 들어와서 선다 */}
        <div ref={roadRef} className="relative mt-1 min-h-[90px] w-full flex-1 short:min-h-[70px]">
          <div className="absolute inset-x-[-1rem] h-[16%] max-h-10 min-h-4 bg-slate-400/90 shadow-inner motion-safe:transition-[bottom] motion-safe:duration-300" style={{ bottom: below }}>
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-4 border-dashed border-white/80" />
          </div>
          {k > 0 ? (
            <motion.div
              key={round.id}
              className="absolute left-1/2 motion-safe:transition-[bottom,margin-left] motion-safe:duration-300"
              style={{ width: vw, height: vh, marginLeft: -(vw + side) / 2, bottom: below + (road.h - below) * 0.07 }}
              initial={{ x: -off }}
              animate={{ x: drive === "out" ? off : 0 }}
              transition={
                drive === "out"
                  ? { duration: DEPART_MS / 1000, ease: "easeIn" }
                  : { duration: ARRIVE_MS / 1000, ease: "easeOut" }
              }
            >
              <motion.button
                type="button"
                data-bus-vehicle
                onPointerDown={tapBus}
                aria-label={kind === "bus" ? "버스" : "기차"}
                className="relative block h-full w-full"
                animate={moving ? { y: [0, -3, 0] } : { y: 0 }}
                transition={moving ? { duration: 0.3, repeat: Infinity } : { duration: 0.2 }}
              >
                <svg viewBox={`0 0 ${shape.w} ${shape.h}`} className="block h-full w-full overflow-visible" aria-hidden>
                  {shape.body}
                </svg>
                {/* 자리: 먼저 탄 친구 · 빛나는 빈자리(같이 세기 · 도움 단계) · 태운 친구 */}
                {shape.seats.map((s, i) => {
                  const takenAt = round.taken.indexOf(i);
                  // 몇 번째 빈자리인지 (먼저 탄 친구 자리면 -1)
                  const openAt = round.open.indexOf(i);
                  const rider =
                    takenAt >= 0
                      ? round.passengers[takenAt]
                      : openAt >= 0 && openAt < seated
                        ? riders[picked[openAt]]
                        : null;
                  const lit = openAt >= seated && (openAt < glow || helpOn || phase === "fill");
                  const pulse = phase === "fill" || openAt === glow - 1;
                  return (
                    <div
                      key={i}
                      data-bus-seat={`${round.id}-${i}`}
                      data-occupant={rider?.name}
                      className="pointer-events-none absolute overflow-hidden"
                      style={{
                        left: s.x * k,
                        top: s.y * k,
                        width: seatPx,
                        height: seatPx,
                        borderRadius: 12 * k,
                      }}
                    >
                      {lit ? (
                        <motion.div
                          className="absolute inset-0 bg-yellow-300/60"
                          style={{ borderRadius: 12 * k, boxShadow: "inset 0 0 0 4px #facc15" }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: pulse ? [0.4, 1, 0.4] : 0.8 }}
                          transition={pulse ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
                        />
                      ) : null}
                      {rider ? (
                        <motion.span
                          className="absolute left-1/2 leading-none"
                          style={{ bottom: -seatPx * 0.16, fontSize: seatPx * 0.88, x: "-50%" }}
                          // 먼저 탄 친구는 처음부터 앉아 있고, 태운 친구는 창문 아래에서 쏙 올라온다
                          initial={takenAt >= 0 ? false : { y: seatPx * 0.4 }}
                          animate={{ y: 0 }}
                          transition={{ type: "spring", stiffness: 400, damping: 18 }}
                        >
                          <Glyph emoji={rider.emoji} mood={phase === "go" ? "cheer" : "happy"} />
                        </motion.span>
                      ) : null}
                    </div>
                  );
                })}
              </motion.button>
            </motion.div>
          ) : null}
          {extra.length > 0 && (
            <div className="absolute flex flex-wrap justify-center" style={{ left: lineLeft, bottom: beside ? "7%" : 0, gap: spacing, width: lineWidth }}>
              {extra.map((i, index) => (
                <div key={i} style={{ width: waitPx, height: waitPx }}>
                  {leaving.includes(i) && (
                    <WaitingFriend rider={riders[i]} origin={`${round.id}-${i}`} index={index}
                      size={waitPx} onBack={() => backAtStop(i)} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 안내 */}
        <div className="flex h-11 shrink-0 items-center text-xl text-slate-500 sm:text-2xl short:h-8 short:text-base">
          {hintText}
        </div>

        {/* 정류장 + 출발 버튼 (세로가 짧은 화면에서는 나란히 놓아 버스 자리를 넓힌다) */}
        <div className="flex w-full max-w-3xl shrink-0 flex-col items-center short:max-w-none short:flex-row short:items-end short:gap-3">
          {/* 정류장: 기다리는 친구들 */}
          <div className="relative mt-3 w-full rounded-[2rem] border-4 border-white bg-amber-50/90 px-3 pb-2 pt-5 shadow-xl short:mt-2 short:min-w-0 short:flex-1 short:rounded-2xl short:pt-3">
            <div className="absolute -top-5 left-3 flex items-center gap-1 rounded-2xl border-4 border-white bg-white px-3 text-lg text-slate-600 shadow short:-top-4 short:px-2 short:text-sm">
              <Glyph emoji="🚌" className="text-xl short:text-base" /> 정류장
            </div>
            {/* 고른 친구가 위로 떠도 이름표에 닿지 않게 */}
            <div style={{ height: Math.round(riderPx * 0.2) }} />
            <div
              ref={standRef}
              className="flex flex-wrap items-end justify-center"
              style={{ gap, rowGap: gap + riderPx * 0.2 }}
            >
              {riders.map((r, i) => {
                const gone = leaving.includes(i);
                const back = !gone && picked.indexOf(i) >= need &&
                  (phase === "wait" || phase === "cheer" || phase === "go");
                const on = !gone && !back && picked.includes(i);
                const guided = guides.includes(i);
                return (
                  <motion.button
                    key={`${round.id}-${i}`}
                    type="button"
                    data-bus-rider={`${round.id}-${i}`}
                    disabled={gone || (phase !== "pick" && phase !== "fill") || locked}
                    aria-hidden={gone}
                    onPointerDown={(e) => tapRider(round.id, i, e.currentTarget)}
                    aria-label={on ? `${r.name} (골랐어요)` : r.name}
                    aria-pressed={on}
                    className="relative flex shrink-0 items-center justify-center"
                    style={{ width: riderPx, height: riderPx, visibility: gone ? "hidden" : "visible" }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{
                      scale: on ? 1.08 : 1,
                      opacity: 1,
                      y: on ? -riderPx * 0.2 : 0,
                    }}
                    transition={{ type: "spring", stiffness: 420, damping: 20, delay: phase === "arrive" ? 0.06 * i : 0 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {/* 도움 단계: 태울 친구 둘레에 노란 빛이 두근두근 (누르라는 뜻) */}
                    {guided ? (
                      <motion.span
                        className="pointer-events-none absolute rounded-full bg-yellow-300"
                        style={{ inset: -riderPx * 0.07 }}
                        animate={{ scale: [1, 1.08, 1], opacity: [0.9, 0.45, 0.9] }}
                        transition={{ duration: 1.1, repeat: Infinity }}
                      />
                    ) : null}
                    {/* 고른 친구는 발판이 노랗게 칠해진다 */}
                    <span
                      className="absolute inset-0 rounded-full border-4 transition-colors duration-200"
                      style={
                        on
                          ? { background: "#fde68a", borderColor: "#f59e0b", boxShadow: "0 0 0 4px rgba(253,230,138,0.7)" }
                          : guided
                            ? { background: "#fef9c3", borderColor: "#facc15" }
                            : { background: "rgba(255,255,255,0.8)", borderColor: "#ffffff" }
                      }
                    />
                    <Glyph
                      emoji={r.emoji}
                      mood={phase === "wait" || phase === "cheer" || phase === "go" ? "cheer" : on ? "happy" : "idle"}
                      className="relative drop-shadow"
                      style={{ fontSize: riderPx * 0.7 }}
                    />
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="relative mt-2 shrink-0 short:mb-1 short:mt-0">
            {/* 도움 단계: 빈자리만큼 다 골랐으면 출발 버튼 둘레에 노란 빛 */}
            {goGlow ? (
              <motion.span
                className="pointer-events-none absolute -inset-2 rounded-full bg-yellow-300"
                animate={{ scale: [1, 1.08, 1], opacity: [0.9, 0.45, 0.9] }}
                transition={{ duration: 1.1, repeat: Infinity }}
              />
            ) : null}
            <motion.button
              type="button"
              animate={(nudge || goGlow) && phase === "pick" ? { scale: [1, 1.08, 1] } : { scale: 1 }}
              transition={nudge || goGlow ? { duration: 1, repeat: Infinity } : { duration: 0.2 }}
              whileTap={{ scale: 0.93 }}
              onPointerDown={handleGo}
              disabled={phase !== "pick" || locked}
              className={`pressable relative flex items-center gap-2 rounded-full border-4 border-white bg-green-500 px-8 py-2 text-2xl text-white shadow-[0_6px_0_0_rgba(0,0,0,0.15)] transition-opacity sm:text-3xl short:px-5 short:py-1.5 short:text-xl ${
                showGo ? (locked || picked.length === 0 ? "opacity-60" : "") : "invisible"
              }`}
            >
              <Glyph emoji={kind === "bus" ? "🚌" : "🚂"} className="text-[1.1em]" /> 출발!
            </motion.button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {banner ? (
          <WinBanner
            emoji={kind === "bus" ? "🚌" : "🚂"}
            n={need}
            label={`친구 ${counterPhrase(need, "명")}`}
            praise={praise}
          />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
