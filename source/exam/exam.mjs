// 考試：node exam/exam.mjs 誰 輸出資料夾 窗口,窗口…   引擎先開好：llama-server（網址用 LLM，預設 http://127.0.0.1:8091）
// 窗口：natal｜palace:田宅宮｜decadal｜age｜yearly｜monthly｜daily｜ask:問題
import fs from "node:fs"; import path from "node:path"; import * as OpenCC from "opencc-js"; import { load, birth } from "./load.mjs";
const [, , who, dir, items] = process.argv, URL_ = process.env.LLM || "http://127.0.0.1:8091", tw = OpenCC.Converter({ from: "cn", to: "tw" });
const E = await load(), b = birth(who), open = E.open(b); fs.mkdirSync(dir, { recursive: true });
let calls = 0, toks = 0;
async function say(messages, { max, temp }) {
  // 用串流收，免得讀題太久被當成斷線
  const r = await fetch(URL_ + "/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages, max_tokens: max, temperature: temp, stream: true, return_progress: true, cache_prompt: true, chat_template_kwargs: { enable_thinking: false } }) });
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
else { read = await E.readChart(say, open, log); fs.writeFileSync(hf, read.heart); console.log(`${who} 心得 ${sec(t0)}秒 ${calls}次 ${toks}字元`); }
for (const it of (items || "").split(",").filter(Boolean)) {
  const [kind, x] = it.split(":"), t = Date.now(); log("窗口", it);
  const v = kind === "natal" ? { focus: "", ask: open.natal } : E.view(b, { kind, ...(kind === "palace" ? { palace: x } : kind === "ask" ? { question: x } : {}) });
  const r = await E.writeView(say, read, open, v, log);
  fs.writeFileSync(path.join(dir, `${who}_${(x || kind).slice(0, 14)}.txt`), r.text); console.log(`${who} ${it} ${sec(t)}秒 ${r.words}字 重寫${r.rewrites} 剩錯${r.left}`);
}
