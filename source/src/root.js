// 一生的結怎麼走到這一題，他又拿哪一樣本事來解。由程式推好再交給 AI：
// 不推給它，它就只看這一宮，寫出來人人都像（寫三份留一份那次，六份稿沒有一份說到她的結會壓到感情）。
// 取法是忌轉忌的路、三方四正，和生年化祿的落宮；話是 Claude 照常理寫的，不是古書原文。
import { m12, pn } from "./brief.js"; import { natalHua } from "./analyze.js"; import { trail, SIDE } from "./whole.js";
const FEAR = { 命宮: "跟自己過不去，老怕自己想錯、做得不夠好", 兄弟宮: "怕同伴之間分不清、不公平", 夫妻宮: "怕最親的人不懂他", 子女宮: "怕帶出來的人、做出來的東西不像樣", 財帛宮: "怕錢不夠，抓在手上才安心", 疾厄宮: "什麼都自己吞，撐到身體來討", 遷移宮: "怕出門在外被看輕", 僕役宮: "怕人情還不完、被人利用", 官祿宮: "怕事情沒做到位，收不了手", 田宅宮: "怕家不安穩", 福德宮: "靜不下來，一個人時想得最多", 父母宮: "怕長輩和上頭的人不認可他" };
const USE = { 命宮: "他自己拿得定主意，想清楚了就不用問人", 兄弟宮: "他有同輩的緣，找一個信得過的同伴一起商量、一起分擔，不要一個人想", 夫妻宮: "最親的人是他的福氣，先回去跟那個人講清楚", 子女宮: "他帶得起後輩、做得出東西，把事情交給教得會的人，或拿作品說話", 財帛宮: "他對錢有手感，把數目一筆一筆列出來，心就定了", 疾厄宮: "他的身體肯幫忙，睡飽、走一走再決定，不要在累的時候拿主意", 遷移宮: "他出門就有路，走出去看一看、問一問，比坐在家裡想有用", 僕役宮: "他人緣好，開口託朋友介紹、幫忙，就會有路", 官祿宮: "他做事有一套，照做事的規矩一步一步來，就不會亂", 田宅宮: "家是他的靠頭，先把家裡顧穩，外頭的事就好辦", 福德宮: "他靜得下來，放一個晚上，自己就想通了", 父母宮: "上頭的人肯疼他，先去請教一位信得過的長輩" };
export function rootTo(a, i) {
  const nat = natalHua(a), side = j => `「${SIDE[pn(a.palaces[j])]}」`, k = nat.find(h => h.hua === "忌").idx, path = trail(a, k).path, at = path.indexOf(i), gap = m12(k - i), back = trail(a, i).path.includes(k), next = path[1], name = pn(a.palaces[k]);
  const how = at === 0 ? "這件事正是那個結的所在，所以他在這裡最用心，也最累" : at > 0 ? `結是一路壓過來的：${(at > 2 ? [k, next, i] : path.slice(0, at + 1)).map(side).join("，再到")}。他在這件事上的為難，根都在那裡` : gap === 6 ? `${side(k)}正對著${side(i)}，這件事一動，就碰到那個結` : gap === 4 || gap === 8 ? `${side(k)}和${side(i)}是同一口氣，這件事一緊，那個結也跟著緊` : back ? `這件事不順，最後會繞回${side(k)}` : "他是帶著這個結來看這件事的";
  const near = at >= 0 || gap === 6 || gap === 4 || gap === 8 || back, hit = next !== undefined && next !== i ? next : -1, mate = [k, hit].some(j => j >= 0 && pn(a.palaces[j]) === "夫妻宮") && pn(a.palaces[i]) !== "夫妻宮";
  const good = ["祿", "權", "科"].map(x => nat.find(h => h.hua === x).idx).find(j => j !== i && j !== k) ?? nat.find(h => h.hua === "祿").idx, lu = nat.find(h => h.hua === "祿").idx;
  const strong = at === 0 || at === 1 || gap === 6; // 結真的壓在這一題上，才說得到底
  return { near, strong, knot: `他一生的結在${side(k)}：${FEAR[name]}。${how}${hit >= 0 && strong ? `。結一緊，最先跟著受累的是${side(hit)}` : ""}${mate ? "（說到伴侶，要用「若你身邊有伴」）" : ""}`, use: `${good === i ? "這件事本來就是他的甜頭，本事也在" : lu === i ? "這件事本來就是他的甜頭。再加上" : "他解這件事的本事在"}${side(good)}：${USE[pn(a.palaces[good])]}`,
    musts: strong ? [`這件事的根，在他${FEAR[name]}`] : [] };
}
