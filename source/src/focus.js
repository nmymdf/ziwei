// 一即一切，一切即一：先讀懂整張盤、凝成心得；再從任何一個窗口（某一宮、某一段時間）看回整個人。
import { brief, around, m12, pn, has, cell } from "./brief.js";
import { natalHua, layersFor } from "./analyze.js";
import { HEART, KID, LU, JI, STEP } from "./notes.js"; import { LUOF, JIOF, OWN, face } from "./leaf.js";

// 十二宮不是十二件事，是同一個人的十二個面。兩兩相對，互為表裡
export const FACE = {
  命宮: ["他是誰", "命宮和遷移宮是一對：自己和世界。人怎麼看世界，世界就怎麼回他"], 遷移宮: ["他走出去的樣子、世界怎麼待他", "命宮和遷移宮是一對：在家一個人，出門又是一個人，兩個都是他"],
  兄弟宮: ["他和身邊同輩的人", "兄弟宮和僕役宮是一對：近的人和遠的人。跟近的人沒說開的，會在外面的人身上重演"], 僕役宮: ["他和朋友、同事、眾人", "兄弟宮和僕役宮是一對：對外人多大方，回頭看他對自己人是不是也一樣"],
  夫妻宮: ["他怎麼愛人、要什麼樣的伴", "夫妻宮和官祿宮是一對：情和事。人怎麼做事就怎麼愛人；一邊用力過頭，另一邊就空了"], 官祿宮: ["他怎麼做事、在哪裡找到自己的用處", "夫妻宮和官祿宮是一對：在外面撐得多，回家就剩得少"],
  子女宮: ["他生養出來的東西：孩子、晚輩、作品", "子女宮和田宅宮是一對：放出去和收回來。家穩，孩子才走得遠"], 田宅宮: ["他的家、根、收藏的地方", "子女宮和田宅宮是一對：一個家留給人的是安穩還是牽掛"],
  財帛宮: ["他怎麼賺、怎麼花、錢給他什麼感覺", "財帛宮和福德宮是一對：手上有多少，和心裡夠不夠。心不安，錢再多都不夠"], 福德宮: ["他獨處時的心、怎麼享受、怎麼煩惱", "財帛宮和福德宮是一對：為了什麼忙，忙完有沒有享到"],
  疾厄宮: ["他的身體，也是情緒最後落腳的地方", "疾厄宮和父母宮是一對：承受和傳承。從上一代接來的脾氣，常常住在身體裡"], 父母宮: ["他的來處：長輩、上司、規矩", "疾厄宮和父母宮是一對：他怎麼聽話、怎麼反抗，看得出他怎麼待自己"]
};
const HUAS = ["祿", "權", "科", "忌"];
const STEM = { 甲: "廉貞破軍武曲太陽", 乙: "天機天梁紫微太陰", 丙: "天同天機文昌廉貞", 丁: "太陰天同天機巨門", 戊: "貪狼太陰右弼天機", 己: "武曲貪狼天梁文曲", 庚: "太陽武曲太陰天同", 辛: "巨門太陽文曲文昌", 壬: "天梁紫微左輔武曲", 癸: "破軍巨門太陰貪狼" };
const flies = (a, i) => HUAS.map((h, k) => { const star = STEM[a.palaces[i].heavenlyStem].slice(k * 2, k * 2 + 2); return { star, hua: h, to: has(a, star) }; });
// 宮與宮怎麼牽動：每一宮的心往哪裡去（祿）、結在哪裡（忌）
export function web(a) {
  const f = a.palaces.map((p, i) => flies(a, i)), get = (i, k) => f[i][k].to, out = [];
  const inn = (k, j) => a.palaces.map((p, i) => i).filter(i => get(i, k) === j);
  const rank = k => a.palaces.map((p, j) => [j, inn(k, j)]).filter(x => x[1].length >= 3).sort((x, y) => y[1].length - x[1].length);
  rank(0).slice(0, 2).forEach(([j, l]) => out.push(`${l.map(i => pn(a.palaces[i])).join("、")}都把好處送到${pn(a.palaces[j])}：這裡是全盤暖氣匯聚的地方。`));
  rank(3).slice(0, 2).forEach(([j, l]) => out.push(`${l.map(i => pn(a.palaces[i])).join("、")}的牽掛都結在${pn(a.palaces[j])}：全盤的心事最後都落在這裡，看任何一宮都要想到它。`));
  a.palaces.forEach((p, i) => { const j = get(i, 3); if (j > i && get(j, 3) === i) out.push(`${pn(p)}和${pn(a.palaces[j])}互相牽掛：這兩件事一直在拉扯，動一邊就牽動另一邊。`); });
  const life = a.palaces.findIndex(p => p.name === "命宮");
  out.push(`他的心往${pn(a.palaces[get(life, 0)])}去，結在${pn(a.palaces[get(life, 3)])}。`);
  return { lines: out, f, inn };
}
const sit = (a, i) => { const m = a.palaces[i].majorStars.length ? a.palaces[i] : a.palaces[m12(i + 6)]; return m.majorStars.map(s => s.name); };
const T = { decadal: "這個大限", age: "今年的小限", yearly: "這一年", monthly: "這個月", daily: "這一天" }, LN = { decadal: "大限", yearly: "流年", monthly: "流月", daily: "流日" };
const ORDER = ["decadal", "yearly", "monthly", "daily"];
const full = n => n === "命宮" ? n : n + "宮";

