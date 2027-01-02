// 寫完的核對，只是底線：星位、四化、歲數、編造的人事物、年紀不合的話。通不通由整篇來看（flow.js 的認人），不在這裡挑句子。
const CN = "零一二三四五六七八九", cn = n => n < 10 ? CN[n] : n < 20 ? "十" + (n % 10 ? CN[n % 10] : "") : CN[n / 10 | 0] + "十" + (n % 10 ? CN[n % 10] : "");
const num = x => { if (/\d/.test(x)) return +x; const [t, o] = x.includes("十") ? x.split("十") : ["", x]; return (x.includes("十") ? (t ? CN.indexOf(t) : 1) * 10 : 0) + (o ? CN.indexOf(o) : 0); };
const m12 = n => ((n % 12) + 12) % 12;
const STARS = "紫微|天機|太陽|武曲|天同|廉貞|天府|太陰|貪狼|巨門|天相|天梁|七殺|破軍|文昌|文曲|左輔|右弼|祿存|擎羊|陀羅|火星|鈴星|地空|地劫|天魁|天鉞|天馬";
export const PAL = "命宮 兄弟宮 夫妻宮 子女宮 財帛宮 疾厄宮 遷移宮 僕役宮 官祿宮 田宅宮 福德宮 父母宮".split(" ");
const P = PAL.join("|");
export const ageOf = given => +((given.match(/虛歲 (\d+)/) || [])[1] || 0);
export const sentences = t => t.match(/[^。！？\n]+[。！？]*[」』]?/g) || [];

export function fixAge(text, given) {
  const age = ageOf(given);
  text = text.replace(/(變得|覺得|顯得|反而)\1/g, "$1").replace(/搞得變得/g, "搞得").replace(/掛唸/g, "掛念").replace(/死衚衕/g, "死胡同").replace(/共患死/g, "共患難").replace(/隻(?=要|靠|有|是|能|會|想|好|剩|得)/g, "只").replace(/幹擾/g, "干擾").replace(/一齣(?!戲|劇|好戲|鬧劇)/g, "一出").replace(/天鉅|天鈸/g, "天鉞").replace(/若有對方/g, "若有對象").replace(/那隻會/g, "那只會").replace(/(十有[一二三四五六七八九])次/g, "$1歲").replace(/((?:停|等|數|想|深呼吸)(?:個|上|了|到)?[一二三四五六七八九十兩\d]{1,3})歲/g, "$1秒");
  if (age > 12) text = age >= 66 ? text.replace(/你(?!們)/g, "您") : text.replace(/您/g, "你");
  return text.replace(/((?:今年|如今|現在|眼下|此刻)(?:你|您|他|她|這孩子)?(?:已經|正|剛好|也)?)([一二三四五六七八九十]{1,3}|\d{1,2})歲/g, (m, a, n) => a + (/\d/.test(n) ? age : cn(age)) + "歲").replace(/((?:你|您|他|她|這孩子)(?:如今|現在|今年)(?:已經|正)?)([一二三四五六七八九十]{1,3}|\d{1,2})歲/g, (m, a, n) => a + (/\d/.test(n) ? age : cn(age)) + "歲");
}

// 從給 AI 的材料讀回事實：星坐哪一宮、各層的宮名怎麼對、現在走到哪裡
function facts(given) {
  const where = {}, empty = new Set(), hua = new Set(), now = {};
  for (const m of given.matchAll(new RegExp(`(${STARS})化([祿權科忌])`, "g"))) hua.add(m[1] + m[2]);
  given.split("十二宮：\n")[1].split("\n\n")[0].split("\n").forEach(l => {
    const m = l.match(/^\s*(\S+?宮)：(.*)$/); if (!m) return;
    if (m[2].startsWith("沒有主星")) empty.add(m[1]);
    (m[2].match(new RegExp(STARS, "g")) || []).forEach(s => { where[s] = m[1]; });
  });
  const shift = [0], same = given.match(/同一格，在本命是(\S+?宮)([^。]*)/);
  if (same) {
    const base = PAL.indexOf(same[1]);
    shift.push(-base); // 這個窗口自己的命宮
    for (const m of same[2].matchAll(new RegExp(`是(${P})`, "g"))) shift.push(PAL.indexOf(m[1]) - base);
  }
  const d = given.match(/【現在】：踩在本命的(\S+?宮)上/); if (d) now.大限 = d[1];
  for (const [k, w] of [["流年", "這一年"], ["流月", "這個月"], ["流日", "這一天"]]) { const m = given.match(new RegExp(`  ${w}：走到本命(${P})`)); if (m) now[k] = m[1]; }
  const x = given.match(new RegExp(`今年的小限走到本命(${P})`)); if (x) now.小限 = x[1];
  const decade = {};
  for (const m of given.matchAll(/^ {2}(\d+)–(\d+)歲[^\n]*?踩在本命的\S+?宮上，([^；\n]*)/gm)) (m[3].match(new RegExp(STARS, "g")) || []).forEach(x => (decade[x] = decade[x] || []).push([+m[1], +m[2]]));
  return { where, empty, hua, now, decade, shift, spans: [...given.matchAll(/(\d+)–(\d+)歲/g)].map(q => [+q[1], +q[2]]) };
}
const names = (f, star) => f.where[star] ? f.shift.map(k => PAL[m12(PAL.indexOf(f.where[star]) + k)]) : [];
const near = l => l.flatMap(p => [0, 4, 6, 8].map(k => PAL[m12(PAL.indexOf(p) + k)]));
const IF = /若|如果|要是|假如|或許|也許|可能|的話|不管|無論|不論|也好|還是/;

