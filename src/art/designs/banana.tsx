import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const stem = "M16 22 Q17 19 14 13 Q12 10 15 9 L22 6 Q25 5 26 8 L30 17";
const innerCurve = "C32 21 36 21 39 27 C47 45 66 53 85 43";
const tip = "C92 39 97 45 94 53";
const outerCurve = "C84 83 52 95 28 81 C8 69 3 44 14 26";
const peel = `${stem} ${innerCurve} ${tip} ${outerCurve} Q15 24 16 22 Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={peel} fill="#ffe35c" />
      <path
        d={`M94 53 ${outerCurve} C8 37 8 52 18 63 C36 84 71 82 94 49 Z`}
        fill="#ffbd38"
      />
      <path
        d={`M30 17 ${innerCurve} L90 45 C70 62 41 53 32 30 Z`}
        fill="#fff19a"
      />
      <path d={`${stem} L33 21 Q23 20 14 26 Z`} fill="#bfce58" />
      <path d="M14 13 Q12 10 15 9 L22 6 Q25 5 26 8 L27 11 Q20 12 15 16 Z" fill="#986035" />
      <path d={`M85 43 ${tip} Q86 52 85 43 Z`} fill="#986035" />
      <path d={peel} fill="none" {...stroke} />
      <path d="M23 30 Q18 37 19 46" fill="none" stroke="#fff9cb" strokeWidth={5} strokeLinecap="round" />
      <Face x={44} y={60} s={0.82} mood={mood} look={look} />
    </Svg>
  );
}
