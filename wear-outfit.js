// 智能搭配帽子／套服／鞋子／披風／武器：和智能搭配戒指一樣，按一下換上最合的一件，可以「換一組」。由 theme.js 載入。
// 只換按的那個部位，依身上其他點裝的同一套、主題和配色來挑。
(() => {
  const W = window.WearRoom, M = window.WearMatch;
  if (!W || !M) return;
  const { grams, motifs, share, unit, colorOf, THEME, TIED, WEIGHT } = M.kit;
  const SLOT = ['Cap', 'Overall', 'Shoes', 'Cape', 'Weapon'], NAMES = ['帽子', '套服', '鞋子', '披風', '武器'], CHOICES = 12;
  const RINGS = ['NameTag', 'ChatRing', 'Effect', 'Ring'];
  const plain = () => Object.values(W.PLAIN);

  let ready;
  const data = () => ready ??= new Promise((ok, no) => {
    const s = Object.assign(document.createElement('script'), { src: 'match-items.js', onload: () => ok(prepare(window.MATCH_ITEMS, window.MATCH_SETS)), onerror: () => { s.remove(); ready = null; no(new Error('match-items.js')); } });
    document.head.append(s);
  });
  function prepare(rows, labels) {
    const list = rows.map(([id, slot, name, themes, sets, h]) => ({
      id, slot, name, sets, h: Array.from(atob(h), (c) => c.charCodeAt(0) / 255),
      g: grams(name), m: motifs(name + ' ' + themes.map((t) => THEME[t] ?? '').join(' ')), tied: TIED.test(name),
    }));
    const rare = (key) => { const n = new Map(); for (const p of list) for (const x of p[key]) n.set(x, (n.get(x) ?? 0) + 1); return (x) => Math.log(list.length / (1 + n.get(x)) + 1); };
    return { list, labels, byId: new Map(list.map((p) => [p.id, p])), rg: rare('g'), rm: rare('m') };
  }

  /** 代碼千位 0 是男裝、1 是女裝（武器不適用）；其他看不出來 */
  const sexOf = (id, slot) => { const d = Math.floor(id / 1000) % 10; return slot !== 'Weapon' && d < 2 ? d : null; };
  /** 目前角色的性別：先看身上的男女裝，再看髮型臉型是哪一邊的；都不知道就不過濾 */
  function wearer(on) {
    for (const s of ['Overall', 'Coat', 'Pants', 'Cap', 'Shoes']) {
      if (on[s] && !plain().includes(on[s]) && sexOf(on[s], s) != null) return sexOf(on[s], s);
    }
    const look = window.WEAR_INDEX.look, style = W.styleOf;
    for (const [s, k] of [['Hair', 0], ['Face', 1]]) {
      const hit = [0, 1].filter((x) => look[x][k].some((id) => style(id) === style(on[s])));
      if (hit.length === 1) return hit[0];
    }
    return null;
  }

  /** 替 target 部位挑：clothes 是身上其他點裝 { 部位: 代碼 }。回傳由最適合到最不適合的幾件 */
  async function rank(target, clothes, on) {
    const { list, byId, rg, rm } = await data(), slots = Object.keys(clothes), ids = Object.values(clothes);
    const skin = await W.load(on.Skin), info = await Promise.all(ids.map((id) => W.load(W.styleOf(id)).catch(() => null)));
    const sum = Array(27).fill(0);
    for (let i = 0; i < ids.length; i++) {
      const h = info[i] && await colorOf(ids[i], skin), w = WEIGHT[slots[i]] ?? .5;
      h?.forEach((v, k) => { sum[k] += v * w; });
    }
    const mine = (unit(sum) ?? sum).map(Math.sqrt), words = info.map((d) => d?.n ?? '');
    const g = new Set(words.flatMap((n) => [...grams(n)])), m = new Set(words.flatMap((n) => [...motifs(n)]));
    const sets = new Set(ids.flatMap((id) => byId.get(id)?.sets ?? [])), sex = wearer(on), out = [];
    for (const p of list) {
      if (SLOT[p.slot] !== target) continue;
      const theirs = /[(（]男[)）]/.test(p.name) ? 0 : /[(（]女[)）]/.test(p.name) ? 1 : sexOf(p.id, target);
      if (sex != null && theirs != null && theirs !== sex) continue;
      const color = p.h.reduce((a, v, k) => a + v * mine[k], 0), theme = share(p.m, m, rm), name = share(p.g, g, rg), same = p.sets.some((x) => sets.has(x));
      const score = color + .6 * theme + .9 * name + (same ? 2 : 0) - (p.tied && name < .4 && !same ? .5 : 0);
      out.push({ id: p.id, name: p.name, score, why: same ? '同一套' : theme + name >= .35 ? '主題相近' : '配色相近' });
    }
    const seen = new Set();                    // 同名的不同款只列一件
    return out.sort((a, b) => b.score - a.score).filter((p) => !seen.has(p.name) && seen.add(p.name)).slice(0, CHOICES);
  }

  // ---------- 按鈕 ----------
  const turns = {};                            // 部位 → { key: 依據的點裝, found, at }
  async function next(target, button) {
    if (button?.getAttribute('aria-busy')) return;
    const { on, hide } = W.state(), label = NAMES[SLOT.indexOf(target)];
    const skip = target === 'Overall' ? ['Overall', 'Coat', 'Pants'] : [target];      // 要換掉的部位不能拿來當依據
    const clothes = Object.fromEntries(Object.entries(on).filter(([s, id]) => W.CLOTHES.has(s) && !RINGS.includes(s) && !skip.includes(s) && !plain().includes(id) && !hide.includes(s)));
    if (!Object.keys(clothes).length) { W.say('先穿上其他部位的點裝，才知道' + label + '要配什麼'); return; }
    button?.setAttribute('aria-busy', 'true');
    try {
      const key = JSON.stringify([clothes, on.Hair, on.Face]);
      let t = turns[target];
      if (t?.key !== key) t = turns[target] = { key, found: await rank(target, clothes, on), at: 0 };
      else t.at = (t.at + 1) % t.found.length;
      if (!t.found.length) { W.say('找不到可以搭配的' + label); return; }
      if (t.found[t.at].id === on[target]) t.at = (t.at + 1) % t.found.length;      // 已經穿著這一件
      const p = t.found[t.at];
      if (await W.wear([p.id])) W.say(label + ' ' + (t.at + 1) + '／' + t.found.length + '：' + p.name + '（' + p.why + '）', ['換一件', () => next(target, button)]);
    } catch { W.say('讀不到搭配資料，請確認網路後再按一次'); } finally { button?.removeAttribute('aria-busy'); }
  }
  window.WearOutfit = { next, rank };
})();
