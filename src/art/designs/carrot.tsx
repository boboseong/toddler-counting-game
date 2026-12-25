import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const root = "M49 23 C30 23 19 32 22 49 C25 66 38 90 45 96 Q49 99.5 53 96 C60 90 73 66 76 49 C79 32 68 23 49 23 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="rotate(23 49 47)">
        <path
          d="M44 30 C40 24 24 24 25 15 C26 8 35 8 42 16 C37 -2 58 -4 56 15 C65 3 76 11 72 18 C69 24 58 23 54 30 Z"
          fill="#7ac94f"
          {...stroke}
        />
        <path d="M31 19 Q40 20 46 23 Q50 19 49 11 Q53 17 52 22 Q58 17 68 16 Q58 21 54 27 H44 Z" fill="#52ad51" />
        <path d={root} fill="#ff9d36" />
        <path d="M65 26 C78 42 62 77 45 96 Q49 99.5 53 96 C60 90 73 66 76 49 Q79 32 65 26 Z" fill="#ff782a" />
        <path d={root} fill="none" {...stroke} />
        <path d="M30 40 Q32 33 41 32" fill="none" stroke="#ffdb8c" strokeWidth={5} strokeLinecap="round" />
        <path d="M60 32 Q65 32 69 34 M31 66 Q36 65 40 65 M52 76 Q57 76 62 78" fill="none" stroke="#e5631f" strokeWidth={3} strokeLinecap="round" />
      </g>
      <Face x={49} y={47} s={0.83} mood={mood} look={look} />
    </Svg>
  );
}
