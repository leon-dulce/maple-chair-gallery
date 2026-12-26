// 點裝合併頁（只放本機，發布時排除）：cash.html 和 periods.html 合成一個「點裝」入口，加分頁列與跨分頁搜尋。
(() => {
  const onPeriods = /periods\.html$/.test(location.pathname);
  const nav = document.querySelector('header nav');
  nav.innerHTML = [['index.html', '椅子'], ['titles.html', '稱號'], ['cash.html', '點裝'], ['beauty.html', '髮型臉型'], ['damage.html', '傷害字型']]
    .map(([h, n]) => '<a href="' + h + '"' + (h === 'cash.html' ? ' aria-current="page"' : '') + '>' + n + '</a>').join('');

  document.head.insertAdjacentHTML('beforeend', `<style>
.hub-tabs { display:flex; gap:4px; margin-top:8px; border-bottom:2px solid var(--line); }
.hub-tabs a { padding:5px 16px; border-radius:10px 10px 0 0; color:var(--muted); text-decoration:none; font-weight:700; }
.hub-tabs a[aria-current] { background:var(--accent); color:#fff; }
.hub-other { margin-top:8px; font-size:13px; display:flex; gap:6px; flex-wrap:wrap; align-items:center; max-height:96px; overflow:auto; }
.hub-other[hidden] { display:none; }
.hub-other a { border:1px solid var(--line); background:var(--card); color:var(--ink); border-radius:999px; padding:1px 10px; text-decoration:none; }
.hub-other a:hover { border-color:var(--accent); }
.hub-other a.all { color:var(--accent); border-style:dashed; }
</style>`);
  const tab = (href, label, on) => '<a href="' + href + '"' + (on ? ' aria-current="page"' : '') + '>' + label + '</a>';
  document.querySelector('header .top').insertAdjacentHTML('afterend',
    '<div class="hub-tabs">' + tab('cash.html', '商城套組包', !onPeriods) + tab('periods.html', '時尚隨機箱（歷代套組）', onPeriods) + '</div>');
  const box = document.createElement('div');
  box.className = 'hub-other'; box.hidden = true;
  document.querySelector('header').appendChild(box);

  const load = (src) => new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error(src)); document.head.appendChild(s); });
  const norm = (s) => String(s).toLowerCase().replace(/\s+/g, '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let rows; // the other tab's entries, loaded on the first search
  async function otherRows() {
    if (onPeriods) {
      await load('cash-data.js');
      return window.GALLERY.entries.map((e) => ({ label: e.name + '（' + e.series + '）', text: norm(e.name + e.items.map((x) => x.name + x.id).join('')), url: (q) => 'cash.html#q=' + q + '&set=' + e.id }));
    }
    await load('cash-periods-data.js'); await load('cash-periods-sets.js');
    return window.PERIODS.map((p) => {
      const key = p.sn || 'd' + p.date.replaceAll('-', '');
      const parts = (window.PERIOD_SETS?.[key] || []).flatMap((x) => x.parts);
      return { label: p.date + ' ' + p.name, text: norm(p.name + (p.items || []).join('') + parts.map((x) => x.name + x.id).join('')), url: (q) => 'periods.html?open=' + key + '#q=' + q };
    });
  }
  const input = document.getElementById('q');
  async function search() {
    const raw = input.value.trim(), q = norm(raw);
    if (!q) { box.hidden = true; return; }
    const where = onPeriods ? '商城套組包' : '時尚隨機箱';
    try { rows = rows || otherRows(); const list = await rows;
      if (norm(input.value) !== q) return;
      const hits = [...new Map(list.filter((r) => r.text.includes(q)).map((r) => [r.label, r])).values()], enc = encodeURIComponent(raw);
      box.innerHTML = '<span>另一分頁「' + where + '」' + (hits.length ? '找到 <b>' + hits.length + '</b> 筆：' : '沒有符合的結果') + '</span>' +
        hits.slice(0, 6).map((r) => '<a href="' + r.url(enc) + '">' + esc(r.label) + '</a>').join('') +
        (hits.length > 6 ? '<a class="all" href="' + (onPeriods ? 'cash.html' : 'periods.html') + '#q=' + enc + '">看全部</a>' : '');
    } catch (e) { rows = undefined; box.innerHTML = '<span>讀不到「' + where + '」的資料（' + esc(e.message) + '）</span>'; }
    box.hidden = false;
  }
  let timer;
  const later = () => { clearTimeout(timer); timer = setTimeout(search, 250); };
  input.addEventListener('input', later);
  document.addEventListener('click', later); // 清除搜尋之類的按鈕也會改到搜尋框
  search();

  const want = onPeriods && new URLSearchParams(location.search).get('open');
  const target = want && P.find((p) => String(p.key) === want);
  if (target) openDlg(target);
})();
