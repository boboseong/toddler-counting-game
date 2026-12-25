import { motion } from "framer-motion";
import { memo, useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { NUM_COLORS } from "../lib/data";
import { ballY, topOf, type Ball, type ScoopLayout, type ScoopSpot } from "../lib/scoop";
import { useLowSpec } from "../lib/lowSpec";
import { reducedMotion } from "../fx/bus";
import * as A from "./animals";
import { Critter, type CritterSpec } from "./Critter";
import * as FR from "./friends";
import { INK, LINE, shade, stroke } from "./palette";
import type { Look, Mood } from "./types";
import "./scoop.css";

/*
 * 아이스크림 하나 더의 그림.
 * 콘은 모두 같은 판매대에 서고 덩이의 크기가 같다. 그래서 나란히 선 콘의 높이가 곧 수이고, 다 오면 숫자판과 함께 계단이 된다.
 * 만지는 것(덩이 · 콘 · 통 · 숫자판)은 밤색 외곽선으로, 뒤의 가게와 풍경은 외곽선 없이 옅게 그린다.
 */

/** 무대 위로 이만큼 더 그린다 (상단 바 뒤의 하늘) */
const UP = 130;

/* ---------- 맛 ---------- */

/** 색이 비슷한 맛(hue)은 한 판에 같이 나오지 않는다 */
export const FLAVORS: readonly { base: string; dark: string; light: string; hue: string; bits?: string }[] = [
  { base: "#ff9db6", dark: "#ee6f90", light: "#ffd5df", hue: "pink", bits: "#fff3b8" }, // 딸기
  { base: "#ffe9a8", dark: "#efc15a", light: "#fff8df", hue: "yellow" }, // 바닐라
  { base: "#9be6c9", dark: "#52bd97", light: "#dbf9ec", hue: "green", bits: "#7c4f35" }, // 민트 초코
  { base: "#b5805b", dark: "#80523a", light: "#dcb394", hue: "brown" }, // 초코
  { base: "#c2a9f9", dark: "#8f70dd", light: "#e8ddff", hue: "purple" }, // 포도
  { base: "#96d6ff", dark: "#4fa7e4", light: "#dbf2ff", hue: "blue" }, // 소다
  { base: "#c7eb88", dark: "#8dc043", light: "#ebfaca", hue: "green" }, // 멜론
  { base: "#ffc163", dark: "#ec8e2c", light: "#ffe5b9", hue: "yellow", bits: "#ff8a3d" }, // 망고
];

const BITS = [
  [-22, -8],
  [6, -26],
  [22, -2],
  [-4, 4],
  [-30, 12],
] as const;

const BALL_PATH =
  "M-42 12 C-46 -24 -25 -45 0 -45 C25 -45 46 -24 42 12 C50 15 49 30 39 31 C35 39 23 39 18 32 C13 41 1 41 -4 33 C-9 40 -21 40 -26 32 C-32 38 -43 35 -41 27 C-50 25 -49 14 -42 12 Z";

/** 아이스크림 한 덩이 (지름이 100) */
const Scoop = memo(function Scoop({ flavor }: { flavor: number }) {
  const f = FLAVORS[flavor];
  return (
    <svg viewBox="-50 -50 100 100" className="glyph-svg" aria-hidden focusable="false">
      <path d={BALL_PATH} fill={f.base} {...stroke} strokeWidth={LINE * 1.25} />
      <path d="M-37 13 C-26 23 24 24 37 12" fill="none" stroke={f.dark} strokeWidth={4.4} strokeLinecap="round" opacity={0.55} />
      {f.bits ? BITS.map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={3.4} ry={2.3} fill={f.bits} transform={`rotate(${i * 47} ${x} ${y})`} />) : null}
      <path d="M-29 -14 C-27 -26 -19 -33 -9 -36" fill="none" stroke={f.light} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
});

/** 과자 콘 (끝은 판매대의 구멍에 꽂혀 있다) */
const Cone = memo(function Cone() {
  return (
    <svg viewBox="-50 0 100 100" className="glyph-svg" aria-hidden focusable="false">
      <path d="M-34 8 H34 L10 96 H-10 Z" fill="#f6bf6d" {...stroke} strokeWidth={LINE * 1.25} />
      <path d="M-26 34 L24 14 M-20 58 L30 30 M-14 80 L24 56 M26 34 L-24 14 M20 58 L-30 30 M14 80 L-24 56" stroke="#d98f3b" strokeWidth={3.4} strokeLinecap="round" />
      <rect x={-40} y={0} width={80} height={17} rx={8.5} fill="#ffd694" {...stroke} strokeWidth={LINE * 1.25} />
      <path d="M-30 6.4 H6" stroke="#fff" strokeOpacity={0.7} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
});

/** 여기에 하나 더: 점선 덩이 */
const Ghost = memo(function Ghost({ color = OPS.more.edge }: { color?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className="glyph-svg" aria-hidden focusable="false">
      <path d={BALL_PATH} fill="rgba(255,255,255,0.72)" stroke={color} strokeWidth={6} strokeDasharray="13 10" strokeLinecap="round" />
    </svg>
  );
});

/* ---------- 하나 더 · 하나 빼기 ---------- */

export type ScoopOp = "more" | "less";

const OPS = {
  more: { sign: "+1", edge: "#2fb573", ink: "#0b7a47", fill: "#35c07c" },
  less: { sign: "-1", edge: "#ef6a95", ink: "#b0265a", fill: "#f0749d" },
} as const;

/** 더하지도 빼지도 않은 것(옆 친구만큼의 줄 · 다 먹은 자리)의 점선 */
const SAME = "#b79a7c";

/* ---------- 손님 ---------- */

/** 받는 수마다 두 친구씩, 많이 받을수록 덩치가 크다 (한 줄에 같은 수가 두 번 나와도 다른 친구가 온다) */
const GUESTS: readonly (readonly [CritterSpec, CritterSpec])[] = [
  [A.MOUSE, A.HAMSTER],
  [FR.HEDGEHOG, A.SQUIRREL],
  [A.RABBIT, FR.FROG],
  [A.CAT, FR.OTTER],
  [A.DOG, A.MONKEY],
  [A.PIG, A.FOX],
  [A.PANDA, FR.SHEEP],
  [A.BEAR, A.LION],
  [FR.HIPPO, A.COW],
  [A.ELEPHANT, FR.RHINO],
];

export interface Guest {
  /** 받는 수 */
  n: number;
  /** 둘 가운데 누구인지 */
  who: 0 | 1;
  /** 친구 자리에 견준 크기 */
  size: number;
}

/** 이 판에 오는 친구들: 한 덩이 더 받는 친구는 조금 더 크고, 덜 받는 친구는 조금 더 작다 */
export function guestsOf(nums: readonly number[]): Guest[] {
  const lo = Math.min(...nums);
  const hi = Math.max(...nums);
  const flip = Math.random() < 0.5 ? 0 : 1;
  return nums.map((n, i) => ({
    n,
    who: ((flip + nums.slice(0, i).filter((v) => v === n).length) % 2) as 0 | 1,
    size: 0.76 + 0.24 * ((n - lo) / Math.max(1, hi - lo)),
  }));
}

/** 친구가 콘에 견줘 얼마나 큰지 */
export const guestSize = (l: ScoopLayout, g: Guest) => l.friend * g.size;
/** 정수리의 높이 */
const crownY = (l: ScoopLayout, spot: ScoopSpot, g: Guest) => spot.friend.y - guestSize(l, g) * 0.8;
/** 넘친 덩이가 모자처럼 얹히는 자리 (가운데)와 크기: 눈이 그 밑으로 보이게 */
export function hatAt(l: ScoopLayout, spot: ScoopSpot, g: Guest) {
  const size = guestSize(l, g);
  const s = Math.min(l.ball * 0.86, size * 0.82);
  return { x: spot.friend.x, y: spot.friend.y - size * 0.69 - s * 0.36, s };
}
/** 입의 높이 */
export const mouthY = (l: ScoopLayout, spot: ScoopSpot, g: Guest) => spot.friend.y - guestSize(l, g) * 0.48;

/* ---------- 가게가 선 곳 ---------- */

export type ScoopPlace = "beach" | "park" | "night" | "snow";
export const SCOOP_PLACES: ScoopPlace[] = ["beach", "park", "night", "snow"];

interface PlaceLook {
  sky: string;
  ground: readonly [string, string];
  awning: readonly [string, string];
  /** 벽 · 판매대 아래 벽 · 창문 안 */
  wall: string;
  low: string;
  pane: string;
  shelf: string;
  tray: string;
}

const LOOKS: Record<ScoopPlace, PlaceLook> = {
  beach: {
    sky: "linear-gradient(180deg,#a9e2ff 0%,#dcf5ff 60%,#fff6dc 100%)",
    ground: ["#ffe9b8", "#fbd88f"],
    awning: ["#4db8ea", "#ffffff"],
    wall: "#ffd2a8",
    low: "#ffbd86",
    pane: "#fff8ea",
    shelf: "#fff1dc",
    tray: "#8adcf0",
  },
  park: {
    sky: "linear-gradient(180deg,#b5ebff 0%,#e4f9ff 60%,#f4ffe6 100%)",
    ground: ["#c3ea9f", "#a4d97c"],
    awning: ["#ff8fab", "#ffffff"],
    wall: "#ffd9e2",
    low: "#ffc0cf",
    pane: "#fffaf3",
    shelf: "#fff3e6",
    tray: "#ffd77a",
  },
  night: {
    sky: "linear-gradient(180deg,#363a82 0%,#6b5bb0 58%,#c98bbd 100%)",
    ground: ["#8174c0", "#6a5dab"],
    awning: ["#8f6cf0", "#fff3d2"],
    wall: "#ffdf9f",
    low: "#ffc873",
    pane: "#fff9e6",
    shelf: "#fff2d6",
    tray: "#f3a3c8",
  },
  snow: {
    sky: "linear-gradient(180deg,#bcdcff 0%,#e6f3ff 60%,#ffffff 100%)",
    ground: ["#ffffff", "#dcebfb"],
    awning: ["#f0606f", "#ffffff"],
    wall: "#cfe3fb",
    low: "#b4d2f5",
    pane: "#fbfdff",
    shelf: "#ffffff",
    tray: "#9cc4f7",
  },
};

/** 차양 뒤의 풍경: 바다 · 나무 · 등불 · 눈 언덕 (소품 하나가 100) */
const PROPS: Record<ScoopPlace, ReactNode> = {
  beach: (
    <>
      <path d="M58 100 C54 70 56 44 66 22" fill="none" stroke="#c98d55" strokeWidth={9} strokeLinecap="round" />
      {[-150, -110, -65, -20, 25].map((r) => (
        <path key={r} d="M0 0 C14 -16 36 -16 48 -2 C34 -4 18 2 0 0 Z" fill={r % 2 ? "#4fbf84" : "#63cf95"} transform={`translate(66 22) rotate(${r})`} />
      ))}
      <circle cx={62} cy={28} r={5} fill="#a86c3c" />
      <circle cx={71} cy={29} r={5} fill="#a86c3c" />
    </>
  ),
  park: (
    <>
      <rect x={45} y={56} width={10} height={44} rx={4} fill="#c08a5a" />
      <circle cx={50} cy={36} r={27} fill="#8fd87c" />
      <circle cx={31} cy={48} r={19} fill="#7ccb6b" />
      <circle cx={69} cy={48} r={19} fill="#9ee08b" />
      <circle cx={42} cy={34} r={3.6} fill="#ff8fab" />
      <circle cx={60} cy={26} r={3.6} fill="#ff8fab" />
      <circle cx={66} cy={50} r={3.6} fill="#ff8fab" />
    </>
  ),
  night: (
    <>
      <path d="M50 0 V26" stroke="#fbe3a4" strokeWidth={3} />
      <ellipse cx={50} cy={56} rx={30} ry={27} fill="#ff9d76" />
      <path d="M50 29 V83 M34 34 C26 48 26 64 34 78 M66 34 C74 48 74 64 66 78" fill="none" stroke="#ffc9a3" strokeWidth={3.4} />
      <rect x={38} y={24} width={24} height={8} rx={3} fill="#e0645a" />
      <rect x={38} y={80} width={24} height={8} rx={3} fill="#e0645a" />
      <path d="M50 88 V99" stroke="#ffe08a" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  snow: (
    <>
      <rect x={45} y={78} width={10} height={22} rx={3} fill="#a9775a" />
      <path d="M50 4 L70 38 H60 L78 62 H64 L84 84 H16 L36 62 H22 L40 38 H30 Z" fill="#6cb99a" strokeLinejoin="round" />
      <path d="M50 4 L62 24 Q50 18 38 24 Z M30 38 Q50 30 70 38 L64 30 H36 Z M22 62 Q50 50 78 62 L70 52 H30 Z" fill="#fff" />
    </>
  ),
};

/** 하늘 · 풍경 · 땅 */
const Place = memo(function Place({ l, place }: { l: ScoopLayout; place: ScoopPlace }) {
  const k = LOOKS[place];
  const horizon = l.land ? l.h * 0.62 : l.foot - l.friend * 0.3;
  const size = l.land ? Math.min(l.tray.w * 0.92, l.h * 0.5) : Math.min(l.w * 0.24, 130);
  const prop = (x: number, y: number, s: number, key: string) => (
    <svg key={key} viewBox="0 0 100 100" className="scoop-abs" style={{ left: x, top: y, width: s, height: s, overflow: "visible" }}>
      {PROPS[place]}
    </svg>
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: -UP, zIndex: 0 }} aria-hidden>
      <div className="absolute inset-0" style={{ background: k.sky }} />
      <div className="absolute inset-0" style={{ transform: `translateY(${UP}px)` }}>
        {place === "beach" ? <div className="absolute inset-x-0" style={{ top: horizon - l.h * 0.12, height: l.h * 0.14, background: "linear-gradient(180deg,#6cc7ee,#a6e3f5)" }} /> : null}
        {l.land
          ? prop(l.shopW + l.tray.w * 0.04, place === "night" ? -l.h * 0.02 : horizon - size * 0.94, size, "a")
          : [prop(l.w * 0.3, -UP * 0.72, size * 0.82, "a"), prop(l.w * 0.5, -UP * 0.8, size, "b")]}
        <div className="absolute inset-x-0" style={{ top: horizon, bottom: 0, background: `linear-gradient(180deg,${k.ground[0]},${k.ground[1]})` }} />
      </div>
    </div>
  );
});

/** 가게: 줄무늬 차양과 창문 칸. now 는 지금 손님의 칸 (밝다) */
const Shop = memo(function Shop({ l, place, now }: { l: ScoopLayout; place: ScoopPlace; now: number }) {
  const k = LOOKS[place];
  const id = useId();
  const n = Math.max(7, Math.round(l.shopW / (l.awning * 0.95))) | 1;
  const s = l.shopW / n;
  const drop = Math.min(s * 0.42, l.awning * 0.4);
  const brim = l.awning - drop;
  return (
    <svg className="pointer-events-none scoop-abs" style={{ left: 0, top: 0, width: l.shopW, height: l.foot, overflow: "visible", zIndex: 1 }} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={INK} stopOpacity={0.2} />
          <stop offset="1" stopColor={INK} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-20} y={0} width={l.shopW + (l.land ? 14 : 40)} height={l.top + 4} rx={l.land ? 18 : 0} fill={k.wall} />
      {l.spots.map((p, i) => (
        <rect
          key={i}
          x={p.left + 3}
          y={l.awning * 0.5}
          width={p.width - 6}
          height={l.top - l.awning * 0.5}
          rx={14}
          fill={i === now ? "#ffffff" : k.pane}
          opacity={i > now ? 0.5 : 1}
        />
      ))}
      <rect x={-20} y={l.awning * 0.6} width={l.shopW + (l.land ? 14 : 40)} height={l.awning * 1.1} fill={`url(#${id})`} />
      {l.spots.map((p, i) => (
        <ellipse key={`h${i}`} cx={p.x} cy={l.top - holeUp(l)} rx={l.ball * 0.3} ry={l.ball * 0.09} fill={shade(k.shelf, -0.42)} />
      ))}
      <g>
        <rect x={-20} y={-12} width={l.shopW + 40} height={16} rx={7} fill={shade(k.awning[0], -0.18)} {...stroke} strokeWidth={2.6} />
        {Array.from({ length: n }, (_, i) => (
          <path
            key={i}
            d={`M${i * s} 0 H${(i + 1) * s} V${brim} A${s / 2} ${drop} 0 0 1 ${i * s} ${brim} Z`}
            fill={k.awning[i % 2]}
            {...stroke}
            strokeWidth={2.6}
          />
        ))}
        <rect x={0} y={0} width={l.shopW} height={l.awning * 0.16} fill="#fff" opacity={0.28} />
      </g>
    </svg>
  );
});

