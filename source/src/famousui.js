// 名人命例：列表、命例說明、人生大事對照、同格局名人
import { FAMOUS } from "./famous.js";

export const REL = {
  AA: ["最可靠", "出生證明或官方出生紀錄"],
  A: ["可靠", "本人或家人親口所說"],
  B: ["尚可", "傳記或自傳記載"],
  C: ["僅供參考", "來源不明，坊間流傳"],
  DD: ["有爭議", "有多種說法互相矛盾"],
  R: ["資料庫收錄", "國際出生資料庫收錄，可靠等級未逐筆查證"],
  X: ["時辰不詳", "只有出生日期，沒有可靠的時辰"]
};
const CATS = ["全部", "台灣", "中國", "世界"];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const cache = new Map();
export function famousSig(e, build) {
  if (cache.has(e.id)) return cache.get(e.id);
  let r = null;
  try {
    const a = build({ ...e, hour: e.hour == null ? 6 : e.hour });
    const M = a.palaces.find(p => p.name === "命宮");
    let stars = M.majorStars.map(s => s.name);
    const empty = !stars.length;
    if (empty) stars = a.palaces[(a.palaces.indexOf(M) + 6) % 12].majorStars.map(s => s.name);
    r = { br: M.earthlyBranch, stars: stars.sort().join(""), label: (empty ? "空宮借" : "") + (stars.join("") || "—"), known: e.hour != null };
  } catch (er) { r = null; }
  cache.set(e.id, r);
  return r;
}

let filt = { cat: "全部", q: "", group: false };
export function renderFamousList(root, build) {
  const q = filt.q.trim();
  const list = FAMOUS.filter(e => (filt.cat === "全部" || e.cat === filt.cat) && (!q || (e.name + e.en + e.bio).includes(q)));
  let h = `<div class="fhead"><div class="fintro">收錄有公開出生資料的公眾人物，看看同樣的命盤格局，在真實人生裡怎麼走。每位都標出<b>出生時間的可靠程度</b>；外國出生的人以出生地當地時間排盤。</div>
  <div class="toolbar">${CATS.map(c => `<button class="chip fcat ${filt.cat === c ? "on" : ""}" data-cat="${c}">${c}</button>`).join("")}
  <input class="search fsearch" placeholder="搜尋名字" value="${esc(filt.q)}"><button class="chip fgroup ${filt.group ? "on" : ""}" data-grp="1">依命宮主星分組</button><span class="count">共 ${list.length} 位</span></div></div>
  <div class="flist">` + (filt.group ? groupSort(list, build) : list).map(e => {
    if (e.__h) return `<div class="fgh">${esc(e.__h)}</div>`;
    const s = famousSig(e, build); const r = REL[e.rel] || REL.C;
    const life = e.death ? `${e.y}–${e.death}` : `${e.y}–`;
    return `<div class="frow" data-fid="${e.id}"><div class="fn">${esc(e.name)}<span class="fen">${esc(e.en || "")}</span></div>
      <div class="fl">${life}　${e.cat}　${esc(e.role || "")}</div>
      <div class="fm">${s && s.known ? `命宮 ${s.br}：${s.label}` : `<span class="dim">時辰不詳</span>`}</div>
      <div><span class="rel rel-${e.rel}">${r[0]}</span></div>
      <div><button class="btn fgo" data-fid="${e.id}">看命盤 ›</button></div></div>`;
  }).join("") + `</div>`;
  root.innerHTML = h;
  const s = root.querySelector(".fsearch");
  s.oninput = () => { filt.q = s.value; renderFamousList(root, build); const s2 = root.querySelector(".fsearch"); s2.focus(); s2.setSelectionRange(s2.value.length, s2.value.length); };
}
export function famousFilterClick(t) { if (t.dataset.cat) { filt.cat = t.dataset.cat; return true; } if (t.dataset.grp) { filt.group = !filt.group; return true; } return false; }
function groupSort(list, build) {
  const g = new Map();
  list.forEach(e => { const s = famousSig(e, build); const k = s && s.known ? s.label.replace("空宮借", "") + (s.label.startsWith("空宮") ? "（空宮借星）" : "") : "時辰不詳"; if (!g.has(k)) g.set(k, []); g.get(k).push(e); });
  const keys = [...g.keys()].sort((a, b) => (a === "時辰不詳") - (b === "時辰不詳") || g.get(b).length - g.get(a).length || a.localeCompare(b, "zh-Hant"));
  const out = []; keys.forEach(k => { out.push({ __h: `命宮 ${k}（${g.get(k).length} 位）` }); g.get(k).forEach(e => out.push(e)); });
  return out;
}
export const getFamous = id => FAMOUS.find(e => e.id === id);

