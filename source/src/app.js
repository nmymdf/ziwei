import { astro } from "iztro";
import { lunar2solar, solar2lunar } from "lunar-lite";
import { LunarMonth } from "lunar-typescript";
import { createRoster, HOURS } from "./roster.js";
import { ADJ_KEY } from "./adj.js";
import { liteRun, liteMatch } from "./lite.js";
import { ageClean } from "./age.js";
import { deepNatal, deepOverview, deepRun, deepLife } from "./deep.js";
import { guideHtml, guideSeen, markGuide } from "./guide.js";
import { natalOverview, natalPalace, runAnalysis, runPalace, shortNote, layersFor, flowStarsFor, lifeOverview, setSchool, hourList, setCurAge, setLifeCtx } from "./analyze.js";
import { SHOW, PALACES } from "./palaces.js";
import { topicReport, synastry } from "./topics.js";
import { flyPage } from "./fly.js";
import { fbBar, fbStats, setFb } from "./feedback.js";
import { autoLife } from "./life.js";
import { loadSet, saveSet, applySet, settingsHtml } from "./settings.js";
import { clearFamCache } from "./famousui.js";
import { loadLocal } from "./roster.js";
import { buildGlossary, BRIGHT_GLOSS } from "./glossary.js";
import { ADJ } from "./minors.js";
import { renderFamousList, famousFilterClick, getFamous, famousHeader, eventsInYear } from "./famousui.js";

const GL = buildGlossary(ADJ);
const GKEYS = Object.keys(GL).sort((x, y) => y.length - x.length);
const GRE = new RegExp(GKEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
function linkTerms(html) {
  let inT = 0;
  return html.split(/(<[^>]+>)/).map(seg => {
    if (seg.startsWith("<")) { if (/^<span class="t"/.test(seg)) inT = 1; else if (inT === 1 && seg === "</span>") inT = 0; else if (/^<table/.test(seg)) inT = 2; else if (inT === 2 && seg === "</table>") inT = 0; return seg; }
    if (inT) return seg;
    return seg.replace(GRE, m => `<span class="t" data-k="${m}">${m}</span>`);
  }).join("");
}
function toggleTip(t) {
  const open = document.querySelector(".tip");
  const same = open && open.previousElementSibling === t;
  if (open) open.remove();
  if (same) return;
  const k = t.dataset.k;
  const box = document.createElement("span"); box.className = "tip";
  box.textContent = GL[k] || BRIGHT_GLOSS[k] || "";
  t.after(box);
}
function fitBoard() {
  const b = document.querySelector(".board"); if (!b) return;
  if (window.innerWidth < 1000) { b.style.height = ""; b.style.gridTemplateRows = ""; b.classList.remove("compact"); return; }
  const top = b.getBoundingClientRect().top + window.scrollY;
  const avail = Math.max(420, window.innerHeight - top - 12);
  b.style.height = avail + "px"; b.style.gridTemplateRows = "repeat(4, minmax(0, 1fr))";
  b.classList.toggle("compact", avail / 4 < 150);
}
window.addEventListener("resize", fitBoard);

const VERSION = "v3.7";
const $ = s => document.querySelector(s);
const MONTHS = ["正月","二月","三月","四月","五月","六月","七月","八月","九月","十月","十一月","十二月"];
const POS = [[3,0],[2,0],[1,0],[0,0],[0,1],[0,2],[0,3],[1,3],[2,3],[3,3],[3,2],[3,1]];
const STEMS = "甲乙丙丁戊己庚辛壬癸", BRS = "子丑寅卯辰巳午未申酉戌亥";
const gz = y => STEMS[(y - 4) % 10] + BRS[(y - 4) % 12];
const GOOD = ["左輔","右弼","文昌","文曲","天魁","天鉞","祿存","天馬"];
const today = solar2lunar((() => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; })());

const S = { day: null, fsel: null, topic: "job", rel: "love", other: null, mq: "", fam: null, hourPick: 6, page: "roster", pid: null, person: null, a: null, mode: "natal", year: today.lunarYear, month: today.lunarMonth, dec: null, pal: null };

