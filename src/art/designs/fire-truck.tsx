import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  const body = "M4 66 V47 Q4 38 13 38 H49 V35 Q49 24 61 24 H75 Q86 24 90 36 L95 51 Q96 54 96 59 V67 Q96 76 87 76 H14 Q4 76 4 66 Z";
  return (
    <Svg>
      <path d="M17 40 V26 L35 31 V40" fill="#a8bdcd" {...stroke} />
      <g transform="translate(9 10) rotate(16)">
        <rect width="39" height="14" rx="3.5" fill="#e5f5fa" {...stroke} />
        <path d="M10 1 V13 M19.5 1 V13 M29 1 V13" {...stroke} />
      </g>
      <path d="M61 25 V20 A9 9 0 0 1 79 20 V25" fill="#48acfc" {...stroke} />
      <path d="M65.5 20 Q66 16 70 16" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round" />

      <path d={body} fill="#ff5144" />
      <path d="M4 64 Q6 69 14 69 H87 Q94 69 96 64 V67 Q96 76 87 76 H14 Q4 76 4 66 Z" fill="#db3540" />
      <path d="M4 57 H49 V63 H4 Z" fill="#ffe074" />
      <path d="M49 38 V68" fill="none" stroke="#c13130" strokeWidth="2.8" strokeLinecap="round" />
      <path d={body} fill="none" {...stroke} />
      <path d="M55 38 Q55 30 62 30 H74 Q82 30 85 39 L89 51 Q90 56 84 56 H61 Q55 56 55 50 Z" fill="#d6f5ff" />
      <path d="M60 35 Q61 33 64 33 H72" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
      <rect x="87" y="59" width="7.5" height="6.5" rx="3" fill="#ffea88" />
      <Face x={71.5} y={41} s={0.6} mood={mood} look={look} />

      <circle cx="27" cy="52" r="9.5" fill="#fff3d6" {...stroke} />
      <path d="M27 52 A2.6 2.6 0 0 0 32.2 52 A5.2 5.2 0 1 0 21.8 52 Q21.8 59 30 59 H40" fill="none" stroke="#ef9431" strokeWidth="3.2" strokeLinecap="round" />
      <rect x="38" y="56" width="5" height="6" rx="1.5" fill="#645267" />
      {[24, 75].map((x) => (
        <g key={x}>
          <circle cx={x} cy="77" r="12" fill="#4c485b" {...stroke} />
          <circle cx={x} cy="77" r="6" fill="#fff3dd" />
          <circle cx={x} cy="77" r="2.8" fill="#a0b3cc" />
        </g>
      ))}
    </Svg>
  );
}
