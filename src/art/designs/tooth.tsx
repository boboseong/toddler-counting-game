import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const roots = `C21 71 21 92 32 92 C43 92 40 65 50 65
  C60 65 57 92 68 92 C79 92 79 71 82 60`;
const enamel = `M50 15 C44 15 39 9 30 9 C17 9 9 19 9 32
  C9 44 15 50 18 60 ${roots}
  C85 50 91 44 91 32 C91 19 83 9 70 9 C61 9 56 15 50 15 Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={enamel} fill="#fff" />
      <path
        d={`M18 60 ${roots} C85 50 91 44 91 32 Q91 23 86 17
          C89 35 80 45 76 56 C72 67 74 82 68 82
          C61 82 64 59 50 59 C36 59 39 82 32 82 C26 82 26 67 18 60 Z`}
        fill="#d2efff"
      />
      <path d={enamel} fill="none" {...stroke} />
      <path d="M18 29 Q20 19 29 18" fill="none" stroke="#bfe8fb" strokeWidth={5} strokeLinecap="round" />
      <circle cx={37} cy={19.5} r={2.1} fill="#bfe8fb" />
      <Face x={50} y={36} s={1.15} mood={mood} look={look} />
    </Svg>
  );
}
