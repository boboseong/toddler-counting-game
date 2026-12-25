import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const bone = "M61 50 L80 65 C84 59 95 62 95 70 C95 75 91 79 86 79 C87 85 83 90 77 90 C70 90 66 82 71 76 L52 61 Z";
const roast = "M7 41 C7 23 21 9 40 9 C54 9 65 17 69 30 C72 40 78 43 75 53 C72 64 61 75 50 76 C41 77 37 72 28 70 C15 67 7 55 7 41 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={bone} fill="#fff9e9" />
      <path d="M52 61 L71 76 C66 82 70 90 77 90 C83 90 87 85 86 79 C82 87 73 85 76 77 Q77 75 74 73 L57 58 Z" fill="#f4d8b8" />
      <path d={bone} fill="none" {...stroke} />

      <path d={roast} fill="#ed8944" />
      <path d="M8 49 C15 63 28 61 40 65 C56 71 75 51 68 28 C72 40 78 43 75 53 C72 64 61 75 50 76 C41 77 37 72 28 70 C18 68 11 59 8 49 Z" fill="#c95f30" />
      <path d="M10 43 C8 22 27 6 47 11 C58 14 65 21 68 30 C52 19 24 22 10 43 Z" fill="#ffad59" />
      <path d="M48 10 Q41 13 38 20 Q37 25 42 23 Q47 17 55 13 M60 16 Q53 18 50 25 Q49 29 54 28 Q60 22 66 22" fill="#c96332" />
      <path d={roast} fill="none" {...stroke} />
      <path d="M19 31 Q23 23 31 21" stroke="#ffe0a2" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Face x={39} y={42} s={0.88} mood={mood} look={look} />
    </Svg>
  );
}
