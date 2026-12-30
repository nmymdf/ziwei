"""看盤：排盤和牽動關係由程式算（assets/ziwei.js，離線），解讀由本機 AI 看完整張盤後自己寫；寫錯星位的句子會被攔下來重寫。"""
from __future__ import annotations
import datetime as dt
import json
import re
from pathlib import Path

JS = Path(__file__).with_name("assets") / "ziwei.js"
ZHI = "子丑寅卯辰巳午未申酉戌亥"
ASKED = re.compile(r"紫微|命盤|算命|看盤|排盤|大限|流年|流月|流日")
MODES = (("daily", r"流日|今天|今日|明天"), ("monthly", r"流月|這個?月|本月|下個?月"), ("yearly", r"流年|今年|明年|後年|(?<!\d)20\d\d年?的?(運|流年)|這一?年"), ("decadal", r"大限|這十年|十年"), ("natal", r"一生|本命|命格|這輩子|整體"))
# 不說死、病、離婚的預言，也不叫人買賣
NEVER = re.compile(r"(會|將|恐|難逃|注定|必定|必然)[^。，]{0,8}(死|喪命|過世|早逝|短命|罹患|得癌|離婚|破產|橫禍|血光)|壽(命|元)(只|不|到)|(買進|賣出|加碼|進場)[^。]{0,6}(股|基金|房)")



def _js(name, *args):
    import quickjs
    c = quickjs.Context()
    c.eval(JS.read_text(encoding="utf-8"))
    return json.loads(c.get(name)(*args))


def birth(text, old=None):
    """從一句話裡聽出生日、時辰、性別；聽不到的留給下一句補。"""
    b, t = dict(old or {}), text.translate(str.maketrans("０１２３４５６７８９：", "0123456789:"))
    m = re.search(r"(?P<roc>民國)?\s*(?P<y>\d{2,4})\s*[年/\-.]\s*(?P<leap>閏)?(?P<m>\d{1,2})\s*[月/\-.]\s*(?P<d>\d{1,2})", t)
    if m:
        y = int(m["y"])
        y = y + 1911 if m["roc"] or y < 130 else y
        try:
            if not (1900 <= y <= dt.date.today().year and 1 <= int(m["m"]) <= 12 and 1 <= int(m["d"]) <= 31):
                raise ValueError
            b["lunar"] = bool(re.search(r"農曆|陰曆|舊曆", t))
            if not b["lunar"]:
                dt.date(y, int(m["m"]), int(m["d"]))
            b.update(date=f"{y}-{int(m['m'])}-{int(m['d'])}", leap=bool(m["leap"]))
        except ValueError:
            b["bad"] = "這個日期好像不對，請再說一次出生年月日。"
        t = t[:m.start()] + " " + t[m.end():]
    if h := re.search(rf"([早晚夜]?)([{ZHI}])時", t):
        b["hour"] = 12 if h[2] == "子" and h[1] in ("晚", "夜") else ZHI.index(h[2])
    elif h := re.search(r"(凌晨|清晨|早上|上午|中午|下午|傍晚|晚上|半夜|深夜)?\s*(\d{1,2})\s*(?:點|時|:)", t):
        n = int(h[2])
        if n <= 24:
            if h[1] in ("下午", "傍晚", "晚上", "半夜", "深夜") and 1 <= n < 12 and not (h[1] in ("半夜", "深夜") and n < 6):
                n += 12
            elif h[1] in ("晚上", "半夜", "深夜", "凌晨") and n == 12:
                n = 0
            b["hour"] = 12 if n == 23 else 0 if n in (0, 24) else (n + 1) // 2
    if g := re.search(r"[男女]", t):
        b["gender"] = g[0]
    return b


def missing(b):
    return "、".join(w for k, w in (("date", "出生年月日（國曆或農曆）"), ("hour", "出生時間"), ("gender", "男生還是女生")) if k not in b)


def mode(text, old="natal"):
    return next((k for k, p in MODES if re.search(p, text)), old)


def when(text, today=None):
    """要看哪一天、哪一月、哪一年。"""
    d = today or dt.date.today()
    if "明天" in text:
        return d + dt.timedelta(days=1)
    if re.search(r"下個?月", text):
        return (d.replace(day=1) + dt.timedelta(days=32)).replace(day=15)
    n = 1 if "明年" in text else 2 if "後年" in text else 0
    if m := re.search(r"(?<!\d)(20\d\d)\s*年?的?(運|流年)|流年\s*(20\d\d)", text):
        n = int(m[1] or m[3]) - d.year
    return dt.date(d.year + n, 7, 1) if n else d


