/*
 * 비교 페이지(page/index.html)를 만든다. 그림 파일은 page/ 아래로 그대로 옮겨 놓고 <img> 로 불러온다 (모델이 쓴 SVG 를 고치지 않는다).
 *   node model-compare/scripts/build-page.mjs
 * 읽는 것: verdict.json (평가) · round<N>/<모델>/report.json (검증 결과) · raw/<모델>.round<N>.usage.json (걸린 시간 · 토큰 · 비용) · brief.md
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const json = (p) => JSON.parse(read(p));
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const V = json("verdict.json");
const MODELS = V.models; // [{ key, name, id }]
const ROUNDS = [1, 2];
const reports = Object.fromEntries(ROUNDS.map((r) => [r, Object.fromEntries(MODELS.map((m) => [m.key, json(`round${r}/${m.key}/report.json`)]))]));
const usage = Object.fromEntries(ROUNDS.map((r) => [r, Object.fromEntries(MODELS.map((m) => [m.key, json(`raw/${m.key}.round${r}.usage.json`)]))]));

const MAPS = [
  { id: "meadow", name: "풀밭", egg: "점박이 알" },
  { id: "sea", name: "바다", egg: "조개 무늬 알" },
  { id: "space", name: "우주", egg: "별 알" },
];

// 그림 파일을 page/ 아래로 옮긴다
const files = [];
for (const dir of ROUNDS.flatMap((r) => MODELS.map((m) => `round${r}/${m.key}`))) {
  mkdirSync(join(root, "page", dir), { recursive: true });
  for (const c of V.characters) {
    const from = join(root, dir, `${c.id}.svg`);
    if (!existsSync(from)) continue;
    copyFileSync(from, join(root, "page", dir, `${c.id}.svg`));
    files.push(`${dir}/${c.id}.svg`);
  }
}

const num = (n) => Number(n ?? 0).toLocaleString("en-US");
/** 1차 · 2차 두 가지를 다 적어 두고, 화면에서는 고른 쪽만 보인다 */
const both = (f) => ROUNDS.map((r) => `<span class="r${r}">${f(r)}</span>`).join("");
const issuesOf = (r, key) => V.characters.reduce((n, c) => n + (reports[r][key][c.id]?.issues?.length ?? 0), 0);
const cost = (r, key) => Number(usage[r][key].usage?.cost ?? 0);
const wins = (r) => Object.fromEntries(MODELS.map((m) => [m.key, V.characters.filter((c) => c.winner[r] === m.key).length]));
const ties = (r) => V.characters.filter((c) => !MODELS.some((m) => m.key === c.winner[r])).length;
const tally = (r) =>
  `${MODELS.map((m) => `<span class="chip ${m.key}">${esc(m.name)} ${wins(r)[m.key]}</span>`).join("")}${ties(r) ? `<span class="chip">비김 ${ties(r)}</span>` : ""}`;

function dots(n) {
  return `<span class="dots" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span><span class="score-n">${n}<span class="of"> / 5</span></span>`;
}

/** 지금 그림: 칸 밖으로 나가는 귀 · 뿔이 잘리지 않게 SVG 를 페이지에 바로 넣는다 (게임에서도 넘쳐 보인다) */
function currentSvg(c, label) {
  const svg = read(`current/${c.id}.svg`).trim();
  return svg.replace('<svg xmlns="http://www.w3.org/2000/svg" ', label ? `<svg role="img" aria-label="${esc(label)}" ` : '<svg aria-hidden="true" ');
}

function tile(kind, c, label, sub) {
  if (kind === "current") {
    return `<figure class="tile current">
      <figcaption><b>${esc(label)}</b>${sub ? `<span>${sub}</span>` : ""}</figcaption>
      <div class="art">${currentSvg(c, `${label}: ${c.name}`)}</div>
      <div class="mini" title="게임 안에서 보이는 크기">${currentSvg(c)}<span class="tiny">${currentSvg(c)}</span></div>
    </figure>`;
  }
  const dirs = kind === "current" ? [["", "current"]] : ROUNDS.map((r) => [`r${r}`, `round${r}/${kind}`]);
  const big = dirs
    .map(([cls, dir]) => {
      const src = `${dir}/${c.id}.svg`;
      return files.includes(src)
        ? `<img class="${cls}" src="${src}" alt="${esc(`${label}${cls ? ` ${cls.slice(1)}차` : ""}: ${c.name}`)}" width="100" height="100">`
        : `<span class="none ${cls}">그림 없음</span>`;
    })
    .join("");
  const mini = dirs
    .map(([cls, dir]) => {
      const src = `${dir}/${c.id}.svg`;
      return files.includes(src)
        ? `<img class="${cls}" src="${src}" alt="" width="40" height="40"><img class="${cls} tiny" src="${src}" alt="" width="28" height="28">`
        : "";
    })
    .join("");
  return `<figure class="tile ${kind}">
      <figcaption><b>${esc(label)}</b>${sub ? `<span>${sub}</span>` : ""}</figcaption>
      <div class="art">${big}</div>
      <div class="mini" title="게임 안에서 보이는 크기">${mini}</div>
    </figure>`;
}

