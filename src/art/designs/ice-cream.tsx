import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const cone = "M25 45 L46.4 91 Q50 98.5 53.6 91 L75 45 Z";
const scoop = "M18 39 C18 20 31 6 50 6 S82 20 82 39 C91 49 80 60 69 53 C64 50 61 52 61 56 V58 C61 66 50 66 50 58 C50 55 49 54 46 55 Q39 57 35 52 C24 62 9 51 18 39 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={cone} fill="#ffcf7a" />
      <path d="M64 45 Q60 72 46.4 91 Q50 98.5 53.6 91 L75 45 Z" fill="#f5b15e" />
      <path
        d="M35.4 67.4 L61 45.65 M40.7 78.9 L71.3 52.9 M46.1 90.3 L59.1 79.3
           M64.6 67.4 L39 45.65 M59.3 78.9 L28.7 52.9 M53.9 90.3 L40.9 79.3"
        stroke="#d9873c" strokeWidth={2.4} fill="none"
      />
      <path d={cone} fill="none" {...stroke} />
      <path d={scoop} fill="#ffa4c5" />
      <path
        d="M18 39 C18 20 31 6 50 6 C58 6 65 9 70 14
           C80 27 77 51 52 51 C42 51 38 44 31 47 Q18 52 18 39 Z"
        fill="#ffdaea"
      />
      <path d={scoop} fill="none" {...stroke} />
      <path d="M29 24 Q34 16 44 14" fill="none" stroke="#fff7f9" strokeWidth={5} strokeLinecap="round" />
      <Face x={50} y={31} s={0.9} mood={mood} look={look} />
    </Svg>
  );
}
