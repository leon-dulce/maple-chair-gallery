// 試穿的疊圖引擎：依部位的定位點把圖層拼起來，規則和 MapleSalon2 相同（characterBodyFrame、characterZmapContainer）。
// 瀏覽器和 node（tools/wear/check.py）共用。
(function (root) {
  let LAYERS = [], AT = new Map(), LOCKS = {};
  function setup(index) {
    LAYERS = index.layers;
    AT = new Map(LAYERS.map((l, i) => [l, i]));
    LOCKS = { ...Object.fromEntries(Object.entries(index.smap).map(([k, v]) => [k, v.match(/.{1,2}/g) || []])), mailArm: ['Ma'], backHead: ['Hd'], pants: ['Pn'], backPants: ['Pn'] };
  }

  const onFace = (it) => { const p = Math.floor(it.id / 10000); return p === 2 || p === 5 || p === 8 || p === 101; };
  const isFace = (it) => it.id < 100000;

  /** 誰佔住哪個部位（帽子蓋住頭髮、套服蓋住褲子 …） */
  function locksOf(items) {
    const sorted = [...items].sort((a, b) => a.id - b.id), locks = {};
    for (const layer of LAYERS) for (const it of sorted) if (it.i.includes(layer)) for (const slot of it.v) locks[slot] = it.id;
    return locks;
  }
  function shown(it, layer, locks) {
    const free = (list) => list.every((l) => !locks[l] || locks[l] === it.id);
    let need = LOCKS[layer] || [];
    if (it.i.includes('Cp')) need = it.v;
    else if (it.i.length === 1 && it.i[0] === 'Hd' && (layer === 'accessoryOverHair' || layer === 'hairShade')) need = ['Hd'];
    if (layer === 'mailChest') need = it.v;
    return free(it.v) || free(need);
  }

  /** 換姿勢：act 是 sit、fly、prone；站著時，拿只有雙手站姿的武器整個角色換成那個站姿（f2） */
  function pose(items, act) {
    if (act && act !== 'stand1') return items.map((it) => ({ ...it, act, f: it.p?.[act] ?? it.f, d: it.dp?.[act] || it.d, fx: it.px?.[act] ?? it.fx }));
    const w = items.find((it) => it.id >= 1210000 && it.id < 1800000);
    if (!w || w.f.length || !w.f2?.length) return items;
    return items.map((it) => ({ ...it, f: it.f2 || it.f, d: it.d2 || it.d }));
  }

  /** 椅子和騎寵指定的表情：臉和臉飾換成那個表情的第 k 格；hide 是整張臉不畫 */
  function face(items, expr, k, hide) {
    if (hide) return items.map((it) => (onFace(it) ? { ...it, f: [[]] } : it));
    if (!expr) return items;
    return items.map((it) => (it.x?.[expr] ? { ...it, f: [it.x[expr][(k || 0) % it.x[expr].length]] } : it));
  }

  /**
   * items：pose() 的結果，身體在前、其他依穿上的順序；frame：身體的第幾格。
   * hideBody：有些椅子和騎寵只露出頭。
   * 回傳 { draws: [{ it, img, x, y, z }] 由後到前, brow: [x, y], foot: [x, y] }，座標以身體的腰為原點；foot 是角色站的那一點。
   */
  function layout(items, frame, hideBody) {
    const anchors = { navel: [0, 0] }, parts = [];
    for (const it of items) for (const [layer, img, ox, oy, map] of it.f[frame % it.f.length] || []) parts.push({ it, layer, img, ox, oy, map, face: onFace(it) });
    // 楓沙龍在 alert、heal 姿勢另外給手一個固定的定位點（character/const/ancher.ts）
    if (/^(alert|heal)$/.test(items[0]?.act)) anchors.handMove = [[-8, -2], [-10, 0], [-12, 3]][frame] || [-8, -2];
    for (let pass = 0, left = true; left && pass < 12; pass++) {
      left = false;
      for (const p of parts) {
        if (p.face || p.at) continue;
        const keys = Object.keys(p.map), base = keys.find((k) => anchors[k]);
        if (!base) { left = true; continue; }
        p.base = base;
        p.at = [anchors[base][0] - p.map[base][0], anchors[base][1] - p.map[base][1]];
        for (const k of keys) if (!anchors[k]) anchors[k] = [p.at[0] + p.map[k][0], p.at[1] + p.map[k][1]];
      }
    }
    const brow = anchors.brow || [0, 0], locks = locksOf(items);
    const body = (layer) => parts.find((p) => p.it.id < 10000 && p.layer === layer), foot = (body('body') || body('backBody'))?.at || anchors.neck || [0, 0];
    const noFace = parts.some((p) => p.face && p.it.nf);
    const draws = [];
    for (const p of [...parts.filter((x) => !x.face), ...parts.filter((x) => x.face)]) {
      if (p.face && isFace(p.it) && noFace) continue;
      if (!shown(p.it, p.layer, locks)) continue;
      if (hideBody && (p.base === 'navel' || p.layer === 'hairBelowBody')) continue;
      const at = p.face ? [brow[0] - (p.map.brow || [0, 0])[0], brow[1] - (p.map.brow || [0, 0])[1]] : p.at || [0, 0];
      draws.push({ it: p.it, img: p.img, x: at[0] - p.ox, y: at[1] - p.oy, z: AT.get(p.layer) });
    }
    draws.sort((a, b) => a.z - b.z);      // 穩定排序：同一層照穿上的順序
    return { draws, brow, foot, neck: anchors.neck || [0, 0] };
  }

  /** 特效擺在哪一層、離眉心多遠 */
  function effectPlace(fx, brow) {
    const z = fx.z || -1, named = typeof z === 'string' ? AT.get(z) : undefined;
    const depth = named !== undefined ? named + 0.5 : Number(z) >= 2 ? Number(z) + 200 : (Number(z) || -1) - 10;
    if (fx.p === 4) return { z: depth, x: 0, y: 0 };
    return { z: depth, x: brow[0] + (fx.p === 0 || fx.p === 1 ? 0 : 10), y: brow[1] + (fx.p === 1 ? 0 : 50) };
  }

  // ---------- 名牌、勳章、稱號、對話框（MapleSalon2 的 nameTag/、medal/、chatBalloon/） ----------
  // 圖塊 [圖, 原點 x, 原點 y, 裁掉的左, 裁掉的上, 原寬, 原高, 影格時間]；w、h 是字的寬高
  // 回傳 { draws: [{ img, x, y, cut }], movies: [{ f: [[圖, x, y, 時間]] }], text: { x, y, mid } }，原點是角色站的那一點
  const put = (out, p, x, y, cut) => { if (p && p[0] >= 0) out.push({ img: p[0], x: x + p[3], y: y + p[4], ...(cut ? { cut } : {}) }); };
  const film = (m, x, y) => ({ f: m.map((p) => [p[0], x - p[1] + p[3], y - p[2] + p[4], p[7]]) });
  const NONE = [-1, 0, 0, 0, 0, 1, 1];

  function plate(tag, kind, w) {
    const out = [], movies = [], dy = { name: 3, medal: 30, title: -110 }[kind];
    if (tag.size?.length) {
      if (kind === 'name') {
        const m = (tag.size.find(([lim]) => lim && w <= lim) || tag.size.find(([lim]) => !lim) || tag.size[tag.size.length - 1])[1];
        return { draws: out, movies: [film(m, 0, dy + tag.top)], text: { x: 0, y: dy + tag.top } };
      }
      const m = (tag.size.find(([lim]) => lim >= w) || tag.size[tag.size.length - 1])[1];
      return { draws: out, movies: [film(m, 0, dy + m[0][2])], text: { x: 0, y: dy + m[0][6] / 2, mid: true } };
    }
    const L = tag.w || NONE, C = tag.c || NONE, R = tag.e || NONE, top = dy + C[2];
    const wide = kind === 'name' ? Math.ceil(w / C[5]) * C[5] : Math.max(w, C[5]), left = -wide / 2, lift = kind === 'title' ? 0 : C[2];
    // 稱號的底圖整塊不上移，左右中三塊各自照原點對齊
    put(out, L, left - L[1], top - L[2]);
    for (let x = 0; x < wide; x += C[5]) put(out, C, left + x, top - C[2], kind !== 'name' && x + C[5] > wide ? wide - x : 0);
    put(out, R, left + wide - R[1], top - R[2]);
    if (tag.ani) movies.push(film(tag.ani, left, top - (kind === 'title' ? L[2] : lift)));
    return { draws: out, movies, text: C[5] === 1 && C[6] === 1 && kind !== 'name' && !tag.plain ? null : { x: 0, y: top } };
  }

  function balloon(tag, w, h) {
    const g = (k) => tag[k] || NONE, out = [], [nw, n, cw, ch] = [g('nw'), g('n'), g('c')[5], g('c')[6]], s = g('s'), arrow = tag.arrow;
    const slim = arrow && s[5] > arrow[5] ? s[5] - arrow[5] : 0, cols = Math.ceil(w / cw), lines = Math.ceil(h / ch), lift = Math.max(nw[2], n[2]);
    let low = 1e9, high = -1e9;
    const at = (p, x, y) => {
      const X = x - (p[1] === -1 && !slim ? 0 : p[1]), Y = y - p[2];
      put(out, p, X, Y);
      low = Math.min(low, Y); high = Math.max(high, Y + p[6]);
    };
    let x = 0, y = 0;
    at(nw, x, y);
    x += nw[5] - nw[1];
    for (let i = 0; i < cols; i++) { at(i === Math.floor(cols / 2) && tag.head ? tag.head : n, x, y); x += n[5]; }
    at(g('ne'), x - slim, y);
    x = 0;
    y += nw[6] - lift;
    const inner = g('w')[5] - g('w')[1], top = y, sides = out.length;
    for (let i = 0; i < lines; i++) { at(g('w'), x, y); at(g('e'), inner + cw * cols - slim, y); y += ch; }
    const mid = [];
    for (let j = 0; j < lines; j++) for (let i = 0; i < cols; i++) put(mid, g('c'), inner + i * cw, top + j * ch);
    out.splice(sides, 0, ...mid);
    at(g('sw'), x, y);
    x += g('sw')[5] - g('sw')[1];
    for (let i = 0; i < cols; i++) { if (i === 0 && arrow) { at(arrow, x, y); x -= slim; } else at(s, x, y); x += cw; }
    at(g('se'), x, y);
    const ty = (tag.nw ? nw[6] : 5) - lift;
    low = Math.min(low, ty); high = Math.max(high, ty + h);
    const dx = -10, dy = -60 - (high - low);
    return { draws: out.map((d) => ({ ...d, x: d.x + dx, y: d.y + dy })), movies: [], text: { x: (tag.nw ? nw[5] : 5) - nw[1] + dx + w / 2, y: ty + dy } };
  }

  const api = { setup, pose, face, layout, effectPlace, plate, balloon };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WearEngine = api;
})(this);
