import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const colors = ["#ff7072", "#ffa552", "#ffe36a", "#74d99e", "#6dcaff", "#b79af5"];

function band(i: number) {
  const rx = 44 - 5 * i;
  const ry = 55 - 5.8 * i;
  return `M${49 - rx} 69 A${rx} ${ry} 0 0 1 ${49 + rx} 69 H63 A14 20.2 0 0 0 35 69 Z`;
}

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      {colors.map((color, i) => <path key={color} d={band(i)} fill={color} />)}
      <path d={band(0)} fill="none" {...stroke} />
      <path d="M22 32 Q28 24 36 21" stroke="#ffefdb" strokeWidth={3} strokeLinecap="round" fill="none" />
      <circle cx="42" cy="19.5" r="1.5" fill="#ffefdb" />

      <path
        d="M10 64 C11 51 28 51 30 64 C40 63 42 78 32 79 Q21 81 10 79 C1 78 0 65 10 64Z"
        fill="#fffdf8"
        {...stroke}
      />
      <path d="M7 73 Q13 77 35 74 Q33 78 21 78 Q9 78 7 73Z" fill="#d9efff" />

      <path
        d="M58 62 C60 45 83 44 86 61 C100 61 101 83 87 85 Q74 89 58 86 C43 84 43 64 58 62Z"
        fill="#fffdf8"
        {...stroke}
      />
      <path d="M51 77 Q63 87 93 78 Q90 85 73 86 Q54 86 51 77Z" fill="#d9efff" />
      <Face x={72.5} y={67.5} s={0.76} mood={mood} look={look} />
    </Svg>
  );
}
