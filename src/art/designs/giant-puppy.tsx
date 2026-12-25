import { Face } from "../Face";
import { Svg } from "../Svg";
import { INK, stroke } from "../palette";
import type { ArtProps } from "../types";

const fur = "#f3b968";
const cream = "#fff5df";
const ear = "#aa6239";
const tail = "M67 58 C81 53 84 43 83 30 C82 21 90 19 94 27 C102 44 94 68 75 75Z";
const paw = "M57 53 Q58 64 55 71 C49 77 48 85 53 91 C58 98 81 99 88 92 C94 85 91 75 81 69 Q81 60 75 53";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g data-part="back">
        <path d={tail} fill={fur} />
        <path d="M83 30 C82 21 90 19 94 27 Q97 33 97 40 Q92 44 83 38Z" fill={cream} />
        <path d={tail} fill="none" {...stroke} />
      </g>
      <g data-part="body">
        <path d="M46 29 C21 29 4 48 4 72 Q4 89 29 89 H70 Q93 89 93 72 C93 48 70 29 46 29Z" fill={fur} {...stroke} />
        <path d="M26 53 Q34 36 56 38 C64 46 55 79 50 87 Q43 90 32 84Z" fill={cream} />
      </g>
      <g data-part="arms">
        <path d={paw} fill={fur} />
        <path d="M55 71 Q60 69 65 71 Q71 67 79 71 Q82 70 85 72 C92 78 92 87 88 92 C81 99 58 98 53 91 C48 85 49 77 55 71Z" fill={cream} />
        <path d={paw} {...stroke} fill="none" />
        <path d="M61 95 Q59 90 62 86 M73 96 Q75 90 72 86" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <g transform="rotate(-14 26 74)">
          <path d="M26 50 C15 50 9 62 9 76 C9 89 15 96 26 96 C39 96 47 89 47 76 C47 64 39 50 26 50Z" fill={cream} {...stroke} />
          <g fill="#f48583">
            <ellipse cx="17.3" cy="66.5" rx="3.7" ry="4.8" transform="rotate(-24 17.3 66.5)" />
            <ellipse cx="27" cy="61.8" rx="4.1" ry="5.2" />
            <ellipse cx="37" cy="67" rx="3.9" ry="5.2" transform="rotate(24 37 67)" />
            <path d="M27 71 C21 71 15 79 17 84 C19 89 24 86 27 86 C30 86 36 89 38 84 C40 79 33 71 27 71Z" />
          </g>
        </g>
      </g>
      <g data-part="head" transform="rotate(-5 46 26)">
        <path d="M35 13 C26 10 17 16 14 26 C10 37 17 43 25 39 Q32 36 35 13Z M57 13 C67 10 75 17 77 27 C79 38 73 43 65 39 Q59 36 57 13Z" fill={ear} {...stroke} />
        <path d="M46 8 C33 8 25 17 25 30 C25 40 34 46 46 46 C58 46 67 40 67 30 C67 17 59 8 46 8Z" fill={fur} {...stroke} />
        <path d="M48 23 C49 14 58 12 62 21 C68 32 57 36 51 32 Q47 29 48 23Z" fill="#d68644" />
        <path d="M46 24 C41 24 35 30 35 36 C35 41 41 44 46 44 C51 44 57 41 57 36 C57 30 51 24 46 24Z" fill={cream} />
        <path d="M42 28 C42 25 50 25 50 28 C50 30 47.5 31.5 46 31.5 C44.5 31.5 42 30 42 28Z" fill={INK} />
        <ellipse cx="34" cy="17" rx="2" ry="3.4" fill="#fff" opacity="0.6" transform="rotate(40 34 17)" />
      </g>
      <g data-part="face" transform="rotate(-5 46 26)">
        <Face x={46} y={24.5} s={0.72} mood={mood} look={look} mouthDy={5} mouthScale={mood === "hungry" ? [0.9, 0.75] : undefined} />
      </g>
      <g data-part="cap" transform="rotate(-9 45 10)">
        <path d="M38 14 C38 8 41 3 45 3 C49 3 52 8 52 14 L48.5 12 L45 14.5 L41.5 12Z" fill="#fff6e6" {...stroke} strokeWidth="2.56" />
        <circle cx="41.8" cy="9.3" r="1.5" fill="#8fd16a" />
        <circle cx="45" cy="6.7" r="1.7" fill="#ff9ecf" />
        <circle cx="48.3" cy="9.3" r="1.5" fill="#ffd23f" />
        <circle cx="45" cy="10.6" r="1.5" fill="#7cc8ff" />
      </g>
      <g data-part="props" {...stroke} strokeWidth="2.56">
        <rect x="6.8" y="84" width="4.4" height="11" rx="1.2" fill={ear} />
        <path d="M9 89 C2 89 1.5 84 4 81 C3 72 15 72 14 81 C17 84 16 89 9 89Z" fill="#8fd16a" />
        <path d="M7 80 Q7 78 9 78" stroke="#fff6e6" strokeWidth="1.8" opacity="0.8" fill="none" />
        <path d="M80 84 L88 77 L96 84 V95 H80Z" fill="#fff1c9" />
        <path d="M85 95 V91 A3 3 0 0 1 91 91 V95Z" fill={ear} />
        <path d="M78.5 83 L86.5 75 Q88 73.5 89.5 75 L97.5 83 L95 86 L88 80 L81 86Z" fill="#ff5a7a" />
      </g>
    </Svg>
  );
}
