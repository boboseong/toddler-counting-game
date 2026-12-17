import { AnimatePresence, animate, motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ADVENTURE_BABIES,
  ADVENTURE_MAPS,
  ADVENTURE_RULES,
  GAME_META,
  adventureMap,
  type AdventureBaby,
  type AdventureMapId,
  type GameId,
} from "../lib/data";
import { hatchedList, joinedFriends, spotIndex, type HatchedBabies, type MapSpot } from "../lib/adventure";
import { playCrack, playEggTap, playJoin, playPeep, playPop, playSparkle, speak, stopSpeaking } from "../lib/audio";
import { adventureBabyVoice, P } from "../lib/phrases";
import { said } from "../lib/voices";
import { useBack } from "../lib/backButton";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { AdventureEgg, EggShell, EggShellInside, Nest } from "../art/egg";
import { Prop } from "../art/scenery";
import { AUTO_ADVANCE_MS, useAutoAdvance } from "../hooks/useAutoAdvance";
import { useBox } from "../hooks/useBox";
import { useLandscape } from "../hooks/useLandscape";
import type { StarMeter } from "../hooks/useProgress";
import { fx } from "../fx/bus";
import { Background, TopBar } from "./ui";

/** 모험 떠나기 카드 (홈) */
export const ADVENTURE_CARD = {
  emoji: "🗺️",
  title: "모험 떠나기",
  sub: "길 끝의 알을 만나러 가요",
  bg: "linear-gradient(160deg,#a7f3d0,#34d399 45%,#0ea5e9)",
  shadow: "#0f766e",
};

/** 지도에 지금 보여 주는 장면: 병아리가 from 자리에서 to 자리로 걸어가고, 말이 끝나면 누를 수 있다 */
export interface AdventureView {
  id: number;
  from: MapSpot;
  to: MapSpot;
  /**
   * 무엇을 하러 가는지: 첫 정류장(start) · 하다 만 모험을 이어서(resume) · 다음 정류장(stop) ·
   * 갈림길 앞에서 길 고르기(fork) · 정류장 사이의 톡톡 세기 · 거품 팡팡(rest) · 둥지에서 알 깨기(treasure)
   */
  kind: "start" | "resume" | "stop" | "fork" | "rest" | "treasure";
  /** 방금 끝낸 정류장 (거기서 기다리던 친구가 줄에 들어온다) */
  stamped: number | null;
  /**
   * 걷기 전에 알을 크게 보여 주는 장면: 모험을 떠날 때 알을 처음 보여 준다(intro) ·
   * 정류장을 끝내서 알에 금이 간다(crack)
   */
  egg: "intro" | "crack" | null;
  /** 말풍선에 보여 줄 말 (문장마다 한 덩이로: 줄이 바뀌어도 문장 가운데서 끊기지 않게) */
  lines: string[];
  /** 말이 끝나서 누를 수 있다 */
  ready: boolean;
  /** 알이 깨졌다 (아기 친구가 나왔다) */
  opened: boolean;
}

interface Pt {
  x: number;
  y: number;
}

/** 병아리가 걷기 시작하기까지 · 걷는 시간(초) */
const WALK_DELAY_S = 0.55;
const WALK_S = 1.15;
/** 둥지의 알을 눈여겨보게 하는 장면(처음 보여 줄 때 · 금이 갈 때)의 길이(초). 그동안은 걷지 않고, 끝나면 걷기 시작한다 */
const EGG_SHOW_S = 1.9;
/** 알을 보여 주는 장면이 있으면 지도 장면이 이만큼 길어진다 (App 이 말이 끝난 뒤 기다리는 시간에 더한다) */
export const ADVENTURE_EGG_SHOW_MS = EGG_SHOW_S * 1000 - WALK_DELAY_S * 1000 + 200;
/** 정류장을 끝낼 때마다 알에 금이 하나씩 간다 (정류장은 많아야 4곳). 나머지 금은 둥지에서 알을 두드릴 때 간다 */
const JOURNEY_CRACKS = 4;
/** 고르는 화면(지도 고르기 · 갈림길)에서 한참 안 누르면: 한 번 더 물어 주고, 더 기다려도 안 누르면 저절로 고른다 */
const ASK_AGAIN_MS = AUTO_ADVANCE_MS + 2_000;
const AUTO_PICK_MS = AUTO_ADVANCE_MS * 3;

/* ---------- 지도의 모습 (지도마다 다른 바탕 · 길 · 그림) ---------- */

interface MapTheme {
  /** 지도 고르기 카드의 바탕 */
  card: { bg: string; shadow: string };
  /** 길: 테두리 · 바탕 · 가운데 무늬(빛깔 · 굵기 · 점선 · 끝 모양) · 걸어온 길 */
  road: {
    edge: string;
    fill: string;
    mark: { color: string; width: number; dash: string; cap: "round" | "butt" };
    walked: string;
  };
  /** 출발하는 곳 · 정류장 사이의 자리에 놓는 그림 */
  home: string;
  rest: string;
  /** 길가에 놓는 그림 (누르면 폴짝 뛴다) */
  decor: string[];
  /** 어두운 바탕 (안내 글씨를 밝게) */
  dark: boolean;
}

const MAP_THEMES: Record<AdventureMapId, MapTheme> = {
  // 풀밭: 모래 길 · 우리 집에서 출발 · 천막
  meadow: {
    card: { bg: "linear-gradient(160deg,#d9f99d,#86efac 50%,#34d399)", shadow: "#15803d" },
    road: {
      edge: "#d9b877",
      fill: "#fdebc0",
      mark: { color: "#fff", width: 4, dash: "1 13", cap: "round" },
      walked: "#fb923c",
    },
    home: "🏠",
    rest: "⛺",
    decor: ["🌷", "🦋", "🌼", "🐞", "🍄"],
    dark: false,
  },
  // 바다: 나무다리 · 돛단배에서 출발 · 야자수 섬
  sea: {
    card: { bg: "linear-gradient(160deg,#a5f3fc,#38bdf8 55%,#0284c7)", shadow: "#075985" },
    road: {
      edge: "#a8743f",
      fill: "#f0cf9c",
      mark: { color: "#d9a868", width: 23, dash: "3 12", cap: "butt" },
      walked: "#f43f5e",
    },
    home: "⛵",
    rest: "🏝️",
    decor: ["🐠", "🐳", "🦀", "🐬", "🐙"],
    dark: false,
  },
  // 우주: 별빛 길 · 로켓에서 출발 · 비행접시
  space: {
    card: { bg: "linear-gradient(160deg,#6366f1,#3730a3 50%,#6d28d9)", shadow: "#1e1b4b" },
    road: {
      edge: "#a78bfa",
      fill: "#eef2ff",
      mark: { color: "#fbbf24", width: 4.5, dash: "1 13", cap: "round" },
      walked: "#f472b6",
    },
    home: "🚀",
    rest: "🛸",
    decor: ["🪐", "⭐", "🌙", "🌟", "⭐"],
    dark: true,
  },
};

/** 밤하늘의 작은 별 자리 (늘 같은 자리에 흩어 놓는다) */
const SKY_STARS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  y: (i * 53 + 7) % 100,
  r: 1.5 + ((i * 7) % 3),
  twinkle: i % 3 === 0,
  delay: (i % 5) * 0.4,
}));

/** 지도의 바탕 그림 */
function MapBackdrop({ map }: { map: AdventureMapId }) {
  if (map === "sea") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-sky-200 via-cyan-200 to-teal-300" />
        <div className="floaty absolute -left-10 top-10 h-40 w-64 rounded-full bg-white/50 blur-md" />
        <svg className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <pattern id="adventure-waves" width="92" height="50" patternUnits="userSpaceOnUse">
              <path d="M6 14 q 7 -7 14 0 t 14 0" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
              <path d="M52 39 q 7 -7 14 0 t 14 0" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#adventure-waves)" />
        </svg>
        <div className="floaty-slow absolute right-4 top-[5.5rem] opacity-90 sm:top-24 short:right-[30%] short:top-2">
          <Prop emoji="☀️" className="text-6xl short:text-5xl" />
        </div>
      </div>
    );
  }
  if (map === "space") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-950 via-indigo-900 to-violet-700" />
        <div className="floaty absolute -left-16 top-24 h-48 w-72 rounded-full bg-fuchsia-400/20 blur-2xl" />
        <div className="floaty-slow absolute -right-10 bottom-24 h-44 w-64 rounded-full bg-sky-400/20 blur-2xl" />
        {SKY_STARS.map((s, i) => (
          <span
            key={i}
            className={`absolute rounded-full ${i % 4 === 0 ? "bg-yellow-200" : "bg-white"} ${s.twinkle ? "twinkle" : "opacity-70"}`}
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.r * 2, height: s.r * 2, animationDelay: `${s.delay}s` }}
          />
        ))}
      </div>
    );
  }
  return <Background scene="meadow" />;
}

/* ---------- 길의 모양 ---------- */

/** 지도 위의 자리들 (지도 칸의 %, 가운데 기준) */
interface MapLayout {
  /** 가운데 줄의 자리: 출발(0) · i 번째 정류장을 지나 다시 만나는 자리(i + 1) · 마지막은 둥지 */
  centers: Pt[];
  /** 정류장마다의 자리 (갈림길이면 양쪽에 하나씩, 세 갈래면 가운데에도 하나) */
  options: Pt[][];
}

/** 세 갈래 정류장 앞뒤의 길은 이만큼 더 길다 (두 갈래 정류장 앞뒤를 1 로 쳐서) */
const THREE_WAY_GAP = 1.35;
/** 세 갈래 정류장의 양쪽 길은 이만큼 더 벌린다 (가운데 정류장과 붙지 않게) */
const THREE_WAY_SPREAD = 1.12;

