import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const shell = "M54 6 C35 6 13 39 13 60 C13 81 29 94 49 94 C71 94 86 79 86 59 C86 36 72 6 54 6Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={shell} fill="#fff2d8" />
      <path d="M13 60 C13 81 29 94 49 94 C71 94 86 79 86 59 C86 36 72 6 54 6 C69 10 79 36 79 55 C79 74 66 86 47 86 C30 86 17 76 13 60Z" fill="#f8d3a5" />
      <path d={shell} fill="none" {...stroke} />
      <path d="M30 36 Q35 25 44 20" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      <circle cx="27" cy="45" r="2.5" fill="#fff" />
      <g fill="#dfa974">
        <ellipse cx="62" cy="26" rx="3.3" ry="4.1" transform="rotate(-28 62 26)" />
        <circle cx="69" cy="34" r="2.3" />
        <circle cx="58" cy="36" r="1.9" />
      </g>
      <Face x={49} y={56} s={0.98} mood={mood} look={look} />
    </Svg>
  );
}