/** 판매대의 두께 · 콘을 꽂는 구멍이 판매대 위로 올라온 높이 */
const lipOf = (l: ScoopLayout) => Math.max(9, Math.min(18, l.plate * 0.24));
const holeUp = (l: ScoopLayout) => lipOf(l) * 0.45 + l.ball * 0.13;

/** 판매대: 콘이 꽂히는 윗면과 숫자판이 붙는 앞면 */
const Counter = memo(function Counter({ l, place }: { l: ScoopLayout; place: ScoopPlace }) {
  const k = LOOKS[place];
  const lip = lipOf(l);
  const rx = l.ball * 0.34;
  const up = l.ball * 0.13;
  const right = l.shopW + (l.land ? -4 : 20);
  return (
    <svg className="pointer-events-none scoop-abs" style={{ left: 0, top: 0, width: l.shopW, height: l.h, overflow: "visible", zIndex: 12 }} aria-hidden>
      <rect x={-20} y={l.top} width={right + 20} height={l.foot - l.top + (l.land ? 20 : 0)} fill={k.low} />
      {l.land ? null : <rect x={-20} y={l.foot - 5} width={l.shopW + 40} height={6} fill={shade(k.low, -0.2)} opacity={0.5} />}
      <path d={`M0 ${l.top + lip + 5} H${right}`} stroke={shade(k.low, -0.25)} strokeWidth={5} opacity={0.32} />
      {/* 콘을 꽂는 자리: 앞 테두리가 콘 끝을 가린다 */}
      {l.spots.map((p, i) => (
        <path
          key={i}
          d={`M${p.x - rx} ${l.top - holeUp(l)} Q${p.x} ${l.top - holeUp(l) + l.ball * 0.22} ${p.x + rx} ${l.top - holeUp(l)} L${p.x + rx * 1.12} ${l.top + 2} H${p.x - rx * 1.12} Z`}
          fill={shade(k.shelf, -0.08)}
          {...stroke}
          strokeWidth={Math.min(2.8, up * 0.4)}
        />
      ))}
      <rect x={-20} y={l.top - lip * 0.45} width={right + 26} height={lip} rx={lip / 2} fill={k.shelf} {...stroke} strokeWidth={2.8} />
    </svg>
  );
});

