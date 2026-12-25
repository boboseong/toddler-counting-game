import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const bloom = "M50 63 C26 63 14 47 17 17 Q18 7 27 12 Q32 15 36 19 C40 12 46 5 50 5 C54 5 60 12 64 19 Q68 15 73 12 Q82 7 83 17 C86 47 74 63 50 63Z";
const leaves = "M46 56 V78 C40 70 28 65 17 64 Q12 63.5 15 69 C21 82 33 88 46 88 V92 A4 4 0 0 0 54 92 V90 C72 88 83 77 88 62 Q90 56 84 58 C70 62 59 71 54 80 V56Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={leaves} fill="#54b96e" />
      <path d="M46 78 C40 70 28 65 17 64 Q12 63.5 15 69 C25 71 35 81 46 83Z
               M54 80 C59 71 70 62 84 58 Q90 56 88 62 C76 66 70 80 54 85Z" fill="#a5df70" />
      <path d={leaves} fill="none" {...stroke} />

      <path d={bloom} fill="#f55788" />
      <path d="M36 19 C40 12 46 5 50 5 C54 5 60 12 64 19 L48 39Z" fill="#ffb6c9" />
      <path d="M17 17 Q18 7 27 12 Q32 15 36 19 C44 27 51 41 65 53 Q53 63 33 56 C20 49 15 35 17 17Z" fill="#ff739f" />
      <path d="M73 12 Q82 7 83 17 C84 46 63 65 35 60 C21 54 18 42 17 31 C37 31 52 31 64 19 Q68 15 73 12Z" fill="#ff94b3" />
      <path d={bloom} fill="none" {...stroke} />
      <Shine x={25} y={24} rx={3} ry={5.6} rot={-6} />
      <Face x={50} y={39} s={0.88} mood={mood} look={look} />
    </Svg>
  );
}
