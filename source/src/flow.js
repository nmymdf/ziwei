// 老師傅的次第：看懂整個人 → 帶著他走進十二宮 → 走過一生 → 回頭看通不通 → 才回答窗口 → 另一位老師傅看整篇 → 不通就整篇重寫。
// say(messages, {max, temp}) 由外面給（考試程式或電腦版），這裡不管用哪個引擎。
import { wrong, copied, fixAge, drop, PAL, ageOf } from "./check.js";

const STAR = /紫微|天機|太陽|武曲|天同|廉貞|天府|太陰|貪狼|巨門|天相|天梁|七殺|破軍|文昌|文曲|左輔|右弼|祿存|擎羊|陀羅|火星|鈴星|地空|地劫|天魁|天鉞|天馬|化[祿權科忌]/;
const row = (t, head) => t.split("\n").map(l => l.replace(/^[\s*・\-#]+/, "").replace(/\*\*/g, "").trim()).filter(l => l.startsWith(head)).map(l => head + "：" + l.slice(head.length).replace(/^\s*(（[^）]*）|【[^】]*】)*\s*[：:]?\s*/, ""))[0];
const spans = chart => [...chart.matchAll(/^ {2}(\d+–\d+歲)/gm)].map(m => m[1]);
const norm = t => t.replace(/(\d+)\s*歲?\s*[-~～—–至到]\s*(\d+)\s*歲/g, "$1–$2歲");
// 根：放在誰身上都對的說法不算，退回重想，最多三次
const VAGUE = /證明|責任|承擔|安全感|價值|向外|向內|安頓|接納|圓滿|虧欠|焦慮|柔軟|溫柔|完美/;
export async function findRoot(say, m, open, log = () => { }) {
  let best = "", low = 9;
  for (let n = 0; n < 3 && low; n++) {
    const no = best && best.match(new RegExp(VAGUE, "g")), more = no ? `\n\n你上次寫的是：\n${best}\n「${[...new Set(no)].join("、")}」還是放在誰身上都對。丟掉這幾個詞，換一個角度，說出他真的會做的事。` : "";
    const x = fixAge(await say([...m, { role: "user", content: open.root + more }], { max: 200, temp: .6 + n * .1 }), open.chart), o = ["根", "代價", "命格"].map(k => row(x, k)).filter(Boolean).join("\n");
    const bad = (3 - o.split("\n").filter(Boolean).length) * 3 + (o.match(new RegExp(VAGUE, "g")) || []).length + (STAR.test(o) ? 2 : 0) + (/因為.+所以/.test(o) ? 0 : 2);
    log("找根", `${o}（${bad ? "還太空" : "可以"}）`); if (bad < low) { low = bad; best = o; }
  }
  return best;
}
// 有星名的那一行不算數：那是在講星，不是在講人。照抄示範的也不算數
const table = (keys, t, old = {}) => { const o = { ...old }; for (const k of keys) { const l = row(norm(t), k); if (l && l.length > k.length + 8 && !STAR.test(l) && !copied(l)) o[k] = l; } return o; };
const list = (keys, o) => keys.map(k => o[k]).filter(Boolean).join("\n");

export const baseOf = (open, heart) => [{ role: "system", content: open.mind }, { role: "user", content: open.head + "\n\n把整張盤看成一個人，寫下你的看盤心得。" }, { role: "assistant", content: heart }];
export async function readChart(say, open, log = () => { }) {
  const kid = ageOf(open.chart) <= 12, sys = { role: "system", content: open.mind }, u = c => ({ role: "user", content: c }), me = c => ({ role: "assistant", content: c }), fix = t => fixAge(t, open.chart);
  const m = [sys, u(open.chart + "\n\n" + open.read)];
  const line = async (t, given) => { for (const b of wrong(t, given)) t = await mend(say, t, b, given, log); return t; };
  let self = await line(fix(await say(m, { max: 900, temp: .5 })), open.chart); log("命格", self);
  if (kid) return { base: baseOf(open, self), heart: self };
  const root = await findRoot(say, [...m, me(self)], open, log); self += "\n\n" + root;
  // 從這裡起收起星盤，只帶著這個人走：看得到星，就會回去講星
  m.length = 0; m.push(sys, u("把整張盤看成一個人，寫下你看懂的這個人。"), me(self));
  const full = async (keys, ask, what) => { // 要一行一行齊全；缺的再問一次
    let o = table(keys, fix(await say([...m, u(ask)], { max: 1300, temp: .5 })));
    const no = keys.filter(k => !o[k]);
    if (no.length) { log("補", no.join("、")); o = table(no, fix(await say([...m, u(ask), me(list(keys, o)), u(`還缺：${no.join("、")}。只補這幾行，同樣的格式，從眼前這個人的根重新想，不要出現星名，不要借用示範裡的事。`)], { max: 700, temp: .4 })), o); }
    m.push(u(ask), me(list(keys, o))); log(what, list(keys, o)); return o;
  };
  const ages = spans(open.chart);
  let twelve = {};
  for (const w of open.walk) Object.assign(twelve, await full(PAL.filter(p => w.includes(`\n  ${p}：`)), w, "走進各宮"));
  let life = await full(ages, open.life, "一生");
  const back = fix(await say([...m, u(open.back)], { max: 900, temp: .3 })); log("回看", back);
  twelve = table(PAL, back, twelve); life = table(ages, back, life);
  const heart = await line(`【這個人】\n${self}\n\n【他走進十二宮】\n${list(PAL, twelve)}\n\n【他走過一生】\n${list(ages, life)}`, open.chart);
  // 後面每一篇都從這一份心得出發：同一個人，只讀一次
  return { base: baseOf(open, heart), heart };
}
// 事實錯了才改這一句；改完還是錯就拿掉
async function mend(say, text, b, given, log) {
  const s = b.s.trim(); if (!text.includes(s)) return text;
  const lab = (s.match(/^[^：，。]{2,8}：/) || [""])[0], para = text.split(/\n+/).find(p => p.includes(s)) || s;
  let n = await say([{ role: "system", content: "你替老師傅校稿。只改錯的地方，語氣不變，用台灣的繁體中文。不可以加上原來沒有的星、宮位、家人或往事。" }, { role: "user", content: `這一段：\n${para}\n\n其中這一句有錯：\n${s}\n\n錯在：${b.why}\n\n只回改好的那一句，不要說明。` }], { max: 220, temp: .3 });
  n = fixAge(n.trim().split("\n")[0].replace(/^[「『]([^「」『』]*)[」』]$/, "$1").trim(), given);
  if (lab && !n.startsWith(lab)) n = lab + n;
  if (n && !/[。！？」』]$/.test(n)) n += "。";
  const ok = n !== s && n.length > 6 && n.length < 2 * s.length + 20 && !wrong(n, given).length;
  log(ok ? "改錯" : "拿掉", `${b.why}\n  原：${s}${ok ? "\n  新：" + n : ""}`);
  return ok ? text.replace(s, () => n) : drop(text, s);
}
export async function writeView(say, { base }, open, view, log = () => { }) { // view = {focus, ask}；一生總論沒有 focus
  const given = view.focus ? open.chart + "\n\n" + view.focus : open.chart, q = (view.focus ? view.focus + "\n\n" : "") + view.ask;
  const draft = more => say([...base, { role: "user", content: q + more }], { max: 1900, temp: .6 }).then(t => fixAge(t, given));
  let text = await draft(""), tries = 0, note = "";
  for (; tries < 2; tries++) {
    const j = (await say([...base, { role: "user", content: q }, { role: "assistant", content: text }, { role: "user", content: open.judge }], { max: 160, temp: .1 })).trim(), bad = wrong(text, given);
    log("看整篇", `${j}${bad.length ? `（另有事實錯 ${bad.length} 句）` : ""}`);
    if (!/^\W*不通/.test(j) && bad.length < 4) break;
    note = [/^\W*不通/.test(j) ? j.replace(/^\W*不通[：:]?/, "") : "", ...bad.slice(0, 4).map(b => b.why)].filter(Boolean).join("；");
    text = await draft(`\n\n你剛才寫過一篇，旁邊的老師傅說不通：${note}。回到整個人重新想，整篇重寫，不要提這段批評。`);
  }
  for (const b of wrong(text, given)) text = await mend(say, text, b, given, log);
  for (const b of wrong(text, given)) { log("拿掉", b.why + "\n  " + b.s); text = drop(text, b.s); }
  return { text, rewrites: tries, left: wrong(text, given).length, words: (text.match(/[\u4e00-\u9fff]/g) || []).length };
}
