import sys,re,json; sys.path.insert(0,"/tmp"); from fx import js
P={"p72":("1972-8-19",2,"男"),"p49":("1949-11-8",7,"女"),"p17":("2017-6-21",0,"男"),"p08":("2008-12-12",9,"女")}
T={}
for f in ["s2_p72","s3_p49","s3_p17","s3_p08"]:
    w=f[3:]; d,h,g=P[w]; b={"date":d,"hour":h,"gender":g,"when":"2026-12-30"}; o=js("zwOpen",json.dumps(b))
    for x in open(f"/tmp/ex/{f}_9B.txt").read().split("##### ")[1:]:
        t=x.split(" ")[1]; body=x.split("\n",1)[1].strip(); k,_,p=t.partition(":"); giv=o["chart"]
        if t!="心得": giv+="\n\n"+js("zwView",json.dumps({**b,"kind":k,**({"palace":p} if p else {})}))["focus"]
        body=js("zwAge",body,o["chart"]); T[w,t]=body
        for i in js("zwWrong",body,giv): print(w,t,"→",i["why"],"｜",i["s"][:45])
name={"p72":"55 歲男士","p49":"78 歲女士","p17":"10 歲男孩（說給父母聽）","p08":"19 歲女生"}
lab={"心得":"AI 自己的看盤心得（整張盤）","decadal":"這個大限","yearly":"今年","monthly":"這個月","daily":"這一天"}
order=[("p72",x) for x in ["心得","palace:夫妻宮","palace:福德宮","decadal","yearly","monthly","daily"]]+[("p08",x) for x in ["decadal","palace:父母宮"]]+[("p17",x) for x in ["palace:官祿宮","yearly"]]+[("p49","yearly")]
out="紫微斗數 AI 試寫　一張盤，許多窗口\n作者：ArchieKUO　試寫 v2\n用 Qwen3.5 9B 離線寫成。生日是隨意挑的，不是真人。錯句還沒有全部改掉。\n"
cur=""
for w,t in order:
    if w!=cur: out+="\n"+"＝"*18+f"\n{name[w]}\n"+"＝"*18+"\n"; cur=w
    out+=f"\n【{lab.get(t,t.split(':')[-1])}】\n{T[w,t]}\n"
open("/home/claude/out/紫微AI試寫_v2.txt","w").write(out); print(len(out))
