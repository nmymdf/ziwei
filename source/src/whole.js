// 命格：把十二宮當成一個人來看。這裡只算「關係」，不解釋任何一顆星。
// 四組三合是一個人的四股氣；忌轉忌是心事怎麼一路走、最後歸到哪裡；祿轉忌是得來的往哪裡去。
import { facts } from "./facts.js"; import { m12, pn, has, cell } from "./brief.js";
import { natalHua } from "./analyze.js";
const HUAS = ["祿", "權", "科", "忌"];
const STEM = { 甲: "廉貞破軍武曲太陽", 乙: "天機天梁紫微太陰", 丙: "天同天機文昌廉貞", 丁: "太陰天同天機巨門", 戊: "貪狼太陰右弼天機", 己: "武曲貪狼天梁文曲", 庚: "太陽武曲太陰天同", 辛: "巨門太陽文曲文昌", 壬: "天梁紫微左輔武曲", 癸: "破軍巨門太陰貪狼" };
export const flies = (a, i) => HUAS.map((h, k) => { const star = STEM[a.palaces[i].heavenlyStem].slice(k * 2, k * 2 + 2); return { star, hua: h, to: has(a, star) }; });
export const at = (a, n) => a.palaces.findIndex(p => pn(p) === n);
const SHA = ["擎羊", "陀羅", "火星", "鈴星", "地空", "地劫"], AID = ["左輔", "右弼", "天魁", "天鉞", "文昌", "文曲", "祿存"];
const ALL = p => [...p.majorStars, ...p.minorStars, ...p.adjectiveStars].map(s => s.name);

