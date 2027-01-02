// 老師傅的次第：看懂整個人 → 帶著他走進十二宮 → 走過一生 → 才回答窗口 → 遮掉名字認人 → 認不出來就整篇重寫。
// say(messages, {max, temp}) 由外面給（考試程式或電腦版），這裡不管用哪個引擎。
import { SIDE } from "./whole.js"; import { wrong, fixAge, drop, PAL, ageOf, sentences } from "./check.js"; import { DECOY, WHOSE, GIST, PICK, TELL, CLASH } from "./mind.js"; import { MASTER, seeText, SPEAK, HEAVY, RASH, only, stray, CLICHE, SPEAK_SHORT } from "./scene.js"; import { demoFor, demoText, PROPS } from "./demo.js"; import { FOREIGN } from "./model.js";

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
const HOLLOW = /身體發出|轉化|疑慮|邊界|能量|節奏|轉換成|掌控感|安全感|證明自己|自我價值|內在的/, near = (x, y) => { const p = t => t.replace(/[^\u4e00-\u9fff]/g, ""), a = p(x), b = p(y); for (let i = 0; i + 8 <= a.length; i++) if (b.includes(a.slice(i, i + 8))) return true; return false; };
// 講星的、空的、和別面說一樣的話的，都不算數，退回重想。loose：第二次還是這樣就先收下，不要空著
// 它常把一宮的幾句分成幾行寫：接回同一行，空一行才算完
const glue = (keys, t) => { const out = []; let on = false; for (const l of t.split("\n").map(x => x.trim().replace(/^[*・\-#\s]+/, "").replace(/\*\*/g, ""))) { if (keys.some(k => l.startsWith(k))) { out.push(l); on = true; } else if (!l) on = false; else if (on) out[out.length - 1] += l; } return out.join("\n"); };
const table = (keys, t, old = {}, loose) => { t = glue(keys, norm(t)); const o = { ...old }; for (const k of keys) { const l = row(t, k); if (l && l.length > k.length + 8 && !STAR.test(l) && (loose || !HOLLOW.test(l) && !Object.entries(o).some(([q, v]) => q !== k && near(v, l)))) o[k] = l; } return o; };
// 三宮以上都出現的四字說法 → [[宮, 說法]]，前兩宮不算
const PLAIN = /這樣|的時候|別人|自己|因為|所以|結果|如果|他會|不會|他的|事情|他在|地方|起來|得到|付出|朋友|家裡|身體|做事|工作|對方|長輩|同伴|什麼|一個/;
export function worn(o) {
  const m = new Map(); for (const [k, v] of Object.entries(o)) for (const c of v.split(/[^\u4e00-\u9fff]+/)) for (let i = 0; i + 4 <= c.length; i++) { const w = c.slice(i, i + 4); if (!PLAIN.test(w)) m.set(w, (m.get(w) || new Set()).add(k)); }
  const out = new Map(); [...m].filter(x => x[1].size > 2).sort((x, y) => y[1].size - x[1].size).forEach(([w, ks]) => [...ks].slice(2).forEach(k => out.has(k) || out.set(k, w))); return [...out];
}
const list = (keys, o) => keys.map(k => o[k]).filter(Boolean).join("\n");

// 選擇題抓不到「三宮湊錯」，這一關用字面對：連著列三宮，一定要是同一股氣；說力量聚在哪裡，一定要是最有力的那一股
const SHORT = [["命", "財", "官"], ["夫", "遷", "福"], ["兄", "疾", "田"], ["子", "僕", "父"]], ONE = "(命宮?|財帛?|官祿?|夫妻|遷移|福德|兄弟|疾厄|田宅|子女|僕役|父母)宮?";
export function trio(t, top) {
  const out = []; for (const c of t.split(/[，。；！？\n]/)) for (const m of c.matchAll(new RegExp(`${ONE}[、與和]${ONE}[、與和]${ONE}`, "g"))) {
    const k = m.slice(1, 4).map(x => x[0]), g = SHORT.findIndex(s => k.every(x => s.includes(x)));
    if (g < 0) { if (/三宮|一氣|一股|相連|相通|這口氣|承上啟下|立身|撐住|相處/.test(c)) out.push(`「${m[0]}」不是同一股氣`); } else if (g !== top && /力量|最有力|最順|得力|最強|厚實/.test(c) && !/費力|吃力|受磨/.test(c)) out.push(`力量不是聚在「${m[0]}」`);
  } return out;
}
// 讀盤對答案：只看它自己寫的那段話，選錯才算認錯；沒說到也要補
export async function misread(say, self, quiz) {
  const out = []; for (const x of quiz) { const n = +((await say([{ role: "user", content: `讀這段話，再回答一個選擇題。\n\n${self}\n\n${x.q}\n${[...x.opt, "沒有說"].map((o, i) => `${i + 1}. ${o}`).join("\n")}\n\n只回一個號碼。` }], { max: 4, temp: 0 })).match(/\d/) || [0])[0]; if (x.opt[n - 1] !== x.right) out.push(`${x.say}，你${x.opt[n - 1] ? `寫成「${x.opt[n - 1]}」` : "沒有說到"}`); }
  return out;
}
export const baseOf = (open, heart) => [{ role: "system", content: open.mind }, { role: "user", content: open.head + "\n\n把整張盤看成一個人，寫下你的看盤心得。" }, { role: "assistant", content: heart }];
export async function readChart(say, open, log = () => { }, model = {}) {
  const kid = ageOf(open.chart) <= 12, sc = model.scene && !kid, sys = { role: "system", content: sc ? MASTER : open.mind }, u = c => ({ role: "user", content: c }), me = c => ({ role: "assistant", content: c }), fix = t => fixAge(t, open.chart);
  const m = [sys, u(open.chart + "\n\n" + (sc ? open.meet : open.read))], tic = t => model.tics && (t.match(model.tics) || []);
  const line = async (t, given) => { for (const b of [...wrong(t, given), ...alien(t)]) t = await mend(say, t, b, given, log); return t; };
  let self = await line(fix(await say(m, { max: 900, temp: .5 })), open.chart); log("命格", self);
  if (kid) return { base: baseOf(open, self), heart: self };
  // 命格先對過盤，才准往下走：認錯一條就整段重想；最後把算好的那幾條放在最前面，後面每一篇都以它為準
  if (open.core) {
    let best = null;
    for (let t = 0; t < 3; t++) {
      const no = [...trio(self, open.core.top).map(x => `${x}；${open.core.lines[0]}`), ...await misread(say, self, open.core.quiz)]; log("對命格", no.length ? `認錯 ${no.length} 條：${no.join("；")}` : "和盤都合");
      if (!best || no.length < best.n) best = { n: no.length, self }; if (!no.length || t > 1) break;
      self = await line(fix(await say([...m, me(self), u(`這幾件和盤上算好的不合：\n${no.map(x => "・" + x).join("\n")}\n整段重寫，從這幾件重新想通：他為什麼會這樣活。格式和字數一樣。`)], { max: 900, temp: .5 + t * .1 })), open.chart);
    }
    self = `盤上算好的（以這幾條為準）：${open.core.lines.join("；")}。\n\n${best.self}`;
  }
  const root = await findRoot(say, [...m, me(self)], open, log); self += "\n\n" + root;
  // 從這裡起收起星盤，只帶著這個人走：看得到星，就會回去講星
  m.length = 0; m.push(sys, u("把整張盤看成一個人，寫下你看懂的這個人。"), me(self));
  // 一格一格走。跟抄筆記、太空、和別面說一樣的，退回重想，最多三次
  const mimic = (l, x) => x.no.filter(w => l.includes(w)).length > 1 || /順多|難多|一半一半|平平常常|好處送|心事(會)?壓|宮/.test(l.slice(x.k.length));
  const walk = async (items, what, every) => {
    const got = {}; let talk = [];
    for (const [n, x] of items.entries()) {
      if (n % every === 0) talk = [...m];
      talk.push(u(sc && /①____|①…/.test(x.q) ? x.q.replace("\n\n現在走到", "\n" + open.plain + "\n現在走到") : x.q)); let l = "", why = "", form = true;
      for (let t = 0; t < 3; t++) {
        const r = table([x.k], fix(await say([...talk, ...(why ? (form ? [me(l), u(`${why}。整行重寫，格式一樣。`)] : [me("（想一想）"), u(`只寫這一行，把每個空格填滿：\n${x.k}：①____。②____。③____。因為____。所以____。`)]) : [])], { max: 260, temp: .6 + t * .1, fresh: true })), {}, true)[x.k] || "", dup = Object.values(got).find(v => near(v, r));
        l = r || l; form = /①.+②.+③/.test(r); why = !form ? "照①②③因為所以的樣子填，不要星名" : mimic(r, x) ? "這是在抄筆記，不是在說人。說他實際上會做什麼、結果怎樣，不要出現筆記裡的話，也不要出現宮名" : dup ? "這句話前面已經說過了，說這裡才有的事" : HOLLOW.test(r) ? `「${r.match(HOLLOW)[0]}」太空了，換成看得見的事` : sc && (FOREIGN.test(r) || tic(r).length > 1) ? `「${(r.match(FOREIGN) || tic(r)).slice(0, 2).join("、")}」不是平常人講話的字，換成大白話` : "";
        if (!why && x.ban && new RegExp(x.ban).test(r)) why = `那個年紀不會有「${r.match(new RegExp(x.ban))[0]}」這種事，換成那個年紀的人和事`;
        if (!why && (x.v === "順多" || x.v === "難多")) { const n = +((await say([{ role: "user", content: `${r}\n\n${PICK.row}\n\n只回一個號碼。` }], { max: 4, temp: 0 })).match(/\d/) || [0])[0]; if (n === (x.v === "順多" ? 2 : 1)) why = x.v === "順多" ? "他在這裡是順的多，你寫成在受苦。說他憑什麼本事得到什麼，難處最多帶一句" : "他在這裡是難的多，你說得太順。照實說難在哪裡、賠掉什麼"; }
        if (!why) break; log("再想", `${x.k}：${why}\n  ${r}`);
      }
      talk.push(me(l || `${x.k}：`)); got[x.k] = l || `${x.k}：`; log(what, got[x.k]);
    }
    return got;
  };
  const ages = open.life.map(x => x.k), twelve = await walk(open.walk, "走進", 3); // 三宮一口氣；換一口氣就從頭看這個人，免得抄自己
  for (const [k, w] of worn(twelve)) { // 同一個說法貼在三宮以上：只留最先的兩宮，其餘換成那一宮自己的事
    const x = fix(await say([sys, u("把整張盤看成一個人，寫下你看懂的這個人。"), me(self), u(open.walk.find(q => q.k === k).q), me(twelve[k]), u(`「${w}」這個說法，好幾宮都用過了。${k}重寫一行，三句，說這一宮才有的實事，不要再用這個說法，也不要星名。`)], { max: 260, temp: .7, fresh: true })), l = row(norm(x), k);
    if (l && l.length > 20 && !STAR.test(l) && !l.includes(w)) { log("換說法", `${k}（${w}）→ ${l}`); twelve[k] = l; }
  }
  const life = await walk(open.life, "走過", 99);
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
  return ok ? text.replace(s, () => n) : b.soft ? text : drop(text, s); // soft：只是說重了，改不好就留著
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
// 前後相反只比「勸他怎麼做」：得和付本來就一體兩面，拿來比會誤抓
// 逐條對：只看文章，一次問一個小小的選擇題。問它「寫得通不通」它一定說通，問「誰影響誰」才問得出真話
// 前後打架：先把「說他是怎樣的人」「勸他的事」抄成一條一條，再兩條兩條看。只問「有沒有打架」它一定說沒有
export async function quarrel(say, text) {
  const t = await say([{ role: "user", content: `${text}\n\n把這篇話裡兩種句子抄出來，一行一條，每條二十五字內，最多八條：\n性：說他這個人是怎樣的性子\n勸：教他去做、或不要去做的事\n每行用「性：」或「勸：」開頭。` }], { max: 320, temp: .1 }), l = [...new Set((t.match(/^[\s・\-\d.、]*[性勸][：:].+$/gm) || []).map(x => x.replace(/^[\s・\-\d.、]*/, "").trim()))].slice(0, 8), out = [];
  if (l.length < 2) return out;
  const r = await say([{ role: "user", content: `同一位師傅對同一個人說的幾句話：\n${l.map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\n哪兩句最不能同時成立（一句叫他做、一句叫他別做同一件事；或一句說他膽小、一句說他愛衝）？只回兩個號碼，中間用逗號。都合得來就回 0。` }], { max: 8, temp: 0 }), m = r.match(/([1-8])\D+([1-8])/);
  if (!m || m[1] === m[2] || !l[m[1] - 1] || !l[m[2] - 1]) return out;
  const [x, y] = [l[m[1] - 1], l[m[2] - 1]].map(z => z.slice(2)), sure = await say([{ role: "user", content: `甲：${x}\n乙：${y}\n\n一個人聽了甲又聽了乙，會不會不知道該聽哪一句，或覺得師傅前後說反了？\n1. 會\n2. 不會，兩句合得起來\n\n只回一個號碼。` }], { max: 4, temp: 0 });
  return /1/.test(sure) ? [`前後打架：「${x}」和「${y}」，只留一個說法，另一句拿掉或改成同一個方向`] : out;
}
// 結尾要落在這一題：拿最後一段去問，換一個問題還能不能用
const PLAIN_END = /守住|冒進|加碼|商量|攤開來|放手|身體養好|過得漂亮/g;
export async function landing(say, text, view) {
  const last = text.split(/\n+/).filter(x => x.trim()).pop() || "", what = view.q || view.topic.replace(/「|」/g, "");
  const r = await say([{ role: "user", content: `有人問的是：「${what}」。師傅最後這樣收尾：\n\n${last}\n\n這段收尾：\n1. 說的是這件事自己的下一步，換一個問題就不能用\n2. 是哪個問題都能用的勸告\n\n只回一個號碼。` }], { max: 4, temp: 0 });
  return /2/.test(r) || (last.match(PLAIN_END) || []).length > 2 ? [`最後一段是哪一題都能用的話，重寫最後一段：只說「${what}」接下來要做的那一件事、跟誰、做到什麼樣子算數`] : [];
}
// 盤上定好的結論，一條一條問文章說到了沒有、有沒有說反
export async function settled(say, text, t = {}) {
  const out = [];
  for (const x of t.musts || []) { const n = +((await say([{ role: "user", content: `讀這篇話，再回答一個選擇題。\n\n${text}\n\n有一個結論是：「${x}」。這篇話對這個結論：\n1. 說到了，意思一樣\n2. 說了相反的，或前後說成兩種\n3. 沒有說到\n\n只回一個號碼。` }], { max: 4, temp: 0 })).match(/[123]/) || [0])[0]; if (n === 2) out.push(`和定好的結論打架，全篇只准有這一個說法：「${x}」`); if (n === 3) out.push(`漏了這件實事，要明白說出來：「${x}」`); }
  return out;
}
export async function against(say, text, view, said) {
  const t = view.tests || {}, out = [], ask = async q => +((await say([{ role: "user", content: `讀這篇話，再回答一個選擇題。\n\n${text}\n\n${q}\n\n只回一個號碼。` }], { max: 4, temp: 0 })).match(/\d/) || [0])[0];
  // 倒過來再問一次，兩次都說反了才算：只問一次常常冤枉它
  for (const [x, y] of (t.causes || []).filter(c => c[1] !== "他自己這個人")) if (await ask(PICK.cause(x, y)) === 2 && await ask(PICK.cause(y, x)) === 1) out.push(`因果說反了：在他身上，是「${x}」那邊先不順，才拖累到「${y}」（用生活的話說，不要照念）`);
  if (t.side === "順多" || t.side === "難多") { const n = await ask(PICK.side); if (n === (t.side === "順多" ? 2 : 1)) out.push(t.side === "順多" ? "這一面他是順的多，你卻寫成在受苦，要把他的福氣和本事說出來" : "這一面他是難的多，你卻說得太順，要照實說難在哪裡"); }
  for (const [x, y] of t.helps || []) if (await ask(PICK.help(x, y)) === 2) out.push(`好處說成壞處了：「${x}」是在幫「${y}」，不是在耗它（用生活的話說，不要照念）`);
  if (t.nature && /天生|生來|你這個人|本性|骨子裡/.test(text) && await ask(PICK.nature(...t.nature)) === 2) out.push(`把到了這裡才有的樣子說成他的本性了。他的本性是「${t.nature[0]}」；「${t.nature[1]}」是他碰到這件事才變的樣子，不要說成「天生」「生來」`);
  if (t.glad) { const { when, right, other } = t.glad, l = [right, ...other].sort(), n = await ask(`這篇話說，${when}才來的好處，主要落在哪一面？\n${[...l, "沒有說"].map((x, k) => `${k + 1}. ${x}`).join("\n")}`); if (l[n - 1] !== right) out.push(l[n - 1] ? `層次混了：${when}才來的好處在「${right}」，不在「${l[n - 1]}」` : `漏了：${when}才來的好處在「${right}」，要說到`); }
  if (/你(?:以前|從前|過去|先前|上次)(?:常|總|也|就)?(?:說|講|提)/.test(text)) out.push("他以前說過什麼，你不知道，不可以編；那一句拿掉");
  if (/[一二兩三四五六七八九十幾百千\d]+萬/.test(text.replace(/[千百]萬(?:不|別)|萬一/g, "")) && !/萬/.test(view.q || "")) out.push("數目是你自己編的，不要說幾萬，只說「賠光也不傷過日子的那一份」");
  if (!view.q && /這一次，你之所以|這件事卡住|卡住的這個細節|這件事目前/.test(text)) out.push("沒有人問某一件事，不可以憑空說有一件事卡住；說他一向怎麼樣、往後怎麼走");
  if (/過去勸|先前勸|以前勸|草稿|本子/.test(text)) out.push("把自己的筆記說出口了，只說他的事");
  if (t.fresh) { const { when, right, other } = t.fresh, l = [right, ...other].sort(), n = await ask(`這篇話說，${when}才來的心事，主要落在哪一面？\n${[...l, "沒有說"].map((x, k) => `${k + 1}. ${x}`).join("\n")}`); if (l[n - 1] && l[n - 1] !== right) out.push(`層次混了：${when}才來的心事在「${right}」，不在「${l[n - 1]}」（那是別的時候就有的）`); }
  if (t.natal) for (const s of text.match(/[^。！？\n]+/g) || []) if (/生來|天生|與生俱來/.test(s)) for (const h of s.match(new RegExp(`(?:${STAR.source.split("|化")[0]})化[祿權科忌]`, "g")) || []) if (!t.natal.includes(h)) out.push(`層次混了：${h}不是生來就有的`);
  if (t.blind && !/看不出|看不到|說不準|沒辦法告訴/.test(text.slice(0, 90))) out.push("第一句沒有老實說「這個盤上看不出來」");
  if (view.keys && view.keys.includes("結論") && t.yes && !(t.musts || []).some(x => /條件|才輪到/.test(x)) && await ask(PICK.way) === 2) out.push("結論和做法打架：做法要照結論走，同一個方向");
  for (const x of said) if (await ask(PICK.clash(x)) === 2) out.push(`這篇的勸法和「${x}」相反，改成同一個方向（直接說現在怎麼做，不可以提起以前說過什麼）`);
  return out;
}
// 拿整個人回頭對一次：這一面的心得、相連那一面、他的本事。回傳 [{s, why}]
export async function recheck(say, text, refs) {
  const out = [];
  for (const ref of refs) {
    const r = (await say([{ role: "user", content: `${text}\n\n---\n${CLASH(ref)}` }], { max: 120, temp: 0 })).replace(/^[「『\s]+|[」』\s]+$/g, ""), s = r.length > 8 && !/^無/.test(r) && sentences(text).find(x => x.includes(r.slice(0, 12)) || r.includes(x.trim().slice(0, 12)));
    if (s && !out.some(b => b.s === s)) out.push({ s, why: `和你知道的這個人相反：「${ref}」。改到兩句合得起來；真有兩面，就說清楚什麼時候是哪一面` });
  }
  return out;
}
// 命格那四句是用來推的，不是用來貼的：和原話連著五個字一樣，算貼一次
export function pasted(text, soul) {
  const t = text.replace(/[^\u4e00-\u9fff]/g, ""), out = [];
  for (const c of soul.replace(/^.{2}：/gm, "\n").split(/[^\u4e00-\u9fff]+/)) for (let i = 0; i + 5 <= c.length; i++) if (t.includes(c.slice(i, i + 5))) { let n = 5; while (i + n < c.length && t.includes(c.slice(i, i + n + 1))) n++; out.push(c.slice(i, i + n)); i += n - 1; }
  return [...new Set(out)];
}
// 草稿照唸題目：連著六個字和題目一樣，或把「在外面」「那邊先不順」這種記號搬出來
export const parrot = (v, ask) => { const t = v.replace(/^[^：]{1,6}：/, ""), a = ask.replace(/^[^：]{1,6}：/, "").split(/[^\u4e00-\u9fff]+/); return /那邊先不順|照結論|照這個方向|條件要訂在|自己跟自己繞|好處在|心事在|一生順多|難多|盤上合起來/.test(t) || a.some(c => { for (let i = 0; i + 8 <= c.length; i++) if (t.includes(c.slice(i, i + 8))) return true; return false; }); };
// 亂碼：一串短短的詞排排站，或同一個字反覆當句頭句尾
export const babble = t => /(?:[^，。、！？\n]{1,7}[，、]){9,}/.test(t) || (t.match(/[^。！？\n]+/g) || []).some(s => { const c = s.split(/[，、]/), m = {}; return c.length > 6 && c.some(x => { const k = x.trim().slice(1, 2); return k && (m[k] = (m[k] || 0) + 1) > 4; }); });
// 同一句說兩次（結尾常這樣），留前面那次
export const once = text => { let seen = ""; for (const x of sentences(text)) { const p = x.replace(/[^\u4e00-\u9fff]/g, ""); if (p.length >= 12) { let hit = 0; for (let i = 0; i + 6 <= p.length; i++) if (seen.includes(p.slice(i, i + 6))) hit++; if (hit > (p.length - 5) * .6) { text = drop(text, x); continue; } } seen += p + "|"; } return text; };
// 照抄自己的本子、同一句話說好幾次：都還沒有真的在跟他說話
export function stale(text, notes) {
  const out = [], run = t => t.split(/[^\u4e00-\u9fff]+/), cnt = new Map(), copied = sentences(text).filter(s => near(s, notes) );
  if (copied.length > 5) out.push("照抄本子上的句子太多，要合上本子，用當面說的話，說本子裡還沒寫到的情形");
  for (const c of run(text)) for (let i = 0; i + 5 <= c.length; i++) cnt.set(c.slice(i, i + 5), (cnt.get(c.slice(i, i + 5)) || 0) + 1);
  const w = [...cnt].filter(x => x[1] > 2).sort((x, y) => y[1] - x[1])[0]; if (w) out.push(`「${w[0]}」說了${w[1]}次，同一個說法只能說一次`);
  return out;
}
const TAIL = /真正的[^，。]{1,12}(不是|不在)[^。]{2,40}(而是|而在)|允許自己|放過自己|慢慢來就好|那根弦|緊繃的弦|不完美|試著|願你/;
// 混進外國字、算式符號的那一句
const alien = t => sentences(t).filter(s => FOREIGN.test(s)).map(s => ({ s, why: `夾了外文或符號「${s.match(FOREIGN)[0]}」，整句改成通順的中文` }));
// 帶去開口的只有「他是怎樣的人」。心得最後那段「怎樣就會變好」和命格那一句不帶：帶了，問什麼都會勸同一句
export const person = heart => { const ps = heart.split("【他走進十二宮】")[0].replace("【這個人】", "").trim().split(/\n\n+/), i = ps.findIndex(p => /^根[：:]/.test(p)); if (i > 3) ps.splice(i - 1, 1); return ps.join("\n\n").replace(/\n命格[：:][^\n]*/, ""); };
// 和先前幾篇一樣的說法（連著七個字），同一個人不可以篇篇同一套話
export const shared = (t, old, N = 7) => { const out = [], o = old.replace(/[^\u4e00-\u9fff]+/g, "|"); for (const c of t.split(/[^\u4e00-\u9fff]+/)) for (let i = 0; i + N <= c.length; i++) if (o.includes(c.slice(i, i + N))) { let n = N; while (i + n < c.length && o.includes(c.slice(i, i + n + 1))) n++; out.push(c.slice(i, i + n)); i += n - 1; } return [...new Set(out)]; };
// 搬示範：長句照抄、零碎的抄了好幾處，或把示範裡的小道具（水果、冰箱）拿來演
export const borrowed = text => { const long = shared(text, demoText), bits = shared(text, demoText, 5), prop = text.match(PROPS) || []; return [...new Set([...long, ...(bits.length > 2 ? bits : []), ...prop])]; };
const stolen = s => shared(s, demoText).length > 0 || (s.match(PROPS) || []).length > 0;
// 開口前帶著的：他是怎樣的人（心得第一段）和本性；別的事等寫到那一篇再說
const allowed = view => [...new Set([...(view.rows.filter(r => r[0] !== "一生").map(r => r[1]).join("") + view.topic).matchAll(/「([^」]+)」/g)].map(x => x[1]))];
export const mine = (heart, view) => { const ps = person(heart).split(/\n\n+/), nature = (ps[0].match(/他的本性：[^；。]+(?:；[^；。]{1,8}(?=[；。]))*/) || [""])[0]; return [nature, only(ps.slice(1, 2).join("\n"), allowed(view))].filter(Boolean).join("\n\n"); };
const own = (known, view) => view.kind === "palace" ? known.split("\n").slice(0, 1).join("") : known;
// 伴侶是男是女盤上看不出來，一律說「對方」
export const mate = t => t.replace(/[他她](?!們)/g, "對方").replace(/對方(?:對方)+/g, "對方");
// 先看見、再開口（看 scene.js）：同一段對話裡，先寫他的時刻，再抬頭說給他聽
export async function writeScene(say, { heart, said = [] }, open, view, log, model) {
  const past = view.kind === "palace" ? [] : said.flatMap(x => x.gist), given = open.chart + "\n\n" + view.focus, me = mine(heart, view), easy = (view.tests || {}).side === "順多", u = c => ({ role: "user", content: c }), a = c => ({ role: "assistant", content: c });
  const known = own(linked(heart, view.focus).replace(/^.*：\n/, "").trim(), view), m = [{ role: "system", content: MASTER + (model.demo ? "\n\n" + demoFor(view.group) : "") }, u(`【你看懂的這個人】\n${me}\n\n${view.q ? `他開口問你：「${view.q}」\n\n` : ""}${seeText(view.rows, known)}`)];
  const core = open.core.lines.join("\n"), sweet = (core.match(/甜頭在「([^」]+)」/) || [])[1] || "", knot = (core.match(/放不下的在「([^」]+)」/) || [])[1] || "", hard = (view.tests || {}).side === "難多", about = x => view.rows.some(r => /^(判斷|關鍵|心結|拿手|重點|先看|這十年|今年|這個月|這一天|心境)$/.test(r[0]) && r[1].includes(`「${x}」`)) || view.topic.includes(x) || (view.q || "").includes(x);
  const body = view.rows.some(r => r[0] !== "一生" && /「身體」/.test(r[1])) || /身體|累|健康|病/.test(view.q || ""), plainly = (view.tests || {}).side === "平淡";
  let see = fixAge(await say(m, { max: 1100, temp: .8 }), given).replace(/^[\s\S]*?(?=^\s*1[.、])/m, ""); log("看見", see);
  m.push(a(see), u((model.demo ? SPEAK_SHORT : SPEAK)({ ...view, easy, hard, body, plainly, knot: about(knot) ? "" : knot, sweet: about(sweet) ? "" : sweet }) + (past.length ? `\n你先前勸過他（不要相反，也不要再說同一個勸告，更不要提起「以前說過」）：${past.filter(x => x.startsWith("勸")).slice(-5).join("；")}` : "")));
  let text = "", best = null, tries = 0, more = "";
  for (; ; tries++) {
    text = once(bare(fixAge(await say([...m, ...(more ? [a(text), u(more)] : [])], { max: 1300, temp: .8 }), given), []));
    const bad = [...wrong(text, given), ...alien(text)], no = [...await against(say, text, view, past.filter(x => x.startsWith("勸")).slice(-6)), ...stale(text, heart + view.focus)], tic = (text.match(model.tics) || []);
    if (tic.length > model.ticMax) no.push(`套話太多（${[...new Set(tic)].slice(0, 6).join("、")}），換成他這個人會做的事、會說的話`);
    no.push(...await settled(say, text, view.tests));
    if (view.rows.some(r => r[0] === "心結")) no.push(...await quarrel(say, text), ...(view.q ? await landing(say, text, view) : []));
    const off = stray(text, view.rows, view.topic, view.q, sweet), flat = text.match(CLICHE) || [];
    if (off.length) no.push(`離題了：一直說到${off.map(x => `「${x}」`).join("")}，把那些句子換成${view.topic}自己的事`);
    if (flat.length > 4) no.push(`換誰都能用的句子太多（${[...new Set(flat)].join("、")}），換成只有他才會做的事`);
    const heavy = text.match(HEAVY) || [], worn = knot.length < 4 && !about(knot) ? text.split(knot).length - 1 : 0; // 一生的心事不可以每一篇都講到底
    if (heavy.length > 3) no.push(`話說得太重（${[...new Set(heavy)].join("、")}），換成讓人坐得住的說法`);
    if (!body && (text.match(/身體/g) || []).length > 1) no.push("盤上這件事不牽動身體，把身體累那一段拿掉，換成它真的會拖累的那一面");
    if (RASH.test(text)) no.push(`「${RASH.find(text)}」是在叫他冒進，進退要照盤上定的說`);
    if (worn > 3) no.push(`「${knot}」說了${worn}次，蓋過了他問的事。整篇只在一個地方說，其餘換成這件事自己的情形`);
    const copy = model.demo ? borrowed(text) : []; if (copy.length) no.push(`「${copy.slice(0, 5).join("」「")}」是搬示範裡的話，那是別人的事，換成他自己的`);
    const used = shared(text, said.map(x => x.text || "").join("\n")); if (used.length > 2) no.push(`「${used.slice(0, 5).join("」「")}」在別篇說過了，這一篇換別的道理和勸告`);
    const score = no.length + bad.length / 2; log("對照", `${no.length ? `不合 ${no.length} 條：${no.join("；")}` : "和盤、和前面說的都合"}${bad.length ? `（事實錯 ${bad.length} 句：${bad.map(b => b.why).join("；")}）` : ""}`);
    if (!best || score < best.score) best = { text, score, no };
    if (!no.length && bad.length < 4 || tries >= (model.rewrite ?? 1)) break;
    more = `整篇大致留著，只有這幾處要改：\n${[...no, ...bad.slice(0, 4).map(b => b.why)].map(x => "・" + x).join("\n")}\n改好以後從頭到尾再說一次。還是只說${view.topic}，用你剛才看到的那些時刻；不要改成講他的一生，不要換成講道理。`;
  }
  text = best.text;
  for (const s of sentences(text).filter(s => s.match(HEAVY))) text = await mend(say, text, { s, why: `「${s.match(HEAVY)[0]}」說得太重，意思留著，換成讓人坐得住的說法`, soft: true }, given, log);
  if (model.demo) for (const s of sentences(text).filter(stolen)) text = await mend(say, text, { s, why: "這一句是別人的場面，意思留著，換成他自己會遇到的小事，不要水果、冰箱、早餐桌", soft: true }, given, log);
  if (model.demo) for (const s of sentences(text).filter(stolen)) { log("拿掉", "搬示範\n  " + s); text = drop(text, s); }
  for (const b of [...wrong(text, given), ...alien(text)]) text = await mend(say, text, b, given, log);
  for (const b of [...wrong(text, given), ...alien(text)]) { log("拿掉", b.why + "\n  " + b.s); text = drop(text, b.s); }
  { const ps = text.split(/\n+/).filter(x => x.trim()); if (ps.length > 2 && ps[ps.length - 1].length < 30) text = ps.slice(0, -1).join("\n\n"); } // 最後一段被拿掉大半，只剩一句斷頭話，就停在前一段
  text = once(text); if (((view.tests || {}).look || [])[0] === "夫妻宮" && view.kind === "palace") text = mate(text);
  const g = await say([u(`${text}\n\n${GIST}`)], { max: 200, temp: .2 }), gist = ["得", "付", "勸"].map(k => row(g, k)).filter(Boolean); log("判斷", gist.join("；"));
  return { text, gist, rewrites: tries, no: best.no, left: wrong(text, given).length, words: (text.match(/[\u4e00-\u9fff]/g) || []).length };
}
// said：同一個人先前每一篇的判斷。寫完把這篇的判斷也放進去，下一篇就對得上
const bare = (t, keys) => keys.length ? t.replace(new RegExp(`(^|\\n|[。！？])[ \\t]*(?:${keys.join("|")})[：:]`, "g"), "$1") : t; // 格子的名字漏出來就拿掉
export async function writeView(say, { base, heart, said = [] }, open, view, log = () => { }, model = {}) {
  if (model.scene && view.rows && view.rows.length) return writeScene(say, { heart, said }, open, view, log, model); // view = {focus, ask, tests}；一生總論沒有 focus
  const past = said.flatMap(x => x.gist), given = view.focus ? open.chart + "\n\n" + view.focus : open.chart, root = rootOf(heart);
  const q = (view.focus ? view.focus + "\n\n" + linked(heart, view.focus) : "") + (past.length ? `你先前對他說過（不可以相反，也不要重複同一個勸告）：\n${said.map(x => `・${x.name}：${x.gist.join("；")}`).join("\n")}\n\n` : "") + view.ask;
  // 大人：先填草稿（看著盤和心得），再合上本子，只帶著草稿開口
  const soul = ["根", "本事", "代價", "命格"].map(k => row(heart, k)).filter(Boolean).join("\n");
  let sheet = "";
  if (view.sheet && open.walk.length) {
    const m = [...base, { role: "user", content: q.slice(0, q.length - view.ask.length) + view.sheet }], tidy = l => l.replace(/^([^：]{1,6}：)[（(]?/, "$1").replace(/[）)]$/, "").replace(new RegExp(PAL.join("|"), "g"), n => n === "命宮" ? "自己" : SIDE[n]); let o = {}, why = "";
    const read = t => { // 它有時不寫格子的名字，只照順序一行一行寫：行數對得上就照順序收
      const g = table(view.keys, t, {}, true), ls = t.split("\n").map(l => l.trim()).filter(Boolean); if (Object.keys(g).length > 2 || ls.length !== view.keys.length) return g;
      return Object.fromEntries(view.keys.map((k, i) => [k, `${k}：${ls[i].replace(/^[^：]{1,6}：/, "")}`])); };
    for (let t = 0; t < 3; t++) {
      const no = view.keys.filter(k => !o[k]);
      o = { ...o, ...read(fixAge(await say([...m, ...(t ? [{ role: "assistant", content: list(view.keys, o) || "（想一想）" }, { role: "user", content: `${why}只寫這幾行，每行用格子的名字開頭：\n${no.map(k => (view.sheet.match(new RegExp(`^${k}：.*$`, "m")) || [k])[0]).join("\n")}` }] : [])], { max: 1200, temp: .6 + t * .1, fresh: true }), given)) };
      for (const [k, v] of Object.entries(o)) if (babble(v) || v.length < k.length + 10) delete o[k]; // 第 9 輪的亂碼就是從草稿開始亂的，文章只是照著唸
      const bad = Object.entries(o).filter(([, v]) => pasted(v, soul).length), echo = Object.entries(o).filter(([k, v]) => parrot(v, (view.sheet.match(new RegExp(`^${k}：.*$`, "m")) || [""])[0])).filter(x => !bad.includes(x)); why = (bad.length ? `「${pasted(bad.map(x => x[1]).join("。"), soul).slice(0, 5).join("」「")}」是在貼命格，不是在推。換成他在這件事上真的會做的事。` : "") + (echo.length ? `${echo.map(x => `「${x[0]}」`).join("")}照唸了題目的話。題目是給你方向，要換成當面說得出口的一件事。` : ""); bad.push(...echo);
      if (t < 2) for (const [k] of bad) delete o[k];
      if (view.keys.every(k => o[k])) break;
    }
    for (const k of view.keys.filter(k => !o[k])) { // 三次都沒填的格子，一格一格單獨問；空著就開口，文章會自己亂編
      const r = fixAge(await say([...m, { role: "assistant", content: list(view.keys, o) || "（想一想）" }, { role: "user", content: `現在只填這一格，五十字內，用「${k}：」開頭，說看得見的事：\n${(view.sheet.match(new RegExp(`^${k}：.*$`, "m")) || [k])[0]}` }], { max: 200, temp: .7, fresh: true }), given), b = r.replace(/\n+/g, "").replace(new RegExp(`^[\\s*]*${k}[\\s*]*[：:]`), "").trim();
      if (b.length > 9 && !babble(b)) o[k] = `${k}：${b}`;
    }
    log("草稿缺", view.keys.filter(k => !o[k]).join("、") || "無");
    sheet = view.keys.map(k => o[k]).filter(Boolean).map(tidy).map(l => l.length > 130 ? sentences(l).reduce((x, y) => (x + y).length > 130 && x ? x : x + y, "") : l).join("\n"); log("草稿", sheet);
  }
  const easy = (view.tests || {}).side === "順多", tilt = easy ? "\n這件事他是順的多：三分之二的篇幅說他的福氣和本事，怎麼來的、享得到什麼；難處只在最後帶一句。" : "";
  const mouth = more => [{ role: "system", content: TELL }, { role: "user", content: `${(view.focus.match(/【他開口問】[^\n]*/) || [""])[0]}\n【你的草稿】\n${sheet}\n\n${view.tell}${tilt}${more}` }];
  const draft = more => say(sheet ? mouth(more) : [...base, { role: "user", content: q + more }], { max: 1300, temp: .6, fresh: true }).then(t => once(bare(fixAge(t, given), view.keys || [])));
  let text = await draft(""), tries = 0, best = null;
  for (; ; tries++) {
    const w = root && !easy ? await whose(say, text, root) : { ok: true }, bad = wrong(text, given), no = [...await against(say, text, view, past.filter(x => x.startsWith("勸")).slice(-6)), ...stale(text, heart + (view.focus || "")), ...(babble(text) ? ["後面寫亂了，一串沒有意思的短詞，要寫成完整通順的句子"] : [])], paste = sheet ? pasted(text, soul) : [];
    if (paste.length > 2) no.push(`「${paste.slice(0, 4).join("」「")}」是在貼命格的原話，換成他在這件事上會做的事`);
    const score = (w.ok ? 0 : .7) + no.length + bad.length / 2 + (babble(text) ? 5 : 0);
    log("對照", `${w.ok ? "認得出是他" : "認成：" + w.got}${no.length ? `；不合 ${no.length} 條：${no.join("；")}` : "；和盤、和前面說的都合"}${bad.length ? `（事實錯 ${bad.length} 句：${bad.map(b => b.why).join("；")}）` : ""}`);
    if (!best || score < best.score) best = { text, score, no };
    if (!no.length && bad.length < 4 || tries > 1) break; // 認不認得出只記下來，不單為這個重寫：順的那幾宮，本來就不是他受苦的樣子
    text = await draft(`\n\n你剛才寫過一篇，要整篇重寫，因為：\n${[...(w.ok ? [] : [`別人讀了，認不出是他。照草稿把他怎麼想、怎麼做說得更具體，但不要貼「${root.replace(/。$/, "")}」這句原話`]), ...no, ...bad.slice(0, 4).map(b => b.why)].map(x => "・" + x).join("\n")}`);
  }
  text = best.text;
  // 結尾：落在這個窗口的判斷，不收在格言和安慰
  const ps = text.split(/\n+/).filter(p => p.trim()), last = ps[ps.length - 1];
  if (ps.length > 1 && open.walk && open.walk.length && TAIL.test(last)) {
    const n = fixAge((await say([...(sheet ? mouth("") : [...base, { role: "user", content: q }]), { role: "assistant", content: ps.slice(0, -1).join("\n\n") }, { role: "user", content: "接著只寫最後一段，三句以內：這裡最值得他放心的是哪一件實事，最該留意的是哪一件，什麼做法會吃虧。說完就停，不要格言，不要安慰，不要「真正的」「允許」「試著」。" }], { max: 260, temp: .5, fresh: true })).trim(), given);
    if (n.length > 30 && !TAIL.test(n)) { log("換結尾", `原：${last}\n  新：${n}`); text = [...ps.slice(0, -1), n].join("\n\n"); }
  }
  // 寫完拿整個人回頭對：這一面（和相連一面）的心得，相反的那一句才改
  if (sheet) { const refs = [...new Set([...((view.tests || {}).look || []).map(p => row(heart, p)), row(heart, "本事"), row(heart, "命格")])].filter(Boolean).map(l => l.replace(/[①②③]/g, "")); for (const b of await recheck(say, text, refs)) text = await mend(say, text, b, given, log); }
  for (const b of wrong(text, given)) text = await mend(say, text, b, given, log);
  for (const b of wrong(text, given)) { log("拿掉", b.why + "\n  " + b.s); text = drop(text, b.s); }
  text = once(text);
  const g = (await say([{ role: "user", content: `${text}\n\n${GIST}` }], { max: 200, temp: .2 })), gist = ["得", "付", "勸"].map(k => row(g, k)).filter(Boolean); log("判斷", gist.join("；"));
  return { text, gist, rewrites: tries, no: best.no, left: wrong(text, given).length, words: (text.match(/[\u4e00-\u9fff]/g) || []).length };
}
