import SA from "./stars_a.js";
import SB from "./stars_b.js";
import COMBOS from "./combos.js";
import SP1 from "./sp1.js";
import SP2 from "./sp2.js";
import { QUOTES, GENERAL_QUOTES } from "./classic.js";
import { LU, JI, QUAN, KE } from "./sihua2.js";
import { BRIGHT_PAL } from "./bright2.js";
import { COMBO_PAL } from "./combo2.js";
import { BRIGHT_GLOSS } from "./glossary.js";
import { SIHUA_NATURE, STAR_SIHUA, SIHUA_PALACE } from "./sihua.js";
import { MINORS, ADJ, MINOR_PLAIN } from "./minors.js";
import { XIJI, SHINE, SYSTEMS } from "./xiji.js";
import { RULES_QS, SRC_QS } from "./rules_qs.js";
import { RULES_TW, SRC_WTZ } from "./rules_tw.js";
import SP3A from "./sp3a.js";
import SP3B from "./sp3b.js";
import SP3C from "./sp3c.js";
const SP3 = { ...SP3A, ...SP3B, ...SP3C };
import COMBO3 from "./combo3.js";
import { GENDER, TAISUI } from "./gender.js";
import { stageOf, topicAt, domLabel, ageFit, ageStrip, ADVICE, STAGE_NAME, focusOf, PEACH, EXC } from "./age.js";
import { lifeFit, LIFE_LABEL, autoLife } from "./life.js";
let LIFE0 = null;
export function setLifeCtx(L) { LIFE0 = L; }
const LF = () => (LIFE0 && LIFE0.off) ? {} : autoLife(AGE);
const fit = (t, k, lv) => lifeFit(ageFit(t, AGE, k, lv), k, LF());
const dl = (k, def) => LIFE_LABEL(LF())[k] || domLabel(k, def, AGE);
const DLBL = { "官祿": "事業", "財帛": "財運", "夫妻": "感情", "疾厄": "健康", "僕役": "人際", "田宅": "家庭", "子女": "子女", "遷移": "出外", "兄弟": "手足", "父母": "長輩", "福德": "心情" };
const focusK = () => focusOf(AGE).filter(k => !(k === "子女" && LF().kids === "沒有" && stageOf(AGE) !== "elder") && !(k === "夫妻" && LF().marital === "喪偶" && stageOf(AGE) === "elder"));
const inFocus = k => k === "命宮" || focusK().includes(k);
const focusDomains = () => focusK().map(k => DOMAINS.find(d => d.key === k)).filter(Boolean);
let AGE = null, CUR_AGE = null;
export function setCurAge(x) { CUR_AGE = x; AGE = x; }
const topicOf = n => topicAt(n, AGE, TOPIC);
import { adjScore, adjPalText, adjRun, ADJ_KEY } from "./adj.js";
import { CHANGSHENG, BOSHI, JIANGQIAN, SUIQIAN, LAIYIN } from "./gods.js";
import { PALACES, SHOW, PALACE_DESC, RUN_IN_NATAL, DOMAINS, BRIGHT, BRIGHT_SCORE, BRIGHT_NOTE } from "./palaces.js";

export const STARS = { ...SA, ...SB };
const SP = { ...SP1, ...SP2 };
export const spOf = (star, pal) => (SP[star] || {})[pal] || ["", "", "", "", ""];
const BT = b => b ? `<span class="t" data-k="${b}">${b === "不" ? "不得地" : b === "得" ? "得地" : b}</span>` : "";
const HUA = ["祿","權","科","忌"];
const GOOD = ["左輔","右弼","文昌","文曲","天魁","天鉞"];
const BAD = ["擎羊","陀羅","火星","鈴星","地空","地劫"];
export const STEM_HUA = {
  "甲":["廉貞","破軍","武曲","太陽"], "乙":["天機","天梁","紫微","太陰"], "丙":["天同","天機","文昌","廉貞"],
  "丁":["太陰","天同","天機","巨門"], "戊":["貪狼","太陰","右弼","天機"], "己":["武曲","貪狼","天梁","文曲"],
  "庚":["太陽","武曲","太陰","天同"], "辛":["巨門","太陽","文曲","文昌"], "壬":["天梁","紫微","左輔","武曲"],
  "癸":["破軍","巨門","太陰","貪狼"]
};
export const TOPIC = {"命宮":"自己","兄弟":"手足同事與現金","夫妻":"感情婚姻","子女":"子女晚輩與投資","財帛":"錢財收入","疾厄":"身體健康","遷移":"出外發展","僕役":"朋友部屬","官祿":"事業工作","田宅":"家庭房產","福德":"內心享受","父母":"長輩上司與文書"};
const HUA_TONE = {"祿":"緣分與好處","權":"主導與掌控","科":"名聲與助力","忌":"執著、在意與虧欠"};
const FLOW_STAR = {
  "祿":"流祿（祿存）：帶來財祿與穩定的收入機會。", "羊":"流羊（擎羊）：容易有衝突、競爭、急躁或刀傷，要忍讓。",
  "陀":"流陀（陀羅）：事情容易拖延、糾纏，要有耐心。", "昌":"流昌（文昌）：利考試、文書、簽約、學習。",
  "曲":"流曲（文曲）：利口才、才藝、表演、溝通。", "魁":"流魁（天魁）：有正式場合的貴人提拔。",
  "鉞":"流鉞（天鉞）：有私下的貴人幫忙。", "馬":"流馬（天馬）：奔波、出差、搬遷、變動多。",
  "鸞":"流鸞（紅鸞）：感情喜事、人緣桃花。", "喜":"流喜（天喜）：喜慶、添丁、開心的事。", "解":"年解：有化解困難的力量。"
};
const LEVEL_NAME = {decadal:"大限", yearly:"流年", monthly:"流月", daily:"流日"};
export { LEVEL_NAME };
const TWORD = {natal:"一生", decadal:"這十年", yearly:"今年", monthly:"這個月", daily:"這一天"};

const esc = s => String(s).replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const P = (t) => `<p>${t}</p>`;
const H = (t) => `<h3>${t}</h3>`;
const H4 = (t) => `<h4>${t}</h4>`;
const opp = i => (i + 6) % 12;
const sx = (s, h) => (STAR_SIHUA[s + h] || "").replace(/^[^：]*：/, "");
const sp = (h, p, T) => SIHUA_PALACE[h][p].replace(/^[^：]*：/, "").replace("{T}", T);
const spec = (s, h, p) => { const t = ({ "祿": LU, "權": QUAN, "科": KE, "忌": JI }[h][s] || {})[p]; return t ? `<br><span class="spec">具體來說：${t}</span>` : ""; };
const PL = n => n === "命宮" ? "命宮" : SHOW(n) + "宮";
const triad = i => [i, (i + 4) % 12, (i + 8) % 12, (i + 6) % 12];

export function majors(a, i) { return a.palaces[i].majorStars.map(s => s.name); }
export function minorsIn(a, i) { return a.palaces[i].minorStars.map(s => s.name); }
function allStars(a, i) { const p = a.palaces[i]; return [...p.majorStars, ...p.minorStars]; }
export function findStar(a, name) {
  for (let i = 0; i < 12; i++) if (allStars(a, i).some(s => s.name === name)) return i;
  return -1;
}
function has(a, i, name) { return allStars(a, i).some(s => s.name === name); }
export function natalHua(a) {
  const r = [];
  a.palaces.forEach((p, i) => [...p.majorStars, ...p.minorStars].forEach(s => { if (s.mutagen) r.push({ star: s.name, hua: s.mutagen, idx: i }); }));
  return r.sort((x, y) => HUA.indexOf(x.hua) - HUA.indexOf(y.hua));
}
export function huaList(a, stars) { // stars: [祿,權,科,忌] 星名
  return stars.map((s, k) => ({ star: s, hua: HUA[k], idx: findStar(a, s) }));
}
function comboPal(names, pal) {
  if (names.length < 2) return "";
  const c = COMBO_PAL[names[0] + names[1]] || COMBO_PAL[names[1] + names[0]];
  return c ? c[pal] : "";
}
function comboText(names) {
  if (names.length < 2) return "";
  return COMBOS[names[0] + names[1]] || COMBOS[names[1] + names[0]] || "";
}
export let SCHOOL = "sanhe";
export function setSchool(x) { SCHOOL = x || "sanhe"; }
export const levelOf = s => s >= 1.2 ? "good" : s <= -0.8 ? "bad" : "mid";
export const LEVEL_WORD = { good: "偏吉", mid: "平穩", bad: "偏凶" };
export const badge = lv => `<span class="lv lv-${lv}">${LEVEL_WORD[lv]}</span>`;

// ===== 評分 =====
// layers: [{name:'本命', hua:[{star,hua,idx}], w}]，flowStars: 該宮的流曜陣列
export function scorePalace(a, i, layers, flowStarsByIdx) {
  let sc = 0; const why = [];
  const ms = a.palaces[i].majorStars;
  if (ms.length) {
    const b = ms.reduce((t, s) => t + (BRIGHT_SCORE[s.brightness] ?? 0), 0) / ms.length;
    sc += b * 0.8;
    ms.forEach(s => { if (s.brightness === "廟" || s.brightness === "旺") why.push(`${s.name}${s.brightness}，星曜有力`); if (s.brightness === "陷" || s.brightness === "不") why.push(`${s.name}落${s.brightness}，力量較弱`); });
  } else { sc -= 0.3; why.push("本宮無主星，容易受環境左右"); }
  const cd = classicDelta(a, i); if (cd.g) why.push(`傳統斷語偏吉 ${cd.g} 條`); if (cd.b) why.push(`傳統斷語偏凶 ${cd.b} 條`); sc += cd.d;
  const xj = xijiScore(a, i) * (SCHOOL === "zhongzhou" ? 1.6 : 1); if (xj > 0.15) why.push("主星遇到它喜歡的條件"); if (xj < -0.15) why.push("主星遇到它怕的條件"); sc += xj;
  if (SCHOOL === "feixing") {
    let fj = 0, fl = 0; a.palaces.forEach((pp, j) => { if (j === i) return; STEM_HUA[pp.heavenlyStem].forEach((st, k) => { if (findStar(a, st) === i) { if (k === 3) fj++; if (k === 0) fl++; } }); });
    const own = STEM_HUA[a.palaces[i].heavenlyStem], selfJi = findStar(a, own[3]) === i, chong = findStar(a, own[3]) === opp(i);
    const fv = Math.min(fl * 0.2, 0.6) - Math.min(fj * 0.25, 0.75) - (chong ? 0.3 : 0);
    if (fj >= 2) why.push(`有 ${fj} 個宮的化忌飛入`); if (fl >= 2) why.push(`有 ${fl} 個宮的化祿飛入`); if (chong) why.push("本宮化忌沖對宮再回沖"); if (selfJi) why.push("本宮自化忌");
    sc += fv;
  }
  minorsIn(a, i).forEach(n => { if (GOOD.includes(n) || n === "祿存") { sc += 0.5; why.push(`${n}同宮助力`); } if (BAD.includes(n)) { sc -= 0.6; why.push(`${n}同宮干擾`); } });
  [opp(i), (i + 4) % 12, (i + 8) % 12].forEach((j, k) => minorsIn(a, j).forEach(n => {
    if (GOOD.includes(n) || n === "祿存") sc += k === 0 ? 0.25 : 0.15;
    if (BAD.includes(n)) sc -= k === 0 ? 0.3 : 0.2;
  }));
  const W = { "祿": 1.5, "權": 1, "科": 0.8, "忌": -1.8 };
  layers.forEach(L => L.hua.forEach(h => {
    if (h.idx === i) { sc += W[h.hua] * L.w; why.push(`${L.name}${h.star}化${h.hua}在此宮`); }
    else if (h.idx === opp(i)) {
      if (h.hua === "忌") { sc -= 1.2 * L.w; why.push(`${L.name}${h.star}化忌從對宮沖來`); }
      if (h.hua === "祿") { sc += 0.6 * L.w; why.push(`${L.name}化祿在對宮照來`); }
    }
  }));
  (flowStarsByIdx || []).forEach(arr => (arr[i] || []).forEach(s => {
    if (s.type === "soft") { sc += 0.4; why.push(`${s.name}帶來貴人或文書助力`); }
    if (s.type === "lucun") { sc += 0.5; why.push(`${s.name}帶來財祿`); }
    if (s.type === "tough") { sc -= 0.6; why.push(`${s.name}帶來阻力或衝突`); }
  }));
  return { score: sc, level: levelOf(sc), why };
}

function overlap(a, b) { const g = s => { const r = new Set(); for (let k = 0; k < s.length - 1; k++) r.add(s.slice(k, k + 2)); return r; }; const A = g(a), B = g(b); let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return A.size ? n / A.size : 0; }
// 判斷古書句子的條件是否符合這張命盤
const QNAMES = ["紫微","天機","太陽","太陰","武曲","天同","廉貞","天府","貪狼","巨門","天相","天梁","七殺","破軍","文昌","文曲","左輔","右弼","天魁","天鉞","祿存","天馬","擎羊","陀羅","火星","鈴星","地空","地劫"];
const QALIAS = { "輔弼": ["左輔","右弼"], "左右": ["左輔","右弼"], "魁鉞": ["天魁","天鉞"], "昌曲": ["文昌","文曲"], "火鈴": ["火星","鈴星"], "劫空": ["地劫","地空"], "羊陀": ["擎羊","陀羅"], "二曲": ["文曲","武曲"], "機梁": ["天機","天梁"], "紫府": ["紫微","天府"], "祿馬": ["天馬"] };
function quoteFits(text, subj, branch, here, near, palName, bright, cs) {
  if (text.includes("祿馬") && !(here.has("祿存") || here.has("化祿"))) return "maybe";
  if (text.includes("長生") && cs !== "長生") return "maybe";
  if (/夾命/.test(text)) return palName === "命宮" ? "maybe" : false;
  const PALW = { "官祿": ["官祿"], "妻宮": ["夫妻"], "遷移": ["遷移"], "財宅": ["財帛", "田宅"], "田財": ["財帛", "田宅"] };
  for (const [w, ps] of Object.entries(PALW)) if (text.includes(w) && !ps.includes(palName)) return "maybe";
  const need = new Set();
  QNAMES.forEach(n => { if (text.includes(n)) need.add(n); });
  Object.entries(QALIAS).forEach(([k, v]) => { if (text.includes(k)) v.forEach(n => need.add(n)); });
  if (/日照|日落|日麗/.test(text)) need.add("太陽");
  need.delete(subj);
  const MAJ = QNAMES.slice(0, 14);
  const starsOk = [...need].every(n => MAJ.includes(n) ? here.has(n) : near.has(n));
  const b = bright[subj];
  if (/入廟|廟垣|旺宮/.test(text) && !(b === "廟" || b === "旺")) return "maybe";
  if (/陷宮|陷地/.test(text) && !(b === "陷" || b === "不")) return "maybe";
  const brs = (text.replace(/[甲乙丙丁戊己庚辛壬癸]+[人命生]/g, "").match(/[子丑寅卯辰巳午未申酉戌亥]/g) || []);
  const brOk = !brs.length || brs.includes(branch);
  if (starsOk && brOk) return true;
  return "maybe";
}

// ===== 本命：單一宮位 =====
function jiaYin(a, i) { // 天相所在宮的夾宮
  if (!has(a, i, "天相")) return null;
  const L = (i + 11) % 12, R = (i + 1) % 12, nh = natalHua(a);
  const side = j => ({ lu: nh.some(x => x.hua === "祿" && x.idx === j), ji: nh.some(x => x.hua === "忌" && x.idx === j), liang: has(a, j, "天梁"), yang: has(a, j, "擎羊") });
  const l = side(L), r = side(R);
  if ((l.lu && r.liang) || (r.lu && l.liang)) return ["財蔭夾印", "天相左右兩宮，一邊有化祿、一邊有天梁，形成「財蔭夾印」。白話說：天相這顆「印星」被財和貴人一左一右保護著，這一宮所代表的事情，常有人照顧、得到好處，做起來順利。", true];
  if ((l.ji && r.yang) || (r.ji && l.yang)) return ["刑忌夾印", "天相左右兩宮，一邊有化忌、一邊有擎羊，形成「刑忌夾印」。白話說：天相被麻煩夾住，這一宮所代表的事情，容易替人背責任、捲入是非或文書糾紛，要特別謹慎、凡事留紀錄。", false];
  return null;
}

