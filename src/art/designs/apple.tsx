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
        <radialGradient id={skin} cx="37%" cy="29%" r="72%">
          <stop stopColor="#ff8768" />
          <stop offset=".63" stopColor="#ff5752" />
          <stop offset="1" stopColor="#e83143" />
        </radialGradient>
      </defs>
      <path
        d="M50 20 C52 9 63 3 76 6 Q79 6.6 77 9.5 C71 19 60 20 50 20Z"
        fill="#9edb54"
        {...stroke}
      />
      <path d="M53 18 Q61 12 72 10 Q65 17 53 18Z" fill="#61b34b" />
      <path
        d="M47 32 C47 23 44 16 40 12 Q37 9 41 7 Q44 5 46 8 C51 14 53 21 53 32Z"
        fill="#bd7842"
        {...stroke}
      />
      <path
        d="M50 30 C44 30 40 23 30 23 C17 23 9 34 9 49
           C9 68 20 92 36 92 C42 92 45 89 50 89
           C55 89 59 92 65 92 C80 92 91 68 91 49
           C91 33 81 23 68 23 C59 23 56 30 50 30Z"
        fill={`url(#${skin})`}
        {...stroke}
      />
      <path
        d="M18 43 C19 36 25 30 32 30 C37 30 38 34 34 36 C29 38 26 41 24 45 C22 49 17 48 18 43Z"
        fill="#ffe7ce"
      />
      <Face x={50} y={56} s={1.04} mood={mood} look={look} />
    </Svg>
  );
}
