// 編輯欄的三個工具：我的造型（存在瀏覽器）、分享與匯入、下載圖片。
(() => {
  const W = window.WearRoom, icon = window.themeIcon;
  if (!W) return;
  const { Scene, say, esc, el } = W;
  const shown = ({ on, hide }) => Object.fromEntries(Object.entries(on).filter(([s]) => !hide?.includes(s)));
  const pad = (n) => String(n).padStart(2, '0');

  function dialog(title, html) {
    const d = el('dialog', 'w-dlg', '<div class="w-dh"><h2>' + title + '</h2><button type="button" class="w-x" aria-label="關閉">' + icon('close') + '</button></div><div class="w-db">' + html + '</div>');
    d.setAttribute('aria-label', title);
    document.body.append(d);
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.w-x')) d.close(); });
    d.addEventListener('close', () => { const t = d.querySelector('.w-toast'); if (t) document.body.append(t); d.remove(); });
    d.showModal();
    return d;
  }
  async function copy(text, field) {
    try { await navigator.clipboard.writeText(text); } catch { field.select(); if (!document.execCommand('copy')) { say('這個瀏覽器不讓網頁複製，文字已經幫你選好，請按 Ctrl＋C'); return; } }
    say('已複製');
  }

  // ---------- 我的造型 ----------
  const KEY = 'mapleWearSaves', MOST = 60;
  function saves() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); const v = JSON.parse(raw || '[]'); return Array.isArray(v) ? v.filter((x) => x?.on?.Skin) : []; }
    catch { try { if (raw) localStorage.setItem(KEY + '.bak', raw); } catch { /* 瀏覽器封鎖網站資料：存的時候會提示 */ } return []; }
  }
  function store(v) {
    try { if (window.NOSTORE) throw 0; localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { say('這個瀏覽器現在不能存檔（無痕模式或空間已滿），可以先用「分享」複製代碼清單'); return false; }
  }
  const same = (a, b) => JSON.stringify([Object.entries(shown(a)).sort(), a.on.NameTag && a.txt?.name, a.on.ChatRing && a.txt?.chat]) === JSON.stringify([Object.entries(shown(b)).sort(), b.on.NameTag && b.txt?.name, b.on.ChatRing && b.txt?.chat]);

  let gone = [];                                       // 這次開視窗刪掉、還能復原的
  function openSaves() {
    if (!document.querySelector('.w-toast button')) gone = [];      // 復原鈕還在就要能復原
    const d = dialog('我的造型', '<p class="w-note">存在這個瀏覽器裡，不會上傳。清除瀏覽資料時會一起消失。</p><button type="button" class="w-main" data-a="add">' + icon('save') + '存下現在的造型</button><ul class="w-saves"></ul>');
    const box = d.querySelector('.w-saves');
    let turn = 0;
    async function draw(focus) {
      const all = saves(), mine = ++turn;
      box.innerHTML = all.length ? all.map((x) => {
        const t = new Date(x.id), n = Object.keys(shown(x)).filter((s) => !['Skin', 'Hair', 'Face'].includes(s)).length;
        return '<li data-id="' + x.id + '"><canvas width="1" height="1"></canvas><input value="' + esc(x.name) + '" maxlength="20" aria-label="造型名稱" spellcheck="false" autocomplete="off"><small>' + n + ' 件・' + (t.getMonth() + 1) + '/' + t.getDate() + ' ' + pad(t.getHours()) + ':' + pad(t.getMinutes()) + '</small><div><button type="button" data-a="use">換上這套</button><button type="button" data-a="del" aria-label="刪除「' + esc(x.name) + '」" title="刪除">' + icon('trash') + '</button></div></li>';
      }).join('') : '<li class="w-none">還沒有存過造型。先在圖鑑按「穿上」搭好一套，再按上面的按鈕存起來。</li>';
      if (focus) { const i = box.querySelector('li[data-id="' + focus + '"] input'); i?.focus(); i?.select(); }
      for (const x of all) {
        const sc = await Scene.build(shown(x), { ...W.TXT, ...x.txt });
        if (mine !== turn || !d.open) return;
        const cv = box.querySelector('li[data-id="' + x.id + '"] canvas');
        if (cv) fit(cv, sc, 150, 184);
      }
    }
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-a]'), id = Number(b?.closest('li')?.dataset.id);
      if (!b) return;
      const all = saves(), x = all.find((v) => v.id === id);
      if (b.dataset.a === 'add') {
        const { on, hide, txt } = W.state(), now = { on, hide, txt }, old = all.find((v) => same(v, now));
        if (old) { say('這套已經存過了：「' + old.name + '」'); box.querySelector('li[data-id="' + old.id + '"]').scrollIntoView({ block: 'nearest' }); return; }
        if (all.length >= MOST) { say('最多存 ' + MOST + ' 套，請先刪掉不要的'); return; }
        let n = 1;
        while (all.some((v) => v.name === '造型 ' + n)) n++;
        const made = { id: Math.max(Date.now(), ...all.map((v) => v.id + 1)), name: '造型 ' + n, ...now };
        if (store([made, ...all])) { say('已存下，可以直接改名字'); draw(made.id); }
      } else if (b.dataset.a === 'use' && x) {
        W.bring(Object.values(x.on), { whole: true, hidden: x.hide, text: x.txt }).then(({ ok, lost }) => { if (!ok.length) { say('讀不到這套造型的圖層，請重新整理網頁再試一次'); return; } d.close(); W.setOpen(true); say('已換上「' + x.name + '」' + (lost.length ? '，有 ' + lost.length + ' 件讀不到' : '')); });
      } else if (b.dataset.a === 'del' && x) {
        const at = all.indexOf(x);
        if (store(all.filter((v) => v !== x))) {
          gone.push({ at, x });
          draw();
          say('已刪除「' + x.name + '」', [gone.length > 1 ? '復原 ' + gone.length + ' 套' : '復原', () => { const v = saves(); for (const g of gone.splice(0).reverse()) v.splice(g.at, 0, g.x); if (store(v) && d.open) draw(); }]);
          d.querySelector('[data-a=add]').focus(); }
      }
    });
    d.addEventListener('change', (e) => {
      const id = Number(e.target.closest('li')?.dataset.id), all = saves(), x = all.find((v) => v.id === id);
      if (!x) return;
      x.name = e.target.value.trim() || x.name;
      e.target.value = x.name;
      store(all);
    });
    d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.w-saves input')) e.target.blur(); });
    draw();
  }
  /** 把一套造型縮放到固定大小的小圖裡 */
  function fit(cv, sc, w, h) {
    const dpr = devicePixelRatio || 1, [x0, y0, x1, y1] = sc.must, W1 = cv.width = Math.round(w * dpr), H1 = cv.height = Math.round(h * dpr), room = 12 * dpr;
    const most = Math.min((W1 - room) / (x1 - x0), (H1 - room) / (y1 - y0)), z = most >= 1 ? Math.min(Math.floor(most), 2 * Math.ceil(dpr)) : most;
    Scene.paint(cv, sc, Scene.at(sc, 0), { z, x: Math.round(W1 / 2 - (x0 + x1) / 2 * z), y: Math.round(H1 / 2 - (y0 + y1) / 2 * z) });
  }

  // ---------- 分享與匯入 ----------
  const pack = (s) => encodeURIComponent(s).replace(/~/g, '%7E');
  const LOOKS = { h: 'Hair', f: 'Face' };
  function linkOf({ on, hide, txt }) {
    const bald = Object.keys(LOOKS).filter((k) => hide.includes(LOOKS[k])).join('');
    const look = shown({ on, hide });
    return new URL('items.html', location.href).href.split('#')[0] + '#wear=' + Object.values(look).map((i) => i.toString(36)).join('.') + (look.NameTag ? '~n' + pack(txt.name) : '') + (look.ChatRing ? '~c' + pack(txt.chat) : '') + (bald ? '~h' + bald : '');
  }
  function unpack(s) {
    const m = /#wear=([0-9a-z.]+)((?:~[nch][^~\s]*)*)/i.exec(s);
    if (!m) return null;
    const text = {};
    for (const [, k, v] of m[2].matchAll(/~([nc])([^~\s]*)/g)) try { text[k === 'n' ? 'name' : 'chat'] = decodeURIComponent(v); } catch { /* 連結被截斷：用預設的字 */ }
    const hidden = [.../~h([hf]*)/i.exec(m[2])?.[1] ?? ''].map((k) => LOOKS[k.toLowerCase()]);
    return { ids: m[1].toLowerCase().split('.').map((x) => parseInt(x, 36)).filter(Number.isFinite), text, hidden };
  }
  /** 代碼清單：「名字：」「對話：」那兩行是文字（裡面的數字不算代碼），其餘找 5 或 7 位數字 */
  function fromList(s) {
    const hidden = Object.values(LOOKS).filter((k) => new RegExp('^隱藏：.*' + (k === 'Hair' ? '髮型' : '臉型'), 'm').test(s));
    const text = {}, rest = s.replace(/^(名字|對話)：(.*)$/gm, (_, k, v) => { text[k === '名字' ? 'name' : 'chat'] = v; return /* 前後空白也是內容，會影響框的寬度 */ ''; });
    return { ids: (rest.match(/(?<!\d)(?:\d{7}|\d{5})(?!\d)/g) || []).map(Number), text, hidden };
  }
  /** 代碼格式能穿卻讀不到：可能打錯，也可能只是圖層暫時沒載到（網頁分不出來），兩種都要講 */
  const why = (ids) => (ids.every(W.wearable) ? '這些代碼讀不到（可能打錯了，或圖層暫時沒載到；確認沒打錯就重新整理網頁再試）：' : '這些代碼找不到或不能穿：');
  const missing = (lost) => (lost.length ? '；找不到 ' + lost.slice(0, 5).join('、') + (lost.length > 5 ? ' 等 ' + lost.length + ' 個代碼' : '') : '');

  async function openShare() {
    const now = W.state(), look = shown(now), slots = W.SLOTS.filter((s) => look[s]);
    const names = await Promise.all(slots.map((s) => W.load(W.styleOf(look[s])).then((x) => x.n, () => '')));
    const codes = slots.map((s, i) => W.slotName(s, look[s]) + ' ' + look[s] + ' ' + names[i]).concat(look.NameTag ? ['名字：' + now.txt.name] : [], look.ChatRing ? ['對話：' + now.txt.chat] : [], Object.values(LOOKS).some((k) => now.hide.includes(k)) ? ['隱藏：' + Object.values(LOOKS).filter((k) => now.hide.includes(k)).map((k) => (k === 'Hair' ? '髮型' : '臉型')).join('、')] : []).join('\n'), link = linkOf(now), local = location.protocol === 'file:';
    const d = dialog('分享造型', '<section><h3>分享連結</h3><p class="w-note">' + (local ? '圖鑑目前放在這台電腦，連結只有這台電腦打得開。要給朋友請複製下面的代碼清單。' : '打開連結就會看到同一套造型。') + '</p><div class="w-copy"><input readonly value="' + esc(link) + '" aria-label="分享連結"><button type="button" data-a="link">複製連結</button></div></section>' +
      '<section><h3>代碼清單</h3><textarea readonly rows="' + Math.min(9, slots.length) + '" aria-label="代碼清單">' + esc(codes) + '</textarea><button type="button" data-a="codes">複製代碼清單</button></section>' +
      '<section><h3>貼上別人的造型</h3><p class="w-note">分享連結、代碼清單，或自己打幾個物品代碼都可以。</p><textarea rows="3" data-in placeholder="例如：1054855 1007352" aria-label="貼上連結或代碼"></textarea><p class="w-err" role="alert" hidden></p><div class="w-two"><button type="button" class="w-main" data-a="whole">整套換成這些</button><button type="button" data-a="add">加到現在的造型</button></div></section>');
    const field = d.querySelector('[data-in]'), err = d.querySelector('.w-err');
    const fail = (t) => { err.textContent = t; err.hidden = false; field.focus(); };
    let sure = '';                                         // 已經提醒過有讀不到的代碼的那段文字
    field.oninput = () => { err.hidden = true; };
    d.addEventListener('click', async (e) => {
      const a = e.target.closest('button[data-a]')?.dataset.a;
      if (a === 'link') copy(link, d.querySelector('input'));
      if (a === 'codes') copy(codes, d.querySelector('textarea[readonly]'));
      if (a !== 'whole' && a !== 'add') return;
      const got = (/^(名字|對話)：/m.test(field.value) ? null : unpack(field.value)) || fromList(field.value);      // 對話裡剛好寫了 #wear= 也照清單讀
      if (!field.value.trim()) return fail('先貼上連結或代碼。');
      if (!got.ids.length) return fail('這段文字裡沒有物品代碼。代碼是 5 位或 7 位數字，例如 1054855。');
      if (a === 'whole' && sure !== field.value) {
        const bad = (await Promise.all(got.ids.map((i) => (W.wearable(i) ? W.load(W.styleOf(i)).then(() => null, () => i) : i)))).filter((i) => i !== null);
        if (bad.length && bad.length < got.ids.length) { sure = field.value; return fail(why(bad) + bad.slice(0, 8).join('、') + '。現在的造型還沒有改變；仍要換的話，再按一次「整套換成這些」。'); }
      }
      const { ok, lost } = await W.bring(got.ids, { whole: a === 'whole', text: got.text, hidden: got.hidden });
      if (!ok.length) return fail(why(lost) + lost.slice(0, 8).join('、') + '。現在的造型沒有改變。');
      d.close();
      W.setOpen(true);
      const now = Object.values(W.state().on), put = ok.filter((x) => now.includes(x.id)), dropped = ok.filter((x) => !now.includes(x.id)).map((x) => x.id);
      const looks = put.filter((x) => ['Hair', 'Face', 'Skin'].includes(x.d.s)).length;      // 件數和編輯欄標題同一種算法
      say('已' + (a === 'whole' ? '換上' : '加上') + ' ' + (put.length - looks) + ' 件' + (looks ? '（另有 ' + looks + ' 項髮型、臉型或膚色）' : '') + (dropped.length ? '；同一個部位只能穿一件，沒穿上 ' + dropped.join('、') : '') + missing(lost));
    });
  }
  async function fromLink() {
    if (!/^#wear=/.test(location.hash)) return;
    const got = unpack(location.hash);
    history.replaceState(null, '', location.pathname + location.search);
    const { ok, lost } = got ? await W.bring(got.ids, { whole: true, text: got.text, hidden: got.hidden }) : { ok: [], lost: [] };
    if (!ok.length) { say('這個分享連結打不開，可能沒有複製完整。你的造型沒有改變。'); return; }
    W.setOpen(true);
    say('已換上分享的造型' + missing(lost) + '。按「復原」可以換回原本的。');
  }

  // ---------- 下載 ----------
  const u24 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255], u32 = (n) => [...u24(n), (n >>> 24) & 255], ascii = (s) => [...s].map((c) => c.charCodeAt(0));
  const join = (list) => { const out = new Uint8Array(list.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of list) { out.set(x, p); p += x.length; } return out; };
  const chunk = (name, body) => join([ascii(name), u32(body.length), body, body.length & 1 ? [0] : []]);
  const blobOf = (cv, type, q) => new Promise((r) => cv.toBlob(r, type, q));
  /** 瀏覽器只會存單張 WebP；把每張的圖片資料取出來，照 WebP 的動畫格式接在一起 */
  async function animated(cv, marks, draw, step) {
    const frames = [];
    for (let i = 0; i + 1 < marks.length; i++) {
      if (!step(i, marks.length - 1)) return null;
      draw(marks[i]);
      const b = new Uint8Array(await (await blobOf(cv, 'image/webp', 1)).arrayBuffer()), v = new DataView(b.buffer), parts = [];
      for (let p = 12; p + 8 <= b.length;) { const n = v.getUint32(p + 4, true), end = Math.min(b.length, p + 8 + n + (n & 1)); if (/^(ALPH|VP8 |VP8L)$/.test(String.fromCharCode(...b.subarray(p, p + 4)))) parts.push(b.subarray(p, end)); p = end; }
      frames.push(chunk('ANMF', join([u24(0), u24(0), u24(cv.width - 1), u24(cv.height - 1), u24(marks[i + 1] - marks[i]), [2], ...parts])));
    }
    const body = join([ascii('WEBP'), chunk('VP8X', join([[0x12, 0, 0, 0], u24(cv.width - 1), u24(cv.height - 1)])), chunk('ANIM', [0, 0, 0, 0, 0, 0]), ...frames]);
    return new Blob([join([ascii('RIFF'), u32(body.length), body])], { type: 'image/webp' });
  }
  /** 畫面有變化的時間點；接得起來的一整圈，最長 8 秒 */
  function moments(sc, cap = 8000) {
    const loops = [[sc.loop, sc.film.map((f) => f.d)], ...sc.effects.map((e) => [e.total, e.fr.map((f) => f.d)])].filter(([, d]) => d.length > 1);
    if (!loops.length) return [0];
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    let all = loops.map(([t]) => t).reduce((a, b) => Math.min(1e9, a / gcd(a, b) * b));
    if (all > cap) all = Math.min(cap, Math.max(...loops.map(([t]) => t)));
    const set = new Set([0]);
    for (const [, d] of loops) for (let t = 0, i = 0; t < all; t += d[i++ % d.length]) set.add(t);
    const out = [];
    for (const t of [...set].sort((a, b) => a - b)) if (!out.length || t - out[out.length - 1] >= 20) out.push(t);      // 太短的影格瀏覽器會放慢
    return [...out, all];
  }

  function openSave() {
    const sc = W.scene();
    if (!sc) return;
    if (!(sc.all[2] > sc.all[0])) { say('圖層還沒載到，現在沒有畫面可以下載。請重新整理網頁再試'); return; }
    const marks = moments(sc), moves = marks.length > 2 && document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp');
    const [w, h] = [Math.ceil(sc.all[2]) - Math.floor(sc.all[0]), Math.ceil(sc.all[3]) - Math.floor(sc.all[1])], sizes = [1, 2, 3].filter((z) => z === 1 || Math.max(w, h) * z <= 4096);
    let z = sizes.includes(2) && Math.max(w, h) <= 500 ? 2 : 1, now = 0, busy = false;
    const d = dialog('下載圖片', '<div class="w-look"><canvas></canvas></div>' + (marks.length > 2 ? '<button type="button" data-a="next">換一個瞬間</button>' : '') +
      '<fieldset class="w-size"><legend>大小</legend>' + sizes.map((n) => '<label><input type="radio" name="w-z" value="' + n + '"' + (n === z ? ' checked' : '') + '><span><b>' + (n === 1 ? '原寸' : '放大 ' + n + ' 倍') + '</b>' + w * n + ' × ' + h * n + '</span></label>').join('') + '</fieldset>' +
      '<div class="w-two"><button type="button" class="w-main" data-a="png">' + icon('download') + '下載圖片（PNG）</button>' + (moves ? '<button type="button" data-a="webp">下載動畫（WebP）</button>' : '') + '</div><p class="w-note" role="status">背景是透明的。' + (moves ? '動畫一圈 ' + (marks[marks.length - 1] / 1000).toFixed(1) + ' 秒。' : '') + '</p>');
    const view = d.querySelector('.w-look canvas'), note = d.querySelector('[role=status]'), first = note.textContent;
    const show = () => Scene.snap(sc, 1, marks[now], view);
    show();
    d.addEventListener('change', (e) => { if (e.target.name === 'w-z') z = Number(e.target.value); });
    const give = (blob, ext) => {
      const t = new Date(), a = el('a', '');
      a.href = URL.createObjectURL(blob);
      a.download = '楓之谷造型-' + t.getFullYear() + pad(t.getMonth() + 1) + pad(t.getDate()) + '-' + pad(t.getHours()) + pad(t.getMinutes()) + pad(t.getSeconds()) + '.' + ext;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      note.textContent = '已下載：' + a.download + '（' + (blob.size > 1e6 ? (blob.size / 1e6).toFixed(1) + ' MB' : Math.ceil(blob.size / 1000) + ' KB') + '）';
    };
    d.addEventListener('click', async (e) => {
      const a = e.target.closest('button[data-a]')?.dataset.a;
      if (!a || busy) return;
      if (a === 'next') { now = (now + Math.max(1, Math.round((marks.length - 1) / 7))) % (marks.length - 1); show(); return; }
      busy = true;
      d.querySelectorAll('.w-two button').forEach((b) => { b.disabled = true; });
      try {
        const cv = document.createElement('canvas');
        if (a === 'png') give(await blobOf(Scene.snap(sc, z, marks[now], cv), 'image/png'), 'png');
        else { const b = await animated(cv, marks, (t) => Scene.snap(sc, z, t, cv), (i, n) => { note.textContent = '正在製作動畫：第 ' + (i + 1) + '／' + n + ' 格'; return d.open; }); if (b) give(b, 'webp'); }
      } catch { note.textContent = '圖片太大，這個瀏覽器做不出來。請選小一點的大小再試。'; }
      busy = false;
      d.querySelectorAll('.w-two button').forEach((b) => { b.disabled = false; });
      if (!note.textContent) note.textContent = first;
    });
  }

  // ---------- 編輯欄上的按鈕 ----------
  const bar = el('div', 'w-bar w-more', '<button type="button" data-m="saves">' + icon('save') + '我的造型</button><button type="button" data-m="share">' + icon('share') + '分享</button><button type="button" data-m="png">' + icon('download') + '下載</button>');
  W.panel.querySelector('.w-bar').after(bar);
  bar.onclick = (e) => ({ saves: openSaves, share: openShare, png: openSave })[e.target.closest('button')?.dataset.m]?.();
  addEventListener('hashchange', fromLink);
  fromLink();

  document.head.appendChild(el('style', '', `
.w-more { grid-template-columns:1.3fr 1fr 1fr; padding-top:0; }
.w-more .th-ic { color:var(--sage); }
.w-dlg { box-sizing:border-box; width:min(640px,94vw); max-height:92vh; padding:0; border:1px solid var(--line); border-radius:1rem; background:var(--card); color:var(--ink); font-size:16px; line-height:1.7; overflow:auto; overscroll-behavior:contain; }
.w-dlg::backdrop { background:rgba(8,12,20,.66); }
.w-dh { position:sticky; top:0; z-index:1; display:flex; align-items:center; padding:12px 12px 12px 22px; background:var(--card); border-bottom:1px solid var(--line); }
.w-dh h2 { flex:1; margin:0; font:700 1.35rem/1.5 "Noto Serif CJK TC","Noto Serif TC","Songti TC",serif; }
.w-db { display:grid; gap:16px; padding:18px 22px 22px; }
.w-db section { display:grid; gap:10px; }
.w-db section + section { padding-top:16px; border-top:1px solid var(--line); }
.w-db h3 { margin:0; font-size:1.1rem; }
.w-db p { margin:0; }
.w-note { color:var(--muted); font-size:15px; text-wrap:pretty; }
.w-err { color:#ffb4a2; font-weight:700; }
.w-dlg button { display:inline-flex; align-items:center; justify-content:center; gap:.45em; min-height:44px; padding:4px 18px; border:1px solid var(--line); border-radius:.6rem; background:transparent; color:inherit; font:inherit; font-weight:700; cursor:pointer; }
.w-dlg button:hover:not(:disabled) { background:var(--soft); border-color:var(--accent); }
.w-dlg button:disabled { opacity:.5; cursor:default; }
.w-dlg .w-main { background:#e8a87c; border-color:#e8a87c; color:#1a2230; }
.w-dlg .w-main:hover:not(:disabled) { background:#f0b88f; }
.w-dlg .w-x { width:44px; padding:0; }
.w-dlg :is(input:not([type=radio]), textarea) { box-sizing:border-box; width:100%; min-width:0; min-height:44px; padding:8px 12px; border:1px solid var(--line); border-radius:.6rem; background:var(--bg); color:var(--ink); font:inherit; line-height:1.6; resize:vertical; }
.w-dlg ::placeholder { color:var(--muted); opacity:1; }
.w-copy { display:flex; gap:8px; }
.w-copy button { flex:none; }
.w-two { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:8px; }
.w-saves { display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:12px; margin:0; padding:0; list-style:none; }
.w-saves li { display:grid; gap:6px; padding:10px; border:1px solid var(--line); border-radius:.8rem; }
.w-saves .w-none { grid-column:1 / -1; padding:18px; color:var(--muted); }
.w-saves canvas { justify-self:center; width:150px; height:184px; image-rendering:pixelated; }
.w-saves input { font-weight:700; }
.w-saves small { color:var(--muted); font-size:14px; }
.w-saves li > div { display:grid; grid-template-columns:1fr 44px; gap:6px; }
.w-saves li button { padding:4px 6px; font-size:15px; }
.w-look { display:grid; place-items:center; min-height:180px; max-height:44vh; padding:12px; overflow:hidden; border-radius:.8rem; background:repeating-conic-gradient(#39455c 0 25%, #2c374c 0 50%) 0 0 / 20px 20px; }
.w-look canvas { max-width:100%; max-height:calc(44vh - 24px); image-rendering:pixelated; }
.w-size { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin:0; padding:0; border:0; }
.w-size legend { padding:0 0 6px; font-weight:700; }
.w-size span { display:grid; padding:8px 12px; border:1px solid var(--line); border-radius:.6rem; color:var(--muted); font-size:14px; font-variant-numeric:tabular-nums; cursor:pointer; }
.w-size b { color:var(--ink); font-size:16px; }
.w-size input { position:absolute; opacity:0; }
.w-size input:checked + span { border-color:var(--accent); background:var(--soft); box-shadow:inset 0 0 0 1px var(--accent); }
.w-dlg :is(button, input, textarea):focus-visible, .w-size input:focus-visible + span { outline:3px solid #9cc0dd; outline-offset:2px; }
@media (max-width:480px) { .w-db { padding:16px 14px 18px; } .w-copy { flex-direction:column; } .w-saves { grid-template-columns:1fr 1fr; } .w-saves canvas { width:120px; height:147px; } }
`));
})();
