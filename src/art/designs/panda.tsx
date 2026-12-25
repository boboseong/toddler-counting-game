import { type CritterSpec } from "../Critter";
import { BLUSH, stroke } from "../palette";

const charcoal = "#403b40";
const ivory = "#fffdf7";
const ear = (
  <g>
    <circle cx="24" cy="21" r="12.5" fill={charcoal} {...stroke} />
    <path d="M16.8 19 Q18.5 13.8 24 13.8" fill="none" stroke="#70696e" strokeWidth="3" strokeLinecap="round" />
  </g>
);

const patch = (
  <g>
    <path
      d="M38 32.5 C43.5 32.5 46.2 37.7 45 43 C43.6 49.4 37.9 54.2 32 54.2 C26.6 54.2 23.7 50 24.9 44.2 C26.2 38.2 31.8 32.5 38 32.5 Z"
      fill={charcoal}
    />
    <ellipse cx="36.5" cy="43" rx="6.4" ry="6.9" fill="#fff" />
    <ellipse cx="26.8" cy="57.4" rx="5" ry="3" fill={BLUSH} opacity=".64" />
  </g>
);

export const spec: CritterSpec = {
  fur: ivory,
  light: ivory,
  limbs: charcoal,
  body: "#ece3da",
  belly: (
    <path
      d="M29.5 76 C32 69 41 65 50 65 C59 65 68 69 70.5 76 Q71 82 65 80 C56 76 44 76 35 80 Q29 82 29.5 76 Z"
      fill={charcoal}
    />
  ),
  ears: "none",
  earColor: charcoal,
  crown: (
    <>
      {ear}
      <g transform="translate(100 0) scale(-1 1)">{ear}</g>
    </>
  ),
  head: (
    <>
      <path
        d="M50 14 C67 14 76 23 80 36 C82 42 84 45.5 84 50.5 C84 65.5 68 72.5 50 72.5 C32 72.5 16 65.5 16 50.5 C16 45.5 18 42 20 36 C24 23 33 14 50 14 Z"
        fill="#ece3da"
        {...stroke}
      />
      <path
        d="M50 15.6 C65 15.6 74 23 78.4 36.5 C80.2 42.2 82 45.8 82 49 C82 60.5 67 67.5 50 67.5 C33 67.5 18 60.5 18 49 C18 45.8 19.8 42.2 21.6 36.5 C26 23 35 15.6 50 15.6 Z"
        fill={ivory}
      />
    </>
  ),
  faceY: 43,
  faceS: 1,
  eyeGap: 13.5,
  mouthDy: 5,
  cheeks: false,
  nose: "none",
  marks: (
    <>
      {patch}
      <g transform="translate(100 0) scale(-1 1)">{patch}</g>
      <path
        d="M45.8 49.6 C45.8 47 54.2 47 54.2 49.6 C54.2 51.2 51.6 52.6 50 52.6 C48.4 52.6 45.8 51.2 45.8 49.6 Z"
        fill={charcoal}
      />
      <ellipse cx="48.6" cy="49.3" rx="1.4" ry=".7" fill="#938a8d" />
    </>
  ),
};
