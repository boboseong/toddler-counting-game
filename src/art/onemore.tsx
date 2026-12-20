import { Face, Shine } from "./Face";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 하나 더, 하나 빼기: 놀이 카드 그림 · 물건을 덮는 상자.
 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

function Apple({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -14 C -4 -22 -2 -26 2 -28" fill="none" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      <path d="M2 -22 C 10 -30 18 -24 14 -18 C 8 -16 4 -18 2 -22 Z" fill="#4ade80" {...thin} />
      <path d="M0 -14 C -20 -26 -36 -6 -26 12 C -18 26 -6 24 0 20 C 6 24 18 26 26 12 C 36 -6 20 -26 0 -14 Z" fill="#ef4444" {...stroke} />
      <Shine x={-14} y={-4} rx={4} ry={7} />
    </g>
  );
}

/** 놀이 카드 그림: 사과 둘 위로 하나가 "+" 와 함께 떨어지고, 빨간 풍선 하나가 "-" 와 함께 날아간다 */
export function OneMoreIcon(_: ArtProps) {
  return (
    <Svg>
      {/* 날아가는 풍선 (오른쪽 위) */}
      <g transform="translate(66 6) scale(0.42)">
        <path d="M50 76 C 44 84 56 88 50 98" fill="none" stroke="#94a3b8" strokeWidth={5} strokeLinecap="round" />
        <ellipse cx="50" cy="40" rx="30" ry="34" fill="#60a5fa" {...stroke} strokeWidth={LINE * 2} />
        <path d="M45 78 L50 72 L55 78 Z" fill="#60a5fa" {...thin} />
        <Shine x={36} y={26} rx={6} ry={11} />
      </g>
      <circle cx="58" cy="16" r="8" fill="#fca5a5" {...thin} />
      <path d="M53 16 H63" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      {/* 떨어지는 사과 (위) */}
      <path d="M30 6 V14 M22 8 V13 M38 8 V13" stroke="#fff" strokeWidth={LINE} strokeLinecap="round" opacity={0.9} />
      <Apple x={30} y={36} s={0.62} />
      <circle cx="12" cy="24" r="8" fill="#86efac" {...thin} />
      <path d="M7 24 H17 M12 19 V29" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      {/* 바닥의 사과 둘 */}
      <Apple x={28} y={78} s={0.62} />
      <Apple x={66} y={78} s={0.62} />
    </Svg>
  );
}

/**
 * 물건을 덮는 상자 (위가 열린 종이 상자). 칸에 맞게 늘어나도록 preserveAspectRatio 없이 그린다.
 */
export function CoverBox() {
  return (
    <svg viewBox="0 0 200 120" preserveAspectRatio="none" className="h-full w-full" aria-hidden focusable="false">
      {/* 열린 덮개 */}
      <path d="M14 26 L2 6 L70 6 L80 26 Z" fill="#f5c58a" {...stroke} vectorEffect="non-scaling-stroke" />
      <path d="M186 26 L198 6 L130 6 L120 26 Z" fill="#f5c58a" {...stroke} vectorEffect="non-scaling-stroke" />
      {/* 몸통 */}
      <rect x="10" y="24" width="180" height="92" rx="8" fill="#e8a862" {...stroke} vectorEffect="non-scaling-stroke" />
      <rect x="10" y="24" width="180" height="14" rx="6" fill="#c9844a" {...thin} vectorEffect="non-scaling-stroke" />
      <rect x="88" y="38" width="24" height="78" fill="#fde68a" opacity={0.85} />
    </svg>
  );
}

/** 상자의 얼굴 (상자는 칸에 맞게 늘어나서, 얼굴은 따로 반듯하게 그린다) */
export function BoxFace({ mood = "idle" }: { mood?: ArtProps["mood"] }) {
  return (
    <svg viewBox="20 20 60 60" className="h-full w-full" aria-hidden focusable="false">
      <Face x={50} y={50} s={1.4} mood={mood} />
    </svg>
  );
}
