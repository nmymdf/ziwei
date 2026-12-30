import { astro } from "iztro";
const BR="子丑寅卯辰巳午未申酉戌亥", ST="甲乙丙丁戊己庚辛壬癸";
const HUA={甲:["廉貞","破軍","武曲","太陽"],乙:["天機","天梁","紫微","太陰"],丙:["天同","天機","文昌","廉貞"],丁:["太陰","天同","天機","巨門"],戊:["貪狼","太陰","右弼","天機"],己:["武曲","貪狼","天梁","文曲"],庚:["太陽","武曲","太陰","天同"],辛:["巨門","太陽","文曲","文昌"],壬:["天梁","紫微","左輔","武曲"],癸:["破軍","巨門","太陰","貪狼"]};
const SHA=["擎羊","陀羅","火星","鈴星","地空","地劫"];
const EV={
 marry:["Relationship : Marriage"], rel:["Relationship : Begin significant relationship","Relationship : Meet a significant person"],
 death:["Death by Disease","Death by Heart Attack","Death by Accident","Death, Cause unspecified"], ill:["Health : Medical diagnosis","Health : Medical procedure","Health : Acute illness","Health : Accident (Non-fatal)"],
 cut:["Health : Medical procedure","Health : Accident (Non-fatal)","Health : Violent trauma"], law:["Crime : Trial dates","Crime : Arrest","Crime : Law suit"],
 kin:["Death of Father","Death of Mother","Death of Mate","Death of Child","Death of Sibling"], div:["Relationship : Divorce dates"], money:["Financial : Lose significant money"]
};
const HYP={ // [eventKey, fn(ctx)->bool]
 "流年命宮有本命紅鸞天喜→結婚":["marry",c=>c.mingAdj.some(n=>n==="紅鸞"||n==="天喜")],
 "流年夫妻宮有本命紅鸞天喜→結婚":["marry",c=>c.fuqiAdj.some(n=>n==="紅鸞"||n==="天喜")],
 "流年命宮有紅鸞天喜→新戀情":["rel",c=>c.mingAdj.some(n=>n==="紅鸞"||n==="天喜")],
 "流年命宮在遷移(天傷天使夾)→死亡":["death",c=>c.atQian],
 "流年天傷天使夾+忌煞→死亡":["death",c=>c.atQian&&(c.ji||c.sha)],
 "流年天傷天使夾→健康事件":["ill",c=>c.atQian],
 "流年天傷天使夾+忌煞→健康事件":["ill",c=>c.atQian&&(c.ji||c.sha)],
 "流年命宮天刑+忌煞→開刀受傷":["cut",c=>c.mingAdj.includes("天刑")&&(c.ji||c.sha)],
 "流年命宮天刑→開刀受傷":["cut",c=>c.mingAdj.includes("天刑")],
 "流年命宮天刑+忌煞→官司":["law",c=>c.mingAdj.includes("天刑")&&(c.ji||c.sha)],
 "流年命宮天哭天虛→喪親":["kin",c=>c.mingAdj.some(n=>n==="天哭"||n==="天虛")],
 "流年命宮天哭天虛+忌→喪親":["kin",c=>c.mingAdj.some(n=>n==="天哭"||n==="天虛")&&c.ji],
 "流年命宮孤辰寡宿→離婚":["div",c=>c.mingAdj.some(n=>n==="孤辰"||n==="寡宿")],
 "流年命宮天空等空星→破財":["money",c=>c.mingAdj.some(n=>["天空","旬空","截路","空亡","截空"].includes(n))]
};
const NAT={ // [groupA(+), groupB(-), fn(a)->bool]  hit rate A vs B
 "夫妻宮孤辰寡宿":[["div","never"],["long"],a=>pal(a,"夫妻").some(n=>n==="孤辰"||n==="寡宿")],
 "夫妻宮紅鸞天喜":[["long"],["div","never"],a=>pal(a,"夫妻").some(n=>n==="紅鸞"||n==="天喜")],
 "夫妻宮天姚咸池":[["div"],["long"],a=>pal(a,"夫妻").some(n=>n==="天姚"||n==="咸池")],
 "子女宮紅鸞天喜":[["kids3"],["kids0"],a=>pal(a,"子女").some(n=>n==="紅鸞"||n==="天喜")],
 "子女宮孤辰寡宿":[["kids0"],["kids3"],a=>pal(a,"子女").some(n=>n==="孤辰"||n==="寡宿")],
 "命疾天壽":[["old80"],["young29"],a=>pal(a,"命宮").concat(pal(a,"疾厄")).includes("天壽")],
 "疾厄天月陰煞":[["cancer","stroke","heart"],["old80"],a=>pal(a,"疾厄").some(n=>n==="天月"||n==="陰煞")],
 "命宮天刑":[["crim","accid"],["old80"],a=>pal(a,"命宮").includes("天刑")],
 "財帛空星":[["bankr","rags"],["wealthy"],a=>pal(a,"財帛").some(n=>["天空","旬空","截路","空亡","截空"].includes(n))],
 "命宮華蓋":[["never"],["long"],a=>pal(a,"命宮").includes("華蓋")]
};
const pal=(a,n)=>a.palaces.find(p=>p.name===n).adjectiveStars.map(s=>s.name);
function tIdx(rec){ let [h,m]=rec.t.split(":").map(Number); let mins=h*60+m; const dt=new Date(rec.d.replace(/\//g,"-")+"T00:00:00Z");
  if(rec.tt==="daylight saving time"||rec.tt==="war time") mins-=60; else if(rec.tt==="half hour DST") mins-=30;
  if(mins<0){mins+=1440; dt.setUTCDate(dt.getUTCDate()-1);} h=Math.floor(mins/60);
  const idx=h===23?12:Math.floor((h+1)/2); return [`${dt.getUTCFullYear()}-${dt.getUTCMonth()+1}-${dt.getUTCDate()}`,idx]; }
function init(){ const R={y:{},n:{},err:0,done:0,base:{},dec:{death:{ev:0,hit:0,ages:[]},ill:{ev:0,hit:0,ages:[]}}}; for(const k in HYP) R.y[k]={ev:0,hit:0,exp:0,var:0}; for(const k in NAT) R.n[k]={A:0,Ah:0,B:0,Bh:0}; return R; }
export function run(D,E,R,from,to){
  for(let k=from;k<Math.min(to,D.length);k++){ const rec=D[k]; let a;
    try{ const [ds,ti]=tIdx(rec); a=astro.bySolar(ds,ti,rec.sx==="f"?"女":"男",true,"zh-TW"); }catch(err){R.err++; continue;}
    R.done++;
    const g=rec.g||[];
    for(const nk in NAT){ const [A,B,f]=NAT[nk]; const inA=A.some(x=>g.includes(x)), inB=B.some(x=>g.includes(x)); if(inA===inB) continue; const h=f(a)?1:0; const r=R.n[nk]; if(inA){r.A++;r.Ah+=h;} else {r.B++;r.Bh+=h;} }
    const evs=(E[rec.n]||[]).map(x=>[x[0],x[2]&&x[2]<=1?x[1]-1:x[1]]); if(!evs.length) continue;
    const by=a.rawDates.lunarDate.lunarYear; const qian=a.palaces.findIndex(p=>p.name==="遷移");
    const deathY=Math.min(...evs.filter(x=>EV.death.includes(x[0])).map(x=>x[1]), 9999);
    const ctxOf=y=>{ const yb=((y-4)%12+12)%12, ys=ST[((y-4)%10+10)%10]; const mi=a.palaces.findIndex(p=>p.earthlyBranch===BR[yb]); const age=y-by+1;
      const di=a.palaces.findIndex(p=>p.decadal.range[0]<=age&&age<=p.decadal.range[1]);
      const jiS=[HUA[ys][3]]; if(di>=0) jiS.push(HUA[a.palaces[di].heavenlyStem][3]);
      const stars=a.palaces[mi].majorStars.concat(a.palaces[mi].minorStars);
      const ji=stars.some(s=>s.mutagen==="忌"||jiS.includes(s.name)); const sha=a.palaces[mi].minorStars.some(s=>SHA.includes(s.name));
      const fq=(mi+10)%12; // 流年夫妻 = 流年命宮逆數第3宮
      const luan=BR[((3-yb)%12+12)%12], xi=BR[((9-yb)%12+12)%12];
      const liuLuanIn=[mi,fq].some(j=>[luan,xi].includes(a.palaces[j].earthlyBranch));
      return {mingAdj:a.palaces[mi].adjectiveStars.map(s=>s.name), fuqiAdj:a.palaces[fq].adjectiveStars.map(s=>s.name), atQian:mi===qian, decAtQian:di===qian, ji, sha, liuLuanIn}; };
    const lastY=Math.min(deathY, by+89);
    for(let y=by+15;y<=lastY;y++){ const age=y-by+1; const b=R.base[age]||(R.base[age]={n:0,h:0}); b.n++; if(ctxOf(y).decAtQian) b.h++; }
    for(const ek of ["death","ill"]) [...new Set(evs.filter(x=>EV[ek].includes(x[0])).map(x=>x[1]))].filter(y=>y-by+1>=16&&y<=lastY).forEach(y=>{ const r=R.dec[ek]; r.ev++; if(ctxOf(y).decAtQian) r.hit++; r.ages.push(y-by+1); });
    for(const hk in HYP){ const [ek,f]=HYP[hk]; const eyrs=[...new Set(evs.filter(x=>EV[ek].includes(x[0])).map(x=>x[1]))].filter(y=>y-by+1>=16&&y<=lastY); if(!eyrs.length) continue;
      const ctrl=[]; for(let y=by+15;y<=lastY;y++) if(!eyrs.includes(y)) ctrl.push(y); if(ctrl.length<5) continue;
      const m=ctrl.reduce((t,y)=>t+(f(ctxOf(y))?1:0),0)/ctrl.length; const r=R.y[hk];
      eyrs.forEach(y=>{ r.ev++; r.hit+=f(ctxOf(y))?1:0; r.exp+=m; r.var+=m*(1-m); }); }
  }
  return R;
}
export { init };
