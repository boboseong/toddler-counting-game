import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const stem = "M33 45 C33 56 25 64 25 76 C25 89 36 94 50 94 C65 94 75 89 75 76 C75 64 67 56 67 45 Z";
const cap = "M6 48 C6 30 21 7 45 7 C71 7 94 32 94 50 C94 60 85 62 75 59 C58 54 39 53 22 57 C12 59 6 57 6 48 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={stem} fill="#fff6dd" />
      <path d="M25 76 C28 84 37 89 49 89 C62 89 71 84 75 76 C75 89 65 94 50 94 C36 94 25 89 25 76 Z" fill="#ffdfac" />
      <path d={stem} fill="none" {...stroke} />

      <path d={cap} fill="#ff584e" />
      <path d="M6 48 C11 53 20 50 28 49 C43 47 61 48 75 52 C86 55 91 50 91 38 Q94 44 94 50 C94 60 85 62 75 59 C58 54 39 53 22 57 C12 59 6 57 6 48 Z" fill="#ea3943" />
      <path d="M22 25 Q28 16 38 15" stroke="#ffb29a" strokeWidth={4} strokeLinecap="round" fill="none" />
      <g fill="#fff9e8">
        <ellipse cx={23} cy={39} rx={7} ry={9} transform="rotate(28 23 39)" />
        <ellipse cx={50} cy={27} rx={11} ry={10} />
        <ellipse cx={76} cy={39} rx={7} ry={9} transform="rotate(-32 76 39)" />
      </g>
      <path d={cap} fill="none" {...stroke} />
      <Face x={50} y={71.5} s={0.8} eyeScale={1.1} mood={mood} look={look} />
    </Svg>
  );
}
