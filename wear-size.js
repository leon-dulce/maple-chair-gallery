// 編輯欄大小（桌機）：拖左緣調寬度，拖預覽下面那條調預覽高度；連點兩下回預設。由 theme.js 載入。
(() => {
  const panel = document.querySelector('.wear'), stage = panel?.querySelector('.w-stage');
  if (!stage) return;
  const KEY = 'mapleWearSize', root = document.documentElement, DEF = { w: 340, h: 290 };
  const limits = () => ({ w: [300, Math.max(300, Math.min(640, innerWidth - 640))], h: [150, Math.max(150, innerHeight - 380)] });
  let size = { ...DEF };
  try { size = { ...DEF, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* 沒有紀錄或讀不到：用預設 */ }

  const style = document.createElement('style');
  style.textContent = `
    .w-grip, .w-split { display:none; }
    @media (min-width:1100px) {
      .w-grip { display:block; position:absolute; z-index:3; top:0; bottom:0; left:0; width:10px; cursor:ew-resize; touch-action:none; }
      .w-grip::after { content:""; position:absolute; left:2px; top:50%; width:4px; height:48px; margin-top:-24px; border-radius:2px; background:var(--muted); opacity:.55; }
      .w-split { display:flex; flex:none; align-items:center; justify-content:center; height:14px; margin:2px 14px 0; cursor:ns-resize; touch-action:none; }
      .w-split::after { content:""; width:48px; height:4px; border-radius:2px; background:var(--muted); opacity:.55; }
      :is(.w-grip, .w-split):is(:hover, :focus-visible, .drag)::after { background:var(--accent); opacity:1; }
    }
    @media (min-width:1100px) {
      .wear { container:wear / inline-size; }
      /* 拉寬：按鈕、字和間距跟著放寬 */
      @container wear (min-width:430px) {
        .w-head { padding:18px 22px 14px; }
        .wear .w-stage, .wear .w-split { margin-left:22px; margin-right:22px; }
        .wear .w-bar, .wear .w-more { gap:10px; padding:12px 22px; }
        .wear :is(.w-bar, .w-more) button { min-height:46px; font-size:16px; }
        .wear .w-hair { padding-left:22px; padding-right:22px; }
        .wear .w-add { gap:8px; padding:4px 22px 16px; }
        .wear .w-add p { font-size:15px; margin-bottom:2px; }
        .wear .w-add button { min-height:40px; font-size:15px; }
        .wear .w-list { padding:0 22px; }
        .wear .w-list li { grid-template-columns:56px minmax(0,1fr) auto; gap:6px 14px; padding:14px 0; }
        .wear .w-list li > canvas { width:56px; height:56px; }
        .wear .w-list .w-t b { font-size:17px; }
        .wear .w-list .w-t span { font-size:15px; line-height:2; }
        .wear .w-act button { width:42px; height:42px; }
      }
      /* 再寬：部件清單排兩欄卡片 */
      @container wear (min-width:540px) {
        .wear .w-list { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); align-content:start; gap:10px; padding:14px 22px; }
        .wear .w-list li { align-content:start; gap:8px 12px; padding:12px; border:1px solid var(--line); border-radius:.8rem; }
        .wear .w-list li > .w-act { grid-column:1 / -1; justify-content:flex-end; }
        .wear .w-list li > :is(.w-dots, .w-say) { grid-column:1 / -1; }
        .wear .w-list li > .w-t { grid-column:2 / -1; }
      }
    }
    /* 沒自己調過高度時，預覽隨寬度變高 */
    @media (min-width:1100px) and (min-height:601px) { .wear .w-stage { height:var(--wear-stage, clamp(290px, 62cqw, max(290px, 34vh))); } }
  `;
  document.head.appendChild(style);

  function apply() {
    const lim = limits();
    const fit = (k) => Math.round(Math.max(lim[k][0], Math.min(lim[k][1], size[k])));
    // 沒調過就不寫變數，窄一點的視窗照原本的預設
    size.w === DEF.w ? root.style.removeProperty('--wear-w') : root.style.setProperty('--wear-w', fit('w') + 'px');
    size.h === DEF.h ? root.style.removeProperty('--wear-stage') : root.style.setProperty('--wear-stage', fit('h') + 'px');
  }
  const keep = () => {
    try { localStorage.setItem(KEY, JSON.stringify(size)); } catch { /* 無痕模式：這次有效 */ }
    dispatchEvent(new Event('resize'));                 // 左邊的卡片重新排欄數
  };

  function handle(cls, label, key, read, keys) {
    const h = document.createElement('div');
    h.className = cls;
    h.tabIndex = 0;
    h.setAttribute('role', 'separator');
    h.setAttribute('aria-label', label);
    h.setAttribute('aria-orientation', key === 'w' ? 'vertical' : 'horizontal');
    h.title = label + '（拖曳；連點兩下回預設）';
    const set = (v) => { const [lo, hi] = limits()[key]; size[key] = Math.round(Math.max(lo, Math.min(hi, v))); apply(); };
    h.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const from = read(), x = e.clientX, y = e.clientY;
      const move = (m) => set(from + (key === 'w' ? x - m.clientX : m.clientY - y));
      const up = () => { h.removeEventListener('pointermove', move); h.classList.remove('drag'); keep(); };
      h.setPointerCapture(e.pointerId);
      h.classList.add('drag');
      h.addEventListener('pointermove', move);
      h.addEventListener('pointerup', up, { once: true });
      h.addEventListener('pointercancel', up, { once: true });
    });
    h.addEventListener('keydown', (e) => {
      const step = keys[e.key];
      if (!step) return;
      e.preventDefault();
      set(read() + step * 20);
      keep();
    });
    h.addEventListener('dblclick', () => { size[key] = DEF[key]; apply(); keep(); });
    return h;
  }
  panel.appendChild(handle('w-grip', '調整編輯欄寬度', 'w', () => panel.getBoundingClientRect().width, { ArrowLeft: 1, ArrowRight: -1 }));
  stage.after(handle('w-split', '調整預覽高度', 'h', () => stage.getBoundingClientRect().height, { ArrowDown: 1, ArrowUp: -1 }));
  apply();
  addEventListener('resize', apply);
})();
