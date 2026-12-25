import { Face } from "../Face";
import { MOUTH, TONGUE, stroke } from "../palette";
import { Svg } from "../Svg";
import type { ArtProps } from "../types";

function Bill({ mood }: ArtProps) {
  const talking = mood === "talk" || mood === "eating";
  const open = talking || mood === "happy" || mood === "cheer" || mood === "surprised" || mood === "hungry";
  const lower = open ? "C62 60 56 66 50 66 C44 66 38 60 38 55" : "C62 59 56 62 50 62 C44 62 38 59 38 55";
  return (
    <g {...stroke} strokeWidth="2.6">
      <path
        d={`M38 55 C38 51 43 54 46 51 Q50 48 54 51 C57 54 62 51 62 55 ${lower}Z`}
        fill="#ffa32b"
      />
      {open ? (
        <g stroke="none" className={talking ? (mood === "talk" ? "talk" : "chew") : undefined}>
          <path d="M40 55 Q50 57 60 55 C56 66 44 66 40 55Z" fill={MOUTH} />
          <path d="M45.5 61.5 Q50 57 54.5 61.5 Q50 65 45.5 61.5Z" fill={TONGUE} />
        </g>
      ) : (
        <path d="M40 55 Q50 59 60 55" strokeWidth="1.9" fill="none" />
      )}
    </g>
  );
}

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g {...stroke}>
        <g data-part="arms" fill="#ffd54b">
          <path d="M34 62 C19 66 13 52 8 53 C3 54 4 61 9 65 C5 70 14 76 23 74 Q30 73 36 70Z" />
          <path d="M66 62 C81 66 87 52 92 53 C97 54 96 61 91 65 C95 70 86 76 77 74 Q70 73 64 70Z" />
        </g>
        <g data-part="body">
          <path d="M31 61 C20 82 31 94 50 94 C69 94 80 82 69 61Z" fill="#ffd54b" />
          <ellipse cx="50" cy="81" rx="17" ry="11" fill="#fff2bc" stroke="none" />
        </g>
        <g data-part="props">
          <path d="M35 65 Q35 88 50 88 Q65 88 65 65Z" fill="#70c6fc" strokeWidth="2.4" />
          <path d="M50 84 C47 82 42 79 44 76 Q46 73 50 76 Q54 73 56 76 C58 79 53 82 50 84Z" fill="#fff" stroke="none" />
        </g>
        <g data-part="back" fill="#ffa32b" transform="translate(0 1)">
          <path d="M40 89 C39 80 34 75 29 80 C25 76 20 78 21 83 C15 82 14 89 21 93 C28 97 41 98 40 89Z" />
          <path d="M60 89 C61 80 66 75 71 80 C75 76 80 78 79 83 C85 82 86 89 79 93 C72 97 59 98 60 89Z" />
          <path d="M21 83 L26 87 M29 80 L31 85 M79 83 L74 87 M71 80 L69 85" fill="none" stroke="#dc7126" strokeWidth="2" />
        </g>
        <g data-part="head">
          <path
            d="M29 23 C22 22 17 16 20 14 Q24 12 30 16 C25 7 32 6 41 15 C64 12 81 22 84 41 C94 60 74 70 50 70 C26 70 6 60 16 41 Q18 29 29 23Z"
            fill="#ffdd56"
          />
          <path d="M22 37 Q23 32 28 29" stroke="#fff5b1" strokeWidth="4.5" fill="none" />
          <path d="M21 54 Q26 48 38 52 Q50 55 62 52 Q74 48 79 54 C79 63 63 68 50 68 C37 68 21 63 21 54Z" fill="#ffea8a" stroke="none" />
        </g>
        <g data-part="cap" transform="rotate(8 56 24)">
          <path d="M32 30 C32 -3 78 -3 78 30 L71 24 L64 30 L56 24 L48 30 L40 24Z" fill="#fff9ef" />
          <g stroke="none">
            <circle cx="44" cy="18" r="4.5" fill="#90d56a" />
            <circle cx="54" cy="13" r="4" fill="#ff94b3" />
            <circle cx="67" cy="17.5" r="4.5" fill="#ffd04b" />
            <circle cx="58" cy="20" r="2.8" fill="#70c6fc" />
          </g>
        </g>
      </g>
      <g data-part="face">
        <ellipse cx="25.5" cy="55" rx="5.5" ry="3.5" fill="#ff9c83" />
        <ellipse cx="74.5" cy="55" rx="5.5" ry="3.5" fill="#ff9c83" />
        <Face
          x={50}
          y={mood === "hmm" ? 47 : 45}
          s={1.18}
          eyeScale={mood === "hmm" ? 0.8 : 1.03}
          eyeGap={16}
          cheeks={false}
          mouth="none"
          mood={mood}
          look={look}
        />
        <Bill mood={mood} />
      </g>
    </Svg>
  );
}
