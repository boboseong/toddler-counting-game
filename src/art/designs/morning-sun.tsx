import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ awake, mood = "idle", look }: ArtProps & { awake?: boolean }) {
  const expression = awake === false ? "sleepy" : awake || mood === "idle" ? "happy" : mood;
  return (
    <Svg>
      <circle cx={50} cy={50} r={48.75} fill="#ffe680" opacity={0.28} />
      <circle cx={50} cy={50} r={40} fill="#ffe680" opacity={0.35} />
      <g fill="#ffbd40">
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 30} 50 50)`}
            d="M42 24 C45 19 46 9 50 9 C54 9 55 19 58 24 Z"
          />
        ))}
      </g>
      <circle cx={50} cy={50} r={30} fill="#ffa345" />
      <ellipse cx={49} cy={47} rx={28.6} ry={26.9} fill="#ffda43" />
      <circle cx={50} cy={50} r={30} fill="none" {...stroke} />
      <path d="M32 36 Q37 29 46 28" fill="none" stroke="#fff7c7" strokeWidth={4.3} strokeLinecap="round" />
      <Face x={50} y={45.5} s={0.88} eyeGap={11.5} mood={expression} look={look} />
    </Svg>
  );
}
