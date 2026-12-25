import { memo } from "react";
import { NUM_COLORS } from "../lib/data";
import { BLUSH, INK, LINE, shade, stroke } from "./palette";

// 첨벙첨벙 목욕탕의 숫자 오리. 홈 카드에도 나오므로 목욕탕 장면(bath)과 떼어 두었다.

/** sit: 벤치에 앉아 있다 · float: 둥둥 떠서 신났다 · dry: 물이 모자라 두리번 · deep: 물속에서 숨을 참는다 */
export type DuckMood = "sit" | "float" | "dry" | "deep";

const DuckEyes = ({ mood }: { mood: DuckMood }) => {
  if (mood === "float")
    return <path d="M37 21 q4 -5 8 0 M55 21 q4 -5 8 0" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />;
  if (mood === "deep")
    return <path d="M37 16 l7 4 l-7 4 M63 16 l-7 4 l7 4" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />;
  const r = mood === "dry" ? 4.6 : 3.7;
  return (
    <g>
      {[41, 59].map((x) => (
        <g key={x}>
          <circle cx={x} cy={mood === "dry" ? 21 : 20} r={r} fill={INK} />
          <circle cx={x - 1.2} cy={mood === "dry" ? 22.6 : 18.6} r={r * 0.36} fill="#fff" />
        </g>
      ))}
    </g>
  );
};

/** 배에 숫자가 적힌 고무 오리 */
export const NumDuck = memo(function NumDuck({ n, mood = "sit" }: { n: number; mood?: DuckMood }) {
  const c = NUM_COLORS[(n - 1) % NUM_COLORS.length];
  const puff = mood === "deep" ? 3.4 : 0;
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full overflow-visible" aria-hidden>
      {/* 날개 */}
      <path d="M18 54 C4 52 0 66 5 76 C10 82 18 82 22 78 Z" fill={shade(c, -0.12)} {...stroke} />
      <path d="M82 54 C96 52 100 66 95 76 C90 82 82 82 78 78 Z" fill={shade(c, -0.12)} {...stroke} />
      {/* 몸 */}
      <path d="M50 38 C77 38 89 52 89 70 C89 88 73 97 50 97 C27 97 11 88 11 70 C11 52 23 38 50 38 Z" fill={c} {...stroke} />
      {/* 배 */}
      <ellipse cx="50" cy="71" rx="28" ry="23.5" fill="#fffdf6" />
      <text
        x="50"
        y={n > 9 ? 85.5 : 87}
        textAnchor="middle"
        fontSize={n > 9 ? 41 : 47}
        letterSpacing={n > 9 ? -2.5 : 0}
        fontWeight="700"
        fill="#3a2a20"
        stroke="#3a2a20"
        strokeWidth="1.2"
      >
        {n}
      </text>
      {/* 머리 */}
      <path d="M46 5 C46 -1 53 -4 57 -1 C55 1 55 3 55 5 Z" fill={c} {...stroke} strokeWidth={LINE * 0.8} />
      <circle cx="50" cy="24" r="20.5" fill={c} {...stroke} />
      <ellipse cx="38" cy="12" rx="3.4" ry="5" fill="rgba(255,255,255,.55)" transform="rotate(38 38 12)" />
      <ellipse cx={36 - puff * 0.3} cy="29" rx={3.6 + puff} ry={2.6 + puff} fill={BLUSH} opacity=".75" />
      <ellipse cx={64 + puff * 0.3} cy="29" rx={3.6 + puff} ry={2.6 + puff} fill={BLUSH} opacity=".75" />
      <DuckEyes mood={mood} />
      {/* 부리 */}
      {mood === "float" ? (
        <g {...stroke} strokeWidth={LINE * 0.8}>
          <path d="M42 30 Q50 44 58 30 Z" fill="#e8662a" />
          <path d="M39 29 Q50 22.5 61 29 Q50 34.5 39 29 Z" fill="#ffa62b" />
        </g>
      ) : mood === "deep" ? (
        <ellipse cx="50" cy="30.5" rx="6" ry="4.4" fill="#ffa62b" {...stroke} strokeWidth={LINE * 0.8} />
      ) : mood === "dry" ? (
        <g {...stroke} strokeWidth={LINE * 0.8}>
          <ellipse cx="50" cy="32" rx="5.6" ry="5" fill="#e8662a" />
          <path d="M41 29.5 Q50 23.5 59 29.5 Q50 33 41 29.5 Z" fill="#ffa62b" />
        </g>
      ) : (
        <g {...stroke} strokeWidth={LINE * 0.8}>
          <path d="M39 29.5 Q50 23 61 29.5 Q50 38 39 29.5 Z" fill="#ffa62b" />
          <path d="M41 30 Q50 32.6 59 30" fill="none" strokeWidth={LINE * 0.6} />
        </g>
      )}
    </svg>
  );
});
