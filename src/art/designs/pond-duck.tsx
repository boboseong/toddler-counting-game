import { useId } from "react";
import { Face, Shine } from "../Face";
import { BLUSH, INK, MOUTH, stroke } from "../palette";
import type { ArtProps } from "../types";

const duck = "M38 72 C23 65 29 44 45 43 C49 43 51 40 53 40 Q57 40 55 46 C63 50 66 59 61 68 C71 67 80 73 89 65 C94 61 96 67 93 75 C89 90 80 97 63 97 C44 97 35 89 38 72 Z";

export default function Design({ mood, look }: ArtProps) {
  const eye = useId();
  const open = mood === "happy" || mood === "cheer" || mood === "surprised" || mood === "hungry" || mood === "talk" || mood === "eating";
  return (
    <>
      <path d={duck} fill="#ffd23f" />
      <path d="M39 70 C53 70 49 86 68 90 Q75 92 81 91 Q76 97 63 97 C44 97 35 89 39 70 Z" fill="#fff1a3" />
      <path d={duck} fill="none" {...stroke} />
      <Shine x={39.5} y={49.5} rx={3.6} ry={1.8} rot={-27} />
      <path
        d="M56 79 C58 70 68 72 75 75 Q79 77 84 75 C82 84 74 89 66 88 C60 88 55 84 56 79 Z"
        fill="#ffe782"
        {...stroke}
        strokeWidth={2.5}
      />
      <ellipse cx="51" cy="65" rx="5.2" ry="3.3" fill={BLUSH} opacity=".78" />
      {/* 옆모습에서 가까운 눈만 보이도록 한다. */}
      <clipPath id={eye}><rect x="33" y="43" width="23" height="25" /></clipPath>
      <g clipPath={`url(#${eye})`}>
        <Face x={33.7} y={58} s={0.9} mood={mood} look={look} cheeks={false} mouth="none" />
      </g>
      <path
        d={open
          ? "M34 61 C28 64 20 60 20 65 C20 74 32 78 37 67 Q39 62 34 61 Z"
          : "M34 61 C28 64 20 60 20 65 C20 71 32 73 37 67 Q39 62 34 61 Z"}
        fill="#ff9539"
        {...stroke}
        strokeWidth={2.6}
      />
      {open
        ? <path d="M22 66 Q28 68 36 65 Q29 75 22 66 Z" fill={MOUTH} />
        : <path d="M26 67 Q31 68 35 65" stroke={INK} strokeWidth={1.8} strokeLinecap="round" fill="none" />}

    </>
  );
}