function star(s, f) {
  for (const m of s.matchAll(new RegExp(`(${STARS})(?:星)?化([祿權科忌])`, "g"))) if (!f.hua.has(m[1] + m[2])) return `盤上沒有${m[1]}化${m[2]}`;
  if (/命宮[^，。]{0,6}(沒有主星|是空宮|無主星)/.test(s) && !f.empty.has("命宮")) return "命宮有主星";
  const tell = n => `${n}在${f.where[n] || "別處"}`;
  for (const m of s.matchAll(new RegExp(`(${P})(?:裡|中)?(?:的|裡的|有|坐著|坐|是|由|住著)(${STARS})`, "g")))
    if (!/借|對面|對宮|照|沖|衝/.test(s) && !names(f, m[2]).includes(m[1])) return `${tell(m[2])}，不在${m[1]}`;
  for (const m of s.matchAll(new RegExp(`(${STARS})(?:星)?(?:化[祿權科忌])?([^，。；：、！？]{0,3}?(?:坐守|坐落|落在|落入|照在|照進|照到|守著|飛入|直衝|直沖|沖|衝|入|在|到|坐|守))了?(?:本命的?|你的|您的|他的|她的)?(${P})`, "g"))) {
    if (/[不沒未]/.test(m[2]) || /借|對面|對宮/.test(s)) continue;
    const ok = names(f, m[1]);
    if (!(/照|沖|衝/.test(m[2]) ? near(ok) : ok).includes(m[3])) return `${tell(m[1])}，不在${m[3]}`;
  }
  if (/今年[^，。]{0,3}(\d+|[一二三四五六七八九十]+)[到至–-](\d+|[一二三四五六七八九十]+)歲/.test(s)) return "把大限的歲數說成今年的歲數，不要提歲數";
  if (/這[幾三五]年，?[^，。]{0,3}走到/.test(s)) return "流年只管今年一年，不是這幾年";
  // 「大限走到僕役宮，天同落在那裡」：說的是那一宮，星要真的在
  const there = s.match(new RegExp(`(${P})，([^。；]{0,24}?)(?:落在|就在|坐在|都在|守在)(?:那裡|這裡|此處)`));
  if (there && !/借|對面|化/.test(s)) for (const n of there[2].match(new RegExp(STARS, "g")) || []) if (!names(f, n).includes(there[1])) return `${tell(n)}，不在${there[1]}`;
  const W = { 大限: "大限|這十年", 流年: "流年|今年|這一年", 流月: "流月|這個月", 流日: "流日|今天|這一天", 小限: "小限" };
  for (const k in f.now) for (const m of s.matchAll(new RegExp(`(${W[k]})([^，。；、！？]{0,6}?)(?:走到|走入|走進|走在|踩在|踩到|步入|進入|來到|落在)了?(?:本命的?|你的|您的|他的|她的)?(${P})`, "g")))
    if (!/上一|前一|下一|接下來|之後|過去|早年/.test(s) && !/小限|化|祿|忌|權|科|好處|牽掛/.test(m[2]) && m[3] !== f.now[k]) return `${k}走到的是本命${f.now[k]}，不是${m[3]}`;
  return "";
}
function years(s, f) {
  // 「到了三十多歲，七殺大限」：那顆星的大限不在那個歲數
  const d = s.match(new RegExp(`(${STARS})(?:的)?大限`)), y = s.match(/(\d{1,2}|[二三四五六七八九]?十[一二三四五六七八九]?)(多|幾|出頭)?歲/);
  if (d && y && f.decade[d[1]]) { const n = num(y[1]), hi = y[2] ? n + 9 : n; if (!f.decade[d[1]].some(q => q[0] <= hi && q[1] >= n)) return `${d[1]}的大限不在${y[0]}`; }
  for (const m of s.matchAll(/([一二三四五六七八九十]{1,3}|\d{1,2})(?:歲)?[到至–~～-]([一二三四五六七八九十]{1,3}|\d{1,2})歲/g)) {
    const x = num(m[1]), y = num(m[2]), p = f.spans;
    if (p.length && !p.some(q => q[0] === x || q[1] === y)) return `盤上沒有${m[0]}這一段大限，不要提歲數範圍`;
    if (p.length && !p.some(q => q[0] === x && p.some(z => z[1] === y))) return `大限的歲數寫錯了（${m[0]}），不要提歲數範圍`;
  }
  return "";
}
// 編造：盤上看不出來、我們也不知道的人、物、往事
const KIN = /孫子|孫女|孫兒|外孫|兒子|女兒|太太|老婆|妻子|老公|丈夫|老伴|哥哥|姊姊|姐姐|弟弟|妹妹|岳父|岳母|公公|婆婆/;
const THING = /照片|相片|相簿|全家福|日記本|傳家|遺物|貓|小狗|狗兒|寵物/;
const HURT = /舊疾|舊傷|老毛病|宿疾|開過刀|動過刀|(?:腰|背|膝蓋|胃|頭|關節|肩膀|肩頸|頸椎|脖子|喉嚨)[^，。]{0,8}(?:痛|疼|痠|乾澀)/;
const PROUD = /(?:孩子|子女|晚輩|兒孫)[^，。]{0,8}(?:有成|爭氣|孝順|成材)/;
const PAST = /(曾經?|當年|那年|年輕時|前幾年|早年)[^。！？]{0,14}(開店|搬家|離職|辭職|失業|創業|生意失敗|生病|住院|開刀|離婚|失戀|分手|破產|帶孩子|打理家務|被騙|喪)/;
function invent(s, kid, asked) { // 他自己問到的人，就不算編的
  const own = asked.match(new RegExp(KIN.source, "g")) || [], t = own.reduce((x, w) => x.split(w).join(""), s.replace(/兄弟姊妹|兄弟姐妹/g, ""));
  if (KIN.test(t) && !IF.test(t)) return `我們不知道有沒有「${t.match(KIN)[0]}」，要改成「若有」的說法，或改成不提家人`;
  if (THING.test(t) && !IF.test(t)) return `「${t.match(THING)[0]}」是編出來的，盤上看不到，換成誰都有的日常動作`;
  if (PROUD.test(t) && !IF.test(t)) return `我們不知道有沒有「${t.match(PROUD)[0]}」，改成「若有」的說法`;
  if (HURT.test(t) && !(IF.test(t) && /痛|疼/.test(t))) return `我們不知道他有沒有「${t.match(HURT)[0]}」，只提醒保養就好`;
  if (!kid && PAST.test(t) && !IF.test(t)) return `「${t.match(PAST)[0]}」是編出來的往事，改成說他的性情，不說發生過什麼事`;
  return "";
}
// 合乎年紀
const AGEBAD = [[12, /虧欠|劫難|命苦|孤獨|離婚|婚姻|戀愛|賺錢|財運|投資|事業|職場|業績|升遷/, "這是說給父母聽的小孩的事"], [22, /職場|下班|加班|升遷|業績|賺大錢|積蓄|家底|置產|買房|裝修|裝潢|房貸|結婚|退休/, "他還在念書、認識自己的年紀"], [65, null], [200, /職場|下班|加班|升遷|創業|業績|衝刺|老闆|打拚|舊疾|舊傷|隱痛|病痛|暮色|殘年|清算|晚景|風燭|大拆|所剩|時日/, "對長輩要說得溫暖明亮，也不談拚事業"]];
function fits(s, age) { const [, re, w] = AGEBAD.find(x => age <= x[0]), m = re && s.match(re); return m ? `${w}，不可以出現「${m[0]}」，換個說法` : ""; }
export function wrong(text, given) {
  const asked = (given.match(/【他開口問】「([^」]*)」/) || ["", ""])[1], f = facts(given), age = ageOf(given), kid = age <= 12, bad = [], seen = new Set();
  for (const s of sentences(text)) {
    const key = s.replace(/[^\u4e00-\u9fff]/g, "");
    let why = star(s, f) || years(s, f) || (/[A-Za-z]{3,}/.test(s) ? "夾了英文，要改成中文" : "") || invent(s, kid, asked) || fits(s, age);
    if (!why && key.length > 8 && seen.has(key)) why = "和前面的句子重複";
    seen.add(key);
    if (why) bad.push({ s, why });
  }
  return bad;
}
// 拿掉一句，接回去要順：後一句若靠轉折詞接前一句，把轉折詞也拿掉
export function drop(text, s) {
  const i = text.indexOf(s); if (i < 0) return text;
  const head = text.slice(0, i), start = !head || /\n\s*$/.test(head);
  let tail = text.slice(i + s.length);
  if (start) tail = tail.replace(/^(?:其實|然而|但是?|不過|因此|所以|於是|而且|同時)，?/, "");
  return (head + tail).replace(/\n{3,}/g, "\n\n").trim();
}
