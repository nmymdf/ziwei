import { astro } from "iztro";
import { lunar2solar } from "lunar-lite";
import { natalOverview, natalPalace, runAnalysis, runPalace, shortNote, lifeOverview, xijiCheck } from "./src/analyze.js";
const s=x=>{const q=lunar2solar(x,false);return `${q.solarYear}-${q.solarMonth}-${q.solarDay}`};
let bad=0, n=0, maxLen=0, dup=0; const seenErr=new Set();
for(let k=0;k<200;k++){
  const y=1920+Math.floor(Math.random()*100), m=1+Math.floor(Math.random()*12), d=1+Math.floor(Math.random()*28), t=Math.floor(Math.random()*13), g=Math.random()<.5?'男':'女';
  try{
    const a=Math.random()<.5?astro.bySolar(`${y}-${m}-${d}`,t,g,true,'zh-TW'):astro.byLunar(`${y}-${m}-${d}`,t,g,false,true,'zh-TW');
    let out=natalOverview(a); for(let i=0;i<12;i++) out+=natalPalace(a,i);
    const Y=y+20+Math.floor(Math.random()*60);
    const hz=a.horoscope(s(`${Y}-6-1`),t), hm=a.horoscope(s(`${Y}-${1+k%12}-15`),t);
    out+=runAnalysis(a,hz,'decadal',{title:'d'})+runAnalysis(a,hz,'yearly',{title:'y'})+runAnalysis(a,hm,'monthly',{title:'m'});
    for(let i=0;i<12;i++) out+=runPalace(a,hz,'yearly',i)+runPalace(a,hm,'monthly',i)+runPalace(a,hz,'decadal',i);
    shortNote(a,hm,'monthly');
    const by=a.rawDates.lunarDate.lunarYear; out+=lifeOverview(a,(yy,mm)=>a.horoscope(s(`${yy}-6-1`),t),by,2026,y=>'甲子');
    const u=out.match(/undefined|NaN|宮宮|null|\[object/g); if(u){bad++; if(!seenErr.has(u[0])){seenErr.add(u[0]); const i=out.indexOf(u[0]); console.log(y,m,d,t,u[0],out.slice(i-120,i+30));}}
    n++;
  }catch(e){bad++; console.log('ERR',y,m,d,t,e.message);}
}
console.log('ok',n,'bad',bad);
