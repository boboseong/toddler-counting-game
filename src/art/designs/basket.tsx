import { Face } from "../Face";
import { Svg, Tube } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <Tube d="M14 46 C14 -4 86 -4 86 46" color="#e69b50" w={6} />
      <path d="M20 23 Q27 12 40 9" fill="none" stroke="#ffdf9c" strokeWidth={2.5} strokeLinecap="round" />

      <circle cx="51" cy="39" r="15" fill="#ffcd45" {...stroke} />
      <path d="M45 31 Q47 29 51 29" fill="none" stroke="#fff2ab" strokeWidth={3.6} strokeLinecap="round" />
      <circle cx="71" cy="44" r="13" fill="#ad78d9" {...stroke} />
      <ellipse cx="67" cy="38" rx="3.8" ry="2.3" transform="rotate(-32 67 38)" fill="#e4c0ff" />
      <path d="M30 32 Q28 23 37 21 Q39 30 30 32Z" fill="#88cc58" {...stroke} />
      <path
        d="M30 32 C20 27 13 35 16 46 Q19 56 30 54 Q43 56 45 43 C47 34 38 27 30 32Z"
        fill="#ff6260"
        {...stroke}
      />
      <ellipse cx="23" cy="38" rx="3.8" ry="2.3" transform="rotate(-40 23 38)" fill="#ffbab0" />

      <path
        d="M12 47 Q14 71 20 83 C24 94 34 93 50 93 S76 94 80 83 Q86 71 88 47Z"
        fill="#ec9e51"
        {...stroke}
      />
      <path d="M15 49 Q19 87 32 87 H68 Q81 87 85 49Z" fill="#ffcc80" />
      <path
        d="M14 42 Q50 47 86 42 C95 41 96 52 88 53 Q50 57 12 53 C4 52 5 41 14 42Z"
        fill="#efaa56"
        {...stroke}
      />
      <path d="M13 46 Q36 49 58 48" fill="none" stroke="#ffe3a0" strokeWidth={3} strokeLinecap="round" />
      <path
        d="M25 45 L21 52 M39 46 L35 53 M53 46 L49 53 M67 46 L63 53 M81 45 L77 52"
        fill="none"
        stroke="#c47a39"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Face x={50} y={70} s={0.9} mood={mood} look={look} />
    </Svg>
  );
}
