import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const outline = `M43 10
  C46 3 54 3 57 10 L66 29 Q67 31 70 31.5
  L89 34 C97 35 99 43 93 49 L79 62 Q77 64 77.5 67
  L81 85 C82.5 93 76 97 69 93 L53 84 Q50 82.5 47 84
  L31 93 C24 97 17.5 93 19 85 L22.5 67 Q23 64 21 62
  L7 49 C1 43 3 35 11 34 L30 31.5 Q33 31 34 29 Z`;

export default function Design({ mood = "happy", look }: ArtProps) {
  return (
    <Svg>
      <path d={outline} fill="#ffa520" />
      <path d="M7 49 C1 43 3 35 11 34 L30 31.5 Q33 31 34 29 L43 10 C46 3 54 3 57 10 L50 54 Z" fill="#fff0a1" />
      <path d="M57 10 L66 29 Q67 31 70 31.5 L89 34 C97 35 99 43 93 49 L50 54 Z" fill="#ffe37c" />
      <path d="M93 49 L79 62 Q77 64 77.5 67 L50 54 L53 84 Q50 82.5 47 84 L31 93 C24 97 17.5 93 19 85 L50 54 Z" fill="#ee8619" />
      <path d={outline} transform="translate(9 9.72) scale(.82)" fill="#ffcb35" />
      <path d="M42.5 32 Q46 23 49 20" fill="none" stroke="#fff8cf" strokeWidth={4.5} strokeLinecap="round" />
      <path d={outline} fill="none" {...stroke} />
      <Face x={50} y={51} s={0.95} mood={mood} look={look} />
    </Svg>
  );
}
