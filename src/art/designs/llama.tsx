import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const wool = "#fff5df";
const fur = "#f3d6a9";

const ear = (
  <g>
    <path d="M27 35C17 29 13 12 25 4C28 2 31 3 31 7C31 15 38 18 40 26Z" fill={fur} {...stroke} />
    <path d="M29 29C22 26 20 16 26 10C26 17 31 20 34 25Z" fill="#ed997b" />
  </g>
);

export const spec: CritterSpec = {
  fur,
  light: wool,
  ears: "none",
  nose: "none",
  faceY: 43,
  eyeGap: 13,
  mouthDy: 7,
  feet: "#c2855f",
  crown: (
    <>
      {ear}
      <g transform="translate(100 0) scale(-1 1)">{ear}</g>
    </>
  ),
  head: (
    <path
      d="M40 20C44 10 58 12 60 20C69 18 76 24 75 31C81 33 83 40 80 45
         C85 51 81 61 73 62C69 69 59 72 50 72C41 72 31 69 27 62
         C19 61 15 51 20 45C17 40 19 33 25 31C24 24 31 18 40 20Z"
      fill={wool}
      {...stroke}
    />
  ),
  marks: (
    <>
      <path
        d="M37 28Q43 34 51 27Q57 33 64 29C73 33 77 43 75 52
           C73 62 62 69 50 69C38 69 27 62 25 52C23 43 27 33 37 28Z"
        fill={fur}
      />
      <path d="M45 21Q48 17 53 19" fill="none" stroke="white" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M50 44C60 44 65 53 65 59C65 66 57 69 50 69C43 69 35 66 35 59C35 53 40 44 50 44Z" fill="#fffaf0" />
      <path d="M44 50Q46 49 48 52M56 50Q54 49 52 52" fill="none" stroke="#895742" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  belly: (
    <g>
      <path d="M31 69H69L65 84Q50 94 35 84Z" fill="#ff799a" />
      <path d="M32 72Q50 81 68 72L67 77Q50 86 33 77Z" fill="#ffdb66" />
      <path d="M34 80Q50 89 66 80L65 84Q50 94 35 84Z" fill="#65cacc" />
    </g>
  ),
};
