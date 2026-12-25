import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="rotate(7 50 52)">
        <path d="M18 40 C16 68 25 81 41 87 Q45 88 47 92 Q50 97 53 92 Q55 88 59 87 C75 81 84 68 82 40 Z" fill="#da8744" {...stroke} />
        <path d="M20 44 C18 68 29 82 46 84 C64 86 76 68 75 45 Q48 38 20 44Z" fill="#ffbd6c" />
        <path d="M27 51 Q25 54 26 59" fill="none" stroke="#ffeac3" strokeWidth="4" strokeLinecap="round" />
        <path d="M45 22 Q45 11 55 5 C60 2 65 9 60 12 Q54 16 54 22 Z" fill="#b47140" {...stroke} />
        <path d="M12 40 C14 24 30 17 50 17 C70 17 86 24 88 40 Q89 49 79 47 Q50 41 21 47 Q11 49 12 40Z" fill="#89502f" {...stroke} />
        <path d="M14 41 C16 26 30 18.6 50 18.6 C65 18.6 76 24 80 34 Q82 40 75 39 Q44 34 14 41Z" fill="#b97342" />
        <path d="M28 32 Q33 38 39 31 M44 29 Q50 36 56 29 M61 31 Q67 38 72 32" fill="none" stroke="#804326" strokeWidth="3" strokeLinecap="round" />
        <path d="M29 27 Q33 24.5 38 24" fill="none" stroke="#efae73" strokeWidth="3.5" strokeLinecap="round" />
        <Face x={50} y={61} s={0.91} mood={mood} look={look} />
      </g>
    </Svg>
  );
}
