import { astro } from "iztro";
import { patterns } from "./src/analyze.js";
for (let k=0;k<30;k++){ const y=1940+k*2, m=1+(k*5)%12, d=1+(k*7)%28, t=k%13;
 const a=astro.bySolar(`${y}-${m}-${d}`,t,k%2?'女':'男',true,'zh-TW');
 const M=a.palaces.find(p=>p.name==='命宮'); console.log(y,M.earthlyBranch,M.majorStars.map(s=>s.name).join('')||'空', '|', patterns(a).map(p=>p.name).join(','));}
