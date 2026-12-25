import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const cup = "M16 45 L23 84 Q24 91 31 92 Q50 95 69 92 Q76 91 77 84 L84 45";
const cream = `M25 32 C26 22 38 18 50 18 C65 18 76 23 76 33
  C95 37 94 57 79 57 Q70 57 65 51
  C58 59 42 59 35 51 Q30 57 21 57 C6 57 5 36 25 32 Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={cup} fill="#7fd2f6" />
      <path d="M23 48 L29 83 Q30 87 34 87.5 Q50 90 66 87.5 Q70 87 71 83 L77 48 Z" fill="#a9e7ff" />
      <path d="M21 52 L26.5 83 M79 52 L73.5 83" stroke="#52b4e6" strokeWidth={2.5} strokeLinecap="round" />
      <path d={cup} fill="none" {...stroke} />

      <path d={cream} fill="#ff9fc1" />
      <path
        d="M25 32 C26 22 38 18 50 18 C65 18 76 23 76 33
           C88 36 91 46 83 50 Q74 55 65 44
           Q50 58 35 44 C23 56 8 50 13 41 Q16 35 25 32 Z"
        fill="#ffcade"
      />
      <path d="M25 32 Q45 39 64 28 Q53 44 19 35 Z M76 33 Q72 41 55 43 Q72 44 81 35 Z" fill="#ff9fc1" />
      <Shine x={24} y={41} rx={5.5} ry={2.6} rot={-20} />
      <path d={cream} fill="none" {...stroke} />

      <path d="M49 16 Q51 6 60 5" fill="none" {...stroke} />
      <circle cx={49} cy={18} r={9} fill="#ff4161" {...stroke} />
      <Shine x={46} y={15} rx={2.5} ry={1.8} rot={-35} />
      <Face x={50} y={70.5} s={0.89} mood={mood} look={look} />
    </Svg>
  );
}
