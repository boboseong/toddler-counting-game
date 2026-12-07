import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { saidBy } from "../lib/voices";
import { playPop, playSad, playShutter, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P } from "../lib/phrases";
import { HINT_WAIT_MS, counterPhrase, photoLevel, randomShortPraise, shuffle } from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, ListenChip, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import type { Mood } from "../art/types";
import { Glyph } from "../art/Glyph";
import {
  CameraArt,
  FRIEND_EAR_ROOM,
  FRIEND_FOOT_GAP,
  FRIEND_W,
  PHOTO_FRIENDS,
  TallFriendArt,
  friendBoxH,
  friendHeight,
  friendMouthH,
  type PhotoFriend,
} from "../art/photo";
import { fx } from "../fx/bus";

/*
 * 단체 사진 찰칵.
 * 키가 서로 다른 친구들이 아래에 나란히 기다린다. 친구를 톡 누르면 사진 찍는 자리에 앞에서부터 차례로 선다
 * (먼저 누른 친구가 맨 앞, 다음 친구는 그 뒤). 키 작은 친구부터 세워야 뒤 친구의 얼굴이 앞 친구 머리 위로 보인다.
 * - 모두 보이게 섰으면: 찰칵! 플래시가 번쩍 하고 사진이 나온다.
 * - 키 큰 친구 뒤에 작은 친구를 세우면: 얼굴이 가려진 친구가 폴짝폴짝 뛰며 "안 보여요!" 하고,
 *   가려진 친구와 그 앞을 가린 친구들이 기다리는 자리로 돌아온다 (잘 선 친구들은 그대로).
 * 같이 하는 판(어려워한 다음 판)은 처음부터 지금 세울 친구(남은 친구 중 가장 작은 친구)가 빛나고,
 * 다른 친구는 눌러도 아무 일 없다. 단계 기록에는 넣지 않는다.
 * 길이는 친구 그림의 단위(art/photo.tsx: 머리 지름 56)로 셈하고, 화면 크기에 맞춘 배율 u(px)를 곱해 놓는다.
 */

/** 줄에 선 친구 한 명 */
interface Member {
  /** 키 순서 (0 이 가장 작다). 이 판에서의 이름표로도 쓴다 */
  id: number;
  friend: PhotoFriend;
  /** 가장 작은 친구보다 얼마나 더 큰지 (그림 단위) */
  tall: number;
  /** 기다리는 자리 (왼쪽부터 0) */
  slot: number;
}

interface Round {
  id: number;
  members: Member[];
  /** 뒷줄이 앞줄보다 화면에서 이만큼 위에 선다 (뒤로 갈수록 조금씩 높아지는 언덕) */
  rowGap: number;
  tallMax: number;
  plan: RoundPlan;
}

type Phase = "play" | "oops" | "snap";

/** 가려진 친구와 그 앞을 가린 친구들 */
interface Oops {
  hidden: number;
  blockers: number[];
  /** 자리에 도착해서 폴짝폴짝 뛰는 중 */
  hop: boolean;
}

/** 아무것도 안 하고 HINT_WAIT_MS 가 지나면 다시 알려 준다 (한 라운드에 이만큼까지) */
const MAX_HINTS = 2;
/** 사진을 찍고 다음 판으로 넘어가기 전에 사진을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;
/** 친구가 자리로 걸어가는 데 걸리는 시간 */
const MOVE_MS = 600;
/** 가려진 친구의 머리가 앞 친구 머리 위로 이만큼은 삐죽 보인다 (누가 숨었는지 알 수 있게. 눈은 안 보인다) */
const PEEK = 12;
/** 줄 사이 높이의 한계 (키 차이가 커도 줄이 너무 벌어지지 않게) */
const ROW_GAP_MAX = 40;

/* ---------- 화면 배치 (그림 단위) ---------- */

/** 사진 찍는 자리의 폭 */
const STAGE_W = 176;
/** 맨 앞줄 발밑 · 맨 뒷줄 머리 위 여유 */
const FLOOR_PAD = 16;
const TOP_PAD = 8;
/** 기다리는 줄: 친구 사이 간격의 범위, 발밑 여유 */
const PITCH_MIN = 70;
const PITCH_MAX = 100;
const WAIT_PAD = 6;
/** 사진 찍는 자리와 기다리는 줄 사이 (세로로 놓을 때 · 옆으로 놓을 때) */
const GAP_Y = 14;
const GAP_X = 26;
/** 그림을 너무 크게 키우지 않는다 */
const U_MAX = 2.1;

