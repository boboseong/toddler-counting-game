import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const dome = "M18 48 C16 25 29 9 50 9 S84 25 82 48";
const rimTop = "M4 61 C4 55 8 50 18 47 C21 64 79 64 82 47 C92 50 96 55 96 61";
const rim = rimTop + " C96 84 4 84 4 61 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="rotate(-7 50 50)">
        <path d={dome + " V61 H18 Z"} fill="#b2eaff" />
        <path d="M19 39 C21 17 35 10 50 10 C64 10 75 18 79 29 Q63 20 49 25 Q29 29 19 39" fill="#e4faff" />
        <path d={dome} fill="none" {...stroke} />
        <path d="M25 34 Q26 28 31 23" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />

        <g {...stroke} strokeWidth={2.4}>
          <path d="M38 23 Q42 26 43 32 M62 23 Q58 26 57 32" fill="none" />
          <circle cx="38" cy="23" r="3.3" fill="#ff8eb8" />
          <circle cx="62" cy="23" r="3.3" fill="#ff8eb8" />
          <path d="M28 46 C28 35 38 29 50 29 S72 35 72 46 Q72 61 50 62 Q28 61 28 46 Z" fill="#a5ea7b" />
        </g>
        <Face x={50} y={42} s={0.73} mood={mood} look={look} />

        <path d="M14 66 C25 97 75 97 86 66 Z" fill="#8696d4" {...stroke} />
        <path d={rim} fill="#beccef" />
        <path d={rimTop + " C88 49 81 65 50 65 S12 49 4 61 Z"} fill="#edf6ff" />
        <path d={rim} fill="none" {...stroke} />
        <g {...stroke} strokeWidth={2}>
          <circle cx="16" cy="61" r="4.2" fill="#ffdc62" />
          <circle cx="31" cy="66.5" r="4.5" fill="#ff92ae" />
          <circle cx="50" cy="69" r="5" fill="#68eced" />
          <circle cx="69" cy="66.5" r="4.5" fill="#ff92ae" />
          <circle cx="84" cy="61" r="4.2" fill="#ffdc62" />
        </g>
      </g>
    </Svg>
  );
}
