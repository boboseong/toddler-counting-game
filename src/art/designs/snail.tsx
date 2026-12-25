import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path
        d="M35 61 C28 40 42 19 63 19 C81 19 93 32 93 49 C93 62 85 73 75 76 L41 75 Z"
        fill="#f39851"
        {...stroke}
      />
      <path
        d="M38 45 C41 30 52 21 65 21 C78 21 88 31 89 43 C90 57 79 67 65 67 C48 67 36 59 38 45 Z"
        fill="#ffbc6a"
      />
      <path
        d="M41 58 C54 75 85 69 85 49 C85 37 76 30 65 30 C55 30 48 38 48 47 C48 55 55 61 63 61 C70 61 76 56 76 50 C76 44 72 40 66 40 C61 40 58 43 58 47 C58 51 61 52 64 51"
        fill="none"
        stroke="#b3562f"
        strokeWidth={4.2}
        strokeLinecap="round"
      />
      <path d="M45 33 Q50 26 59 25" fill="none" stroke="#fff1bb" strokeWidth={3.6} strokeLinecap="round" />
      <path
        d="M14 35 Q14 29 10 25 C3 24 3 14 10 13 C16 12 20 18 16 23 Q20 27 21 33 Q24 32.5 27 33 Q27 25 30 20 C25 15 29 8 35 9 C42 10 42 20 35 22 Q32 28 33 35 C43 39 46 50 44 59 C43 65 50 70 62 70 C76 70 80 67 89 72 C99 77 97 82 87 84 C73 87 40 89 24 86 C13 84 10 78 15 69 C2 64 1 43 14 35 Z"
        fill="#b9e578"
        {...stroke}
      />
      <path
        d="M15 78 C19 71 28 74 41 76 C62 79 79 72 92 78 C91 84 46 87 26 84 Q16 83 15 78 Z"
        fill="#e9f8ac"
      />
      <path d="M12 43 Q15 38 21 38" fill="none" stroke="#efffbe" strokeWidth={3} strokeLinecap="round" />
      <Face x={24.5} y={50} s={0.65} mood={mood} look={look} />
    </Svg>
  );
}
