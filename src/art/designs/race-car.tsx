import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const red = "#ff534a";
const gold = "#ffd052";

function Tire({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${82 - r})`}>
      <circle r={r} fill="#474359" {...stroke} />
      <g transform={`scale(${r / 15})`}>
        <path d="M-11 -3 A11.4 11.4 0 0 1 -3 -11" fill="none" stroke="#736e86" strokeWidth={2.4} strokeLinecap="round" />
        <circle r="7.4" fill="#fff3cf" />
        <circle r="4.2" fill={gold} />
      </g>
    </g>
  );
}

export default function Design({ mood, look }: ArtProps) {
  const body = "M5 56 Q5 46 16 43 C32 39 36 52 44 52 H65 C74 52 85 50 92 57 Q97 62 96 68 Q95 72 90 72 H13 Q5 72 5 62 Z";
  return (
    <Svg>
      <path d="M8 31 L11 50 H21 L16 32 Z" fill="#ed3739" {...stroke} />
      <path d="M4 24 Q3 19 9 20 L20 23 Q24 24 23 28 L22 31 Q21 35 17 34 L8 32 Q5 31 4 24 Z" fill={red} {...stroke} />
      <path d="M9 25 L16 27" stroke="#ffb199" strokeWidth={2.6} strokeLinecap="round" />

      <path d="M27 47 C25 23 34 11 50 11 C65 11 74 22 74 44 L68 58 H34 Z" fill={gold} {...stroke} />
      <path d="M38 20 Q42 16 49 16" fill="none" stroke="#fff6bd" strokeWidth={3} strokeLinecap="round" />
      <path d="M34 42 C34 27 38 21 50 21 H65 C73 21 76 33 76 42 Q76 51 71 54 H41 Q34 51 34 42 Z" fill="#d6f6ff" {...stroke} />
      <Face x={55} y={34.5} s={0.7} mood={mood} look={look} />

      <path d={body} fill={red} />
      <path d="M29 66 Q58 68 95 64 Q99 72 90 72 H28 Z" fill="#e73c3f" />
      <path d="M38 72 L49 52 H58 L47 72 Z M51 72 L62 52 H66 L55 72 Z" fill="#fff4da" />
      <path d={body} fill="none" {...stroke} />
      <Tire x={22} r={15.5} />
      <Tire x={78} r={12} />
    </Svg>
  );
}
