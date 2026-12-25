import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const gold = "#ffcf62";
const cream = "#fff2ce";
const amber = "#ec7633";
const lowerMane = `C98 52 91 65 80 65 C79 75 68 79 60 74
  C56 81 44 81 40 74 C32 79 21 75 20 65 C9 65 2 52 10 43 Z`;
const mane = `M10 43 C2 35 5 23 15 19 C16 10 26 5 34 10
  C39 4 51 1 59 5 Q61 6 58 9 C70 4 83 9 85 19 C95 23 98 35 90 43 ${lowerMane}`;

export const spec: CritterSpec = {
  fur: gold,
  light: cream,
  ears: "none",
  nose: "none",
  faceY: 43,
  mouthDy: 4,
  // 갈기의 아랫부분도 두 팔 뒤에 두어 기뻐서 든 손이 보인다.
  back: (
    <g>
      <path d={mane} fill="#ff9741" />
      <path d={`M10 43 C23 57 77 57 90 43 ${lowerMane}`} fill={amber} />
      <path d={mane} fill="none" {...stroke} />
      <path d="M39 14 Q43 10 49 10 M12 33 Q12 29 15 26" fill="none" stroke="#ffcb77" strokeWidth={3} strokeLinecap="round" />
    </g>
  ),
  belly: (
    <g fill={amber}>
      <path d="M33 56 H67 Q73 64 73 73 H27 Q27 64 33 56 Z" />
      <path d="M27 73 Q34 77 40 74 C44 81 56 81 60 74 Q66 77 73 73" {...stroke} />
    </g>
  ),
  head: (
    <path
      d="M35 26 C32 17 23 16 20 23 C17 29 20 34 24 36
         C22 40 21 44 21 48 C21 62 34 70 50 70
         C66 70 79 62 79 48 C79 44 78 40 76 36
         C80 34 83 29 80 23 C77 16 68 17 65 26
         Q61 23 55 22 C57 26 53 30 48 30 Q50 25 46 22 Q39 23 35 26 Z"
      fill={gold}
      {...stroke}
    />
  ),
  marks: (
    <g>
      <g fill="#d87b45">
        <circle cx="27" cy="27" r="4.1" />
        <circle cx="73" cy="27" r="4.1" />
      </g>
      <path
        d="M50 49 C42 45 35 50 35 56 C35 63 42 67 50 67
           C58 67 65 63 65 56 C65 50 58 45 50 49 Z"
        fill={cream}
      />
      <path d="M45 49 C44 45 56 45 55 49 Q52 52.5 50 52.5 Q48 52.5 45 49 Z" fill="#713d29" />
    </g>
  ),
};