// 命例頁最上方：介紹、可靠度、人生大事
export function famousHeader(e, a, hzFor, gz, SHOW, hourPick) {
  const r = REL[e.rel] || REL.C;
  let h = `<div class="fbox"><div class="ftitle">${esc(e.name)}　<span class="fen">${esc(e.en || "")}</span></div>
  <p>${esc(e.bio)}</p>
  <p><b>出生資料：</b>${e.cal}${e.y} 年 ${e.m} 月 ${e.d} 日　${esc(e.timeNote || "")}　${esc(e.place || "")}</p>
  <p><b>時辰可靠度：</b><span class="rel rel-${e.rel}">${r[0]}</span>　${r[1]}。${esc(e.src || "")}</p>`;
  if (e.hour == null) {
    h += `<p class="bd">這位名人的出生時辰不詳，命宮位置無法確定。下面可以切換時辰看看各種可能，但只建議參考主星與四化，不要看宮位細節。</p>
    <div class="subnav">${"子丑寅卯辰巳午未申酉戌亥".split("").map((b, k) => `<button class="chip ${hourPick === k ? "on" : ""}" data-hp="${k}">${b}時</button>`).join("")}</div>`;
  }
  if (e.ev && e.ev.length) {
    h += `<h4>人生大事對照命盤</h4><p class="dim">每一件事都列出當年走的大限和流年，點一下可以直接看那一年的流年解說。</p><div class="sumlist">`;
    e.ev.forEach(([y, t]) => {
      let info = "";
      try {
        const z = hzFor(y, null);
        const age = y - a.rawDates.lunarDate.lunarYear + 1;
        const dp = a.palaces[z.decadal.index].name, yp = a.palaces[z.yearly.index].name;
        const lu = z.yearly.mutagen[0], ji = z.yearly.mutagen[3];
        const where = n => { const i = a.palaces.findIndex(p => p.majorStars.concat(p.minorStars).some(s => s.name === n)); return i >= 0 ? SHOW(z.yearly.palaceNames[i]) : "—"; };
        info = `虛歲 ${age}｜大限在本命${SHOW(dp)}｜流年命宮在本命${SHOW(yp)}｜${lu}化祿入流年${where(lu)}、${ji}化忌入流年${where(ji)}`;
      } catch (er) { info = ""; }
      h += `<div class="sumrow" data-go="y:${y}"><div class="sumh">${y} ${gz(y)}年　${esc(t)}</div><div class="dim">${info}</div></div>`;
    });
    h += `</div>`;
  }
  return h + `</div>`;
}

export function eventsInYear(e, y) { return (e.ev || []).filter(x => x[0] === y).map(x => x[1]); }

// 同格局名人
export function sameChart(a, build, selfId) {
  const M = a.palaces.find(p => p.name === "命宮");
  let stars = M.majorStars.map(s => s.name);
  if (!stars.length) stars = a.palaces[(a.palaces.indexOf(M) + 6) % 12].majorStars.map(s => s.name);
  const sig = stars.sort().join("");
  const exact = [], near = [];
  FAMOUS.forEach(e => {
    if (e.id === selfId || e.hour == null) return;
    const s = famousSig(e, build); if (!s) return;
    if (s.stars === sig) (s.br === M.earthlyBranch ? exact : near).push(e);
  });
  if (!exact.length && !near.length) return `<h4>同格局名人</h4><p class="dim">目前收錄的名人中，還沒有命宮主星和你相同的人。名人資料會持續增加。</p>`;
  const row = e => `<div class="sumrow" data-fid="${e.id}"><div class="sumh">${esc(e.name)}　<span class="dim">${e.y}${e.death ? "–" + e.death : ""}　${esc(e.role || "")}</span>　<span class="rel rel-${e.rel}">${(REL[e.rel] || REL.C)[0]}</span></div><div>${esc(e.bio)}</div></div>`;
  let h = `<h4>同格局名人</h4><p class="dim">命宮主星組合和這張命盤相同的名人。「完全相同」是連命宮位置都一樣；「主星相同」是星曜一樣、位置不同。點一下可以看他的命盤和一生大事。</p>`;
  if (exact.length) h += `<p><b>完全相同（命宮都在${M.earthlyBranch}）：</b></p><div class="sumlist">${exact.map(row).join("")}</div>`;
  if (near.length) h += `<p><b>主星相同：</b></p><div class="sumlist">${near.slice(0, 12).map(row).join("")}</div>`;
  return h;
}
export function clearFamCache() { cache.clear(); }
