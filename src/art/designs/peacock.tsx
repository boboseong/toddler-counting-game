import { type CritterSpec } from "../Critter";
import { Shine } from "../Face";
import { stroke } from "../palette";

const blue = "#338ee2";
const fan = "M50 31 C31 31 38 6 27 6 C20 6 15 12 16 20 C6 19 0 29 8 39 C-1 43 1 55 10 57 C6 69 18 77 30 65 L50 58";

function FeatherEyes() {
  return (
    <g>
      <path d="M17 21 Q21 31 36 44 Q25 28 17 21 M9 40 Q17 48 35 54 Q18 43 9 40 M11 57 Q23 56 37 64 Q24 62 11 57" fill="#159e83" />
      {[[26.6, 16, -27], [14.7, 30.5, -54], [12, 48, -74], [18.5, 63.5, -90]].map(([x, y, angle]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <path d="M0 8 C-3 8 -6.5 3 -6.5 -.8 A6.5 6.5 0 0 1 6.5 -.8 C6.5 3 3 8 0 8" fill="#ffe27b" />
          <ellipse cy=".3" rx="3.9" ry="4.6" fill="#1a609f" />
          <path d="M-3 3 Q0 1 3 3 Q0 7 -3 3" fill="#57cbdc" />
        </g>
      ))}
    </g>
  );
}

export const spec: CritterSpec = {
  fur: blue,
  light: "#b5edff",
  ears: "none",
  nose: "beak",
  feet: "#ffb346",
  beakScale: 1.15,
  beakDy: 1,
  back: (
    <g>
      <g fill="#40ca9d" {...stroke}>
        <path d={fan} />
        <path d={fan} transform="translate(100 0) scale(-1 1)" />
      </g>
      <FeatherEyes />
      <g transform="translate(100 0) scale(-1 1)"><FeatherEyes /></g>
    </g>
  ),
  head: (
    <g>
      <path d="M44 20 C40 15 35 14 37.5 9.5 Q41 5 45.8 11 C43.7 0 56.3 0 54.2 11 Q59 5 62.5 9.5 C65 14 60 15 56 20 C69 22 76 33 77 44 C81 62 68 72 50 72 C32 72 19 62 23 44 C24 33 31 22 44 20 Z" fill={blue} {...stroke} />
      <Shine x={39} y={28} rx={2} ry={4.5} rot={53} />
    </g>
  ),
  marks: (
    <g fill="#f5fcff">
      <path d="M50 41 C46 41 45 34 37 34 C29 34 26 42 26 49 C26 59 37 63 45 57 Q50 53 55 57 C63 63 74 59 74 49 C74 42 71 34 63 34 C55 34 54 41 50 41" />
    </g>
  ),
};
