// 排盤與論法設定
const KEY = "zw_settings_v1";
export const DEF = { school: "sanhe", yearDivide: "normal", horoscopeDivide: "normal", dayDivide: "forward", ageDivide: "normal" };
export function loadSet() { try { return { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) { return { ...DEF }; } }
export function saveSet(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
export function applySet(astro, s) {
  astro.config({ algorithm: s.school === "zhongzhou" ? "zhongzhou" : "default", yearDivide: s.yearDivide, horoscopeDivide: s.horoscopeDivide, dayDivide: s.dayDivide, ageDivide: s.ageDivide });
}
const OPTS = [
  ["school", "論法（門派）", [["sanhe", "三合派", "以星曜、格局、三方四正為主，最通行的論法。"], ["feixing", "飛星派", "以各宮天干的四化飛化為主，重視事情的因果與流向。"], ["zhongzhou", "中州派", "王亭之一系，安星法略有不同，特別重視星曜的喜忌。"]]],
  ["yearDivide", "出生年的分界", [["normal", "正月初一", "以農曆過年分年，民間最常用。"], ["exact", "立春", "以立春分年，八字常用；生在過年與立春之間的人會有差別。"]]],
  ["horoscopeDivide", "流年的分界", [["normal", "正月初一", "流年從農曆過年開始算。"], ["exact", "立春", "流年從立春開始算。"]]],
  ["dayDivide", "晚子時（23:00–24:00）", [["forward", "算隔天", "晚子時出生算下一天的子時，較多老師採用。"], ["current", "算當天", "晚子時出生仍算當天。"]]],
  ["ageDivide", "小限的分界", [["normal", "過年換歲", "依虛歲，過年就加一歲。"], ["birthday", "生日換歲", "過生日才換小限。"]]]
];
export function settingsHtml(s) {
  let h = `<div class="setp"><h3>設定</h3><p class="dim">改了設定，所有命盤會依新的方式重新排盤與解說。不確定就用預設值（每組的第一個）。</p>`;
  OPTS.forEach(([k, t, ops]) => {
    h += `<div class="setg"><div class="setk">${t}</div><div class="seto">${ops.map(([v, n, d]) => `<button class="setb ${s[k] === v ? "on" : ""}" data-setk="${k}" data-setv="${v}"><b>${n}</b><span>${d}</span></button>`).join("")}</div></div>`;
  });
  h += `<div class="setg"><div class="setk">關於準確度</div><p>本 App 的解說依傳統紫微斗數論法與《紫微斗數全書》等古書斷語。2026 年 12 月，我們用 Astro-Databank 上 9,012 位出生時間為 AA、A 級的人物，以及 4,561 件有年份的人生事件做了驗證：本命宮位判斷（婚姻、子女、財富、壽命）與流年判斷（結婚、離婚、喪親、升遷、疾病等）都和隨機差不多；改用真太陽時也一樣。所以請把解說當作傳統命理的觀點與自我反思的參考，不要當成確定會發生的預言。</p></div>`;
  return h + `</div>`;
}
