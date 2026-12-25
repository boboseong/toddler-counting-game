import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const glass = "M50 4 C28 4 12 18 12 38 C12 57 30 60 33 72 H67 C70 60 88 57 88 38 C88 18 72 4 50 4 Z";
const base = "M33 72 H67 Q71 76 66 79.5 C70 85 66 90 60 90 H40 C34 90 31 86 34 82.5 Q29 77 33 72 Z";

export default function Design({ mood = "happy", look }: ArtProps) {
  return (
    <Svg>
      <path d={glass} fill="#ffba3d" />
      <path
        d="M50 4 C28 4 12 18 12 38 C12 54 31 64 48 64 C70 64 83 48 83 31 C83 16 69 4 50 4 Z"
        fill="#ffe365"
      />
      <path
        d="M17 36 C17 21 32 9 50 9 C64 9 74 16 76 22 C78 30 65 25 52 26 C30 27 17 48 17 36 Z"
        fill="#fff2a0"
      />
      <path d={glass} fill="none" {...stroke} />
      <path d="M25 28 Q29 19 40 16" fill="none" stroke="#fffef1" strokeWidth={5.5} strokeLinecap="round" />
      <circle cx="48" cy="15" r="2.2" fill="#fffef1" />
      <Face x={50} y={39} mood={mood} look={look} />

      <path d="M40 88 C41 99 59 99 60 88 Z" fill="#8694b3" {...stroke} />
      <path d={base} fill="#a9bad5" />
      <path d="M36 72 H57 Q61 77 56 82 Q59 86 55 90 H40 Q32 89 34 81 Q30 76 36 72 Z" fill="#dce7f5" />
      <path d={base} fill="none" {...stroke} />
      <path d="M34 82.5 L66 79.5" fill="none" {...stroke} strokeWidth={2.6} />
    </Svg>
  );
}
