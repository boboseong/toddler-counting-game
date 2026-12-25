import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const fur = "#c9c1dc";
const cream = "#fff9f2";
const pink = "#ffadba";
const chin = "C78 61.5 60.5 73 50 73 C39.5 73 22 61.5 20.3 51Z";
const head = "M20.3 51 C17.5 33 30 16 50 16 C70 16 82.5 33 79.7 51 " + chin;

function Ear() {
  return (
    <g>
      <path
        d="M25 42 C12 43 4 34 4 22 C4 11 12 4 22 4 C35 4 42 14 41 26 C40 35 34 41 25 42Z"
        fill={fur}
        {...stroke}
      />
      <path
        d="M25 36 C16 36 10 30 10 22 C10 15 15 10 22 10 C31 10 36 17 36 26 Q36 36 25 36Z"
        fill={pink}
      />
      <path
        d="M12 29 C7.4 20 12.3 10 22 10 C30 10 36 17 36 26 C32 13 12 9 12 29Z"
        fill="#ee899f"
      />
    </g>
  );
}

export const spec: CritterSpec = {
  fur,
  light: cream,
  feet: "#ffc8c6",
  ears: "none",
  nose: "none",
  eyeGap: 13,
  faceY: 43,
  mouthDy: 5.5,
  back: (
    <path
      d="M63 85 C75 91 90 88 90 80 C90 76 87 75 84 76 C81 77 80 74 83 72.5 C89 69.5 97 73 96 81 C94 95 75 99 63 92Z"
      fill={pink}
      {...stroke}
    />
  ),
  crown: (
    <>
      <Ear />
      <g transform="translate(100 0) scale(-1 1)">
        <Ear />
      </g>
    </>
  ),
  head: (
    <g>
      <path d={head} fill={fur} />
      <path d={"M20.3 51 C29 47 38 52 44 48 Q50 44 56 48 C62 52 71 47 79.7 51 " + chin} fill={cream} />
      <path d={head} fill="none" {...stroke} />
    </g>
  ),
  marks: (
    <g>
      <path d="M32 30 Q36 24 44 23" fill="none" stroke="white" strokeWidth={4} strokeLinecap="round" opacity={0.58} />
      <path d="M45.5 49 C46.3 46.6 53.7 46.6 54.5 49 C55.5 51.5 52 54 50 54 C48 54 44.5 51.5 45.5 49Z" fill="#e86986" />
      <ellipse cx="48.8" cy="49.4" rx="1.5" ry="0.9" fill="#ffdbdf" />
    </g>
  ),
  front: (
    <path
      d="M34 55 Q23 51 10 51.5 M34 58 Q23 58 15 61 M66 55 Q77 51 90 51.5 M66 58 Q77 58 85 61"
      {...stroke}
      strokeWidth={2}
      fill="none"
    />
  ),
};
