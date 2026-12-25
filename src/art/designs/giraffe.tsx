import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const gold = "#ffcf56";
const cream = "#fff0c4";
const chestnut = "#b96531";
const horn = "M36 24 L33 14 A6.2 6.2 0 1 1 40 12 L44 22";
const head = "M50 17 C30 17 20 28 20 43 C20 61 31 73 50 73 C69 73 80 61 80 43 C80 28 70 17 50 17Z";

function EarAndHorn() {
  return (
    <g>
      <path d="M32 33 C28 18 17 14 7 15 Q4 15 5 19 C7 32 18 38 32 33Z" fill={gold} {...stroke} />
      <path d="M27 31 Q17 32 11 21 Q22 21 27 31Z" fill="#ef9360" />
      <path d={horn} fill={gold} />
      <circle cx="35.1" cy="8.2" r="6.2" fill={chestnut} />
      <path d={horn} fill="none" {...stroke} />
      <ellipse cx="33.6" cy="6.6" rx="1.8" ry="1.2" fill="#ffca90" />
    </g>
  );
}

export const spec: CritterSpec = {
  fur: gold,
  light: cream,
  feet: "#bd7842",
  ears: "none",
  nose: "none",
  faceY: 41,
  faceS: 1,
  eyeGap: 13,
  mouthDy: 8.5,
  crown: (
    <g>
      <EarAndHorn />
      <g transform="translate(100 0) scale(-1 1)"><EarAndHorn /></g>
    </g>
  ),
  head: (
    <g>
      <path d={head} fill={gold} />
      <g fill={chestnut}>
        <path d="M50 17 Q54 17 57 17.6 L55 25 Q54 28 51 29 L46 30 Q43 30 42 27 L39 18.2 Q44 17 50 17Z" />
        <path d="M20 43 Q20 36 23 30 L29 32 Q32 33 31 36 L29 41 Q28 44 25 44Z" />
        <path d="M74 26 Q79 32 80 40 L73 39 Q70 38 70 35 L70 31 Q70 29 74 26Z" />
      </g>
      <path d="M29 57 C31 48 41 46 50 46 C59 46 69 48 71 57 C73 66 60 73 50 73 C40 73 27 66 29 57Z" fill={cream} />
      <path d={head} fill="none" {...stroke} />
    </g>
  ),
  marks: (
    <g>
      <path d="M31.5 27.5 Q33 25.5 36 24.5" stroke="#fff0a5" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <g fill="#905128">
        <ellipse cx="42.5" cy="53" rx="1.8" ry="2.5" transform="rotate(-32 42.5 53)" />
        <ellipse cx="57.5" cy="53" rx="1.8" ry="2.5" transform="rotate(32 57.5 53)" />
      </g>
    </g>
  ),
  belly: (
    <g fill={chestnut}>
      <path d="M31 73 Q33 70 38 69 L41 74 Q42 76 39 79 L34 81Z" />
      <path d="M67 75 Q61 75 60 79 L61 83 Q62 86 67 85 L69 78Z" />
    </g>
  ),
};
