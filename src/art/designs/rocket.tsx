import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const hull = "M46 5 Q50 3 54 5 C61 9 67 15 71 23 C78 36 79 54 74 68 Q73 73 67 74 Q50 77 33 74 Q27 73 26 68 C21 54 22 36 29 23 C33 15 39 9 46 5Z";
const fin = "M29 45 C15 50 8 65 10 78 Q11 83 15 80 Q25 73 35 72Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="rotate(11 50 50)">
        <path d="M37 71 Q37 85 48 95 Q50 97 52 95 Q63 85 63 71Z" fill="#ff923e" {...stroke} />
        <path d="M43 74 Q43 82 50 89 Q57 82 57 74Z" fill="#ffed79" />
        <path d={fin} fill="#ff5e60" {...stroke} />
        <path d={fin} transform="translate(100 0) scale(-1 1)" fill="#ff5e60" {...stroke} />

        <path d={hull} fill="#fffdf8" />
        <path d="M67 21 C76 42 71 67 64 69 Q51 73 27 69 Q28 73 33 74 Q50 77 67 74 Q73 73 74 68 C79 54 78 36 71 23Z" fill="#d3e7f6" />
        <path d="M29 23 C33 15 39 9 46 5 Q50 3 54 5 C61 9 67 15 71 23 Q50 18 29 23Z" fill="#ff5e60" />
        <path d="M29 23 Q50 18 71 23" fill="none" {...stroke} />
        <path d={hull} fill="none" {...stroke} />
        <Shine x={44} y={13.5} rx={2} ry={4.4} rot={52} />

        <circle cx={50} cy={35} r={10} fill="#8edfff" {...stroke} />
        <Shine x={47} y={32} rx={2.1} ry={4} rot={42} />
        <Face x={50} y={55} s={0.86} mood={mood} look={look} />
      </g>
    </Svg>
  );
}
