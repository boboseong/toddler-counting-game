import { AnimatePresence, MotionConfig, animate, motion, motionValue, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { saidBy } from "../lib/voices";
import { playDing, playPop, playShutter, playSoft, playWhistle, prefetchSpeech, speak, speakDuration } from "../lib/audio";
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
 *    달리는 친구를 톡톡 누르면 "힘내!" 하며 빨라진다 (응원한 친구가 앞서 나간다. 안 눌러도 알아서 달린다).
 * 2) 맨 앞 친구가 결승선에 닿는 순간 "찰칵!" 하고 모두 그 자리에 멈춘다.
 *    누가 앞인지 한눈에 보이게 친구들 사이가 넉넉히 벌어져 있다 (차례가 화면에 그대로 보여서 외울 것이 없다).
 * 3) 멈춘 채로 묻는다 (단계마다 다르다):
 *    - 가장 빠른 친구나 가장 느린 친구 하나만 (랜덤): "가장 빠른 친구는 누구야?" 또는 "가장 느린 친구는 누구야?"
 *    - 차례로 모두: "첫 번째로 빠른 친구는 누구야?" → "두 번째는?" → "세 번째는?" (두 번째 물음부터는 짧게)
 *    - 하나만: "두 번째로 빠른 친구는 누구야?" 또는 뒤에서부터 "첫 번째로 느린 친구는 누구야?"
 *    맞으면 메달을 걸고 "두 번째!" 하고, 그 친구는 바로 시상대에 올라간다 (처음 올라갈 때 "상 받으러 가자!").
 *    묻지 않은 친구들은 병아리가 세어 가며 메달을 걸어 주고 한 친구씩 바로 올라간다:
 *    가장 느린 친구를 맞혔으면 뒤에서부터(두 번째, 첫 번째), 그 밖에는 첫 번째부터.
 *    다른 친구를 누르면 틀렸다고 하지 않고 그 친구가 "나는 세 번째로 빨라!" 하고 알려 준다.
 *    또 헤매면 병아리가 앞에서부터(느린 친구를 묻는 중이면 뒤에서부터) "첫 번째, 두 번째!" 하고 세어 주고 그 친구가 빛난다.
 * 4) 시상대는 멈추면 길 아래(폰 가로에서는 결승선 너머 왼쪽)에 나타난다. 금 · 은 · 동처럼 가운데가 첫 번째로 가장 높고, 그 왼쪽이 두 번째, 오른쪽이 세 번째다 (네 번째 · 다섯 번째는 그 바깥).
 * 응원으로 누른 것은 단계 기록과 상관없고, 메달을 걸 친구를 처음에 맞혔는지만 본다.
 * 같이 하는 판(어려워한 다음 판)은 메달을 받을 친구가 처음부터 빛나고, 다른 친구는 눌러도 아무 일 없다.
 * 힌트가 있는 단계는 묻는 말이 끝나자마자(1단계) 또는 조금 기다리면(3단계) 그 친구가 빛난다 (다른 친구를 누를 수는 있다).
 */

interface Member {
  /** 이 판에서의 이름표 (달리는 줄: 위에서부터 0) */
  id: number;
  runner: Runner;
}

/** 한 물음 */
interface Ask {
  /** 맞는 친구의 차례 (0 = 가장 빠른 친구) */
  rank: number;
  /** 묻는 말 · 위쪽에 보이는 글 */
  text: string;
  label: string;
  /** 뒤(느린 쪽)에서부터 세는 물음: "두 번째로 느린 친구" */
  back: boolean;
  /** 맞혔을 때 외치는 말 */
  shout: string;
}

interface Round {
  id: number;
  members: Member[];
  /** 묻는 순서대로. 모두 묻지 않는 판은 남은 친구들에게 병아리가 세어 가며 메달을 걸어 준다 */
  asks: Ask[];
  /** 메달을 받을 친구가 처음부터 빛나고 다른 친구는 받지 않는다 (같이 하는 판) */
  lit: boolean;
  /** 그 친구가 빛나는 힌트: soon = 묻는 말이 끝나자마자 · wait = 조금 기다리면 */
  hint: "soon" | "wait" | null;
  plan: RoundPlan;
}

/** ready 출발 전 · run 달리는 중 · medal 멈춰서 묻는 중 · podium 시상대에 오르는 중 · win 끝 */
type Phase = "ready" | "run" | "medal" | "win";

