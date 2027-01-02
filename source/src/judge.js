// 每一類問題真正要判斷的事，由程式先定死。
// 以前每一題都逼 AI 說同樣三句（一生的結、誰先受累、同一個解法），同一個人的每一篇就長得一模一樣；兩位考官都說「幾乎可以互換」。
// 現在：出路、重頭戲的大限、要提防的、哪一年好動，都從「這一題的宮」算起，換一題答案就不同。
// 取法是宮干飛祿飛忌、大限流年祿忌落宮；話是 Claude 照常理寫的，不是古書原文，也不代表準。
import { m12, pn, has } from "./brief.js"; import { at, jiTo, luTo, flies, SIDE } from "./whole.js"; import { traits, stance, LEND } from "./facts.js"; import { WORK } from "./craft.js";
const side = (a, i) => `「${SIDE[pn(a.palaces[i])]}」`;
const PUT = /投資|入股|買股|股票|基金/;
export const groupOf = o => o.kind === "palace" ? { 官祿宮: "work", 夫妻宮: "love", 財帛宮: "money" }[o.palace] || "palace" : o.kind === "ask" ? !LEND.test(o.question) && (WORK.test(o.question) || PUT.test(o.question)) ? "askwork" : "ask" : "time";
// 做事往上走，靠的是哪一樣
const RISE = { 命宮: "自己的主見，別人問他怎麼辦，他說得出來", 兄弟宮: "一起打拚的同輩，把對的人找在一起", 夫妻宮: "最親的人在背後幫著看，重要的決定先回家說一遍", 子女宮: "拿得出手的作品，還有他帶起來的人", 財帛宮: "把帳算清楚，讓人看得到他賺了多少、省了多少", 疾厄宮: "做得久、坐得住，別人做到一半走了，他還在", 遷移宮: "往外面跑，到新的地方、見新的人", 僕役宮: "客人和朋友一個介紹一個", 官祿宮: "手藝本身，做熟了自然有人來找", 田宅宮: "有一個固定的地方、固定的班底", 福德宮: "靜下來想出別人沒想到的做法", 父母宮: "上司和前輩肯帶他，有證照、有資歷更好說話" };
// 這件事的出路：從這一宮自己飛出去的祿（被這十年、今年的忌壓住，就改看權）
const OUT = { 命宮: "靠他自己拿主意，想清楚就動手，不必等誰點頭", 兄弟宮: "找一個合得來的同輩一起分擔", 夫妻宮: "跟最親的那個人先講好，由對方幫他看另一面", 子女宮: "拿做出來的東西說話，或把一部分交給帶得起來的後輩", 財帛宮: "把數目一筆一筆列出來，看得到數字他就定了", 疾厄宮: "睡飽、走一走，精神好的那天再決定", 遷移宮: "走出去看別人怎麼做，答案在外面", 僕役宮: "開口託朋友介紹，路是人帶來的", 官祿宮: "照做事的規矩一步一步來", 田宅宮: "先把家裡顧穩，再往外走", 福德宮: "放一個晚上，靜下來自己就想通了", 父母宮: "去請教一位信得過的長輩或上司" };
const heat = (a, hz) => hz ? [hz.decadal, hz.yearly].map(h => has(a, h.mutagen[3])) : [];
export function way(a, i, hz) { const hot = heat(a, hz), g = [0, 1, 2].map(k => flies(a, i)[k].to).find(j => j !== i && !hot.includes(j)) ?? luTo(a, i); return { to: g, t: g === i ? `這件事自己就有出路：${OUT[pn(a.palaces[i])]}` : OUT[pn(a.palaces[g])] }; }
// 往後哪一個大限和這件事最有關：走到這裡、好處進來、心事壓來
const SAY = { work: ["做事的重頭戲", "做事最順、看得到收成", "做事最磨人，先把退路和存款備好"], love: ["感情最要緊的一段，日子會跟著它變", "感情最甜", "感情最要用心，有話當天講開"], money: ["錢的重頭戲，賺和花都比別的時候大", "錢最進得來", "錢最容易漏，那之前要先鎖好"], palace: ["這件事最要緊的一段", "這件事最順", "這件事最要用心"] };
export function peaks(a, i, o, g) {
  const say = SAY[g] || SAY.palace, l = a.palaces.map((p, x) => ({ x, r: p.decadal.range })).sort((x, y) => x.r[0] - y.r[0]).filter(z => z.r[1] >= o.age && z.r[1] > 22 && z.r[0] <= Math.min(o.age + 16, 80)).map(z => { const m = o.hzFor(o.birthYear + z.r[0], null).decadal.mutagen, l = has(a, m[0]) === i, j = has(a, m[3]), now = o.age >= z.r[0], bad = j === i || m12(j - i) === 6, me = z.x === i; if (!l && !bad && !me) return null;
    return { now, lo: z.r[0], w: me * 3 + (l || bad) * 2 + now, t: `${z.r[0]}–${z.r[1]}歲${now ? "（就是現在）" : ""}${me ? "是" + say[0] : l && bad ? `${say[1]}，也${say[2]}` : l ? say[1] : say[2]}${me && l ? `，而且${say[1]}` : ""}${me && bad ? `，也${say[2]}` : ""}` }; }).filter(Boolean);
  return l.sort((x, y) => y.w - x.w || x.lo - y.lo).slice(0, 2).sort((x, y) => x.lo - y.lo).map(x => x.t);
}
// 要提防的：這十年和今年的忌落在哪裡。問做事、問錢才說，而且只說一樣
const WARN = { 命宮: "自己想太多、改來改去，錯過時候", 兄弟宮: "同伴。一起做的人，錢怎麼分、事誰做，一開始就要寫下來，這幾年最容易在這裡傷感情", 夫妻宮: "沒有先跟最親的人講，事後才被問起", 子女宮: "手上開了太多件，一件都收不了", 財帛宮: "周轉。進帳會慢半拍，手邊要多留幾個月的錢", 疾厄宮: "硬撐。撐到一半身體先喊停，事情就斷了", 遷移宮: "外面看起來很好的條件。說得再好聽，也要自己去看過、問過做過的人", 僕役宮: "人情。熟人介紹的、不好意思拒絕的，帳和話都要講在前頭", 官祿宮: "名目和職責沒講清楚，做了才發現事情都落在他頭上", 田宅宮: "房租和家裡的固定開銷，一簽就是好幾年，先簽短的", 福德宮: "心裡悶的時候下決定", 父母宮: "合約、證照和上頭的規定，少看一行就要重來" };
export function guard(a, i, hz) { const [d, y] = heat(a, hz), j = [d, y].find(x => x !== i && /兄弟|僕役|財帛|田宅|遷移|父母|官祿|子女/.test(pn(a.palaces[x]))) ?? d; return { at: j, t: `${j === d ? "這十年" : "今年"}最要提防的是${WARN[pn(a.palaces[j])]}` }; }
const PAIR = /合夥|合股|合開|一起開|一起做/; // 問的就是合夥，要防的當然是合夥這件事
// 往後四年，哪一年動這件事最順手、哪一年不要動
export function years(a, i, o) {
  const l = [0, 1, 2, 3].map(n => { const y = o.birthYear + o.age - 1 + n, hz = o.hzFor(y, null), g = m12(has(a, hz.yearly.mutagen[0]) - i), b = m12(has(a, hz.yearly.mutagen[3]) - i); return { n, age: o.age + n, v: stance(a, hz, "yearly").v + ({ 0: 2, 4: 1, 6: 1, 8: 1 }[g] || 0) - ({ 0: 2, 4: 1, 6: 2, 8: 1 }[b] || 0) }; }), w = n => ["今年", "明年", "後年", "大後年"][n];
  const s = [...l].sort((x, y) => y.v - x.v || x.n - y.n), best = s[0], bad = s[s.length - 1];
  if (best.v - bad.v >= 1.5 && bad.n === 0) return { best, bad, t: `今年（${o.age}歲）先做準備，不急著動；${w(best.n)}（${best.age}歲）動最順手` };
  return { best, bad, t: best.v - bad.v < 1.5 ? "這三四年差不多，不必挑年份，條件到了就可以動" : best.n === 0 ? `時候不必挑：條件沒到就不動，條件一到，今年就可以；最不合適的是${w(bad.n)}（${bad.age}歲），不要拖到那時候` : `往後這幾年，${w(best.n)}（${best.age}歲）動最順手，${w(bad.n)}（${bad.age}歲）最不合適` };
}
// 感情：兩個人過日子的樣子。錢：怎麼進來、怎麼鎖住
export const living = (a, i) => ({ 常動: "兩個人各有各的事要忙，不必天天黏在一起，留一點距離反而久", 安定: "要的是每天看得到人、一起吃飯的日子，分開太久就淡了", 中間: "剛開始聚少離多，後來才慢慢定下來" })[traits(a, i).move];
export const income = (a, i) => { const s = [...a.palaces[i].majorStars, ...a.palaces[i].minorStars, ...a.palaces[m12(i + 6)].majorStars].map(x => x.name); return s.some(n => ["貪狼", "破軍", "七殺", "天馬", "火星", "鈴星", "廉貞"].includes(n)) ? "一筆一筆來的，有時多、有時空，不是月月一樣" : "細水長流，按月按件來的，急不得"; };
const HOLD = { 命宮: "他自己立一條規矩：進帳當天先撥一份出去，剩下的才花", 兄弟宮: "和信得過的同輩互相盯著存，各記各的帳", 夫妻宮: "交給最親的人管，他自己只留零用", 子女宮: "換成做東西的工具和本事", 財帛宮: "分成兩本帳，一本花用、一本不碰", 疾厄宮: "先撥一份給保養和保險", 遷移宮: "放在不方便隨手領的地方", 僕役宮: "借出去的一律寫下來，不做人情帳", 官祿宮: "照薪水的樣子，每個月固定撥給自己一份", 田宅宮: "換成房子或家當，錢變成搬不走的東西才留得住", 福德宮: "想買的先放三天，三天後還想要才買", 父母宮: "交給正規的機構按月扣" };
export const hold = (a, i) => HOLD[pn(a.palaces[luTo(a, i) === i ? flies(a, i)[1].to : luTo(a, i)])];
// 吵過以後怎麼和好：從夫妻宮自己的出路來
const MEND = { 命宮: "自己先說一句，不必等對方猜", 兄弟宮: "把誰做什麼、誰出什麼分清楚，就少吵一半", 夫妻宮: "當天的事當天說完，兩個人自己講就好", 子女宮: "一起做一樣東西，手上有事做，話就順了", 財帛宮: "先把錢的事攤開來算清楚，其他的都好講", 疾厄宮: "累的時候不談要緊的事，睡過一覺再講", 遷移宮: "出去走一走，換個地方講，比關在家裡講得通", 僕役宮: "不要在外人面前講對方，關起門來再說", 官祿宮: "約好時間，把擱著的事一件一件講到有結果", 田宅宮: "回到家裡、坐在飯桌邊再談", 福德宮: "先各自靜一個晚上，再坐下來說", 父母宮: "別把兩邊長輩拉進來，兩個人先有共識" };
// 一段時候才來的好處和要防的事，說成看得見的樣子（時段的文章最容易空，所以也先定死）
const GAIN = { 命宮: "想做的事自己敢開口了，說出來就有人應", 兄弟宮: "同輩肯拉他一把，合作的事談得成", 夫妻宮: "和最親的人相處變好，對方肯讓、肯幫", 子女宮: "手上的東西做得出來、有人要；帶的人也爭氣", 財帛宮: "進帳比平常多一些，該收的錢收得回來", 疾厄宮: "力氣回來，睡得好、吃得下", 遷移宮: "往外跑就有收穫，新的機會在沒去過的地方", 僕役宮: "熟人介紹的事會成，朋友主動來找", 官祿宮: "做事有人看見，份量會加重、位子會往上", 田宅宮: "家裡有喜事或添東西，住處的事辦得順", 福德宮: "心靜得下來，喜歡的事有空做了", 父母宮: "長輩、上司看他順眼，文件和考試的事順利" };
const WORRY = { 命宮: "一件事翻來覆去改，自己先累了", 兄弟宮: "同輩之間話沒講清楚，出錢出力的事起疙瘩", 夫妻宮: "和最親的人為小事冷下來", 子女宮: "手上的東西一改再改交不出去，或為晚輩操心", 財帛宮: "錢卡住，該進來的慢了，又多出一筆沒想到的開銷", 疾厄宮: "身體撐過頭，老毛病容易回來，該檢查的要去檢查", 遷移宮: "出門在外多波折，說好的事臨時變卦，車子和行程要多留時間", 僕役宮: "幫人幫到自己累，借出去的錢和人情收不回來", 官祿宮: "事情做不完，名目和責任沒講清楚就落到頭上", 田宅宮: "家裡要修要換，或為住處、家人的事花錢花心", 福德宮: "一個人時想得多，睡不好，越晚越想", 父母宮: "和長輩、上司不對盤，文件合約少看一行要重來" };
// 今年哪幾個月（農曆）好處最明顯、哪幾個月要留神：流月的祿忌和流年的祿忌落在同一宮或正對面
export function months(a, o) {
  const y = o.birthYear + o.age - 1, L = has(a, o.hz.yearly.mutagen[0]), J = has(a, o.hz.yearly.mutagen[3]), f = (t, p) => ({ 0: 2, 6: 1 })[m12(has(a, t) - p)] || 0;
  const l = Array.from({ length: 12 }, (_, k) => k < 11 ? o.hzFor(y, k + 2) : o.hzFor(y + 1, 1)).filter(h => h.yearly.mutagen[0] === o.hz.yearly.mutagen[0]).map((h, k) => { const m = h.monthly.mutagen; return { n: ((h.lunarDate.match(/年(.+?)月/) || [])[1] || "").replace("冬", "十一").replace("腊", "十二").replace("臘", "十二"), k, v: f(m[0], L) * 1.5 - f(m[3], J) * 1.5 - f(m[3], L) * .5 + f(m[0], J) * .5 }; }).filter((x, k, z) => x.n && z.findIndex(w => w.n === x.n) === k);
  const pick = s => [...l].sort((x, z) => s * (z.v - x.v) || x.k - z.k).filter(x => x.v * s > 0).slice(0, 2).sort((x, z) => x.k - z.k).map(x => `${x.n}月`).join("、"), g = pick(1), b = pick(-1);
  return [g && `農曆${g}好處最明顯`, b && `農曆${b}最要留神`].filter(Boolean).join("，");
}
// 這一題該說死的判斷：[[格名, 話]]
export function judge(a, o, i) {
  const g = groupOf(o), w = way(a, i, o.hz), p = g === "time" ? [] : peaks(a, i, o, g), out = [];
  if (g === "love") out.push(["過日子", living(a, i)], ["和好", `和好的辦法：${MEND[pn(a.palaces[w.to])]}`]);
  if (g === "money") out.push(["進帳", `錢是${income(a, i)}`], ["鎖住", `鎖住錢的辦法：${hold(a, i)}`]);
  if (g === "work") out.push(["往上", `做事要往上走，靠的是${RISE[pn(a.palaces[w.to])]}`]);
  if (/^(palace|ask)$/.test(g)) out.push(["出路", `這件事的出路：${w.t}`]);
  if (/^(work|love|money|palace)$/.test(g) && p.length) out.push(["往後", p.join("；")]);
  if (g === "askwork") out.push(["提防", PAIR.test(o.question) ? "最要提防的是和同伴的帳：誰出多少、誰做什麼、不做了怎麼退，開張以前三樣都寫下來" : guard(a, i, o.hz).t], ["哪一年", years(a, i, o).t]);
  if (g === "time") { const W = { decadal: "這十年", age: "今年", yearly: "今年", monthly: "這個月", daily: "這一天" }[o.kind], h = o.kind === "age" ? o.hz.age : o.hz[o.kind], L = has(a, h.mutagen[0]), J = has(a, h.mutagen[3]); if (o.kind !== "daily") out.push(["甜", `${W}才來的好處：${GAIN[pn(a.palaces[L])]}`], ["防", `${W}要防的：${WORRY[pn(a.palaces[J])]}`]); const m = o.kind === "yearly" && months(a, o); if (m) out.push(["月份", m]); }
  return out;
}
