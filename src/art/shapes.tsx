import type { ReactNode } from "react";
import { Face } from "./Face";
import { Svg } from "./Svg";
import { INK, LINE, SHINE, stroke } from "./palette";
import type { ArtProps, Mood } from "./types";
import type { ShapeKind, ShapeOdd } from "../lib/data";

/*
 * 모양 찾기의 그림. 모든 그림은 viewBox 100×100, 가운데가 (50, 50).
 * - 모양 친구: 얼굴이 있는 동그라미 · 세모 · 네모 (별 · 하트는 묻지 않는 모양으로만 섞인다).
 *   돌아간 모양(turn)은 꼭짓점 좌표를 돌려서 그리고, 얼굴은 늘 똑바로 모양의 가운데에 둔다.
 * - 물건: 시계 · 피자 한 조각 · 선물 상자처럼 그 모양을 닮은 물건 (얼굴 없음).
 * - 구멍: 모양 상자에 뚫린 구멍.
 */

export type PieceKind = ShapeKind | ShapeOdd;

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

type Pt = [number, number];

/** 꼭짓점들을 (50, 50) 둘레로 돌린다 */
function turn(pts: Pt[], deg: number): Pt[] {
  if (!deg) return pts;
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return pts.map(([x, y]) => [50 + (x - 50) * c - (y - 50) * s, 50 + (x - 50) * s + (y - 50) * c]);
}

const ptsAttr = (pts: Pt[]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function centroid(pts: Pt[]): Pt {
  const x = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const y = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return [x, y];
}

/** 세모의 모양새: 반듯한 세모 · 직각 세모 · 키 큰 세모 · 납작한 세모 */
export type TriForm = "even" | "right" | "tall" | "flat";
/** 네모의 모양새: 반듯한 네모 · 옆으로 긴 네모 · 위로 긴 네모 */
export type QuadForm = "even" | "long" | "high";

const TRI: Record<TriForm, Pt[]> = {
  even: [
    [50, 12],
    [93, 86],
    [7, 86],
  ],
  right: [
    [14, 14],
    [88, 86],
    [14, 86],
  ],
  tall: [
    [50, 5],
    [80, 94],
    [20, 94],
  ],
  flat: [
    [50, 26],
    [96, 78],
    [4, 78],
  ],
};

const QUAD: Record<QuadForm, Pt[]> = {
  even: [
    [13, 13],
    [87, 13],
    [87, 87],
    [13, 87],
  ],
  long: [
    [5, 26],
    [95, 26],
    [95, 74],
    [5, 74],
  ],
  high: [
    [26, 5],
    [74, 5],
    [74, 95],
    [26, 95],
  ],
};

function starPts(): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 46 : 20;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push([50 + r * Math.cos(a), 54 + r * Math.sin(a)]);
  }
  return pts;
}
const STAR = starPts();

const HEART = "M50 88 C 22 68 6 52 8 32 C 10 14 32 8 50 28 C 68 8 90 14 92 32 C 94 52 78 68 50 88 Z";

export interface PieceForm {
  tri?: TriForm;
  quad?: QuadForm;
  /** 돌린 각도 (도) */
  deg?: number;
}

