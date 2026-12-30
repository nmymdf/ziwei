// 飛星派：宮宮互飛、自化、四化象義（白話自寫）
import { STEM_HUA, findStar, TOPIC } from "./analyze.js";
import { SHOW } from "./palaces.js";
const HUA = ["祿", "權", "科", "忌"];
const PL = n => n === "命宮" ? "命宮" : SHOW(n) + "宮";
const opp = i => (i + 6) % 12;
const WHO = { "命宮": "你自己", "兄弟": "手足同事", "夫妻": "配偶與感情", "子女": "子女晚輩", "財帛": "你的錢財", "疾厄": "你的身體", "遷移": "出外的環境", "僕役": "朋友部屬", "官祿": "你的工作", "田宅": "家庭房產", "福德": "你的心思與興趣", "父母": "長輩上司" };
const LU_TO = { "命宮": "最後好處落在自己身上，你是受益的人", "兄弟": "好處分給手足同事，也可能用在現金週轉上", "夫妻": "好處流向感情與配偶，對另一半特別好", "子女": "好處用在子女晚輩或投資合夥上", "財帛": "能轉成實際的收入", "疾厄": "身體得到滋養，也代表做這件事讓你身心舒服", "遷移": "好處在外面，出外、往外發展才拿得到", "僕役": "好處給了朋友部屬，人緣好但也容易被分走", "官祿": "能轉成事業上的機會", "田宅": "好處存進家裡，容易置產、顧家", "福德": "帶來心靈上的滿足與享受", "父母": "好處來自或流向長輩上司，也利文書" };
const JI_TO = { "命宮": "最後壓力回到自己身上，自己最在意也最辛苦", "兄弟": "容易牽動手足關係或現金週轉", "夫妻": "最放不下感情，容易為另一半操心或欠感情債", "子女": "為子女晚輩或投資操心", "財帛": "容易因此花錢、破財或為錢煩惱", "疾厄": "容易累出病來，要照顧身體", "遷移": "出外容易不順，或是變動、奔波", "僕役": "容易被朋友部屬拖累", "官祿": "工作上壓力大、放不下", "田宅": "牽動家庭與房產，容易為家付出或有房產麻煩", "福德": "心裡放不下，容易煩惱失眠", "父母": "與長輩上司有心結，文書合約要小心" };
const QUAN_TO = "會想在這方面掌控、出力，做得多也管得多";
const KE_TO = "會在這方面帶來名聲、貴人或好的解決方法";
export const flyOf = (a, i) => STEM_HUA[a.palaces[i].heavenlyStem].map((star, k) => ({ hua: HUA[k], star, idx: findStar(a, star) }));
function meaning(a, i, f) {
  const from = a.palaces[i].name, to = f.idx >= 0 ? a.palaces[f.idx].name : null;
  if (!to) return `${f.star}不在盤上主要宮位，這一化較弱。`;
  if (f.idx === i) return { "祿": "自化祿：好處來得快去得快，容易大方散出去，留不太住。", "權": "自化權：自己想做主，但常常虎頭蛇尾、力道不持久。", "科": "自化科：表面好看、有好名聲，但實際的幫助有限。", "忌": "自化忌：煩惱來得快也去得快，自己會消化；但這方面容易反覆、緣分較薄。" }[f.hua];
  const W = WHO[from], T = TOPIC[to];
  if (f.hua === "祿") return `${W}會把好處和緣分帶到「${T}」：${LU_TO[to]}。`;
  if (f.hua === "忌") return `${W}最在意、最放不下的是「${T}」：${JI_TO[to]}。${f.idx === opp(i) ? "而且這是對宮，化忌回沖本宮，這方面的事容易反覆、自己跟自己過不去。" : ""}`;
  if (f.hua === "權") return `${W}會在「${T}」方面想掌控、出力，做得多也管得多。`;
  return `${W}會為「${T}」帶來名聲、貴人或好的解決方法。`;
}
export function flyPage(a, sel) {
  let h = `<h3>飛星：十二宮四化互飛</h3><p>飛星派用每一宮的天干，看這一宮的「心思與資源」會飛到哪裡：化祿是好處給了誰、化權是想管什麼、化科是名聲與助力、化忌是最在意與虧欠的地方。<span class="dim">點任一列看白話解說。</span></p>`;
  h += `<table class="flyt"><thead><tr><th>宮位</th><th>干</th><th class="gd">化祿 →</th><th>化權 →</th><th>化科 →</th><th class="bd">化忌 →</th></tr></thead><tbody>`;
  const order = ["命宮", "兄弟", "夫妻", "子女", "財帛", "疾厄", "遷移", "僕役", "官祿", "田宅", "福德", "父母"];
  order.forEach(n => {
    const i = a.palaces.findIndex(p => p.name === n); const fl = flyOf(a, i);
    h += `<tr class="${sel === i ? "on" : ""}" data-fly="${i}"><td><b>${PL(n)}</b></td><td>${a.palaces[i].heavenlyStem}</td>${fl.map(f => `<td>${f.idx < 0 ? "—" : f.idx === i ? `<span class="${f.hua === "忌" ? "bd" : "gd"}">自化</span>` : PL(a.palaces[f.idx].name)}<br><small class="dim">${f.star}</small></td>`).join("")}</tr>`;
  });
  h += `</tbody></table>`;
  const i = sel != null ? sel : a.palaces.findIndex(p => p.name === "命宮");
  const n = a.palaces[i].name;
  h += `<h4>${PL(n)}（${a.palaces[i].heavenlyStem}干）飛出去的四化</h4><ul>${flyOf(a, i).map(f => `<li><b class="${f.hua === "忌" ? "bd" : f.hua === "祿" ? "gd" : ""}">${f.star}化${f.hua}${f.idx >= 0 && f.idx !== i ? " → " + PL(a.palaces[f.idx].name) : ""}：</b>${meaning(a, i, f)}</li>`).join("")}</ul>`;
  // 飛入
  const inn = [];
  a.palaces.forEach((p, j) => { if (j === i) return; flyOf(a, j).forEach(f => { if (f.idx === i) inn.push({ j, ...f }); }); });
  if (inn.length) h += `<h4>從其他宮飛進${PL(n)}的四化</h4><ul>${inn.map(x => `<li><b class="${x.hua === "忌" ? "bd" : x.hua === "祿" ? "gd" : ""}">${PL(a.palaces[x.j].name)}的${x.star}化${x.hua}飛入：</b>${x.hua === "祿" ? `${WHO[a.palaces[x.j].name]}會帶給${TOPIC[n] || "你"}好處。` : x.hua === "忌" ? `${WHO[a.palaces[x.j].name]}的事情會讓${TOPIC[n] || "你"}有壓力。` : x.hua === "權" ? `${WHO[a.palaces[x.j].name]}會想介入、主導${TOPIC[n] || "這方面"}。` : `${WHO[a.palaces[x.j].name]}會為${TOPIC[n] || "這方面"}帶來助力。`}${x.j === opp(i) ? "（對宮飛入，力量直接。）" : ""}</li>`).join("")}</ul>`;
  // 全盤重點
  const selfH = [], jiIn = {};
  a.palaces.forEach((p, j) => flyOf(a, j).forEach(f => { if (f.idx === j) selfH.push(`${PL(p.name)}自化${f.hua}`); if (f.hua === "忌" && f.idx >= 0 && f.idx !== j) (jiIn[f.idx] = jiIn[f.idx] || []).push(j); }));
  const hot = Object.entries(jiIn).filter(([k, v]) => v.length >= 2).sort((x, y) => y[1].length - x[1].length);
  h += `<h4>全盤重點</h4>`;
  if (hot.length) h += `<p><b class="bd">化忌匯集的地方：</b>${hot.map(([k, v]) => `${PL(a.palaces[k].name)}（${v.map(j => PL(a.palaces[j].name)).join("、")}的化忌都飛進來）`).join("；")}。白話說：很多事情的煩惱最後都匯到這裡，是你一生最容易操心的地方。</p>`;
  if (selfH.length) h += `<p><b>自化的宮位：</b>${selfH.join("、")}。自化代表這方面「來得快、去得快」，化祿自化留不住好處，化忌自化煩惱能自己消化。</p>`;
  const M = a.palaces.findIndex(p => p.name === "命宮"), mj = flyOf(a, M).find(f => f.hua === "忌");
  if (mj && mj.idx >= 0) h += `<p><b>命宮化忌入${mj.idx === M ? "命宮（自化）" : PL(a.palaces[mj.idx].name)}：</b>這是飛星派最看重的一條線，代表你這輩子最執著的地方——${mj.idx === M ? "你對自己要求高，煩惱多半自己消化" : TOPIC[a.palaces[mj.idx].name]}。</p>`;
  return h;
}
