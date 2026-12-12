/*
 * 게임에 들어간 아기 그림(src/art/babies.tsx)을 SVG 파일로 내보낸다 (검사용).
 *   npx tsx model-compare/scripts/render-babies.tsx
 * 결과: model-compare/game/<id>.svg. 이어서 sheet 도구로 한 장에 모아 본다.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BABY } from "../../src/art/babies";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "game");
mkdirSync(out, { recursive: true });
for (const [id, C] of Object.entries(BABY)) {
  const markup = renderToStaticMarkup(createElement(C, { mood: "cheer", look: { x: 0, y: 0 } }));
  // 게임 그림은 <svg class="glyph-svg"> 로 나온다. 검사용으로 viewBox 를 가진 독립 SVG 로 바꾼다
  const svg = markup
    .replace(' class="glyph-svg"', ' xmlns="http://www.w3.org/2000/svg"')
    .replace(' aria-hidden=""', "")
    .replace(' focusable="false"', "");
  writeFileSync(join(out, `${id}.svg`), svg + "\n");
}
console.log("wrote", Object.keys(BABY).length, "game babies to", out);
