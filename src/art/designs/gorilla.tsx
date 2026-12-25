import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#61596e";

export const spec: CritterSpec = {
  fur,
  light: "#cdc4d5",
  feet: "#9b90a6",
  ears: "none",
  nose: "none",
  faceY: 41,
  faceS: 0.98,
  eyeGap: 13.5,
  mouthDy: 7,
  crown: (
    <g>
      {[18.5, 81.5].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="40" rx="9" ry="10" fill="#8d8199" {...stroke} />
          <ellipse cx={x < 50 ? 17 : 83} cy="40" rx="4.5" ry="5.5" fill="#e7b7b8" />
        </g>
      ))}
    </g>
  ),
  head: (
    <g>
      <path
        d="M50 8 C35 8 28 16 25 27 C20 32 17 38 17 47 C17 64 31 73 50 73 C69 73 83 64 83 47 C83 38 80 32 75 27 C72 16 65 8 50 8Z"
        fill={fur}
        {...stroke}
      />
      <path
        d="M28 27 C32 16 39 11 50 11 C61 11 68 16 72 27 Q63 19 50 23 Q37 19 28 27Z"
        fill="#80778f"
      />
      <path d="M36 20 Q40 16 46 15" fill="none" stroke="#c6bdd5" strokeWidth="3.3" strokeLinecap="round" />
    </g>
  ),
  marks: (
    <g>
      <path
        d="M50 30 C35 24 24 30 24 44 C24 58 36 64 50 64 C64 64 76 58 76 44 C76 30 65 24 50 30Z"
        fill="#d4cadb"
      />
      <path
        d="M50 44 C37 44 31 51 31 58 C31 65 39 69 50 69 C61 69 69 65 69 58 C69 51 63 44 50 44Z"
        fill="#f3dfd4"
      />
      <path
        d="M40 48 Q42 42 50 42 Q58 42 60 48 C62 54 54 52 50 52 C46 52 38 54 40 48Z"
        fill="#97899f"
      />
      <g fill={INK}>
        <ellipse cx="45.7" cy="48.4" rx="2.25" ry="3" transform="rotate(33 45.7 48.4)" />
        <ellipse cx="54.3" cy="48.4" rx="2.25" ry="3" transform="rotate(-33 54.3 48.4)" />
      </g>
    </g>
  ),
};
