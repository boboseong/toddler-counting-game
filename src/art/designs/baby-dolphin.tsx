import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const back = "C62 18 72 31 72 45 C72 55 68 61 68 69 C74 69 79 65 81 60";
const tail = "C96 59 98 65 97 71 Q96 74 93 73 Q87 71 84 68 C79 84 65 93 48 93";
const belly = "C31 93 21 82 20 68 Q16 66 14 62 C7 61 3 58 3 53";
const body = `M16 47 C16 29 28 18 45 18 ${back} C77 54 78 46 83 40 Q86 37 88 41 C92 46 93 52 90 57 ${tail} ${belly} C3 49 8 47 16 47 Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g data-part="back" fill="#60afe8" {...stroke}>
        <path d="M51 24 Q60 9 75 10 Q79 10 77 14 Q69 24 70 40 Z" />
        <path d="M24 68 C15 66 6 72 5 80 C4 88 15 89 24 80 Z" />
      </g>
      <g data-part="body">
        <path d={body} fill="#82cefa" />
        <path d={`M45 18 ${back} Q86 59 90 57 ${tail} L39 80 C62 70 82 32 45 18 Z`} fill="#61b3ed" />
        <path d={`M48 93 ${belly} C15 57 28 51 41 52 C52 52 58 58 66 58 C58 68 51 82 69 87 C64 91 56 93 48 93 Z`} fill="#edfaff" />
        <path d={body} fill="none" {...stroke} />
        <Shine x={22.5} y={36.5} rx={2.2} ry={4.2} rot={23} />
      </g>
      <g data-part="props" transform="translate(28 82)">
        <circle r={14.5} fill="#ffd34b" />
        <path
          d="M-3 -3 Q0 -10 7.25 -12.56 A14.5 14.5 0 0 1 14.5 0 Q6 -4 -3 -3
             M-3 -3 Q5 2 7.25 12.56 A14.5 14.5 0 0 1 -7.25 12.56 Q-2 5 -3 -3
             M-3 -3 Q-9 -5 -14.5 0 A14.5 14.5 0 0 1 -7.25 -12.56 Q-7 -7 -3 -3"
          fill="#ff627f"
        />
        <circle cx={-3} cy={-3} r={3.4} fill="#fff" />
        <Shine x={-7.6} y={-7.4} rx={3} ry={1.5} rot={-43} />
        <circle r={14.5} fill="none" {...stroke} />
      </g>
      <path data-part="arms" d="M53 65 C50 70 44 72 39 72 C32 72 32 81 39 84 C50 89 64 81 64 68" fill="#81cffa" {...stroke} />
      <Face x={41} y={48} eyeGap={12.6} eyeScale={1.22} mood={mood} look={look} />
      <g data-part="cap" transform="translate(-2 -1.5) rotate(-12 37 23)">
        <path d="M17 31 C17 16 25 6 37 6 C49 6 57 16 57 31 L49 26 L43 31 L36 25 L30 31 L24 26 Z" fill="#ebfcfc" {...stroke} />
        <path d="M21 21 Q26 15 31 19 Q36 23 41 19 Q46 15 53 21" fill="none" stroke="#41bdd8" strokeWidth={3.6} strokeLinecap="round" />
        <ellipse cx="32" cy="13" rx="4.4" ry="2.2" fill="#fff" transform="rotate(-28 32 13)" />
      </g>
    </Svg>
  );
}
