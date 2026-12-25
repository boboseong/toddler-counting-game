import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const petal = `M-16 -22
  C-21 -34 -15 -51 -3 -44
  Q0 -41 3 -44
  C15 -51 21 -34 16 -22`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="translate(50 51)">
        <circle r="27" fill="#ff90b0" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d={`${petal} Q0 1 -16 -22Z`} fill="#ffb9d3" />
            <path
              d="M-16 -22 C-21 -34 -15 -51 -3 -44 Q0 -41 3 -44
                 C10 -49 17 -41 15 -33 Q13 -22 0 -17 Q-10 -17 -16 -22Z"
              fill="#ffcede"
            />
            <path d={petal} fill="none" {...stroke} />
          </g>
        ))}
        <Shine x={-11} y={-36} rx={2.2} ry={4.5} rot={22} />
        <Shine x={-35} y={-21} rx={2.2} ry={4.5} rot={64} />
        <circle r="21.5" fill="#ffbd50" />
        <ellipse cy="-2" rx="21" ry="19" fill="#ffe681" />
        <circle r="21.5" fill="none" {...stroke} />
        <Face x={0} y={-2} s={0.69} eyeScale={1.1} mood={mood} look={look} />
      </g>
    </Svg>
  );
}
