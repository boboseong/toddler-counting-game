// usage: node validate.cjs <dir> <label>  -> prints table, writes <dir>/report.json and <dir>/png/<id>.png (256) + <id>.32.png
const { Resvg } = require("@resvg/resvg-js");
const fs = require("fs");
const path = require("path");
const [dir, label] = process.argv.slice(2);
const IDS = ["duck", "rabbit", "puppy", "penguin", "octopus", "whale", "unicorn", "star", "dino"];
const ALLOWED = new Set(["svg", "g", "path", "circle", "ellipse", "rect", "line", "polygon", "polyline", "defs", "clipPath", "title", "desc"]);
const DRAW = new Set(["path", "circle", "ellipse", "rect", "line", "polygon", "polyline"]);
const PARTS = ["back", "body", "arms", "head", "face", "cap", "props"];
fs.mkdirSync(path.join(dir, "png"), { recursive: true });
const report = {};
for (const id of IDS) {
  const p = path.join(dir, `${id}.svg`);
  const r = { id, exists: fs.existsSync(p), issues: [] };
  report[id] = r;
  if (!r.exists) { r.issues.push("missing file"); continue; }
  const svg = fs.readFileSync(p, "utf8");
  r.bytes = Buffer.byteLength(svg);
  const root = svg.match(/<svg\b[^>]*>/)[0];
  if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(root)) r.issues.push("no xmlns");
  if (!/viewBox="0 0 100 100"/.test(root)) r.issues.push("viewBox not 0 0 100 100");
  if (/\s(width|height)=/.test(root)) r.issues.push("root has width/height");
  if (!new RegExp(`data-id="${id}"`).test(root)) r.issues.push("data-id mismatch");
  const tags = [...svg.matchAll(/<([A-Za-z][\w:-]*)/g)].map((m) => m[1]);
  const bad = [...new Set(tags.filter((t) => !ALLOWED.has(t)))];
  if (bad.length) r.issues.push("forbidden elements: " + bad.join(","));
  r.elements = tags.filter((t) => DRAW.has(t)).length;
  if (r.elements < 30 || r.elements > 80) r.issues.push(`element count ${r.elements} (want 30-80)`);
  if (r.bytes > 7000) r.issues.push(`size ${r.bytes} B (want < 7000)`);
  if (/\s(class|style)=/.test(svg)) r.issues.push("class/style attribute");
  if (/href=/.test(svg)) r.issues.push("href");
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const badIds = ids.filter((x) => !x.startsWith(id));
  if (badIds.length) r.issues.push("id without prefix: " + badIds.join(","));
  const refs = [...svg.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]);
  const dangling = refs.filter((x) => !ids.includes(x));
  if (dangling.length) r.issues.push("dangling url(): " + dangling.join(","));
  r.title = svg.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? null;
  r.desc = svg.match(/<desc>([\s\S]*?)<\/desc>/)?.[1]?.trim() ?? null;
  if (!r.title) r.issues.push("no title");
  if (!r.desc) r.issues.push("no desc");
  else if ([...r.desc].length > 80) r.issues.push(`desc ${[...r.desc].length} chars (max 80)`);
  r.parts = PARTS.filter((x) => new RegExp(`data-part="${x}"`).test(svg));
  for (const need of ["body", "head", "face", "cap"]) if (!r.parts.includes(need)) r.issues.push(`no data-part=${need}`);
  const otherParts = [...new Set([...svg.matchAll(/data-part="([^"]+)"/g)].map((m) => m[1]).filter((x) => !PARTS.includes(x)))];
  if (otherParts.length) r.issues.push("unknown data-part: " + otherParts.join(","));
  const dupParts = PARTS.filter((x) => (svg.match(new RegExp(`data-part="${x}"`, "g")) ?? []).length > 1);
  if (dupParts.length) r.issues.push("part split over several groups: " + dupParts.join(","));
  const longDec = (svg.replace(/(stroke-width|opacity)="[^"]*"/g, "").replace(/scale\([^)]*\)/g, "").match(/\d+\.\d{2,}/g) ?? []).length;
  if (longDec) r.issues.push(`${longDec} numbers with 2+ decimals`);
  const strokes = {};
  for (const m of svg.matchAll(/stroke="([^"]+)"/g)) strokes[m[1].toLowerCase()] = (strokes[m[1].toLowerCase()] ?? 0) + 1;
  r.strokes = strokes;
  const fills = {};
  for (const m of svg.matchAll(/fill="([^"]+)"/g)) fills[m[1].toLowerCase()] = (fills[m[1].toLowerCase()] ?? 0) + 1;
  r.fillColors = Object.keys(fills).filter((c) => c !== "none").length;
  if (/"(#000|#000000|black)"/i.test(svg)) r.issues.push("pure black used");
  if (!strokes["#4a3426"]) r.issues.push("ink outline colour not used");
  const widths = {};
  for (const m of svg.matchAll(/stroke-width="([^"]+)"/g)) widths[m[1]] = (widths[m[1]] ?? 0) + 1;
  r.strokeWidths = widths;
  r.eyes = (svg.match(/rx="4\.6" ry="5\.6"/g) ?? []).length;
  if (r.eyes !== 2) r.issues.push(`shared eye geometry found ${r.eyes}x (want 2)`);
  r.face = svg.match(/data-part="face"[^>]*transform="([^"]+)"/)?.[1] ?? svg.match(/transform="([^"]+)"[^>]*data-part="face"/)?.[1] ?? null;
  try {
    const rs = new Resvg(svg, { fitTo: { mode: "width", value: 512 }, background: "#ffffff" });
    const b = rs.getBBox();
    if (b) {
      r.bbox = [b.x, b.y, b.x + b.width, b.y + b.height].map((v) => Math.round(v * 10) / 10);
      if (r.bbox[0] < 0.5 || r.bbox[1] < 0.5 || r.bbox[2] > 99.5 || r.bbox[3] > 99.5) r.issues.push("outside 1..99: bbox " + r.bbox.join(" "));
    }
    fs.writeFileSync(path.join(dir, "png", `${id}.png`), rs.render().asPng());
    const small = new Resvg(svg, { fitTo: { mode: "width", value: 32 }, background: "#ffffff" });
    fs.writeFileSync(path.join(dir, "png", `${id}.32.png`), small.render().asPng());
    r.renders = true;
  } catch (e) {
    r.renders = false;
    r.issues.push("does not render: " + String(e).slice(0, 200));
  }
}
fs.writeFileSync(path.join(dir, "report.json"), JSON.stringify(report, null, 2));
console.log(`== ${label}`);
for (const id of IDS) {
  const r = report[id];
  console.log(`${id.padEnd(8)} ${String(r.bytes ?? "-").padStart(5)}B el ${String(r.elements ?? "-").padStart(3)} fills ${String(r.fillColors ?? "-").padStart(2)} bbox ${(r.bbox ?? []).join(" ").padEnd(22)} parts ${(r.parts ?? []).join(",")} | face ${r.face}`);
  for (const i of r.issues) console.log(`    ! ${i}`);
}
console.log("issues total:", IDS.reduce((n, id) => n + report[id].issues.length, 0));
