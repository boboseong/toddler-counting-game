import Teddy from "./designs/teddy";
import Ladybug from "./designs/ladybug";
import Bee from "./designs/bee";
import Snail from "./designs/snail";
import Duck from "./designs/duck";
import Turtle from "./designs/turtle";
import Star from "./designs/star";
import GoldStar from "./designs/gold-star";
import Balloon from "./designs/balloon";
import Ball from "./designs/ball";
import Gift from "./designs/gift";
import Mushroom from "./designs/mushroom";
import Daisy from "./designs/daisy";
import Tulip from "./designs/tulip";
import Egg from "./designs/egg";
import Cloud from "./designs/cloud";
import Sun from "./designs/sun";
import Moon from "./designs/moon";
import Heart from "./designs/heart";
import Rainbow from "./designs/rainbow";
import Car from "./designs/car";
import Bus from "./designs/bus";
import Rocket from "./designs/rocket";
import Plane from "./designs/plane";
import { Face } from "./Face";
import { Svg } from "./Svg";
import { INK, stroke } from "./palette";
import type { ArtProps } from "./types";

/* 셀 물건 (먹을 것 말고): 장난감 · 탈것 · 작은 동물 · 꽃 · 하늘 */

export function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
}

export { Star };

export { GoldStar };

export { Balloon };

export { Ball };

export { Gift };

export { Teddy };

export { Mushroom };

export function Wheel({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#3d3a4a" {...stroke} />
      <circle cx={x} cy={y} r={r * 0.4} fill="#cfd4e0" />
    </g>
  );
}

export { Car };

export { Bus };

export { Rocket };

export { Plane };

export { Ladybug };

export function Butterfly({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g className="flap" style={{ transformOrigin: "100% 50%" }}>
        <path d="M48 46 C 30 16 6 20 10 40 C 12 52 30 54 48 50 Z M48 54 C 30 56 16 66 22 80 C 30 90 44 76 48 58 Z" fill="#ff9ecf" {...stroke} />
      </g>
      <g className="flap-r" style={{ transformOrigin: "0% 50%" }}>
        <path d="M52 46 C 70 16 94 20 90 40 C 88 52 70 54 52 50 Z M52 54 C 70 56 84 66 78 80 C 70 90 56 76 52 58 Z" fill="#a78bfa" {...stroke} />
      </g>
      <ellipse cx="50" cy="54" rx="6" ry="24" fill="#5a4636" {...stroke} />
      <path d="M48 32 C 44 22 40 18 36 18 M52 32 C 56 22 60 18 64 18" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <Face x={50} y={40} s={0.25} mood={mood} look={look} eyeColor="#fff" cheeks={false} mouth="none" />
    </Svg>
  );
}

export { Bee };

export { Snail };

export { Duck };

export { Daisy };

export { Tulip };

export { Egg };

export { Cloud };

export { Sun };

export { Moon };

export { Heart };

export { Turtle };

/** 뭉게구름 한 덩이 (x, y 는 가운데 아래쪽) */

export { Rainbow };
