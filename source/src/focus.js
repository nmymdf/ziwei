// 一即一切，一切即一：先讀懂整張盤、凝成心得；再從任何一個窗口（某一宮、某一段時間）看回整個人。
import { brief, around, m12, pn, has, cell } from "./brief.js";
import { natalHua, layersFor } from "./analyze.js";
import { JI, STEP } from "./notes.js"; import { LUOF, JIOF } from "./leaf.js";
import { whole, way, verdict, scale, causes, SIDE, real, jiTo, luTo, feel } from "./whole.js";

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
  const inn = (k, j) => a.palaces.map((p, i) => i).filter(i => i !== j && get(i, k) === j);
  const rank = k => a.palaces.map((p, j) => [j, inn(k, j)]).filter(x => x[1].length >= 3).sort((x, y) => y[1].length - x[1].length);
  rank(0).slice(0, 2).forEach(([j, l]) => out.push(`${l.map(i => pn(a.palaces[i])).join("、")}都把好處送到${pn(a.palaces[j])}：這裡是全盤暖氣匯聚的地方。`));
  rank(3).slice(0, 2).forEach(([j, l]) => out.push(`${l.map(i => pn(a.palaces[i])).join("、")}的牽掛都結在${pn(a.palaces[j])}：全盤的心事最後都落在這裡，看任何一宮都要想到它。`));
  a.palaces.forEach((p, i) => { const j = get(i, 3); if (j > i && get(j, 3) === i) out.push(`${pn(p)}和${pn(a.palaces[j])}互相牽掛：這兩件事一直在拉扯，動一邊就牽動另一邊。`); });
  const life = a.palaces.findIndex(p => p.name === "命宮");
  out.push(`他的心往${pn(a.palaces[get(life, 0)])}去，結在${pn(a.palaces[get(life, 3)])}。`);
  return { lines: out, f, inn };
}
const borrow = (a, i) => a.palaces[i].majorStars.length ? "" : `（這一宮沒有主星，下面是借對面${pn(a.palaces[m12(i + 6)])}的星來看，不可以說它們坐在${pn(a.palaces[i])}）`;
const T = { decadal: "這個大限", age: "今年的小限", yearly: "這一年", monthly: "這個月", daily: "這一天" }, LN = { decadal: "大限", yearly: "流年", monthly: "流月", daily: "流日" };
const ORDER = ["decadal", "yearly", "monthly", "daily"];
const full = n => n === "命宮" ? n : n + "宮";

