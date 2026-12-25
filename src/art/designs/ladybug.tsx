import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const charcoal = "#443640";
const wing = "M50 36 C32 27 12 40 12 61 C12 76 23 89 35 92 C47 95 50 63 50 36 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <ellipse cx="50" cy="65" rx="32" ry="30" fill={charcoal} {...stroke} />
      {["translate(0 0)", "translate(100 0) scale(-1 1)"].map((transform) => (
        <g key={transform} transform={transform}>
          <path d="M38 17 Q34 7 25 7" fill="none" {...stroke} />
          <circle cx="24" cy="7" r="3.6" fill={charcoal} {...stroke} />
          <path
            d="M23 42 C12 30 6 42 17 49 M17 58 C1 54 1 66 17 65 M22 73 C6 82 16 92 27 80"
            fill={charcoal}
            {...stroke}
          />
          <path d={wing} fill="#ff5349" />
          <path d="M13 57 C13 75 39 102 47 69 C45 84 41 94 35 92 C19 87 10 71 13 57" fill="#e63744" />
          <path d={wing} fill="none" {...stroke} />
          <g fill={charcoal}>
            <circle cx="36" cy="57.5" r="6.1" />
            <circle cx="24" cy="68" r="5.8" />
            <circle cx="36" cy="79" r="4.9" />
          </g>
        </g>
      ))}
      <Shine x={22} y={48} rx={2.9} ry={6.3} rot={34} />
      <path d="M50 10 C32 10 24 20 24 31 C24 43 36 48 50 48 C64 48 76 43 76 31 C76 20 68 10 50 10 Z" fill={charcoal} {...stroke} />
      <path d="M50 20 C41 13 29 20 29 31 C29 40 39 44 50 44 C61 44 71 40 71 31 C71 20 59 13 50 20 Z" fill="#fff1d6" />
      <Face x={50} y={28} s={0.73} eyeScale={1.1} mood={mood} look={look} />
    </Svg>
  );
}
