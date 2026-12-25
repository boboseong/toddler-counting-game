import { type CritterSpec } from "../Critter";
import { INK, MOUTH, stroke, TONGUE } from "../palette";
import { PORORO } from "../guestBase";
import type { Mood } from "../types";

const blue = "#1f72d6";
const orange = "#ff8a1c";

function beak(mood: Mood) {
  const open = mood === "happy" || mood === "cheer" || mood === "hungry" || mood === "surprised";
  const speaking = mood === "talk" || mood === "eating";
  return (
    <g transform="translate(50 58)">
      <g className={speaking ? (mood === "talk" ? "talk" : "chew") : undefined}>
        <path
          d={open || speaking
            ? "M-8 0 C-7 11 7 11 8 0 Z"
            : "M-8 0 C-6 7 6 7 8 0 Z"}
          fill="#f08a1c" {...stroke} strokeWidth="2.25"
        />
        {open && (
          <>
            <path d="M-6.8 0 C-5.5 8.7 5.5 8.7 6.8 0Z" fill={MOUTH} />
            <path d="M-3.7 5 Q0 2.5 3.7 5 Q0 8.2 -3.7 5" fill={TONGUE} />
          </>
        )}
      </g>
      <path
        d="M-9 0 Q-8 -2 -3 -4 Q0 -5 3 -4 Q8 -2 9 0 Q0 3.3 -9 0Z"
        fill="#ffa62b" {...stroke} strokeWidth="2.25"
      />
    </g>
  );
}

export const spec: CritterSpec = {
  ...PORORO,
  faceY: 42.5,
  faceS: 1,
  eyeGap: 13.3,
  eyeScale: 0.86,
  mouth: beak,
  head: (
    <g>
      <path
        d="M15 43 C15 20 29 4.5 50 4.5 S85 20 85 43 Q85 60 78 60 H22 Q15 60 15 43Z"
        fill="#ffd21f" {...stroke}
      />
      <path d="M64 9 C80 15 86 36 82 54 Q81 59 77 58 C79 33 76 18 64 9Z" fill="#ffb31c" />
      <path d="M22 27 Q26 17 36 12.6" fill="none" stroke="#fff5b0" strokeWidth="3.7" strokeLinecap="round" />
      <path
        d="M20.5 48 C20.5 31 33 27.4 50 27.4 S79.5 31 79.5 48 C79.5 64 66 72 50 72 S20.5 64 20.5 48Z"
        fill={blue} {...stroke}
      />
      <path d="M22.1 48 C23 33 39 27 50 41 C61 27 77 33 77.9 48 C77.9 63 65 70.4 50 70.4 S22.1 63 22.1 48Z" fill="#fff" />
    </g>
  ),
  marks: (
    <g>
      <rect x="40" y="9.2" width="20" height="14" rx="4" fill={blue} stroke={INK} strokeWidth="1.7" />
      <path d="M46.9 20.2 V12.4 H51 C55.6 12.4 55.6 17.6 51 17.6 H47"
        {...stroke} stroke={orange} strokeWidth="2.8" fill="none" />
      <path d="M15.5 41 Q50 46 84.5 41" {...stroke} fill="none" strokeWidth="7.6" />
      <path d="M15.5 41 Q50 46 84.5 41" {...stroke} fill="none" stroke={orange} strokeWidth="4.1" />
      {[36.7, 63.3].map((cx) => (
        <g key={cx} transform={`translate(${cx} 42.5)`}>
          <circle r="12.6" fill={orange} stroke={INK} strokeWidth="1.8" />
          <circle r="8.7" fill="#fff" stroke={INK} strokeWidth="1.5" />
          <path d="M-9.3 -5 A10.6 10.6 0 0 1 -4.6 -9.5" stroke="#ffdc8a" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </g>
      ))}
    </g>
  ),
  front: null,
};