function row(c) {
  const badge = both((r) => {
    const win = MODELS.find((m) => m.key === c.winner[r]);
    return win ? `<span class="pick ${win.key}">${esc(win.name)} 승</span>` : `<span class="pick tie">비김</span>`;
  });
  const notes = MODELS.map(
    (m) => `<div class="note ${m.key}">
      <h4>${esc(m.name)}</h4>
      <p>${both((r) => esc(c.notes[r][m.key]))}</p>
      <p class="said">${both((r) => {
        const d = reports[r][m.key][c.id]?.desc;
        return d ? `모델이 붙인 설명: “${esc(d)}”` : "모델이 붙인 설명 없음";
      })}</p>
    </div>`,
  ).join("\n    ");
  return `<article class="char" id="c-${c.id}">
    <header>
      <h3>${esc(c.name)}</h3>
      <span class="kind">${c.kind === "giant" ? "거인" : "아기"}</span>
      <span class="picks">${badge}</span>
    </header>
    <div class="tiles map-${c.map}">
    ${tile("current", c, "지금", "게임에 든 그림")}
    ${MODELS.map((m) => tile(m.key, c, m.name, both((r) => (c.winner[r] === m.key ? "고름" : "")))).join("\n    ")}
    </div>
    <div class="notes">
    ${notes}
    </div>
  </article>`;
}

const sections = MAPS.map((m) => {
  const chars = V.characters.filter((c) => c.map === m.id);
  return `<section class="map" aria-labelledby="h-${m.id}">
  <h2 id="h-${m.id}">${m.name} <small>${m.egg}에서 나오는 친구</small></h2>
  ${chars.map(row).join("\n  ")}
</section>`;
}).join("\n\n");

const scoreRows = V.criteria
  .map(
    (k) => `<tr>
  <th scope="row">${esc(k.name)}<small>${esc(k.what)}</small></th>
  ${MODELS.map((m) => `<td class="${m.key}">${dots(k.scores[m.key])}<p>${esc(k.notes[m.key])}</p></td>`).join("\n  ")}
</tr>`,
  )
  .join("\n");

const statRows = [
  ["고른 그림", (r, m) => `${wins(r)[m.key]} / ${V.characters.length}`],
  ["걸린 시간", (r, m) => `${num(usage[r][m.key].seconds)}초`],
  ["입력 토큰", (r, m) => num(usage[r][m.key].usage?.prompt_tokens)],
  ["출력 토큰", (r, m) => num(usage[r][m.key].usage?.completion_tokens)],
  ["그중 생각에 쓴 토큰", (r, m) => num(usage[r][m.key].usage?.completion_tokens_details?.reasoning_tokens)],
  ["비용", (r, m) => `$${cost(r, m.key).toFixed(2)}`],
  ["열리는 그림", (r, m) => `${V.characters.filter((c) => reports[r][m.key][c.id]?.renders).length} / ${V.characters.length}`],
  ["자동 검사에 걸린 곳", (r, m) => `${issuesOf(r, m.key)}곳`],
  ["그림 한 장 크기 (평균)", (r, m) => `${num(Math.round(V.characters.reduce((n, c) => n + (reports[r][m.key][c.id]?.bytes ?? 0), 0) / V.characters.length))} B`],
]
  .map(([label, f]) => `<tr><th scope="row">${label}</th>${MODELS.map((m) => ROUNDS.map((r) => `<td>${f(r, m)}</td>`).join("")).join("")}</tr>`)
  .join("\n");
const totalCost = MODELS.reduce((n, m) => n + ROUNDS.reduce((k, r) => k + cost(r, m.key), 0), 0);

