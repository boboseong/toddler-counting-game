import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const crown = "M26 21 C29 10 37 4 49 4 C61 4 70 10 72 19 C83 18 91 28 88 39 C101 51 90 70 74 67 C69 75 57 76 50 71 C42 77 29 74 25 67 C9 69 1 51 12 40 C9 30 16 21 26 21 Z";
const trunk = "M29 61 Q41 73 40 81 Q40 86 35 91 Q32 96 39 96 H62 Q69 96 65 91 Q60 85 60 81 Q59 72 71 61 Z";

function Apple({ x, y, tilt }: { x: number; y: number; tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path d="M0 -5 Q0 -11 7 -11 Q7 -5 0 -5" fill="#29734d" transform={x > 50 ? "scale(-1 1)" : undefined} />
      <path
        d="M0 -5 C-5 -8 -9 -3 -7 2 Q-5 8 0 6 Q5 8 7 2 C9 -3 5 -8 0 -5 Z"
        fill="#ff5351"
        {...stroke}
        strokeWidth={2.2}
      />
      <ellipse cx="-3" cy="-1.9" rx="1.7" ry="1.3" fill="#ffe8d4" transform="rotate(-35 -3 -1.9)" />
    </g>
  );
}

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={trunk} fill="#da9050" />
      <path d="M35 66 L66 65 Q58 73 60 81 Q60 85 65 91 Q69 96 62 96 H55 Q50 86 54 77 Q44 78 38 74 Z" fill="#b76a3e" />
      <path d="M45 79 Q46 85 43 89" fill="none" stroke="#ffc579" strokeWidth={3.5} strokeLinecap="round" />
      <path d={trunk} fill="none" {...stroke} />
      <g className="sway-part">
        <path d={crown} fill="#80d66c" />
        <path
          d="M9 44 Q10 64 29 61 Q38 70 51 64 Q66 69 72 59 C86 61 92 50 88 39 C101 51 90 70 74 67 C69 75 57 76 50 71 C42 77 29 74 25 67 Q4 67 9 44"
          fill="#46b471"
        />
        <path d="M13 38 Q12 22 27 22 Q33 1 55 6 Q63 8 67 14 Q43 6 33 28 Q20 26 13 38" fill="#b5ed80" />
        <path d={crown} fill="none" {...stroke} />
        <Apple x={39} y={23} tilt={-13} />
        <Apple x={62} y={25} tilt={15} />
        <Apple x={21} y={49} tilt={-18} />
        <Apple x={77} y={51} tilt={12} />
        <Face x={50} y={41} s={0.96} mood={mood} look={look} cheeks={false} />
      </g>
    </Svg>
  );
}
