import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const cap = "M4 47C6 33 18 5 50 5S94 33 96 47C98 59 85 62 75 61Q50 58 25 61C15 62 2 59 4 47Z";
const stem = "M30 53C31 65 23 71 23 82C23 93 36 96 50 96S77 93 77 82C77 71 69 65 70 53Z";
export default function Design({ mood, color, deep, count }: ArtProps & { color: string; deep: string; count: number }) {
  return (
    <Svg vb="-58 -112 116 124">
      <g transform="translate(-58 -108) scale(1.16)">
      <path d={stem} fill="#ffdfa8" />
      <path d="M31 57H65C64 66 72 72 72 81S62 91 48 91C33 91 24 87 25 78Q26 72 31 57Z" fill="#fff5da" />
      <path d={stem} fill="none" {...stroke} />
      <Face x={50} y={74} s={0.89} mood={mood} mouthDy={-1} />

      <path d={cap} fill={color} />
      <path d="M4 47C6 33 18 5 50 5C70 5 82 16 89 29C73 10 42 6 23 24C13 33 10 44 9 53Q4 52 4 47Z" fill="white" opacity=".3" />
      <path d="M4 47C14 60 23 54 50 54C76 54 90 60 94 38Q95 42 96 47C98 59 85 62 75 61Q50 58 25 61C15 62 2 59 4 47Z" fill={deep} />
      <path d={cap} fill="none" {...stroke} />
      <path d="M17 35Q20 27 28 22" fill="none" stroke="#d4ffd6" strokeWidth={4.5} strokeLinecap="round" />

      {Array.from({length: count}, (_, i) => 50 + (i - (count - 1) / 2) * Math.min(16, 78 / count)).map(x => (
        <circle key={x} cx={x} cy={50} r={Math.min(5, 30 / count)} fill="#fff" stroke={deep} strokeWidth={2} />
      ))}
      </g>
    </Svg>
  );
}
