import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ADVENTURE_MAPS, GAME_META, adventureMap, type AdventureMapId, type GameId } from "../lib/data";
import { spotIndex, type MapSpot } from "../lib/adventure";
import { playDing } from "../lib/audio";
import { P } from "../lib/phrases";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { TreasureChest } from "../art/adventure";
import { Prop } from "../art/scenery";
import { AUTO_ADVANCE_MS, useAutoAdvance } from "../hooks/useAutoAdvance";
import { useLandscape } from "../hooks/useLandscape";
import type { StarMeter } from "../hooks/useProgress";
import { fx } from "../fx/bus";
import { Background, TopBar } from "./ui";

/** 모험 떠나기 카드 (홈) */
export const ADVENTURE_CARD = {
  emoji: "🗺️",
  title: "모험 떠나기",
  sub: "길을 골라 보물을 찾아요",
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
   * 갈림길 앞에서 길 고르기(fork) · 정류장 사이의 톡톡 세기 · 거품 팡팡(rest) · 보물 상자(treasure)
   */
  kind: "start" | "resume" | "stop" | "fork" | "rest" | "treasure";
  /** 방금 끝낸 정류장 (별 도장이 꾹 찍힌다) */
  stamped: number | null;
  /** 말풍선에 보여 줄 말 (문장마다 한 덩이로: 줄이 바뀌어도 문장 가운데서 끊기지 않게) */
  lines: string[];
  /** 말이 끝나서 누를 수 있다 */
  ready: boolean;
  /** 보물 상자를 열었다 */
  opened: boolean;
}

interface Pt {
  x: number;
  y: number;
}

/** 병아리가 걷기 시작하기까지 · 걷는 시간(초) */
const WALK_DELAY_S = 0.55;
const WALK_S = 1.15;
/** 별 도장이 찍히는 때(초) */
const STAMP_S = 0.3;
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
  /** 가운데 줄의 자리: 출발(0) · i 번째 정류장을 지나 다시 만나는 자리(i + 1) · 마지막은 보물 상자 */
  centers: Pt[];
  /** 정류장마다의 자리 (갈림길이면 양쪽에 하나씩) */
  options: Pt[][];
}

/**
 * 길 위의 자리. 세로 화면은 아래에서 위로, 가로 화면은 왼쪽에서 오른쪽으로 구불구불 간다:
 * 정류장은 번갈아 양쪽으로 벌어지고(갈림길은 양쪽에 하나씩: 0 쪽이 flip 쪽), 출발 · 사이 놀이 자리 · 보물 상자는 가운데 줄에 놓인다.
 * flip 은 첫 정류장이 놓이는 쪽 (지도마다 다르다)
 */
function mapLayout(sizes: number[], landscape: boolean, flip: number): MapLayout {
  const n = sizes.length * 2 + 1;
  const at = (index: number, side: number): Pt => {
    const t = index / (n - 1);
    return landscape ? { x: 7 + t * 86, y: 59 - side * 24 } : { x: 50 + side * 27, y: 92 - t * 73 };
  };
  // 한 갈래 정류장은 나올 때마다 반대쪽에 놓는다 (사이에 갈림길이 끼어도 한쪽으로 쏠리지 않게)
  let side = -flip;
  return {
    centers: Array.from({ length: sizes.length + 1 }, (_, i) => at(i * 2, 0)),
    options: sizes.map((size, i) => {
      if (size > 1) return [at(1 + i * 2, flip), at(1 + i * 2, -flip)];
      side = -side;
      return [at(1 + i * 2, side)];
    }),
  };
}

function pointOf(layout: MapLayout, spot: MapSpot): Pt {
  switch (spot.at) {
    case "home":
      return layout.centers[0];
    case "stop": {
      const opts = layout.options[Math.min(spot.stop, layout.options.length - 1)];
      return opts[Math.max(0, Math.min(spot.side, opts.length - 1))];
    }
    case "rest":
      return layout.centers[Math.min(spot.stop + 1, layout.centers.length - 1)];
    case "chest":
      return layout.centers[layout.centers.length - 1];
  }
}

const num = (v: number) => v.toFixed(2);

/**
 * p 에서 q 까지의 굽은 길 (3차 곡선의 뒷부분). 가운데 줄의 자리에서는 비스듬히 드나들고 정류장에서는 길 방향으로
 * 곧게 드나들어서, 한 갈래 길은 물결처럼 이어지고 갈림길은 가운데 자리에서 양쪽으로 갈라졌다 다시 만난다
 */