/**
 * 길 위의 자리. 세로 화면은 아래에서 위로, 가로 화면은 왼쪽에서 오른쪽으로 구불구불 간다:
 * 정류장은 번갈아 양쪽으로 벌어지고(갈림길은 양쪽에 하나씩: 0 쪽이 flip 쪽. 세 갈래면 1 이 가운데 줄, 2 가 반대쪽),
 * 출발 · 사이 놀이 자리 · 둥지는 가운데 줄에 놓인다.
 * flip 은 한 갈래 정류장이 처음 놓이는 쪽 (지도마다 다르다. 예전에 떠난 모험에만 한 갈래 정류장이 있다)
 */
function mapLayout(sizes: number[], landscape: boolean, flip: number): MapLayout {
  // 길을 따라 칸 사이의 거리: 세 갈래 정류장의 앞뒤는 조금 더 길게 (가운데 길의 정류장이 사이 놀이 자리와 붙지 않게)
  const gaps = sizes.flatMap((size) => (size > 2 ? [THREE_WAY_GAP, THREE_WAY_GAP] : [1, 1]));
  const total = gaps.reduce((a, b) => a + b, 0);
  const ts = [0];
  for (const g of gaps) ts.push(ts[ts.length - 1] + g / total);
  const at = (index: number, side: number): Pt => {
    const t = ts[index];
    return landscape ? { x: 7 + t * 86, y: 59 - side * 24 } : { x: 50 + side * 27, y: 92 - t * 73 };
  };
  const wide = THREE_WAY_SPREAD;
  // 한 갈래 정류장은 나올 때마다 반대쪽에 놓는다 (사이에 갈림길이 끼어도 한쪽으로 쏠리지 않게)
  let side = -flip;
  return {
    centers: Array.from({ length: sizes.length + 1 }, (_, i) => at(i * 2, 0)),
    options: sizes.map((size, i) => {
      if (size > 2) return [at(1 + i * 2, flip * wide), at(1 + i * 2, 0), at(1 + i * 2, -flip * wide)];
      if (size > 1) return [at(1 + i * 2, flip), at(1 + i * 2, -flip)];
      side = -side;
      return [at(1 + i * 2, side)];
    }),
  };
}

const num = (v: number) => v.toFixed(2);

/**
 * p 에서 q 까지의 굽은 길(3차 곡선)의 조절점 둘. 가운데 줄의 자리에서는 비스듬히 드나들고 정류장에서는 길 방향으로
 * 곧게 드나들어서, 한 갈래 길은 물결처럼 이어지고 갈림길은 가운데 자리에서 양쪽으로 갈라졌다 다시 만난다
 */
function bendCtrl(p: Pt, q: Pt, landscape: boolean, fromCenter: boolean): [Pt, Pt] {
  const ax = landscape ? q.x - p.x : 0;
  const ay = landscape ? 0 : q.y - p.y;
  const bx = landscape ? 0 : q.x - p.x;
  const by = landscape ? q.y - p.y : 0;
  const c1 = fromCenter
    ? { x: p.x + ax / 3 + bx * 0.52, y: p.y + ay / 3 + by * 0.52 }
    : { x: p.x + ax / 3, y: p.y + ay / 3 };
  const c2 = fromCenter
    ? { x: q.x - ax / 3, y: q.y - ay / 3 }
    : { x: q.x - ax / 3 - bx * 0.52, y: q.y - ay / 3 - by * 0.52 };
  return [c1, c2];
}

/** p 에서 q 까지의 굽은 길 (SVG 길의 뒷부분) */
function bend(p: Pt, q: Pt, landscape: boolean, fromCenter: boolean): string {
  const [c1, c2] = bendCtrl(p, q, landscape, fromCenter);
  return ` C ${num(c1.x)} ${num(c1.y)} ${num(c2.x)} ${num(c2.y)} ${num(q.x)} ${num(q.y)}`;
}

/** stop 번째 정류장의 side 쪽을 지나는 길: 앞의 가운데 자리 → 정류장 → 뒤의 가운데 자리 */
function legPath(layout: MapLayout, stop: number, side: number, landscape: boolean): string {
  const a = layout.centers[stop];
  const s = layout.options[stop][side];
  const b = layout.centers[stop + 1];
  return `M${num(a.x)} ${num(a.y)}${bend(a, s, landscape, true)}${bend(s, b, landscape, false)}`;
}

/* ---------- 걷는 길 (병아리와 줄지어 따라오는 알 · 친구들) ---------- */

/**
 * 병아리가 걷는 길: 출발에서 지금까지 고른 길을 따라 이어 놓은 선. 거리는 화면의 px 로 잰다
 * (줄을 선 친구들 사이가 세로 · 가로 화면에서 똑같이 벌어지게)
 */
interface Route {
  /** 출발에서 그 자리까지의 거리 */
  at: (spot: MapSpot) => number;
  /** 출발에서 s 만큼 간 곳 (지도 칸의 %). 0 보다 작으면 출발하는 곳 옆으로 줄을 선다 */
  pointAt: (s: number) => Pt;
}

/** 굽은 길 하나를 이만큼의 곧은 선으로 나눠서 잰다 */
const ROUTE_SEG = 14;

function cubicAt(p: Pt, c1: Pt, c2: Pt, q: Pt, t: number): Pt {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return { x: a * p.x + b * c1.x + c * c2.x + d * q.x, y: a * p.y + b * c1.y + c * c2.y + d * q.y };
}

function buildRoute(
  layout: MapLayout,
  stops: GameId[][],
  picks: number[],
  landscape: boolean,
  box: { w: number; h: number },
): Route {
  const kx = (box.w || 390) / 100;
  const ky = (box.h || 560) / 100;
  const home = layout.centers[0];
  const pts: Pt[] = [home];
  const len: number[] = [0];
  // marks[j]: 길을 따라 j 번째 칸까지의 거리 (spotIndex 의 차례)
  const marks: number[] = [0];
  const curve = (p: Pt, q: Pt, fromCenter: boolean) => {
    const [c1, c2] = bendCtrl(p, q, landscape, fromCenter);
    for (let t = 1; t <= ROUTE_SEG; t++) {
      const pt = cubicAt(p, c1, c2, q, t / ROUTE_SEG);
      const prev = pts[pts.length - 1];
      len.push(len[len.length - 1] + Math.hypot((pt.x - prev.x) * kx, (pt.y - prev.y) * ky));
      pts.push(pt);
    }
    marks.push(len[len.length - 1]);
  };
  for (let i = 0; i < stops.length; i++) {
    const k = stops[i].length === 1 ? 0 : picks[i];
    // 아직 고르지 않은 갈림길에서 길이 끝난다
    if (k === undefined || k < 0) break;
    const s = layout.options[i][k];
    curve(layout.centers[i], s, true);
    curve(s, layout.centers[i + 1], false);
  }
  const total = len[len.length - 1];
  // 출발하는 곳에서는 길 반대쪽 옆으로 줄을 선다 (세로 화면: 첫 정류장의 반대쪽, 가로 화면: 아래쪽)
  const first = layout.options[0];
  const tail: Pt = landscape
    ? { x: 0, y: 1 / ky }
    : { x: (first.length === 1 && first[0].x < home.x ? 1 : -1) / kx, y: 0 };
  return {
    at: (spot) => marks[Math.min(spotIndex(spot, stops.length), marks.length - 1)],
    pointAt: (s) => {
      if (s <= 0) return { x: home.x - tail.x * s, y: home.y - tail.y * s };
      if (s >= total) return pts[pts.length - 1];
      let lo = 0;
      let hi = len.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (len[mid] <= s) lo = mid;
        else hi = mid;
      }
      const f = (s - len[lo]) / Math.max(1e-6, len[hi] - len[lo]);
      return { x: pts[lo].x + (pts[hi].x - pts[lo].x) * f, y: pts[lo].y + (pts[hi].y - pts[lo].y) * f };
    },
  };
}

/** 길 위에서 병아리보다 offset 만큼 뒤에 있는 자리 (병아리가 걸으면 같은 길을 따라 걷는다) */
function Trail({
  s,
  gap,
  route,
  offset,
  z,
  children,
}: {
  s: MotionValue<number>;
  /** 줄 전체가 더 물러서는 거리 (병아리는 0) */
  gap?: MotionValue<number>;
  route: Route;
  offset: number;
  z: number;
  children: ReactNode;
}) {
  const none = useMotionValue(0);
  const g = gap ?? none;
  const left = useTransform<number, string>([s, g], ([v, more]) => `${num(route.pointAt(v - offset - more).x)}%`);
  const top = useTransform<number, string>([s, g], ([v, more]) => `${num(route.pointAt(v - offset - more).y)}%`);
  return (
    <motion.div className="pointer-events-none absolute" style={{ left, top, zIndex: z }}>
      {children}
    </motion.div>
  );
}

