import { getFb, setFbAll } from "./feedback.js";
// 名冊：Excel 式輸入表格（v1.1）
import { LunarYear, LunarMonth } from "lunar-typescript";
import { solar2lunar, lunar2solar } from "lunar-lite";

export const HOURS = ["早子時 00:00–00:59","丑時 01:00–02:59","寅時 03:00–04:59","卯時 05:00–06:59","辰時 07:00–08:59","巳時 09:00–10:59","午時 11:00–12:59","未時 13:00–14:59","申時 15:00–16:59","酉時 17:00–18:59","戌時 19:00–20:59","亥時 21:00–22:59","晚子時 23:00–23:59"];
const COLS = [
  { k: "name", t: "姓名", type: "text", w: 150, ph: "輸入姓名" },
  { k: "gender", t: "性別", type: "sel", opts: ["男", "女"], w: 76, ph: "男/女" },
  { k: "cal", t: "曆法", type: "sel", opts: ["國曆", "農曆"], w: 90, ph: "國曆" },
  { k: "y", t: "出生年", type: "num", w: 92, ph: "例 1960" },
  { k: "m", t: "月", type: "num", w: 58, ph: "例 5" },
  { k: "d", t: "日", type: "num", w: 58, ph: "例 12" },
  { k: "leap", t: "閏月", type: "sel", opts: ["否", "是"], w: 72, ph: "否" },
  { k: "hour", t: "出生時辰", type: "sel", opts: HOURS, w: 196, ph: "例 08:30 或 辰" },
  { k: "conv", t: "換算", type: "ro", w: 220 },
  { k: "note", t: "備註", type: "text", w: 120, ph: "" }
];
const EDIT = COLS.map((c, i) => i).filter(i => COLS[i].type !== "ro");
const KEY = "zw_people_v1";
const MAX_SHOW = 300;
let addedAt = 0;
const CN = "〇一二三四五六七八九";
const LM = ["正","二","三","四","五","六","七","八","九","十","十一","十二"];
const LD = d => d <= 10 ? "初" + "一二三四五六七八九十"[d - 1] : d < 20 ? "十" + "一二三四五六七八九"[d - 11] : d === 20 ? "二十" : d < 30 ? "廿" + "一二三四五六七八九"[d - 21] : "三十";

export function loadLocal() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
function persistLocal(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }
const blank = () => ({ id: null, name: "", gender: "", cal: "國曆", y: "", m: "", d: "", leap: "否", hour: "", note: "" });
const isEmpty = r => !r.name && !r.gender && !r.y && !r.m && !r.d && (r.hour === "" || r.hour == null) && !r.note;
const escA = s => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// 下拉欄位：把打的字轉成選項
function matchSel(c, text) {
  const t = String(text).trim();
  if (c.k === "hour") {
    if (t === "") return "";
    const m = t.match(/^(\d{1,2})(?:[:：點時](\d{0,2})分?)?$/);
    if (m) { const h = +m[1]; if (h > 23) return null; return h === 0 ? 0 : h === 23 ? 12 : Math.floor((h + 1) / 2); }
    if (t.includes("晚子")) return 12;
    if (t.includes("早子") || t === "子" || t === "子時") return 0;
    const br = "子丑寅卯辰巳午未申酉戌亥";
    const b = br.indexOf(t[0]); if (t.length <= 2 && b >= 0) return b === 0 ? 0 : b;
    const idx = HOURS.findIndex(o => o === t || o.startsWith(t)); return idx >= 0 ? idx : null;
  }
  if (c.k === "gender") { if (/男|m/i.test(t)) return "男"; if (/女|f/i.test(t)) return "女"; return t === "" ? "" : null; }
  if (c.k === "cal") { if (/國|陽|新|西/.test(t)) return "國曆"; if (/農|陰|舊/.test(t)) return "農曆"; return t === "" ? "國曆" : null; }
  if (c.k === "leap") { if (/是|閏|y|1/i.test(t)) return "是"; if (t === "" || /否|不|n|0/i.test(t)) return "否"; return null; }
  return t;
}
function filterOpts(c, text) {
  const t = String(text).trim();
  const all = c.opts.map((o, i) => ({ o, i }));
  if (!t) return all;
  const v = matchSel(c, t);
  if (v !== null && v !== "") { const i = c.k === "hour" ? v : c.opts.indexOf(v); const f = all.filter(x => x.i === i); if (f.length) return f; }
  return all.filter(x => x.o.includes(t));
}

