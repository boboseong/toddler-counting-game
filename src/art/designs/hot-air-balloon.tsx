import { Face, Shine } from "../Face";
import { stroke } from "../palette";

import type { ArtProps } from "../types";

const envelope = "M50 3 Q57 3 62 6 C78 6 89 18 89 32 C89 47 75 56 62 63 Q60 64 59 67 Q50 69 41 67 Q40 64 38 63 C25 56 11 47 11 32 C11 18 22 6 38 6 Q43 3 50 3 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <g transform="translate(0 -364) scale(2.16 2.66) translate(-50 0)">
      
      <path d={envelope} fill="#ff8174" />
      <path
        d="M38 6 C29 11 23 21 23 32 Q23 49 41 63 H59 Q77 49 77 32 C77 21 71 11 62 6 Q57 3 50 3 Q43 3 38 6 Z"
        fill="#fff3d4"
      />
      <path
        d="M50 3 C28 3 25 43 45 63 H55 C75 43 72 3 50 3 Z"
        fill="#ffca5d"
      />
      <path d="M17 47 Q50 65 83 47 Q76 56 62 63 H38 Q24 56 17 47 Z" fill="#ed7347" opacity={0.27} />
      <path d="M37 62 Q50 64 63 62 Q60 64 59 67 Q50 69 41 67 Q40 64 37 62 Z" fill="#eb903d" />
      <path d={envelope} fill="none" {...stroke} />
      <Shine x={21} y={21} rx={2.4} ry={5.6} rot={31} />
      <Face x={50} y={31} s={0.87} mood={mood} look={look} />

    </g>
  );
}

export function BasketFront() {
  return (
    <g transform="scale(3.6 3) translate(-50 -96)">
      <path d="M34 82 H66 L64 91 Q63 96 58 96 H42 Q37 96 36 91 Z" fill="#e6a158" {...stroke} />
      <path d="M42 88.7 H46 M54 88.7 H58 M48 92 H52" fill="none" stroke="#ffc878" strokeWidth={2.4} strokeLinecap="round" />
      <rect x={32} y={78} width={36} height={7} rx={3.5} fill="#ffd18b" {...stroke} />
    </g>
  );
}
