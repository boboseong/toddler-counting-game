import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#fa8036";
const cream = "#fff6e6";
const chin = `Q91 48 82 54
  Q85 56 82 59 C77 64 70 64 63 68 Q50 76 37 68
  C30 64 23 64 18 59 Q15 56 18 54 Q9 48 14 45`;
const head = `M38 18 Q50 14 62 18
  C67 11 76 6 81 5 Q85 4 85.5 9 C86.5 18 85 26 80 33
  C82 37 81 42 86 45 ${chin} C19 42 18 37 20 33
  C15 26 13.5 18 14.5 9 Q15 4 19 5 C24 6 33 11 38 18 Z`;
const tip = "Q92 59 94 54 Q96 50 97 57";
const tail = `M61 78 C74 78 76 67 86 62 ${tip} C100 80 84 95 61 90 Z`;

function InnerEar() {
  return (
    <g>
      <path d="M23 29 Q19 22 20 13 Q20 11 22 12 Q29 15 33 21 Q27 24 23 29" fill="#95432f" />
      <path d="M23 29 Q22 24 24 19 Q28 20 30 23 Q26 25 23 29" fill="#ffbea0" />
    </g>
  );
}

export const spec: CritterSpec = {
  fur,
  light: cream,
  feet: "#985139",
  ears: "none",
  nose: "none",
  faceY: 42,
  eyeGap: 13,
  mouthDy: 7,
  back: (
    <g>
      <path d={tail} fill={fur} />
      <path d={`M79 68 Q82 64 86 62 ${tip} Q98.5 68 94 77 Q93 72 89 70 L87 74 Q84 69 79 68`} fill={cream} />
      <path d={tail} fill="none" {...stroke} />
    </g>
  ),
  head: (
    <g>
      <path d={head} fill={fur} />
      <InnerEar />
      <g transform="translate(100 0) scale(-1 1)">
        <InnerEar />
      </g>
      <path
        d={`M14 45 C26 35 32 50 50 50 C68 50 74 35 86 45 ${chin} Z`}
        fill={cream}
      />
      <path d={head} fill="none" {...stroke} />
    </g>
  ),
  marks: (
    <g>
      <path d="M33 28 Q37 24 43 23" fill="none" stroke="#ffbc79" strokeWidth="4" strokeLinecap="round" />
      <path d="M45.5 49 C45.5 46 54.5 46 54.5 49 Q54 52 50 52.5 Q46 52 45.5 49" fill={INK} />
    </g>
  ),
};
