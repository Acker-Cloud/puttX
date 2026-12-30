/* The pro shop: coins, putters, balls. Hooks the game calls:
     initShop()                          once at boot, after the renderer exists
     onHoleFinished(key, score, par)     a hole was just recorded in `progress`
     renderWallet()                      the map was redrawn
   Save fields (kept by loadProgress, repaired here): progress.coins (whole, >= 0),
   progress.owned (item ids), progress.equipped {putter, ball}, progress.firsts (hole keys
   that already paid the first-clear bonus), progress.mulligans (whole, >= 0, default 5: the shop
   sells packs of these tokens, the game spends them), progress.gold (receipts of the gold market:
   item id -> gold balls paid). Coins only ever go down by buying. progress.equipped also holds the worn
   gold effects (trail, sink, ace, flag), each absent when nothing is worn there.
     goldTick(dt), goldSink(), goldAce(), goldSkip(), goldFlag(...), goldView(), goldClear()   the gold effects in play
   Putters set FEEL from FEEL_BASE (how a pad gesture becomes angle and power), never the
   physics, so every hole proof still holds. Balls are looks only. */

/* ---- economy ---- */
const COIN = { finish: 5, under: 10, ace: 25, first: 10 }, COIN_MAX = 999999;
/* pure: coins for one finished hole */
function coinsFor(score, par, first) {
  if (!Number.isInteger(score) || score < 1) return COIN.finish;
  const p = Number.isInteger(par) && par > 0 ? par : score;
  return COIN.finish + COIN.under * Math.max(0, p - score) + (score === 1 ? COIN.ace : 0) + (first ? COIN.first : 0);
}

/* ---- the stock ---- */
/* mulligan token packs: the game spends progress.mulligans when a putt is taken back */
const PACKS = [{ id: 'm3', n: 3, price: 60 }, { id: 'm10', n: 10, price: 180 }, { id: 'm25', n: 25, price: 400 }];
const MULL_START = 5, MULL_MAX = 9999;
const PREMIUM = 250;
const SHOP_ITEMS = {};
for (const p of PUTTERS) SHOP_ITEMS[p.id] = Object.assign(p, { kind: 'putter' });
for (const b of BALLS) SHOP_ITEMS[b.id] = Object.assign(b, { kind: 'ball' });
const STARTER = { putter: 'p1', ball: 'b1' };

/* ---- the gold market's stock ----
   Paid for in gold balls, the hidden lost balls (progress.lost, one a hole, found once). Finding is for
   keeps: buying writes a receipt (progress.gold: item id -> gold balls paid) and what is left is found
   minus the receipts, so no map counter ever goes down. All of it is looks: nothing here touches the
   physics, the aim, the power or a hole, and the putter has the starter's feel. `feat` is something the
   player must also have done, counted from the save: ace (holes with a best of 1), goals (holes with
   all three goals), course and world (every gold ball in one of them). Prices are set against the gold
   balls the courses really hold: docs/GOLD_BALLS.md. */
const GOLD = [
  { id: 'g1', kind: 'trail', style: 'glitter', price: 3 },
  { id: 'g19', kind: 'trail', style: 'petals', price: 4 },
  { id: 'g2', kind: 'sink', style: 'splash', price: 5 },
  { id: 'g3', kind: 'flag', style: 'skull', price: 6 },
  { id: 'g4', kind: 'trail', style: 'comet', price: 8 },
  { id: 'g20', kind: 'flag', style: 'race', price: 9 },
  { id: 'g5', kind: 'flag', style: 'club', price: 10 },
  { id: 'g6', kind: 'sink', style: 'frost', price: 11 },
  { id: 'g7', kind: 'ace', style: 'fireworks', price: 12, feat: { kind: 'ace', n: 3 } },
  { id: 'g8', kind: 'sink', style: 'kintsugi', price: 13 },
  { id: 'g9', kind: 'trail', style: 'aurora', price: 14 },
  { id: 'g21', kind: 'trail', style: 'bubbles', price: 15 },
  { id: 'g10', kind: 'sink', style: 'ghost', price: 16 },
  { id: 'g11', kind: 'flag', style: 'torch', price: 17 },
  { id: 'g22', kind: 'flag', style: 'lantern', price: 18 },
  { id: 'g12', kind: 'trail', style: 'fire', price: 20, feat: { kind: 'goals', n: 10 } },
  { id: 'g13', kind: 'sink', style: 'treasure', price: 21, feat: { kind: 'course' } },
  { id: 'g14', kind: 'ace', style: 'ufo', price: 22, feat: { kind: 'ace', n: 10 } },
  { id: 'g23', kind: 'putter', style: 'lamp', price: 24, f: [0, 0, 0], look: { style: 'lamp', head: '#f0bd3c', metal: 0.85, shaft: 'gold', grip: '#17665f' } },
  { id: 'g24', kind: 'ball', style: 'clockwork', price: 26, pat: 'clockwork', base: '#14161b', band: '#f0bd3c', mark: '#ff2f4a', finish: [0.26, 0.75, 1], glow: 0.9, pulse: 1 },
  { id: 'g15', kind: 'putter', style: 'royal', price: 28, f: [0, 0, 0], look: { style: 'royal', head: '#f0c24a', metal: 0.85, shaft: 'gold', grip: '#5b2bb0' } },
  { id: 'g16', kind: 'ball', style: 'royal', price: 30, pat: 'royal', base: '#5b2bb0', band: '#f0c24a', mark: '#ff4a5e', finish: [0.2, 0.3, 1], glow: 0.8, pulse: 1 },
  { id: 'g17', kind: 'ace', style: 'volcano', price: 55, feat: { kind: 'world' } },
  { id: 'g18', kind: 'ace', style: 'dragon', price: 90, feat: { kind: 'ace', n: 30 } },
];
const GOLD_SLOTS = ['trail', 'sink', 'ace', 'flag'];
for (const g of GOLD) SHOP_ITEMS[g.id] = Object.assign(g, { gold: true });
const goldKeyed = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
const goldHas = (o, k) => Object.prototype.hasOwnProperty.call(goldKeyed(o), k);
/* pure: gold balls found, spent, and left. Two devices' saves merged can owe more than was found: 0 left, never less */
const goldFound = p => Object.entries(goldKeyed(p.lost)).filter(([k, v]) => v === 1 && !!holeAt(k)).length;
/* an id this build does not know is a newer build's purchase: kept and still spent, never worn */
const GOLD_MAX = 9999, isGoldId = id => goldKeyed(SHOP_ITEMS[id]).gold || !SHOP_ITEMS[id] && /^g\d+$/.test(id);
const goldSpent = p => Object.entries(goldKeyed(p.gold)).reduce((a, [id, n]) => a + (isGoldId(id) && Number.isInteger(n) && n > 0 ? Math.min(GOLD_MAX, n) : 0), 0);
const goldLeft = p => Math.max(0, goldFound(p) - goldSpent(p));
/* pure: how far along a feat is: n of `of`, and for a course or world the best one's number (c) */
function goldFeat(p, feat) {
  const lost = goldKeyed(p.lost), obj = goldKeyed(p.obj), holes = goldKeyed(p.holes), count = (o, ok) => Object.keys(o).filter(k => holeAt(k) && ok(o[k])).length;
  if (feat.kind === 'ace') return { n: Math.min(feat.n, count(holes, r => !!r && r.best === 1)), of: feat.n };
  if (feat.kind === 'goals') return { n: Math.min(feat.n, count(obj, b => b === 7)), of: feat.n };
  /* a hole with nowhere for a gold ball counts once its third goal is met (bit 4 of obj): it is swept too */
  const swept = c => WORLDS[c].holes.filter(h => lost[h.key] === 1 || (obj[h.key] & 4)).length;
  let best = null;
  for (const w of playable()) for (const cs of feat.kind === 'world' ? [coursesOf(w)] : coursesOf(w).map(c => [c])) {
    const n = cs.reduce((a, c) => a + swept(c), 0), of = cs.reduce((a, c) => a + WORLDS[c].holes.length, 0);
    if (!best || n / of > best.n / best.of) best = { n, of, c: cs[0] };
  }
  return best;
}
const goldMet = (p, it) => { if (!it.feat) return true; const f = goldFeat(p, it.feat); return f.n >= f.of; };

/* pure: the stroke feel a putter gives. Bigger is kinder for sweet and tempoDead, smaller for the rest. */
function feelOf(putterId) {
  const it = SHOP_ITEMS[putterId], f = it && it.kind === 'putter' ? it.f : [0, 0, 0];
  if (!f[0] && !f[1] && !f[2]) return Object.assign({}, FEEL_BASE);
  const up = l => 1 + 0.1 * clamp(l, 0, 4);
  return Object.assign({}, FEEL_BASE, {
    sweet: FEEL_BASE.sweet * up(f[0]), toeLoss: FEEL_BASE.toeLoss / up(f[0]), twist: FEEL_BASE.twist / up(f[0]),
    tempoDead: FEEL_BASE.tempoDead * up(f[1]),
    pathK: FEEL_BASE.pathK / up(f[2]),
  });
}

/* ---- save repair: anything odd falls back to safe values, never throws ---- */
function shopRepair(p) {
  const c = typeof p.coins === 'number' && Number.isFinite(p.coins) ? Math.floor(p.coins) : 0;
  p.coins = clamp(c, 0, COIN_MAX);
  const owned = Array.isArray(p.owned) ? p.owned.filter(id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(SHOP_ITEMS, id) && !SHOP_ITEMS[id].gold) : [];
  p.owned = [...new Set([STARTER.putter, STARTER.ball].concat(owned))];
  /* receipts: 1 to the list price, anything odd was bought at the list price; a newer build's item keeps what it says */
  const gold = {};
  for (const g of GOLD) if (goldHas(p.gold, g.id)) { const n = p.gold[g.id]; gold[g.id] = Number.isInteger(n) && n >= 1 ? Math.min(n, g.price) : g.price; }
  for (const [id, n] of Object.entries(goldKeyed(p.gold))) if (!goldHas(gold, id) && isGoldId(id) && Number.isInteger(n) && n >= 1) gold[id] = Math.min(GOLD_MAX, n);
  p.gold = gold;
  const eq = p.equipped && typeof p.equipped === 'object' ? p.equipped : {}, ok = (id, kind) => (p.owned.includes(id) || typeof id === 'string' && !!SHOP_ITEMS[id] && goldHas(gold, id)) && SHOP_ITEMS[id].kind === kind;
  p.equipped = { putter: ok(eq.putter, 'putter') ? eq.putter : STARTER.putter, ball: ok(eq.ball, 'ball') ? eq.ball : STARTER.ball };
  for (const k of GOLD_SLOTS) if (ok(eq[k], k)) p.equipped[k] = eq[k];
  const holes = p.holes && typeof p.holes === 'object' ? Object.keys(p.holes) : [];
  /* an older save already cleared some holes: those do not pay the first-clear bonus again */
  const firsts = Array.isArray(p.firsts) ? p.firsts : holes;
  p.firsts = [...new Set(firsts.filter(k => typeof k === 'string' && /^\d+-\d+$/.test(k)))];
  /* mulligan tokens (the same rule as the game's repairExtras): a fresh or older save starts with 5,
     anything but a whole number >= 0 resets to 5, and it tops out at MULL_MAX */
  p.mulligans = Number.isInteger(p.mulligans) && p.mulligans >= 0 ? Math.min(p.mulligans, MULL_MAX) : MULL_START;
  return p;
}
const owns = id => progress.owned.includes(id) || goldHas(progress.gold, id);
const isEquipped = id => SHOP_ITEMS[id] && progress.equipped[SHOP_ITEMS[id].kind] === id;

/* ---- the gear in play ---- */
/* the glow of `pulse` materials breathes; returns whether anything in `obj` pulses */
function pulseGroup(obj, t) {
  let any = false;
  if (obj) obj.traverse(o => { const m = o.material; if (o.isMesh && m && m.userData.pulse) { any = true; m.emissiveIntensity = m.userData.pulse * (0.72 + 0.28 * Math.sin(t * 2.6 + o.id)); } });
  return any;
}
/* what shines on the gear: the studio's sky and windows, set per material and never on the course (it has no
   environment of its own, and bare metal would go black) */
function shine(group) {
  const env = castStudio().s.environment;
  group.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial) { o.material.envMap = env; o.material.envMapIntensity = 0.35 + 0.55 * o.material.metalness; } });
  return group;
}
/* puts the equipped gear on: putter look and feel, ball skin, and the swing pad's little ball and head */
function applyGear() {
  const p = SHOP_ITEMS[progress.equipped.putter], b = SHOP_ITEMS[progress.equipped.ball];
  GEAR.putter = p.look;
  for (const k of Object.keys(FEEL)) delete FEEL[k];
  Object.assign(FEEL, feelOf(p.id));
  if (renderer && scene) setPutter(GEAR.putter);
  if (ballMesh) dressBall(ballMesh.material, b);
  padBall.style.background = b.base; padBall.style.borderColor = b.band;
  padHead.style.background = p.look.head;
  startGlow();
}
/* the glowing gear breathes while it is equipped (never under reduced motion) */
let glowRaf = 0;
function startGlow() { if (!glowRaf && !reducedMotion()) glowRaf = requestAnimationFrame(glowTick); }
function glowTick(now) {
  glowRaf = 0;
  const t = now / 1000, a = ballMesh ? pulseGroup(ballMesh, t) : false, b = pulseGroup(putter, t);
  if ((a || b) && !reducedMotion()) glowRaf = requestAnimationFrame(glowTick);
}
function shopEquip(id) {
  const it = SHOP_ITEMS[id];
  if (!it || !owns(id)) return false;
  progress.equipped[it.kind] = id;
  saveProgress(); applyGear();
  return true;
}
/* buying spends coins and equips; short of coins it boinks and nothing changes */
function shopBuy(id) {
  const it = SHOP_ITEMS[id];
  if (!it || it.gold || owns(id)) return false;
  if (progress.coins < it.price) { sfx('boink'); shopNudge('poor'); return false; }
  progress.coins -= it.price; progress.owned.push(id);
  saveProgress(); sfx('coin'); setTimeout(() => sfx('star', 2), 160);
  shopEquip(id);
  shopNudge('bought');
  return true;
}

/* ---- icons ---- */
const STAT_ICONS = ['spot', 'metro', 'line'];   /* contact, tempo, line */

/* ---- the studio: shop pictures, drawn by the game's renderer ----
   The view canvas sits under the opaque shop scene, so its bottom-left corner is scratch space:
   render the item there, copy the pixels into a 2D canvas in the same task, put things back. */
const studio = { item: null, id: null, fine: null, v: new THREE.Vector4(), sc: new THREE.Vector4() };
/* the shelf's large picture, drawn as often as it turns: the model stays made between looks. A ball starts with a
   small skin, and the fine one is painted a few rows a frame (studioFine) and put on when it is ready */
