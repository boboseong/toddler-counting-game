import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const outline = `M50 7
  C57 7 61 18 65 27 Q66.5 30.5 71 31
  C81 32 93 32 95 39 C97 46 86 54 79 60 Q76 62.5 77 67
  C79 77 83 88 76 92 C70 96 60 88 54 84 Q50 81.5 46 84
  C40 88 30 96 24 92 C17 88 21 77 23 67 Q24 62.5 21 60
  C14 54 3 46 5 39 C7 32 19 32 29 31 Q33.5 30.5 35 27
  C39 18 43 7 50 7Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={outline} fill="#ffb637" />
      <path
        d="M50 7 C57 7 61 18 65 27 Q66.5 30.5 71 31
           C81 32 93 32 95 39 C93 48 81 51 74 58
           C68 64 80 81 72 84 C65 86 57 76 50 76
           C43 76 35 86 28 84 C20 81 32 64 26 58
           C19 51 7 48 5 39 C7 32 19 32 29 31 Q33.5 30.5 35 27
           C39 18 43 7 50 7Z"
        fill="#ffdf56"
      />
      <path d={outline} fill="none" {...stroke} />
      <Shine x={46} y={22} rx={3.2} ry={7} rot={28} />
      <Shine x={20} y={39.6} rx={6.5} ry={2.5} rot={-10} />
      <Face x={50} y={50} s={0.91} mood={mood} look={look} />
    </Svg>
  );
}