export function natalPalace(a, i) {
  const p = a.palaces[i], name = p.name;
  const nhAll = [{ name: "本命", hua: natalHua(a), w: 1 }];
  const sc = scorePalace(a, i, nhAll);
  const rc = reasonChain(a, i);
  sc.level = rc.tot < 2.5 ? "mid" : rc.ag >= 0.58 ? (rc.dir === "有利" ? "good" : rc.dir === "不利" ? "bad" : "mid") : "mid";
  sc.why = [`有利訊號 ${rc.pos.toFixed(1)}、不利訊號 ${rc.neg.toFixed(1)}`, rc.conf];
  const ms = p.majorStars;
  const borrowed = !ms.length;
  const oi = opp(i);
  const showStars = borrowed ? a.palaces[oi].majorStars : ms;
  let h = H(`本命${PL(name)}（${p.heavenlyStem}${p.earthlyBranch}）　${badge(sc.level)}`);
  h += conclusionHtml(a, i, sc, showStars, borrowed);
  let bnSaid = false; const glossSaid = new Set();
  h += reasonHtml(a, i);
  h += `<details class="more"><summary>看詳細依據（星曜、亮度、喜忌、四化、格局、飛星）</summary>`;
  // 一句話重點
  const sums = showStars.map(s => spOf(s.name, name)[0]).filter(Boolean);
  let one = sums.join("");
  if (borrowed) one = `這一宮沒有主星（空宮），借對宮的${showStars.map(s => s.name).join("、") || "星曜"}來看，力量較弱、較受環境影響。` + one;
  h += `<div class="one"><b>一句話重點：</b>${one || "這一宮的主星與吉煞都不明顯，屬於平穩的一宮。"}</div>`;
  h += P(PALACE_DESC[name]);
  if (laiyin(a) === i) h += `<div class="fbox"><b>★ 這一宮是你的「來因宮」</b>：${LAIYIN[name]}<span class="dim">（來因宮是和出生年天干相同的宮位，代表這輩子最主要的課題。）</span></div>`;
  // 星曜詳解
  if (showStars.length) {
    const c = comboText(showStars.map(s => s.name));
    if (c) { h += H4(`雙星組合：${showStars.map(s => s.name).join("、")}`); h += P(c); const cp = comboPal(showStars.map(s => s.name), name); if (cp) h += P(`<b>這個組合在${PL(name)}：</b>${cp}`); }
    showStars.forEach(s => {
      const st = STARS[s.name], x = spOf(s.name, name);
      h += H4(`星曜詳解：${borrowed ? "借入" : ""}${s.name}${s.brightness ? `（${BT(s.brightness)}）` : ""}`);
      if (borrowed && !bnSaid) { h += P(borrowNote(a, i)); bnSaid = true; }
      h += P(st.palaces[name]);
      const dot = t => /[。！？]$/.test(t) ? t : t + "。";
      if (x[1] && overlap(x[1], st.palaces[name]) < 0.35) h += P(`<b>實際上常見的情形：</b>${x[1]}`);
      if (x[2]) h += P(`<b class="gd">好的方面：</b>${dot(x[2])}`);
      if (x[3]) h += P(`<b class="bd">要注意：</b>${dot(x[3])}`);
    });
  } else {
    h += P("這一宮和對宮都沒有主星，好壞主要看小星與四化。");
  }
  // 古書怎麼說：只放和這張命盤條件相符的句子
  const qs = [];
  showStars.forEach(s => (QUOTES[s.name] || []).forEach(q => qs.push([...q, s.name])));
  p.minorStars.forEach(s => (QUOTES[s.name] || []).forEach(q => qs.push([...q, s.name])));
  const near = new Set(); triad(i).forEach(j => allStars(a, j).forEach(s => near.add(s.name)));
  const here = new Set(allStars(a, i).map(s => s.name)); if (borrowed) showStars.forEach(s => here.add(s.name));
  if (allStars(a, i).some(s => s.mutagen === "祿")) here.add("化祿");
  const brightMap = {}; [...showStars, ...p.minorStars].forEach(s => brightMap[s.name] = s.brightness);
  const fit = [], other = []; const seen = new Set();
  qs.forEach(q => {
    if (seen.has(q[0])) return; seen.add(q[0]);
    const ok = quoteFits(q[0], q[2], p.earthlyBranch, here, near, name, brightMap, p.changsheng12);
    (ok === true ? fit : ok === "maybe" ? other : []).push(q);
  });
  if (fit.length || other.length) {
    h += H4("傳統斷語");
    h += fit.slice(0, 4).map(q => `<div class="gu"><span class="o">「${q[0]}」</span><br><span class="wh">白話：${q[1]}</span></div>`).join("");
    if (!fit.length) h += other.slice(0, 2).map(q => `<div class="gu"><span class="o">「${q[0]}」</span><br><span class="wh">白話：${q[1]}</span></div>`).join("") + P(`<span class="dim">（以上句子說的是特定位置或組合，你的命盤不完全符合，放在這裡幫助了解這顆星的性質。）</span>`);
    h += P(`<span class="dim">這些斷語大多以「命宮」來論，放在其他宮位時，取它的精神來參考。</span>`);
  }
  // 亮度影響
  const bs = showStars.filter(s => s.brightness);
  if (bs.length) {
    h += H4("亮度影響");
    bs.forEach(s => {
      const st = STARS[s.name];
      let t = `<b>${s.name}在這裡是「${BT(s.brightness)}」：</b>${glossSaid.has(s.brightness) ? "" : BRIGHT_GLOSS[s.brightness].replace(/^[^：]*：/, "")}${BRIGHT_NOTE[s.name] || ""}`; glossSaid.add(s.brightness);
      const bp = (BRIGHT_PAL[s.name] || {})[name];
      const isB = ["廟", "旺", "得"].includes(s.brightness), isD = ["陷", "不", "平"].includes(s.brightness);
      if (bp) t += `對你來說：${isB ? bp[0] : isD ? bp[1] : "力量中等，" + bp[0]}`;
      else if (s.brightness === "廟" || s.brightness === "旺") t += `對你來說：${st.bright}`;
      else if (isD) t += `對你來說：${st.dim}`;
      else if (!glossSaid.has("中等")) { t += "對你來說：力量中等，好處能發揮一部分，要靠吉星與四化加分。"; glossSaid.add("中等"); }
      h += P(t);
    });
  }
  // 喜忌
  const xjs = showStars.map(s => [s.name, xijiCheck(a, borrowed ? oi : i, s.name)]).filter(x => x[1]);
  if (xjs.length) {
    h += H4("喜忌：主星遇到的是喜歡的，還是怕的") + P(`<span class="dim">依據：王亭之中州派講義對十四主星「喜、忌、喜居、忌居」的說法，用白話改寫。</span>`);
    xjs.forEach(([n, x]) => {
      h += P(`<b>${n}的脾氣：</b>${x.sum}`);
      if (x.plus.length) h += `<ul class="xj">${x.plus.map(t => `<li><span class="gd">✔ 遇到喜歡的：</span>${t}</li>`).join("")}</ul>`;
      if (x.minus.length) h += `<ul class="xj">${x.minus.map(t => `<li><span class="bd">✘ 遇到怕的：</span>${t}</li>`).join("")}</ul>`;
      const v = x.v;
      h += P(`<b>小結：</b>${!x.plus.length && !x.minus.length ? `${n}在這裡沒有特別遇到喜歡或怕的條件，表現中規中矩，好壞看四化與運限。` : v >= 2 ? `${n}在你的命盤裡「得其所喜」，優點能充分發揮，這一宮是你的助力。` : v <= -2 ? `${n}在你的命盤裡「遇其所忌」，缺點容易被放大，這一宮的事要多用心、多留後路。` : `${n}喜忌參半，好的一面和要小心的一面都會出現，懂得揚長避短就好。`}`);
    });
  }
  // 四化
  const hs = [...ms, ...p.minorStars].filter(s => s.mutagen);
  if (hs.length) {
    h += H4("生年四化");
    hs.forEach(s => { h += P(`<b>${s.name}化${s.mutagen}：</b>${sx(s.name, s.mutagen)}${sp(s.mutagen, name, "一生")}${spec(s.name, s.mutagen, name)}`); });
  }
  // 小星說明
  const mi = p.minorStars;
  const adj = p.adjectiveStars.filter(s => ADJ[s.name]);
  if (mi.length || adj.length) {
    h += H4("小星說明");
    mi.forEach(s => { const m = MINORS[s.name]; if (m) h += P(`<b>${s.name}（${m.kind === "吉" ? "吉星" : m.kind === "煞" ? "煞星" : "中性星"}）：</b>${MINOR_PLAIN[s.name] || ""}在這一宮：${m.palaces[name]}`); });
    if (adj.length) { const hg = mi.some(s => GOODM.includes(s.name)); const ord = [...adj].sort((x, y) => ADJ_KEY.indexOf(x.name) - ADJ_KEY.indexOf(y.name)); h += H4("雜曜在這一宮"); h += `<ul>${ord.map(s => `<li>${adjPalText(s.name, name, sc.level, CUR_AGE, hg) || ADJ[s.name]}</li>`).join("")}</ul><p class="dim">雜曜是傳統的補充說法，力量很小，不列入吉凶計分。</p>`; }
  }
  h += H4("神煞（長生、博士、將前、歲前）");
  h += `<ul>${[["長生十二神", p.changsheng12, CHANGSHENG], ["博士十二神", p.boshi12, BOSHI], ["將前十二神", p.jiangqian12, JIANGQIAN], ["歲前十二神", p.suiqian12, SUIQIAN]].filter(x => x[2][x[1]]).map(x => `<li><b>${x[1]}</b>（${x[0]}）：${x[2][x[1]]}</li>`).join("")}</ul>`;
  h += P(`<span class="dim">長生十二神看這一宮的「生命力」處在哪個階段；另外三組是輔助的吉凶提示，力量比主星、四化小很多。</span>`);
  // 格局
  const pts = [];
  const jy = jiaYin(a, i); if (jy) pts.push({ name: jy[0], text: jy[1], good: jy[2] });
  patterns(a).forEach(x => { if (x.idx === i || (x.idx == null && name === "命宮")) pts.push(x); });
  if (pts.length) { h += H4("格局"); pts.forEach(x => h += P(`<b class="${x.good === true ? "gd" : x.good === false ? "bd" : ""}">${x.name}：</b>${x.text}`)); }
  // 三方四正
  h += H4("三方四正");
  const tri = triad(i).slice(1);
  const desc = tri.map(j => { const q = a.palaces[j]; const m = q.majorStars.map(s => s.name).join("、") || "無主星"; return `${PL(q.name)}（${m}）`; }).join("、");
  let g = 0, b = 0; triad(i).forEach(j => minorsIn(a, j).forEach(n => { if (GOOD.includes(n) || n === "祿存") g++; if (BAD.includes(n)) b++; }));
  h += P(`這一宮的三方四正是${desc}。三方四正共有吉星 ${g} 顆、煞星 ${b} 顆，${g > b + 1 ? "吉星明顯多於煞星，整體助力充足，遇事容易有人幫忙。" : b > g + 1 ? "煞星較多，這方面的事情容易有波折與壓力，需要更多耐心與謹慎。" : "吉煞大致相當，好壞參半，關鍵在於自己的努力與選擇。"}`);
  const shine = tri.map(j => a.palaces[j].majorStars.map(x => `<li><b>${PL(a.palaces[j].name)}的${x.name}</b>照過來：${SHINE[x.name]}。</li>`).join("")).join("");
  if (shine) h += P("照過來的星對這一宮的作用：") + `<ul>${shine}</ul>`;
  systemOf(a, i).forEach(x => h += P(`<b>星系結構：</b>${x.text}`));
  // 宮干飛化
  const fl = STEM_HUA[p.heavenlyStem].map((s, k) => ({ star: s, hua: HUA[k], idx: findStar(a, s) })).filter(x => x.idx >= 0);
  if (fl.length) {
    h += H4(`宮干飛化（${p.heavenlyStem}干）`);
    h += `<ul>${fl.map(x => {
      const to = a.palaces[x.idx].name; const self = x.idx === i;
      return `<li>${x.star}化${x.hua}${self ? "（自化）" : `入${PL(to)}`}：${self ? `本宮自化${x.hua}，${x.hua === "忌" ? "這方面的事情容易自己想不開、或有始無終" : x.hua === "祿" ? "這方面的好處容易自然流失、得來也去得快" : "本宮的特質會自己發揮出來"}` : `「${TOPIC[name]}」的${HUA_TONE[x.hua]}，會落在「${TOPIC[to]}」上`}。</li>`;
    }).join("")}</ul>`;
    h += P(`<span class="dim">白話說：這一宮的心思和資源，會流向上面這些地方。化忌飛到的地方，就是這一宮最在意、最放不下的事。</span>`);
  }
  h += flyHtml(a, i);
  h += `</details>`;
  // 建議
  const tips = showStars.map(s => spOf(s.name, name)[4]).filter(Boolean).slice(1);
  const mn = mi.map(s => s.name);
  const helpers = mn.filter(n => ["左輔", "右弼", "天魁", "天鉞"].includes(n));
  if (helpers.length) tips.push(`這一宮有${helpers.join("、")}，代表這方面有貴人，遇到困難多開口請別人幫忙。`);
  if (mn.includes("文昌") || mn.includes("文曲")) tips.push("這一宮有文昌或文曲，多讀書、多學習，用文字和專業來加分。");
  if (mn.includes("擎羊")) tips.push("這一宮有擎羊，遇到衝突先冷靜，不要硬碰硬，也要注意安全。");
  if (mn.includes("陀羅")) tips.push("這一宮有陀羅，事情容易拖，提早準備、耐心等待。");
  const fl2 = mn.filter(n => n === "火星" || n === "鈴星"); if (fl2.length) tips.push(`這一宮有${fl2.join("、")}，脾氣上來時先深呼吸，避免衝動決定。`);
  const kj = mn.filter(n => n === "地空" || n === "地劫"); if (kj.length) tips.push(`這一宮有${kj.join("、")}，金錢與計畫都要保守，不冒險、不作保。`);
  hs.forEach(s => { if (s.mutagen === "忌") tips.push(`${s.name}化忌在這裡，這方面是你一生的功課：多付出、少執著，越放得下越順。`); if (s.mutagen === "祿") tips.push(`${s.name}化祿在這裡，這方面是你的福氣，好好把握、懂得分享。`); });
  if (tips.length) h += H4("其他建議") + `<ul>${[...new Set(tips)].map(t => `<li>${t}</li>`).join("")}</ul>`;
  // 判斷依據
  h += H4("判斷依據");
  h += P(`<span class="dim">${sc.why.length ? sc.why.join("；") + "。" : "星曜吉凶不明顯。"}綜合評為「${LEVEL_WORD[sc.level]}」。</span>`);
  if (name === "疾厄") h += P(`<span class="dim">健康部分是傳統命理的看法，只供提醒參考，身體有任何不適請以醫師診斷為準。</span>`);
  return h;
}