function bend(p: Pt, q: Pt, landscape: boolean, fromCenter: boolean): string {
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
  return ` C ${num(c1.x)} ${num(c1.y)} ${num(c2.x)} ${num(c2.y)} ${num(q.x)} ${num(q.y)}`;
}

/** stop 번째 정류장의 side 쪽을 지나는 길: 앞의 가운데 자리 → 정류장 → 뒤의 가운데 자리 */
function legPath(layout: MapLayout, stop: number, side: number, landscape: boolean): string {
  const a = layout.centers[stop];
  const s = layout.options[stop][side];
  const b = layout.centers[stop + 1];
  return `M${num(a.x)} ${num(a.y)}${bend(a, s, landscape, true)}${bend(s, b, landscape, false)}`;
}

/** 정류장 · 사이 놀이 자리 · 보물 상자의 크기 (CSS 길이) */
const STOP_SIZE = "clamp(3.4rem, min(17vw, 11.5vh), 5.75rem)";
const REST_SIZE = "clamp(2rem, min(9.5vw, 6.5vh), 3.1rem)";
const REST_ON_SIZE = "clamp(2.9rem, min(14vw, 9.5vh), 4.6rem)";
const CHEST_SIZE = "clamp(4.2rem, min(22vw, 15vh), 7.5rem)";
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
 * 정류장을 끝낼 때마다 돌아오는 화면. 끝낸 정류장에 별 도장이 찍히고, 병아리가 다음 자리로 깡충깡충 걸어간다.
 * 말이 끝나면 도착한 자리(와 아래의 시작 버튼)를 눌러 다음 놀이를 시작한다 (한참 안 누르면 저절로 시작).
 * 갈림길 앞에서는 길이 둘로 갈라지고, 두 놀이 가운데 하나를 누르면 병아리가 그 길로 걸어가서 놀이가 나온다.
 * 마지막에는 보물 상자를 눌러 열고, 별이 항아리로 날아간 뒤 [확인] 을 누르면 홈으로 돌아간다
 */
