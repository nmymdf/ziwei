"""看盤：聽懂生日、排盤、攔錯。不需要模型。"""
import datetime as dt
import pytest
from butler import ziwei as z


@pytest.mark.parametrize("said,date,hour,gender", [
    ("幫我看命盤，國曆1983年9月20日晚上8點，女", "1983-9-20", 10, "女"), ("民國72年9月20日 戌時 女生", "1983-9-20", 10, "女"),
    ("1990/1/2 半夜12點 男", "1990-1-2", 0, "男"), ("1990/1/2 23:30 男", "1990-1-2", 12, "男"), ("1990-1-2 凌晨1點 男", "1990-1-2", 1, "男"),
    ("1990.1.2 中午12點 男", "1990-1-2", 6, "男"), ("1990/1/2 下午3點 男", "1990-1-2", 8, "男")])
def test_birth(said, date, hour, gender):
    b = z.birth(said)
    assert (b["date"], b["hour"], b["gender"]) == (date, hour, gender) and not b["lunar"]


def test_ask_what_is_missing_then_continue():
    r = z.Reader()
    assert r.wants("幫我看紫微命盤") and "出生年月日" in r.answer(None, "幫我看紫微命盤", None, None, None, None)
    assert r.wants("1983年9月20日 戌時") and "男生還是女生" in r.answer(None, "1983年9月20日 戌時", None, None, None, None)
    assert r.wants("女生") and "模型" in r.answer(None, "女生", None, None, None, None)
    assert r.wants("那今年呢") and not r.wants("幫我找保險的文件") and not z.Reader().wants("今年要去哪裡玩")
    assert "日期好像不對" in z.Reader().answer(None, "看命盤 1983年2月31日 子時 女", None, None, None, None)


@pytest.mark.parametrize("kind", ["natal", "decadal", "yearly", "monthly", "daily"])
def test_chart(kind):
    d = z.chart(z.birth("1983年9月20日 戌時 女"), kind, dt.date(2026, 12, 29))
    assert d["age"] == 44 and "巨門化權在命宮" in d["brief"] and "【現在】" in d["brief"] and "undefined" not in d["brief"]


def test_many_charts():
    for i in range(40):
        d = z.chart({"date": f"{1935 + i * 2}-{1 + i % 12}-{1 + i % 28}", "hour": i % 13, "gender": "男女"[i % 2], "lunar": i % 3 == 0}, "yearly", dt.date(2026, 6, 1))
        assert "看盤筆記" in d["brief"] and "NaN" not in d["brief"]


def test_wrong_and_scary_sentences_removed():
    b = z.chart(z.birth("1983年9月20日 戌時 女"), "natal", dt.date(2026, 12, 29))["brief"]
    t = "你看得見別人沒看見的事。你命宮沒有主星。天同化忌在夫妻宮，所以辛苦。你恐怕會離婚。貪狼化忌在兄弟宮，那是你的牽掛。"
    assert z.clean(t, b) == "你看得見別人沒看見的事。貪狼化忌在兄弟宮，那是你的牽掛。"


def test_when():
    d = dt.date(2026, 12, 29)
    assert z.when("明年運勢", d).year == 2027 and z.when("流年2030", d).year == 2030 and z.when("下個月", d) == dt.date(2027, 1, 15) and z.when("今年", d) == d


def test_age_and_child():
    k = z.chart(z.birth("2017年6月21日 子時 男"), "natal", dt.date(2026, 12, 29))
    assert k["age"] == 10 and "這孩子" in k["mind"] and k["brief"].count("歲（") == 1
    assert z._js("zwAge", "這孩子現在十二歲，他三歲時就會走。", k["brief"]) == "這孩子現在十歲，他三歲時就會走。"
    assert "一律稱「您」" in z.chart(z.birth("1949年11月8日 未時 女"), "yearly", dt.date(2026, 12, 29))["ask"]


def test_from_chat(tmp_path):
    """聊天裡說要看盤，就走看盤，不碰檔案工具；錯的句子重寫。"""
    from butler.agent import Agent
    from butler.db import DB
    class Fake:
        n = 0
        def chat(self, msgs, tools=None, on_text=lambda t: None, stop=lambda: False, max_tokens=700, must=False, temperature=0.3):
            assert tools is None
            self.n += 1
            t = "你心裡有疑，也有光。天同化忌在夫妻宮，所以辛苦。" if self.n == 1 else "你把人看得很重。"
            on_text(t)
            return {"text": t, "calls": []}
    a, seen = Agent(DB(tmp_path / "t.db"), Fake()), []
    out = a.ask("幫我看命盤，國曆1983年9月20日晚上8點，女", seen.append)
    assert "虛歲" in out and "你把人看得很重。" in out and not any("天同化忌" in s for s in seen + [out])
    a.open(None)
    assert not a.reader.on
