import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const fruit = "M49 20 C28 17 9 33 9 56 C9 78 26 93 50 93 C74 93 91 78 91 56 C91 33 72 17 49 20 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={fruit} fill="#ff8a25" />
      <path d="M49 20 C28 17 9 33 9 56 C23 97 83 86 83 51 C83 33 69 20 49 20 Z" fill="#ffab32" />
      <path d={fruit} fill="none" {...stroke} />
      <path d="M48 20 Q47 15 43 11" fill="none" {...stroke} />
      <path d="M49 22 C52 8 66 3 81 7 C77 21 65 28 49 22 Z" fill="#72c857" {...stroke} />
      <path d="M54 20 Q62 10 75 10 Q65 13 54 20" fill="#c5ee77" />
      <Shine x={28} y={36} rx={4.1} ry={8} rot={45} />
      <g fill="#e87a1e">
        <circle cx="69" cy="36" r="2.1" />
        <circle cx="76" cy="40" r="1.6" />
        <circle cx="69" cy="43" r="1.4" />
        <circle cx="25" cy="72" r="1.8" />
        <circle cx="31" cy="76" r="1.4" />
      </g>
      <Face x={50} y={55} s={1} mood={mood} look={look} />
    </Svg>
  );
}