interface Layout {
  /** 그림 단위 하나의 px */
  u: number;
  /** 사진 찍는 자리 (px) */
  stage: { x: number; y: number; w: number; h: number };
  /** 맨 앞줄 발바닥 · 기다리는 줄 발바닥의 y (px) */
  stageGround: number;
  waitGround: number;
  /** 기다리는 줄에서 slot 번째 친구의 가운데 x (px) */
  waitCx: (slot: number) => number;
  /** 기다리는 친구 한 칸의 폭 (px) */
  cell: number;
}

function layoutFor(w: number, h: number, n: number, tallMax: number, rowGap: number): Layout | null {
  if (w < 40 || h < 40) return null;
  const tallest = friendHeight(tallMax) + FRIEND_EAR_ROOM;
  const stageH = (n - 1) * rowGap + tallest + FLOOR_PAD + TOP_PAD;
  const waitH = tallest + WAIT_PAD;
  // 옆으로 긴 화면이면 왼쪽에 사진 자리 · 오른쪽에 기다리는 줄, 아니면 위아래로
  const side = w > h * 1.3;
  if (side) {
    const u = Math.min(U_MAX, h / Math.max(stageH, waitH), w / (STAGE_W + GAP_X + n * PITCH_MIN));
    const pitch = Math.min(PITCH_MAX, (w / u - STAGE_W - GAP_X) / n);
    const left = (w - (STAGE_W + GAP_X + n * pitch) * u) / 2;
    const top = (h - stageH * u) / 2;
    const ground = top + (stageH - FLOOR_PAD) * u;
    return {
      u,
      stage: { x: left, y: top, w: STAGE_W * u, h: stageH * u },
      stageGround: ground,
      waitGround: ground,
      waitCx: (slot) => left + (STAGE_W + GAP_X + (slot + 0.5) * pitch) * u,
      cell: pitch * u,
    };
  }
  const u = Math.min(U_MAX, h / (stageH + GAP_Y + waitH), w / (n * PITCH_MIN), w / (STAGE_W + 16));
  const pitch = Math.min(PITCH_MAX, w / u / n);
  const top = (h - (stageH + GAP_Y + waitH) * u) / 2;
  return {
    u,
    stage: { x: (w - STAGE_W * u) / 2, y: top, w: STAGE_W * u, h: stageH * u },
    stageGround: top + (stageH - FLOOR_PAD) * u,
    waitGround: top + (stageH + GAP_Y + waitH - WAIT_PAD) * u,
    waitCx: (slot) => w / 2 + (slot - (n - 1) / 2) * pitch * u,
    cell: pitch * u,
  };
}

/** 가려진 친구가 뛰어야 하는 높이 (그림 단위): 입까지 앞 친구 머리 위로 올라온다 */
function hopRise(hidden: Member, blocker: Member, rowGap: number): number {
  return friendHeight(blocker.tall) - (friendMouthH(hidden.tall) + rowGap) + 8;
}

/* ---------- 사진 찍는 자리 배경 ---------- */

/**
 * 하늘빛 배경 막 · 뒤로 갈수록 높아지는 풀밭 언덕 · 줄마다 설 자리. 사진으로 뽑을 때도 같이 쓴다.
 * 설 자리는 아직 아무도 서지 않았을 때만 보여 준다 (친구가 서면 뒤의 자리가 머리 위로 삐져나와 어수선하다)
 */
