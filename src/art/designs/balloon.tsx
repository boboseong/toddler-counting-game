import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const balloon = `M53 4
  C72 4 86 17 85 35
  C84 53 67 68 51 71
  Q49 71.5 50 73.5
  L52 78 Q53 81 49 81
  L39 79 Q36 78 38 75.5
  L42 72 Q44 70 41 69
  C26 64 15 49 16 32
  C17 15 33 3 53 4Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M45 78 C49 87 34 88 39 97" fill="none" {...stroke} />
      <path d={balloon} fill="#ff5579" />
      <path
        d="M53 4 C69 4 80 15 79 31 C78 51 61 63 43 63
           C27 63 15 48 16 32 C17 15 33 3 53 4Z"
        fill="#ff7c8d"
      />
      <path d={balloon} fill="none" {...stroke} />
      <path
        d="M25 25 C28 18 35 13 41 12 C46 11 46 16 41 18
           Q35 20 31 27 C28 31 23 30 25 25Z"
        fill="#ffebe3"
      />
      <Face x={50} y={37} s={0.91} mood={mood} look={look} />
    </Svg>
  );
}
