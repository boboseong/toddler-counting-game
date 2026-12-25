import { Face } from "../Face";
import { Svg } from "../Svg";
import { INK, stroke } from "../palette";
import type { ArtProps } from "../types";

const tip = "M43 14 Q50 3 57 14";
const slice = tip + " L93 62 Q97 68 90 74 C70 95 30 95 10 74 Q3 68 7 62 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={slice} fill="#51ba66" />
      <path d="M13 63 C30 86 72 87 92 63 C76 90 30 92 13 63Z" fill="#319856" />
      <path d={tip + " L90.75 59 C71 84 29 84 9.25 59 Z"} fill="#edffbc" />
      <path d={tip + " L87 54 C70 78 30 78 13 54 Z"} fill="#ff5867" />
      <path d={tip + " L78 42 Q52 26 19 46 Z"} fill="#ff7877" />
      <path d="M38 30 L44 22" fill="none" stroke="#ffdbbe" strokeWidth={3.5} strokeLinecap="round" />
      <path d={slice} fill="none" {...stroke} />
      <g fill={INK}>
        <path d="M50 27 C51 27 53 31 53 33 A3 3 0 0 1 47 33 C47 31 49 27 50 27Z" />
        <path d="M34 35 C36 36 35 41 34 42 A3 3 0 0 1 29 39 C30 37 33 34.5 34 35Z" />
        <path d="M66 35 C64 36 65 41 66 42 A3 3 0 0 0 71 39 C70 37 67 34.5 66 35Z" />
      </g>
      <Face x={50} y={53} s={0.87} mood={mood} look={look} />
    </Svg>
  );
}
