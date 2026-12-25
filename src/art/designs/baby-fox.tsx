import { Face } from "../Face";
import { INK, stroke } from "../palette";
import { Svg } from "../Svg";
import type { ArtProps } from "../types";

const fur = "#ff913e";
const cream = "#fff7e8";
const tail = "M56 88C67 77 65 58 90 44Q94 42 95 47C103 78 85 97 56 88Z";
const chin = "M6 51C8 65 30 73 44 73C58 73 80 65 82 51";
const head = `${chin}Q82 49 79 48Q77 47 76 43C74 33 62 19 44 19C26 19 14 33 12 43Q11 47 9 48Q6 49 6 51Z`;

function Ear() {
  return (
    <g>
      <path d="M14 44C8 36 5 20 8 10Q9 5 14 7Q29 13 37 29Z" fill={fur} />
      <path d="M9 23Q7 8 12 8Q18 9 24 15Q15 13 9 23Z" fill="#91462f" stroke="none" />
      <path d="M16 38Q12 27 14 18Q23 21 29 30Z" fill="#ffbea6" stroke="none" />
    </g>
  );
}

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g {...stroke}>
        <g data-part="back">
          <path d={tail} fill="#f17b2d" stroke="none" />
          <path
            d="M70 62Q77 51 90 44Q94 42 95 47Q99 62 94 74Q91 68 85 67Q83 67 82 64Q80 60 70 62Z"
            fill={cream}
            stroke="none"
          />
          <path d={tail} fill="none" />
        </g>
        <g data-part="body">
          <path d="M19 69C14 86 27 96 44 96C61 96 74 86 69 69Q44 53 19 69Z" fill="#83cdf7" />
          <path d="M21 69Q37 72 50 79Q40 83 32 91Q19 86 21 69Z" fill="#d3f3ff" stroke="none" />
          <path d="M32 91Q45 79 65 76" fill="none" stroke="#fffaf2" />
        </g>
        <g data-part="arms" fill={fur}>
          <path d="M20 63C12 70 18 84 28 82Q35 80 31 72L28 66Z" />
          <path d="M68 63C76 70 70 84 60 82Q53 80 57 72L60 66Z" />
        </g>
        <g data-part="head">
          <Ear />
          <g transform="translate(88 0) scale(-1 1)"><Ear /></g>
          <path d={head} fill={fur} stroke="none" />
          <path
            d={`${chin}Q82 49 79 48C66 42 56 52 44 55C32 52 22 42 9 48Q6 49 6 51Z`}
            fill={cream}
            stroke="none"
          />
          <path d={head} fill="none" />
          <path d="M18 41Q19 37 23 34" fill="none" stroke="#ffca82" />
          <path d="M39.5 53Q39.5 51 44 51Q48.5 51 48.5 53C48.5 55 45.5 56.5 44 56.5C42.5 56.5 39.5 55 39.5 53Z" fill={INK} stroke="none" />
        </g>
        <g data-part="cap" transform="rotate(8 44 21)">
          <path
            d="M24 30C24 17 33 8 44 8C55 8 64 17 64 30Q64 32 62 31L56 27Q55 26 53 27L47 31Q45 32 43 31L37 27Q35 26 33 27L26 31Q24 32 24 30Z"
            fill={cream}
          />
          <g stroke="none">
            <circle cx="34" cy="21" r="4.2" fill="#8fd16a" />
            <circle cx="45" cy="16" r="4.4" fill="#ff9db8" />
            <circle cx="55" cy="22" r="4" fill="#ffce45" />
          </g>
        </g>
      </g>
      <Face
        x={44} y={49.5} eyeGap={15} eyeScale={1.26} mouthDy={2}
        mouthScale={mood === "hungry" ? [0.94, 0.81] : undefined}
        mood={mood} look={look}
      />
    </Svg>
  );
}