// ===== 依條件挑選的明確結論 =====
const PAL_IDX = ["命宮", "兄弟", "夫妻", "子女", "財帛", "疾厄", "遷移", "僕役", "官祿", "田宅", "福德", "父母"];
const STRONG = ["廟", "旺", "得", "利"];
export function sp3Pick(a, i, star, palName) {
  const row = (SP3[star] || [])[PAL_IDX.indexOf(palName)]; if (!row) return null;
  const so = findStarObj(a, star); const bright = !so || !so.brightness || STRONG.includes(so.brightness);
  const same = minorsIn(a, i), tri = triad(i);
  const goodTri = [...new Set(tri.flatMap(j => minorsIn(a, j)).filter(n => ["左輔", "右弼", "天魁", "天鉞", "文昌", "文曲", "祿存"].includes(n)))];
  const badSame = same.filter(n => BAD.includes(n));
  const luTri = tri.some(j => allStars(a, j).some(x => x.mutagen === "祿"));
  const jiSame = allStars(a, i).some(x => x.mutagen === "忌");
  let cond = null, condWith = [];
  const gN = goodTri.length + (luTri ? 1 : 0), bN = badSame.length * 2;
  const isBad = jiSame || (badSame.length > 0 && bN >= gN);
  if (isBad) { cond = row[3]; condWith = [...badSame, ...(jiSame ? ["化忌"] : [])]; }
  else if (gN) { cond = row[2]; condWith = [...goodTri, ...(luTri ? ["化祿"] : [])]; }
  return { bright, bText: bright ? row[0] : row[1], bw: so && so.brightness ? BT(so.brightness) : "", cond, condWith, isBad, mixed: !isBad && badSame.length ? badSame : null, stage: row[4] };
}
function conclusionHtml(a, i, sc, showStars, borrowed) {
  const name = a.palaces[i].name;
  const raw = conclusionHtml0(a, i, sc, showStars, borrowed);
  if (!["夫妻", "子女", "父母"].includes(name)) return raw;
  return raw.replace(/<p>([\s\S]*?)<\/p>/g, (m, inner) => { const r = lifeFit(inner, name, LF()); return r.replace(/<[^>]+>/g, "").trim() ? `<p>${r}</p>` : ""; });
}
const FUTURE_PAL = ["官祿", "財帛", "夫妻", "子女", "田宅", "僕役"];
function conclusionHtml0(a, i, sc, showStars, borrowed) {
  return frameAge(conclusionHtml1(a, i, sc, showStars, borrowed), a.palaces[i].name);
}
function frameAge(html, name) {
  const st = stageOf(CUR_AGE); if (CUR_AGE == null) return html;
  let note = "";
  if ((st === "child" || st === "teen") && FUTURE_PAL.includes(name)) note = `<p class="dim">${st === "child" ? "孩子" : "你"}現在 ${CUR_AGE} 歲，這一宮說的是長大以後的傾向，${name === "夫妻" ? "婚姻感情要成年後才會顯現" : name === "子女" ? "子女要成家以後才看得到" : "現在可以當作將來發展方向的參考"}。</p>`;
  if (st === "elder" && ["官祿", "財帛", "子女", "父母"].includes(name)) note = `<p class="dim">以你現在 ${CUR_AGE} 歲來說，這一宮多半是回顧一生的軌跡；${name === "官祿" ? "現在看的是退休後的生活重心與名聲" : name === "財帛" ? "現在的重點是守住財富、不投機" : name === "子女" ? "現在看的是與子女孫輩的緣分" : "現在看的是長輩、上司與文書合約"}。</p>`;
  if (!note) return html;
  return html.replace('<div class="ch">結論</div>', '<div class="ch">結論</div>' + note);
}
function conclusionHtml1(a, i, sc, showStars, borrowed) {
  const name = a.palaces[i].name;
  const tp = name === "命宮" ? "個性與整體運勢" : TOPIC[name] + "方面";
  const V = { good: `這一宮是你的<b class="gd">強項</b>，${tp}是你人生的助力。`, mid: `這一宮<b>表現中等</b>，${tp}好壞參半，看你怎麼經營。`, bad: `這一宮是你<b class="bd">要多用心的地方</b>，${tp}容易遇到考驗。` };
  let t = `<div class="concl"><div class="ch">結論</div><p>${V[sc.level]}${sc.why.length ? `<span class="dim">（主要原因：${sc.why.slice(0, 3).join("；")}。依「本宮、對宮、三合、四化、吉煞、傳統斷語」綜合推得）</span>` : ""}</p>`;
  if (borrowed) t += `<p>這一宮沒有主星，借對宮的${showStars.map(s => s.name).join("、") || "星曜"}來看，${name === "命宮" ? "個性" : TOPIC[name] + "方面"}比較容易受環境和別人影響，下面說的力量要打點折扣。</p>`;
  let said = false;
  const cKey = showStars.length === 2 ? [showStars[0].name + showStars[1].name, showStars[1].name + showStars[0].name].find(k => COMBO3[k]) : null;
  if (cKey) {
    const row = COMBO3[cKey][PAL_IDX.indexOf(name)], x = sp3Pick(a, i, showStars[0].name, name);
    const base = comboPal(showStars.map(s => s.name), name);
    const dim = showStars.filter(s => s.brightness && !STRONG.includes(s.brightness));
    t += `<p><b>${showStars.map(s => s.name + (s.brightness ? `（${BT(s.brightness)}）` : "")).join("、")}同宮：</b>${base}</p>`;
    if (x && x.cond) t += `<p>${x.isBad ? (sc.level === "good" ? "唯一要留意的是，這裡有" : "不過這裡有") : sc.level === "bad" && !x.mixed ? "好在這裡會到" : x.mixed ? `雖然同宮有${x.mixed.join("、")}，但會到` : "而且這裡會到"}${x.condWith.join("、")}，所以${row[x.isBad ? 1 : 0]}${x.mixed ? `（${x.mixed.join("、")}帶來的小干擾仍要留意。）` : ""}</p>`;
    else t += `<p>這裡吉星、煞星都不明顯，好的時候是「${row[0].replace(/。$/, "")}」，差的時候是「${row[1].replace(/。$/, "")}」，看運限走到哪裡來決定。</p>`;
    if (dim.length) t += `<p>${dim.map(s => s.name).join("、")}${dim.map(s => s.brightness).join("、") === "陷" ? "落陷" : "力量較弱"}，好的一面要打點折扣，需要多努力。</p>`;
  }
  if (!cKey) showStars.forEach(s => {
    const x = sp3Pick(a, i, s.name, name); if (!x) return;
    const pre = sc.level === "good" && !x.bright ? "要留意的是，" : sc.level === "bad" && x.bright ? "本質不差：" : "";
    t += `<p><b>${s.name}${x.bw ? `（${x.bw}）` : ""}：</b>${pre}${x.bText}`;
    const body = x.cond ? x.cond.replace(/^見[^，]*，/, "") : "";
    const lead = x.isBad ? (sc.level === "good" ? "唯一要留意的是，這裡有" : "不過這裡有") : x.mixed ? `雖然同宮有${x.mixed.join("、")}，但會到` : sc.level === "bad" ? "好在這裡會到" : "而且這裡會到";
    if (x.cond) t += said ? `${x.isBad ? "同樣受" : "同樣得到"}${x.condWith.join("、")}${x.isBad ? "影響" : "幫助"}，${body}` : `${lead}${x.condWith.join("、")}，${body}${!x.isBad && sc.level === "bad" ? "，能減輕一些壓力" : ""}`;
    if (x.cond) said = true;
    t += `</p>`;
  });
  allStars(a, i).filter(s => s.mutagen).forEach(s => {
    const tx = ({ "祿": LU, "權": QUAN, "科": KE, "忌": JI }[s.mutagen][s.name] || {})[name];
    if (tx) t += `<p><b class="${s.mutagen === "忌" ? "bd" : s.mutagen === "祿" ? "gd" : ""}">本命${s.name}化${s.mutagen}在這裡：</b>${tx}</p>`;
  });
  if (!borrowed) { const g = a.gender === "女" ? "女" : "男"; showStars.forEach(s => { const gt = ((GENDER[s.name] || {})[g] || {})[name]; if (gt) t += `<p><b>${g}命的看法：</b>${lifeFit(gt, "夫妻", autoLife(CUR_AGE))}</p>`; }); }
  t += classicHtml(a, i);
  if (SCHOOL === "feixing") {
    const own = STEM_HUA[a.palaces[i].heavenlyStem], lj = findStar(a, own[0]), jj = findStar(a, own[3]);
    t += `<p><b>飛星看法：</b>${lj >= 0 ? `這一宮的化祿（${own[0]}）飛到${lj === i ? "本宮（自化，好處留不住）" : PL(a.palaces[lj].name) + `，好處會流向${TOPIC[a.palaces[lj].name]}`}；` : ""}${jj >= 0 ? `化忌（${own[3]}）飛到${jj === i ? "本宮（自化，煩惱來去快）" : PL(a.palaces[jj].name) + `，最放不下的是${TOPIC[a.palaces[jj].name]}`}。` : ""}<span class="dim">（完整請看「飛星」分頁）</span></p>`;
  }
  if (SCHOOL === "zhongzhou") { const xs = showStars.map(s => [s.name, xijiCheck(a, borrowed ? opp(i) : i, s.name)]).filter(x => x[1]); xs.forEach(([nm, x]) => { t += `<p><b>中州派喜忌：</b>${nm}${x.v >= 2 ? "得其所喜，優點能發揮" : x.v <= -2 ? "遇其所忌，缺點容易放大" : "喜忌參半"}${x.plus[0] ? "（" + x.plus[0].replace(/。$/, "") + "）" : x.minus[0] ? "（" + x.minus[0].replace(/。$/, "") + "）" : ""}。</p>`; }); }
  const st = showStars.map(s => (sp3Pick(a, i, s.name, name) || {}).stage).filter(Boolean)[0];
  if (st) t += `<p><b>時間上：</b>${st}</p>`;
  const tip = showStars.map(s => spOf(s.name, name)[4]).filter(Boolean)[0];
  const tipA = CUR_AGE != null ? ageStrip(tip, CUR_AGE) : tip;
  if (tipA && tipA.replace(/[。，]/g, "").length > 4) t += `<p><b>怎麼做${CUR_AGE != null && tipA !== tip ? `（以你現在 ${CUR_AGE} 歲來說）` : ""}：</b>${tipA}</p>`;
  return t + `</div>`;
}




// ===== 犯太歲、換大限、輕重、年齡字眼 =====
const BRS = "子丑寅卯辰巳午未申酉戌亥";
export function taisui(a, yb) {
  const b = (a.chineseDate || "").trim()[1], i = BRS.indexOf(b), j = BRS.indexOf(yb); if (i < 0 || j < 0) return [];
  const R = [];
  if (i === j) R.push("值");
  if (Math.abs(i - j) === 6) R.push("沖");
  const xing = [["子", "卯"], ["寅", "巳"], ["巳", "申"], ["寅", "申"], ["丑", "戌"], ["戌", "未"], ["丑", "未"]];
  if (xing.some(([p, q]) => (p === b && q === yb) || (p === yb && q === b)) || (i === j && "辰午酉亥".includes(b))) R.push("刑");
  const hai = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  if (hai.some(([p, q]) => (p === i && q === j) || (p === j && q === i))) R.push("害");
  const po = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
  if (po.some(([p, q]) => (p === i && q === j) || (p === j && q === i))) R.push("破");
  return R;
}
export function decadeTurn(a, age) {
  for (const p of a.palaces) { const r = p.decadal.range; if (age === r[0]) return `今年 ${age} 歲，剛換到新的大限（${r[0]}–${r[1]} 歲），人生舞台換了，前一兩年的狀況和之後會很不一樣，宜重新規劃方向。`; if (age === r[0] - 1) return `今年 ${age} 歲，是這個大限的最後一年，明年就換大限；交接前後運勢容易波動，重大決定可以等明年看清楚再定。`; }
  return "";
}
const AGE_RE = /早年|年輕時|中年|晚年|小時候|成年後|大器晚成|晚婚|早婚|三十[五]?歲|四十歲|一生/;
function noAge(t) { return (t || "").split(/(?<=[。；])/).map(x => x.split("，").filter(c => !AGE_RE.test(c)).join("，")).filter(x => x.replace(/[。；，]/g, "").trim()).join("").replace(/，。/g, "。"); }
const SOFT = [[/破裂危機|易破裂|婚姻破裂/g, "感情摩擦"], [/官非|官司/g, "口角糾紛"], [/血光/g, "小傷"], [/大破財/g, "破財"], [/背叛/g, "誤會"], [/反目/g, "不愉快"], [/喪/g, "傷感"]];
function tone(t, level) {
  if (level === "monthly" || level === "daily") { SOFT.forEach(([r, w]) => t = t.replace(r, w)); }
  return t;
}

// 運限各方面：依該宮實際星曜與吉凶，挑出一句明確的說法
function runPick(a, j, key, lv) { return noAge(runPick0(a, j, key, lv)); }
function runPick0(a, j, key, lv) {
  const own = a.palaces[j].majorStars, ms = own.length ? own : a.palaces[opp(j)].majorStars;
  const pi = PAL_IDX.indexOf(key); if (pi < 0 || !ms.length) return "";
  const strip = t => (t || "").replace(/^見[^，]*，/, "");
  const ck = ms.length === 2 ? [ms[0].name + ms[1].name, ms[1].name + ms[0].name].find(k => COMBO3[k]) : null;
  if (ck) { const row = COMBO3[ck][pi]; return lv === "good" ? strip(row[0]) : lv === "bad" ? strip(row[1]) : comboPal(ms.map(x => x.name), key) || strip(row[0]); }
  const row = (SP3[ms[0].name] || [])[pi]; if (!row) return "";
  const bright = !ms[0].brightness || STRONG.includes(ms[0].brightness);
  return lv === "good" ? strip(row[2]) : lv === "bad" ? strip(row[3]) : (bright ? row[0] : row[1]);
}

