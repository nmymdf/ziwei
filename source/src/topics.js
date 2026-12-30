// 主題問事、合盤
import { scorePalace, layersFor, flowStarsFor, natalHua, huaList, badge, levelOf, LEVEL_WORD, TOPIC, stackInfo, STARS } from "./analyze.js";
import { SHOW } from "./palaces.js";
import { stageOf } from "./age.js";
const SUIT = { job: a => a >= 18 && a <= 65, house: a => a >= 22, love: a => a >= 18, money: a => a >= 20, health: () => true, exam: a => a >= 6 && a <= 60, travel: a => a >= 6 };
const RENAME = { elder: { love: "老伴相處", money: "守財理財", house: "房產處理", job: "退休後的安排" }, child: { exam: "學業", travel: "外出安全" }, teen: { exam: "學業考試" } };
let LIFE_T = {};
const STAGE_TXT = { elder: { love: ["與老伴（或感情生活）融洽，適合一起出遊、多相處。", "感情上容易口角或冷淡，多包容、多陪伴。"], money: ["財務寬裕，可以適度理財，但不投機、不借錢給人。", "財務有壓力，守住退休金，不投資、不作保。"], house: ["家宅運好，適合整修、換屋或處理房產。", "房產與家中事務容易有麻煩，買賣過戶要特別謹慎。"], travel: ["出遊運好，適合安排旅行、探親。", "出門要特別注意安全與身體，不宜長途勞累。"] }, teen: { love: ["異性緣不錯，但以學業為重。", "容易為感情分心，宜以學業為重。"] } };
const ttext = (T, age, which) => (((STAGE_TXT[stageOf(age)] || {})[T.k]) || [T.good, T.bad])[which === "good" ? 0 : 1];
const tname = (T, age) => (T.k === "love" && LIFE_T.marital ? { "已婚": "夫妻感情", "離婚": "新的感情", "喪偶": "新的感情", "未婚": "感情／結婚" }[LIFE_T.marital] : null) || ((RENAME[stageOf(age)] || {})[T.k]) || T.t;

const H = t => `<h3>${t}</h3>`, H4 = t => `<h4>${t}</h4>`, P = t => `<p>${t}</p>`;
const PL = n => n === "命宮" ? "命宮" : SHOW(n) + "宮";

export const TOPICS = [
  { k: "job", t: "換工作／升遷", pals: { "官祿": 1, "命宮": .6, "遷移": .5 }, stars: ["流馬", "流魁", "流鉞"], hua: { "官祿": ["祿", "權"] },
    why: "看流年的官祿宮（工作）、命宮（自己的狀態）、遷移宮（往外發展），再加上流年天馬、魁鉞。", good: "工作上機會多，適合主動求職、談升遷或轉換跑道。", bad: "工作上阻力大，不宜衝動離職，先騎驢找馬。" },
  { k: "house", t: "買房／搬家", pals: { "田宅": 1, "財帛": .6, "命宮": .3 }, stars: ["流祿"], hua: { "田宅": ["祿", "權", "科"] },
    why: "看流年的田宅宮（房產家庭）、財帛宮（資金），田宅有祿最好。", good: "家宅運好，適合買房、換屋、裝修或搬家。", bad: "房產與家庭容易有麻煩，買賣房子要特別謹慎，簽約多看幾次。" },
  { k: "love", t: "感情／結婚", pals: { "夫妻": 1, "命宮": .4, "福德": .3 }, stars: ["流鸞", "流喜"], hua: { "夫妻": ["祿", "科"] },
    why: "看流年的夫妻宮（感情）、命宮與福德宮（心情），再加上流年紅鸞、天喜。", good: "感情運好，單身容易遇到對象，有伴的適合談婚事。", bad: "感情容易有誤會與爭執，重大承諾宜多觀察。" },
  { k: "money", t: "投資理財", pals: { "財帛": 1, "福德": .5, "子女": .4 }, stars: ["流祿"], hua: { "財帛": ["祿", "權"] },
    why: "看流年的財帛宮（錢財）、福德宮（財源與判斷力）、子女宮（投資合夥）。", good: "財運順，可以適度投資、爭取收入。", bad: "財運有壓力，不宜投機、借貸、作保，以守為主。" },
  { k: "health", t: "健康", pals: { "疾厄": 1, "命宮": .5, "福德": .3 }, stars: [], hua: {},
    why: "看流年的疾厄宮（身體）、命宮（體力精神）、福德宮（壓力睡眠）。分數越低越要注意。", good: "身體狀況較穩定，維持好習慣即可。", bad: "身體與精神壓力較大，要定期檢查、多休息（以醫師診斷為準）。" },
  { k: "exam", t: "考試／進修", pals: { "官祿": .7, "父母": .7, "命宮": .4 }, stars: ["流昌", "流曲", "流魁", "流鉞"], hua: { "官祿": ["科", "權"], "父母": ["科"] },
    why: "看流年的官祿宮（學業）、父母宮（文書考試），再加上流年文昌、文曲、魁鉞與化科。", good: "讀書考試運好，適合考證照、升學、進修。", bad: "讀書容易分心、考運普通，要多花時間準備。" },
  { k: "travel", t: "出國／外地發展", pals: { "遷移": 1, "命宮": .5 }, stars: ["流馬"], hua: { "遷移": ["祿", "權", "科"] },
    why: "看流年的遷移宮（出外）、命宮，再加上流年天馬。", good: "出外運好，適合出國、外派、到外地發展。", bad: "出門在外容易不順，遠行要多注意安全與計畫。" }
];

