/*
 * 지시문(brief.md) 뒤에 "지금 그림의 소스"(10장)를 붙여 두 모델에 보낼 글(prompt.full.md)과 요청 본문(round1.messages.json)을 만든다.
 *   node model-compare/scripts/build-prompt.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHARS = ["duck", "rabbit", "puppy", "penguin", "octopus", "whale", "unicorn", "star", "dino"];
const MAPS = ["meadow", "sea", "space"];

/** 토큰을 아끼게: 빈 요소는 스스로 닫고, 긴 소수는 둘째 자리까지 */
function tidy(svg) {
  return svg
    .trim()
    .replace(/><\/(ellipse|circle|path|rect|line|polygon|polyline)>/g, "/>")
    .replace(/(\d+\.\d{3,})/g, (m) => String(Math.round(Number(m) * 100) / 100));
}

let ref = "\n## 10. Reference: the current drawings (source)\n\n";
ref +=
  "These are the drawings the game uses today. Stay in this style, but move clearly away from these silhouettes and proportions. The attached image shows the same drawings rendered: the nine characters, then the three eggs, then the three top shells.\n";
for (const id of CHARS) {
  ref += `\n### current ${id}\n\n\`\`\`svg\n${tidy(readFileSync(join(root, "current", `${id}.svg`), "utf8"))}\n\`\`\`\n`;
}
for (const m of MAPS) {
  ref += `\n### top shell of the ${m} egg (full size)\n\n\`\`\`svg\n${tidy(readFileSync(join(root, "current", `shell-top-${m}.svg`), "utf8"))}\n\`\`\`\n`;
}

const full = readFileSync(join(root, "brief.md"), "utf8").trimEnd() + "\n" + ref;
writeFileSync(join(root, "prompt.full.md"), full);

const image = readFileSync(join(root, "reference.png")).toString("base64");
const messages = [
  {
    role: "system",
    content:
      "You are a senior character illustrator who works directly in SVG code for a children's game. You follow art direction and technical constraints exactly, and you check your coordinates before you answer.",
  },
  {
    role: "user",
    content: [
      { type: "text", text: full },
      { type: "image_url", image_url: { url: `data:image/png;base64,${image}` } },
    ],
  },
];
writeFileSync(join(root, "raw", "round1.messages.json"), JSON.stringify(messages));
console.log("prompt chars:", full.length, "| image bytes:", Math.round((image.length * 3) / 4));
