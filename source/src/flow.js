// 老師傅的次第：看懂整個人 → 帶著他走進十二宮 → 走過一生 → 才回答窗口 → 遮掉名字認人 → 認不出來就整篇重寫。
// say(messages, {max, temp}) 由外面給（考試程式或電腦版），這裡不管用哪個引擎。
import { wrong, fixAge, drop, PAL, ageOf } from "./check.js"; import { DECOY, WHOSE } from "./mind.js";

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
    const x = fixAge(await say([...m, { role: "user", content: open.root + more }], { max: 260, temp: .6 + n * .1 }), open.chart), o = ["根", "本事", "代價", "命格"].map(k => row(x, k)).filter(Boolean).join("\n");
    const bad = (4 - o.split("\n").filter(Boolean).length) * 3 + (o.match(new RegExp(VAGUE, "g")) || []).length + (STAR.test(o) ? 2 : 0) + (/因為.+所以/.test(o) ? 0 : 2);
    log("找根", `${o}（${bad ? "還太空" : "可以"}）`); if (bad < low) { low = bad; best = o; }
  }
  return best;
}
// 有星名的那一行不算數：那是在講星，不是在講人。照抄示範的也不算數
const HOLLOW = /轉化|轉換成|掌控感|安全感|證明自己|自我價值|內在的/, near = (x, y) => { const p = t => t.replace(/[^\u4e00-\u9fff]/g, ""), a = p(x), b = p(y); for (let i = 0; i + 8 <= a.length; i++) if (b.includes(a.slice(i, i + 8))) return true; return false; };
// 講星的、空的、和別面說一樣的話的，都不算數，退回重想。loose：第二次還是這樣就先收下，不要空著
const table = (keys, t, old = {}, loose) => { const o = { ...old }; for (const k of keys) { const l = row(norm(t), k); if (l && l.length > k.length + 8 && !STAR.test(l) && (loose || !HOLLOW.test(l) && !Object.entries(o).some(([q, v]) => q !== k && near(v, l)))) o[k] = l; } return o; };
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
  const full = async (keys, ask, what, seen = {}) => { // 要一行一行齊全；缺的再問一次
    let o = table(keys, fix(await say([...m, u(ask)], { max: 1300, temp: .6, fresh: true })), seen);
    const no = keys.filter(k => !o[k]);
    if (no.length) { log("補", no.join("、")); o = table(no, fix(await say([...m, u(ask), me(list(keys, o)), u(`${no.join("、")}還沒看通。只寫這幾行，同樣的格式，從這個人的根重新想一件別面沒說過、看得見的事。不要星名，不要「轉化」這類抽象的詞。`)], { max: 700, temp: .7, fresh: true })), o, true); }
    for (const k of keys.filter(k => !o[k])) { // 還是沒有就一行一行問，十二宮、每個大限都不可以空著
      const x = fix(await say([...m, u(ask), me(list(keys, o) || "（想一想）"), u(`現在只寫「${k}」這一行，兩句話，說看得見的事，不要星名。`)], { max: 200, temp: .6, fresh: true })).split("\n").map(l => l.trim()).filter(Boolean).slice(0, 2).join("");
      o[k] = (row(norm(x), k) || `${k}：${x}`).split(/(?<=。)/).filter(z => !STAR.test(z)).join("") || `${k}：`; log("單問", o[k]);
    }
    log(what, list(keys, o)); return o;
  };
  const ages = spans(open.chart);
  let twelve = {};
  for (const w of open.walk) twelve = await full(PAL.filter(p => w.includes(`\n  ${p}：`)), w, "走進各宮", twelve); // 各走各的，不看前面寫過的，免得抄自己
  let life = await full(ages, open.life, "一生");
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
const rootOf = heart => (heart.match(/^\W*根[：:]\s*(.+)$/m) || [])[1] || "";
// 認人：把他的根混在幾個別人的根裡，只給文章，看認不認得出來。位置照文章長度排，不固定
async function whose(say, text, root) {
  const other = DECOY.filter(d => !near(d, root)).filter((d, i) => (i + root.length) % 2 === 0).slice(0, 3), k = text.length % (other.length + 1), all = [...other.slice(0, k), root, ...other.slice(k)];
  const plain = text.replace(new RegExp(STAR.source, "g"), "○");
  const r = await say([{ role: "user", content: `${WHOSE}\n\n${plain}\n\n${all.map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\n只回一個號碼。` }], { max: 8, temp: 0 });
  const n = +(r.match(/\d/) || [0])[0]; return { ok: n === k + 1, got: all[n - 1] || r };
}
// 把心得裡「這一面」和相連的兩面接進題目：文章是從讀通的那個人長出來的，不是重新看這一宮
function linked(heart, focus) {
  const m = focus.match(/【現在看的窗口】本命(\S+?宮)/), out = [], pals = m ? [m[1]] : [...focus.matchAll(/這個問題碰到(\S+?宮)/g)].map(x => x[1]);
  if (m) { const t = focus.match(/心事一路走 (\S+?宮) → (\S+?宮)/), f = focus.match(/把心事帶進來的是(\S+?宮)/); if (t) pals.push(t[2]); if (f) pals.push(f[1]); }
  const place = focus.match(/這個窗口落在本命(\S+?宮)/), ji = focus.match(/掛心的地方，\S+?化忌到(\S+?宮)/); // 走到某一季：主場那一面、掛心那一面
  if (place) pals.push(place[1]); if (ji) pals.push(ji[1]);
  [...new Set(pals)].slice(0, 3).forEach((p, i) => { const l = row(heart, p); if (l) out.push(m && i ? `相連的一面，${l}` : l); });
  if (!m) { const d = heart.match(new RegExp(`^${(focus.match(/現在是(\d+–\d+歲)/) || [])[1] || "無"}：.*$`, "m")); if (d) out.push(`現在這十年，${d[0]}`); }
  return out.length ? `你的心得裡，已經看見：\n${out.join("\n")}\n\n` : "";
}
export async function writeView(say, { base, heart }, open, view, log = () => { }) { // view = {focus, ask}；一生總論沒有 focus
  const given = view.focus ? open.chart + "\n\n" + view.focus : open.chart, q = (view.focus ? view.focus + "\n\n" + linked(heart, view.focus) : "") + view.ask, root = rootOf(heart);
  const draft = more => say([...base, { role: "user", content: q + more }], { max: 1900, temp: .6, fresh: true }).then(t => fixAge(t, given));
  let text = await draft(""), tries = 0;
  for (; tries < 2; tries++) {
    const w = root ? await whose(say, text, root) : { ok: true }, bad = wrong(text, given);
    log("認人", `${w.ok ? "認得出是他" : "認成：" + w.got}${bad.length ? `（事實錯 ${bad.length} 句：${bad.map(b => b.why).join("；")}）` : ""}`);
    if (w.ok && bad.length < 4) break;
    text = await draft(`\n\n你剛才寫過一篇，${w.ok ? "事實錯太多：" + bad.slice(0, 4).map(b => b.why).join("；") : `別人讀了，認不出是他。他的根是「${root.replace(/。$/, "")}」`}。回到他的根，整篇重寫。`);
  }
  for (const b of wrong(text, given)) text = await mend(say, text, b, given, log);
  for (const b of wrong(text, given)) { log("拿掉", b.why + "\n  " + b.s); text = drop(text, b.s); }
  return { text, rewrites: tries, left: wrong(text, given).length, words: (text.match(/[\u4e00-\u9fff]/g) || []).length };
}
