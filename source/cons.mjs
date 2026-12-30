import { astro } from "iztro";
import { natalPalace, natalOverview, runAnalysis, sp3Pick, scorePalace, natalHua } from "./src/analyze.js";
const strip=h=>h.replace(/<[^>]+>/g,"");
let seed=7; const rnd=n=>{seed=(seed*1103515245+12345)%2147483648; return seed%n;};
let conflict=0, dupPages=0, pages=0; const dupEx={}, confEx=[];
for (let k=0;k<300;k++){
  const y=1940+rnd(70), m=1+rnd(12), d=1+rnd(28), t=rnd(12), g=rnd(2)?"男":"女";
  const a=astro.bySolar(`${y}-${m}-${d}`,t,g,true,"zh-TW");
  const nh=[{name:"本命",hua:natalHua(a),w:1}];
  for (let i=0;i<12;i++){
    const p=a.palaces[i], sc=scorePalace(a,i,nh);
    const ms=p.majorStars.length?p.majorStars:[];
    ms.forEach(s=>{const x=sp3Pick(a,i,s.name,p.name); if(!x||!x.cond) return; if((sc.level==="good"&&x.isBad)||(sc.level==="bad"&&!x.isBad)){conflict++; if(confEx.length<4) confEx.push(`${p.name}${s.name} level=${sc.level} cond=${x.isBad?"煞":"吉"} ${x.condWith}`);}});
    const txt=strip(natalPalace(a,i)); pages++;
    const sents=txt.split(/[。！]/).map(x=>x.trim()).filter(x=>x.length>=10);
    const c={}; sents.forEach(x=>c[x]=(c[x]||0)+1); const dups=Object.keys(c).filter(x=>c[x]>1);
    if(dups.length){dupPages++; dups.forEach(x=>dupEx[x]=(dupEx[x]||0)+1);}
  }
  const hz=a.horoscope("2026-6-1",t);
  for (const l of ["decadal","yearly","monthly"]) { const txt=strip(runAnalysis(a,hz,l,{title:"x"})); pages++; const sents=txt.split(/[。！]/).map(x=>x.trim()).filter(x=>x.length>=10); const c={}; sents.forEach(x=>c[x]=(c[x]||0)+1); const dups=Object.keys(c).filter(x=>c[x]>1); if(dups.length){dupPages++; dups.forEach(x=>dupEx["["+l+"]"+x]=(dupEx["["+l+"]"+x]||0)+1);} }
}
console.log("pages",pages,"dupPages",dupPages,"conflicts",conflict); console.log(confEx.join("\n"));
Object.entries(dupEx).sort((a,b)=>b[1]-a[1]).slice(0,25).forEach(([k,v])=>console.log(v,k.slice(0,90)));
