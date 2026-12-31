// 不用 AI 的測試：命格算得對不對、核對抓不抓得到、流程會不會照次第走
import assert from "node:assert/strict"; import { load, birth } from "./load.mjs";
const E = await load(); let n = 0; const ok = (name, f) => Promise.resolve().then(f).then(() => { n++; }, e => { console.log("✗", name, e.message); process.exitCode = 1; });
const man = birth("p72"), M = E.open(man), old = birth("p49"), O = E.open(old), kid = E.open(birth("p17")), girl = E.open(birth("p08"));
const mv = E.view(man, { kind: "monthly" }), g = M.chart + "\n\n" + mv.focus, why = (s, x = g) => E.wrong(s, x).map(b => b.why).join();
await ok("命格在看盤筆記前面", () => { const c = M.chart; assert.ok(c.indexOf("【命格") > 0 && c.indexOf("【命格") < c.indexOf("【看盤筆記】")); });
await ok("忌轉忌走對", () => assert.match(M.chart, /他自己的心事怎麼走：命宮 → 官祿宮/));
await ok("窗口不再塞單星字典", () => { const f = E.view(man, { kind: "palace", palace: "田宅宮" }).focus; assert.doesNotMatch(f, /給出去才覺得活著|像一棵樹/); assert.match(f, /從整個人走到這一宮/); });
for (const [s, bad] of [["太陽在兄弟宮。", 1], ["子女宮的太陽很亮。", 0], ["破軍在福德宮，心裡總想拆。", 0], ["破軍在田宅宮。", 1], ["貪狼照著命宮。", 0], ["貪狼照不到疾厄宮。", 0], ["天機化忌在兄弟宮。", 1], ["大限走到僕役宮。", 0], ["這十年走到田宅宮。", 1], ["今年走到命宮。", 0], ["上一個大限走到官祿宮。", 0], ["孫子跑過來抓你的手。", 1], ["若有孫子來，就陪他坐坐。", 0], ["摸摸口袋裡那張照片。", 1], ["你當年開店吃過虧。", 1], ["你跟兄弟姊妹話說到一半就停。", 0], ["52到61歲這十年。", 0], ["50到60歲這十年。", 1], ["This is 好。", 1], ["到了三十多歲，貪狼大限。", 1], ["六十多歲走貪狼大限。", 0], ["大限走到僕役宮，天同與巨門落在那裡。", 1], ["大限走到僕役宮，太陰落在那裡。", 0], ["這五年，你走到命宮。", 1], ["你今年五十二到六十一歲。", 1]])
  await ok(s, () => assert.equal(!!why(s), !!bad, `${s} → ${why(s) || "沒抓"}`));
