// 畫面上的物品代碼：後面加複製圖示，點一下只複製代碼。由 theme.js 載入。
// 卡片、大圖說明、對話框、編輯欄都是頁面程式隨時重畫的，所以用 MutationObserver 補上。
(() => {
  const WHERE = '.card, .cell, dialog, #detail, .wear';        // 代碼只會出現在這些地方
  const SKIP = 'button:not(.cid), a, select, option, script, style, .count, #count, .chips, .kinds, .pager, .code-copy';
  // 一般是 5～9 位數（件數、年份、日期不算）；傷害字型的字型編號是 4 位，只在 .ids 裡認
  const codes = (el) => el.closest('.ids') ? /(?<![\d,.\/:#-])\d{4,9}(?![\d,.\/:-])/g : /(?<![\d,.\/:#-])\d{5,9}(?![\d,.\/:-])/g;

  const style = document.createElement('style');
  style.textContent = `
    .code-copy { cursor:pointer; white-space:nowrap; display:inline-block; margin:.15em .1em; padding:.3em .8em; line-height:1.5;
      border:1px solid currentColor; border-radius:999px; }
    /* 編輯欄和對話框的列很窄，膠囊小一點 */
    :is(.wear, dialog li, dialog tr, .w-list) .code-copy { padding:.05em .55em; margin:0 .1em; }
    .code-copy::after { content:"⧉"; display:inline-block; margin-left:.25em; opacity:.75; font-size:.95em; text-decoration:none; }
    .code-copy:hover { background:rgba(127,170,210,.28); }
    .code-copy:focus-visible { outline:2px solid currentColor; outline-offset:1px; }
    .code-copy.done { background:#2f8a4a; color:#fff; }
    .code-copy.done::after { content:"✓"; opacity:1; font-weight:700; }   /* 寬度和圖示差不多，版面不會跳 */
  `;
  document.head.appendChild(style);

  function mark(node) {
    const parent = node.parentElement;
    if (!parent || !parent.closest(WHERE) || parent.closest(SKIP)) return;
    const text = node.textContent, found = [...text.matchAll(codes(parent))];
    if (!found.length) return;
    const wrap = document.createElement('span');   // 整段包成一個元素，flex 版面才不會被拆開
    let at = 0;
    for (const m of found) {
      const b = Object.assign(document.createElement('span'), { className: 'code-copy', textContent: m[0], tabIndex: 0, title: '複製代碼 ' + m[0] });
      b.setAttribute('role', 'button');
      wrap.append(text.slice(at, m.index), b);
      at = m.index + m[0].length;
    }
    wrap.append(text.slice(at));
    node.replaceWith(wrap);
  }
  function scan(root) {
    if (root.nodeType === 3) return mark(root);
    if (root.nodeType !== 1) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (walk.nextNode()) if (/\d{4}/.test(walk.currentNode.textContent)) list.push(walk.currentNode);
    list.forEach(mark);
  }
  scan(document.body);
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'characterData') scan(r.target);
      else r.addedNodes.forEach(scan);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  async function copy(el) {
    const code = el.textContent;
    try { await navigator.clipboard.writeText(code); } catch {
      const box = Object.assign(document.createElement('textarea'), { value: code });
      (el.closest('dialog') || document.body).appendChild(box);
      box.select();
      const ok = document.execCommand('copy');
      box.remove();
      if (!ok) return prompt('複製這個代碼：', code);
    }
    el.classList.add('done');
    el.title = '已複製';
    setTimeout(() => { el.classList.remove('done'); el.title = '複製代碼 ' + code; }, 1200);
  }
  // 在最外層先攔下來：點代碼不能同時打開大圖或關掉對話框
  const hit = (e) => {
    const el = e.target.closest?.('.code-copy');
    if (!el || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    copy(el);
  };
  addEventListener('click', hit, true);
  // 代碼那一塊文字區（卡片下方、大圖說明）點偏了什麼都不做：只有點圖片才開大圖
  addEventListener('click', (e) => {
    const t = e.target;
    if (!t.closest || t.closest('button, a, input, select, label, [role=button], img, canvas')) return;
    const card = t.closest('#grid .card, main .cell');
    let zone = t;
    if (card) { while (zone !== card && zone.parentElement !== card) zone = zone.parentElement; }
    else if (!t.closest('dialog')) return;
    if (zone === card) return;
    const near = card ? zone.querySelector('.code-copy') : t.querySelector(':scope > span > .code-copy');
    if (near) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  addEventListener('keydown', hit, true);
})();