export function chart(a, o) { // 永遠不變的整張盤，放最前面：先命格，再細節
  const W = web(a), b = brief(a, { ...o, mode: "natal" }), [head, note] = b.split("【看盤筆記】"), w = `【命格：十二宮合起來是一個人】\n${whole(a, o)}`;
  return o.age <= 12 ? `${head}${w}\n\n【看盤筆記】${note}` : `${head}${w}\n${W.lines.join("\n")}\n\n【看盤筆記】${note}`;
}
const ladder = (a, hz, kind, palace) => { // 由大到小走一遍
  const ks = kind === "age" ? ["decadal", "yearly"] : ORDER.slice(0, ORDER.indexOf(kind) + 1);
  return ks.map(k => { const h = hz[k], i = h.palaceNames.indexOf("命宮"), lu = has(a, h.mutagen[0]), ji = has(a, h.mutagen[3]);
    return `  ${T[k]}：走到本命${pn(a.palaces[i])}（${cell(a, i)}）。好處（${h.mutagen[0]}化祿）落在本命${pn(a.palaces[lu])}，牽掛（${h.mutagen[3]}化忌）落在本命${pn(a.palaces[ji])}`; }).join("\n");
};
// 「得什麼付什麼」和「誰影響誰」：程式先列好，寫完照這份逐條問
const cards = (a, i, age) => { const c = causes(a, i); return `得什麼、付什麼（${pn(a.palaces[i])}，一生都是這樣）：${verdict(a, i)}。\n這一面的實事，至少說到三樣，每樣都給明白的判斷：${real(pn(a.palaces[i]), age)}${c.length ? `\n誰影響誰（前面是因，後面是果）：${c.map(([x, y]) => `「${x}」影響「${y}」`).join("；")}。` : ""}`; };
export const YESNO = /該不該|要不要|可不可以|可以嗎|能不能|適不適合|適合|好不好|好嗎|是不是該/;
// 盤上看不出來的：分數、號碼、中不中、活多久、哪一天
export const BLIND = /幾分|第幾名|彩券|樂透|中獎|號碼|明牌|活到|活多久|壽命|什麼時候(會)?死|哪一天|幾月幾|幾號/;
// 好處的方向：送好處的不可以說成在耗他。同時也壓心事的那一對不問，怎麼說都有道理
const helps = (a, i) => [...a.palaces.map((p, j) => [j, i]).filter(([j]) => j !== i && luTo(a, j) === i), [i, luTo(a, i)]].filter(([x, y]) => x !== y && jiTo(a, x) !== y && jiTo(a, y) !== x).slice(0, 2).map(c => c.map(j => SIDE[pn(a.palaces[j])]));
const nature = (a, i) => { const m = a.palaces.findIndex(p => p.name === "命宮"), x = feel(a, m), y = feel(a, i); return x === y ? null : [x, y]; };
export function tests(a, o) { // 寫完要對的事實
  const idx = n => a.palaces.findIndex(p => pn(p) === n), ji = k => has(a, o.hz[k].mutagen[3]), s = i => SIDE[pn(a.palaces[i])];
  const nat = natalHua(a), T0 = { natal: nat.map(h => h.star + "化" + h.hua) };
  if (o.age <= 12) return T0;
  if (o.kind === "palace") { const i = idx(o.palace); return { ...T0, side: scale(a, i).v, look: [o.palace], causes: causes(a, i), helps: helps(a, i), nature: nature(a, i) }; }
  const blind = o.kind === "ask" && BLIND.test(o.question); if (blind) return { ...T0, blind, look: hits(o, a) };
  if (o.kind === "ask") { const h = hits(o, a)[0]; return h ? { ...T0, yes: YESNO.test(o.question), nature: nature(a, idx(h)), look: hits(o, a), causes: causes(a, idx(h)).filter(c => c.includes(SIDE[h])) } : T0; }
  const k = o.kind, me = k === "age" ? has(a, o.hz.age.mutagen[3]) : ji(k), others = [nat.find(h => h.hua === "忌").idx, ...["decadal", "yearly"].filter(x => x !== k).map(ji)].filter(x => x !== me);
  const lu = o.hz[k].mutagen[0], l = has(a, lu), i = k === "age" ? o.hz.age.index : o.hz[k].palaceNames.indexOf("命宮");
  return { ...T0, nature: nature(a, i), causes: causes(a, me).filter(c => c[0] === s(me)).slice(0, 1), glad: { when: T[k], right: s(l), other: [...new Set([nat.find(h => h.hua === "祿").idx, ...["decadal", "yearly"].filter(x => x !== k).map(x => has(a, o.hz[x].mutagen[0]))].filter(x => x !== l).map(s))] }, fresh: { when: T[k], right: s(me), other: [...new Set(others.map(s))] } };
}
// 他開口問事：先給整個人現在走到哪裡，再列出問題碰到的宮位。問得很廣或猜不出來，就只給整個人
const ABOUT = [["夫妻宮", /感情|婚|伴|對象|愛|桃花|另一半|結婚|交往|分手|先生|太太|老公|老婆/], ["官祿宮", /工作|事業|上班|換工|職|升|考試|讀書|功課|學業|科系|創業|退休/], ["財帛宮", /錢|財|收入|賺|存|花費|投資|債/], ["田宅宮", /房|家裡|搬|買屋|住|不動產/], ["子女宮", /孩子|小孩|子女|兒子|女兒|晚輩|懷孕|生育/], ["疾厄宮", /身體|健康|累|睡|病/], ["父母宮", /父|母|爸|媽|長輩|上司|主管|老闆/], ["兄弟宮", /兄|弟|姊|妹|手足|合夥/], ["僕役宮", /朋友|同事|同學|人際|人緣|部屬|客戶/], ["遷移宮", /出國|出外|外地|旅行|搬到|移民|異鄉/], ["福德宮", /煩|心情|快樂|開心|焦慮|不安|孤單|心裡|意義/]];
// 有些事一看就知道先看哪裡：室友看同輩，合夥看同輩和錢，借錢看錢和那個人
const SCENE = [[/室友|同住|合租/, ["兄弟宮", "田宅宮"]], [/合夥|合股|合開/, ["兄弟宮", "財帛宮", "官祿宮"]], [/借錢|借我|跟我借|借給|作保|擔保/, ["財帛宮"]], [/開店|開一家|開一間|開咖啡|工作室|自己出來|小店|創業|加盟/, ["官祿宮", "財帛宮"]], [/換工作|離職|跳槽|轉行/, ["官祿宮", "財帛宮"]], [/累|撐不住|沒力氣|沒勁/, ["疾厄宮", "福德宮"]]];
export const hits = (o, a) => [...new Set([...SCENE.filter(([re]) => re.test(o.question)).flatMap(x => x[1]), ...ABOUT.filter(([, re]) => re.test(o.question)).map(x => x[0]), ...(a && /累|撐不住/.test(o.question) ? [pn(a.palaces[natalHua(a).find(h => h.hua === "忌").idx])] : [])])].filter(n => o.age > 12 || !["夫妻宮", "子女宮", "財帛宮"].includes(n)).slice(0, 3);
function asked(a, o, idx) {
  const hit = hits(o, a), nat = natalHua(a).map(h => ({ ...h, when: "生年" })), child = o.age <= 12;
  const out = [`【他開口問】「${o.question}」`, `他現在走到哪裡：\n${ladder(a, o.hz, "yearly")}`];
  hit.forEach(n => { const i = idx(n); out.push(`這個問題碰到${n}（${FACE[n][0]}）${child ? `：\n${around(a, i, nat)}${borrow(a, i) ? "\n" + borrow(a, i) : ""}` : "。"}`); if (!child) out.push(cards(a, i, o.age), ...way(a, i, o)); });
  return out.join("\n");
}
export function focus(a, o) { // o.kind: palace|decadal|age|yearly|monthly|daily；o.palace: 哪一宮（配合時間也可以）；o.hz
  const nat = natalHua(a).map(h => ({ ...h, when: "生年" })), W = web(a), out = [], idx = n => a.palaces.findIndex(p => pn(p) === n);
  const child = o.age <= 12;
  if (o.kind === "ask") return asked(a, o, idx);
  if (o.kind === "palace") {
    const i = idx(o.palace), f = W.f[i], from = k => W.inn(k, i).filter(j => j !== i).map(j => pn(a.palaces[j]));
    out.push(`【現在看的窗口】本命${o.palace}：${FACE[o.palace][0]}。`, ...(child ? [`它在整張盤裡：\n${around(a, i, nat)}`] : []), FACE[o.palace][1] + "。");
    if (child && borrow(a, i)) out.push(borrow(a, i));
    if (!child) out.push(cards(a, i, o.age), "從整個人走到這一宮：", ...way(a, i, o));
    if (!child) out.push("這是他一輩子的這一面：說特性，也說這一面往後會怎麼走；歲數只能用上面列的大限。");
  } else {
    const L = layersFor(a, o.hz, o.kind === "age" ? "yearly" : o.kind), hua = L.flatMap(l => l.hua.map(h => ({ ...h, when: l.name === "本命" ? "生年" : l.name })));
    const age = o.hz.age, base = o.kind === "age" ? null : o.hz[o.kind], names = base ? base.palaceNames : age.palaceNames;
    const pal = o.palace || "命宮", i = names.findIndex(n => full(n) === pal);
    out.push(`【現在看的窗口】${T[o.kind]}${o.label ? `（${o.label}）` : ""}${o.palace && o.palace !== "命宮" ? `的${o.palace}：${FACE[o.palace][0]}` : ""}。`);
    out.push(`由大到小：\n  一生：命宮在${a.palaces[idx("命宮")].earthlyBranch}（${cell(a, idx("命宮"))}），生年的忌在${pn(a.palaces[nat.find(h => h.hua === "忌").idx])}\n${ladder(a, o.hz, o.kind)}`);
    if (o.kind === "age") {
      const y = o.hz.yearly.palaceNames.indexOf("命宮"), d = m12(age.index - y);
      const rel = d === 0 ? "同在一宮：心裡想的和外面來的是同一件事，力量集中，也容易太用力" : d === 6 ? "正對面：外面推他往一邊，他心裡掛著另一邊，今年要學的是兩頭怎麼擺" : d % 4 === 0 ? "在同一個三合：內外接得上，心裡想做的，外面有地方使力" : "不在同一組：外面忙的和心裡想的是兩回事，要替心裡那件事另外留時間";
      out.push(`今年的小限走到本命${pn(a.palaces[age.index])}（${cell(a, age.index)}）。流年是外面的天氣，小限是他自己這一年的心境。兩者${rel}。`);
      age.mutagen.forEach((star, k) => { const x = has(a, star); if (x >= 0) hua.push({ star, hua: HUAS[k], idx: x, when: "小限" }); });
    }
    out.push(`這個窗口落在本命${pn(a.palaces[i])}，四面是：\n${around(a, i, hua)}`);
    const lay = [["本命", pn(a.palaces[i])], ...(o.kind === "decadal" ? [] : [["這個大限", full(o.hz.decadal.palaceNames[i])]]), ...(["monthly", "daily"].includes(o.kind) ? [["今年", full(o.hz.yearly.palaceNames[i])]] : [])];
    out.push(`由小到大：同一格，${lay.map(([w, n]) => `在${w}是${n}`).join("，")}。眼前的事，是一生哪一門功課的回聲，從這裡看。`);
    const my = o.kind === "age" ? o.hz.age : base, st = has(a, my.mutagen[0]), jt = has(a, my.mutagen[3]), pl = pn(a.palaces[i]);
    if (!child && !(o.palace && o.palace !== "命宮")) out.push(`${T[o.kind]}（同一個人，走到這裡：把下面三件放回他的命格裡想，看他這樣的人遇到會怎樣）：\n  主場在${pl}：${STEP[pl]}。\n  順的地方，${my.mutagen[0]}化祿到${pn(a.palaces[st])}：${LUOF[my.mutagen[0]]}。\n  掛心的地方，${my.mutagen[3]}化忌到${pn(a.palaces[jt])}：${JIOF[my.mutagen[3]]}；${JI[pn(a.palaces[jt])]}。`);
    if (borrow(a, i)) out.push(borrow(a, i));
    if (!child) out.push(`得什麼、付什麼（${pn(a.palaces[i])}，這是他一生都有的底子，不是${T[o.kind]}才來的）：${verdict(a, i)}。`, `${T[o.kind]}才來的：好處在「${SIDE[pn(a.palaces[st])]}」，心事在「${SIDE[pn(a.palaces[jt])]}」。生來就有的：好處在「${SIDE[pn(a.palaces[nat.find(h => h.hua === "祿").idx])]}」，心事在「${SIDE[pn(a.palaces[nat.find(h => h.hua === "忌").idx])]}」。兩者不要混在一起說。`, "從整個人走到這一格：", ...way(a, i));
    const jis = hua.filter(h => h.hua === "忌"), hit = jis.filter(h => h.when !== "生年" && jis.some(x => x !== h && (x.idx === h.idx || m12(x.idx - h.idx) === 6)));
    if (hit.length) out.push(`幾層牽掛碰在一起：${[...new Set(hit.map(h => `${h.when}的忌落在本命${pn(a.palaces[h.idx])}`))].join("；")}，和別層的忌同宮或相對，這段時間的重點就在這裡。`);
    const lj = hua.filter(h => h.hua === "祿" && jis.some(j => j.idx === h.idx));
    if (lj.length) out.push(`祿和忌同在一處：${[...new Set(lj.map(h => pn(a.palaces[h.idx])))].join("、")}，得到的同時也掛心，甜裡有苦。`);
  }
  return out.join("\n");
}
