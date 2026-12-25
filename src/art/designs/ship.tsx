import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const funnel = "M21 35 L15 13 Q14 8 19 8 H30 Q34 8 35 12 L40 35 Z";
const hull = "M9 58 Q52 65 91 51 Q97 49 96 56 C93 75 79 91 60 91 H32 Q12 91 5 63 Q4 57 9 58 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={funnel} fill="#ff6256" />
      <path d="M16 16 H36 L37.5 22 H17.5 Z" fill="#fff3d6" />
      <path d={funnel} fill="none" {...stroke} />

      <path
        d="M13 63 L16 39 Q17 26 28 26 H43 L45 18 Q46 12 53 12 H65 Q72 12 74 19 L83 61 Z"
        fill="#fffdf4"
        {...stroke}
      />
      <path d="M49 26 L50 20 Q50.5 17 54 17 H58 V26 Z M62 17 H65 Q68 17 69 20 L70 26 H62 Z" fill="#73d4f2" />
      <Face x={49} y={40} s={0.84} mood={mood} look={look} />

      <path d={hull} fill="#4985ec" />
      <path d="M5 63 Q54 72 96 56 Q92 67 88 70 Q47 82 11 75 Z" fill="#639ffa" />
      <path d="M11 78 Q55 86 89.5 73.5 Q79 91 60 91 H32 Q18.5 91 11 78 Z" fill="#ff6256" />
      <path d={hull} fill="none" {...stroke} />
      {[[27, 70], [48, 70], [69, 67]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="5" fill="#8de2fa" stroke="#fffdf4" strokeWidth="2.8" />
          <circle cx={x - 1.2} cy={y - 1.2} r="1.4" fill="#fff" />
        </g>
      ))}
    </Svg>
  );
}
