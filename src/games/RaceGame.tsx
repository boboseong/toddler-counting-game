import { AnimatePresence, MotionConfig, animate, motion, motionValue, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { saidBy } from "../lib/voices";
import { playDing, playPop, playSoft, playWhistle, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P } from "../lib/phrases";
import { HINT_WAIT_MS, ORDINAL_WORDS, raceLevel, randomShortPraise, shuffle } from "../lib/data";
import { isHeld } from "../lib/hold";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, ListenChip, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import type { Mood } from "../art/types";
import { Critter } from "../art/Critter";
import { ChickArt } from "../art/Chick";
import { FinishFlag, MedalArt, RACE_RUNNERS, RANK_COLORS, type Gait, type Runner } from "../art/race";
import { fx } from "../fx/bus";

/*
 * 달리기 시합: 첫 번째 · 두 번째 · 세 번째 … (차례를 세는 말)를 익힌다.
 * 1) 친구들이 오른쪽 출발선에 서고, 아이가 초록 "땅!" 버튼을 누르면 왼쪽 결승선으로 달린다.
 *    달리는 친구를 톡톡 누르면 "힘내!" 하며 빨라진다 (응원한 친구가 먼저 들어온다. 안 눌러도 알아서 들어온다).
 * 2) 한 명씩 사이를 두고 들어오고, 그때마다 병아리가 "첫 번째! 두 번째! 세 번째!" 하고 외친다.
 * 3) 들어온 차례대로 시상대에 선다 (왼쪽이 첫 번째. 왼쪽으로 달렸으니 먼저 들어온 친구가 가장 왼쪽).
 * 4) "두 번째로 들어온 친구에게 메달을 걸어 줘!" 하고 물으면 그 친구를 누른다.
 *    - 맞으면 메달을 걸고 "두 번째!" 한다.
 *    - 다른 친구를 누르면 틀렸다고 하지 않고 그 친구가 "나는 세 번째로 들어왔어!" 하고 알려 준다.
 *      또 헤매면 병아리가 앞에서부터 "첫 번째, 두 번째!" 하고 세어 주고 그 친구가 빛난다.
 * 응원으로 누른 것은 단계 기록과 상관없고, 메달을 걸 친구를 처음에 맞혔는지만 본다.
 * 같이 하는 판(어려워한 다음 판)과 1단계는 메달을 받을 친구가 처음부터 빛나고, 다른 친구는 눌러도 아무 일 없다.
 */

interface Member {
  /** 이 판에서의 이름표 (달리는 줄: 위에서부터 0) */
  id: number;
  runner: Runner;
  /** 기본 빠르기 (1초에 달리는 길의 비율) */
  v: number;
}

interface Round {
  id: number;
  members: Member[];
  /** 물을 차례들 (0 = 첫 번째), 묻는 순서대로 */
  asks: number[];
  /** 메달을 받을 친구가 처음부터 빛나고 다른 친구는 받지 않는다 (1단계 · 같이 하는 판) */
  lit: boolean;
  /** 물은 뒤에 남은 친구들은 병아리가 세어 가며 메달을 걸어 준다 (첫 번째만 묻는 단계) */
  rest: boolean;
  plan: RoundPlan;
}

type Phase = "ready" | "run" | "medal" | "win";

/** 한참 가만히 있으면 다시 알려 준다 (한 판에 이만큼까지) */
const MAX_HINTS = 2;
/** 다 끝나고 다음 판으로 넘어가기 전에 보여 주는 시간 */
const WIN_SHOW_MS = 1500;
/** 시상대로 걸어가는 시간 */
const WALK_MS = 700;
/** 응원을 받으면 이만큼 빨라지고 (배), 한 번 누를 때마다 이만큼 이어진다 (초, 쌓여도 CHEER_MAX 까지) */
const CHEER_BOOST = 2.2;
const CHEER_SEC = 0.55;
const CHEER_MAX = 1.6;
/**
 * 앞 친구가 들어온 뒤 이만큼(초)은 지나야 다음 친구가 들어온다 ("첫 번째! 두 번째!" 가 겹치지 않게).
 * 판이 시작될 때 "첫 번째!" 를 말하는 길이에 맞춰 이 사이에서 정한다
 */
const GAP_MIN = 0.9;
const GAP_MAX = 1.25;

interface Layout {
  /** 달릴 때 친구 그림의 크기 (px) */
  s: number;
  laneH: number;
  trackTop: number;
  laneY: (lane: number) => number;
  /** 출발할 때 · 다 들어왔을 때 친구 그림의 왼쪽 x */
  startX: number;
  endX: number;
  /** 시상대: 칸 폭 · 친구 그림 크기 · 칸의 왼쪽 x · 칸 높이 · 그 위에 선 친구 그림의 위쪽 y */
  bw: number;
  ps: number;
  blockX: (pos: number) => number;
  blockH: (pos: number) => number;
  standY: (pos: number) => number;
  /** 시상대 바닥이 놀이판 아래 끝에서 올라온 만큼 */
  lift: number;
}

function layoutFor(w: number, h: number, n: number): Layout | null {
  if (w < 60 || h < 60) return null;
  const laneH = Math.min((h - 6) / n, 150);
  const s = Math.max(36, Math.min(laneH - 8, w * 0.24, 140));
  const trackTop = (h - laneH * n) / 2;
  const bw = Math.min((w - 8) / n, 190);
  const stepH = Math.min(26, h * 0.05);
  const base = Math.max(30, Math.min(64, h * 0.12));
  const blockH = (pos: number) => base + (n - 1 - pos) * stepH;
  const ps = Math.max(36, Math.min(bw - 4, h - blockH(0) - 30, 170));
  const x0 = (w - bw * n) / 2;
  // 세로로 긴 화면에서는 시상대를 바닥에 붙이지 않고 조금 올려서 가운데쯤에 둔다
  const lift = Math.max(0, (h - blockH(0) - ps - 30) * 0.4);
  return {
    s,
    laneH,
    trackTop,
    laneY: (lane) => trackTop + lane * laneH + (laneH - s) / 2,
    startX: w - s - 6,
    endX: 6,
    bw,
    ps,
    blockX: (pos) => x0 + pos * bw,
    blockH,
    standY: (pos) => h - 2 - lift - blockH(pos) - ps * 0.97,
    lift,
  };
}

/** 달리는 모습 (친구마다 다르다). u 는 그림 크기, fast 는 응원을 받는 중 */
function gaitAnim(g: Gait, u: number, fast: boolean) {
  const k = fast ? 0.62 : 1;
  switch (g) {
    case "hop":
      return { animate: { y: [0, -0.3 * u, 0], rotate: [0, -6, 0] }, transition: { duration: 0.44 * k, repeat: Infinity, ease: "easeInOut" as const } };
    case "waddle":
      return { animate: { y: [0, -0.05 * u, 0, -0.05 * u, 0], rotate: [-10, 0, 10, 0, -10] }, transition: { duration: 0.56 * k, repeat: Infinity, ease: "easeInOut" as const } };
    case "dash":
      return { animate: { y: [0, -0.08 * u, 0], rotate: [-9, -12, -9] }, transition: { duration: 0.26 * k, repeat: Infinity, ease: "easeInOut" as const } };
    case "scurry":
      return { animate: { y: [0, -0.05 * u, 0], rotate: [-4, 4, -4] }, transition: { duration: 0.17 * k, repeat: Infinity, ease: "linear" as const } };
  }
}

interface Spot {
  x: MotionValue<number>;
  y: MotionValue<number>;
  sc: MotionValue<number>;
}

const MAX_RUNNERS = 5;

export default function RaceGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;
  /** 바로 앞 판에 달린 친구들 (이어서 또 오지 않게) */
  const prev = useRef<number[]>([]);

  const newRound = (id: number): Round => {
    const lv = raceLevel(levelRef.current);
    const n = lv.runners;
    const all = shuffle(RACE_RUNNERS.map((_, i) => i));
    const picked = [...all.filter((i) => !prev.current.includes(i)), ...all.filter((i) => prev.current.includes(i))].slice(0, n);
    prev.current = picked;
    const p = planRef.current();
    const inOrder = Array.from({ length: n }, (_, i) => i);
    let asks: number[];
    if (lv.ask === "first") asks = [0];
    else if (lv.ask === "guide" || p.guided) asks = inOrder;
    else {
      // 모든 차례를 섞어서 묻는다. 첫 번째부터 차례대로면 듣지 않고 왼쪽부터 눌러도 되니 그런 순서는 피한다
      asks = shuffle(inOrder);
      for (let t = 0; t < 8 && asks.every((a, i) => a === i); t++) asks = shuffle(inOrder);
    }
    // 빠르기는 고르게 벌려 놓고 섞는다 (응원이 없어도 차례가 또렷하게 갈린다)
    const speeds = shuffle(Array.from({ length: n }, (_, i) => 0.25 + (0.07 * i) / Math.max(1, n - 1) + Math.random() * 0.012));
    return {
      id,
      members: picked.map((ri, k) => ({ id: k, runner: RACE_RUNNERS[ri], v: speeds[k] })),
      asks,
      lit: lv.ask === "guide" || p.guided,
      rest: lv.ask === "first",
      plan: p,
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("ready");
  /** 들어온 차례 (친구의 id) */
  const [order, setOrderState] = useState<number[]>([]);
  /** 메달을 받은 차례들 */
  const [medals, setMedalsState] = useState<number[]>([]);
  /** 지금 몇 번째 물음인지 */
  const [qi, setQiState] = useState(0);
  /** 또 헤맸거나 한참 가만히 있어서, 메달을 받을 친구가 빛난다 */
  const [glow, setGlow] = useState(false);
  /** 지금 응원을 받아 빨라진 친구들 */
  const [fast, setFast] = useState<number[]>([]);
  /** "힘내!" 표시 (친구 id → 누른 횟수) */
  const [cheers, setCheers] = useState<Record<number, number>>({});
  /** 방금 들어온 친구 위의 "첫 번째!" 표시 */
  const [tag, setTag] = useState<{ id: number; rank: number } | null>(null);
  /** 다른 친구를 눌러서 그 친구가 말하는 중 (차례) */
  const [talk, setTalk] = useState<number | null>(null);
  /** 병아리가 앞에서부터 세어 주며 가리키는 차례 */
  const [pointer, setPointer] = useState<number | null>(null);
  /** 시상대로 걸어가는 중 */
  const [walking, setWalking] = useState(false);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const roundRef = useRef(round);
  roundRef.current = round;
  const phaseRef = useRef<Phase>("ready");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const orderRef = useRef<number[]>([]);
  const setOrder = (o: number[]) => {
    orderRef.current = o;
    setOrderState(o);
  };
  const medalsRef = useRef<number[]>([]);
  const setMedals = (m: number[]) => {
    medalsRef.current = m;
    setMedalsState(m);
  };
  const qiRef = useRef(0);
  const setQi = (q: number) => {
    qiRef.current = q;
    setQiState(q);
  };
  /** 메달을 걸거나 친구가 말하거나 병아리가 세는 중 (누른 것을 받지 않는다) */
  const busy = useRef(false);
  const tries = useRef(0);
  const hints = useRef(0);
  const idleTimer = useRef<number | null>(null);

  const [fieldRef, box] = useBox<HTMLDivElement>();
  const n = round.members.length;
  const lay = layoutFor(box.w, box.h, n);
  const layRef = useRef(lay);
  layRef.current = lay;

  /* ---------- 친구들의 자리 (달릴 때는 프레임마다 바뀌어서 리액트 상태가 아니라 motion value 로 둔다) ---------- */

  const spots = useRef<Spot[] | null>(null);
  if (!spots.current) {
    spots.current = Array.from({ length: MAX_RUNNERS }, () => ({ x: motionValue(0), y: motionValue(0), sc: motionValue(1) }));
  }
  const moves = useRef<{ stop: () => void }[]>([]);
  const stopMoves = () => {
    moves.current.forEach((m) => m.stop());
    moves.current = [];
  };
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  /** 달리기 셈: 친구마다 얼마나 왔는지(0~1) · 응원이 끝나는 때 · 들어왔는지 */
  const sim = useRef({ p: [] as number[], boost: [] as number[], done: [] as boolean[], gate: 0, gap: 1, t: 0, last: 0, on: false, raf: 0 });

  const trackX = (l: Layout, p: number) => l.startX - p * (l.startX - l.endX);

  /** 지금 있어야 할 자리에 바로 놓는다 (화면 크기가 바뀌었을 때) */
  const placeNow = () => {
    const l = layRef.current;
    if (!l) return;
    stopMoves();
    const r = roundRef.current;
    r.members.forEach((m) => {
      const sp = spots.current![m.id];
      const pos = orderRef.current.indexOf(m.id);
      if ((phaseRef.current === "medal" || phaseRef.current === "win") && pos >= 0) {
        sp.x.set(l.blockX(pos) + (l.bw - l.ps) / 2);
        sp.y.set(l.standY(pos));
        sp.sc.set(l.ps / l.s);
      } else {
        sp.x.set(trackX(l, sim.current.p[m.id] ?? 0));
        sp.y.set(l.laneY(m.id));
        sp.sc.set(1);
      }
    });
  };

  /** 새 판: 오른쪽 화면 밖에서 출발선으로 걸어 들어온다 */
  const entered = useRef(-1);
  const sized = useRef("");
  useEffect(() => {
    if (!lay) return;
    const key = `${Math.round(box.w)}x${Math.round(box.h)}`;
    if (entered.current !== round.id) {
      entered.current = round.id;
      sized.current = key;
      stopMoves();
      round.members.forEach((m) => {
        const sp = spots.current![m.id];
        sp.y.set(lay.laneY(m.id));
        sp.sc.set(1);
        sp.x.set(box.w + lay.s * (0.3 + m.id * 0.25));
        moves.current.push(animate(sp.x, lay.startX, { duration: 0.6, delay: m.id * 0.06, ease: "easeOut" }));
      });
    } else if (sized.current !== key) {
      sized.current = key;
      placeNow();
    }
  }); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- 가만히 있을 때 ---------- */

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  /** 출발 버튼을 한참 안 누르면 한 번 더 말해 주고, 그래도 안 누르면 알아서 출발한다 (어려워한 것으로 치지 않는다) */
  const scheduleReady = (extra: number, nudged: boolean) => {
    clearIdle();
    idleTimer.current = window.setTimeout(() => {
      idleTimer.current = null;
      if (phaseRef.current !== "ready") return;
      if (isHeld()) {
        scheduleReady(0, nudged);
        return;
      }
      if (nudged) {
        go();
        return;
      }
      speak(P.raceReady, { pitch: 1.25 });
      scheduleReady(0, true);
    }, HINT_WAIT_MS + extra);
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + extra);
  };

  const giveIdleHint = () => {
    idleTimer.current = null;
    if (phaseRef.current !== "medal") return;
    if (busy.current || guard.lockedRef.current || isHeld()) {
      scheduleIdle();
      return;
    }
    hints.current += 1;
    report.idle();
    // 첫 번째는 다시 물어 주고, 두 번째는 앞에서부터 세어 준다
    if (hints.current >= 2) countHint();
    else ask(qiRef.current, true);
  };

  /* ---------- 판 ---------- */

  useEffect(() => {
    report.start(round.plan.guided);
    const first = round.id === 0;
    const line = first ? P.raceIntro : P.raceReady;
    prefetchSpeech([
      line,
      P.raceReady,
      P.raceGo,
      P.raceCount,
      P.raceDone,
      ...round.members.flatMap((_, i) => [P.raceRank(i + 1), P.raceAsk(i + 1), P.raceAskShort(i + 1)]),
      ...round.members.flatMap((m) => round.members.flatMap((_, i) => saidBy(m.runner.name, P.raceMine(i + 1)))),
    ]);
    sim.current = {
      p: round.members.map(() => 0),
      boost: round.members.map(() => 0),
      done: round.members.map(() => false),
      gate: 0,
      gap: Math.min(GAP_MAX, Math.max(GAP_MIN, speakDuration(P.raceRank(1)) / 1000)),
      t: 0,
      last: 0,
      on: false,
      raf: 0,
    };
    after(400, () => speak(line, { interrupt: false, pitch: 1.25 }));
    // 출발 버튼은 말이 끝나기를 기다리지 않고 바로 누를 수 있다
    guard.unlock();
    scheduleReady(400 + speakDuration(line), false);
    return () => {
      clearIdle();
      window.cancelAnimationFrame(sim.current.raf);
      sim.current.on = false;
    };
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      stopMoves();
    },
    [],
  );

  const nextRound = () => {
    clearAll();
    clearIdle();
    stopMoves();
    window.cancelAnimationFrame(sim.current.raf);
    sim.current.on = false;
    tries.current = 0;
    hints.current = 0;
    busy.current = false;
    guard.resetRound();
    setOrder([]);
    setMedals([]);
    setQi(0);
    setGlow(false);
    setFast([]);
    setCheers({});
    setTag(null);
    setTalk(null);
    setPointer(null);
    setWalking(false);
    setBanner(false);
    setPhase("ready");
    setRound(newRound(roundRef.current.id + 1));
  };

  /* ---------- 달리기 ---------- */

  /** 한 친구가 결승선에 들어왔다 */
  const arrive = (id: number) => {
    const r = roundRef.current;
    const rank = orderRef.current.length + 1;
    setOrder([...orderRef.current, id]);
    setTag({ id, rank });
    playPop(rank);
    fx.haptic(15);
    fx.burstAt(btnRefs.current[id], "stars", { count: 6 });
    const shout = P.raceRank(rank);
    speak(shout, { pitch: 1.3 });
    // 다음 친구는 이 말이 끝날 즈음에 들어온다
    const gap = sim.current.gap;
    sim.current.gate = sim.current.t + gap;
    if (rank === r.members.length) {
      sim.current.on = false;
      after(gap * 1000 + 150, toPodium);
    }
  };

  /**
   * 한 프레임. 남은 친구들을 "이대로 가면 언제 들어오는지" 순서로 줄 세우고,
   * 앞 친구보다 gap 초는 늦게 들어오도록 뒤 친구를 미리 조금 천천히 달리게 한다 (결승선 앞에서 멈춰 서지 않게).
   * 응원을 받아 더 빨리 들어올 수 있게 된 친구는 줄의 앞으로 가서 제 빠르기로 달린다.
   */
  const tick = (now: number) => {
    const s = sim.current;
    if (!s.on) return;
    const l = layRef.current;
    const dt = Math.min(0.05, Math.max(0, (now - s.last) / 1000));
    s.last = now;
    if (!isHeld() && l && dt > 0) {
      s.t += dt;
      const r = roundRef.current;
      const live = r.members
        .filter((m) => !s.done[m.id])
        .map((m) => ({ m, eta: (1 - s.p[m.id]) / (m.v * (s.boost[m.id] > s.t ? CHEER_BOOST : 1)) }))
        .sort((a, b) => a.eta - b.eta);
      let prevT = s.gate - s.gap;
      let home = -1;
      for (const { m, eta } of live) {
        const at = Math.max(s.t + eta, prevT + s.gap);
        prevT = at;
        const rem = at - s.t;
        const np = rem <= dt ? 1 : s.p[m.id] + ((1 - s.p[m.id]) * dt) / rem;
        s.p[m.id] = Math.min(1, Math.max(s.p[m.id], np));
        spots.current![m.id].x.set(trackX(l, s.p[m.id]));
        if (home < 0 && s.p[m.id] >= 0.9995) home = m.id;
      }
      if (home >= 0) {
        s.done[home] = true;
        s.p[home] = 1;
        arrive(home);
      }
    }
    if (s.on) s.raf = window.requestAnimationFrame(tick);
  };

  /** 초록 버튼: 땅! */
  const go = () => {
    if (phaseRef.current !== "ready") return;
    clearIdle();
    setPhase("run");
    playWhistle();
    fx.haptic([15, 30, 15]);
    speak(P.raceGo, { pitch: 1.3 });
    stopMoves();
    placeNow();
    const s = sim.current;
    s.on = true;
    s.last = performance.now();
    s.raf = window.requestAnimationFrame(tick);
  };

  /** 달리는 친구를 눌러 응원한다 */
  const cheer = (id: number) => {
    const s = sim.current;
    if (s.done[id]) return;
    s.boost[id] = Math.min(Math.max(s.boost[id], s.t) + CHEER_SEC, s.t + CHEER_MAX);
    playPop(1 + ((cheers[id] ?? 0) % 5));
    fx.haptic(10);
    setCheers((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
    setFast((f) => (f.includes(id) ? f : [...f, id]));
    const until = s.boost[id];
    after((until - s.t) * 1000 + 30, () => {
      if (sim.current.boost[id] <= sim.current.t + 0.02) setFast((f) => f.filter((x) => x !== id));
    });
  };

  /* ---------- 메달 ---------- */

  /** 들어온 차례대로 시상대에 선다 (왼쪽이 첫 번째) */
  const toPodium = () => {
    const l = layRef.current;
    setPhase("medal");
    setTag(null);
    setFast([]);
    setWalking(true);
    if (l) {
      stopMoves();
      orderRef.current.forEach((id, pos) => {
        const sp = spots.current![id];
        const t = { duration: WALK_MS / 1000, ease: "easeInOut" as const };
        moves.current.push(animate(sp.x, l.blockX(pos) + (l.bw - l.ps) / 2, t));
        moves.current.push(animate(sp.y, l.standY(pos), t));
        moves.current.push(animate(sp.sc, l.ps / l.s, t));
      });
    }
    after(WALK_MS, () => setWalking(false));
    after(WALK_MS + 150, () => ask(0, true));
  };

  /** 묻는다. full: "두 번째로 들어온 친구에게 메달을 걸어 줘!", 아니면 "두 번째 친구는 누구일까?" */
  const ask = (q: number, full: boolean) => {
    const k = roundRef.current.asks[q] + 1;
    const text = full ? P.raceAsk(k) : P.raceAskShort(k);
    const ms = speakDuration(text);
    busy.current = false;
    guard.lock(ms);
    speak(text, { pitch: 1.25 });
    // 차례를 말하는 낱말이 문장 맨 앞이라, 긴 문장은 끝까지 기다리지 않고 누를 수 있다
    if (full) after(1300, guard.unlock);
    scheduleIdle(ms);
  };

  /** 병아리가 앞에서부터 "첫 번째, 두 번째!" 하고 세어 주고, 메달을 받을 친구가 빛난다 */
  const countHint = () => {
    const target = roundRef.current.asks[qiRef.current];
    busy.current = true;
    clearIdle();
    setGlow(false);
    speak(P.raceCount, { pitch: 1.25 });
    let t = speakDuration(P.raceCount) + 100;
    for (let j = 0; j <= target; j++) {
      const shout = P.raceRank(j + 1);
      after(t, () => {
        setPointer(j);
        playPop(j + 1);
        speak(shout, { pitch: 1.3 });
      });
      t += Math.max(850, speakDuration(shout));
    }
    after(t, () => {
      setGlow(true);
      busy.current = false;
      guard.unlock();
      scheduleIdle();
    });
  };

  /** 메달을 건다 */
  const award = (pos: number) => {
    busy.current = true;
    tries.current = 0;
    setGlow(false);
    setPointer(null);
    setMedals([...medalsRef.current, pos]);
    playDing();
    fx.haptic(15);
    fx.burstAt(btnRefs.current[orderRef.current[pos]], "stars", { count: 10 });
    const shout = P.raceRank(pos + 1);
    speak(shout, { pitch: 1.3 });
    after(Math.max(950, speakDuration(shout)), () => {
      const next = qiRef.current + 1;
      setQi(next);
      if (next < roundRef.current.asks.length) ask(next, false);
      else finish();
    });
  };

  /** 다른 친구를 눌렀다: 그 친구가 "나는 세 번째로 들어왔어!" 하고 알려 준다 (틀렸다는 말은 하지 않는다) */
  const mine = (pos: number) => {
    busy.current = true;
    report.miss();
    tries.current += 1;
    playSoft();
    fx.haptic(25);
    setTalk(pos);
    const who = roundRef.current.members[orderRef.current[pos]].runner.name;
    const line = saidBy(who, P.raceMine(pos + 1));
    speak(line, { pitch: 1.3 });
    after(Math.max(1500, speakDuration(line) + 200), () => {
      setTalk(null);
      if (tries.current >= 2) countHint();
      else ask(qiRef.current, false);
    });
  };

  /** 물을 것을 다 물었다 (첫 번째만 묻는 단계는 남은 친구들에게 병아리가 세어 가며 메달을 걸어 준다) */
  const finish = () => {
    busy.current = true;
    clearIdle();
    const r = roundRef.current;
    let t = 0;
    if (r.rest) {
      for (let pos = 0; pos < r.members.length; pos++) {
        if (medalsRef.current.includes(pos)) continue;
        const shout = P.raceRank(pos + 1);
        after(t, () => {
          setPointer(pos);
          setMedals([...medalsRef.current, pos]);
          playPop(pos + 1);
          speak(shout, { pitch: 1.3 });
        });
        t += Math.max(950, speakDuration(shout));
      }
    }
    after(t, win);
  };

  const win = () => {
    setPhase("win");
    setPointer(null);
    speak(P.raceDone, { pitch: 1.25 });
    fx.haptic([10, 40, 10]);
    fx.burstAt(fieldRef.current, "confetti", { count: 16 });
    const doneAt = Math.max(1300, speakDuration(P.raceDone));
    after(doneAt, () => {
      setPraise(randomShortPraise());
      setBanner(true);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      onWin();
    });
    after(doneAt + WIN_SHOW_MS, nextRound);
  };

  const onFriend = (id: number) => {
    if (phaseRef.current === "run") {
      cheer(id);
      return;
    }
    if (phaseRef.current !== "medal" || busy.current) return;
    const pos = orderRef.current.indexOf(id);
    const r = roundRef.current;
    const target = r.asks[qiRef.current];
    if (pos < 0 || target === undefined || medalsRef.current.includes(pos)) return;
    // 같이 하는 판 · 1단계: 빛나는 친구만 받는다
    if (r.lit && pos !== target) return;
    if (!guard.accept()) return;
    clearIdle();
    if (pos === target) award(pos);
    else mine(pos);
  };

  /* ---------- 그리기 ---------- */

  const locked = guard.locked;
  const target = phase === "medal" ? round.asks[qi] : undefined;
  const onPodium = phase === "medal" || phase === "win";

  const hintText =
    phase === "ready" ? (
      "초록 버튼을 눌러요"
    ) : phase === "run" ? (
      "달리는 친구를 누르면 힘이 나요"
    ) : phase === "win" ? (
      "모두 잘 달렸어요!"
    ) : locked ? (
      <ListenChip />
    ) : (
      "메달을 받을 친구를 눌러요"
    );

  const chip =
    phase === "medal" && target !== undefined ? (
      <>
        <span className="inline-block h-[1.5em] w-[1.5em]">
          <MedalArt rank={target + 1} />
        </span>
        <span>{ORDINAL_WORDS[target]} 친구는?</span>
      </>
    ) : phase === "win" ? (
      <span>모두 잘 달렸어!</span>
    ) : phase === "run" ? (
      <span>힘내라, 힘!</span>
    ) : (
      <span>준비~ 땅!</span>
    );

  return (
    // 왼쪽 아래의 같이 노는 친구는 뺀다 (달리는 친구로 헷갈린다)
    <GameFrame scene="town" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="달리기 시합" emoji="🏁" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-2 px-3 pb-3 pt-1 short:gap-1 short:pb-1.5 short:pt-0">
        <div className="flex shrink-0 items-center gap-3">
          <motion.div
            key={`${round.id}-${phase}-${qi}`}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 rounded-3xl border-4 border-white bg-white/95 px-4 py-1.5 text-2xl text-slate-600 shadow-lg sm:text-3xl short:rounded-2xl short:border-2 short:px-3 short:py-0.5 short:text-lg"
          >
            {chip}
          </motion.div>
          <div className="hidden items-center text-base text-slate-500 short:flex [&>div]:px-3 [&>div]:py-0.5 [&>div]:text-base">
            {hintText}
          </div>
        </div>

        <div ref={fieldRef} className="relative min-h-0 w-full flex-1">
          {lay ? (
            // 달리기 · 시상대로 걸어가기는 무슨 일이 일어났는지 알려 주는 움직임이라,
            // 기기의 "동작 줄이기" 가 켜져 있어도 그대로 보여 준다
            <MotionConfig reducedMotion="never">
              {/* 달리는 길 */}
              <motion.div
                className="absolute inset-x-0 overflow-hidden rounded-3xl border-4 border-white/90 bg-orange-300 shadow-[0_6px_0_0_rgba(0,0,0,0.08)]"
                style={{ top: lay.trackTop, height: lay.laneH * n }}
                animate={{ opacity: onPodium ? 0 : 1 }}
                transition={{ duration: 0.4 }}
              >
                {Array.from({ length: n - 1 }, (_, i) => (
                  <div
                    key={i}
                    className="absolute inset-x-0 border-t-[3px] border-dashed border-white/80"
                    style={{ top: (i + 1) * lay.laneH - 1.5 }}
                  />
                ))}
                {/* 출발선 (오른쪽) */}
                <div className="absolute inset-y-0 w-1.5 bg-white/90" style={{ left: lay.startX - 10 }} />
                {/* 결승선 (왼쪽): 바둑판 무늬 */}
                <div
                  className="absolute inset-y-0"
                  style={{
                    left: lay.endX + lay.s + 2,
                    width: 14,
                    backgroundImage:
                      "linear-gradient(45deg,#4a3426 25%,transparent 25%,transparent 75%,#4a3426 75%),linear-gradient(45deg,#4a3426 25%,#fff 25%,#fff 75%,#4a3426 75%)",
                    backgroundSize: "14px 14px",
                    backgroundPosition: "0 0, 7px 7px",
                  }}
                />
              </motion.div>
              {/* 결승선 깃발 */}
              <motion.div
                className="pointer-events-none absolute"
                style={{
                  left: lay.endX + lay.s - 2,
                  top: Math.max(-6, lay.trackTop - Math.min(54, lay.s * 0.6)),
                  width: Math.min(60, lay.s * 0.7),
                  height: Math.min(60, lay.s * 0.7),
                  zIndex: 4,
                }}
                animate={{ opacity: onPodium ? 0 : 1 }}
              >
                <FinishFlag />
              </motion.div>

              {/* 시상대: 들어온 차례대로 왼쪽부터 (첫 번째가 가장 높다) */}
              {Array.from({ length: n }, (_, pos) => {
                const c = RANK_COLORS[pos];
                return (
                  <motion.div
                    key={`block-${round.id}-${pos}`}
                    className="absolute flex items-start justify-center rounded-2xl border-4 border-white/90 pt-0.5 font-bold leading-none"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: onPodium ? 1 : 0, y: onPodium ? 0 : 30 }}
                    transition={{ duration: 0.4, delay: onPodium ? pos * 0.05 : 0 }}
                    style={{
                      left: lay.blockX(pos) + 2,
                      width: lay.bw - 4,
                      bottom: 2 + lay.lift,
                      height: lay.blockH(pos),
                      background: `linear-gradient(${c.light},${c.main})`,
                      color: c.dark,
                      fontSize: Math.min(lay.blockH(n - 1) * 0.8, lay.bw * 0.5),
                      zIndex: 2,
                    }}
                  >
                    {pos + 1}
                  </motion.div>
                );
              })}

              {/* 친구들 */}
              {round.members.map((m) => {
                const sp = spots.current![m.id];
                const pos = order.indexOf(m.id);
                const arrived = pos >= 0;
                const medal = onPodium && medals.includes(pos);
                const isTarget = phase === "medal" && pos === target;
                const lit = isTarget && (glow || round.lit) && !medal;
                const talking = talk !== null && talk === pos;
                const running = phase === "run" && !arrived;
                const boosted = fast.includes(m.id);
                const mood: Mood =
                  phase === "win" ? "cheer" : talking ? "talk" : medal ? "happy" : running ? "happy" : arrived && phase === "run" ? "cheer" : lit ? "happy" : "idle";
                const g = running ? gaitAnim(m.runner.gait, lay.s, boosted) : null;
                return (
                  <motion.button
                    key={`${round.id}-${m.id}`}
                    ref={(el) => {
                      btnRefs.current[m.id] = el;
                    }}
                    onPointerDown={() => onFriend(m.id)}
                    aria-label={`${m.runner.name} 친구`}
                    className="absolute left-0 top-0 cursor-pointer"
                    style={{
                      x: sp.x,
                      y: sp.y,
                      scale: sp.sc,
                      originX: 0,
                      originY: 0,
                      width: lay.s,
                      height: lay.s,
                      zIndex: talking ? 30 : 10 + m.id,
                      touchAction: "manipulation",
                    }}
                  >
                    {lit ? (
                      <motion.span
                        className="absolute left-1/2 top-1/2 rounded-full bg-amber-200/90 ring-4 ring-amber-300/80"
                        style={{ width: "104%", height: "104%", x: "-50%", y: "-50%" }}
                        animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.6, 1, 0.6] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    ) : null}
                    {/* 응원을 받으면 뒤에 먼지가 인다 (오른쪽에서 왼쪽으로 달리니 먼지는 오른쪽) */}
                    {running && boosted ? (
                      <motion.span
                        className="pointer-events-none absolute right-[-18%] top-[52%] text-[0.9rem] text-white"
                        animate={{ opacity: [0.9, 0.2, 0.9], x: [0, 8, 0] }}
                        transition={{ duration: 0.3, repeat: Infinity }}
                        style={{ fontSize: lay.s * 0.3 }}
                      >
                        💨
                      </motion.span>
                    ) : null}
                    <motion.span
                      className="pointer-events-none absolute inset-0 block"
                      style={{ transformOrigin: "50% 100%" }}
                      animate={
                        g
                          ? g.animate
                          : walking && onPodium
                            ? { y: [0, -0.06 * lay.s, 0, -0.06 * lay.s, 0], rotate: [0, -7, 7, -7, 0] }
                            : phase === "win" || (medal && !talking)
                              ? { y: [0, -0.16 * lay.s, 0], rotate: 0 }
                              : lit
                                ? { y: [0, -0.07 * lay.s, 0], rotate: 0 }
                                : { y: 0, rotate: 0 }
                      }
                      transition={
                        g
                          ? g.transition
                          : walking && onPodium
                            ? { duration: WALK_MS / 1000, ease: "easeInOut" }
                            : phase === "win"
                              ? { duration: 0.5, repeat: Infinity, delay: (pos % 3) * 0.08 }
                              : medal && !talking
                                ? { duration: 0.45, repeat: 1 }
                                : lit
                                  ? { duration: 1, repeat: Infinity }
                                  : { duration: 0.2 }
                      }
                    >
                      <Critter spec={m.runner.spec} mood={mood} />
                    </motion.span>
                    {/* 메달 */}
                    <AnimatePresence>
                      {medal ? (
                        <motion.span
                          key="medal"
                          className="pointer-events-none absolute left-1/2 block"
                          style={{ width: "46%", height: "46%", bottom: "-4%", marginLeft: "-23%" }}
                          initial={{ scale: 0, y: -lay.s * 0.5, rotate: -30 }}
                          animate={{ scale: 1, y: 0, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 380, damping: 16 }}
                        >
                          <MedalArt rank={pos + 1} />
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                    {/* "힘내!" */}
                    {running && cheers[m.id] ? (
                      <motion.span
                        key={`cheer-${cheers[m.id]}`}
                        className="pointer-events-none absolute left-1/2 top-0 whitespace-nowrap rounded-xl border-2 border-white bg-white/95 px-1.5 text-sm text-rose-500 shadow"
                        initial={{ opacity: 1, y: -4, x: "-50%", scale: 0.7 }}
                        animate={{ opacity: 0, y: -22, x: "-50%", scale: 1 }}
                        transition={{ duration: 0.7 }}
                      >
                        힘내!
                      </motion.span>
                    ) : null}
                  </motion.button>
                );
              })}

              {/* 방금 들어온 친구: "첫 번째!" */}
              <AnimatePresence>
                {tag && phase === "run" ? (
                  <motion.div
                    key={`tag-${tag.rank}`}
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 18 }}
                    className="pointer-events-none absolute whitespace-nowrap rounded-2xl border-[3px] border-white px-3 py-1 text-xl font-bold shadow-lg short:px-2 short:py-0.5 short:text-base"
                    style={{
                      left: lay.endX + lay.s + 22,
                      top: lay.laneY(tag.id) + lay.s * 0.5,
                      y: "-50%",
                      background: RANK_COLORS[tag.rank - 1].main,
                      color: "#4a3426",
                      zIndex: 40,
                    }}
                  >
                    {ORDINAL_WORDS[tag.rank - 1]}!
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* 다른 친구가 하는 말 */}
              <AnimatePresence>
                {talk !== null && onPodium ? (
                  <motion.div
                    key={`talk-${talk}`}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 360, damping: 20 }}
                    className="pointer-events-none absolute whitespace-nowrap rounded-2xl border-[3px] border-white bg-white px-3 py-1 text-xl text-rose-500 shadow-lg short:px-2 short:py-0.5 short:text-base"
                    style={{
                      left: Math.min(Math.max(lay.blockX(talk) + lay.bw / 2, 74), box.w - 74),
                      top: Math.max(lay.standY(talk) - 6, 30),
                      x: "-50%",
                      y: "-100%",
                      zIndex: 60,
                    }}
                  >
                    나는 {ORDINAL_WORDS[talk]}!
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* 앞에서부터 세어 주는 병아리 */}
              <AnimatePresence>
                {pointer !== null && onPodium ? (
                  <motion.div
                    key="pointer"
                    className="pointer-events-none absolute left-0 top-0"
                    initial={{ opacity: 0, x: lay.blockX(pointer) + lay.bw / 2 - lay.ps * 0.2, y: lay.standY(pointer) - lay.ps * 0.5 }}
                    animate={{
                      opacity: 1,
                      x: lay.blockX(pointer) + lay.bw / 2 - lay.ps * 0.2,
                      y: [lay.standY(pointer) - lay.ps * 0.6, lay.standY(pointer) - lay.ps * 0.34],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    style={{ width: lay.ps * 0.4, height: lay.ps * 0.4, zIndex: 50 }}
                  >
                    <ChickArt mood="happy" />
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* 초록 버튼: 땅! */}
              <AnimatePresence>
                {phase === "ready" ? (
                  <motion.button
                    key="go"
                    onPointerDown={go}
                    aria-label="땅! 출발"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: [1, 1.07, 1], opacity: 1 }}
                    // 사라질 때는 따로 짧게 (두근거리는 움직임이 끝없이 이어져서, 그대로 두면 사라지지 않고 가운데 친구를 가린다)
                    exit={{ scale: 1.4, opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ scale: { duration: 1.1, repeat: Infinity }, opacity: { duration: 0.25 } }}
                    className="absolute flex cursor-pointer items-center justify-center rounded-full border-[6px] border-white bg-gradient-to-b from-green-400 to-green-600 font-bold text-white shadow-[0_8px_0_0_#15803d]"
                    style={{
                      width: Math.min(170, box.w * 0.42, box.h * 0.5),
                      height: Math.min(170, box.w * 0.42, box.h * 0.5),
                      left: "50%",
                      top: "50%",
                      marginLeft: -Math.min(170, box.w * 0.42, box.h * 0.5) / 2,
                      marginTop: -Math.min(170, box.w * 0.42, box.h * 0.5) / 2,
                      fontSize: Math.min(170, box.w * 0.42, box.h * 0.5) * 0.36,
                      zIndex: 45,
                      touchAction: "manipulation",
                    }}
                  >
                    땅!
                  </motion.button>
                ) : null}
              </AnimatePresence>
            </MotionConfig>
          ) : null}
        </div>

        <div className="flex h-11 shrink-0 items-center text-xl text-slate-500 sm:text-2xl short:hidden">{hintText}</div>
      </div>

      {/* 다 끝났을 때 */}
      <AnimatePresence>
        {banner ? (
          <motion.div
            key="done"
            initial={{ scale: 0.3, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-2 rounded-[2.5rem] border-8 border-yellow-300 bg-white/95 px-8 py-5 text-center shadow-2xl short:rounded-3xl short:border-4 short:px-6 short:py-2">
              <div className="text-2xl text-amber-500 sm:text-3xl short:text-xl">{praise}</div>
              <div className="flex gap-1.5">
                {Array.from({ length: n }, (_, i) => (
                  <motion.span
                    key={i}
                    className="inline-block h-14 w-14 sm:h-16 sm:w-16 short:h-10 short:w-10"
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.2 + i * 0.12, type: "spring", stiffness: 400 }}
                  >
                    <MedalArt rank={i + 1} />
                  </motion.span>
                ))}
              </div>
              <div className="text-3xl text-slate-700 sm:text-4xl short:text-xl">모두 잘 달렸어!</div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