const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>아기 친구 그림 모델 비교</title>
<meta name="claude:search" content="${esc(V.search)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gowun+Dodum&amp;family=Jua&amp;display=swap" rel="stylesheet">
<style>
:root {
  /* 배치: 맨 위에 결론과 점수, 그 아래로 지도마다 캐릭터 한 줄 (지금 · 모델 둘을 같은 크기 칸에 나란히) */
  --bg: #eef2f8;
  --surface: #ffffff;
  --ink: #232836;
  --muted: #5a6475;
  --line: #d5dce8;
  --astra: #0a7d70;
  --astra-soft: #dff5f1;
  --neon: #6a3fd6;
  --neon-soft: #ece5ff;
  --focus: #f4b400;
  --font-display: "Jua", "Gowun Dodum", "Malgun Gothic", system-ui, sans-serif;
  --font-body: "Gowun Dodum", "Malgun Gothic", "Apple SD Gothic Neo", system-ui, sans-serif;
  color-scheme: light;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #151925;
    --surface: #1f2534;
    --ink: #eef1f7;
    --muted: #a6b0c3;
    --line: #343d52;
    --astra: #4fd1c0;
    --astra-soft: #133a3a;
    --neon: #b39bff;
    --neon-soft: #2c2452;
    --focus: #ffcf3d;
    color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --bg: #151925;
  --surface: #1f2534;
  --ink: #eef1f7;
  --muted: #a6b0c3;
  --line: #343d52;
  --astra: #4fd1c0;
  --astra-soft: #133a3a;
  --neon: #b39bff;
  --neon-soft: #2c2452;
  --focus: #ffcf3d;
  color-scheme: dark;
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 17px;
  line-height: 1.65;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
main { max-width: 1040px; margin: 0 auto; padding: 28px 18px 72px; display: flex; flex-direction: column; gap: 36px; }
h1, h2, h3, h4 { margin: 0; text-wrap: balance; line-height: 1.25; }
h1 { font-family: var(--font-display); font-weight: 400; font-size: clamp(1.9rem, 5.4vw, 2.7rem); }
h2 { font-family: var(--font-display); font-weight: 400; font-size: 1.6rem; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }
h2 small { font-family: var(--font-body); font-size: 0.95rem; color: var(--muted); }
h3 { font-family: var(--font-display); font-weight: 400; font-size: 1.3rem; }
h4 { font-size: 1rem; font-weight: 400; font-family: var(--font-display); }
p { margin: 0; }
body[data-round="1"] .r2, body[data-round="2"] .r1 { display: none !important; }

.intro { display: flex; flex-direction: column; gap: 12px; }
.lede { color: var(--muted); max-width: 46em; }
.facts { display: flex; flex-wrap: wrap; gap: 8px; padding: 0; margin: 4px 0 0; list-style: none; }
.facts li { background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 3px 13px; font-size: 0.9rem; color: var(--muted); }

.verdict, .panel { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 24px 22px; display: flex; flex-direction: column; gap: 16px; }
.call { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; }
.call strong { font-family: var(--font-display); font-weight: 400; font-size: clamp(1.5rem, 4.6vw, 2.1rem); line-height: 1.2; }
.call strong.astra { color: var(--astra); }
.call strong.neon { color: var(--neon); }
.tally { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 0.95rem; color: var(--muted); font-variant-numeric: tabular-nums; }
.tally > span { display: inline-flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.chip { border-radius: 999px; padding: 2px 12px; border: 1px solid var(--line); color: var(--ink); }
.chip.astra { background: var(--astra-soft); color: var(--astra); border-color: transparent; }
.chip.neon { background: var(--neon-soft); color: var(--neon); border-color: transparent; }
.reasons, .panel ul, .panel ol { margin: 0; padding-left: 1.2em; display: flex; flex-direction: column; gap: 6px; max-width: 50em; }
.caveat { color: var(--muted); font-size: 0.95rem; max-width: 50em; }

.scroll { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; min-width: 560px; }
th, td { text-align: left; vertical-align: top; padding: 12px; border-top: 1px solid var(--line); }
thead th { border-top: 0; font-weight: 400; font-family: var(--font-display); font-size: 1.05rem; }
thead th.astra { color: var(--astra); }
thead th.neon { color: var(--neon); }
thead th.sub { font-family: var(--font-body); font-size: 0.9rem; color: var(--muted); padding-top: 0; }
thead th small { font-family: var(--font-body); color: var(--muted); }
tbody th { font-weight: 400; width: 26%; }
tbody th small { display: block; color: var(--muted); font-size: 0.85rem; line-height: 1.45; margin-top: 2px; }
td p { color: var(--muted); font-size: 0.92rem; line-height: 1.5; margin-top: 4px; }
.dots { display: inline-flex; gap: 4px; vertical-align: middle; }
.dots i { width: 13px; height: 13px; border-radius: 50%; border: 1.5px solid currentColor; opacity: 0.35; }
.dots i.on { background: currentColor; opacity: 1; }
td.astra .dots, td.astra .score-n { color: var(--astra); }
td.neon .dots, td.neon .score-n { color: var(--neon); }
.score-n { margin-left: 8px; font-variant-numeric: tabular-nums; }
.score-n .of { color: var(--muted); font-size: 0.85em; }
.stats td { font-variant-numeric: tabular-nums; white-space: nowrap; }
.stats tbody th { width: auto; }

.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; position: sticky; top: 0; z-index: 2; background: var(--bg); padding: 10px 0; border-bottom: 1px solid var(--line); }
.controls > span { color: var(--muted); font-size: 0.92rem; }
.seg { display: inline-flex; border: 1px solid var(--line); border-radius: 999px; overflow: hidden; background: var(--surface); }
.seg button { font: inherit; font-size: 0.95rem; color: var(--ink); background: none; border: 0; padding: 6px 16px; cursor: pointer; }
.seg button[aria-pressed="true"] { background: var(--ink); color: var(--bg); }
.seg button:focus-visible, summary:focus-visible { outline: 3px solid var(--focus); outline-offset: -3px; }

.map { display: flex; flex-direction: column; gap: 18px; }
.char { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.char header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
.kind { border-radius: 999px; padding: 1px 11px; font-size: 0.85rem; border: 1px solid var(--line); color: var(--muted); }
.picks { margin-left: auto; display: inline-flex; }
.pick { border-radius: 999px; padding: 2px 13px; font-size: 0.9rem; }
.pick.astra { background: var(--astra-soft); color: var(--astra); }
.pick.neon { background: var(--neon-soft); color: var(--neon); }
.pick.tie { border: 1px solid var(--line); color: var(--muted); }
.tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.tile { margin: 0; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.tile figcaption { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; min-height: 1.7em; }
.tile figcaption b { font-family: var(--font-display); font-weight: 400; font-size: 1.05rem; }
.tile figcaption > span { color: var(--muted); font-size: 0.82rem; }
.tile.astra figcaption b { color: var(--astra); }
.tile.neon figcaption b { color: var(--neon); }
.art { aspect-ratio: 1; border-radius: 14px; background: #ffffff; border: 1px solid var(--line); padding: 17% 8% 5%; }
.art img, .art svg { width: 100%; height: 100%; display: block; object-fit: contain; overflow: visible; }
.art .none { color: #8a93a5; font-size: 0.9rem; }
.mini { display: flex; align-items: flex-end; gap: 10px; min-height: 40px; padding: 6px 4px 0; }
.mini img, .mini svg { background: #ffffff; border-radius: 6px; overflow: visible; display: block; }
.mini > svg { width: 40px; height: 40px; }
.mini .tiny svg { width: 28px; height: 28px; }
body[data-bg="map"] .map-meadow :is(.art, .mini img, .mini svg) { background: linear-gradient(160deg, #d9f99d, #86efac 50%, #34d399); }
body[data-bg="map"] .map-sea :is(.art, .mini img, .mini svg) { background: linear-gradient(160deg, #a5f3fc, #38bdf8 55%, #0284c7); }
body[data-bg="map"] .map-space :is(.art, .mini img, .mini svg) { background: linear-gradient(160deg, #6366f1, #3730a3 50%, #6d28d9); }
.notes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.note { border-left: 4px solid var(--line); padding: 2px 0 2px 12px; display: flex; flex-direction: column; gap: 4px; font-size: 0.95rem; line-height: 1.55; min-width: 0; }
.note.astra { border-color: var(--astra); }
.note.neon { border-color: var(--neon); }
.note.astra h4 { color: var(--astra); }
.note.neon h4 { color: var(--neon); }
.said { color: var(--muted); font-size: 0.86rem; }

details { border: 1px solid var(--line); border-radius: 12px; padding: 10px 14px; }
summary { cursor: pointer; }
pre { margin: 12px 0 0; overflow-x: auto; max-height: 460px; font-size: 0.8rem; line-height: 1.5; white-space: pre-wrap; font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; color: var(--muted); }
code { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 0.88em; }
@media (max-width: 620px) {
  body { font-size: 16px; }
  .notes { grid-template-columns: 1fr; }
  .char { padding: 14px; }
  .tiles { gap: 8px; }
  .verdict, .panel { padding: 18px 16px; }
  .mini .tiny { display: none; }
  .controls > span { display: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .seg button { transition: background-color 0.15s, color 0.15s; }
}
</style>
</head>
<body data-bg="white" data-round="2">
<main>
  <header class="intro">
    <h1>아기 친구 그림, 두 모델에게 맡겨 봤어요</h1>
    <p class="lede">${esc(V.lede)}</p>
    <ul class="facts">
      ${V.facts.map((f) => `<li>${esc(f)}</li>`).join("\n      ")}
    </ul>
  </header>

  <section class="verdict" aria-labelledby="h-verdict">
    <h2 id="h-verdict">결론</h2>
    <div class="call">
      <strong class="${esc(V.winner)}">${esc(V.headline)}</strong>
    </div>
    <div class="tally">아홉 마리 가운데 고른 그림 ${both((r) => `${r}차 ${tally(r)}`)}</div>
    <ul class="reasons">
      ${V.reasons.map((r) => `<li>${esc(r)}</li>`).join("\n      ")}
    </ul>
    <div class="scroll">
      <table>
        <thead><tr><th scope="col">기준</th>${MODELS.map((m) => `<th scope="col" class="${m.key}">${esc(m.name)}</th>`).join("")}</tr></thead>
        <tbody>
${scoreRows}
        </tbody>
      </table>
    </div>
    <p class="caveat">${esc(V.caveat)}</p>
  </section>

  <div class="controls">
    <div class="seg" role="group" aria-label="몇 번째 그림을 볼지 고르기" data-set="round">
      <button type="button" id="round-1" aria-pressed="false" data-value="1">1차 · 처음 그린 그림</button>
      <button type="button" id="round-2" aria-pressed="true" data-value="2">2차 · 평을 듣고 고친 그림</button>
    </div>
    <div class="seg" role="group" aria-label="그림 바탕 고르기" data-set="bg">
      <button type="button" id="bg-white" aria-pressed="true" data-value="white">흰 바탕</button>
      <button type="button" id="bg-map" aria-pressed="false" data-value="map">지도 바탕</button>
    </div>
    <span>큰 그림 아래 작은 그림은 게임 안에서 보이는 크기예요.</span>
  </div>

${sections}

  <section class="panel" aria-labelledby="h-stats">
    <h2 id="h-stats">숫자로 보기</h2>
    <div class="scroll">
      <table class="stats">
        <thead>
          <tr><th scope="col" rowspan="2"></th>${MODELS.map((m) => `<th scope="colgroup" colspan="2" class="${m.key}">${esc(m.name)}<br><small><code>${esc(m.id)}</code></small></th>`).join("")}</tr>
          <tr>${MODELS.map(() => ROUNDS.map((r) => `<th scope="col" class="sub">${r}차</th>`).join("")).join("")}</tr>
        </thead>
        <tbody>
${statRows}
        </tbody>
      </table>
    </div>
    <p class="caveat">두 모델이 두 번씩 그린 값을 모두 더하면 $${totalCost.toFixed(2)}예요. ${esc(V.statsNote)}</p>
  </section>

  <section class="panel" aria-labelledby="h-brief">
    <h2 id="h-brief">두 모델에 보낸 지시문</h2>
    <ul>
      ${V.briefPoints.map((r) => `<li>${esc(r)}</li>`).join("\n      ")}
    </ul>
    <details>
      <summary>1차 지시문 전체 보기 (영어. 뒤에 붙인 지금 그림의 소스는 뺐어요)</summary>
      <pre>${esc(read("brief.md"))}</pre>
    </details>
    ${MODELS.map(
      (m) => `<details>
      <summary>2차에 ${esc(m.name)}에게 보낸 평 보기 (영어)</summary>
      <pre>${esc(read(`raw/${m.key}.round2.review.md`))}</pre>
    </details>`,
    ).join("\n    ")}
  </section>

  <section class="panel" aria-labelledby="h-next">
    <h2 id="h-next">다음에 할 수 있는 일</h2>
    <ol>
      ${V.next.map((r) => `<li>${esc(r)}</li>`).join("\n      ")}
    </ol>
  </section>
</main>
<script>
(function () {
  document.querySelectorAll(".seg").forEach(function (seg) {
    var buttons = seg.querySelectorAll("button");
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        document.body.dataset[seg.dataset.set] = b.dataset.value;
        buttons.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      });
    });
  });
})();
</script>
</body>
</html>
`;

mkdirSync(join(root, "page"), { recursive: true });
writeFileSync(join(root, "page", "index.html"), html);
writeFileSync(join(root, "page", "files.json"), JSON.stringify(["index.html", ...files], null, 2));
console.log("page/index.html", html.length, "chars,", files.length, "svg files");