/* ---------- 콘과 덩이 ---------- */

interface StackProps {
  l: ScoopLayout;
  i: number;
  balls: readonly Ball[];
  /** 앞으로 채울 자리 (점선) */
  ghosts: number;
  ghostColor?: string;
  /** 맨 위 덩이를 빼 달라고 들썩인다 */
  itch: boolean;
  bind: (el: HTMLDivElement | null) => void;
}

/** 덩이가 통에서 날아오는 시간 · 옆 콘에서 건너오는 시간 · 건너오는 사이 */
export const FLY_MS = 400;
export const COPY_MS = 340;
export const copyGap = (n: number) => (n > 5 ? 48 : 90);

const vars = (v: Record<string, string>) => v as CSSProperties;

/** 콘 하나와 그 위의 덩이들. 덩이는 처음 그려질 때 제가 온 곳에서 날아온다 */
const Stack = memo(function Stack({ l, i, balls, ghosts, ghostColor, itch, bind }: StackProps) {
  const low = useLowSpec();
  const p = l.spots[i];
  const d = l.ball;
  const n = balls.length;
  const prev = l.spots[i - 1];
  return (
    <div ref={bind} className="pointer-events-none absolute inset-0" style={{ transformOrigin: `${p.x}px ${l.top}px`, zIndex: 6 }}>
      <div
        className={n >= 3 && !low ? "scoop-sway absolute inset-0" : "absolute inset-0"}
        style={{ transformOrigin: `${p.x}px ${l.top}px`, ...vars({ "--sway": `${Math.min(1.1, n * 0.13).toFixed(2)}deg` }) }}
      >
        <span className="scoop-abs" style={{ left: p.x - d / 2, top: l.top - l.cone, width: d, height: d }}>
          <Cone />
        </span>
        {balls.map((b, k) => {
          const y = ballY(l, k);
          const tub = l.tubs[b.k] ?? l.tubs[0];
          const from = b.from === "tub" ? { x: tub.x - p.x, y: tub.y - y } : b.from === "copy" && prev ? { x: prev.x - p.x, y: 0 } : b.from === "base" ? { x: 0, y: -d * 1.4 } : null;
          const wait = b.from === "tub" ? 0 : b.k * copyGap(n);
          const t = b.from === "tub" ? FLY_MS : COPY_MS;
          const lift = b.from === "tub" ? Math.min(d * 0.9, Math.max(16, y - l.awning * 0.4)) : d * 0.5;
          const itching = itch && k === n - 1;
          return (
            <span
              key={b.id}
              className={from ? "scoop-abs scoop-in-late" : "scoop-abs"}
              style={{
                left: p.x - d / 2,
                top: y - d / 2,
                width: d,
                height: d,
                ...(from ? vars({ "--dx": `${from.x.toFixed(1)}px`, "--dy": `${from.y.toFixed(1)}px`, "--lift": `${lift.toFixed(1)}px`, "--t": `${t}ms`, "--wait": `${wait}ms` }) : null),
              }}
            >
              <span className={from ? "scoop-in-x block h-full w-full" : "block h-full w-full"}>
                <span className={`block h-full w-full ${from ? (b.from === "tub" ? "scoop-in-rise" : "scoop-in-hop") : ""}`}>
                  <span className={`block h-full w-full ${from ? "scoop-squash" : ""}`}>
                    <span className={itching ? "scoop-itch block h-full w-full" : "block h-full w-full"}>
                      <Scoop flavor={b.flavor} />
                    </span>
                  </span>
                </span>
              </span>
            </span>
          );
        })}
        {Array.from({ length: ghosts }, (_, k) => (
          <span key={`g${k}`} className="scoop-abs scoop-ghost" style={{ left: p.x - d / 2, top: ballY(l, n + k) - d / 2, width: d, height: d, animationDelay: `${k * 90}ms` }}>
            <Ghost color={ghostColor} />
          </span>
        ))}
      </div>
    </div>
  );
});