function solarStr(y, m, d) { const s = lunar2solar(`${y}-${m}-${d}`, false); return `${s.solarYear}-${s.solarMonth}-${s.solarDay}`; }
function hzFor(y, m) { return S.a.horoscope(solarStr(y, m || 6, m ? 15 : 1), +S.person.hour); }
function curDay() { return S.day ? new Date(S.day) : new Date(); }
function dayKey() { const d = curDay(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function withFb(html, level, key, label) {
  return html;
  const i = html.indexOf(`<details class="more">`); const bar = fbBar(S.pid, key, label, level).replace('class="fbbox"', `class="fbbox" data-fblevel="${level}"`);
  return i < 0 ? html + bar : html.slice(0, i) + bar + html.slice(i);
}
function twinNote() {
  const p = S.person; if (!p) return "";
  const same = loadLocal().filter(x => x.id !== S.pid && x.cal === p.cal && String(x.y) === String(p.y) && String(x.m) === String(p.m) && String(x.d) === String(p.d) && String(x.hour) === String(p.hour) && (x.leap || "否") === (p.leap || "否"));
  if (!same.length) return "";
  return `<div class="fbox"><b>同一個時辰出生：</b>名冊裡的${same.map(x => esc(x.name || "未命名")).join("、")}和${esc(p.name || "這個人")}同年同月同日同時辰出生${same.some(x => x.gender !== p.gender) ? "（性別不同，大限順逆會不一樣）" : "，命盤完全相同"}。紫微斗數常見的說法是：先出生的看本命盤，後出生的可以把遷移宮當命宮來參考；實際人生還會受家庭、環境與個人選擇影響，不會一模一樣。</div>`;
}
function birthY() { return S.a.rawDates.lunarDate.lunarYear; }

function buildAstro(p) {
  const ds = `${+p.y}-${+p.m}-${+p.d}`;
  return p.cal === "國曆" ? astro.bySolar(ds, +p.hour, p.gender, true, "zh-TW") : astro.byLunar(ds, +p.hour, p.gender, p.leap === "是", true, "zh-TW");
}

function curHz() {
  if (["natal", "life", "topic", "match", "fly"].includes(S.mode)) return null;
  if (S.mode === "daily") { const d = curDay(); return S.a.horoscope(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, +S.person.hour); }
  if (S.mode === "decadal") { const r = S.a.palaces[S.dec].decadal.range; return hzFor(birthY() + r[0], null); }
  if (S.mode === "yearly") return hzFor(S.year, null);
  return hzFor(S.year, S.month);
}

// ===== 命盤 =====
function cellHtml(i, hz) {
  const a = S.a, p = a.palaces[i];
  const lv = S.mode;
  const runs = [];
  if (hz) { runs.push(["限", hz.decadal]); if (lv !== "decadal") runs.push(["年", hz.yearly]); if (lv === "monthly" || lv === "daily") runs.push(["月", hz.monthly]); if (lv === "daily") runs.push(["日", hz.daily]); }
  const hb = name => runs.map(([t, h]) => { const k = h.mutagen.indexOf(name); return k < 0 ? "" : `<i class="rh rh${k}">${t}${"祿權科忌"[k]}</i>`; }).join("");
  const nb = s => s.mutagen ? `<i class="nh nh${"祿權科忌".indexOf(s.mutagen)}">${s.mutagen}</i>` : "";
  const maj = p.majorStars.map(s => `<div class="mj">${s.name}<small>${s.brightness || ""}</small>${nb(s)}${hb(s.name)}</div>`).join("") || `<div class="mj empty">（空宮）</div>`;
  const mi = p.minorStars.map(s => `<span class="mi ${GOOD.includes(s.name) ? "g" : "b"}">${s.name}${nb(s)}${hb(s.name)}</span>`).join("");
  const adjN = (p.adjectiveStars || []).map(s => s.name).sort((x, y) => ADJ_KEY.indexOf(x) - ADJ_KEY.indexOf(y));
  const ad = adjN.length ? `<div class="ads" title="${adjN.join("、")}">${adjN.join(" ")}</div>` : "";
  let fl = "";
  if (hz) { const FS = flowStarsFor(hz, lv); fl = FS.map(arr => (arr[i] || []).map(s => `<span class="fs ${s.type === "tough" ? "b" : ""}">${s.name}</span>`).join("")).join(""); }
  const cur = hz ? hz[lv] : null;
  const runName = cur ? cur.palaceNames[i] : "";
  const isRunMing = cur && cur.index === i;
  const sel = S.pal === i;
  const tri = S.pal != null && [ (S.pal + 4) % 12, (S.pal + 8) % 12, (S.pal + 6) % 12 ].includes(i);
  const dr = p.decadal.range;
  const [r, c] = POS[i];
  const tag = { decadal: "限", yearly: "年", monthly: "月", daily: "日" }[lv];
  return `<div class="pc ${isRunMing ? "runming" : ""} ${sel ? "sel" : ""} ${tri ? "tri" : ""}" style="grid-row:${r + 1};grid-column:${c + 1}" data-pal="${i}">
    <div class="majs">${maj}</div><div class="mis">${mi}</div>${ad}<div class="fls">${fl}</div>
    <div class="foot"><span class="pn">${SHOW(p.name)}${p.name === "命宮" ? "" : "宮"}${p.isBodyPalace ? '<em class="body">身</em>' : ""}</span>
    ${cur ? `<span class="rn ${isRunMing ? "on" : ""}">${tag}${SHOW(runName).slice(0, 2)}</span>` : ""}
    <span class="gzb">${p.heavenlyStem}${p.earthlyBranch}<br><small>${dr[0]}–${dr[1]}</small></span></div></div>`;
}

function centerHtml(hz) {
  const a = S.a, p = S.person;
  const yy = birthY();
  const yinyang = "甲丙戊庚壬".includes(a.chineseDate[0]) ? "陽" : "陰";
  let run = "";
  if (S.mode === "decadal") { const r = a.palaces[S.dec].decadal.range; run = `大限 ${r[0]}–${r[1]} 歲（${yy + r[0] - 1}–${yy + r[1] - 1}）`; }
  if (S.mode === "yearly") run = `流年 ${S.year} ${gz(S.year)}年　虛歲 ${S.year - yy + 1}`;
  if (S.mode === "monthly") run = `流月 ${S.year} ${gz(S.year)}年 ${MONTHS[S.month - 1]}`;
  return `<div class="center"><div class="cname">${esc(p.name)}</div>
  <div>${yinyang}${p.gender}　${a.fiveElementsClass}</div>
  <div>國曆 ${a.solarDate}</div><div>農曆 ${a.lunarDate}</div>
  <div>${a.time}（${a.timeRange}）</div>
  <div class="dim">${a.chineseDate}</div>
  <div class="soul">命主 ${a.soul}　身主 ${a.body}</div>
  ${run ? `<div class="crun">${run}</div>` : ""}
  <div class="legend"><i class="nh nh0">祿</i><i class="nh nh1">權</i><i class="nh nh2">科</i><i class="nh nh3">忌</i> 本命四化${hz ? `　<i class="rh rh0">${{ decadal: "限", yearly: "年", monthly: "月", daily: "日" }[S.mode]}祿</i> ${{ decadal: "大限", yearly: "流年", monthly: "流月", daily: "流日" }[S.mode]}四化` : ""}</div></div>`;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function navHtml() {
  const tabs = [["natal", "本命"], ["life", "一生總覽"], ["decadal", "大限"], ["yearly", "流年"], ["monthly", "流月"], ["daily", "流日"], ["match", "合盤"]]
    .map(([k, t]) => `<button class="mtab ${S.mode === k ? "on" : ""}" data-mode="${k}">${t}</button>`).join("");
  let sub = "";
  if (S.mode === "decadal") {
    const order = S.a.palaces.map((p, i) => ({ i, r: p.decadal.range })).sort((x, y) => x.r[0] - y.r[0]);
    sub = order.map(o => `<button class="chip ${S.dec === o.i ? "on" : ""}" data-dec="${o.i}">${o.r[0]}–${o.r[1]}歲</button>`).join("");
  }
  if (S.mode === "yearly" || S.mode === "monthly") {
    sub = `<button class="chip arrow" data-y="-1">◀</button><span class="yl">${S.year} ${gz(S.year)}年</span><button class="chip arrow" data-y="1">▶</button><button class="chip" data-thisyear="1">今年</button>`;
    if (S.mode === "monthly") sub += `<span class="sp2"></span>` + MONTHS.map((m, k) => `<button class="chip ${S.month === k + 1 ? "on" : ""}" data-mon="${k + 1}">${m}</button>`).join("");
  }
  if (S.mode === "match") {
    const q = (S.mq || "").trim();
    const ppl = loadLocal().filter(x => x.id !== S.pid && (!q || (x.name || "").includes(q))).slice(0, 40);
    sub = `<span class="yl">和誰合盤：</span><input class="mq" placeholder="輸入姓名找人" value="${esc(q)}">` + (ppl.length ? ppl.map(x => `<button class="chip ${S.other === x.id ? "on" : ""}" data-other="${x.id}">${esc(x.name || "未命名")}</button>`).join("") : `<span class="dim">名冊裡沒有其他人</span>`);
  }
  if (S.mode === "daily") {
    const d = curDay();
    sub = `<button class="chip arrow" data-dd="-1">◀</button><span class="yl">${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${"日一二三四五六"[d.getDay()]}）</span><button class="chip arrow" data-dd="1">▶</button><button class="chip" data-today="1">今天</button>`;
  }
  return `<div class="navrow"><div class="mtabs">${tabs}</div>${sub ? `<div class="subnav">${sub}</div>` : ""}</div>`;
}

// 目前畫面在講的是幾歲：大限、流年看那段時間，其餘看現在
function viewAge(hz) {
  if (S.fam) return null;
  const now = today.lunarYear - birthY() + 1;
  // 正在走的這個大限，用現在的年紀（不是大限起頭的年紀）
  if (S.mode === "decadal" && hz.age && hz.age.nominalAge) { const n = hz.age.nominalAge; return now >= n && now <= n + 9 ? now : n; }
  if (["yearly", "monthly", "daily"].includes(S.mode) && hz.age && hz.age.nominalAge) return hz.age.nominalAge;
  return now;
}
// 精簡版解說：只留一個結論、一個建議
function liteHtml(hz) {
  const a = S.a, age = today.lunarYear - birthY() + 1;
  const back = S.pal != null ? `<button class="btn back">‹ 回到總論</button>` : "";
  setCurAge(age);
  if (S.mode !== "natal" && age < 1) return `<h3>還沒出生</h3><p>請到名冊確認出生年是否填對。</p>`;
  if (S.mode === "natal" || S.mode === "life" || S.mode === "match") {
    if (S.pal != null) return back + deepNatal(a, S.pal, age, true);
    if (S.mode === "natal") return deepOverview(a, age);
    if (S.mode === "life") return deepLife(a, hzFor, birthY(), today.lunarYear);
    const o = S.other && loadLocal().find(x => x.id === S.other);
    if (!o) return `<h3>合盤</h3><p>請在上方點一位名冊裡的人。</p>`;
    let b; try { b = buildAstro(o); } catch (e) { return "<p>對方的出生資料無法排盤，請到名冊檢查。</p>"; }
    return liteMatch(synastry(a, b, S.person.name || "甲", o.name || "乙", S.rel), S.person.name || "甲", o.name || "乙");
  }
  const d = curDay();
  const head = S.mode === "decadal" ? "這十年" : S.mode === "yearly" ? `${S.year} 年` : S.mode === "monthly" ? `${S.month} 月` : `${d.getMonth() + 1}月${d.getDate()}日`;
  if (!hz[S.mode] || hz[S.mode].index < 0) return "<p>這段時間沒有資料。</p>";
  const by = birthY(), now = today.lunarYear - by + 1;
  if (S.mode === "decadal") {
    const r = a.palaces[S.dec].decadal.range, cur = now >= r[0] && now <= r[1];
    return back + deepRun(a, hz, "decadal", cur ? now : r[0] + 4, S.pal, { head: `${r[0]}–${r[1]} 歲（${by + r[0] - 1}–${by + r[1] - 1}）`, past: now > r[1], hzFor, by, range: r, curYear: today.lunarYear });
  }
  if (S.mode === "yearly") return back + deepRun(a, hz, "yearly", S.year - by + 1, S.pal, { head: `${S.year} 年（${S.year - by + 1} 歲）`, past: S.year < today.lunarYear });
  return back + liteRun(a, hz, S.mode, viewAge(hz) || age, head, S.pal);
}
function explainHtml(hz) {
  const a = S.a;
  setCurAge(S.fam ? null : today.lunarYear - birthY() + 1);
  setLifeCtx(S.fam ? { off: true } : null);
  let h = S.pal != null ? `<button class="btn back">‹ 回到總論</button>` : "";
  if (S.mode === "natal") {
    if (S.pal != null) return h + natalPalace(a, S.pal);
    return (S.fam ? famousHeader(S.fam, a, hzFor, gz, SHOW, S.hourPick) : twinNote()) + natalOverview(a);
  }
  if (S.mode === "fly") return flyPage(a, S.fsel);
  const ageNow = today.lunarYear - birthY() + 1;
  if (!S.fam && ageNow < 1 && S.mode !== "natal") return `<h3>還沒出生</h3><p>這個人的出生日期在未來，運勢分析要等出生後才有意義。請到名冊確認出生年是否填對。</p>`;
  if (S.fam && S.fam.death && ["yearly", "monthly", "daily"].includes(S.mode) && (S.mode === "daily" ? curDay().getFullYear() : S.year) > S.fam.death) return `<h3>${esc(S.fam.name)}已於 ${S.fam.death} 年過世</h3><p>之後的年份沒有運勢可談。請選 ${S.fam.death} 年以前的年份，對照他的人生大事來研究。</p>`;
  if (S.mode === "daily" && S.pal == null) {
    const d = curDay(), ds = dayKey();
    let t = withFb(runAnalysis(a, hz, "daily", { title: `${d.getMonth() + 1}月${d.getDate()}日 流日運勢` }), "daily", "t" + ds, `${ds} 流日`);
    const hl = hourList(a, ds); const srt = [...hl].sort((x, y) => y.score - x.score);
    t += `<h4>今天十二個時辰（流時）</h4><p><b class="gd">最順的時辰：</b>${srt.slice(0, 3).map(x => x.n + "時（" + x.tm + "）").join("、")}，重要的事可以排在這些時段。<b class="bd">　要小心：</b>${srt.slice(-2).map(x => x.n + "時（" + x.tm + "）").join("、")}。</p>`;
    t += `<div class="sumlist">${hl.map(x => `<div class="sumrow"><div class="sumh">${x.n}時　${x.tm}　${{ good: '<span class="lv lv-good">偏吉</span>', mid: '<span class="lv lv-mid">平穩</span>', bad: '<span class="lv lv-bad">偏凶</span>' }[x.level]}</div><div>${x.text}</div></div>`).join("")}</div><p class="dim">流時的力量最小，只適合用來挑時段，不必當成吉凶定論。</p>`;
    return t;
  }
  if (S.mode === "topic") { if (S.pal != null) return h + natalPalace(a, S.pal); return topicReport(a, hzFor, birthY(), today.lunarYear, gz, S.topic, S.fam ? {} : autoLife(today.lunarYear - birthY() + 1)); }
  if (S.mode === "match") {
    if (S.pal != null) return h + natalPalace(a, S.pal);
    const o = S.other && loadLocal().find(x => x.id === S.other);
    if (!o) return `<h3>合盤</h3><p>請在上方選一位名冊裡的人，和${esc(S.person.name || "這個人")}的命盤對照。可以看感情夫妻、親子、合夥朋友三種關係。</p>`;
    let b; try { b = buildAstro(o); } catch (e) { return "<p>對方的出生資料無法排盤，請到名冊檢查。</p>"; }
    return synastry(a, b, S.person.name || "甲", o.name || "乙", S.rel);
  }
  if (S.mode === "life") { if (S.pal != null) return h + natalPalace(a, S.pal); return lifeOverview(a, hzFor, birthY(), today.lunarYear, gz); }
  if (S.pal != null) return h + runPalace(a, hz, S.mode, S.pal);
  const yy = birthY();
  if (S.mode === "decadal") {
    const r = a.palaces[S.dec].decadal.range;
    const tl = [];
    for (let age = r[0]; age <= r[1]; age++) { const y = yy + age - 1; const z = hzFor(y, null); const n = shortNote(a, z, "yearly"); tl.push({ label: `${y} ${gz(y)}（${age} 歲）`, go: `y:${y}`, ...n }); }
    return h + withFb(runAnalysis(a, hz, "decadal", { title: `大限 ${r[0]}–${r[1]} 歲（${yy + r[0] - 1}–${yy + r[1] - 1} 年）`, timeline: tl, timelineTitle: "這十年逐年概覽" }), "decadal", "d" + r[0], `大限 ${r[0]}–${r[1]} 歲`);
  }
  if (S.mode === "yearly") {
    const tl = [];
    for (let m = 1; m <= 12; m++) { const z = hzFor(S.year, m); const n = shortNote(a, z, "monthly"); tl.push({ label: `農曆${MONTHS[m - 1]}`, go: `m:${m}`, ...n }); }
    const evs = S.fam ? eventsInYear(S.fam, S.year) : [];
    if (evs.length) h += `<div class="fbox"><b>${S.fam.name}在這一年：</b>${evs.join("；")}。<span class="dim">對照下面的流年解說，看看命盤怎麼反映這件事。</span></div>`;
    return h + withFb(runAnalysis(a, hz, "yearly", { title: `${S.year} ${gz(S.year)}年 流年運勢（虛歲 ${S.year - yy + 1} 歲）`, timeline: tl, timelineTitle: "今年逐月重點" }), "yearly", "y" + S.year, `${S.year} 年流年`);
  }
  const tl = [];
  let days = 30; try { days = LunarMonth.fromYm(S.year, S.month).getDayCount(); } catch (e) {}
  const DN = d => d <= 10 ? "初" + "一二三四五六七八九十"[d - 1] : d < 20 ? "十" + "一二三四五六七八九"[d - 11] : d === 20 ? "二十" : d < 30 ? "廿" + "一二三四五六七八九"[d - 21] : "三十";
  for (let d = 1; d <= days; d++) {
    try {
      const z = S.a.horoscope(solarStr(S.year, S.month, d), +S.person.hour);
      const n = shortNote(a, z, "daily");
      const s = lunar2solar(`${S.year}-${S.month}-${d}`, false);
      tl.push({ label: `${DN(d)}（國曆 ${s.solarMonth}/${s.solarDay}）`, go: "", ...n });
    } catch (e) {}
  }
  return h + withFb(runAnalysis(a, hz, "monthly", { title: `${S.year} ${gz(S.year)}年 農曆${MONTHS[S.month - 1]} 流月運勢`, timeline: tl, timelineTitle: "這個月逐日重點" }), "monthly", `m${S.year}-${S.month}`, `${S.year} 年農曆${MONTHS[S.month - 1]}`);
}

function palStarsHtml(hz) {
  if (S.pal == null) return "";
  const tmp = document.createElement("div"); tmp.innerHTML = cellHtml(S.pal, hz);
  const p = S.a.palaces[S.pal];
  const part = (sel, label, join) => { const els = [...tmp.querySelectorAll(sel)].filter(x => x.textContent.trim()); return els.length ? `<div><span class="k">${label}：</span>${els.map(x => x.innerHTML).join(join)}</div>` : ""; };
  const adj = (p.adjectiveStars || []).map(s => s.name).join("　");
  return `<div class="palstars"><h3>${SHOW(p.name)}${p.name === "命宮" ? "" : "宮"}　${p.heavenlyStem}${p.earthlyBranch}　${p.decadal.range[0]}–${p.decadal.range[1]} 歲</h3>${part(".mj", "主星", "　")}${part(".mis .mi", "吉星煞星", "　")}${part(".fls .fs", "運限星", "　")}${adj ? `<div><span class="k">雜曜：</span>${adj}</div>` : ""}</div>`;
}

function renderChart() {
  const box = $("#chart");
  if (!S.person) { box.innerHTML = `<div class="emptymsg">請先到「名冊」輸入出生資料，再按該列的「看盤 ›」。</div>`; return; }
  const hz = curHz();
  const cells = S.a.palaces.map((_, i) => cellHtml(i, hz)).join("");
  box.innerHTML = `<div class="nav">${navHtml()}</div>
  <div class="layout"><div class="left"><div class="board">${cells}${centerHtml(hz)}</div><div class="tapnote">點任一格，看那一宮的解說</div></div>
  <div class="right">${palStarsHtml(hz)}<div class="explain">${liteHtml(hz)}</div></div></div>`;
  fitBoard();
}

function openPerson(id) {
  const p = roster.get(id); if (!p) return;
  try { S.a = buildAstro(p); } catch (e) { roster.toast("這筆資料無法排盤，請檢查日期"); return; }
  S.fam = null; S.pid = id; S.person = p; S.pal = null; S.mode = "natal";
  const age = today.lunarYear - birthY() + 1;
  const di = S.a.palaces.findIndex(q => age >= q.decadal.range[0] && age <= q.decadal.range[1]);
  S.dec = di >= 0 ? di : 0;
  S.year = today.lunarYear; S.month = today.lunarMonth;
  try { localStorage.setItem("zw_last", id); } catch (e) {}
  go("chart");
}

function openFamous(id) {
  const e = getFamous(id); if (!e) return;
  const p = { name: e.name, gender: e.gender, cal: e.cal, y: e.y, m: e.m, d: e.d, leap: e.leap ? "是" : "否", hour: e.hour == null ? S.hourPick : e.hour };
  try { S.a = buildAstro(p); } catch (er) { return; }
  S.fam = e; S.pid = null; S.person = p; S.pal = null; S.mode = "natal";
  const age = today.lunarYear - birthY() + 1;
  const di = S.a.palaces.findIndex(q => age >= q.decadal.range[0] && age <= q.decadal.range[1]);
  S.dec = di >= 0 ? di : 0;
  S.year = e.death && e.death < today.lunarYear ? e.death : today.lunarYear; S.month = 6;
  go("chart");
}

function go(page) {
  if (typeof roster !== "undefined" && S.page === "roster") roster.commit();
  S.page = page;
  document.querySelectorAll(".ptab").forEach(b => b.classList.toggle("on", b.dataset.page === page));
  $("#roster").hidden = page !== "roster"; $("#chart").hidden = page !== "chart"; $("#famous").hidden = page !== "famous"; $("#settings").hidden = page !== "settings"; $("#help").hidden = page !== "help";
  if (page === "help") $("#help").innerHTML = guideHtml(1);
  else if (page === "settings") $("#settings").innerHTML = settingsHtml(loadSet());
  else if (page === "chart") renderChart(); else if (page === "famous") renderFamousList($("#famous"), buildAstro); else roster.render();
  window.scrollTo(0, 0);
}

document.addEventListener("click", ev => {
  const term = ev.target.closest(".t");
  if (term) { ev.stopPropagation(); toggleTip(term); return; }
  if (ev.target.closest(".tip")) { ev.target.closest(".tip").remove(); return; }
  const ft = ev.target.closest("[data-fid],[data-cat],[data-hp],[data-grp]");
  if (ft && (ft.dataset.cat || ft.dataset.grp) && S.page === "famous") { famousFilterClick(ft); renderFamousList($("#famous"), buildAstro); return; }
  if (ft && ft.dataset.fid && (S.page === "famous" || S.page === "chart")) { openFamous(ft.dataset.fid); return; }
  if (ft && ft.dataset.hp && S.fam) { S.hourPick = +ft.dataset.hp; openFamous(S.fam.id); return; }
  const t = ev.target.closest("button,[data-pal],[data-go],[data-fly]");
  if (t && t.dataset.guide) { markGuide(); if (t.dataset.guide === "done") go("roster"); else { $("#help").innerHTML = guideHtml(+t.dataset.guide); window.scrollTo(0, 0); } return; }
  if (t && (t.dataset.setk || t.dataset.print)) { chartClick(t); return; }
  if (ev.target.closest(".minichart")) { ev.target.closest(".minichart").classList.toggle("zoom"); return; }
  if (t && t.classList.contains("expall")) { const ds = [...document.querySelectorAll(".dcard details")], o = ds.some(d => !d.open); ds.forEach(d => { d.open = o; }); return; }
  if (!t || S.page !== "chart") { if (t && t.classList.contains("ptab")) go(t.dataset.page); return; }
  if (t.classList.contains("ptab")) { go(t.dataset.page); return; }
  if (t.dataset.mode) { S.mode = t.dataset.mode; S.pal = null; renderChart(); return; }
  if (t.dataset.setk) { const st = loadSet(); st[t.dataset.setk] = t.dataset.setv; saveSet(st); applySet(astro, st); setSchool(st.school); clearFamCache(); if (S.person) { try { S.a = buildAstro(S.person); } catch (e) {} } $("#settings").innerHTML = settingsHtml(st); toast("設定已更新"); return; }
  if (t.dataset.fb) { const box = t.closest(".fbbox"); setFb(S.pid, box.dataset.fbkey, { v: t.dataset.fb, level: box.dataset.fblevel, label: box.dataset.fblabel }); box.querySelectorAll(".fbb").forEach(b => b.classList.toggle("on", b === t)); toast("已記錄，謝謝回饋"); return; }
  if (t.dataset.fly != null && t.dataset.fly !== undefined && S.mode === "fly") { S.fsel = +t.dataset.fly; renderChart(); return; }
  if (t.dataset.dd) { const d = curDay(); d.setDate(d.getDate() + +t.dataset.dd); S.day = d.toISOString(); S.pal = null; renderChart(); return; }
  if (t.dataset.today) { S.day = null; S.pal = null; renderChart(); return; }
  if (t.dataset.topic) { S.topic = t.dataset.topic; renderChart(); return; }
  if (t.dataset.rel) { S.rel = t.dataset.rel; renderChart(); return; }
  if (t.dataset.other) { S.other = t.dataset.other; S.pal = null; renderChart(); return; }
  if (t.dataset.dec) { S.dec = +t.dataset.dec; S.pal = null; renderChart(); return; }
  if (t.dataset.y) { S.year += +t.dataset.y; S.pal = null; renderChart(); return; }
  if (t.dataset.thisyear) { S.year = today.lunarYear; S.month = today.lunarMonth; S.pal = null; renderChart(); return; }
  if (t.dataset.mon) { S.month = +t.dataset.mon; S.pal = null; renderChart(); return; }
  if (t.classList.contains("back")) { S.pal = null; renderChart(); return; }
  if (t.dataset.go) {
    const [k, v] = t.dataset.go.split(":");
    if (k === "y") { S.mode = "yearly"; S.year = +v; } else if (k === "d") { S.mode = "decadal"; S.dec = +v; } else { S.mode = "monthly"; S.month = +v; }
    S.pal = null; renderChart(); window.scrollTo(0, 0); return;
  }
  if (t.dataset.pal != null) { const i = +t.dataset.pal; S.pal = S.pal === i && t.classList.contains("pc") ? null : i; renderChart(); const ex = $(".right"); if (ex && window.innerWidth < 1000) ex.scrollIntoView({ behavior: "smooth" }); }
});

function mqUpdate(ev) {
  if (ev.isComposing) return;
  if (ev.target.classList && ev.target.classList.contains("mq")) { S.mq = ev.target.value; const pos = ev.target.selectionStart; renderChart(); const n = $(".mq"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
}
document.addEventListener("input", mqUpdate); document.addEventListener("compositionend", mqUpdate);
function chartClick(t) {
  if (t.dataset.print) { if (!S.a || !S.person) { toast("請先打開一個命盤"); return; } printReport(); return; }
  if (t.dataset.setk) { const st = loadSet(); st[t.dataset.setk] = t.dataset.setv; saveSet(st); applySet(astro, st); setSchool(st.school); clearFamCache(); if (S.person) { try { S.a = buildAstro(S.person); } catch (e) {} } $("#settings").innerHTML = settingsHtml(st); toast("設定已更新"); }
}
function toast(m) { let el = $("#gtoast"); if (!el) { el = document.createElement("div"); el.id = "gtoast"; document.body.appendChild(el); } el.textContent = m; el.className = "show"; clearTimeout(el._t); el._t = setTimeout(() => el.className = "", 1800); }
document.addEventListener("keydown", ev => { if (ev.target.classList && ev.target.classList.contains("fbnote") && ev.key === "Enter" && !ev.isComposing) { const box = ev.target.closest(".fbbox"); setFb(S.pid, box.dataset.fbkey, { note: ev.target.value.trim(), level: box.dataset.fblevel, label: box.dataset.fblabel }); ev.target.blur(); toast("補充已儲存"); } });
function printReport() {
  const a = S.a, yy = birthY();
  const di = a.palaces.findIndex(q => { const g = today.lunarYear - yy + 1; return g >= q.decadal.range[0] && g <= q.decadal.range[1]; });
  let h = `<div class="phead"><h1>${esc(S.person.name || "")} 紫微斗數命盤報告</h1><div class="pcred"><i>作者：ArchieKUO</i>　${VERSION}</div></div>`;
  const sm = S.mode; S.mode = "natal"; h += `<div class="pboard"><div class="board">${a.palaces.map((_, i) => cellHtml(i, null)).join("")}${centerHtml(null)}</div></div>`; S.mode = sm;
  h += natalOverview(a);
  PALACES.forEach(n => { const i = a.palaces.findIndex(p => p.name === n); h += `<section class="pb">${natalPalace(a, i)}</section>`; });
  h += `<section class="pb">${lifeOverview(a, hzFor, yy, today.lunarYear, gz)}</section>`;
  if (di >= 0) { const r = a.palaces[di].decadal.range; h += `<section class="pb">${runAnalysis(a, hzFor(yy + r[0], null), "decadal", { title: `目前大限 ${r[0]}–${r[1]} 歲` })}</section>`; }
  h += `<section class="pb">${runAnalysis(a, hzFor(today.lunarYear, null), "yearly", { title: `${today.lunarYear} ${gz(today.lunarYear)}年 流年運勢` })}</section>`;
  let box = $("#print"); if (!box) { box = document.createElement("div"); box.id = "print"; document.body.appendChild(box); }
  box.innerHTML = h; box.querySelectorAll("details").forEach(d => d.open = true);
  setTimeout(() => { if (window.Android && window.Android.print) window.Android.print((S.person.name || "命盤") + "報告"); else window.print(); }, 80);
}
$("#ver").textContent = VERSION; $("#hver").textContent = VERSION;
function exportFile(fn, text) {
  if (window.Android && window.Android.saveFile) { try { return Promise.resolve(window.Android.saveFile(fn, text)); } catch (e) { return Promise.resolve("無法儲存備份檔"); } }
  // iPhone / iPad：用系統的分享選單存到「檔案」或傳 LINE（主畫面 App 裡直接下載常會失敗）
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios && navigator.canShare) {
    try {
      const f = new File([text], fn, { type: "application/json" });
      if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).then(() => "備份檔已送出", e => e && e.name === "AbortError" ? "已取消備份" : "無法儲存備份檔");
    } catch (e) { /* 改用一般下載 */ }
  }
  try {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = fn;
    document.body.appendChild(a); a.click(); a.remove();
    return Promise.resolve(`已下載備份檔：${fn}`);
  } catch (e) { return Promise.resolve("無法下載備份檔"); }
}
{ const st0 = loadSet(); applySet(astro, st0); setSchool(st0.school); }
window.goBack = () => {
  if (S.page === "chart" && S.pal != null) { S.pal = null; renderChart(); return true; }
  if (S.page === "chart" && S.mode !== "natal") { S.mode = "natal"; S.pal = null; renderChart(); return true; }
  if (S.page !== "roster") { go("roster"); return true; }
  return false;
};
const roster = createRoster($("#roster"), { onOpen: openPerson, exporter: exportFile });
document.body.addEventListener("click", () => {}); // iPhone 點空白處也要能收起輸入格
go(guideSeen() ? "roster" : "help");
