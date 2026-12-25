import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const milk = "#fffdf6";
const spot = "#51454a";
const head = "M50 14 C31 14 21 25 20 44 C18 64 30 74 50 74 C70 74 82 64 80 44 C79 25 69 14 50 14Z";

function EarAndHorn() {
  return (
    <g>
      <path d="M29 31 C23 23 13 20 6 24 C2 27 9 38 17 39 Q26 41 31 34Z" fill={spot} {...stroke} />
      <path d="M10 27 C17 26 23 30 26 35 C19 38 13 34 10 27Z" fill="#ffadad" />
      <path d="M31 23 Q24 19 24 9 Q25 4 29 8 Q33 14 41 16 L37 23Z" fill="#ffcf78" {...stroke} />
    </g>
  );
}

export const spec: CritterSpec = {
  fur: milk,
  light: "#ffb2b4",
  ears: "none",
  nose: "none",
  feet: spot,
  bellyColor: "none",
  belly: <path d="M31 73 Q42 69 46 78 C49 85 40 83 40 92 Q28 88 31 73Z" fill={spot} />,
  crown: (
    <>
      <EarAndHorn />
      <g transform="translate(100 0) scale(-1 1)"><EarAndHorn /></g>
    </>
  ),
  head: (
    <>
      <path d={head} fill={milk} />
      <path d="M50 14 C31 14 21 25 20 44 C31 43 24 29 35 28 C47 28 39 20 50 14Z" fill={spot} />
      <path d="M28 28 Q31 23 36 22" fill="none" stroke="#83747a" strokeWidth={3} strokeLinecap="round" />
      <path d="M80 44 C79 25 69 14 50 14 C67 18 75 29 74 44 Q74 63 50 74 C70 74 82 64 80 44Z" fill="#f2e8dc" />
      <path d={head} fill="none" {...stroke} />
    </>
  ),
  marks: (
    <g>
      <path d="M50 47 C36 47 29 51 29 59 C29 67 38 71 50 71 C62 71 71 67 71 59 C71 51 64 47 50 47Z" fill="#ffb2b4" />
      <path d="M44 50 Q50 49 56 50" fill="none" stroke="#ffdcda" strokeWidth={2.5} strokeLinecap="round" />
      <g fill={INK}>
        <ellipse cx="39" cy="55" rx="2.4" ry="3" transform="rotate(-30 39 55)" />
        <ellipse cx="61" cy="55" rx="2.4" ry="3" transform="rotate(30 61 55)" />
      </g>
    </g>
  ),
  faceY: 40.5,
  eyeGap: 13.5,
  mouthDy: 10,
};
