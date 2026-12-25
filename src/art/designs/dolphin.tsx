import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const dorsal = "C54 13 62 10 69 11 Q73 11.5 71 15 C67 21 66 26 68 33";
const tail = "C85 65 90 64 95 65 Q98 66 96 70 C93 77 86 80 79 79 C78 87 70 93 63 92 Q59 91 61 87 C64 81 68 77 72 75";
const belly = "C62 63 51 66 36 64 C25 62.5 19 56 14 54 C7 52 3 48 4 43";
const body = `M4 43 C5 38 11 40 17 41 C18 25 31 16 49 21 ${dorsal}
  C78 44 79 60 81 69 ${tail} ${belly} Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={body} fill="#78c4f2" />
      <path d={`M49 21 ${dorsal} Q59 24 49 21 Z`} fill="#5aa9e3" />
      <path d={`M81 69 ${tail} Q79 74 81 69 Z`} fill="#5aa9e3" />
      <path d={`M72 75 ${belly} C11 50 24 48 33 47 C50 44 68 57 72 75 Z`} fill="#edfbff" />
      <path d={body} fill="none" {...stroke} />
      <path d="M43 59 C43 68 49 76 55 78 Q60 80 59 74 C57 66 57 60 52 56 C48 52 43 53 43 59 Z" fill="#5aa9e3" {...stroke} />
      <Shine x={32} y={27} rx={2.4} ry={6.3} rot={59} />
      <Face x={35} y={39} s={0.73} mood={mood} look={look} />
    </Svg>
  );
}
