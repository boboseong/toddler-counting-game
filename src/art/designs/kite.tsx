import { Face, Shine } from "../Face";
import { stroke } from "../palette";

import type { ArtProps } from "../types";

const sail = "M56 3 Q60 3 64 6 C76 14 85 21 92 29 Q96 34 92 39 C82 51 75 58 62 69 Q56 74 50 69 C37 58 30 51 20 39 Q16 34 20 29 C27 21 36 14 48 6 Q52 3 56 3Z";
const bow = "M0 -2.6 C-7 -7 -9 -6 -9 0 S-7 7 0 2.6 C7 7 9 6 9 0 S7 -7 0 -2.6Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <g transform="scale(1.25 1.48) translate(-56 -33)">
      <path d="M46 66 C53 75 48 79 40 84 C32 89 24 78 16 86 Q9 94 5 94" fill="none" {...stroke} />
      <path d={bow} transform="translate(16 86) rotate(53)" fill="#77d8fa" {...stroke} />
      <path d={bow} transform="translate(40 84) rotate(56)" fill="#ffd458" {...stroke} />
      <g transform="rotate(16 56 34)">
        <path d={sail} fill="#ff90b3" />
        <path
          d="M56 3 Q60 3 64 6 C76 14 85 21 92 29 Q94 31.5 94 34 H56Z
             M56 71.5 Q53 71.5 50 69 C37 58 30 51 20 39 Q18 36.5 18 34 H56Z"
          fill="#bba2fa"
        />
        <path d="M20 39 Q38 55 51 62 Q56 65 61 62 Q74 55 92 39 C82 51 75 58 62 69 Q56 74 50 69 C37 58 30 51 20 39Z" fill="#b54d89" opacity={0.22} />
        <path d="M56 3V71 M18 34H94" fill="none" stroke="#fff6eb" strokeWidth={2.5} />
        <path d="M56 15 C65 15 81 25 81 35 C81 45 65 56 56 56 S31 45 31 35 C31 25 47 15 56 15Z" fill="#fff3df" />
        <Shine x={41} y={17.5} rx={2.2} ry={6.6} rot={53} />
        <path d={sail} fill="none" {...stroke} />
        <Face x={56} y={32} s={0.85} mood={mood} look={look} />
      </g>
    </g>
  );
}
