import json,sys,re
from playwright.sync_api import sync_playwright
YEARS=["1938","1944","1950","1955","1958"]
P=[{"id":f"p{y}{g}","name":f"測{y}{g}","gender":g,"cal":"國曆","y":y,"m":str(1+i*2),"d":str(5+i*5),"leap":"否","hour":(i*3+(g=="女"))%12,"note":""} for i,y in enumerate(YEARS) for g in ["男","女"]]
BAD=re.compile(r"[^。！？\n]*(創業|衝刺|重大投資|投資新|跳槽|換工作|轉行|事業起飛|打拚|升遷|白手起家|開創事業|生育|懷孕|考試|晚婚|早婚|單身)[^。！？\n]*")
hits={}
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={"width":390,"height":800})
    g.add_init_script("localStorage.setItem('zw_guide_v1','1');localStorage.setItem('zw_people_v1',JSON.stringify(%s))"%json.dumps(P,ensure_ascii=False))
    g.goto("file:///tmp/zw.html"); g.wait_for_timeout(1500)
    def grab(where):
        if not g.locator('.explain').count(): return
        for m in BAD.finditer(g.inner_text('.explain')):
            hits.setdefault(m.group(0).strip(),[0,where]); hits[m.group(0).strip()][0]+=1
    def click(sel):
        g.evaluate("s=>{const e=document.querySelector(s); if(e) e.click()}",sel)
    for n in range(len(P)):
        click('.ptab[data-page=roster]'); g.wait_for_timeout(100)
        g.evaluate("n=>document.querySelectorAll('.btn.go')[n].click()",n); g.wait_for_timeout(200)
        for mode in ["natal","life","decadal","yearly","monthly","daily","topic"]:
            click(f'.mtab[data-mode={mode}]'); g.wait_for_timeout(120); grab(mode)
            if mode in ("natal","decadal","yearly"):
                for i in range(12):
                    click(f'.pc[data-pal="{i}"]'); g.wait_for_timeout(30); grab(mode+" 宮")
                click(f'.mtab[data-mode={mode}]')
            if mode=="topic":
                for k in range(g.locator('[data-topic]').count()):
                    g.evaluate("k=>document.querySelectorAll('[data-topic]')[k].click()",k); g.wait_for_timeout(60); grab("topic")
    b.close()
print(len(hits))
for k,v in sorted(hits.items(),key=lambda x:-x[1][0]): print(v[0],v[1],k[:110])
