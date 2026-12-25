import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const blue = "#4999ef";
const red = "#ff6258";
const gold = "#ffce4a";

function Wheel({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${90 - r})`}>
      <circle r={r} fill="#485574" {...stroke} />
      <circle r={r * 0.62} fill={gold} />
      <circle r={r * 0.25} fill="#fff5cf" />
    </g>
  );
}

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M57 16 H81 Q77 25 77 37 H61 Q61 25 57 16Z" fill="#485574" {...stroke} />
      <rect x="55" y="7" width="28" height="10" rx="5" fill={red} {...stroke} />
      <path d="M38 26 H77 V68 H38Z" fill={blue} {...stroke} />
      <path d="M51 27.6 Q43 48 51 67 H58 Q50 48 58 27.6Z" fill={gold} />
      <path d="M9 18 H42 V69 H9Z" fill={blue} {...stroke} />
      <path d="M16 42 V36 A9.5 9.5 0 0 1 35 36 V42 Q35 46 31 46 H20 Q16 46 16 42Z" fill="#bcecff" {...stroke} />
      <path d="M21 36 Q21 32 25 31" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" />
      <path d="M8 21 Q1 21 5 14 C12 3 39 3 46 14 Q50 21 43 21Z" fill={red} {...stroke} />
      <path d="M13 14 Q18 11 25 11" fill="none" stroke="#ffb9a3" strokeWidth={3} strokeLinecap="round" />
      <rect x="4" y="63" width="92" height="12" rx="6" fill={red} {...stroke} />
      <circle cx="77" cy="45.5" r="19.5" fill="#fff6df" {...stroke} />
      <Face x={77} y={43} s={0.64} mood={mood} look={look} />
      <Wheel x={25} r={16} />
      <Wheel x={56} r={10} />
      <Wheel x={83} r={10} />
    </Svg>
  );
}
