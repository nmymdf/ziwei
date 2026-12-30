import json,quickjs,sys
def js(n,*a):
    c=quickjs.Context(); c.eval(open("/tmp/ziwei.js",encoding="utf8").read()); return json.loads(c.get(n)(*a))
if __name__=="__main__":
    b={"date":"1972-8-19","hour":2,"gender":"男","when":"2026-12-30"}
    o=js("zwOpen",json.dumps(b)); print(o["chart"]); print(len(o["chart"]))
    for k,p in [("palace","財帛宮"),("decadal",None),("age",None),("yearly","夫妻宮"),("monthly",None),("daily",None)]:
        print("\n=====",k,p); print(js("zwView",json.dumps({**b,"kind":k,**({"palace":p} if p else {})}))["focus"])
