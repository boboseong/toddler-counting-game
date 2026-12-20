import type { ReactElement } from "react";
import { Face, Shine } from "./Face";
import { Svg } from "./Svg";
import { Wheel } from "./items";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 같은 것끼리 모으기: 색 · 종류 · 크기가 다른 장난감과 바구니, 놀이 카드 그림.
 * 장난감은 종류(공 · 블록 · 자동차 · 컵) × 색(빨강 · 노랑 · 파랑 · 초록)마다 "sort-<종류>-<색>" 열쇠로 등록한다
 * (Glyph 와 fx.fly 가 그 열쇠로 그린다). 바구니 이름표에 쓰는 "plain"(하얀 회색)도 있다.
 */

export type SortKindId = "ball" | "block" | "car" | "cup";
export type SortColorId = "red" | "yellow" | "blue" | "green";

/** 색마다 몸 색 · 진한 색 · 밝은 색 */
export const SORT_PAINT: Record<SortColorId | "plain", { main: string; dark: string; light: string }> = {
  red: { main: "#ff5a5a", dark: "#d63a3a", light: "#ffd6d6" },
  yellow: { main: "#ffd23f", dark: "#e0a800", light: "#fff3c4" },
  blue: { main: "#4fa3ff", dark: "#2b78d6", light: "#d6eaff" },
  green: { main: "#55cc66", dark: "#2f9e44", light: "#d3f5d8" },
  plain: { main: "#cbd5e1", dark: "#94a3b8", light: "#f1f5f9" },
};

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

type Paint = (typeof SORT_PAINT)["red"];

function BallArt({ p, mood, look }: { p: Paint } & ArtProps) {
  return (
    <Svg>
      <circle cx="50" cy="54" r="38" fill={p.main} {...stroke} />
      <path d="M14 46 C 34 58 66 58 86 46" fill="none" stroke={p.light} strokeWidth={8} strokeLinecap="round" />
      <circle cx="50" cy="54" r="38" fill="none" {...stroke} />
      <Shine x={34} y={32} rx={6} ry={10} />
      <Face x={50} y={66} s={0.55} mood={mood} look={look} />
    </Svg>
  );
}

function BlockArt({ p, mood, look }: { p: Paint } & ArtProps) {
  return (
    <Svg>
      {[32, 68].map((x) => (
        <g key={x}>
          <rect x={x - 10} y="24" width="20" height="14" rx="3" fill={p.main} {...thin} />
          <ellipse cx={x} cy="24" rx="10" ry="4" fill={p.light} {...thin} />
        </g>
      ))}
      <rect x="12" y="36" width="76" height="52" rx="7" fill={p.main} {...stroke} />
      <path d="M18 44 H82" stroke={p.light} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      <Face x={50} y={64} s={0.55} mood={mood} look={look} />
    </Svg>
  );
}

function CarArt({ p, mood, look }: { p: Paint } & ArtProps) {
  return (
    <Svg>
      <path d="M26 44 C 30 30 36 26 50 26 C 62 26 68 30 74 44 Z" fill={p.main} {...stroke} />
      <path d="M34 42 C 36 34 40 32 48 32 L48 42 Z M54 32 C 62 32 64 34 68 42 L54 42 Z" fill="#bfe8ff" {...thin} />
      <rect x="10" y="42" width="80" height="26" rx="10" fill={p.main} {...stroke} />
      <circle cx="84" cy="52" r="4" fill="#ffe27a" {...thin} />
      <Wheel x={28} y={70} />
      <Wheel x={72} y={70} />
      <Face x={50} y={53} s={0.45} mood={mood} look={look} cheeks={false} />
    </Svg>
  );
}

function CupArt({ p, mood, look }: { p: Paint } & ArtProps) {
  return (
    <Svg>
      <path d="M72 42 C 92 40 92 70 70 70" fill="none" stroke={INK} strokeWidth={LINE * 4.2} strokeLinecap="round" />
      <path d="M72 42 C 92 40 92 70 70 70" fill="none" stroke={p.main} strokeWidth={LINE * 2.2} strokeLinecap="round" />
      <path d="M18 28 H78 L70 86 C 69 90 66 92 62 92 H34 C 30 92 27 90 26 86 Z" fill={p.main} {...stroke} />
      <ellipse cx="48" cy="28" rx="30" ry="7" fill={p.light} {...stroke} />
      <Shine x={30} y={52} rx={4} ry={10} rot={-8} />
      <Face x={48} y={60} s={0.55} mood={mood} look={look} />
    </Svg>
  );
}

