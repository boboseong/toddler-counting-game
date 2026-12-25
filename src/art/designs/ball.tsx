import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const angles = [0, 120, 240];

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <circle cx="50" cy="50" r="42" fill="#fffdf8" />
      <g fill="none" stroke="#8f8380" strokeWidth={2.1} strokeLinecap="round">
        {angles.map((angle) => (
          <path
            key={angle} transform={`rotate(${angle} 50 50)`}
            d="M50 8 V14 M36 18 Q29 20 23.7 25.6 M64 18 Q71 20 76.3 25.6 M62 31 Q69 39 72.5 50"
          />
        ))}
      </g>
      <g fill="#49414b" stroke="#49414b" strokeWidth={2.8} strokeLinejoin="round">
        {angles.map((angle) => (
          <g key={angle} transform={`rotate(${angle} 50 50)`}>
            <path d="M50 13.5 Q58 14.5 64 18 L62 31 Q50 29.5 38 31 L36 18 Q42 14.5 50 13.5 Z" />
            <path d="M38 10.2 L42 15 Q50 14 58 15 L62 10.2 Q50 6.6 38 10.2 Z" transform="rotate(60 50 50)" />
          </g>
        ))}
      </g>
      <path d="M89 34.4 A42 42 0 0 1 13.6 71 Q38 89 65 75 Q87 62 89 34.4 Z" fill="#5776a8" opacity={0.17} />
      <path d="M41 20 Q44 18.5 48 18" fill="none" stroke="white" strokeWidth={3} opacity={0.47} strokeLinecap="round" />
      <circle cx="50" cy="50" r="42" fill="none" {...stroke} />
      <Face x={50} y={47} s={0.7} mood={mood} look={look} />
    </Svg>
  );
}