function runConclusion(a, hz, level, sc) {
  const cur = hz[level], T = TWORD[level], LN = LEVEL_NAME[level];
  const L = layersFor(a, hz, level), FS = flowStarsFor(hz, level);
  const keys = focusK().map(k => [k, DLBL[k]]);
  const dom = keys.map(([k, t]) => { const j = cur.palaceNames.indexOf(k); return { k, t, ...scorePalace(a, j, L, FS) }; });
  const srt = [...dom].sort((x, y) => y.score - x.score);
  const hua = huaList(a, cur.mutagen), lu = hua.find(x => x.hua === "祿"), ji = hua.find(x => x.hua === "忌");
  const st = stackInfo(a, hz, level);
  const avg = dom.reduce((t, x) => t + x.score, 0) / (dom.length || 1);
  sc = { ...sc, score: sc.score * 0.5 + avg * 0.5 }; sc.level = levelOf(sc.score);
  const V = { good: `${T}<b class="gd">整體偏順</b>，機會比阻力多，可以積極去做。`, mid: `${T}<b>整體平穩</b>，有好有壞，按部就班最好。`, bad: `${T}<b class="bd">整體壓力較大</b>，以守為主，不做太大的冒險。` };
  let t = `<div class="concl"><div class="ch">結論</div><p>${V[sc.level]}</p>`;
  // 來龍去脈：本命底子 → 大限舞台 → 流年引動
  const chain = [];
  if (hz.decadal) {
    const dn = a.palaces[hz.decadal.index].name, dch = reasonChain(a, hz.decadal.index);
    const dh = huaList(a, hz.decadal.mutagen), dlu = dh.find(x => x.hua === "祿"), dji = dh.find(x => x.hua === "忌");
    chain.push(`<b>這十年的舞台：</b>大限命宮走到本命${PL(dn)}，重心在「${topicOf(dn)}」；這一宮本命的底子${dch.dir === "有利" ? "不錯" : dch.dir === "不利" ? "較弱" : "中等"}。${dlu && dlu.idx >= 0 ? `大限化祿進本命${PL(a.palaces[dlu.idx].name)}，好處在${topicOf(a.palaces[dlu.idx].name)}；` : ""}${dji && dji.idx >= 0 ? `大限化忌進本命${PL(a.palaces[dji.idx].name)}，這十年的功課在${topicOf(a.palaces[dji.idx].name)}。` : ""}`);
  }
  if (level !== "decadal" && hz.yearly && hz.decadal) {
    const yi = hz.yearly.index, dname = hz.decadal.palaceNames[yi], nname = a.palaces[yi].name;
    const yh = huaList(a, hz.yearly.mutagen), yji = yh.find(x => x.hua === "忌");
    chain.push(`<b>今年怎麼引動：</b>流年命宮疊在大限的${PL(dname)}、本命的${PL(nname)}，今年會把這十年裡「${topicOf(dname)}」這一面帶出來。${yji && yji.idx >= 0 ? `流年化忌落在大限${PL(hz.decadal.palaceNames[yji.idx])}，今年最容易出狀況的是${topicOf(hz.decadal.palaceNames[yji.idx])}。` : ""}`);
  }
  const natIdxOf = n => a.palaces.findIndex(q => q.name === n);
  const hd = dom.find(x => x.k === "疾厄"); const runCtx = (idx, layers) => ({ age: CUR_AGE, overall: sc.level, healthLv: hd ? levelOf(hd.score) : null, sha: minorsIn(a, idx).some(n => BADM.includes(n)), huaJi: layers.some(m => huaList(a, m).some(x => x.hua === "忌" && x.idx === idx)) || allStars(a, idx).some(x => x.mutagen === "忌") });
  if (level === "decadal" && hz.decadal) adjRun(a, hz.decadal.index, natIdxOf, "decadal", runCtx(hz.decadal.index, [hz.decadal.mutagen])).forEach(x => chain.push(`<b>雜曜提醒：</b>${x}。`));
  if (level !== "decadal" && hz.yearly) adjRun(a, hz.yearly.index, natIdxOf, "yearly", runCtx(hz.yearly.index, [hz.decadal.mutagen, hz.yearly.mutagen])).forEach(x => chain.push(`<b>雜曜提醒：</b>${x}。`));
  if (level === "monthly" && hz.monthly && hz.yearly) {
    const mi = hz.monthly.index; chain.push(`<b>這個月的應期：</b>流月命宮疊在流年的${PL(hz.yearly.palaceNames[mi])}，今年「${topicOf(hz.yearly.palaceNames[mi])}」的事情，比較可能在這個月出現。`);
  }
  if (chain.length) t += `<div class="chain">${chain.map(x => `<p>${x}</p>`).join("")}</div>`;
  t += `<ul class="dl">${dom.map(x => { const j = cur.palaceNames.indexOf(x.k); const w = x.why.find(y => y.startsWith(LN)) || x.why.find(y => /^(流年|大限|流月|流日)|流[羊陀祿馬魁鉞昌曲鸞喜]|運[羊陀祿]/.test(y)) || x.why.find(y => /化/.test(y)) || x.why[0];
    const tn = x.level !== "mid" || !w ? x.level : /化忌|[羊陀]/.test(w) ? "bad" : /化[祿權科]|流祿|運祿|魁|鉞/.test(w) ? "good" : "mid";
    const say = tone(runPick(a, j, x.k, tn), level); return `<li><b>${dl(x.k, x.t)}</b> ${badge(x.level)}　${fit(say, x.k, tn)}${w ? `<span class="dim">（${w}）</span>` : ""}</li>`; }).join("")}</ul>`;
  const good = srt[0].score > 0.3 ? srt[0] : null;
  const luP = lu && lu.idx >= 0 && inFocus(cur.palaceNames[lu.idx]) ? cur.palaceNames[lu.idx] : null;
  t += `<p><b class="gd">${T}最好的地方：</b>${good ? `${dl(good.k, good.t)}最順。` : ""}${luP ? `${lu.star}化祿進${LN}${PL(luP)}，${topicOf(luP)}方面有實際的好處，要主動把握。` : ""}${st.lu.length && !st.lu[0].broken && inFocus(st.lu[0].rn) ? `${LN}${PL(st.lu[0].rn)}祿星重疊，機會特別多。` : ""}</p>`;
  const heavy = st.sha.filter(x => inFocus(x.rn)).sort((x, y) => y.items.length - x.items.length)[0];
  const jiP = ji && ji.idx >= 0 && inFocus(cur.palaceNames[ji.idx]) ? cur.palaceNames[ji.idx] : null;
  const bad = srt[srt.length - 1];
  t += `<p><b class="bd">${T}最要小心：</b>${heavy ? `${LN}${PL(heavy.rn)}煞忌重疊 ${heavy.items.length} 層，要注意${ageFit(SHA_ADV[heavy.rn], AGE, heavy.rn, "bad").replace(/。$/, "")}。` : jiP ? `${ji.star}化忌進${LN}${PL(jiP)}，要注意${ageFit(SHA_ADV[jiP], AGE, jiP, "bad").replace(/。$/, "")}。` : `${dl(bad.k, bad.t)}相對較弱，多留意即可。`}</p>`;
  if (level === "yearly") {
    const ts = taisui(a, cur.earthlyBranch);
    if (ts.length) t += `<p><b class="bd">犯太歲（${ts.map(x => x + "太歲").join("、")}）：</b>${ts.map(x => ageStrip(TAISUI[x], AGE)).join("")}</p>`;
    const dt = hz.age ? decadeTurn(a, hz.age.nominalAge) : ""; if (dt) t += `<p><b>換大限：</b>${dt}</p>`;
  }
  if (level === "decadal") t += `<p class="dim">大限講的是這十年的大方向與趨勢；每一年實際會發生什麼，要看流年。</p>`;
  if (level === "monthly") t += `<p class="dim">流月只是這個月的提醒，力量比流年、大限小很多，不必太擔心。</p>`;
  // 古書與名家的運限斷語
  const rr = [];
  const flip = (low, high, lowName, highName, effect) => huaList(a, low).forEach(x => { if (x.hua !== "祿" || x.idx < 0) return; huaList(a, high).forEach(y => { if (y.hua === "忌" && y.idx === opp(x.idx)) rr.push(`<b class="bd">祿逢沖破：</b>${lowName}${x.star}化祿所在的${PL(a.palaces[x.idx].name)}（${topicOf(a.palaces[x.idx].name)}），被${highName}${y.star}化忌從對宮沖破。${effect}<span class="dim">（依據：〈太微賦〉「祿逢沖破，吉處藏凶」；輕重依${SRC_WTZ}）</span>`); }); });
  if (level === "decadal") flip(natalHua(a).map(x => x.star), cur.mutagen, "本命", "大限", "王亭之說這種情形「最為吃緊」：這方面本來的好處，這十年容易出狀況，要特別守住。");
  if (level === "yearly" && hz.decadal) flip(hz.decadal.mutagen, cur.mutagen, "大限", "流年", "王亭之說這種情形「一年不利」：這方面今年要保守。");
  if (level === "monthly" && hz.yearly) flip(hz.yearly.mutagen, cur.mutagen, "流年", "流月", "王亭之說流月沖破只影響走到那一宮的幾天，不是整個月不好。");
  if ((level === "decadal" || level === "yearly") && cur.palaceNames) {
    const mi = cur.index, here = allStars(a, mi).map(x => x.name); FS.forEach(arr => (arr[mi] || []).forEach(x => here.push(x.name)));
    if (here.includes("七殺") && here.some(n => /羊|陀/.test(n))) rr.push(`<b class="bd">羊陀七殺：</b>${T}的命宮有七殺又見擎羊或陀羅。傳統上這是運限最怕的組合，特別注意意外受傷、開車與運動安全。`);
  }
  if (rr.length) t += `<p><b>這段時間的傳統斷語：</b></p><ul class="dl">${rr.map(x => `<li>${x}</li>`).join("")}</ul>`;
  // 例外的強訊號
  const exc = [], stg = stageOf(AGE);
  if (stg !== "child") {
    const peachN = ["命宮", "夫妻"].reduce((n, k) => { const j = cur.palaceNames.indexOf(k); let c = [...a.palaces[j].minorStars, ...(a.palaces[j].adjectiveStars || [])].filter(x => ["紅鸞", "天喜", "天姚", "咸池"].includes(x.name)).length; FS.forEach(arr => (arr[j] || []).forEach(x => { if (x.type === "flower") c++; })); huaList(a, cur.mutagen).forEach(x => { if (x.idx === j && x.hua === "祿") c++; if (x.idx === j && ["貪狼", "廉貞"].includes(x.star) && x.hua === "祿") c++; }); return n + c; }, 0);
    if (peachN >= (stg === "elder" || stg === "teen" ? 5 : 4) && PEACH[stg]) exc.push(`<b>桃花：</b>${PEACH[stg]}<span class="dim">（依據：命宮、夫妻宮的桃花星與化祿共 ${peachN} 個訊號）</span>`);
  }
  const ALLK = ["官祿", "財帛", "夫妻", "疾厄", "田宅", "僕役", "子女", "遷移", "兄弟", "父母", "福德"];
  const skip = { child: ["夫妻", "子女"], teen: ["子女"] }[stg] || [];
  ALLK.forEach(k => {
    if (focusK().includes(k) || skip.includes(k)) return;
    const j = cur.palaceNames.indexOf(k); const r = scorePalace(a, j, L, FS);
    const runEv = r.why.filter(y => y.startsWith(LN) || (level !== "decadal" && /^大限/.test(y)) || /^[流運月日][羊陀祿馬魁鉞昌曲鸞喜]/.test(y) || /重疊/.test(y));
    const strong = runEv.length >= 2 && r.score >= 5.5 ? "good" : runEv.length >= 2 && r.score <= -3.5 ? "bad" : null; if (!strong) return;
    const ev = [...runEv, ...r.why.filter(y => !runEv.includes(y) && /化|羊|陀|祿/.test(y))].slice(0, 3).join("、");
    const own = (EXC[stg] || {})[k];
    let say = lifeFit(own ? own[strong === "good" ? 0 : 1] : ageFit(runPick(a, j, k, strong), AGE, k, strong), k, LF());
    if (!say || say.replace(/[。，]/g, "").length < 4) say = strong === "good" ? `${topicOf(k)}方面有明顯的好機會。` : `${topicOf(k)}方面要特別留意。`;
    exc.push(`<b class="${strong === "good" ? "gd" : "bd"}">${dl(k, DLBL[k])}：</b>${say}<span class="dim">（依據：${ev}）</span>`);
  });
  if (exc.length) t += `<p><b class="gd">特別提醒（不是這個年紀常見的事，但命盤證據很強，仍有可能發生）：</b></p><ul class="dl">${exc.map(x => `<li>${x}</li>`).join("")}</ul>`;
  if (AGE != null) t += `<p class="dim">以${STAGE_NAME[stageOf(AGE)]}（${AGE} 歲）來看，只談這個年紀最常遇到的事；不合年齡的說法已排除，除非命盤訊號特別強才會另外提醒。</p>`;
  t += `<p><b>一句話建議：</b>${(((ADVICE[stageOf(AGE)] || {})[sc.level]) || "").replace(LF().kids === "沒有" ? "含飴弄孫" : "§", "與親友相聚") || { good: "趁運勢好，把重要的事往前推，但不要貪多。", mid: "穩穩做、不躁進，把最好的那一方面做出成績。", bad: "先顧好身體、家庭和現金，不衝動、不作保、不投機，等運勢回升再出手。" }[sc.level]}</p>`;
  return t + `</div>`;
}
function natalConclusion(a) {
  const nh = [{ name: "本命", hua: natalHua(a), w: 1 }];
  const M = a.palaces.findIndex(p => p.name === "命宮");
  const ms = a.palaces[M].majorStars.length ? a.palaces[M].majorStars : a.palaces[opp(M)].majorStars;
  const all = a.palaces.map((p, i) => { const r = reasonChain(a, i); return { i, n: p.name, score: r.pos - r.neg }; }).filter(x => x.n !== "命宮");
  const srt = [...all].sort((x, y) => y.score - x.score);
  let t = `<div class="concl"><div class="ch">一生結論</div>`;
  const st0 = stageOf(CUR_AGE);
  if (CUR_AGE != null && (st0 === "child" || st0 === "teen")) t += `<p class="dim">${st0 === "child" ? "孩子" : "你"}現在 ${CUR_AGE} 歲。本命盤說的是一生的個性與傾向；工作、財運、婚姻這些要長大以後才會顯現，現在可以當作培養方向的參考。</p>`;
  if (CUR_AGE != null && st0 === "elder") t += `<p class="dim">你現在 ${CUR_AGE} 歲。本命盤說的是一生的格局，可以拿來回顧這一路走來的軌跡；往後的重點請看「一生總覽」與流年。</p>`;
  const x = ms[0] ? sp3Pick(a, M, ms[0].name, "命宮") : null;
  const emp = !a.palaces[M].majorStars.length;
  const ck = ms.length === 2 ? [ms[0].name + ms[1].name, ms[1].name + ms[0].name].find(k => COMBO3[k]) : null;
  if (x) {
    let who = emp ? `命宮沒有主星，借遷移宮的${ms.map(s => s.name).join("、")}來看，個性可塑性大、容易受環境影響。` : "";
    if (ck) { const row = COMBO3[ck][0]; who += `${comboPal(ms.map(s => s.name), "命宮")}${x.cond ? (x.isBad ? "不過" : "而且") + row[x.isBad ? 1 : 0] : ""}`; }
    else who += `${x.bText}${x.cond ? (x.isBad ? "不過" : "而且") + x.cond.replace(/^見[^，]*，/, "") : ""}`;
    t += `<p><b>你是怎樣的人：</b>${who}</p>`;
    const g = a.gender === "女" ? "女" : "男"; if (!emp) ms.forEach(s => { const gt = ((GENDER[s.name] || {})[g] || {})["命宮"]; if (gt) t += `<p><b>${g}命的看法：</b>${lifeFit(gt, "夫妻", autoLife(CUR_AGE))}</p>`; });
  }
  t += `<p><b class="gd">一生的強項：</b>${srt.slice(0, 2).map(s => `${TOPIC[s.n]}（${PL(s.n)}）`).join("、")}，這些方面是你的助力，可以多倚重。</p>`;
  t += `<p><b class="bd">一生的功課：</b>${srt.slice(-2).reverse().map(s => `${TOPIC[s.n]}（${PL(s.n)}）`).join("、")}，這些方面容易遇到考驗，要多用心、多留後路。</p>`;
  t += classicHtml(a, M, "命宮的傳統斷語");
  const pt = patterns(a).filter(x => x.good !== null);
  if (pt.length) t += `<p><b>命盤格局：</b>${pt.map(x => `<span class="${x.good ? "gd" : "bd"}">${x.name}</span>`).join("、")}。${pt.filter(x => x.good).length >= pt.filter(x => !x.good).length ? "好的格局佔多數，先天條件不錯。" : "要小心的格局較多，凡事穩健、多留後路就能化解。"}<span class="dim">（說明在下方完整總論的「格局」）</span></p>`;
  const ly = laiyin(a); if (ly >= 0) t += `<p><b>人生重心：</b>${LAIYIN[a.palaces[ly].name].replace(/^來因宮在[^：]*：/, "")}</p>`;
  if (x) t += `<p><b>時間上：</b>${x.stage}</p>`;
  return t + `<p class="dim">每一宮的結論請點命盤上的宮位；一生起伏請看「一生總覽」。</p><p class="dim">說明：本 App 依傳統紫微斗數的論法（本宮、三方四正、四化、吉煞、傳統斷語）解讀。我們用 9,000 多位出生時間可靠的真實人物驗證過，目前還無法證明這些判斷能準確預測人生事件，請當作了解自己、思考方向的參考，重大決定仍以實際狀況為準。</p></div>`;
}


// ===== 老師式推理：本宮 → 對宮 → 三合 → 四化 → 吉煞 → 綜合（含把握程度）=====
const GOODM = ["左輔", "右弼", "天魁", "天鉞", "文昌", "文曲", "祿存"], BADM = ["擎羊", "陀羅", "火星", "鈴星", "地空", "地劫"];
function firstSen(t) { return (t || "").split("。")[0] + "。"; }
export function reasonChain(a, i) {
  const o = opp(i), t1 = (i + 4) % 12, t2 = (i + 8) % 12;
  const W = [[i, 1, "本宮"], [o, 0.8, "對宮"], [t1, 0.5, "三合"], [t2, 0.5, "三合"]];
  let pos = 0, neg = 0; const steps = [];
  const p = a.palaces[i], ms = p.majorStars;
  const bw = ms.map(x => { const b = x.brightness || ""; if (["廟", "旺"].includes(b)) pos += 1; else if (["陷", "不"].includes(b)) neg += 1; return x.name + (b ? `（${b}）` : ""); });
  steps.push(ms.length ? `<b>① 先看本宮：</b>${bw.join("、")}。${firstSen(STARS[ms[0].name].nature)}` : `<b>① 先看本宮：</b>沒有主星，要借對宮的星來看，這方面比較受環境左右。`);
  const om = a.palaces[o].majorStars.map(x => x.name);
  steps.push(om.length ? `<b>② 再看對宮${PL(a.palaces[o].name)}：</b>${om.join("、")}照過來，${SHINE[om[0]]}。` : `<b>② 再看對宮${PL(a.palaces[o].name)}：</b>對宮也沒有主星，外來的助力和干擾都不明顯。`);
  const tri = [t1, t2].map(j => { const m = a.palaces[j].majorStars.map(x => x.name); return m.length ? `${PL(a.palaces[j].name)}的${m.join("、")}（${SHINE[m[0]]}）` : `${PL(a.palaces[j].name)}空宮`; });
  steps.push(`<b>③ 三合宮：</b>${tri.join("；")}。`);
  const huaT = []; W.forEach(([j, w]) => allStars(a, j).forEach(x => { if (!x.mutagen) return; huaT.push(`${PL(a.palaces[j].name)}${x.name}化${x.mutagen}`); if (x.mutagen === "忌") neg += w * 1.2; else pos += w * (x.mutagen === "祿" ? 1.2 : 0.8); }));
  steps.push(`<b>④ 四化：</b>${huaT.length ? huaT.join("、") + "。" + (huaT.some(t => t.endsWith("忌")) ? "有化忌牽動，這方面會讓你特別在意、也容易有波折。" : "沒有化忌干擾，四化帶來的是助力。") : "三方四正沒有生年四化，這方面比較平淡，好壞看運限。"}`);
  const g = [], b = []; W.forEach(([j, w]) => minorsIn(a, j).forEach(n => { if (GOODM.includes(n)) { g.push(n); pos += w * 0.7; } if (BADM.includes(n)) { b.push(n); neg += w * 0.8; } }));
  const as = adjScore((p.adjectiveStars || []).map(x => x.name), p.name, minorsIn(a, i).some(n => GOODM.includes(n)));
  steps.push(`<b>⑤ 吉星與煞星：</b>${g.length ? "吉星有" + [...new Set(g)].join("、") : "吉星不多"}；${b.length ? "煞星有" + [...new Set(b)].join("、") : "沒有煞星"}。${as.g.length || as.b.length ? `本宮雜曜${as.g.length ? "，加分的有" + as.g.join("、") : ""}${as.b.length ? "，扣分的有" + as.b.join("、") : ""}（雜曜只當補充參考，不列入計分）。` : ""}`);
  const cr = classicRules(a, i); cr.forEach(x => { if (x.v === "吉") pos += 1; if (x.v === "凶") neg += 1; });
  const tot = pos + neg, ag = tot ? Math.max(pos, neg) / tot : 0;
  const dir = pos > neg ? "有利" : neg > pos ? "不利" : "平衡";
  const conf = tot < 2.5 ? "訊號不多，這方面影響不大，好壞多看運限" : ag >= 0.72 ? `訊號大多一致指向${dir}，把握較高` : ag >= 0.58 ? `整體偏向${dir}，但也有相反的訊號，把握中等` : "有利和不利的訊號差不多，好壞參半，看你怎麼經營";
  steps.push(`<b>→ 綜合：</b>有利訊號約 ${pos.toFixed(1)}、不利訊號約 ${neg.toFixed(1)}（本宮最重，對宮次之，三合再次之），${conf}。`);
  return { steps, pos, neg, conf, ag, dir, tot };
}
function reasonHtml(a, i) {
  const r = reasonChain(a, i);
  return `<div class="reason"><div class="rh">老師怎麼看這一宮</div>${r.steps.map(s => `<p>${s}</p>`).join("")}</div>`;
}

