// 每一宮那幾件實事，由盤先定答案，AI 只負責把答案說成這個人會做的事。
// 讓 AI 自己答，同一個人這篇說「先低頭」、那篇說「不肯退」，這篇叫他進、那篇叫他別動。
// 取法是照星性和四化的常理歸類（Claude 整理），不是哪一本書的原文，也不代表準。
import { craft, WORK } from "./craft.js"; import { judge } from "./judge.js"; import { rootTo } from "./root.js"; import { m12, pn, has } from "./brief.js"; import { natalHua } from "./analyze.js"; import { at, jiTo, luTo, scale, feel, SIDE } from "./whole.js";
const own = (a, i) => { const s = a.palaces[i].majorStars; return s.length ? s : a.palaces[m12(i + 6)].majorStars; };
const all = (a, i) => [...a.palaces[i].majorStars, ...a.palaces[i].minorStars, ...(a.palaces[i].adjectiveStars || [])].map(s => s.name);
const any = (l, t) => l.some(n => t.split(" ").includes(n)), side = (a, i) => `「${SIDE[pn(a.palaces[i])]}」`;
const MOVE = "天機 破軍 七殺 貪狼 天馬", STAY = "天府 武曲 太陰 天梁 天相 紫微 祿存 天同";
export function traits(a, i) {
  const main = own(a, i).map(s => s.name), l = [...main, ...all(a, i)], ji = natalHua(a).find(h => h.hua === "忌").idx === i, mv = any(l, MOVE), st = any(main, STAY) || l.includes("祿存"), leak = any(l, "地空 地劫") || ji, hold = any(l, "祿存 天府 太陰 武曲 天梁") && own(a, i).some(s => ["廟", "旺", "得", "利"].includes(s.brightness)) || l.includes("祿存");
  return { move: mv && st ? "中間" : mv ? "常動" : "安定", keep: leak ? (hold ? "一半" : "留不住") : main.includes("破軍") ? "一半" : hold ? "留得住" : "一半", hard: any(l, "擎羊 七殺 武曲 火星"), drag: any(l, "陀羅 鈴星 巨門"), v: scale(a, i).v, ji };
}
const PROUD = "紫微 武曲 七殺 太陽 擎羊 破軍 廉貞", SOLO = "七殺 破軍 武曲 貪狼 巨門 天機", SPEND = "貪狼 天同 太陽 破軍 廉貞", TIGHT = "天府 武曲 太陰 天相";
export function facts(a, n) { // → [三個問題的答案]
  const i = at(a, n), t = traits(a, i), f = feel(a, i), me = at(a, "命宮"), mine = [...own(a, me).map(s => s.name), ...all(a, me)], l = own(a, i).map(s => s.name), good = t.v === "順多", bad = t.v === "難多";
  const keep = { 留得住: "留得住，是慢慢存下來的", 一半: "留得住一部分，中間會換手、會漏掉一些", 留不住: "賺得到、不容易留，要靠別人或規矩幫他鎖住" }[t.keep], quarrel = t.drag ? "事情拖著沒說清楚、一再重來" : t.hard ? "一個急、一個硬，話說得太直" : "各有各的做法，誰也不肯先講", bow = any(mine, PROUD) ? "他放不下身段，多半是對方先開口，他心裡其實早就想和好" : "多半是他先軟下來";
  return {
    命宮: [`別人第一眼看到的是：${f}`, any(mine, PROUD + " 貪狼") ? "自己拿主意，想定了不太聽勸" : "先看看別人怎麼說，想很久才定", `最像自己的時候，是在碰${side(a, natalHua(a).find(h => h.hua === "祿").idx)}的事`],
    兄弟宮: [t.hard ? "合得來，但會為做法硬碰硬" : t.drag ? "表面和氣，有話悶著" : "合得來", good ? "同伴幫得上他，不是只有他在出力" : bad ? "他出的力比較多" : "看事情，各出各的", t.keep === "留得住" && !t.ji ? "帳目清楚，不太會為錢傷感情" : "錢一定要先分清楚"],
    夫妻宮: [`會被這樣的人吸引：${f}`, `多半為這個吵：${quarrel}`, bow],
    子女宮: [`他帶晚輩的樣子：${f}`, good ? "做得成，拿得出手" : bad ? "做得辛苦，常要重來才成" : "成不成看他肯不肯做完一件再開下一件", t.ji || any(l, "紫微 天梁 天府 太陰") ? "不太放得了手" : "放得了手，只是嘴上會唸"],
    財帛宮: [`錢從這種本事來：${f}`, any(l, SPEND) ? "花在新鮮事、場面和想試的東西上" : any(l, TIGHT) ? "平常很省，花就花在實用的、大件的" : "花在人情和臨時起意上", keep],
    疾厄宮: [own(a, i).some(s => ["廟", "旺"].includes(s.brightness)) ? "底子好" : "底子普通，要靠作息養", t.hard ? "最耗他的是趕和硬撐" : t.drag ? "最耗他的是悶著不說、拖著不處理" : "最耗他的是想太多、顧太多人", "規律過日子，力氣就回得來"],
    遷移宮: [good ? "出門在外順，有人幫" : bad ? "出門在外要多花力氣" : "出門在外有順有不順", scale(a, i).n > scale(a, at(a, "田宅宮")).n ? "離開熟的地方，發展比較開" : "留在熟的地方，比出去闖穩", `陌生人覺得他：${f}`],
    僕役宮: [`留得久的是這樣的朋友：${f}`, good ? "朋友幫得上忙" : bad ? "多半是他幫朋友，回來的少" : "小事幫得上，大事要靠自己", t.hard ? "要離一急就翻臉的人遠一點" : t.drag ? "要離話講一半、事情拖著的人遠一點" : "要離只會開口要的人遠一點"],
    官祿宮: [`適合這種做事的方式：${f}`, any(l, SOLO) ? "自己做比帶人好，要帶就帶一兩個" : "帶人、替人把事情排好，比一個人悶著做好", { 常動: "會換，做熟了就想開新的", 安定: "做得久", 中間: "前面換過幾次，後來定下來" }[t.move]],
    田宅宮: [{ 常動: "住處會動幾次，或家裡常有更動", 安定: "一住很久，不隨便搬", 中間: "前面會動，後來定下來" }[t.move], t.keep === "留得住" && traits(a, at(a, "財帛宮")).keep !== "留得住" ? "留得住：現金在他手上會流掉，換成房子、家當才存得下來" : keep, t.hard ? "家裡熱鬧，話直，吵過就算" : t.drag ? "平常安靜，有事悶著不說" : "平平靜靜，各做各的，有事時靠得住"],
    福德宮: [`一個人的時候：${f}`, any(l, SPEND) ? "捨得花在享受上" : any(l, TIGHT) ? "不太捨得，要別人推一把" : "捨得，但會算一算值不值", `讓他睡不好的是${side(a, jiTo(a, i))}的事`],
    父母宮: [good ? "長輩疼他" : bad ? "長輩對他要求多，疼得不明白" : "有疼有管", natalHua(a).some(h => h.hua === "祿" && h.idx === i) || any(all(a, i), "天魁 天鉞") || good ? "靠得到，開口就有人幫" : "不太靠得到，多半自己來", any(mine, "七殺 破軍 貪狼 擎羊") ? "當面聽，轉頭還是照自己的意思" : "大致聽規矩，不合理的會放在心裡"],
  }[n];
}
// 這十年、今年、這個月該進還是該守：主場的底子，加上好處和心事落在哪裡。各篇共用這一個答案
const near = g => ({ 0: 2, 4: 1, 6: 1, 8: 1 }[g] || 0), worry = g => ({ 0: 2, 4: 1, 6: 2, 8: 1 }[g] || 0);
export function stance(a, hz, k) {
  const one = h => { const i = h.palaceNames.indexOf("命宮"); return scale(a, i).n / 2 + near(m12(has(a, h.mutagen[0]) - i)) - worry(m12(has(a, h.mutagen[3]) - i)); };
  const v = k === "decadal" ? one(hz.decadal) : one(hz[k]) + one(hz.decadal) / 2, money = traits(a, at(a, "財帛宮")).keep !== "留得住" || [hz.decadal, hz[k]].some(h => has(a, h.mutagen[3]) === at(a, "財帛宮"));
  const w = v >= 2 ? "進" : v <= -1 ? "守" : "穩";
  const to = has(a, hz[k].mutagen[0]), inner = /疾厄|福德/.test(pn(a.palaces[to]));
  return { w, v, money, t: { 進: `可以往前走，${inner ? "先養好" : "力氣用在"}${side(a, to)}`, 守: `守。先把${side(a, has(a, hz[k].mutagen[3]))}顧好，不另外開始新的大事`, 穩: `大方向不變，${inner ? `把${side(a, to)}養好就是賺到` : `只在${side(a, to)}這件事上往前一小步`}` }[w] + (money ? "；錢上不冒進、不加碼" : "") };
}
// 「什麼情形才輪到動」只准一個，看這件事卡在哪一面
const COND = { 命宮: "過了一個月，想動的理由還是同一個", 兄弟宮: "和同伴把誰做什麼、怎麼分講清楚，寫下來", 夫妻宮: "最親的那個人知道，也點頭", 子女宮: "手上那件東西先收完", 財帛宮: "手邊先存到半年不進帳也過得去的錢", 疾厄宮: "連著一個月睡得好、吃得下", 遷移宮: "新的地方先去看過，條件談定", 僕役宮: "找到一兩個真的肯一起出力的人", 官祿宮: "下一個位置已經談定、白紙黑字", 田宅宮: "家裡的開銷和住處先安排好", 福德宮: "不是在氣頭上，心平了還是想動", 父母宮: "問過一位信得過的長輩或上司" };
// 開店、投資問的是本錢，條件就要講本錢
const SHOP = /開店|開一家|開一間|開咖啡|工作室|自己出來|小店|創業|加盟|合夥/, PUT = /投資|入股|買房|買股/;
// 別人要給他位置：問的是接不接，不是走不走
export const OFFER = /升我|升職|升官|該不該接|接不接|接手|當主管|組長/;
export const cond = (side, q = "") => OFFER.test(q) ? "管幾個人、做哪些事、出了錯算誰的，都先問清楚、寫下來" : /合夥|合股|合開/.test(q) ? "先和對方把出多少、做什麼、不做了怎麼退寫下來，再一起拿一筆賠光也不傷過日子的錢，小小試賣三個月，真的有客人回頭" : SHOP.test(q) ? "先拿一筆賠光也不傷過日子的錢，小小試賣三個月，真的有客人回頭" : PUT.test(q) ? "先把賠光也不傷過日子的數目算出來，只動那一份" : COND[Object.keys(SIDE).find(k => `「${SIDE[k]}」` === side)] || COND.命宮;
export const LEND = /借/, LEND_HOW = "算借，不算送，也不算投資；數目只到「收不回來，自己照樣過日子」為止；哪一天還寫清楚；這一次借完就不再追加";
// 寫完要逐條對的結論（文章裡要說到，而且不可以說相反）
export function musts(a, o, age, rows) {
  if (age <= 22) return [];
  const r = o.topic === undefined || o.blind ? null : rootTo(a, o.topic), more = r ? [...judge(a, { ...o, age }, o.topic).map(x => x[1]), ...(/palace|ask/.test(o.kind) ? r.musts : [])] : [];
  if (r && (o.kind === "palace" ? o.palace === "官祿宮" : o.kind === "ask" && WORK.test(o.question || ""))) more.unshift(`適合他的做法：${craft(a).fit}，像${craft(a).like}這一類`);
  if (o.kind === "palace") return [...facts(a, o.palace), ...more];
  return [...rows.flatMap(r => { const m = r[1].match(/盤上定的(?:結論|條件|借法)?：([^。]+)/); return m && ["結論", "做法", "該怎麼走"].includes(r[0]) ? m[1].split("；") : []; }), ...(rows.some(x => x[0] === "結論" && x[1].includes("先不要")) ? more.filter(x => !/^時候不必挑/.test(x)) : more)];
}
