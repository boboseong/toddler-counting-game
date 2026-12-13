/*
 * 지금 게임에 들어 있는 그림을 멈춘 SVG 파일로 뽑는다 (모델에게 보여 줄 "지금 모습" · 비교 페이지의 기준).
 *   npx tsx model-compare/scripts/render-current.tsx
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as A from "../../src/art/animals";
import * as FR from "../../src/art/friends";
import * as I from "../../src/art/items";
import * as SEA from "../../src/art/sea";
import * as SP from "../../src/art/space";
import { AdventureEgg, EggShell } from "../../src/art/egg";
import type { ArtProps } from "../../src/art/types";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "current");
mkdirSync(out, { recursive: true });

const ART: Record<string, ComponentType<ArtProps>> = {
  duck: I.Duck,
  rabbit: A.critter(A.RABBIT),
  puppy: A.critter(A.DOG),
  kitten: A.critter(A.CAT),
  piglet: A.critter(A.PIG),
  hedgehog: A.critter(FR.HEDGEHOG),
  fox: A.critter(A.FOX),
  penguin: A.critter(FR.PENGUIN),
  turtle: I.Turtle,
  octopus: SEA.Octopus,
  dolphin: SEA.Dolphin,
  whale: SEA.Whale,
  crab: SEA.Crab,
  otter: A.critter(FR.OTTER),
  dragon: A.critter(SP.DRAGON),
  alien: A.critter(SP.ALIEN),
  robot: A.critter(SP.ROBOT),
  moonrabbit: A.critter(SP.MOON_RABBIT),
  dino: A.critter(FR.DINO),
  unicorn: A.critter(FR.UNICORN),
  star: I.Star,
};

/** React 가 붙인 화면용 속성을 떼고 혼자 열리는 SVG 로 만든다 */
function clean(svg: string): string {
  return svg
    .replace(/ class="[^"]*"/g, "")
    .replace(/ style="[^"]*"/g, "")
    .replace(/ aria-hidden="[^"]*"/g, "")
    .replace(/ focusable="[^"]*"/g, "")
    .replace(/<g>\s*<\/g>/g, "")
    .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
}

for (const [id, C] of Object.entries(ART)) {
  writeFileSync(join(out, `${id}.svg`), clean(renderToStaticMarkup(createElement(C, { mood: "idle" }))) + "\n");
}
for (const map of ["meadow", "sea", "space"] as const) {
  writeFileSync(join(out, `egg-${map}.svg`), clean(renderToStaticMarkup(createElement(AdventureEgg, { map }))) + "\n");
  writeFileSync(join(out, `shell-top-${map}.svg`), clean(renderToStaticMarkup(createElement(EggShell, { map, part: "top" }))) + "\n");
  writeFileSync(join(out, `shell-bottom-${map}.svg`), clean(renderToStaticMarkup(createElement(EggShell, { map, part: "bottom" }))) + "\n");
}
console.log("wrote", Object.keys(ART).length + 9, "files to", out);