/** 줄을 선 알 · 친구의 몸짓: 걸을 때는 깡충깡충, 서 있을 때는 가볍게 들썩, 알이 깨진 뒤에는 다 같이 춤춘다 */
function Hopper({
  k,
  walking,
  dance,
  delay,
  children,
}: {
  /** 줄에서 몇 번째인지 (몸짓이 조금씩 어긋나게) */
  k: number;
  walking: boolean;
  dance: boolean;
  /** 걷기 시작하기까지(초) */
  delay: number;
  children: ReactNode;
}) {
  return (
    <div className="-translate-x-1/2 -translate-y-[82%]">
      <motion.div
        animate={
          dance
            ? { y: [0, -16, 0, -7, 0], rotate: [0, -13, 13, -8, 0] }
            : walking
              ? { y: [0, -12, 0, -12, 0, -12, 0], rotate: 0 }
              : { y: [0, -4, 0], rotate: 0 }
        }
        transition={
          dance
            ? { duration: 0.9, repeat: Infinity, delay: k * 0.13 }
            : walking
              ? { duration: WALK_S, delay: delay + 0.05 + k * 0.06, ease: "easeInOut" }
              : { duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: k * 0.17 }
        }
      >
        {children}
      </motion.div>
    </div>
  );
}

/** 정류장 · 사이 놀이 자리 · 둥지 · 크게 보여 주는 알의 크기 (CSS 길이) */
const STOP_SIZE = "clamp(3.4rem, min(17vw, 11.5vh), 5.75rem)";
const REST_SIZE = "clamp(2rem, min(9.5vw, 6.5vh), 3.1rem)";
const REST_ON_SIZE = "clamp(2.9rem, min(14vw, 9.5vh), 4.6rem)";
const NEST_SIZE = "clamp(4.6rem, min(24vw, 16.5vh), 8.25rem)";
const SPOT_SIZE = "clamp(6.5rem, min(40vw, 27vh), 12rem)";
/** 둥지에 앉은 알 · 껍데기의 크기와 자리 (둥지 칸에 맞춰 조금 줄이고 내려서, 알 아래쪽이 둥지에 잠긴다) */
const IN_NEST_SCALE = 0.78;
const IN_NEST_Y = "6%";
const IN_NEST: CSSProperties = { transform: `translateY(${IN_NEST_Y}) scale(${IN_NEST_SCALE})` };
const SMALL_GLYPH = "text-[clamp(1.1rem,min(5.5vw,3.8vh),1.9rem)]";

/** 누를 수 있게 된 자리 둘레에서 퍼지는 노란 고리 */
function PulseRing({ round = true }: { round?: boolean }) {
  return (
    <motion.span
      className={`pointer-events-none absolute -inset-1.5 border-[6px] border-yellow-300 ${round ? "rounded-full" : "rounded-[1.75rem]"}`}
      initial={{ opacity: 0.95, scale: 1 }}
      animate={{ opacity: 0, scale: 1.45 }}
      transition={{ duration: 1.1, repeat: Infinity }}
    />
  );
}

/** 지도 화면 맨 아래의 안내: 손가락이 통통 튀는 "눌러 봐요" */
function TapHint({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="inline-flex items-center gap-2 rounded-full bg-white/85 px-5 py-1 text-2xl text-slate-600 shadow short:text-xl"
    >
      <motion.span className="inline-block" animate={{ y: [0, -8, 0] }} transition={{ duration: 0.8, repeat: Infinity }}>
        <Glyph emoji="👆" />
      </motion.span>
      {children}
    </motion.div>
  );
}