/** 콘에서 빠져나가는 덩이: 병아리나 친구의 입으로, 넘친 덩이는 친구 머리 위로 */
export interface Flyer {
  id: number;
  flavor: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  ms: number;
  lift: number;
  turn: number;
  /** 도착할 때의 크기 */
  end: number;
}

const Flying = memo(function Flying({ f, d }: { f: Flyer; d: number }) {
  return (
    <span
      className="scoop-abs scoop-out-x pointer-events-none"
      style={{
        left: f.from.x - d / 2,
        top: f.from.y - d / 2,
        width: d,
        height: d,
        zIndex: 48,
        ...vars({
          "--dx": `${(f.to.x - f.from.x).toFixed(1)}px`,
          "--dy": `${(f.to.y - f.from.y).toFixed(1)}px`,
          "--lift": `${f.lift.toFixed(1)}px`,
          "--t": `${f.ms}ms`,
          "--turn": `${f.turn}deg`,
          "--end": `${f.end}`,
        }),
      }}
    >
      <span className="scoop-out-y block h-full w-full">
        <span className="scoop-out-turn block h-full w-full">
          <Scoop flavor={f.flavor} />
        </span>
      </span>
    </span>
  );
});

/* ---------- 숫자판 ---------- */

/** 숫자판: 다 되면 그 수의 색으로 칠해지고, 만드는 동안에는 흰 바탕에 지금 수가 보인다 */
const Plate = memo(function Plate({ l, i, n, done, here, bind, onPress }: { l: ScoopLayout; i: number; n: number; done: boolean; here: boolean; bind: (el: HTMLButtonElement | null) => void; onPress: () => void }) {
  const p = l.spots[i].plate;
  const s = l.plate;
  const color = n > 0 ? NUM_COLORS[(n - 1) % NUM_COLORS.length] : "#d6cfc6";
  return (
    <button
      ref={bind}
      type="button"
      aria-label={n > 0 ? `${n}` : "빈 숫자판"}
      onPointerDown={onPress}
      className="absolute flex items-center justify-center"
      style={{
        left: p.x - s / 2,
        top: p.y - s / 2,
        width: s,
        height: s,
        zIndex: 18,
        borderRadius: s * 0.27,
        border: `${Math.max(2.6, s * 0.055)}px solid ${here ? INK : "rgba(74,52,38,0.28)"}`,
        background: !here ? "rgba(255,255,255,0.45)" : done ? color : "#fff",
        color: done ? "#fff" : shade(color, -0.22),
        fontSize: s * (n > 9 ? 0.56 : 0.68),
        lineHeight: 1,
        paddingTop: s * 0.06,
        WebkitTextStroke: done ? `${(s * 0.11).toFixed(1)}px ${INK}` : undefined,
        paintOrder: "stroke",
        boxShadow: here && done ? `inset 0 ${s * 0.07}px 0 rgba(255,255,255,0.45)` : undefined,
      }}
    >
      {here && n > 0 ? n : ""}
    </button>
  );
});

