import { Face } from "../Face";
import { Svg, Tube } from "../Svg";
import { INK, stroke } from "../palette";
import type { ArtProps } from "../types";

const snow = "#cbe6f7";
const belly = "M19 76 C19 61 33 52 50 52 C67 52 81 61 81 76 C81 91 68 96 50 96 C32 96 19 91 19 76 Z";
const head = "M23 38 C23 24 35 15 50 15 C65 15 77 24 77 38 C77 52 65 60 50 60 C35 60 23 52 23 38 Z";
const wrap = "M30 52 Q48 64 69 52 C76 49 79 60 73 63 Q50 76 27 62 C21 59 24 49 30 52 Z";

export default function Design({ mood, look, scarf = "#60a5fa" }: ArtProps & { scarf?: string }) {
  return (
    <Svg>
      <Tube d="M29 72 Q16 68 9 50 M15 61 L6 59 M71 72 Q87 64 91 48 M86 60 L94 56" w={3} color="#be8450" />

      <path d={belly} fill={snow} />
      <path d="M19 76 C19 61 33 52 50 52 Q65 52 73 61 C83 87 48 97 25 89 Q19 84 19 76 Z" fill="#fff" />
      <path d={belly} {...stroke} fill="none" />
      <circle cx={48} cy={77} r={3} fill={INK} />
      <circle cx={48} cy={87} r={3} fill={INK} />

      <path d={head} fill={snow} />
      <path d="M23 38 C23 24 35 15 50 15 Q63 15 71 23 C80 50 57 64 29 52 Q23 47 23 38 Z" fill="#fff" />
      <path d={head} {...stroke} fill="none" />
      <Face x={50} y={36} s={0.84} eyeGap={15.5} eyeScale={0.93}
        mouthDy={3.5} mouthScale={[1.06, 0.68]} mood={mood} look={look} />
      <path d="M49 36.2 Q53 37.5 56.5 40 Q58 41.4 56 41.7 L49 42 C44 42 45 35.3 49 36.2 Z" fill="#ffa338" {...stroke} strokeWidth={1.8} />

      <g transform="rotate(-5 50 21)">
        <path d="M28 21 C29 8 40 4 51 4 C63 4 70 11 72 21 Z" fill="#f75f59" {...stroke} />
        <circle cx={33} cy={7} r={6} fill="#fff" {...stroke} />
        <path d="M27 16 Q48 11 73 16 C79 17 78 25 72 24 Q49 19 27 24 C21 25 21 17 27 16 Z" fill="#ff8770" {...stroke} />
        <path d="M29 20 Q34 18.8 40 18.5" fill="none" stroke="#ffd2b6" strokeWidth={2.6} strokeLinecap="round" />
      </g>

      <path d="M56 61 Q54 74 60 82 Q65 87 72 80 Q74 78 72 75 Q68 69 68 58 Z" fill={scarf} {...stroke} />
      <path d="M59 75 Q64 74 69 71" stroke="#fff" strokeOpacity={0.72} strokeWidth={3.4} fill="none" />
      <path d={wrap} fill={scarf} />
      <path d="M26 57 Q51 68 74 56 Q75 60 72 62 Q49 75 27 61 Z" fill="#fff" opacity={0.2} />
      <path d={wrap} {...stroke} fill="none" />
    </Svg>
  );
}
