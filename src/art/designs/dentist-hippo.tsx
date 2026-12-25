

import { Face, Shine } from "../Face";
import { BLUSH, INK, stroke } from "../palette";

import type { ArtProps } from "../types";

const lilac = "#bba3df";
export default function Design({ mood = "idle", look }: ArtProps) {
  const worried = mood === "surprised" || mood === "hmm";
  return (
    <g transform="translate(0 -20) scale(2.4)">
      {[0, 1].map(side => (
        <g key={side} transform={side ? "translate(100 0) scale(-1 1)" : undefined}>
          <path d="M19 28 C11 26 7 17 12 13 C17 8 26 14 26 22Z" fill={lilac} {...stroke} />
          <ellipse cx="17.5" cy="19.2" rx="3.6" ry="4.8" transform="rotate(-40 17.5 19.2)" fill="#ffb7c9" />
        </g>
      ))}
      <path
        d="M50 13 C44 13 42 9 34 9 C23 9 18 17 17 27
           C7 32 4 41 4 52 C4 78 19 90 50 90
           C81 90 96 78 96 52 C96 41 93 32 83 27
           C82 17 77 9 66 9 C58 9 56 13 50 13Z"
        fill={lilac} {...stroke}
      />
      <path
        d="M50 29 C41 29 37 26 28 26 C15 26 7 36 7 48
           C7 56 12 60 19 60 H81 C88 60 93 56 93 48
           C93 36 85 26 72 26 C63 26 59 29 50 29Z"
        fill="#ead8f8"
      />
      <Shine x={15.2} y={34.2} rx={1.5} ry={3.7} rot={42} />
      <g fill={INK} opacity="0.86">
        <ellipse cx="41" cy="32" rx="2.6" ry="3.4" transform="rotate(-22 41 32)" />
        <ellipse cx="59" cy="32" rx="2.6" ry="3.4" transform="rotate(22 59 32)" />
      </g>
      <g fill={BLUSH} opacity="0.8">
        <ellipse cx="25" cy="34.6" rx="6.1" ry="2.9" />
        <ellipse cx="75" cy="34.6" rx="6.1" ry="2.9" />
      </g>
      <Face
        x={50} y={worried ? 22.4 : 19.8} eyeGap={16} eyeScale={worried ? 0.86 : 1}
        mood={worried ? "surprised" : mood}
        look={worried ? { x: look?.x ?? 0, y: 1 } : look}
        cheeks={false} mouth="none"
      />
      {worried && <path d="M29 15 Q34 15 37 12.5 M63 12.5 Q66 15 71 15" fill="none" {...stroke} strokeWidth={2} />}

    </g>
  );
}
