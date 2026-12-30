import { astro } from "iztro";
import { lunar2solar } from "lunar-lite";
import { natalOverview, natalPalace, runAnalysis, runPalace, shortNote, patterns } from "./src/analyze.js";
const cases=[['1960-5-12',4,'男'],['1975-3-8',7,'女'],['1988-12-31',12,'男'],['2001-2-4',0,'女'],['1949-10-1',6,'男']];
let bad=0;
for(const [d,t,g] of cases){
  const a=astro.bySolar(d,t,g,true,'zh-TW');
  const s=x=>{const q=lunar2solar(x,false);return `${q.solarYear}-${q.solarMonth}-${q.solarDay}`};
  let out=natalOverview(a); for(let i=0;i<12;i++) out+=natalPalace(a,i);
  const hz=a.horoscope(s('2027-6-1'),t); const hm=a.horoscope(s('2027-3-15'),t);
  out+=runAnalysis(a,hz,'yearly',{title:'y',timeline:[]})+runAnalysis(a,hz,'decadal',{title:'d'})+runAnalysis(a,hm,'monthly',{title:'m'});
  for(let i=0;i<12;i++) out+=runPalace(a,hm,'monthly',i);
  const u=(out.match(/undefined|NaN/g)||[]).length; bad+=u;
  console.log(d, a.fiveElementsClass, 'len',out.length,'undef',u, patterns(a).map(p=>p.name).join(','));
  if(u){const k=out.indexOf('undefined');console.log(out.slice(k-200,k+50));}
}
