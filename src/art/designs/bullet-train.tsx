import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const body = "M4 33 Q4 22 15 22 H39 C56 22 61 26 72 39 C80 48 96 47 96 60 C96 69 89 73 75 73 H13 Q4 73 4 64 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      {[15, 33, 56, 74].map((x) => (
        <g key={x}>
          <circle cx={x} cy="75" r="6.4" fill="#505776" {...stroke} />
          <circle cx={x} cy="76" r="2.5" fill="#c7def4" />
        </g>
      ))}
      <path d={body} fill="#fffefa" />
      <path d="M4 47 H30 C47 47 49 64 64 68 C41 66 44 54 27 54 H4 Z" fill="#74d7f2" />
      <path d="M4 53 H27 C45 53 43 69 72 69 Q90 69 96 60 C96 69 89 73 75 73 H13 Q4 73 4 64 Z" fill="#377de1" />
      <path d="M4 65 H35 C44 65 50 71 69 73 H13 Q4 73 4 65" fill="#3263bf" />
      {[10, 21.5, 33].map((x) => (
        <g key={x}>
          <rect x={x} y="31" width="8" height="11" rx="3" fill="#93dbf7" stroke="#365983" strokeWidth="2.2" />
          <path d={`M${x + 2} 36 L${x + 4} 33.5`} stroke="#ddf8ff" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      <path d="M48 27 C56 27 61 33 68 40 Q70 43 65 43 L53 42 Q49 41 46 31 Q45 27 48 27 Z" fill="#38639f" />
      <path d="M50 30.5 Q56 31.5 61 37" fill="none" stroke="#93dbf7" strokeWidth="3" strokeLinecap="round" />
      <path d={body} fill="none" {...stroke} />
      <Face x={70} y={53} s={0.68} mood={mood} look={look} />
    </Svg>
  );
}
