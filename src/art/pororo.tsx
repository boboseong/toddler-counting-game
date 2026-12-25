import { spec as PORORO } from "./designs/pororo";
export { PORORO };
import { spec as CRONG } from "./designs/crong";
export { CRONG };
import { spec as LOOPY } from "./designs/loopy";
export { LOOPY };
import { spec as EDDY } from "./designs/eddy";
export { EDDY };
import { spec as POBY } from "./designs/poby";
export { POBY };
import { spec as HARRY } from "./designs/harry";
export { HARRY };
import type { ComponentType } from "react";
import { PORORO_GUESTS, type PororoName } from "../lib/data";
import { critter } from "./animals";
import type { ArtProps } from "./types";
import { PETTY } from "./guestBase";
export { PETTY };
interface PororoArt {
  C: ComponentType<ArtProps>;
  /** 크기 배율 (포비는 크고, 해리는 작다) */
  size?: number;
  /** 날아서 온다 (해리) */
  fly?: boolean;
}

/** 이름 → 그림. 이름·먹이는 lib/data.ts 의 PORORO_GUESTS 한곳에만 적는다 */
export const PORORO_ART: Record<PororoName, PororoArt> = {
  뽀로로: { C: critter(PORORO) },
  크롱: { C: critter(CRONG), size: 0.9 },
  패티: { C: critter(PETTY) },
  루피: { C: critter(LOOPY) },
  에디: { C: critter(EDDY) },
  포비: { C: critter(POBY), size: 1.2 },
  해리: { C: critter(HARRY), size: 0.8, fly: true },
};

export interface PororoFriend extends PororoArt {
  name: PororoName;
}

export const PORORO_FRIENDS: PororoFriend[] = PORORO_GUESTS.map(({ name }) => ({ name, ...PORORO_ART[name] }));
