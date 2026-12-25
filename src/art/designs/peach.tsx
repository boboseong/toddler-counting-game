import { useId } from "react";
import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  const skin = useId();
  return (
    <Svg>
      <defs>
        <radialGradient id={skin} cx="42%" cy="35%" r="64%">
          <stop stopColor="#ffe1bc" />
          <stop offset=".62" stopColor="#ffb4a4" />
          <stop offset="1" stopColor="#ff8292" />
        </radialGradient>
      </defs>

      <path d="M47 29 C46 12 36 5 19 6 Q15 6 17 10 C22 23 31 30 47 29Z" fill="#a6dc61" {...stroke} />
      <path d="M44 26 Q40 18 25 12 Q34 23 44 26Z" fill="#63ad50" />

      <path
        d="M47 28 C29 17 10 31 10 51 C10 73 27 83 44 89
           C49 91 51 94 56 91 C73 83 90 72 90 49
           C90 28 70 14 51 27 Q49 29 47 28Z"
        fill={`url(#${skin})`}
        {...stroke}
      />
      <path d="M46 29 Q49 31 52 28 C56 31 58 38 55 44 Q54 34 46 29Z" fill="#f28580" />
      <path d="M20 47 Q22 37 33 34" fill="none" stroke="#fff0d9" strokeWidth={4.7} strokeLinecap="round" />
      <Face x={49} y={55} s={0.96} mood={mood} look={look} />
    </Svg>
  );
}
