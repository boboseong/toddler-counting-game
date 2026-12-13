/*
 * 모델의 답(raw/<name>.md)에서 SVG 를 꺼내 <out-dir>/<data-id>.svg 로 적는다 (모델이 쓴 그대로, 고치지 않는다).
 *   node model-compare/scripts/extract.mjs <raw.md> <out-dir>
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [rawPath, outDir] = process.argv.slice(2);
const IDS = ["duck", "rabbit", "puppy", "penguin", "octopus", "whale", "unicorn", "star", "dino"];
const raw = readFileSync(rawPath, "utf8");
const blocks = raw.match(/<svg\b[\s\S]*?<\/svg>/g) ?? [];
mkdirSync(outDir, { recursive: true });
const seen = [];
blocks.forEach((svg, i) => {
  const root = svg.match(/<svg\b[^>]*>/)[0];
  const id = root.match(/data-id="([^"]+)"/)?.[1] ?? IDS[i] ?? `unknown-${i}`;
  if (seen.includes(id)) return;
  seen.push(id);
  writeFileSync(join(outDir, `${id}.svg`), svg + "\n");
});
const outside = raw.replace(/```svg[\s\S]*?```/g, "").trim();
console.log(`${rawPath}: ${blocks.length} svg, ids: ${seen.join(" ")}`);
console.log(`missing: ${IDS.filter((x) => !seen.includes(x)).join(" ") || "none"} | text outside code blocks: ${outside.length} chars`);
