import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";
import { CRONG } from "../guestBase";
import type { Mood } from "../types";

const line = { ...stroke, strokeWidth: 2.6 };

function mouth(mood: Mood) {
  if (mood === "hmm") return <path d="M33 59 Q46 61 67 56" fill="none" {...line} />;
  if (mood === "sleepy" || mood === "full") {
    return <path d="M29 55 Q50 66 71 55" fill="none" {...line} />;
  }

  const laugh = mood === "happy" || mood === "cheer";
  const round = mood === "surprised" || mood === "hungry";
  const shape = round
    ? "M37 57 C37 45 63 45 63 57 C63 70 37 70 37 57 Z"
    : laugh
      ? "M25 51 Q24 48 28 49 Q50 54 72 49 Q76 48 75 51 C69 74 31 74 25 51 Z"
      : "M26 53 Q25 50 29 51 Q50 57 71 51 Q75 50 74 53 C67 71 33 71 26 53 Z";
  return (
    <g className={mood === "eating" ? "chew" : mood === "talk" ? "talk" : undefined}>
      <path d={shape} fill="#ff8525" />
      <path
        d={round ? "M41 63 Q50 55 59 63 Q50 70 41 63Z" : "M36 63 Q50 54 64 63 Q50 69 36 63Z"}
        fill="#ffc45e"
      />
      <path d={shape} fill="none" {...line} />
    </g>
  );
}

export const spec: CritterSpec = {
  ...CRONG,
  eyeGap: 14.6,
  eyeScale: 1.1,
  faceY: 21,
  back: (
    <g>
      <path d="M64 74 C78 78 88 70 94 60 Q97 56 97 62 C97 80 84 93 65 92 Z" fill={CRONG.fur} {...stroke} />
      <path d="M75 85 Q87 82 93 72 Q88 85 75 89 Z" fill="#d5ed75" />
    </g>
  ),
  head: (
    <path
      d="M50 13 C42 -1 18 4 21 25 C21.5 30 14 34 14 47 C14 64 30 74 50 74 C70 74 86 64 86 47 C86 34 78.5 30 79 25 C82 4 58 -1 50 13 Z"
      fill={CRONG.fur}
      {...stroke}
    />
  ),
  marks: (
    <g>
      {[36.1, 63.9].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="22" rx="12.9" ry="13.2" fill="#65ae2d" />
          <ellipse cx={x} cy="20.7" rx="12.2" ry="12.4" fill="#fff" />
        </g>
      ))}
      <path
        d="M18 48 C18 38 31 35 50 35 C69 35 82 38 82 48 C82 61 68 70 50 70 C32 70 18 61 18 48 Z"
        fill="#b2e85b"
      />
      <path d="M24 45 Q26 41 34 40" fill="none" stroke="#f0ffb4" strokeWidth="3" strokeLinecap="round" />
      <g fill={INK} opacity=".8">
        <ellipse cx="44.8" cy="42.8" rx="1.65" ry="2.2" transform="rotate(-20 44.8 42.8)" />
        <ellipse cx="55.2" cy="42.8" rx="1.65" ry="2.2" transform="rotate(20 55.2 42.8)" />
      </g>
    </g>
  ),
  mouth,
  belly: (
    <g>
      <path d="M35 70 H65 Q57 81 50 83 Q43 81 35 70Z" fill={CRONG.hands} {...line} />
      {[40, 60].map((x) => (
        <g key={x} transform={`translate(${x} 93.6)`}>
          <ellipse rx="7.8" ry="4.8" fill={CRONG.fur} {...stroke} />
          <path d="M-5.4 1 Q-4 -2.4 -2 .1 Q0 -3.2 2 .1 Q4 -2.4 5.4 1 Q0 4.5 -5.4 1Z" fill={CRONG.light} />
        </g>
      ))}
    </g>
  ),
};