export const jiTo = (a, i) => flies(a, i)[3].to;
export const luTo = (a, i) => flies(a, i)[0].to;
// 從一宮出發，忌轉忌一路走，直到繞回走過的地方。回傳 {path, loop}
export function trail(a, i) { const path = [i]; for (; ;) { const n = jiTo(a, path[path.length - 1]), k = path.indexOf(n); if (k >= 0) return { path, loop: path.slice(k) }; path.push(n); } }
export function knots(a) { // 全盤的歸處：每一宮的心事最後落進哪個圈
  const m = new Map();
  a.palaces.forEach((p, i) => { const l = trail(a, i).loop, key = [...l].sort((x, y) => x - y).join(); if (!m.has(key)) m.set(key, { loop: l, from: [] }); m.get(key).from.push(i); });
  return [...m.values()].sort((x, y) => y.from.length - x.from.length);
}
const nm = (a, l) => l.map(i => pn(a.palaces[i])), arrow = (a, l) => l.length === 1 ? `不出${nm(a, l)[0]}，自己跟自己過不去` : nm(a, l).join(" → ");
const FOUR = [["命宮", "財帛宮", "官祿宮", "他怎麼立身：做人、做事、謀生是同一口氣"], ["夫妻宮", "遷移宮", "福德宮", "他怎麼和世界相處：親密、外面、內心是同一口氣"], ["兄弟宮", "疾厄宮", "田宅宮", "他靠什麼撐住：身邊的人、身體、家是同一口氣"], ["子女宮", "僕役宮", "父母宮", "他怎麼承上啟下：晚輩、眾人、長輩是同一口氣"]];
const KIDFOUR = ["他自己：性情和學習", "他的心和外面的世界", "他靠什麼安穩：同伴、身體、家", "他和大人、同學"];
function force(a, ids, nat) { // 這股氣是順、是磨、是又順又磨
  let good = 0, hard = 0;
  ids.forEach(i => {
    a.palaces[i].majorStars.forEach(s => { if (["廟", "旺"].includes(s.brightness)) good++; if (["不", "陷"].includes(s.brightness)) hard++; });
    ALL(a.palaces[i]).forEach(n => { if (AID.includes(n)) good++; if (SHA.includes(n)) hard++; });
    nat.filter(h => h.idx === i).forEach(h => h.hua === "忌" ? hard += 2 : good += h.hua === "祿" ? 2 : 1);
  });
  const t = good >= 6 && hard >= 4 ? "又得力又受磨，成就和辛苦是同一件事" : good - hard >= 3 ? "得力，他最順手的地方" : hard - good >= 1 ? "受磨，要用力才撐得起來" : good + hard <= 4 ? "清淡，不搶戲，隨別處起伏" : "有助力也有阻力，看他怎麼用";
  return { t, v: good - hard };
}
export function whole(a, o) { // 命格
  const nat = natalHua(a), kid = o.age <= 12, skip = i => kid && ["夫妻", "子女", "財帛"].includes(a.palaces[i].name), out = [];
  const life = at(a, "命宮"), body = a.palaces.findIndex(p => p.isBodyPalace);
  const four = FOUR.map(([x, y, z, w], k) => { const ids = [x, y, z].map(n => at(a, n)); return { ids, w: kid ? KIDFOUR[k] : w, ...force(a, ids, nat) }; });
  out.push("一個人的四股氣（每一股三宮相通，不能拆開看）：\n" + four.map(f => `  ${nm(a, f.ids.filter(i => !skip(i))).join("、")}：${f.w}。${f.t}`).join("\n"));
  const s = [...four].sort((x, y) => y.v - x.v), top = s[0], low = s[3];
  if (top.v !== low.v) out.push(`最有力的一股是「${top.w.split("：")[0]}」，最費力的一股是「${low.w.split("：")[0]}」。有力的會去替費力的扛，整個人的平衡就在這裡。`);
  if (kid) return out.join("\n");
  const lu = nat.find(h => h.hua === "祿").idx, ji = nat.find(h => h.hua === "忌").idx, k = knots(a), t = trail(a, life);
  out.push(`得來的往哪裡去：生年祿在${pn(a.palaces[lu])}，${jiTo(a, lu) === lu ? "得到的又留在原處" : `從那裡得到的，心思又結到${pn(a.palaces[jiTo(a, lu)])}`}。`);
  out.push(`放不下的往哪裡去：生年忌在${pn(a.palaces[ji])}；從那裡再走：${arrow(a, trail(a, ji).path)}。`);
  out.push(`他自己的心事怎麼走：${arrow(a, t.path)}${t.path.length === 1 ? "" : "，" + (t.loop.length === 1 ? `停在${nm(a, t.loop)[0]}` : `在${nm(a, t.loop).join("、")}之間繞`)}。`);
  out.push(k.length === 1 ? `十二宮的心事最後全部歸到${nm(a, k[0].loop).join("、")}${k[0].loop.length > 1 ? "，在這幾處之間來回" : ""}：這是整張盤的結，看任何一宮都要看到這裡。`
    : `十二宮的心事最後歸到${k.length}處：${k.map(x => `${nm(a, x.loop).join("和")}（收了${x.from.length}宮：${nm(a, x.from).join("、")}）`).join("；")}。他心裡有${k.length}個放不下的中心，彼此怎麼搶、怎麼讓，就是他一生的張力。`);
  if (body !== life) out.push(`命宮的心事走${arrow(a, t.path)}；身宮在${pn(a.palaces[body])}，走${arrow(a, trail(a, body).path)}。年輕時照前一條活，後半生漸漸照後一條活。`);
  return out.join("\n");
}
// 由整個人走到某一宮：它和命宮什麼關係、誰牽著它、它又牽動誰、一生什麼時候會被叫醒
export function way(a, i, o) {
  const life = at(a, "命宮"), k = knots(a), me = pn(a.palaces[i]), out = [`他在這一面使得上的本事：${knack(a, i)}。`], d = m12(i - life), nat = natalHua(a);
  if (i !== life) out.push(`${me}和命宮的關係：${d === 6 ? "正對面，他是什麼樣的人，這裡就照出什麼" : d % 4 === 0 ? "同一口氣，他的本性直接在這裡用出來" : d === 1 || d === 11 ? "緊鄰，貼身影響他，他自己常沒發覺" : "不直接相照，要透過別的宮才連得到，所以他自己不容易看懂這一面"}。`);
  const t = trail(a, i), from = a.palaces.map((p, j) => j).filter(j => j !== i && jiTo(a, j) === i), gift = a.palaces.map((p, j) => j).filter(j => j !== i && luTo(a, j) === i);
  if (from.length) out.push(`把心事帶進來的是${nm(a, from).join("、")}：這裡的難處，根在那邊。`);
  if (gift.length) out.push(`把好處送進來的是${nm(a, gift).join("、")}：這裡缺力氣時，從那邊補。`);
  out.push(`這裡的好處送到${pn(a.palaces[luTo(a, i)])}；心事一路走 ${arrow(a, t.path)}${t.path.length > 1 ? "（前面是因，後面是果）" : ""}${t.loop.includes(i) ? `。${me}本身就是全盤的結之一` : ""}。`);
  if (o && o.hzFor) { // 一生裡什麼時候被叫醒
    const ds = a.palaces.map((p, x) => ({ x, r: p.decadal.range })).sort((x, y) => x.r[0] - y.r[0]).filter(z => z.r[0] <= Math.max(o.age + (o.age <= 22 ? 12 : 25), 0) && z.r[0] <= 85);
    const ev = ds.map(z => { const m = o.hzFor(o.birthYear + z.r[0], null).decadal.mutagen, w = []; if (z.x === i) w.push("整個人走到這一宮"); if (has(a, m[0]) === i) w.push("好處進到這裡"); if (has(a, m[3]) === i) w.push("心事結到這裡"); if (m12(has(a, m[3]) - i) === 6) w.push("心事在對面，沖到這裡"); return { r: z.r, w }; }).filter(e => e.w.length);
    if (ev.length) out.push(`一生裡這一宮什麼時候動：\n${ev.map(e => `  ${e.r[0]}–${e.r[1]}歲${o.age > e.r[1] ? "（已經走過）" : o.age >= e.r[0] ? "【正在走】" : "（還沒到）"}：${e.w.join("，")}`).join("\n")}`);
  }
  return out;
}
// 走進各宮時用的稿子：不寫星名，只寫質地和關係。看不到星名，就只能從這個人去想
const FEEL = { 紫微: "要被敬重、放不下身段", 天機: "心一直在動、想得多", 太陽: "肯給、想被看見", 武曲: "硬、實在、不說軟話", 天同: "想要輕鬆和氣、怕衝突", 廉貞: "是非分明、自己困住自己", 天府: "穩、守、怕失去", 太陰: "細膩、慢慢積、心事放著不說", 貪狼: "胃口大、什麼都想試", 巨門: "看得見問題、心裡有疑", 天相: "顧全別人、求公道", 天梁: "愛照顧人、愛操心", 七殺: "要自己闖、不靠現成", 破軍: "想拆掉重來" };
const EDGE = { 擎羊: "帶刃", 陀羅: "反覆磨", 火星: "急", 鈴星: "悶著急", 地空: "抓不牢", 地劫: "抓不牢" };
export function feel(a, i) {
  const own = a.palaces[i].majorStars, s = own.length ? own : a.palaces[m12(i + 6)].majorStars, all = ALL(a.palaces[i]);
  const edge = [...new Set(all.filter(n => EDGE[n]).map(n => EDGE[n]))];
  const dim = own.length && own.every(x => ["不", "陷"].includes(x.brightness));
  return `${own.length ? "" : "這裡沒有自己的主張，跟著對面走，"}${s.map(x => FEEL[x.name]).join("，又")}${dim ? "（使不太出來，容易偏到難的那一面）" : ""}${edge.length ? "；" + edge.join("、") : ""}`;
}
const FIELD = { 命宮: "自己這個人（怎麼看自己、要自己成為什麼樣子）", 兄弟宮: "手足和最近的同伴", 夫妻宮: "一對一的親密", 子女宮: "晚輩、帶人、自己做出來的東西", 財帛宮: "錢和手上握得住的東西", 疾厄宮: "身體、撐得住的勁、不說出口的情緒", 遷移宮: "外面的世界、陌生人怎麼看他", 僕役宮: "朋友和眾人", 官祿宮: "做事、做得好不好", 田宅宮: "家和根基", 福德宮: "一個人時的心、享受和安靜", 父母宮: "長輩、權威、規矩、別人的一句肯定" };
const KNACK = { 紫微: "撐得起場面、別人會看他臉色行事", 天機: "看得出變化、點子快", 太陽: "肯給、帶得動人", 武曲: "做得到、說話算話", 天同: "讓人放鬆、合得來", 廉貞: "分得清是非、有手腕", 天府: "守得住、管得好", 太陰: "細心、慢慢存得起來", 貪狼: "什麼都學得會、討人喜歡", 巨門: "問得到關鍵、說得清楚", 天相: "擺得平、別人信得過", 天梁: "出事時靠得住", 七殺: "敢開頭、一個人也走得下去", 破軍: "敢拆敢換、走出新路" };
const WANT = ["紫微", "太陽", "武曲", "廉貞", "貪狼", "七殺", "破軍", "天府"]; // 這些星坐命，人是被「要」推著走；其餘看忌落在哪裡
export const drive = a => { const i = at(a, "命宮"), own = a.palaces[i].majorStars, s = (own.length ? own : a.palaces[m12(i + 6)].majorStars).map(x => x.name), ji = pn(a.palaces[natalHua(a).find(h => h.hua === "忌").idx]); return s.some(x => WANT.includes(x)) || !["命宮", "福德宮", "疾厄宮", "父母宮"].includes(ji) ? "要" : "怕"; };
const knack = (a, i) => { const own = a.palaces[i].majorStars, s = own.length ? own : a.palaces[m12(i + 6)].majorStars; return s.map(x => KNACK[x.name]).join("，"); };
export function seed(a) { // 根的材料：本性、甜、結，三樣合起來每張盤都不同
  const nat = natalHua(a), life = at(a, "命宮"), body = a.palaces.findIndex(p => p.isBodyPalace), lu = nat.find(h => h.hua === "祿").idx, ji = nat.find(h => h.hua === "忌").idx, f = i => FIELD[pn(a.palaces[i])], t = trail(a, ji).path, k = knots(a)[0].loop;
  const nat2 = natalHua(a), best = FOUR.map(([x, y, z, w]) => ({ w: w.split("：")[0], v: force(a, [x, y, z].map(n => at(a, n)), nat2).v })).sort((x, y) => y.v - x.v)[0].w;
  return `  本事：${knack(a, life)}。最使得上力的地方是「${best}」。\n  本性：${feel(a, life)}。${body === life ? "年輕到老都是這個樣子。" : `後半生的心力放在${f(body)}。`}\n  嚐到甜頭的地方：${f(lu)}。\n  過不去的地方：${f(ji)}${t.length > 1 ? `，而且牽連到${f(t[t.length - 1])}` : "，而且自己繞在裡面走不出來"}。${k.includes(ji) ? "" : `\n  全盤的心事最後都歸到：${k.map(f).join("；")}。`}`;
}
// 整個人最要緊的幾件事，由盤定死：第 10 輪心得把「哪一股最有力」認錯，後面每一篇都跟著錯。lines 給它看，quiz 寫完逐條問
export function core(a) {
  const nat = natalHua(a), s = i => SIDE[pn(a.palaces[i])], lu = nat.find(h => h.hua === "祿").idx, ji = nat.find(h => h.hua === "忌").idx, end = trail(a, ji).path, four = FOUR.map(([x, y, z, w]) => ({ w: w.split("：")[0], n: [x, y, z].map(n => SIDE[n]).join("、"), v: force(a, [x, y, z].map(n => at(a, n)), nat).v })), o = [...four].sort((x, y) => y.v - x.v), top = o[0], low = o[3], opt = four.map(f => `${f.w.replace(/^他/, "")}（${f.n}）`), all = Object.values(SIDE), pick = i => { const t = s(i), k = all.indexOf(t); return [0, 5, 3, 8].map(d => all[(k + d) % 12]).sort(); };
  const uniq = f => four.filter(g => g.v === f.v).length === 1, name = f => `${f.w.replace(/^他/, "")}（${f.n}）`, quiz = [];
  if (uniq(top)) quiz.push({ q: "這段話說，他最有力、最順手的是哪一面？", opt, right: name(top), say: `他最有力的是「${name(top)}」` });
  if (uniq(low)) quiz.push({ q: "這段話說，他最費力、最吃虧的是哪一面？", opt, right: name(low), say: `他最費力的是「${name(low)}」` });
  quiz.push({ q: "這段話說，他嚐到甜頭、得到好處的地方在哪裡？", opt: pick(lu), right: s(lu), say: `他一生的甜頭在「${s(lu)}」` }, { q: "這段話說，他一生最放不下、過不去的在哪裡？", opt: pick(ji), right: s(ji), say: `他一生最放不下的在「${s(ji)}」` });
  return { lines: [...quiz.map(x => x.say), `他的本性：${feel(a, at(a, "命宮"))}`, `放不下的先卡在「${s(ji)}」${end.length > 1 ? `，才一路拖累到${end.slice(1, 4).map(i => `「${s(i)}」`).join("，再到")}` : "，自己跟自己繞，不往別處去"}`], quiz, top: uniq(top) ? four.indexOf(top) : -1 };
}
// 同一宮，小時候和老了說的是不同的人和事
export const sideAt = (n, age) => (age <= 12 ? { 子女宮: "自己做的小東西", 父母宮: "爸媽和老師", 官祿宮: "上學", 財帛宮: "零用和自己的東西", 夫妻宮: "最要好的玩伴", 僕役宮: "同學" } : age >= 63 ? { 父母宮: "規矩和名分", 官祿宮: "手上還在做的事" } : {})[n] || SIDE[n];
// 每一宮先問：他在這裡得什麼、付什麼。照盤算，不讓 AI 把同一個傷口貼到每一宮
const GIVE = { 祿: "一生的甜在這裡", 權: "他在這裡作得了主", 科: "這裡有好名聲，出事有人解圍", 忌: "一生最放不下的在這裡，用心最深也最累" };
const COST = { 擎羊: "會硬碰硬", 陀羅: "事情會拖、會重來", 火星: "一急就出手", 鈴星: "悶著急，不說", 地空: "到手的留不住", 地劫: "到手的留不住" };
const HELP = { 左輔: "有人幫手", 右弼: "有人幫手", 天魁: "有長輩提拔", 天鉞: "有人暗中照應", 文昌: "學得來、寫得清楚", 文曲: "會說、有才情", 祿存: "有底子，守得住" };
export function scale(a, i) { // {got, paid, v: 順多|難多|一半一半|平淡}
  const p = a.palaces[i], nat0 = natalHua(a), nat = nat0.filter(h => h.idx === i), face = nat0.filter(h => m12(h.idx - i) === 6), op = pn(a.palaces[m12(i + 6)]), sun = face.some(h => h.hua === "祿"), cloud = face.some(h => h.hua === "忌"), all = ALL(p), up = p.majorStars.some(s => ["廟", "旺"].includes(s.brightness)), down = p.majorStars.length > 0 && p.majorStars.every(s => ["不", "陷"].includes(s.brightness));
  const src = f => a.palaces.map((q, j) => j).filter(j => j !== i && f(a, j) === i), gift = src(luTo), load = src(jiTo), uniq = l => [...new Set(l)];
  const got = uniq([...nat.filter(h => h.hua !== "忌").map(h => GIVE[h.hua]), ...(up || !down && p.majorStars.length ? [knack(a, i)] : []), ...all.filter(n => HELP[n]).map(n => HELP[n]), ...(sun ? [`對面${op}是一生的甜，照得到這裡`] : []), ...(gift.length ? [`${nm(a, gift).join("、")}會把好處送過來`] : [])]);
  const paid = uniq([...nat.filter(h => h.hua === "忌").map(h => GIVE[h.hua]), ...(down ? [`有「${knack(a, i)}」的底子，卻常使不出來`] : []), ...(p.majorStars.length ? [] : ["自己拿不定主意，容易跟著對面走"]), ...all.filter(n => COST[n]).map(n => COST[n]), ...(cloud ? [`對面${op}是一生最放不下的，會沖到這裡`] : []), ...(load.length ? [`${nm(a, load).join("、")}的心事會壓到這裡`] : [])]);
  const g = nat.reduce((x, h) => x + ({ 祿: 2, 權: 1, 科: 1 }[h.hua] || 0), 0) + (up ? 1 : 0) + Math.min(2, all.filter(n => HELP[n]).length) + (gift.length > 1 ? 1 : 0) + (sun ? 1 : 0), b = (nat.some(h => h.hua === "忌") ? 2 : 0) + (down ? 1 : 0) + all.filter(n => COST[n]).length + (load.length > 1 ? 1 : 0) + (cloud ? 1 : 0);
  const knot = nat.some(h => h.hua === "忌"); // 一生最放不下的地方，助力再多也只算一半一半
  return { got, paid, n: g - b, v: g + b < 2 ? "平淡" : g - b >= 2 ? knot ? "一半一半" : "順多" : b - g >= 1 ? "難多" : "一半一半" };
}
const HOWSAY = { 順多: "先說他的福氣和本事，難處帶一句就好", 難多: "照實說難在哪裡，再說他憑什麼撐得過", 一半一半: "得和付都說，說清楚什麼時候是哪一面", 平淡: "平平常常，不搶戲，不要硬說成大福或大苦" };
export const verdict = (a, i) => { const s = scale(a, i); return `${s.v}（${HOWSAY[s.v]}）。得：${s.got.join("；") || "沒有特別的助力，也沒有人來爭"}。付：${s.paid.join("；") || "沒有特別的難處"}`; };
// 誰影響誰：由程式列成一句一句，寫完再逐條問一次
export const SIDE = { 命宮: "他自己這個人", 兄弟宮: "手足和同伴", 夫妻宮: "感情", 子女宮: "晚輩和作品", 財帛宮: "錢", 疾厄宮: "身體", 遷移宮: "在外面", 僕役宮: "朋友和眾人", 官祿宮: "做事", 田宅宮: "家", 福德宮: "一個人時的心", 父母宮: "長輩和上司" };
export function causes(a, i) { // [因, 果]，只留方向不會有兩種說法的
  const to = j => [jiTo(a, j), luTo(a, j)], one = (x, y) => x !== y && !to(y).includes(x), t = jiTo(a, i), n = jiTo(a, t);
  return [...a.palaces.map((p, j) => j).filter(j => jiTo(a, j) === i).map(j => [j, i]), [i, t], [t, n]].filter(([x, y]) => one(x, y)).filter((c, k, l) => l.findIndex(d => d.join() === c.join()) === k).slice(0, 4).map(([x, y]) => [SIDE[pn(a.palaces[x])], SIDE[pn(a.palaces[y])]]);
}
// 每一宮管的實事。二十二歲以前，說的是他現在的家、零用、功課
const REAL = { 命宮: "別人第一眼覺得他怎樣？要拿主意的時候他怎麼做？什麼場合他最像自己？", 兄弟宮: "和手足同伴合不合得來？一起做事誰出力多？錢要不要分清楚？", 夫妻宮: "他會被什麼樣的人吸引？兩個人多半為什麼事吵？吵完誰先低頭？", 子女宮: "他怎麼帶晚輩？自己做出來的東西成不成？放不放得了手？", 財帛宮: "錢多半從哪一種事來？最容易花在哪裡？留得住留不住？", 疾厄宮: "他底子好不好？做哪種事最耗他？怎麼做力氣回得來？", 遷移宮: "出門在外順不順？離開家鄉發展好不好？陌生人怎麼待他？", 僕役宮: "什麼樣的朋友留得久？朋友幫得上忙嗎？哪種人要保持距離？", 官祿宮: "他適合哪一種做事的方式？帶人好還是自己做好？做得久還是常換？", 田宅宮: "住處常動還是一住很久？置產守不守得住？家裡平常是什麼氣氛？", 福德宮: "他一個人的時候做什麼？花在享受上的，捨不捨得？什麼事讓他睡不好？", 父母宮: "長輩上司疼不疼他？靠不靠得到他們？他聽不聽規矩？" };
const YOUNG = { 財帛宮: "零用和打工的錢多半花在哪裡？存不存得住？朋友開口借錢他怎麼做？", 官祿宮: "他用什麼方法讀書有效？團體裡帶頭好還是配合好？選了方向會不會想換？", 田宅宮: "在家裡住得自不自在？他的房間是什麼樣子？會不會想搬出去住？", 子女宮: "他怎麼帶學弟妹？自己做的作品或報告成不成？肯不肯拿給人看？", 夫妻宮: "他會喜歡上什麼樣的人？多半為什麼事鬧彆扭？鬧完誰先開口？", 父母宮: "爸媽老師疼不疼他？有事他肯不肯說？他聽不聽規矩？" };
export const real = (n, age) => age <= 22 && YOUNG[n] || REAL[n];
export function palms(a, age) { // 十二宮，照四股氣一宮一宮走 → [{k, g, q, no}]；no：筆記裡的話，照抄就不算數
  const life = at(a, "命宮"), k = knots(a), say = i => SIDE[pn(a.palaces[i])];
  return FOUR.flatMap(([x, y, z, w], g) => [x, y, z].map(n => { const i = at(a, n), ji = jiTo(a, i), s = scale(a, i), clean = t => t.replace(/[^、；]{1,4}宮/g, m => SIDE[m] || m).replace(new RegExp(Object.keys(SIDE).join("|"), "g"), m => SIDE[m]);
    return { k: n, g, v: s.v, no: [...s.got, ...s.paid].flatMap(t => clean(t).split(/[、，；「」]/)).filter(t => t.length > 3 && !Object.values(SIDE).includes(t)), q: `現在走到「${n}」（${w.split("：")[0]}的一面）。\n三個問題：${real(n, age).split("？").slice(0, 3).map((t, z) => "①②③"[z] + t + "？").join("")}${age > 22 ? `\n盤上定的答案（照這個意思說，換成他會做的事）：${facts(a, n).map((t, z) => "①②③"[z] + t).join("；")}。` : ""}\n這裡${s.v}，${HOWSAY[s.v]}。\n你的筆記（只給你想，不可以照抄，用來回答上面三個問題）：得的是${clean(s.got.join("；")) || "沒有特別的助力"}；付的是${clean(s.paid.join("；")) || "沒有特別的難處"}。他在這裡的姿勢：${feel(a, i)}。\n牽動：${ji === i ? "這裡的心事走不出去，自己繞" : `這裡沒處理好，接著受影響的是「${say(ji)}」`}；這裡順了，得好處的是「${say(luTo(a, i))}」。${i !== life && k[0].loop.includes(i) ? "全盤的心事最後會回到這裡。" : ""}\n只寫一行，用「${n}：」開頭。` }; }));
}
// 每個大限：這十年順不順，由那一宮的底子加上這十年的祿忌來定，不是每一季都在受苦
const STAGE = [[12, "上學、玩伴、跟爸媽"], [22, "讀書、朋友、第一次喜歡人"], [32, "找事做、離家、談感情"], [42, "在外面站穩、養家或養自己、帶人"], [52, "取捨、身體開始提醒、換不換跑道"], [65, "交棒、修補、過自己的日子"], [200, "身體、清閒、和家人晚輩怎麼相處"]];
export function seasons(a, o) { // → [{k, q, no}]，不寫星名
  const nat = natalHua(a), ji = nat.find(h => h.hua === "忌").idx;
  return a.palaces.map((p, i) => ({ i, r: p.decadal.range })).sort((x, y) => x.r[0] - y.r[0]).filter(d => d.r[0] <= (o.age <= 22 ? o.age + 12 : Math.max(o.age, 85))).map(d => {
    const m = o.hzFor(o.birthYear + d.r[0], null).decadal.mutagen, s = i => sideAt(pn(a.palaces[i]), d.r[0] + 5), l = has(a, m[0]), j = has(a, m[3]), sc = scale(a, d.i), g = x => m12(x - d.i), v = sc.n + ({ 0: 2, 4: 1, 6: 1, 8: 1 }[g(l)] || 0) - ({ 0: 2, 4: 1, 6: 2, 8: 1 }[g(j)] || 0);
    const w = v >= 2 ? "順的十年，寫他做成了什麼、享到什麼" : v <= -1 ? "費力的十年，照實說難在哪裡、怎麼撐過去" : "有順有不順的十年，各說一件", k = `${d.r[0]}–${d.r[1]}歲`;
    return { k, no: [], v: v >= 2 ? "順多" : v <= -1 ? "難多" : "", ban: d.r[1] <= 12 ? "晚輩|作品|上司|員工|事業|後輩|對象|感情" : d.r[0] >= 63 ? "長輩|上司|爸媽|升遷|創業" : "", q: `現在走到「${k}」${o.age > d.r[1] ? "（已經走過，用性情的口氣說，不編發生過什麼事）" : o.age >= d.r[0] ? "（正在走）" : "（還沒到，說會往哪裡去）"}。這個年紀的事：${STAGE.find(x => d.r[0] + 5 <= x[0])[1]}。\n這十年的主場是「${s(d.i)}」，${w}。順手的是「${s(l)}」；過不去的是「${s(j)}」${j === ji ? "，和他一生最放不下的同一處，舊功課重來" : m12(j - ji) === 6 ? "，和他一生最放不下的正對面，兩頭牽掛" : ""}。\n只寫一行，用「${k}：」開頭。` }; });
}
export { cell };