export function convText(r) {
  try {
    const y = +r.y, m = +r.m, d = +r.d;
    if (r.cal === "國曆") { const l = solar2lunar(`${y}-${m}-${d}`); return `農曆 ${String(l.lunarYear).split("").map(x => CN[x]).join("")}年${l.isLeap ? "閏" : ""}${LM[l.lunarMonth - 1]}月${LD(l.lunarDay)}`; }
    const s = lunar2solar(`${y}-${m}-${d}`, r.leap === "是"); return `國曆 ${s.solarYear}年${s.solarMonth}月${s.solarDay}日`;
  } catch (e) { return ""; }
}

export function validate(r, full) {
  const e = {};
  if (full) ["name", "gender", "y", "m", "d", "hour"].forEach(k => { if (r[k] === "" || r[k] == null) e[k] = "必填"; });
  if (r.gender && !["男", "女"].includes(r.gender)) e.gender = "請選 男 或 女";
  if (!["國曆", "農曆"].includes(r.cal)) e.cal = "請選 國曆 或 農曆";
  if (!["是", "否"].includes(r.leap)) e.leap = "請選 是 或 否";
  if (r.hour !== "" && r.hour != null && !(Number.isInteger(r.hour) && r.hour >= 0 && r.hour <= 12)) e.hour = "請選時辰，或打出生時間如 08:30";
  const y = +r.y, m = +r.m, d = +r.d;
  if (r.y !== "" && (!/^\d{4}$/.test(r.y) || y < 1900 || y > 2100)) e.y = "年份請填 1900–2100 的西元年";
  if (r.m !== "" && (!/^\d{1,2}$/.test(r.m) || m < 1 || m > 12)) e.m = "月請填 1–12";
  if (r.d !== "" && (!/^\d{1,2}$/.test(r.d) || d < 1 || d > 31)) e.d = "日請填 1–31";
  if (!e.y && !e.m && !e.d && !e.cal && r.y && r.m && r.d) {
    if (r.cal === "國曆") {
      const dt = new Date(y, m - 1, d);
      if (dt.getMonth() !== m - 1) e.d = `國曆 ${y} 年 ${m} 月沒有 ${d} 日`;
      if (r.leap === "是") e.leap = "國曆沒有閏月，請選 否";
    } else {
      try {
        if (r.leap === "是" && LunarYear.fromYear(y).getLeapMonth() !== m) e.leap = `農曆 ${y} 年沒有閏 ${m} 月`;
        else { const mm = LunarMonth.fromYm(y, r.leap === "是" ? -m : m); if (!mm || d > mm.getDayCount()) e.d = `農曆這個月只有 ${mm ? mm.getDayCount() : 29} 天`; }
      } catch (er) { e.d = "日期不正確"; }
    }
  }
  return e;
}

