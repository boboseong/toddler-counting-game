import { motion } from "framer-motion";
import { starPath } from "./items";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/* 계단 만들기: 블록 기둥 · 놀이 카드 그림 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/**
 * 블록 기둥. 한 칸이 100×100 인 viewBox 에 아래에서 위로 units 칸을 쌓는다 (가로 1 : 세로 units).
 * - lines: 블록 칸이 보인다 (false 면 통짜 기둥)
 * - flashFrom: 아래에서 이 칸(0부터)부터 위쪽이 하얗게 바래고 빨간 테두리가 깜빡인다 ("여기부터가 너무 높아요").
 *   기둥이 어떤 빛깔이어도 잘 보이게 빨갛게 덮지 않고 하얗게 바랜다
 */
export function BlockColumn({
  units,
  color,
  lines = true,
  flashFrom,
}: {
  units: number;
  color: string;
  lines?: boolean;
  flashFrom?: number;
}) {
  const H = units * 100;
  /** 아래에서 k 번째 칸의 위쪽 y */
  const topOf = (k: number) => (units - 1 - k) * 100;
  const cells = Array.from({ length: units }, (_, k) => k);
  return (
    <svg
      viewBox={`0 0 100 ${H}`}
      className="block h-full w-full overflow-visible"
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
    >
      {lines ? (
        cells.map((k) => {
          const y = topOf(k);
          return (
            <g key={k}>
              <rect x={4} y={y + 4} width={92} height={92} rx={17} fill={color} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
              {/* 아래쪽 그늘 · 위쪽 빛 */}
              <path d={`M9 ${y + 70} H91 V${y + 80} Q91 ${y + 91} 80 ${y + 91} H20 Q9 ${y + 91} 9 ${y + 80} Z`} fill="rgba(0,0,0,0.12)" />
              <rect x={15} y={y + 13} width={70} height={13} rx={6.5} fill="rgba(255,255,255,0.5)" />
            </g>
          );
        })
      ) : (
        <g>
          <rect x={4} y={4} width={92} height={H - 8} rx={17} fill={color} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
          <path d={`M9 ${H - 30} H91 V${H - 20} Q91 ${H - 9} 80 ${H - 9} H20 Q9 ${H - 9} 9 ${H - 20} Z`} fill="rgba(0,0,0,0.12)" />
          <rect x={15} y={13} width={70} height={13} rx={6.5} fill="rgba(255,255,255,0.5)" />
          <rect x={13} y={30} width={11} height={Math.max(0, H - 70)} rx={5.5} fill="rgba(255,255,255,0.28)" />
        </g>
      )}
      {flashFrom !== undefined && flashFrom < units ? (
        <motion.rect
          x={4}
          y={4}
          width={92}
          height={(units - flashFrom) * 100 - 8}
          rx={17}
          fill="rgba(255,255,255,0.72)"
          stroke="#ef4444"
          strokeWidth={9}
          strokeLinejoin="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.25, 1, 0.25, 1] }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
        />
      ) : null}
    </svg>
  );
}

/** 내려오는 판에서 병아리가 처음 올라앉아 있는 구름 (가로 130 : 세로 56. 병아리 발은 위에서 14 쯤에 닿는다) */
export function CloudPerch() {
  return (
    <svg viewBox="0 0 130 56" className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      <path
        d="M22 50 C 6 50 4 30 18 27 C 18 12 38 8 46 16 C 54 4 80 4 86 16 C 96 8 114 14 112 28 C 128 30 126 50 110 50 Z"
        fill="#ffffff"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d="M30 41 H100" stroke="rgba(148,163,184,0.4)" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
}

/** 놀이 카드: 블록 한 칸 · 두 칸 · 세 칸 계단, 가운데 칸에 선 병아리, 꼭대기의 별 */
export function BlockStairsIcon(_: ArtProps) {
  const U = 24;
  const cols = [
    { x: 9, n: 1, c: "#F87171" },
    { x: 37, n: 2, c: "#60A5FA" },
    { x: 65, n: 3, c: "#4ADE80" },
  ];
  return (
    <Svg>
      {cols.map((col) =>
        Array.from({ length: col.n }, (_, k) => {
          const y = 96 - (k + 1) * U;
          return (
            <g key={`${col.x}-${k}`}>
              <rect x={col.x} y={y} width={U + 2} height={U} rx={5} fill={col.c} {...thin} />
              <rect x={col.x + 4.5} y={y + 4} width={U - 7} height={4} rx={2} fill="rgba(255,255,255,0.55)" />
            </g>
          );
        }),
      )}
      {/* 가운데 칸 위의 병아리 */}
      <g>
        <path d="M45 46 l-3 3 h6 z M55 46 l-3 3 h6 z" fill="#ff9f1c" {...thin} strokeWidth={LINE * 0.55} />
        <path
          d="M50 22 C 61 22 64 32 64 38 C 64 44 58 47.5 50 47.5 C 42 47.5 36 44 36 38 C 36 32 39 22 50 22 Z"
          fill="#ffd84d"
          {...thin}
        />
        <path d="M49.5 22.5 C 48 18.5 45 19 44.5 20.2 C 46.6 20.4 47.8 21.6 48.2 23" fill="#ffd84d" {...thin} strokeWidth={LINE * 0.6} />
        <circle cx={45} cy={33} r={1.9} fill={INK} />
        <circle cx={55} cy={33} r={1.9} fill={INK} />
        <path d="M47.5 36.5 L52.5 36.5 L50 40 Z" fill="#ff9f1c" {...thin} strokeWidth={LINE * 0.5} />
      </g>
      {/* 꼭대기의 별 */}
      <path d={starPath(78, 12, 11, 5.2)} fill="#ffd23f" {...thin} />
    </Svg>
  );
}
