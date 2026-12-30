// 首次開啟的教學：依手機與開啟方式顯示
const KEY = "zw_guide_v1";
export const guideSeen = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } };
export const markGuide = () => { try { localStorage.setItem(KEY, "1"); } catch (e) {} };

function env() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const installed = !!window.Android || navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const web = /^https?:/.test(location.protocol);
  const line = / Line\//i.test(ua);
  return { ios, android, needInstall: web && !installed && (ios || android), line };
}

const step = (n, body) => `<div class="gstep"><b>${n}</b><div>${body}</div></div>`;

export function guideHtml(page) {
  const e = env();
  if (page === 1 && e.needInstall) {
    const safari = e.ios ? "Safari" : "Chrome";
    return `<div class="guide"><h2>先放到手機桌面</h2>
      ${e.line ? `<div class="gwarn">你現在是在 LINE 裡面打開的，請先換成 ${safari}，再照下面做。</div>` : ""}
      ${step("①", `用 <em>${safari}</em> 打開這個網址<small>在 LINE 裡的話，先選「用 ${safari} 開啟」</small>`)}
      ${step("②", e.ios ? `按「分享」鈕 <span class="gshare">⬆︎</span>，再選「<em>加入主畫面</em>」<small>找不到時，把分享選單往上滑</small>` : `按右上角「⋮」，再選「<em>加到主畫面</em>」`)}
      ${step("③", `以後都點桌面的「<em>紫</em>」字打開，<em>再開始輸入名冊</em>`)}
      ${step("④", `偶爾按「<em>匯出備份</em>」，${e.ios ? "存到「檔案」或傳給自己" : "把備份檔存起來"}`)}
      <button class="gbtn" data-guide="2">下一步：怎麼使用</button></div>`;
  }
  return `<div class="guide"><h2>三步就會用</h2>
    ${step("①", `<em>填生日</em><small>點「新增一筆」的格子，填姓名、性別、生日、時辰，填完自動存</small>`)}
    ${step("②", `<em>按「看盤」</em><small>看這個人的命盤和總結</small>`)}
    ${step("③", `<em>點任一格</em><small>看那一宮的白話解說；上面的按鈕可以看流年、流月</small>`)}
    <button class="gbtn" data-guide="done">開始使用</button>
    ${e.needInstall ? `<button class="gbtn sub" data-guide="1">‹ 回上一步：放到桌面</button>` : ""}
    <p class="gnote">以後按上方「說明」可以再看一次</p></div>`;
}