/** 얼굴이 있는 모양 친구 */
export function ShapeFriend({
  kind,
  color,
  form = {},
  mood = "idle",
  face = true,
}: {
  kind: PieceKind;
  color: string;
  form?: PieceForm;
  mood?: Mood;
  face?: boolean;
}) {
  let body: ReactNode;
  let at: Pt = [50, 52];
  let s = 1;
  switch (kind) {
    case "circle":
      body = (
        <>
          <circle cx="50" cy="50" r="41" fill={color} {...stroke} />
          <ellipse cx="34" cy="30" rx="9" ry="13" fill={SHINE} transform="rotate(-30 34 30)" />
        </>
      );
      break;
    case "triangle": {
      const pts = turn(TRI[form.tri ?? "even"], form.deg ?? 0);
      body = <polygon points={ptsAttr(pts)} fill={color} {...stroke} strokeWidth={LINE * 1.3} />;
      at = centroid(pts);
      s = form.tri === "flat" ? 0.62 : form.tri === "right" ? 0.7 : 0.78;
      at = [at[0], at[1] - 2];
      break;
    }
    case "square": {
      const pts = turn(QUAD[form.quad ?? "even"], form.deg ?? 0);
      body = (
        <>
          <polygon points={ptsAttr(pts)} fill={color} {...stroke} strokeWidth={LINE * 1.3} />
          {(form.quad ?? "even") === "even" && !form.deg ? (
            <rect x="20" y="20" width="10" height="20" rx="5" fill={SHINE} />
          ) : null}
        </>
      );
      at = centroid(pts);
      s = form.quad && form.quad !== "even" ? 0.78 : 0.95;
      at = [at[0], at[1] - 4];
      break;
    }
    case "star":
      body = <polygon points={ptsAttr(STAR)} fill={color} {...stroke} />;
      at = [50, 54];
      s = 0.62;
      break;
    case "heart":
      body = <path d={HEART} fill={color} {...stroke} />;
      at = [50, 44];
      s = 0.85;
      break;
  }
  return (
    <svg viewBox="0 0 100 100" className="glyph-svg drop-shadow-[0_5px_0_rgba(0,0,0,0.12)]" aria-hidden focusable="false">
      {body}
      {face ? <Face x={at[0]} y={at[1] - 4} s={s} mood={mood} /> : null}
    </svg>
  );
}

/* ---------- 물건 ---------- */

export interface ShapeThing {
  id: string;
  /** 접근성 이름 · 부모님 설명 */
  name: string;
  kind: PieceKind;
  C: () => ReactNode;
}

function Clock() {
  return (
    <>
      <circle cx="50" cy="50" r="42" fill="#f87171" {...stroke} />
      <circle cx="50" cy="50" r="33" fill="#fff" {...thin} />
      {[0, 90, 180, 270].map((d) => (
        <line
          key={d}
          x1="50"
          y1="21"
          x2="50"
          y2="27"
          stroke={INK}
          strokeWidth={LINE}
          strokeLinecap="round"
          transform={`rotate(${d} 50 50)`}
        />
      ))}
      <path d="M50 50 L50 31 M50 50 L63 57" stroke={INK} strokeWidth={LINE * 1.2} strokeLinecap="round" fill="none" />
      <circle cx="50" cy="50" r="3.5" fill={INK} />
    </>
  );
}

function Cookie() {
  return (
    <>
      <circle cx="50" cy="50" r="41" fill="#e2a868" {...stroke} />
      {[
        [34, 34],
        [60, 30],
        [44, 56],
        [68, 58],
        [30, 64],
        [54, 74],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="5" ry="4" fill="#7c4a2d" transform={`rotate(${i * 40} ${x} ${y})`} />
      ))}
    </>
  );
}

function Button() {
  return (
    <>
      <circle cx="50" cy="50" r="40" fill="#60a5fa" {...stroke} />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#2563eb" strokeWidth={LINE} />
      {[
        [42, 42],
        [58, 42],
        [42, 58],
        [58, 58],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.5" fill="#1e3a8a" />
      ))}
    </>
  );
}