/** 앞 숫자판에서 이 숫자판으로: +1 · -1 화살표 */
const Step = memo(function Step({ l, i, op }: { l: ScoopLayout; i: number; op: ScoopOp }) {
  const a = l.spots[i - 1].plate;
  const b = l.spots[i].plate;
  const gap = b.x - a.x - l.plate;
  const w = Math.min(gap * 0.96, l.plate * 1.1);
  const h = Math.min(w * 0.82, l.plate * 0.68);
  const o = OPS[op];
  return (
    <motion.span
      className="pointer-events-none scoop-abs"
      style={{ left: (a.x + b.x) / 2 - w / 2, top: a.y - h / 2, width: w, height: h, zIndex: 19, originX: 0 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 17, delay: 0.08 }}
      aria-hidden
    >
      <svg viewBox="0 0 100 72" preserveAspectRatio="none" className="glyph-svg">
        <path d="M8 11 H64 V5 Q64 0 69 3 L97 32 Q100 36 97 40 L69 69 Q64 72 64 67 V61 H8 Q3 61 3 56 V16 Q3 11 8 11 Z" fill={o.fill} stroke={INK} strokeWidth={4.4} strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2.4 }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-white" style={{ fontSize: Math.min(h * 0.7, w * 0.5), lineHeight: 1, paddingRight: w * 0.12, paddingTop: h * 0.07, letterSpacing: "-0.05em" }}>
        {o.sign}
      </span>
    </motion.span>
  );
});