// ===== 來因宮、空宮、飛星 =====
export function laiyin(a) {
  const ys = (a.chineseDate || "").trim()[0];
  const c = a.palaces.map((p, i) => i).filter(i => a.palaces[i].heavenlyStem === ys);
  if (!c.length) return -1;
  return c.find(i => !["子", "丑"].includes(a.palaces[i].earthlyBranch)) ?? c[0];
}
function borrowNote(a, i) {
  const p = a.palaces[i], oi = opp(i), mn = minorsIn(a, i);
  const g = mn.filter(n => GOOD.includes(n) || n === "祿存"), b = mn.filter(n => BAD.includes(n));
  const hs = allStars(a, i).filter(s => s.mutagen).map(s => s.name + "化" + s.mutagen);
  let t = `這顆星不在本宮，是從對宮${PL(a.palaces[oi].name)}借過來的。空宮借星的力量，要看本宮自己有什麼：`;
  if (g.length && !b.length) t += `本宮有${g.join("、")}，借來的星得到支撐，力量約有八成，好的一面較能發揮。`;
  else if (b.length && !g.length) t += `本宮有${b.join("、")}，沒有主星又見煞，借來的星力量只剩五、六成，壞的一面較容易出現，這方面要多用心。`;
  else if (g.length && b.length) t += `本宮吉星（${g.join("、")}）與煞星（${b.join("、")}）都有，好壞參半，借來的星力量約七成。`;
  else t += `本宮沒有吉煞小星，借來的星力量約七成，這方面較容易受環境和別人影響。`;
  if (hs.length) t += `另外本宮有${hs.join("、")}，四化的力量會比借來的主星更明顯。`;
  if (["太陽", "太陰"].every(n => a.palaces[oi].majorStars.some(s => s.name === n))) t += `對宮是太陽太陰同宮，空宮借日月，傳統上認為反而清朗有力。`;
  return t;
}
const flyTo = (a, i, hua) => { const st = STEM_HUA[a.palaces[i].heavenlyStem][HUA.indexOf(hua)]; return { star: st, idx: findStar(a, st) }; };
function flyHtml(a, i) {
  const name = a.palaces[i].name, out = [];
  // 忌轉忌：沿著化忌追三步
  const chain = [i]; let cur = i;
  for (let k = 0; k < 3; k++) { const f = flyTo(a, cur, "忌"); if (f.idx < 0 || chain.includes(f.idx)) { if (f.idx >= 0 && f.idx !== cur) chain.push(f.idx); break; } chain.push(f.idx); cur = f.idx; }
  if (chain.length >= 3) out.push(`<b>忌轉忌（事情的連鎖反應）：</b>${chain.map(j => PL(a.palaces[j].name)).join(" → ")}。白話說：${PL(name)}的煩惱會先落到${TOPIC[a.palaces[chain[1]].name]}，再牽動到${TOPIC[a.palaces[chain[2]].name]}。遇到${TOPIC[name] || "這方面"}的問題時，要留意後面這幾方面會不會跟著出狀況。`);
  // 祿隨忌走
  const lu = flyTo(a, i, "祿");
  if (lu.idx >= 0 && lu.idx !== i) { const nx = flyTo(a, lu.idx, "忌"); if (nx.idx >= 0) out.push(`<b>祿隨忌走（好處最後流到哪）：</b>${PL(name)}的化祿先進${PL(a.palaces[lu.idx].name)}，那一宮再化忌入${PL(a.palaces[nx.idx].name)}。白話說：這一宮帶來的好處，表面在${TOPIC[a.palaces[lu.idx].name]}，最後會落到${TOPIC[a.palaces[nx.idx].name]}${nx.idx === i ? "，又回到自己身上，好處守得住" : "，要想清楚好處真正用在哪裡"}。`); }
  // 化忌沖本宮
  const ji = flyTo(a, i, "忌");
  if (ji.idx === opp(i)) out.push(`<b>忌沖本宮：</b>${PL(name)}自己的化忌飛到對宮，反過來沖自己。白話說：這方面容易「自己跟自己過不去」，事情來回反覆，宜早做決定、少拖延。`);
  // 對宮飛入（向心）
  const o = opp(i); const inn = HUA.map(h => ({ h, ...flyTo(a, o, h) })).filter(x => x.idx === i);
  inn.forEach(x => out.push(`<b>對宮飛入化${x.h}：</b>對宮${PL(a.palaces[o].name)}的${x.star}化${x.h}飛進這一宮。白話說：${x.h === "忌" ? `${TOPIC[a.palaces[o].name]}方面的事情會帶給這一宮壓力，外在的麻煩找上門。` : x.h === "祿" ? `${TOPIC[a.palaces[o].name]}方面會主動帶好處進來，這一宮常得到外來的機會。` : `${TOPIC[a.palaces[o].name]}方面會帶來${HUA_TONE[x.h]}。`}`));
  // 他宮化忌入本宮
  const inJi = a.palaces.map((_, j) => j).filter(j => j !== i && j !== o && flyTo(a, j, "忌").idx === i);
  if (inJi.length >= 2) out.push(`<b>多宮化忌飛入：</b>${inJi.map(j => PL(a.palaces[j].name)).join("、")}的化忌都飛進這一宮。白話說：很多方面的煩惱最後都匯集到「${TOPIC[name] || name}」，這是你一生特別容易操心的地方。`);
  if (!out.length) return "";
  return H4("飛星追蹤（事情的因果）") + `<ul>${out.map(t => `<li>${t}</li>`).join("")}</ul>` + P(`<span class="dim">飛星是用每一宮的天干，看事情的來龍去脈：化祿看好處從哪來、到哪去；化忌看麻煩從哪來、會連累到哪裡。</span>`);
}


// ===== 古書斷語比對 =====
const CL_CACHE = new WeakMap();
function ctxFor(a, i) {
  const tri = triad(i), names = j => allStars(a, j).map(x => x.name);
  const here = names(i), triN = tri.flatMap(names);
  const SHA = ["擎羊", "陀羅", "火星", "鈴星"], KONG = ["地空", "地劫"], GOODS = ["左輔", "右弼", "天魁", "天鉞", "文昌", "文曲"];
  const so = n => { for (const j of tri) { const x = allStars(a, j).find(s => s.name === n); if (x) return x; } return null; };
  const nb = [(i + 11) % 12, (i + 1) % 12].map(names);
  const tm = (a.time || "")[0];
  return {
    has: n => here.includes(n), meet: n => triN.includes(n), br: s => s.includes(a.palaces[i].earthlyBranch),
    xing: () => here.includes("擎羊") || allStars(a, i).some(x => x.mutagen === "忌"),
    sha: () => here.filter(n => SHA.includes(n)).length, kong: () => here.filter(n => KONG.includes(n)).length,
    shaT: () => triN.filter(n => SHA.includes(n) || KONG.includes(n)).length, kongT: () => triN.some(n => KONG.includes(n)),
    stem: s => s.includes((a.chineseDate || "")[0]), male: a.gender !== "女", female: a.gender === "女",
    day: "卯辰巳午未申".includes(tm),
    huaT: h => tri.some(j => allStars(a, j).some(x => x.mutagen === h)), huaHere: h => allStars(a, i).some(x => x.mutagen === h),
    hua: (n, h) => { const x = so(n) || findStarObj(a, n); return !!(x && x.mutagen === h); },
    bright: n => { const x = allStars(a, i).find(s => s.name === n); return !!(x && ["廟", "旺"].includes(x.brightness)); },
    brightAt: n => { const x = so(n); return !!(x && ["廟", "旺", "得", "利"].includes(x.brightness)); },
    goodT: () => triN.filter(n => GOODS.includes(n)).length, goodHere: () => here.filter(n => GOODS.includes(n)).length,
    lu: () => triN.includes("祿存") || tri.some(j => allStars(a, j).some(x => x.mutagen === "祿")),
    jia: (x, y) => (nb[0].includes(x) && nb[1].includes(y)) || (nb[0].includes(y) && nb[1].includes(x)),
    jiaJi: () => ((nb[0].includes("擎羊") && nb[1].includes("陀羅")) || (nb[0].includes("陀羅") && nb[1].includes("擎羊"))) && allStars(a, i).some(x => x.mutagen === "忌"),
    majors: () => a.palaces[i].majorStars.length,
    jiaHas: n => nb[0].includes(n) || nb[1].includes(n),
    dimMajor: () => a.palaces[i].majorStars.some(x => ["陷", "不", "平"].includes(x.brightness)),
    dimMinor: (...ns) => allStars(a, i).some(x => ns.includes(x.name) && ["陷", "不"].includes(x.brightness)),
    meetBr: (n, b) => tri.some(j => a.palaces[j].earthlyBranch === b && names(j).includes(n))
  };
}
export function classicRules(a, i) {
  let m = CL_CACHE.get(a); if (!m) { m = {}; CL_CACHE.set(a, m); }
  if (m[i]) return m[i];
  const name = a.palaces[i].name, key = name === "命宮" ? "命" : name;
  const c = ctxFor(a, i); const out = [];
  RULES_QS.forEach(([pal, f, v, t]) => { if (pal !== key) return; try { if (f(c)) out.push({ v, t, src: SRC_QS }); } catch (e) {} });
  RULES_TW.forEach(([pal, f, v, t, src]) => { if (pal !== key) return; try { if (f(c) && !out.some(o => o.t.slice(0, 6) === t.slice(0, 6))) out.push({ v, t, src }); } catch (e) {} });
  return (m[i] = out);
}
function classicDelta(a, i) {
  const r = classicRules(a, i); const g = r.filter(x => x.v === "吉").length, b = r.filter(x => x.v === "凶").length;
  return { d: Math.max(-1.8, Math.min(1.8, g * 0.9 - b * 0.9)), g, b };
}
function classicHtml(a, i, title) {
  const r = classicRules(a, i); if (!r.length) return "";
  return `<p><b>${title || "傳統斷語"}：</b></p><ul class="dl">${r.map(x => `<li><b class="${x.v === "吉" ? "gd" : x.v === "凶" ? "bd" : ""}">${x.v}</b>　${x.t}</li>`).join("")}</ul><p class="dim">白話為本程式改寫，過時或嚇人的說法已改成現代用語。</p>`;
}

// ===== 喜忌 =====
export function xijiCheck(a, i, star) {
  const R = XIJI[star]; if (!R) return null;
  const p = a.palaces[i], tri = triad(i);
  const sameHas = n => allStars(a, i).some(s => s.name === n);
  const meetHas = n => tri.some(j => allStars(a, j).some(s => s.name === n));
  const st = findStarObj(a, star);
  const lu = tri.some(j => allStars(a, j).some(s => s.name === "祿存" || s.mutagen === "祿"));
  const ji = tri.some(j => allStars(a, j).some(s => s.mutagen === "忌"));
  const kong = tri.some(j => allStars(a, j).some(s => s.name === "地空" || s.name === "地劫"));
  const jy = jiaYin(a, i);
  const ok = c => {
    const [k, v] = c.split(":");
    if (k === "br") return v.includes(p.earthlyBranch);
    if (k === "same") return v.split("|").some(sameHas);
    if (k === "meet") return v.split("|").some(meetHas);
    if (k === "self") return !!(st && st.mutagen && v.split("|").includes(st.mutagen));
    if (k === "lu") return lu;
    if (k === "nolu_kong") return !lu && kong;
    if (k === "meet_ji") return ji && !(st && st.mutagen === "忌");
    if (k === "nohelp") return !["左輔", "右弼", "天魁", "天鉞", "文昌", "文曲", "天府", "天相"].some(meetHas);
    if (k === "jia_good") return !!(jy && jy[2] === true);
    if (k === "jia_bad") return !!(jy && jy[2] === false);
    return false;
  };
  const P1 = R.like.filter(x => ok(x[0])), M1 = R.hate.filter(x => ok(x[0]));
  const wt = x => /^(br|self|jia_)/.test(x[0]) ? 2 : 1;
  return { sum: R.sum, plus: P1.map(x => x[1]), minus: M1.map(x => x[1]), v: P1.reduce((t, x) => t + wt(x), 0) - M1.reduce((t, x) => t + wt(x), 0) };
}
function findStarObj(a, name) { for (const p of a.palaces) { const s = [...p.majorStars, ...p.minorStars].find(x => x.name === name); if (s) return s; } return null; }
function xijiScore(a, i) {
  let v = 0; a.palaces[i].majorStars.forEach(s => { const x = xijiCheck(a, i, s.name); if (x) v += Math.max(-0.9, Math.min(0.6, x.v * 0.2)); });
  return Math.max(-0.9, Math.min(0.6, v));
}
export function systemOf(a, i) {
  const s = new Set(); triad(i).forEach(j => a.palaces[j].majorStars.forEach(x => s.add(x.name)));
  return SYSTEMS.filter(x => x.test(s));
}