function OrangeSlice() {
  return (
    <>
      <circle cx="50" cy="50" r="41" fill="#fb923c" {...stroke} />
      <circle cx="50" cy="50" r="34" fill="#fed7aa" />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d="M50 50 L50 19"
          stroke="#fff"
          strokeWidth={3}
          strokeLinecap="round"
          transform={`rotate(${i * 45} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="4" fill="#fff" />
    </>
  );
}

function Pizza() {
  return (
    <>
      <path d="M50 92 L10 18 L90 18 Z" fill="#fcd34d" {...stroke} strokeWidth={LINE * 1.3} />
      <path d="M10 18 L90 18" stroke="#c2410c" strokeWidth={10} strokeLinecap="round" />
      {[
        [50, 36],
        [36, 30],
        [64, 30],
        [50, 58],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" fill="#ef4444" {...thin} />
      ))}
    </>
  );
}

function RiceBall() {
  return (
    <>
      <polygon points="50,10 92,86 8,86" fill="#fff" {...stroke} strokeWidth={LINE * 1.6} />
      <rect x="35" y="56" width="30" height="31" fill="#1f3b2c" />
      <path d="M35 56 V86 M65 56 V86" stroke={INK} strokeWidth={LINE * 0.6} />
    </>
  );
}

function PartyHat() {
  return (
    <>
      <polygon points="50,12 80,92 20,92" fill="#f472b6" {...stroke} strokeWidth={LINE * 1.3} />
      <path d="M38 44 L58 40 M30 66 L66 60 M24 84 L74 78" stroke="#fde047" strokeWidth={6} strokeLinecap="round" />
      <circle cx="50" cy="10" r="7" fill="#fde047" {...thin} />
    </>
  );
}

function Tent() {
  return (
    <>
      <polygon points="50,10 94,88 6,88" fill="#4ade80" {...stroke} strokeWidth={LINE * 1.3} />
      <polygon points="50,44 64,88 36,88" fill="#166534" />
      <path d="M50 44 V88" stroke="#4ade80" strokeWidth={2} />
    </>
  );
}

function Gift() {
  return (
    <>
      <path d="M50 22 C 36 6 24 16 34 22 Z M50 22 C 64 6 76 16 66 22 Z" fill="#facc15" {...thin} />
      <rect x="14" y="22" width="72" height="68" rx="4" fill="#ef4444" {...stroke} />
      <rect x="44" y="22" width="12" height="68" fill="#facc15" />
      <rect x="14" y="48" width="72" height="11" fill="#facc15" />
      <rect x="14" y="22" width="72" height="68" rx="4" fill="none" {...stroke} />
    </>
  );
}

function Window() {
  return (
    <>
      <rect x="12" y="12" width="76" height="76" rx="3" fill="#fff" {...stroke} />
      <rect x="20" y="20" width="60" height="60" fill="#7dd3fc" />
      <path d="M50 20 V80 M20 50 H80" stroke="#fff" strokeWidth={6} />
      <rect x="20" y="20" width="60" height="60" fill="none" {...thin} />
    </>
  );
}

function Frame() {
  return (
    <>
      <rect x="12" y="12" width="76" height="76" rx="2" fill="#b45309" {...stroke} />
      <rect x="24" y="24" width="52" height="52" fill="#fef9c3" {...thin} />
      <path d="M50 70 V52" stroke="#16a34a" strokeWidth={4} strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((d) => (
        <ellipse key={d} cx="50" cy="38" rx="5" ry="8" fill="#f472b6" transform={`rotate(${d} 50 46)`} />
      ))}
      <circle cx="50" cy="46" r="4.5" fill="#facc15" />
    </>
  );
}

function Block() {
  return (
    <>
      <rect x="13" y="13" width="74" height="74" rx="6" fill="#a78bfa" {...stroke} />
      <rect x="22" y="22" width="56" height="56" rx="3" fill="none" stroke="#fff" strokeWidth={4} />
      <text x="50" y="64" textAnchor="middle" fontSize="38" fontWeight="800" fill="#fff" style={{ fontFamily: "inherit" }}>
        가
      </text>
    </>
  );
}

function StarCookie() {
  return (
    <>
      <polygon points={ptsAttr(STAR)} fill="#fbbf24" {...stroke} />
      <polygon points={ptsAttr(STAR.map(([x, y]) => [50 + (x - 50) * 0.7, 54 + (y - 54) * 0.7]))} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="4 5" />
    </>
  );
}

function HeartCandy() {
  return (
    <>
      <path d={HEART} fill="#fb7185" {...stroke} />
      <ellipse cx="30" cy="32" rx="6" ry="10" fill={SHINE} transform="rotate(-30 30 32)" />
    </>
  );
}

export const SHAPE_THINGS: ShapeThing[] = [
  { id: "clock", name: "시계", kind: "circle", C: Clock },
  { id: "cookie", name: "쿠키", kind: "circle", C: Cookie },
  { id: "button", name: "단추", kind: "circle", C: Button },
  { id: "orange", name: "오렌지", kind: "circle", C: OrangeSlice },
  { id: "pizza", name: "피자 한 조각", kind: "triangle", C: Pizza },
  { id: "riceball", name: "삼각김밥", kind: "triangle", C: RiceBall },
  { id: "hat", name: "고깔모자", kind: "triangle", C: PartyHat },
  { id: "tent", name: "텐트", kind: "triangle", C: Tent },
  { id: "gift", name: "선물 상자", kind: "square", C: Gift },
  { id: "window", name: "창문", kind: "square", C: Window },
  { id: "frame", name: "액자", kind: "square", C: Frame },
  { id: "block", name: "글자 블록", kind: "square", C: Block },
  { id: "starcookie", name: "별 쿠키", kind: "star", C: StarCookie },
  { id: "heartcandy", name: "하트 사탕", kind: "heart", C: HeartCandy },
];

export function thingById(id: string): ShapeThing {
  return SHAPE_THINGS.find((t) => t.id === id) ?? SHAPE_THINGS[0];
}

export function ThingArt({ id }: { id: string }) {
  const T = thingById(id).C;
  return (
    <svg viewBox="0 0 100 100" className="glyph-svg drop-shadow-[0_5px_0_rgba(0,0,0,0.12)]" aria-hidden focusable="false">
      <T />
    </svg>
  );
}

/* ---------- 모양 상자의 구멍 ---------- */

/** 구멍 하나 (상자 판 위에 그린다). lit: 방금 조각이 쏙 들어갔다 */
export function Hole({ kind, lit }: { kind: ShapeKind; lit?: boolean }) {
  const fill = lit ? "#fde047" : "#3b2416";
  const edge = { stroke: lit ? "#f59e0b" : "#8a5a33", strokeWidth: 5, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 100 100" className="glyph-svg" aria-hidden focusable="false">
      {kind === "circle" ? (
        <circle cx="50" cy="50" r="38" fill={fill} {...edge} />
      ) : kind === "triangle" ? (
        <polygon points="50,12 92,84 8,84" fill={fill} {...edge} />
      ) : (
        <rect x="14" y="14" width="72" height="72" rx="3" fill={fill} {...edge} />
      )}
    </svg>
  );
}

/* ---------- 카드 · 축하 그림 ---------- */

/** 놀이 카드: 동그라미 · 세모 · 네모 친구가 모여 있다 */
export function ShapesIcon({ mood }: ArtProps) {
  return (
    <Svg>
      <g transform="translate(46 2) scale(0.52)">
        <polygon points="50,10 93,86 7,86" fill="#facc15" {...stroke} strokeWidth={LINE * 2} />
        <Face x={50} y={58} s={0.9} mood={mood} />
      </g>
      <g transform="translate(2 34) scale(0.56)">
        <circle cx="50" cy="50" r="42" fill="#f87171" {...stroke} strokeWidth={LINE * 1.8} />
        <Face x={50} y={48} s={1} mood={mood} />
      </g>
      <g transform="translate(48 46) scale(0.5)">
        <rect x="10" y="10" width="80" height="80" rx="6" fill="#60a5fa" {...stroke} strokeWidth={LINE * 2} />
        <Face x={50} y={48} s={1} mood={mood} />
      </g>
    </Svg>
  );
}

const WIN_COLORS: Record<ShapeKind, string> = { circle: "#f87171", triangle: "#facc15", square: "#60a5fa" };

/** 축하 배너에 쓰는 모양 친구 (registry 의 "shape-circle" …) */
export const ShapeCircle = ({ mood }: ArtProps) => <ShapeFriend kind="circle" color={WIN_COLORS.circle} mood={mood} />;
export const ShapeTriangle = ({ mood }: ArtProps) => (
  <ShapeFriend kind="triangle" color={WIN_COLORS.triangle} mood={mood} />
);
export const ShapeSquare = ({ mood }: ArtProps) => <ShapeFriend kind="square" color={WIN_COLORS.square} mood={mood} />;
