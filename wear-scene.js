// 把一套造型（點裝、椅子、騎寵、名牌、勳章、稱號、對話）變成可以畫的影格。
// 編輯欄的舞台、我的造型的小圖和下載都用這一份；疊圖規則在 wear-engine.js。
(() => {
  const E = window.WearEngine;
  if (!E) return;
  const DRAW = ['Skin', 'Face', 'Hair', 'Cap', 'FaceAcc', 'EyeAcc', 'Earring', 'Coat', 'Overall', 'Pants', 'Shoes', 'Glove', 'Cape', 'Shield', 'Weapon', 'Effect', 'Ring'];
  const FONT = 'SimSun, MingLiU, PMingLiU, "Noto Sans CJK TC", sans-serif', SIZE = 12, LINE = 16;
  const pen = document.createElement('canvas').getContext('2d');
  const measure = (t) => { pen.font = SIZE + 'px ' + FONT; return Math.ceil(pen.measureText(t).width); };

  /** 對話框一行最多 90 點，中文逐字換行，英文盡量整個字換行 */
  function wrap(text, max = 90) {
    const out = [];
    let line = '';
    const push = () => { out.push(line.trimEnd()); line = ''; };
    for (const tok of text.match(/\n|[^\S\n]+|[\x21-\x7e]+|[^]/gu) || []) {
      if (tok === '\n') { push(); continue; }
      if (measure(line + tok) <= max) { line += tok; continue; }
      if (!tok.trim()) { push(); continue; }
      if (line) push();
      if (measure(tok) <= max) line = tok;
      else for (const c of tok) { if (line && measure(line + c) > max) push(); line += c; }
    }
    if (line || !out.length) push();
    return { lines: out, w: Math.max(1, ...out.map(measure)), h: out.length * LINE };
  }

  const box = (list) => list.reduce((b, [x, y, w, h]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x + w), Math.max(b[3], y + h)], [1e9, 1e9, -1e9, -1e9]);

  /** 圖層裡有的姿勢；少見的（出拳、攻擊、跳…）用最接近的代替 */
  const POSES = new Set(['stand1', 'sit', 'fly', 'prone', ...(window.WEAR_INDEX?.poses || [])]);
  const near = (a) => (POSES.has(a) ? a : /^prone/.test(a) ? 'prone' : /^(sit|ladder|rope)/.test(a) ? 'sit' : 'stand1');

  window.WearScene = ({ load, picture, styleOf }) => {
    const get = (id) => load(id).catch(() => null);

    /** look：{部位: 代碼}；txt：{name, chat} */
    async function build(look, txt) {
      const data = {};
      await Promise.all(Object.keys(look).map(async (s) => { data[s] = await get(styleOf(look[s])); }));
      const seat = data.Seat?.seat, mob = seat?.mob, items = [], setIds = new Set();
      for (const s of DRAW) {
        const d = data[s];
        if (!d?.c) continue;
        if (d.b) items.push({ ...d.b, src: d, slot: s });
        const it = d.c[look[s]] ?? Object.values(d.c)[0];
        items.push({ ...it, src: d, slot: s });
        if (it.set) setIds.add(it.set);
      }
      const sets = (await Promise.all([...setIds].map((n) => get('s' + n)))).filter(Boolean);

      const need = new Map(), effects = [];
      const want = (src, k) => { const key = src.id + '/' + k; if (!need.has(key)) need.set(key, k < 0 ? null : picture(src, k)); return need.get(key); };
      /** 會動的圖：[[圖, 原點 x, 原點 y, 時間]]；原點是要扣掉的位移 */
      async function movie(src, frames) {
        const fr = [];
        for (const [k, ox, oy, d] of frames) fr.push({ im: await want(src, k), ox, oy, d: d || 100 });
        return effects.push({ fr, total: fr.reduce((a, x) => a + x.d, 0) }) - 1;
      }

      // ---------- 角色 ----------
      const poses = new Map();
      async function posed(name) {
        const act = near(name);
        if (poses.has(act)) return poses.get(act);
        const list = E.pose(items, act), fx = [];
        if (!seat?.he) {
          for (const it of list) if (it.fx) fx.push({ e: it.fx, n: await movie(it.src, it.fx.f) });
          for (const d of sets) { const e = (act === 'stand1' ? undefined : d.px?.[act]) ?? d.fx; if (e) fx.push({ e, n: await movie(d, e.f) }); }
        }
        const p = { items: list, fx, body: list.find((i) => i.id < 10000) };
        poses.set(act, p);
        return p;
      }
      const base = seat?.at || [0, 0], size = seat?.sc || 1;
      async function person(step) {
        const gone = step.a === 'hide';                          // 這一格角色整個藏起來
        const p = await posed(gone ? 'sit' : step.a), r = E.layout(E.face(p.items, step.e || seat?.e, step.ek, step.nf), step.k, seat?.hb), flip = !!((!seat?.a && step.flip) || seat?.flip), dir = flip ? -1 : 1;                // 椅子（seat 有 a）帶的坐騎：楓沙龍不套用它的翻面
        // 身體藏起來時沒有身體的定位點，楓沙龍改用脖子當角色原點
        const from = seat?.hb ? r.neck : r.foot, pivot = [from[0] + (flip ? 2 : 0), from[1]];
        const pos = step.at ? [base[0] + step.at[0] + pivot[0], base[1] + step.at[1] + pivot[1]] : base;
        const X = (x) => pos[0] + (x - pivot[0]) * size * dir, Y = (y) => pos[1] + (y - pivot[1]) * size;
        const out = [];
        for (const d of r.draws) { const im = await want(d.it.src, d.img); if (im) out.push({ im, x: X(d.x) - (flip ? im.width * size : 0), y: Y(d.y), z: d.z, s: size, flip, who: d.it.slot, body: d.it === p.body }); }
        for (const { e, n } of p.fx) { const q = E.effectPlace(e, r.brow); out.push({ fx: n, x: X(q.x), y: Y(q.y), z: q.z, s: size, flip }); }
        out.sort((a, b) => a.z - b.z);
        if (gone) out.length = 0;
        return { out, head: [X(r.brow[0]), Y(r.brow[1])], pos };
      }

      // ---------- 每一步的姿勢和時間 ----------
      let steps;
      if (mob) steps = mob.fr.map((f) => ({ ...f, a: f.a || 'sit' }));
      else {
        const a = seat?.a || 'stand1', { body } = await posed(a), n = Math.max(1, body?.f.length || 1), d = body?.d || [];
        steps = Array.from({ length: n }, (_, k) => ({ a, k, d: d[k] || 500 }));
        if (a === 'stand1') for (let k = n - 2; k > 0; k--) steps.push(steps[k]);          // 站立的呼吸：0 1 2 1 …
      }
      const chair = async (list) => { const out = []; for (const f of list || []) out.push({ fx: await movie(data.Seat, f), x: 0, y: 0, chair: true }); return out; };
      const behind = await chair(seat?.b), before = await chair(seat?.t);
      const ride = async (list) => { const out = []; for (const [k, ox, oy] of list || []) { const im = await want(data.Seat, k); if (im) out.push({ im, x: base[0] - ox, y: base[1] - oy, chair: true }); } return out; };

      // ---------- 名牌、勳章、稱號、對話 ----------
      const tags = [];
      async function tag(d, r, text, dx, dy) {
        for (const p of r.draws) { const im = await want(d, p.img); if (im) tags.push({ im, x: p.x + dx, y: p.y + dy, cut: p.cut, tag: true }); }
        for (const m of r.movies) tags.push({ fx: await movie(d, m.f.map(([k, x, y, t]) => [k, -x, -y, t])), x: dx, y: dy, tag: true });
        if (r.text && text) tags.push({ text: text.lines, w: text.w, x: r.text.x + dx + (d.tag.plain && d.s !== 'NameTag' ? Math.round(text.w / 2) : 0), y: r.text.y + dy, up: r.text.mid ? 4 : text.h ? 12 : 10, clr: d.tag.clr, tag: true });      // up：字的基線離上緣多遠
      }
      const first = await person(steps[0]);
      const one = (t) => ({ lines: [t], w: measure(t) });
      if (data.NameTag?.tag) { const t = one(txt?.name || ' '); await tag(data.NameTag, E.plate(data.NameTag.tag, 'name', t.w), t, ...base); }
      if (data.ChatRing?.tag) { const t = wrap(txt?.chat || ' '), at = mob ? first.pos : base; await tag(data.ChatRing, E.balloon(data.ChatRing.tag, t.w, t.h), t, ...at); }
      if (data.Medal?.tag) { const t = one(data.Medal.n); await tag(data.Medal, E.plate(data.Medal.tag, 'medal', t.w), t, ...base); }
      if (data.Title?.tag) { const t = one(data.Title.n); await tag(data.Title, E.plate(data.Title.tag, 'title', t.w), t, ...base); }

      const film = [], done = new Map();
      for (const s of steps) {
        if (!done.has(s)) done.set(s, [...behind, ...await ride(s.b), ...(s === steps[0] ? first : await person(s)).out, ...await ride(s.t), ...before, ...tags]);
        film.push({ draws: done.get(s), d: s.d });
      }

      const area = (d) => {
        const k = d.s || 1;
        if (d.text) return [[d.x - d.w / 2, d.y + d.up - 10, d.w, d.text.length * LINE]];
        if (d.fx === undefined) return [[d.x, d.y, (d.cut || d.im.width) * k, d.im.height * k]];
        return effects[d.fx].fr.filter((x) => x.im).map((x) => [d.x - (d.flip ? -x.ox + x.im.width : x.ox) * k, d.y - x.oy * k, x.im.width * k, x.im.height * k]);
      };
      const every = film.flatMap((f) => f.draws), who = every.filter((d) => d.who), feet = film[0].draws.find((d) => d.body);
      const core = box((seat ? every.filter((d) => d.who || d.chair) : who).flatMap(area));
      return {
        film, effects, loop: film.reduce((a, f) => a + f.d, 0), seated: !!seat, head: first.head,
        me: who.length ? box(who.flatMap(area)) : core, must: box([[core[0], core[1], core[2] - core[0], core[3] - core[1]], ...tags.flatMap(area)]), all: box(every.flatMap(area)),
        low: box(every.filter((d) => d.fx === undefined || d.chair || d.tag).flatMap(area))[3],
        feet: seat ? core[3] : feet ? feet.y + feet.im.height : 0, mid: feet ? feet.x + feet.im.width / 2 : 0,
        lost: Object.keys(look).filter((s) => !data[s]),
      };
    }

    /** 某個時間點是第幾步、每個會動的圖在第幾格 */
    function at(sc, t) {
      let left = t % sc.loop, step = 0;
      for (let i = 0; i < sc.film.length; i++) { step = i; if (left < sc.film[i].d) break; left -= sc.film[i].d; }
      return { step, fx: sc.effects.map((e) => { let r = t % e.total, k = 0; while (k < e.fr.length - 1 && r >= e.fr[k].d) r -= e.fr[k++].d; return k; }) };
    }

    let big;
    function paint(cv, sc, now, view) {
      if (Number.isInteger(view.z)) return draw(cv, sc, now, view);
      // 名牌、對話框是小圖塊拼的，非整數倍（含縮小）直接畫會露出縫：先畫整數倍再整張縮小
      const k = Math.ceil(view.z), f = k / view.z;
      big ||= document.createElement('canvas');
      big.width = Math.ceil(cv.width * f); big.height = Math.ceil(cv.height * f);
      draw(big, sc, now, { z: k, x: Math.round(view.x * f), y: Math.round(view.y * f) });
      const g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(big, 0, 0, big.width / f, big.height / f);
    }
    function draw(cv, sc, now, { z, x: X, y: Y }) {
      const g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      for (const d of sc.film[now.step].draws) {
        if (d.text) {
          g.font = SIZE * z + 'px ' + FONT;
          g.fillStyle = d.clr;
          g.textAlign = 'center';
          g.textBaseline = 'alphabetic';
          d.text.forEach((t, i) => g.fillText(t, Math.round(X + d.x * z), Math.round(Y + (d.y + d.up + i * LINE) * z)));
          continue;
        }
        const e = d.fx === undefined ? null : sc.effects[d.fx].fr[now.fx[d.fx]], im = e ? e.im : d.im, k = (d.s || 1) * z;
        if (!im) continue;
        g.imageSmoothingEnabled = k < 1;
        const w = d.cut || im.width, y = Math.round(Y + (d.y - (e ? e.oy * (d.s || 1) : 0)) * z), x = Math.round(X + (d.x - (e ? (d.flip ? im.width - e.ox : e.ox) * (d.s || 1) : 0)) * z);
        if (d.flip) { g.save(); g.translate(x + Math.round(w * k), y); g.scale(-1, 1); g.drawImage(im, 0, 0, Math.round(w * k), Math.round(im.height * k)); g.restore(); }
        else g.drawImage(im, 0, 0, w, im.height, x, y, Math.round(w * k), Math.round(im.height * k));
      }
    }

    /** 整個畫面剛好裝滿、背景透明的一張圖 */
    function snap(sc, z = 1, t = 0, cv = document.createElement('canvas')) {
      const [x0, y0, x1, y1] = sc.all.map((v, i) => (i < 2 ? Math.floor(v) : Math.ceil(v)));
      cv.width = Math.max(1, (x1 - x0) * z);
      cv.height = Math.max(1, (y1 - y0) * z);
      paint(cv, sc, at(sc, t), { z, x: -x0 * z, y: -y0 * z });
      return cv;
    }

    return { build, at, paint, snap, measure, wrap };
  };
})();
