// 智能搭配：依身上點裝的主題和配色，挑一組名牌＋聊天戒指。全部在瀏覽器裡計算。
// 候選戒指的配色和官方專屬戒指在 rings-match.js（tools/wear/rings.py 產生），第一次按才載入。
(() => {
  const W = window.WearRoom, E = window.WearEngine;
  if (!W) return;
  const CHOICES = 12;
  const WEIGHT = { Overall: 3, Coat: 2, Pants: 1.5, Cap: 1.6, Cape: 1.6, Weapon: .7 };      // 面積大的部位影響大，其他 0.5
  // 同一個主題的不同說法；名稱裡出現就算
  const MOTIFS = ['兔', '(?<!熊)貓|喵', '熊貓', '熊(?!貓|掌)|泰迪', '狗|汪|柴犬|犬', '狐', '鼠', '企鵝', '羊', '豬', '龍', '鳥|雞|鴨|孔雀', '魚|鯊|鯨|水獺|海豹', '狼|虎|獅', '星', '月', '太陽|日光', '雲', '雨|水滴', '雪(?!糕|酪|娥)|冰(?!淇淋)|冬', '花(?!紋)|玫瑰|櫻|梅|薔薇|鬱金香', '葉|芽|森林|草(?!莓)|樹', '海|貝殼|沙灘|夏', '心(?!情)|愛', '蝴蝶(?!結)', '蝴蝶結|緞帶|綢帶|蕾絲', '天使|翅膀|羽', '惡魔|骷髏|幽靈|鬼|殭屍|木乃伊|萬聖|吸血', '糖|巧克力|choco|蛋糕|餅乾|奶油|甜|布丁|馬卡龍', '冰淇淋|雪糕|雪酪', '草莓', '檸檬|橘子|水果|桃|葡萄|西瓜|蘋果', '泡泡', '音樂|偶像|樂團|演唱|旋律|音符', '聖誕|麋鹿|雪人', '撲克|魔術|小丑', '像素|遊戲', '學院|學校|校園|書', '菇', '秋|楓葉|橡果|松果', '春', '彩虹', '寶石|鑽石|水晶|珍珠', '公主|王子|皇家|王冠'].map((x) => new RegExp(x, 'i'));
  const THEME = { 冬季: '雪', 夏日: '海', 春季: '春', 秋季: '秋', 聖誕: '聖誕', 情人節: '愛心', 萬聖節: '萬聖', 音樂: '音樂', 學校: '學校' };
  const TIED = /MVP|會員|進擊|初音|MEIKO|KAITO|鏡音|巡音|NAVER|MS特製|狂狼|幻影|黑魔法師|夜光|精靈遊俠|隱月|拉拉|米哈逸|希拉|露希妲|威爾|戴米安|史烏|聯盟|弗蘭肯/i;      // 指定角色、會員或聯名：主題沒對上就往後排
  const FILLER = /名牌|聊天|戒指|套服|帽子|披風|武器|鞋子?|套裝|迷你|可愛|[紅橘黃綠藍紫黑白灰褐粉金銀]色|粉紅|的|之|[\s\-・·（）()!！~～?？「」、,.]/g;
  const grams = (s) => { const t = s.replace(FILLER, ' '); return new Set([...t].slice(1).map((c, i) => [...t][i] + c).filter((g) => !g.includes(' '))); };
  const motifs = (s) => new Set(MOTIFS.flatMap((r, i) => (r.test(s) ? [i] : [])));

  // ---------- 配色：和 rings.py 的 oklab()、hist() 相同 ----------
  const LINEAR = Array.from({ length: 256 }, (_, v) => (v / 255 <= .04045 ? v / 255 / 12.92 : ((v / 255 + .055) / 1.055) ** 2.4));
  function bins(px, h) {
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] <= 60) continue;
      const r = LINEAR[px[i]], g = LINEAR[px[i + 1]], b = LINEAR[px[i + 2]], alpha = px[i + 3] / 255;
      const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
      const L = .2104542553 * l + .7936177850 * m - .0040720468 * s, x = 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, y = .0259040371 * l + .7827717662 * m - .8086757660 * s;
      const C = Math.hypot(x, y), p = (Math.atan2(y, x) / (2 * Math.PI) * 12 + 12) % 12, k = Math.floor(p) % 12, f = p - Math.floor(p), light = L > .68 ? 1 : 0;
      const vivid = Math.min(1, Math.max(0, (C - .025) / .05)), w = alpha * vivid * (.6 + 2.5 * C);
      h[k * 2 + light] += w * (1 - f);
      h[(k + 1) % 12 * 2 + light] += w * f;
      h[24 + (L < .4 ? 0 : L < .8 ? 1 : 2)] += alpha * (1 - vivid) * .5;
    }
  }
  const unit = (h) => { const n = h.reduce((a, v) => a + v, 0); return n ? h.map((v) => v / n) : null; };
  const pen = Object.assign(document.createElement('canvas')).getContext('2d', { willReadFrequently: true });
  const known = new Map();
  /** 一件點裝站著時看得到的顏色 */
  async function colorOf(id, skin) {
    if (known.has(id)) return known.get(id);
    const d = await W.load(W.styleOf(id)), it = d.c?.[id] ?? Object.values(d.c ?? {})[0], h = Array(27).fill(0);
    if (it) {
      const list = E.layout(E.pose([skin.b, Object.values(skin.c)[0], { ...it }]), 0).draws.filter((x) => x.it.id === it.id).map((x) => x.img);
      const add = async (k) => { const im = await W.picture(d, k); if (!im) return 0; pen.canvas.width = im.width; pen.canvas.height = im.height; pen.drawImage(im, 0, 0); bins(pen.getImageData(0, 0, im.width, im.height).data, h); return im.width * im.height; };
      let area = 0;
      for (const k of list) area += await add(k);
      const fx = it.fx?.f.map((x) => x[0]).filter((k) => k >= 0) ?? [];
      if (area <= 30 && fx.length) await add(fx[fx.length >> 1]);      // 本體幾乎透明，畫面都在特效裡
    }
    const out = unit(h);
    known.set(id, out);
    return out;
  }

  // ---------- 排名 ----------
  let ready;
  const data = () => ready ??= new Promise((ok, no) => {
    const s = Object.assign(document.createElement('script'), { src: 'rings-match.js', onload: () => ok(prepare(window.RINGS)), onerror: () => { s.remove(); ready = null; no(new Error('rings-match.js')); } });
    document.head.append(s);
  });
  function prepare({ pairs, own }) {
    const list = pairs.map(([tag, chat, name, themes, h]) => ({ tag, chat, name, h: h.map((v) => Math.sqrt(v / 1000)), g: grams(name), m: motifs(name + ' ' + themes.map((t) => THEME[t] ?? '').join(' ')), tied: TIED.test(name) }));
    const rare = (key) => { const n = new Map(); for (const p of list) for (const x of p[key]) n.set(x, (n.get(x) ?? 0) + 1); return (x) => Math.log(list.length / (1 + n.get(x)) + 1); };
    return { list, own, rg: rare('g'), rm: rare('m') };
  }
  const share = (set, mine, w) => { let hit = 0, all = 1; for (const x of set) { const v = w(x); all += v; if (mine.has(x)) hit += v; } return hit / all; };

  /** 身上點裝 { 部位: 代碼 } → 由最適合排到最不適合。official：官方套組的專屬戒指排最前面 */
  async function rank(clothes, skinId, official = true) {
    const { list, own, rg, rm } = await data(), slots = Object.keys(clothes), ids = Object.values(clothes);
    const skin = await W.load(skinId), info = await Promise.all(ids.map((id) => W.load(W.styleOf(id)).catch(() => null)));
    const sum = Array(27).fill(0);
    for (let i = 0; i < ids.length; i++) { const h = info[i] && await colorOf(ids[i], skin), w = WEIGHT[slots[i]] ?? .5; h?.forEach((v, k) => { sum[k] += v * w; }); }
    const mine = (unit(sum) ?? sum).map(Math.sqrt), words = info.map((d) => d?.n ?? ''), g = new Set(words.flatMap((n) => [...grams(n)])), m = new Set(words.flatMap((n) => [...motifs(n)]));
    const out = list.map((p) => {
      const color = p.h.reduce((a, v, k) => a + v * mine[k], 0), theme = share(p.m, m, rm), name = share(p.g, g, rg);
      return { ...p, color, theme, score: color + .6 * theme + .9 * name - (p.tied && name < .4 ? .5 : 0), why: theme + name >= .35 ? '主題相近' : '配色相近' };
    }).sort((a, b) => b.score - a.score);
    if (!official) return out;
    const best = own.map(([w, tag, chat]) => ({ tag, chat, n: w.filter((i) => ids.includes(i)).length, size: w.length })).filter((x) => x.n >= 3 || x.n / x.size >= .6).sort((a, b) => b.n - a.n)[0];
    if (!best) return out;
    const pair = out.find((p) => (best.tag && p.tag === best.tag) || (best.chat && p.chat === best.chat)) ?? out[0];
    const first = { ...pair, tag: best.tag || pair.tag, chat: best.chat || pair.chat, why: '這套的專屬戒指' };
    return [first, ...out.filter((p) => p.tag !== first.tag && p.chat !== first.chat)];
  }

  // ---------- 按鈕 ----------
  let last = '', found = [], at = 0;
  async function next(b) {
    if (b?.getAttribute('aria-busy')) return;
    const { on } = W.state(), plain = Object.values(W.PLAIN);
    const clothes = Object.fromEntries(Object.entries(on).filter(([s, id]) => W.CLOTHES.has(s) && !['NameTag', 'ChatRing', 'Effect', 'Ring'].includes(s) && !plain.includes(id)));
    if (!Object.keys(clothes).length) { W.say('先穿上點裝，再按智能搭配，才知道要配什麼'); return; }
    b?.setAttribute('aria-busy', 'true');
    try {
      const now = JSON.stringify(clothes);
      if (now !== last) { found = (await rank(clothes, on.Skin)).slice(0, CHOICES); last = now; at = 0; } else at = (at + 1) % found.length;
      if (found[at].tag === on.NameTag && found[at].chat === on.ChatRing) at = (at + 1) % found.length;      // 已經戴著這一組
      const p = found[at];
      if (await W.wear([p.tag, p.chat])) W.say('搭配 ' + (at + 1) + '／' + found.length + '：' + p.name + '（' + p.why + '）', ['換一組', () => next(b)]);
    } catch { W.say('讀不到戒指資料，請確認網路後再按一次'); } finally { b?.removeAttribute('aria-busy'); }
  }
  window.WearMatch = { next, rank, kit: { grams, motifs, share, unit, colorOf, THEME, TIED, WEIGHT } };
})();