// ===== 格局 =====
export function patterns(a) {
  const R = [];
  const M = a.palaces.findIndex(p => p.name === "命宮");
  const T = triad(M);
  const inT = n => T.some(j => has(a, j, n));
  const br = i => a.palaces[i].earthlyBranch;
  const nh = natalHua(a);
  const huaAt = (hua, set) => nh.some(x => x.hua === hua && set.includes(x.idx));
  const nb = [(M + 11) % 12, (M + 1) % 12];
  const jia = (x, y) => (has(a, nb[0], x) && has(a, nb[1], y)) || (has(a, nb[0], y) && has(a, nb[1], x));
  const add = (n, t, good, idx) => R.push({ name: n, text: t, good, idx });
  const mm = majors(a, M);
  if (mm.includes("紫微") && mm.includes("天府")) add("紫府同宮", "帝星與財庫同坐命宮，主一生地位穩固、衣食豐足，能開創也能守成。", true);
  if (!mm.includes("天府") && T.slice(1).some(j => has(a, j, "天府")) && T.slice(1).some(j => has(a, j, "天相"))) add("府相朝垣", "天府、天相在三方四正會照命宮，主穩重有福、受人信賴，事業與財運平穩上升。", true);
  if (["七殺", "破軍", "貪狼"].some(n => mm.includes(n))) add("殺破狼", "命宮為七殺、破軍或貪狼，三方必會齊殺破狼，主一生變動大、敢衝敢闖，適合開創性的事業，人生起伏中見成就。", null);
  if (["天機", "太陰", "天同", "天梁"].every(inT)) add("機月同梁", "天機、太陰、天同、天梁會於命宮三方四正，主心思細膩、適合在大機構中擔任企劃、行政、公職等穩定的工作，以專業與規劃見長。", true);
  if (inT("太陽") && inT("天梁") && inT("文昌") && (inT("祿存") || huaAt("祿", T))) add("陽梁昌祿", "太陽、天梁、文昌、祿（祿存或化祿）會於命宮三方四正，是考試、功名、學術最有利的格局，利於升學、證照與公職。", true);
  if (has(a, M, "太陽") && br(M) === "卯") add("日照雷門", "太陽在卯宮坐命，朝氣蓬勃，主名聲顯揚、事業有成。", true);
  if (has(a, M, "太陽") && br(M) === "午") add("金燦光輝", "太陽在午宮坐命，光芒最盛，主名聲遠播、能成就大事業。", true);
  if (has(a, M, "太陰") && br(M) === "亥") add("月朗天門", "太陰在亥宮坐命，月亮光輝最足，主財富豐盈、氣質清雅。", true);
  if (has(a, M, "巨門") && (br(M) === "子" || br(M) === "午")) add("石中隱玉", "巨門在子午坐命，主才華深藏，早年較辛苦，中年後大放異彩；宜低調穩健，不宜鋒芒太露。", true);
  if (has(a, M, "破軍") && (br(M) === "子" || br(M) === "午")) add("英星入廟", "破軍在子午坐命，主有魄力、能開創，適合掌權或改革。", true);
  if (has(a, M, "七殺") && ["寅", "申", "子", "午"].includes(br(M))) add("七殺朝斗／仰斗", "七殺在寅申子午坐命，與紫微相會，主權威與開創力強，經過一番奮鬥後能成就大業。", true);
  if (has(a, M, "擎羊") && br(M) === "午") add("馬頭帶箭", "擎羊在午宮坐命，主一生多波折、在競爭中成長，若有吉星化解，能在艱難中立功成名。", null);
  T.forEach(j => { const m = minorsIn(a, j); if (has(a, j, "貪狼") && (m.includes("火星") || m.includes("鈴星"))) add(m.includes("火星") ? "火貪格" : "鈴貪格", `貪狼與${m.includes("火星") ? "火星" : "鈴星"}同宮（在${PL(a.palaces[j].name)}），主有突然發達、意外得財或快速崛起的機會，但來得快也要守得住。`, true, j === M ? undefined : j); });
  for (let j = 0; j < 12; j++) if (has(a, j, "天馬") && (has(a, j, "祿存") || nh.some(x => x.hua === "祿" && x.idx === j))) add("祿馬交馳", `祿與天馬同在${PL(a.palaces[j].name)}，主在奔波變動中求財，越動越有財，適合外地、貿易、業務。`, true, j === M ? undefined : j);
  const q = ["祿", "權", "科"].every(hh => huaAt(hh, T)); if (q) add("三奇加會", "化祿、化權、化科都會入命宮三方四正，是非常好的格局，主名利雙收、機會多、受人肯定。", true);
  if (inT("祿存") && huaAt("祿", T)) add("雙祿交流", "祿存與化祿同會命宮三方，主財源豐厚、一生衣祿無虞。", true);
  if ((has(a, M, "天魁") && has(a, opp(M), "天鉞")) || (has(a, M, "天鉞") && has(a, opp(M), "天魁"))) add("坐貴向貴", "天魁天鉞一在命宮、一在遷移，主一生貴人不斷。", true);
  if (has(a, M, "文昌") && has(a, M, "文曲")) add("文桂文華", "文昌文曲同坐命宮，主聰明多才、文采出眾。", true);
  if (jia("左輔", "右弼")) add("左右夾命", "左輔右弼夾命宮，主一生多助力，有人扶持。", true);
  if (jia("文昌", "文曲")) add("昌曲夾命", "文昌文曲夾命宮，主聰明、有文采、利考試。", true);
  if (jia("天魁", "天鉞")) add("魁鉞夾命", "天魁天鉞夾命宮，主貴人多、受提拔。", true);
  if (jia("擎羊", "陀羅")) add("羊陀夾命", "擎羊陀羅夾命宮（祿存坐命必然如此），主保守謹慎，一生要防小人與壓力，宜穩健行事。", false);
  if (jia("地空", "地劫")) add("空劫夾命", "地空地劫夾命宮，主理想與現實落差大，錢財不易聚，宜腳踏實地。", false);
  if (jia("火星", "鈴星")) add("火鈴夾命", "火星鈴星夾命宮，主性急、易有突發的困擾，凡事要沉著。", false);
  if (has(a, M, "地空") || has(a, M, "地劫")) add("命裡逢空", "地空或地劫在命宮，主想法獨特、不重物質，適合創意、宗教、哲學；理財宜保守。", null);
  nh.filter(x => x.hua === "忌").forEach(x => { if (has(a, x.idx, "祿存")) add("羊陀夾忌", `化忌與祿存同在${PL(a.palaces[x.idx].name)}，被擎羊陀羅相夾，主這方面的事情壓力特別大、容易受困，要特別謹慎。`, false, x.idx === M ? undefined : x.idx); });
  // 補充常見格局
  const sunUp = j => "寅卯辰巳午".includes(br(j)), moonUp = j => "酉戌亥子丑".includes(br(j));
  const sunI = a.palaces.findIndex(p => p.majorStars.some(s => s.name === "太陽")), moonI = a.palaces.findIndex(p => p.majorStars.some(s => s.name === "太陰"));
  if (jia("太陽", "太陰")) add("日月夾命", "太陽太陰一左一右夾住命宮，主一生得長輩與貴人照顧，做事光明順遂。", true);
  if (!mm.length && br(M) === "未" && sunI >= 0 && br(sunI) === "卯" && moonI >= 0 && br(moonI) === "亥") add("明珠出海", "命宮在未無主星，太陽在卯、太陰在亥從三方照來，屬於上格，主才華被看見、名利雙收，越往外發展越好。", true);
  if (sunI >= 0 && moonI >= 0 && T.includes(sunI) && T.includes(moonI)) {
    if (sunUp(sunI) && moonUp(moonI)) add("日月並明", "太陽、太陰都在有力的位置並會照命宮，主陰陽調和、事業與家庭都順，名聲與財富兼得。", true);
    if (!sunUp(sunI) && !moonUp(moonI)) add("日月反背", "太陽、太陰都在無光的位置會照命宮，主付出多回報慢、與父母緣分較薄；但反背的人肯吃苦，往往白手起家、晚年有成。", null);
  }
  if (mm.includes("紫微") && inT("左輔") && inT("右弼")) add("君臣慶會", "紫微坐命，左輔右弼在三方四正輔佐，帝王有臣子，主領導力強、事業能做大。", true);
  if (mm.includes("紫微") && br(M) === "午") add("極向離明", "紫微在午宮坐命，帝星在最光明的位置，主地位崇高、有威望（不見煞忌更佳）。", true);
  if (mm.includes("天機") && mm.includes("天梁") && "辰戌".includes(br(M))) add("善蔭朝綱", "天機天梁在辰戌同宮坐命，主聰明善良、能出好主意，適合當幕僚、顧問、醫療或宗教工作。", true);
  if (mm.includes("巨門") && mm.includes("太陽") && "寅申".includes(br(M))) add("巨日同宮", "巨門太陽在寅申同宮坐命，主口才好、名聲響，適合教學、傳播、法律、外交；寅宮比申宮更有力。", true);
  if (mm.includes("太陰") && mm.includes("天同") && br(M) === "子") add("月生滄海", "太陰天同在子宮坐命，月亮在水中最明亮，主氣質清雅、聰明有福，適合文藝、設計、財務。", true);
  if (mm.includes("廉貞") && mm.includes("七殺") && "丑未".includes(br(M))) add("雄宿乾元", "廉貞七殺在丑未同宮坐命，主有魄力、能白手起家，適合軍警、技術、創業。", true);
  if (mm.includes("武曲") && mm.includes("貪狼") && "丑未".includes(br(M))) add("貪武同行", "武曲貪狼在丑未同宮坐命，俗話說「貪武不發少年人」，年輕時辛苦，三十歲後財運與事業才爆發。", true);
  if (mm.includes("貪狼") && has(a, M, "陀羅") && br(M) === "寅") add("風流綵杖", "貪狼與陀羅在寅宮坐命，主異性緣強、感情易糾纏，要節制感情與享樂。", false);
  if (mm.includes("貪狼") && has(a, M, "擎羊") && br(M) === "子") add("泛水桃花", "貪狼與擎羊在子宮坐命，主桃花多、易因感情惹麻煩，要特別自律。", false);
  if (mm.includes("巨門") && has(a, M, "擎羊") && (has(a, M, "火星") || has(a, M, "鈴星"))) add("巨火擎羊", "巨門與擎羊、火鈴同在命宮，主是非衝突多、情緒激烈，凡事要忍讓、遠離危險。", false);
  if (mm.includes("武曲") && has(a, M, "陀羅") && has(a, M, "鈴星") && has(a, M, "文昌")) add("鈴昌陀武", "武曲與鈴星、文昌、陀羅同在命宮，屬於凶格，主大限走到時易有重大挫折，理財與安全都要特別保守。", false);
  for (let j = 0; j < 12; j++) if (has(a, j, "天馬") && (has(a, j, "地空") || has(a, j, "地劫"))) add("馬落空亡", `天馬與空劫同在${PL(a.palaces[j].name)}，主奔波多卻收穫少，出外求財要先算清楚成本。`, false, j);
  if (!mm.length) add("命無正曜", "命宮沒有主星，個性彈性大、適應力強，但也容易受環境影響、缺乏定見，要看對宮與三方四正的星曜來決定格局高低。", null);
  return R;
}

const BODY = {
  "命宮":"身宮與命宮同宮（命身同宮），個性主觀、自我意識強，一生的成敗主要取決於自己，先天的特質會貫穿一輩子。",
  "夫妻":"身宮在夫妻宮，後半生特別重視感情與婚姻，配偶對你的影響很大，家庭和諧就是你最大的動力。",
  "財帛":"身宮在財帛宮，後半生重視錢財與物質保障，一生與金錢的關係密切，理財是你的重要課題。",
  "遷移":"身宮在遷移宮，一生奔波、喜歡往外跑，在外地或外面的世界更能發揮，環境變化對你影響大。",
  "官祿":"身宮在官祿宮，事業心重，工作就是你的人生重心，後半生的成就感主要來自事業。",
  "福德":"身宮在福德宮，重視精神生活與享受，後半生追求內心的滿足，福氣深淺在於心態。"
};
const FIVE = {
  "水二局":"水二局：個性聰明靈活、適應力強，起運早（2 歲起大限）。",
  "木三局":"木三局：個性仁慈、有上進心，3 歲起大限。",
  "金四局":"金四局：個性剛毅、講義氣，4 歲起大限。",
  "土五局":"土五局：個性穩重踏實、重信用，5 歲起大限。",
  "火六局":"火六局：個性熱情急進、有衝勁，6 歲起大限，屬大器晚成。"
};

export function natalOverview(a) {
  const M = a.palaces.findIndex(p => p.name === "命宮");
  const pm = a.palaces[M];
  let h = H("本命總論");
  h += natalConclusion(a);
  h += `<details class="more"><summary>看完整總論（四柱、命宮、星系、四化、格局）</summary>`;
  h += P(`四柱：${a.chineseDate}　生肖：${a.zodiac}　星座：${a.sign}`);
  h += P(`${FIVE[a.fiveElementsClass] || a.fiveElementsClass}　命主：${a.soul}（一生要發揮的特質）　身主：${a.body}（後天努力的方向）。`);
  h += H4(`命宮在${pm.earthlyBranch}：${pm.majorStars.map(s => s.name).join("、") || "無主星"}`);
  const ms = pm.majorStars.length ? pm.majorStars : a.palaces[opp(M)].majorStars;
  if (!pm.majorStars.length) h += P("命宮無主星，借對宮遷移宮的主星來看本性，個性的可塑性大，容易受成長環境影響。");
  const c = comboText(ms.map(s => s.name)); if (c) h += P(c);
  ms.forEach(s => { const st = STARS[s.name]; h += P(`<b>${s.name}的本質：</b>${st.nature}`); h += P(`<b>優點：</b>${st.good}`); h += P(`<b>要注意：</b>${st.bad}`); });
  const sys = systemOf(a, M);
  h += H4("命盤結構（命宮的三方四正）");
  h += sys.length ? sys.map(x => P(x.text)).join("") : P("命宮的三方四正不屬於典型的星系結構，個性與人生路線比較多元，要看每個大限走到哪裡。");
  ms.forEach(s => { const x = xijiCheck(a, pm.majorStars.length ? M : opp(M), s.name); if (!x) return; const v = x.v;
    h += P(`<b>命宮${s.name}的喜忌：</b>${x.plus.length ? "遇到喜歡的有 " + x.plus.length + " 項" : "沒有遇到它特別喜歡的條件"}，${x.minus.length ? "遇到怕的有 " + x.minus.length + " 項" : "也沒有遇到它怕的條件"}。${v >= 2 ? "整體得其所喜，本性的優點容易發揮。" : v <= -2 ? "整體遇其所忌，個性的缺點要多自我提醒。" : "喜忌參半，揚長避短即可。"}<span class="dim">（詳細請點命盤上的命宮）</span>`); });
  const ly = laiyin(a); if (ly >= 0) { h += H4(`來因宮在${PL(a.palaces[ly].name)}`); h += P(LAIYIN[a.palaces[ly].name]); }
  const bodyIdx = a.palaces.findIndex(p => p.isBodyPalace);
  if (bodyIdx >= 0) { h += H4(`身宮在${PL(a.palaces[bodyIdx].name)}`); h += P(BODY[a.palaces[bodyIdx].name] || ""); }
  h += H4("生年四化（一生的重點）");
  natalHua(a).forEach(x => {
    h += P(`<b>${x.star}化${x.hua}，在${PL(a.palaces[x.idx].name)}：</b>${sx(x.star, x.hua)}${sp(x.hua, a.palaces[x.idx].name, "一生")}${spec(x.star, x.hua, a.palaces[x.idx].name)}`);
  });
  h += P(`<span class="dim">${SIHUA_NATURE["祿"]}${SIHUA_NATURE["忌"]}</span>`);
  const pt = patterns(a);
  h += H4("命盤格局");
  if (pt.length) h += pt.map(x => P(`<b class="${x.good === true ? "gd" : x.good === false ? "bd" : ""}">${x.name}：</b>${x.text}`)).join("");
  else h += P("沒有特別明顯的格局，屬於平穩型的命盤，成就靠後天的努力與每個大限的運勢來決定。");
  h += H4("十二宮重點");
  const nh = [{ name: "本命", hua: natalHua(a), w: 1 }];
  h += `<div class="sumlist">` + PALACES.map(n => {
    const i = a.palaces.findIndex(p => p.name === n); const q = a.palaces[i];
    const s = scorePalace(a, i, nh);
    const m = q.majorStars.map(x => x.name).join("、") || "無主星";
    const os = a.palaces[opp(i)].majorStars;
    const first = q.majorStars.length ? q.majorStars.map(x => spOf(x.name, n)[0]).join("") : `空宮，借對宮${os.map(x => x.name).join("、") || "星曜"}來看：${os.map(x => spOf(x.name, n)[0]).join("") || "好壞看小星與四化。"}`;
    return `<div class="sumrow" data-pal="${i}"><div class="sumh">${PL(n)}　<span class="dim">${m}</span> ${badge(s.level)}</div><div>${first}</div></div>`;
  }).join("") + `</div>`;
  h += P(`<span class="dim">點左邊命盤上任一宮，可以看那一宮的完整解說。</span>`);
  h += `</details>`;
  return h;
}

// ===== 運限（大限、流年、流月）=====
export function layersFor(a, hz, level) {
  const L = [{ name: "本命", hua: natalHua(a), w: 1 }];
  if (hz.decadal) L.push({ name: "大限", hua: huaList(a, hz.decadal.mutagen), w: level === "decadal" ? 1.2 : 0.8 });
  if (level !== "decadal" && hz.yearly) L.push({ name: "流年", hua: huaList(a, hz.yearly.mutagen), w: level === "yearly" ? 1.3 : 0.9 });
  if ((level === "monthly" || level === "daily") && hz.monthly) L.push({ name: "流月", hua: huaList(a, hz.monthly.mutagen), w: level === "monthly" ? 1.3 : 0.8 });
  if (level === "daily" && hz.daily) L.push({ name: "流日", hua: huaList(a, hz.daily.mutagen), w: 1.3 });
  return L;
}
export function flowStarsFor(hz, level) {
  const r = [];
  if (hz.decadal) r.push(hz.decadal.stars);
  if (level !== "decadal" && hz.yearly) r.push(hz.yearly.stars);
  if ((level === "monthly" || level === "daily") && hz.monthly) r.push(hz.monthly.stars);
  if (level === "daily" && hz.daily && hz.daily.stars) r.push(hz.daily.stars);
  return r;
}

