import { Svg } from "../Svg";
import { BLUSH, stroke } from "../palette";
import type { ArtProps } from "../types";

const lowerRim = "M10 50 C10 75 30 95 55 95 C69 95 82 89 90 78";
const crescent = `${lowerRim}
  C92.4 74.7 90 71.4 86 72.5
  C71 76.5 58 71 53 60.5
  Q51.5 57 54 56
  C60 53.8 59 48.8 54 47
  C50 45.6 48.5 44 48.5 40
  C48.5 29 54 19 64 12.5
  C68 10 67 6.5 63 5.8
  C35 1 10 22 10 50 Z`;

export default function Design(_props: ArtProps) {
  return (
    <Svg>
      <path d={crescent} fill="#ffe98f" />
      <path d={`${lowerRim} C62 92 22 83 10 50 Z`} fill="#ffbf55" />
      <path d={crescent} fill="none" {...stroke} />
      <path d="M23 32 Q29 20 43 16" fill="none" stroke="#fff9d5" strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={26.5} cy={56} rx={7} ry={4.5} fill={BLUSH} opacity={0.8} />
      <path d="M26 43 C29 49 37 50 41 45 M37 60 Q41 65 47 61" fill="none" {...stroke} />
    </Svg>
  );
}
