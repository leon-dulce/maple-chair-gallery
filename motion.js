// 互動動畫：卡片進場、換版本滑動、「穿上」飛進編輯欄、收藏星星、點角色會跳。由 theme.js 載入，只放本機。
// 系統設定「減少動態效果」時只保留淡入。不用任何外部函式庫（CSS + Web Animations API）。
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.16,1,.3,1)';
  const move = (el, frames, opt) => el.animate(frames, { duration: 260, easing: EASE, fill: 'backwards', ...opt });

  const style = document.createElement('style');
  style.textContent = `
    dialog[open] { animation:m-pop .22s ${EASE}; }
    @keyframes m-pop { from { opacity:0; scale:.96; } }
    button:not(:disabled) { transition:scale .12s ${EASE}; }
    button:not(:disabled):active { scale:.95; }
    .w-stage canvas { cursor:pointer; }
    .m-fly { position:fixed; z-index:60; pointer-events:none; object-fit:contain; image-rendering:pixelated; filter:drop-shadow(0 8px 14px rgba(0,0,0,.45)); }
    .m-spark { position:fixed; z-index:60; pointer-events:none; width:7px; height:7px; border-radius:2px; background:var(--gold, #e9c46a); rotate:45deg; }
    @media (prefers-reduced-motion:no-preference) {
      .card .stage img, .card canvas { transition:scale .22s ${EASE}; transform-origin:50% 100%; }
      .card:hover .stage img, .card:focus-within .stage img { scale:1.07; }
    }
    @media (prefers-reduced-motion:reduce) { dialog[open] { animation:none; } button:active { scale:1; } }
  `;
  document.head.appendChild(style);

  // 卡片進場：一批依序浮上來（總延遲有上限）；打字搜尋時不播，免得每個字都閃一次
  let batch = [], queued = false;
  const enter = () => {
    queued = false;
    const list = batch.filter((c) => c.isConnected && !c.dataset.swap); batch = [];
    if (document.activeElement?.matches('input[type=search], input[type=text], input:not([type])')) return;
    list.slice(0, 40).forEach((c, i) => move(c, calm.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 300, delay: Math.min(i, 11) * 28 }));
  };
  new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.matches('.card')) batch.push(n); else if (n.firstElementChild) batch.push(...n.querySelectorAll('.card'));
    }
    if (batch.length && !queued) { queued = true; queueMicrotask(enter); }
  }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });

  // 卡片換版本：新圖從按的那一側滑進來（頁面的切換程式呼叫）
  window.motionSwap = (card, dir) => {
    const img = card.querySelector('.stage img');
    if (img) move(img, calm.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: dir * 36 + 'px 0' }, { opacity: 1, translate: '0 0' }], { duration: 240 });
  };

  const bounce = (el) => el && !calm.matches && move(el, [{ scale: 1 }, { scale: 1.09, offset: .4 }, { scale: 1 }], { duration: 360 });

  // 穿上：卡片上的圖沿弧線飛進編輯欄（手機飛到下方的按鈕），讓人看得到東西穿到哪裡
  function fly(src, from) {
    const stage = document.querySelector('.w-stage');
    const open = document.documentElement.classList.contains('wear-on');
    const target = (open && stage) || document.querySelector('.w-open');
    if (!target) return;
    const to = target.getBoundingClientRect();
    if (!to.width) return;
    const size = Math.min(150, Math.max(from.width, from.height, 48));
    const ghost = Object.assign(new Image(), { src, alt: '', className: 'm-fly' });
    const x = from.left + from.width / 2 - size / 2, y = from.top + from.height / 2 - size / 2;
    Object.assign(ghost.style, { left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px' });
    document.body.appendChild(ghost);
    const dx = to.left + to.width / 2 - size / 2 - x, dy = to.top + to.height * .62 - size / 2 - y;
    ghost.animate([
      { translate: '0 0', scale: 1, opacity: 1 },
      { translate: `${dx * .5}px ${Math.min(dy, 0) - 90}px`, scale: .95, opacity: 1, offset: .5 },
      { translate: `${dx}px ${dy}px`, scale: .35, opacity: .2 },
    ], { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.then(() => { ghost.remove(); bounce(target.querySelector('canvas') || target); });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.wear-btn');
    if (!b || calm.matches) return;
    const box = b.closest('.card, .zoom-item, dialog, li, article') || b.parentElement;
    const img = box.querySelector('.stage img, img');
    if (!img || !img.currentSrc) return;
    const from = img.getBoundingClientRect(), src = img.currentSrc;
    const count = () => document.querySelectorAll('.w-list li.new').length;
    const before = count();
    let tries = 0;   // 圖層是按了才載入：等編輯欄真的多出東西才飛（卸下不飛）
    const wait = () => { if (count() > before) fly(src, from); else if (++tries < 30) setTimeout(wait, 60); };
    setTimeout(wait, 0);
  }, true);

  document.addEventListener('click', (e) => {
    // 點角色：跳一下
    const stage = e.target.closest('.w-stage canvas');
    if (stage && !calm.matches) move(stage, [{ translate: '0 0' }, { translate: '0 -18px', offset: .4 }, { translate: '0 0', offset: .75 }, { translate: '0 -4px', offset: .88 }, { translate: '0 0' }], { duration: 520, easing: 'ease-out' });
    // 收藏：星星彈一下，灑幾個小亮點
    const fav = e.target.closest('.fav');
    if (fav && !calm.matches) {
      const r = fav.getBoundingClientRect(), id = fav.closest('.card')?.dataset.id;
      setTimeout(() => {
        const now = fav.isConnected ? fav : document.querySelector(`.card[data-id="${id}"] .fav`);
        if (now?.getAttribute('aria-pressed') !== 'true') return;
        move(now, [{ scale: 1 }, { scale: 1.45, offset: .35 }, { scale: 1 }], { duration: 380 });
        for (let i = 0; i < 6; i++) {
          const dot = Object.assign(document.createElement('i'), { className: 'm-spark' });
          Object.assign(dot.style, { left: r.left + r.width / 2 - 3 + 'px', top: r.top + r.height / 2 - 3 + 'px' });
          document.body.appendChild(dot);
          const a = i / 6 * Math.PI * 2;
          dot.animate([{ translate: '0 0', opacity: 1 }, { translate: `${Math.cos(a) * 30}px ${Math.sin(a) * 30}px`, opacity: 0, scale: .3 }], { duration: 480, easing: EASE }).finished.then(() => dot.remove());
        }
      }, 0);
    }
  });
})();
