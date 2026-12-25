import { Face } from "../Face";
import { Svg, Tube } from "../Svg";
import { INK, stroke } from "../palette";
import type { ArtProps } from "../types";

const mint = "#52d5c1";
const body = "M5 62 C5 46 16 37 30 37 C44 37 48 46 47 55 Q46 61 52 61 H56 Q62 61 61 54 L56 32 Q55 25 65 25 H75 C88 26 91 43 91 60 L72 72 H42 C29 72 22 67 11 67 Q5 67 5 62 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      {[23, 78].map((x) => (
        <g key={x}>
          <circle cx={x} cy="77.5" r="13.5" fill="#50495a" {...stroke} />
          <circle cx={x} cy="77.5" r="7.5" fill="#fff4d9" />
          <circle cx={x} cy="77.5" r="3.5" fill={mint} />
        </g>
      ))}
      <path d={body} fill={mint} />
      <path d="M6 59 C17 64 32 65 46 65 H65 L61 72 H42 C29 72 22 67 11 67 Q5 67 6 59" fill="#21b6aa" />
      <path d="M60 31 C77 25 89 35 89 54 Q78 61 64 55 Z" fill="#86ead6" />
      <path d={body} fill="none" {...stroke} />
      <path d="M11 46 C6 46 4 49 4 53 Q4 58 10 58 L14 49 Q15 46 11 46 Z" fill="#ff7962" {...stroke} />
      <path d="M20 54 Q26 46 39 50 Q41 51 39 52 Q32 57 21 57 Q18 57 20 54 Z" fill="#fff4d9" />
      <path d="M16 41 C11 41 10 32 17 30 C23 28 27 32 37 31 Q45 30 45 36 Q45 41 39 41 Z" fill="#a5654b" {...stroke} />
      <path d="M18 34 Q21 33 26 34" fill="none" stroke="#edb48c" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M61 71 C62 61 70 57 79 57 C89 57 96 63 96 68 Q96 71 92 70 C79 66 69 71 64 73 Q61 74 61 71 Z" fill={mint} {...stroke} />
      <path d="M70 64 Q76 60 84 62" stroke="#cffdef" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <path d="M62 23 L49 10" stroke={INK} strokeWidth="3.2" />
      <ellipse cx="45" cy="9" rx="7" ry="5.5" fill="#bce8ff" {...stroke} />
      <Tube d="M47 22 H64" color="#a5654b" w={5.5} />
      <path d="M79 12 C67 12 60 17 60 23 Q60 29 65 29 H80 Z" fill={mint} {...stroke} />
      <ellipse cx="80" cy="20.5" rx="8" ry="9" fill="#ffdb5f" {...stroke} />
      <path d="M77 20 Q77 17 80 16.5" stroke="#fff9d6" strokeWidth="3" strokeLinecap="round" fill="none" />
      <Face x={73.5} y={41.5} s={0.65} eyeGap={11} mood={mood} look={look} cheeks={false} />
    </Svg>
  );
}
