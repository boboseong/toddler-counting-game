import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const stripe = "#383647";
const fur = "#fffefd";
const face = "M50 15 C30 15 19 27 19 43 C19 54 24 60 31 65 C37 71 41 74 50 74 C59 74 63 71 69 65 C76 60 81 54 81 43 C81 27 70 15 50 15Z";
const mirror = "translate(100 0) scale(-1 1)";

function Ear() {
  return (
    <g>
      <path d="M34 24 C34 14 20 3 14 7 C8 12 13 30 25 34Z" fill={fur} {...stroke} />
      <path d="M30 25 C29 20 20 11 17 13 C14 16 19 27 25 29Z" fill="#f8b4b3" />
    </g>
  );
}

function Stripes() {
  return (
    <g fill={stripe}>
      <path d="M31 20 Q35 18 39 16 C42 21 42 25 41 26.5 Q40 28.5 38.5 26.5 Q36 23 31 20Z" />
      <path d="M20 32 Q21 28 24 26 C30 29 31.5 35 30 35.5 C28 36 26 32 20 32Z" />
      <path d="M19 39 C25 39 29 42 29 44 Q29 45 27 45 Q23 44 19 46Z" />
    </g>
  );
}

export const spec: CritterSpec = {
  fur,
  light: "#eeedf5",
  feet: stripe,
  ears: "none",
  nose: "none",
  faceY: 41,
  faceS: 1,
  eyeGap: 12.5,
  mouthDy: 9,
  crown: (
    <g>
      <Ear />
      <g transform={mirror}><Ear /></g>
      <path
        d="M35 20 C35 12 40 6 47 5 Q50 4.5 49 9 C56 3 64 3 62 7 Q60 11 60 12 Q67 10 65 15 L63 22Z"
        fill={stripe}
        {...stroke}
      />
      <path d="M51 11.5 Q53.5 8 57 8" fill="none" stroke="#77768c" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ),
  head: (
    <g>
      <path d={face} fill={fur} />
      <path d="M19 44 Q24 60 50 60 Q76 60 81 44 Q80 60 64 68 H36 Q20 60 19 44Z" fill="#e8e6f1" />
      <Stripes />
      <g transform={mirror}><Stripes /></g>
      <path d="M45 15 Q50 14 55 15 C53 21 53 32 50 32 C47 32 47 21 45 15Z" fill={stripe} />
      <path d="M50 47 C38 47 31 52 31 61 C31 69 40 74 50 74 C60 74 69 69 69 61 C69 52 62 47 50 47Z" fill="#c2bdd4" />
      <path d="M31 60 C37 71 63 71 69 60 C69 69 60 74 50 74 C40 74 31 69 31 60Z" fill="#a5a0bb" />
      <path d={face} fill="none" {...stroke} />
    </g>
  ),
  marks: (
    <g fill={stripe}>
      <ellipse cx="42.5" cy="54" rx="1.8" ry="2.5" transform="rotate(-33 42.5 54)" />
      <ellipse cx="57.5" cy="54" rx="1.8" ry="2.5" transform="rotate(33 57.5 54)" />
    </g>
  ),
  belly: (
    <g fill={stripe}>
      <path d="M30.5 72.5 Q35 67.5 39 67 C38 76 49 77 45 79 Q35 80 30.5 72.5Z" />
      <path d="M69.5 72.5 Q65 67.5 61 67 C62 76 51 77 55 79 Q65 80 69.5 72.5Z" />
      <path d="M30 81 Q34 83 41 84 C44 85 39 88 34 88Z" />
      <path d="M70 81 Q66 83 59 84 C56 85 61 88 66 88Z" />
    </g>
  ),
};
