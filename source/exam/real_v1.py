import sys,time,datetime as dt; sys.path.insert(0,"/tmp/la")
from butler import ziwei as z; from butler.llm import Engine; from butler.agent import tw
e=Engine("/home/claude/engine/llama_cpp_python-0.3.38/vendor/llama.cpp/build/bin/llama-server",f"/home/claude/models/Qwen3.5-{sys.argv[1]}-Q4_K_M.gguf"); e.start(300)
Q=["2017年6月21日 子時 男 本命","1949年11月8日 未時 女 本命","1991年4月5日 巳時 男 今年","2008年12月12日 酉時 女 這個月","1972年8月19日 寅時 男 本命"]
try:
    for i in sys.argv[2].split(","):
        r=z.Reader(); t=time.time(); s=r.answer(e,"看命盤 "+Q[int(i)],lambda t:None,lambda s:None,lambda:False,tw); print(f"##### {sys.argv[1]} {Q[int(i)]} {time.time()-t:.0f}秒\n{s}\n",flush=True)
finally: e.close()
