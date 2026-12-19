import type { CritterSpec } from "./Critter";
import { Svg } from "./Svg";
import * as A from "./animals";
import * as FR from "./friends";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 달리기 시합: 달리는 친구들 · 메달 · 놀이 카드 그림.
 * 친구는 Critter 틀 그대로이고, 달리는 모습(gait)만 친구마다 다르다.
 */

/** 달리는 모습: 깡충깡충 · 뒤뚱뒤뚱 · 다다다 · 쪼르르 */
export type Gait = "hop" | "waddle" | "dash" | "scurry";

export interface Runner {
  name: string;
  spec: CritterSpec;
  gait: Gait;
}

/** 달리기에 나오는 친구들 (이름은 목소리 묶음을 고를 때 쓴다) */
export const RACE_RUNNERS: Runner[] = [
  { name: "토끼", spec: A.RABBIT, gait: "hop" },
  { name: "개구리", spec: FR.FROG, gait: "hop" },
  { name: "캥거루", spec: FR.KANGAROO, gait: "hop" },
  { name: "펭귄", spec: FR.PENGUIN, gait: "waddle" },
  { name: "곰", spec: A.BEAR, gait: "waddle" },
  { name: "판다", spec: A.PANDA, gait: "waddle" },
  { name: "돼지", spec: A.PIG, gait: "waddle" },
  { name: "강아지", spec: A.DOG, gait: "dash" },
  { name: "여우", spec: A.FOX, gait: "dash" },
  { name: "얼룩말", spec: FR.ZEBRA, gait: "dash" },
  { name: "호랑이", spec: A.TIGER, gait: "dash" },
  { name: "고양이", spec: A.CAT, gait: "scurry" },
  { name: "다람쥐", spec: A.SQUIRREL, gait: "scurry" },
  { name: "생쥐", spec: A.MOUSE, gait: "scurry" },
];

/** 차례마다의 빛깔 (메달 · 시상대 · 깃발이 같이 쓴다): 금 · 은 · 동 · 하늘 · 풀빛 */
export const RANK_COLORS = [
  { main: "#fbbf24", dark: "#d97706", light: "#fef3c7" },
  { main: "#cbd5e1", dark: "#64748b", light: "#f1f5f9" },
  { main: "#f0a36b", dark: "#b45309", light: "#ffedd5" },
  { main: "#7dd3fc", dark: "#0284c7", light: "#e0f2fe" },
  { main: "#86efac", dark: "#16a34a", light: "#dcfce7" },
] as const;

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 메달: 목에 거는 띠 + 차례 숫자가 적힌 동그라미 (rank 는 1부터) */
export function MedalArt({ rank }: { rank: number }) {
  const c = RANK_COLORS[Math.min(rank, RANK_COLORS.length) - 1];
  return (
    <Svg>
      <path d="M30 6 L46 46 L58 40 L44 6 Z" fill="#f87171" {...thin} />
      <path d="M70 6 L54 46 L42 40 L56 6 Z" fill="#60a5fa" {...thin} />
      <circle cx="50" cy="64" r="28" fill={c.main} {...stroke} />
      <circle cx="50" cy="64" r="20" fill={c.light} stroke={c.dark} strokeWidth={2.4} />
      <text
        x="50"
        y="75"
        textAnchor="middle"
        fontSize="30"
        fontWeight="800"
        fill={INK}
        style={{ fontFamily: "inherit" }}
      >
        {rank}
      </text>
    </Svg>
  );
}

/** 바둑판 무늬 깃발 (결승선) */
export function FinishFlag() {
  const cells = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      if ((r + c) % 2 === 0) cells.push(<rect key={`${r}-${c}`} x={26 + c * 12} y={12 + r * 11} width="12" height="11" fill={INK} />);
    }
  }
  return (
    <Svg>
      <rect x="26" y="12" width="60" height="44" rx="3" fill="#fff" />
      {cells}
      <rect x="26" y="12" width="60" height="44" rx="3" fill="none" {...thin} />
      <path d="M22 8 V94" fill="none" stroke={INK} strokeWidth={LINE * 1.6} strokeLinecap="round" />
      <circle cx="22" cy="8" r="5" fill="#fbbf24" {...thin} />
    </Svg>
  );
}

/** 놀이 카드 그림: 결승선 깃발과 금메달 */
export function RaceIcon(_: ArtProps) {
  return (
    <Svg>
      <g transform="translate(-6 -2) scale(0.86)">
        <rect x="26" y="12" width="60" height="44" rx="3" fill="#fff" />
        {Array.from({ length: 20 }, (_, i) => {
          const r = Math.floor(i / 5);
          const c = i % 5;
          return (r + c) % 2 === 0 ? (
            <rect key={i} x={26 + c * 12} y={12 + r * 11} width="12" height="11" fill={INK} />
          ) : null;
        })}
        <rect x="26" y="12" width="60" height="44" rx="3" fill="none" {...thin} />
        <path d="M22 8 V104" fill="none" stroke={INK} strokeWidth={LINE * 1.6} strokeLinecap="round" />
        <circle cx="22" cy="8" r="5" fill="#fbbf24" {...thin} />
      </g>
      <g transform="translate(40 40) scale(0.6)">
        <path d="M30 6 L46 46 L58 40 L44 6 Z" fill="#f87171" {...thin} />
        <path d="M70 6 L54 46 L42 40 L56 6 Z" fill="#60a5fa" {...thin} />
        <circle cx="50" cy="64" r="28" fill="#fbbf24" {...stroke} />
        <circle cx="50" cy="64" r="20" fill="#fef3c7" stroke="#d97706" strokeWidth={2.4} />
        <text x="50" y="75" textAnchor="middle" fontSize="30" fontWeight="800" fill={INK} style={{ fontFamily: "inherit" }}>
          1
        </text>
      </g>
    </Svg>
  );
}