def chart(b, kind, day):
    return _js("zwBrief", json.dumps({**b, "mode": kind, "when": day.isoformat()}, ensure_ascii=False))


def wrong(text, brief):
    return [(x["s"], x["why"]) for x in _js("zwWrong", text, brief)]


def _sentences(t):
    return re.findall(r"[^。！？\n]*[。！？]?[」』]?\n*", t)


def clean(text, brief, tw=lambda t: t):
    """拿掉說錯星位的、嚇人的、重複的句子。"""
    bad, seen, out = {s.strip() for s, _ in wrong(text, brief)}, set(), []
    for s in _sentences(text):
        k = re.sub(r"\W", "", s)
        if s.strip() in bad or NEVER.search(s) or (len(k) > 8 and k in seen):
            out.append("\n" if s.endswith("\n") else "")
            continue
        seen.add(k)
        out.append(s)
    return re.sub(r"\n{3,}", "\n\n", "".join(out)).strip()


def write(engine, data, on_text=lambda t: None, stop=lambda: False, tw=lambda t: t):
    """寫一篇。邊寫邊顯示整句，錯的不會閃過去；最後把錯的句子重寫一次，還是錯就拿掉。"""
    msgs = [{"role": "system", "content": data["mind"]}, {"role": "user", "content": data["brief"] + "\n\n" + data["ask"]}]
    last = [0]
    def show(t):
        i = max(t.rfind(x) for x in "。！？") + 1
        if i > last[0]:
            last[0] = i
            on_text(clean(_js("zwAge", tw(t[:i]), data["brief"]), data["brief"]))
    text = _js("zwAge", tw(engine.chat(msgs, None, show, stop, max_tokens=1800, temperature=0.6)["text"].strip()), data["brief"])
    if stop():
        return clean(text, data["brief"])
    for s, why in wrong(text, data["brief"])[:4]:
        ask = f"這是解盤文章裡的一句話，裡面有一個地方和命盤不符：{why}。\n請保留原來的語氣和意思，把這一句改對，或改成只講這個人、不提星。只回那一句話，不要說明。\n\n{s.strip()}"
        new = tw(engine.chat([{"role": "user", "content": ask}], None, lambda t: None, stop, max_tokens=200)["text"].strip())
        if new and "\n" not in new and len(new) < 2 * len(s) + 20 and not wrong(new, data["brief"]):
            text = text.replace(s.strip(), new if new[-1] in "。！？" else new + "。", 1)
    return clean(text, data["brief"])


class Reader:
    """記得這次對話裡在看誰的盤（只放在記憶體，關掉就忘）。"""
    def __init__(self):
        self.b, self.kind, self.on = {}, "natal", False

    def wants(self, text):
        if ASKED.search(text) and not re.search(r"是什麼|什麼是|準不準|準嗎|相信|迷信", text):
            return True
        if self.on and missing(self.b):                       # 正在等他補資料
            return bool(set(birth(text)) - {"lunar", "leap", "bad"})
        return self.on and len(text) <= 14 and mode(text, "") != ""      # 「那今年呢」

    def answer(self, engine, text, on_text, on_step, stop, tw):
        fresh = birth(text)
        if "date" in fresh:
            self.b = {}                                       # 換了一個人
        self.b, self.on = birth(text, self.b), True
        self.kind = mode(text, "natal" if "date" in fresh else self.kind)
        if bad := self.b.pop("bad", ""):
            return bad
        if lack := missing(self.b):
            return f"好，我來看盤。還要告訴我{lack}。"
        if not engine:
            return "看盤要用到 AI 模型。請先到設定裡裝好模型，我再幫你看。"
        on_step("排盤，看整張盤")
        try:
            data = chart(self.b, self.kind, when(text))
        except Exception:                                     # 日期不存在（例如農曆沒有三十）
            self.b.pop("date", None)
            return "這個生日排不出命盤，請再確認一次年月日，還有是國曆或農曆。"
        head = f"（{data['solar']}，農曆{data['lunar']}，{data['time']}，{self.b['gender']}，虛歲 {data['age']}）\n\n"
        body = write(engine, data, lambda t: on_text(head + t), stop, tw)
        out = head + (body or "這一篇我沒有寫好，請再叫我看一次。") + "\n\n（命盤看的是傾向，給你想事情用，不是證明過的預測。）"
        on_text(out)
        return out
