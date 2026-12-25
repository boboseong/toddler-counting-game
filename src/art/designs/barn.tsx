import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M13 41 23 23 50 11 77 23 87 41V86Q87 94 79 94H21Q13 94 13 86Z" fill="#ff7960" />
      <path
        d="M13 63Q34 70 64 64Q80 61 87 49V86Q87 94 79 94H21Q13 94 13 86Z"
        fill="#ee5548"
      />
      <path d="M13 41V86Q13 94 21 94H79Q87 94 87 86V41" fill="none" {...stroke} />
      <path d="M22 66V85M78 66V85" stroke="#d8443e" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M6 40 16 21Q18 17 23 15L44 6Q50 3.5 56 6L77 15Q82 17 84 21L94 40
           C98 48 87 52 83 45L74 27 50 16 26 27 17 45C13 52 2 48 6 40Z"
        fill="#bd4244"
        {...stroke}
      />
      <path
        d="M14 35 20 23Q21.5 20 25 19L44 11"
        fill="none"
        stroke="#ff9080"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <circle cx="50" cy="28" r="7.4" fill="#fff5d9" />
      <circle cx="50" cy="28" r="4.5" fill="#ffc44e" />
      <path d="M31 94V69Q31 65 35 65H65Q69 65 69 69V94Z" fill="#fff5d9" />
      <rect x="36" y="70" width="28" height="24" rx="1.5" fill="#c84039" />
      <path d="M36 70 64 93M64 70 36 93" stroke="#fff5d9" strokeWidth="4.8" />
      <path d="M31 94V69Q31 65 35 65H65Q69 65 69 69V94Z" fill="none" {...stroke} />
      <ellipse cx="29" cy="51" rx="5" ry="3" fill="#ffb196" />
      <ellipse cx="71" cy="51" rx="5" ry="3" fill="#ffb196" />
      <Face x={50} y={43} s={0.96} eyeGap={14.5} mood={mood} look={look} cheeks={false} />
    </Svg>
  );
}
