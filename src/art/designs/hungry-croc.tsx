import { Face } from "../Face";
import { Svg } from "../Svg";
import type { CrocMood } from "../croc";
import { BLUSH, INK, MOUTH, SHINE, TONGUE, stroke } from "../palette";
import type { ArtProps, Mood } from "../types";

const GREEN = "#7ad56a";
const RIDGE = "#39ac70";
const BELLY = "#e7f7b2";

function Body() {
  const outline = `M48 49 Q41 49 35 48
           C33 42 29 42 27 48 Q22 41 20 50 Q14 46 14 53
           Q10 53 6 48 Q3 44 3 50 Q3 61 16 66
           Q20 68 20 73 Q20 78 25 78 H30 Q35 78 32 73
           Q37 74 42 73 Q42 78 47 78 H52 Q58 78 54 72 L52 70
           Q70 72 88 69 Q97 68 97 61 Q97 57 91 57 L56 57`;
  return (
    <g>
      <path d={outline} fill={GREEN} />
      <path
        d="M14 53 Q14 46 20 50 Q22 41 27 48 C29 42 33 42 35 48 Q24 48 14 54Z"
        fill={RIDGE}
      />
      <path
        d="M5 51 Q13 64 33 64 Q43 64 53 60 L95 60 Q96 66 87 67.5
           Q70 70 52 68 Q46 67 42 71.3 Q36 72 32 71 Q28 67 23 67 Q8 64 5 51Z"
        fill={BELLY}
      />
      <path d={outline} fill="none" {...stroke} />
      <path d="M32 73 Q31 70 27 70 M42 73 Q42 68 44 66 M52 70 L50 68" fill="none" {...stroke} strokeWidth={2.1} />
      <g fill={RIDGE}>
        <ellipse cx="24" cy="55" rx="3.6" ry="2.6" />
        <circle cx="30.5" cy="59" r="2.1" />
      </g>
    </g>
  );
}

function Teeth({ lower = false }: { lower?: boolean }) {
  return (
    <g fill="#fffdf5" stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
      {(lower ? [71, 83] : [65, 77, 89]).map(x => (
        <path key={x} transform={`translate(${x} 57) scale(1 ${lower ? -1 : 1})`}
          d="M-3.3 0 Q-1.5 5.6 0 5.6 Q1.5 5.6 3.3 0Z" />
      ))}
    </g>
  );
}

function ProfileEye({ mood, look }: ArtProps) {
  const sad = mood === "surprised";
  return (
    <g>
      {/* 옆모습이라 오른쪽 눈만 보인다. */}
      <svg x="-10" y="-10" width="20" height="20" overflow="hidden">
        <Face x={-2} y={sad ? 11 : 10} mood={mood} look={look} mouth="none" cheeks={false} eyeScale={sad ? 0.8 : 0.9} />
      </svg>
      {sad && <>
        <path d="M-6 -5 Q-2 -5 2 -7.5" fill="none" {...stroke} strokeWidth={2.1} />
        <path d="M6 5 C5 7 2.5 9 3 11 A3 3 0 0 0 9 10 Q9 8 6 5Z" fill="#74d6ff" stroke={INK} strokeWidth={1.2} />
      </>}
    </g>
  );
}

export default function Design({ mood, look, open }: ArtProps & { open?: number }) {
  const face: CrocMood = mood === "happy" || mood === "cheer" ? "happy"
    : mood === "surprised" || mood === "hmm" ? "sad" : mood === "eating" ? "chomp" : "hungry";
  const eye: Mood = face === "sad" ? "surprised" : face === "chomp" ? "full"
    : mood === "sleepy" ? "sleepy" : face;
  const gap = Math.min(1, Math.max(0, open ?? (face === "hungry" ? 1 : face === "sad" ? 0.12 : 0)));
  const degrees = 34 * gap;
  const angle = degrees * Math.PI / 180;
  const top = `${52 + 40 * Math.cos(angle)} ${57 - 40 * Math.sin(angle)}`;
  const gaze = { x: 0.55 + (look?.x ?? 0) * 0.7, y: (face === "sad" ? 0.95 : 0.25) + (look?.y ?? 0) };

  return (
    <Svg vb="0 15 100 70">
      <Body />
      {gap > 0 && <g>
        <path d={`M56 57 L${top} Q${94 + gap} ${57 - 12 * gap} 93 57 Z`} fill={MOUTH} {...stroke} strokeWidth={2.4} />
        {gap > 0.5 && <>
          <path d="M60 56 Q68 47 77 50 Q83 49 89 56Z" fill={TONGUE}
            transform={`translate(0 ${56 * (1 - gap)}) scale(1 ${gap})`} />
          <Teeth lower />
        </>}
      </g>}
      <g transform={`rotate(${-degrees} 52 57)`}>
        <Teeth />
        <path
          d="M45 56 C36 53 36 30 49 30 Q58 29 62 39 Q72 43 81 42
             C86 34 95 39 96 48 Q97 57 90 57 H62 Q54 57 52 54"
          fill={GREEN} {...stroke}
        />
        <path d="M43.5 37 Q45 34.5 47 34 M67 44 Q72 45 76 45" fill="none" stroke={SHINE} strokeWidth={2.3} strokeLinecap="round" />
        <ellipse cx="88" cy="44.5" rx="2.2" ry="1.7" fill={INK} transform="rotate(-26 88 44.5)" />
        <ellipse cx="57" cy="50" rx={face === "chomp" ? 6 : 5} ry={face === "chomp" ? 3.8 : 3} fill={BLUSH} opacity={face === "sad" ? 0.35 : 0.9} />
        <g transform={`translate(51 41) rotate(${degrees})`}>
          <ProfileEye mood={eye} look={gaze} />
        </g>
      </g>
    </Svg>
  );
}
