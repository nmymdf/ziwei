// 準不準回饋：只存在本機
const KEY = "zw_feedback_v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
export function getFb(pid) { return load()[pid] || {}; }
export function setFbAll(pid, obj) { const o = load(); o[pid] = { ...(o[pid] || {}), ...obj }; save(o); }
export function setFb(pid, key, val) { const o = load(); o[pid] = o[pid] || {}; o[pid][key] = { ...(o[pid][key] || {}), ...val, t: new Date().toISOString().slice(0, 10) }; save(o); }
export function fbBar(pid, key, label, pred) {
  const f = getFb(pid)[key] || {};
  const b = (v, t) => `<button class="chip fbb ${f.v === v ? "on" : ""}" data-fb="${v}">${t}</button>`;
  return `<div class="fbbox" data-fbkey="${key}" data-fblabel="${label}" data-fbpred="${pred}"><b>這段解說準嗎？</b>${b("準", "準")}${b("部分", "部分準")}${b("不準", "不準")}<input class="fbnote" placeholder="補充實際發生的事（按 Enter 存）" value="${(f.note || "").replace(/"/g, "&quot;")}"></div>`;
}
export function fbStats(pid) {
  const L = Object.values(getFb(pid)).filter(x => x.v);
  if (!L.length) return "";
  const c = v => L.filter(x => x.v === v).length;
  const by = {}; L.forEach(x => { const k = x.level || "其他"; by[k] = by[k] || [0, 0]; by[k][1]++; if (x.v === "準") by[k][0]++; else if (x.v === "部分") by[k][0] += 0.5; });
  const rate = Math.round((c("準") + c("部分") * 0.5) / L.length * 100);
  const NAME = { decadal: "大限", yearly: "流年", monthly: "流月", daily: "流日" };
  let h = `<h4>你的回饋統計</h4><p>已回饋 ${L.length} 筆：準 ${c("準")}、部分準 ${c("部分")}、不準 ${c("不準")}，整體符合度約 <b>${rate}%</b>。</p>`;
  h += `<p>${Object.entries(by).map(([k, [g, n]]) => `${NAME[k] || k} ${Math.round(g / n * 100)}%（${n} 筆）`).join("　")}</p>`;
  const notes = L.filter(x => x.note).slice(-5);
  if (notes.length) h += `<ul>${notes.map(x => `<li>${x.label || ""}（${x.v}）：${x.note}</li>`).join("")}</ul>`;
  h += `<p class="dim">回饋只存在這台裝置，匯出備份時會一起帶走。累積越多，越能看出哪一類判斷對你比較準。</p>`;
  return h;
}
