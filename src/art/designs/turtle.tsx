import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const shell = "M9 57 C9 34 20 18 37 18 C56 18 65 35 65 57 Q40 67 9 57 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g fill="#a0da71" {...stroke}>
        <path d="M20 62 C20 70 12 76 16 81 C19 85 31 84 33 81 Q36 76 35 64 Z" />
        <path d="M45 64 C46 73 54 84 61 81 L72 75 C77 70 69 64 63 61 Z" />
      </g>

      <path d={shell} fill="#309967" />
      <path d="M17 30 Q24 19 37 19 Q46 19 53 26 L49 33 Q48 35 45 33 L37 29 Q34 27 31 29 L23 33 Q20 35 17 30" fill="#9ade78" />
      <path d="M24 36 L32 32 Q34 31 36 32 L45 36 Q47 37 47 40 L46 47 Q46 49 44 50 L36 54 Q34 55 32 54 L24 50 Q22 49 22 46 L22 40 Q22 37 24 36" fill="#72d37d" />
      <path d="M15 33 Q19 35 19 39 V47 Q19 50 10 53 Q10 42 15 33 M55 29 Q51 34 50 39 L49 47 Q49 49 52 51 L64 55 Q64 39 55 29" fill="#59c677" />
      <path d={shell} fill="none" {...stroke} />
      <Shine x={27} y={26.5} rx={5} ry={2.3} />
      <path d="M11 54 Q36 60 61 54 C69 52 71 61 64 63 Q39 71 10 63 C3 61 4 52 11 54Z" fill="#ffe18b" {...stroke} />

      <path d="M58 54 C61 50 58 49 58 43 C58 32 66 25 77 25 C89 25 97 33 97 44 C97 55 89 62 78 62 C71 62 69 68 61 67 C54 66 53 59 58 54Z" fill="#b4e77d" {...stroke} />
      <Face x={77.5} y={42.5} s={0.66} mood={mood} look={look} />
    </Svg>
  );
}
