import { spec as RABBIT } from "./designs/rabbit";
import { spec as MONKEY } from "./designs/monkey";
import { spec as DOG } from "./designs/dog";
import { spec as PANDA } from "./designs/panda";
import { spec as CAT } from "./designs/cat";
import { spec as BEAR } from "./designs/bear";
import { spec as SQUIRREL } from "./designs/squirrel";
import { spec as MOUSE } from "./designs/mouse";
import { spec as PIG } from "./designs/pig";
import { spec as LION } from "./designs/lion";
import { spec as TIGER } from "./designs/tiger";
import { spec as FOX } from "./designs/fox";
import { spec as COW } from "./designs/cow";
import { spec as HAMSTER } from "./designs/hamster";
import { Critter, type CritterSpec } from "./Critter";
import { stroke } from "./palette";
import type { ArtProps } from "./types";

/* 놀이에 나오는 동물 12종 + 스티커 친구 몇몇. 모두 Critter 틀을 쓴다 */

export { RABBIT };

export { MONKEY };

export { DOG };

export { PANDA };

export { CAT };

export const ELEPHANT: CritterSpec = {
  fur: "#a9bdd3",
  light: "#d6e2ee",
  ears: "side",
  earInner: "#f3b8c4",
  nose: "trunk",
};

export { BEAR };

export { SQUIRREL };

export const CHICKEN: CritterSpec = {
  fur: "#fffaf0",
  light: "#ffffff",
  ears: "none",
  nose: "beak",
  limbs: "#ffb13b",
  marks: (
    <g fill="#f0473c" {...stroke}>
      <path d="M40 20 C 38 10 46 8 47 16 C 48 6 56 6 55 16 C 58 8 66 12 61 21 Z" />
      <path d="M47 63 C 47 70 53 70 53 63 Z" />
    </g>
  ),
};

export { MOUSE };

export const KOALA: CritterSpec = {
  fur: "#a3a8ae",
  light: "#e9ebee",
  ears: "fluffy",
  earInner: "#f4f5f6",
  nose: "big",
  noseColor: "#3d3838",
};

export { PIG };

/* ---------- 스티커 친구 ---------- */

export { LION };

export { TIGER };

export { FOX };

export { COW };

export { HAMSTER };

/** spec → 그림 컴포넌트 */
export function critter(spec: CritterSpec) {
  return function CritterArt(p: ArtProps) {
    return <Critter spec={spec} {...p} />;
  };
}
