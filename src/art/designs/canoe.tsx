import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const rim = "M3.5 32 Q2 26 8 28 C27 34 68 34 90 26 Q98 23 96.5 30";
const keel = "C88 58 74 75 59 75 H41 C25 75 11 57 3.5 32";
const hull = rim + keel + "Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={hull} fill="#eea55f" />
      <path d={"M96.5 30" + keel + "C15 61 33 70 51 70 C72 70 86 56 96.5 30Z"} fill="#ca7845" />
      <path d={rim + "C83 47 18 49 3.5 32Z"} fill="#ffe2a4" />
      <path d="M14 32 C35 36 67 36 86 30 C74 42 30 42 14 32Z" fill="#935331" />
      <path d="M76 46 Q80 44 83 41" fill="none" stroke="#ffd294" strokeWidth="3" strokeLinecap="round" />
      <path d={hull} fill="none" {...stroke} />
      <Face x={53.5} y={54.5} s={0.84} mood={mood} look={look} />
      <g transform="translate(51 10) rotate(27)">
        <path
          d="M-4 -4 H4 C10 -4 10 3 5 4 L3 5 V52 C3 58 10 59 10 68 V84 Q10 90 4 90 H-4 Q-10 90 -10 84 V68 C-10 59 -3 58 -3 52 V5 L-5 4 C-10 3 -10 -4 -4 -4Z"
          fill="#ffd16e"
          {...stroke}
        />
        <path d="M0 59 Q8.4 64 8.4 69 V84 Q8.4 88.4 4 88.4 H0Z" fill="#f3a54c" />
        <path d="M-5 71 V80" fill="none" stroke="#ffefae" strokeWidth="3" strokeLinecap="round" />
      </g>
    </Svg>
  );
}
