// 整張盤的牽動關係（全部由程式算出，AI 不必也不可以自己推星位）
import { layersFor, natalHua } from "./analyze.js";
import { notes } from "./notes.js";
const SHA = ["擎羊", "陀羅", "火星", "鈴星", "地空", "地劫"], JI = ["左輔", "右弼", "天魁", "天鉞", "文昌", "文曲", "祿存", "天馬"];
export const m12 = n => ((n % 12) + 12) % 12, pn = p => p.name === "命宮" ? "命宮" : p.name + "宮";
const BR = { 廟: "廟，最亮", 旺: "旺，明亮", 得: "得地", 利: "尚可", 平: "平", 不: "偏弱", 陷: "落陷，暗" };
const mj = (a, i) => a.palaces[i].majorStars.map(s => s.name + (s.brightness ? `(${s.brightness})` : ""));
const small = (a, i) => [...a.palaces[i].minorStars, ...a.palaces[i].adjectiveStars].map(s => s.name).filter(n => SHA.includes(n) || JI.includes(n));
export const has = (a, n) => a.palaces.findIndex(p => [...p.majorStars, ...p.minorStars].some(s => s.name === n));
export const cell = (a, i) => `${mj(a, i).join("、") || "沒有主星"}${small(a, i).length ? "，同宮" + small(a, i).join("、") : ""}`;

export function around(a, i, hua) {
  const o = m12(i + 6), t = [m12(i + 4), m12(i + 8)], h = j => hua.filter(x => x.idx === j).map(x => `${x.when}${x.star}化${x.hua}`);
  const line = (lab, j) => `  ${lab}${pn(a.palaces[j])}：${cell(a, j)}${h(j).length ? "；" + h(j).join("、") : ""}`;
  const l = m12(i - 1), r = m12(i + 1), sl = small(a, l), sr = small(a, r), pinch = [];
  for (const [x, y, w] of [["擎羊", "陀羅", "羊陀相夾，前後受制"], ["火星", "鈴星", "火鈴相夾，心裡常急"], ["地空", "地劫", "空劫相夾，得失難料"], ["左輔", "右弼", "左右相夾，有人扶持"], ["天魁", "天鉞", "魁鉞相夾，常遇提攜"], ["文昌", "文曲", "昌曲相夾，有文采"]])
    if ((sl.includes(x) && sr.includes(y)) || (sl.includes(y) && sr.includes(x))) pinch.push(w);
  return [line("本位 ", i), line("對面 ", o), line("三合 ", t[0]), line("三合 ", t[1]), ...(pinch.length ? ["  左右鄰宮：" + pinch.join("；")] : [])].join("\n");
}
function light(a) {
  const f = n => { const i = has(a, n), s = a.palaces[i].majorStars.find(x => x.name === n); return { i, b: s.brightness, t: `${n}在${pn(a.palaces[i])}（${BR[s.brightness] || "平"}）` }; };
  const s = f("太陽"), m = f("太陰"), g = has(a, "巨門"), lit = s.i === g ? "太陽和巨門同宮" : m12(g - s.i) === 6 ? "太陽在巨門對面" : [4, 8].includes(m12(g - s.i)) ? "太陽在巨門三合" : "";
  const bright = ["廟", "旺"].includes(s.b), dark = ["不", "陷"].includes(s.b);
  return `光：${s.t}；${m.t}。巨門（暗）在${pn(a.palaces[g])}，${lit ? lit + (bright ? "，照得到，暗可以化開" : dark ? "，但太陽自己也暗，化不開" : "，照得到一些") : "太陽照不到，要靠自己想通"}。`;
}
function stepped(a, i) { return `踩在本命的${pn(a.palaces[i])}上`; }

