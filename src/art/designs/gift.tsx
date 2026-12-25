import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const box = "M14 42 H86 V78 Q86 92 72 92 H28 Q14 92 14 78 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={box} fill="#60baff" />
      <path d="M14 44 H80 V72 Q80 86 66 86 H26 Q14 86 14 74 Z" fill="#89d9ff" />
      <path d={box} fill="none" {...stroke} />

      <rect x="8" y="30" width="84" height="19" rx="7" fill="#a9e8ff" {...stroke} />
      <path d="M15 36 H20" fill="none" stroke="#effcff" strokeWidth="3.6" strokeLinecap="round" />

      {["", "translate(100 0) scale(-1 1)"].map((transform) => (
        <g key={transform} transform={transform}>
          <path
            d="M49 29 Q44 38 35 43 Q33 44 32 42 L31 38 L26 37 Q24 36 26 34 Q35 27 44 26 Z"
            fill="#ff6589"
            {...stroke}
          />
          <path
            d="M48 24 C39 4 21 2 20 17 C19 31 29 34 47 29 Z"
            fill="#ff7896"
            {...stroke}
          />
          <path d="M44 27 C29 14 22 26 32 28 Q37 29 44 27" fill="#db3e69" />
          <path d="M26 17 Q27 12 32 14" fill="none" stroke="#ffd7de" strokeWidth="3.3" strokeLinecap="round" />
        </g>
      ))}
      <rect x="42" y="20" width="16" height="14" rx="6" fill="#ff557f" {...stroke} />
      <Face x={50} y={66} mood={mood} look={look} />
    </Svg>
  );
}