function Backdrop({ u, rows, rowGap, spots }: { u: number; rows: number; rowGap: number; spots: boolean }) {
  const hill = ((rows - 1) * rowGap + FLOOR_PAD + 34) * u;
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[inherit] bg-gradient-to-b from-sky-200 via-sky-100 to-amber-50">
      {/* 깃발 줄 */}
      <svg className="absolute left-0 top-0 w-full" viewBox="0 0 150 22" preserveAspectRatio="none" style={{ height: 22 * u }} aria-hidden>
        <path d="M0 3 Q75 13 150 3" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
        {["#f87171", "#fbbf24", "#4ade80", "#60a5fa", "#f472b6", "#a78bfa", "#fb923c"].map((c, i) => {
          const x = 12 + i * 21;
          const y = 3 + 10 * (1 - Math.pow((x - 75) / 75, 2)) * 0.98;
          return <path key={i} d={`M${x - 6} ${y - 0.5} L${x + 6} ${y - 0.5} L${x} ${y + 11} Z`} fill={c} />;
        })}
      </svg>
      {/* 풀밭 언덕 */}
      <div
        className="absolute bottom-0 left-[-12%] w-[124%] rounded-t-[50%] bg-gradient-to-b from-lime-200 to-lime-300"
        style={{ height: hill }}
      />
      {/* 설 자리 (앞에서부터 언덕 위로) */}
      {Array.from({ length: rows }, (_, k) => (
        <div
          key={k}
          className="absolute left-1/2 rounded-[50%] border-2 border-dashed border-white/90 bg-white/35 transition-opacity duration-300"
          style={{
            width: 58 * u,
            height: 13 * u,
            marginLeft: -29 * u,
            bottom: (FLOOR_PAD + k * rowGap - 6.5) * u,
            opacity: spots ? 1 : 0,
          }}
        />
      ))}
    </div>
  );
}

