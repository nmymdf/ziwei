// 同一題寫 N 份，再讓它自己挑：node exam/three.mjs 誰 輸出資料夾 窗口,窗口…   引擎先開好：llama-server（網址用 LLM，預設 http://127.0.0.1:8091）
// SLOT=0 或 1：讀盤和寫稿固定用這一格，開口寫和逐條對放在第 2、3 格（引擎開 4 格），免得把讀好的盤擠掉
// MODEL=gemma（預設）或 qwen：用哪個模型的脾氣（src/model.js）
// 窗口：natal｜palace:田宅宮｜decadal｜age｜yearly｜monthly｜daily｜ask:問題
import fs from "node:fs"; import { createHash } from "node:crypto"; import path from "node:path"; import * as OpenCC from "opencc-js"; import { load, birth } from "./load.mjs";
const [, , who, dir, items, N = 3] = process.argv, URL_ = process.env.LLM || "http://127.0.0.1:8091", tw = OpenCC.Converter({ from: "cn", to: "tw" });
const M = process.env.MODEL || "gemma";
const E = await load(), b = birth(who), model = { ...(E.MODELS[M] || {}), ...(process.env.DEMO === "0" ? { demo: false } : {}), rewrite: 0 }, open = E.open(b); fs.mkdirSync(dir, { recursive: true });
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
const sec = t => Math.round((Date.now() - t) / 1000), heart = fs.readFileSync(path.join(dir, `${who}_心得.txt`), "utf8");
// 只回一個數字，看它對每個數字有多少把握（temp 0，不用真的寫字）
async function odds(content, keys) {
  const r = await fetch(URL_ + "/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: [{ role: "user", content }], max_tokens: 1, temperature: 0, logprobs: true, top_logprobs: 20, cache_prompt: true, chat_template_kwargs: { enable_thinking: false } }) });
  const l = (await r.json()).choices[0].logprobs.content[0].top_logprobs, p = keys.map(k => l.filter(x => x.token.trim() === k).reduce((a, x) => a + Math.exp(x.logprob), 0)), z = p.reduce((a, x) => a + x, 0) || 1; return p.map(x => x / z);
}
for (const it of items.split(",")) {
  const [kind, x] = it.split(":"), v = E.view(b, { kind, ...(kind === "palace" ? { palace: x } : kind === "ask" ? { question: x } : {}) }), me = E.mine(heart, v), out = [];
  for (let n = 1; n <= +N; n++) { const t = Date.now(), r = await E.writeScene((m, o) => say(m, { ...o, n }), { heart }, open, v, log, model); out.push({ text: r.text, no: r.no, left: r.left }); console.log(`${who} ${it} 第${n}份 ${sec(t)}秒 ${r.words}字 不合${r.no.length}`); }
  const t = Date.now(); for (const o of out) { const p = await odds(`這篇話是一位看盤老師傅當面說給客人聽的。\n\n${o.text}\n\n客人是這樣的人：${me}\n${v.q ? `他問的是：${v.q}\n` : ""}\n這篇話有多像在對「這個人」說，換一個人就不成立，而且說得到心裡去？1 是誰都能用的空話，9 是句句都是他。只回一個數字。`, [..."123456789"]); o.rate = p.reduce((a, x, i) => a + x * (i + 1), 0); }
  const t1 = sec(t), w = out.map(() => 0);
  for (let i = 0; i < out.length; i++) for (let j = 0; j < out.length; j++) if (i !== j) { const p = await odds(`客人是這樣的人：${me}\n${v.q ? `他問的是：${v.q}\n` : ""}兩位師傅各對他說了一篇話。\n\n【第 1 篇】\n${out[i].text}\n\n【第 2 篇】\n${out[j].text}\n\n哪一篇更像認識他三十年的人說的：看得見他這個人、有實事、少空話、前後不打架？只回 1 或 2。`, ["1", "2"]); w[i] += p[0]; w[j] += p[1]; }
  out.forEach((o, i) => o.win = w[i] / (2 * (out.length - 1))); fs.writeFileSync(path.join(dir, `${who}_${(x || kind).slice(0, 14)}_三份.json`), JSON.stringify(out, null, 1));
  console.log(`  打分用${t1}秒、兩兩比用${sec(t) - t1}秒：`, out.map((o, i) => `第${i + 1}份 打分${o.rate.toFixed(2)} 勝率${o.win.toFixed(2)} 不合${o.no.length}`).join("；"));
}
