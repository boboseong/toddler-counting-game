/*
 * 아스트라가 그린 아기 SVG 열여덟 마리를 게임 그림(src/art/babies.tsx)으로,
 * 거인 SVG 세 마리를 게임 그림(src/art/giants.tsx)으로 옮긴다.
 *   node model-compare/scripts/svg-to-babies.mjs
 * - 표정 얼굴(data-part="face", 입이 기본 모양인 것)은 게임의 Face 로 바꿔서 표정이 움직이게 한다.
 * - 입 모양이 다른 것(펭귄의 부리)은 그린 그대로 둔다.
 * - title/desc 는 뺀다. 속성 이름은 React 식으로 바꾼다 (stroke-width → strokeWidth).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = (round, id, dir = "astra") => join(root, "model-compare", round, dir, `${id}.svg`);

// id → 파일 (2차에서 그린 여섯은 round2/astra, 3차에서 새로 그린 열둘은 ChatGPT 계정(Codex CLI)으로 받은 round3/codex)
const SOURCES = {
  duck: SRC("round2", "duck"),
  rabbit: SRC("round2", "rabbit"),
  penguin: SRC("round2", "penguin"),
  octopus: SRC("round2", "octopus"),
  unicorn: SRC("round2", "unicorn"),
  star: SRC("round2", "star"),
  kitten: SRC("round3", "kitten", "codex"),
  piglet: SRC("round3", "piglet", "codex"),
  hedgehog: SRC("round3", "hedgehog", "codex"),
  fox: SRC("round3", "fox", "codex"),
  turtle: SRC("round3", "turtle", "codex"),
  dolphin: SRC("round3", "dolphin", "codex"),
  crab: SRC("round3", "crab", "codex"),
  otter: SRC("round3", "otter", "codex"),
  dragon: SRC("round3", "dragon", "codex"),
  alien: SRC("round3", "alien", "codex"),
  robot: SRC("round3", "robot", "codex"),
  moonrabbit: SRC("round3", "moonrabbit", "codex"),
};

// 그린 얼굴을 그대로 쓸 아기 (ChatGPT 계정 3차 열두 마리). 나머지는 게임 Face 로 바꾼다
const STATIC_FACE = new Set(["kitten", "piglet", "hedgehog", "fox", "turtle", "dolphin", "crab", "otter", "dragon", "alien", "robot", "moonrabbit"]);

const NAMES = {
  duck: "Duck", rabbit: "Rabbit", penguin: "Penguin", octopus: "Octopus", unicorn: "Unicorn", star: "Star",
  kitten: "Kitten", piglet: "Piglet", hedgehog: "Hedgehog", fox: "Fox", turtle: "Turtle", dolphin: "Dolphin",
  crab: "Crab", otter: "Otter", dragon: "Dragon", alien: "Alien", robot: "Robot", moonrabbit: "MoonRabbit",
};

// 거인 세 마리 (ChatGPT 계정 4차). 얼굴은 그린 그대로 쓴다
const GIANT_SOURCES = {
  puppy: SRC("round4", "puppy", "codex"),
  whale: SRC("round4", "whale", "codex"),
  dino: SRC("round4", "dino", "codex"),
};
const GIANT_STATIC_FACE = new Set(Object.keys(GIANT_SOURCES));
const GIANT_NAMES = { puppy: "GiantPuppy", whale: "GiantWhale", dino: "GiantDino" };

const TAG = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s=/>]+="[^"]*")*)\s*(\/?)>/g;

function jsxName(n) {
  return n.startsWith("data-") ? n : n.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

/** 태그 하나를 JSX 태그로 */
function toJsxTag(close, name, attrs, selfClose) {
  if (close) return `</${name}>`;
  const a = [...attrs.matchAll(/([^\s=]+)="([^"]*)"/g)].map(([, k, v]) => ` ${jsxName(k)}="${v}"`).join("");
  return `<${name}${a}${selfClose ? " /" : ""}>`;
}

/** 이 위치에서 시작하는 <g> 의 짝이 되는 </g> 끝 위치 */
function matchingGroupEnd(s, start) {
  let depth = 0;
  const re = /<(\/?)g\b[^>]*?(\/?)>/g;
  re.lastIndex = start;
  let m;
  while ((m = re.exec(s))) {
    if (m[1] === "/") depth--;
    else if (m[2] !== "/") depth++;
    if (depth === 0) return m.index + m[0].length;
  }
  throw new Error("짝이 맞지 않는 <g>");
}

