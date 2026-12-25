import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const red = "#ff4c55";
const body = "M5 62V37Q5 21 21 21H57C73 21 79 30 85 44C86 47 96 47 96 59V64Q96 74 86 74H16Q5 74 5 62Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M39 21V18Q39 9 48 9H52Q61 9 61 18V22" fill={red} {...stroke} />
      <path d="M44 16Q45 13 49 13" fill="none" stroke="#ffdad3" strokeWidth={2.6} strokeLinecap="round" />

      <path d={body} fill="#fffdfa" />
      <path d="M5 62H96V64Q96 74 86 74H16Q5 74 5 62Z" fill="#d6e5ef" />
      <path d="M5 57H96V64Q95 65 92 65H9Q6 65 5 63Z" fill={red} />
      <path d="M23 32V49M14.5 40.5H31.5" stroke={red} strokeWidth={9} strokeLinecap="round" />

      <path d="M40.5 35Q40.5 27 49 27H58C70 27 75 34 80 45Q83 53 74 53H49Q40.5 53 40.5 45Z" fill="#afe6fa" stroke="#568fa9" strokeWidth={2.4} />
      <Face x={59.5} y={38.5} s={0.66} mood={mood} look={look} />

      <path d="M96 54H89A4.5 4.5 0 0 0 89 63H96" fill="#ffe378" stroke="#e68a30" strokeWidth={2.4} />
      <path d={body} fill="none" {...stroke} />
      {[24, 74].map(x => (
        <g key={x}>
          <circle cx={x} cy={75} r={12} fill="#51516b" {...stroke} />
          <circle cx={x} cy={75} r={5.5} fill="#d6e5ef" />
          <circle cx={x - 1.5} cy={73.5} r={2} fill="white" />
        </g>
      ))}
    </Svg>
  );
}
