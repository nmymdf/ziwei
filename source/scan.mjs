import { astro } from "iztro";
import { runAnalysis, natalPalace, natalOverview, setCurAge, setLifeCtx, lifeOverview } from "./src/analyze.js";
import { topicReport } from "./src/topics.js";
const strip=h=>h.replace(/<details[\s\S]*$/,"").replace(/<[^>]+>/g,"");
const RULES=[
 [a=>a<25,/配偶|婚後|老伴|丈夫|妻子|夫妻恩愛/,"未婚年紀提到配偶"],
 [a=>a<28,/子女孝順|子女有出息|兒孫/,"年輕提到子女孝順"],
 [a=>a>=70,/父母身體|父母健康|照顧父母|父母.*照顧/,"老年提到父母健康"],
 [a=>a<=12,/投資|創業|賺錢|收入|升遷|置產|婚|配偶|桃花|工作/,"童年說了大人的事"],
 [a=>a>=66,/創業|跳槽|換工作|求職|升遷|考試|升學|生育|懷孕/,"老年說了不合年齡的事"],
 [()=>true,/。。|，。|（）|undefined|NaN|null/,"格式錯誤"]
];
const hits={}; const ex={};
let seed=11; const rnd=n=>{seed=(seed*1103515245+12345)%2147483648; return seed%n;};
for (let k=0;k<240;k++){
  const y=1935+rnd(88), m=1+rnd(12), d=1+rnd(28), t=rnd(12), g=rnd(2)?"男":"女";
  const a=astro.bySolar(`${y}-${m}-${d}`,t,g,true,"zh-TW"); const by=a.rawDates.lunarDate.lunarYear; const age=2026-by+1;
  setLifeCtx(null); setCurAge(age);
  const texts=[];
  for (const n of ["夫妻","子女","父母","官祿","財帛"]) { setCurAge(age); const h=strip(natalPalace(a,a.palaces.findIndex(p=>p.name===n))); const m=h.match(/怎麼做[^。]*。/); if(m) texts.push(["本命怎麼做"+n,m[0]]); if(!/長大以後|回顧一生/.test(h) && /官祿|財帛|夫妻|子女/.test(n)) texts.push(["本命"+n+"(無年齡框)",h]); }
  for (const [lv,dt] of [["yearly","2026-6-1"],["monthly","2026-9-1"]]) texts.push([lv, strip(runAnalysis(a,a.horoscope(dt,t),lv,{title:"x"}))]);
  setCurAge(age); texts.push(["問事", topicReport(a,(yy)=>a.horoscope(`${yy}-6-1`,t),by,2026,()=>"","job").replace(/<[^>]+>/g,"").replace(/依你現在 \d+ 歲，已經隱藏不合年齡的主題（[^）]*）。/,"")]);
  for (const [src,tx] of texts) for (const [cond,re,name] of RULES) { if(!cond(age)) continue; const m2=tx.match(re); if(m2){ hits[name]=(hits[name]||0)+1; const i=tx.indexOf(m2[0]); (ex[name]=ex[name]||[]).length<4 && ex[name].push(`${age}歲 ${src}: …${tx.slice(Math.max(0,i-30),i+30).replace(/\n/g," ")}…`);} }
}
console.log(hits); for (const k in ex) { console.log("==",k); console.log(ex[k].join("\n")); }
