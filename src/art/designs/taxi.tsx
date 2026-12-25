import { Face } from "../Face";
import { Svg } from "../Svg";
import { INK, stroke } from "../palette";
import type { ArtProps } from "../types";

const body = "M5 61 Q5 48 16 44 C21 42 21 23 39 23 H52 C67 23 70 35 76 43 C90 45 95 51 95 63 Q95 77 82 77 H18 Q5 77 5 65 Z";
const glass = "M25 40 Q29 29 38 29 H42 V44 H27 Q23 44 25 40 Z M48 29 H52 Q62 29 68 41 Q69 44 66 44 H48 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M28 29 L30 14 Q31 10 36 10 H55 Q60 10 61 14 L63 29 Z" fill="#fff9df" {...stroke} />
      <path
        d="M34 14.5 H39 M36.5 14.5 V20 M40.5 20 L43 14.5 L45.5 20 M41.5 18 H44.5 M48 14.5 L52.5 20 M48 20 L52.5 14.5 M56 14.5 V20"
        fill="none" {...stroke} strokeWidth={1.8}
      />

      <path d={body} fill="#ffcf40" />
      <path d="M5 60 Q9 70 22 70 H78 Q92 70 95 60 V63 Q95 77 82 77 H18 Q5 77 5 65 Z" fill="#ffa82c" />
      <path d={glass} fill="#a9e6f7" />
      <path d="M35 30 H41 L32 43 H26 Z M54 30 Q57 30 60 32 L52 43 H48 V39 Z" fill="#e2fbff" />
      <path d={glass} fill="none" {...stroke} strokeWidth={2.4} />
      <path d="M12 52 Q15 48 21 48 M74 48 Q78 48 82 50" stroke="#fff3a1" strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d="M6 55 H11 Q15 55 15 59 Q15 63 11 63 H5" fill="#f56849" />
      <ellipse cx="87" cy="58" rx="5" ry="5.6" fill="#fff9dc" stroke="#df8a20" strokeWidth={2} />
      <path d={body} fill="none" {...stroke} />

      <path d="M38 69 H62 V75 H38 Z" fill="#fff5cc" />
      <path d="M38 69 h4 v3 h-4 Z M46 69 h4 v3 h-4 Z M54 69 h4 v3 h-4 Z M42 72 h4 v3 h-4 Z M50 72 h4 v3 h-4 Z M58 72 h4 v3 h-4 Z" fill={INK} />
      {[23, 77].map((x) => (
        <g key={x}>
          <circle cx={x} cy="77" r="11.5" fill="#504759" {...stroke} />
          <circle cx={x} cy="77" r="5.5" fill="#fff3d6" />
          <circle cx={x} cy="77" r="2.6" fill="#ffbe3e" />
        </g>
      ))}
      <Face x={50} y={mood === "hmm" ? 57 : 54} s={0.74} mouthDy={mood === "hungry" ? -2.5 : 0} mood={mood} look={look} />
    </Svg>
  );
}
