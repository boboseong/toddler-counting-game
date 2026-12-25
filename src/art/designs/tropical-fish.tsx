import { useId } from "react";
import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const body = [
  "M4 51 C4 33 19 21 38 21 C55 21 63 29 71 39",
  "C76 45 79 38 86 33 C94 27 97 34 96 42",
  "C95 48 94 49 96 56 C99 68 93 73 86 68",
  "C79 63 76 56 71 62 C63 72 51 79 35 79 C17 79 4 67 4 51Z",
].join(" ");

export default function Design({ mood, look }: ArtProps) {
  const clip = "tropical-fish-" + useId().replace(/:/g, "");
  return (
    <Svg>
      <defs>
        <clipPath id={clip}>
          <path d={body} />
        </clipPath>
      </defs>
      <g fill="#ff703c" {...stroke}>
        <path d="M26 28 C31 14 43 8 53 11 C59 13 56 18 61 19 C69 20 70 32 64 39Z" />
        <path d="M35 73 C42 89 62 93 61 66Z" />
      </g>
      <g clipPath={`url(#${clip})`}>
        <path d={body} fill="#ff9336" />
        <path d="M0 58 Q32 85 76 51 L77 86 H0Z" fill="#ffbd66" />
        <path d="M65 27 C70 42 70 58 65 74 H100 V27Z" fill="#ff703c" />
        <path d="M80 47 Q86 45 89 41 M80 54 Q86 56 89 60" fill="none" stroke="#ffb65e" strokeWidth="3.3" strokeLinecap="round" />
        <g fill="#fff9e9">
          <path d="M30 18 C51 32 53 66 29 83 H43 C63 67 61 33 44 18Z" />
          <path d="M55 20 C67 38 68 61 54 78 L64 75 C75 60 74 40 65 24Z" />
        </g>
      </g>
      <path d={body} fill="none" {...stroke} />
      <Shine x={21} y={33} rx={2.6} ry={6.2} rot={55} />
      <Face x={26} y={47} s={0.72} eyeScale={1.05} mood={mood} look={look} />
    </Svg>
  );
}
