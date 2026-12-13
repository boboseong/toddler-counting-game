// usage: node sheet.cjs out.png cols cell bg label1=path1 label2=path2 ...
const { Resvg } = require("@resvg/resvg-js");
const fs = require("fs");
const [out, colsS, cellS, bg, ...items] = process.argv.slice(2);
const cols = +colsS, cell = +cellS, pad = 14, lab = 22;
const rows = Math.ceil(items.length / cols);
const W = cols * (cell + pad) + pad, H = rows * (cell + pad + lab) + pad;
let body = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
items.forEach((it, i) => {
  const eq = it.indexOf("=");
  const label = it.slice(0, eq), p = it.slice(eq + 1);
  const x = pad + (i % cols) * (cell + pad), y = pad + Math.floor(i / cols) * (cell + pad + lab);
  body += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="#fff" stroke="#ddd"/>`;
  if (fs.existsSync(p)) {
    let s = fs.readFileSync(p, "utf8").replace(/<\?xml[^>]*\?>/, "").replace(/<!DOCTYPE[^>]*>/, "");
    const m = s.match(/<svg\b[^>]*>/);
    const vb = (m && m[0].match(/viewBox="([^"]+)"/)) ? m[0].match(/viewBox="([^"]+)"/)[1] : "0 0 100 100";
    const inner = s.slice(s.indexOf(m[0]) + m[0].length, s.lastIndexOf("</svg>"));
    // unique ids per cell
    const fixed = inner.replace(/id="([^"]+)"/g, `id="c${i}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#c${i}-$1)`).replace(/href="#([^"]+)"/g, `href="#c${i}-$1"`);
    body += `<svg x="${x}" y="${y}" width="${cell}" height="${cell}" viewBox="${vb}" overflow="visible">${fixed}</svg>`;
  } else {
    body += `<text x="${x + cell / 2}" y="${y + cell / 2}" text-anchor="middle" font-size="14" fill="#c00">missing</text>`;
  }
  body += `<text x="${x + cell / 2}" y="${y + cell + 16}" text-anchor="middle" font-family="Malgun Gothic, Arial" font-size="14" fill="#333">${label}</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
const r = new Resvg(svg, { font: { loadSystemFonts: true } });
fs.writeFileSync(out, r.render().asPng());
console.log("wrote", out, W, H);
