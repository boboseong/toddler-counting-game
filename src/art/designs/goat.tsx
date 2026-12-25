import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const cream = "#fffaf0";
const oat = "#f2e5d2";

function HornAndEar() {
  return (
    <g>
      <path d="M43 22 C41 9 32 9 29 4 Q25 1 25 7 C25 16 30 18 31 27 Z" fill="#d7a46b" {...stroke} />
      <path d="M29 10 Q31 13 35 14" fill="none" stroke="#ffdc9d" strokeWidth="2.7" strokeLinecap="round" />
      <path d="M33 29 C18 23 6 31 4 43 C3 50 18 52 29 41 Z" fill={oat} {...stroke} />
      <path d="M27 33 Q15 31 10 42 C12 46 20 44 25 39 Z" fill="#f7afa4" />
    </g>
  );
}

export const spec: CritterSpec = {
  fur: oat,
  light: cream,
  feet: "#a87b59",
  ears: "none",
  nose: "none",
  faceY: 43,
  eyeGap: 12.6,
  mouthDy: 6.5,
  crown: (
    <>
      <HornAndEar />
      <g transform="translate(100 0) scale(-1 1)">
        <HornAndEar />
      </g>
    </>
  ),
  head: (
    <path
      d="M39 17 C43 11 48 10 51 10 C54 10 54 12 53 14
         C70 14 80 28 80 44 C80 58 70 67 59 70
         C58 76 55 82 49 84 Q46 85 47 81 Q42 79 41 70
         C30 67 20 58 20 44 C20 30 27 20 39 17 Z"
      fill={cream}
      {...stroke}
    />
  ),
  marks: (
    <>
      <path d="M23 44 C23 32 30 21 40 20 C47 19 43 31 38 34 Q31 37 23 44 Z" fill={oat} />
      <path d="M77 44 C77 32 70 21 60 20 C53 19 57 31 62 34 Q69 37 77 44 Z" fill={oat} />
      <path d="M30 30 Q33 25 38 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <path d="M35 59 C35 52 43 48 50 48 C57 48 65 52 65 59 C65 72 35 72 35 59 Z" fill="#ffdac6" />
      <path d="M45 51 C45 48 55 48 55 51 Q55 53 50 55 Q45 53 45 51 Z" fill="#99604d" />
    </>
  ),
};
