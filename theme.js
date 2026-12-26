// 外觀：版面、配色與元件比照使用者的 maple-kms-s5 網頁（只放本機，發布時排除）。
(() => {
  const root = document.documentElement;
  root.dataset.skin = 'map';

  // ---------- 圖示（線條式，24×24） ----------
  const PATHS = {
    chair: '<path d="M6 11V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6"/><path d="M4 11h16v4H4z"/><path d="M6 15v6M18 15v6"/>',
    medal: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
    shirt: '<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0z"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M20 4 8.1 15.9"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 10-12h-7z"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    filter: '<path d="M3 4h18l-7 9v6l-4 2v-8z"/>',
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>',
    layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/>',
    film: '<path d="M4 4h16v16H4z"/><path d="m10 9 5 3-5 3z"/>',
    hash: '<path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/>',
    play: '<path d="m7 4 13 8-13 8z"/>',
    ghost: '<path d="M5 21V10a7 7 0 0 1 14 0v11l-2.5-2-2 2-2.5-2-2.5 2-2-2z"/><path d="M9.5 10h.01M14.500 10h.01"/>',
    tree: '<path d="m12 3 5 7h-3l5 7H5l5-7H7zM12 17v4"/>',
    snow: '<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
    sparkle: '<path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 15v6M16 18h6"/>',
    flower: '<circle cx="12" cy="12" r="2.5"/><path d="M12 9.500a3.2 3.2 0 1 1 0-6 3.2 3.2 0 0 1 0 6zM14.500 12a3.2 3.2 0 1 1 6 0 3.2 3.2 0 0 1-6 0zM12 14.500a3.2 3.2 0 1 1 0 6 3.2 3.2 0 0 1 0-6zM9.500 12a3.2 3.2 0 1 1-6 0 3.2 3.2 0 0 1 6 0z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19"/>',
    leaf: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM4 21c3-6 6-9 11-12"/>',
    heart: '<path d="M12 20s-8-4.500-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6.500-8 11-8 11z"/>',
    cake: '<path d="M4 21V12h16v9zM4 16c3 2 5-2 8 0s5 2 8 0M12 12V8M12 3v2"/>',
    school: '<path d="m2 9 10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
    paw: '<circle cx="6" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M12 11c-3 0-6 4-5 7s3 1 5 1 4 2 5-1-2-7-5-7z"/>',
    food: '<path d="M6 3v8M3.500 3v5a2.500 2.500 0 0 0 5 0V3M6 11v10M17 3c-3 2-3 8 0 10v8"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    monster: '<path d="M4 13a8 8 0 0 1 16 0c0 5-4 8-8 8s-8-3-8-8zM6 7 4 3l5 2M18 7l2-4-5 2M9 13h.01M15 13h.01M9.500 17h5"/>',
    book: '<path d="M12 6v15M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 2 2-3 6-3 9-2V5c-3-1-7-1-9 1z"/>',
    hat: '<path d="M7 16V7c0-3 10-3 10 0v9M3 17c4 3 14 3 18 0M7 12h10"/>',
    shoe: '<path d="M3 7v11h18v-2c0-3-4-3-7-4l-3-5-3 2zM3 15h18"/>',
    sword: '<path d="M20 4 9 15M20 4h-5M20 4v5M6 12l6 6M8 16l-4 4"/>',
    cape: '<path d="M8 3h8l4 18c-5-2-11-2-16 0zM9 3c1 3 5 3 6 0"/>',
    glove: '<path d="M7 21v-4l-3-5c-1-2 1-3 2.500-1.500L8 12V4a2 2 0 0 1 4 0 2 2 0 0 1 4 1v1a2 2 0 0 1 3 1.500V15l-2 6z"/>',
    glasses: '<circle cx="6.500" cy="14" r="3.500"/><circle cx="17.500" cy="14" r="3.500"/><path d="M10 14c1-1.500 3-1.500 4 0M3 14l2-8M21 14l-2-8"/>',
    tag: '<path d="M3 12V3h9l9 9-9 9zM7.500 7.500h.01"/>',
    chat: '<path d="M4 4h16v12H10l-6 5z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    male: '<circle cx="10" cy="14" r="6"/><path d="m14.500 9.500 5.500-5.500M14 4h6v6"/>',
    female: '<circle cx="12" cy="9" r="6"/><path d="M12 15v7M9 19h6"/>',
    copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    horn: '<path d="M3 10v4h3l10 5V5L6 10zM19 9v6"/>',
    image: '<path d="M3 4h18v16H3zM3 17l5-5 4 4 4-5 5 6"/><circle cx="8.500" cy="8.500" r="1.500"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    sort: '<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>',
    up: '<path d="m5 15 7-7 7 7"/>',
    left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    save: '<path d="M6 4h12v16l-6-4-6 4z"/>',
    share: '<path d="M12 15V4M8 8l4-4 4 4M5 12v8h14v-8"/>',
    download: '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>',
    trash: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/>',
    hanger: '<path d="M9.500 6.500a2.500 2.500 0 1 1 3.700 2.200c-.8.4-1.200.9-1.200 1.800"/><path d="M12 10.500 3.300 16.200c-1.300.9-.7 2.800.8 2.800h15.800c1.500 0 2.100-1.900.8-2.800z"/>',
    eyeoff: '<path d="M4 4l16 16M9.900 5.200A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.700M6.500 6.700A16 16 0 0 0 2 12s4 7 10 7a9.500 9.500 0 0 0 4.500-1.200M10 10a3 3 0 0 0 4.100 4.100"/>',
  };
  const svg = (name) => '<svg class="th-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PATHS[name] + '</svg>';
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const $q = (s) => document.querySelector(s);
  const num = (n) => Number(n).toLocaleString('en-US');

  // ---------- 這一頁是哪一頁 ----------
  const file = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
  const SITE = [['index', '椅子', 'chair'], ['titles', '稱號', 'medal'], ['cash', '點裝', 'shirt'], ['beauty', '髮型臉型', 'scissors'], ['damage', '傷害字型', 'bolt'], ['effects', '特效', 'sparkle'], ['mounts', '騎寵', 'paw'], ['overview', '總覽', 'layers']];
  // 同一個分頁底下的子分頁；第一個就是分頁本身
  const SUBS = {
    titles: [['titles', '稱號', 'medal'], ['medals', '勳章', 'star'], ['nametags', '名牌戒指', 'tag'], ['chatrings', '聊天戒指', 'chat']],
    cash: [['cash', '商城套組包', 'bag'], ['periods', '時尚隨機箱（歷代套組）', 'box'], ['items', '點裝單品', 'hat'], ['rings', '名牌＋聊天戒指', 'tag']],
    beauty: [['beauty', '髮型與臉型', 'scissors'], ['skins', '膚色', 'sun']],
    effects: [['effects', '身上特效', 'sparkle'], ['emotes', '聊天表情', 'chat']],
    mounts: [['mounts', '騎寵', 'paw'], ['androids', '機器人', 'gear']],
  };
  const tabOf = Object.keys(SUBS).find((k) => SUBS[k].some(([f]) => f === file)) ?? file;
  const PLAIN_PAGE = ['emotes', 'skins', 'androids'].includes(file);

  // 每頁的標題與列表名稱（引言和數字卡依使用者要求拿掉）
  function pageTitle() {
    const PLAIN = { medals: '勳章', nametags: '名牌戒指', chatrings: '聊天戒指', skins: '膚色', items: '點裝單品', rings: '名牌＋聊天戒指', emotes: '聊天表情', mounts: '騎寵', androids: '機器人', index: '椅子', titles: '稱號' };
    if (PLAIN[file]) return PLAIN[file] + '圖鑑';
    return { effects: '特效圖鑑', overview: '物品總覽', cash: '商城點裝套組', periods: '歷代時尚隨機箱套組', beauty: '髮型與臉型圖鑑' }[file] ?? '傷害字型圖鑑';
  }

  // ---------- 重排版面 ----------
  const header = $q('header'), main = $q('main'), footer = $q('footer');

  // 頁首：只留標題列和作者；頁面自己的資料說明列不顯示
  const meta = $q('#meta');
  if (meta) meta.hidden = true;
  // 「非官方粉絲作品」標籤依使用者要求拿掉（頁尾聲明還在）；作者另起一行
  $q('header .badge')?.remove();
  document.title = document.title.replace(/新楓之谷\s*/, '');   // 瀏覽器分頁上的名稱
  // 標題旁的彩色閃亮字，樣式照使用者的裝備強化計算機網站
  const sneak = el('span', 'sneak', '泡沫猛1熊男甲蟲王者 芋頭丸c/憨仔/欸洨');
  $q('header h1')?.after(sneak);
  sneak.after(el('span', 'head-break'), el('span', 'badge author', '作者：吶嚕尬尬c'));
  document.head.appendChild(el('style', '', `
    .head-break { flex-basis:100%; height:0; }
    header .top { row-gap:0 !important; align-content:flex-start; }
    header .badge.author { margin-top:4px; }
    .sneak { display:inline-block; position:relative; margin:0 .9rem 0 .4rem; font-size:.82rem; font-weight:900; letter-spacing:.06em; white-space:nowrap;
      background:linear-gradient(90deg,#ff6b6b,#ffd166,#8fe388,#5bd2f2,#b794f6,#ff6bd6,#ff6b6b) 0 0/300% 100%; -webkit-background-clip:text; background-clip:text; color:transparent;
      animation:rbflow 4s linear infinite, glint 2.4s ease-in-out infinite; }
    .sneak::before, .sneak::after { content:"✦"; position:absolute; color:#fff7c2; font-size:.7rem; pointer-events:none; animation:twinkle 1.8s ease-in-out infinite; }
    .sneak::before { left:-.8rem; top:-.35rem; }
    .sneak::after { right:-.9rem; bottom:-.3rem; font-size:.6rem; animation-delay:.9s; }
    @keyframes rbflow { to { background-position:300% 0; } }
    @keyframes glint { 0%, 100% { filter:drop-shadow(0 0 0 transparent); } 50% { filter:drop-shadow(0 0 6px rgba(255,255,255,.75)); } }
    @keyframes twinkle { 0%, 100% { opacity:0; transform:scale(.4) rotate(0); } 50% { opacity:1; transform:scale(1.2) rotate(90deg); } }
    @media (prefers-reduced-motion:reduce) { .sneak, .sneak::before, .sneak::after { animation:none; } }
    @media (max-width:560px) { .sneak { font-size:.76rem; margin:0 .9rem; } }`));

  // 分頁列：移出頁首，捲動時固定在上方
  const nav = header.querySelector('nav');
  nav.className = 'pages';
  nav.setAttribute('aria-label', '圖鑑頁面');
  nav.innerHTML = SITE.map(([f, n, i]) => '<a href="' + f + '.html"' + (f === tabOf ? ' aria-current="page"' : '') + '>' + svg(i) + n + '</a>').join('');
  header.after(nav);

  const tools = header.querySelector('.tools'), chips = header.querySelector('.chips'), other = header.querySelector('.hub-other'), sub = header.querySelector('.hub-tabs');
  const intro = main.querySelector('.intro');
  if (chips && window.GALLERY?.entries && (file === 'effects' || PLAIN_PAGE) && !window.GALLERY.entries.some((e) => e.themes?.length)) chips.style.display = 'none';   // 沒有主題分類的頁不放這一排
  // <main> 整個搬進列表區塊：髮型臉型頁會重畫 main 的內容，外層版面不能放在它裡面
  const page = el('div', 'page');
  main.before(page);

  intro?.remove();
  const top = [el('h2', 'title', pageTitle())];
  sub?.remove();   // hub.js 的分頁列只有兩頁，換成完整的
  if (SUBS[tabOf]) top.push(Object.assign(el('nav', 'hub-tabs', SUBS[tabOf].map(([f, n, i]) => '<a href="' + f + '.html"' + (f === file ? ' aria-current="page"' : '') + '>' + svg(i) + n + '</a>').join('')), { ariaLabel: '同類圖鑑' }));

  const filters = el('section', 'panel p-filter');
  filters.append(...[tools, chips, other].filter(Boolean));
  if (chips && chips.style.display !== 'none') {
    const more = el('button', 'chips-more', '顯示全部主題');
    more.type = 'button';
    more.setAttribute('aria-expanded', 'false');
    more.onclick = () => { const all = chips.classList.toggle('all'); more.textContent = all ? '收起主題' : '顯示全部主題'; more.setAttribute('aria-expanded', all); };
    chips.after(more);
    const fit = () => { more.hidden = chips.children.length <= 6; };
    fit(); new MutationObserver(fit).observe(chips, { childList: true });
  }
  // 商城套組包不顯示分類標籤，只留「我的最愛」（頁面程式仍會寫入 #chips，所以只隱藏不移除）
  if (file === 'cash' && chips) chips.style.display = 'none';
  const results = el('section', 'panel p-list');
  results.appendChild(main);
  page.append(...top, filters, results);

  // 上一頁／下一頁
  const at = SITE.findIndex(([f]) => f === tabOf);
  const prev = SITE[at - 1], next = SITE[at + 1];
  const link = (p, dir) => p ? '<a href="' + p[0] + '.html">' + (dir === 'left' ? svg('left') + p[1] : p[1] + svg('right')) + '</a>' : '<span></span>';
  page.after(el('div', 'pagenav', link(prev, 'left') + link(next, 'right')));
  addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest?.('input, select, textarea, button, [role=button], .wear') || $q('dialog[open]')) return;
    const to = e.key === 'ArrowLeft' ? prev : next;
    if (to) location.href = to[0] + '.html';
  });

  // 點整張卡片（或圖）才會開大圖的頁面：鍵盤也要能聚焦、按 Enter 或空白鍵打開
  const OPENS = '#grid .card, .zoomable';
  const reach = () => {
    for (const e of document.querySelectorAll(OPENS)) {
      if (e.hasAttribute('tabindex') || e.querySelector(':scope > .open, :scope > .info-open') || !(e.matches('.zoomable') || e.querySelector('img, canvas'))) continue;
      e.tabIndex = 0;
      e.setAttribute('aria-label', (e.dataset.cap || e.querySelector('.name, .n, b')?.textContent || '') + '，按 Enter 看大圖');
    }
  };
  reach();
  new MutationObserver(reach).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
  addEventListener('keydown', (ev) => {
    if ((ev.key !== 'Enter' && ev.key !== ' ') || !ev.target.matches?.(OPENS)) return;
    ev.preventDefault();
    ev.target.click();
  });

  // 上方分頁列是固定的：鍵盤把焦點移過去時，要留出它的高度
  const bar = document.querySelector('nav.pages');
  if (bar) new ResizeObserver(() => { document.documentElement.style.scrollPaddingTop = /sticky|fixed/.test(getComputedStyle(bar).position) ? bar.offsetHeight + 8 + 'px' : ''; }).observe(bar);

  // 翻頁會把翻頁列整排重做，鍵盤焦點會掉到 body：放回同一顆（到頭或到尾就放在目前頁碼）
  addEventListener('click', (ev) => {
    const b = ev.target.closest?.('button'), pager = b?.closest('[id*=pager], .pager');
    if (!pager || ev.detail !== 0) return;                     // detail 0＝用鍵盤按的
    const label = b.textContent, Q = '[id*=pager], .pager', at = [...document.querySelectorAll(Q)].indexOf(pager);      // 翻頁列本身也可能重建
    setTimeout(() => {
      if (document.activeElement !== document.body) return;
      const all = [...(document.querySelectorAll(Q)[at]?.querySelectorAll('button') ?? [])];
      (all.find((x) => x.textContent === label && !x.disabled) || all.find((x) => x.matches('[aria-pressed=true], [aria-current]')) || all.find((x) => !x.disabled))?.focus();
    });
  }, true);

  const toTop = el('button', 'totop', svg('up'));
  toTop.type = 'button';
  toTop.setAttribute('aria-label', '回到最上面');
  toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  toTop.hidden = true;
  addEventListener('scroll', () => { toTop.hidden = scrollY < 600; }, { passive: true });
  document.body.appendChild(toTop);

  document.querySelector('#zoom')?.insertAdjacentHTML('afterbegin', svg('zoom'));
  document.querySelector('#play')?.insertAdjacentHTML('afterbegin', svg('play'));

  // 髮型臉型清單：所有圖用同一倍率，依角色腳底位置對齊，超出框的部分裁掉（點開看全圖）
  // 位置表由 tools/beauty-anchors.py 產生
  if (file === 'beauty' && typeof fit === 'function' && typeof render === 'function') {
    const original = fit;
    fit = (img) => {
      const box = img.parentElement, frame = box.closest('.all .cell .box');
      if (!frame) return original(img);
      const e = FILES.get(Number(box.dataset.job));
      if (!e || !img.naturalWidth) return;
      const d = devicePixelRatio || 1;
      const z = Math.max(1, Math.round((innerWidth <= 760 ? 3 : 4) * (state.zoom ? 1.5 : 1) * d)) / d;
      const [ax, ay] = window.BEAUTY_ANCHOR?.[box.dataset.job] ?? [e.width / 2, e.height];
      // 髮型看全身：腳踩在框底；臉型看頭：把臉放在框中央（腳底往上約 44 像素）
      // 單邊特別長的圖（長馬尾、特效）往有空白的那側挪，盡量不裁掉
      const inside = (at, size, room) => Math.round(Math.min(Math.max(at, Math.min(0, room - size)), Math.max(0, room - size)));
      const left = inside(frame.clientWidth / 2 - ax * z, e.width * z, frame.clientWidth);
      const top = state.kind === 'face' ? Math.round(frame.clientHeight / 2 - (ay - 44) * z) : inside(frame.clientHeight - 12 - ay * z, e.height * z, frame.clientHeight);
      box.style.cssText = 'position:absolute;inset:0;width:auto;height:auto;overflow:hidden';
      for (const i of box.querySelectorAll('img')) i.style.cssText = 'position:absolute;left:' + left + 'px;top:' + top + 'px;width:' + e.width * z + 'px;height:' + e.height * z + 'px;max-width:none;margin:0';
    };
    const anchors = el('script', '');
    anchors.src = 'beauty-anchor.js';
    anchors.onload = anchors.onerror = () => render();
    document.head.appendChild(anchors);
  }

  // 傷害字型：頁面原本讓數字比一列高 25%，第一列上緣會超出框，改成不超過一列
  if (file === 'damage' && typeof fit === 'function') {
    const original = fit;
    fit = (c, w, h, most) => original(c, w, h * 0.8, most);
  }

  // ---------- 小標籤與按鈕的圖示 ----------
  // 依文字挑圖示；頁面重畫後由 MutationObserver 再補上
  const RULES = [
    [/^其他/, 'box'], [/^服裝/, 'shirt'], [/清除/, 'close'], [/^全部/, 'grid'], [/萬聖/, 'ghost'], [/聖誕/, 'tree'], [/冬季/, 'snow'], [/新年/, 'sparkle'], [/春季/, 'flower'], [/夏日/, 'sun'], [/秋季/, 'leaf'],
    [/情人節/, 'heart'], [/生日|週年/, 'cake'], [/學校/, 'school'], [/動物|寵物/, 'paw'], [/美食/, 'food'], [/音樂/, 'music'], [/怪物/, 'monster'], [/立體書|雜誌/, 'book'],
    [/^帽子/, 'hat'], [/^套服/, 'shirt'], [/^鞋子/, 'shoe'], [/^武器/, 'sword'], [/^披風/, 'cape'], [/^手套/, 'glove'], [/^臉飾/, 'glasses'],
    [/特效/, 'sparkle'], [/椅子/, 'chair'], [/名牌/, 'tag'], [/聊天框/, 'chat'], [/閃亮彗星|大賞/, 'star'], [/美容院/, 'scissors'], [/^合作聯名/, 'heart'], [/時尚隨機箱/, 'box'],
    [/人工確認|比對/, 'check'], [/整套預覽/, 'eye'], [/自動整理/, 'gear'], [/待確認|非官方/, 'info'], [/第 \d+ 期|^符號/, 'hash'], [/^20\d\d|依期別/, 'clock'],
    [/^新$/, 'sparkle'], [/^男(版|款)?$/, 'male'], [/^女(版|款)?$/, 'female'], [/^髮型/, 'scissors'], [/^臉型/, 'eye'], [/^單元/, 'box'], [/^一般/, 'layers'],
    [/動態/, 'film'], [/複製/, 'copy'], [/關閉/, 'close'], [/官網公告/, 'horn'], [/巴哈/, 'chat'], [/官方原圖/, 'image'],
  ];
  const TARGETS = '.chips button, .seg button, .vtab, .tag, .chip, .badge, .links a, #dlg summary, .icon-btn, .d-bar button, #dlgClose, h2.year, #detail .d-group h3';
  function decorate() {
    for (const h of document.querySelectorAll('h2.lane')) {
      const m = !h.querySelector('small') && h.textContent.match(/^(.*?)（(.*)）$/);
      if (m) { h.textContent = m[1]; h.appendChild(el('small', '', '')).textContent = m[2]; }
    }
    for (const e of document.querySelectorAll(TARGETS)) {
      if (e.querySelector(':scope > .th-ic')) continue;
      const text = e.textContent.trim();
      if (!text || /^[★☆✕‹›]/.test(text)) continue; // 已經有符號
      const name = RULES.find(([re]) => re.test(text))?.[1] ?? (e.matches('.vtab, h3') ? 'shirt' : e.matches('.chips button, .tag, .chip') ? 'tag' : null);
      if (name) e.insertAdjacentHTML('afterbegin', svg(name));
    }
  }
  decorate();
  new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });

  // ---------- 樣式 ----------
  const SERIF = '"Noto Serif CJK TC","Noto Serif TC","Songti TC",serif';
  const R = ':root[data-skin="map"]';
  const searchIcon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#d3ccbd" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>');
  const mask = (name) => 'url("data:image/svg+xml,' + encodeURIComponent(svg(name).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor', '#e8a87c')) + '")';
  const selects = { series: 'layers', sort: 'sort', motion: 'film', eyes: 'eye', hairs: 'scissors' };
  const selectCss = Object.entries(selects).map(([id, i]) => R + ' .panel > .tools select#' + id + ' { padding-left:2.3rem; background:var(--bg) ' + mask(i) + ' .7rem center / 1.05rem no-repeat; }').join('\n');
  const css = `
R, R.dark { --bg:#182030; --card:#222c3c; --soft:#2b374a; --ink:#f5f0e6; --muted:#d3ccbd; --line:rgba(245,240,230,.17); --accent:#e8a87c; --tag:#e8a87c; --gold:#e8cd8a; --on:#1a2230; --sage:#a9c8a3; --blue:#9cc0dd; --mauve:#c9b1d6; --rose:#e8aab4; --stage:#222c3c; --stage-a:#222c3c; --stage-b:#222c3c; --floor:#1e2838; color-scheme:dark; }
R body { margin:0; background:var(--bg); color:var(--ink); font-size:17px; font-family:"Noto Sans CJK TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif; letter-spacing:.01em; }
R ::selection { background:var(--accent); color:var(--on); }
R .th-ic { width:1.1em; height:1.1em; flex:none; vertical-align:-.18em; }
R .th-ic { pointer-events:none; }
R :is(.tag, .chip, .badge, .links a, #dlg summary, .icon-btn, .d-bar button, #dlgClose, h2.year, #detail h3, .vtab) > .th-ic { margin-right:.3em; }
R .panel > .chips button .th-ic { color:var(--accent); }
R .panel .chips button[aria-pressed=true] .th-ic { color:var(--on); }
R .seg button > .th-ic { margin-right:.35em; }
R :is(header, nav.pages, .page, .pagenav, footer) { box-sizing:border-box; }
R { --gutter:clamp(.65rem, 2vw, 2.5rem); }
R :is(nav.pages, .page, .pagenav, footer) { width:auto; max-width:none; margin-inline:var(--gutter); }

/* 頁首 */
R header { position:static; background:#1e2838; backdrop-filter:none; border-bottom:1px solid var(--line); padding:12px var(--gutter); }
R header .top { display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin:0; }
R h1 { display:flex; align-items:center; gap:11px; margin:0; font:800 1.8rem/1.6 SERIF; letter-spacing:.05em; }
R h1::before { content:""; width:1.9rem; height:1.9rem; flex:none; background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20128%20128%22%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%3E%3ClinearGradient%20id%3D%22SVG7dTlUsTI%22%20x1%3D%2264.466%22%20x2%3D%2264.466%22%20y1%3D%2291.429%22%20y2%3D%22112.358%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23df7c1a%22/%3E%3Cstop%20offset%3D%22.348%22%20stop-color%3D%22%23cf721b%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23a6581c%22/%3E%3C/linearGradient%3E%3Cpath%20fill%3D%22url%28%23SVG7dTlUsTI%29%22%20d%3D%22M59.686%20122.154c.2.99%201.31%201.87%204.39%202.07s5.15-.3%205.23-1.95c.09-1.65-1.14-3.49-1.34-4.88s-.99-10.74-1.19-15.61s-.36-14.16-.36-14.16l-4.07.43s.06%209.65-.14%2014.52s-1.01%2012.01-1.11%2013.89c-.09%201.71-1.83%203.61-1.41%205.69%22/%3E%3CradialGradient%20id%3D%22SVGadiYhbee%22%20cx%3D%2265.836%22%20cy%3D%2238.176%22%20r%3D%2262.079%22%20gradientTransform%3D%22rotate%28180.773%20.01%2071.3%29scale%28-1%201.2816%29%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%22.002%22%20stop-color%3D%22%23ffbe06%22/%3E%3Cstop%20offset%3D%22.12%22%20stop-color%3D%22%23ffb907%22/%3E%3Cstop%20offset%3D%22.26%22%20stop-color%3D%22%23ffaa09%22/%3E%3Cstop%20offset%3D%22.412%22%20stop-color%3D%22%23ff920d%22/%3E%3Cstop%20offset%3D%22.571%22%20stop-color%3D%22%23ff7113%22/%3E%3Cstop%20offset%3D%22.679%22%20stop-color%3D%22%23ff5617%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23df1024%22/%3E%3C/radialGradient%3E%3Cpath%20fill%3D%22url%28%23SVGadiYhbee%29%22%20d%3D%22M64.396%2089.454s-5.57%206.36-9.55%208.75s-9.55%205.27-10.54%204.57s1.39-5.57%201.39-5.57s-8.32%201.88-17.53-.79c-8.82-2.55-14.09-6.37-13.69-7.47s4.57-1.69%208.65-3.28s9.55-4.18%209.55-4.18s-7.83-2.84-12.3-5.62s-7.29-5.41-7.39-6.31c-.1-.89%206.26-2.49%206.26-2.49s-3.48-2.39-6.07-10.14s-3.27-13.63-2.78-14.21c1.18-1.37%2011.73%202.28%2014.72%203.85c2.88%201.51%207.55%204.5%207.55%204.5s-.3-5.97.7-5.97c.99%200%203.58%202.39%205.87%205.37s9.05%2013.32%2010.74%2012.53c1.69-.8.09-5.78-2.28-10.67c-1.49-3.08-3.59-8.23-4.78-14.29c-1.18-6-.5-10.94.2-11.53c.7-.6%207.46%204.67%207.46%204.67s-.54-5.79.55-10.76s2.03-6.46%202.62-6.56c.6-.1%202.99%203.4%202.99%203.4s.92-4.95%202.91-8.43s3.75-5.09%204.64-5.09s3.52%203.49%204.71%207.17s1.88%206.73%201.88%206.73s1.51-3.09%202.18-3.2c.57-.09%202.58%202.16%203.57%207.43s.99%208.91.99%208.91s4.28-4.47%205.07-4.57c.8-.1%202.79%205.07%201.3%2012.13s-5.37%2013.88-6.27%2017.56c-.89%203.68-1.69%207.29-.2%207.69s3-4.1%206.18-9.08s7.54-10.21%208.14-9.82c.6.4%201.49%202.29%201.69%203.28s.3%202.88.3%202.88s4.57-3.08%208.55-4.57s12.93-4.77%2014.82-3.18s-1.49%2010.14-3.48%2014.52s-6.36%2010.93-6.36%2010.93s5.95%201.14%205.85%202.03s-4.95%204.89-9.33%207.18s-9.96%204.13-9.96%204.13s2.49%201.69%208.35%203.58c5.87%201.89%2010.74%202.49%2011.14%203.48s-2.29%204.47-11.24%206.86s-18.93%201.06-19.43%201.55c-.5.5%202.43%204.41%201.63%205.51s-6.17-.42-10.34-3.98c-5.35-4.56-9.63-9.43-9.63-9.43%22/%3E%3CradialGradient%20id%3D%22SVGhifEPdVR%22%20cx%3D%2265.7%22%20cy%3D%2286.334%22%20r%3D%2242.364%22%20gradientTransform%3D%22matrix%281%200%200%201.54133%200%20-46.736%29%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%22.42%22%20stop-color%3D%22%23df7c1a%22/%3E%3Cstop%20offset%3D%22.717%22%20stop-color%3D%22%23c0681b%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23a6581c%22/%3E%3C/radialGradient%3E%3Cpath%20fill%3D%22url%28%23SVGhifEPdVR%29%22%20d%3D%22M64.486%2091.914s1.82-1.4%205.59-2.16c2.07-.42%204.88-.47%207.95-.4c8.24.17%2017.03%201.71%2021.65%201.87c4.62.15%208.86%200%208.78-1s-7.16-.54-12.55-1.54s-13.17-2.08-16.41-2.23c-8.37-.41-10.09.77-10.09.77s10.78-9.55%2014.79-12.63s10.47-8.12%2016.41-13.4c5.17-4.6%2014.63-14.33%2014.02-15.17c-.62-.85-12.25%2010.24-16.48%2013.63c-4.24%203.39-9.85%207.6-18.55%2014.46s-13.34%2011.35-13.34%2011.35s-.69-25.8-.92-31.89c-.23-6.08-.23-28.87-.39-31.64s.39-14.26-1-14.19c-1.39.08-1.62%209.4-1.77%2014.1s-.15%2024.49-.31%2030.58s.23%2032.73.23%2032.73s-16.56-12.46-22.72-17.39s-16.47-14.18-17.86-15.34s-6.71-6.11-7.33-5.49s7.17%208.88%2010.1%2011.5s16.15%2014.09%2021.85%2018.78s12.88%209.92%2012.88%209.92s-6.78-.77-15.92.05c-6.93.62-13.43%201.42-16.28%201.65s-7.24.31-7.39.92c-.15.62%203.54%201.54%2010.94%201.08c7.39-.46%2011.26-.79%2016.64-1.05c7.32-.35%2012.02-.1%2013.86.36c1.85.46%203.62%201.77%203.62%201.77%22/%3E%3C/svg%3E") center/contain no-repeat; }
R header .badge { font-size:.8rem; color:var(--muted); border:1px solid var(--line); border-radius:999px; padding:1px 10px; }
R .head-note { display:flex; flex-wrap:wrap; gap:4px 22px; margin-top:8px; line-height:1.8; font-size:.98rem; color:var(--muted); }
R .head-note > * { margin:0; }
R .head-note > [hidden] { display:none; }
R .head-note > span { position:relative; padding-left:13px; }
R .head-note > span::before { content:""; position:absolute; left:0; top:.75em; width:5px; height:5px; border-radius:50%; background:var(--accent); opacity:.7; }

/* 分頁列 */
R nav.pages { position:sticky; top:0; z-index:6; display:flex; flex-wrap:wrap; gap:.5rem; padding:12px 0; margin-bottom:17px; background:rgba(24,32,48,.92); backdrop-filter:blur(8px); border-bottom:2px solid rgba(255,122,69,.55); }
R :is(nav.pages, .hub-tabs) a { display:inline-flex; align-items:center; gap:.45rem; box-sizing:border-box; min-height:3.2rem; padding:.55rem 1.25rem; margin:0; border:1px solid var(--line); border-radius:.6rem; background:transparent; color:var(--ink); font-size:1.15rem; font-weight:700; text-decoration:none; white-space:nowrap; transition:background .15s, border-color .15s, color .15s; }
R nav.pages a:nth-child(1) { --c:#e8a87c; } R nav.pages a:nth-child(2) { --c:#a9c8a3; } R nav.pages a:nth-child(3) { --c:#9cc0dd; } R nav.pages a:nth-child(4) { --c:#c9b1d6; } R nav.pages a:nth-child(5) { --c:#e8aab4; } R nav.pages a:nth-child(6) { --c:#f0d27a; } R nav.pages a:nth-child(7) { --c:#8fd0c4; }
R nav.pages a .th-ic { color:var(--c); width:1.15em; height:1.15em; }
R :is(nav.pages, .hub-tabs) a:hover { background:var(--soft); border-color:var(--c, var(--accent)); color:#fff; }
R :is(nav.pages, .hub-tabs) a[aria-current] { background:var(--c, var(--accent)); border-color:var(--c, var(--accent)); color:var(--on); }
R :is(nav.pages, .hub-tabs) a[aria-current] .th-ic { color:var(--on); }

/* 標題、引言、數字卡 */
R .panel > main { width:auto; max-width:none; margin:0; padding:0; }
R .page h2.title { margin:0 0 15px; padding:0 0 13px; border-bottom:2px solid var(--line); font:800 clamp(1.9rem,4vw,3rem)/1.2 SERIF; letter-spacing:.02em; text-wrap:balance; }
R .page h2.title::after { content:""; display:block; width:3.2rem; height:3px; margin-top:.7rem; border-radius:2px; background:var(--accent); }
R .page .lead { margin:0 0 28px; max-width:52em; font-size:1.12rem; line-height:1.9; text-wrap:pretty; color:var(--muted); background:none; border:0; padding:0; }
R .page .lead b { color:var(--ink); }
R .page .lead > span { display:block; }
R .page .lead > span + span { margin-top:6px; }
R .hub-tabs { display:flex; flex-wrap:wrap; gap:.4rem; margin:0 0 20px; border:0; }
R .hub-tabs a { border-radius:999px; min-height:2.4rem; }

/* 內容區塊：左側色條＋襯線小標 */
R .panel { margin:0 0 30px; padding:28px 32px; border:1px solid var(--line); border-left:4px solid var(--cc, var(--accent)); border-radius:.9rem; background:var(--card); }
R .p-list { --cc:var(--blue); }
R .panel > .tools { display:flex; flex-wrap:wrap; gap:.7rem; margin:0; padding:0; border:0; align-items:center; }
R .panel > .chips-more { display:none; }
R .panel > .chips-more[hidden] { display:none !important; }
R .panel > .chips { display:flex; flex-wrap:wrap; gap:.6rem; margin:16px 0 0; overflow:visible; justify-content:flex-start; }
R .panel > .hub-other { margin-top:12px; }
R .panel .count { margin:0 0 12px; color:var(--muted); }
R .panel .count b { color:var(--gold); }

/* 按鈕與輸入框 */
R .panel > .tools :is(input, select, button), R .panel > .chips button, R .pager button, R .pager a { box-sizing:border-box; min-height:3rem; padding:.45rem 1.1rem; border:1px solid var(--line); border-radius:.6rem; background:transparent; color:var(--ink); font-family:inherit; font-size:1.05rem; font-weight:700; line-height:1.4; cursor:pointer; }
R .panel > .tools :is(input, select) { background:var(--bg); font-weight:400; }
R .panel > .tools input[type=search] { min-width:min(320px,100%); cursor:text; }
R .panel > .tools > input[type=search] { padding-left:2.4rem; background:var(--bg) url("SEARCH") .75rem center / 1.05rem no-repeat; }
R .panel > .tools .search { flex:1 1 260px; min-width:0; }
R .panel > .tools .search::before, R .panel > .tools .search::after { content:none; }
R .panel > .tools .search input { width:100%; min-width:0; padding-left:2.4rem; background:var(--bg) url("SEARCH") .75rem center / 1.05rem no-repeat; }
R .panel > .tools :is(select, button) { white-space:nowrap; }
R .panel > .tools button, R .panel > .chips button { display:inline-flex; align-items:center; gap:.4rem; }
R .panel > .tools .seg button > .th-ic { margin-right:0; }
R .panel > .chips button { border-radius:999px; min-height:2.7rem; }
R :is(.panel > .tools button, .panel > .chips button, .pager button, .pager a):hover { background:var(--soft); border-color:var(--accent); }
R .panel :is(.tools, .chips) button[aria-pressed=true], R .pager [aria-current], R .pager button[aria-pressed=true] { background:var(--accent); border-color:var(--accent); color:var(--on); }
R .panel button[aria-pressed=true] .n { color:var(--on); }
R .panel .seg { display:inline-flex; border:0; }
R .panel .seg button { border-radius:0; }
R .panel .seg button:first-child { border-radius:.6rem 0 0 .6rem; }
R .panel .seg button:last-child { border-radius:0 .6rem .6rem 0; }
R #theme, R .skin-note, R #view { display:none !important; }
R .all .cell .box { position:relative; }
R :is(button, a, input, select, .open):focus-visible { outline:3px solid #9cc0dd; outline-offset:2px; }
R :is(#grid .card, .zoomable):focus-visible { outline:3px solid #9cc0dd; outline-offset:2px; }
R .card > .open:focus-visible { position:relative; outline-offset:-3px; }
R .card > .open:focus-visible::after { content:""; position:absolute; inset:0; z-index:5; border:3px solid #9cc0dd; border-radius:14px; pointer-events:none; }

/* 造型卡片 */
R main .grid { gap:20px; }
R .grid > .card :is(figcaption, .info) { font-size:.95rem; }
R .grid > .card .tag, R .grid .chip { font-size:.85rem; padding:2px 10px; }
R .grid > .card .vtab { font-size:.95rem; padding:4px 14px; }
R .grid > .card .links { font-size:.98rem; }
R .grid .cell .ids { font-size:.92rem; }
R .grid > .card :is(.sub > span:not(.tag), .meta > span:not(.tag), figcaption > span:not(.tag), .ids, .more) { font-size:.92rem; }
R .grid > .card .strip { gap:8px; flex-wrap:wrap; }
R .grid > .card .strip .ic { display:grid; place-items:center; width:34px; height:34px; flex:none; }
R .grid .cell > b, R .grid .cell b { font-size:1.02rem; }
R main .grid > :is(.card, .cell) { background:var(--soft); border:1px solid var(--line); border-radius:.85rem; overflow:hidden; box-shadow:none; transform:none; }
R main .grid > :is(.card, .cell):hover { border-color:var(--accent); box-shadow:none; transform:none; }
R .grid > .card .stage { background:var(--stage); }
R .grid > .card .stage { overflow:hidden; }   /* 卡片裡不出現捲軸；放大看在對話框裡 */
R .grid > .card, R .grid > .card * { scrollbar-width:none; }
R .grid > .card ::-webkit-scrollbar { display:none; }
R .grid > .card :is(figcaption, .info) { padding:8px 10px 10px; text-align:center; border-top:1px solid var(--line); flex:1; padding:12px 14px 16px; }
R .grid > .card :is(figcaption b, .info b, .name) { font-size:17px; font-weight:700; }
R .grid > .card :is(.meta, .chips) { justify-content:center; }
R .grid > .card .strip { justify-content:safe center; }
R .grid > .card :is(figcaption > span:not(.tag), .ids), R .grid .cell .ids { color:var(--gold); }
R .links { justify-content:center; }
R .grid .field { height:270px; }
R .links a, R footer a { color:var(--accent); }
R :is(.tag, .chip):not(.auto):not(.rc):not(.old) { background:var(--card); color:var(--muted); }
R .tag.rc { background:#1f3b36; color:#9fe0c4; }
R .tag.auto { background:#3f3520; color:#ffd166; }
R main :is(h2.year, .period > h2, .all > h2) { font-family:SERIF; font-weight:800; }

/* 髮型臉型 */
R main .all { background:none; border:0; box-shadow:none; padding:0; }
R main .grid > .cell { padding:0 0 8px; }
R .grid .cell .box, R main .all .cell .box { background:var(--stage); border-radius:0; margin-bottom:6px; }
R main .all .cell { background:var(--soft); padding:0 0 8px; }
R .grid .cell .swatches { padding:0 6px; gap:5px; }
R .grid .cell .swatches .sw.small { width:19px; height:19px; min-width:0; padding:0; }
R .cell.on .box, R .cell:hover .box, R .zoomable:hover .box { outline:0; }
R .grid > .cell.on { border:2px solid var(--accent); }
body.faces:not(.zoom) .grid { grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); }
body.faces:not(.zoom) .grid .cell .box { height:240px; }
body:not(.faces):not(.zoom) .grid:has(.cell) { grid-template-columns:repeat(auto-fill,minmax(270px,1fr)); }
body:not(.faces):not(.zoom) .grid .cell .box { height:330px; }

/* 再放大（1.5 倍）：框要跟著變大，才不會裁掉角色 */
R body.zoom:not(.faces) .grid:has(.cell) { grid-template-columns:repeat(auto-fill,minmax(min(440px,100%),1fr)); }
R body.zoom:not(.faces) .grid .cell .box { height:540px; }
R body.zoom.faces .grid { grid-template-columns:repeat(auto-fill,minmax(min(380px,100%),1fr)); }
R body.zoom.faces .grid .cell .box { height:360px; }

/* 點裝與歷代套組 */
R main .grid:has(> .card .strip), R main .grid:has(> .card .pic) { grid-template-columns:repeat(auto-fill,minmax(min(290px,100%),1fr)); }
R main .grid:has(> .card .sets-pic) { grid-template-columns:repeat(auto-fill,minmax(min(400px,100%),1fr)); }
@media (min-width:1100px) { R.wear-on main .grid:has(> .card .sets-pic) { grid-template-columns:repeat(auto-fill,minmax(330px,1fr)); } }      /* 編輯欄停在右邊時，歷代套組仍排兩欄以上 */
R main .grid:has(> .card .rounds) { grid-template-columns:repeat(auto-fill,minmax(min(400px,100%),1fr)); grid-auto-rows:1fr; }
R .grid > .card:has(.rounds) .name { min-height:2.8em; line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
R .grid > .card .rounds + .info { border-top:0; }
R .grid > .card .pic.sets-pic { aspect-ratio:136/96; flex:none; height:auto; min-height:0; }
R .grid > .card .pic.sets-pic img { min-width:0; min-height:0; }
R .grid:has(> .card .sets-pic) { grid-auto-rows:1fr; }
R .card:has(.sets-pic) .meta { min-height:4.2rem; align-content:flex-start; }
R .card:has(.sets-pic) .name { min-height:2.8em; }
R dialog#dlg { width:min(1180px,96vw); max-width:96vw; }
R #dlg .cols li small { white-space:nowrap; flex:none; min-width:4.6em; }
R #dlg .grp h3 { white-space:normal; overflow-wrap:anywhere; max-width:100%; box-sizing:border-box; line-height:1.5; }
R #dlg :is(.grp, .cols, .cols ul, .cols li, .stage.duo, .stage.duo figure) { min-width:0; max-width:100%; box-sizing:border-box; overflow-wrap:anywhere; }
R #dlg .stage.duo small.alt { display:block; max-width:22em; margin:4px auto 0; padding:2px 10px; border-radius:8px; background:rgba(20,26,40,.78); color:#f5f0e6; font-size:13.5px; line-height:1.5; }
R .grid > .card:has(.strip) .stage { height:310px; }
/* 商城卡片：切換列是預覽和說明之間獨立的一條；說明區用直排，底下的小圖示列貼底對齊 */
R .grid > .card .vtabs { background:rgba(24,32,48,.55); border-top-color:var(--line); }
R .grid > .card .vtabs .vtab { font-size:.95rem; padding:4px 6px; white-space:nowrap; }
R .grid > .card .vtabs .vtab .th-ic { margin-right:.25em; flex:none; }
R .grid > .card .vtabs { gap:6px; padding:8px; }
R .grid > .card:has(.strip) :is(figcaption, .info) { display:flex; flex-direction:column; align-items:center; }
R .grid > .card:has(.strip) :is(figcaption, .info) .sub { min-height:34px; }
R .grid > .card:has(.strip) .strip { margin-top:auto; padding-top:10px; min-height:44px; align-items:center; flex-wrap:nowrap; gap:6px; max-width:100%; }
R .grid > .card:has(.strip) .strip .ic { flex:0 1 34px; min-width:20px; }
R .grid > .card:has(.strip) .strip .more { flex:none; }
R .grid > .card .pic.sets-pic { padding:4px; gap:0; }
R .grid > .card .pic.sets-pic img { padding:1px !important; }
R .grid > .card .strip img { max-width:34px; max-height:34px; object-fit:contain; }
R main .grid:has(> .card > .field, > .card:not([data-tag], [data-chat]) canvas:not(.try)) { grid-template-columns:repeat(auto-fill,minmax(min(430px,100%),1fr)); }

/* 字型：代碼也用同一套字，數字等寬對齊 */
R :is(.ids, code, .cid, .sex, .d-meta) { font-family:inherit; font-variant-numeric:tabular-nums; }

/* 對比不足或太小的文字 */
R .vtab { font-size:.95rem; background:rgba(24,32,48,.88); color:var(--ink); border-color:var(--line); }
R .vtab[aria-pressed=true] { background:var(--accent); border-color:var(--accent); color:var(--on); font-weight:700; }
R .tag.old { background:#3f3520; color:var(--gold); }
R .tag.new { background:#4a3a22; color:#ffdc9a; }
R .grid .cell .ids .sex, R .sex { font-size:13px; line-height:1.55; }
R .sex.s1 { background:#b8306a; color:#fff; } R .sex.s0 { background:#2b62b8; color:#fff; }
R header .badge { font-size:14px; }
R .panel .count, R .panel .count b, R .pager .meta { font-size:1rem; }
R .panel .chips button .n { font-size:.92rem; opacity:1; }
R .panel h2.lane { display:block; font-size:1.25rem; line-height:1.5; margin:0 0 16px; }
R .panel h2.lane small { display:block; margin-top:2px; font:400 .98rem/1.7 "Noto Sans CJK TC","Microsoft JhengHei",sans-serif; color:var(--muted); }
R main h2.year small { font-size:1rem; }
R .pager button:disabled { opacity:.55; }

/* 套組對話框（商城） */
R #detail { font-size:16px; width:min(720px,100vw); }
R #detail .d-head h2 { font:800 1.4rem/1.5 SERIF; }
R #detail .icon-btn { font-size:15px; padding:7px 14px; background:var(--card); color:var(--ink); border-color:var(--line); }
R #detail .icon-btn[aria-pressed=true] { color:var(--gold); border-color:var(--gold); }
R #detail .d-ver span { font-size:16px; font-weight:700; filter:brightness(1.3); }
R #detail .d-ver.g0 span, R #detail .d-ver span.g0 { color:#c3b2ff; }
R #detail :is(.d-meta, .legend, .note, .note.d-meta) { font-size:14.5px; line-height:1.7; }
R #detail .d-group h3 { font:700 1.15rem/1.6 SERIF; color:var(--ink); }
R #detail .items { grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); }
R #detail .item .t { font-size:15.5px; line-height:1.45; }
R #detail .item .t small { font-size:13.5px; }
R #detail .vdot { font-size:12.5px; color:#fff; font-weight:700; background-image:linear-gradient(#00000055, #00000055); }
R #detail .item + div, R #detail .items p { font-size:15px; }
R #detail code { font-size:15px; color:var(--gold); }

R #detail .d-body { padding:14px 22px 40px; }
R #detail .d-meta { margin:4px 0 8px; }
R #detail .legend { gap:6px 18px; margin:0 0 6px; }
R #detail .d-group h3 { margin:24px 0 10px; padding-bottom:8px; border-bottom:1px solid var(--line); }
R #detail p.note { margin:18px 0 0; padding:12px 16px; border-left:3px solid var(--accent); border-radius:8px; background:var(--soft); }
R #detail p.note + p.note { margin-top:8px; }
R #dlg .d-body p { line-height:1.85; text-wrap:pretty; }
R #dlg .d-body p.note { padding:12px 16px; }

/* 歷代套組對話框：配色沿用各期官方風格，只放大字級 */
R #dlg .d-body { font-size:15.5px; }
R #dlg .d-bar b { font-size:1.2rem; }
R #dlg .d-bar button { font-size:15px; }
R #dlg .rl li, R #dlg .cols li { font-size:15.5px; }
R #dlg .rl small, R #dlg .cols li small { font-size:13.5px; }
R #dlg .cols li em, R #dlg em { font-size:12.5px; }
R #dlg .cid { font-size:14.5px; }
R #dlg figcaption { font-size:15px; }
R #dlg :is(.note, summary, a, .alt, .cf) { font-size:14.5px; }
R #dlg .ids { font-size:15px; color:var(--gold); }
R #dlg .body { font-size:16px; }
R #dlgCap { font-size:16px; }

/* 換頁 */
R .pager { gap:.4rem; margin-top:18px; }
R .pagenav { display:flex; justify-content:space-between; gap:1rem; margin-top:8px; margin-bottom:24px; }
R .pagenav a { display:inline-flex; align-items:center; gap:.45rem; min-height:2.75rem; padding:.4rem 1rem; box-sizing:border-box; border:1px solid var(--line); border-radius:.6rem; color:var(--ink); font-weight:700; text-decoration:none; }
R .pagenav a:hover { background:var(--soft); border-color:var(--accent); }
R footer { padding:22px 0 40px; border-top:1px solid var(--line); color:var(--muted); font-size:.92rem; line-height:1.85; text-align:left; }
R footer p { max-width:64em; margin:0 0 8px; text-wrap:pretty; }
R .totop { position:fixed; right:18px; bottom:18px; z-index:7; display:grid; place-items:center; width:46px; height:46px; border:0; border-radius:50%; background:var(--accent); color:var(--on); font-size:1.2rem; cursor:pointer; }
R .totop[hidden] { display:none; }

@media (max-width:760px) {
  R header { padding-block:10px; }
  R h1 { font-size:1.25rem; }
  R nav.pages { flex-wrap:wrap; overflow:visible; gap:6px; padding:8px 0; }
  R nav.pages a { flex:none; font-size:.95rem; padding:.3rem .7rem; }
  R .panel { padding:14px 10px; border-left-width:3px; }
  R .panel > .chips:not(.all) > button:nth-child(n+7):not([aria-pressed=true]) { display:none; }      /* 手機不左右滑：先顯示幾個，其餘按一下展開 */
  R .panel > .chips-more { display:block; margin:10px auto 0; min-height:2.7rem; padding:.3rem 1rem; border:1px solid var(--line); border-radius:999px; background:transparent; color:var(--ink); font:inherit; }
  R .panel > .chips button { flex:none; }
  R .panel > .tools :is(input[type=search], .search) { flex:1 1 100%; }
  R .panel > .tools select { flex:1 1 auto; }
  R body { font-size:16px; }
  R .panel > .tools :is(input, select, button) { min-height:2.7rem; padding-inline:.75rem; font-size:1rem; }
  R .panel > .tools .seg { flex-wrap:wrap; max-width:100%; }
  R nav.pages a { min-height:2.8rem; }
  R main .grid { gap:10px; }
  body:not(.faces):not(.zoom) .grid .cell .box { height:250px; }
  body.faces:not(.zoom) .grid .cell .box { height:190px; }
  R .grid > .card:has(.strip) .stage { height:230px; }
  R body.zoom .grid:has(.cell) { grid-template-columns:minmax(0,1fr); }
  R body.zoom:not(.faces) .grid .cell .box { height:410px; }
  R body.zoom.faces .grid .cell .box { height:280px; }
  R .grid > .card .vtabs .vtab { font-size:.82rem; padding:4px 2px; }
  R .grid > .card .vtabs .vtab:not([data-step]) .th-ic { display:none; }
  R .grid > .card .strip { gap:4px; }
  R .grid > .card .strip .ic { width:30px; height:30px; }
  R .grid > .card .strip img { max-width:28px; max-height:28px; }
  body .grid:has(> .cell), body.faces:not(.zoom) .grid, body:not(.faces):not(.zoom) .grid:has(.cell) { grid-template-columns:repeat(2,minmax(0,1fr)); }
  R main .grid:has(> .card .strip), R main .grid:has(> .card .pic) { grid-template-columns:repeat(2,minmax(0,1fr)); }
  R main .grid:has(> .card .sets-pic), R main .grid:has(> .card .rounds) { grid-template-columns:minmax(0,1fr); }
}
`.replace(/\bR(?=[ ,.])/g, R).replace(/\bSERIF\b/g, SERIF).replaceAll('SEARCH', searchIcon);
  document.head.appendChild(el('style', '', css + selectCss));

  // 椅子／稱號頁的欄寬寫在頁面程式裡：改用較窄的欄與較矮的舞台
  if (typeof fitOf === 'function' && typeof columns === 'function') {
    const col = () => (state.zoom ? 2 : 1) * (innerWidth <= 760 ? 150 : 310);
    columns = () => {
      const w = $('grid').clientWidth || innerWidth;
      $('grid').style.setProperty('--col', col() + 'px');
      return Math.max(1, Math.floor((w + GAP) / (col() + GAP)));
    };
    fitOf = (e) => {
      const z = state.zoom ? 2 : 1;
      const n = columns();
      const stage = (innerWidth <= 760 ? 200 : 340) * z;
      const inner = (($('grid').clientWidth || innerWidth) + GAP) / n - GAP - STAGE_PAD;
      return { px: Math.min(2 * z, inner / e.width, (stage - STAGE_PAD) / e.height), span: 1, stage };
    };
    render();
  }
  dispatchEvent(new Event('resize'));

  // 設定了「減少動態」：圖鑑裡會動的圖蓋上第一格的靜止畫面；開著頁面時切換設定也要跟著變
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const freeze = (img) => {
    if (!calm.matches || !img.isConnected || !img.offsetWidth || !img.naturalWidth) return;
    const cv = img.stillCopy ??= document.createElement('canvas');
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    cv.getContext('2d').drawImage(img, 0, 0);            // 動畫圖畫到畫布上只會是第一格
    cv.style.cssText = 'position:absolute;margin:0;max-width:none;pointer-events:none;image-rendering:pixelated;left:' + img.offsetLeft + 'px;top:' + img.offsetTop + 'px;width:' + img.offsetWidth + 'px;height:' + img.offsetHeight + 'px';
    if (!cv.isConnected) img.after(cv);
    img.style.visibility = 'hidden';
  };
  const later = (img) => setTimeout(() => freeze(img), 60);      // 等頁面自己的 onload 定好大小
  const freezeAll = () => document.querySelectorAll('#grid img, dialog img, .grid img').forEach(freeze);
  document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG' && e.target.closest('#grid, dialog, .grid')) later(e.target); }, true);
  addEventListener('resize', () => setTimeout(() => document.querySelectorAll('img').forEach((i) => { if (i.stillCopy) freeze(i); }), 300));
  calm.addEventListener('change', () => {
    if (calm.matches) return freezeAll();
    document.querySelectorAll('img').forEach((i) => { if (i.stillCopy) { i.stillCopy.remove(); delete i.stillCopy; i.style.visibility = ''; } });
  });

  // 文字分級與配色（使用者要求：站名最大、分級清楚、不要全白）。深色底上每一級固定一個顏色
  document.head.appendChild(el('style', '', `
    ${R} { --t1:2.75rem; --t2:2rem; --t3:1.45rem; --t4:1.12rem; --t5:.88rem; --peach:#f2ac7c; --sky:#a8cdea; --cream:#ffdf9e; --leaf:#b5d8ae; }
    ${R} header h1 { font-family:${SERIF}; font-size:var(--t1); line-height:1.25; font-weight:900; letter-spacing:.04em;
      background:linear-gradient(180deg,#fff3c4 20%,#f0c04a 65%,#e0913a); -webkit-background-clip:text; background-clip:text; color:transparent; }
    ${R} header .sneak { font-size:1rem; }
    ${R} header .badge.author { font-size:var(--t5); color:var(--cream); border-color:rgba(255,223,158,.4); }
    ${R} .page > h2.title { font-size:var(--t2); color:var(--peach); }
    ${R} :is(h2.year, h2.lane, .set-head, .w-head h2) { font-size:var(--t3); color:var(--sky); }
    ${R} :is(h2.year, h2.lane) small { font-size:var(--t5); color:var(--muted); }
    ${R} .set-head a { color:var(--sky); }
    ${R} .card :is(figcaption b, .info .name, .info > b, .cell b) { font-size:var(--t4); color:var(--cream); }
    ${R} .card :is(figcaption > span, .ids, .meta, .d-meta) { font-size:var(--t5); color:var(--muted); }
    ${R} .card .tag { color:var(--leaf); }
    ${R} :is(p.count, #count) { color:var(--leaf); }
    ${R} :is(p.count, #count) b { color:var(--cream); }
    ${R} nav.pages a:not([aria-current]) { color:var(--c, var(--sky)); }
    ${R} nav.pages a:nth-child(6) { --c:#f0d27a; } ${R} nav.pages a:nth-child(7) { --c:#8fd0c4; } ${R} nav.pages a:nth-child(8) { --c:#c9b1d6; }
    ${R} :is(.hub-tabs, .pagenav) a:not([aria-current]) { color:var(--sky); }
    ${R} :is(.chips, .seg, .kinds) button:not([aria-pressed="true"]) { color:var(--sky); }
    ${R} :is(.chips, .seg) button:not([aria-pressed="true"]) .n { color:var(--cream); }
    ${R} :is(.tools button, .tools select, button.chips-more):not([aria-pressed="true"]) { color:var(--leaf); }
    ${R} .card .wear-btn { color:var(--peach); }
    ${R} .wear :is(.w-list b, .w-t b) { color:var(--cream); }
    ${R} .wear button[data-do]:not(:disabled) { color:var(--sky); }
    ${R} .wear :is(button[data-do="look"]):not(:disabled) { color:var(--peach); }
    ${R} .wear button[data-do="clear"]:not(:disabled) { color:#f0a6ae; }
    ${R} .wear .w-more button:not(:disabled), ${R} .wear [class*="w-"] > button[title]:not([data-do]):not(:disabled) { color:var(--leaf); }
    ${R} button.vtab:not([aria-selected="true"]):not([aria-pressed="true"]) { color:var(--sky); }
    ${R} footer p:first-child { color:var(--sky); }
    @media (max-width:640px) { ${R} { --t1:2rem; --t2:1.55rem; --t3:1.25rem; --t4:1.02rem; --t5:.82rem; } ${R} header .sneak { font-size:.82rem; } }`));

  // 換頁方向：往右邊的分頁去，內容從右邊滑進來；往左反之。在第一次畫面前設好（見頁首的 rel=expect）
  const NAV = ['index', 'titles', 'medals', 'nametags', 'chatrings', 'cash', 'periods', 'items', 'rings', 'beauty', 'skins', 'damage', 'effects', 'emotes', 'mounts', 'androids', 'overview'];
  const here = NAV.indexOf(file);
  let from = -1;
  try { from = +(sessionStorage.getItem('navAt') ?? -1); sessionStorage.setItem('navAt', here); } catch { /* 無痕模式：不分方向 */ }
  if (here >= 0 && from >= 0 && from !== here) {
    document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `@media (prefers-reduced-motion:no-preference) { main { animation:m-page .32s cubic-bezier(.16,1,.3,1); } @keyframes m-page { from { opacity:.35; translate:${here > from ? 44 : -44}px 0; } } }` }));
  }
  document.head.appendChild(Object.assign(document.createElement('script'), { src: 'motion.js' }));
  document.head.appendChild(Object.assign(document.createElement('script'), { src: 'copy.js' }));

  // 試穿（wear.js）：能穿、能坐、能騎的頁面才需要
  window.themeIcon = svg;
  if (['index', 'mounts', 'titles', 'medals', 'nametags', 'chatrings', 'effects', 'items', 'skins', 'beauty', 'cash', 'periods', 'rings'].includes(file)) {
    // 編輯欄稍後才載入：會展開的話先把位置留好，版面才不會先全寬再往左縮（條件同 wear.js 的 setOpen）
    let kept = null;
    try { kept = JSON.parse(localStorage.getItem('mapleWear'))?.open ?? null; } catch { /* 讀不到就照預設 */ }
    if (innerWidth >= 1100 && (kept ?? innerWidth >= 1280)) {
      root.classList.add('wear-on');
      document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '@media (min-width:1100px) { .wear-on body { padding-right:var(--wear-w, 340px); } }' }));
    }
    for (const src of ['wear-engine.js', 'wear-index.js', 'wear-scene.js', 'wear.js', 'wear-more.js', 'wear-match.js', 'wear-outfit.js', 'wear-size.js']) document.head.appendChild(Object.assign(document.createElement('script'), { src, async: false }));
  }
})();