export function runAnalysis(a, hz, level, extra) {
  AGE = hz.age && hz.age.nominalAge ? hz.age.nominalAge : CUR_AGE;
  const cur = hz[level];
  const T = TWORD[level], LN = LEVEL_NAME[level];
  const i = cur.index, pal = a.palaces[i];
  const L = layersFor(a, hz, level), FS = flowStarsFor(hz, level);
  const sc = scorePalace(a, i, L, FS);
  let h = H(`${extra.title}`);
  h += P(`${LN}命宮在 ${pal.earthlyBranch} 宮，也就是本命的${PL(pal.name)}；${LN}天干為 ${cur.heavenlyStem}。`);
  h += runConclusion(a, hz, level, sc);
  h += `<details class="more"><summary>看完整解說（星曜、四化、三層疊併、各方面細節）</summary>`;
  h += H4("總論");
  h += P(RUN_IN_NATAL[pal.name]);
  const overall = { good: `綜合星曜與四化來看，${T}的運勢偏順，機會比阻力多，適合主動出擊、把握時機。`, mid: `綜合星曜與四化來看，${T}的運勢平穩，有好有壞，按部就班、穩中求進最為合適。`, bad: `綜合星曜與四化來看，${T}的運勢壓力較大，阻礙比較多，宜守不宜攻、保守穩健，先把基礎顧好。` };
  h += P(overall[sc.level]);
  // 命宮星曜
  h += H4(`${LN}命宮的星曜`);
  const ms = pal.majorStars;
  if (ms.length) {
    const c = comboText(ms.map(s => s.name)); if (c) h += P(`<span class="dim">${c}</span>`);
    ms.forEach(s => h += P(`<b>${s.name}${s.brightness ? `（${BT(s.brightness)}）` : ""}：</b>${STARS[s.name].flow}`));
  } else {
    h += P(`${LN}命宮沒有主星，要借對宮的星曜，${T}較容易受外在環境影響，方向感較弱，凡事多聽取可靠的意見。`);
    a.palaces[opp(i)].majorStars.forEach(s => h += P(`<b>借入${s.name}：</b>${STARS[s.name].flow}`));
  }
  pal.minorStars.forEach(s => { const m = MINORS[s.name]; if (m) h += P(`<b>${s.name}（同在${LN}命宮）：</b>${m.nature}`); });
  const fsHere = [];
  FS.forEach(arr => (arr[i] || []).forEach(s => fsHere.push(s.name)));
  if (fsHere.length) h += `<ul>${fsHere.map(n => `<li>${n}：${(FLOW_STAR[n.slice(-1)] || "").replace(/^[^：]*：/, "")}</li>`).join("")}</ul>`;
  // 四化
  h += H4(`${LN}四化（${cur.heavenlyStem}干）`);
  const nh = natalHua(a);
  huaList(a, cur.mutagen).forEach(x => {
    if (x.idx < 0) return;
    const runName = cur.palaceNames[x.idx], natName = a.palaces[x.idx].name;
    let t = `<b>${x.star}化${x.hua}，入${LN}${PL(runName)}（本命${PL(natName)}）：</b>${sx(x.star, x.hua)}${sp(x.hua, runName, T)}${spec(x.star, x.hua, runName)}`;
    const same = nh.find(n => n.idx === x.idx && n.hua === x.hua);
    if (same && x.hua === "忌") t += `<span class="bd">【雙忌】本命化忌也在這裡，問題會被放大，要特別小心。</span>`;
    if (same && x.hua === "祿") t += `<span class="gd">【雙祿】本命化祿也在這裡，好處加倍。</span>`;
    if (x.hua === "忌") { const on = cur.palaceNames[opp(x.idx)]; t += `化忌同時沖對宮${LN}${PL(on)}，${topicOf(on)}方面也要多留意。`; }
    if (x.hua === "忌" && nh.some(n => n.hua === "忌" && n.idx === opp(x.idx))) t += `<span class="bd">【忌沖忌】與本命化忌互相對沖，變動與壓力較大。</span>`;
    h += P(t);
  });
  if (level === "yearly" && hz.age && hz.age.index >= 0) {
    const ai = hz.age.index, an = a.palaces[ai].name, as = scorePalace(a, ai, [{ name: "本命", hua: natalHua(a), w: 1 }]);
    h += H4(`小限（虛歲 ${hz.age.nominalAge} 歲）`);
    h += P(`小限是依照年齡走的另一條運勢線，和流年一起看。今年小限走到本命${PL(an)}（${a.palaces[ai].earthlyBranch}），本命這一宮${LEVEL_WORD[as.level]}。白話說：今年你自己會特別關注「${topicOf(an)}」這方面的事。${ai === i ? "小限和流年命宮在同一宮，今年的主題非常集中，好壞都更明顯。" : ""}`);
  }
  if (level !== "decadal" && hz.decadal) {
    const dIdx = hz.decadal.index;
    h += P(`<span class="dim">目前走的大限是本命${PL(a.palaces[dIdx].name)}（${a.palaces[dIdx].decadal.range.join("–")} 歲），${LN}的吉凶會受大限影響：大限好時，${LN}的不順也較輕；大限差時，${LN}的好處也會打折。</span>`);
  }
  // 三層疊併
  if (level !== "decadal" && hz.decadal) {
    const up = level === "yearly" ? hz.decadal : hz.yearly;
    const UN = level === "yearly" ? "大限" : "流年";
    const UT = level === "yearly" ? "這十年" : "今年";
    const upName = up.palaceNames[i];
    const PALT = { "命宮": "自己本身的發展", "兄弟": "手足、同事與現金", "夫妻": "感情婚姻", "子女": "子女晚輩與投資", "財帛": "錢財收入", "疾厄": "身體健康", "遷移": "出外與對外發展", "僕役": "人際朋友", "官祿": "事業工作", "田宅": "家庭房產", "福德": "內心與享受", "父母": "長輩、上司與文書" };
    h += H4(`三層疊在一起看（本命、${UN}、${LN}）`);
    h += P(`${LN}命宮落在${UN}的${PL(upName)}、本命的${PL(pal.name)}。白話說：${T}的重心，是${UT}「${PALT[upName]}」這一塊，而且會牽動到你一生「${PALT[pal.name]}」的課題。`);
    const upHua = huaList(a, up.mutagen), curHua = huaList(a, cur.mutagen), nh2 = natalHua(a);
    const notes = [];
    curHua.forEach(x => {
      if (x.idx < 0) return;
      upHua.forEach(u => {
        if (u.idx === x.idx && u.hua === x.hua && x.hua === "忌") notes.push(`<span class="bd">${UN}化忌和${LN}化忌都在${PL(cur.palaceNames[x.idx])}（雙忌），${topicOf(cur.palaceNames[x.idx])}方面壓力加倍，${T}要特別小心。</span>`);
        if (u.idx === x.idx && u.hua === x.hua && x.hua === "祿") notes.push(`<span class="gd">${UN}化祿和${LN}化祿都在${PL(cur.palaceNames[x.idx])}（雙祿），${topicOf(cur.palaceNames[x.idx])}方面好處加倍。</span>`);
      });
      if (x.hua === "忌") {
        [...upHua, ...nh2].forEach(u => { if (u.hua === "祿" && u.idx === opp(x.idx)) notes.push(`<span class="bd">${LN}化忌沖到${u === upHua.find(z => z === u) ? UN : "本命"}化祿所在的宮位（${PL(cur.palaceNames[u.idx])}），這叫「祿逢沖破，吉處藏凶」：表面有好處，背後藏著損失，得到的時候要守得住。</span>`); });
        const core = ["命宮", "財帛", "官祿"];
        if (core.includes(up.palaceNames[x.idx])) notes.push(`${LN}化忌落在${UN}的${PL(up.palaceNames[x.idx])}，這是${UT}的核心宮位，${T}這方面的壓力會直接影響整個${UN === "大限" ? "十年" : "年度"}的走勢。`);
      }
      if (x.hua === "祿" && ["命宮", "財帛", "官祿"].includes(up.palaceNames[x.idx])) notes.push(`<span class="gd">${LN}化祿落在${UN}的${PL(up.palaceNames[x.idx])}，${T}的好運能替${UT}的核心目標加分。</span>`);
    });
    const s1 = scorePalace(a, i, [{ name: "本命", hua: nh2, w: 1 }]).level;
    const s2 = scorePalace(a, up.index, layersFor(a, hz, level === "yearly" ? "decadal" : "yearly")).level;
    h += P(`本命這一宮${LEVEL_WORD[s1]}、${UN}整體${LEVEL_WORD[s2]}、${LN}本身${LEVEL_WORD[sc.level]}。${s2 === "good" && sc.level === "bad" ? `${UN}的底子好，${T}雖然不順，影響有限，撐過去就好。` : s2 === "bad" && sc.level === "good" ? `${UN}的底子較弱，${T}雖然順，好處會打折，宜見好就收。` : s2 === "bad" && sc.level === "bad" ? `${UN}和${LN}都不理想，${T}要格外保守，先求穩再求好。` : s2 === "good" && sc.level === "good" ? `${UN}和${LN}都好，${T}是可以放手一搏的時機。` : sc.level === "good" ? `${LN}本身運勢不錯，可以積極把握，但仍要量力而為。` : sc.level === "bad" ? `${LN}本身較不順，宜保守、多忍耐。` : `整體看來好壞參半，按部就班最穩當。`}`);
    if (notes.length) h += `<ul>${[...new Set(notes)].map(n => `<li>${n}</li>`).join("")}</ul>`;
  }
  h += triggerHtml(a, hz, level);
  h += stackHtml(a, hz, level);
  // 各領域
  h += H4("各方面運勢"); const usedS = new Set();
  h += `<div class="sumlist">` + focusDomains().map(d => {
    const j = cur.palaceNames.indexOf(d.key);
    const s = scorePalace(a, j, L, FS);
    const ms2 = a.palaces[j].majorStars.map(x => x.name).join("、") || "無主星";
    const huaHere = []; L.forEach(Ly => Ly.hua.forEach(x => { if (x.idx === j) huaHere.push(`${Ly.name}${x.star}化${x.hua}`); }));
    let t = `<div class="sumrow" data-pal="${j}"><div class="sumh">${dl(d.key, d.title)}　<span class="dim">${LN}${PL(d.key)}在本命${PL(a.palaces[j].name)}，${ms2}</span> ${badge(s.level)}</div><div>${uniqS(domainText(a, hz, level, j, d, s, FS), usedS)}</div>`;
    const ws = s.why.filter(w => !/星曜有力|力量較弱/.test(w));
    if (ws.length) t += `<div class="dim">依據：${ws.join("；")}。</div>`;
    L.forEach(Ly => { if (Ly.name === "本命") return; Ly.hua.forEach(x => { if (x.idx === j) t += `<div><b>${Ly.name}${x.star}化${x.hua}${Ly.name === LN ? "" : "（疊入）"}：</b>${SIHUA_PALACE[x.hua][d.key].replace(/^[^：]*：/, "").replace("{T}", T)}</div>`; }); });
    return t + `</div>`;
  }).join("") + `</div>`;
  h += `</details>`;
  // 逐年 / 逐月
  if (extra.timeline && extra.timeline.length) {
    h += H4(extra.timelineTitle);
    const sorted = [...extra.timeline].sort((x, y) => y.score - x.score);
    const nb = extra.timeline.length > 15 ? 4 : 2; const best = sorted.slice(0, nb).map(x => x.label), worst = sorted.slice(-nb).map(x => x.label);
    h += `<div class="sumlist">` + extra.timeline.map(x => `<div class="sumrow tl"${x.go ? ` data-go="${x.go}"` : ""}><div class="sumh">${x.label}　${badge(x.level)}${best.includes(x.label) ? ' <span class="gd">★較好</span>' : ""}${worst.includes(x.label) ? ' <span class="bd">▲要注意</span>' : ""}</div><div>${x.note}</div></div>`).join("") + `</div>`;
    h += P(`<span class="dim">${extra.timeline[0].go ? "點任一列可以直接跳到那個時間的詳細解說。" : "逐日重點只看當天的命宮與四化，當作安排事情的參考，不必每天在意。"}</span>`);
  }
  // 宜忌
  const goods = [], bads = [];
  focusDomains().forEach(d => { const j = cur.palaceNames.indexOf(d.key); const s = scorePalace(a, j, L, FS); if (s.level === "good") goods.push(domLabel(d.key, d.title, AGE)); if (s.level === "bad") bads.push(domLabel(d.key, d.title, AGE)); });
  h += H4(`${T}的建議`);
  h += P(`<b class="gd">可以多把握：</b>${goods.length ? goods.join("、") + "。這些方面運勢較順，適合主動出擊。" : "沒有特別突出的強項，穩紮穩打最重要。"}`);
  h += P(`<b class="bd">要多小心：</b>${bads.length ? bads.join("、") + "。這些方面阻力較大，宜保守、多忍耐，重大決定多想一次。" : "沒有特別明顯的弱項，維持正常步調即可。"}`);
  h += P(`<span class="dim">命理只是參考，運勢好時不驕傲、運勢差時不灰心，實際的結果還是看自己的選擇與努力。</span>`);
  return h;
}


// ===== 煞忌、祿星重疊 =====
const SHA_ADV = {"命宮":"自己的情緒與安全，不衝動、不熬夜","兄弟":"手足同事的相處與現金週轉，不借錢給人","夫妻":"感情與婚姻，多溝通、少冷戰","子女":"子女晚輩與投資，不貿然投資","財帛":"錢財，不作保、不借貸、不投機","疾厄":"身體健康，定期檢查、注意意外（以醫師診斷為準）","遷移":"出門在外、交通安全，避免冒險遠行","僕役":"朋友與部屬，防被拖累、合夥要謹慎","官祿":"工作事業，不要衝動換工作、與上司保持和氣","田宅":"家庭與房產，房屋買賣與修繕要謹慎","福德":"內心壓力與睡眠，多休息、找人談談","父母":"長輩健康與文書合約，簽約前看清楚"};
export function stackInfo(a, hz, level) {
  const cur = hz[level], L = layersFor(a, hz, level), FS = flowStarsFor(hz, level);
  const out = { sha: [], lu: [] };
  for (let j = 0; j < 12; j++) {
    const sha = [], lu = []; let flow = 0;
    minorsIn(a, j).forEach(n => { if (["擎羊", "陀羅", "火星", "鈴星", "地空", "地劫"].includes(n)) sha.push("本命" + n); if (n === "祿存") lu.push("本命祿存"); });
    FS.forEach(arr => (arr[j] || []).forEach(x => { if (x.type === "tough") { sha.push(x.name); flow++; } if (x.type === "lucun") { lu.push(x.name); } }));
    L.forEach(Ly => Ly.hua.forEach(x => { if (x.idx !== j) return; if (x.hua === "忌") { sha.push(`${Ly.name}${x.star}化忌`); if (Ly.name !== "本命") flow++; } if (x.hua === "祿") lu.push(`${Ly.name}${x.star}化祿`); }));
    L.forEach(Ly => Ly.hua.forEach(x => { if (x.idx === opp(j) && x.hua === "忌" && Ly.name !== "本命") { sha.push(`${Ly.name}化忌從對宮沖`); flow++; } }));
    const rn = cur.palaceNames[j];
    if (sha.length >= 3 && flow >= 1) out.sha.push({ j, rn, nat: a.palaces[j].name, items: sha, heavy: sha.length >= 4 });
    if (lu.length >= 2) out.lu.push({ j, rn, nat: a.palaces[j].name, items: lu, broken: sha.length >= 2 });
  }
  return out;
}
function stackHtml(a, hz, level) {
  const T = TWORD[level], LN = LEVEL_NAME[level];
  const st0 = stackInfo(a, hz, level); const st = { sha: st0.sha.filter(x => inFocus(x.rn)), lu: st0.lu.filter(x => inFocus(x.rn)) };
  let h = H4("煞忌與祿星重疊的宮位");
  if (!st.sha.length && !st.lu.length) return h + P(`${T}沒有明顯的多層煞忌或祿星重疊，起伏不會特別劇烈。`);
  st.sha.sort((x, y) => y.items.length - x.items.length).forEach((x, k) => {
    h += P(`<b class="bd">▲ ${LN}${PL(x.rn)}（本命${PL(x.nat)}）煞忌重疊 ${x.items.length} 層：</b>${x.items.join("、")}。${k === 0 ? "白話說：好幾層的壓力疊在同一個地方，" : ""}${x.heavy ? (k === 0 ? "力量成倍增加，是" + T + "最要小心的地方" : "壓力也很重") : topicOf(x.rn) + "方面" + T + "容易有波折"}。要注意：${ageFit(SHA_ADV[x.rn], AGE, x.rn, "bad").replace(/。$/, "")}。`);
  });
  st.lu.sort((x, y) => y.items.length - x.items.length).forEach(x => {
    h += P(`<b class="gd">★ ${LN}${PL(x.rn)}（本命${PL(x.nat)}）祿星重疊：</b>${x.items.join("、")}。${x.broken ? `不過這裡同時有煞忌，這叫「祿逢沖破」，好處會伴隨麻煩，拿到手要守得住。` : `${topicOf(x.rn)}方面${T}好處多、機會多，可以主動把握。`}`);
  });
  return h;
}
// 本命底子 × 運限觸發
function triggerHtml(a, hz, level) {
  const cur = hz[level], T = TWORD[level], LN = LEVEL_NAME[level];
  const nh = [{ name: "本命", hua: natalHua(a), w: 1 }];
  const rows = huaList(a, cur.mutagen).filter(x => x.idx >= 0 && inFocus(cur.palaceNames[x.idx])).map(x => {
    const nat = a.palaces[x.idx].name, rn = cur.palaceNames[x.idx];
    const base = scorePalace(a, x.idx, nh).level;
    const bw = { good: "本命這一宮底子好", mid: "本命這一宮底子中等", bad: "本命這一宮底子較弱" }[base];
    const M = {
      "祿": { good: `好上加好，${T}最能在這裡發揮、收穫。`, mid: `得到助力，${T}這方面有實際的好處。`, bad: `原本的弱項${T}得到補強，是改善它的好時機。` },
      "權": { good: `${T}能在這裡掌握主導權、做出成績。`, mid: `${T}這方面需要你主動扛起責任，做了就有成果。`, bad: `${T}會逼你面對這個弱項，壓力大，但能練出本事。` },
      "科": { good: `${T}這方面有好名聲、有人幫忙。`, mid: `${T}遇到困難容易有人指點，能平順化解。`, bad: `${T}有貴人或好方法幫你緩解這個弱點。` },
      "忌": { good: `底子撐得住，${T}雖有壓力也不至於太糟，但不要大意。`, mid: `${T}這方面會讓你在意、操心，宜保守。`, bad: `本來就是弱點，又被化忌觸發，是${T}最重要的功課，要特別小心。` }
    }[x.hua][base];
    return `<li><b>${x.star}化${x.hua} → ${LN}${PL(rn)}（本命${PL(nat)}）：</b>${bw}，${M}</li>`;
  });
  return H4(`本命底子 × ${T}的觸發`) + P(`看命要先看「底子」（本命），再看「觸發」（運限）。同樣是化忌，落在底子好的宮位只是小波折，落在底子弱的宮位才會真正出問題。`) + `<ul>${rows.join("")}</ul>`;
}


