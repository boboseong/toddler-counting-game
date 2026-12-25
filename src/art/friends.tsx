import { spec as FROG } from "./designs/frog";
import { spec as PENGUIN } from "./designs/penguin";
import { spec as DINO } from "./designs/dino";
import { spec as OWL } from "./designs/owl";
import { spec as GIRAFFE } from "./designs/giraffe";
import { spec as ZEBRA } from "./designs/zebra";
import { spec as HORSE } from "./designs/horse";
import { spec as SHEEP } from "./designs/sheep";
import { spec as GOAT } from "./designs/goat";
import { spec as LLAMA } from "./designs/llama";
import { spec as HEDGEHOG } from "./designs/hedgehog";
import { spec as RACCOON } from "./designs/raccoon";
import { spec as OTTER } from "./designs/otter";
import { spec as PARROT } from "./designs/parrot";
import { spec as PEACOCK } from "./designs/peacock";
import { spec as SLOTH } from "./designs/sloth";
import { spec as HIPPO } from "./designs/hippo";
import { spec as RHINO } from "./designs/rhino";
import { spec as GORILLA } from "./designs/gorilla";
import { spec as DEER } from "./designs/deer";
import { type CritterSpec } from "./Critter";
import { Face, Shine } from "./Face";
import { Svg } from "./Svg";
import { BLUSH, INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/* 스티커 친구 (동물 친구 · 숲속 친구). 대부분 Critter 틀을 쓰고, 몸 모양이 전혀 다른 친구만 따로 그린다 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 머리 가운데(50, 44)를 기준으로 θ(도) 방향, 반지름 r 인 점 */
function around(deg: number, r: number, cx = 50, cy = 44): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

/** 머리 둘레에 붙은 뾰족한 가시·깃 (공룡 등 가시, 고슴도치 가시) */

/** 머리 둘레의 동글동글한 털·갈기 */
function Puffs({ degs, r, dist = 27, colors }: { degs: number[]; r: number | number[]; dist?: number; colors: string[] }) {
  return (
    <g {...stroke}>
      {degs.map((d, i) => {
        const [x, y] = around(d, dist);
        const rr = Array.isArray(r) ? r[i % r.length] : r;
        return <circle key={i} cx={x} cy={y} r={rr} fill={colors[i % colors.length]} />;
      })}
    </g>
  );
}

/* ---------- 1권: 동물 친구 ---------- */

export { FROG };

export const UNICORN: CritterSpec = {
  fur: "#fffafd",
  light: "#ffe6f0",
  ears: "pointy",
  earInner: "#ffc2d9",
  nose: "muzzle",
  noseColor: "#ffd6e6",
  crown: <Puffs degs={[-105, -130, -155, -180, 155, 130]} r={[10, 10, 10, 9, 8, 7]} colors={["#ff9ecf", "#b89cff", "#8fd3ff", "#ffe07a"]} />,
  marks: (
    <g>
      <path d="M44 22 L50 -2 L56 22 Z" fill="#ffd23f" {...thin} />
      <path d="M45.6 15 L54 12 M47.4 8 L52.6 6" stroke="#e8a51c" strokeWidth={2} strokeLinecap="round" />
      <path d="M36 22 C 40 16 50 16 50 24 C 46 22 40 24 36 22 Z" fill="#ff9ecf" {...thin} />
    </g>
  ),
};

export { PENGUIN };

export { DINO };

export { OWL };

export { GIRAFFE };

export { ZEBRA };

/* ---------- 3권: 숲속 친구 ---------- */

export { HORSE };

export { SHEEP };

export { GOAT };

export { LLAMA };

export { HEDGEHOG };

export { RACCOON };

export { OTTER };

export { PARROT };

export { PEACOCK };

export const KANGAROO: CritterSpec = {
  fur: "#d49a62",
  light: "#f4dcbd",
  ears: "long",
  earInner: "#f1b9a3",
  nose: "dot",
  muzzle: true,
  back: <path d="M62 86 C 78 96 92 98 99 92 C 92 88 80 82 68 78 Z" fill="#d49a62" {...stroke} />,
  belly: (
    <g>
      <ellipse cx="45.5" cy="73" rx="2.4" ry="4.6" fill="#d49a62" stroke={INK} strokeWidth={1.6} />
      <ellipse cx="54.5" cy="73" rx="2.4" ry="4.6" fill="#d49a62" stroke={INK} strokeWidth={1.6} />
      <circle cx="50" cy="80" r="7.4" fill="#d49a62" stroke={INK} strokeWidth={2} />
      <circle cx="47.3" cy="79.4" r="1.3" fill={INK} />
      <circle cx="52.7" cy="79.4" r="1.3" fill={INK} />
      <path d="M34 82 C 38 95 62 95 66 82 C 58 86 42 86 34 82 Z" fill="#f4dcbd" {...thin} />
    </g>
  ),
};

export { SLOTH };

export const CROCODILE: CritterSpec = {
  fur: "#6cc15a",
  light: "#d8f2b8",
  ears: "none",
  nose: "none",
  faceY: 23,
  mouthDy: 26,
  cheeks: false,
  crown: (
    <g fill="#6cc15a" {...stroke}>
      <circle cx="38.6" cy="21" r="11" />
      <circle cx="61.4" cy="21" r="11" />
    </g>
  ),
  marks: (
    <g>
      <circle cx="38.6" cy="23" r="7.5" fill="#fff7c2" />
      <circle cx="61.4" cy="23" r="7.5" fill="#fff7c2" />
      <g fill="#4fa742">
        <circle cx="50" cy="30" r="2.2" />
        <circle cx="44" cy="36" r="1.8" />
        <circle cx="56" cy="36" r="1.8" />
      </g>
      <ellipse cx="50" cy="56" rx="22" ry="13" fill="#8fd679" {...thin} />
      <circle cx="44" cy="49" r="1.8" fill={INK} opacity="0.7" />
      <circle cx="56" cy="49" r="1.8" fill={INK} opacity="0.7" />
      <path d="M33 63 l3 4 l3 -3 M61 64 l3 3 l3 -4" fill="#fff" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      <ellipse cx="29" cy="38" rx="4.5" ry="3" fill={BLUSH} opacity="0.55" />
      <ellipse cx="71" cy="38" rx="4.5" ry="3" fill={BLUSH} opacity="0.55" />
    </g>
  ),
};

export { HIPPO };

export { RHINO };

export { GORILLA };

export { DEER };

/* ---------- 몸 모양이 다른 친구 ---------- */

/** 홍학: 한 다리로 서 있다 */
export function Flamingo({ mood, look }: ArtProps) {
  const pink = "#ff9ec4";
  const leg = "#f47aa6";
  return (
    <Svg>
      {[INK, leg].map((c, i) => (
        <g key={c} stroke={c} strokeWidth={i === 0 ? 6 : 2.8} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M56 68 L56 97" />
          <path d="M62 68 L72 80 L58 82" />
        </g>
      ))}
      <path d="M50 97 L62 97" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <path d="M34 58 C 34 44 50 40 66 44 C 78 46 90 44 96 40 C 94 52 86 70 60 72 C 44 73 34 68 34 58 Z" fill={pink} {...stroke} />
      <path d="M50 52 C 58 48 72 50 78 56 C 70 62 58 62 50 52 Z" fill="#ff7fb0" {...thin} />
      {[INK, pink].map((c, i) => (
        <path
          key={c}
          d="M40 56 C 28 50 26 38 34 32 C 42 26 42 18 34 16"
          fill="none"
          stroke={c}
          strokeWidth={i === 0 ? 12 : 6.4}
          strokeLinecap="round"
        />
      ))}
      <circle cx="30" cy="17" r="11" fill={pink} {...stroke} />
      <path d="M21 17 C 14 18 10 24 12 30 C 14 26 18 23 23 23 Z" fill="#fff4f8" {...thin} />
      <path d="M13.2 25 C 12 27 11.6 28.6 12 30 C 13 28.4 14.4 27.2 16 26.4 Z" fill={INK} />
      <Shine x={27} y={11} rx={2.4} ry={4} />
      <Face x={32} y={15} s={0.4} mood={mood} look={look} mouth="none" />
    </Svg>
  );
}
