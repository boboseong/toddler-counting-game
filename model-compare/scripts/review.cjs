// usage: node review.cjs <dir> <out.png> [title]
// 3x3 grid of the nine drawings (the square frame is the 100x100 canvas) + one row of the same drawings at 32 px
const { Resvg } = require("@resvg/resvg-js");
const fs = require("fs");
const path = require("path");
const [dir, out, title = ""] = process.argv.slice(2);
const IDS = [["duck", "BABY"], ["rabbit", "BABY"], ["puppy", "GIANT"], ["penguin", "BABY"], ["octopus", "BABY"], ["whale", "GIANT"], ["unicorn", "BABY"], ["star", "BABY"], ["dino", "GIANT"]];
const cell = 300, pad = 16, lab = 26, top = title ? 40 : 0;
const W = 3 * (cell + pad) + pad;
const gridH = 3 * (cell + pad + lab) + pad;
const H = top + gridH + 32 + 50;
function inner(p, i, tag) {
  let s = fs.readFileSync(p, "utf8");
  const m = s.match(/<svg\b[^>]*>/);
  const body = s.slice(s.indexOf(m[0]) + m[0].length, s.lastIndexOf("</svg>")).replace(/<title>[\s\S]*?<\/title>/, "").replace(/<desc>[\s\S]*?<\/desc>/, "");
  return body.replace(/\sid="([^"]+)"/g, ` id="${tag}${i}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${tag}${i}-$1)`);
}
let body = `<rect width="${W}" height="${H}" fill="#e9edf3"/>`;
if (title) body += `<text x="${pad}" y="27" font-family="Arial" font-size="18" fill="#222">${title}</text>`;
IDS.forEach(([id, kind], i) => {
  const p = path.join(dir, `${id}.svg`);
  const x = pad + (i % 3) * (cell + pad), y = top + pad + Math.floor(i / 3) * (cell + pad + lab);
  body += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="#fff" stroke="#9aa5b5" stroke-width="1"/>`;
  if (fs.existsSync(p)) body += `<svg x="${x}" y="${y}" width="${cell}" height="${cell}" viewBox="0 0 100 100" overflow="visible">${inner(p, i, "b")}</svg>`;
  else body += `<text x="${x + cell / 2}" y="${y + cell / 2}" text-anchor="middle" font-family="Arial" font-size="16" fill="#c00">missing</text>`;
  body += `<text x="${x + cell / 2}" y="${y + cell + 19}" text-anchor="middle" font-family="Arial" font-size="16" fill="#222">${i + 1}. ${id} (${kind})</text>`;
});
const sy = top + gridH + 8;
body += `<text x="${pad}" y="${sy + 21}" font-family="Arial" font-size="14" fill="#222">at 32 px:</text>`;
IDS.forEach(([id], i) => {
  const p = path.join(dir, `${id}.svg`);
  const x = 100 + i * 48;
  body += `<rect x="${x}" y="${sy}" width="32" height="32" fill="#fff"/>`;
  if (fs.existsSync(p)) body += `<svg x="${x}" y="${sy}" width="32" height="32" viewBox="0 0 100 100" overflow="visible">${inner(p, i, "s")}</svg>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
fs.writeFileSync(out, new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng());
console.log("wrote", out, W, H);
