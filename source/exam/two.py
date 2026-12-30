import json,sys,time,datetime as dt; sys.path.insert(0,"/tmp/la"); sys.path.insert(0,"/tmp")
import quickjs
from butler.llm import Engine; from butler.agent import tw
SRC=open("/tmp/ziwei.js",encoding="utf8").read()
def js(n,*a):
    c=quickjs.Context(); c.eval(SRC); return json.loads(c.get(n)(*a))
P={"p72":("1972-8-19",2,"男"),"p49":("1949-11-8",7,"女"),"p17":("2017-6-21",0,"男"),"p91":("1991-4-5",5,"男"),"p08":("2008-12-12",9,"女"),"p83":("1983-9-20",10,"女")}
model,who,tag,items=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4].split(",")
d,h,g=P[who]; b={"date":d,"hour":h,"gender":g,"when":"2026-12-30"}; o=js("zwOpen",json.dumps(b))
e=Engine("/home/claude/engine/llama_cpp_python-0.3.38/vendor/llama.cpp/build/bin/llama-server",f"/home/claude/models/Qwen3.5-{model}-Q4_K_M.gguf"); e.start(300)
def say(m,n,t=.6): return tw(e.chat(m,None,lambda t:None,lambda:False,max_tokens=n,temperature=t)["text"].strip())
log=open(f"/tmp/ex/{tag}_{who}_{model}.txt","a")
def out(t,s,sec,given):
    for i in js("zwWrong",s,given)[:5]:
        n=say([{"role":"user","content":f"這是解盤文章裡的一句話，要改的地方是：{i['why']}。請保留原來的語氣，只回改好的那一句，不要說明。\n\n{i['s'].strip()}"}],200,.3)
        print("  改：",i["s"].strip()," → ",n); s=s.replace(i["s"].strip(),n.split("\n")[0],1)
    w=js("zwWrong",s,given); x=f"##### {who} {t} {sec:.0f}秒 {len(s)}字 錯{[(i['why'],i['s']) for i in w]}\n{s}\n"; print(x,flush=True); log.write(x+"\n"); log.flush()
try:
    base=[{"role":"system","content":o["mind"]},{"role":"user","content":o["chart"]+"\n\n"+o["read"]}]
    t=time.time(); heart=js("zwAge",say(base,1500,.5),o["chart"])
    ALL="命宮 兄弟宮 夫妻宮 子女宮 財帛宮 疾厄宮 遷移宮 僕役宮 官祿宮 田宅宮 福德宮 父母宮".split()
    def lack(h): import re; return [x for x in ALL if len(re.findall(rf"(?m)^\W*{x}[：:]\s*\S",h))!=1]
    print("缺/重複",lack(heart)) if o["age"]>12 else None
    out("心得",heart,time.time()-t,o["chart"])
    base+=[{"role":"assistant","content":heart}]
    for it in items:
        k,_,p=it.partition(":"); t=time.time()
        if k=="natal": u=o["natal"]; giv=o["chart"]
        else:
            v=js("zwView",json.dumps({**b,"kind":k,**({"palace":p} if p else {})})); u=v["focus"]+"\n\n"+v["ask"]; giv=o["chart"]+"\n\n"+v["focus"]
        out(it,js("zwAge",say(base+[{"role":"user","content":u}],1500),o["chart"]),time.time()-t,giv)
finally: e.close()
