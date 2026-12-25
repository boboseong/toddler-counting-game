import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const shell = "M11 37 C11 23 29 15 48 15 Q68 14 78 25 Q91 29 92 45 Q98 56 90 68 Q86 81 72 84 C60 90 48 86 38 80 Q34 75 40 70 C55 73 67 66 66 56 Q65 46 55 51 C39 62 11 56 11 37 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M25 27 Q16 16 5 23 M35 21 Q25 3 11 9" fill="none" {...stroke} />
      <path
        d="M43 76 C36 62 18 58 13 66 Q10 72 21 76 C8 84 16 95 28 91 Q39 87 43 76 Z"
        fill="#ff7358"
        {...stroke}
      />
      <path d="M22 76 Q29 75 34 77 Q27 79 22 76" fill="#e05142" />
      <path d={shell} fill="#ff996b" />
      <path
        d="M11 37 C22 26 46 25 60 38 C82 50 75 81 37 77 L40 70 C55 73 67 66 66 56 Q65 46 55 51 C39 62 11 56 11 37 Z"
        fill="#ffd3a9"
      />
      <path
        d="M68 18 Q56 26 57 44 Q64 30 78 25 Q74 20 68 18 Z
           M90 36 Q76 34 67 47 Q79 41 92 45 Q92 40 90 36 Z
           M94 60 Q83 52 72 56 Q82 59 90 68 Q93 65 94 60 Z
           M80 81 Q78 71 69 66 Q74 75 72 84 Q77 83 80 81 Z"
        fill="#ffdfb9"
      />
      <path d={shell} fill="none" {...stroke} />
      <Shine x={33} y={23.5} rx={6} ry={2.4} rot={-15} />
      <Face x={37.5} y={36} s={0.83} mood={mood} look={look} />
    </Svg>
  );
}
