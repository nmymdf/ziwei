// 給小管家用的單一檔案：zwBrief(json) → {brief, mind, ask}；zwWrong(text, brief) → [{s, why}]
import { astro } from "iztro";
import { brief } from "./brief.js"; import { mindFor, askFor } from "./mind.js"; import { wrong, fixAge } from "./check.js";
globalThis.zwBrief = js => {
  const o = JSON.parse(js), a = o.lunar ? astro.byLunar(o.date, o.hour, o.gender, !!o.leap, true, "zh-TW") : astro.bySolar(o.date, o.hour, o.gender, true, "zh-TW");
  const by = a.rawDates.lunarDate.lunarYear, hz = a.horoscope(o.when, 6), now = astro.bySolar(o.when, 6, o.gender, true, "zh-TW").rawDates.lunarDate.lunarYear;
  const hzFor = (y, m) => a.horoscope(`${y}-${m || 6}-${m ? 15 : 1}`, 6);
  const label = o.mode === "yearly" ? `${now}年` : o.mode === "monthly" ? o.when.slice(0, 7) : o.mode === "daily" ? o.when : "";
  const age = now - by + 1;
  return JSON.stringify({ brief: brief(a, { gender: o.gender, birthYear: by, age, mode: o.mode, hz, hzFor, label }), mind: mindFor(age), ask: askFor(o.mode, age, o.gender), age, solar: a.solarDate, lunar: a.lunarDate, time: a.time });
};
globalThis.zwAge = (t, b) => JSON.stringify(fixAge(t, b));
globalThis.zwWrong = (t, b) => JSON.stringify(wrong(t, b));
import { musts } from "./facts.js"; import { groupOf } from "./judge.js"; import { topicOf, rows, sheetText, postureOf } from "./sheet.js"; import { chart, focus, tests, hits } from "./focus.js"; import { SIDE, palms, seasons, seed, drive, core } from "./whole.js"; import { MEET, WALK_PLAIN } from "./scene.js"; import { readFor, viewFor, tellFor, WALK, TIME, ROOT, ROOT2 } from "./mind.js";
// 新：zwOpen(json) → 整張盤與讀盤的題目；zwView(json) → 某一個窗口
const open = o => {
  const a = o.lunar ? astro.byLunar(o.date, o.hour, o.gender, !!o.leap, true, "zh-TW") : astro.bySolar(o.date, o.hour, o.gender, true, "zh-TW");
  const by = a.rawDates.lunarDate.lunarYear, now = astro.bySolar(o.when, 6, o.gender, true, "zh-TW").rawDates.lunarDate.lunarYear;
  return { a, by, now, age: now - by + 1, hz: a.horoscope(o.when, 6), hzFor: (y, m) => a.horoscope(`${y}-${m || 6}-${m ? 15 : 1}`, 6) };
};
globalThis.zwOpen = js => {
  const o = JSON.parse(js), c = open(o);
  const full = chart(c.a, { gender: o.gender, birthYear: c.by, age: c.age, hz: c.hz, hzFor: c.hzFor });
  const head = c.age <= 12 ? full : full.split("\n\n").filter(x => /^(【命盤】|光：|命宮|身宮|一生的流動)/.test(x)).join("\n\n");
  const given = c.age > 12 ? `\n\n這幾件是盤上已經算好的，照這個去想，不可以說反，也不可以換成別的：\n${core(c.a).lines.map(l => "・" + l + "。").join("\n")}` : "";
  return JSON.stringify({ mind: mindFor(c.age), chart: full, head, read: readFor(c.age) + given, meet: c.age > 12 ? MEET + given : "", plain: WALK_PLAIN, core: c.age > 12 ? core(c.a) : null, root: `${ROOT}\n${seed(c.a)}\n\n${ROOT2.replace("【動力】", drive(c.a))}`, walk: c.age > 12 ? palms(c.a, c.age).map((x, i) => i % 3 ? x : { ...x, q: WALK + x.q }) : [], life: c.age > 12 ? seasons(c.a, { age: c.age, birthYear: c.by, hzFor: c.hzFor }).map((x, i) => i ? x : { ...x, q: TIME + x.q }) : [], natal: askFor("natal", c.age, o.gender), age: c.age, solar: c.a.solarDate, lunar: c.a.lunarDate, time: c.a.time });
};
globalThis.zwView = js => {
  const o = JSON.parse(js), c = open(o), d = c.a.palaces[c.hz.decadal.index].decadal.range;
  const label = { decadal: `${d[0]}–${d[1]} 歲`, age: `${c.now} 年`, yearly: `${c.now} 年`, monthly: `農曆${c.hz.lunarDate.replace(/^.{4}年?/, "").replace(/月.*/, "月")}`, daily: o.when }[o.kind] || "";
  const t = tests(c.a, { kind: o.kind, palace: o.palace, question: o.question, hz: c.hz, age: c.age });
  const r = c.age > 12 ? rows(c.a, { ...o, hz: c.hz, age: c.age, birthYear: c.by, hzFor: c.hzFor }, o.kind === "ask" ? hits({ ...o, age: c.age }, c.a) : [], t.blind) : [];
  t.musts = musts(c.a, { kind: o.kind, palace: o.palace, question: o.question, blind: t.blind, hz: c.hz, hzFor: c.hzFor, birthYear: c.by, topic: c.age > 22 ? topicOf(c.a, { ...o, hz: c.hz }, o.kind === "ask" ? hits({ ...o, age: c.age }, c.a) : []) : undefined }, c.age, r);
  const nowIs = o.kind === "palace" || c.age <= 12 ? "" : `他現在是${d[0]}–${d[1]}歲這個大限。\n`;
  const w = viewFor(o.kind, c.age, o.gender, o.palace).split("\n");
  return JSON.stringify({ kind: o.kind, group: groupOf(o), topic: o.kind === "palace" ? `「${SIDE[o.palace]}」這件事` : o.kind === "ask" ? "他問的這件事" : { decadal: "這十年", age: "他今年的心境", yearly: "今年", monthly: "這個月", daily: "這一天" }[o.kind], how: w[w.length - 3], who: w.slice(-2).join("\n").replace(/約 \d+ 字/, m => t.blind ? "約 300 字" : m), q: o.question || "", focus: nowIs + focus(c.a, { kind: o.kind, palace: o.palace, question: o.question, hz: c.hz, age: c.age, birthYear: c.by, hzFor: c.hzFor, label }), ask: viewFor(o.kind, c.age, o.gender, o.palace), ...(c.age > 12 ? { sheet: sheetText(r, postureOf(c.a, o)), keys: r.map(x => x[0]), rows: r, tell: (t.blind ? "他問的這件事盤上看不出來。第一句就直接、老實地說「這個盤上看不出來」，不要繞、不要猜數字、不說會或不會、也不說「其實你心裡知道」。接著才說看得出來的部分。\n" : "") + tellFor(o.kind, c.age, o.gender).replace(/約 \d+ 字/, m => t.blind ? "約 300 字" : m) } : {}), tests: t });
};
