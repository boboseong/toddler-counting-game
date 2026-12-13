/*
 * 요청 본문(messages JSON)을 OpenRouter 의 한 모델에 보내고 답을 받아 적는다 (흘려 받기).
 *   node model-compare/scripts/ask.mjs <model-id> <messages.json> <out-prefix>
 * 환경 변수 OPENROUTER_API_KEY 가 있어야 한다. 답은 <out-prefix>.md, 쓴 양은 <out-prefix>.usage.json 에 적는다.
 */
import { readFileSync, writeFileSync } from "node:fs";

const [model, messagesPath, outPrefix] = process.argv.slice(2);
const key = process.env.OPENROUTER_API_KEY;
if (!key) {
  console.error("OPENROUTER_API_KEY 가 없어요");
  process.exit(1);
}
const messages = JSON.parse(readFileSync(messagesPath, "utf8"));
const started = Date.now();
const ctrl = new AbortController();
const timer = setTimeout(() => ctrl.abort(), 28 * 60 * 1000);

const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  signal: ctrl.signal,
  headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
  body: JSON.stringify({
    model,
    messages,
    stream: true,
    // 잔액에 맞춰 줄일 수 있다 (MAX_TOKENS 환경 변수). 기본은 64000
    max_tokens: Number(process.env.MAX_TOKENS) || 64000,
    reasoning: { effort: "high" },
    usage: { include: true },
  }),
});
if (!res.ok || !res.body) {
  const t = await res.text();
  console.error("HTTP", res.status, t.slice(0, 800));
  writeFileSync(`${outPrefix}.usage.json`, JSON.stringify({ model, error: `HTTP ${res.status}`, body: t.slice(0, 2000) }, null, 2));
  process.exit(1);
}

let text = "";
let reasoningChars = 0;
let usage = null;
let served = null;
let finish = null;
let err = null;
let buf = "";
const dec = new TextDecoder();
for await (const chunk of res.body) {
  buf += dec.decode(chunk, { stream: true });
  let nl;
  while ((nl = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line.startsWith("data:")) continue;
    const data = line.slice(5).trim();
    if (data === "[DONE]") continue;
    let j;
    try {
      j = JSON.parse(data);
    } catch {
      continue;
    }
    if (j.error) err = j.error;
    if (j.model) served = j.model;
    if (j.usage) usage = j.usage;
    const c = j.choices?.[0];
    if (!c) continue;
    if (c.finish_reason) finish = c.finish_reason;
    const d = c.delta ?? {};
    if (typeof d.content === "string") text += d.content;
    if (typeof d.reasoning === "string") reasoningChars += d.reasoning.length;
  }
}
clearTimeout(timer);
const seconds = Math.round((Date.now() - started) / 1000);
writeFileSync(`${outPrefix}.md`, text);
writeFileSync(`${outPrefix}.usage.json`, JSON.stringify({ model, served, finish, seconds, reasoningChars, usage, error: err }, null, 2));
console.log(model, "| served", served, "| finish", finish, "|", seconds, "s | chars", text.length, "| usage", JSON.stringify(usage), err ? `| error ${JSON.stringify(err)}` : "");
