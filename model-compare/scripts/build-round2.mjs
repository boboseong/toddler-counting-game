/*
 * 2차 요청 본문을 만든다: 1차 주고받은 것 + 그 모델의 그림을 뽑은 사진 + 미술 감독의 평 (공통 글 + 모델마다의 평).
 *   node model-compare/scripts/build-round2.mjs <astra|neon>
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const key = process.argv[2];
const first = JSON.parse(readFileSync(join(root, "raw", "round1.messages.json"), "utf8"));
const answer = readFileSync(join(root, "raw", `${key}.round1.md`), "utf8");
const review = readFileSync(join(root, "raw", "round2.common.md"), "utf8").replace(
  "{{NOTES}}",
  readFileSync(join(root, "raw", `${key}.round2.notes.md`), "utf8").trim(),
);
const image = readFileSync(join(root, "raw", `${key}.round1.render.png`)).toString("base64");
const messages = [
  ...first,
  { role: "assistant", content: answer },
  {
    role: "user",
    content: [
      { type: "text", text: review },
      { type: "image_url", image_url: { url: `data:image/png;base64,${image}` } },
    ],
  },
];
writeFileSync(join(root, "raw", `${key}.round2.messages.json`), JSON.stringify(messages));
writeFileSync(join(root, "raw", `${key}.round2.review.md`), review);
console.log(key, "round 2 review chars:", review.length);