/** 찍힌 사진: 줄 선 친구들을 작게 다시 그린 즉석 사진 */
function PhotoPrint({ round, u }: { round: Round; u: number }) {
  const n = round.members.length;
  const w = STAGE_W * u;
  const h = ((n - 1) * round.rowGap + friendHeight(round.tallMax) + FRIEND_EAR_ROOM + FLOOR_PAD + TOP_PAD) * u;
  return (
    <div
      className="relative rounded-lg bg-white shadow-xl"
      style={{ padding: `${7 * u}px ${7 * u}px ${22 * u}px`, transform: "rotate(-3deg)" }}
    >
      <div className="relative overflow-hidden rounded" style={{ width: w, height: h }}>
        <Backdrop u={u} rows={n} rowGap={round.rowGap} spots={false} />
        {round.members.map((m) => (
          <div
            key={m.id}
            className="absolute"
            style={{
              left: (w - FRIEND_W * u) / 2,
              width: FRIEND_W * u,
              height: friendBoxH(m.tall) * u,
              bottom: (FLOOR_PAD + m.id * round.rowGap - FRIEND_FOOT_GAP) * u,
              zIndex: n - m.id,
            }}
          >
            <TallFriendArt spec={m.friend.spec} tall={m.tall} mood="happy" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PhotoGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  /** 바로 앞 판에 온 친구들 (이어서 또 오지 않게) */
  const prev = useRef<number[]>([]);
  const levelRef = useRef(level);
  levelRef.current = level;

  const newRound = (id: number): Round => {
    const lv = photoLevel(levelRef.current);
    const n = lv.friends;
    // 바로 앞 판에 오지 않은 친구를 먼저 뽑고, 몸집 순서(PHOTO_FRIENDS 의 순서)대로 키를 정한다
    const all = shuffle(PHOTO_FRIENDS.map((_, i) => i));
    const picked = [...all.filter((i) => !prev.current.includes(i)), ...all.filter((i) => prev.current.includes(i))]
      .slice(0, n)
      .sort((a, b) => a - b);
    prev.current = picked;
    // 기다리는 자리는 섞는다. 왼쪽부터 키 순서대로 놓이면 견줄 것이 없으니 그런 배치는 피한다
    let slots = shuffle(Array.from({ length: n }, (_, i) => i));
    for (let t = 0; t < 8 && slots.every((s, i) => s === i); t++) slots = shuffle(slots);
    return {
      id,
      members: picked.map((fi, k) => ({ id: k, friend: PHOTO_FRIENDS[fi], tall: k * lv.step, slot: slots[k] })),
      rowGap: Math.min(lv.step + PEEK, ROW_GAP_MAX),
      tallMax: (n - 1) * lv.step,
      plan: planRef.current(),
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  /** 사진 자리에 선 친구들 (앞에서부터) */
  const [line, setLineState] = useState<number[]>([]);
  const [phase, setPhaseState] = useState<Phase>("play");
  const [oops, setOops] = useState<Oops | null>(null);
  /** 두 번 가려졌거나 한참 가만히 있어서, 지금 세울 친구(남은 친구 중 가장 작은 친구)가 빛난다 */
  const [glow, setGlow] = useState(false);
  /** 플래시 (찍을 때마다 올라간다) */
  const [flash, setFlash] = useState(0);
  /** 이번 판의 사진을 찍었다 (친구들이 만세를 한다) */
  const [shot, setShot] = useState(false);
  /** 지금 걸어가는 친구들 (뒤뚱뒤뚱 걷는다) */
  const [walkers, setWalkers] = useState<number[]>([]);
  const walk = (ids: number[]) => {
    setWalkers((w) => [...w.filter((x) => !ids.includes(x)), ...ids]);
    after(MOVE_MS, () => setWalkers((w) => w.filter((x) => !ids.includes(x))));
  };
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const roundRef = useRef(round);
  roundRef.current = round;
  const lineRef = useRef<number[]>([]);
  const setLine = (l: number[]) => {
    lineRef.current = l;
    setLineState(l);
  };
  const phaseRef = useRef<Phase>("play");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const tries = useRef(0);
  const hints = useRef(0);
  const idleTimer = useRef<number | null>(null);

  const [fieldRef, box] = useBox<HTMLDivElement>();
  const stageRef = useRef<HTMLDivElement>(null);

  const n = round.members.length;
  const locked = guard.locked;
  const lay = layoutFor(box.w, box.h, n, round.tallMax, round.rowGap);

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
    // 첫 번째는 다시 말해 주고, 두 번째는 지금 세울 친구가 빛난다
    if (hints.current >= 2) setGlow(true);
    guard.lock(speakDuration(P.photoHowTo));
    speak(P.photoHowTo, { pitch: 1.25 });
    scheduleIdle();
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + extra);
  };

  /* ---------- 라운드 ---------- */

  useEffect(() => {
    report.start(round.plan.guided);
    // 첫 판은 "단체 사진을 찍어요! 키 작은 친구부터 눌러 줘!", 다음 판부터는 "키 작은 친구부터 눌러 줘!"
    const first = round.id === 0;
    const ask = first ? P.photoIntro : P.photoAsk;
    prefetchSpeech([
      ask,
      P.photoHowTo,
      P.photoRule,
      P.photoSnap,
      ...round.members.flatMap((m) => saidBy(m.friend.name, P.photoHidden)),
    ]);
    const ms = 400 + speakDuration(ask);
    guard.lock(ms);
    after(400, () => speak(ask, { interrupt: false, pitch: 1.25 }));
    // 다음 판부터는 같은 말이라 끝까지 기다리지 않고 바로 누를 수 있다
    if (!first) after(600, guard.unlock);
    scheduleIdle(ms);
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    tries.current = 0;
    hints.current = 0;
    guard.resetRound();
    setLine([]);
    setOops(null);
    setGlow(false);
    setShot(false);
    setWalkers([]);
    setBanner(false);
    setPhase("play");
    setRound(newRound(roundRef.current.id + 1));
  };

  /* ---------- 친구 세우기 ---------- */

  /** 모두 보이게 섰다: 찰칵! */
  const snap = () => {
    setPhase("snap");
    clearIdle();
    setGlow(false);
    const at = MOVE_MS + 200;
    after(at, () => {
      playShutter();
      setFlash((f) => f + 1);
      setShot(true);
      fx.haptic([10, 40, 10]);
      fx.burstAt(stageRef.current, "stars", { count: 12 });
      speak(P.photoSnap, { pitch: 1.25 });
    });
    const doneAt = at + Math.max(1200, speakDuration(P.photoSnap));
    after(doneAt, () => {
      setPraise(randomShortPraise());
      setBanner(true);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      onWin();
    });
    after(doneAt + WIN_SHOW_MS, nextRound);
  };

  /** 키 큰 친구 뒤에 서서 얼굴이 가려졌다: 폴짝폴짝 "안 보여요!" 하고, 가린 친구들과 같이 돌아온다 */
  const hide = (id: number, blockers: number[]) => {
    setPhase("oops");
    clearIdle();
    report.miss();
    tries.current += 1;
    setGlow(false);
    setOops({ hidden: id, blockers, hop: false });
    const who = roundRef.current.members[id].friend.name;
    const cry = saidBy(who, P.photoHidden);
    const talkMs = Math.max(1700, speakDuration(cry) + 300);
    after(MOVE_MS, () => {
      playSad();
      fx.haptic(30);
      setOops((o) => (o ? { ...o, hop: true } : o));
      speak(cry, { pitch: 1.3 });
    });
    after(MOVE_MS + talkMs, () => {
      setOops(null);
      // 가려진 친구보다 작은 친구들(잘 선 친구들)만 남는다
      walk(lineRef.current.filter((x) => x >= id));
      setLine(lineRef.current.filter((x) => x < id));
      setPhase("play");
      if (tries.current >= 2) {
        // 두 번째부터는 왜 그런지 말해 주고, 지금 세울 친구가 빛난다
        setGlow(true);
        const ms = speakDuration(P.photoRule);
        guard.lock(ms);
        speak(P.photoRule, { pitch: 1.25 });
        scheduleIdle(ms);
      } else {
        scheduleIdle();
      }
    });
  };

  const onFriend = (id: number) => {
    if (phaseRef.current !== "play") return;
    const cur = lineRef.current;
    if (cur.includes(id)) return;
    // 같이 하는 판: 빛나는 친구(남은 친구 중 가장 작은 친구)만 받는다
    if (roundRef.current.plan.guided && roundRef.current.members.some((m) => m.id < id && !cur.includes(m.id))) return;
    if (!guard.accept()) return;
    clearIdle();
    fx.haptic(12);
    const last = cur[cur.length - 1];
    const next = [...cur, id];
    walk([id]);
    setLine(next);
    if (last === undefined || id > last) {
      // 앞 친구보다 커서 얼굴이 보인다
      playPop(next.length);
      setGlow(false);
      if (next.length === roundRef.current.members.length) snap();
      else scheduleIdle();
    } else {
      hide(
        id,
        cur.filter((x) => x > id),
      );
    }
  };

  /** 사진기를 누르면 할 일을 다시 들려준다 */
  const onCamera = () => {
    if (phaseRef.current !== "play" || guard.lockedRef.current) return;
    guard.lock(speakDuration(P.photoAsk));
    speak(P.photoAsk, { pitch: 1.25 });
    scheduleIdle();
  };

  /* ---------- 그리기 ---------- */

  /** 지금 세울 친구: 아직 기다리는 친구 중 가장 작은 친구 */
  const nextUp = round.members.find((m) => !line.includes(m.id))?.id ?? -1;
  const snapped = phase === "snap" && shot;
  /** 가려진 친구 바로 앞을 가린 친구 (줄의 맨 뒤 = 가장 큰 친구) */
  const hiddenM = oops ? round.members[oops.hidden] : null;
  const blockerM = oops ? round.members[Math.max(...oops.blockers)] : null;

  const hintText =
    phase === "snap" ? (
      <span>
        찰칵! <Glyph emoji="📸" />
      </span>
    ) : phase === "oops" ? (
      "키 큰 친구에게 가려졌어요"
    ) : locked ? (
      <ListenChip />
    ) : (
      "키 작은 친구부터 눌러요"
    );

  return (
    // 왼쪽 아래의 같이 노는 친구는 뺀다 (작은 친구를 고르는 놀이라 기다리는 친구로 헷갈린다)
    <GameFrame scene="town" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="단체 사진 찰칵" emoji="📸" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-2 px-3 pb-3 pt-1 short:gap-1 short:pb-1.5 short:pt-0">
        {/* 무엇을 하는지 (가로로 낮은 화면에서는 안내도 같은 줄에) */}
        <div className="flex shrink-0 items-center gap-3">
          <motion.div
            key={round.id}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 rounded-3xl border-4 border-white bg-white/95 px-4 py-1.5 text-2xl text-slate-600 shadow-lg sm:text-3xl short:rounded-2xl short:border-2 short:px-3 short:py-0.5 short:text-lg"
          >
            <span>키 작은 친구가 앞에!</span>
          </motion.div>
          <div className="hidden items-center text-base text-slate-500 short:flex [&>div]:px-3 [&>div]:py-0.5 [&>div]:text-base">
            {hintText}
          </div>
        </div>

        {/* 사진 찍는 자리 + 기다리는 줄 */}
        <div ref={fieldRef} className="relative min-h-0 w-full flex-1">
          {lay ? (
            // 걸어가기 · 폴짝 뛰기는 무슨 일이 일어났는지 알려 주는 움직임이라,
            // 기기의 "동작 줄이기" 가 켜져 있어도 그대로 보여 준다 (꺼 두면 친구가 순간이동한다)
            <MotionConfig reducedMotion="never">
              {/* 사진 찍는 자리 */}
              <motion.div
                ref={stageRef}
                key={`stage-${round.id}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={snapped ? { opacity: 1, scale: [1, 1.04, 1] } : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="absolute rounded-[1.6rem] border-[5px] border-white shadow-[0_8px_0_0_rgba(0,0,0,0.1)] short:rounded-2xl short:border-4"
                style={{ left: lay.stage.x, top: lay.stage.y, width: lay.stage.w, height: lay.stage.h, zIndex: 1 }}
              >
                <Backdrop
                  u={lay.u}
                  rows={n}
                  rowGap={round.rowGap}
                  spots={line.length === 0}
                />
              </motion.div>

              {/* 기다리는 줄의 땅 */}
              <div
                className="absolute rounded-full bg-lime-300/70"
                style={{
                  left: lay.waitCx(0) - lay.cell / 2 - 4,
                  width: lay.cell * n + 8,
                  top: lay.waitGround - 5 * lay.u,
                  height: 12 * lay.u,
                  zIndex: 1,
                }}
              />

              {/* 친구들 */}
              {round.members.map((m) => {
                const row = line.indexOf(m.id);
                const placed = row >= 0;
                const cx = placed ? lay.stage.x + lay.stage.w / 2 : lay.waitCx(m.slot);
                const ground = placed ? lay.stageGround - row * round.rowGap * lay.u : lay.waitGround;
                const x = cx - lay.cell / 2;
                const y = ground - (friendBoxH(m.tall) - FRIEND_FOOT_GAP) * lay.u;
                const isHidden = oops?.hidden === m.id;
                const isBlocker = !!oops?.blockers.includes(m.id);
                const lit = (glow || round.plan.guided) && phase === "play" && m.id === nextUp && !placed;
                const mood: Mood = snapped
                  ? "cheer"
                  : isHidden
                    ? oops?.hop
                      ? "talk"
                      : "surprised"
                    : isBlocker && oops?.hop
                      ? "hmm"
                      : lit
                        ? "happy"
                        : "idle";
                const rise = isHidden && oops?.hop && blockerM ? hopRise(m, blockerM, round.rowGap) * lay.u : 0;
                const walking = walkers.includes(m.id);
                return (
                  <motion.button
                    key={`${round.id}-${m.id}`}
                    initial={{ x, y: y + 40, opacity: 0 }}
                    animate={{ x, y, opacity: 1 }}
                    // 순간이동하지 않고 자리까지 걸어간다
                    transition={{ duration: MOVE_MS / 1000, ease: "easeInOut", opacity: { duration: 0.25 } }}
                    onPointerDown={() => onFriend(m.id)}
                    aria-label={`${m.friend.name} 친구`}
                    disabled={placed}
                    className="absolute left-0 top-0 cursor-pointer disabled:cursor-default"
                    style={{
                      width: lay.cell,
                      height: friendBoxH(m.tall) * lay.u,
                      // 사진 자리에서는 앞줄이 위에 그려진다 (뒤 친구는 앞 친구에게 가려진다)
                      zIndex: placed ? 30 - row : 10,
                      touchAction: "manipulation",
                    }}
                  >
                    {lit ? (
                      <motion.span
                        className="absolute left-1/2 rounded-[50%] bg-amber-300/90 ring-4 ring-amber-200/80"
                        style={{
                          width: 74 * lay.u,
                          height: 18 * lay.u,
                          marginLeft: -37 * lay.u,
                          bottom: -6 * lay.u,
                        }}
                        animate={{ scale: [1, 1.18, 1], opacity: [0.7, 1, 0.7] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    ) : null}
                    {/* 그림은 칸보다 넓을 수 있다 (귀가 옆 칸으로 조금 넘어간다) */}
                    <motion.span
                      className="pointer-events-none absolute bottom-0 left-1/2 block"
                      style={{
                        width: FRIEND_W * lay.u,
                        height: "100%",
                        marginLeft: (-FRIEND_W * lay.u) / 2,
                        transformOrigin: "50% 100%",
                      }}
                      animate={
                        rise > 0
                          ? { y: [0, -rise, 0, -rise, 0, -rise, 0], rotate: 0 }
                          : walking
                            ? // 뒤뚱뒤뚱 네 걸음
                              { y: [0, -5 * lay.u, 0, -5 * lay.u, 0], rotate: [0, -7, 7, -7, 0] }
                            : lit
                              ? { y: [0, -6 * lay.u, 0], rotate: 0 }
                              : { y: 0, rotate: 0 }
                      }
                      transition={
                        rise > 0
                          ? { duration: 1.65, times: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1], ease: "easeInOut" }
                          : walking
                            ? { duration: MOVE_MS / 1000, ease: "easeInOut" }
                            : lit
                              ? { duration: 1, repeat: Infinity }
                              : { duration: 0.2 }
                      }
                    >
                      <TallFriendArt spec={m.friend.spec} tall={m.tall} mood={mood} />
                    </motion.span>
                  </motion.button>
                );
              })}

              {/* 가려진 친구의 말풍선 */}
              <AnimatePresence>
                {oops?.hop && hiddenM && blockerM ? (
                  <motion.div
                    key="cry"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 360, damping: 20 }}
                    className="pointer-events-none absolute whitespace-nowrap rounded-2xl border-[3px] border-white bg-white px-3 py-1 text-xl text-rose-500 shadow-lg short:px-2 short:py-0.5 short:text-base"
                    style={{
                      left: lay.stage.x + lay.stage.w / 2,
                      top:
                        lay.stageGround -
                        (line.indexOf(blockerM.id) * round.rowGap + friendHeight(blockerM.tall) + FRIEND_EAR_ROOM + 30) *
                          lay.u,
                      x: "-50%",
                      y: "-100%",
                      zIndex: 60,
                    }}
                  >
                    안 보여요!
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* 사진기 (누르면 다시 들려준다) */}
              <motion.button
                onPointerDown={onCamera}
                aria-label="사진기"
                animate={snapped ? { rotate: [0, -10, 8, 0], scale: [1, 1.15, 1] } : { rotate: 0, scale: 1 }}
                transition={{ duration: 0.45 }}
                className="absolute cursor-pointer"
                style={{
                  width: 52 * lay.u,
                  height: 52 * lay.u,
                  left: lay.stage.x + lay.stage.w - 32 * lay.u,
                  top: lay.stage.y + lay.stage.h - 54 * lay.u,
                  zIndex: 40,
                  touchAction: "manipulation",
                }}
              >
                <CameraArt mood={snapped ? "happy" : "idle"} flash={snapped} />
              </motion.button>

              {/* 플래시: 사진 자리가 하얗게 번쩍 */}
              {shot ? (
                <motion.div
                  key={`flash-${flash}`}
                  initial={{ opacity: 0.95 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="pointer-events-none absolute rounded-[1.6rem] bg-white"
                  style={{
                    left: lay.stage.x - 6,
                    top: lay.stage.y - 6,
                    width: lay.stage.w + 12,
                    height: lay.stage.h + 12,
                    zIndex: 50,
                  }}
                />
              ) : null}
            </MotionConfig>
          ) : null}
        </div>

        {/* 안내 */}
        <div className="flex h-11 shrink-0 items-center text-xl text-slate-500 sm:text-2xl short:hidden">{hintText}</div>
      </div>

      {/* 찍힌 사진 */}
      <AnimatePresence>
        {banner ? (
          <motion.div
            key="print"
            initial={{ scale: 0.3, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-2 rounded-[2.5rem] border-8 border-yellow-300 bg-white/95 px-8 py-5 text-center shadow-2xl short:flex-row short:gap-5 short:rounded-3xl short:border-4 short:px-6 short:py-2">
              <div className="flex flex-col items-center gap-1">
                <div className="text-2xl text-amber-500 sm:text-3xl short:text-xl">{praise}</div>
                <div className="hidden text-2xl text-slate-700 short:block">{`친구 ${counterPhrase(n, "명")} 찰칵!`}</div>
              </div>
              <PhotoPrint round={round} u={Math.min(1.3, (lay?.u ?? 0.9) * 0.8)} />
              <div className="text-3xl text-slate-700 sm:text-4xl short:hidden">{`친구 ${counterPhrase(n, "명")} 찰칵!`}</div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