// 各方面運勢：依實際星曜、小星、流曜組句
const FLOW_TONE = { tough: "有阻力或競爭", soft: "有貴人或文書助力", lucun: "有實際的財祿", flower: "有喜事或人緣", tianma: "有奔波或變動", helper: "有化解困難的力量" };
function uniqS(t, set) { return t.split(/(?<=。)/).filter(x => { const k = x.replace(/<[^>]+>/g, "").trim(); if (k.length < 8) return true; if (set.has(k)) return false; set.add(k); return true; }).join(""); }
function domainText(a, hz, level, j, d, sc, FS) {
  const T = TWORD[level], p = a.palaces[j];
  const ms = p.majorStars.length ? p.majorStars : a.palaces[opp(j)].majorStars;
  const parts = [];
  if (ms.length) {
    const first = ms.map(x => spOf(x.name, d.key)[0]).filter(Boolean).join("");
    parts.push(`${p.majorStars.length ? "" : "這一宮空宮，借對宮來看。"}${ms.map(x => x.name).join("、")}${ms.length > 1 ? "同在" : "在"}${T}的${SHOW(d.key)}宮：${first || STARS[ms[0].name].palaces[d.key]}`);
    const bad = ms.filter(x => x.brightness === "陷" || x.brightness === "不").map(x => x.name);
    if (bad.length && p.majorStars.length) parts.push(`${bad.join("、")}落陷，好的一面打折，${T}要多費力。`);
  }
  const mn = minorsIn(a, j);
  const g = mn.filter(n => GOOD.includes(n) || n === "祿存"), b = mn.filter(n => BAD.includes(n));
  if (g.length) parts.push(`本命這裡有${g.join("、")}，${T}遇事有人幫、有方法。`);
  if (b.length) parts.push(`本命這裡有${b.join("、")}，${T}容易有${b.some(n => n === "地空" || n === "地劫") ? "落空或破財" : "衝突、拖延或急躁"}的情形。`);
  const fl = []; FS.forEach(arr => (arr[j] || []).forEach(x => fl.push(x)));
  const byType = {}; fl.forEach(x => (byType[x.type] = byType[x.type] || []).push(x.name));
  Object.entries(byType).forEach(([k, v]) => { if (FLOW_TONE[k]) parts.push(`${v.join("、")}進來，${T}${FLOW_TONE[k]}。`); });
  parts.push(d[sc.level]);
  return tone(fit(noAge(parts.join("")), d.key, sc.level), level);
}

export function shortNote(a, hz, level) {
  const cur = hz[level];
  const L = layersFor(a, hz, level), FS = flowStarsFor(hz, level);
  const s = scorePalace(a, cur.index, L, FS);
  const parts = [`命宮在本命${PL(a.palaces[cur.index].name)}`];
  huaList(a, cur.mutagen).forEach(x => { if (x.idx >= 0 && (x.hua === "祿" || x.hua === "忌")) parts.push(`${x.star}化${x.hua}入${SHOW(cur.palaceNames[x.idx])}`); });
  return { score: s.score, level: s.level, note: parts.join("，") + "。" };
}



// ===== 流時 =====
export function hourList(a, ds) {
  const NM = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"], TM = ["23–01", "01–03", "03–05", "05–07", "07–09", "09–11", "11–13", "13–15", "15–17", "17–19", "19–21", "21–23"];
  return NM.map((n, t) => {
    const hz = a.horoscope(ds, t); const hr = hz.hourly; if (!hr) return null;
    const L = [...layersFor(a, hz, "daily"), { name: "流時", hua: huaList(a, hr.mutagen), w: 1.2 }];
    const FS = flowStarsFor(hz, "daily"); if (hr.stars) FS.push(hr.stars);
    const sc = scorePalace(a, hr.index, L, FS);
    const ji = huaList(a, hr.mutagen).find(x => x.hua === "忌"), lu = huaList(a, hr.mutagen).find(x => x.hua === "祿");
    const nat = a.palaces[hr.index].name;
    return { n, tm: TM[t], level: sc.level, score: sc.score, text: `這個時辰的重心在「${topicOf(nat)}」。${lu && lu.idx >= 0 ? `化祿到${PL(a.palaces[lu.idx].name)}，${topicOf(a.palaces[lu.idx].name)}方面順利。` : ""}${ji && ji.idx >= 0 ? `化忌到${PL(a.palaces[ji.idx].name)}，${topicOf(a.palaces[ji.idx].name)}方面多留意。` : ""}` };
  }).filter(Boolean);
}

// ===== 一生總覽 =====
// 各年紀在順、不順的十年各該怎麼做
const GOOD_AT = {
  child: "成長和學習比較順，大人多鼓勵、讓孩子多嘗試。", teen: "讀書與培養專長比較順，適合用功打基礎。",
  young: "學習和工作機會比較多，適合打基礎、爭取歷練。", adult: "機會比較多，適合在工作上求發展；大筆花費和投資仍要量力而為。",
  mature: "事情比較順手，適合穩住工作、規劃退休；投資以保本為主。", elder: "身心和家庭比較平順，適合出遊、陪家人、做喜歡的事；錢財仍以穩妥為先。"
};
const BAD_AT = {
  child: "要多照顧身體與情緒，注意安全。", teen: "壓力較大，要注意作息、交友和安全。",
  young: "宜穩紮穩打，注意身體，金錢往來要小心。", adult: "宜穩健保守，先顧好身體、家庭和財務，不做太大的冒險。",
  mature: "宜保守，定期健康檢查，不借大錢、不作保。", elder: "先顧好身體，定期看診、小心跌倒；不投資高風險的東西、不借錢、不作保。"
};
export function lifeOverview(a, hzFor, by, curYear, gz) {
  const curAge = curYear - by + 1;
  const order = a.palaces.map((p, i) => ({ i, r: p.decadal.range })).sort((x, y) => x.r[0] - y.r[0]).filter(o => o.r[0] <= 85);
  const KEYS = [["官祿", "事業"], ["財帛", "財運"], ["夫妻", "感情"], ["疾厄", "健康"]];
  const rows = order.map(o => {
    const hz = hzFor(by + o.r[0], null), d = hz.decadal;
    const L = layersFor(a, hz, "decadal"), FS = flowStarsFor(hz, "decadal");
    const main = scorePalace(a, d.index, L, FS);
    const dom = focusOf(o.r[0]).slice(0, 4).map(k => [k, DLBL[k]]).map(([k, t]) => { const j = d.palaceNames.indexOf(k); return { k, t, ...scorePalace(a, j, L, FS) }; });
    const score = main.score * 0.5 + dom.reduce((s, x) => s + x.score, 0) / dom.length * 0.5;
    const hua = huaList(a, d.mutagen);
    const lu = hua.find(x => x.hua === "祿"), ji = hua.find(x => x.hua === "忌");
    const st = stackInfo(a, hz, "decadal");
    return { ...o, hz, score, level: levelOf(score), main, dom, lu, ji, st, cur: curAge >= o.r[0] && curAge <= o.r[1] };
  });
  let h = H("一生運勢總覽");
  h += P(`把每個十年大限的運勢放在一起看，就能知道人生哪一段比較順、哪一段要多留意。高的柱子代表那十年比較順，低的代表壓力較大。<span class="dim">點柱子或下面任一列，可以看那十年的完整解說。</span>`);
  const mx = Math.max(...rows.map(r => Math.abs(r.score)), 1.5);
  // 高低點只從「現在和以後」的大限挑，過去的不再建議
  let cand = rows.filter(r => r.r[1] >= curAge); if (!cand.length) cand = rows.slice(-1);
  const sorted = [...cand].sort((x, y) => y.score - x.score);
  const nBest = Math.min(2, Math.ceil(sorted.length / 2)), best = sorted.slice(0, nBest), worst = sorted.slice(nBest).slice(-2).reverse();
  rows.forEach(r => r.bar = best.includes(r) ? "good" : worst.includes(r) ? "bad" : "mid");
  h += `<div class="life">${rows.map(r => `<div class="lbar${r.cur ? " cur" : ""}" data-go="d:${r.i}"><div class="lcol"><div class="lfill lv-${r.bar}" style="height:${Math.round(18 + (r.score + mx) / (2 * mx) * 82)}%"></div></div><div class="lage">${r.r[0]}–${r.r[1]}</div>${r.cur ? '<div class="lnow">現在</div>' : ""}</div>`).join("")}</div>`;
  h += `<p class="dim" style="text-align:center">綠色：接下來較順的十年　紅色：接下來要守的十年　藍灰：其他</p>`;
  const span = r => `${r.r[0]}–${r.r[1]} 歲（${by + r.r[0] - 1}–${by + r.r[1] - 1} 年）${r.cur ? "，也就是現在" : ""}`;
  h += H4("接下來的高低起伏");
  h += best.map(r => P(`<b class="gd">較順的十年：</b>${span(r)}。${GOOD_AT[stageOf(r.r[0])]}`)).join("");
  h += worst.map(r => P(`<b class="bd">要守的十年：</b>${span(r)}。${BAD_AT[stageOf(r.r[0])]}`)).join("");
  h += H4("每個十年的重點");
  h += `<div class="sumlist">` + rows.map(r => {
    AGE = r.r[0];
    const nat = a.palaces[r.i].name;
    let t = `<div class="sumrow tl${r.cur ? " curdec" : ""}" data-go="d:${r.i}"><div class="sumh">${r.r[0]}–${r.r[1]} 歲（${by + r.r[0] - 1}–${by + r.r[1] - 1}）${r.cur ? ' <span class="gd">◀ 現在</span>' : ""}　${badge(r.level)}</div>`;
    t += `<div>大限命宮走到本命${PL(nat)}：${RUN_IN_NATAL[nat].split("。")[0].replace(/^運限命宮[^，]*，/, "")}。</div>`;
    t += `<div>${r.dom.map(x => `${domLabel(x.k, x.t, r.r[0])} ${badge(x.level)}`).join("　")}</div>`;
    if (r.lu && r.lu.idx >= 0) t += `<div><b class="gd">化祿</b>（${r.lu.star}）入大限${PL(r.hz.decadal.palaceNames[r.lu.idx])}：${topicOf(r.hz.decadal.palaceNames[r.lu.idx])}方面有好處。</div>`;
    if (r.ji && r.ji.idx >= 0) t += `<div><b class="bd">化忌</b>（${r.ji.star}）入大限${PL(r.hz.decadal.palaceNames[r.ji.idx])}：${topicOf(r.hz.decadal.palaceNames[r.ji.idx])}方面要多用心。</div>`;
    if (r.st.sha.length) t += `<div class="dim">煞忌重疊：${r.st.sha.map(x => PL(x.rn)).join("、")}。</div>`;
    return t + `</div>`;
  }).join("") + `</div>`;
  // 未來十年流年
  h += H4(`未來十年流年（${curYear}–${curYear + 9}）`);
  h += `<div class="sumlist">` + Array.from({ length: 10 }, (_, k) => curYear + k).map(y => {
    const hz = hzFor(y, null); const n = shortNote(a, hz, "yearly"); const st = stackInfo(a, hz, "yearly");
    const warn = st.sha.filter(x => x.heavy).map(x => PL(x.rn));
    const ts = taisui(a, hz.yearly.earthlyBranch), turn = a.palaces.some(p => p.decadal.range[0] === y - by + 1);
    return `<div class="sumrow tl" data-go="y:${y}"><div class="sumh">${y} ${gz(y)}年（${y - by + 1} 歲）　${badge(n.level)}${ts.length ? ` <span class="bd">${ts.map(x => x + "太歲").join("、")}</span>` : ""}${turn ? ' <span class="gd">換大限</span>' : ""}</div><div>${n.note}${warn.length ? `<span class="bd">　要小心：${warn.join("、")}。</span>` : ""}</div></div>`;
  }).join("") + `</div>`;
  AGE = CUR_AGE;
  h += P(`<span class="dim">柱子高低是依照大限命宮、事業、財運、感情、健康五個方面綜合評估，只是相對的參考；運勢好時不驕傲、運勢差時不灰心。</span>`);
  return h;
}

// 運限下點選某宮
export function runPalace(a, hz, level, i) {
  const cur = hz[level], LN = LEVEL_NAME[level], T = TWORD[level];
  const L = layersFor(a, hz, level), FS = flowStarsFor(hz, level);
  const runName = cur.palaceNames[i], p = a.palaces[i];
  let h = H(`${LN}${PL(runName)}（本命${PL(p.name)}，${p.earthlyBranch}）`);
  h += P(PALACE_DESC[runName]);
  const s = scorePalace(a, i, L, FS);
  const d = DOMAINS.find(x => x.key === runName);
  const ov = { good: `${T}整體偏順，機會比阻力多。`, mid: `${T}整體平穩，有好有壞。`, bad: `${T}整體壓力較大，宜守不宜攻。` };
  h += P(`${T}這一宮的評估：${badge(s.level)}　${d ? d[s.level] : runName === "命宮" ? ov[s.level] : ""}`);
  const ms = p.majorStars.length ? p.majorStars : a.palaces[opp(i)].majorStars;
  if (!p.majorStars.length) h += P("本宮無主星，借對宮星曜來看。");
  ms.forEach(x => h += P(`<b>${x.name}：</b>${runName === "命宮" ? STARS[x.name].flow : STARS[x.name].palaces[runName]}`));
  const hs = []; L.forEach(Ly => Ly.hua.forEach(x => { if (x.idx === i) hs.push({ ...x, from: Ly.name }); }));
  hs.forEach(x => h += P(`<b>${x.from}${x.star}化${x.hua}：</b>${sx(x.star, x.hua)}${sp(x.hua, runName, x.from === "本命" ? "一生" : T)}${spec(x.star, x.hua, runName)}`));
  const fsHere = []; FS.forEach(arr => (arr[i] || []).forEach(q => fsHere.push(q.name)));
  if (fsHere.length) h += `<ul>${fsHere.map(n => `<li>${n}：${(FLOW_STAR[n.slice(-1)] || "").replace(/^[^：]*：/, "")}</li>`).join("")}</ul>`;
  if (s.why.length) h += `<div class="dim">評估依據：${s.why.join("；")}。</div>`;
  h += `<hr>` + natalPalace(a, i);
  return h;
}
