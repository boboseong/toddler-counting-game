import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="rotate(22 53 38)">
        <rect x="48" y="60" width="10" height="39" rx="5" fill="#fffaf1" {...stroke} />
        <path d="M50 74 L56 71 V76 L50 79 Z M50 85 L56 82 V87 L50 90 Z" fill="#8be1db" />
      </g>
      <circle cx="53" cy="38" r="34" fill="#ee588c" />
      <circle cx="51" cy="35" r="31" fill="#ff87b8" />
      <path
        d="M24 20 C43 -1 83 8 83 38
           C83 74 25 77 25 39
           C25 24 42 16 56 22
           C61 24 59 31 53 29
           C43 26 33 32 33 40
           C33 63 75 62 75 38
           C75 16 46 4 20 30 Z"
        fill="#fff6df"
      />
      <path d="M31 20 Q35 16 41 14" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="53" cy="38" r="34" fill="none" {...stroke} />
      <ellipse cx="40" cy="46" rx="3.8" ry="2.5" fill="#f25f89" />
      <ellipse cx="68" cy="46" rx="3.8" ry="2.5" fill="#f25f89" />
      <Face x={54} y={38} s={0.85} mood={mood} look={look} cheeks={false} />
    </Svg>
  );
}
