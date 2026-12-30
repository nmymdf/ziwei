// 人生狀況（婚姻、子女、父母）：命盤看不出來，由使用者補填，解說依此調整
const KEY = "zw_life_v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
export function getLife(pid) { return (pid && load()[pid]) || {}; }
export function setLife(pid, k, v) { const o = load(); o[pid] = o[pid] || {}; if (o[pid][k] === v) delete o[pid][k]; else o[pid][k] = v; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
export function setLifeAll(pid, obj) { const o = load(); o[pid] = { ...(o[pid] || {}), ...obj }; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
const OPTS = [["marital", "婚姻", ["未婚", "已婚", "離婚", "喪偶"]], ["kids", "子女", ["有", "沒有"]], ["parents", "父母", ["都健在", "一方過世", "都過世"]]];
export function lifeBar(pid) {
  const L = getLife(pid);
  return `<div class="lifebar"><b>人生狀況</b><span class="dim">（選填，解說會更貼近實際；再按一次可取消）</span>${OPTS.map(([k, t, vs]) => `<span class="lg"><span class="lk">${t}</span>${vs.map(v => `<button class="chip ${L[k] === v ? "on" : ""}" data-lk="${k}" data-lv="${v}">${v}</button>`).join("")}</span>`).join("")}</div>`;
}
// 依人生狀況改寫句子
const DROP = { "未婚": /離婚|婚後|再婚|老伴|婚姻破裂|夫妻恩愛|夫妻吵架|夫妻爭吵/, "離婚": /夫妻恩愛|婚後地位|老伴/, "喪偶": /離婚|婚後|老伴|配偶|夫妻|丈夫|妻子|婚姻/ };
export function lifeFit(text, key, L) {
  if (!text || !L) return text;
  let t = text;
  if (key === "夫妻" && L.marital) {
    const d = DROP[L.marital];
    t = t.split(/(?<=[。；！])/).map(s => s.split(/(?<=，)/).filter(c => !(d && d.test(c))).join("")).join("");
    if (L.marital === "未婚") t = t.replace(/配偶/g, "未來的伴侶").replace(/夫妻/g, "兩人").replace(/婚姻/g, "感情").replace(/丈夫|妻子/g, "伴侶");
    if (L.marital === "離婚") t = t.replace(/配偶/g, "感情對象").replace(/夫妻/g, "兩人").replace(/婚姻/g, "感情").replace(/丈夫|妻子/g, "伴侶");
    if (!t.replace(/[。，；\s]/g, "")) t = L.marital === "喪偶" ? "感情上多是對過去的懷念；若有新的緣分，也不必拒絕。" : "感情方面平順看待即可。";
  }
  if (key === "子女" && L.kids === "沒有") {
    t = t.split(/(?<=[。；！])/).map(s => s.split(/(?<=，)/).filter(c => !/孝順|叛逆|管教|養育|添丁|兒孫|孫/.test(c)).join("")).join("").replace(/子女晚輩|子女與晚輩/g, "晚輩").replace(/子女/g, "晚輩").replace(/兒女/g, "晚輩").replace(/晚輩晚輩/g, "晚輩");
    if (!t.replace(/[。，；\s]/g, "")) t = "這一宮看晚輩、學生、部屬或寵物，也代表投資與合夥。";
  }
  if (key === "父母" && L.parents === "都過世") {
    t = t.split(/(?<=[。；！])/).map(s => s.split(/(?<=，)/).filter(c => !/健康|身體|照顧|長壽|陪伴|聚少離多|代溝|管教|嚴格/.test(c)).join("")).join("").replace(/父母/g, "長輩").replace(/父親|母親/g, "長輩");
    if (!t.replace(/[。，；\s]/g, "")) t = "這一宮看上司、長輩貴人與文書合約。";
  }
  return t.replace(/，。/g, "。").replace(/^，/, "");
}
export const LIFE_LABEL = L => ({ "夫妻": L.marital === "未婚" ? "感情" : L.marital === "喪偶" ? "感情生活" : null, "子女": L.kids === "沒有" ? "晚輩" : null, "父母": L.parents === "都過世" ? "長輩上司" : null });

// 不讓人填資料：依年齡推算最可能的狀況
export function autoLife(age) {
  if (age == null) return {};
  const L = {};
  if (age < 25) L.marital = "未婚";
  if (age < 28) L.kids = "沒有";
  if (age >= 70) L.parents = "都過世";
  return L;
}