export function chart(a, o) { // 永遠不變的整張盤，放最前面
  const W = web(a), b = brief(a, { ...o, mode: "natal" }), [head, note] = b.split("【看盤筆記】");
  return o.age <= 12 ? b : `${head}宮與宮的牽動：\n${W.lines.map(x => "  " + x).join("\n")}\n\n【看盤筆記】${note}`;
}
const ladder = (a, hz, kind, palace) => { // 由大到小走一遍
  const ks = kind === "age" ? ["decadal", "yearly"] : ORDER.slice(0, ORDER.indexOf(kind) + 1);
  return ks.map(k => { const h = hz[k], i = h.palaceNames.indexOf("命宮"), lu = has(a, h.mutagen[0]), ji = has(a, h.mutagen[3]);
    return `  ${T[k]}：走到本命${pn(a.palaces[i])}（${cell(a, i)}）。好處（${h.mutagen[0]}化祿）落在本命${pn(a.palaces[lu])}，牽掛（${h.mutagen[3]}化忌）落在本命${pn(a.palaces[ji])}`; }).join("\n");
};
export function focus(a, o) { // o.kind: palace|decadal|age|yearly|monthly|daily；o.palace: 哪一宮（配合時間也可以）；o.hz
  const nat = natalHua(a).map(h => ({ ...h, when: "生年" })), W = web(a), out = [], idx = n => a.palaces.findIndex(p => pn(p) === n);
  const child = o.age <= 12;
  if (o.kind === "palace") {
    const i = idx(o.palace), f = W.f[i], from = k => W.inn(k, i).filter(j => j !== i).map(j => pn(a.palaces[j]));
    out.push(`【現在看的窗口】本命${o.palace}：${FACE[o.palace][0]}。`, `它在整張盤裡：\n${around(a, i, nat)}`, FACE[o.palace][1] + "。");
    if (!child) {
      out.push(`從這一宮出去：好處送到${pn(a.palaces[f[0].to])}，牽掛結在${pn(a.palaces[f[3].to])}${f[3].to === i ? "（又回到自己身上，放不開）" : ""}。`);
      if (from(0).length) out.push(`把好處送進來的：${from(0).join("、")}。`);
      if (from(3).length) out.push(`把牽掛帶進來的：${from(3).join("、")}。這一宮的難處，根常常在那邊。`);
    }
    out.push(`只有這個窗口才看得到的事：${face(o.palace)}。${sit(a, i).map(s => `${s}：${child ? KID[s] : HEART[s]}`).join("；")}。`);
    if (!child) nat.filter(h => h.idx === i).forEach(h => out.push(h.hua === "忌" ? `他一生的忌就在這裡（${h.star}）：${JIOF[h.star]}。` : h.hua === "祿" ? `他一生的祿就在這裡（${h.star}）：${LUOF[h.star]}。` : `生年${h.star}化${h.hua}在這裡：${h.hua === "權" ? "他在這件事上想作主" : "他在這件事上容易得到好名聲、有人解圍"}。`));
    if (!child) out.push(`寫之前先想通（不要一題一題回答）：${OWN[o.palace]}`);
    out.push("這是他一輩子的這一面，不是今年的事，不要說今年、這十年。");
  } else {
    const L = layersFor(a, o.hz, o.kind === "age" ? "yearly" : o.kind), hua = L.flatMap(l => l.hua.map(h => ({ ...h, when: l.name === "本命" ? "生年" : l.name })));
    const age = o.hz.age, base = o.kind === "age" ? null : o.hz[o.kind], names = base ? base.palaceNames : age.palaceNames;
    const pal = o.palace || "命宮", i = names.findIndex(n => full(n) === pal);
    out.push(`【現在看的窗口】${T[o.kind]}${o.label ? `（${o.label}）` : ""}${o.palace && o.palace !== "命宮" ? `的${o.palace}：${FACE[o.palace][0]}` : ""}。`);
    out.push(`由大到小：\n  一生：命宮在${a.palaces[idx("命宮")].earthlyBranch}（${cell(a, idx("命宮"))}），生年的忌在${pn(a.palaces[nat.find(h => h.hua === "忌").idx])}\n${ladder(a, o.hz, o.kind)}`);
    if (o.kind === "age") out.push(`今年的小限走到本命${pn(a.palaces[age.index])}（${cell(a, age.index)}）。流年是外面的天氣，小限是他自己這一年的心境；兩個一起看。`);
    out.push(`這個窗口落在本命${pn(a.palaces[i])}，四面是：\n${around(a, i, hua)}`);
    const lay = [["本命", pn(a.palaces[i])], ...(o.kind === "decadal" ? [] : [["這個大限", full(o.hz.decadal.palaceNames[i])]]), ...(["monthly", "daily"].includes(o.kind) ? [["今年", full(o.hz.yearly.palaceNames[i])]] : [])];
    out.push(`由小到大：同一格，${lay.map(([w, n]) => `在${w}是${n}`).join("，")}。眼前的事，是一生哪一門功課的回聲，從這裡看。`);
    const my = o.kind === "age" ? o.hz.age : base, st = has(a, my.mutagen[0]), jt = has(a, my.mutagen[3]), pl = pn(a.palaces[i]);
    if (!child && !(o.palace && o.palace !== "命宮")) out.push(`${T[o.kind]}自己的事（這一篇主要寫這三件，它們怎麼一環扣一環）：\n  主場在${pl}：${STEP[pl]}。\n  順的地方，${my.mutagen[0]}化祿到${pn(a.palaces[st])}：${LUOF[my.mutagen[0]]}。\n  掛心的地方，${my.mutagen[3]}化忌到${pn(a.palaces[jt])}：${JIOF[my.mutagen[3]]}；${JI[pn(a.palaces[jt])]}。`);
    else if (o.palace) out.push(`只有這個窗口才看得到的事：${face(o.palace)}。${sit(a, i).map(s => `${s}：${child ? KID[s] : HEART[s]}`).join("；")}。`);
    const jis = hua.filter(h => h.hua === "忌"), hit = jis.filter(h => h.when !== "生年" && jis.some(x => x !== h && (x.idx === h.idx || m12(x.idx - h.idx) === 6)));
    if (hit.length) out.push(`幾層牽掛碰在一起：${[...new Set(hit.map(h => `${h.when}的忌落在本命${pn(a.palaces[h.idx])}`))].join("；")}，和別層的忌同宮或相對，這段時間的重點就在這裡。`);
    const lj = hua.filter(h => h.hua === "祿" && jis.some(j => j.idx === h.idx));
    if (lj.length) out.push(`祿和忌同在一處：${[...new Set(lj.map(h => pn(a.palaces[h.idx])))].join("、")}，得到的同時也掛心，甜裡有苦。`);
  }
  return out.join("\n");
}