export function brief(a, o) { // o: {gender, birthYear, age, mode, hz, hzFor, curYear}
  const nat = natalHua(a).map(h => ({ ...h, when: "生年" })), life = a.palaces.findIndex(p => p.name === "命宮"), body = a.palaces.findIndex(p => p.isBodyPalace);
  const out = [`【命盤】${o.gender}，虛歲 ${o.age}。`];
  out.push(light(a));
  out.push(`${mj(a, life).length ? "命宮有主星" + mj(a, life).join("、") : "命宮沒有主星，借對面的" + mj(a, m12(life + 6)).join("、") + "來看"}。命宮這一面：\n${around(a, life, nat)}`);
  out.push(body === life ? "身宮和命宮同一處：他後來活成的樣子，和生來的樣子是同一個。" : `身宮在${pn(a.palaces[body])}：後半生的心力落在這裡。${cell(a, body)}。`);
  const lu = nat.find(h => h.hua === "祿"), ji = nat.find(h => h.hua === "忌");
  const rel = m12(ji.idx - lu.idx);
  out.push(`一生的流動：${nat.map(h => `${h.star}化${h.hua}在${pn(a.palaces[h.idx])}`).join("；")}。祿在${pn(a.palaces[lu.idx])}，忌在${pn(a.palaces[ji.idx])}${rel === 0 ? "，得與失在同一處" : rel === 6 ? "，兩處正對面，一得一失互相牽動" : rel % 4 === 0 ? "，兩處在同一個三合，彼此相通" : ""}。忌的對面是${pn(a.palaces[m12(ji.idx + 6)])}，會被沖動。`);
  out.push("十二宮：\n" + a.palaces.map((p, i) => ({ p, i })).filter(({ p }) => o.age > 12 || !["夫妻", "子女", "財帛"].includes(p.name)).sort((x, y) => m12(life - x.i) - m12(life - y.i)).map(({ p, i }) => `  ${pn(p)}：${cell(a, i)}`).join("\n"));
  const ds = a.palaces.map((p, i) => ({ i, r: p.decadal.range })).sort((x, y) => x.r[0] - y.r[0]);
  const yr = r => `${r[0]}–${r[1]}歲（${o.birthYear + r[0] - 1}–${o.birthYear + r[1] - 1}）`;
  const dh = d => { const h = o.hzFor(o.birthYear + d.r[0], null).decadal; return ["祿", "權", "科", "忌"].map((k, x) => ({ star: h.mutagen[x], hua: k, idx: has(a, h.mutagen[x]), when: "大限" })).filter(x => x.idx >= 0); };
  const show = o.age <= 12 ? ds.filter(d => o.age >= d.r[0] && o.age <= d.r[1]) : ds.filter(d => d.r[0] <= (o.age <= 22 ? o.age + 12 : Math.max(o.age, 85)));
  if (show.length) out.push((o.age <= 12 ? "現在這個階段：\n" : "一生走過的大限：\n") + show.map(d => { const h = dh(d), l = h.find(x => x.hua === "祿"), j = h.find(x => x.hua === "忌");
    const back = j && j.idx === ji.idx ? "，和生年的忌疊在同一宮，舊功課重來" : j && m12(j.idx - ji.idx) === 6 ? "，和生年的忌正對面，兩頭牽掛" : "";
    return `  ${yr(d.r)}${o.age >= d.r[0] && o.age <= d.r[1] ? "【現在】" : o.age > d.r[1] ? "" : "（還沒到）"}：${stepped(a, d.i)}，${cell(a, d.i)}${mj(a, d.i).length ? "" : `，借對面${mj(a, m12(d.i + 6)).join("、")}`}；祿入本命${l ? pn(a.palaces[l.idx]) : "（無）"}，忌入本命${j ? pn(a.palaces[j.idx]) : "（無）"}${back}`; }).join("\n"));
  if (o.mode !== "natal") {
    const names = { decadal: "這個大限", yearly: "這一年", monthly: "這個月", daily: "這一天" }, L = layersFor(a, o.hz, o.mode);
    const hua = L.flatMap(l => l.hua.map(h => ({ ...h, when: l.name === "本命" ? "生年" : l.name })));
    const h = o.hz[o.mode], i = h.palaceNames.indexOf("命宮");
    out.push(`${names[o.mode]}${o.label ? `（${o.label}）` : ""}的命宮${stepped(a, i)}：\n${around(a, i, hua)}`);
    const own = hua.filter(x => x.when === { decadal: "大限", yearly: "流年", monthly: "流月", daily: "流日" }[o.mode]);
    out.push(`${names[o.mode]}新起的流動：` + own.map(x => { const at = h.palaceNames[x.idx]; const same = hua.filter(y => y !== x && y.idx === x.idx).map(y => y.when + y.star + "化" + y.hua); return `${x.star}化${x.hua}落在${names[o.mode]}的${at === "命宮" ? at : at + "宮"}（本命${pn(a.palaces[x.idx])}）${same.length ? "，和" + same.join("、") + "同處" : ""}`; }).join("；") + "。");
  }
  const cur = ds.find(d => o.age >= d.r[0] && o.age <= d.r[1]);
  out.push("【看盤筆記】（幫你想通用的，要化成自己的話，不可以照抄）\n" + notes(a, nat, life, cur, o.age).map(x => "・" + x).join("\n"));
  return out.join("\n\n");
}
