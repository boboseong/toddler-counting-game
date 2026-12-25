import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const cover = "M10 79 V21 Q10 8 24 8 H76 Q88 8 88 20 V64 Q88 73 79 73 H23 Q14 73 10 79Z";
const star = `M49 18 Q54 9 59 18 L64 27 Q65 29 68 29.5 L77 31 Q87 33 80 41
  L73 48 Q71 50 71.4 53 L72.5 61 Q74 70 65 66 L57 62.4 Q54 61 51 62.4
  L43 66 Q34 70 35.5 61 L36.6 53 Q37 50 35 48 L28 41 Q21 33 31 31
  L40 29.5 Q43 29 44 27Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="rotate(-5 50 50)">
        <path d="M10 64 H87 V82 Q87 89 80 89 H23 Q10 89 10 77Z" fill="#8d69df" {...stroke} />
        <path d="M84 67 V84 H24 Q17 84 17 78 Q17 72 24 72Z" fill="#fff8df" />
        <path d="M28 79 H77" fill="none" stroke="#e6c69c" strokeWidth="2" strokeLinecap="round" />
        <path d="M57 72 H71 V96 L64 91 L57 96 Z" fill="#ff7195" {...stroke} />
        <path d={cover} fill="#b79aff" />
        <path d="M24 8 V73 Q14 73 10 79 V21 Q10 8 24 8Z" fill="#936de9" />
        <path d="M16 34 V23 Q16 16 20 15" fill="none" stroke="#d9c5ff" strokeWidth="3" strokeLinecap="round" />
        <path d={cover} fill="none" {...stroke} />
        <g transform="translate(53.5 40) scale(.9) translate(-54 -40)">
          <path d={star} fill="none" stroke="#fff" strokeWidth="9" />
          <path d={star} fill="#ffdb55" {...stroke} strokeWidth="2.5" />
          <path d="M49.5 28 L53.5 20.5" stroke="#fff3ac" strokeWidth="3.4" strokeLinecap="round" />
          <Face x={54} y={40.5} s={0.68} mood={mood ?? "happy"} look={look} />
        </g>
      </g>
    </Svg>
  );
}
