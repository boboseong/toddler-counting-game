import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const body = "M5 32 Q5 15 22 15 H64 Q79 15 82 29 L85 43 Q96 45 96 56 V65 Q96 75 86 75 H15 Q5 75 5 65 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={body} fill="#ffcf43" />
      <path d="M5 35 Q5 15 22 15 H64 Q76 15 80 24 Q72 20 54 20 H25 Q10 20 5 35Z" fill="#ffea89" />
      <path d="M5 60 Q8 69 18 69 H83 Q93 69 96 60 V65 Q96 75 86 75 H15 Q5 75 5 65Z" fill="#f99e2e" />
      <path d={body} fill="none" {...stroke} />
      <g fill="#a4e3f8" {...stroke} strokeWidth={2.5}>
        {[12, 30, 48].map((x) => (
          <rect key={x} x={x} y="25" width="13" height="17" rx="4" />
        ))}
        <path d="M66 29 Q66 25 70 25 H71 Q75 25 76 30 L78.3 39 Q79 42 76 42 H70 Q66 42 66 38 Z" />
      </g>
      <path d="M16 33 L19 29 M34 33 L37 29 M52 33 L55 29 M70 33 L72 30" fill="none" stroke="#eefcff" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M6.6 49 H10 A4 4 0 0 1 14 53 V55 A4 4 0 0 1 10 59 H6.6 Z" fill="#fa6950" />
      <circle cx="86" cy="54" r="5" fill="#fff8d8" stroke="#d68025" strokeWidth="2" />
      {[22, 78].map((x) => (
        <g key={x}>
          <circle cx={x} cy="75" r="10.5" fill="#524859" {...stroke} />
          <circle cx={x} cy="75" r="5" fill="#fff3ce" />
        </g>
      ))}
      <Face x={47} y={55.5} s={0.76} eyeGap={14} mood={mood} look={look} />
    </Svg>
  );
}
