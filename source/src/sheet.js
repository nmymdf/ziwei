// 草稿的格子由這張盤長出來：方向（誰拖累誰）、層次（一生、這十年、今年）、順多難多，程式先寫死，AI 只填「會看到什麼事」。
// 第 9 輪讓 AI 自己寫牽動，方向會倒、別宮的話會跑進來，所以不再讓它決定方向。
import { m12, pn, has } from "./brief.js"; import { YESNO } from "./focus.js"; import { natalHua } from "./analyze.js";
import { craft, WORK } from "./craft.js"; import { judge, groupOf } from "./judge.js"; import { rootTo } from "./root.js"; import { facts, stance, cond, OFFER, LEND, LEND_HOW } from "./facts.js"; import { jiTo, luTo, at, scale, real, feel, SIDE } from "./whole.js";
const s = (a, i) => `「${SIDE[pn(a.palaces[i])]}」`, SELF = "他這樣的人";
const from = (a, i, f) => a.palaces.map((p, j) => j).filter(j => j !== i && f(a, j) === i);
// 一宮在哪幾個大限會動：正在走的一定要說，再來是還沒到的
export function stirs(a, i, o, n = 2) {
  const ds = a.palaces.map((p, x) => ({ x, r: p.decadal.range })).sort((x, y) => x.r[0] - y.r[0]).filter(z => z.r[1] > 22 && z.r[0] <= Math.max(o.age + (o.age <= 22 ? 12 : 15), 0) && z.r[0] <= 85); // 小時候不提：那時還沒有晚輩、置產這些事
  return ds.map(z => { const m = o.hzFor(o.birthYear + z.r[0], null).decadal.mutagen, l = has(a, m[0]), j = has(a, m[3]), w = []; if (z.x === i) w.push(`整個人走到這裡${l === i || j === i ? "" : `，那十年好處在${s(a, l)}、心事在${s(a, j)}`}`); if (l === i) w.push("好處進到這裡"); if (j === i) w.push("心事壓在這裡"); if (m12(j - i) === 6) w.push(`心事在${s(a, j)}，正對著這裡沖過來`);
    const now = o.age >= z.r[0] && o.age <= z.r[1]; return { t: `${z.r[0]}–${z.r[1]}歲${now ? "（正在走）" : o.age > z.r[1] ? "（走過了）" : "（還沒到）"}${w.join("，")}`, w, k: now ? 0 : o.age > z.r[1] ? 2 : 1 }; }).filter(e => e.w.length).sort((x, y) => x.k - y.k).slice(0, n).map(e => e.t);
}
const pull = (a, i, one) => { // 來、去、補：方向寫死
  const out = [], came = from(a, i, jiTo).slice(0, one ? 1 : 2), gift = from(a, i, luTo).filter(j => !came.includes(j)).slice(0, 1), t = jiTo(a, i);
  if (came.length) out.push(["來", `${came.map(j => s(a, j)).join("和")}那邊先不順，才拖累到${s(a, i)}。照這個方向，舉一件看得見的事`]);
  out.push(["去", t === i ? `${s(a, i)}的心事走不出去，自己跟自己繞。舉一件看得見的事` : `${s(a, i)}不順，接著拖累${s(a, t)}。照這個方向，舉一件看得見的事`]);
  if (gift.length && !one) out.push(["補", `${s(a, gift[0])}順的時候，會補到${s(a, i)}。照這個方向，舉一件看得見的事`]);
  return out;
};
const LEAD = { 順多: "他在這裡是有福氣的：享得到什麼、憑什麼本事得來的", 難多: "他在這裡是難的：難在哪裡、賠掉什麼", 一半一半: "什麼時候得得到，什麼時候要付出，分清楚說", 平淡: "這裡平平常常：不大好也不大壞，說它平常的樣子" };
// 這個人走進來：本性寫死在前面，別宮的樣子只能說成「到了這裡反而」
const enter = (a, i) => { const me = at(a, "命宮"); if (/夫妻|兄弟|僕役|父母/.test(pn(a.palaces[i]))) return ["這樣的人", `他的本性：${feel(a, me)}。在${s(a, i)}這一面，他遇到的對方多半是：${feel(a, i)}（這是對方，不可以寫成他自己）。說這樣的他碰上這樣的人，會怎麼相處`]; return ["這樣的人", i === me || feel(a, i) === feel(a, me) ? `他的本性：${feel(a, me)}。這樣的人，在這件事上自然會怎麼做` : `他的本性：${feel(a, me)}。到了${s(a, i)}這裡，看起來卻是：${feel(a, i)}。先說本性，再說這樣的人為什麼到了這裡會變成這樣（是護著什麼、怕什麼，還是在別處用完了力氣）`]; };
// 問事的關鍵：問題碰到的幾宮，和一生、這十年、今年的祿忌對，最重的排前面；加起來定進退
export function keyOf(a, h, hz) {
  const nat = natalHua(a), f = [], n = (hua, m) => m ? has(a, m[hua === "祿" ? 0 : 3]) : nat.find(x => x.hua === hua).idx;
  h.forEach(i => { for (const [m, w, k] of [[null, "一生", 3], [hz.decadal.mutagen, "這十年", 2], [hz.yearly.mutagen, "今年", 1.5]]) { if (n("祿", m) === i) f.push([k, `${w}的好處就在${s(a, i)}`]); if (n("忌", m) === i) f.push([-k, `${w}的心事就壓在${s(a, i)}`]); }
    if (hz.yearly.palaceNames.indexOf("命宮") === i) f.push([.4, `今年正好走到${s(a, i)}，這件事本來就會動`]); const v = scale(a, i).v; if (v === "順多") f.push([1, `他在${s(a, i)}一生順多`]); if (v === "難多") f.push([-1, `他在${s(a, i)}一生難多`]); });
  const n0 = f.reduce((x, y) => x + y[0], 0), mix = f.some(x => x[0] >= 1.5) && f.some(x => x[0] <= -1.5);
  const strong = f.some(x => Math.abs(x[0]) >= 1.5), bad = [...f].sort((x, y) => x[0] - y[0])[0], worst = bad && bad[0] < 0 ? (bad[1].match(/「[^」]+」/) || [""])[0] : s(a, h[h.length - 1]);
  return { worst, facts: f.sort((x, y) => Math.abs(y[0]) - Math.abs(x[0])).slice(0, 3).map(x => x[1]), lean: n0 >= 2 && !mix ? "可以去做" : n0 <= -2 && !mix ? "先不要，現在守著比動好" : strong ? `可以，但是有條件，條件要訂在${worst}這一面` : "不急著動，盤上沒有非動不可的理由，先把眼前這一處理好再看" };
}
export function rows(a, o, hits, blind) { // → [[格名, 要填什麼]]
  if (blind) return [["回答", "老實說這件事盤上看不出來，不猜數字，也不說會或不會"], ["心事", `${SELF}，為什麼會在意這件事`], ["看得出來的", "在這件事旁邊，他做得好的是哪一樣、會吃虧的是哪一樣"], ["做法", "他自己使得上力的一件事，和他問的事直接有關，說得出第一步"]];
  const out = [];
  if (o.kind === "palace") {
    const i = at(a, o.palace), v = scale(a, i).v, q = real(o.palace, o.age).split("？").filter(Boolean), ans = o.age > 22 ? facts(a, o.palace) : [];
    out.push(["判斷", LEAD[v]], enter(a, i), ...["事一", "事二", "事三"].map((k, n) => [k, `${q[n]}？${ans[n] ? `盤上定的答案：${ans[n]}。` : ""}說他會碰到什麼情形、怎麼做、結果怎樣`]), ...(groupOf(o) === "palace" || o.age <= 22 ? pull(a, i) : []));
    const t = stirs(a, i, o), y = o.hz && o.hz.yearly.mutagen; if (y && has(a, y[0]) === i) t.push("今年好處進到這裡"); if (y && has(a, y[3]) === i) t.push("今年心事壓在這裡"); if (t.length) out.push(["時候", `${t.join("；")}。寫成他那時候會遇到的事`]);
    out.push(["留意", v === "順多" ? "這份福氣怎麼樣會漏掉，怎麼守住" : "最該留意的一件實事，怎麼做就不吃虧"]);
  } else if (o.kind === "ask") {
    const h = hits.length ? hits.map(n => at(a, n)) : [at(a, "命宮"), a.palaces.findIndex(p => p.isBodyPalace)], hz = o.hz, now = k => [has(a, hz[k].mutagen[0]), has(a, hz[k].mutagen[3])];
    const key = keyOf(a, [...new Set(h)].slice(0, 3), hz), year = stance(a, hz, "yearly"), cash = /借|投資|合夥|買|擔保|保人|入股|創業/.test(o.question), yes = YESNO.test(o.question), lend = LEND.test(o.question); if (year.w === "守" && key.lean === "可以去做") key.lean = "可以，但是今年宜守，只先小小試一步，不全押上去"; if (key.lean === "可以去做" && !lend && (cash || /開店|開一家|開一間|開咖啡|工作室|自己出來|小店|加盟/.test(o.question))) key.lean = "可以，但是有條件"; /* 動到本錢的事，再順也要先試 */ const lean = /^可以，但是有條件/.test(key.lean) ? "可以動，但是要先等到一個條件" : /^不急/.test(key.lean) ? OFFER.test(o.question) ? "先別急著答應，等到一個條件再點頭" : "現在先不動，等到一個條件再說" : key.lean;
    out.push(["關鍵", `${key.facts.length ? key.facts.join("；") + "。" : ""}這就是他這一問在盤上的關鍵，用白話說這件事為什麼對他特別要緊`], enter(a, h[0]));
    [...new Set(h)].slice(0, 3).forEach((i, n) => { const [dl, dj] = now("decadal"), [yl, yj] = now("yearly"), w = [dl === i && "這十年好處在這裡", dj === i && "這十年心事壓在這裡", yl === i && "今年好處在這裡", yj === i && "今年心事壓在這裡"].filter(Boolean); out.push([["先看", "再看", "還要看"][n], `${s(a, i)}：他一生在這裡${scale(a, i).v}${w.length ? "，" + w.join("，") : ""}${o.age > 22 ? `。這一面盤上定的實事：${facts(a, pn(a.palaces[i])).join("；")}` : ""}。所以在他問的這件事上會怎樣`]); });
    out.push(["時機", `這十年好處在${s(a, now("decadal")[0])}、心事在${s(a, now("decadal")[1])}；今年好處在${s(a, now("yearly")[0])}、心事在${s(a, now("yearly")[1])}。放到他問的這件事上，現在是什麼時候`], ["結論", yes ? `盤上定的結論：${lend && !/^先不要/.test(key.lean) ? "可以借" : lend ? "這次先不借" : lean}。第一句就這樣回答他，整篇不可以有第二個答案。他今年整體是：${year.t}（你心裡有數就好，不用說出來，只要不相反）` : "照上面看到的，直接回答他，一句話說死"], ...(groupOf(o) === "askwork" && o.age > 22 ? [] : pull(a, h[0], true)), ["做法", !yes ? "照結論去做的第一步，方向和結論一樣，不可以又繞回去" : lend && !/^先不要/.test(key.lean) ? `盤上定的借法：${LEND_HOW}。就照這個說，不可以另外再加別的條件` : key.lean === "可以去做" ? "照結論去做的第一步" : lend ? "盤上定的借法：這次不拿錢出來，改用不花錢的方式幫，像陪對方把帳一筆一筆算清楚。就照這個說" : `盤上定的條件：等到「${cond(key.worst, o.question)}」，才輪到他動。就這一個條件，不可以另外再加別的${cash ? "；錢只動用收不回來也不傷自己過日子的那一份，不追加" : ""}`], ["留意", "這件事裡最容易吃虧的一點"]);
  } else {
    const ks = o.kind === "age" ? ["decadal", "yearly"] : ["decadal", "yearly", "monthly", "daily"].slice(0, ["decadal", "yearly", "monthly", "daily"].indexOf(o.kind) + 1), W = { decadal: "這十年", yearly: "今年", monthly: "這個月", daily: "這一天" }, nat = natalHua(a), nl = nat.find(h => h.hua === "祿").idx, nj = nat.find(h => h.hua === "忌").idx, seen = [[nl, "一生", 1], [nj, "一生", 0]];
    out.push(["一生", `生來的好處在${s(a, nl)}，生來的心事在${s(a, nj)}。一句話說他本來的底子`], enter(a, o.kind === "age" ? o.hz.age.index : o.hz[o.kind].palaceNames.indexOf("命宮")));
    let me = -1;
    for (const k of ks) { const h = o.hz[k], i = h.palaceNames.indexOf("命宮"), l = has(a, h.mutagen[0]), j = has(a, h.mutagen[3]); me = j;
      out.push([W[k], `主場在${s(a, i)}（這裡${scale(a, i).v}）；${W[k]}才來的好處在${s(a, l)}，${W[k]}才來的心事在${s(a, j)}。好處和心事各說一件看得見的事`]); seen.push([l, W[k], 1], [j, W[k], 0]); }
    if (o.kind === "age") { const l = has(a, o.hz.age.mutagen[0]), j = has(a, o.hz.age.mutagen[3]); me = j; out.push(["心境", `今年他自己心裡走到${s(a, o.hz.age.index)}，心裡嚐到甜的在${s(a, l)}，掛著的在${s(a, j)}。說他今年心裡在想什麼`]); }
    const both = seen.find(([i, , g]) => g && seen.some(([j, , b]) => !b && j === i)), twice = seen.filter(x => !x[2]).find(([i], n, l) => l.some(([j], m) => m > n && (j === i || m12(j - i) === 6)));
    if (both) out.push(["甜裡有苦", `${s(a, both[0])}又得好處又壓著心事。說清楚哪一半甜、哪一半苦`]);
    if (twice) out.push(["重點", `幾層心事都碰到${s(a, twice[0])}，這段時候最要緊的就是它。會看到什麼事`]);
    out.push(...pull(a, me, true).filter(x => x[0] === "去"), ["該怎麼走", `盤上定的：${stance(a, o.hz, o.kind === "age" ? "yearly" : o.kind).t}。照這個說，不可以改`], ["放心", "這段時候可以安心去做的一件平常事，和上面定的進退同一個方向"], ["留意", "這段時候最該守住的一件事，怎麼做就不吃虧"]);
  }
  // 一生的結走到這一題、拿哪一樣本事來解：問事和時段一定說；單看一宮，要真的連得到才說
  // 結真的壓在這一題才說；這一題自己的判斷（出路、往後、提防、哪一年）一定說
  if (o.age > 22) { const i = topicOf(a, o, hits), r = rootTo(a, i), g = groupOf(o), put = (k, v) => out.splice(out.findIndex(x => x[0] === "留意"), 0, [k, v]), n = out.findIndex(x => x[0] === "這樣的人") + 1;
    if (r.strong || g === "time" && r.near) out.splice(n, 0, ["心結", r.knot + (g === "time" ? `。這是一生都在的，不是這段時候才來；${W0[o.kind]}才來的心事在${s(a, i)}，兩件分開說，再說它們怎麼碰在一起` : "")]);
    if (o.kind === "palace" && o.palace === "官祿宮" || o.kind === "ask" && WORK.test(o.question)) put("適合", `盤上定的路子：${craft(a).t}。${o.kind === "ask" ? "放到他問的這件事上，說他該做成什麼樣子" : "舉一件看得見的事，說他這樣做的時候多順手"}`);
    for (const [k, t] of judge(a, { ...o, blind }, i)) { if (/^時候不必挑/.test(t) && out.some(x => x[0] === "結論" && x[1].includes("先不要"))) continue; const w = out.findIndex(x => x[0] === "時候"); if (k === "往後" && w >= 0) out.splice(w, 1); put(k, `盤上定的：${t}。說他會遇到什麼、怎麼做`); } }
  return out;
}
const W0 = { decadal: "這十年", age: "今年", yearly: "今年", monthly: "這個月", daily: "這一天" };
// 這一篇真正在說哪一宮：時段看那一段的心事落在哪裡
export const topicOf = (a, o, hits) => o.kind === "palace" ? at(a, o.palace) : o.kind === "ask" ? hits.length ? at(a, hits[0]) : at(a, "命宮") : has(a, (o.kind === "age" ? o.hz.age : o.hz[o.kind]).mutagen[3]);
export const sheetText = (r, posture) => `先不要寫文章，打草稿。照下面的格子一行一行填：每一行都用格子的名字開頭，後面寫一到兩句，五十字內，寫成完整明白的話。\n・「」裡是盤上算好的方向和時候，照著寫，不可以說反，也不可以拿別的地方的事來填。\n・先想：這樣的人，拿著這裡的本事、遇到這裡的難處，會做出什麼事？不可以照抄題目，更不可以把心得裡的「根、本事、代價、命格」那幾句原話搬過來。\n・不寫星名和宮名，不寫「好處」「心事壓」「拖累」這種字，要換成看得見的事。沒告訴你的（有沒有伴、孩子、做什麼工作、病痛）用「若有」。${posture ? `\n・他在這裡的樣子：${posture}。` : ""}\n\n${r.map(([k, w]) => `${k}：（${w}）`).join("\n")}`;
export const postureOf = (a, o) => o.kind === "palace" ? feel(a, at(a, o.palace)) : "";
