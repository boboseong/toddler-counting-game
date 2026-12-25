import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const coat = "#db9154";
const mane = "#79442e";
const cream = "#ffe4bc";

export const spec: CritterSpec = {
  fur: coat,
  light: cream,
  feet: mane,
  ears: "none",
  nose: "none",
  faceY: 40,
  eyeGap: 13.5,
  mouthDy: 11,
  back: (
    <g>
      <path d="M64 80 C78 65 84 81 91 70 C95 84 84 93 67 86 Z" fill={mane} {...stroke} />
      <path d="M74 79 Q84 79 88 77 Q83 83 74 82 Z" fill="#ad6740" />
    </g>
  ),
  crown: (
    <g>
      <path
        d="M45 17 C26 12 12 29 14 47 Q14 51 10 55 Q13 59 19 59 Q21 67 33 67 L44 50 Z"
        fill={mane} {...stroke}
      />
      <path d="M26 30 C18 39 21 49 16 53 Q25 51 26 30" fill="#ad6740" />
      {[false, true].map(right => (
        <g key={String(right)} transform={right ? "translate(100 0) scale(-1 1)" : undefined}>
          <path d="M26 30 C19 25 18 4 23 4 C29 4 40 14 39 23 Z" fill={coat} {...stroke} />
          <path d="M28 25 C25 21 24 11 25 11 C28 11 34 18 34 22 Z" fill="#a25439" />
        </g>
      ))}
    </g>
  ),
  head: (
    <path
      d="M50 15 C29 15 18 27 22 47 C24 56 29 73 50 73 C71 73 76 56 78 47 C82 27 71 15 50 15 Z"
      fill={coat} {...stroke}
    />
  ),
  marks: (
    <g>
      <path d="M45 21 Q50 17 58 21 C52 35 54 43 58 51 H42 C46 43 48 35 45 21" fill="#fff6de" />
      <path d="M50 47 C24 47 25 71.4 50 71.4 C75 71.4 76 47 50 47 Z" fill={cream} />
      <g fill={INK}>
        <ellipse cx="41.5" cy="54.5" rx="2.1" ry="2.7" transform="rotate(26 41.5 54.5)" />
        <ellipse cx="58.5" cy="54.5" rx="2.1" ry="2.7" transform="rotate(-26 58.5 54.5)" />
      </g>
      <path
        d="M66 19 C59 3 43 7 36 16 Q32 21 28 22 Q34 29 48 23 Q48 26 46 28 Q54 28 57 21 Q60 24 66 19 Z"
        fill={mane} {...stroke}
      />
      <path d="M38 21 Q45 12 53 14 Q46 21 38 21" fill="#bd764c" />
    </g>
  ),
};
