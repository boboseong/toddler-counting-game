import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const leaf = "M21 72 C8 53 15 31 33 21 C49 12 65 18 82 9 Q88 6 89 13 C94 46 83 69 65 79 C53 86 37 86 26 79 Q21 88 14 91 C9 93 6 86 11 83 Q18 79 21 72 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={leaf} fill="#66bd59" />
      <path
        d="M21 72 C8 53 15 31 33 21 C49 12 65 18 82 9 Q88 6 89 13 Q85 16 84 21 C75 63 48 71 23 76 Z"
        fill="#a5df68"
      />
      <g fill="none" stroke="#e6fb9e" strokeLinecap="round">
        <path d="M23 76 C48 71 75 63 84 21" strokeWidth={3.5} />
        <path d="M38 72.4 Q30 68 25 60 M45.5 70 Q55 74 65 69 M71.6 50.5 Q79 48 83 42" strokeWidth={2.8} />
      </g>
      <path d="M25 38 Q30 28 43 25" fill="none" stroke="#edffbf" strokeWidth={5} strokeLinecap="round" />
      <path d={leaf} fill="none" {...stroke} />
      <Face x={45} y={44} s={0.86} mood={mood} look={look} />
    </Svg>
  );
}