/* ---------- 통과 병아리 자리 ---------- */

/** 아이스크림 통 */
const Tub = memo(function Tub({ flavor }: { flavor: number }) {
  const f = FLAVORS[flavor];
  return (
    <svg viewBox="0 0 120 120" className="glyph-svg" aria-hidden focusable="false">
      <path d="M13 58 L21 104 Q23 114 34 114 H86 Q97 114 99 104 L107 58 Z" fill="#eef3f9" {...stroke} />
      <path d="M19.4 88 L21 98 Q60 108 99 98 L100.6 88 Q60 98 19.4 88 Z" fill={f.base} />
      <path d="M27 68 L32 100" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={60} cy={57} rx={52} ry={13} fill="#d3deea" {...stroke} />
      <path d="M15 56 C8 34 24 20 38 26 C42 6 70 2 78 20 C94 10 114 30 105 55 C92 68 28 68 15 56 Z" fill={f.base} {...stroke} />
      <path d="M38 27 C41 33 41 38 38 43 M78 21 C78 29 76 35 71 40" fill="none" stroke={f.dark} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      <path d="M50 21 C54 14 60 12 66 13 M24 40 C24 36 26 33 29 32" fill="none" stroke={f.light} strokeWidth={6.5} strokeLinecap="round" />
      {f.bits
        ? (
            [
              [32, 48],
              [52, 40],
              [64, 26],
              [80, 46],
              [94, 38],
            ] as const
          ).map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={3.6} ry={2.4} fill={f.bits} transform={`rotate(${i * 50} ${x} ${y})`} />)
        : null}
    </svg>
  );
});

/** 통이 놓이는 수레 (세로 화면은 아래, 가로 화면은 오른쪽 선반) */
const Tray = memo(function Tray({ l, place }: { l: ScoopLayout; place: ScoopPlace }) {
  const color = LOOKS[place].tray;
  const t = l.tub;
  if (l.land) {
    const x = l.tubs[0].x - t * 0.5;
    return (
      <svg className="pointer-events-none scoop-abs" style={{ left: 0, top: 0, width: l.w, height: l.h, overflow: "visible", zIndex: 20 }} aria-hidden>
        {l.tubs.map((p, i) => (
          <rect key={i} x={x - 2} y={p.y + t * 0.4} width={t + 60} height={Math.max(8, t * 0.12)} rx={5} fill={color} {...stroke} strokeWidth={2.6} />
        ))}
      </svg>
    );
  }
  const y = l.tray.y + l.tray.h * 0.5;
  return (
    <svg className="pointer-events-none scoop-abs" style={{ left: 0, top: 0, width: l.w, height: l.h, overflow: "visible", zIndex: 20 }} aria-hidden>
      <rect x={-20} y={y} width={l.w + 40} height={l.h - y + 40} fill={color} {...stroke} strokeWidth={2.8} />
      <rect x={-20} y={y + l.tray.h * 0.09} width={l.w + 40} height={l.tray.h * 0.07} fill="#fff" opacity={0.45} />
    </svg>
  );
});

/* ---------- 무대 ---------- */

export interface StandView {
  guest: Guest;
  balls: readonly Ball[];
  came: boolean;
  done: boolean;
  op: 0 | 1 | -1;
  /** 숫자판에 보이는 수 (0이면 비어 있다) */
  shown: number;
  mood: Mood;
  look?: Look;
  fullness: number;
  ghosts: number;
}

export interface ScoopCall {
  op: ScoopOp;
  text: string;
  stay: boolean;
}

interface SceneProps {
  l: ScoopLayout;
  roundId: number;
  place: ScoopPlace;
  stands: readonly StandView[];
  now: number;
  flavors: readonly number[];
  /** 지금 손님의 주문 (stay: 쌓는 동안 말풍선이 따라 오르지 않는다) */
  call: ScoopCall | null;
  /** 도와주는 중: 이쪽이 빛난다 */
  glow: ScoopOp | null;
  /** 옆 친구만큼의 높이를 줄로 보여 준다 */
  level: number;
  flyers: readonly Flyer[];
  hat: { spot: number; flavor: number } | null;
  /** 끝난 다음 떠오르는 덩이들 (다 먹은 다음에 몇이었는지) */
  recall: number;
  /** 누른 통 (누를 때마다 id 가 바뀐다) */
  poke: { tub: number; id: number } | null;
  bind: { stack: (i: number) => (el: HTMLDivElement | null) => void; plate: (i: number) => (el: HTMLButtonElement | null) => void; friend: (i: number) => (el: HTMLElement | null) => void };
  onTub: (k: number) => void;
  onStand: (i: number) => void;
  onFriend: (i: number) => void;
}