function yearScore(a, hz, T) {
  const cur = hz.yearly, L = layersFor(a, hz, "yearly"), FS = flowStarsFor(hz, "yearly");
  let sc = 0, w = 0; const why = [];
  Object.entries(T.pals).forEach(([k, wt]) => { const j = cur.palaceNames.indexOf(k); const s = scorePalace(a, j, L, FS); sc += s.score * wt; w += wt; });
  sc /= w;
  const key = Object.keys(T.pals);
  key.forEach(k => { const j = cur.palaceNames.indexOf(k); FS.forEach(arr => (arr[j] || []).forEach(x => { if (T.stars.includes(x.name)) { sc += .35; why.push(`${x.name}入${PL(k)}`); } })); });
  Object.entries(T.hua).forEach(([k, hs]) => { const j = cur.palaceNames.indexOf(k); huaList(a, cur.mutagen).forEach(x => { if (x.idx === j && hs.includes(x.hua)) { sc += .4; why.push(`流年${x.star}化${x.hua}入${PL(k)}`); } }); });
  huaList(a, cur.mutagen).forEach(x => { if (x.hua === "忌" && key.includes(cur.palaceNames[x.idx])) why.push(`流年${x.star}化忌入${PL(cur.palaceNames[x.idx])}`); });
  const st = stackInfo(a, hz, "yearly"); st.sha.forEach(x => { if (key.includes(x.rn)) { sc -= .3; why.push(`${PL(x.rn)}煞忌重疊`); } });
  return { score: sc, level: levelOf(sc), why };
}

export function topicReport(a, hzFor, by, curYear, gz, tk, life = {}) {
  let h = H("問事：哪幾年最適合？");
  LIFE_T = life || {};
  const age0 = curYear - by + 1;
  const avail = TOPICS.filter(T => [0, 3].some(d => SUIT[T.k](age0 + d)));
  h += `<div class="subnav topics">${avail.map(T => `<button class="chip ${T.k === tk ? "on" : ""}" data-topic="${T.k}">${tname(T, age0)}</button>`).join("")}</div>`;
  const T = avail.find(x => x.k === tk) || avail[0];
  if (TOPICS.length > avail.length) h += `<p class="dim">依你現在 ${age0} 歲，已經隱藏不合年齡的主題（${TOPICS.filter(x => !avail.includes(x)).map(x => x.t).join("、")}）。</p>`;
  const rows = Array.from({ length: 12 }, (_, k) => curYear + k).map(y => ({ y, ok: SUIT[T.k](y - by + 1), ...yearScore(a, hzFor(y, null), T) }));
  const srt = rows.filter(r => r.ok).sort((x, y) => y.score - x.score);
  const best = T.k === "health" ? srt.slice(-3).reverse() : srt.slice(0, 3);
  h += H4(`${tname(T, age0)}：未來十二年（${curYear}–${curYear + 11}）`);
  h += P(`<span class="dim">怎麼看：${T.why}</span>`);
  if (T.k === "health") h += P(`<b class="bd">最要注意健康的年份：</b>${best.map(r => `${r.y} 年（${r.y - by + 1} 歲）`).join("、")}。${T.bad}`);
  else {
    h += P(`<b class="gd">最適合的年份：</b>${best.map(r => `${r.y} 年（${r.y - by + 1} 歲）`).join("、")}。${ttext(T, age0, "good")}`);
    const w = srt.slice(-2).reverse(); h += P(`<b class="bd">最不適合的年份：</b>${w.map(r => `${r.y} 年`).join("、")}。${ttext(T, age0, "bad")}`);
  }
  const mx = Math.max(...rows.map(r => Math.abs(r.score)), 1);
  h += `<div class="life short">${rows.map(r => { const lv = srt.indexOf(r) < 3 ? "good" : srt.indexOf(r) >= srt.length - 3 ? "bad" : "mid"; return `<div class="lbar" data-go="y:${r.y}"><div class="lcol"><div class="lfill lv-${r.ok ? lv : "mid"}" style="${r.ok ? "" : "opacity:.25;"}height:${Math.round(18 + (r.score + mx) / (2 * mx) * 82)}%"></div></div><div class="lage">${String(r.y).slice(2)}</div></div>`; }).join("")}</div>`;
  h += `<div class="sumlist">${rows.map(r => `<div class="sumrow tl" data-go="y:${r.y}"><div class="sumh">${r.y} ${gz(r.y)}年（${r.y - by + 1} 歲）　${badge(r.level)}${!r.ok ? ' <span class="dim">（這個年紀還不適用）</span>' : best.includes(r) ? (T.k === "health" ? ' <span class="bd">▲要注意</span>' : ' <span class="gd">★適合</span>') : ""}</div><div>${!r.ok ? "這個年紀還不適用這個主題。" : r.level === "good" ? ttext(T, r.y - by + 1, "good") : r.level === "bad" ? ttext(T, r.y - by + 1, "bad") : "普通，按部就班即可。"}${r.why.length ? `<span class="dim">　依據：${[...new Set(r.why)].join("；")}。</span>` : ""}</div></div>`).join("")}</div>`;
  h += P(`<span class="dim">點任一年可以看那一年的完整流年解說。這裡只看和「${T.t}」有關的宮位，當作挑時機的參考，最後還是要看實際條件。</span>`);
  return h;
}

