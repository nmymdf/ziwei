// 草稿的格子由這張盤長出來：方向（誰拖累誰）、層次（一生、這十年、今年）、順多難多，程式先寫死，AI 只填「會看到什麼事」。
// 第 9 輪讓 AI 自己寫牽動，方向會倒、別宮的話會跑進來，所以不再讓它決定方向。
import { m12, pn, has } from "./brief.js"; import { natalHua } from "./analyze.js";
import { jiTo, luTo, at, scale, verdict, real, feel, SIDE } from "./whole.js";
const s = (a, i) => `「${SIDE[pn(a.palaces[i])]}」`, SELF = "他這樣的人";
const from = (a, i, f) => a.palaces.map((p, j) => j).filter(j => j !== i && f(a, j) === i);
// 一宮在哪幾個大限會動：正在走的一定要說，再來是還沒到的
export function stirs(a, i, o, n = 2) {
  const ds = a.palaces.map((p, x) => ({ x, r: p.decadal.range })).sort((x, y) => x.r[0] - y.r[0]).filter(z => z.r[0] <= Math.max(o.age + (o.age <= 22 ? 12 : 25), 0) && z.r[0] <= 85);
  return ds.map(z => { const m = o.hzFor(o.birthYear + z.r[0], null).decadal.mutagen, l = has(a, m[0]), j = has(a, m[3]), w = []; if (z.x === i) w.push("整個人走到這裡"); if (l === i) w.push("好處進到這裡"); if (j === i) w.push("心事壓在這裡"); if (m12(j - i) === 6) w.push(`心事在${s(a, j)}，正對著這裡沖過來`);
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
export function rows(a, o, hits, blind) { // → [[格名, 要填什麼]]
  if (blind) return [["回答", "老實說這件事盤上看不出來，不猜數字，也不說會或不會"], ["心事", `${SELF}，為什麼會在意這件事`], ["看得出來的", "在這件事旁邊，他做得好的是哪一樣、會吃虧的是哪一樣"], ["做法", "他自己使得上力的一件事，和他問的事直接有關，說得出第一步"]];
  const out = [];
  if (o.kind === "palace") {
    const i = at(a, o.palace), v = scale(a, i).v, q = real(o.palace, o.age).split("？").filter(Boolean);
    out.push(["判斷", LEAD[v]], ...["事一", "事二", "事三"].map((k, n) => [k, `${q[n]}？說他會碰到什麼情形、怎麼做、結果怎樣`]), ["為什麼", `他的性子走到這裡，怎麼變成上面這三件事（要推出來，不可以照抄心得裡的句子）`], ...pull(a, i));
    const t = stirs(a, i, o); if (t.length) out.push(["時候", `${t.join("；")}。寫成他那時候會遇到的事`]);
    out.push(["留意", v === "順多" ? "這份福氣怎麼樣會漏掉，怎麼守住" : "最該留意的一件實事，怎麼做就不吃虧"]);
  } else if (o.kind === "ask") {
    const h = hits.length ? hits.map(n => at(a, n)) : [at(a, "命宮"), a.palaces.findIndex(p => p.isBodyPalace)], hz = o.hz, now = k => [has(a, hz[k].mutagen[0]), has(a, hz[k].mutagen[3])];
    [...new Set(h)].slice(0, 3).forEach((i, n) => { const [dl, dj] = now("decadal"), [yl, yj] = now("yearly"), w = [dl === i && "這十年好處在這裡", dj === i && "這十年心事壓在這裡", yl === i && "今年好處在這裡", yj === i && "今年心事壓在這裡"].filter(Boolean); out.push([["先看", "再看", "還要看"][n], `${s(a, i)}：他一生在這裡${scale(a, i).v}${w.length ? "，" + w.join("，") : ""}。所以在他問的這件事上會怎樣`]); });
    out.push(["結論", "照上面看到的，直接回答他，只選一個答案，說死"], ["理由", `${SELF}遇到這件事，自然會怎麼做，為什麼會走到這個結論`], ...pull(a, h[0], true), ["做法", "照結論去做的第一步，方向和結論一樣，不可以又繞回去"], ["留意", "這件事裡最容易吃虧的一點"]);
  } else {
    const ks = o.kind === "age" ? ["decadal", "yearly"] : ["decadal", "yearly", "monthly", "daily"].slice(0, ["decadal", "yearly", "monthly", "daily"].indexOf(o.kind) + 1), W = { decadal: "這十年", yearly: "今年", monthly: "這個月", daily: "這一天" }, nat = natalHua(a), nl = nat.find(h => h.hua === "祿").idx, nj = nat.find(h => h.hua === "忌").idx, seen = [[nl, "一生", 1], [nj, "一生", 0]];
    out.push(["一生", `生來的好處在${s(a, nl)}，生來的心事在${s(a, nj)}。一句話說他本來的底子`]);
    let me = -1;
    for (const k of ks) { const h = o.hz[k], i = h.palaceNames.indexOf("命宮"), l = has(a, h.mutagen[0]), j = has(a, h.mutagen[3]); me = j;
      out.push([W[k], `主場在${s(a, i)}（這裡${scale(a, i).v}）；${W[k]}才來的好處在${s(a, l)}，${W[k]}才來的心事在${s(a, j)}。好處和心事各說一件看得見的事`]); seen.push([l, W[k], 1], [j, W[k], 0]); }
    if (o.kind === "age") { const l = has(a, o.hz.age.mutagen[0]), j = has(a, o.hz.age.mutagen[3]); me = j; out.push(["心境", `今年他自己心裡走到${s(a, o.hz.age.index)}，心裡嚐到甜的在${s(a, l)}，掛著的在${s(a, j)}。說他今年心裡在想什麼`]); }
    const both = seen.find(([i, , g]) => g && seen.some(([j, , b]) => !b && j === i)), twice = seen.filter(x => !x[2]).find(([i], n, l) => l.some(([j], m) => m > n && (j === i || m12(j - i) === 6)));
    if (both) out.push(["甜裡有苦", `${s(a, both[0])}又得好處又壓著心事。說清楚哪一半甜、哪一半苦`]);
    if (twice) out.push(["重點", `幾層心事都碰到${s(a, twice[0])}，這段時候最要緊的就是它。會看到什麼事`]);
    out.push(...pull(a, me, true).filter(x => x[0] === "去"), ["該怎麼走", "該進、該守還是該收，選一個，和上面的好處心事對得上"], ["放心", "這段時候可以大方去做的一件事"], ["留意", "這段時候最該守住的一件事，怎麼做就不吃虧"]);
  }
  return out;
}
export const sheetText = (r, posture) => `先不要寫文章，打草稿。照下面的格子一行一行填：每一行都用格子的名字開頭，後面寫一到兩句，五十字內，寫成完整明白的話。\n・「」裡是盤上算好的方向和時候，照著寫，不可以說反，也不可以拿別的地方的事來填。\n・先想：這樣的人，拿著這裡的本事、遇到這裡的難處，會做出什麼事？不可以照抄題目，更不可以把心得裡的「根、本事、代價、命格」那幾句原話搬過來。\n・不寫星名和宮名，不寫「好處」「心事壓」「拖累」這種字，要換成看得見的事。沒告訴你的（有沒有伴、孩子、做什麼工作、病痛）用「若有」。${posture ? `\n・他在這裡的樣子：${posture}。` : ""}\n\n${r.map(([k, w]) => `${k}：（${w}）`).join("\n")}`;
export const postureOf = (a, o) => o.kind === "palace" ? feel(a, at(a, o.palace)) : "";