/** 한참 가만히 있으면 다시 알려 준다 (한 판에 이만큼까지) */
const MAX_HINTS = 2;
/** 다 끝나고 다음 판으로 넘어가기 전에 보여 주는 시간 */
const WIN_SHOW_MS = 1500;
/** 시상대로 올라가는 시간 */
const CLIMB_MS = 650;
/** 기다리면 빛나는 힌트: 묻는 말이 끝나고 이만큼 기다리면 그 친구가 빛난다 */
const GLOW_AFTER_MS = 2500;
/** 응원은 한 번 누를 때마다 이만큼 이어진다 (초, 쌓여도 CHEER_MAX 까지) */
const CHEER_SEC = 1.1;
const CHEER_MAX = 3.2;
/**
 * 빠르기 (1초에 달리는 길의 비율).
 * 맨 앞 친구는 V_LEAD 로 달리고, 뒤 친구들은 맨 앞 친구가 닿을 때 바로 앞 친구보다 gapFor 만큼 뒤에 있도록 맞춰 달린다
 * (V_FOLLOW_MAX 까지. 이미 그 자리를 지났으면 V_CRAWL 로 거의 서 있는다). 응원을 받는 친구는 누구든 V_CHEER 로 달린다.
 */
const V_LEAD = 0.16;
const V_CHEER = 0.28;
const V_FOLLOW_MAX = 0.185;
const V_CRAWL = 0.015;
/** 멈췄을 때 앞뒤 친구 사이 (길의 비율): 친구가 많을수록 좁다. 3명 0.3 · 4명 0.23 · 5명 0.175 */
const gapFor = (n: number) => Math.min(0.3, 0.7 / Math.max(1, n - 1));
/** 섞어 묻는 단계: 이만큼은 차례로 모두 묻고, 나머지는 하나만 묻는다 (하나만 물을 때 이만큼은 느린 쪽에서부터) */
const ASK_ALL = 0.5;
const ASK_SLOW = 0.5;

interface Layout {
  /** 달릴 때 친구 그림의 크기 (px) */
  s: number;
  laneH: number;
  trackTop: number;
  /** 달리는 길의 왼쪽 끝과 폭 (옆에 시상대를 둘 때는 오른쪽만 쓴다) */
  trackLeft: number;
  trackW: number;
  laneY: (lane: number) => number;
  /** 출발할 때 · 결승선에 닿았을 때 친구 그림의 왼쪽 x */
  startX: number;
  endX: number;
  /** 시상대: 칸 폭 · 친구 그림 크기 · 그 차례 칸의 왼쪽 x · 칸 높이 · 그 위에 선 친구 그림의 위쪽 y */
  bw: number;
  ps: number;
  blockX: (rank: number) => number;
  blockH: (rank: number) => number;
  standY: (rank: number) => number;
  /** 시상대가 길 옆(왼쪽, 결승선 너머)에 있다. 아니면 길 아래에 있다 */
  side: boolean;
}

/**
 * 시상대의 칸 차례 (왼쪽부터). 금 · 은 · 동처럼 첫 번째가 가운데, 두 번째가 그 왼쪽, 세 번째가 오른쪽이고
 * 네 번째 · 다섯 번째는 그 바깥이다: 3명 [2,1,3], 4명 [4,2,1,3], 5명 [4,2,1,3,5] (여기서는 0부터 센다)
 */
function podiumOrder(n: number): number[] {
  const out = [0];
  for (let r = 1; r < n; r++) {
    if (r % 2 === 1) out.unshift(r);
    else out.push(r);
  }
  return out;
}

/**
 * 길과 시상대를 겹치지 않게 같이 놓는다 (메달을 걸면 그 친구가 바로 시상대에 올라가고, 나머지 친구는 길에 멈춰 있다).
 * 세로로 넉넉하면 길이 위, 시상대가 아래. 낮고 넓은 화면(폰 가로)에서는 시상대가 왼쪽(결승선 너머), 길이 오른쪽.
 */
function layoutFor(w: number, h: number, n: number): Layout | null {
  if (w < 60 || h < 60) return null;
  const slots = podiumOrder(n);
  const stepH = Math.min(22, h * 0.05);
  const base = Math.max(26, Math.min(48, h * 0.12));
  const blockH = (rank: number) => base + (n - 1 - rank) * stepH;
  // 아래에 둘 때
  let bw = Math.min((w - 8) / n, 170);
  let ps = Math.max(36, Math.min(bw - 4, 150, h * 0.42 - blockH(0) - 10));
  const zoneH = blockH(0) + ps + 10;
  let laneH = Math.min((h - zoneH - 10) / n, 150);
  const side = laneH < 64 && w >= h * 1.25;
  let trackLeft = 0;
  let trackW = w;
  let trackTop = (h - zoneH - 10 - laneH * n) / 2;
  let x0 = (w - bw * n) / 2;
  if (side) {
    bw = Math.min((w * 0.4) / n, 150);
    ps = Math.max(36, Math.min(bw - 4, h - blockH(0) - 24, h * 0.55));
    x0 = 4;
    trackLeft = x0 + bw * n + 8;
    trackW = w - trackLeft;
    laneH = Math.min((h - 6) / n, 150);
    trackTop = (h - laneH * n) / 2;
  }
  const s = Math.max(36, Math.min(laneH - 8, trackW * 0.24, 140));
  return {
    s,
    laneH,
    trackTop,
    trackLeft,
    trackW,
    laneY: (lane) => trackTop + lane * laneH + (laneH - s) / 2,
    startX: trackLeft + trackW - s - 6,
    endX: trackLeft + 6,
    bw,
    ps,
    blockX: (rank) => x0 + slots.indexOf(rank) * bw,
    blockH,
    standY: (rank) => h - 2 - blockH(rank) - ps * 0.97,
    side,
  };
}