function convert(id, file, staticFace) {
  const raw = readFileSync(file, "utf8").replace(/<\?xml[^>]*\?>/, "").replace(/<!DOCTYPE[^>]*>/, "");
  const open = raw.match(/<svg\b[^>]*>/);
  if (!open) throw new Error(`${id}: <svg> 없음`);
  let inner = raw.slice(raw.indexOf(open[0]) + open[0].length, raw.lastIndexOf("</svg>"));
  inner = inner.replace(/<title>[\s\S]*?<\/title>/g, "").replace(/<desc>[\s\S]*?<\/desc>/g, "");
  // 지수 표기(256e-2)는 소수로 바꾼다 (2.56). 값은 그대로다
  inner = inner.replace(/\b(\d+)e-(\d+)\b/g, (m, a, b) => String(Number(a) / 10 ** Number(b)));

  let faceExpr = null;
  const faceAt = inner.indexOf('<g data-part="face"');
  if (faceAt < 0) throw new Error(`${id}: 얼굴 없음`);
  const faceEnd = matchingGroupEnd(inner, faceAt);
  const face = inner.slice(faceAt, faceEnd);
  // 3차(ChatGPT 계정) 그림은 그린 얼굴을 그대로 쓴다: 게임 Face 로 바꾸면 볼 주위에 검은 테두리가 생겨서
  const standardMouth = !staticFace.has(id) && /M\s*-5\s*11\s*Q\s*0\s*16\s*5\s*11/.test(face);
  if (standardMouth) {
    const t = face.match(/translate\((-?[\d.]+)[ ,](-?[\d.]+)\)(?:\s*scale\(([\d.]+)\))?/);
    const eye = face.match(/translate\(-([\d.]+)\s+0\)(?:\s*scale\(([\d.]+)\))?/);
    if (!t || !eye) throw new Error(`${id}: 얼굴 좌표를 못 읽음`);
    const [x, y, s = "1"] = [t[1], t[2], t[3]];
    const gap = eye[1];
    const eyeScale = eye[2] ?? "1";
    faceExpr = `<Face x={${x}} y={${y}} s={${s}} eyeGap={${gap}} eyeScale={${eyeScale}} mood={mood} look={look} />`;
    inner = inner.slice(0, faceAt) + "@@FACE@@" + inner.slice(faceEnd);
  }

  const body = inner
    .replace(/<\/?[a-zA-Z][^>]*>/g, (tag) => {
      const m = tag.match(/^<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s=/>]+="[^"]*")*)\s*(\/?)>$/);
      if (!m) throw new Error(`${id}: 알 수 없는 태그 ${tag.slice(0, 60)}`);
      return toJsxTag(m[1], m[2], m[3], m[4]);
    })
    .replace(/>\s+</g, "><")
    .trim();

  const jsx = faceExpr ? body.replace("@@FACE@@", faceExpr) : body;
  if (jsx.includes("@@FACE@@")) throw new Error(`${id}: 얼굴 자리 표시가 남음`);
  return { id, jsx, standardMouth };
}

/** 태그마다 줄을 바꾸고 깊이만큼 들여쓴다. 첫 줄은 <Svg> 아래 6칸에 맞춘다 */
function prettyJsx(jsx) {
  const tags = jsx.match(/<[^>]+>/g);
  let depth = 0;
  const lines = [];
  for (const t of tags) {
    const closing = t.startsWith("</");
    const selfClosing = t.endsWith("/>");
    if (closing) depth--;
    lines.push("  ".repeat(depth + 3) + t);
    if (!closing && !selfClosing) depth++;
  }
  return lines.join("\n").trimStart();
}

/** 여러 그림을 한 파일(src/art/<file>)로 묶어 쓴다 */
function writeGroup({ sources, staticFace, fnName, file, header, exportName, exportDoc }) {
  const parts = [];
  const report = [];
  let usesFace = false;
  for (const [id, path] of Object.entries(sources)) {
    const { jsx, standardMouth } = convert(id, path, staticFace);
    usesFace ||= standardMouth;
    report.push(`${id}: ${standardMouth ? "Face 로 바꿈" : "그린 얼굴 그대로"}, ${jsx.length} 자`);
    // 줄을 나눠 읽기 쉽게 한다 (태그마다 줄바꿈, 깊이만큼 들여쓰기)
    const pretty = prettyJsx(jsx);
    // 표정을 쓰지 않는 그림(그린 얼굴 그대로)은 받은 값을 쓰지 않는다
    const sig = standardMouth ? "{ mood, look }: ArtProps" : "_: ArtProps";
    parts.push(`function ${fnName(id)}(${sig}) {
  return (
    <Svg>
      ${pretty}
    </Svg>
  );
}
`);
  }

  const ids = Object.keys(sources);
  const out = `${header}
${usesFace ? 'import { Face } from "./Face";\n' : ""}import { Svg } from "./Svg";
import type { ArtProps } from "./types";

${parts.join("\n")}
/** ${exportDoc} */
export const ${exportName} = {
${ids.map((id) => `  ${id}: ${fnName(id)},`).join("\n")}
} as const;
`;

  writeFileSync(join(root, "src", "art", file), out);
  console.log(report.join("\n"));
  console.log(`wrote src/art/${file},`, out.length, "chars");
}

writeGroup({
  sources: SOURCES,
  staticFace: STATIC_FACE,
  fnName: (id) => `Baby${NAMES[id]}`,
  file: "babies.tsx",
  header: `// 자동 생성 (model-compare/scripts/svg-to-babies.mjs). 손으로 고치지 말고 스크립트를 고쳐 다시 만든다.
// 모험 떠나기에서 알에서 나오는 아기 친구 그림. 같은 동물의 평범한 그림과 구분하려고 따로 둔다 (registry 의 'baby-' 열쇠).`,
  exportName: "BABY",
  exportDoc: "아기 친구 id → 그림",
});

writeGroup({
  sources: GIANT_SOURCES,
  staticFace: GIANT_STATIC_FACE,
  fnName: (id) => GIANT_NAMES[id],
  file: "giants.tsx",
  header: `// 자동 생성 (model-compare/scripts/svg-to-babies.mjs). 손으로 고치지 말고 스크립트를 고쳐 다시 만든다.
// 모험 떠나기에서 알에서 나오는 거인 친구 그림 (registry 의 'giant-' 열쇠). 얼굴은 그린 그대로 쓴다.`,
  exportName: "GIANT",
  exportDoc: "거인 친구 id → 그림",
});
