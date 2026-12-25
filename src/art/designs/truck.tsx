import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const body = "M4 31 Q4 16 19 16 H47 Q61 16 61 30 H72 C82 30 85 35 90 48 Q96 51 96 58 V64 Q96 71 89 71 H13 Q4 71 4 62 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={body} fill="#ffab36" />
      <path d="M4 31 Q4 16 19 16 H47 Q61 16 61 30 V48 Q60 60 48 60 H17 Q4 60 4 48 Z" fill="#ffca55" />
      <path d="M11 30 Q12 23 20 23 H32" fill="none" stroke="#fff1b2" strokeWidth={4} strokeLinecap="round" />
      <Face x={32.5} y={39} s={0.9} mood={mood} look={look} />

      <path d="M61 30 H72 C82 30 85 35 90 48 Q96 51 96 58 V64 Q96 71 89 71 H61 Z" fill="#58acfa" />
      <path d="M61 62 H96 V64 Q96 71 89 71 H61 Z" fill="#397fe1" />
      <path d="M61 30 V71" {...stroke} />
      <path d="M68 40 Q68 37 71 37 H74 Q80 37 83 48 Q84 51 81 51 H71 Q68 51 68 48 Z" fill="#bceefe" {...stroke} strokeWidth={2.6} />
      <path d="M70 46 V40 Q70 39 71 39 H76 Z" fill="#fff" opacity={0.85} />
      <path d="M69 57 H73" stroke="#285faf" strokeWidth={3} strokeLinecap="round" />
      <path d="M96 55 H91 A4.5 4.5 0 0 0 91 64 H96" fill="#ffed88" {...stroke} strokeWidth={2.4} />
      <path d={body} fill="none" {...stroke} />

      {[18.5, 44, 78].map((x) => (
        <g key={x} transform={`translate(${x} 72)`}>
          <circle r={10.5} fill="#4c4553" {...stroke} />
          <circle r={5} fill="#fff1d8" />
        </g>
      ))}
    </Svg>
  );
}