const KIND_ART: Record<SortKindId, (props: { p: Paint } & ArtProps) => ReactElement> = {
  ball: BallArt,
  block: BlockArt,
  car: CarArt,
  cup: CupArt,
};

/** 그림 열쇠: "sort-ball-red" */
export function sortKey(kind: SortKindId, color: SortColorId | "plain"): string {
  return `sort-${kind}-${color}`;
}

/** registry 에 넣을 그림들 (종류 × 색, 바구니 이름표용 plain 포함) */
export function sortArtEntries(): [string, (props: ArtProps) => ReactElement][] {
  const out: [string, (props: ArtProps) => ReactElement][] = [];
  (Object.keys(KIND_ART) as SortKindId[]).forEach((kind) => {
    (Object.keys(SORT_PAINT) as (SortColorId | "plain")[]).forEach((color) => {
      const K = KIND_ART[kind];
      const p = SORT_PAINT[color];
      out.push([sortKey(kind, color), (props: ArtProps) => <K p={p} {...props} />]);
    });
  });
  return out;
}

/**
 * 바구니 (앞면만. 안에 담긴 장난감은 놀이 화면이 바구니 위에 그린다).
 * color 가 있으면 바구니가 그 색이고, 없으면 밀짚색.
 */
export function BasketArt({ color }: { color?: SortColorId }) {
  const body = color ? SORT_PAINT[color] : { main: "#e7b36a", dark: "#b7803c", light: "#f6d9a8" };
  return (
    <svg viewBox="0 0 120 70" className="h-full w-full overflow-visible" aria-hidden focusable="false">
      <path d="M6 10 H114 L102 64 C 101 67 98 68 95 68 H25 C 22 68 19 67 18 64 Z" fill={body.main} {...stroke} />
      {[24, 38].map((y) => (
        <path key={y} d={`M${10 + (y - 10) * 0.22} ${y} H${110 - (y - 10) * 0.22}`} stroke={body.dark} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      ))}
      {[30, 50, 70, 90].map((x) => (
        <path key={x} d={`M${x} 14 L${x + (x - 60) * -0.08} 62`} stroke={body.dark} strokeWidth={2.6} strokeLinecap="round" opacity={0.45} />
      ))}
      <rect x="2" y="4" width="116" height="12" rx="6" fill={body.light} {...stroke} />
    </svg>
  );
}

/** 놀이 카드 그림: 바구니 둘에 같은 색 장난감이 담겨 있다 */
export function SortIcon(_: ArtProps) {
  const red = SORT_PAINT.red;
  const blue = SORT_PAINT.blue;
  return (
    <Svg>
      {/* 빨간 바구니 */}
      <circle cx="20" cy="50" r="9" fill={red.main} {...thin} />
      <rect x="28" y="40" width="16" height="14" rx="3" fill={red.main} {...thin} />
      <path d="M6 54 H50 L45 80 H11 Z" fill={red.main} {...stroke} />
      <rect x="4" y="51" width="48" height="7" rx="3.5" fill={red.light} {...thin} />
      {/* 파란 바구니 */}
      <circle cx="64" cy="58" r="9" fill={blue.main} {...thin} />
      <circle cx="80" cy="56" r="8" fill={blue.main} {...thin} />
      <path d="M50 64 H94 L89 90 H55 Z" fill={blue.main} {...stroke} />
      <rect x="48" y="61" width="48" height="7" rx="3.5" fill={blue.light} {...thin} />
      {/* 아직 안 넣은 노란 공 */}
      <circle cx="74" cy="24" r="10" fill={SORT_PAINT.yellow.main} {...thin} />
      <Shine x={70} y={20} rx={2.5} ry={4} />
    </Svg>
  );
}