await ok("長輩用語", () => assert.ok(why("您身體雖有舊疾。", O.chart))); await ok("小孩用語", () => assert.ok(why("他將來婚姻不順。", kid.chart)));
await ok("學生不談職場", () => assert.ok(why("你在職場上會很順。", girl.chart)));
await ok("拿掉一句接得回去", () => assert.equal(E.drop("甲。乙。\n\n錯。其實，丙。", "錯。"), "甲。乙。\n\n丙。"));
await ok("問事碰到相關的宮", () => { const f = E.view(man, { kind: "ask", question: "我該不該換工作，錢會不會不夠" }).focus; assert.match(f, /碰到官祿宮/); assert.match(f, /碰到財帛宮/); });
await ok("問得很廣就只給整個人", () => assert.doesNotMatch(E.view(man, { kind: "ask", question: "我這個人到底怎麼了" }).focus, /這個問題碰到/));
await ok("流程照次第，認不出來不必重寫", async () => {
  const asks = [], ages = [...M.chart.matchAll(/^ {2}(\d+–\d+歲)/gm)].map(m => m[1]); let judged = 0;
  const say = async m => { const q = m[m.length - 1].content; asks.push(q);
    if (q === M.root) return "根：因為怕倒下，所以總是先扛。\n本事：事情交給他就會有人收尾。\n代價：沒有人知道你累。\n命格：學會先開口。"; if (q.includes(M.read)) return "你把責任當成自己。\n根：因為怕倒下，所以總是先扛。\n命格：學著把肩上的東西分出去。"; const w = M.walk.find(x => x.q === q); if (w) return w.k === "命宮" ? "**命宮（起點）**：①你習慣先站出來。②二。③三。" : `${w.k}：\n①照你這樣的人，會先扛再說，第${M.walk.indexOf(w)}樣。②好。\n③別人看得到。`;
    const d = M.life.find(x => x.q === q); if (d) return `${d.k}：①學。②做成第${M.life.indexOf(d)}件。③卡。因為這樣。所以那樣。`; if (q.includes("打草稿")) return mv.keys.map(k => `${k}：你先把手上的事收好再說話。`).join("\n"); if (q.includes("才來的好處，主要")) return q.match(new RegExp(`(\\d)\\. ${mv.tests.glad.right}`))[1]; if (q.includes("讀這篇話，再回答一個選擇題")) return "3"; if (q.includes("讀這段話，再回答一個選擇題")) return "5"; if (q.includes("這句話說他")) return "3"; if (q.includes("只回一個號碼")) return judged++ ? q.match(/(\d)\. 因為怕倒下/)[1] : "0"; return "你總是最後一個關燈。破軍在田宅宮。明天早點睡。"; };
  const r = await E.readChart(say, M); assert.match(r.heart, /命宮：①你習慣先站出來/); assert.equal((r.heart.match(/田宅宮：/g) || []).length, 1);
  const v = await E.writeView(say, r, M, mv); assert.equal(v.rewrites, 0); assert.equal(v.left, 0); assert.doesNotMatch(v.text, /破軍在田宅宮/);
});
await ok("走進各宮的稿子沒有星名，十二宮齊全", () => { for (const k of ["walk", "life"]) assert.doesNotMatch([M[k]].flat().map(x => x.q || x).join(), /紫微|天機|太陽|武曲|天同|廉貞|天府|太陰|貪狼|巨門|天相|天梁|七殺|破軍|文昌|擎羊|化忌/); E.PAL.forEach(p => assert.equal(M.walk.filter(w => w.k === p).length, 1)); });
await ok("同星不同人：田宅一個一半一半、一個順多", () => { const t = k => E.view(birth(k), { kind: "palace", palace: "田宅宮" }).tests; assert.equal(t("1983-4-15_7_男").side, "順多"); assert.notEqual(t("p08").side, "順多"); });
await ok("誰影響誰只列單向的，窗口裡看得到", () => { const v = E.view(birth("p08"), { kind: "palace", palace: "田宅宮" }); assert.deepEqual(v.tests.causes, [["家", "做事"]]); assert.match(v.focus, /「家」影響「做事」/); });
await ok("時間窗口分得清這時候才來的和生來就有的", () => { const v = E.view(man, { kind: "yearly" }); assert.ok(v.tests.fresh.right && !v.tests.fresh.other.includes(v.tests.fresh.right)); assert.match(v.focus, /這一年才來的：.*生來就有的：/); });
await ok("因果說反、和先前相反，都要重寫", async () => {
  const q0 = []; let n = 0; const say = async m => { const q = m[m.length - 1].content; q0.push(q); if (q.includes("是誰影響誰")) return n++ ? "1" : "2"; if (q.includes("以前對同一個人說過")) return "1"; if (q.includes("選擇題")) return "3"; if (q.includes("只回一個號碼")) return "0"; return "這是一段說家裡的話，平平實實。"; };
  const v = await E.writeView(say, { base: [], heart: "無", said: [{ name: "財帛宮", gist: ["勸：先存再花"] }] }, girl, E.view(birth("p08"), { kind: "palace", palace: "田宅宮" })); assert.equal(v.rewrites, 1); assert.ok(q0.some(q => q.includes("因果說反了")) && q0.some(q => q.includes("先存再花")));
});
await ok("同一個說法貼在三宮以上抓得到", () => assert.deepEqual(E.worn({ 命宮: "把苦往肚裡吞", 財帛宮: "又把苦往肚裡吞", 官祿宮: "只好把苦往肚裡吞" }).map(x => x[0]), ["官祿宮"]));
await ok("不替他編病痛和子女", () => { assert.ok(why("你的腰會痛。")); assert.ok(why("晚輩個個有成。")); });
await ok("盤上看不出來的，題目要它老實說", () => { const v = E.view(man, { kind: "ask", question: "我買的彩券會不會中" }); assert.ok(v.tests.blind); assert.match(v.tell, /看不出來/); assert.ok(!E.view(man, { kind: "ask", question: "朋友找我合夥" }).tests.blind); });
await ok("亂碼抓得到、好句子不誤抓", () => { assert.ok(E.babble("路是走的，夢本該輕盈，廣本無邊，暖本在身邊，清本在心裡，緩本在呼吸，簡本在自然，宏本在整體，亮本自足。")); assert.ok(!E.babble("你做事快，記性好，肯幫人，朋友多，可是一累就不說話。")); });
await ok("照貼命格抓得到", () => { assert.deepEqual(E.pasted("你總是默默吞下委屈，朋友都知道。", "根：因為他怕吵，所以總是默默吞下委屈。"), ["總是默默吞下委屈"]); assert.equal(E.pasted("你說話慢。", "根：因為他怕吵。").length, 0); });
await ok("同一句說兩次只留一次", () => assert.equal(E.once("最值得你放心的是你隨遇而安的本事。中間說別的事情。最值得你放心的，是你隨遇而安的本事。"), "最值得你放心的是你隨遇而安的本事。中間說別的事情。"));
await ok("回頭對：抄得出相反的那句才算", async () => { const t = "你花錢很省。你朋友不多。"; assert.equal((await E.recheck(async () => "無", t, ["錢留不住"])).length, 0); assert.equal((await E.recheck(async () => "這句是它自己編的話", t, ["錢留不住"])).length, 0); });
await ok("問事先看最有關的宮", () => { const l = q => E.view(girl2, { kind: "ask", question: q }).tests.look[0], girl2 = birth("p08"); assert.equal(l("我跟室友處不來，該不該搬出去住"), "兄弟宮"); assert.equal(l("朋友找我合夥開店"), "兄弟宮"); assert.equal(l("兒子想跟我借錢買房"), "財帛宮"); });
await ok("草稿的方向由程式寫死", () => { const v = E.view(birth("p08"), { kind: "palace", palace: "田宅宮" }); assert.match(v.sheet, /「家」不順，接著拖累「做事」/); });
await ok("一百二十張盤、每個窗口都算得出來", () => { let c = 0; for (let i = 0; i < 120; i++) { const b = { date: `${1940 + (i * 7) % 82}-${1 + i % 12}-${1 + (i * 5) % 28}`, hour: i % 12, gender: i % 2 ? "男" : "女", when: "2026-12-30" }, o = E.open(b); assert.doesNotMatch(o.chart, /undefined|NaN/); for (const v of [{ kind: "palace", palace: E.PAL[i % 12] }, { kind: "decadal" }, { kind: "age" }, { kind: "yearly" }, { kind: "monthly" }, { kind: "daily" }, { kind: "ask", question: "我適合搬家嗎" }]) { assert.doesNotMatch(E.view(b, v).focus, /undefined|NaN/, b.date + v.kind); c++; } } assert.equal(c, 840); });
await ok("命格對答案：選錯和沒說到都抓得到", async () => { const c = E.open(birth("p91")).core; assert.match(c.quiz[0].right, /靠什麼撐住/); assert.equal((await E.misread(async m => { const q = m[0].content, x = c.quiz.find(z => q.includes(z.q)); return String(x.opt.indexOf(x.right) + 1); }, "話", c.quiz)).length, 0); assert.equal((await E.misread(async () => "9", "話", c.quiz)).length, c.quiz.length); });
await ok("命格選擇題的答案都在選項裡，兩次出題一樣", () => { for (let i = 0; i < 60; i++) { const b = { date: `${1940 + (i * 11) % 70}-${1 + i % 12}-${1 + (i * 5) % 28}`, hour: i % 12, gender: "男", when: "2026-12-30" }, c = E.open(b).core; c.quiz.forEach(x => assert.equal(x.opt.filter(o => o === x.right).length, 1)); assert.equal(new Set(c.quiz[c.quiz.length - 1].opt).size, 4); for (const k of ["父母宮", "命宮"]) assert.doesNotMatch(E.view(b, { kind: "palace", palace: k }).sheet, /undefined|NaN/); assert.doesNotMatch(E.view(b, { kind: "ask", question: "該不該換工作" }).sheet + E.view(b, { kind: "yearly" }).sheet + E.view(b, { kind: "age" }).sheet, /undefined|NaN/); } });
await ok("每篇都從這個人走進來，問事有關鍵", () => { const v = E.view(birth("p72"), { kind: "ask", question: "兒子想跟我借錢買房，我該不該答應" }); assert.ok(v.keys.includes("這樣的人")); assert.match(v.sheet, /關鍵：（一生的心事就壓在「錢」；一生的好處就在「晚輩和作品」/); });
await ok("他問到的人不算編造", () => { const v = E.view(birth("p72"), { kind: "ask", question: "兒子想跟我借錢買房，我該不該答應" }), g = E.open(birth("p72")).chart + "\n\n" + v.focus; assert.equal(E.wrong("你兒子開口，你心裡先慌。", g).length, 0); assert.equal(E.wrong("你太太會先開口。", g).length, 1); });
await ok("草稿照唸題目抓得到", () => { assert.ok(E.parrot("來：因為「在外面」那邊先不順，才拖累到錢。", "來：（「在外面」那邊先不順，才拖累到「錢」。）")); assert.ok(!E.parrot("來：在外頭碰了壁，回來就把錢包看得更緊。", "來：（「在外面」那邊先不順，才拖累到「錢」。）")); });
await ok("停三歲改成停三秒", () => assert.equal(E.fixAge("先停三歲，再說。你今年三十歲。", "虛歲 36"), "先停三秒，再說。你今年三十六歲。"));
console.log(`通過 ${n} 項`);