export function AdventureMap({
  map,
  stops,
  picks,
  done,
  fork,
  rest,
  restRounds,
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
  /** 정류장마다의 놀이 (갈림길이면 둘) */
  stops: GameId[][];
  /** 정류장마다 고른 쪽 (갈림길이 아니면 0, 아직 안 고른 갈림길은 -1) */
  picks: number[];
  /** 끝낸 정류장 수 (별 도장) */
  done: number;
  /** 지금 길을 고르는 갈림길 (갈림길 앞에 서 있을 때) */
  fork: number | null;
  /** 지금 가는 사이 놀이 자리에서 할 놀이와 판 수 (그 자리로 가는 장면일 때) */
  rest: GameId | null;
  restRounds: number;
  view: AdventureView;
  stars: StarMeter;
  /** 도착한 자리의 놀이를 시작한다 */
  onGo: () => void;
  /** 갈림길에서 side 쪽 길을 골랐다 */
  onPick: (side: number) => void;
  /** 갈림길에서 한참 안 골랐다: 한 번 더 물어 준다 */
  onAskAgain: () => void;
  /** 보물 상자를 연다 */
  onOpen: () => void;
  /** 보물 상자를 연 뒤 [확인] */
  onFinish: () => void;
  onHome: () => void;
}) {
  const landscape = useLandscape();
  const theme = MAP_THEMES[map];
  const count = stops.length;
  const sizes = useMemo(() => stops.map((opts) => opts.length), [stops]);
  const layout = useMemo(() => mapLayout(sizes, landscape, adventureMap(map).side), [sizes, landscape, map]);
  const from = pointOf(layout, view.from);
  const to = pointOf(layout, view.to);
  const treasure = view.kind === "treasure";
  const choosing = view.kind === "fork" && fork !== null;
  const canPick = view.ready && choosing;
  const canGo = view.ready && !treasure && !choosing;
  const canOpen = view.ready && treasure && !view.opened;
  const canFinish = view.ready && view.opened;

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

  // 병아리가 도착했는지 (도착하면 그 자리가 통통 뛴다)
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    setArrived(false);
    const t = window.setTimeout(() => setArrived(true), (WALK_DELAY_S + WALK_S) * 1000);
    return () => window.clearTimeout(t);
  }, [view.id]);

  // 별 도장: 꾹 찍히는 소리와 반짝
  const stampRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (view.stamped === null) return;
    const t = window.setTimeout(() => {
      playDing();
      fx.burstAt(stampRef.current, "stars", { count: 10 });
      fx.haptic([10, 30, 10]);
    }, STAMP_S * 1000 + 150);
    return () => window.clearTimeout(t);
  }, [view.id, view.stamped]);

  // 한참 안 누르면 저절로 넘어간다 (시작 · 상자 열기 · 확인).
  // 갈림길에서는 한 번 더 물어 주고, 그래도 한참 안 고르면 아무 길로나 간다
  useAutoAdvance(canGo, onGo);
  useAutoAdvance(canOpen, onOpen);
  useAutoAdvance(canFinish, onFinish);
  useAutoAdvance(canPick, onAskAgain, ASK_AGAIN_MS);
  useAutoAdvance(canPick, () => onPick(Math.random() < 0.5 ? 0 : 1), AUTO_PICK_MS);

  // 길가의 꾸밈: 가운데 줄 자리의 바깥쪽 가장자리에 번갈아 놓는다 (정류장과 겹치지 않는 자리)
  const decor = useMemo(
    () =>
      layout.centers.slice(0, -1).map((c, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        return {
          emoji: theme.decor[i % theme.decor.length],
          pt: landscape ? { x: c.x, y: side > 0 ? 9 : 97 } : { x: side > 0 ? 91 : 9, y: c.y },
        };
      }),
    [layout, landscape, theme],
  );

  const restOn = (i: number) => view.kind === "rest" && view.to.at === "rest" && view.to.stop === i;
  const roadProps = { vectorEffect: "non-scaling-stroke" as const };
  const mark = theme.road.mark;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <MapBackdrop map={map} />
      <TopBar onHome={onHome} stars={stars} title={ADVENTURE_CARD.title} emoji={ADVENTURE_CARD.emoji} />
      <MapSpeech lines={view.lines} />

      {/* 지도 */}
      <div className="relative z-10 mx-auto min-h-0 w-full max-w-5xl flex-1">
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

        {/* 길가의 꾸밈 */}
        {decor.map((d, i) => (
          <span
            key={`decor-${i}`}
            className="absolute -translate-x-1/2 -translate-y-1/2 opacity-90"
            style={{ left: `${d.pt.x}%`, top: `${d.pt.y}%` }}
          >
            <Prop emoji={d.emoji} className="text-[clamp(1.3rem,min(6.5vw,4.4vh),2.2rem)]" />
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

        {/* 정류장 (갈림길이면 양쪽에 하나씩) */}
        {stops.map((opts, i) =>
          opts.map((g, k) => {
            const pt = layout.options[i][k];
            const meta = GAME_META[g];
            const mine = taken(i, k);
            const stamped = mine && i < done;
            const on = mine && view.to.at === "stop" && view.to.stop === i && !treasure;
            // 갈림길 앞에서 고를 수 있는 두 놀이
            const choice = choosing && fork === i;
            // 가지 않은 길
            const skipped = !open(i, k);
            const ahead = !stamped && !on && !choice && !skipped;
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
                    ? { scale: [1, 1.1, 1], rotate: [0, k === 0 ? -4 : 4, 0] }
                    : on && arrived
                      ? { scale: [1, 1.09, 1], rotate: 0 }
                      : { scale: skipped ? 0.78 : 1, rotate: 0 }
                }
                transition={
                  choice && view.ready
                    ? { duration: 1, repeat: Infinity, delay: k * 0.5 }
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
                {stamped ? (
                  <motion.span
                    ref={view.stamped === i ? stampRef : undefined}
                    key={view.stamped === i ? `stamp-${view.id}` : "stamp"}
                    className="absolute -right-2 -top-2 text-[clamp(1.5rem,min(7.5vw,5vh),2.5rem)] leading-none drop-shadow"
                    initial={view.stamped === i ? { scale: 3.2, rotate: -50, opacity: 0 } : false}
                    animate={{ scale: 1, rotate: 12, opacity: 1 }}
                    transition={{ delay: STAMP_S, type: "spring", stiffness: 420, damping: 15 }}
                  >
                    <Glyph emoji="⭐" mood="cheer" />
                  </motion.span>
                ) : null}
              </motion.button>
            );
          }),
        )}

        {/* 보물 상자 */}
        <motion.button
          id="adventure-chest"
          onClick={canOpen ? onOpen : undefined}
          disabled={!canOpen}
          aria-label={view.opened ? "열린 보물 상자" : "보물 상자"}
          animate={
            view.opened
              ? { scale: [1, 1.12, 1], rotate: 0 }
              : treasure && arrived
                ? { scale: [1, 1.08, 1], rotate: [0, -5, 5, 0] }
                : { scale: 1, rotate: 0 }
          }
          transition={view.opened || (treasure && arrived) ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
          className={`glyph absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center ${treasure ? "z-10" : ""}`}
          style={{
            left: `${layout.centers[count].x}%`,
            top: `${layout.centers[count].y}%`,
            width: CHEST_SIZE,
            height: CHEST_SIZE,
            fontSize: CHEST_SIZE,
            filter: treasure ? undefined : "saturate(0.6)",
            opacity: treasure ? 1 : 0.85,
          }}
        >
          {canOpen ? <PulseRing round={false} /> : null}
          <TreasureChest open={view.opened} />
        </motion.button>

        {/* 병아리 */}
        <motion.div
          key={view.id}
          className="pointer-events-none absolute z-20"
          initial={{ left: `${from.x}%`, top: `${from.y}%` }}
          animate={{ left: `${to.x}%`, top: `${to.y}%` }}
          transition={{ duration: WALK_S, delay: WALK_DELAY_S, ease: "easeInOut" }}
        >
          <div
            className="-translate-x-1/2 -translate-y-full"
            style={{
              marginTop: `calc(${treasure && arrived ? CHEST_SIZE : view.to.at === "stop" ? STOP_SIZE : REST_ON_SIZE} * -0.36)`,
            }}
          >
            <motion.div
              animate={arrived || choosing ? { y: [0, -7, 0] } : { y: [0, -18, 0, -18, 0, -18, 0] }}
              transition={
                arrived || choosing
                  ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
                  : { duration: WALK_S, delay: WALK_DELAY_S, ease: "easeInOut" }
              }
            >
              <Chick
                mood={view.opened ? "cheer" : view.ready ? "happy" : "talk"}
                className="text-[clamp(2.3rem,min(11vw,7.5vh),3.8rem)] drop-shadow-lg"
              />
            </motion.div>
          </div>
        </motion.div>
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
            <TapHint key="open">보물 상자를 눌러 봐요</TapHint>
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
 * 새 모험을 떠나기 전에 아이가 지도를 고른다 ("어디로 모험을 떠날까?"). 지도마다 바탕과 길 모양, 갈림길 자리가 다르다.
 * 말이 끝나면 지도 카드를 눌러 떠난다. 보물을 찾아 본 지도에는 열린 보물 상자가 붙는다
 */

/** 지도 카드 속의 작은 길: 출발 → 갈림길 → 보물 상자 (칸의 %, 가로로 긴 카드) */
const MINI_ROAD =
  "M12 62 C 20 62 22 62 30 62 M30 62 C 38 62 40 30 52 30 C 64 30 66 62 76 62 M30 62 C 38 62 40 90 52 90 C 64 90 66 62 76 62 M76 62 C 82 62 84 60 90 58";

function MapCard({
  map,
  ready,
  visited,
  index,
  tall,
  onPick,
}: {
  map: AdventureMapId;
  ready: boolean;
  visited: boolean;
  index: number;
  /** 가로 화면: 카드가 옆으로 나란히 놓여 세로로 길다 (너무 길어지지 않게 높이를 묶는다) */
  tall: boolean;
  onPick: () => void;
}) {
  const theme = MAP_THEMES[map];
  const spec = adventureMap(map);
  const mark = theme.road.mark;
  const small = "text-[clamp(1.2rem,min(6vw,4.2vh),2rem)]";
  return (
    <motion.button
      onClick={ready ? onPick : undefined}
      disabled={!ready}
      aria-label={`${spec.name} 지도로 떠나기`}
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
      <div className="absolute inset-x-0 top-1/2 aspect-[3/2] max-h-full -translate-y-1/2">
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
        {/* 출발하는 곳 · 갈림길의 두 자리 · 보물 상자 */}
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
        <span
          className="glyph absolute -translate-x-1/2 -translate-y-1/2 text-[clamp(2.4rem,min(12.5vw,8.6vh),4rem)]"
          style={{ left: "89%", top: "55%" }}
        >
          <TreasureChest open={visited} />
        </span>
        {/* 꾸밈 */}
        <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: "52%", top: "60%" }}>
          <Glyph emoji={theme.rest} className={small} />
        </span>
        <span className="floaty-slow absolute -translate-x-1/2 -translate-y-1/2" style={{ left: "72%", top: "22%" }}>
          <Glyph emoji={theme.decor[0]} className={small} />
        </span>
        <span className="floaty absolute -translate-x-1/2 -translate-y-1/2" style={{ left: "30%", top: "88%" }}>
          <Glyph emoji={theme.decor[1]} className={small} />
        </span>
      </div>
      {/* 지도 이름 */}
      <span className="absolute left-3 top-2 rounded-full bg-white/90 px-3 py-0.5 text-[clamp(1.1rem,min(5.4vw,3.8vh),1.75rem)] text-slate-700 shadow short:left-2 short:top-1.5">
        {spec.name}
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

export function AdventureMapPicker({
  ready,
  visits,
  stars,
  onPick,
  onAskAgain,
  onAuto,
  onHome,
}: {
  /** 말이 끝나서 고를 수 있다 */
  ready: boolean;
  /** 지도마다 보물 상자까지 간 횟수 */
  visits: Partial<Record<AdventureMapId, number>>;
  stars: StarMeter;
  onPick: (map: AdventureMapId) => void;
  /** 한참 안 골랐다: 한 번 더 물어 준다 */
  onAskAgain: () => void;
  /** 더 기다려도 안 골랐다: 저절로 고른다 */
  onAuto: () => void;
  onHome: () => void;
}) {
  const landscape = useLandscape();
  useAutoAdvance(ready, onAskAgain, ASK_AGAIN_MS);
  useAutoAdvance(ready, onAuto, AUTO_PICK_MS);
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
            visited={(visits[m.id] ?? 0) > 0}
            index={i}
            tall={landscape}
            onPick={() => onPick(m.id)}
          />
        ))}
      </div>
      <div className="relative z-10 flex h-[clamp(3.6rem,10vh,5rem)] shrink-0 items-center justify-center pb-2 short:h-[3.25rem] short:pb-1.5">
        <AnimatePresence mode="wait">
          {ready ? (
            <TapHint key="pick">가고 싶은 곳을 눌러 봐요</TapHint>
          ) : (
            <motion.span key="wait" exit={{ opacity: 0 }} className="text-lg text-slate-500">
              잘 들어 봐!
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- 놀이 중 위쪽 모험 띠 (길게 누르면 다음으로) ----------
 * 정류장 놀이들과 보물 상자를 차례로 보여 준다. 지금 정류장은 크게, 그 아래에 이 정류장의 판 수만큼 칸이 있고
 * 끝낸 판만큼 칸이 찬다. 끝낸 정류장에는 별이 붙는다. 정류장 사이의 톡톡 세기 · 거품 팡팡을 하는 동안에는
 * 그 놀이가 두 정류장 사이에 크게 보이고, 판 수만큼 칸이 있다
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
  games,
  stop,
  rest,
  steps,
  step,
  onSkip,
}: {
  /** 정류장마다의 놀이 (아직 길을 고르지 않은 갈림길은 null) */
  games: (GameId | null)[];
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

  return (
    // 폰에서는 홈 버튼 바로 옆에 (별 항아리를 덮지 않게), 넓은 화면에서는 가운데에.
    // 큰 화면(lg)에서만 정류장 놀이 그림을 다 보여 주고, 그보다 좁으면 끝낸 곳은 별 · 남은 곳은 점으로 줄인다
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
          // 좁은 화면에서는 끝낸 정류장의 별을 겹쳐 놓는다 (띠가 길어져 별 항아리를 가리지 않게)
          const tuck = cleared && i > 0 && !restHere ? "-ml-2.5 sm:ml-0" : "";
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
                  {/* 좁은 화면: 끝낸 정류장은 별, 남은 정류장은 점 */}
                  <span className={`flex items-center ${g ? "lg:hidden" : ""}`}>
                    {cleared ? (
                      <Glyph emoji="⭐" className="text-sm sm:text-base" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-slate-300 sm:mx-0.5" />
                    )}
                  </span>
                  {g ? (
                    <span className="relative hidden items-center lg:flex">
                      <Glyph emoji={GAME_META[g].emoji} className={`text-sm sm:text-lg ${cleared ? "" : "opacity-40"}`} />
                      {cleared ? (
                        <Glyph emoji="⭐" className="absolute -right-1.5 -top-1 text-[0.6rem] sm:text-xs" />
                      ) : null}
                    </span>
                  ) : null}
                </>
              )}
            </span>
          );
        })}
        <span className="hidden h-1.5 w-1.5 rounded-full bg-slate-300 lg:block" />
        <Glyph emoji="🧰" className="text-sm opacity-70 sm:text-lg" />
      </motion.button>
    </div>
  );
}