function studioShot(canvas, id, w, h, spin, big, bg) {
  if (!renderer) return;
  const it = SHOP_ITEMS[id], mate = big && it.kind === 'putter' ? SHOP_ITEMS[progress.equipped.ball] : null, key = id + (mate ? '+' + mate.id : '');
  if (studio.id !== key) { if (studio.item) gearFree(studio.item); studio.item = gearModel(it, reducedMotion() ? 1024 : 512); studio.id = key; studio.fine = it.kind === 'ball' ? ballPaint(it, 1024) : null; }
  const t = gearStage(it, w, h, { big: mate, spin, model: studio.item }), e = t.cam.projectionMatrix.copy(t.P).elements; e[8] += t.ox; e[9] += t.oy; t.cam.projectionMatrixInverse.copy(t.cam.projectionMatrix).invert();
  t.st.s.background = bg.isTexture ? bg : new THREE.Color(bg); studioDraw(canvas, t.st.s, t.cam, w, h); t.st.s.background = null; t.off();
}
function studioFine() {
  if (!studio.fine) return;
  const t = performance.now(); let r; do r = studio.fine.next(); while (!r.done && performance.now() - t < 5);
  if (r.done) { studio.fine = null; dressBall(studio.item.getObjectByName('ball').material, SHOP_ITEMS[studio.id], 1024); }
}
function studioDraw(canvas, scn, cam, w, h) {
  const st = studio, pr = renderer.getPixelRatio();
  renderer.getViewport(st.v); renderer.getScissor(st.sc);
  const scissor = renderer.getScissorTest();
  renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setScissorTest(true);
  renderer.render(scn, cam);
  const cw = Math.floor(w * pr), ch = Math.floor(h * pr);   /* as the renderer rounds its viewport */
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const x = canvas.getContext('2d');
  x.clearRect(0, 0, cw, ch);
  x.drawImage(view, 0, view.height - ch, cw, ch, 0, 0, cw, ch);
  renderer.setViewport(st.v); renderer.setScissor(st.sc); renderer.setScissorTest(scissor);
}
const THUMB_W = 174, THUMB_H = 154, VIEW_W = 416, VIEW_H = 280, WELL = '#1B1D22';
let duskTex = null;
const dusk = () => duskTex = duskTex || canvasTex(128, 128, x => { const g = x.createRadialGradient(64, 38, 0, 64, 38, 110); g.addColorStop(0, '#2C3037'); g.addColorStop(1, '#101215'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
/* ---- the cards' pictures ----
   A club or a ball is a cut-out, clear but for the item and its shadow; the market's stand in the dusk, where a trail
   or a spark shows. One is drawn a frame, so a page of cards opens at once and fills in. */
const thumbCache = {}, thumbWait = new Map(); let thumbRaf = 0;
const thumbSize = () => { const k = renderer ? renderer.getPixelRatio() : 1; return [Math.floor(THUMB_W * k), Math.floor(THUMB_H * k)]; };
function thumbShot(id) {
  if (!thumbCache[id]) { const [w, h] = thumbSize(); thumbCache[id] = SHOP_ITEMS[id].gold ? goldThumb(id, w, h) : gearArt(id, w, h, { n: 5 }); }
  return thumbCache[id];
}
function thumbFor(id) {
  const c = document.createElement('canvas'); c.className = 'thumb'; [c.width, c.height] = thumbSize();
  if (thumbCache[id]) c.getContext('2d').drawImage(thumbCache[id], 0, 0);
  else if (renderer) { c.classList.add('wait'); thumbWait.set(c, id); if (!thumbRaf) thumbRaf = requestAnimationFrame(thumbTick); }
  return c;
}
function thumbTick() {
  thumbRaf = 0;
  for (const [c, id] of thumbWait) { thumbWait.delete(c); if (!c.isConnected) continue; c.getContext('2d').drawImage(thumbShot(id), 0, 0); c.classList.remove('wait'); break; }
  if (thumbWait.size) thumbRaf = requestAnimationFrame(thumbTick);
}

/* ---- the shop scene ----
   Four tabs: putters, balls, mulligan packs, the gold market. All but the packs show a page of cards
   at a time (wordless arrows, dots, or a swipe across the grid); packs fit on one page. */
const PER_PAGE = { putter: 8, ball: 8, mull: 3, gold: 8 };
const shopList = kind => kind === 'putter' ? PUTTERS : kind === 'ball' ? BALLS : kind === 'gold' ? GOLD : PACKS;
const shopUi = { tab: 'putter', sel: { putter: null, ball: null, mull: 'm10', gold: 'g1' }, page: { putter: 0, ball: 0, mull: 0, gold: 0 }, spin: 0, raf: 0, last: 0, swipe: null, swiped: 0 };
const shopPages = (kind = shopUi.tab) => Math.ceil(shopList(kind).length / PER_PAGE[kind]);
/* the card a coin tab opens on: the worn one, or the starter while gold gear is worn (its card is in the market) */
const tabGear = kind => { const id = progress.equipped[kind]; return SHOP_ITEMS[id].gold ? STARTER[kind] : id; };
const pageOf = (kind, id) => Math.max(0, Math.floor(shopList(kind).findIndex(it => it.id === id) / PER_PAGE[kind]));
function openShop() {
  sfx('tap');
  if (currentScene !== 'shop') shopUi.from = currentScene;   /* back leads there again */
  play.swing = null; play.aimDrag = null; hideAim();
  for (const k of ['putter', 'ball']) { shopUi.sel[k] = tabGear(k); shopUi.page[k] = pageOf(k, tabGear(k)); }
  showScene('shop');
  renderShop();
}
function shopSetTab(kind) {
  if (!PER_PAGE[kind]) return;
  if (shopUi.tab !== kind) sfx('tap');
  shopUi.tab = kind;
  if (kind === 'putter' || kind === 'ball') { shopUi.sel[kind] = tabGear(kind); shopUi.page[kind] = pageOf(kind, tabGear(kind)); }
  renderShop();
}
/* turns the page (wraps around at the ends); returns the new page */
function shopGoPage(n) {
  const k = shopUi.tab, pages = shopPages(k), to = ((n % pages) + pages) % pages;
  if (to !== shopUi.page[k]) { shopUi.page[k] = to; sfx('tick'); renderShop(); }
  return to;
}
function shopTap(id) {
  if (Date.now() - shopUi.swiped < 300) return;
  const pk = PACKS.find(p => p.id === id);
  if (pk) { shopUi.sel.mull = id; sfx('tick'); renderShop(); return; }
  const it = SHOP_ITEMS[id];
  if (!it) return;
  shopUi.sel[it.gold ? 'gold' : it.kind] = id;
  if (it.gold && !owns(id)) goldSound(it);
  if (owns(id)) { if (!isEquipped(id)) { shopEquip(id); sfx('tick'); } sfx('tap'); } else sfx('tick');
  renderShop();
}
/* a pack of mulligan tokens: costs coins, adds tokens, saves; short of coins it boinks */
function shopBuyPack(id) {
  const pk = PACKS.find(p => p.id === id);
  if (!pk) return false;
  shopRepair(progress);
  if (progress.coins < pk.price) { sfx('boink'); shopNudge('poor'); return false; }
  progress.coins -= pk.price; progress.mulligans = Math.min(MULL_MAX, progress.mulligans + pk.n);
  saveProgress(); sfx('coin'); setTimeout(() => sfx('star', 2), 160);
  shopNudge('bought');
  return true;
}
function shopAct() {
  if (shopUi.tab === 'mull') { shopBuyPack(shopUi.sel.mull); renderShop(); return; }
  const id = shopUi.sel[shopUi.tab];
  if (shopUi.tab === 'gold') { if (!owns(id)) goldBuy(id); else { sfx('tap'); if (isEquipped(id)) goldTakeOff(id); else shopEquip(id); } renderShop(); return; }
  if (!id || owns(id)) { sfx('tap'); return; }
  shopBuy(id);
  renderShop();
}
/* a little bounce: 'bought' pops the preview, 'poor' shakes the wallet and the price */
function shopNudge(kind) {
  if (currentScene !== 'shop' || reducedMotion()) return;
  const els = kind === 'poor' ? [shopWallet, goldWallet, shopAction] : [shopStage, shopWallet, goldWallet];
  for (const el of els) { el.classList.remove('shake', 'pop'); void el.offsetWidth; el.classList.add(kind === 'poor' ? 'shake' : 'pop'); }
}
/* a stack of tokens for a pack card: more tokens for a bigger pack */
const packArt = pk => `<span class="stack">${tok().repeat(pk.n >= 25 ? 5 : pk.n >= 10 ? 3 : 1)}</span><span class="plus">+${pk.n}</span>`;
function renderShop() {
  shopRepair(progress);
  const kind = shopUi.tab, list = shopList(kind), per = PER_PAGE[kind], pages = shopPages(kind);
  shopUi.page[kind] = clamp(shopUi.page[kind] | 0, 0, pages - 1);
  const pg = shopUi.page[kind], sel = shopUi.sel[kind] || tabGear(kind);
  for (const [el, k] of [[shopTabPutters, 'putter'], [shopTabBalls, 'ball'], [shopTabMull, 'mull'], [shopTabGold, 'gold']]) { el.classList.toggle('on', kind === k); el.setAttribute('aria-pressed', String(kind === k)); }
  shopGrid.className = kind;
  shop.classList.toggle('gold', kind === 'gold');
  shopGrid.innerHTML = '';
  list.slice(pg * per, pg * per + per).forEach((it, j) => {
    const i = pg * per + j, b = document.createElement('button');
    b.dataset.id = it.id;
    b.style.animationDelay = (j * 0.025) + 's';
    b.onclick = () => shopTap(it.id);
    if (kind === 'mull') {
      const poor = progress.coins < it.price;
      b.className = 'card pack' + (it.id === sel ? ' sel' : '') + (poor ? ' poor' : '');
      b.setAttribute('aria-label', it.n + ' mulligans, costs ' + it.price);
      b.innerHTML = `<span class="art">${packArt(it)}</span><span class="tag">${coin()}<span class="n">${num(it.price)}</span></span>`;
      shopGrid.append(b);
      return;
    }
    if (kind === 'gold') { goldCard(b, it, i, sel); shopGrid.append(b); return; }
    const own = owns(it.id), eq = isEquipped(it.id), poor = !own && progress.coins < it.price;
    b.className = 'card' + (own ? ' owned' : '') + (eq ? ' equipped' : '') + (it.id === sel ? ' sel' : '') + (poor ? ' poor' : '') + (it.price >= PREMIUM ? ' premium' : '');
    b.setAttribute('aria-label', kind + ' ' + (i + 1) + (eq ? ', equipped' : own ? ', owned' : ', costs ' + it.price));
    b.append(thumbFor(it.id));
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.innerHTML = own ? I('check') : coin() + `<span class="n">${num(it.price)}</span>`;
    b.append(tag);
    shopGrid.append(b);
  });
  /* the pager: arrows wrap around, dots show where you are */
  shopPager.classList.toggle('one', pages < 2);
  shopDots.innerHTML = Array.from({ length: pages }, (_, n) => `<i class="${n === pg ? 'on' : ''}"></i>`).join('');
  shopDots.setAttribute('aria-label', 'page ' + (pg + 1) + ' of ' + pages);
  shopStage.classList.toggle('mull', kind === 'mull'); shopStage.classList.remove('guarded');
  shopBack.innerHTML = I(shopUi.from === 'title' ? 'home' : 'back');
  if (kind === 'mull') {
    const pk = PACKS.find(p => p.id === sel) || PACKS[1], poor = progress.coins < pk.price, now = progress.mulligans;
    shopMullArt.innerHTML = packArt(pk);
    shopStats.innerHTML = `<div class="tokens" aria-label="mulligans ${now}, then ${Math.min(MULL_MAX, now + pk.n)}"><span class="ct">${tok()}<span class="n">${num(now)}</span></span>${I('fwd')}<span class="ct">${tok()}<span class="n up">${num(Math.min(MULL_MAX, now + pk.n))}</span></span></div>`;
    shopAction.className = 'btn ' + (poor ? 'locked' : 'go');
    shopAction.setAttribute('aria-label', 'buy for ' + pk.price);
    shopAction.innerHTML = coin() + `<span class="n">${num(pk.price)}</span>` + (poor ? I('lock') : '');
    renderWallet();
    return;
  }
  if (kind === 'gold') { goldPanel(SHOP_ITEMS[sel]); shopWake(); return; }
  /* the preview panel: stats against the equipped putter, or the ball's colours */
  const it = SHOP_ITEMS[sel], eqIt = SHOP_ITEMS[progress.equipped[kind]];
  if (kind === 'putter') {
    shopStats.innerHTML = STAT_ICONS.map((icon, k) => {
      const lv = it.f[k] + 1, was = eqIt.f[k] + 1;
      return `<div class="stat" aria-label="forgiveness ${lv} of 5">${I(icon)}<span class="tk">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= Math.min(lv, was) ? 'on' : n <= lv ? 'on up' : n <= was ? 'down' : ''}"></i>`).join('')}</span></div>`;
    }).join('');
  } else {
    const sw = it.pat === 'rainbow' || it.pat === 'holo' ? ['#ef7d6d', '#ffd66e', '#74c465', '#6fc0df'] : [it.base, it.band, it.mark];
    shopStats.innerHTML = `<div class="swatches" aria-label="colours">${sw.map(c => `<i style="background:${c}"></i>`).join('')}</div>`;
  }
  const own = owns(sel), eq = isEquipped(sel), poor = !own && progress.coins < it.price;
  shopAction.className = 'btn ' + (eq ? 'eq' : own ? '' : poor ? 'locked' : 'go');
  shopAction.setAttribute('aria-label', eq ? 'equipped' : own ? 'equip' : 'buy for ' + it.price);
  shopAction.innerHTML = eq || own ? I('check') : coin() + `<span class="n">${num(it.price)}</span>` + (poor ? I('lock') : '');
  shopWake();
}
/* the wallet, the first picture, and the loop that keeps it alive */
function shopWake() {
  renderWallet();
  drawShopView();
  if (!shopUi.raf && !reducedMotion()) { shopUi.last = 0; shopUi.raf = requestAnimationFrame(shopLoop); }
}
function drawShopView() {
  if (shopUi.tab === 'mull') return;
  const id = shopUi.sel[shopUi.tab] || tabGear(shopUi.tab);
  if (SHOP_ITEMS[id].gold && SHOP_ITEMS[id].kind !== 'putter') { goldPreview(id); return; }
  studioShot(shopView, id, VIEW_W, VIEW_H, shopUi.spin, true, WELL);
}
/* the preview turns slowly while the shop is open (still under reduced motion); glowing gear breathes */
function shopLoop(now) {
  shopUi.raf = 0;
  if (currentScene !== 'shop') return;
  const dt = shopUi.last ? Math.min(0.1, (now - shopUi.last) / 1000) : 0;
  shopUi.last = now;
  shopUi.spin = Math.sin(now / 1000 * 0.7) * (shopUi.tab === 'ball' ? 1.6 : 0.35) + (shopUi.tab === 'ball' ? now / 1000 * 0.4 : 0);
  studioFine(); if (studio.item) pulseGroup(studio.item, now / 1000);
  if (shopUi.tab === 'gold') goldPreviewStep(dt);
  if (dt) drawShopView();
  shopUi.raf = requestAnimationFrame(shopLoop);
}
/* a swipe across the grid turns the page */
function shopSwipeDown(e) { shopUi.swipe = { x: e.clientX, y: e.clientY }; }
function shopSwipeUp(e) {
  const sw = shopUi.swipe; shopUi.swipe = null;
  if (!sw || shopUi.tab === 'mull') return;
  const dx = (e.clientX - sw.x) / stageScale, dy = (e.clientY - sw.y) / stageScale;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { shopUi.swiped = Date.now(); shopGoPage(shopUi.page[shopUi.tab] + (dx < 0 ? 1 : -1)); }
}

/* ---- the gold effects ----
   One rig per scene (the course, and the shop's little stage): two sprite clouds (one draw call each,
   glowing and plain), a ribbon for the trails, and a list of running shows (a cup-sink or an ace, a few
   meshes posed by time). Decoration only: they read the ball and the hole and never write to them.
   Under reduced motion each has a calm version: a still ribbon, or one still picture that shows and goes. */
/* small tools for the meshes and pictures below */
const poly = (x, pts) => { x.beginPath(); pts.forEach(([px, py]) => x.lineTo(px, py)); x.closePath(); x.fill(); };
const disc = (x, cx, cy, r) => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
const AX = Math.PI / 2;
function hp(geo, m, pos, rot, scl) {
  const o = new THREE.Mesh(geo, m);
  if (pos) o.position.fromArray(pos);
  if (rot) o.rotation.set(rot[0], rot[1], rot[2]);
  if (scl) o.scale.fromArray(scl);
  o.castShadow = true;
  return o;
}
const glowMat = (c, k, o) => mat(c, Object.assign({ roughness: 0.35, emissive: new THREE.Color(c), emissiveIntensity: k }, o));
const ball = (r, w, h) => new THREE.SphereGeometry(r, w || 20, h || 14);
const GOLD_CELLS = ['glow', 'star', 'spark', 'flame', 'flake', 'coin', 'smoke', 'drop', 'petal', 'bubble'];
let goldAtlasTex = null;
function goldAtlas() {
  if (goldAtlasTex) return goldAtlasTex;
  goldAtlasTex = canvasTex(256, 256, x => {
    const soft = (r, stops) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([k, a]) => g.addColorStop(k, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
    const points = (n, R, r) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, d = i % 2 ? r : R; x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } x.closePath(); x.fill(); };
    const draw = {
      glow: () => soft(26, [[0, 1], [0.3, 0.5], [1, 0]]),
      star: () => { soft(26, [[0, 0.5], [1, 0]]); x.fillStyle = '#fff'; points(5, 22, 9.5); },
      spark: () => { soft(20, [[0, 0.8], [0.4, 0.25], [1, 0]]); x.fillStyle = '#fff'; points(4, 27, 3.5); },
      flame: () => { x.translate(0, 8); x.scale(0.78, 1.15); soft(20, [[0, 1], [0.45, 0.8], [1, 0]]); x.beginPath(); x.moveTo(-13, -4); x.quadraticCurveTo(-4, -18, 1, -27); x.quadraticCurveTo(6, -16, 13, -4); const g = x.createLinearGradient(0, -27, 0, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.75)'); x.fillStyle = g; x.fill(); },
      flake: () => { x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineCap = 'round'; for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -24); x.moveTo(-7, -20); x.lineTo(0, -13); x.lineTo(7, -20); x.stroke(); } },
      coin: () => { x.fillStyle = '#c4c4c4'; x.beginPath(); x.arc(0, 1, 24, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -1, 22, 0, 7); x.fill(); x.fillStyle = '#b5b5b5'; points(5, 14, 6); },
      smoke: () => { for (const [a, b, r] of [[-8, 4, 15], [8, 5, 14], [0, -7, 16]]) { x.save(); x.translate(a, b); soft(r, [[0, 0.6], [0.6, 0.35], [1, 0]]); x.restore(); } },
      drop: () => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -24); x.quadraticCurveTo(15, 0, 11, 11); x.arc(0, 10, 11.5, 0.1, Math.PI - 0.1); x.quadraticCurveTo(-15, 0, 0, -24); x.fill(); x.fillStyle = 'rgba(150,190,220,.6)'; x.beginPath(); x.ellipse(3, 12, 5, 6, 0, 0, 7); x.fill(); },
      petal: () => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, 23); x.bezierCurveTo(-24, 8, -20, -20, -5, -22); x.quadraticCurveTo(0, -15, 5, -22); x.bezierCurveTo(20, -20, 24, 8, 0, 23); x.fill(); x.strokeStyle = 'rgba(214,92,140,.5)'; x.lineWidth = 2; for (const s of [-1, 0, 1]) { x.beginPath(); x.moveTo(0, 18); x.quadraticCurveTo(s * 8, 2, s * 9, -11); x.stroke(); } },
      bubble: () => { const s = x.createRadialGradient(0, 0, 8, 0, 0, 24); s.addColorStop(0, 'rgba(255,255,255,.04)'); s.addColorStop(0.72, 'rgba(255,255,255,.16)'); s.addColorStop(0.92, 'rgba(255,255,255,.85)'); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.beginPath(); x.arc(0, 0, 24, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(-9, -10, 6, 3.6, -0.8, 0, 7); x.fill(); x.beginPath(); x.arc(10, 11, 2.4, 0, 7); x.fill(); },
    };
    GOLD_CELLS.forEach((k, i) => { x.save(); x.translate(i % 4 * 64 + 32, Math.floor(i / 4) * 64 + 32); draw[k](); x.restore(); });
  });
  /* the shader writes the page's colours as they are, so the picture must not be decoded either */
  goldAtlasTex.colorSpace = THREE.NoColorSpace; goldAtlasTex.flipY = false;
  return goldAtlasTex;
}
const goldRgb = {};
const rgbOf = h => goldRgb[h] || (goldRgb[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
function goldCloud(root, n, glow) {
  const geo = new THREE.BufferGeometry(), attr = (k, w) => { const a = new THREE.BufferAttribute(new Float32Array(n * w), w); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(k, a); return a.array; };
  const c = { n, list: [], pos: attr('position', 3), look: attr('aLook', 4), col: attr('aCol', 3), geo };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uMap: { value: goldAtlas() }, uH: { value: 350 } },
    vertexShader: `attribute vec4 aLook; attribute vec3 aCol; uniform float uH; varying vec3 vC; varying vec4 vL;
      void main() { vC = aCol; vL = vec4(cos(aLook.y), sin(aLook.y), aLook.z, aLook.w); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aLook.x * uH * projectionMatrix[1][1] / gl_Position.w, 1.0, 420.0); }`,
    fragmentShader: `uniform sampler2D uMap; varying vec3 vC; varying vec4 vL;
      void main() { vec2 p = gl_PointCoord - 0.5; p = vec2(vL.x * p.x - vL.y * p.y, vL.y * p.x + vL.x * p.y); if (max(abs(p.x), abs(p.y)) > 0.48) discard;
        vec4 t = texture2D(uMap, (vec2(mod(vL.w, 4.0), floor(vL.w / 4.0)) + p + 0.5) / 4.0); gl_FragColor = vec4(t.rgb * vC, t.a * vL.z); }` });
  c.mesh = new THREE.Points(geo, m); c.mesh.frustumCulled = false; c.mesh.renderOrder = glow ? 6 : 5; c.mesh.visible = false;
  const vp = new THREE.Vector4();
  c.mesh.onBeforeRender = r => { m.uniforms.uH.value = r.getCurrentViewport(vp).w / 2; m.uniformsNeedUpdate = true; };
  root.add(c.mesh);
  return c;
}
/* the trail's ribbon: up to RIB points lying on the green, each fading with its age */
const RIB = 72;
function goldRibbon(root) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(RIB * 6), col = new Float32Array(RIB * 8).fill(1), uv = new Float32Array(RIB * 4), idx = new Uint16Array(RIB * 6);
  for (let i = 0; i < RIB; i++) uv.set([i / 8, 0, i / 8, 1], i * 4);
  for (const [k, a, w] of [['position', pos, 3], ['color', col, 4], ['uv', uv, 2]]) geo.setAttribute(k, new THREE.BufferAttribute(a, w));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false; root.add(mesh);
  return { mesh, geo, pos, col, idx, pts: [], style: null };
}
function goldRig(root, cam) { return { root, cam, glow: goldCloud(root, 460, true), plain: goldCloud(root, 360, false), rib: goldRibbon(root), rnd: rng32(11), shows: [], run: 0, last: null, quiet: false }; }
/* one sprite: where, how it moves (v, g down, drag), how long, its size and colour from start to end */
function goldBit(r, plain, o) {
  if (r.quiet) return;
  const c = plain ? r.plain : r.glow;
  if (c.list.length >= c.n) c.list.shift();
  c.list.push(Object.assign({ vx: 0, vy: 0, vz: 0, g: 0, drag: 0, rot: 0, spin: 0, a: 1, fade: 0.4, max: o.life }, o, { cell: GOLD_CELLS.indexOf(o.cell), c0: rgbOf(o.c0), c1: rgbOf(o.c1 || o.c0), s1: o.s1 === undefined ? o.s0 : o.s1 }));
}
function goldCloudStep(c, dt) {
  let n = 0;
  for (const p of c.list) {
    if ((p.life -= dt) <= 0) continue;
    const e = Math.exp(-p.drag * dt); p.vx *= e; p.vz *= e; p.vy = p.vy * e - p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.spin * dt;
    const k = 1 - p.life / p.max, a = p.a * Math.min(1, k / 0.06 + 0.2) * Math.min(1, (1 - k) / p.fade);
    c.pos.set([p.x, p.y, p.z], n * 3); c.look.set([p.s0 + (p.s1 - p.s0) * k, p.rot, a, p.cell], n * 4);
    for (let i = 0; i < 3; i++) c.col[n * 3 + i] = p.c0[i] + (p.c1[i] - p.c0[i]) * k;
    c.list[n++] = p;
  }
  c.list.length = n; c.mesh.visible = n > 0;
  if (!n) return;
  c.geo.setDrawRange(0, n);
  for (const k of ['position', 'aLook', 'aCol']) c.geo.attributes[k].needsUpdate = true;
}
const TAU = Math.PI * 2;
const ringOf = (n, f) => { for (let i = 0; i < n; i++) f(i / n * TAU, i); };
const ease = k => { const u = clamp(k, 0, 1); return u * u * (3 - 2 * u); };
/* overshoots a little, then settles */
const spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
const pickOf = (r, a) => a[Math.floor(r.rnd() * a.length)];
const glowFlat = (c, a, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true }, o));

/* ---- trails: rib = the ribbon's width, life and bands [colour, alpha] edge to edge; every `gap` metres emit() ---- */
const GOLD_TRAILS = {
  glitter: { gap: 0.013, w: 0.026, life: 0.9, bands: [['#ffb300', 0], ['#ffd54a', 0.7], ['#fff6c8', 0.95], ['#ffd54a', 0.7], ['#ffb300', 0]],
    emit(r, x, y, z) {
      const a = r.rnd() * TAU, d = r.rnd() * 0.035;
      goldBit(r, 0, { cell: r.rnd() < 0.7 ? 'spark' : 'star', x: x + Math.cos(a) * d, y: y + 0.01 + r.rnd() * 0.04, z: z + Math.sin(a) * d, vy: 0.03 + r.rnd() * 0.09, rot: a, spin: (r.rnd() - 0.5) * 5, life: 0.6 + r.rnd() * 0.7, s0: 0.034 + r.rnd() * 0.034, s1: 0.006, c0: pickOf(r, ['#fff3b0', '#ffd34a', '#ffffff', '#ffc2e0']), c1: '#ff9d1e' });
      goldBit(r, 0, { cell: 'glow', x, y: y + 0.02, z, life: 0.35, s0: 0.075, s1: 0.02, a: 0.3, c0: '#ffb52e' });
    } },
  /* blossom off a branch: petals thrown up, turning over as they fall */
  petals: { gap: 0.015, w: 0.03, life: 1.1, bands: [['#ff8fc0', 0], ['#ffc2dc', 0.55], ['#fff4fa', 0.9], ['#ffc2dc', 0.55], ['#ff8fc0', 0]],
    emit(r, x, y, z) {
      const a = r.rnd() * TAU, d = r.rnd() * 0.03, s = 0.034 + r.rnd() * 0.02, w = (r.rnd() - 0.5) * 7;
      goldBit(r, 1, { cell: 'petal', x: x + Math.cos(a) * d, y: y + 0.02 + d, z: z + Math.sin(a) * d, vx: Math.cos(a) * 0.08, vz: Math.sin(a) * 0.08, vy: 0.13 + d * 4, g: 0.2, drag: 0.8, rot: a, spin: w, life: 1 + d * 14, s0: s, s1: s * 0.75, c0: pickOf(r, ['#ffffff', '#ffc8de', '#ff9cc4']), c1: '#ff86b4' });
    } },
  /* soap: bubbles that wobble up and pop */
  bubbles: { gap: 0.021, w: 0.044, life: 1.3, bands: [['#7fe0ff', 0], ['#bff2ff', 0.5], ['#ffffff', 0.8], ['#ffd0f2', 0.5], ['#ffd0f2', 0]],
    emit(r, x, y, z) {
      const a = r.rnd() * TAU, d = r.rnd() * 0.034, s = 0.018 + r.rnd() * 0.036, c = pickOf(r, ['#ffffff', '#c4f2ff', '#ffd6f4', '#d8ffe8']);
      goldBit(r, 1, { cell: 'bubble', x: x + Math.cos(a) * d, y: y + 0.014, z: z + Math.sin(a) * d, vx: Math.cos(a) * 0.045, vz: Math.sin(a) * 0.045, vy: 0.08 + d * 3, g: -0.06, drag: 0.4, life: 0.8 + s * 16, s0: s, s1: s * 1.3, a: 0.95, fade: 0.08, c0: c });
      if (r.rnd() < 0.2) goldBit(r, 0, { cell: 'spark', x, y: y + 0.03, z, rot: a, life: 0.5, s0: 0.045, s1: 0.01, c0: '#e8fbff' });
    } },
  /* a cold white head and a long blue tail thinning to violet */
  comet: { gap: 0.012, w: 0.046, life: 1.7, bands: [['#2b3cff', 0], ['#3f8dff', 0.55], ['#f2fbff', 1], ['#3f8dff', 0.55], ['#2b3cff', 0]],
    emit(r, x, y, z, vx, vz) {
      const a = r.rnd() * TAU;
      goldBit(r, 0, { cell: 'glow', x, y: y + 0.024, z, vx: vx * 0.25, vz: vz * 0.25, life: 0.3, s0: 0.082, s1: 0.03, a: 0.45, c0: '#a9e0ff', c1: '#2b4dff' });
      if (r.rnd() < 0.5) goldBit(r, 0, { cell: 'glow', x, y: y + 0.02, z, vx: Math.cos(a) * 0.05, vz: Math.sin(a) * 0.05, vy: 0.02 + r.rnd() * 0.05, life: 0.8 + r.rnd() * 0.9, s0: 0.012 + r.rnd() * 0.01, s1: 0.003, c0: '#eaf8ff', c1: '#6a5bff' });
      if (r.rnd() < 0.1) goldBit(r, 0, { cell: 'spark', x, y: y + 0.03, z, rot: a, life: 0.6, s0: 0.06, s1: 0.01, c0: '#ffffff', c1: '#7fc4ff' });
    } },
  /* silk light: a wide soft ribbon from green through teal to violet, with curtains rising off it */
  aurora: { gap: 0.02, w: 0.12, life: 1.9, bands: [['#19e0a0', 0], ['#2cf0a8', 0.6], ['#38d8e8', 0.7], ['#6f8cff', 0.65], ['#b05cff', 0.5], ['#b05cff', 0]],
    emit(r, x, y, z) {
      const u = r.rnd() - 0.5;
      goldBit(r, 0, { cell: 'flame', x: x + u * 0.07, y: y + 0.045, z: z + (r.rnd() - 0.5) * 0.07, vy: 0.07, life: 0.9 + r.rnd() * 0.6, s0: 0.1, s1: 0.15, a: 0.2, fade: 0.7, c0: pickOf(r, ['#2cf0a8', '#38d8e8', '#7f7cff']), c1: '#8a3cff' });
      if (r.rnd() < 0.3) goldBit(r, 0, { cell: 'glow', x: x + u * 0.1, y: y + 0.03, z, vy: 0.1, life: 1.1, s0: 0.013, s1: 0.004, c0: '#d8fff2', c1: '#8f8cff' });
    } },
  fire: { gap: 0.011, w: 0.05, life: 1.2, bands: [['#3a0b00', 0], ['#e2300a', 0.75], ['#ffb02e', 0.95], ['#e2300a', 0.75], ['#3a0b00', 0]],
    emit(r, x, y, z, vx, vz) {
      const a = r.rnd() * TAU, d = r.rnd() * 0.02;
      goldBit(r, 1, { cell: 'flame', x: x + Math.cos(a) * d, y: y + 0.03, z: z + Math.sin(a) * d, vx: vx * 0.12, vz: vz * 0.12, vy: 0.12 + r.rnd() * 0.2, rot: (r.rnd() - 0.5) * 0.7, life: 0.45 + r.rnd() * 0.4, s0: 0.095, s1: 0.03, a: 0.9, c0: '#ffc531', c1: '#e8280a' });
      goldBit(r, 0, { cell: 'flame', x, y: y + 0.028, z, vy: 0.14, life: 0.24, s0: 0.062, s1: 0.02, a: 0.75, c0: '#fff0a8', c1: '#ff7a1a' });
      if (r.rnd() < 0.22) goldBit(r, 0, { cell: 'glow', x, y: y + 0.05, z, vx: Math.cos(a) * 0.15, vz: Math.sin(a) * 0.15, vy: 0.35 + r.rnd() * 0.4, life: 0.9, s0: 0.016, s1: 0.006, c0: '#ffd24a', c1: '#ff3d00' });
      if (r.rnd() < 0.14) goldBit(r, 1, { cell: 'smoke', x, y: y + 0.09, z, vy: 0.22, spin: 1, life: 0.9, s0: 0.05, s1: 0.13, a: 0.3, c0: '#4a3f3a' });
    } },
};
function goldRibStyle(r, style) {
  const rb = r.rib, T = GOLD_TRAILS[style];
  if (rb.style === style) return;
  rb.style = style; rb.pts.length = 0; if (rb.mesh.material.map) rb.mesh.material.map.dispose();
  rb.mesh.material.map = canvasTex(2, 96, x => {
    const css = ([c, a]) => `rgba(${rgbOf(c).map(v => Math.round(v * 255)).join()},${a})`, n = T.bands.length;
    const g = x.createLinearGradient(0, 0, 0, 96); T.bands.forEach((b, i) => g.addColorStop(i / (n - 1), css(b))); x.fillStyle = g; x.fillRect(0, 0, 2, 96);
  });
  rb.mesh.material.needsUpdate = true;
}
/* the ball is at (x, y, z), y on the green, moving at (vx, vz); on = rolling where a trail shows */
function goldTrail(r, style, on, x, y, z, vx, vz, calm) {
  goldRibStyle(r, style);
  const T = GOLD_TRAILS[style], was = r.last, d = was ? Math.hypot(x - was[0], z - was[2]) : 0;
  if (!on) { r.last = null; return; }
  if (!was || d > 0.3) { r.last = [x, y, z]; r.run = 0; r.rib.pts.push({ x, y, z, age: 0, cut: true }); return; }
  if (d < 0.004) return;
  const l = r.rib.pts[r.rib.pts.length - 1];
  if (!l || Math.hypot(x - l.x, z - l.z) > 0.02) { r.rib.pts.push({ x, y, z, age: 0, cut: !l }); if (r.rib.pts.length > RIB) r.rib.pts.shift(); }
  if (!calm) for (r.run += d; r.run >= T.gap; r.run -= T.gap) { const k = 1 - r.run / Math.max(d, r.run); T.emit(r, was[0] + (x - was[0]) * k, was[1] + (y - was[1]) * k, was[2] + (z - was[2]) * k, vx, vz); }
  r.last = [x, y, z];
}
function goldRibStep(rb, dt) {
  if (!rb.pts.length) { rb.mesh.visible = false; return; }
  const T = GOLD_TRAILS[rb.style], pts = rb.pts;
  for (const p of pts) p.age += dt;
  while (pts.length && pts[0].age > T.life) pts.shift();
  let m = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[i && !p.cut ? i - 1 : i], b = i + 1 < pts.length && !pts[i + 1].cut ? pts[i + 1] : p, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1;
    const k = 1 - p.age / T.life, w = T.w / 2 * (0.35 + 0.65 * Math.sqrt(Math.max(0, k)));
    rb.pos.set([p.x + dz / d * w, p.y + 0.005, p.z - dx / d * w, p.x - dz / d * w, p.y + 0.005, p.z + dx / d * w], i * 6);
    rb.col[i * 8 + 3] = rb.col[i * 8 + 7] = Math.min(1, k * 1.6);
    if (i && !p.cut) { const j = i * 2; rb.idx.set([j - 2, j - 1, j, j - 1, j + 1, j], m); m += 6; }
  }
  rb.geo.setDrawRange(0, m); rb.mesh.visible = m > 0;
  rb.geo.attributes.position.needsUpdate = rb.geo.attributes.color.needsUpdate = rb.geo.index.needsUpdate = true;
}

/* ---- shows: make(r, g, at) builds meshes into g (at the cup) and returns step(t, dt) to pose them.
   dur seconds long; hero = the moment the calm version holds; still = the calm version's sprites ---- */
/* a ring of light (or water, or frost) opening flat on the green */
function goldWave(g, c, r0, r1, t0, len, plain) {
  /* a bright front, and two fainter ripples behind it */
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 56), glowFlat(c, 0, Object.assign({ map: canvasTex(256, 256, x => { const q = x.createRadialGradient(128, 128, 0, 128, 128, 127); for (const [k, a] of [[0, 0], [0.42, 0], [0.55, 0.22], [0.6, 0.06], [0.7, 0.05], [0.78, 0.42], [0.82, 0.12], [0.9, 0.3], [0.955, 1], [0.985, 0.55], [1, 0]]) q.addColorStop(k, `rgba(255,255,255,${a})`); x.fillStyle = q; x.fillRect(0, 0, 256, 256); }) }, plain ? { blending: THREE.NormalBlending } : null))); m.rotation.x = -Math.PI / 2; m.position.y = 0.008; m.renderOrder = 4; g.add(m);
  return t => { const k = (t - t0) / len; m.visible = k > 0 && k < 1; m.scale.setScalar(r0 + (r1 - r0) * Math.sqrt(clamp(k, 0, 1)) + 1e-4); m.material.opacity = 0.9 * (1 - clamp(k, 0, 1)); };
}
const stillRing = (r, at, plain, o, n = 12, R = 0.15) => ringOf(n, a => goldBit(r, plain, Object.assign({ x: at.x + Math.cos(a) * R, y: at.y + 0.03, z: at.z + Math.sin(a) * R, life: 1.6, s0: 0.06 }, o)));
const GOLD_SINKS = {
  splash: { dur: 1.3, hero: 0.35, still: (r, at) => stillRing(r, at, 1, { cell: 'drop', c0: '#8fdcff' }),
    make(r, g, at) {
      const w = [goldWave(g, '#dff8ff', 0.09, 0.26, 0, 0.55, 1), goldWave(g, '#7fd4ff', 0.09, 0.34, 0.12, 0.7, 1), goldWave(g, '#dff8ff', 0.08, 0.22, 0.34, 0.6, 1)];
      const pool = new THREE.Mesh(new THREE.CircleGeometry(CUP_R * 0.97, 40), new THREE.MeshBasicMaterial({ color: '#2f9fe0', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false })); pool.rotation.x = -Math.PI / 2; g.add(pool);
      /* the crown: a thrown-up sheet of water with a scalloped lip */
      const geo = new THREE.CylinderGeometry(1, 0.62, 1, 96, 6, true).translate(0, 0.5, 0), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = Math.abs(Math.cos(a * 4.5)), u = Math.max(0, y - 0.3) / 0.7; p.setXYZ(i, p.getX(i) * (1 + 0.16 * u * u), y + u * (0.34 * k ** 1.6 - 0.12), p.getZ(i) * (1 + 0.16 * u * u)); }
      const crown = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, map: canvasTex(512, 128, x => {
        const q = x.createLinearGradient(0, 0, 0, 128), R = rng32(9); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.1, 'rgba(214,244,255,.92)'); q.addColorStop(0.45, 'rgba(96,190,244,.62)'); q.addColorStop(1, 'rgba(34,130,214,.4)'); x.fillStyle = q; x.fillRect(0, 0, 512, 128);
        for (let i = 0; i < 90; i++) { const u = R() * 512, w = 1 + R() * 4, h = 30 + R() * 96; x.fillStyle = `rgba(255,255,255,${0.08 + R() * 0.3})`; x.beginPath(); x.ellipse(u, 6 + h / 2, w, h / 2, 0, 0, TAU); x.fill(); } }) })); g.add(crown);
      let done = 0;
      return t => {
        w.forEach(f => f(t)); const u = t / 0.62;
        crown.visible = u < 1; crown.scale.set(0.075 + 0.075 * ease(u * 1.3), Math.max(0.001, 0.17 * Math.sin(Math.min(1, u) * Math.PI)), 0.075 + 0.075 * ease(u * 1.3)); crown.material.opacity = 0.92 * (1 - ease(u * 1.1 - 0.1));
        pool.position.y = -0.09 + 0.075 * Math.sin(Math.min(1, t / 0.9) * Math.PI); pool.visible = t < 0.9;
        const burst = t >= 0 && done < 1 ? 1 : t > 0.2 && done < 2 ? 2 : 0;
        if (!burst) return;
        done = burst;
        if (burst === 1) ringOf(44, a => { const s = 0.14 + r.rnd() * 0.24; goldBit(r, 1, { cell: 'drop', x: at.x + Math.cos(a) * 0.075, y: at.y, z: at.z + Math.sin(a) * 0.075, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 0.8 + r.rnd() * 0.6, g: 3.6, life: 0.7 + r.rnd() * 0.2, s0: 0.022 + r.rnd() * 0.024, c0: pickOf(r, ['#ffffff', '#a6e6ff', '#5cc4ff']) }); });
        else for (let i = 0; i < 22; i++) { const a = r.rnd() * TAU; goldBit(r, 1, { cell: 'drop', x: at.x, y: at.y, z: at.z, vx: Math.cos(a) * 0.07, vz: Math.sin(a) * 0.07, vy: 0.7 + i * 0.038, g: 3.6, life: 0.85, s0: 0.05 - i * 0.0012, c0: i % 2 ? '#ffffff' : '#7fd4ff' }); }
      };
    } },
  frost: { dur: 1.7, hero: 0.7, still: (r, at) => stillRing(r, at, 1, { cell: 'flake', c0: '#ffffff', s0: 0.075 }, 10, 0.25),
    make(r, g, at) {
      const ice = mat('#a9e4ff', { roughness: 0.08, metalness: 0.2, flatShading: true, transparent: true, opacity: 0.86, emissive: new THREE.Color('#2f9fff'), emissiveIntensity: 0.45 }), spikes = [];
      ringOf(17, (a, i) => { const big = i % 2 ? 1 : 0.62, m = hp(new THREE.ConeGeometry(0.017 * (0.8 + big * 0.4), 0.15 * big, 5).translate(0, 0.07 * big, 0), ice, [Math.cos(a) * 0.122, -0.004, Math.sin(a) * 0.122]); m.rotation.set(Math.sin(a) * 0.62, 0, -Math.cos(a) * 0.62); m.userData.at = 0.03 + (i * 7 % 17) * 0.012; spikes.push(m); g.add(m); });
      const rime = new THREE.Mesh(new THREE.RingGeometry(CUP_R + 0.002, 0.25, 48, 1), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, x => { x.translate(64, 64); const s = x.createRadialGradient(0, 0, 20, 0, 0, 64); s.addColorStop(0, 'rgba(240,252,255,.95)'); s.addColorStop(0.55, 'rgba(200,236,255,.6)'); s.addColorStop(1, 'rgba(200,236,255,0)'); x.fillStyle = s; x.fillRect(-64, -64, 128, 128); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 1.6; for (let i = 0; i < 16; i++) { x.rotate(TAU / 16); x.beginPath(); x.moveTo(24, 0); x.lineTo(58, 0); x.moveTo(40, 0); x.lineTo(50, 7); x.moveTo(40, 0); x.lineTo(50, -7); x.stroke(); } }), transparent: true, depthWrite: false, toneMapped: false }));
      rime.rotation.x = -Math.PI / 2; rime.position.y = 0.006; rime.renderOrder = 3; g.add(rime);
      let done = false;
      return t => {
        const out = 1 - ease((t - 1.35) / 0.33);
        for (const m of spikes) m.scale.setScalar(Math.max(0.001, spring((t - m.userData.at) / 0.28) * out));
        rime.scale.setScalar(0.4 + 0.6 * ease(t / 0.3)); rime.material.opacity = ease(t / 0.15) * out;
        if (done) return;
        done = true;
        for (let i = 0; i < 34; i++) { const a = r.rnd() * TAU, s = 0.1 + r.rnd() * 0.3; goldBit(r, 1, { cell: 'flake', x: at.x + Math.cos(a) * 0.05, y: at.y + 0.02, z: at.z + Math.sin(a) * 0.05, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 0.35 + r.rnd() * 0.5, g: 0.75, drag: 0.9, rot: a, spin: (r.rnd() - 0.5) * 5, life: 1 + r.rnd() * 0.6, s0: 0.024 + r.rnd() * 0.034, c0: pickOf(r, ['#ffffff', '#cdf0ff', '#8fd8ff']) }); }
        for (let i = 0; i < 12; i++) { const a = r.rnd() * TAU; goldBit(r, 0, { cell: 'spark', x: at.x + Math.cos(a) * 0.13, y: at.y + 0.04 + r.rnd() * 0.1, z: at.z + Math.sin(a) * 0.13, rot: a, life: 0.5 + r.rnd() * 0.8, s0: 0.08, s1: 0.02, c0: '#dff6ff' }); }
      };
    } },
  /* the green cracks round the cup and heals in gold, the way broken pottery is mended */
  kintsugi: { dur: 2.1, hero: 0.8, still: (r, at) => stillRing(r, at, 0, { cell: 'spark', c0: '#ffe9a8', s0: 0.05 }, 9, 0.27),
    make(r, g, at) {
      const R = rng32(17), N = 11, pos = [], quads = [], tips = [], m = new THREE.MeshBasicMaterial({ color: '#ffd873', transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
      const seam = (pts, w0, w1, t0, len) => {
        /* every seam in one mesh, its pieces in the order they open */
        const v = pos.length / 3;
        pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + (w1 - w0) * i / (pts.length - 1)) * (0.8 + R() * 0.4), nx = (b[1] - a[1]) / d * w, nz = -(b[0] - a[0]) / d * w; pos.push(p[0] + nx, 0.01, p[1] + nz, p[0] - nx, 0.01, p[1] - nz); if (i) { const j = v + i * 2; quads.push({ t0, len, k: (i - 1) / (pts.length - 1), idx: [j - 2, j - 1, j, j - 1, j + 1, j] }); } });
      };
      for (let i = 0; i < N; i++) {
        let a = i / N * TAU + (R() - 0.5) * 0.3, d = CUP_R; const far = 0.24 + R() * 0.16, pts = [[Math.cos(a) * d, Math.sin(a) * d]];
        while (d < far) { d += 0.022 + R() * 0.014; a += (R() - 0.5) * 0.3; pts.push([Math.cos(a) * d, Math.sin(a) * d]); }
        seam(pts, 0.0062, 0.0014, 0, 0.55); tips.push(pts);
        const k = 2 + Math.floor(R() * 3), s = pts[Math.min(k, pts.length - 1)], q = [s]; let b = a + (R() < 0.5 ? 0.9 : -0.9), x = s[0], z = s[1];
        for (let j = 0; j < 4; j++) { x += Math.cos(b) * 0.024; z += Math.sin(b) * 0.024; b += (R() - 0.5) * 0.8; q.push([x, z]); }
        seam(q, 0.0036, 0.001, 0.22, 0.4);
      }
      /* ease(u) passes k at one moment only: find it once, then opening is a count */
      for (const q of quads) { let u = 0; while (u < 1 && ease(u) <= q.k) u += 0.01; q.at = q.t0 + u * q.len; }
      quads.sort((a, b) => a.at - b.at);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(quads.flatMap(q => q.idx));
      const net = new THREE.Mesh(geo, m); net.frustumCulled = false; net.renderOrder = 4; g.add(net);
      const rim = new THREE.Mesh(new THREE.RingGeometry(CUP_R - 0.001, CUP_R + 0.008, 56), m); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.008; rim.renderOrder = 4; g.add(rim);
      const halo = new THREE.Mesh(new THREE.RingGeometry(CUP_R, 0.42, 48, 1), glowFlat('#ff9d1e', 0, { polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, map: canvasTex(128, 128, x => { const q = x.createRadialGradient(64, 64, 10, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }) })); halo.rotation.x = -Math.PI / 2; halo.position.y = 0.007; halo.renderOrder = 3; g.add(halo);
      let next = 0.02;
      return t => {
        const out = 1 - ease((t - 1.5) / 0.55);
        geo.setDrawRange(0, quads.filter(q => q.at <= t).length * 6);
        m.opacity = out; m.color.setRGB(1, 0.42 + 0.5 * Math.exp(-t * 3.5), 0.05 + 0.75 * Math.exp(-t * 3.5)); halo.material.opacity = 0.26 * ease(t / 0.3) * (1 - 0.6 * ease((t - 0.5) / 0.8)) * out;
        while (t > next && next < 1.3) { next += 0.022; const p = pickOf(r, tips), e = p[Math.min(p.length - 1, Math.floor(ease(next / 0.55) * (p.length - 1) * (next < 0.55 ? 1 : r.rnd())))]; goldBit(r, 0, { cell: r.rnd() < 0.3 ? 'spark' : 'glow', x: at.x + e[0], y: at.y + 0.01, z: at.z + e[1], vy: 0.1 + r.rnd() * 0.14, vx: (r.rnd() - 0.5) * 0.05, vz: (r.rnd() - 0.5) * 0.05, life: 0.7 + r.rnd() * 0.5, s0: 0.026, s1: 0.004, c0: '#fff1c0', c1: '#ff9d1e' }); }
      };
    } },
  ghost: { dur: 1.9, hero: 0.8, still: (r, at) => stillRing(r, at, 1, { cell: 'smoke', c0: '#a98be8', s0: 0.13, a: 0.6 }, 10, 0.17),
    make(r, g, at) {
      /* a bedsheet of a ghost: a turned body with a wavy hem, stubby arms, big eyes and an open mouth */
      const prof = [[0.001, 0.2], [0.03, 0.195], [0.052, 0.175], [0.062, 0.14], [0.064, 0.09], [0.07, 0.04], [0.078, 0]].map(([a, b]) => new THREE.Vector2(a, b)), geo = new THREE.LatheGeometry(prof, 40), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), k = Math.max(0, 1 - y / 0.08); p.setXYZ(i, p.getX(i) * (1 + 0.14 * k * Math.cos(a * 7)), y + 0.014 * k * Math.sin(a * 7), p.getZ(i) * (1 + 0.14 * k * Math.cos(a * 7))); }
      geo.computeVertexNormals();
      const sheet = mat('#f4f0ff', { roughness: 0.7, transparent: true, opacity: 0.93, side: THREE.DoubleSide, emissive: new THREE.Color('#8f7bff'), emissiveIntensity: 0.4 }), dark = new THREE.MeshBasicMaterial({ color: '#1d1238' }), body = new THREE.Group();
      body.add(hp(geo, sheet), hp(ball(0.017), sheet, [-0.07, 0.105, 0.012], null, [1.3, 0.9, 1]), hp(ball(0.017), sheet, [0.07, 0.105, 0.012], null, [1.3, 0.9, 1]),
        hp(ball(0.0115), dark, [-0.021, 0.15, 0.05], null, [0.8, 1.25, 0.5]), hp(ball(0.0115), dark, [0.021, 0.15, 0.05], null, [0.8, 1.25, 0.5]), hp(ball(0.013), dark, [0, 0.117, 0.059], null, [0.85, 1.2, 0.45]));
      const pink = new THREE.MeshBasicMaterial({ color: '#ff9ccf', transparent: true, opacity: 0.75 }), wt = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      for (const s of [-1, 1]) body.add(hp(ball(0.0075, 12, 8), pink, [s * 0.036, 0.128, 0.05], null, [1, 0.6, 0.4]), hp(ball(0.0035, 8, 6), wt, [s * 0.021 - 0.003, 0.156, 0.0555]));
      body.traverse(o => { o.castShadow = false; }); g.add(body);
      const w = goldWave(g, '#a06bff', 0.09, 0.27, 0, 0.8);
      let next = 0;
      return t => {
        w(t); const up = ease(t / 0.55), off = ease((t - 1.45) / 0.45);
        body.position.set(Math.sin(t * 5) * 0.012, -0.21 + 0.235 * up + off * 0.2, 0); body.rotation.set(-0.35 * up, Math.atan2(r.cam.position.x - at.x, r.cam.position.z - at.z) + Math.sin(t * 4) * 0.2, Math.sin(t * 5) * 0.1);
        const s = (0.75 + 0.25 * up) * (1 - off * 0.35), sq = Math.sin(t * 9) * 0.05; body.scale.set(s * (1 + sq), s * (1 - sq), s); sheet.opacity = 0.93 * (1 - off); body.visible = off < 0.98; pink.opacity = 0.75 * (1 - off);
        while (t > next && next < 1.1) { next += 0.035; const a = r.rnd() * TAU; goldBit(r, 1, { cell: 'smoke', x: at.x + Math.cos(a) * 0.08, y: at.y, z: at.z + Math.sin(a) * 0.08, vx: Math.cos(a) * 0.12, vz: Math.sin(a) * 0.12, vy: 0.06 + r.rnd() * 0.08, spin: 1, life: 0.9, s0: 0.05, s1: 0.13, a: 0.5, c0: '#c7a6ff', c1: '#5b3fa8' }); if (r.rnd() < 0.5) goldBit(r, 0, { cell: 'glow', x: at.x + Math.cos(a) * 0.12, y: at.y + 0.02, z: at.z + Math.sin(a) * 0.12, vy: 0.2, life: 0.9, s0: 0.022, s1: 0.008, c0: '#9dffb0' }); }
      };
    } },
  treasure: { dur: 1.9, hero: 0.42, still: (r, at) => stillRing(r, at, 0, { cell: 'spark', c0: '#ffe37a', s0: 0.09 }, 12, 0.2),
    make(r, g, at) {
      const N = 46, m = mat('#f5bd35', { metalness: 0.85, roughness: 0.22, emissive: new THREE.Color('#7a4c00'), emissiveIntensity: 0.5 }), coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0165, 0.0165, 0.004, 20), m, N), cs = [], o = new THREE.Object3D();
      coins.castShadow = true; coins.frustumCulled = false; g.add(coins); shine(g);
      for (let i = 0; i < N; i++) { const a = i * 2.399, s = 0.12 + r.rnd() * 0.22; cs.push({ a, s, v: 0.95 + r.rnd() * 0.45, t0: (i % 16) * 0.018 + r.rnd() * 0.04, spin: 8 + r.rnd() * 12 }); }
      const gems = ['#ff3b52', '#37d67a', '#4aa8ff', '#c06bff'].map((c, i) => { const q = hp(new THREE.OctahedronGeometry(0.02), glowMat(c, 0.6, { roughness: 0.08 })); q.userData = { a: i * 1.6 + 0.4, s: 0.27, v: 1.25, t0: 0.05 + i * 0.05, spin: 6 }; g.add(q); return q; });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.07, 0.42, 32, 1, true).translate(0, 0.21, 0), glowFlat('#ffc33a', 0.3, { map: canvasTex(2, 64, x => { const q = x.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#000'); q.addColorStop(1, '#fff'); x.fillStyle = q; x.fillRect(0, 0, 2, 64); }) })); g.add(beam);
      const w = goldWave(g, '#ffd66e', 0.09, 0.3, 0, 0.7);
      /* thrown up out of the cup, down on the green round it, flat and still */
      const fly = (c, t) => { const u = Math.max(0, t - c.t0), land = (c.v + Math.sqrt(c.v * c.v + 0.4)) / 4.6, k = Math.min(u, land), d = 0.02 + c.s * k; return { x: Math.cos(c.a) * d, z: Math.sin(c.a) * d, y: u >= land ? 0.005 : -0.08 + c.v * k - 2.3 * k * k, down: u >= land && d > CUP_R, r: k * c.spin }; };
      let n = 0;
      return t => {
        w(t); const out = 1 - ease((t - 1.5) / 0.35);
        cs.forEach((c, i) => { const f = fly(c, t); o.position.set(f.x, f.y, f.z); o.rotation.set(f.down ? 0 : f.r, c.a, f.down ? 0 : f.r * 0.6); o.scale.setScalar(Math.max(0.001, t < c.t0 || f.y <= 0.0051 && !f.down ? 0.001 : out)); o.updateMatrix(); coins.setMatrixAt(i, o.matrix); });
        coins.instanceMatrix.needsUpdate = true;
        for (const q of gems) { const f = fly(q.userData, t); q.position.set(f.x, Math.max(0.018, f.y), f.z); q.rotation.set(f.r, f.r * 0.7, 0); q.scale.setScalar(Math.max(0.001, out)); }
        beam.material.opacity = 0.28 * ease(t / 0.1) * (1 - ease((t - 0.7) / 0.7)); beam.rotation.y = t;
        for (; n < Math.min(46, t * 46); n++) { const a = r.rnd() * TAU, d = r.rnd() * 0.24; goldBit(r, 0, { cell: 'spark', x: at.x + Math.cos(a) * d, y: at.y + 0.02 + r.rnd() * 0.22, z: at.z + Math.sin(a) * d, rot: a * 0.2, spin: 2, life: 0.45, s0: 0.075, s1: 0.01, c0: '#fff3b0', c1: '#ffb52e' }); }
      };
    } },
};
/* one shell of a firework: n sparks thrown to every side of a ball, half of them plain so the colour holds by day */
function goldShell(r, x, y, z, n, sp, c0, c1, life, o) {
  for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - u * u), a = i * 2.39996; goldBit(r, i % 2, Object.assign({ cell: 'glow', x, y, z, vx: Math.cos(a) * q * sp, vy: u * sp, vz: Math.sin(a) * q * sp, g: 0.25, drag: 2, life: life * (0.8 + r.rnd() * 0.3), s0: 0.03, s1: 0.012, c0, c1 }, o)); }
  goldBit(r, 0, { cell: 'glow', x, y, z, life: 0.2, s0: 0.24, s1: 0.08, a: 0.55, c0: '#ffffff', c1: c0 });
}
const GOLD_ACES = {
  fireworks: { dur: 3, hero: 0, still(r, at) { [[-0.24, 0.4, '#ff5fa8'], [0.22, 0.46, '#59d8ff'], [0, 0.3, '#ffe14a']].forEach(([x, y, c]) => { for (const [n, R] of [[18, 0.12], [11, 0.07]]) ringOf(n, a => goldBit(r, 0, { cell: 'glow', x: at.x + x + Math.cos(a) * R, y: at.y + y + Math.sin(a) * R, z: at.z, life: 2.4, s0: 0.03, c0: c })); goldBit(r, 0, { cell: 'spark', x: at.x + x, y: at.y + y, z: at.z, life: 2.4, s0: 0.12, c0: '#ffffff' }); }); },
    make(r, g, at) {
      const cols = [['#ff4d6d', '#ff9ab0'], ['#4fd4ff', '#2a6bff'], ['#ffe14a', '#ff8a1e'], ['#7dff8a', '#12c45a'], ['#d07bff', '#6a2fff'], ['#ffd34a', '#ff7a00']];
      const rockets = cols.map((c, i) => ({ c, t0: i * 0.3, up: 0.42, a: i * 2.4 + 0.6, d: i === 5 ? 0 : 0.2 + (i % 3) * 0.05, h: i === 5 ? 0.5 : 0.36 + (i * 5 % 4) * 0.05, done: false }));
      let trail = 0;
      return t => {
        const puffs = t - trail > 0.014; if (puffs) trail = t;
        for (const k of rockets) {
          const u = (t - k.t0) / k.up, x = at.x + Math.cos(k.a) * k.d, z = at.z + Math.sin(k.a) * k.d;
          if (u < 0 || k.done) continue;
          if (u < 1) { const e = 1 - (1 - u) * (1 - u); if (puffs) for (let j = 0; j < 2; j++) goldBit(r, 0, { cell: 'glow', x: at.x + (x - at.x) * e, y: at.y + k.h * e, z: at.z + (z - at.z) * e, vx: (r.rnd() - 0.5) * 0.06, vy: -0.15, vz: (r.rnd() - 0.5) * 0.06, life: 0.35, s0: 0.028, s1: 0.006, c0: '#ffe9a0', c1: '#ff7a1a' }); continue; }
          k.done = true;
          if (k.d === 0) { goldShell(r, x, at.y + k.h, z, 90, 0.85, '#ffe27a', '#ff9d1e', 1.2, { g: 0.55, cell: 'spark', s0: 0.045 }); goldShell(r, x, at.y + k.h, z, 34, 0.42, '#ffffff', '#ffd34a', 0.9); }
          else { goldShell(r, x, at.y + k.h, z, 46, 0.62, k.c[0], k.c[1], 0.95); goldShell(r, x, at.y + k.h, z, 16, 0.3, '#ffffff', k.c[0], 0.6, { cell: 'star', s0: 0.036 }); }
        }
      };
    } },
  ufo: { dur: 3.1, hero: 1.1, still: (r, at) => stillRing(r, at, 0, { cell: 'star', c0: '#8dffb8', life: 2.4 }, 12, 0.2),
    make(r, g, at) {
      const ship = new THREE.Group(), hull = mat('#c3cad6', { metalness: 0.85, roughness: 0.22, side: THREE.DoubleSide }), lamps = [];
      ship.add(hp(new THREE.LatheGeometry([[0.001, -0.03], [0.05, -0.028], [0.11, -0.014], [0.165, 0], [0.168, 0.005], [0.12, 0.02], [0.07, 0.032], [0.001, 0.034]].map(([a, b]) => new THREE.Vector2(a, b)), 48), hull));
      ship.add(hp(new THREE.TorusGeometry(0.166, 0.006, 8, 48), mat('#6a7382', { metalness: 0.8, roughness: 0.3 }), [0, 0.002, 0], [AX, 0, 0]));
      ringOf(12, (a, i) => { const l = hp(ball(0.0095, 12, 8), glowMat(['#ff5fd2', '#59f3ff', '#ffe14a'][i % 3], 1), [Math.cos(a) * 0.135, 0.017, Math.sin(a) * 0.135]); lamps.push(l); ship.add(l); });
      const green = mat('#5fe07a', { roughness: 0.4, emissive: new THREE.Color('#1f8a3c'), emissiveIntensity: 0.35 }), dark = new THREE.MeshBasicMaterial({ color: '#10131c' }), pilot = new THREE.Group();
      pilot.add(hp(ball(0.03), green, [0, 0.062, 0], null, [1.1, 0.95, 1]), hp(ball(0.0095), dark, [-0.013, 0.064, 0.025], [0, 0, 0.5], [0.75, 1.3, 0.5]), hp(ball(0.0095), dark, [0.013, 0.064, 0.025], [0, 0, -0.5], [0.75, 1.3, 0.5]));
      for (const s of [-1, 1]) pilot.add(hp(new THREE.CylinderGeometry(0.0014, 0.0014, 0.024, 6), green, [s * 0.012, 0.096, 0], [0, 0, -s * 0.35]), hp(ball(0.005, 10, 8), glowMat('#ffe14a', 1), [s * 0.017, 0.108, 0]));
      ship.add(pilot);
      const dome = hp(new THREE.SphereGeometry(0.066, 32, 16, 0, TAU, 0, Math.PI / 2), mat('#bff2ff', { transparent: true, opacity: 0.28, roughness: 0.02, metalness: 0.4, depthWrite: false }), [0, 0.028, 0], null, [1, 1.35, 1]); dome.renderOrder = 3; ship.add(dome); shine(ship);
      const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.13, 1, 40, 1, true).translate(0, -0.5, 0), glowFlat('#8dffb8', 0.5, { blending: THREE.NormalBlending, map: canvasTex(4, 64, x => { for (let i = 0; i < 64; i++) { x.fillStyle = `rgb(${[0, 0, 0].fill(Math.round(205 + 50 * Math.cos(i * 0.8))).join()})`; x.fillRect(0, i, 4, 1); } }) }));
      ray.material.map.wrapT = THREE.RepeatWrapping; g.add(ship, ray);
      const prize = hp(ball(BALL_R, 24, 16), mat('#ffc94a', { metalness: 0.7, roughness: 0.25, emissive: new THREE.Color('#7a4c00') })); g.add(prize); shine(prize);
      const w = [0, 0.5, 1].map(q => goldWave(g, '#8dffb8', 0.09, 0.22, 0.65 + q, 0.6));
      let next = 0.6;
      return (t, dt) => {
        w.forEach(f => f(t));
        const come = ease(t / 0.6), go = Math.pow(clamp((t - 2.35) / 0.6, 0, 1), 2), y = 1.2 - 0.79 * come + go * 1.3;
        ship.position.set((1 - come) * 0.9 + Math.sin(t * 2.6) * 0.012 * come - go * 0.9, y + Math.sin(t * 5) * 0.007, 0); ship.rotation.set(0.12, 0, (1 - come) * 0.5 + Math.sin(t * 3.1) * 0.05 + go * 0.6);
        pilot.rotation.y = Math.atan2(r.cam.position.x - at.x, r.cam.position.z - at.z) + Math.sin(t * 6) * 0.25;
        lamps.forEach((l, i) => { l.material.emissiveIntensity = (Math.floor(t * 9) + i) % 3 ? 0.35 : 2.4; });
        const on = ease((t - 0.6) / 0.15) * (1 - ease((t - 2.15) / 0.15)); ray.visible = on > 0; ray.position.set(ship.position.x, y - 0.02, 0); ray.scale.set(1, y, 1); ray.material.opacity = 0.5 * on; ray.material.map.offset.y += (dt || 0) * 1.4;
        const lift = ease((t - 0.8) / 1.25); prize.visible = t > 0.65 && t < 2.08; prize.position.set(0, -0.12 + (y + 0.06) * lift, 0); prize.rotation.set(t * 5, t * 3, 0); prize.scale.setScalar(1.25 - 0.7 * lift);
        while (t > next && next < 2.15) { next += 0.03; const a = r.rnd() * TAU, d = 0.03 + r.rnd() * 0.09; goldBit(r, 0, { cell: r.rnd() < 0.4 ? 'star' : 'glow', x: at.x + Math.cos(a) * d, y: at.y + 0.01, z: at.z + Math.sin(a) * d, vy: 0.45, vx: -Math.cos(a) * d * 0.5, vz: -Math.sin(a) * d * 0.5, spin: 3, life: 0.8, s0: 0.03, s1: 0.012, c0: '#eafff0', c1: '#4dff8f' }); }
        if (t > 2.4 && t < 2.8) goldBit(r, 0, { cell: 'spark', x: at.x + ship.position.x, y: at.y + y, z: at.z, life: 0.4, s0: 0.14, s1: 0.02, c0: '#ffffff', c1: '#59f3ff' });
      };
    } },
  volcano: { dur: 3.3, hero: 1.2, still(r, at) { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 0.03 + i * 0.0055; goldBit(r, i % 3 === 0 ? 1 : 0, { cell: 'flame', x: at.x + Math.cos(a) * d, y: at.y + 0.42 - i * 0.007, z: at.z + Math.sin(a) * d, life: 2.4, s0: 0.1, c0: i % 2 ? '#ffb02e' : '#ff5a1a' }); } },
    make(r, g, at) {
      const N = 60, R = rng32(23), pr = [[0.36, 0], [0.3, 0.03], [0.24, 0.09], [0.185, 0.16], [0.14, 0.225], [0.11, 0.25], [0.085, 0.235], [0.07, 0.19]], geo = new THREE.LatheGeometry(pr.map(([a, b]) => new THREE.Vector2(a, b)), N), p = geo.attributes.position, col = [];
      const bump = Array.from({ length: N }, () => R()), hot = new THREE.Color('#ff6a1a'), rock = new THREE.Color('#4a3a3a'), c = new THREE.Color();
      for (let i = 0; i < p.count; i++) {
        const row = i % pr.length, seg = Math.floor(i / pr.length) % N, k = 1 + (row > 0 && row < 6 ? (bump[seg] - 0.5) * 0.15 : 0); p.setXYZ(i, p.getX(i) * k, p.getY(i) + (row === 5 ? (bump[(seg * 3) % N] - 0.5) * 0.025 : 0), p.getZ(i) * k);
        const vein = seg % 10 < 2 && row > 0; c.copy(rock).multiplyScalar(0.7 + bump[seg] * 0.6); if (vein || row >= 6) c.copy(hot); col.push(c.r, c.g, c.b);
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
      const glow = glowMat('#ff5a1a', 1.3), hill = hp(geo, mat('#ffffff', { vertexColors: true, roughness: 0.95, flatShading: true, side: THREE.DoubleSide })), mount = new THREE.Group();
      const pool = new THREE.Mesh(new THREE.CircleGeometry(0.08, 28), glow); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.205;
      /* lava running down the flanks */
      const runs = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.1, pts = [[0.1, 0.252], [0.145, 0.23], [0.19, 0.166], [0.245, 0.096], [0.31, 0.034]].map(([d, y], j) => new THREE.Vector3(Math.cos(a + (j % 2 ? 0.09 : -0.05)) * d, y, Math.sin(a + (j % 2 ? 0.09 : -0.05)) * d)); const q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.011 + (i % 3) * 0.003, 8), glow); runs.push(q); mount.add(q); }
      mount.add(hill, pool); g.add(mount);
      const w = goldWave(g, '#ff8a2a', 0.2, 0.55, 0.62, 0.7);
      let next = 0.6, puff = 0.1;
      return t => {
        w(t); const up = spring(t / 0.6), off = ease((t - 2.8) / 0.45), rumble = t < 0.65 || (t > 0.6 && t < 2.5) ? 0.003 : 0;
        mount.position.set(Math.sin(t * 91) * rumble, -0.27 + 0.27 * up - 0.29 * off, Math.cos(t * 83) * rumble); mount.visible = t > 0 && off < 1;
        glow.emissiveIntensity = 1.2 + 0.5 * Math.sin(t * 11); runs.forEach((q, i) => q.geometry.setDrawRange(0, Math.floor(24 * ease((t - 0.65 - i * 0.06) / 0.7)) * 8 * 6));
        while (t > puff && puff < 0.6) { puff += 0.02; const a = r.rnd() * TAU; goldBit(r, 1, { cell: 'smoke', x: at.x + Math.cos(a) * 0.3, y: at.y + 0.01, z: at.z + Math.sin(a) * 0.3, vx: Math.cos(a) * 0.25, vz: Math.sin(a) * 0.25, vy: 0.1, drag: 2, life: 0.8, s0: 0.06, s1: 0.16, a: 0.55, c0: '#a58b78' }); }
        while (t > next && next < 2.6) {
          next += 0.0125; const a = r.rnd() * TAU, s = 0.05 + r.rnd() * 0.3, big = r.rnd();
          goldBit(r, big < 0.55 ? 0 : 1, { cell: big < 0.3 ? 'glow' : 'flame', x: at.x, y: at.y + 0.22, z: at.z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 0.85 + r.rnd() * 0.65, g: 2.3, rot: r.rnd() - 0.5, life: 0.75 + r.rnd() * 0.35, s0: 0.05 + r.rnd() * 0.05, s1: 0.025, c0: big < 0.5 ? '#ffe27a' : '#ff9a2a', c1: '#e8280a' });
          if (r.rnd() < 0.16) goldBit(r, 1, { cell: 'smoke', x: at.x + (r.rnd() - 0.5) * 0.08, y: at.y + 0.36, z: at.z + (r.rnd() - 0.5) * 0.08, vx: 0.05, vy: 0.3, spin: 0.8, life: 1.3, s0: 0.09, s1: 0.28, a: 0.45, c0: '#6b4a40', c1: '#2e2a2c' });
        }
      };
    } },
  dragon: { dur: 3.7, hero: 1.75, still: (r, at) => stillRing(r, at, 0, { cell: 'spark', c0: '#ffd34a', s0: 0.1, life: 2.4 }, 14, 0.3),
    make(r, g, at) {
      const N = 58, gold = mat('#f2b632', { metalness: 0.85, roughness: 0.24, emissive: new THREE.Color('#5a3400'), emissiveIntensity: 0.5 }), red = mat('#e0382a', { roughness: 0.4, emissive: new THREE.Color('#6a0c04'), emissiveIntensity: 0.6 }), wt = mat('#fffdf7', { roughness: 0.3 }), dark = mat('#2a1208', { roughness: 0.5 }), eye = glowMat('#7dff5a', 2);
      const body = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 8), gold, N), fins = new THREE.InstancedMesh(new THREE.ConeGeometry(0.5, 1.5, 4).translate(0, 1.3, 0), red, N), belly = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), wt, N);
      for (const m of [body, fins, belly]) { m.castShadow = true; m.frustumCulled = false; g.add(m); }
      /* the head looks down +z */
      const head = new THREE.Group(), jaw = new THREE.Group();
      head.add(hp(ball(1), gold, [0, 0, 0], null, [0.042, 0.036, 0.046]), hp(ball(1), gold, [0, -0.002, 0.052], null, [0.025, 0.017, 0.038]), hp(ball(0.009, 12, 8), gold, [-0.012, 0.012, 0.08]), hp(ball(0.009, 12, 8), gold, [0.012, 0.012, 0.08]));
      for (const s of [-1, 1]) {
        head.add(hp(ball(0.0115, 14, 10), eye, [s * 0.024, 0.02, 0.03]), hp(ball(0.0055, 8, 6), dark, [s * 0.0285, 0.0225, 0.039]), hp(new THREE.ConeGeometry(0.009, 0.08, 10), wt, [s * 0.022, 0.055, -0.03], [-0.85, 0, -s * 0.3]), hp(new THREE.ConeGeometry(0.006, 0.036, 8), wt, [s * 0.034, 0.052, -0.018], [-0.5, 0, -s * 0.75]), hp(new THREE.BoxGeometry(0.024, 0.005, 0.012), red, [s * 0.024, 0.034, 0.032], [0.2, 0, s * 0.45]), hp(new THREE.ConeGeometry(0.0035, 0.014, 6), wt, [s * 0.014, -0.02, 0.072], [Math.PI, 0, 0]));
        const wk = new THREE.CatmullRomCurve3([[s * 0.018, 0, 0.078], [s * 0.06, 0.018, 0.07], [s * 0.085, 0, 0.03], [s * 0.115, 0.022, -0.01]].map(v => new THREE.Vector3(...v))); head.add(hp(new THREE.TubeGeometry(wk, 20, 0.0026, 6), red));
      }
      for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 3.9; head.add(hp(new THREE.ConeGeometry(0.0125, 0.066, 5).translate(0, 0.033, 0), red, [Math.sin(a) * 0.028, Math.cos(a) * 0.026, -0.024], [-1.05, 0, -a])); }
      jaw.add(hp(ball(1), gold, [0, -0.004, 0.034], null, [0.02, 0.008, 0.036]), hp(ball(1, 14, 8), red, [0, 0.001, 0.034], null, [0.012, 0.005, 0.03])); jaw.position.set(0, -0.016, 0.014); head.add(jaw); g.add(head); shine(g);
      const w = [goldWave(g, '#ffd34a', 0.09, 0.4, 0, 0.9), goldWave(g, '#ff8a2a', 0.09, 0.3, 0.15, 0.8)];
      /* out of the cup in a widening coil, once round overhead, then away up into the sky */
      const path = (u, v) => { const a = u * 3.5 + 0.4, d = 0.02 + 0.25 * ease(u / 1.3), y = u < 0 ? u * 0.5 - 0.1 : -0.1 + 0.5 * ease(u / 1.7) + 0.03 * Math.sin(u * 5) * ease(u), up = Math.max(0, u - 2.75); return v.set(Math.cos(a) * d, y + up * up * 1.9, Math.sin(a) * d); };
      const o = new THREE.Object3D(), a = new THREE.Vector3(), b = new THREE.Vector3(), f = new THREE.Vector3(); let next = 0, fire = 1.45;
      return t => {
        w.forEach(q => q(t));
        for (let i = 0; i < N; i++) {
          const u = t * 1.08 - 0.03 - i * 0.021, k = i / (N - 1), s = (0.031 - 0.004 * Math.cos(k * 9)) * (1 - k * k * 0.82) * (i < 3 ? 0.85 : 1), on = u > -0.02;
          path(u, a); path(u + 0.02, b); o.position.copy(a); o.up.set(0, 1, 0); o.lookAt(b);
          const z = on ? 1 : 0.0001;
          o.scale.set(s * z, s * z, 0.02 * z); o.updateMatrix(); body.setMatrixAt(i, o.matrix);
          o.scale.set(s * 0.55 * z, s * (i % 2 ? 0.95 : 0.7) * z, s * 0.6 * z); o.updateMatrix(); fins.setMatrixAt(i, o.matrix);
          o.translateY(-s * 0.32); o.scale.set(s * 0.78 * z, s * 0.78 * z, 0.0165 * z); o.updateMatrix(); belly.setMatrixAt(i, o.matrix);
        }
        for (const m of [body, fins, belly]) m.instanceMatrix.needsUpdate = true;
        const h = t * 1.08; path(h, a); path(h + 0.05, b); head.position.copy(a); o.position.copy(a); o.lookAt(b); head.quaternion.copy(o.quaternion); head.scale.setScalar(1.2); head.visible = h > 0;
        const roar = t > 1.4 && t < 2.5; jaw.rotation.x = roar ? 0.55 : 0.12 + 0.1 * Math.sin(t * 8);
        while (t > next && next < 3.4) { next += 0.012; const i = Math.floor(r.rnd() * N); path(next * 1.08 - i * 0.021, a); if (a.y > 0) goldBit(r, 0, { cell: 'spark', x: at.x + a.x + (r.rnd() - 0.5) * 0.07, y: at.y + a.y + (r.rnd() - 0.5) * 0.07, z: at.z + a.z + (r.rnd() - 0.5) * 0.07, vy: -0.06, spin: 3, life: 0.7, s0: 0.05, s1: 0.008, c0: '#fff3b0', c1: '#ffae1e' }); }
        f.subVectors(b, head.position).normalize();
        while (t > fire && fire < 2.5) {
          fire += 0.0085; const s = 0.75 + r.rnd() * 0.45, j = () => (r.rnd() - 0.5) * 0.24, hot = r.rnd();
          goldBit(r, hot < 0.5 ? 0 : 1, { cell: 'flame', x: at.x + head.position.x + f.x * 0.11, y: at.y + head.position.y + f.y * 0.11 - 0.008, z: at.z + head.position.z + f.z * 0.11, vx: f.x * s + j(), vy: f.y * s + j() * 0.6 + 0.04, vz: f.z * s + j(), drag: 1.6, rot: r.rnd() * TAU, spin: 2, life: 0.4 + r.rnd() * 0.25, s0: 0.035, s1: 0.16, a: 0.85, c0: hot < 0.5 ? '#ffe27a' : '#ffb02e', c1: '#e0200a' });
        }
      };
    } },
};
/* what each one sounds like: the same synth as the rest, logged by its own name */
const GOLD_SOUNDS = {
  glitter: () => [1568, 2093, 2637].forEach((f, i) => ping(f, 0.3, 0.05, i * 0.06)),
  comet: () => { noise(0.6, { vol: 0.1, freq: 4200, q: 1.2 }); tone(1900, 0.6, { vol: 0.06, slide: -1300 }); ping(2637, 0.5, 0.05, 0.05); },
  aurora: () => [330, 415, 494, 622, 740].forEach((f, i) => tone(f, 1, { type: 'triangle', vol: 0.045, slide: 6, delay: i * 0.1 })),
  club: () => { ping(988, 0.7, 0.08); ping(1319, 0.9, 0.08, 0.14); },
  kintsugi: () => { noise(0.08, { vol: 0.2, freq: 2600, q: 2.5 }); noise(0.06, { vol: 0.14, freq: 3400, q: 3, delay: 0.09 }); [440, 554, 659, 880, 1319].forEach((f, i) => ping(f, 0.9, 0.07, 0.2 + i * 0.11)); },
  fire: () => { noise(0.5, { vol: 0.2, freq: 500, q: 0.6, type: 'lowpass' }); noise(0.3, { vol: 0.09, freq: 1700, q: 0.8, delay: 0.05 }); },
  splash: () => { tone(260, 0.16, { vol: 0.2, slide: 380 }); noise(0.5, { vol: 0.3, freq: 1100, q: 0.6 }); noise(0.35, { vol: 0.16, freq: 3000, q: 0.9, delay: 0.12 }); },
  frost: () => { [2093, 2794, 3520, 4186].forEach((f, i) => ping(f, 0.4, 0.05, i * 0.05)); noise(0.25, { vol: 0.12, freq: 6000, q: 1.4 }); },
  ghost: () => { tone(300, 0.55, { vol: 0.16, slide: 280 }); tone(560, 0.7, { vol: 0.16, slide: -330, delay: 0.45 }); tone(303, 1.1, { type: 'triangle', vol: 0.05, slide: 140 }); },
  treasure: () => { for (let i = 0; i < 12; i++) ping(1400 + (i * 379 % 1100), 0.18, 0.055, i * 0.06); [784, 988, 1175, 1568].forEach((f, i) => ping(f, 0.4, 0.07, 0.1 + i * 0.09)); },
  skull: () => { tone(98, 0.5, { type: 'sawtooth', vol: 0.09 }); tone(147, 0.5, { type: 'sawtooth', vol: 0.07, delay: 0.16 }); tone(117, 0.6, { type: 'sawtooth', vol: 0.08, delay: 0.32 }); },
  torch: () => { noise(0.7, { vol: 0.22, freq: 420, q: 0.6, type: 'lowpass' }); noise(0.05, { vol: 0.2, freq: 2400, q: 2 }); },
  petals: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.05, slide: -40, delay: i * 0.09 })),
  bubbles: () => { for (let i = 0; i < 7; i++) tone(520 + (i * 337 % 700), 0.09, { vol: 0.08, slide: 420, delay: i * 0.075 }); },
  race: () => { [440, 440, 440].forEach((f, i) => tone(f, 0.12, { type: 'square', vol: 0.05, delay: i * 0.24 })); tone(880, 0.5, { type: 'square', vol: 0.06, delay: 0.72 }); },
  lantern: () => { ping(659, 1.1, 0.08); ping(880, 1.2, 0.07, 0.2); ping(988, 1.4, 0.06, 0.4); },
  lamp: () => { [659, 698, 831, 880, 988, 1319].forEach((f, i) => ping(f, 0.5, 0.06, i * 0.07)); noise(0.9, { vol: 0.06, freq: 3200, q: 1.2, delay: 0.2 }); },
  clockwork: () => { for (let i = 0; i < 8; i++) noise(0.03, { vol: i % 2 ? 0.12 : 0.2, freq: i % 2 ? 2600 : 3600, q: 4, delay: i * 0.11 }); ping(1760, 0.8, 0.06, 0.9); },
  royal: () => [[523, 0], [523, 0.13], [523, 0.22], [784, 0.32]].forEach(([f, d]) => { tone(f, d > 0.3 ? 0.5 : 0.1, { type: 'sawtooth', vol: 0.07, delay: d }); tone(f * 1.5, d > 0.3 ? 0.5 : 0.1, { type: 'triangle', vol: 0.07, delay: d }); }),
  fireworks: () => { for (let i = 0; i < 6; i++) { tone(700 + i * 60, 0.32, { vol: 0.035, slide: 900, delay: i * 0.3 }); noise(0.35, { vol: i === 5 ? 0.38 : 0.22, freq: 380, q: 0.6, type: 'lowpass', delay: 0.42 + i * 0.3 }); noise(0.4, { vol: 0.05, freq: 5200, q: 1, delay: 0.5 + i * 0.3 }); } },
  ufo: () => { for (let i = 0; i < 14; i++) tone(i % 2 ? 520 : 720, 0.13, { vol: 0.07, slide: i % 2 ? 180 : -180, delay: i * 0.12 }); tone(240, 1.3, { vol: 0.08, slide: 800, delay: 0.7 }); tone(900, 0.5, { vol: 0.09, slide: 2200, delay: 2.3 }); },
  volcano: () => { noise(1, { vol: 0.4, freq: 120, q: 0.6, type: 'lowpass' }); tone(55, 1, { type: 'sawtooth', vol: 0.12, slide: 20 }); noise(1, { vol: 0.42, freq: 520, q: 0.5, type: 'lowpass', delay: 0.6 }); tone(70, 0.9, { vol: 0.4, slide: -30, delay: 0.6 }); noise(0.9, { vol: 0.2, freq: 900, q: 0.5, type: 'lowpass', delay: 1.4 }); },
  dragon: () => { tone(110, 1.4, { type: 'sawtooth', vol: 0.07, slide: 330 }); [392, 523, 659, 784, 1047].forEach((f, i) => ping(f, 0.6, 0.08, i * 0.13)); tone(150, 0.9, { type: 'sawtooth', vol: 0.16, slide: -80, delay: 1.35 }); noise(1, { vol: 0.34, freq: 700, q: 0.5, type: 'lowpass', delay: 1.4 }); },
};
function goldSound(it) { sfxLog.push('gold:' + it.style); if (actx && master) GOLD_SOUNDS[it.style](); }

/* on a slope the show leans with the green (r.ground: the height there, set in play) */
function goldShow(r, spec, at, calm, delay = 0) {
  const g = new THREE.Group(), s = { spec, g, calm, at, t: -delay, up: false }; g.position.copy(at); g.visible = false;
  if (r.ground) { const f = (dx, dz) => r.ground(at.x + dx, at.z + dz), q = 0.16; g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(f(-q, 0) - f(q, 0), 2 * q, f(0, -q) - f(0, q)).normalize()); }
  s.step = spec.make(r, g, at); r.root.add(g); r.shows.push(s);
  return s;
}
function goldRigStep(r, dt) {
  for (const s of r.shows.slice()) {
    s.t += dt;
    if (s.t < 0) continue;
    /* calm: the hero moment once, sprites laid out still, and nothing moves until it goes */
    if (!s.up) { s.up = s.g.visible = true; if (s.calm) { r.quiet = true; s.step(s.spec.hero, 0); r.quiet = false; s.spec.still(r, s.at); } }
    if (!s.calm) s.step(s.t, dt);
    if (s.t > s.spec.dur) { r.root.remove(s.g); disposeGroup(s.g); r.shows.splice(r.shows.indexOf(s), 1); }
  }
  goldCloudStep(r.plain, dt); goldCloudStep(r.glow, dt); goldRibStep(r.rib, dt);
}
function goldRigClear(r) {
  for (const s of r.shows) { r.root.remove(s.g); disposeGroup(s.g); }
  r.shows.length = 0; r.last = null; r.run = 0;
  for (const c of [r.plain, r.glow]) { c.list.length = 0; c.mesh.visible = false; }
  r.rib.pts.length = 0; r.rib.mesh.visible = false;
}

/* ---- flags: a worn flag swaps the whole stick and dresses the rim; the hole's number stays on the cloth ----
   The cloth is painted in 256 x 176; num is where its number goes: font, colour, middle and widest (the app draws
   its numbers from the same) */
const GOLD_NUM = {
  skull: { size: 78, weight: 900, color: '#ffcf5a', x: 190, y: 88, w: 82 }, club: { size: 80, weight: 700, serif: true, color: '#fff4d8', x: 125, y: 90, w: 84 }, torch: { size: 112, weight: 900, color: '#fffdf7', x: 88, y: 92, w: 120 },
  race: { size: 84, weight: 900, color: '#17181c', x: 118, y: 91, w: 82 }, lantern: { size: 104, weight: 900, color: '#b3183f', x: 172, y: 92, w: 112 },
};
function goldCloth(w, h, draw, n, style, y = 0.71) {
  const geo = new THREE.PlaneGeometry(w, h, 18, 8).translate(w / 2, -h / 2, 0), out = [], N = GOLD_NUM[style];
  for (const flip of [0, 1]) {
    const t = canvasTex(512, 352, x => {
      x.scale(2, 2); draw(x);
      /* the weave, and the soft folds of cloth that hangs */
      x.globalCompositeOperation = 'source-atop'; x.lineWidth = 0.7;
      for (const c of ['rgba(255,255,255,.055)', 'rgba(0,0,0,.075)']) { x.strokeStyle = c; for (let i = c[5] === '2' ? 0 : 1.2; i < 256; i += 2.4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 176); x.stroke(); if (i < 176) { x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } } }
      const f = x.createLinearGradient(0, 0, 256, 30); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, i % 2 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.14)'); x.fillStyle = f; x.fillRect(0, 0, 256, 176);
      x.globalCompositeOperation = 'source-over';
      if (n) { x.fillStyle = N.color; x.font = `${N.weight} ${N.size}px ${N.serif ? 'Georgia, serif' : 'system-ui, sans-serif'}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, N.x, N.y, N.w); }
    });
    t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; t.repeat.set(flip ? -1 : 1, 1); t.offset.set(flip ? 1 : 0, 0);
    /* the back face is mirrored by the camera already: drawn mirrored again, so the number reads right */
    const f = new THREE.Mesh(geo, waveMat(mat('#ffffff', { map: t, alphaTest: 0.5, side: flip ? THREE.BackSide : THREE.FrontSide, roughness: 0.8 }))); f.position.set(0.008, y, 0); f.castShadow = !flip; f.name = 'gold-cloth'; out.push(f);
  }
  return out;
}
/* a pole from the bottom of the cup to `top`, and rings on it: [height, radius of the pole, thickness] */
const goldPole = (m, r0, r1, top, seg = 20) => hp(new THREE.CylinderGeometry(r1, r0, top + CUP_SINK - 0.004, seg), m, [0, (top - CUP_SINK + 0.004) / 2, 0]);
const goldRings = (fg, m, list) => { for (const [y, R, r] of list) fg.add(hp(new THREE.TorusGeometry(R, r, 10, 24), m, [0, y, 0], [AX, 0, 0])); };
/* a band lying on the green round the cup, from r0 to r1, painted on a 512 square whose half is r1 */
function goldRim(cup, r0, r1, draw, o) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 72), mat('#ffffff', Object.assign({ roughness: 0.8, map: canvasTex(512, 512, x => { x.translate(256, 256); draw(x, 256 / r1); }) }, o))); m.rotation.x = -AX; m.position.y = 0.0035; m.receiveShadow = true; cup.add(m); return m;
}
const GOLD_FLAGS = {
  /* a wreck's mast, a ragged black cloth, doubloons spilled round a rope */
  skull(fg, cup, n) {
    const wood = texturedOf(GEAR_TEX.wood(), '#8a5a34', 0.75), g = metalOf('#f0bd3c', 0.2), rope = mat('#ffffff', { map: canvasTex(64, 16, x => { x.fillStyle = '#d9b26e'; x.fillRect(0, 0, 64, 16); x.strokeStyle = '#8a6030'; x.lineWidth = 4; for (let i = -16; i < 80; i += 16) { x.beginPath(); x.moveTo(i, 16); x.lineTo(i + 16, 0); x.stroke(); } }), roughness: 0.9 }); rope.map.wrapS = THREE.RepeatWrapping; rope.map.repeat.set(12, 1);
    fg.add(goldPole(wood, 0.0105, 0.0085, 0.735, 14)); goldRings(fg, rope, [[0.7, 0.0095, 0.0028], [0.694, 0.0095, 0.0028], [0.688, 0.0095, 0.0028], [0.512, 0.0098, 0.0028], [0.506, 0.0098, 0.0028]]); goldRings(fg, g, [[0.733, 0.009, 0.0028]]);
    /* a little gold skull for a finial */
    fg.add(hp(ball(0.0165, 24, 18), g, [0, 0.755, 0], null, [1, 0.95, 1.05]), hp(new THREE.BoxGeometry(0.0165, 0.01, 0.016), g, [0, 0.7415, 0.003])); for (const s of [-1, 1]) fg.add(hp(ball(0.0046, 12, 10), blackish(), [s * 0.0066, 0.7545, 0.0142]));
    fg.add(...goldCloth(0.32, 0.22, x => {
      const R = rng32(4); x.fillStyle = '#191a20'; x.beginPath(); x.moveTo(0, 0); x.lineTo(238, 0); for (let y = 0; y <= 176; y += 9) x.lineTo(256 - R() * (y % 27 ? 16 : 40), y); for (let u = 238; u >= 0; u -= 13) x.lineTo(u, 176 - R() * (u % 39 ? 9 : 24)); x.closePath(); x.fill();
      x.globalCompositeOperation = 'destination-out'; for (const [a, b, r] of [[226, 40, 5], [214, 132, 7], [36, 158, 5], [150, 14, 3.5]]) disc(x, a, b, r); x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(150,150,165,${0.03 + R() * 0.05})`; disc(x, R() * 256, R() * 176, 8 + R() * 26); } x.globalCompositeOperation = 'source-over';
      const bone = '#f2ead6', bend = '#c9bda0'; x.lineCap = 'round'; for (const [c, w, o] of [[bend, 15, 1.5], [bone, 12, 0]]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = w; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(86 - s * 56, 104 + o); x.lineTo(86 + s * 56, 150 + o); x.stroke(); for (const [a, b] of [[-56 * s, 104], [56 * s, 150]]) { disc(x, 86 + a, b - 7 + o, w * 0.66); disc(x, 86 + a, b + 7 + o, w * 0.66); } } }
      x.fillStyle = bend; x.beginPath(); x.ellipse(86, 67, 45, 42, 0, 0, TAU); x.fill(); x.fillStyle = bone; x.beginPath(); x.ellipse(85, 64, 43, 40, 0, 0, TAU); x.fill(); x.beginPath(); x.roundRect(61, 86, 50, 34, 9); x.fill();
      /* the bandana, and its knot */
      x.fillStyle = '#c4212f'; x.beginPath(); x.moveTo(42, 56); x.bezierCurveTo(44, 8, 128, 8, 130, 56); x.quadraticCurveTo(86, 38, 42, 56); x.fill(); x.beginPath(); x.moveTo(128, 50); x.quadraticCurveTo(150, 44, 156, 58); x.quadraticCurveTo(144, 60, 131, 58); x.quadraticCurveTo(146, 68, 146, 82); x.quadraticCurveTo(134, 74, 127, 60); x.fill(); x.fillStyle = '#fff4e6'; for (const [a, b] of [[64, 34], [84, 26], [106, 34], [74, 44], [98, 43]]) disc(x, a, b, 3);
      x.fillStyle = '#191a20'; x.beginPath(); x.ellipse(69, 71, 13, 14, 0.15, 0, TAU); x.fill(); x.beginPath(); x.ellipse(103, 71, 13, 14, -0.15, 0, TAU); x.fill(); poly(x, [[86, 82], [79, 96], [93, 96]]); for (const u of [73, 86, 99]) x.fillRect(u - 1.4, 103, 2.8, 17); x.fillStyle = '#ff5a3c'; disc(x, 69, 72, 4); disc(x, 103, 72, 4);
    }, n, 'skull'));
    cup.add(hp(new THREE.TorusGeometry(CUP_R + 0.012, 0.0062, 10, 72), rope, [0, 0.003, 0], [AX, 0, 0]));
    const coin = new THREE.CylinderGeometry(0.0125, 0.0125, 0.003, 20); for (const [a, r, y, t] of [[0.5, 0.142, 0.003, 0], [0.66, 0.152, 0.005, 0.2], [0.58, 0.136, 0.0062, -0.16], [2.6, 0.146, 0.003, 0], [2.74, 0.138, 0.0058, 0.2], [4.2, 0.15, 0.003, 0], [5.3, 0.14, 0.003, 0], [5.44, 0.152, 0.0056, -0.18]]) cup.add(hp(coin.clone(), g, [Math.cos(a) * r, y, Math.sin(a) * r], [t, 0, t]));
    cup.add(hp(new THREE.OctahedronGeometry(0.0085), paintOf('#e0142f', 0.04), [Math.cos(2.45) * 0.15, 0.0062, Math.sin(2.45) * 0.15], [0.5, 0.4, 0.3]));
  },
  /* the members' pin: brass stick, deep green silk with a gold fringe, an ivory number in a laurel */
  club(fg, cup, n) {
    const brass = metalOf('#d9ab45', 0.2), dark = metalOf('#8a6a2a', 0.35), iv = paintOf('#fbf4e2', 0.15);
    fg.add(goldPole(brass, 0.0078, 0.0066, 0.735)); goldRings(fg, dark, [[0.09, 0.0082, 0.0022], [0.106, 0.0082, 0.0022], [0.498, 0.0076, 0.002], [0.722, 0.0076, 0.0022]]);
    fg.add(hp(new THREE.LatheGeometry([[0.0001, 0], [0.0135, 0], [0.0145, 0.004], [0.007, 0.008], [0.006, 0.014], [0.0001, 0.016]].map(q => new THREE.Vector2(...q)), 28), brass, [0, 0.731, 0]), hp(ball(0.0145, 28, 20), iv, [0, 0.7585, 0])); goldRings(fg, brass, [[0.7585, 0.0147, 0.0014]]);
    fg.add(...goldCloth(0.31, 0.21, x => {
      x.fillStyle = '#d9ab45'; x.fillRect(0, 0, 256, 176); x.strokeStyle = '#a87c26'; x.lineWidth = 1.6; for (let y = 1; y < 176; y += 3.4) { x.beginPath(); x.moveTo(236, y); x.lineTo(256, y); x.stroke(); } x.globalCompositeOperation = 'destination-out'; for (let y = 0; y < 176; y += 6.8) x.fillRect(250, y, 6, 1.6); x.globalCompositeOperation = 'source-over';
      const s0 = x.createLinearGradient(0, 0, 238, 176); s0.addColorStop(0, '#1c6a48'); s0.addColorStop(0.5, '#0f4a32'); s0.addColorStop(1, '#0a3524'); x.fillStyle = s0; x.fillRect(0, 6, 238, 164); x.strokeStyle = '#e8c56a'; x.lineWidth = 2.6; x.strokeRect(11, 16, 216, 144); x.lineWidth = 1; x.strokeRect(16, 21, 206, 134);
      for (const s of [-1, 1]) { x.strokeStyle = '#c79a3c'; x.lineWidth = 2.4; x.beginPath(); x.arc(125, 88, 57, Math.PI / 2 - s * 0.2, Math.PI / 2 - s * 2.6, s > 0); x.stroke(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 - s * (0.3 + i * 0.25), px = 125 + Math.cos(a) * 57, py = 88 + Math.sin(a) * 57; for (const o of [-0.6, 0.6]) { x.save(); x.translate(px, py); x.rotate(a - s * Math.PI / 2 + o); x.fillStyle = o < 0 ? '#f4d588' : '#d9ab45'; x.beginPath(); x.ellipse(9, 0, 10, 3.8, 0, 0, TAU); x.fill(); x.restore(); } } }
      x.fillStyle = '#f4d588'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 4.6 : 11; x.lineTo(125 + Math.cos(a) * q, 34 + Math.sin(a) * q); } x.fill();
    }, n, 'club'));
    goldRim(cup, CUP_R + 0.001, CUP_R + 0.024, (x, k) => { const a = CUP_R * k, b = (CUP_R + 0.024) * k; x.fillStyle = '#e8bd58'; x.fillRect(-256, -256, 512, 512); x.strokeStyle = '#7a5a1c'; x.lineWidth = 2.4; for (const r of [a + 7, b - 6]) { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); } ringOf(72, (t, i) => { const r0 = a + (i % 6 ? 16 : 11); x.lineWidth = i % 6 ? 2 : 4; x.beginPath(); x.moveTo(Math.cos(t) * r0, Math.sin(t) * r0); x.lineTo(Math.cos(t) * (b - 10), Math.sin(t) * (b - 10)); x.stroke(); }); }, { metalness: 0.85, roughness: 0.3 });
  },
  /* chequered: a carbon mast with a trophy on it, a kerb round the cup, tyres to stop you */
  race(fg, cup, n) {
    const c = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: gearRepeatOf(GEAR_TEX.carbon(), 2, 30), roughness: 0.3, clearcoat: 1 }), red = paintOf('#e0232e', 0.2), g = metalOf('#f0bd3c', 0.16), w = paintOf('#f8f7f2', 0.4), rub = paintOf('#1c1d21', 0.75);
    fg.add(goldPole(c, 0.0088, 0.0074, 0.72)); for (const [y, h] of [[0.12, 0.05], [0.715, 0.012]]) fg.add(hp(new THREE.CylinderGeometry(0.0096, 0.0096, h, 22), red, [0, y, 0])); goldRings(fg, w, [[0.147, 0.0094, 0.0014], [0.093, 0.0094, 0.0014]]);
    fg.add(hp(new THREE.LatheGeometry([[0.0001, 0], [0.0125, 0], [0.0125, 0.004], [0.004, 0.007], [0.0036, 0.013], [0.0125, 0.02], [0.0165, 0.036], [0.0145, 0.036], [0.0105, 0.022], [0.0001, 0.02]].map(q => new THREE.Vector2(...q)), 30), g, [0, 0.721, 0])); for (const s of [-1, 1]) fg.add(hp(new THREE.TorusGeometry(0.0068, 0.0017, 8, 20), g, [s * 0.0165, 0.746, 0], null, [0.8, 1.1, 1]));
    fg.add(...goldCloth(0.32, 0.22, x => {
      x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, 256, 176); x.fillStyle = '#17181c'; for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) if ((i + j) % 2) x.fillRect(i * 21.34, j * 22, 21.34, 22); x.fillStyle = '#e0232e'; disc(x, 118, 88, 62); x.fillStyle = '#fbfaf5'; disc(x, 118, 88, 53); x.fillStyle = '#e0232e'; x.fillRect(0, 0, 7, 176);
    }, n, 'race'));
    goldRim(cup, CUP_R + 0.001, CUP_R + 0.03, (x, k) => { ringOf(20, (a, i) => { x.fillStyle = i % 2 ? '#e0232e' : '#fbfaf5'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 256, a, a + TAU / 20 + 0.01); x.fill(); }); x.strokeStyle = 'rgba(30,20,20,.35)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, (CUP_R + 0.003) * k, 0, TAU); x.stroke(); }, { roughness: 0.55 });
    for (const [a, r, k] of [[2.5, 0.158, 3], [2.72, 0.166, 2], [2.28, 0.166, 1]]) for (let i = 0; i < k; i++) { const at = [Math.cos(a) * r, 0.0058 + i * 0.0112, -Math.sin(a) * r]; cup.add(hp(new THREE.TorusGeometry(0.0112, 0.0056, 12, 26), i === 1 ? red : rub, at, [AX, 0, 0])); }
  },
  /* wrought iron with a fire in it, a burning banner, a ring of embers */
  torch(fg, cup, n) {
    const iron = metalOf('#4a4c57', 0.38), hot = glowMat('#ff7a1a', 0.9);
    fg.add(goldPole(iron, 0.0098, 0.0082, 0.715, 8)); goldRings(fg, iron, [[0.1, 0.0098, 0.0028], [0.116, 0.0098, 0.0028], [0.47, 0.0092, 0.0026]]);
    fg.add(hp(new THREE.LatheGeometry([[0.009, 0], [0.013, 0.006], [0.021, 0.018], [0.037, 0.044], [0.034, 0.044], [0.018, 0.02], [0.0001, 0.014]].map(q => new THREE.Vector2(...q)), 24), iron, [0, 0.702, 0]), hp(ball(1, 20, 12), hot, [0, 0.742, 0], null, [0.031, 0.007, 0.031])); goldRings(fg, iron, [[0.745, 0.0365, 0.0036]]);
    ringOf(6, a => fg.add(hp(new THREE.ConeGeometry(0.0052, 0.032, 6), iron, [Math.cos(a) * 0.037, 0.761, Math.sin(a) * 0.037], [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25])));
    for (const [c, s, a] of [['#ff5a1a', 1, 0.75], ['#ffb02e', 0.7, 0.85], ['#fff3b0', 0.4, 0.95]]) { const f = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.13], [0.012, 0.095], [0.027, 0.055], [0.033, 0.03], [0.025, 0.008], [0.001, 0]].map(([q, v]) => new THREE.Vector2(q * s, v * s)), 20), glowFlat(c, a, { blending: THREE.NormalBlending, side: THREE.FrontSide })); f.position.y = 0.738; f.name = 'gold-flame'; f.renderOrder = 3; fg.add(f); }
    fg.add(...goldCloth(0.3, 0.2, x => {
      const s = x.createLinearGradient(0, 0, 256, 60); s.addColorStop(0, '#8e1412'); s.addColorStop(0.45, '#d8321a'); s.addColorStop(0.75, '#ff7a1e'); s.addColorStop(1, '#ffd24a'); x.fillStyle = s; x.beginPath(); x.moveTo(0, 0); x.lineTo(184, 0); x.bezierCurveTo(206, 22, 226, 4, 256, 14); x.bezierCurveTo(222, 24, 214, 42, 206, 54); x.bezierCurveTo(222, 64, 232, 58, 250, 66); x.bezierCurveTo(222, 78, 208, 92, 206, 106); x.bezierCurveTo(218, 116, 230, 112, 244, 122); x.bezierCurveTo(212, 128, 200, 146, 196, 176); x.lineTo(0, 176); x.fill();
      x.globalCompositeOperation = 'source-atop'; for (const [c, o] of [['rgba(255,190,60,.55)', 0], ['rgba(255,240,170,.5)', 22]]) { x.fillStyle = c; x.beginPath(); x.moveTo(256, 0); for (let y = 0; y <= 176; y += 22) x.quadraticCurveTo(196 + o + (y / 22 % 2 ? 0 : 26), y + 6, 176 + o + (y / 22 % 2 ? 26 : 0), y + 22); x.lineTo(256, 176); x.fill(); } x.globalCompositeOperation = 'source-over';
      x.strokeStyle = '#ffd36a'; x.lineWidth = 3; x.strokeRect(10, 10, 156, 156); x.lineWidth = 1.2; x.strokeRect(16, 16, 144, 144); x.fillStyle = '#ffd36a'; for (const [a, b] of [[10, 10], [166, 10], [10, 166], [166, 166]]) { x.save(); x.translate(a, b); x.rotate(Math.PI / 4); x.fillRect(-5, -5, 10, 10); x.restore(); }
    }, n, 'torch', 0.66));
    const rim = goldRim(cup, CUP_R + 0.001, CUP_R + 0.056, (x, k) => {
      const R = rng32(8), a = CUP_R * k, g = x.createRadialGradient(0, 0, a, 0, 0, 255); for (const [s, c] of [[0, '255,238,150,1'], [0.18, '255,176,44,1'], [0.45, '255,98,18,.95'], [0.75, '196,40,8,.6'], [1, '120,16,4,0']]) g.addColorStop(s, `rgba(${c})`); x.fillStyle = g; x.fillRect(-256, -256, 512, 512);
      for (let i = 0; i < 46; i++) { const t = (i + R() * 0.6) / 46 * TAU, r = a + 14 + (i % 3) * 22 + R() * 10, s = 7 + R() * 5; x.save(); x.translate(Math.cos(t) * r, Math.sin(t) * r); x.rotate(R() * 6); x.beginPath(); for (let j = 0; j < 6; j++) x.lineTo(Math.cos(j * 1.047) * s * (0.8 + R() * 0.35), Math.sin(j * 1.047) * s * (0.7 + R() * 0.3)); x.closePath(); x.fillStyle = '#2a1510'; x.fill(); x.strokeStyle = 'rgba(255,190,80,.75)'; x.lineWidth = 1.6; x.stroke(); x.restore(); }
    }, { transparent: true, depthWrite: false });
    rim.material = new THREE.MeshBasicMaterial({ map: rim.material.map, transparent: true, depthWrite: false, toneMapped: false }); rim.renderOrder = 2; rim.receiveShadow = false;
    fg.userData.flame = 0.785;
  },
  /* a festival at dusk: bamboo, a paper lantern alight on its hook, blossom silk, petals on the green */
  lantern(fg, cup, n) {
    const bam = paintOf('#b7c46a', 0.4), node = paintOf('#8d9a44', 0.5), cord = paintOf('#7a1f2a', 0.6), g = metalOf('#f0bd3c', 0.22), paper = new THREE.MeshPhysicalMaterial({ color: '#ff5a3c', roughness: 0.6, emissive: new THREE.Color('#ff6a2a'), emissiveIntensity: 0.95 });
    fg.add(goldPole(bam, 0.0092, 0.0074, 0.75, 16)); for (const y of [0.02, 0.17, 0.32, 0.47, 0.62]) goldRings(fg, node, [[y, 0.0084, 0.0022]]); fg.add(hp(new THREE.ConeGeometry(0.0085, 0.02, 16), g, [0, 0.76, 0]));
    /* the hook reaches out behind the cloth, the lantern hangs off it */
    fg.add(hp(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.722, 0], [-0.03, 0.744, 0], [-0.062, 0.744, 0], [-0.074, 0.728, 0]].map(q => new THREE.Vector3(...q))), 24, 0.0032, 10), node), hp(new THREE.CylinderGeometry(0.0009, 0.0009, 0.03, 8), cord, [-0.074, 0.714, 0]));
    const L = Array.from({ length: 41 }, (_, i) => { const u = i / 40, y = (u - 0.5) * 0.092; return new THREE.Vector2(0.018 + 0.026 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) + 0.0011 * Math.cos(u * 40 * Math.PI / 2.5), y); }); fg.add(hp(new THREE.LatheGeometry(L, 36), paper, [-0.074, 0.65, 0]));
    for (const s of [-1, 1]) fg.add(hp(new THREE.CylinderGeometry(0.0195, 0.0195, 0.007, 28), g, [-0.074, 0.65 + s * 0.0475, 0])); fg.add(hp(new THREE.CylinderGeometry(0.0012, 0.0012, 0.02, 8), cord, [-0.074, 0.59, 0]), hp(ball(0.0045, 14, 10), g, [-0.074, 0.58, 0]), hp(new THREE.CylinderGeometry(0.0022, 0.0058, 0.032, 14), cord, [-0.074, 0.562, 0]));
    fg.add(...goldCloth(0.3, 0.21, x => {
      const s = x.createLinearGradient(0, 0, 256, 176), R = rng32(6); s.addColorStop(0, '#fff6f0'); s.addColorStop(1, '#ffd3df'); x.fillStyle = s; x.beginPath(); x.moveTo(0, 0); x.lineTo(256, 0); x.lineTo(236, 88); x.lineTo(256, 176); x.lineTo(0, 176); x.fill(); x.fillStyle = '#b3183f'; x.fillRect(0, 0, 9, 176); x.fillRect(0, 0, 256, 5); x.fillRect(0, 171, 256, 5);
      x.strokeStyle = '#6a3b2c'; x.lineCap = 'round'; for (const [w, q] of [[6, [[8, 160], [40, 130], [62, 92], [92, 66]]], [4, [[62, 92], [58, 58], [78, 30]]], [3.4, [[92, 66], [106, 42], [98, 22]]], [3, [[40, 130], [76, 126], [94, 138]]]]) { x.lineWidth = w; x.beginPath(); q.forEach((v, i) => i ? x.lineTo(...v) : x.moveTo(...v)); x.stroke(); }
      for (const [a, b, r] of [[92, 66, 14], [78, 30, 13], [58, 60, 11], [100, 22, 10], [94, 138, 12], [64, 124, 9], [34, 138, 10], [40, 96, 8], [116, 48, 8]]) { const o = R() * TAU; for (let i = 0; i < 5; i++) { const t = o + i * TAU / 5; x.fillStyle = i % 2 ? '#ff9cba' : '#ffb6cc'; x.beginPath(); x.ellipse(a + Math.cos(t) * r * 0.6, b + Math.sin(t) * r * 0.6, r * 0.58, r * 0.46, t, 0, TAU); x.fill(); } x.fillStyle = '#d8345f'; disc(x, a, b, r * 0.24); x.fillStyle = '#ffe27a'; for (let i = 0; i < 5; i++) disc(x, a + Math.cos(o + i * 1.257 + 0.6) * r * 0.36, b + Math.sin(o + i * 1.257 + 0.6) * r * 0.36, 1.1); }
    }, n, 'lantern'));
    goldRim(cup, CUP_R + 0.001, CUP_R + 0.062, (x, k) => { const R = rng32(15), a = CUP_R * k; for (let i = 0; i < 84; i++) { const t = R() * TAU, r = a + 12 + R() ** 1.7 * (232 - a), s = 11 + R() * 7; x.save(); x.translate(Math.cos(t) * r, Math.sin(t) * r); x.rotate(R() * 6); x.fillStyle = ['#ffb3cd', '#ff7fa8', '#ff98bb', '#ffd2e0'][i % 4]; x.beginPath(); x.moveTo(0, s); x.bezierCurveTo(-s, s * 0.3, -s * 0.8, -s, 0, -s * 0.7); x.bezierCurveTo(s * 0.8, -s, s, s * 0.3, 0, s); x.fill(); x.restore(); } }, { alphaTest: 0.5, roughness: 0.9 });
  },
};
/* called as each hole's cup is built (and by the shop's stage): takes the plain stick off, puts the worn one on */
function goldDressFlag(fg, cup, n, style) {
  for (const o of fg.children.slice()) fg.remove(o), disposeGroup(o);
  GOLD_FLAGS[style](fg, cup, n);
  for (const o of fg.children) if (!o.name) o.name = 'gold-' + style;
  shine(fg); shine(cup);
}
function goldFlag(fg, cup, n) { const it = SHOP_ITEMS[(progress.equipped || {}).flag]; if (it) goldDressFlag(fg, cup, n, it.style); }
function goldFlameTick(r, fg, dt) {
  if (!fg || !fg.userData.flame) return;
  fg.userData.t = (fg.userData.t || 0) + dt;
  if (fg.userData.t < 0.035) return;
  fg.userData.t = 0; fg.localToWorld(_axis.set(0, fg.userData.flame, 0));
  const j = () => (r.rnd() - 0.5) * 0.034;
  goldBit(r, 1, { cell: 'flame', x: _axis.x + j(), y: _axis.y + 0.02, z: _axis.z + j(), vy: 0.24 + r.rnd() * 0.16, rot: j() * 9, life: 0.45, s0: 0.1, s1: 0.03, a: 0.9, c0: '#ffc531', c1: '#e8280a' });
  if (r.rnd() < 0.4) goldBit(r, 0, { cell: 'glow', x: _axis.x + j(), y: _axis.y + 0.05, z: _axis.z + j(), vx: j() * 5, vz: j() * 5, vy: 0.4, life: 0.8, s0: 0.016, s1: 0.005, c0: '#ffd24a', c1: '#ff3d00' });
}
/* the royal ball's crown floats over it and never tumbles with it */
function goldCrownMesh() {
  const g = new THREE.Group(), m = mat('#f5c042', { metalness: 0.85, roughness: 0.2, side: THREE.DoubleSide, emissive: new THREE.Color('#6a4200'), emissiveIntensity: 0.5 }), R = 0.0225;
  const geo = new THREE.CylinderGeometry(R * 1.12, R, 0.026, 40, 1, true).translate(0, 0.013, 0), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.02) p.setY(i, 0.012 + 0.017 * Math.abs(Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 2.5)));
  geo.computeVertexNormals(); g.add(hp(geo, m), hp(new THREE.TorusGeometry(R, 0.0026, 8, 32), m, [0, 0.002, 0], [AX, 0, 0]));
  ringOf(5, (a, i) => { const x = Math.cos(a * 1), z = Math.sin(a * 1); g.add(hp(ball(0.0042, 10, 8), glowMat(['#ff3b52', '#37d67a', '#4aa8ff', '#ffffff', '#ff5fd2'][i], 0.7), [x * R * 1.14, 0.031, z * R * 1.14])); });
  shine(g); g.visible = false;
  return g;
}
const goldCrownPose = (g, x, y, z, t) => { g.visible = true; g.position.set(x, y + BALL_R * 2 + 0.006 + Math.sin(t * 3.2) * 0.003, z); g.rotation.set(0, t * 1.2, 0.09); };

/* ---- in play ---- */
let goldFx = null, goldCrown = null, goldClock = 0;
const goldWorn = slot => SHOP_ITEMS[progress.equipped[slot]];
const goldOn = () => GOLD_SLOTS.some(goldWorn) || goldWorn('putter').gold || goldWorn('ball').gold;
const goldGet = () => goldFx || (goldFx = Object.assign(goldRig(scene, camera), { ground: (x, z) => groundH(play.hole, x, z) }));
/* sprites, shows and trail points alive now */
const goldAlive = () => goldFx ? goldFx.glow.list.length + goldFx.plain.list.length + goldFx.shows.filter(s => s.t >= 0).length + goldFx.rib.pts.length : 0;
const goldCrownOn = () => !!goldCrown && goldCrown.visible;
function goldClear() { if (goldFx) goldRigClear(goldFx); if (goldCrown) goldCrown.visible = false; }
const cupTop = () => { const h = play.hole; return new THREE.Vector3(h.cup[0], groundH(h, h.cup[0], h.cup[1]), h.cup[1]); };
/* the ball reached the cup's floor: true when a worn sink plays in place of the plain ring */
function goldSink() {
  const it = goldWorn('sink');
  if (!it) return false;
  goldShow(goldGet(), GOLD_SINKS[it.style], cupTop(), reducedMotion()); goldSound(it);
  return true;
}
/* a hole in one: true when a worn celebration plays; the cup is held in view until it is over (only the pacing) */
function goldAce() {
  const it = goldWorn('ace');
  if (!it) return false;
  const spec = GOLD_ACES[it.style]; play.fx.goldAce = true; play.fx.goldHold = Math.max(0, 0.3 + spec.dur - 1.45);
  goldShow(goldGet(), spec, cupTop(), reducedMotion(), 0.3); goldSound(it);
  return true;
}
/* a tap while it plays: straight to the done card, the ball at rest in the cup, no replay */
function goldSkip() {
  if (play.phase !== 'sunk' || !play.fx.goldAce) return false;
  const b = play.ball, h = play.hole, [x, z] = restInCup(h, play.fx.sinkFrom || h.tee);
  b.x = x; b.z = z; b.y = groundH(h, h.cup[0], h.cup[1]) - (CUP_SINK - 0.004); b.vx = b.vz = 0;
  play.fx.sink = null; play.fx.wantReplay = false; if (play.fx.swallow) play.fx.ballHidden = true;
  goldClear(); finishHole();
  return true;
}
/* how far the cup camera steps back, and how much higher it looks */
const goldView = () => play.fx.goldAce ? { k: 2.5, up: 0.33 } : goldWorn('sink') ? { k: 1.45, up: 0.09 } : { k: 1, up: 0 };
function goldTick(dt) {
  if (!goldFx && !goldOn()) return;
  const r = goldGet(), calm = reducedMotion(), b = play.ball, ph = play.phase, trail = goldWorn('trail');
  goldClock += dt;
  if (trail && b) goldTrail(r, trail.style, (ph === 'roll' || ph === 'drift' || ph === 'replay') && !b.tube && Math.hypot(b.vx, b.vz) > 0.08, b.x, b.y, b.z, b.vx, b.vz, calm);
  if (!calm) goldFlameTick(r, flagGroup, dt);
  /* the crown rides the royal ball while it can be seen (a party's plain balls wear none) */
  if (goldWorn('ball').style === 'royal' && !party.on) {
    if (!goldCrown) { goldCrown = goldCrownMesh(); scene.add(goldCrown); }
    if (ballMesh.visible && ph !== 'title') goldCrownPose(goldCrown, ballMesh.position.x, ballMesh.position.y - BALL_R, ballMesh.position.z, calm ? 0 : goldClock); else goldCrown.visible = false;
  } else if (goldCrown) goldCrown.visible = false;
  /* the royal putter sheds a little gold dust through the stroke */
  if (!calm && goldWorn('putter').gold && putter && putter.visible && (play.swing || play.fx.follow) && r.rnd() < dt * 40) { putter.localToWorld(_axis.set((r.rnd() - 0.5) * HEAD_W, 0.04, -HEAD_D / 2)); goldBit(r, 0, { cell: 'spark', x: _axis.x, y: _axis.y, z: _axis.z, vy: 0.08, rot: r.rnd() * TAU, spin: 3, life: 0.7, s0: 0.05, s1: 0.008, c0: '#fff3b0', c1: '#ffae1e' }); }
  goldRigStep(r, dt);
}

/* ---- the shop: buying, cards, the panel ---- */
function goldBuy(id) {
  const it = SHOP_ITEMS[id];
  if (!it || !it.gold || owns(id)) return false;
  if (goldLeft(progress) < it.price || !goldMet(progress, it)) { sfx('boink'); shopNudge('poor'); return false; }
  progress.gold[id] = it.price;
  saveProgress(); sfx('coin'); goldSound(it);
  shopEquip(id); shopNudge('bought');
  return true;
}
function goldTakeOff(id) {
  const k = SHOP_ITEMS[id].kind;
  if (STARTER[k]) progress.equipped[k] = STARTER[k]; else delete progress.equipped[k];
  saveProgress(); applyGear();
}
const KIND_ICONS = { trail: 'trail', ace: 'burst', sink: 'sink', flag: 'flag', ball: 'ballg', putter: 'putter' };
/* a feat in one glyph: holes in one, all three goals, a course's gold balls, a world's */
const featIcon = (feat, f) => feat.kind === 'ace' ? I('target') : feat.kind === 'goals' ? I('trophy') : gold() + (feat.kind === 'course' ? I('flag') : I('w' + worldOf(f.c)));
function goldCard(b, it, i, sel) {
  const own = owns(it.id), eq = isEquipped(it.id), f = !own && it.feat ? goldFeat(progress, it.feat) : null, shut = f && f.n < f.of, poor = !own && (shut || goldLeft(progress) < it.price);
  b.className = 'card' + (own ? ' owned' : '') + (eq ? ' equipped' : '') + (it.id === sel ? ' sel' : '') + (poor ? ' poor' : '') + (shut ? ' shut' : '');
  b.setAttribute('aria-label', 'gold ' + it.kind + ' ' + (i + 1) + (eq ? ', equipped' : own ? ', owned' : ', costs ' + it.price + ' gold balls') + (f ? ', done ' + f.n + ' of ' + f.of : ''));
  if (shut) b.insertAdjacentHTML('beforeend', '<span class="dark"></span>');
  b.append(thumbFor(it.id));
  b.insertAdjacentHTML('beforeend', `<span class="kind">${I(KIND_ICONS[it.kind])}</span>` + (shut ? `<span class="shutter">${I('lock')}</span>` : '')
    + `<span class="tag">${own ? I('check') : shut ? featIcon(it.feat, f) + `<span>${outOf(f.n, f.of)}</span>` : gold() + `<span class="n">${it.price}</span>`}</span>` + (shut ? `<i class="done" style="width:${f.n / f.of * 100}%"></i>` : ''));
}
function goldPanel(it) {
  const own = owns(it.id), eq = isEquipped(it.id), f = !own && it.feat ? goldFeat(progress, it.feat) : null, poor = goldLeft(progress) < it.price || f && f.n < f.of;
  /* which slot it fills, and, while a feat guards it, how far along that is */
  shopStage.classList.toggle('guarded', !!f);
  shopStats.innerHTML = `<div class="kinds" aria-label="${it.kind}">${Object.entries(KIND_ICONS).map(([k, icon]) => `<span class="${k === it.kind ? 'on' : ''}">${I(icon)}</span>`).join('')}</div>`
    + (f ? `<div class="meter" aria-label="done ${f.n} of ${f.of}">${featIcon(it.feat, f)}<span class="gauge"><i style="width:${Math.min(100, f.n / f.of * 100)}%"></i></span><span>${outOf(f.n, f.of)}</span></div>` : '');
  shopAction.className = 'btn ' + (eq ? 'eq' : own ? '' : poor ? 'locked' : 'go');
  shopAction.setAttribute('aria-label', eq ? 'take off' : own ? 'equip' : 'buy for ' + it.price + ' gold balls');
  shopAction.innerHTML = own ? I('check') : gold() + `<span class="n">${it.price}</span>` + (poor ? I('lock') : '');
}

/* ---- the shop: the little stage every effect plays on, before it is bought ---- */
let goldStage = null;
function shadowBlobTex() {
  return canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(74,53,35,0.45)'); g.addColorStop(1, 'rgba(74,53,35,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
}
const GOLD_CAMS = { trail: [[0, 0.52, 0.76], [0, 0, 0.03]], ball: [[0, 0.135, 0.25], [0, 0.036, 0]], sink: [[0, 0.44, 0.62], [0, 0.045, 0]], ace: [[0, 0.68, 1.16], [0, 0.25, 0]], flag: [[0.1, 0.62, 1.5], [0.085, 0.42, 0]] };
function goldStageGet() {
  if (goldStage) return goldStage;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.01, 20);
  s.add(new THREE.HemisphereLight(0xfff4e0, 0x55606e, 1.5)); const key = new THREE.DirectionalLight(0xffe2b8, 2.4); key.position.set(1.2, 2, 1.6); s.add(key);
  /* a green at dusk: mown in two tones, going dark toward its edge */
  const turf = new THREE.Mesh(new THREE.RingGeometry(CUP_R, 0.95, 72, 1), new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(1024, 1024, x => {
    const r = rng32(3), W = 1024; for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#2b6140' : '#245537'; x.fillRect(i * W / 12, 0, W / 12 + 1, W); }
    for (let i = 0; i < 26000; i++) { const g = r(); x.strokeStyle = g < 0.5 ? `rgba(10,38,18,${0.1 + g * 0.3})` : `rgba(120,196,110,${(g - 0.45) * 0.34})`; x.lineWidth = 1; const a = r() * W, b = r() * W; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (r() - 0.5) * 2.4, b - 3 - r() * 4); x.stroke(); }
    const d = x.createRadialGradient(W / 2, W / 2, W * 0.16, W / 2, W / 2, W / 2); d.addColorStop(0, 'rgba(14,16,20,0)'); d.addColorStop(0.55, 'rgba(14,16,20,.5)'); d.addColorStop(1, 'rgba(14,16,20,1)'); x.fillStyle = d; x.fillRect(0, 0, W, W);
  }) }));
  turf.rotation.x = -Math.PI / 2; turf.material.map.anisotropy = 4;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(0.95, 72), turf.material); lid.rotation.x = -Math.PI / 2;
  const cup = new THREE.Group(), white = mat('#f4f1ea', { side: THREE.BackSide }); cup.add(new THREE.Mesh(new THREE.CylinderGeometry(CUP_R, CUP_R, CUP_SINK, 48, 1, true).translate(0, -CUP_SINK / 2, 0), white));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(CUP_R, 40), mat('#2b2620')); floor.rotation.x = -Math.PI / 2; floor.position.y = -CUP_SINK; cup.add(floor);
  const rim = new THREE.Mesh(new THREE.RingGeometry(CUP_R, CUP_R + 0.005, 56), mat('#ffffff')); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.002; cup.add(rim);
  const b = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 32, 24), new THREE.MeshPhysicalMaterial({ roughness: 0.32 })), shade = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshBasicMaterial({ map: shadowBlobTex(), transparent: true, depthWrite: false })), crown = goldCrownMesh();
  shade.rotation.x = -Math.PI / 2; shade.position.y = 0.003;
  s.add(turf, lid, cup, b, shade, crown);
  goldStage = { scene: s, cam, rig: goldRig(s, cam), cup, turf, lid, ball: b, shade, crown, flag: null, dress: null, id: null, skin: null, t: 0, shot: 0 };
  return goldStage;
}
function goldStageSet(id) {
  const st = goldStageGet(), it = SHOP_ITEMS[id], cam = GOLD_CAMS[it.kind], skin = it.kind === 'ball' ? id : progress.equipped.ball;
  goldRigClear(st.rig); st.rig.rnd = rng32(11); st.id = id; st.t = 0; st.shot = 0;
  if (st.skin !== skin) { dressBall(st.ball.material, SHOP_ITEMS[skin]); st.skin = skin; }
  for (const g of [st.flag, st.dress]) if (g) { st.scene.remove(g); disposeGroup(g); }
  st.flag = st.dress = null;
  if (it.kind === 'flag') { st.flag = new THREE.Group(); st.dress = new THREE.Group(); goldDressFlag(st.flag, st.dress, '9', it.style); st.scene.add(st.flag, st.dress); }
  st.cup.visible = it.kind !== 'trail' && it.kind !== 'ball'; st.lid.visible = !(st.turf.visible = st.cup.visible); st.crown.visible = false;
  st.cam.position.fromArray(cam[0]); st.cam.lookAt(...cam[1]);
}
/* one step of the item's little play: the ball circles, or rolls in and drops, over and over */
function goldStageStep(dt, calm) {
  const st = goldStageGet(), it = SHOP_ITEMS[st.id], r = st.rig, b = st.ball, t = st.t += dt, at = new THREE.Vector3();
  const place = (x, y, z) => { const dx = x - b.position.x, dz = z - b.position.z, d = Math.hypot(dx, dz); if (d > 1e-5 && d < 0.2) { _axis.set(dz / d, 0, -dx / d); b.quaternion.premultiply(_q.setFromAxisAngle(_axis, d / BALL_R)); } b.position.set(x, y + BALL_R, z); st.shade.position.x = x; st.shade.position.z = z; };
  b.visible = st.shade.visible = true;
  if (it.kind === 'trail' || it.kind === 'ball') {
    const k = it.kind === 'ball' ? 0.24 : 1, w = 2.1, u = calm ? 1.1 : t * w, X = v => Math.sin(v) * 0.4 * k, Z = v => Math.sin(v * 2) * 0.22 * k;
    place(X(u), 0, Z(u));
    if (it.kind === 'ball') { if (it.style === 'royal') goldCrownPose(st.crown, X(u), 0, Z(u), calm ? 0 : t); }
    else if (calm) { if (!st.shot) { st.shot = 1; for (let v = u - 1.15; v <= u; v += 0.02) goldTrail(r, it.style, true, X(v), 0, Z(v), 0, 0, true); goldRibStep(r.rib, 1e-3); } return; }
    else goldTrail(r, it.style, true, X(u), 0, Z(u), Math.cos(u) * 0.4 * w, Math.cos(u * 2) * 0.44 * w, false);
  } else if (it.kind === 'flag') { b.visible = st.shade.visible = false; if (!calm) { FX_TIME.value += dt; goldFlameTick(r, st.flag, dt); } }
  else {
    const spec = (it.kind === 'sink' ? GOLD_SINKS : GOLD_ACES)[it.style], drop = 0.6;
    if (calm) { b.visible = st.shade.visible = false; if (!st.shot) { st.shot = 1; const s = goldShow(r, spec, at, true); goldRigStep(r, 1e-3); s.t = 0; } return; }
    if (t > drop + spec.dur + 0.7) { st.t = 0; st.shot = 0; return; }   /* the next step starts the ball's roll again */
    const k = t / drop; place(-0.5 * (1 - Math.min(1, k)), k < 1 ? 0 : -Math.min(CUP_SINK, 5 * (t - drop) ** 2 + 0.3 * (t - drop)), 0); st.shade.visible = k < 0.85;
    if (t > drop + 0.14 && !st.shot) { st.shot = 1; goldShow(r, spec, at, false); }
  }
  if (!calm) goldRigStep(r, dt);
}
function goldStageDraw(canvas, w, h, bg) {
  const st = goldStageGet();
  st.cam.aspect = w / h; st.cam.updateProjectionMatrix(); st.scene.background = bg;
  studioDraw(canvas, st.scene, st.cam, w, h);
}
/* a card's picture: the effect stopped at its best moment. The putter has the club studio's own */
const GOLD_SNAP = { trail: 1.5, ball: 0.04, flag: 0.6, splash: 1, kintsugi: 1.6, frost: 1.35, ghost: 1.6, treasure: 1.15, fireworks: 2.8, ufo: 2, volcano: 2.1, dragon: 2.55 };
function goldThumb(id, w, h) {
  const it = SHOP_ITEMS[id];
  const canvas = document.createElement('canvas');
  if (it.kind === 'putter' || it.kind === 'ball') { canvas.width = w; canvas.height = h; const x = canvas.getContext('2d'); x.drawImage(dusk().image, 0, 0, w, h); x.drawImage(gearArt(it, w, h, { n: 5 }), 0, 0); return canvas; }
  goldStageSet(id); const st = goldStageGet(); if (it.kind === 'flag') { st.cam.position.set(0.115, 0.6, 0.86); st.cam.lookAt(0.115, 0.6, 0); }
  for (let i = Math.round((GOLD_SNAP[it.style] || GOLD_SNAP[it.kind]) * 50); i > 0; i--) goldStageStep(0.02, false);
  const k = renderer.getPixelRatio(); goldStageDraw(canvas, (w + 0.01) / k, (h + 0.01) / k, dusk()); st.id = null;
  return canvas;
}
/* the panel's picture: set up when the choice changes, moved on by the shop's loop, still under reduced motion */
function goldPreview(id) {
  const st = goldStageGet();
  if (st.id !== id) { goldStageSet(id); goldStageStep(0, reducedMotion()); }
  goldStageDraw(shopView, VIEW_W, shopStage.classList.contains('guarded') ? 264 : 328, dusk());
}
function goldPreviewStep(dt) { if (goldStage && goldStage.id === shopUi.sel.gold) goldStageStep(dt, reducedMotion()); }

/* ---- the coin pop on the hole-done card ---- */
function showCoinPop(n) {
  const chip = document.getElementById('doneCoins');
  if (!chip) return;
  chip.querySelector('.n').textContent = '+' + n;
  chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop');
  setTimeout(() => { if (holeDone.classList.contains('show')) sfx('coin'); }, 700);
}

/* ---- hooks ---- */
function initShop() {
  shopRepair(progress);
  saveProgress();
  shopBtn.addEventListener('click', openShop); homeShop.addEventListener('click', openShop);
  shopBack.addEventListener('click', () => { sfx('tap'); if (shopUi.from === 'title') showTitle(); else showWorlds(); });
  shopTabPutters.addEventListener('click', () => shopSetTab('putter'));
  shopTabBalls.addEventListener('click', () => shopSetTab('ball'));
  shopTabMull.addEventListener('click', () => shopSetTab('mull'));
  shopTabGold.addEventListener('click', () => shopSetTab('gold'));
  shopPrev.addEventListener('click', () => shopGoPage(shopUi.page[shopUi.tab] - 1));
  shopNext.addEventListener('click', () => shopGoPage(shopUi.page[shopUi.tab] + 1));
  shopGrid.addEventListener('pointerdown', shopSwipeDown);
  shopGrid.addEventListener('pointerup', shopSwipeUp);
  shopGrid.addEventListener('pointercancel', () => { shopUi.swipe = null; });
  shopAction.addEventListener('click', shopAct);
  applyGear();
  renderWallet();
}
function onHoleFinished(key, score, par) {
  shopRepair(progress);
  const first = !progress.firsts.includes(key);
  if (first) progress.firsts.push(key);
  const n = coinsFor(score, par, first);
  progress.coins = Math.min(COIN_MAX, progress.coins + n);
  showCoinPop(n);
  return n;
}
function renderWallet() {
  shopRepair(progress);
  for (const el of [mapCoinsN, shopCoinsN, goldCoinsN]) el.innerHTML = String(progress.coins).replace(/\B(?=(\d{3})+$)/g, '<i class="th"></i>');   /* the stylesheet draws the comma; the text stays the plain number */
  shopMullN.textContent = progress.mulligans;
  goldLeftN.textContent = goldLeft(progress); goldFoundN.textContent = goldFound(progress);
}
