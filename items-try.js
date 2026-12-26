// 點裝單品頁：卡片和大圖改成「編輯欄目前的造型換上這件單品」。由 wear.js 載入。
// 讀不到圖層或沒有穿戴圖的單品，維持原本的預覽圖。
(() => {
  const W = window.WearRoom, grid = document.getElementById('grid'), dlg = document.getElementById('dlg');
  if (!W || !grid || !dlg) return;
  const S = W.Scene;
  const SKIP = ['Seat'];                        // 椅子和騎寵會改變姿勢、把單品擠得很小
  let outfit = {}, key = '';
  const live = new Map();                       // 畫布 → { id, key, sc, sign }
  const waiting = new Set();

  const style = document.createElement('style');
  style.textContent = '#grid .stage.tried { position:relative; } #grid .stage.tried > img { visibility:hidden; }' +
    '#grid .stage > canvas { position:absolute; inset:0; width:100%; height:100%; }' +
    '#dlg > canvas { display:block; margin:0 auto; width:min(560px,86vw); height:min(520px,70vh); }';
  document.head.appendChild(style);

  async function build(id) {
    const d = await W.load(W.styleOf(id)).catch(() => null);
    if (!d || !d.s || !W.wearable(id)) return null;
    const look = { ...outfit };
    if (d.s === 'Overall') { delete look.Coat; delete look.Pants; }
    if (d.s === 'Coat' || d.s === 'Pants') {
      delete look.Overall;
      for (const s of ['Coat', 'Pants']) look[s] ??= W.PLAIN[s];      // 原本穿套服時，另一半補素色
    }
    look[d.s] = id;
    const sc = await S.build(look, W.state().txt);
    return sc.lost.includes(d.s) ? null : sc;
  }

  /** 整套看得到為準，角色最多放大 2 倍（按「放大」時 4 倍） */
  function paint(cv, v, t) {
    const dpr = devicePixelRatio || 1, width = Math.round(cv.clientWidth * dpr), height = Math.round(cv.clientHeight * dpr);
    if (!width || !height) return;
    const now = S.at(v.sc, t), sign = now.step + '|' + now.fx.join() + '|' + width + 'x' + height;
    if (sign === v.sign) return;
    v.sign = sign;
    if (cv.width !== width || cv.height !== height) { cv.width = width; cv.height = height; }
    const [x0, y0, x1, y1] = v.sc.all, pad = 10 * dpr, big = document.getElementById('zoom')?.getAttribute('aria-pressed') === 'true';
    const most = Math.round(2 * dpr) * (big || cv.parentElement === dlg ? 2 : 1), fit = Math.min((width - pad) / (x1 - x0), (height - pad) / (y1 - y0));
    const z = fit >= most ? most : fit >= 1 ? Math.floor(fit * 4) / 4 : fit;
    const x = Math.max(pad / 2 - x0 * z, Math.min(width - pad / 2 - x1 * z, width / 2 - v.sc.mid * z));
    S.paint(cv, v.sc, now, { z, x: Math.round(x), y: Math.round((height - (y0 + y1) * z) / 2) });
  }

  let busy = false;
  async function fill() {
    if (busy) return;
    busy = true;
    for (const card of waiting) {
      waiting.delete(card);
      const stage = card.querySelector('.stage'), img = stage?.querySelector('img'), mine = key;
      if (!card.isConnected || !img) continue;
      let cv = stage.querySelector('canvas');
      if (cv && live.get(cv)?.key === mine) continue;
      const sc = await build(Number(card.dataset.id)).catch(() => null);
      if (mine !== key) { waiting.add(card); continue; }
      if (!sc) { cv?.remove(); stage.classList.remove('tried'); continue; }
      if (!cv) {
        cv = document.createElement('canvas');
        cv.className = 'try';
        cv.setAttribute('role', 'img');
        cv.setAttribute('aria-label', '目前的造型換上' + img.alt);
        stage.appendChild(cv);
      }
      stage.classList.add('tried');
      live.set(cv, { key: mine, sc, sign: '' });
      paint(cv, live.get(cv), 0);
    }
    busy = false;
  }

  const shown = new Set();
  const seen = new IntersectionObserver((list) => {
    for (const x of list) {
      if (x.isIntersecting) { shown.add(x.target); waiting.add(x.target); } else { shown.delete(x.target); waiting.delete(x.target); }
    }
    fill();
  }, { rootMargin: '200px' });
  function watch() {
    seen.disconnect(); shown.clear(); waiting.clear();
    for (const cv of live.keys()) if (!cv.isConnected) live.delete(cv);
    grid.querySelectorAll('.card').forEach((c) => seen.observe(c));
  }
  new MutationObserver((records) => { if (records.some((r) => r.target === grid)) watch(); }).observe(grid, { childList: true });

  function update() {
    const { on, hide, txt } = W.state();
    const look = Object.fromEntries(Object.entries(on).filter(([s]) => !hide.includes(s) && !SKIP.includes(s)));
    const next = JSON.stringify([look, txt]);
    if (next === key) return;
    outfit = look; key = next;
    shown.forEach((c) => waiting.add(c));
    fill();
  }
  addEventListener('wearchange', update);

  // 大圖：頁面自己的點擊處理先開對話框，這裡再換成合成畫面
  let big = null;
  grid.addEventListener('click', async (e) => {
    const card = e.target.closest('.card');
    if (!card || !dlg.open) return;
    const sc = await build(Number(card.dataset.id)).catch(() => null);
    if (!sc || !dlg.open) return;
    big?.remove();
    const cv = big = document.createElement('canvas');
    cv.className = 'try';
    dlg.prepend(cv);
    document.getElementById('dlgImg').style.display = 'none';
    live.set(cv, { key, sc, sign: '' });
    paint(cv, live.get(cv), 0);
  });
  dlg.addEventListener('close', () => { if (big) { live.delete(big); big.remove(); big = null; } document.getElementById('dlgImg').style.display = ''; });

  function tick(t) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    const at = W.still.matches ? 0 : t;
    for (const [cv, v] of live) {
      if (cv === big || shown.has(cv.closest('.card'))) paint(cv, v, at);
    }
  }
  update();
  watch();
  requestAnimationFrame(tick);
})();
