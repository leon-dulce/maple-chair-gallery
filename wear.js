// 試穿：卡片上的「穿上」按鈕和右側（手機在下方）的編輯欄。
// 圖層檔 wear/<代碼>.js 和 wear-index.js 由 tools/wear/ 產生；疊圖規則在 wear-engine.js，組成畫面在 wear-scene.js。
(() => {
  const INDEX = window.WEAR_INDEX, E = window.WearEngine, icon = window.themeIcon;
  if (!INDEX || !E || !window.WearScene) return;
  E.setup(INDEX);
  const NONE = new Set(INDEX.none);
  const root = document.documentElement;
  const file = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html != null) e.innerHTML = html; return e; };

  // ---------- 部位與顏色 ----------
  const SLOTS = { Hair: '髮型', Face: '臉型', Skin: '膚色', Cap: '帽子', FaceAcc: '臉飾', EyeAcc: '眼飾', Earring: '耳環', Overall: '套服', Coat: '上衣', Pants: '褲裙', Shoes: '鞋子', Glove: '手套', Cape: '披風', Weapon: '武器', Shield: '盾牌', Seat: '椅子', NameTag: '名牌戒指', ChatRing: '聊天戒指', Effect: '身上特效', Ring: '特效戒指', Medal: '勳章', Title: '稱號' };
  const slotName = (s, id) => (s === 'Seat' && id < 3000000 ? '騎寵' : SLOTS[s]);
  const LOOK = new Set(['Hair', 'Face', 'Skin']);          // 只能換，不能脫
  const COLORS = {
    Hair: [['黑', '#2b2b2b'], ['紅', '#c8312f'], ['橘', '#e58a2a'], ['金', '#e8c93a'], ['綠', '#3f9a4a'], ['藍', '#3b6fd0'], ['紫', '#8a4fc8'], ['褐', '#7a4a26']],
    Face: [['黑', '#2b2b2b'], ['藍', '#3b6fd0'], ['紅', '#c8312f'], ['綠', '#3f9a4a'], ['褐', '#8a5a2a'], ['翡翠', '#2fa39a'], ['紫', '#8a4fc8'], ['紫水晶', '#b07ad8'], ['白', '#e6e6e6']],
  };
  const group = (id) => Math.floor(id / 10000);
  const isHair = (id) => [3, 4, 6, 7, 9].includes(group(id)), isFace = (id) => [2, 5, 8].includes(group(id));
  const styleOf = (id) => isHair(id) ? id - id % 10 : isFace(id) ? id - Math.floor(id / 100) % 10 * 100 : id;
  const colorOf = (slot, id) => COLORS[slot][slot === 'Hair' ? id % 10 : Math.floor(id / 100) % 10] || ['其他顏色', '#9a94a6'];
  /** 椅子、騎寵、特效、戒指、勳章、稱號：只有名單裡的才有圖層 */
  const MORE = new Set();
  (INDEX.more || []).reduce((a, d) => { MORE.add(a + d); return a + d; }, 0);
  const wearable = (id) => isHair(id) || isFace(id) || group(id) === 1 || (group(id) >= 100 && group(id) <= 110) || (group(id) >= 121 && group(id) <= 170) || MORE.has(id);
  const CLOTHES = new Set(['Cap', 'FaceAcc', 'EyeAcc', 'Earring', 'Coat', 'Overall', 'Pants', 'Shoes', 'Glove', 'Cape', 'Shield', 'Weapon', 'NameTag', 'ChatRing', 'Effect', 'Ring']);      // 換整套時會一起換掉的
  const gear = (id) => wearable(id) || group(id) === 111;              // 套組裡的戒指就算沒有圖也要列進去，才說得出少了哪幾件
  const blank = (id) => NONE.has(styleOf(id)) || !wearable(id);       // 沒有可顯示的穿戴圖
  /** 整套裡佔同一格的只能穿到後面那件（例如兩頂帽子）：判斷「整套已穿上」時不要求前面那件 */
  const kind = (id) => group(id) === 111 ? slotOf.get(id) ?? id : group(id) >= 121 && group(id) <= 170 ? 'weapon' : group(id);
  const clash = (a, b) => kind(a) === kind(b) || (group(a) === 105 && (group(b) === 104 || group(b) === 106)) || (group(b) === 105 && (group(a) === 104 || group(a) === 106));
  const lasting = (ids) => ids.filter((a, i) => !ids.slice(0, i).some((b) => clash(a, b)));      // 同一格穿排前面的，和預覽圖一致
  const verbOf = (id) => (LOOK_ID(id) ? '換上' : [301, 302, 520].includes(group(id)) ? '坐上' : [190, 193, 199].includes(group(id)) ? '騎上' : '穿上');
  const offOf = (s, id) => (s !== 'Seat' ? '脫下' : id < 3000000 ? '下來' : '站起來');
  const PLAIN = { Coat: 1040006, Pants: 1060138, Shoes: 1072004 };

  // ---------- 圖層檔 ----------
  const files = new Map(), arrive = new Map(), slotOf = new Map();
  window.WEAR = (d) => { if (d.seat) d.s = 'Seat'; slotOf.set(Number(d.id), d.s); arrive.get(String(d.id))?.(d); };      // 椅子和騎寵同一格，互相取代
  function load(id) {
    const key = String(id);
    if (!files.has(key)) {
      files.set(key, new Promise((ok, no) => {
        const s = document.createElement('script');
        arrive.set(key, ok);
        const n = Number(key.replace(/^s/, ''));
        s.src = (window.WEAR_SHARDS?.find((x) => n <= x.maxId)?.base || window.WEAR_BASE || '') + 'wear/' + key + '.js';
        s.onload = () => s.remove();
        s.onerror = () => { s.remove(); files.delete(key); no(new Error(key)); };
        document.head.appendChild(s);
      }));
    }
    return files.get(key);
  }
  function picture(d, k) {
    d.pics ??= [];
    return d.pics[k] ??= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = d.img[k]; });
  }

  const Scene = WearScene({ load, picture, styleOf });

  // ---------- 目前的造型 ----------
  const KEY = 'mapleWear';
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const randomLook = (sex) => ({ Hair: any(INDEX.look[sex][0]), Face: any(INDEX.look[sex][1]) });
  const wide = () => innerWidth >= 1100;
  const TXT = { name: '楓之谷玩家', chat: '今天要去哪裡冒險呢？' }, LONG = { name: 13, chat: 70 };
  const clip = (t) => Object.fromEntries(Object.keys(LONG).filter((k) => typeof t?.[k] === 'string').map((k) => [k, [...t[k].replace(/[\x00-\x1f]/g, ' ')].slice(0, LONG[k]).join('')]));
  let on = {}, hide = [], past = [], open = null, fresh = null, txt = { ...TXT };
  function read() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s?.on?.Skin) { on = s.on; hide = s.hide || []; past = s.past || []; open = s.open ?? null; txt = { ...TXT, ...clip(s.txt) }; return; }
    } catch { /* 壞掉的紀錄：重新開始 */ }
    on = { Skin: 12016, ...randomLook(1), ...PLAIN };
    try { localStorage.setItem(KEY, JSON.stringify({ on, hide, past, open, txt })); } catch { /* 之後真的要存時再提示 */ }   // 不然重新整理會換一個人
  }
  let warned = false;
  const save = () => {
    try { if (window.NOSTORE) throw 0; localStorage.setItem(KEY, JSON.stringify({ on, hide, past, open, txt })); warned = false; } catch {   // 無痕模式或空間已滿：仍可試穿
      const first = !warned;
      warned = true;
      if (first) say('這個瀏覽器現在不能自動保存，重新整理後造型會不見。可以先用「分享」複製代碼清單。');
    }
  };
  /** put：這一步是穿上哪幾件，取消時用它找回穿上之前的樣子 */
  const remember = (put) => { editing = null; past.push({ on: { ...on }, hide: [...hide], txt: { ...txt }, put }); past = past.slice(-30); };
  const before = (ids) => [...past].reverse().find((p) => p.put === ids.join())?.on;
  // 圖層載得慢時，以最後按的那件為準：seq 是按的順序
  let seq = 0, cut = 0, editing = null;
  const latest = {}, ALSO = { Overall: ['Coat', 'Pants'], Coat: ['Overall'], Pants: ['Overall'] };
  const stale = (slot, my) => cut > my || [slot, ...(ALSO[slot] || [])].some((x) => latest[x] > my);
  read();

  /** 換上一件或整套；ids 是物品代碼（髮型臉型含顏色） */
  async function wear(ids, whole) {
    const my = ++seq;
    const got = await Promise.all(ids.map((id) => load(styleOf(id)).then((d) => ({ id, d }), () => ({ id }))));
    const ok = got.filter((x) => x.d && !stale(x.d.s, my)), lost = got.filter((x) => !x.d);
    if (lost.length) say('讀不到 ' + lost.map((x) => x.id).join('、') + ' 的圖層，請重新整理網頁再試一次');
    if (!ok.length) return false;
    for (const x of ok) latest[x.d.s] = my;
    remember(ids.join());
    if (whole) for (const s of Object.keys(on)) if (CLOTHES.has(s)) delete on[s];
    place(ok);
    changed();
    return ok.map((x) => x.d.n);
  }
  function place(ok) {
    for (const { id, d } of ok) {
      if (d.s === 'Overall') { delete on.Coat; delete on.Pants; }
      if (d.s === 'Coat' || d.s === 'Pants') delete on.Overall;
      on[d.s] = !d.c || d.c[id] ? id : Number(Object.keys(d.c)[0]);
      fresh = d.s;
      hide = hide.filter((s) => s !== d.s);
    }
  }
  /** 存檔、分享連結、代碼清單：whole 是整個造型換掉（沒給的髮型、臉型、膚色保留），不然就加上去 */
  async function bring(ids, { whole, hidden = [], text } = {}) {
    const got = await Promise.all([...new Set(ids)].map((id) => (wearable(id) ? load(styleOf(id)).then((d) => ({ id, d }), () => ({ id })) : { id })));
    const ok = got.filter((x) => x.d), lost = got.filter((x) => !x.d).map((x) => x.id);
    if (!ok.length) return { ok, lost };
    cut = ++seq;
    remember();
    if (whole) { for (const s of Object.keys(on)) if (!LOOK.has(s)) delete on[s]; hide = []; }
    place(ok);
    if (whole) hide = hidden.filter((s) => on[s]);
    if (text) txt = { ...txt, ...clip(text) };
    changed();
    return { ok, lost };
  }
  /** 換回穿上 ids 之前的樣子（沒有紀錄就只脫掉） */
  function revert(ids, whole) {
    const mine = Object.keys(on).filter((x) => ids.includes(on[x])), from = before(ids);
    if (!from && mine.every((x) => LOOK.has(x))) return false;
    cut = ++seq;
    remember();
    for (const x of mine) {
      if (from?.[x] && (whole || !ids.includes(from[x]))) on[x] = from[x];      // 整套：穿之前就有的部件要留著
      else if (!LOOK.has(x)) delete on[x];
    }
    if (whole && from) for (const x of CLOTHES) if (!on[x] && from[x] && !ids.includes(from[x]) && !(x === 'Overall' && (on.Coat || on.Pants))) on[x] = from[x];      // 整套穿上時脫掉的也放回去
    dress(mine, from, ids);
    changed();
    return true;
  }
  /** 取消套服、上衣或褲裙後，把原本穿的放回來；沒有紀錄就穿回素色衣服 */
  function dress(gone, from, ids) {
    if (on.Overall) { delete on.Coat; delete on.Pants; return; }
    if (!gone.some((x) => x === 'Overall' || x === 'Coat' || x === 'Pants')) return;
    if (from?.Overall && !ids.includes(from.Overall) && !on.Coat && !on.Pants) { on.Overall = from.Overall; return; }
    for (const x of ['Coat', 'Pants']) on[x] ??= from?.[x] && !ids.includes(from[x]) ? from[x] : PLAIN[x];
  }
  function takeOff(slot) { cut = ++seq; remember(); delete on[slot]; hide = hide.filter((s) => s !== slot); changed(); }
  const worn = (id) => Object.values(on).includes(id);

  // ---------- 編輯欄 ----------
  const panel = el('aside', 'wear', '<div class="w-head"><h2>' + icon('hanger') + '編輯欄</h2><span class="w-n"></span><button type="button" class="w-fold" aria-label="收合編輯欄">' + icon('right') + '</button></div>' +
    '<div class="w-stage"><canvas></canvas><span class="w-wait" hidden>載入中…</span></div><button type="button" class="w-zoom" data-do="zoom" hidden>放大角色</button>' +
    '<div class="w-bar"><button type="button" data-do="look" data-sex="1" title="從 2026 美容大賞隨機換女生髮型和臉型">隨機女生</button><button type="button" data-do="look" data-sex="0" title="從 2026 美容大賞隨機換男生髮型和臉型">隨機男生</button>' +
    '<button type="button" data-do="undo" title="回到上一步">復原</button><button type="button" data-do="clear" title="脫掉所有點裝，換回素色衣服">清空</button></div>' +
    '<div class="w-hair" hidden></div>' + '<div class="w-add"><p><span>智能搭配：按部位換一件</span>' + (file === 'rings' ? '' : '<a href="rings.html">自己挑戒指</a>') + '</p>' + [['Cap', '帽子'], ['Overall', '套服'], ['Shoes', '鞋子'], ['Cape', '披風'], ['Weapon', '武器'], ['', '戒指']].map(([s, n]) => '<button type="button" data-do="' + (s ? 'outfit' : 'match') + '" data-slot="' + s + '" aria-label="智能搭配' + n + '">' + n + '</button>').join('') + '</div>' + '<ul class="w-list"></ul><p class="w-tip">按卡片上的「穿上」加到這裡。</p>');
  panel.id = 'wear';
  panel.setAttribute('aria-label', '編輯欄');
  const launch = el('button', 'w-open', '<canvas width="48" height="48"></canvas><span>編輯欄</span><b></b>');
  launch.type = 'button';
  launch.setAttribute('aria-controls', 'wear');
  const skip = el('button', 'w-skip', '跳到編輯欄');
  skip.type = 'button';
  skip.onclick = () => { setOpen(true); panel.querySelector('.w-fold').focus(); };
  document.body.prepend(skip);
  document.body.append(panel, launch);
  const $ = (s) => panel.querySelector(s);
  const stage = $('.w-stage canvas');

  function setOpen(v, quiet) {
    open = v;
    root.classList.toggle('wear-on', v);
    panel.inert = !v;
    launch.setAttribute('aria-expanded', String(v));
    if (!quiet) { save(); dispatchEvent(new Event('resize')); (v ? $('.w-fold') : launch).focus({ preventScroll: true }); }
  }

  let toastTimer;
  function say(text, act) {                               // act：[按鈕文字, 按下後做什麼]
    document.querySelector('.w-toast')?.remove();
    const t = el('div', 'w-toast');
    t.setAttribute('role', 'status');
    t.textContent = text + (warned && !text.includes('保存') ? '（沒有自動保存，重新整理後會不見）' : '');      // 之後的提示會蓋掉第一次警告，所以每次都帶著
    if (act) { const b = el('button', ''); b.type = 'button'; b.textContent = act[0]; b.onclick = () => { t.remove(); act[1](); }; t.append(b); }
    (document.querySelector('dialog[open]') || document.body).append(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), act ? 8000 : 3200);
  }

  // ---------- 畫 ----------
  let scene = null, round = 0, last = '';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  /** 角色固定最多放大 2 倍（換造型時大小才一致）；特效或椅子放不下就縮到全部看得到。near：改看角色（外圍會超出框） */
  let near = false, shownLook = '';
  function viewOf(cv, sc) {
    const [W, H] = [cv.width, cv.height], dpr = devicePixelRatio || 1, pad = 10 * dpr, floor = 26 * dpr, [x0, y0, x1, y1] = sc.all;
    const std = Math.round(2 * dpr);
    const fit = Math.min((W - pad) / (x1 - x0), (H - floor - pad / 2) / (sc.feet - y0), (H - pad) / (y1 - y0));   // 腳下的地板和往下掉的特效都要算進去
    const small = fit < std, z = !small || near ? std : fit >= 1 ? Math.floor(fit * 4) / 4 : fit;
    const [left, right] = near && small ? [sc.me[0], sc.me[2]] : [x0, x1];
    const x = Math.max(pad - sc.me[0] * z, Math.min(W - pad - sc.me[2] * z, W / 2 - (left + right) / 2 * z));      // 特效置中，角色不能出框
    const y = Math.min(H - floor - sc.feet * z, H - pad / 2 - (near && small ? sc.low : y1) * z);
    return { z, small, x: Math.round(x), y: Math.round(y) };
  }
  function size() {
    const dpr = devicePixelRatio || 1, r = stage.parentElement.getBoundingClientRect(), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w && (stage.width !== w || stage.height !== h)) { stage.width = w; stage.height = h; last = ''; }
  }
  function tick(t) {
    requestAnimationFrame(tick);
    if (!scene || !open || document.hidden) return;
    size();
    const at = still.matches ? 0 : t;
    const now = Scene.at(scene, at), sign = now.step + '|' + now.fx.join() + '|' + stage.width;
    if (sign === last) return;
    last = sign;
    const view = viewOf(stage, scene), zoom = $('.w-zoom');
    zoom.hidden = !view.small;
    zoom.textContent = near ? '看全部' : '放大角色';
    zoom.setAttribute('aria-pressed', near);
    stage.parentElement.classList.toggle('seated', scene.seated);
    stage.parentElement.style.setProperty('--foot', (view.x + scene.mid * view.z) / (devicePixelRatio || 1) + 'px');
    Scene.paint(stage, scene, now, view);
  }

  /** 一件物品自己的小圖 */
  async function thumb(cv, slot, id, skinId) {
    const [d, skin] = await Promise.all([load(styleOf(id)), load(skinId)]).catch(() => []);
    if (!d || !skin) return;
    let parts;
    if (d.seat) parts = [...(d.seat.b || []), ...(d.seat.mob ? [d.seat.mob.fr[0].b, d.seat.mob.fr[0].t].flat().map((p) => [p]) : []), ...(d.seat.t || [])].map((f) => f.find((p) => p[0] >= 0)).filter(Boolean).map(([k, x, y]) => ({ src: d, k, x: -x, y: -y }));
    else if (d.tag) {
      const p = slot === 'ChatRing' ? E.balloon(d.tag, 30, 16) : E.plate(d.tag, slot === 'NameTag' ? 'name' : slot === 'Medal' ? 'medal' : 'title', 24);
      parts = [...p.draws.map((x) => ({ src: d, k: x.img, x: x.x, y: x.y })), ...p.movies.map((m) => m.f.find((x) => x[0] >= 0)).filter(Boolean).map(([k, x, y]) => ({ src: d, k, x, y }))];
    } else {
      const it = { ...(d.c[id] ?? Object.values(d.c)[0]) }, base = [skin.b, Object.values(skin.c)[0]];
      const draws = E.layout(E.pose(slot === 'Skin' ? base : [...base, it]), 0).draws.filter((x) => slot === 'Skin' || x.it.id === it.id);
      parts = draws.map((x) => ({ src: slot === 'Skin' ? skin : d, k: x.img, x: x.x, y: x.y }));
      // 有些披風、武器本身只有一兩個透明點，畫面全在特效裡
      const pics = await Promise.all(parts.map((p) => picture(p.src, p.k)));
      if (it.fx && pics.reduce((a, i) => a + (i ? i.width * i.height : 0), 0) <= 30) { const size = (x) => (x[0] < 0 ? 0 : d.img[x[0]].length), f = it.fx.f.reduce((a, x) => (size(x) > size(a) ? x : a)); parts = [{ src: d, k: f[0], x: -f[1], y: -f[2] }]; }
    }
    const got = (await Promise.all(parts.map(async (p) => ({ ...p, im: await picture(p.src, p.k) })))).filter((p) => p.im);
    if (!got.length) return;
    const x0 = Math.min(...got.map((p) => p.x)), y0 = Math.min(...got.map((p) => p.y)), w = Math.max(...got.map((p) => p.x + p.im.width)) - x0, h = Math.max(...got.map((p) => p.y + p.im.height)) - y0;
    const dpr = devicePixelRatio || 1, S = cv.width = cv.height = Math.round(44 * dpr), z = Math.min(Math.max(1, Math.floor(S / Math.max(w, h))), 2 * Math.round(dpr)) * Math.min(1, S / Math.max(w, h));
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = z < 1;
    for (const p of got) g.drawImage(p.im, Math.round((S - w * z) / 2 + (p.x - x0) * z), Math.round((S - h * z) / 2 + (p.y - y0) * z), Math.round(p.im.width * z), Math.round(p.im.height * z));
  }

  const SAY = { NameTag: ['name', '名字'], ChatRing: ['chat', '對話'] };
  async function rows() {
    const held = panel.contains(document.activeElement), at = [...panel.querySelectorAll('.w-list li')].indexOf(document.activeElement?.closest?.('.w-list li'));
    const list = $('.w-list'), slots = Object.keys(SLOTS).filter((s) => on[s]), mine = round, look = { ...on };
    const data = await Promise.all(slots.map((s) => load(styleOf(look[s])).catch(() => null)));
    if (mine !== round) return;                            // 等待時又換了一次，讓後面那次來畫
    const focus = document.activeElement?.closest?.('.w-list button, .w-hair button')?.dataset, field = document.activeElement?.closest?.('.w-list input');
    const typing = field && { k: field.dataset.txt, a: field.selectionStart, b: field.selectionEnd };
    const dots = (s, colors) => '<div class="w-dots">' + colors.map((c) => { const [l, sw] = colorOf(s, c); return '<button type="button" data-do="color" data-slot="' + s + '" data-id="' + c + '" style="--sw:' + sw + '" aria-pressed="' + (c === on[s]) + '" aria-label="' + l + '色" title="' + l + '"></button>'; }).join('') + '</div>';
    const hair = data[slots.indexOf('Hair')], tones = hair?.c ? Object.keys(hair.c).map(Number) : [], row = $('.w-hair');
    row.hidden = tones.length < 2;
    row.innerHTML = row.hidden ? '' : '<span>髮色</span>' + dots('Hair', tones);      // 固定在清單上面，換了衣服也找得到
    const scrolled = list.scrollTop;                        // 重畫清單不能讓它跳走
    list.innerHTML = slots.map((s, n) => {
      const d = data[n], off = hide.includes(s), colors = COLORS[s] && d?.c ? Object.keys(d.c).map(Number) : [];
      return '<li' + (off ? ' class="off"' : '') + '><canvas data-slot="' + s + '" width="44" height="44"></canvas><div class="w-t"><b title="' + esc(d?.n ?? '') + '">' + esc(d?.n ?? '讀不到圖層') + '</b><span>' + slotName(s, on[s]) + ' · ' + on[s] + (d?.mv || d?.c?.[on[s]]?.mv ? '<br>移動或動作時才出現' : '') + (d?.seat?.rand ? '<br>遊戲裡隨機出款式，這裡顯示其中一款' : '') + (d?.seat?.mob?.fr.some((f) => !/^(stand1|sit|fly|prone|alert|jump|walk1|hide)?$/.test(f.a || '')) ? '<br>部分動作用相近姿勢顯示' : '') + '</span></div>' +
        '<div class="w-act">' + (s === 'Skin' ? '' : '<button type="button" data-do="hide" data-slot="' + s + '" aria-pressed="' + off + '" aria-label="' + (off ? '顯示' : '隱藏') + slotName(s, on[s]) + '" title="' + (off ? '顯示' : '暫時隱藏') + '">' + icon(off ? 'eyeoff' : 'eye') + '</button>') +
        (LOOK.has(s) ? '' : '<button type="button" data-do="off" data-slot="' + s + '" aria-label="' + (s === 'Seat' ? offOf(s, on[s]) : '脫下' + SLOTS[s]) + '" title="' + offOf(s, on[s]) + '">' + icon('close') + '</button>') + '</div>' +
        (colors.length > 1 && s !== 'Hair' ? dots(s, colors) : '') +
        (SAY[s] ? '<label class="w-say"><span>' + SAY[s][1] + '</span><input type="text" data-txt="' + SAY[s][0] + '" maxlength="' + LONG[SAY[s][0]] + '" value="' + esc(txt[SAY[s][0]]) + '" autocomplete="off" spellcheck="false"></label>' : '') + '</li>';
    }).join('');
    if (typing) { const i = list.querySelector('input[data-txt=' + typing.k + ']'); if (i) { i.focus({ preventScroll: true }); i.setSelectionRange(typing.a, typing.b); } }
    if (focus) [...panel.querySelectorAll('.w-list button, .w-hair button')].find((b) => b.dataset.do === focus.do && b.dataset.slot === focus.slot && b.dataset.id === focus.id)?.focus({ preventScroll: true });
    for (const cv of list.querySelectorAll('canvas')) thumb(cv, cv.dataset.slot, look[cv.dataset.slot], look.Skin);
    const li = fresh && list.querySelector('canvas[data-slot=' + fresh + ']')?.parentElement;
    fresh = null;
    li?.classList.add('new');                               // 只閃一下提示，不自動捲動
    list.scrollTop = scrolled;
    const count = slots.filter((s) => !LOOK.has(s)).length;
    $('.w-n').textContent = count + ' 件';
    launch.querySelector('b').textContent = count + ' 件';
    $('[data-do=undo]').disabled = !past.length;
    if (held && (!panel.contains(document.activeElement) || document.activeElement.disabled)) (list.children[Math.max(0, Math.min(at, list.children.length - 1))]?.querySelector('button') && at >= 0 ? list.children[Math.min(at, list.children.length - 1)].querySelector('button') : $('.w-fold')).focus({ preventScroll: true });
    $('.w-tip').hidden = past.length > 0;                 // 用過就不再提示，空間留給清單
  }

  function changed(quiet) {
    if (!quiet) save();
    round++;
    marks();
    rows();
    dispatchEvent(new Event('wearchange'));            // rings.html 的卡片穿著目前的造型
    return redraw();
  }
  let drawing = 0;
  async function redraw() {
    const mine = ++drawing, look = {};
    for (const s of Object.keys(on)) if (!hide.includes(s)) look[s] = on[s];
    const slow = setTimeout(() => { $('.w-wait').hidden = false; }, 250);
    const sc = await Scene.build(look, txt);
    clearTimeout(slow);
    if (mine !== drawing) return;
    $('.w-wait').hidden = true;
    const wore = JSON.stringify(look);
    if (wore !== shownLook) { near = false; shownLook = wore; }      // 換了造型就回到看全部，新穿的才不會在框外
    scene = sc;
    last = '';
    // 收合時的小頭像：頭部置中
    const cv = launch.querySelector('canvas'), S = cv.width = cv.height = Math.round(48 * (devicePixelRatio || 1)), z = Math.max(1, Math.round(S / 48));
    Scene.paint(cv, sc, Scene.at(sc, 0), { z, x: Math.round(S / 2 - (sc.head[0] - 3) * z), y: Math.round(S / 2 - (sc.head[1] - 2) * z) });
  }

  // ---------- 卡片與對話框上的按鈕 ----------
  const button = (ids, whole, cls = '') => { const b = el('button', 'wear-btn ' + cls); b.type = 'button'; b.dataset.ids = ids.join(); if (whole) b.dataset.whole = 1; mark(b); return b; };
  function mark(b) {
    const ids = b.dataset.ids.split(',').map(Number), verb = b.dataset.whole ? '穿上' : verbOf(ids[0]);
    const none = ids.every(blank), yes = !none && lasting(ids.filter((i) => !blank(i))).every(worn) && !others(b).some(worn);
    const text = none ? '沒有外觀圖' : yes ? (b.dataset.whole ? '整套已穿上' : '已' + verb) : (b.dataset.whole ? '整套' : '') + verb;
    const [todo, done] = b.dataset.say?.split('|') ?? [];            // 名牌＋聊天戒指：三顆按鈕要說清楚各穿哪一個
    b.disabled = none;
    if (none) b.title = '遊戲資料裡沒有這件物品的穿戴圖，所以不能試穿';
    b.setAttribute('aria-pressed', String(yes));
    const word = none || !todo ? text : yes ? done : todo, html = icon(none ? 'eyeoff' : yes ? 'check' : 'hanger') + '<span>' + word + '</span>';
    if (b.dataset.html !== word) { b.dataset.html = word; b.innerHTML = html; }
  }
  /** 同一組別款才有的部件：身上還穿著就表示現在是別款（或混搭），不算「這一款已穿上」 */
  const others = (b) => (b.dataset.sib ? b.dataset.sib.split(',').map(Number) : []);
  function sibling(b, mine, all) {
    const out = [...new Set(all)].filter((i) => !mine.includes(i) && !LOOK_ID(i));
    if (b && out.length) { b.dataset.sib = out.join(); mark(b); }
  }
  const LOOK_ID = (id) => id < 100000;
  const marks = () => document.querySelectorAll('.wear-btn').forEach(mark);
  const row = (...a) => { const r = el('div', 'wear-row'); r.append(button(...a)); return r; };

  /** 套組實際穿上的那幾件：同部位只留一件，套服取代上衣和褲裙（和預覽圖相同，見 cash.ts） */
  function setOf(items) {
    const by = {};
    for (const x of items) if (!['chair', 'other'].includes(x.group) && gear(x.id) && (!by[x.slot] || by[x.slot].gender === 0)) by[x.slot] = x;
    if (by.Overall) { delete by.Coat; delete by.Pants; }
    return Object.values(by).map((x) => x.id);
  }
  // 同一組分好幾款時，名牌、聊天框、特效可能只在某一款裡：穿上時說清楚，免得以為漏穿
  function elsewhere(g, i, b) {
    const kinds = { nameTag: '名牌戒指', chatBalloon: '聊天戒指', Effect: '特效' }, has = new Set(g.versions[i].items.map((x) => x.slot));
    const at = {};
    Object.keys(kinds).forEach((k) => {
      const j = has.has(k) ? -1 : g.versions.findIndex((v) => v.items.some((x) => x.slot === k && gear(x.id)));
      if (j >= 0) (at[g.labels?.[j] || '款式 ' + (j + 1)] ||= []).push(kinds[k]);
    });
    const out = Object.entries(at).map(([label, what]) => what.join('、') + '在「' + label + '」款');
    if (b && out.length) b.dataset.note = out.join('，');
    sibling(b, g.versions[i].items.map((x) => x.id), g.versions.flatMap((v) => v.items.filter((x) => !['chair', 'other'].includes(x.group)).map((x) => x.id)));
  }
  const lacks = (e) => !e.querySelector(':scope > .wear-row, :scope > .wear-btn');
  function decorate() {
    if (['items', 'skins', 'index', 'mounts', 'effects', 'nametags', 'chatrings', 'medals', 'titles'].includes(file)) {
      for (const c of document.querySelectorAll('#grid > .card')) if (lacks(c)) c.append(row([Number(c.dataset.id)]));
    } else if (file === 'rings') {
      for (const c of document.querySelectorAll('#grid > .card')) {
        if (!lacks(c)) continue;
        const r = el('div', 'wear-row duo'), tag = Number(c.dataset.tag), chat = Number(c.dataset.chat);
        const add = (ids, words) => { const b = button(ids); b.dataset.say = words; mark(b); r.append(b); };
        if (tag && chat) add([tag, chat], '兩個一起穿上|兩個都已穿上');
        if (tag) add([tag], '只穿名牌|已穿名牌');
        if (chat) add([chat], '只穿聊天|已穿聊天');
        c.append(r);
      }
    } else if (file === 'beauty') {
      for (const c of document.querySelectorAll('.cell.cat')) if (lacks(c)) c.append(row([Number(c.querySelector('.csw[aria-pressed=true]')?.dataset.c ?? c.dataset.id)]));
    } else if (file === 'cash') {
      const find = (id) => groups.find((g) => String(g.id) === String(id));
      for (const c of document.querySelectorAll('#grid > .card')) {
        const g = lacks(c) && find(c.dataset.id), ids = g && setOf(g.versions[pick.get(g.id) || 0].items);
        if (ids?.length) { c.append(row(ids, true)); elsewhere(g, pick.get(g.id) || 0, c.querySelector('.wear-btn[data-whole]')); }
      }
      const d = document.querySelector('#detail'), g = d?.open && find(d.dataset.id);
      if (g) {
        d.querySelectorAll('.d-ver').forEach((v, i) => { const ids = lacks(v) && setOf(g.versions[i].items); if (ids?.length) { v.append(button(ids, true)); elsewhere(g, i, v.querySelector('.wear-btn')); } });
        const z = d.querySelector('.zoom-item'), id = Number(z?.querySelector('code')?.textContent);
        if (z && lacks(z) && wearable(id)) z.append(button([id]));
        const tip = [...d.querySelectorAll('p.note')].find((p) => p.textContent === '點物品可以看大圖。');
        if (tip) tip.textContent = '點物品可以看大圖，也可以單獨穿上。';
      }
    } else if (file === 'periods') {
      for (const c of document.querySelectorAll('.card')) {
        const p = lacks(c) && shown[c.querySelector('.open')?.dataset.i];
        const set = p && SETS[p.key]?.filter((x) => !x.ringOnly).sort((a, b) => lent(a) - lent(b))[0];
        const ids = set && set.parts.filter((q) => !q.random && !q.extra && gear(q.id))      /* extra 是替代款，預覽圖也沒穿 */.map((q) => q.id);
        if (!ids?.length) continue;
        const r = row(ids, true);
        sibling(r.firstChild, ids, SETS[p.key].filter((x) => !x.ringOnly).flatMap((x) => x.parts.map((q) => q.id)));
        r.title = '穿上「' + set.group + ' ' + set.label + '」；同一檔的其他套點卡片裡面選';
        c.append(r);
      }
      for (const u of document.querySelectorAll('#dlg .cols ul')) {
        if (u.dataset.wear) continue;
        u.dataset.wear = 1;
        const all = [];
        for (const li of u.querySelectorAll('li:not(.hd)')) {
          const id = Number(li.querySelector('.cid')?.dataset.id);
          if (!id || !wearable(id)) continue;
          li.append(button([id], false, 'mini'));
          if (!li.classList.contains('rnd')) all.push(id);
        }
        if (all.length) u.querySelector('li.hd')?.append(button(all, true, 'mini'));
      }
      const lists = [...document.querySelectorAll('#dlg .wear-btn[data-whole]')], every = lists.flatMap((b) => b.dataset.ids.split(',').map(Number));
      for (const b of lists) if (!b.dataset.sib) sibling(b, b.dataset.ids.split(',').map(Number), every);
    }
  }

  // 先於頁面自己的點擊處理：按鈕和它所在的那一列都不會打開卡片的對話框
  document.addEventListener('click', async (ev) => {
    const b = ev.target.closest?.('.wear-btn');
    if (!b) { if (ev.target.closest?.('.wear-row')) ev.stopPropagation(); return; }
    ev.stopPropagation();
    ev.preventDefault();
    const all = b.dataset.ids.split(',').map(Number), whole = !!b.dataset.whole, shown = all.filter((i) => !blank(i)), ids = whole ? lasting(shown) : shown;
    if (b.getAttribute('aria-pressed') === 'true') {
      if (!whole && ids.length > 1) { cut = ++seq; remember(); for (const k of Object.keys(on)) if (ids.includes(on[k])) { delete on[k]; hide = hide.filter((x) => x !== k); } changed(); say('兩個都已脫下'); }
      else if (!whole && !LOOK_ID(ids[0])) { const s = Object.keys(on).find((k) => on[k] === ids[0]), from = before(ids); takeOff(s); if (['Overall', 'Coat', 'Pants'].includes(s)) { dress([s], from, ids); changed(); } say(s === 'Seat' ? (ids[0] < 3000000 ? '已下來' : '已站起來') : '已脫下' + SLOTS[s]); }
      else if (revert(ids, whole)) say(whole ? '已換回穿這套之前的樣子' : '已換回原本的');
      else say('髮型、臉型和膚色只能換成別的，不能脫掉');
      return;
    }
    if (b.getAttribute('aria-busy')) return;                  // 還在載入，不要記成兩步
    b.setAttribute('aria-busy', 'true');
    const ok = await wear(ids, whole);
    b.removeAttribute('aria-busy');
    if (!ok) return;
    const extra = Object.keys(on).filter((x) => !LOOK.has(x) && others(b).includes(on[x]));
    if (whole && extra.length) {                              // 換款：前一款多出來的部件一起脫掉（和穿上是同一步，可復原）
      for (const x of extra) delete on[x];
      hide = hide.filter((x) => !extra.includes(x));
      dress(extra, null, ids);
      changed();
    }
    if (whole) showPanel(b);
    const bare = all.filter(blank), same = shown.filter((i) => !ids.includes(i));
    if (whole && (bare.length || same.length || b.dataset.note)) say([b.dataset.note ? '這一款已穿上；' + b.dataset.note : '', bare.length ? '整套裡有 ' + bare.length + ' 件沒有可顯示的圖，沒有穿上：' + bare.join('、') : '', same.length ? '同一部位只能穿一件，沒有穿上：' + same.join('、') : ''].filter(Boolean).join('；'));
    else if (!open || document.querySelector('dialog[open]')) say('已' + verbOf(ids[0]) + '「' + ok.join('」和「') + '」');
  }, true);
  /** 整套穿上後讓人看到結果：關掉對話框、打開編輯欄 */
  function showPanel(b) { b.closest('dialog')?.close(); if (!open) setOpen(true); }

  /** 隨機髮型臉型：兩張圖層都讀到才換，讀不到就保持原樣 */
  async function dice(sex) {
    const pick = randomLook(sex), my = ++seq;
    try { await Promise.all([load(styleOf(pick.Hair)), load(styleOf(pick.Face))]); } catch { say('讀不到圖層，造型沒有改變。請確認網路後再按一次'); return; }
    if (cut > my || latest.Hair > my || latest.Face > my) return;
    latest.Hair = latest.Face = my;
    remember(); Object.assign(on, pick); hide = hide.filter((x) => !LOOK.has(x)); changed();
  }

  panel.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    const s = b.dataset.slot;
    if (b.classList.contains('w-fold')) setOpen(false);
    else if (b.dataset.do === 'look') dice(b.dataset.sex);
    else if (b.dataset.do === 'zoom') { near = !near; last = ''; }
    else if (b.dataset.do === 'undo') { cut = ++seq; editing = null; const p = past.pop(); if (p) { on = p.on; hide = p.hide; txt = p.txt || txt; changed(); } }
    else if (b.dataset.do === 'clear') { cut = ++seq; remember(); on = { Skin: on.Skin, Hair: on.Hair, Face: on.Face, ...PLAIN }; hide = []; changed(); }
    else if (b.dataset.do === 'hide') { cut = ++seq; remember(); hide = hide.includes(s) ? hide.filter((x) => x !== s) : [...hide, s]; changed(); }
    else if (b.dataset.do === 'off') takeOff(s);
    else if (b.dataset.do === 'match') window.WearMatch?.next(b);
    else if (b.dataset.do === 'outfit') window.WearOutfit?.next(b.dataset.slot, b);
    else if (b.dataset.do === 'color') wear([Number(b.dataset.id)]);
  });
  let typed;
  panel.addEventListener('input', (ev) => {
    const k = ev.target.dataset?.txt;
    if (!k) return;
    if (editing !== k) { remember(); editing = k; $('[data-do=undo]').disabled = false; }      // 打字也算一步
    txt[k] = ev.target.value;
    clearTimeout(typed);
    typed = setTimeout(() => { save(); redraw(); }, 120);
  });
  panel.addEventListener('focusout', (ev) => { if (ev.target.dataset?.txt) editing = null; });
  launch.onclick = () => setOpen(true);
  // 手機停在頁面上方時，按鈕放進頁首自己的位置（浮動的話一定會蓋到分頁或搜尋框）；往下捲才浮起來
  const dock = el('div', 'w-dock'), narrow = matchMedia('(max-width:760px)');
  (document.querySelector('header') || document.body).append(dock);
  let queued = false;
  function dodge() {
    queued = false;
    const top = narrow.matches && scrollY < dock.offsetTop + dock.offsetHeight + 420;
    const home = top ? dock : document.body;
    if (launch.parentNode !== home) home.append(launch);
    const r = launch.getBoundingClientRect();
    launch.classList.toggle('under', !top && r.width > 0 && [...document.querySelectorAll('input, select, textarea, nav a')].some((e) => {
      if (panel.contains(e)) return false;
      const b = e.getBoundingClientRect();
      return b.width > 0 && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top;
    }));
  }
  const look4 = () => { if (!queued) { queued = true; requestAnimationFrame(dodge); } };
  addEventListener('scroll', look4, { passive: true });
  addEventListener('resize', look4);
  new ResizeObserver(look4).observe(document.body);
  look4();
  let came = null;
  // 打開編輯欄會讓格線重畫，原本那顆按鈕就不在了：記住它是哪一顆，回去時找同一顆
  function spot(e) {
    const card = e?.closest?.('[data-id]');
    const sel = e?.matches?.('.wear-btn') ? '.wear-btn[data-ids="' + e.dataset.ids + '"]' : card && card === e ? '[data-id="' + e.dataset.id + '"]' : e?.id ? '#' + CSS.escape(e.id) : card ? '[data-id="' + card.dataset.id + '"] button' : null;
    return () => (e?.isConnected ? e : sel && document.querySelector('main ' + sel + ', dialog ' + sel));
  }
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'e' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select') || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    if (panel.contains(document.activeElement)) { (came?.() || document.querySelector('main button, main input'))?.focus(); return; }
    came = spot(document.activeElement);
    if (!open) setOpen(true);
    requestAnimationFrame(() => $('.w-bar button').focus());
  });
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  addEventListener('storage', (e) => { if (e.key === KEY) { const was = open; read(); open = was; changed(true); } });   // 另一個分頁改了造型

  // ---------- 樣式（顏色都用 theme.js 的變數） ----------
  document.head.appendChild(el('style', '', `
:root { --wear-w:340px; }
.wear { position:fixed; z-index:8; inset:0 0 0 auto; width:var(--wear-w); box-sizing:border-box; display:flex; flex-direction:column; background:var(--card); color:var(--ink); border-left:1px solid var(--line); font-size:16px; transform:translateX(100%); visibility:hidden; transition:transform .28s cubic-bezier(.16,1,.3,1), visibility 0s .28s; }
.wear-on .wear { transform:none; visibility:visible; transition-delay:0s; }
.w-head { display:flex; align-items:center; gap:10px; padding:14px 12px 12px 18px; }
.w-head h2 { display:flex; align-items:center; gap:.5rem; margin:0; font:700 1.3rem/1.5 "Noto Serif CJK TC","Noto Serif TC","Songti TC",serif; }
.w-head h2 .th-ic { color:var(--sage); }
.w-n { color:var(--gold); font-variant-numeric:tabular-nums; }
.wear button { font:inherit; color:inherit; cursor:pointer; }
.w-fold { margin-left:auto; display:grid; place-items:center; width:44px; height:44px; border:1px solid var(--line); border-radius:.6rem; background:transparent; }
.wear button:hover:not(:disabled) { background:var(--soft); border-color:var(--accent); }
.w-stage { position:relative; flex:none; height:290px; margin:0 14px; border-radius:.8rem; background:var(--bg); overflow:hidden; }
.w-stage::after { content:""; position:absolute; left:var(--foot,50%); bottom:15px; width:112px; height:18px; transform:translateX(-50%); border-radius:50%; background:rgba(0,0,0,.3); filter:blur(5px); }
.w-stage canvas { position:absolute; inset:0; z-index:1; width:100%; height:100%; image-rendering:pixelated; }
.w-zoom { flex:none; align-self:flex-end; margin:6px 14px 0; min-height:34px; padding:2px 12px; border:1px solid var(--line); border-radius:999px; background:var(--card); color:var(--ink); font:inherit; font-size:14px; cursor:pointer; }
.w-zoom[hidden] { display:block !important; visibility:hidden; }      /* 留著位置，下面的按鈕才不會跳動 */
.w-wait { position:absolute; z-index:2; left:12px; top:10px; color:var(--muted); font-size:14px; }
.w-bar { display:grid; grid-template-columns:1.25fr 1.25fr 1fr 1fr; gap:6px; padding:12px 14px; }
.w-bar button { display:flex; align-items:center; justify-content:center; gap:.3em; min-height:42px; padding:0; border:1px solid var(--line); border-radius:.6rem; background:transparent; font-size:15px; font-weight:700; white-space:nowrap; }
.w-bar button:disabled { opacity:.45; cursor:default; }
.w-hair { display:flex; align-items:center; gap:12px; padding:0 14px 8px; color:var(--muted); font-size:14px; }
.w-hair[hidden] { display:none; }
.w-add { flex:none; display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:4px; padding:0 14px 10px; }
.w-add p { grid-column:1 / -1; display:flex; justify-content:space-between; gap:8px; margin:0; color:var(--muted); font-size:13px; }
.w-add a { color:var(--muted); text-decoration:underline; text-underline-offset:3px; }
.wear .w-add button { min-height:30px; padding:0; border:1px solid var(--line); border-radius:999px; background:transparent; font-size:13px; white-space:nowrap; }
.wear .w-add button:hover { border-color:var(--accent); background:var(--soft); }
.wear .w-add button[aria-busy=true] { opacity:.5; }
.w-list { flex:1; min-height:0; margin:0; padding:0 14px; list-style:none; overflow-y:auto; overscroll-behavior:contain; scrollbar-width:thin; scrollbar-color:var(--line) transparent; border-top:1px solid var(--line); }
.w-list li { display:grid; grid-template-columns:44px minmax(0,1fr) auto; gap:2px 10px; align-items:center; padding:9px 0; border-bottom:1px solid var(--line); }
.w-list li > canvas { width:44px; height:44px; border-radius:.5rem; background:var(--bg); image-rendering:pixelated; }
.w-list li.off :is(canvas, .w-t) { opacity:.45; }
.w-list li.new { animation:w-new 1.4s ease-out; }
@keyframes w-new { from { background:rgba(232,168,124,.28); } }
.w-t b { display:block; font-size:15.5px; line-height:1.4; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.w-t span { color:var(--muted); font-size:14px; font-variant-numeric:tabular-nums; }
.w-act { display:flex; }
.w-act button { display:grid; place-items:center; width:38px; height:40px; border:1px solid transparent; border-radius:.5rem; background:transparent; color:var(--muted); }
.w-act button[aria-pressed=true] { color:var(--accent); }
.w-act { align-items:center; }
.w-act button { width:34px; height:36px; }
.w-dots { grid-column:2 / -1; display:flex; flex-wrap:wrap; gap:2px; margin-left:-4px; }
.w-dots button { width:26px; height:26px; padding:0; border:0; border-radius:50%; background:transparent; display:grid; place-items:center; }
.w-dots button::before { content:""; width:16px; height:16px; border-radius:50%; background:var(--sw); box-shadow:0 0 0 1px rgba(245,240,230,.35); }
.w-dots button[aria-pressed=true]::before { box-shadow:0 0 0 2px var(--card), 0 0 0 4px var(--accent); }
.w-say { grid-column:1 / -1; display:flex; align-items:center; gap:10px; margin-top:4px; color:var(--muted); font-size:14px; }
.w-say span { flex:none; width:44px; text-align:center; }
.w-say input { flex:1; min-width:0; min-height:40px; box-sizing:border-box; padding:4px 10px; border:1px solid var(--line); border-radius:.5rem; background:var(--bg); color:var(--ink); font:inherit; font-size:16px; }
.seated.w-stage::after { display:none; }
.w-tip[hidden] { display:none; }
.w-tip { margin:0; padding:10px 18px 14px; color:var(--muted); font-size:14px; line-height:1.7; text-wrap:pretty; }
.w-open { position:fixed; z-index:7; right:76px; bottom:14px; display:flex; align-items:center; gap:10px; height:56px; padding:0 18px 0 6px; border:1px solid var(--accent); border-radius:999px; background:var(--card); color:var(--ink); font-family:inherit; font-size:16px; font-weight:700; line-height:1; cursor:pointer; box-shadow:0 6px 18px rgba(0,0,0,.35); }
.w-open canvas { width:44px; height:44px; border-radius:50%; background:var(--bg); image-rendering:pixelated; }
.w-open b { color:var(--gold); font-variant-numeric:tabular-nums; }
.w-open:hover { background:var(--soft); }
.w-open.under { visibility:hidden; }
.w-dock { display:none; }
/* 收合時是最下緣的一整條工具列：圓形浮動按鈕會蓋在卡片圖上 */
body > .w-open { left:0; right:0; bottom:0; justify-content:center; height:56px; border-width:1px 0 0; border-radius:0; }
body:not(.wear-on):has(> .w-open) { padding-bottom:56px; }
html:has(body:not(.wear-on) > .w-open) { scroll-padding-bottom:68px; }      /* 鍵盤焦點不要停在工具列後面 */
body:not(.wear-on):has(> .w-open) .totop { bottom:5px !important; z-index:8; }
.wear-on .w-open { display:none; }
.w-skip { position:fixed; z-index:10; left:12px; top:-80px; min-height:44px; padding:0 18px; border:2px solid #9cc0dd; border-radius:.6rem; background:var(--card); color:var(--ink); font:inherit; font-weight:700; cursor:pointer; }
.w-skip:focus-visible { top:12px; }
.w-toast button { margin:-4px -8px -4px 12px; min-height:36px; padding:2px 14px; border:1px solid currentColor; border-radius:.5rem; background:transparent; color:inherit; font:inherit; cursor:pointer; }
.w-toast button { pointer-events:auto; }
.w-toast { pointer-events:none; position:fixed; z-index:9; left:50%; bottom:84px; transform:translateX(-50%); max-width:min(88vw,30em); padding:10px 18px; border-radius:.7rem; background:var(--ink,#f5f0e6); color:var(--on,#1a2230); font:700 15.5px/1.6 "Noto Sans CJK TC","Microsoft JhengHei",sans-serif; box-shadow:0 6px 18px rgba(0,0,0,.35); }
:is(.wear, .w-open) :focus-visible, .w-open:focus-visible, .wear-btn:focus-visible { outline:3px solid #9cc0dd; outline-offset:2px; }

.cell.cat { padding-bottom:0 !important; }
.wear-row { margin-top:auto; padding:8px 12px 12px; cursor:default; }
.wear-btn { display:inline-flex; align-items:center; justify-content:center; gap:.45em; box-sizing:border-box; min-height:42px; padding:.3rem 1rem; border:1px solid var(--line,#ccc); border-radius:.6rem; background:transparent; color:inherit; font-family:inherit; font-size:15.5px; font-weight:700; line-height:1.3; white-space:nowrap; cursor:pointer; }
.wear-row.duo { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.wear-row.duo .wear-btn:first-child:not(:nth-last-child(2)) { grid-column:1 / -1; }
.wear-row .wear-btn { width:100%; background:var(--card); color:var(--ink); }
.wear-btn .th-ic { width:1.15em; height:1.15em; flex:none; }
.wear-row .wear-btn .th-ic { color:var(--accent); }
.wear-btn:hover:not(:disabled) { border-color:var(--accent,#e8a87c); }
.wear-btn[aria-pressed=true], .wear-row .wear-btn[aria-pressed=true] { background:#e8a87c; border-color:#e8a87c; color:#1a2230; }
.wear-row .wear-btn[aria-pressed=true] .th-ic { color:#1a2230; }
.wear-btn:disabled { cursor:default; border-style:dashed; font-weight:400; }
.wear-row .wear-btn:disabled, .wear-row .wear-btn:disabled .th-ic { color:var(--muted); background:transparent; }
.wear-btn[aria-busy=true] { opacity:.6; }
.wear-btn.mini { flex:none; min-height:34px; padding:.1rem .7rem; font-size:14px; border-color:currentColor; }
.wear-btn.mini .th-ic { display:none; }
.cols li.hd { display:flex; align-items:center; justify-content:space-between !important; gap:10px; }
#detail .d-ver .wear-btn { margin-top:10px; }
#detail .d-ver .wear-btn > span { margin:0; font-size:15.5px; filter:none; color:inherit !important; }
#detail .zoom-item .wear-btn { margin-left:auto; flex:none; }

@media (min-width:1100px) {
  .wear-on body { padding-right:var(--wear-w); }
  .wear-on .totop { right:calc(var(--wear-w) + 18px); }
  .wear-on .w-toast { left:calc((100% - var(--wear-w)) / 2); }
}
@media (max-width:1099px) {
  .wear { inset:auto 0 0 0; width:auto; height:min(82vh,720px); border-left:0; border-top:1px solid var(--line); border-radius:1rem 1rem 0 0; box-shadow:0 -10px 30px rgba(0,0,0,.45); transform:translateY(100%); }
  .w-fold .th-ic { transform:rotate(90deg); }
  .w-stage { height:min(30vh,250px); }
  .w-tip { display:none; }
  body { padding-bottom:78px; }
  .wear-on .totop { display:none; }
  .wear-row { padding:6px 8px 10px; }
}
@media (max-width:760px) { .w-toast { top:8px; bottom:auto !important; } .w-dock { display:flex; justify-content:center; min-height:56px; margin:8px 0; width:100%; order:9; } .w-dock .w-open { position:static; } .cols li { flex-wrap:wrap; } }
@media (max-height:600px) { .wear { overflow-y:auto; } .w-list { flex:none; overflow:visible; } .wear .w-stage { height:max(140px,45vh); } }
@media (prefers-reduced-motion:reduce) { .wear { transition:none; } .w-list li.new { animation:none; } }
`));

  setOpen(open ?? innerWidth >= 1280, true);
  if (!wide()) setOpen(false, true);                    // 手機一律先收合，不擋住內容
  if (open) dispatchEvent(new Event('resize'));
  decorate();
  new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  changed(true);
  requestAnimationFrame(tick);
  window.WearRoom = { bring, say, setOpen, load, picture, styleOf, wearable, slotName, esc, el, Scene, TXT, panel, SLOTS: Object.keys(SLOTS), CLOTHES, PLAIN, isOpen: () => open, still,
    wear, state: () => ({ on, hide, past: past.length, open, txt }), scene: () => scene, snap: async (look, t, z = 1, ms = 0) => Scene.snap(await Scene.build(look, { ...TXT, ...t }), z, ms).toDataURL() };   // 驗收用
  dispatchEvent(new Event('wearchange'));
  if (file === 'items') document.head.appendChild(Object.assign(document.createElement('script'), { src: 'items-try.js' }));
})();