// ===== 合盤 =====
const ZODIAC = "鼠牛虎兔龍蛇馬羊猴雞狗豬";
const BR = "子丑寅卯辰巳午未申酉戌亥";
function brRel(x, y) {
  const i = BR.indexOf(x), j = BR.indexOf(y); if (i < 0 || j < 0) return null;
  if (i === j) return ["同", "相同，個性與步調相近，容易理解彼此，但也可能太像而互不相讓。", 0.3];
  if ((i + j) % 12 === 1) return ["六合", "六合，彼此互補、默契好，是很合的組合。", 1];
  if ((i - j + 12) % 4 === 0) return ["三合", "三合，目標相近、合作愉快，彼此是助力。", 0.8];
  if (Math.abs(i - j) === 6) return ["六沖", "六沖，個性與做事方式相反，容易起衝突，但也能互相刺激成長，需要多包容。", -1];
  const hai = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  if (hai.some(([p, q]) => (p === i && q === j) || (p === j && q === i))) return ["相害", "相害，容易有小誤會、暗中不滿，要多溝通、把話說開。", -0.6];
  return ["普通", "沒有特別的合沖，關係好壞看相處。", 0];
}
const REL = {
  love: { t: "感情／夫妻", A: "夫妻", B: "夫妻", note: "看彼此的夫妻宮、以及生年四化落在對方哪裡。" },
  family: { t: "親子", A: "子女", B: "父母", note: "第一位當父母、第二位當子女：看父母的子女宮、子女的父母宮。" },
  work: { t: "合夥／朋友", A: "僕役", B: "僕役", note: "看彼此的交友宮、兄弟宮，以及四化落在對方哪裡。" }
};
const HUA_OTHER = { "祿": "帶給對方好處、讓對方開心", "權": "會想主導、管對方", "科": "給對方好名聲與幫助", "忌": "讓對方在意、操心，或覺得有虧欠" };
function huaInto(a, b, na, nb) {
  return natalHua(a).map(x => {
    const j = b.palaces.findIndex(p => p.majorStars.some(s => s.name === x.star) || p.minorStars.some(s => s.name === x.star));
    if (j < 0) return null;
    const pn = b.palaces[j].name;
    return { hua: x.hua, pn, text: `${na}的${x.star}化${x.hua}，落在${nb}的${PL(pn)}：${na}${HUA_OTHER[x.hua]}，表現在${nb}的「${TOPIC[pn]}」上。` };
  }).filter(Boolean);
}
export function synastry(a, b, na, nb, rk) {
  const R = REL[rk] || REL.love;
  let h = H(`合盤：${na} × ${nb}`);
  h += `<div class="subnav">${Object.entries(REL).map(([k, v]) => `<button class="chip ${k === rk ? "on" : ""}" data-rel="${k}">${v.t}</button>`).join("")}</div>`;
  h += P(`<span class="dim">${R.note}</span>`);
  let score = 0;
  const ma = a.palaces.find(p => p.name === "命宮"), mb = b.palaces.find(p => p.name === "命宮");
  const ms = p => p.majorStars.map(s => s.name).join("、") || "無主星";
  h += H4("兩個人的本性");
  h += P(`<b>${na}</b>命宮${ma.earthlyBranch}，${ms(ma)}：${ma.majorStars[0] ? STARS[ma.majorStars[0].name].nature : "可塑性大，受環境影響。"}`);
  h += P(`<b>${nb}</b>命宮${mb.earthlyBranch}，${ms(mb)}：${mb.majorStars[0] ? STARS[mb.majorStars[0].name].nature : "可塑性大，受環境影響。"}`);
  const yz = c => (c.chineseDate || "").trim().slice(1, 2);
  const zr = brRel(yz(a), yz(b)), mr = brRel(ma.earthlyBranch, mb.earthlyBranch);
  h += H4("生肖與命宮的合沖");
  if (zr) { h += P(`<b>生肖</b>（${ZODIAC[BR.indexOf(yz(a))]}、${ZODIAC[BR.indexOf(yz(b))]}）：${zr[1]}`); score += zr[2] * .6; }
  if (mr) { h += P(`<b>命宮</b>（${ma.earthlyBranch}、${mb.earthlyBranch}）：${mr[1]}`); score += mr[2]; }
  // 對方是不是我心中的類型
  h += H4("對方是不是你心中的那種人");
  const pa = a.palaces.find(p => p.name === R.A), pb = b.palaces.find(p => p.name === R.B);
  const mbS = (mb.majorStars.length ? mb.majorStars : []).map(s => s.name), maS = ma.majorStars.map(s => s.name);
  const hitA = pa.majorStars.filter(s => mbS.includes(s.name)).map(s => s.name), hitB = pb.majorStars.filter(s => maS.includes(s.name)).map(s => s.name);
  h += P(`${na}的${PL(R.A)}是${ms(pa)}，${nb}的命宮是${ms(mb)}。${hitA.length ? `<span class="gd">${nb}命宮的${hitA.join("、")}正好出現在${na}的${PL(R.A)}，${nb}就是${na}心中理想的那種人。</span>` : `兩者星曜不同，${nb}不完全是${na}原本想像的類型，需要慢慢認識。`}`);
  h += P(`${nb}的${PL(R.B)}是${ms(pb)}，${na}的命宮是${ms(ma)}。${hitB.length ? `<span class="gd">${na}命宮的${hitB.join("、")}正好出現在${nb}的${PL(R.B)}，${na}就是${nb}心中理想的那種人。</span>` : `兩者星曜不同，${na}不完全是${nb}原本想像的類型。`}`);
  score += (hitA.length ? .8 : 0) + (hitB.length ? .8 : 0);
  // 四化互入
  h += H4("彼此帶給對方什麼（生年四化互入）");
  const ab = huaInto(a, b, na, nb), ba = huaInto(b, a, nb, na);
  h += `<ul>${[...ab, ...ba].map(x => `<li class="${x.hua === "祿" ? "gd" : x.hua === "忌" ? "bd" : ""}">${x.text}</li>`).join("")}</ul>`;
  const key = ["命宮", R.A, R.B, "福德"];
  [...ab, ...ba].forEach(x => { if (key.includes(x.pn)) score += x.hua === "祿" ? .6 : x.hua === "忌" ? -.6 : .2; });
  const jiMing = [...ab, ...ba].filter(x => x.hua === "忌" && x.pn === "命宮");
  if (jiMing.length) h += P(`<span class="bd">有化忌落入對方命宮：這代表其中一方會讓另一方特別在意、放不下。在感情裡是「欠對方的」，緣分深但也容易有壓力，要多體諒。</span>`);
  const lv = levelOf(score);
  h += H4("總評");
  h += P(`兩人的合盤評估：${badge(lv)}　${lv === "good" ? "整體很合，彼此是助力，相處時多珍惜這份默契。" : lv === "bad" ? "差異與摩擦較多，不代表不能在一起，而是需要更多溝通、包容與界線。" : "有合有不合，相處好壞取決於彼此的態度與努力。"}`);
  h += P(`<span class="dim">合盤只是看兩個人的互動傾向，真正的關係靠相處經營，請當作參考，不要用來論斷別人。</span>`);
  return h;
}