/** 병아리가 하는 말 (지도 · 지도 고르기 위쪽의 말풍선) */
function MapSpeech({ lines }: { lines: string[] }) {
  return (
    <div className="relative z-10 flex justify-center px-4 pt-2 short:pt-0">
      <motion.div
        key={lines.join(" ")}
        initial={{ opacity: 0, y: -10, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="flex flex-wrap justify-center gap-x-2 break-keep rounded-3xl border-4 border-white bg-white/95 px-5 py-2 text-center text-2xl text-slate-700 shadow-lg sm:text-3xl short:px-4 short:py-1 short:text-lg"
      >
        {lines.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </motion.div>
    </div>
  );
}

/* ---------- 모험 지도 ----------
 * 정류장을 끝낼 때마다 돌아오는 화면. 병아리가 다음 자리로 깡충깡충 걸어간다.
 * - 알은 처음부터 길 끝의 둥지에 놓여 있다 (크기는 그대로)
 * - 정류장마다 친구가 하나씩 기다린다 (갈림길이면 길마다 하나씩). 그 정류장을 끝내면 줄에 들어와 따라온다
 * - 정류장을 끝낼 때마다 둥지의 알에 금이 하나씩 간다. 둘째부터는 금 사이로 눈이 빼꼼 보인다
 * - 말이 끝나면 도착한 자리(와 아래의 시작 버튼)를 눌러 다음 놀이를 시작한다 (한참 안 누르면 저절로 시작)
 * - 정류장마다 갈림길이다: 길이 둘 또는 셋으로 갈라지고, 놀이 하나를 누르면 병아리가 그 길로 걸어가서 놀이가 나온다
 * - 길 끝의 둥지에 닿아 알을 톡톡 두드리면 깨지면서 아기 친구가 나와 인사하고,
 *   따라온 친구들이 다 같이 춤춘다. [확인] 을 누르면 홈으로 돌아간다
 */
export function AdventureMap({
  map,
  stops,
  picks,
  done,
  fork,
  rest,
  restRounds,
  baby,
  friends,
  cheer,
  view,
  stars,
  onGo,
  onPick,
  onAskAgain,
  onOpen,
  onFinish,
  onHome,
}: {
  /** 아이가 고른 지도 */
  map: AdventureMapId;
  /** 정류장마다의 놀이 (갈라지는 길마다 하나: 둘 또는 셋) */
  stops: GameId[][];
  /** 정류장마다 고른 쪽 (갈림길이 아니면 0, 아직 안 고른 갈림길은 -1) */
  picks: number[];
  /** 끝낸 정류장 수 (그만큼 친구가 따라오고 알에 금이 갔다) */
  done: number;
  /** 지금 길을 고르는 갈림길 (갈림길 앞에 서 있을 때) */
  fork: number | null;
  /** 지금 가는 사이 놀이 자리에서 할 놀이와 판 수 (그 자리로 가는 장면일 때) */
  rest: GameId | null;
  restRounds: number;
  /** 알에 든 아기 친구 (알이 깨질 때까지 보여 주지 않는다) */
  baby: AdventureBaby;
  /** 정류장마다 기다리는 친구 (그림 열쇠. 갈림길이면 길마다 하나씩) */
  friends: string[][];
  /** 길가에서 응원하는 친구 (이 지도의 알에서 나온 친구들, 그림 열쇠) */
  cheer: string[];
  view: AdventureView;
  stars: StarMeter;
  /** 도착한 자리의 놀이를 시작한다 */
  onGo: () => void;
  /** 갈림길에서 side 쪽 길을 골랐다 */
  onPick: (side: number) => void;
  /** 갈림길에서 한참 안 골랐다: 한 번 더 물어 준다 */
  onAskAgain: () => void;
  /** 알을 다 두드렸다: 알이 깨진다 */
  onOpen: () => void;
  /** 알이 깨진 뒤 [확인] */
  onFinish: () => void;
  onHome: () => void;
}) {
  const landscape = useLandscape();
  const theme = MAP_THEMES[map];
  const count = stops.length;
  const sizes = useMemo(() => stops.map((opts) => opts.length), [stops]);
  const layout = useMemo(() => mapLayout(sizes, landscape, adventureMap(map).side), [sizes, landscape, map]);
  const [boxRef, box] = useBox<HTMLDivElement>();
  const route = useMemo(() => buildRoute(layout, stops, picks, landscape, box), [layout, stops, picks, landscape, box]);
  /** 줄을 선 알 · 친구의 크기(px) */
  const unit = Math.max(24, Math.min(42, Math.min((box.w || 390) * 0.08, (box.h || 560) * 0.066)));
  const treasure = view.kind === "treasure";
  const choosing = view.kind === "fork" && fork !== null;
  const canPick = view.ready && choosing;
  const canGo = view.ready && !treasure && !choosing;
  const canOpen = view.ready && treasure && !view.opened;
  const canFinish = view.ready && view.opened;
  /** 걷기 시작하기까지: 알을 크게 보여 주는 장면이면 그 뒤에 걷는다 */
  const walkDelay = view.egg !== null ? EGG_SHOW_S + 0.2 : WALK_DELAY_S;

  /** 정류장 i 의 k 쪽 길: 그 길로 간다(또는 갈 수 있다) · 고르지 않은 길이다 */
  const taken = (i: number, k: number) => stops[i].length === 1 || picks[i] === k;
  const open = (i: number, k: number) => taken(i, k) || picks[i] < 0;

  // 길: 가지 않은 갈래는 흐리게 따로 그린다
  const roads = useMemo(() => {
    const main: string[] = [];
    const dim: string[] = [];
    stops.forEach((opts, i) =>
      opts.forEach((_, k) =>
        (opts.length === 1 || picks[i] === k || picks[i] < 0 ? main : dim).push(legPath(layout, i, k, landscape)),
      ),
    );
    return { main: main.join(" "), dim: dim.join(" ") };
  }, [stops, picks, layout, landscape]);

  // 걸어온 길 (지금 걸어가는 칸까지, 고른 길을 따라)
  const walked = useMemo(() => {
    const upTo = spotIndex(view.to, count);
    let d = `M${num(layout.centers[0].x)} ${num(layout.centers[0].y)}`;
    for (let i = 0; i < count; i++) {
      const k = stops[i].length === 1 ? 0 : picks[i];
      if (k < 0 || 1 + i * 2 > upTo) break;
      const s = layout.options[i][k];
      d += bend(layout.centers[i], s, landscape, true);
      if (2 + i * 2 > upTo) break;
      d += bend(s, layout.centers[i + 1], landscape, false);
    }
    return d;
  }, [view.to, count, stops, picks, layout, landscape]);

  // 세로 화면의 세 갈래 갈림길에서는 가운데 길의 정류장이 병아리 바로 위라서, 병아리가 옆으로 한 걸음 비켜서서 묻는다.
  // 따라온 친구들은 왔던 길에 줄을 서 있으니 그 반대쪽으로 (가운데 길로 왔거나 출발하는 곳이면 왼쪽으로)
  const aside = useMemo(() => {
    if (!choosing || landscape || fork === null || (stops[fork]?.length ?? 0) < 3) return 0;
    const came = fork > 0 ? layout.options[fork - 1]?.[stops[fork - 1].length === 1 ? 0 : picks[fork - 1]] : undefined;
    const dir = came && came.x < layout.centers[fork].x - 0.5 ? 1 : -1;
    return dir * unit * 1.7;
  }, [choosing, landscape, fork, stops, picks, layout, unit]);
  // 병아리가 걷는 길 위의 자리. 둥지에서는 조금 앞에 멈춰 선다 (둥지의 알을 가리지 않게)
  const sFrom = route.at(view.from);
  const sTo = route.at(view.to) - (view.to.at === "chest" ? unit * 2.95 : 0);
  const s = useMotionValue(sFrom);
  const walkedView = useRef(-1);
  useEffect(() => {
    // 다 걸은 뒤에 화면이 돌아가면 다시 걷지 않고 그 자리에 선다
    if (walkedView.current === view.id) {
      s.set(sTo);
      return;
    }
    s.set(sFrom);
    const controls = animate(s, sTo, {
      duration: WALK_S,
      delay: walkDelay,
      ease: "easeInOut",
      onComplete: () => {
        walkedView.current = view.id;
      },
    });
    return () => controls.stop();
  }, [view.id, sFrom, sTo, walkDelay, s]);

  // 사이 놀이 자리에서는 놀이 그림이 판 수만큼 옆으로 늘어서니, 그림을 가리지 않게 줄이 조금 더 물러선다
  const lineGapTo = view.to.at === "rest" ? Math.max(0, restRounds - 1) * unit * 0.45 : 0;
  const lineGap = useMotionValue(lineGapTo);
  useEffect(() => {
    const controls = animate(lineGap, lineGapTo, { duration: 0.5, ease: "easeOut" });
    return () => controls.stop();
  }, [lineGap, lineGapTo]);

  // 병아리가 도착했는지 (도착하면 그 자리가 통통 뛴다)
  const [arrivedAt, setArrivedAt] = useState(-1);
  const arrived = arrivedAt === view.id;
  useEffect(() => {
    const t = window.setTimeout(() => setArrivedAt(view.id), (walkDelay + WALK_S) * 1000);
    return () => window.clearTimeout(t);
  }, [view.id, walkDelay]);

  /* ----- 알 ----- */

  /** 정류장을 끝내서 간 금의 수 */
  const journeyCracks = Math.min(done, JOURNEY_CRACKS);
  // 둥지의 알을 눈여겨보게 하는 중인 장면 · 금이 간 장면 (장면이 바뀌면 저절로 처음으로)
  const [spotAt, setSpotAt] = useState(-1);
  const [crackedAt, setCrackedAt] = useState(-1);
  const spot = spotAt === view.id;
  const cracked = view.egg !== "crack" || crackedAt === view.id;
  const nestRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (view.egg === null) return;
    const id = view.id;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const t0 = view.egg === "crack" ? 550 : 250;
    at(t0, () => {
      setSpotAt(id);
      if (view.egg === "intro") {
        playSparkle();
        fx.burstAt(nestRef.current, "sparkle", { count: 10 });
      }
    });
    if (view.egg === "crack") {
      at(t0 + 650, () => {
        setCrackedAt(id);
        playCrack();
        fx.burstAt(nestRef.current, "sparkle", { count: 12 });
        fx.haptic([15, 40, 15]);
      });
      // 둘째 금부터는 알 속에서 작은 소리가 난다
      if (journeyCracks >= 2) at(t0 + 1150, playPeep);
    }
    at(EGG_SHOW_S * 1000, () => setSpotAt(-1));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [view.id, view.egg, journeyCracks]);

  // 둥지: 병아리가 닿으면 알을 두드릴 수 있고, 두드릴 때마다 금이 더 간다. 다 두드리면 깨진다
  const inNest = treasure && arrived && !view.opened;
  const [tapState, setTapState] = useState({ id: -1, n: 0 });
  const taps = tapState.id === view.id ? tapState.n : 0;
  const tapEgg = () => {
    if (!canOpen) return;
    const n = taps + 1;
    setTapState({ id: view.id, n });
    playEggTap(n);
    fx.haptic(18);
    if (n >= ADVENTURE_RULES.eggTaps) {
      onOpen();
      return;
    }
    playCrack();
    fx.burstAt(nestRef.current, "sparkle", { count: 8 });
  };
  // 알이 깨지면 아기 친구가 둥지에서 폴짝 뛰어나와 지도 가운데에서 크게 인사한다
  const [helloAt, setHelloAt] = useState(-1);
  const hello = view.opened && helloAt === view.id;
  useEffect(() => {
    if (!view.opened) return;
    const id = view.id;
    const t = window.setTimeout(() => setHelloAt(id), 850);
    return () => window.clearTimeout(t);
  }, [view.id, view.opened]);
  /** 지금 알에 보이는 금 */
  const cracks = taps > 0 ? JOURNEY_CRACKS + taps : cracked ? journeyCracks : Math.max(0, journeyCracks - 1);

  /* ----- 친구들 ----- */

  /** 줄지어 따라오는 친구들 (따라온 차례대로) */
  const line = useMemo(() => joinedFriends(friends, picks, done), [friends, picks, done]);
  // 방금 끝낸 정류장의 친구가 줄에 폴짝 들어온다
  const joinRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (view.stamped === null) return;
    const t = window.setTimeout(() => {
      playJoin();
      fx.burstAt(joinRef.current, "hearts", { count: 8 });
      fx.haptic([10, 30, 10]);
    }, 320);
    return () => window.clearTimeout(t);
  }, [view.id, view.stamped]);

  // 한참 안 누르면 저절로 넘어간다 (시작 · 알 깨기 · 확인).
  // 갈림길에서는 한 번 더 물어 주고, 그래도 한참 안 고르면 아무 길로나 간다
  useAutoAdvance(canGo, onGo);
  useAutoAdvance(canOpen, onOpen);
  useAutoAdvance(canFinish, onFinish);
  useAutoAdvance(canPick, onAskAgain, ASK_AGAIN_MS);
  useAutoAdvance(canPick, () => onPick(Math.floor(Math.random() * (stops[fork ?? 0]?.length ?? 1))), AUTO_PICK_MS);

  // 길가: 가운데 줄 자리의 바깥쪽 가장자리에 번갈아 놓는다 (정류장과 겹치지 않는 자리).
  // 이 지도의 알에서 나온 친구들이 먼저 서서 응원하고, 남는 자리에는 지도의 꾸밈을 놓는다
  const decor = useMemo(
    () =>
      layout.centers.slice(0, -1).map((c, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        return {
          emoji: cheer[i] ?? theme.decor[i % theme.decor.length],
          friend: i < cheer.length,
          pt: landscape ? { x: c.x, y: side > 0 ? 9 : 97 } : { x: side > 0 ? 91 : 9, y: c.y },
        };
      }),
    [layout, landscape, theme, cheer],
  );
  /** 응원하는 때: 친구가 줄에 들어올 때 · 알이 깨졌을 때 */
  const cheering = view.opened || (view.stamped !== null && !arrived);

  const restOn = (i: number) => view.kind === "rest" && view.to.at === "rest" && view.to.stop === i;
  const roadProps = { vectorEffect: "non-scaling-stroke" as const };
  const mark = theme.road.mark;
  const nestPt = layout.centers[count];
  const walking = !arrived && (!choosing || aside !== 0);
  const followerSize = unit * 1.08;
  /** 줄에서 k 번째(0부터) 친구가 병아리보다 뒤에 서는 거리 */
  const behind = (k: number) => unit * (1.5 + k * 1.04);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <MapBackdrop map={map} />
      <TopBar onHome={onHome} stars={stars} title={ADVENTURE_CARD.title} emoji={ADVENTURE_CARD.emoji} />
      <MapSpeech lines={view.lines} />

      {/* 지도 */}
      <div ref={boxRef} className="relative z-10 mx-auto min-h-0 w-full max-w-5xl flex-1">
        <svg
          className="absolute inset-0 h-full w-full overflow-visible"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {roads.dim ? (
            <g opacity={0.45}>
              <path d={roads.dim} stroke={theme.road.edge} strokeWidth={30} {...roadProps} />
              <path d={roads.dim} stroke={theme.road.fill} strokeWidth={23} {...roadProps} />
            </g>
          ) : null}
          <path d={roads.main} stroke={theme.road.edge} strokeWidth={30} {...roadProps} />
          <path d={roads.main} stroke={theme.road.fill} strokeWidth={23} {...roadProps} />
          <path
            d={roads.main}
            stroke={mark.color}
            strokeWidth={mark.width}
            strokeDasharray={mark.dash}
            strokeLinecap={mark.cap}
            {...roadProps}
          />
          <path d={walked} stroke={theme.road.walked} strokeWidth={5} strokeDasharray="1 13" {...roadProps} />
        </svg>

        {/* 길가의 꾸밈 · 응원하는 친구들 */}
        {decor.map((d, i) => (
          <span
            key={`decor-${i}`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${d.friend ? "" : "opacity-90"}`}
            style={{ left: `${d.pt.x}%`, top: `${d.pt.y}%` }}
          >
            <motion.span
              className="block"
              animate={d.friend && cheering ? { y: [0, -12, 0, -6, 0] } : { y: 0 }}
              transition={d.friend && cheering ? { duration: 0.8, repeat: Infinity, delay: i * 0.15 } : { duration: 0.2 }}
            >
              <Prop
                emoji={d.emoji}
                base={d.friend && cheering ? "cheer" : "idle"}
                className={d.friend ? "text-[clamp(1.5rem,min(7.5vw,5vh),2.5rem)]" : "text-[clamp(1.3rem,min(6.5vw,4.4vh),2.2rem)]"}
              />
            </motion.span>
          </span>
        ))}

        {/* 출발하는 곳 */}
        <span
          className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-white/90 shadow"
          style={{ left: `${layout.centers[0].x}%`, top: `${layout.centers[0].y}%`, width: REST_SIZE, height: REST_SIZE }}
        >
          <Glyph emoji={theme.home} className={SMALL_GLYPH} />
        </span>

        {/* 정류장 사이의 자리 (톡톡 세기 · 거품 팡팡). 그리로 가는 장면에서는 할 놀이를 판 수만큼 보여 준다 */}
        {stops.slice(0, -1).map((_, i) => {
          const pt = layout.centers[i + 1];
          const on = restOn(i);
          const rounds = on && rest ? Math.max(1, restRounds) : 0;
          return (
            <motion.button
              key={`rest-${i}`}
              onClick={on && canGo ? onGo : undefined}
              disabled={!(on && canGo)}
              aria-label={on && rest ? `${GAME_META[rest].title} ${rounds}판 시작` : "정류장 사이"}
              animate={on && arrived ? { scale: [1, 1.1, 1] } : { scale: 1 }}
              transition={on && arrived ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-0.5 rounded-full border-4 shadow ${
                on ? "z-10 border-yellow-200 bg-white px-1.5" : "border-white bg-white/85"
              }`}
              style={{
                left: `${pt.x}%`,
                top: `${pt.y}%`,
                minWidth: on ? REST_ON_SIZE : REST_SIZE,
                height: on ? REST_ON_SIZE : REST_SIZE,
              }}
            >
              {on && canGo ? <PulseRing /> : null}
              {on && rest ? (
                Array.from({ length: rounds }).map((__, r) => (
                  <Glyph
                    key={r}
                    emoji={GAME_META[rest].emoji}
                    mood="happy"
                    className={
                      rounds > 1
                        ? "text-[clamp(1.25rem,min(6.2vw,4.3vh),2.1rem)]"
                        : "text-[clamp(1.7rem,min(8.5vw,5.8vh),2.9rem)]"
                    }
                  />
                ))
              ) : (
                <Glyph emoji={theme.rest} className={SMALL_GLYPH} />
              )}
            </motion.button>
          );
        })}

        {/* 정류장 (갈림길이면 양쪽에 하나씩, 세 갈래면 가운데에도 하나) */}
        {stops.map((opts, i) =>
          opts.map((g, k) => {
            const pt = layout.options[i][k];
            const meta = GAME_META[g];
            const mine = taken(i, k);
            const cleared = mine && i < done;
            const on = mine && view.to.at === "stop" && view.to.stop === i && !treasure;
            // 갈림길 앞에서 고를 수 있는 놀이 (둘 또는 셋)
            const choice = choosing && fork === i;
            // 가지 않은 길
            const skipped = !open(i, k);
            const ahead = !cleared && !on && !choice && !skipped;
            const tappable = (on && canGo) || (choice && canPick);
            return (
              <motion.button
                key={`stop-${i}-${k}`}
                onClick={choice && canPick ? () => onPick(k) : on && canGo ? onGo : undefined}
                disabled={!tappable}
                aria-label={
                  choice ? `${meta.title} 길로 가기` : on ? `${meta.title} 시작` : `정류장 ${i + 1}: ${meta.title}`
                }
                animate={
                  choice && view.ready
                    ? { scale: [1, 1.1, 1], rotate: [0, k === 0 ? -4 : k === opts.length - 1 ? 4 : 0, 0] }
                    : on && arrived
                      ? { scale: [1, 1.09, 1], rotate: 0 }
                      : { scale: skipped ? 0.78 : 1, rotate: 0 }
                }
                transition={
                  choice && view.ready
                    ? { duration: 1, repeat: Infinity, delay: k / opts.length }
                    : on && arrived
                      ? { duration: 0.9, repeat: Infinity }
                      : { duration: 0.2 }
                }
                className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 shadow-lg ${
                  on || choice ? "z-10 border-yellow-200" : "border-white"
                }`}
                style={{
                  left: `${pt.x}%`,
                  top: `${pt.y}%`,
                  width: STOP_SIZE,
                  height: STOP_SIZE,
                  background: meta.bg,
                  filter: skipped ? "saturate(0.15)" : ahead ? "saturate(0.45)" : undefined,
                  opacity: skipped ? 0.45 : ahead ? 0.72 : 1,
                }}
              >
                {tappable ? <PulseRing /> : null}
                <Glyph
                  emoji={meta.emoji}
                  mood={on || choice ? "happy" : undefined}
                  className="text-[clamp(2rem,min(10.5vw,7vh),3.6rem)] drop-shadow"
                />
                {cleared ? (
                  <motion.span
                    ref={view.stamped === i ? joinRef : undefined}
                    key={view.stamped === i ? `heart-${view.id}` : "heart"}
                    className="absolute -right-2 -top-2 text-[clamp(1.3rem,min(6.5vw,4.4vh),2.2rem)] leading-none drop-shadow"
                    initial={view.stamped === i ? { scale: 2.6, opacity: 0 } : false}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 420, damping: 15 }}
                  >
                    <Glyph emoji="💖" />
                  </motion.span>
                ) : null}
              </motion.button>
            );
          }),
        )}

        {/* 정류장에서 기다리는 친구 (그 정류장을 끝내면 줄에 들어온다. 가지 않은 길의 친구는 흐려진다) */}
        {stops.map((opts, i) =>
          opts.map((_, k) => {
            const pt = layout.options[i][k];
            const f = friends[i]?.[k];
            const waiting = !(taken(i, k) && i < done);
            const skipped = !open(i, k);
            const lively = !skipped && ((choosing && fork === i) || (view.to.at === "stop" && view.to.stop === i));
            // 세로 화면에서는 정류장의 바깥쪽 옆, 가로 화면에서는 오른쪽 옆 (병아리는 정류장 위에 선다)
            const side = landscape || pt.x >= 50 ? 1 : -1;
            return (
              <AnimatePresence key={`friend-${i}-${k}`}>
                {f !== undefined && waiting ? (
                  <motion.span
                    className="pointer-events-none absolute z-10"
                    style={{
                      left: `calc(${pt.x}% + ${side} * ${STOP_SIZE} * 0.6)`,
                      top: `calc(${pt.y}% + ${STOP_SIZE} * ${landscape ? 0.16 : 0.3})`,
                      fontSize: followerSize,
                      filter: skipped ? "saturate(0.2)" : undefined,
                    }}
                    initial={false}
                    animate={{ opacity: skipped ? 0.4 : 1, scale: skipped ? 0.8 : 1 }}
                    exit={{ opacity: 0, scale: 0.3, y: -unit }}
                    transition={{ duration: 0.25 }}
                  >
                    <span className="block -translate-x-1/2 -translate-y-1/2">
                      <Glyph emoji={f} mood={lively ? "happy" : "idle"} className="drop-shadow" />
                    </span>
                  </motion.span>
                ) : null}
              </AnimatePresence>
            );
          }),
        )}

        {/* 길 끝의 둥지: 알이 처음부터 놓여 있고, 정류장을 끝낼 때마다 금이 간다. 병아리가 닿은 뒤 톡톡 두드리면 깨지면서 아기 친구가 나온다 */}
        <motion.button
          ref={nestRef}
          id="adventure-nest"
          onClick={canOpen ? tapEgg : undefined}
          disabled={!canOpen}
          aria-label={view.opened ? `알에서 나온 ${baby.name}` : inNest ? "알 두드리기" : "둥지"}
          animate={view.opened ? { scale: [1, 1.06, 1] } : { scale: 1 }}
          transition={view.opened ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
          // 병아리가 둥지에 왔을 때는 둥지가 병아리보다 앞에 온다 (알을 가리지 않게)
          className={`absolute -translate-x-1/2 -translate-y-1/2 ${treasure ? "z-[21]" : "z-10"}`}
          style={{ left: `${nestPt.x}%`, top: `${nestPt.y}%`, width: NEST_SIZE, height: NEST_SIZE }}
        >
          {/* 알을 처음 보여 줄 때 · 금이 갈 때는 둥지가 환하게 빛난다 */}
          <AnimatePresence>
            {spot ? (
              <motion.span
                key="glow"
                className="pointer-events-none absolute -inset-[16%] rounded-full bg-yellow-100/80 blur-md"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: [0.9, 0.55, 0.9], scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 0.8, repeat: Infinity }, scale: { duration: 0.25 } }}
              />
            ) : null}
          </AnimatePresence>
          {canOpen || spot ? <PulseRing /> : null}
          <span className="absolute inset-0">
            <Nest map={map} part="back" />
          </span>
          {view.opened ? (
            <>
              <span className="absolute inset-0" style={IN_NEST}>
                <EggShellInside map={map} />
              </span>
              <motion.span
                className="absolute inset-0 flex items-center justify-center"
                style={{ fontSize: `calc(${NEST_SIZE} / 1.15)` }}
                initial={{ y: "30%", scale: 0.3, opacity: 1 }}
                animate={hello ? { y: "-75%", scale: 0.5, opacity: 0 } : { y: "-10%", scale: 0.66, opacity: 1 }}
                transition={hello ? { duration: 0.18 } : { type: "spring", stiffness: 240, damping: 13, delay: 0.12 }}
              >
                <Glyph emoji={baby.emoji} mood="cheer" />
              </motion.span>
              <span className="absolute inset-0" style={IN_NEST}>
                <EggShell map={map} part="bottom" />
              </span>
              <motion.span
                className="absolute inset-0"
                initial={{ scale: IN_NEST_SCALE, x: "0%", y: IN_NEST_Y, rotate: 0, opacity: 1 }}
                animate={{ scale: IN_NEST_SCALE, x: "70%", y: "-105%", rotate: 170, opacity: [1, 1, 0] }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              >
                <EggShell map={map} part="top" />
              </motion.span>
            </>
          ) : (
            // 알: 금이 갈 때 · 두드릴 때 크게 흔들리고, 눈여겨보게 할 때와 두드리기를 기다릴 때는 계속 까딱거린다.
            // 그 밖에는 가끔 살짝 움찔한다 (속에 누가 있는 것처럼)
            <motion.span
              key={`egg-${cracks}-${spot ? 1 : 0}-${inNest ? 1 : 0}`}
              className="absolute inset-0"
              initial={false}
              style={{ scale: IN_NEST_SCALE, y: IN_NEST_Y, originY: 0.9 }}
              animate={{
                rotate:
                  taps > 0 || (spot && cracked && view.egg === "crack")
                    ? [0, -13, 13, -8, 8, 0]
                    : spot || inNest
                      ? [0, -6, 6, -4, 4, 0]
                      : [0, -3, 3, 0],
              }}
              transition={
                taps > 0
                  ? { duration: 0.5 }
                  : spot
                    ? { duration: 0.7, repeat: Infinity, repeatDelay: 0.25 }
                    : inNest
                      ? { duration: 1.1, repeat: Infinity, repeatDelay: 0.4 }
                      : { duration: 0.6, repeat: Infinity, repeatDelay: 3.4, delay: 1.2 }
              }
            >
              <AdventureEgg map={map} cracks={cracks} peek={cracks >= 2} />
            </motion.span>
          )}
          <span className="absolute inset-0">
            <Nest map={map} part="front" />
          </span>
        </motion.button>
        {/* 줄지어 따라오는 친구들 (병아리 뒤로 따라온 차례대로) */}
        {line.map((f, j) => {
          const fresh = view.stamped !== null && j === line.length - 1;
          return (
            <Trail key={`line-${j}`} s={s} gap={lineGap} route={route} offset={behind(j)} z={19 - Math.min(j, 6)}>
              <Hopper k={j + 1} walking={walking} dance={view.opened} delay={walkDelay}>
                <motion.span
                  key={fresh ? `join-${view.id}` : "in"}
                  className="block"
                  style={{ fontSize: followerSize }}
                  initial={fresh ? { scale: 0, y: -unit * 1.2 } : false}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 380, damping: 14 }}
                >
                  <Glyph emoji={f} mood={view.opened ? "cheer" : walking ? "happy" : "idle"} className="drop-shadow" />
                </motion.span>
              </Hopper>
            </Trail>
          );
        })}

        {/* 병아리 */}
        <Trail s={s} route={route} offset={0} z={20}>
          <motion.div
            className="-translate-x-1/2 -translate-y-full"
            style={{
              marginTop: `calc(${view.to.at === "stop" ? STOP_SIZE : view.to.at === "chest" ? REST_SIZE : REST_ON_SIZE} * -0.36)`,
            }}
            initial={false}
            animate={{ x: aside }}
            transition={{ duration: WALK_S, delay: aside !== 0 ? walkDelay : 0, ease: "easeInOut" }}
          >
            <motion.div
              animate={
                view.opened
                  ? { y: [0, -16, 0, -7, 0], rotate: [0, 10, -10, 6, 0] }
                  : walking
                    ? { y: [0, -18, 0, -18, 0, -18, 0], rotate: 0 }
                    : { y: [0, -7, 0], rotate: 0 }
              }
              transition={
                view.opened
                  ? { duration: 0.9, repeat: Infinity }
                  : walking
                    ? { duration: WALK_S, delay: walkDelay, ease: "easeInOut" }
                    : { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <Chick
                mood={view.opened ? "cheer" : view.ready ? "happy" : "talk"}
                className="text-[clamp(2.3rem,min(11vw,7.5vh),3.8rem)] drop-shadow-lg"
              />
            </motion.div>
          </motion.div>
        </Trail>

        {/* 알에서 나온 아기 친구: 둥지에서 지도 가운데로 뛰어나와 크게 인사한다 (아래에 이름) */}
        {hello ? (
          <motion.div
            key={`hello-${view.id}`}
            className="pointer-events-none absolute z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            initial={{ left: `${num(nestPt.x)}%`, top: `${num(nestPt.y)}%`, scale: 0.25, opacity: 0 }}
            animate={{ left: "50%", top: "46%", scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 170, damping: 16, opacity: { duration: 0.15 } }}
          >
            <span className="absolute -inset-[10%] rounded-full bg-white/70 blur-md" />
            <motion.span
              className="relative block"
              style={{ fontSize: SPOT_SIZE }}
              animate={{ y: [0, -14, 0, -6, 0], rotate: [0, -8, 8, -5, 0] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            >
              <Glyph emoji={baby.emoji} mood="cheer" className="drop-shadow-lg" />
            </motion.span>
            <span className="relative -mt-1 whitespace-nowrap rounded-full border-4 border-white bg-white/95 px-4 py-0.5 text-[clamp(1.2rem,min(6vw,4vh),2rem)] text-pink-500 shadow">
              {baby.name}
            </span>
          </motion.div>
        ) : null}
      </div>

      {/* 말이 끝나면 시작 버튼 · 눌러 봐요 · 확인 */}
      <div className="relative z-10 flex h-[clamp(3.6rem,10vh,5rem)] shrink-0 items-center justify-center pb-2 short:h-[3.25rem] short:pb-1.5">
        <AnimatePresence mode="wait">
          {canGo ? (
            <motion.button
              key="go"
              onClick={onGo}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [1, 1.06, 1], opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ scale: { duration: 1, repeat: Infinity }, opacity: { duration: 0.2 } }}
              whileTap={{ scale: 0.9 }}
              className="rounded-full border-4 border-white bg-white px-10 py-1.5 text-3xl text-pink-500 shadow-[0_6px_0_0_rgba(0,0,0,0.18)] sm:text-4xl short:py-0 short:text-2xl short:shadow-[0_4px_0_0_rgba(0,0,0,0.18)] short:sm:text-2xl"
            >
              시작! <Glyph emoji="▶" className="text-[0.8em]" />
            </motion.button>
          ) : canPick ? (
            <TapHint key="pick">가고 싶은 길을 눌러 봐요</TapHint>
          ) : canOpen ? (
            <TapHint key="open">알을 톡톡 두드려 봐요</TapHint>
          ) : canFinish ? (
            <motion.button
              key="finish"
              onClick={onFinish}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [1, 1.06, 1], opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ scale: { duration: 1, repeat: Infinity }, opacity: { duration: 0.2 } }}
              whileTap={{ scale: 0.9 }}
              className="rounded-full border-4 border-white bg-emerald-400 px-10 py-1.5 text-3xl text-white shadow-[0_6px_0_0_#059669] short:py-0 short:text-2xl short:shadow-[0_4px_0_0_#059669]"
            >
              확인 <Glyph emoji="✔" />
            </motion.button>
          ) : (
            <motion.span key="wait" exit={{ opacity: 0 }} className={`text-lg ${theme.dark ? "text-white/70" : "text-slate-500"}`}>
              잘 들어 봐!
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- 지도 고르기 ----------
 * 새 모험을 떠나기 전에 아이가 지도를 고른다 ("어디로 모험을 떠날까?"). 지도마다 바탕과 길 모양, 갈림길 자리,
 * 알의 무늬가 다르다. 말이 끝나면 지도 카드를 눌러 떠난다. 카드 아래쪽에는 그 지도의 알에서 나온 친구들이 보인다
 * (아직 못 만난 친구의 자리는 비어 있다). 아래의 [내 친구들] 을 누르면 만난 친구들을 한자리에서 본다
 */

/** 지도 카드 속의 작은 길: 출발 → 갈림길 → 둥지 (칸의 %, 가로로 긴 카드) */
const MINI_ROAD =
  "M12 62 C 20 62 22 62 30 62 M30 62 C 38 62 40 30 52 30 C 64 30 66 62 76 62 M30 62 C 38 62 40 90 52 90 C 64 90 66 62 76 62 M76 62 C 82 62 84 60 90 58";

/** 둥지에 앉은 알 (지도 카드 · 내 친구들) */
function EggInNest({ map, size }: { map: AdventureMapId; size: string }) {
  return (
    <span className="relative block" style={{ width: size, height: size }}>
      <span className="absolute inset-0">
        <Nest map={map} part="back" />
      </span>
      <span className="absolute inset-0" style={IN_NEST}>
        <AdventureEgg map={map} />
      </span>
      <span className="absolute inset-0">
        <Nest map={map} part="front" />
      </span>
    </span>
  );
}

function MapCard({
  map,
  ready,
  met,
  index,
  tall,
  onPick,
}: {
  map: AdventureMapId;
  ready: boolean;
  /** 이 지도의 알에서 나온 친구 (id) */
  met: string[];
  index: number;
  /** 가로 화면: 카드가 옆으로 나란히 놓여 세로로 길다 (너무 길어지지 않게 높이를 묶는다) */
  tall: boolean;
  onPick: () => void;
}) {
  const theme = MAP_THEMES[map];
  const spec = adventureMap(map);
  const mark = theme.road.mark;
  const small = "text-[clamp(1.2rem,min(6vw,4.2vh),2rem)]";
  const babies = ADVENTURE_BABIES[map];
  return (
    <motion.button
      onClick={ready ? onPick : undefined}
      disabled={!ready}
      aria-label={`${spec.name} 지도로 떠나기 (친구 ${babies.length}마리 가운데 ${met.length}마리를 만났어요)`}
      initial={{ opacity: 0, y: 24, scale: 0.9 }}
      animate={ready ? { opacity: 1, y: [0, -6, 0], scale: 1 } : { opacity: 1, y: 0, scale: 1 }}
      transition={
        ready
          ? { y: { duration: 1.2, repeat: Infinity, delay: index * 0.4 }, opacity: { duration: 0.2 } }
          : { delay: index * 0.12, type: "spring", stiffness: 260, damping: 20 }
      }
      whileTap={{ scale: 0.94 }}
      className={`relative min-h-0 min-w-0 overflow-hidden rounded-[2rem] border-4 border-white text-left ${
        tall ? "h-full max-h-[21rem]" : ""
      }`}
      style={{ background: theme.card.bg, boxShadow: `0 7px 0 0 ${theme.card.shadow}` }}
    >
      {map === "space"
        ? SKY_STARS.slice(0, 16).map((s, i) => (
            <span
              key={i}
              className={`absolute rounded-full bg-white ${s.twinkle ? "twinkle" : "opacity-70"}`}
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.r * 1.6, height: s.r * 1.6, animationDelay: `${s.delay}s` }}
            />
          ))
        : null}
      {/* 작은 지도: 카드가 길쭉해도 모양이 늘어나지 않게 가운데에 정해진 비율로 그린다 */}
      <div className="absolute inset-x-0 top-[46%] aspect-[3/2] max-h-full -translate-y-1/2">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={MINI_ROAD} stroke={theme.road.edge} strokeWidth={17} vectorEffect="non-scaling-stroke" />
          <path d={MINI_ROAD} stroke={theme.road.fill} strokeWidth={12} vectorEffect="non-scaling-stroke" />
          <path
            d={MINI_ROAD}
            stroke={mark.color}
            strokeWidth={mark.cap === "butt" ? 12 : 3}
            strokeDasharray={mark.cap === "butt" ? "2 8" : "1 9"}
            strokeLinecap={mark.cap}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {/* 출발하는 곳 · 갈림길의 두 자리 · 둥지의 알 */}
        <span
          className="absolute flex h-[clamp(2rem,min(10vw,7vh),3.2rem)] w-[clamp(2rem,min(10vw,7vh),3.2rem)] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-white bg-white/90 shadow"
          style={{ left: "12%", top: "62%" }}
        >
          <Glyph emoji={theme.home} className={small} />
        </span>
        {[30, 90].map((y) => (
          <span
            key={y}
            className="absolute h-[clamp(1.1rem,min(5.5vw,3.8vh),1.7rem)] w-[clamp(1.1rem,min(5.5vw,3.8vh),1.7rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-yellow-300 shadow"
            style={{ left: "52%", top: `${y}%` }}
          />
        ))}
        <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: "88%", top: "50%" }}>
          <EggInNest map={map} size="clamp(2.8rem,min(14.5vw,10vh),4.6rem)" />
        </span>
        {/* 꾸밈 */}
        <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: "52%", top: "60%" }}>
          <Glyph emoji={theme.rest} className={small} />
        </span>
        <span className="floaty-slow absolute -translate-x-1/2 -translate-y-1/2" style={{ left: "72%", top: "20%" }}>
          <Glyph emoji={theme.decor[0]} className={small} />
        </span>
      </div>
      {/* 지도 이름 */}
      <span className="absolute left-3 top-2 rounded-full bg-white/90 px-3 py-0.5 text-[clamp(1.1rem,min(5.4vw,3.8vh),1.75rem)] text-slate-700 shadow short:left-2 short:top-1.5">
        {spec.name}
      </span>
      {/* 이 지도의 알에서 나온 친구들 (못 만난 친구의 자리는 비어 있다) */}
      <span className="absolute inset-x-0 bottom-1.5 flex items-center justify-center gap-1 short:bottom-1">
        {babies.map((b) =>
          met.includes(b.id) ? (
            <Glyph key={b.id} emoji={b.emoji} className="text-[clamp(1rem,min(5vw,3.4vh),1.6rem)] drop-shadow" />
          ) : (
            <span
              key={b.id}
              className="h-[clamp(0.6rem,min(2.8vw,2vh),0.9rem)] w-[clamp(0.6rem,min(2.8vw,2vh),0.9rem)] rounded-full border-2 border-white/90 bg-white/35"
            />
          ),
        )}
      </span>
      {ready ? (
        <motion.span
          className="pointer-events-none absolute inset-0 rounded-[1.75rem] border-[5px] border-yellow-300"
          animate={{ opacity: [0, 0.9, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: index * 0.4 }}
        />
      ) : null}
    </motion.button>
  );
}

/**
 * 내 친구들: 알에서 나온 아기 친구들을 지도마다 모아 보여 준다. 친구를 누르면 폴짝 뛰며 인사한다.
 * 아직 못 만난 친구의 자리에는 그 지도의 알이 놓여 있다 (누가 나올지는 비밀)
 */
function FriendsRoom({ hatched, onClose }: { hatched: HatchedBabies; onClose: () => void }) {
  const landscape = useLandscape();
  const [hop, setHop] = useState<{ id: string; n: number } | null>(null);
  const total = ADVENTURE_MAPS.reduce((n, m) => n + ADVENTURE_BABIES[m.id].length, 0);
  const metCount = hatchedList(hatched).length;
  const greet = (b: AdventureBaby) => {
    playPop(2);
    fx.haptic(12);
    setHop((h) => ({ id: b.id, n: (h?.n ?? 0) + 1 }));
    speak(said(adventureBabyVoice(b), P.adventureHello(b.name)), { pitch: b.giant ? 0.95 : 1.35 });
  };
  // 칸 크기: 세로 화면은 4칸 × 2줄, 가로 화면은 3칸 × 3줄이 지도 칸에 꽉 차게
  const slot = landscape
    ? "text-[clamp(1.9rem,min(7.6vw,14vh),6rem)]"
    : "text-[clamp(1.9rem,min(15vw,6vh),4rem)]";
  return (
    <motion.div
      className="absolute inset-0 z-40 flex flex-col bg-gradient-to-b from-amber-100 via-rose-100 to-sky-100"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-label="내 친구들"
    >
      <div className="flex items-center justify-center gap-3 px-4 pt-4 short:pt-2">
        <h2 className="text-3xl text-slate-700 short:text-2xl">내 친구들</h2>
        <span className="rounded-full bg-white/90 px-3 py-0.5 text-xl text-pink-500 shadow short:text-lg">
          {metCount} / {total}
        </span>
      </div>
      <div
        className={`mx-auto grid min-h-0 w-full max-w-5xl flex-1 gap-3 px-4 py-3 short:gap-2 short:py-2 ${
          landscape ? "grid-cols-3" : "grid-rows-3"
        }`}
      >
        {ADVENTURE_MAPS.map((m) => {
          const met = hatched[m.id] ?? [];
          const dark = MAP_THEMES[m.id].dark;
          return (
            <section
              key={m.id}
              className="relative flex min-h-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-[1.75rem] border-4 border-white px-2 py-2 shadow"
              style={{ background: MAP_THEMES[m.id].card.bg }}
            >
              <h3 className="rounded-full bg-white/90 px-3 text-lg text-slate-700 shadow short:text-base">{m.name}</h3>
              <div className={`grid place-items-center gap-x-2 gap-y-1 sm:gap-x-3 ${landscape ? "grid-cols-3" : "grid-cols-4"}`}>
                {ADVENTURE_BABIES[m.id].map((b) =>
                  met.includes(b.id) ? (
                    <motion.button
                      key={b.id}
                      onClick={() => greet(b)}
                      aria-label={b.name}
                      whileTap={{ scale: 0.9 }}
                      className="flex flex-col items-center"
                    >
                      <motion.span
                        key={hop?.id === b.id ? hop.n : 0}
                        className="block"
                        animate={hop?.id === b.id ? { y: [0, -18, 0, -8, 0] } : { y: 0 }}
                        transition={{ duration: 0.7 }}
                      >
                        <Glyph emoji={b.emoji} mood={hop?.id === b.id ? "cheer" : "idle"} className={`${slot} drop-shadow`} />
                      </motion.span>
                      <span className={`text-xs leading-none sm:text-sm lg:text-base lg:leading-none short:hidden ${dark ? "text-white/90" : "text-slate-600"}`}>
                        {b.name}
                      </span>
                    </motion.button>
                  ) : (
                    <span key={b.id} className={`glyph ${slot} opacity-45`} aria-label="아직 못 만난 친구">
                      <AdventureEgg map={m.id} />
                    </span>
                  ),
                )}
              </div>
            </section>
          );
        })}
      </div>
      <div className="flex h-[clamp(3.6rem,10vh,5rem)] shrink-0 items-center justify-center pb-2 short:h-[3.25rem] short:pb-1.5">
        <motion.button
          onClick={onClose}
          whileTap={{ scale: 0.9 }}
          className="rounded-full border-4 border-white bg-emerald-400 px-10 py-1.5 text-3xl text-white shadow-[0_6px_0_0_#059669] short:py-0 short:text-2xl short:shadow-[0_4px_0_0_#059669]"
        >
          확인 <Glyph emoji="✔" />
        </motion.button>
      </div>
    </motion.div>
  );
}

export function AdventureMapPicker({
  ready,
  hatched,
  stars,
  onPick,
  onAskAgain,
  onAuto,
  onHome,
}: {
  /** 말이 끝나서 고를 수 있다 */
  ready: boolean;
  /** 지도마다 알에서 나온 친구 (id) */
  hatched: HatchedBabies;
  stars: StarMeter;
  onPick: (map: AdventureMapId) => void;
  /** 한참 안 골랐다: 한 번 더 물어 준다 */
  onAskAgain: () => void;
  /** 더 기다려도 안 골랐다: 저절로 고른다 */
  onAuto: () => void;
  onHome: () => void;
}) {
  const landscape = useLandscape();
  // 내 친구들을 보는 동안에는 다시 묻거나 저절로 고르지 않는다
  const [friendsOpen, setFriendsOpen] = useState(false);
  const picking = ready && !friendsOpen;
  useAutoAdvance(picking, onAskAgain, ASK_AGAIN_MS);
  useAutoAdvance(picking, onAuto, AUTO_PICK_MS);
  const metCount = hatchedList(hatched).length;
  const openFriends = () => {
    stopSpeaking();
    playPop(1);
    setFriendsOpen(true);
  };
  const closeFriends = () => {
    stopSpeaking();
    setFriendsOpen(false);
  };
  // 폰의 뒤로 가기: 내 친구들을 보고 있으면 그것만 닫는다
  useBack(friendsOpen, closeFriends);
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <Background scene="sky" />
      <TopBar onHome={onHome} stars={stars} title={ADVENTURE_CARD.title} emoji={ADVENTURE_CARD.emoji} />
      <MapSpeech lines={[P.adventureWhere]} />
      <div
        className={`relative z-10 mx-auto grid min-h-0 w-full max-w-5xl flex-1 gap-4 px-5 pb-2 pt-4 short:gap-3 short:px-4 short:pt-2 ${
          landscape ? "grid-cols-3 items-center" : "grid-rows-3"
        }`}
      >
        {ADVENTURE_MAPS.map((m, i) => (
          <MapCard
            key={m.id}
            map={m.id}
            ready={ready}
            met={hatched[m.id] ?? []}
            index={i}
            tall={landscape}
            onPick={() => onPick(m.id)}
          />
        ))}
      </div>
      <div className="relative z-10 flex h-[clamp(3.6rem,10vh,5rem)] shrink-0 items-center justify-center gap-2 px-3 pb-2 short:h-[3.25rem] short:pb-1.5">
        <AnimatePresence mode="wait">
          {ready ? (
            <TapHint key="pick">골라 봐요</TapHint>
          ) : (
            <motion.span key="wait" exit={{ opacity: 0 }} className="text-lg text-slate-500">
              잘 들어 봐!
            </motion.span>
          )}
        </AnimatePresence>
        {/* 내 친구들: 알에서 나온 친구들을 보러 간다 */}
        <motion.button
          onClick={openFriends}
          whileTap={{ scale: 0.9 }}
          aria-label={`내 친구들 (${metCount}마리)`}
          className="flex items-center gap-1 rounded-full border-4 border-white bg-pink-400 py-0.5 pl-1.5 pr-3 text-xl text-white shadow-[0_4px_0_0_#db2777] short:text-lg"
        >
          <span className="glyph text-[1.5em]">
            <AdventureEgg map="meadow" cracks={2} peek />
          </span>
          친구들
        </motion.button>
      </div>
      <AnimatePresence>{friendsOpen ? <FriendsRoom hatched={hatched} onClose={closeFriends} /> : null}</AnimatePresence>
    </div>
  );
}

/* ---------- 놀이 중 위쪽 모험 띠 (길게 누르면 다음으로) ----------
 * 정류장 놀이들과 알을 차례로 보여 준다. 지금 정류장은 크게, 그 아래에 이 정류장의 판 수만큼 칸이 있고
 * 끝낸 판만큼 칸이 찬다. 끝낸 정류장에는 거기서 따라온 친구가 보인다. 정류장 사이의 톡톡 세기 · 거품 팡팡을
 * 하는 동안에는 그 놀이가 두 정류장 사이에 크게 보이고, 판 수만큼 칸이 있다. 맨 끝의 알에는 지금까지 간 금이 보인다
 */
const SKIP_HOLD_MS = 900;

/** 지금 하는 놀이와 그 아래의 판 칸 */
function BarNow({ emoji, steps, step }: { emoji: string; steps: number; step: number }) {
  return (
    <span className="relative flex flex-col items-center">
      <Glyph emoji={emoji} className="text-2xl sm:text-3xl" />
      <span className="mt-0.5 flex gap-0.5">
        {Array.from({ length: steps }).map((_, k) => (
          <span
            key={k}
            className={`h-1.5 w-1.5 rounded-full ${
              k < step ? "bg-amber-400" : k === step ? "bg-amber-200 ring-1 ring-amber-400" : "bg-slate-200"
            }`}
          />
        ))}
      </span>
    </span>
  );
}

export function AdventureBar({
  map,
  games,
  friends,
  stop,
  rest,
  steps,
  step,
  onSkip,
}: {
  map: AdventureMapId;
  /** 정류장마다의 놀이 (아직 길을 고르지 않은 갈림길은 null) */
  games: (GameId | null)[];
  /** 정류장마다 기다리는(끝낸 곳은 따라오는) 친구 (아직 길을 고르지 않은 갈림길은 null) */
  friends: (string | null)[];
  /** 지금 정류장 (사이 놀이를 하는 중이면 방금 끝낸 정류장) */
  stop: number;
  /** 정류장 사이에서 하는 놀이 (하는 중일 때) */
  rest: GameId | null;
  /** 지금 정류장(또는 사이 놀이)의 판 수 · 끝낸 판 수 */
  steps: number;
  step: number;
  onSkip: () => void;
}) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const start = () => {
    setHolding(true);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      timer.current = null;
      onSkip();
    }, SKIP_HOLD_MS);
  };
  const end = () => {
    setHolding(false);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };
  const resting = rest !== null;
  /** 끝낸 정류장 수 (알에 간 금) */
  const clearedStops = resting ? stop + 1 : stop;

  return (
    // 폰에서는 홈 버튼 바로 옆에 (별 항아리를 덮지 않게), 넓은 화면에서는 가운데에.
    // 큰 화면(lg)에서만 정류장 놀이 그림을 다 보여 주고, 그보다 좁으면 끝낸 곳은 따라온 친구 · 남은 곳은 점으로 줄인다
    <div className="pointer-events-none fixed inset-x-0 top-[1.15rem] z-20 flex justify-start pl-[4.45rem] sm:top-4 sm:justify-center sm:pl-0">
      <motion.button
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onPointerDown={start}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="모험 길 (길게 누르면 다음으로)"
        className="pointer-events-auto relative flex items-center gap-1 overflow-hidden rounded-full border-2 border-white bg-white/85 px-1.5 py-1 shadow sm:gap-1.5 sm:px-3"
      >
        {holding ? (
          <motion.span
            className="absolute inset-0 bg-emerald-300/50"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: SKIP_HOLD_MS / 1000, ease: "linear" }}
            style={{ transformOrigin: "left" }}
          />
        ) : null}
        {games.map((g, i) => {
          const active = !resting && i === stop;
          const cleared = i < stop || (resting && i === stop);
          const restHere = resting && i === stop + 1;
          // 좁은 화면에서는 끝낸 정류장의 친구를 겹쳐 놓는다 (띠가 길어져 별 항아리를 가리지 않게)
          const tuck = cleared && i > 0 && !restHere ? "-ml-2.5 sm:ml-0" : "";
          const pal = friends[i] ?? "💖";
          return (
            <span key={i} className={`relative flex items-center gap-1 sm:gap-1.5 ${tuck}`}>
              {restHere && rest ? (
                <BarNow emoji={GAME_META[rest].emoji} steps={steps} step={step} />
              ) : i > 0 ? (
                <span className="hidden h-1.5 w-1.5 rounded-full bg-slate-300 lg:block" />
              ) : null}
              {active && g ? (
                <BarNow emoji={GAME_META[g].emoji} steps={steps} step={step} />
              ) : (
                <>
                  {/* 좁은 화면: 끝낸 정류장은 따라온 친구, 남은 정류장은 점 */}
                  <span className={`flex items-center ${g ? "lg:hidden" : ""}`}>
                    {cleared ? (
                      <Glyph emoji={pal} className="text-base sm:text-lg" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-slate-300 sm:mx-0.5" />
                    )}
                  </span>
                  {g ? (
                    <span className="relative hidden items-center lg:flex">
                      <Glyph emoji={GAME_META[g].emoji} className={`text-sm sm:text-lg ${cleared ? "" : "opacity-40"}`} />
                      {cleared ? (
                        <Glyph emoji={pal} className="absolute -right-2 -top-1.5 text-xs sm:text-sm" />
                      ) : null}
                    </span>
                  ) : null}
                </>
              )}
            </span>
          );
        })}
        <span className="hidden h-1.5 w-1.5 rounded-full bg-slate-300 lg:block" />
        <span className="glyph text-base sm:text-xl">
          <AdventureEgg map={map} cracks={Math.min(clearedStops, JOURNEY_CRACKS)} peek={clearedStops >= 2} />
        </span>
      </motion.button>
    </div>
  );
}
