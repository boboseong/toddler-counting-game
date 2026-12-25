import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const hull = "M18 39 C44 40 66 36 90 32 Q99 31 95 41 C87 63 65 80 43 80 H28 Q20 80 18 73 L13 46 Q12 39 18 39 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M8 56 V70 Q8 75 13 75 H25 V56 Z" fill="#7099cd" {...stroke} />
      <rect x="3" y="41" width="21" height="21" rx="6" fill="#509ee9" {...stroke} />
      <path d="M7.5 48.5 Q8 46 10 46" fill="none" stroke="#bce6ff" strokeWidth="2.5" strokeLinecap="round" />

      <path d="M23 43 L21 32 Q20 26 26 26 Q32 26 33 32 L36 43 Z" fill="#ff6055" {...stroke} />
      <path d="M44 42 L39 22 Q38 16 45 16 C58 16 68 27 77 39 Z" fill="#86d7ff" {...stroke} />
      <path d="M44 21 Q54 19 64 31 L47 34 Z" fill="#c7efff" />
      <path d="M48 29 L52 23" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />

      <path d={hull} fill="#fffdf8" />
      <path d="M13 45 Q13 39 18 39 C44 40 66 36 90 32 Q96 31 96 35 C78 39 42 47 13 45 Z" fill="#d3edff" />
      <path d="M17 68 C36 76 71 74 92 48 C82 67 62 80 43 80 H28 Q20 80 18 73 Z" fill="#ff504a" />
      <path d={hull} fill="none" {...stroke} />
      <Face x={49} y={52.5} s={0.85} mood={mood} look={look} />
    </Svg>
  );
}