export function createRoster(root, { onOpen, exporter }) {
  let people = loadLocal().map(p => ({ ...p, _saved: { ...p } }));
  let draft = blank();
  let query = "";
  let sel = null;            // {r, c}：r 為畫面上的列，c 為 COLS 索引
  let editing = false, listOpen = false, hi = 0, editVal = "", typed = false;
  const errs = new Map();
  const checked = new Set();
  let confirmDel = false;

  const visible = () => {
    const q = query.trim();
    const list = q ? people.filter(p => (p.name + " " + (p.note || "")).includes(q)) : people;
    return { rows: [...list.slice(0, MAX_SHOW), draft], total: list.length };
  };
  const rowAt = ri => visible().rows[ri];
  const clean = p => { const { _saved, ...r } = p; return r; };
  function save() { persistLocal(people.map(p => p._saved).filter(Boolean)); }
  function toast(t) { const el = root.querySelector(".toast"); if (el) { el.textContent = t; el.classList.add("show"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2600); } }

  function display(r, c) {
    if (c.k === "conv") return Object.keys(validate(r, true)).length ? "" : convText(r);
    const v = r[c.k];
    if (c.k === "hour") return v === "" || v == null ? "" : Number.isInteger(v) ? HOURS[v] : String(v);
    return v == null ? "" : String(v);
  }

  function listHtml(c) {
    const f = filterOpts(c, typed ? editVal : "");
    if (hi >= f.length) hi = f.length - 1; if (hi < 0) hi = 0;
    if (!f.length) return `<div class="nomatch">沒有符合的選項，請重新輸入</div>`;
    return f.map((x, k) => `<div class="opt${k === hi ? " hi" : ""}" data-oi="${x.i}">${x.o}</div>`).join("");
  }
  function updateList() {
    const td = root.querySelector("td.on"); if (!td) return;
    let l = td.querySelector(".list");
    if (!listOpen) { if (l) l.remove(); return; }
    if (!l) { l = document.createElement("div"); l.className = "list"; td.appendChild(l); }
    l.innerHTML = listHtml(COLS[sel.c]);
    const h = l.querySelector(".hi"); if (h) h.scrollIntoView({ block: "nearest" });
  }

  function render() {
    const { rows, total } = visible();
    const n = checked.size;
    const W = 76 + COLS.reduce((t, c) => t + c.w, 0) + 96;
    let h = `<div class="toolbar">
      <input class="search" placeholder="搜尋姓名或備註" value="${escA(query)}">
      <span class="count">共 ${people.length} 人${query ? `，找到 ${total} 人` : ""}${total > MAX_SHOW ? `（只顯示前 ${MAX_SHOW} 筆，請用搜尋）` : ""}</span>
      <span class="sp"></span>
      <button class="btn del">刪除勾選${n ? `（${n}）` : ""}</button>
      <button class="btn exp">匯出備份</button>
      <button class="btn imp">匯入備份</button>
      <input type="file" class="impf" accept=".json" hidden>
    </div>`;
    if (confirmDel) h += `<div class="confirm">確定要刪除勾選的 ${n} 筆資料嗎？刪除後無法復原。　<button class="btn danger yes">確定刪除</button>　<button class="btn no">取消</button></div>`;
    h += `<div class="gridwrap"><table class="grid" style="width:${W}px"><colgroup><col style="width:76px">${COLS.map(c => `<col style="width:${c.w}px">`).join("")}<col style="width:96px"></colgroup>
      <thead><tr><th><input type="checkbox" class="ckall" title="全選"></th>${COLS.map(c => `<th>${c.t}</th>`).join("")}<th></th></tr></thead><tbody>`;
    rows.forEach((r, ri) => {
      const er = errs.get(r) || {};
      const isDraft = r === draft;
      h += `<tr class="${isDraft ? "draft" : ""} ${r.cal === "農曆" ? "lunar" : ""}">`;
      h += `<td class="ck">${isDraft ? '<span class="plus">＋</span>' : `${r._saved ? `<span class="drag" data-id="${r.id}" title="按住拖曳調整順序">⠿</span>` : ""}<input type="checkbox" class="ckr" data-id="${r.id}" ${checked.has(r.id) ? "checked" : ""}>`}</td>`;
      COLS.forEach((c, ci) => {
        const on = sel && sel.r === ri && sel.c === ci;
        const cls = ["cell", c.type === "num" ? "num" : "", c.type === "ro" ? "ro" : "", on ? "on" : "", er[c.k] ? "err" : ""].join(" ");
        let inner;
        if (on && editing) {
          inner = `<input class="ed" value="${escA(editVal)}" ${c.type === "sel" && c.k !== "hour" && window.matchMedia && matchMedia("(pointer:coarse)").matches ? 'inputmode="none"' : ""} ${c.type === "num" ? 'inputmode="numeric"' : ""} placeholder="${escA(c.ph)}" autocomplete="off">`;
          if (c.type === "sel") inner = `<div class="selwrap">${inner}<span class="arrow" title="打開選單">▼</span></div>` + (listOpen ? `<div class="list">${listHtml(c)}</div>` : "");
        } else {
          const v = display(r, c);
          inner = v ? escA(v) : (isDraft && c.ph ? `<span class="ph">${escA(c.ph)}</span>` : "");
        }
        h += `<td class="${cls}" data-r="${ri}" data-c="${ci}" data-l="${c.t}" title="${escA(er[c.k] || "")}">${inner}</td>`;
      });
      h += `<td class="act">${isDraft || !r._saved ? "" : `<button class="btn go" data-id="${r.id}">看盤 ›</button>`}</td>${isDraft ? '<td class="savedraft"><button class="btn sv">✓ 填好了，存檔</button></td>' : ""}</tr>`;
    });
    h += `</tbody></table></div>`;
    const errList = []; rows.forEach(r => { const e = errs.get(r); if (e) Object.entries(e).forEach(([k, v]) => errList.push(`${r.name || "新增列"}：${COLS.find(c => c.k === k).t} ${v}`)); });
    if (errList.length) h += `<div class="errbox">${errList.slice(0, 6).map(escA).join("<br>")}</div>`;
    h += `<div class="hint"><span class="mhint">點格子就能填寫或修改；按住左邊的 ⠿ 可以拖曳調整順序。名冊只存在這支手機裡，記得偶爾按「匯出備份」。</span><span class="phint">輸入方式：點一下格子或按 Tab 開始輸入；性別、曆法、閏月、時辰可以直接打字（例如打「男」「農」「辰」或「08:30」），也可以再點一下或按 ↓ 打開選單；Enter 確定並跳到下一格。<br>曆法：生日是國曆就選「國曆」，是農曆就選「農曆」，系統會自動換算，顯示在「換算」欄。最下面「＋」那一列是新增列，填完自動存在這台電腦；有錯誤的格子會標紅，不會儲存。</span></div><div class="toast"><br>調整順序：按住每一列最左邊的 ⠿ 拖到想要的位置放開；先勾選好幾個人再拖，可以一起移動。</div>`;
    root.innerHTML = h;
    const ed = root.querySelector("input.ed");
    if (ed) { ed.focus({ preventScroll: false }); try { ed.select(); } catch (e) {} ed.closest("td").scrollIntoView({ block: "nearest", inline: "nearest" }); }
    const s = root.querySelector(".search");
    s.oninput = () => { query = s.value; editing = false; sel = null; render(); const s2 = root.querySelector(".search"); s2.focus(); s2.setSelectionRange(s2.value.length, s2.value.length); };
  }

  function startEdit(ri, ci) {
    sel = { r: ri, c: ci }; editing = true; listOpen = false; typed = false;
    const r = rowAt(ri), c = COLS[ci];
    editVal = display(r, c);
    if (c.type === "sel") { const cur = r[c.k]; hi = c.k === "hour" ? (Number.isInteger(cur) ? cur : 0) : Math.max(0, c.opts.indexOf(cur)); }
  }
  // 把正在輸入的值寫回資料
  function applyEdit() {
    if (!sel || !editing) return null;
    const r = rowAt(sel.r), c = COLS[sel.c];
    if (!r) return null;
    if (c.type === "sel") {
      if (typed) { const v = matchSel(c, editVal); r[c.k] = v === null ? String(editVal).trim() : v; }
    } else if (c.type === "num") {
      let v = String(editVal).trim().replace(/[０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 65248));
      const full = c.k === "y" && v.match(/^(\d{4})[\/\-.年 ](\d{1,2})[\/\-.月 ](\d{1,2})日?$/);
      const eight = c.k === "y" && v.match(/^(\d{4})(\d{2})(\d{2})$/);
      const g = full || eight;
      if (g) { r.y = g[1]; r.m = String(+g[2]); r.d = String(+g[3]); }
      else r[c.k] = v;
    } else r[c.k] = String(editVal);
    editing = false; listOpen = false;
    return afterChange(r, false);
  }
  function afterChange(r, leaving) {
    if (r === draft) {
      if (isEmpty(r)) { errs.delete(r); return; }
      const full = validate(r, true);
      if (!Object.keys(full).length) {
        r.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        r._saved = clean(r); people.push(r); draft = blank(); errs.delete(r); save(); toast(`已儲存：${r.name}`); addedAt = Date.now();
        return "added";
      }
      const part = validate(r, leaving);
      if (Object.keys(part).length) errs.set(r, part); else errs.delete(r);
    } else {
      const e = validate(r, true);
      if (Object.keys(e).length) errs.set(r, e);
      else { errs.delete(r); r._saved = clean(r); save(); }
    }
  }
  function nextPos(ri, ci, dr, dc) {
    const { rows } = visible();
    let k = EDIT.indexOf(ci);
    if (dc) { k += dc; if (k >= EDIT.length) { k = 0; ri++; } else if (k < 0) { k = EDIT.length - 1; ri--; } }
    ri += dr; ri = Math.max(0, Math.min(rows.length - 1, ri));
    return [ri, EDIT[Math.max(0, k)]];
  }
  function commitAndMove(dr, dc) {
    const prevRow = rowAt(sel.r);
    const res = applyEdit();
    if (res === "added") { startEdit(visible().rows.length - 1, EDIT[0]); render(); return; }
    const [ri, ci] = nextPos(sel.r, sel.c, dr, dc);
    if (ri !== sel.r && prevRow === draft && !isEmpty(prevRow)) afterChange(prevRow, true);
    startEdit(ri, ci); render();
  }
  function choose(oi) {
    const r = rowAt(sel.r), c = COLS[sel.c];
    r[c.k] = c.k === "hour" ? oi : c.opts[oi];
    typed = false; editVal = display(r, c);
  }
  function commitAll() { if (editing) { const prev = rowAt(sel.r); applyEdit(); if (prev === draft && !isEmpty(prev) && draft === prev) afterChange(prev, true); sel = null; render(); } }

  root.addEventListener("mousedown", ev => {
    ev._roster = true;
    const opt = ev.target.closest(".opt");
    if (opt) { ev.preventDefault(); choose(+opt.dataset.oi); commitAndMove(0, 1); return; }
    const td = ev.target.closest("td.cell");
    if (!td) {
      if (ev.target.closest("button,input,.list")) return;
      commitAll(); return;
    }
    const ri = +td.dataset.r, ci = +td.dataset.c;
    if (COLS[ci].type === "ro") { ev.preventDefault(); commitAll(); return; }
    if (sel && editing && sel.r === ri && sel.c === ci) {
      if (COLS[ci].type === "sel") { if (ev.target.classList.contains("arrow")) ev.preventDefault(); listOpen = !listOpen; if (listOpen) { typed = false; } updateList(); }
      return;
    }
    ev.preventDefault();
    let target = rowAt(ri);
    const prev = sel ? rowAt(sel.r) : null;
    const res = applyEdit();
    if (prev && prev === draft && prev !== target && !isEmpty(prev)) afterChange(prev, true);
    let { rows } = visible();
    let nr = rows.indexOf(target);
    if (nr < 0) nr = rows.length - 1;           // 剛新增：點的是新增列
    if (res === "added" && target === prev) nr = rows.length - 1;
    startEdit(nr, ci); render();
  });
  document.addEventListener("mousedown", ev => { if (!ev._roster && root.offsetParent !== null) commitAll(); });
  // 拖曳調整順序（滑鼠與手指都可以）：按住 ⠿ 拖到想要的位置放開
  let drag = null;
  const savedRows = () => [...root.querySelectorAll("tbody tr:not(.draft)")];
  function clearMark() { root.querySelectorAll(".dropb,.dropa").forEach(x => x.classList.remove("dropb", "dropa")); }
  root.addEventListener("pointerdown", ev => {
    const h = ev.target.closest(".drag"); if (!h || ev.button > 0) return;
    ev.preventDefault(); ev.stopPropagation(); commitAll();
    const tr = root.querySelector(`.drag[data-id="${h.dataset.id}"]`).closest("tr");
    drag = { id: h.dataset.id, before: null, pid: ev.pointerId };
    tr.classList.add("dragging"); document.body.classList.add("dragmode");
  });
  window.addEventListener("pointermove", ev => {
    if (!drag || ev.pointerId !== drag.pid) return; ev.preventDefault();
    const trs = savedRows(); clearMark(); let target = null;
    for (const tr of trs) { const r = tr.getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { target = tr; break; } }
    if (target) { target.classList.add("dropb"); drag.before = target.querySelector(".drag")?.dataset.id ?? null; }
    else { if (trs.length) trs[trs.length - 1].classList.add("dropa"); drag.before = null; }
    if (ev.clientY < 60) window.scrollBy(0, -12); else if (ev.clientY > innerHeight - 60) window.scrollBy(0, 12);
  }, { passive: false });
  function endDrag(ev) {
    if (!drag || (ev && ev.pointerId !== drag.pid)) return;
    const d = drag; drag = null; clearMark(); document.body.classList.remove("dragmode");
    root.querySelectorAll(".dragging").forEach(x => x.classList.remove("dragging"));
    if (!ev || ev.type === "pointercancel") return;
    const ids = checked.has(d.id) || checked.has(+d.id) ? people.filter(p => checked.has(p.id)).map(p => String(p.id)) : [d.id];
    if (d.before && ids.includes(d.before)) return;
    const moving = people.filter(p => ids.includes(String(p.id)));
    const rest = people.filter(p => !ids.includes(String(p.id)));
    let at = d.before ? rest.findIndex(p => String(p.id) === d.before) : -1;
    if (at < 0) { if (query.trim()) { const vis = visible().rows.filter(r => r !== draft && !ids.includes(String(r.id))); const last = vis[vis.length - 1]; at = last ? rest.indexOf(last) + 1 : rest.length; } else at = rest.length; }
    const next = [...rest.slice(0, at), ...moving, ...rest.slice(at)];
    if (next.every((p, k) => p === people[k])) return;
    people.length = 0; people.push(...next); save(); render(); toast(moving.length > 1 ? `已移動 ${moving.length} 人的位置` : "已調整順序");
  }
  window.addEventListener("pointerup", endDrag); window.addEventListener("pointercancel", endDrag);

  root.addEventListener("click", ev => {
    const t = ev.target;
    if (t.matches(".btn.go")) { commitAll(); onOpen(t.dataset.id); return; }
    if (t.matches(".ckr")) { t.checked ? checked.add(t.dataset.id) : checked.delete(t.dataset.id); render(); return; }
    if (t.matches(".ckall")) { const { rows } = visible(); rows.forEach(r => { if (r.id) t.checked ? checked.add(r.id) : checked.delete(r.id); }); render(); return; }
    if (t.matches(".btn.del")) { if (!checked.size) { toast("請先勾選左邊方框，再按刪除"); return; } confirmDel = true; render(); return; }
    if (t.matches(".btn.sv")) { commitAll(); if (isEmpty(draft) && Date.now() - addedAt < 1500) return; if (!isEmpty(draft)) { const res = afterChange(draft, true); render(); if (res !== "added") toast("紅色的格子還沒填好"); } else toast("請先填資料"); return; }
    if (t.matches(".btn.yes")) { people = people.filter(p => !checked.has(p.id)); const k = checked.size; checked.clear(); confirmDel = false; sel = null; editing = false; save(); render(); toast(`已刪除 ${k} 筆`); return; }
    if (t.matches(".btn.no")) { confirmDel = false; render(); return; }
    if (t.matches(".btn.exp")) {
      const d = new Date(); const fn = `紫微名冊備份_${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}.json`;
      exporter(fn, JSON.stringify(people.map(p => p._saved && { ...p._saved }).filter(Boolean), null, 1)).then(m => m && toast(m)); return;
    }
    if (t.matches(".btn.imp")) { root.querySelector(".impf").click(); return; }
  });
  root.addEventListener("change", ev => {
    if (!ev.target.matches(".impf")) return;
    const f = ev.target.files[0]; if (!f) return;
    f.text().then(txt => {
      try {
        const arr = JSON.parse(txt); let n = 0, bad = 0, dup = 0;
        const ids = new Set(people.map(p => p.id));
        const sig = p => [p.name, p.gender, p.cal, p.y, p.m, p.d, p.leap, p.hour].join("|");
        const sigs = new Set(people.map(p => sig(p)));
        arr.forEach(x0 => {
          const { fb, life, ...x } = x0;
          const r = { ...blank(), ...x };
          if (Object.keys(validate(r, true)).length) { bad++; return; }
          if (sigs.has(sig(r))) { dup++; return; }
          if (!r.id || ids.has(r.id)) r.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          r._saved = clean(r); people.push(r); sigs.add(sig(r)); n++;
          if (fb && typeof fb === "object") setFbAll(r.id, fb);
        });
        save(); render(); toast(`匯入 ${n} 人${dup ? `，${dup} 人已存在略過` : ""}${bad ? `，${bad} 筆資料有誤略過` : ""}`);
      } catch (e) { toast("檔案格式不正確"); }
      ev.target.value = "";
    });
  });
  root.addEventListener("input", ev => {
    if (!ev.target.matches("input.ed")) return;
    editVal = ev.target.value; typed = true;
    if (COLS[sel.c].type === "sel") { listOpen = editVal.trim() !== ""; hi = 0; updateList(); }
  });

  root.addEventListener("keydown", ev => {
    if (ev.target.matches(".search")) { if (ev.key === "Enter" || ev.key === "ArrowDown") { ev.preventDefault(); startEdit(0, EDIT[0]); render(); } return; }
    if (!ev.target.matches("input.ed") || !sel) return;
    if (ev.isComposing || ev.keyCode === 229) return;   // 中文輸入法選字中
    const c = COLS[sel.c], k = ev.key;
    if (c.type === "sel") {
      const f = filterOpts(c, typed ? editVal : "");
      if (k === "ArrowDown") { ev.preventDefault(); if (!listOpen) { listOpen = true; } else hi = Math.min(f.length - 1, hi + 1); updateList(); return; }
      if (k === "ArrowUp") { ev.preventDefault(); if (listOpen) { hi = Math.max(0, hi - 1); updateList(); } return; }
      if (k === "Enter" || k === "Tab") {
        ev.preventDefault();
        if (listOpen && f[hi]) choose(f[hi].i);
        commitAndMove(0, k === "Tab" && ev.shiftKey ? -1 : 1); return;
      }
      if (k === "Escape") { ev.preventDefault(); if (listOpen) { listOpen = false; updateList(); } else { editing = false; render(); } return; }
      return;
    }
    if (k === "Enter" && !ev.shiftKey) { ev.preventDefault(); commitAndMove(0, 1); return; }
    if (k === "Tab") { ev.preventDefault(); commitAndMove(0, ev.shiftKey ? -1 : 1); return; }
    if (k === "ArrowDown") { ev.preventDefault(); commitAndMove(1, 0); return; }
    if (k === "ArrowUp") { ev.preventDefault(); commitAndMove(-1, 0); return; }
    if (k === "Escape") { ev.preventDefault(); editing = false; render(); return; }
  });

  render();
  return {
    toast,
    commit: commitAll,
    get: id => { const p = people.find(x => x.id === id); return p && p._saved; },
    all: () => people.map(p => p._saved).filter(Boolean),
    render
  };
}
