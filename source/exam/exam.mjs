// 考試：node exam/exam.mjs 誰 輸出資料夾 窗口,窗口…   引擎先開好：llama-server（網址用 LLM，預設 http://127.0.0.1:8091）
// SLOT=0 或 1：讀盤和寫稿固定用這一格，開口寫和逐條對放在第 2、3 格（引擎開 4 格），免得把讀好的盤擠掉
// MODEL=gemma（預設）或 qwen：用哪個模型的脾氣（src/model.js）
// 窗口：natal｜palace:田宅宮｜decadal｜age｜yearly｜monthly｜daily｜ask:問題
import fs from "node:fs"; import { createHash } from "node:crypto"; import path from "node:path"; import * as OpenCC from "opencc-js"; import { load, birth } from "./load.mjs";
const [, , who, dir, items] = process.argv, URL_ = process.env.LLM || "http://127.0.0.1:8091", tw = OpenCC.Converter({ from: "cn", to: "tw" });
const M = process.env.MODEL || "gemma";
const E = await load(), b = birth(who), model = { ...(E.MODELS[M] || {}), ...(process.env.DEMO === "0" ? { demo: false } : {}) }, open = E.open(b); fs.mkdirSync(dir, { recursive: true });
let calls = 0, toks = 0;
// 問過的存起來，中途斷掉可以接著考。改了教材，題目不同，自然會重問
const mem = path.join(dir, ".記住"); fs.mkdirSync(mem, { recursive: true });
async function say(messages, opt) {
  const f = path.join(mem, createHash("sha1").update((M === "gemma" ? M : "") + who + JSON.stringify([messages, opt])).digest("hex"));
  if (fs.existsSync(f)) return fs.readFileSync(f, "utf8");
  for (let n = 0; ; n++) try { const t = await ask(messages, opt); fs.writeFileSync(f, t); return t; } catch (e) { if (n > 4) throw e; await new Promise(r => setTimeout(r, 20000)); }
}
async function ask(messages, { max, temp, fresh }) { // fresh：不要照抄題目和自己寫過的長句
  // 用串流收，免得讀題太久被當成斷線
  const r = await fetch(URL_ + "/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages, max_tokens: max, temperature: temp, ...(model.sample ? temp > .3 ? model.sample : {} : fresh ? { dry_multiplier: .6, dry_base: 1.75, dry_allowed_length: 8, dry_penalty_last_n: 8192 } : {}), stream: true, return_progress: true, ...(process.env.SLOT ? { id_slot: +process.env.SLOT + (messages[0].role === "user" || messages.length === 2 && max <= 220 ? 2 : 0) } : {}), cache_prompt: true, chat_template_kwargs: { enable_thinking: false } }) });
  if (!r.ok) throw Error(await r.text());
  let buf = "", text = "", end = ""; const dec = new TextDecoder();
  for await (const c of r.body) { buf += dec.decode(c, { stream: true }); const ls = buf.split("\n"); buf = ls.pop(); for (const l of ls) if (l.startsWith("data: {")) { const x = JSON.parse(l.slice(6)).choices?.[0]; if (x?.delta?.content) { text += x.delta.content; toks++; } if (x?.finish_reason) end = x.finish_reason; } }
  calls++; if (end === "length") log("寫到上限被切斷", String(max));
  return tw(text.replace(/<think>[\s\S]*?<\/think>/g, "").trim());
}
const logf = path.join(dir, `${who}_紀錄.txt`), log = (a, t) => fs.appendFileSync(logf, `〔${a}〕${t}\n`);
const hf = path.join(dir, `${who}_心得.txt`); let read;
const t0 = Date.now(), sec = t => Math.round((Date.now() - t) / 1000);
if (fs.existsSync(hf)) { const heart = fs.readFileSync(hf, "utf8"); read = { heart, base: E.baseOf(open, heart) }; }
else { read = await E.readChart(say, open, log, model); fs.writeFileSync(hf, read.heart); console.log(`${who} 心得 ${sec(t0)}秒 ${calls}次 ${toks}字元`); }
const sf = path.join(dir, `${who}_說過.txt`); read.said = fs.existsSync(sf) ? JSON.parse(fs.readFileSync(sf, "utf8")) : [];
for (const it of (items || "").split(",").filter(Boolean)) {
  const [kind, x] = it.split(":"), t = Date.now(); log("窗口", it);
  const v = kind === "natal" ? { focus: "", ask: open.natal } : E.view(b, { kind, ...(kind === "palace" ? { palace: x } : kind === "ask" ? { question: x } : {}) });
  const r = await E.writeView(say, read, open, v, log, model);
  fs.writeFileSync(path.join(dir, `${who}_${(x || kind).slice(0, 14)}.txt`), r.text); read.said = [...read.said.filter(s => s.name !== (x || kind)), { name: x || kind, gist: r.gist, text: r.text }]; fs.writeFileSync(sf, JSON.stringify(read.said)); console.log(`${who} ${it} ${sec(t)}秒 ${r.words}字 重寫${r.rewrites} 剩錯${r.left} 不合${r.no.length}`);
}
