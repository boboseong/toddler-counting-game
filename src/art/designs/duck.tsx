import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const outline = `M16 54
  C10 49 8 42 8 35 C8 19 22 9 38 9
  C56 9 68 20 68 36 Q68 45 62 51
  C72 54 81 49 88 43 C92 40 95 43 95 51
  C95 76 77 91 50 91 C24 91 6 81 6 66
  Q6 59 16 54 Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={outline} fill="#ffdc50" />
      <path
        d="M6 66 C8 77 23 85 45 85 C73 85 91 69 95 51
           C95 76 77 91 50 91 C24 91 6 81 6 66Z"
        fill="#ffbc34"
      />
      <path
        d="M16 54 C32 59 41 55 45 69 C47 76 52 81 59 83
           C34 89 11 80 11 67 Q11 59 16 54Z"
        fill="#fff3af"
      />
      <path d={outline} fill="none" {...stroke} />
      <Shine x={25} y={19} rx={7} ry={3} rot={-28} />
      <path
        d="M47 69 C44 62 50 56 59 57 C66 58 72 61 80 57
           C85 55 85 64 78 68 C81 71 76 76 70 76
           C66 82 51 80 47 69Z"
        fill="#ffbd32"
        {...stroke}
      />
      <path d="M50 67 C49 61 54 59 59 60 Q70 63 77 61 C70 69 57 72 50 67Z" fill="#ffe574" />
      <path
        d="M20 47 C20 43 25 44 29 41 Q36 36 43 41
           C47 44 52 43 52 47 C52 52 43 55 36 55 C29 55 20 52 20 47Z"
        fill="#ff932e"
        {...stroke}
      />
      <Face x={36} y={32} s={0.86} mood={mood} look={look} mouthDy={5} mouthScale={[1.1, 0.85]} />
    </Svg>
  );
}