/** 달리는 모습 (친구마다 다르다). u 는 그림 크기, fast 는 응원을 받는 중 */
function gaitAnim(g: Gait, u: number, fast: boolean) {
  // 천천히 달리니 발걸음도 조금 느리게 (1.40.1)
  const k = fast ? 0.62 * 1.4 : 1.4;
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
    const fast = (rank: number, text: string, label: string): Ask => ({ rank, text, label, back: false, shout: P.raceRank(rank + 1) });
    let asks: Ask[];
    if (lv.ask === "ends") {
      // 가장 빠른 친구나 가장 느린 친구 중 하나만 랜덤으로 묻는다 (맞히면 "첫 번째!" · "세 번째!" 하고 차례를 들려준다).
      // 여러 개를 묻는 것은 "차례로 모두" 판뿐이다 (1.41.2)
      asks = [
        Math.random() < 0.5
          ? fast(0, P.raceAskFastest, "가장 빠른 친구는?")
          : fast(n - 1, P.raceAskSlowest, "가장 느린 친구는?"),
      ];
    } else if (Math.random() < ASK_ALL) {
      // 차례로 모두: "첫 번째로 빠른 친구는 누구야?" → "두 번째는?" → "세 번째는?"
      asks = Array.from({ length: n }, (_, k) =>
        k === 0 ? fast(0, P.raceAskNth(1), "첫 번째로 빠른 친구는?") : fast(k, P.raceAskNext(k + 1), `${ORDINAL_WORDS[k]}는?`),
      );
    } else if (Math.random() >= ASK_SLOW) {
      const k = Math.floor(Math.random() * n);
      asks = [fast(k, P.raceAskNth(k + 1), `${ORDINAL_WORDS[k]}로 빠른 친구는?`)];
    } else {
      // 뒤에서부터 (세 번째까지만)
      const k = Math.floor(Math.random() * Math.min(3, n));
      asks = [{ rank: n - 1 - k, text: P.raceAskNthSlow(k + 1), label: `${ORDINAL_WORDS[k]}로 느린 친구는?`, back: true, shout: P.raceRight }];
    }
    return {
      id,
      members: picked.map((ri, k) => ({ id: k, runner: RACE_RUNNERS[ri] })),
      asks,
      lit: p.guided,
      hint: lv.hint ?? null,
      plan: p,
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("ready");
  /** 멈췄을 때의 차례 (앞에서부터 친구의 id) */
  const [order, setOrderState] = useState<number[]>([]);
  /** 멈췄을 때 친구마다 얼마나 왔는지 (0~1, 친구 id 로 찾는다) */
  const [stops, setStops] = useState<number[]>([]);
  /** 메달을 받은 차례들 */
  const [medals, setMedalsState] = useState<number[]>([]);
  /** 메달을 받고 시상대에 올라간 차례들 */
  const [climbed, setClimbedState] = useState<number[]>([]);
  /** 지금 몇 번째 물음인지 */
  const [qi, setQiState] = useState(0);
  /** 메달을 받을 친구가 빛난다 (또 헤맸거나 한참 가만히 있을 때 · 힌트 단계에서 조금 기다렸을 때) */
  const [glow, setGlow] = useState(false);
  /** 지금 응원을 받아 빨라진 친구들 */
  const [fast, setFast] = useState<number[]>([]);
  /** "힘내!" 표시 (친구 id → 누른 횟수) */
  const [cheers, setCheers] = useState<Record<number, number>>({});
  /** 다른 친구를 눌러서 그 친구가 말하는 중 (차례) */
  const [talk, setTalk] = useState<number | null>(null);
  /** 병아리가 앞에서부터 세어 주며 가리키는 차례 */
  const [pointer, setPointer] = useState<number | null>(null);
  /** "찰칵!" (멈춘 순간) */
  const [snap, setSnap] = useState(false);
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
  const climbedRef = useRef<number[]>([]);
  const setClimbed = (c: number[]) => {
    climbedRef.current = c;
    setClimbedState(c);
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
  /** 몇 번째로 물은 것인지 (다시 물으면 앞서 걸어 둔 "기다리면 빛나기" 는 버린다) */
  const askSeq = useRef(0);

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

  /** 달리기 셈: 친구마다 얼마나 왔는지(0~1) · 응원이 끝나는 때 · 나란할 때 누가 앞인지 */
  const sim = useRef({ p: [] as number[], boost: [] as number[], pref: [] as number[], t: 0, last: 0, on: false, raf: 0 });

  const trackX = (l: Layout, p: number) => l.startX - p * (l.startX - l.endX);

  /** 지금 누가 앞인지 (앞에서부터 친구의 id) */
  const ranked = () => {
    const s = sim.current;
    return roundRef.current.members.map((m) => m.id).sort((a, b) => s.p[b] - s.p[a] || s.pref[a] - s.pref[b]);
  };

  /** 지금 있어야 할 자리에 바로 놓는다 (화면 크기가 바뀌었을 때) */
  const placeNow = () => {
    const l = layRef.current;
    if (!l) return;
    stopMoves();
    const r = roundRef.current;
    r.members.forEach((m) => {
      const sp = spots.current![m.id];
      const rank = orderRef.current.indexOf(m.id);
      if (rank >= 0 && climbedRef.current.includes(rank)) {
        sp.x.set(l.blockX(rank) + (l.bw - l.ps) / 2);
        sp.y.set(l.standY(rank));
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
    else ask(qiRef.current);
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
      P.raceStop,
      P.raceCount,
      P.raceCountBack,
      P.raceToPodium,
      P.raceDone,
      ...round.asks.flatMap((a) => [a.text, a.shout]),
      ...round.members.map((_, i) => P.raceRank(i + 1)),
      ...round.members.flatMap((m) =>
        round.members.flatMap((_, i) => saidBy(m.runner.name, round.asks.some((a) => a.back) ? P.raceMineSlow(i + 1) : P.raceMine(i + 1))),
      ),
    ]);
    sim.current = {
      p: round.members.map(() => 0),
      boost: round.members.map(() => 0),
      // 응원이 없을 때 누가 앞설지는 판마다 다르다
      pref: shuffle(round.members.map((_, i) => i)),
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
    askSeq.current += 1;
    guard.resetRound();
    setOrder([]);
    setStops([]);
    setMedals([]);
    setClimbed([]);
    setQi(0);
    setGlow(false);
    setFast([]);
    setCheers({});
    setTalk(null);
    setPointer(null);
    setSnap(false);
    setBanner(false);
    setPhase("ready");
    setRound(newRound(roundRef.current.id + 1));
  };

  /* ---------- 달리기 ---------- */

  /**
   * 맨 앞 친구가 결승선에 닿았다: 모두 그 자리에 멈춘다.
   * 막 앞지른 참이라 앞뒤가 너무 붙어 있으면, 누가 앞인지 보이게 뒤 친구가 조금 물러나며 선다.
   */
  const freeze = () => {
    const s = sim.current;
    const l = layRef.current;
    s.on = false;
    window.cancelAnimationFrame(s.raf);
    const ids = ranked();
    const minGap = gapFor(ids.length) * 0.6;
    let front = 1;
    stopMoves();
    ids.forEach((id, k) => {
      const q = k === 0 ? 1 : Math.min(s.p[id], front - minGap);
      front = q;
      s.p[id] = q;
      if (l) moves.current.push(animate(spots.current![id].x, trackX(l, q), { duration: 0.25, ease: "easeOut" }));
    });
    setOrder(ids);
    setStops([...s.p]);
    setFast([]);
    setSnap(true);
    setPhase("medal");
    busy.current = true;
    playShutter();
    fx.haptic([20, 40, 20]);
    speak(P.raceStop, { pitch: 1.3 });
    after(1100, () => setSnap(false));
    after(Math.max(1000, speakDuration(P.raceStop) + 150), () => ask(0));
  };

  /**
   * 한 프레임. 맨 앞 친구는 제 빠르기로 달리고, 뒤 친구들은 맨 앞 친구가 결승선에 닿을 때
   * 바로 앞 친구보다 gapFor 만큼 뒤에 있도록 빠르기를 맞춘다. 응원을 받는 친구는 그와 상관없이 빨리 달려서 앞지른다.
   */
  const tick = (now: number) => {
    const s = sim.current;
    if (!s.on) return;
    const l = layRef.current;
    const dt = Math.min(0.05, Math.max(0, (now - s.last) / 1000));
    s.last = now;
    if (!isHeld() && l && dt > 0) {
      s.t += dt;
      const ids = ranked();
      const gap = gapFor(ids.length);
      const lead = ids[0];
      const left = Math.max(0.001, (1 - s.p[lead]) / (s.boost[lead] > s.t ? V_CHEER : V_LEAD));
      let home = false;
      // 앞 친구가 그때 있을 자리 (뒤 친구는 거기서 gap 만큼 뒤를 겨눈다. 제 힘으로 못 닿을 만큼 멀면 닿는 데까지만)
      let ahead = 1;
      ids.forEach((id, k) => {
        let v: number;
        if (k === 0) v = s.boost[id] > s.t ? V_CHEER : V_LEAD;
        else {
          const q = Math.min(ahead - gap, s.p[id] + V_FOLLOW_MAX * left);
          v = s.boost[id] > s.t ? V_CHEER : s.p[id] < q ? (q - s.p[id]) / left : V_CRAWL;
          ahead = Math.max(q, s.p[id]);
        }
        s.p[id] = Math.min(1, s.p[id] + v * dt);
        spots.current![id].x.set(trackX(l, s.p[id]));
        if (s.p[id] >= 0.9995) home = true;
      });
      if (home) {
        freeze();
        return;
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
    if (!s.on) return;
    s.boost[id] = Math.min(Math.max(s.boost[id], s.t) + CHEER_SEC, s.t + CHEER_MAX);
    playPop(1 + ((cheers[id] ?? 0) % 5));
    fx.haptic(10);
    setCheers((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
    setFast((f) => (f.includes(id) ? f : [...f, id]));
    const until = s.boost[id];
    after((until - s.t) * 1000 + 30, () => {
      if (sim.current.on && sim.current.boost[id] <= sim.current.t + 0.02) setFast((f) => f.filter((x) => x !== id));
    });
  };

  /* ---------- 메달 ---------- */

  /** 묻는다: "가장 빠른 친구는 누구야?" · "두 번째로 빠른 친구는 누구야?" · "두 번째는?" */
  const ask = (q: number) => {
    const r = roundRef.current;
    const text = r.asks[q].text;
    const ms = speakDuration(text);
    const seq = ++askSeq.current;
    busy.current = false;
    guard.lock(ms);
    speak(text, { pitch: 1.25 });
    scheduleIdle(ms);
    // 힌트: 묻는 말이 끝나자마자 또는 조금 기다리면 그 친구가 빛난다
    if (r.hint) {
      after(ms + (r.hint === "wait" ? GLOW_AFTER_MS : 0), () => {
        if (askSeq.current === seq && phaseRef.current === "medal" && !busy.current) setGlow(true);
      });
    }
  };

  /** 병아리가 앞에서부터 (느린 친구를 묻는 중이면 뒤에서부터) "첫 번째, 두 번째!" 하고 세어 주고, 메달을 받을 친구가 빛난다 */
  const countHint = () => {
    const r = roundRef.current;
    const a = r.asks[qiRef.current];
    const last = r.members.length - 1;
    const steps = a.back ? last - a.rank : a.rank;
    const line = a.back ? P.raceCountBack : P.raceCount;
    busy.current = true;
    askSeq.current += 1;
    clearIdle();
    setGlow(false);
    speak(line, { pitch: 1.25 });
    let t = speakDuration(line) + 100;
    for (let j = 0; j <= steps; j++) {
      const shout = P.raceRank(j + 1);
      after(t, () => {
        setPointer(a.back ? last - j : j);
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

  /** 메달을 건다 (멈춘 그 자리에서) */
  const award = (rank: number) => {
    busy.current = true;
    askSeq.current += 1;
    tries.current = 0;
    setGlow(false);
    setPointer(null);
    setMedals([...medalsRef.current, rank]);
    playDing();
    fx.haptic(15);
    fx.burstAt(btnRefs.current[orderRef.current[rank]], "stars", { count: 10 });
    const shout = roundRef.current.asks[qiRef.current].shout;
    speak(shout, { pitch: 1.3 });
    // 메달을 걸면 바로 시상대로 올라간다
    after(Math.max(950, speakDuration(shout)), () =>
      goUp(rank, () => {
        const next = qiRef.current + 1;
        setQi(next);
        if (next < roundRef.current.asks.length) ask(next);
        else finish();
      }),
    );
  };

  /** 메달을 받은 친구가 시상대의 제자리로 올라간다. 처음 올라가는 친구 때는 "상 받으러 가자!" */
  const goUp = (rank: number, then: () => void) => {
    const first = climbedRef.current.length === 0;
    setPointer(null);
    if (first) speak(P.raceToPodium, { pitch: 1.3 });
    climb(rank);
    after(first ? Math.max(CLIMB_MS + 150, speakDuration(P.raceToPodium) + 100) : CLIMB_MS + 150, then);
  };

  /** 다른 친구를 눌렀다: 그 친구가 "나는 세 번째로 빨라!" (느린 친구를 묻는 중이면 "나는 두 번째로 느려!") 하고 알려 준다 */
  const mine = (rank: number) => {
    busy.current = true;
    askSeq.current += 1;
    report.miss();
    tries.current += 1;
    playSoft();
    fx.haptic(25);
    setTalk(rank);
    const r = roundRef.current;
    const who = r.members[orderRef.current[rank]].runner.name;
    const line = saidBy(who, r.asks[qiRef.current].back ? P.raceMineSlow(r.members.length - rank) : P.raceMine(rank + 1));
    speak(line, { pitch: 1.3 });
    after(Math.max(1500, speakDuration(line) + 200), () => {
      setTalk(null);
      if (tries.current >= 2) countHint();
      else ask(qiRef.current);
    });
  };

  /**
   * 물을 것을 다 물었다: 남은 친구들에게는 병아리가 세어 가며 메달을 걸어 주고, 한 친구씩 바로 시상대에 올라간다.
   * 가장 느린 친구를 물었으면 뒤에서부터 (두 번째, 첫 번째), 그 밖에는 앞에서부터 (첫 번째, 두 번째 …).
   */
  const finish = () => {
    busy.current = true;
    clearIdle();
    const r = roundRef.current;
    const last = r.members.length - 1;
    const all = Array.from({ length: r.members.length }, (_, k) => k);
    const fromBack = r.asks.length === 1 && r.asks[0].rank === last;
    const rest = (fromBack ? all.reverse() : all).filter((k) => !medalsRef.current.includes(k));
    const step = (i: number) => {
      if (i >= rest.length) {
        win();
        return;
      }
      const rank = rest[i];
      const shout = P.raceRank(rank + 1);
      setPointer(rank);
      setMedals([...medalsRef.current, rank]);
      playPop(rank + 1);
      speak(shout, { pitch: 1.3 });
      after(Math.max(950, speakDuration(shout)), () => goUp(rank, () => step(i + 1)));
    };
    step(0);
  };

  const climb = (rank: number) => {
    const l = layRef.current;
    const id = orderRef.current[rank];
    if (!l || id === undefined) return;
    const sp = spots.current![id];
    const x = l.blockX(rank) + (l.bw - l.ps) / 2;
    const y = l.standY(rank);
    const t = { duration: CLIMB_MS / 1000, ease: "easeInOut" as const };
    setClimbed([...climbedRef.current, rank]);
    const top = Math.min(sp.y.get(), y) - l.ps * 0.35;
    playPop(rank + 1);
    moves.current.push(animate(sp.x, x, t));
    moves.current.push(animate(sp.sc, l.ps / l.s, t));
    moves.current.push(animate(sp.y, [sp.y.get(), top, y], { duration: CLIMB_MS / 1000, times: [0, 0.55, 1], ease: "easeInOut" }));
  };

  const win = () => {
    setPointer(null);
    setGlow(false);
    setPhase("win");
    // 올라가는 도중에 화면 크기가 바뀌었어도 제자리에 서게 한다
    placeNow();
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
    const rank = orderRef.current.indexOf(id);
    const r = roundRef.current;
    const target = r.asks[qiRef.current]?.rank;
    if (rank < 0 || target === undefined || medalsRef.current.includes(rank)) return;
    // 같이 하는 판: 빛나는 친구만 받는다
    if (r.lit && rank !== target) return;
    if (!guard.accept()) return;
    clearIdle();
    if (rank === target) award(rank);
    else mine(rank);
  };

  /* ---------- 그리기 ---------- */

  const locked = guard.locked;
  const target = phase === "medal" ? round.asks[qi]?.rank : undefined;
  /** 시상대는 멈춘 뒤에 나타난다 (길 아래나 옆이라 길과 겹치지 않는다) */
  const showPodium = phase === "medal" || phase === "win";
  /** 멈춘 친구(차례)의 자리 */
  const stopX = (rank: number) => (lay ? trackX(lay, stops[order[rank]] ?? 0) : 0);

  const hintText =
    phase === "ready" ? (
      "초록 버튼을 눌러요"
    ) : phase === "run" ? (
      "달리는 친구를 누르면 힘이 나요"
    ) : phase === "medal" ? (
      locked || snap ? (
        <ListenChip />
      ) : target === undefined ? (
        "병아리가 메달을 걸어 줘요"
      ) : (
        "메달을 받을 친구를 눌러요"
      )
    ) : (
      "모두 잘 달렸어요!"
    );

  const chip =
    phase === "medal" && target !== undefined && !snap ? (
      <>
        <span className="inline-block h-[1.5em] w-[1.5em]">
          <MedalArt rank={target + 1} />
        </span>
        <span>{round.asks[qi].label}</span>
      </>
    ) : phase === "medal" && !snap ? (
      // 묻지 않은 친구들에게 병아리가 세어 가며 메달을 걸어 주는 중
      <span>{pointer !== null ? `${ORDINAL_WORDS[pointer]}!` : "상 받으러 가자!"}</span>
    ) : phase === "medal" ? (
      <span>그대로 멈춰!</span>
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
            key={`${round.id}-${phase}-${qi}-${snap}`}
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
            // 달리기 · 멈추기 · 시상대에 오르기는 무슨 일이 일어났는지 알려 주는 움직임이라,
            // 기기의 "동작 줄이기" 가 켜져 있어도 그대로 보여 준다
            <MotionConfig reducedMotion="never">
              {/* 달리는 길 */}
              <motion.div
                className="absolute overflow-hidden rounded-3xl border-4 border-white/90 bg-orange-300 shadow-[0_6px_0_0_rgba(0,0,0,0.08)]"
                style={{ top: lay.trackTop, height: lay.laneH * n, left: lay.trackLeft, width: lay.trackW }}
              >
                {Array.from({ length: n - 1 }, (_, i) => (
                  <div
                    key={i}
                    className="absolute inset-x-0 border-t-[3px] border-dashed border-white/80"
                    style={{ top: (i + 1) * lay.laneH - 1.5 }}
                  />
                ))}
                {/* 출발선 (오른쪽) */}
                <div className="absolute inset-y-0 w-1.5 bg-white/90" style={{ left: lay.startX - 10 - lay.trackLeft }} />
                {/* 결승선 (왼쪽): 바둑판 무늬. 맨 앞 친구가 이 줄에 닿으면 모두 멈춘다 */}
                <div
                  className="absolute inset-y-0"
                  style={{
                    left: lay.endX - lay.trackLeft + lay.s * 0.1,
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
                  left: lay.endX + lay.s * 0.1 + 4,
                  top: Math.max(-6, lay.trackTop - Math.min(54, lay.s * 0.6)),
                  width: Math.min(60, lay.s * 0.7),
                  height: Math.min(60, lay.s * 0.7),
                  zIndex: 4,
                }}
              >
                <FinishFlag />
              </motion.div>

              {/* 시상대: 금 · 은 · 동처럼 가운데가 첫 번째 (가장 높다). 멈추면 나타나고, 메달을 받은 친구가 바로 올라간다 */}
              {Array.from({ length: n }, (_, rank) => {
                const c = RANK_COLORS[rank];
                return (
                  <motion.div
                    key={`block-${round.id}-${rank}`}
                    className="absolute flex items-start justify-center rounded-2xl border-4 border-white/90 pt-0.5 font-bold leading-none"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: showPodium ? 1 : 0, y: showPodium ? 0 : 30 }}
                    transition={{ duration: 0.3, delay: showPodium ? 0.6 + rank * 0.04 : 0 }}
                    style={{
                      left: lay.blockX(rank) + 2,
                      width: lay.bw - 4,
                      bottom: 2,
                      height: lay.blockH(rank),
                      background: `linear-gradient(${c.light},${c.main})`,
                      color: c.dark,
                      fontSize: Math.min(lay.blockH(n - 1) * 0.8, lay.bw * 0.5),
                      zIndex: 2,
                    }}
                  >
                    {rank + 1}
                  </motion.div>
                );
              })}

              {/* 친구들 */}
              {round.members.map((m) => {
                const sp = spots.current![m.id];
                const rank = order.indexOf(m.id);
                const medal = rank >= 0 && medals.includes(rank);
                const isTarget = phase === "medal" && rank === target;
                const lit = isTarget && (glow || round.lit) && !medal && !snap;
                // 1단계: 달리는 동안 친구들이 노랗게 빛나서 눌러 응원할 수 있다는 걸 알려 준다
                const cue = phase === "run" && round.hint === "soon";
                const talking = talk !== null && talk === rank;
                const running = phase === "run";
                const boosted = phase === "run" && fast.includes(m.id);
                const mood: Mood = phase === "win" ? "cheer" : talking ? "talk" : medal || running || lit ? "happy" : "idle";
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
                    {lit || cue ? (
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
                          : phase === "win" || (medal && !talking && phase === "medal")
                            ? { y: [0, -0.16 * lay.s, 0], rotate: 0 }
                            : lit
                              ? { y: [0, -0.07 * lay.s, 0], rotate: 0 }
                              : { y: 0, rotate: 0 }
                      }
                      transition={
                        g
                          ? g.transition
                          : phase === "win"
                            ? { duration: 0.5, repeat: Infinity, delay: (Math.max(0, rank) % 3) * 0.08 }
                            : medal && !talking && phase === "medal"
                              ? { duration: 0.45, repeat: 1 }
                              : lit
                                ? { duration: 1, repeat: Infinity }
                                : { duration: 0.15 }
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
                          <MedalArt rank={rank + 1} />
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                    {/* "힘내!" */}
                    {phase === "run" && cheers[m.id] ? (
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

              {/* 멈춘 순간: 번쩍 하고 "찰칵!" */}
              <AnimatePresence>
                {snap ? (
                  <motion.div
                    key="flash"
                    className="pointer-events-none absolute inset-0 rounded-3xl bg-white"
                    initial={{ opacity: 0.85 }}
                    animate={{ opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    style={{ zIndex: 44 }}
                  />
                ) : null}
              </AnimatePresence>
              <AnimatePresence>
                {snap ? (
                  <motion.div
                    key="snap"
                    // 멈춘 친구들을 가리지 않게 출발선 쪽 아래 구석에 띄운다
                    className="pointer-events-none absolute bottom-2 right-2 whitespace-nowrap rounded-3xl border-4 border-white bg-rose-400 px-5 py-1.5 text-3xl font-bold text-white shadow-lg short:px-3 short:py-0.5 short:text-xl"
                    initial={{ scale: 0.3, opacity: 0, rotate: -8 }}
                    animate={{ scale: 1, opacity: 1, rotate: -4 }}
                    exit={{ scale: 0.7, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                    style={{ zIndex: 46 }}
                  >
                    찰칵!
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* 다른 친구가 하는 말 (머리 위에. 맨 윗줄이라 자리가 없으면 옆에) */}
              <AnimatePresence>
                {talk !== null && phase === "medal"
                  ? (() => {
                      const x = stopX(talk);
                      const y = lay.laneY(order[talk] ?? 0);
                      const above = y - 6 >= 34;
                      return (
                        <motion.div
                          key={`talk-${talk}`}
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.6, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 360, damping: 20 }}
                          className="pointer-events-none absolute whitespace-nowrap rounded-2xl border-[3px] border-white bg-white px-3 py-1 text-xl text-rose-500 shadow-lg short:px-2 short:py-0.5 short:text-base"
                          style={{
                            left: Math.min(Math.max(above ? x + lay.s / 2 : x + lay.s + 62, 74), box.w - 74),
                            top: above ? y + 4 : y + lay.s * 0.32,
                            x: "-50%",
                            y: above ? "-100%" : "-50%",
                            zIndex: 60,
                          }}
                        >
                          {round.asks[qi]?.back ? `${ORDINAL_WORDS[n - 1 - talk]}로 느려!` : `나는 ${ORDINAL_WORDS[talk]}!`}
                        </motion.div>
                      );
                    })()
                  : null}
              </AnimatePresence>

              {/* 앞에서부터 세어 주는 병아리 */}
              <AnimatePresence>
                {pointer !== null && phase === "medal"
                  ? (() => {
                      // 벌써 시상대에 올라간 친구를 셀 때는 시상대 위를 가리킨다
                      const up = climbed.includes(pointer);
                      const px = up ? lay.blockX(pointer) + (lay.bw - lay.ps) / 2 + lay.ps * 0.3 : stopX(pointer) + lay.s * 0.3;
                      const py = up ? lay.standY(pointer) : lay.laneY(order[pointer] ?? 0);
                      return (
                        <motion.div
                          key="pointer"
                          className="pointer-events-none absolute left-0 top-0"
                          initial={{ opacity: 0, x: px, y: py - lay.s * 0.4 }}
                          animate={{ opacity: 1, x: px, y: [py - lay.s * 0.5, py - lay.s * 0.26] }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          style={{ width: lay.s * 0.4, height: lay.s * 0.4, zIndex: 50 }}
                        >
                          <ChickArt mood="happy" />
                        </motion.div>
                      );
                    })()
                  : null}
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
            // 시상대에 선 친구들을 가리지 않게 위쪽에 띄운다
            className={`pointer-events-none absolute inset-0 z-30 flex items-start ${lay?.side ? "justify-end pr-3 pt-1" : "justify-center pt-[15vh]"}`}
          >
            <div className="flex flex-col items-center gap-2 rounded-[2.5rem] border-8 border-yellow-300 bg-white/95 px-8 py-5 text-center shadow-2xl short:gap-0.5 short:rounded-3xl short:border-4 short:px-6 short:py-1">
              <div className="text-2xl text-amber-500 sm:text-3xl short:text-lg">{praise}</div>
              <div className="flex gap-1.5">
                {Array.from({ length: n }, (_, i) => (
                  <motion.span
                    key={i}
                    className="inline-block h-14 w-14 sm:h-16 sm:w-16 short:h-8 short:w-8"
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.2 + i * 0.12, type: "spring", stiffness: 400 }}
                  >
                    <MedalArt rank={i + 1} />
                  </motion.span>
                ))}
              </div>
              <div className="text-3xl text-slate-700 sm:text-4xl short:text-lg">모두 잘 달렸어!</div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
