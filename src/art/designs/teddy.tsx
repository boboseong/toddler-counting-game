import { Face } from "../Face";
import { Svg } from "../Svg";
import { INK, stroke } from "../palette";
import type { ArtProps } from "../types";

const fur = "#e4a364";
const cream = "#ffe6bc";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path
        d="M50 49 C32 49 18 50 10 60 C1 72 13 81 25 72
           C24 87 33 93 50 93 C67 93 76 87 75 72
           C87 81 99 72 90 60 C82 50 68 49 50 49Z"
        fill="#cf874e"
        {...stroke}
      />
      <ellipse cx="50" cy="76" rx="17" ry="14" fill={cream} />
      <path
        d="M50 73 C45 67 38 74 45 79 Q50 84 55 79 C62 74 55 67 50 73Z"
        fill="#f56569"
      />
      {["left", "right"].map((side) => (
        <g key={side} transform={side === "right" ? "translate(100) scale(-1 1)" : undefined}>
          <g transform="rotate(-24 27 82)">
            <ellipse cx="27" cy="82" rx="11.5" ry="14" fill={fur} {...stroke} />
            <ellipse cx="27" cy="82" rx="6.3" ry="8.1" fill={cream} />
          </g>
          <circle cx="23" cy="18" r="13.5" fill={fur} {...stroke} />
          <circle cx="23" cy="18" r="7.7" fill="#ffc8a6" />
        </g>
      ))}
      <path
        d="M50 10 C72 10 85 23 85 40 C85 55 71 62 50 62
           C29 62 15 55 15 40 C15 23 28 10 50 10Z"
        fill={fur}
        {...stroke}
      />
      <path d="M31 22 Q36 18 43 17" stroke="#ffda9f" strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="50" cy="45" rx="14.5" ry="12.5" fill={cream} />
      <path d="M45 36.5 C45 33.5 55 33.5 55 36.5 C55 39 52 41 50 41 C48 41 45 39 45 36.5Z" fill={INK} />
      <Face x={50} y={33.5} eyeGap={14} mood={mood} look={look} mouthDy={3.5} mouthScale={mood === "hungry" ? [1, 0.8] : undefined} />
    </Svg>
  );
}
