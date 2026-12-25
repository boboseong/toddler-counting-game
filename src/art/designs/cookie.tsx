import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const bite = `M54 10
  C56 10 57 11 57 13 C56 19 60 23 66 22
  Q68 22 68 24 C67 31 72 35 78 33
  Q80 32 81 35 Q83 41 89 40`;
const cookie = `${bite} Q91 40 91 43
  C94 54 90 67 84 74 Q81 80 74 83
  C68 89 58 92 49 91 Q37 92 28 85
  C19 81 11 71 10 61 Q6 50 11 38
  C13 28 20 20 29 16 Q39 9 54 10 Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={cookie} fill="#dc8a43" />
      <path
        d={`${bite} C91 51 87 61 82 67 Q77 75 69 78
           C61 84 44 86 34 80 Q22 77 16 66
           C10 58 8 47 11 38 C13 28 20 20 29 16 Q39 9 54 10 Z`}
        fill="#ffc572"
      />
      <path d={cookie} fill="none" {...stroke} />
      <path d="M17 38 Q20 27 34 21" stroke="#ffe4a5" strokeWidth={4} strokeLinecap="round" fill="none" />
      <g fill="#713d28">
        <path d="M25 34 Q29 28 33 30 Q39 33 36 37 Q33 40 27 39 Q22 38 25 34Z" />
        <path d="M41 21 Q42 18 47 19 Q52 20 51 25 Q51 30 46 29 Q39 28 41 21Z" />
        <path d="M74 44 Q78 41 82 46 Q85 50 80 53 Q73 56 72 51 Q71 47 74 44Z" />
        <path d="M66 65 Q70 62 74 65 Q78 69 73 72 Q67 76 64 72 Q62 69 66 65Z" />
        <path d="M33 69 Q39 66 43 71 Q45 77 39 78 Q33 78 31 74 Q30 71 33 69Z" />
        <path d="M17 48 Q18 45 22 46 Q26 47 24 52 Q23 56 19 54 Q16 52 17 48Z" />
      </g>
      <path d="M28 34 Q30 31 32 33 M75 48 Q76 45 79 47 M34 72 L37 71" fill="none" stroke="#aa6440" strokeWidth={2} strokeLinecap="round" />
      <g fill="#e3984b">
        <circle cx="53" cy="34" r="1.8" />
        <circle cx="58" cy="32" r="1.2" />
        <circle cx="56" cy="76" r="2" />
        <circle cx="24" cy="65" r="1.5" />
      </g>
      <Face x={48} y={50} s={0.96} mood={mood} look={look} />
    </Svg>
  );
}
