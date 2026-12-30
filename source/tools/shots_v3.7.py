import json
from playwright.sync_api import sync_playwright
P=[{"id":"a","name":"測試","gender":"男","cal":"國曆","y":"1953","m":"4","d":"12","leap":"否","hour":4,"note":""}]
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={"width":390,"height":844},device_scale_factor=2); errs=[]; g.on("pageerror",lambda e:errs.append(str(e)))
    g.add_init_script("localStorage.setItem('zw_guide_v1','1');localStorage.setItem('zw_people_v1',JSON.stringify(%s))"%json.dumps(P,ensure_ascii=False))
    g.goto("file:///tmp/zw.html"); g.wait_for_timeout(1500); js=g.evaluate
    def click(s): js("s=>{const e=document.querySelector(s); if(e) e.click()}",s); g.wait_for_timeout(500)
    js("document.querySelector('.btn.go').click()"); g.wait_for_timeout(500)
    click('.mtab[data-mode=life]'); g.locator('.explain').scroll_into_view_if_needed(); g.screenshot(path="/tmp/v37/a.png")
    click('.lcard[data-go="d:%s"]'%js("[...document.querySelectorAll('.lcard[data-go]')][3].dataset.go.split(':')[1]"))
    js("window.scrollTo(0,document.querySelector('.ptitle').getBoundingClientRect().top+scrollY)"); g.wait_for_timeout(300); g.screenshot(path="/tmp/v37/b.png")
    click('.minichart'); g.screenshot(path="/tmp/v37/c.png"); click('.minichart')
    g.locator('.dcard summary').first.click(); g.wait_for_timeout(300); js("document.querySelector('.dcard').scrollIntoView()"); g.screenshot(path="/tmp/v37/d.png")
    js("document.querySelector('.yrow').scrollIntoView()"); g.screenshot(path="/tmp/v37/e.png")
    click('.yrow'); print(g.inner_text('.ptitle'))
    print(errs, js("document.documentElement.scrollWidth"))
    g.set_viewport_size({"width":320,"height":700}); g.wait_for_timeout(500); print(js("document.documentElement.scrollWidth"))
    g.set_viewport_size({"width":1366,"height":768}); g.wait_for_timeout(500); g.screenshot(path="/tmp/v37/f.png"); print(js("document.documentElement.scrollWidth")); b.close()
