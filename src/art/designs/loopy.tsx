import { type CritterSpec } from "../Critter";
import { INK, MOUTH, TONGUE, stroke } from "../palette";
import { LOOPY } from "../guestBase";
import type { Mood } from "../types";

const pink = "#ee4f99";
const line = { ...stroke, strokeWidth: 2.3 };
const hair = "M52 17 Q51 8 55 3.2 M55 17 Q58 9 64 8";

function teeth(y: number, height: number, closed = false) {
  return (
    <g transform={`translate(50 ${y})`}>
      <rect x="-4.4" width="8.8" height={height} rx="1.5" fill="white" stroke={closed ? INK : "none"} strokeWidth="1.8" />
      <path d={`M0 0 V${height}`} stroke={INK} strokeWidth="1.2" />
    </g>
  );
}

function mouth(mood: Mood) {
  if (mood === "happy" || mood === "cheer") {
    return (
      <g>
        <path d="M39.5 58 Q50 60 60.5 58 C58 71.8 42 71.8 39.5 58Z" fill={MOUTH} {...line} />
        <path d="M44 65 Q50 61.5 56 65 Q50 69.6 44 65Z" fill={TONGUE} />
        {teeth(59.9, 3.6)}
      </g>
    );
  }
  if (mood === "surprised" || mood === "hungry" || mood === "talk" || mood === "eating") {
    const hungry = mood === "hungry";
    return (
      <g className={mood === "talk" ? "talk" : mood === "eating" ? "chew" : undefined}>
        <ellipse cx="50" cy="63" rx={hungry ? 7.4 : 5.6} ry={mood === "eating" ? 3.7 : 5.2} fill={MOUTH} {...line} />
        {hungry && <ellipse cx="50" cy="65.4" rx="3.6" ry="1.6" fill={TONGUE} />}
        <g transform="translate(10 0) scale(.8 1)">{teeth(mood === "eating" ? 60.7 : 59.1, 2.9)}</g>
      </g>
    );
  }
  const smile = mood === "hmm" ? "M43 61 L57 59"
    : mood === "full" ? "M42 60 Q46 57.5 50 60 T58 60"
    : mood === "sleepy" ? "M44 59 Q50 62 56 59"
    : "M41 57.5 Q50 63.5 59 57.5";
  return (
    <g>
      {teeth(60, 5.9, true)}
      <path d={smile} fill="none" {...line} strokeWidth="2.7" />
    </g>
  );
}

export const spec: CritterSpec = {
  ...LOOPY,
  ears: "none",
  faceY: 40.5,
  eyeGap: 13.6,
  cheeks: false,
  mouth,
  back: (
    <g>
      <path d="M65 85 C74 80 83 66 91 72 C102 81 89 95 70 93Z" fill="#98435c" {...stroke} />
      <path d="M80.5 79 L87.5 86 M80.5 87 L89.5 77.5" fill="none" stroke="#6b2a3c" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  crown: (
    <g>
      {[22, 78].map(x => (
        <g key={x}>
          <circle cx={x} cy="27.5" r="7.1" fill={LOOPY.fur} {...stroke} />
          <circle cx={x} cy="27.5" r="3.8" fill={LOOPY.earInner} />
        </g>
      ))}
      <path d={hair} fill="none" {...stroke} strokeWidth="4.4" />
      <path d={hair} fill="none" stroke="#c8813f" strokeWidth="1.9" strokeLinecap="round" />
    </g>
  ),
  head: (
    <g>
      <path
        d="M50 15 C68 15 77.6 26.5 81 41 C86 61 72.5 73.5 50 73.5 C27.5 73.5 14 61 19 41 C22.4 26.5 32 15 50 15Z"
        fill={LOOPY.fur}
        {...stroke}
      />
      <path d="M22 43 C26 26 39 20 51 20 C67 20 78 34 78 48 C78 60 67 69 49 69 C28 69 19 57 22 43Z" fill="#ffb1ad" />
      <path d="M28 35 Q30 31 34 29" fill="none" stroke="#ffd9d4" strokeWidth="2.7" strokeLinecap="round" />
    </g>
  ),
  marks: (
    <g>
      {[28.5, 71.5].map(x => <ellipse key={x} cx={x} cy="51" rx="6.4" ry="3.8" fill="#ff8697" />)}
      <ellipse cx="50" cy="50.1" rx="8.4" ry="6.2" fill="#6a1740" />
      <ellipse cx="47.1" cy="47.9" rx="2.8" ry="1.35" fill="white" opacity=".8" transform="rotate(-18 47.1 47.9)" />
    </g>
  ),
  belly: (
    <g>
      <path d="M30 69 H70 L76 89 Q77 92 73 92.5 C60 96 40 96 27 92.5 Q23 92 24 89Z" fill={LOOPY.body} {...stroke} />
      <path d="M28 88.3 Q50 94 72 88.3" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M32 68 H68 L67 78 Q57 79 50 85 Q43 79 33 78Z" fill="white" />
      <path d="M36 75 Q45 76 50 81 Q55 76 64 75" fill="none" stroke={pink} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M50 81 L45 89 L50 87 L55 89Z" fill={pink} stroke={pink} strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="50" cy="82" r="3" fill="#d93680" />
    </g>
  ),
  front: (
    <g transform="translate(1 -1.5) rotate(-22 33 18)">
      <path
        d="M33 18 C25 9 19 9 19 18 C19 27 25 27 33 18 C41 9 47 9 47 18 C47 27 41 27 33 18Z"
        fill={pink}
        {...line}
      />
      <path d="M22.5 16 Q23 13 26 15 M40 15 Q43 13 44 16" fill="none" stroke="#ff9ac8" strokeWidth="2" strokeLinecap="round" />
      {[INK, "white"].map(color => (
        <g key={color} fill={color}>
          {[0, 72, 144, 216, 288].map(a => (
            <circle key={a} cx="33" cy="15.3" r={color === INK ? 3.9 : 2.7} transform={`rotate(${a} 33 18)`} />
          ))}
        </g>
      ))}
      <circle cx="33" cy="18" r="2.15" fill="#ffba36" />
    </g>
  ),
};
