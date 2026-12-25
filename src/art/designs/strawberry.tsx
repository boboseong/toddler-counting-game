import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const seeds = [
  [30, 40, 12], [70, 40, -12],
  [20, 51, -14], [80, 51, 14],
  [33, 70, -23], [67, 70, 23],
  [50, 80, 0],
];
const berry = "M50 23 C30 15 9 23 10 44 C11 65 33 93 50 93 C67 93 89 65 90 44 C91 23 70 15 50 23Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={berry} fill="#ef3e5c" />
      <path
        d="M50 23 C30 15 9 23 10 44 C10.5 54.5 16.25 66.75 24 76.375
           C49 100 95 54 77.875 22.625 C70.25 19 60 19 50 23Z"
        fill="#ff596b"
      />
      <path d={berry} fill="none" {...stroke} />
      <Shine x={21} y={36} rx={3.2} ry={5.7} rot={36} />
      <path
        d="M45 16 C45 10 50 5 55 6 Q59 7 56 11 Q54 13 54 16
           C61 11 73 11 74 15 Q75 18 65 22
           C71 24 76 30 73 32 Q68 35 57 28
           C56 33 52 37 49 37 Q45 37 41 28
           Q30 35 26 32 Q23 28 35 22
           C29 20 24 16 27 14 Q32 10 45 16Z"
        fill="#75c654"
        {...stroke}
      />
      <path d="M43 23 Q50 20 56 22 Q54 31 49 34 Q45 31 43 23Z" fill="#aada5d" />
      {seeds.map(([x, y, angle]) => (
        <ellipse key={x} cx={x} cy={y} rx={2.2} ry={3.25} fill="#ffeb92" transform={`rotate(${angle} ${x} ${y})`} />
      ))}
      <Face x={50} y={52} s={1.03} mood={mood} look={look} />
    </Svg>
  );
}
