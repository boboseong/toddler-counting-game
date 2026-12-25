import { type CritterSpec } from "../Critter";
import { BLUSH, INK, stroke } from "../palette";

const fur = "#bf9a77";
const cream = "#fff0d6";

export const spec: CritterSpec = {
  fur,
  light: cream,
  ears: "none",
  nose: "none",
  cheeks: false,
  faceY: 41,
  eyeGap: 14,
  mouthDy: 5.5,
  mouthScale: [1.25, 1],
  head: (
    <g>
      <path
        d="M16.5 45 C16.5 30 26 19 40 16
           Q43 11 51 10 C54 10 54 12 52 15
           Q63 11 66 19 C77 24 83.5 33 83.5 45
           C83.5 63 69 73 50 73 S16.5 63 16.5 45Z"
        fill={fur}
        {...stroke}
      />
      <path d="M26 31 Q29 26 35 24" fill="none" stroke="#f4d5ab" strokeWidth="3.4" strokeLinecap="round" />
    </g>
  ),
  marks: (
    <g>
      <path
        d="M50 30 C36 22 22 32 22 46
           C22 59 35 68 50 68 S78 59 78 46 C78 32 64 22 50 30Z"
        fill={cream}
      />
      {[false, true].map((mirror) => (
        <g key={String(mirror)} transform={mirror ? "translate(100 0) scale(-1 1)" : undefined}>
          <path
            d="M21.9 46 C25 40 30 34 35.5 32.8
               C45 31 49 43 41 47.5 C35 50 30 51 27.5 59.5
               C24 55.8 21.9 51.2 21.9 46Z"
            fill="#a77450"
          />
          <ellipse cx="34.5" cy="56" rx="4.7" ry="3.1" fill={BLUSH} opacity=".62" />
        </g>
      ))}
      <path d="M44.5 45.5 C44.5 41.5 55.5 41.5 55.5 45.5 C55.5 51.5 44.5 51.5 44.5 45.5Z" fill={INK} />
      <ellipse cx="48" cy="45.2" rx="1.7" ry="1" fill="#fff" opacity=".6" />
    </g>
  ),
};
