import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";
import { POBY } from "../guestBase";

export const spec: CritterSpec = {
  ...POBY,
  faceY: 25.5,
  eyeGap: 10.4,
  eyeScale: 0.66,
  mouthDy: 24.2,
  mouthScale: [1.95, 1.1],
  crown: (
    <g>
      {[25, 75].map((x) => (
        <g key={x}>
          <circle cx={x} cy="21.5" r="8.2" fill={POBY.fur} {...stroke} />
          <circle cx={x} cy="22" r="4.4" fill="#c9dfef" />
        </g>
      ))}
    </g>
  ),
  head: (
    <g>
      <path
        d="M50 8 C66 8 73 20 77 34 C79 40 80 44 80 49 C80 65 68 72 50 72 C32 72 20 65 20 49 C20 44 21 40 23 34 C27 20 34 8 50 8Z"
        fill={POBY.fur}
        {...stroke}
      />
      <path
        d="M71 23 C75 30 78.3 41 78.3 49 C78.3 63 67.3 70.4 50 70.4 C37 70.4 28 66.6 24 59 C30 65.5 40 67.5 49 67.5 C73 67.5 80 52 71 23Z"
        fill="#dcebf8"
      />
    </g>
  ),
  marks: (
    <g>
      {[30.5, 69.5].map((x) => (
        <ellipse key={x} cx={x} cy="45.5" rx="5.1" ry="3.1" fill="#ffdfd7" />
      ))}
      <path
        d="M50 31 C57.5 31 63 35.3 63 41 C63 47.8 56.7 53 50 53 C43.3 53 37 47.8 37 41 C37 35.3 42.5 31 50 31Z"
        fill="#3b2219"
      />
      <path d="M38.5 40 C39 32 53.7 29 59.5 36.5 C52 33 40 40.5 41 46.5 Q38 44 38.5 40Z" fill="#613e30" />
      <ellipse cx="45.4" cy="36.9" rx="3.9" ry="2" transform="rotate(-24 45.4 36.9)" fill="#d8b29b" />
    </g>
  ),
  belly: (
    <g>
      <path d="M29 78 Q31 66 50 65 Q69 66 71 78 L65 78 L62 73 Q50 82 38 73 L35 78Z" fill={POBY.limbs} />
      <g fill={POBY.limbs}>
        <ellipse cx="58" cy="81.9" rx="3.3" ry="2.1" />
        <circle cx="54.6" cy="79.1" r="1.2" />
        <circle cx="58" cy="78" r="1.2" />
        <circle cx="61.4" cy="79.1" r="1.2" />
      </g>
      <path d="M30 84.5 Q50 87 70 84.5 C65 96.5 35 96.5 30 84.5Z" fill="#27458f" />
      {[39.5, 60.5].map((x) => (
        <g key={x} transform={`translate(${x} 92.5)`} fill="#3b2219">
          <ellipse rx="8.4" ry="5.9" fill={POBY.fur} {...stroke} />
          <ellipse cy="1.5" rx="3.4" ry="1.9" />
          <circle cx="-3.5" cy="-1.4" r="1.05" />
          <circle cy="-2.4" r="1.05" />
          <circle cx="3.5" cy="-1.4" r="1.05" />
        </g>
      ))}
    </g>
  ),
};
