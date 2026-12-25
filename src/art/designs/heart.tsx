import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const heart = "M47 23 Q50 28 53 23 C66 2 94 10 94 36 C94 57 74 75 56 87 Q50 91 44 87 C26 75 6 57 6 36 C6 10 34 2 47 23 Z";

export default function Design({ mood = "happy", look }: ArtProps) {
  return (
    <Svg>
      <path d={heart} fill="#f95589" />
      <path
        d="M47 23 Q50 28 53 23 C64 5 88 9 88 31 C88 50 72 67 54 78 Q49 81 43 78 C25 69 6 53 6 36 C6 10 34 2 47 23 Z"
        fill="#ff8fae"
      />
      <path d={heart} fill="none" {...stroke} />
      <path d="M16 33 Q18 22 29 21" fill="none" stroke="#ffe6e9" strokeWidth="6" strokeLinecap="round" />
      <circle cx="16" cy="42" r="2.3" fill="#ffe6e9" />
      <ellipse cx="28" cy="54" rx="6.3" ry="4" fill="#f75d83" />
      <ellipse cx="72" cy="54" rx="6.3" ry="4" fill="#f75d83" />
      <Face x={50} y={45} s={1} mood={mood} look={look} cheeks={false} />
    </Svg>
  );
}
