import json
from playwright.sync_api import sync_playwright
P=[{"id":n,"name":n,"gender":g,"cal":"國曆","y":y,"m":m,"d":d,"leap":"否","hour":4,"note":""} for n,y,m,d,g in [("甲","1953","4","12","男"),("乙","1944","3","8","女"),("丙","2019","3","8","男"),("丁","2009","8","15","女"),("戊","1995","11","2","女")]]
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={"width":390,"height":800}); errs=[]; g.on("pageerror",lambda e:errs.append(str(e)))
    g.add_init_script("localStorage.setItem('zw_guide_v1','1');localStorage.setItem('zw_people_v1',JSON.stringify(%s))"%json.dumps(P,ensure_ascii=False))
    g.goto("file:///tmp/zw.html"); g.wait_for_timeout(1500)
    js=g.evaluate
    def click(s): js("s=>{const e=document.querySelector(s); if(e) e.click()}",s); g.wait_for_timeout(200)
    txt=lambda: (js("document.querySelectorAll('.explain details').forEach(d=>d.open=true)"), g.inner_text('.explain'))[1]
    for n,who in enumerate("甲乙丙丁戊"):
        click('.ptab[data-page=roster]'); js(f"document.querySelectorAll('.btn.go')[{n}].click()"); g.wait_for_timeout(500)
        for m in ["natal","life","decadal","yearly"]:
            click(f'.mtab[data-mode={m}]'); open(f"/tmp/v37/{who}_{m}.txt","w").write(txt())
        click('.mtab[data-mode=life]')
        cards=js("[...document.querySelectorAll('.lcard[data-go]')].map(e=>e.dataset.go)")
        allt=""
        for c in cards:
            click('.mtab[data-mode=life]'); click(f'.lcard[data-go="{c}"]'); allt+=f"\n##### {c}\n"+txt()
        open(f"/tmp/v37/{who}_alldec.txt","w").write(allt)
    print(errs, js("document.documentElement.scrollWidth")); b.close()
