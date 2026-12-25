import { Face } from "../Face";
import { Svg } from "../Svg";
import { BLUSH, stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="rotate(5 50 50)">
        <path
          d="M62 35 C67 17 76 9 88 8 Q91 8 90 11 C88 20 82 26 76 29
             Q85 26 92 32 Q95 35 91 36 C81 40 71 39 62 35Z"
          fill="#54b966"
          {...stroke}
        />
        <path d="M67 32 Q74 13 88 10 Q74 26 67 32 M69 36 Q80 29 90 34 Q80 34 69 36" fill="#a7e263" />
        <path d="M36 71 C18 71 9 59 6 44 Q5 40 9 41 C25 44 35 54 36 71Z" fill="#54b966" {...stroke} />
        <path d="M32 67 Q21 62 8 43 Q27 48 32 67" fill="#a7e263" />

        <path
          d="M33 12 H67 Q66 22 68 30 L68 35 Q66 50 68 65 L68 70
             Q67 76 68 86 C69 97 31 97 32 86 Q33 76 32 70 L32 65
             Q34 50 32 35 L32 30 Q34 22 33 12Z"
          fill="#99dd70"
          {...stroke}
        />
        <path
          d="M61 16 Q63 25 61 34 Q62 50 61 66 Q62 76 61 83
             Q60 91 37 90 C48 94 67 92 66.5 86 Q65 77 66 67 Q64 50 66 33 Q65 23 65 14Z"
          fill="#6bc363"
        />
        <path d="M39 18 V26 M39 75 V84" fill="none" stroke="#ddf99b" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="50" cy="12" rx="17" ry="6.5" fill="#edfaad" {...stroke} />
        <ellipse cx="50" cy="12" rx="10" ry="2.7" fill="#77ae4e" />
        {[29, 64].map(y => (
          <g key={y} transform={`translate(0 ${y})`}>
            <path d="M32 0 Q50 5 68 0 C72 -1 73 6 68 7 Q50 12 32 7 C27 6 28 -1 32 0Z" fill="#dcf486" {...stroke} />
          </g>
        ))}
        <g fill={BLUSH} opacity={0.75}>
          <ellipse cx="39" cy="53.5" rx="3.2" ry="2.1" />
          <ellipse cx="61" cy="53.5" rx="3.2" ry="2.1" />
        </g>
        <Face x={50} y={48} s={0.6} eyeScale={1.14} mood={mood} look={look} cheeks={false} />
      </g>
    </Svg>
  );
}
