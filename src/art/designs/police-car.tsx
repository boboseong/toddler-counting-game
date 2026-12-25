import { Face } from "../Face";
import { Wheel } from "../items";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const body = "M5 61 Q5 53 13 49 L18 35 Q23 21 40 21 H56 Q71 21 77 35 L83 49 Q95 52 95 64 V68 Q95 78 84 78 H16 Q5 78 5 67 Z";
const lightBar = "M30 23 V18 Q30 10 38 10 H58 Q66 10 66 18 V23";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={lightBar} fill="#ff5058" />
      <path d="M48 10 H58 Q66 10 66 18 V23 H48 Z" fill="#3482fa" />
      <path d="M48 11 V21" stroke="#fff" strokeWidth="3" />
      <path d="M36 16 Q37 14.5 41 14.5 M54 14.5 H58" fill="none" stroke="white" strokeOpacity=".7" strokeWidth="2.5" strokeLinecap="round" />
      <path d={lightBar} fill="none" {...stroke} />

      <path d={body} fill="#fffefa" />
      <path d="M5 61 Q5 53 13 49 C30 55 53 59 83 49 Q95 52 95 64 V68 Q95 71 94 72 H6 Q5 70 5 67 Z" fill="#386ee6" />
      <path d={body} fill="none" {...stroke} />
      <g fill="#bcecff" stroke="#355778" strokeWidth="2.3" strokeLinejoin="round">
        <path d="M21 43 Q25 30 32 29 Q34 28.5 33.5 31 L31 45 Q31 47 29 47 H23 Q20 47 21 43 Z" />
        <path d="M38 32 Q39 27 44 27 H57 Q68 27 72 37 L75 45 Q76 49 72 50 Q56 54 39 50 Q35 49 36 44 Z" />
      </g>
      <path d="M42 33 Q43 31 47 31 H49" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" opacity=".8" />

      <g fill="#ffe37a" stroke="#fff7db" strokeWidth="2">
        <rect x="27" y="56" width="12" height="7.5" rx="3.75" />
        <rect x="74" y="55" width="12" height="7.5" rx="3.75" />
      </g>
      <path d="M50 59 Q54 59 57 57.5 Q60 59 64 59 Q64 67 57 70 Q50 67 50 59 Z" fill="#ffce44" stroke="#fff8d8" strokeWidth="2" strokeLinejoin="round" />
      <Wheel x={21} y={78} r={11} />
      <Wheel x={78} y={78} r={11} />
      <Face x={55} y={mood === "hmm" ? 39 : 37} s={0.6} eyeScale={1.08} mood={mood} look={look} />
    </Svg>
  );
}