export function ScoopScene(p: SceneProps) {
  const { l } = p;
  const cur = p.stands[p.now];
  const spot = l.spots[p.now];
  const hat = p.hat ? hatAt(l, l.spots[p.hat.spot], p.stands[p.hat.spot].guest) : null;
  return (
    <>
      <Place l={l} place={p.place} />
      <Shop l={l} place={p.place} now={p.now} />

      {/* 옆 친구만큼: 이 줄보다 하나 위(아래) */}
      {p.level > 0 && p.now > 0 ? (
        <motion.span
          key={`level-${p.roundId}-${p.now}`}
          className="pointer-events-none scoop-abs"
          style={{
            left: l.spots[p.now - 1].x + l.ball * 0.4,
            top: topOf(l, p.level),
            width: spot.left + spot.width - 6 - l.spots[p.now - 1].x - l.ball * 0.4,
            borderTop: `${Math.max(3, l.ball * 0.055)}px dashed ${SAME}`,
            zIndex: 5,
            originX: 0,
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        />
      ) : null}

      {p.stands.map((s, i) => (s.came ? <StackOf key={`${p.roundId}-${i}`} p={p} s={s} i={i} /> : null))}
      <Counter l={l} place={p.place} />
      {p.stands.map((s, i) => (
        <Plate key={i} l={l} i={i} n={s.shown} done={s.done} here={s.came} bind={p.bind.plate(i)} onPress={() => p.onStand(i)} />
      ))}
      {p.stands.map((s, i) => (s.op && s.done ? <Step key={`${p.roundId}-${i}`} l={l} i={i} op={s.op > 0 ? "more" : "less"} /> : null))}

      {p.stands.map((s, i) =>
        s.came ? <Friend key={`${p.roundId}-${i}`} l={l} i={i} s={s} first={i === 0} bind={p.bind.friend(i)} onPress={() => p.onFriend(i)} /> : null,
      )}

      {/* 넘친 덩이가 친구 머리에 철퍽 */}
      {hat && p.hat ? (
        <motion.span
          className="pointer-events-none scoop-abs"
          style={{ left: hat.x - hat.s / 2, top: hat.y - hat.s / 2, width: hat.s, height: hat.s, zIndex: 47, originY: 1 }}
          initial={{ scaleX: 1.35, scaleY: 0.55 }}
          animate={{ scaleX: 1.06, scaleY: 0.9, rotate: [0, -8, 8, -6, 6, 0] }}
          transition={{ type: "spring", stiffness: 380, damping: 12, rotate: { duration: 0.8, ease: "easeInOut" } }}
        >
          <Scoop flavor={p.hat.flavor} />
        </motion.span>
      ) : null}

      <Tray l={l} place={p.place} />
      {l.tubs.map((t, k) => (
        <TubButton key={k} l={l} k={k} x={t.x} y={t.y} flavor={p.flavors[k]} glow={p.glow === "more"} poke={p.poke?.tub === k ? p.poke.id : 0} onPress={() => p.onTub(k)} />
      ))}

      {/* 주문: 처음부터 쌓을 때는 가장 높이 쌓여도 닿지 않는 자리에 가만히 있고, 한 덩이만 하면 될 때는 덩이 바로 위에 뜬다 */}
      {p.call && cur.came ? (
        <Call key={`call-${p.roundId}-${p.now}`} l={l} spot={spot} guest={cur.guest} n={p.call.stay ? l.most : cur.balls.length + (p.call.op === "more" ? Math.max(cur.ghosts, 1) : 0)} call={p.call} />
      ) : null}

      {p.flyers.map((f) => (
        <Flying key={f.id} f={f} d={l.ball} />
      ))}
    </>
  );
}

/** 콘 한 칸: 덩이들과, 칸 전체를 덮는 누르는 자리 (가로 화면에서는 콘 옆에 선 친구의 자리를 뺀다) */
function StackOf({ p, s, i }: { p: SceneProps; s: StandView; i: number }) {
  const { l } = p;
  const at = l.spots[i];
  const itch = p.glow === "less" && i === p.now;
  const top = l.awning;
  const shine = itch && s.balls.length > 0 ? ballY(l, s.balls.length - 1) : null;
  const size = guestSize(l, s.guest);
  const nookX = Math.min(at.friend.x + size * 0.42, at.x - l.ball * 0.55) - at.left;
  const nookY = at.friend.y - size * 0.96 - top;
  return (
    <>
      {shine !== null ? (
        <span className="scoop-shine pointer-events-none" style={{ left: at.x - l.ball * 0.85, top: shine - l.ball * 0.85, width: l.ball * 1.7, height: l.ball * 1.7, zIndex: 5 }} />
      ) : null}
      <Stack
        l={l}
        i={i}
        balls={s.balls}
        ghosts={p.recall > i && s.balls.length === 0 ? s.guest.n : s.ghosts}
        ghostColor={p.recall > i ? SAME : undefined}
        itch={itch}
        bind={p.bind.stack(i)}
      />
      <button
        type="button"
        aria-label={`아이스크림 ${s.balls.length}덩이`}
        data-stand={i}
        onPointerDown={() => p.onStand(i)}
        className="absolute"
        style={{
          left: at.left,
          top,
          width: at.width,
          height: l.top - top,
          zIndex: 10,
          clipPath: l.land ? `polygon(0 0, 100% 0, 100% 100%, ${nookX}px 100%, ${nookX}px ${nookY}px, 0 ${nookY}px)` : undefined,
        }}
      />
    </>
  );
}

function Friend({ l, i, s, first, bind, onPress }: { l: ScoopLayout; i: number; s: StandView; first: boolean; bind: (el: HTMLElement | null) => void; onPress: () => void }) {
  const at = l.spots[i].friend;
  const size = guestSize(l, s.guest);
  return (
    <motion.button
      type="button"
      aria-label="친구"
      data-friend={i}
      onPointerDown={onPress}
      className="absolute"
      style={{ left: at.x - size / 2, top: at.y - size, width: size, height: size, zIndex: l.land ? 4 : 16, originY: 1 }}
      initial={first ? false : l.land ? { y: size * 0.95 } : { x: l.w - at.x + size * 0.6 }}
      animate={l.land ? { y: 0 } : { x: 0, y: first ? 0 : [0, -size * 0.18, 0, -size * 0.12, 0] }}
      transition={l.land ? { type: "spring", stiffness: 420, damping: 20 } : { x: { duration: 0.36, ease: "easeOut" }, y: { duration: 0.36 } }}
    >
      <span ref={bind} className="block h-full w-full" style={{ transformOrigin: "50% 100%" }}>
        <Critter spec={GUESTS[s.guest.n - 1][s.guest.who]} mood={s.mood} look={s.look} fullness={s.fullness} />
      </span>
    </motion.button>
  );
}

function TubButton({ l, k, x, y, flavor, glow, poke, onPress }: { l: ScoopLayout; k: number; x: number; y: number; flavor: number; glow: boolean; poke: number; onPress: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  const s = l.tub;
  useEffect(() => {
    if (!poke || reducedMotion()) return;
    ref.current?.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.1,0.84)" }, { transform: "scale(0.95,1.08)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
  }, [poke]);
  const art = Math.min(s * 0.98, l.land ? s : l.tray.h * 0.92);
  return (
    <button
      type="button"
      aria-label={`${k + 1}번째 아이스크림 통`}
      data-tub={k}
      data-glow={glow || undefined}
      onPointerDown={onPress}
      className="absolute flex items-center justify-center"
      style={{ left: x - s / 2, top: l.land ? y - s / 2 : l.tray.y, width: s, height: l.land ? s : l.tray.h, zIndex: 22 }}
    >
      {glow ? <span className="scoop-shine" style={{ width: art * 1.34, height: art * 1.34, left: s / 2 - art * 0.67, top: (l.land ? s : l.tray.h) / 2 - art * 0.76, animationDelay: `${k * 120}ms` }} /> : null}
      <span ref={ref} className="relative block" style={{ width: art, height: art, transformOrigin: "50% 90%" }}>
        <Tub flavor={flavor} />
      </span>
    </button>
  );
}

/** 주문 말풍선: 세로 화면은 콘 위에, 가로 화면은 친구 머리 위에 뜬다 */
function Call({ l, spot, guest, n, call }: { l: ScoopLayout; spot: ScoopSpot; guest: Guest; n: number; call: ScoopCall }) {
  const o = OPS[call.op];
  // 가로 화면에서는 앞 친구의 콘과 제 콘 사이에 뜬다 (덩이를 가리지 않게)
  const w = Math.min(spot.width * (l.land ? 0.62 : 0.98), 170, l.land ? spot.width - l.ball - 8 : Infinity);
  const big = Math.min(w * 0.36, 52, l.h * 0.075);
  const small = Math.min(w * 0.185, 24);
  const line = Math.max(3, w * 0.035);
  const lines = call.text.length > 7 ? call.text.replace(" ", "\n") : call.text;
  const x = l.land ? spot.friend.x : spot.x;
  const aside = l.land ? Math.max(0, x + w / 2 + 4 + l.ball / 2 - spot.x) : 0;
  /** 꼬리의 크기 */
  const k = Math.max(1, w / 104);
  // 높이 쌓여도 말풍선이 차양 위로 나가지 않는다
  const tall = big + small * 1.15 * lines.split("\n").length + w * 0.17 + 12 * k;
  const y = l.land ? crownY(l, spot, guest) - guestSize(l, guest) * 0.1 : Math.max(l.awning * 0.5 + tall, topOf(l, n) - l.ball * 0.1);
  return (
    <div className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(${x}px,${y}px)`, transition: "transform 0.22s ease-out", zIndex: 30 }}>
      <motion.div
        className="absolute flex flex-col items-center justify-center text-center"
        style={{
          left: -w / 2 - aside,
          bottom: 12 * k,
          width: w,
          padding: `${w * 0.045}px 2px ${w * 0.055}px`,
          background: "#fff",
          border: `${line}px solid ${o.edge}`,
          borderRadius: w * 0.2,
          color: o.ink,
          boxShadow: "0 4px 0 rgba(74,52,38,0.14)",
          originY: 1.2,
        }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 460, damping: 18 }}
      >
        <span style={{ fontSize: big, lineHeight: 1 }}>{o.sign}</span>
        <span className="whitespace-pre" style={{ fontSize: small, lineHeight: 1.15 }}>
          {lines}
        </span>
        {/* 꼬리: 말풍선의 아래 테두리를 하얗게 지우고 그 자리에 뾰족한 테두리를 잇는다 */}
        <svg className="scoop-abs" viewBox="0 0 28 16" style={{ left: "50%", bottom: -line - 13 * k, width: 28 * k, height: 16 * k, marginLeft: aside - 14 * k, overflow: "visible" }} aria-hidden>
          <path d={`M3 ${3 - (line / k) * 1.6} V3 L14 14 L25 3 V${3 - (line / k) * 1.6} Z`} fill="#fff" />
          <path d={`M3 ${3 - line / k / 2} L14 14 L25 ${3 - line / k / 2}`} fill="none" stroke={o.edge} strokeWidth={line / k} strokeLinejoin="round" />
        </svg>
      </motion.div>
    </div>
  );
}
