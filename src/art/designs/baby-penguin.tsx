import { Face } from "../Face";
import { MOUTH, stroke, TONGUE } from "../palette";
import { Svg } from "../Svg";
import type { ArtProps } from "../types";

const down = "#445779";
const snow = "#fffefa";
const shell = "M-22 2 C-21 -12 -12 -22 0 -22 C12 -22 21 -12 22 2 L15 -4 8 2 0 -5 -8 2 -15 -4Z";

export default function Design({ mood, look }: ArtProps) {
  const motion = mood === "talk" ? "talk" : mood === "eating" ? "chew" : undefined;
  const open = motion || mood === "happy" || mood === "cheer" || mood === "surprised" || mood === "hungry";
  return (
    <Svg>
      <g data-part="body" transform="translate(3 0)">
        <path
          d="M32 60 C17 67 15 76 28 81
             C32 91 36 95 50 95 C64 95 69 90 72 79
             C85 81 94 72 93 64 C92 57 85 64 76 63Z"
          fill={down}
          {...stroke}
        />
        <path d="M36 84 C36 64 64 64 64 84 C64 96 36 96 36 84Z" fill={snow} />
        {[-1, 1].map((side) => (
          <g key={side} transform={side === 1 ? "translate(100 0) scale(-1 1)" : undefined}>
            <path
              d="M43 88 C42 80 36 76 32 81 C27 79 23 83 24 87
                 C18 90 23 96 34 96 C41 96 45 94 43 88Z"
              fill="#ffac35"
              {...stroke}
            />
            <path d="M27 89 C28 85 35 83 38 86 Q39 88 36 88 Q31 88 29 90 Q26 91 27 89Z" fill="#ffda76" />
          </g>
        ))}
      </g>
      <g data-part="head" transform="translate(3 0)">
        <path
          d="M50 22 C70 22 81 32 83 48 C88 65 74 76 50 76
             C26 76 12 65 17 48 C19 32 30 22 50 22Z"
          fill={down}
          {...stroke}
        />
        <path
          d="M50 44 C40 31 22 37 22 54 C22 66 34 72 50 72
             C66 72 78 66 78 54 C78 37 60 31 50 44Z"
          fill={snow}
        />
        <path d="M22 43 Q23 37 28 34 Q32 32 31 36 Q27 39 25 44 Q22 46 22 43Z" fill="#8eacd3" />
      </g>
      <Face x={53} y={53} mood={mood} look={look} eyeScale={1.2} eyeGap={16.5} mouth="none" />
      <g data-part="beak" transform="translate(3 3)" {...stroke} strokeWidth={2.2}>
        {open ? (
          <g className={motion}>
            <path d="M44 58 Q50 54 56 58 C56 69 44 69 44 58Z" fill={MOUTH} />
            <path d="M46.6 63 Q50 60 53.4 63 Q50 67 46.6 63Z" fill={TONGUE} stroke="none" />
          </g>
        ) : null}
        <path
          d={open
            ? "M43 57 Q50 48 57 57 C59 60 41 60 43 57Z"
            : "M43 57 Q50 48 57 57 C58.5 59 52 63 50 63 C48 63 41.5 59 43 57Z"}
          fill="#ffac35"
        />
        {!open ? <path d="M43 57.5 Q50 60.5 57 57.5" fill="none" strokeWidth={1.5} /> : null}
      </g>
      <g data-part="cap" transform="translate(55 31) rotate(7)">
        <path d={shell} fill="#caf3ff" />
        <path
          d="M-20 -8 Q-16 -13 -11 -9 Q-6 -6 0 -10 Q5 -14 11 -10 Q16 -6 20 -8
             L22 2 15 -4 8 2 0 -5 -8 2 -15 -4 -22 2Z"
          fill="#68cce7"
        />
        <ellipse cx="-8" cy="-14.5" rx="4" ry="2.4" transform="rotate(-28 -8 -14.5)" fill="#fff" />
        <circle cx="0" cy="-17" r="1.7" fill="#fff" />
        <path d={shell} fill="none" {...stroke} />
      </g>
      <g data-part="props" transform="translate(16 77) rotate(-16)" {...stroke} strokeWidth={2.56}>
        <path d="M-6 -10 C-6 -14 -3 -14 -3 -18 C-3 -23 3 -23 3 -18 C3 -14 6 -14 6 -10Z" fill="#ffac35" />
        <path d="M-6 -7 H6 Q9 -5 9 0 V10 Q9 15 4 15 H-4 Q-9 15 -9 10 V0 Q-9 -5 -6 -7Z" fill="#fff" />
        <path d="M-7 0 Q-4 -2 0 0 T7 0 V10 Q7 13 4 13 H-4 Q-7 13 -7 10Z" fill="#ffeaba" stroke="none" />
        <rect x="-9" y="-12" width="18" height="6.5" rx="2.6" fill="#80d9f9" />
        <path d="M-6 0 H-1 M-6 4.5 H-3 M-6 9 H-1" fill="none" stroke="#369ec8" strokeWidth={2} />
      </g>
      <path
        data-part="arms"
        d="M37 74 C32 70 23 72 20 77 C16 83 26 86 35 80"
        fill={down}
        {...stroke}
      />
    </Svg>
  );
}
