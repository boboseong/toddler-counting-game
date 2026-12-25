import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const pink = "#ffb5bf";

const ear = (
  <g>
    <path
      d="M23 35 Q17 33 14 26 C9 28 6 24 9 18 C16 4 29 3 42 23Z"
      fill={pink}
      {...stroke}
    />
    <path d="M16 26 Q22 22 23 14 Q30 14 36 23 L23 32 Q19 31 16 26Z" fill="#f77e93" />
    <path d="M14 26 Q19 24 22 16" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M13 18 Q16 13 21 12" fill="none" stroke="#ffd4d6" strokeWidth="2.8" strokeLinecap="round" />
  </g>
);

export const spec: CritterSpec = {
  fur: pink,
  light: "#ffe7e4",
  ears: "none",
  nose: "none",
  faceS: 1,
  faceY: 37.5,
  eyeGap: 15,
  mouthDy: 13.5,
  mouthScale: [1.05, 0.8],
  back: (
    <path
      d="M67 83 C74 92 90 90 90 79 C90 71 81 71 81 77 C81 85 96 83 96 70"
      fill="none"
      {...stroke}
    />
  ),
  crown: (
    <>
      {ear}
      <g transform="translate(100 0) scale(-1 1) rotate(-7 30 25)">{ear}</g>
    </>
  ),
  head: (
    <>
      <path
        d="M50 14 C68 14 77 23 81 38 C83 44 85 46 85 52 C85 66 69 73 50 73 C31 73 15 66 15 52 C15 46 17 44 19 38 C23 23 32 14 50 14Z"
        fill={pink}
        {...stroke}
      />
      <path
        d="M50 16 C66 16 75 24 79 38 C81 44 82 46 82 50 C82 62 67 68 50 68 C33 68 17 62 17 51 C17 46 19 44 21 38 C25 24 34 16 50 16Z"
        fill="#ffced0"
      />
      <path d="M31 28 Q35 23 42 22" stroke="#fff3ec" strokeWidth="4" strokeLinecap="round" fill="none" />
    </>
  ),
  marks: (
    <g>
      <path
        d="M50 42 C57 42 62 45 62 49 C62 53.5 56 54.5 50 54.5 C44 54.5 38 53.5 38 49 C38 45 43 42 50 42Z"
        fill="#ff8c9f"
        stroke="#bd5267"
        strokeWidth="2.2"
      />
      <path d="M45 44.8 Q48 43.7 51 44" stroke="#ffc7c9" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <ellipse cx="45.8" cy="48.5" rx="2.1" ry="3" fill={INK} />
      <ellipse cx="54.2" cy="48.5" rx="2.1" ry="3" fill={INK} />
    </g>
  ),
};
