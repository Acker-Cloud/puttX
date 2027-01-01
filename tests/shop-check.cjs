/* shop-check (node + browser): the pro shop. Coins per hole (finish, under par, ace, first clear)
   and never negative; 50 putters (each its own head model, inside one footprint), 60 balls (each its
   own skin), mulligan token packs; everything the first shop sold still there, as good and no dearer; pages and a swipe; buying deducts and owns, short of coins it boinks and nothing changes;
   equip persists across a reload and re-applies (putter look and FEEL, ball skin); FEEL resets for
   the starter and no putter is more than 40% kinder than base in any knob; the physics never
   changes; a corrupt shop save repairs; the shop has no words and no small targets.
   The gold market: gold balls found (progress.lost) minus gold balls spent (the receipts in
   progress.gold) is what is left, nothing overspends, feats lock, receipts and worn items persist and
   repair, every item draws in the shop and in play, and none of them changes a putt. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { check, done, open, fresh, visibleLetters, smallTargets } = require('./lib.cjs');

/* ---- node: the stock (src/gear.js) and the pure half of src/shop.js, run against FEEL_BASE from src/game.js ---- */
const ROOT = path.resolve(__dirname, '..');
const game = fs.readFileSync(path.join(ROOT, 'src', 'game.js'), 'utf8');
const feelBase = game.match(/const FEEL_BASE = (\{[^}]*\});/)[1];
const sim = require('./sim.cjs').loadSim();
const ctx = vm.createContext({ holeAt: sim.holeAt, coursesOf: sim.coursesOf, playable: sim.playable, WORLDS: sim.WORLDS, THREE: new Proxy({}, { get: () => class {} }) });
vm.runInContext(`const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)); const FEEL_BASE = ${feelBase};\n${game.match(/^function rng32.*$/m)[0]}\n`
  + fs.readFileSync(path.join(ROOT, 'src', 'gear.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'src', 'shop.js'), 'utf8')
  + '\nthis.api = { coinsFor, feelOf, shopRepair, PUTTERS, BALLS, COIN, FEEL_BASE, PACKS, HEADS, SKINS, GOLD, SHOP_ITEMS, goldFound, goldSpent, goldLeft, goldFeat, goldMet };', ctx);
const S = ctx.api;
/* the putters and balls the gold market sold before it was for effects only */
const MOVED = [['g15', 'putter', 'royal'], ['g16', 'ball', 'royal'], ['g23', 'putter', 'lamp'], ['g24', 'ball', 'clockwork']];

{
  const c = S.coinsFor;
  check('coins: 5 to finish, +10 a stroke under par, +25 an ace, +10 first clear',
    c(3, 3, false) === 5 && c(3, 3, true) === 15 && c(2, 3, false) === 15 && c(1, 3, false) === 5 + 20 + 25 && c(1, 2, true) === 5 + 10 + 25 + 10 && c(6, 3, false) === 5,
    [c(3, 3, false), c(3, 3, true), c(2, 3, false), c(1, 3, false), c(1, 2, true), c(6, 3, false)].join());
  check('coins: odd scores still pay the finish, never less', [c(0, 3), c(-4, 3), c(NaN, 3), c(2.5, 3), c(2, 'x'), c(99, 2)].every(v => v === 5));
  const kind = (f, base, better) => better === 'up' ? f / base : base / f;
  const ok = S.PUTTERS.every(p => {
    const f = S.feelOf(p.id), b = S.FEEL_BASE;
    return kind(f.sweet, b.sweet, 'up') <= 1.4 + 1e-9 && kind(f.tempoDead, b.tempoDead, 'up') <= 1.4 + 1e-9
      && kind(f.toeLoss, b.toeLoss) <= 1.4 + 1e-9 && kind(f.twist, b.twist) <= 1.4 + 1e-9 && kind(f.pathK, b.pathK) <= 1.4 + 1e-9
      && f.tempoK === b.tempoK && ['sweet', 'tempoDead', 'toeLoss', 'twist', 'pathK'].every(k => kind(f[k], b[k], ['sweet', 'tempoDead'].includes(k) ? 'up' : 0) >= 1 - 1e-9);
  });
  check('putters: never kinder than 40% over base in any knob, never harsher, tempoK untouched', ok);
  check('putters: 52 of them, the starter is FEEL_BASE exactly and free', S.PUTTERS.length === 52 && S.PUTTERS[0].price === 0
    && JSON.stringify(S.feelOf('p1')) === JSON.stringify(S.FEEL_BASE));
  check('putters: forgiveness levels are whole numbers 0..4', S.PUTTERS.every(p => p.f.length === 3 && p.f.every(l => Number.isInteger(l) && l >= 0 && l <= 4)));
  for (const [name, line] of [['tour line', S.PUTTERS.filter(p => p.line === 'tour')], ['wild line', S.PUTTERS.filter(p => p.line === 'wild')]]) {
    const lv = line.map(p => p.f[0] + p.f[1] + p.f[2]), pr = line.map(p => p.price);
    check('putters (' + name + '): dearer is never less forgiving, top one is the best', lv.every((v, i) => !i || (v >= lv[i - 1] && pr[i] > pr[i - 1])) && lv[lv.length - 1] === 12, lv.join());
  }
  const wild = S.PUTTERS.filter(p => p.line === 'wild'), styles = S.PUTTERS.map(p => p.look.style);
  check('putters: 16 tour and 36 wild, every one its own head model, priced up to 2000', wild.length === 36 && S.PUTTERS.length - wild.length === 16 && new Set(styles).size === 52 && styles.every(st => typeof S.HEADS[st] === 'function')
    && Math.max(...wild.map(p => p.price)) === 2000 && Math.min(...wild.map(p => p.price)) >= 250, styles.join());
  const pats = S.BALLS.map(b => b.pat);
  check('balls: 62, starter free and first, cheapest to dearest, some premium', S.BALLS.length === 62 && S.BALLS.every((b, i) => !i || b.price >= S.BALLS[i - 1].price) && S.BALLS[0].id === 'b1' && S.BALLS[0].price === 0 && S.BALLS.filter(b => b.price >= 250).length >= 10);
  check('balls: every one has its own painted skin', new Set(pats).size === 62 && pats.every(p => typeof S.SKINS[p] === 'function'), pats.join());
  check('balls: finish and glow stay in range, only a glowing ball breathes', S.BALLS.every(b => b.finish.length === 3 && b.finish.every(v => v >= 0 && v <= 1) && (b.glow || 0) >= 0 && (b.glow || 0) <= 2 && (!b.pulse || b.glow > 0)));
  /* what the first shop sold, as id:price:feel: nobody who bought one may find it gone, dearer or worse */
  const sold = 'p1:0:000 p2:40:110 p3:80:102 p4:130:211 p5:190:222 p6:260:322 p7:340:233 p8:440:333 p9:580:434 p10:800:444 p11:300:212 p12:340:131 p13:380:221 p14:420:113 p15:480:312 p16:520:232 p17:560:322 p18:620:223 p19:680:412 p20:740:224 p21:800:332 p22:880:242 p23:960:333 p24:1040:423 p25:1120:234 p26:1200:343 p27:1320:433 p28:1460:344 p29:1640:443 p30:2000:444 '
    + 'b1:0 b2:30 b3:45 b4:60 b5:75 b6:90 b7:120 b8:150 b9:200 b10:260 b11:340 b12:450 b13:80 b14:100 b15:110 b16:130 b17:150 b18:170 b19:190 b20:220 b21:240 b22:280 b23:320 b24:360 b25:400 b26:450 b27:520 b28:600 b29:680 b30:760 b31:850 b32:1000 '
    + 'g1:3:trail g2:5:sink g3:8:flag g4:10:trail g5:12:flag g6:13:sink g7:15:ace g8:16:sink g9:18:trail g10:20:sink g11:22:flag g12:25:trail g13:28:sink g14:30:ace g17:75:ace g18:120:ace';
  const lostOnes = sold.split(' ').map(s => s.split(':')).filter(([id, price, x]) => { const it = S.SHOP_ITEMS[id]; return !it || it.price > +price || (id[0] !== 'g' && it.price !== +price) || (id[0] === 'p' && it.f.join('') !== x) || (id[0] === 'g' && it.kind !== x); });
  check('everything the first shop sold is still there: same kind, same feel, no dearer', lostOnes.length === 0, lostOnes.join(' '));
  /* the gold market sold four putters and balls once: they are in the coin tabs now, as what they were */
  const moved = MOVED.map(([id, kind, look]) => { const it = S.SHOP_ITEMS[id]; return !!it && !it.gold && it.kind === kind && (kind === 'putter' ? S.PUTTERS.includes(it) && it.look.style === look : S.BALLS.includes(it) && it.pat === look) && it.price >= 1000; });
  check('what left the gold market is sold for coins: the same four putters and balls', moved.every(Boolean), moved.join());
  check('mulligan packs: 3 for 60, 10 for 180, 25 for 400', JSON.stringify(S.PACKS.map(p => [p.n, p.price])) === '[[3,60],[10,180],[25,400]]');
  const mr = v => S.shopRepair(v === undefined ? {} : { mulligans: v }).mulligans;
  check('repair (pure): mulligans default to 5, anything but a whole number >= 0 resets to 5, tops out at 9999',
    mr() === 5 && mr('lots') === 5 && mr(NaN) === 5 && mr(null) === 5 && mr(Infinity) === 5 && mr(-3) === 5 && mr(7.9) === 5 && mr(1e9) === 9999 && mr(0) === 0 && mr(12) === 12,
    [mr(), mr('lots'), mr(NaN), mr(-3), mr(7.9), mr(1e9), mr(0)].join());
  const r = S.shopRepair({ holes: { '1-1': {}, '1-2': {} }, coins: -40, owned: ['p3', 'nope', 'p3', 7], equipped: { putter: 'p4', ball: 'p3' } });
  check('repair (pure): negative coins to 0, unknown ids dropped, unowned equip falls back, old clears seed firsts',
    r.coins === 0 && JSON.stringify(r.owned) === '["p1","b1","p3"]' && r.equipped.putter === 'p1' && r.equipped.ball === 'b1' && r.firsts.join() === '1-1,1-2', JSON.stringify(r));
  const r2 = S.shopRepair({ coins: 12.9, owned: 'x', equipped: null, firsts: ['1-1', 5, '1-1', 'zz'] });
  check('repair (pure): fractional coins floor, junk shapes reset', r2.coins === 12 && r2.owned.join() === 'p1,b1' && r2.firsts.join() === '1-1' && r2.equipped.putter === 'p1');
  check('repair (pure): Infinity and huge values clamp', S.shopRepair({ coins: Infinity }).coins === 0 && S.shopRepair({ coins: 1e12 }).coins === 999999);
}

/* ---- node: the gold market's economy ---- */
{
  const G = S.GOLD, first = sim.playable()[0], c1 = sim.WORLDS[first].holes.map(h => h.key), w1 = sim.coursesOf(first).flatMap(c => sim.WORLDS[c].holes.map(h => h.key));
  const lost = keys => Object.fromEntries(keys.map(k => [k, 1]));
  const kinds = k => G.filter(it => it.kind === k).length;
  check('gold: 20 items, all effects: trails, sinks, aces and flags, never a ball or a putter, unique ids', G.length === 20 && ['trail', 'sink', 'ace', 'flag'].every(kinds) && !kinds('ball') && !kinds('putter') && new Set(G.map(it => it.id)).size === G.length
    && G.every(it => !S.PUTTERS.includes(it) && !S.BALLS.includes(it) && it.gold === true), G.map(it => it.id + ' ' + it.kind + ' ' + it.price).join(', '));
  check('gold: whole prices, never cheaper down the list, a few cheap, two or three truly hard', G.every((it, i) => Number.isInteger(it.price) && it.price > 0 && (!i || it.price >= G[i - 1].price))
    && G.filter(it => it.price <= 10).length >= 3 && G.filter(it => it.price >= 50).length >= 2 && G.filter(it => it.price >= 50).length <= 3);
  /* docs/GOLD_BALLS.md: what the courses held when the prices were set (scripts/gold-max.cjs) */
  const HELD = 554, all = G.reduce((a, it) => a + it.price, 0);
  check('gold: the whole market costs less than nine tenths of the gold balls there are', all <= HELD * 0.9 && all >= HELD * 0.5, all + ' of ' + HELD);
  /* bought there for gold balls: yours still, in the coin tabs, and the gold balls are back. The receipt stays, so a build that still sells it knows */
  const had = { lost: lost(c1), coins: 40, owned: ['p2'], gold: { g1: 3, g24: 26, g15: 28 }, equipped: { putter: 'g15', ball: 'g24' } }, kept = S.shopRepair(JSON.parse(JSON.stringify(had)));
  check('a putter or ball bought for gold balls is kept and worn, and its gold balls come back', kept.owned.join() === 'p1,b1,p2,g24,g15' && kept.coins === 40 && JSON.stringify(kept.gold) === JSON.stringify(had.gold) && kept.equipped.putter === 'g15' && kept.equipped.ball === 'g24'
    && S.goldSpent(kept) === 3 && S.goldLeft(kept) === c1.length - 3, JSON.stringify([kept, S.goldSpent(kept)]));
  check('and repairing it again changes nothing', JSON.stringify(S.shopRepair(JSON.parse(JSON.stringify(kept)))) === JSON.stringify(kept));
  check('a junk receipt for one still owns it', ['free', 0, 1e9].every(n => { const p = S.shopRepair({ gold: { g23: n } }); return p.owned.includes('g23') && p.gold.g23 >= 1 && S.goldSpent(p) === 0; }));
  check('one bought for coins needs no receipt and spends no gold balls', (() => { const p = S.shopRepair({ owned: ['g16'], equipped: { ball: 'g16' } }); return p.owned.includes('g16') && p.equipped.ball === 'g16' && JSON.stringify(p.gold) === '{}'; })());
  const it0 = G[0], p = { lost: Object.assign(lost(c1), { '1-99': 1, '777-1': 1, zz: 1, '1-2': 'x' }), gold: { [it0.id]: it0.price } };
  check('gold: found counts real holes once, spent is the receipts, left is the difference', S.goldFound(p) === c1.length - 1 && S.goldSpent(p) === it0.price && S.goldLeft(p) === c1.length - 1 - it0.price, [S.goldFound(p), S.goldSpent(p), S.goldLeft(p)].join());
  check('gold: spent past found (two devices merged) leaves 0, never less', S.goldLeft({ lost: lost(c1.slice(0, 2)), gold: { [G[G.length - 1].id]: G[G.length - 1].price } }) === 0);
  check('gold: junk saves count as nothing and never throw', [{}, { lost: null, gold: null }, { lost: 5, gold: 'x' }, { lost: [1], gold: [1, 2] }].every(j => S.goldFound(j) === 0 && S.goldSpent(j) === 0 && S.goldLeft(j) === 0));
  /* feats: each from fields the save really has */
  const f = (kind, n, save) => S.goldFeat(save, { kind, n });
  const aces = f('ace', 3, { holes: { [c1[0]]: { best: 1, stars: 3 }, [c1[1]]: { best: 2, stars: 3 }, '777-1': { best: 1, stars: 3 } } });
  const goals = f('goals', 5, { obj: { [c1[0]]: 7, [c1[1]]: 6, '777-1': 7 } });
  /* a hole with no gold ball counts once its third goal is met (obj bit 4): it can never be in lost */
  const course = f('course', undefined, { lost: lost(c1.slice(1)), obj: { [c1[0]]: 4 } }), world = f('world', undefined, { lost: lost(w1.slice(3)) });
  check('gold feats: aces on different holes, all three goals, a course and a world swept', aces.n === 1 && aces.of === 3 && goals.n === 1 && goals.of === 5 && course.n === c1.length && course.of === c1.length && world.n === w1.length - 3 && world.of === w1.length,
    JSON.stringify({ aces, goals, course, world }));
  check('gold feats: junk never throws, no feat is always met', G.every(it => !it.feat || !S.goldMet({}, it) && !S.goldMet({ holes: null, obj: 4, lost: 'x' }, it)) && S.goldMet({}, { }) && G.filter(it => it.feat).length >= 4 && new Set(G.filter(it => it.feat).map(it => it.feat.kind)).size === 4);
  const last = G[G.length - 1], r = S.shopRepair({ owned: [it0.id, last.id, 'p2'], gold: { [it0.id]: -5, [G[1].id]: 1e9, [G[2].id]: 1, [G[3].id]: 'free', nope: 4, __proto__: { x: 1 } }, equipped: { trail: last.id, [it0.kind]: it0.id, hat: 'g1', putter: last.id } });
  check('repair (pure): receipts keep known ids at 1..price, gold ids never ride in owned, only owned items are worn', JSON.stringify(r.gold) === JSON.stringify({ [it0.id]: it0.price, [G[1].id]: G[1].price, [G[2].id]: 1, [G[3].id]: G[3].price })
    && r.owned.join() === 'p1,b1,p2' && JSON.stringify(r.equipped) === JSON.stringify({ putter: 'p1', ball: 'b1', [it0.kind]: it0.id }), JSON.stringify(r));
  /* a newer build's item: this one cannot show it, but it must not erase it, refund it or wear it */
  const nu = S.shopRepair({ lost: lost(c1), gold: { g900: 7, g901: 0, g902: 2.5, g903: 'x', g904: 1e300, x5: 3, [it0.id]: it0.price }, equipped: { trail: 'g900', putter: 'g900' } });
  check('repair (pure): a receipt from a newer build is kept and still counts as spent', nu.gold.g900 === 7 && Object.keys(nu.gold).sort().join() === ['g1', 'g900', 'g904'].sort().join() && Number.isInteger(nu.gold.g904) && nu.gold.g904 <= 9999
    && S.goldSpent({ gold: { g900: 7, [it0.id]: it0.price } }) === 7 + it0.price && S.goldLeft({ lost: lost(c1), gold: { g900: 7 } }) === c1.length - 7 && JSON.stringify(nu.equipped) === '{"putter":"p1","ball":"b1"}', JSON.stringify(nu));
  check('repair (pure): junk receipts reset to none', [null, 5, 'x', [1, 2], undefined].every(g => JSON.stringify(S.shopRepair({ gold: g }).gold) === '{}'));
}

/* ---- browser ---- */
/* aces a short hole with a gold celebration worn and taps while it plays: once on the course, once on the pad */
const SKIP = () => {
  registerWorld(97, { holes: [{ par: 3, tee: [0, 0.5], cup: [0, 3.5], shape: rect(-0.6, 0, 0.6, 4) }] }); HERO_AT[97] = ['97-1', 0];
  const base = JSON.stringify(progress), draw = renderer.render, out = []; renderer.render = () => {};
  for (const el of [view, swingPad]) {
    progress.gold = { g17: 75 }; progress.equipped = { putter: 'p1', ball: 'b1' }; shopEquip('g17'); progress.worlds.push(97); delete progress.holes['97-1'];
    startHole('97-1'); loopPaused = true; play.ball = newBall(play.hole, 0, 2.2); beginPutt(0, 0.24);
    let n = 0; while (n++ < 400 && !(play.phase === 'sunk' && goldFx && goldFx.shows.some(s => s.up))) { advance(1 / 60); renderFrame(1 / 60); }
    const before = play.phase; el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: 300, clientY: 300, bubbles: true, cancelable: true }));
    const r = { before, phase: play.phase, card: holeDone.classList.contains('show'), alive: goldAlive(), best: (progress.holes['97-1'] || {}).best, depth: play.ball.y - groundH(play.hole, ...play.hole.cup), swing: !!play.swing };
    for (let i = 0; i < 30; i++) { advance(1 / 60); renderFrame(1 / 60); }
    r.ok = before === 'sunk' && r.phase === 'done' && r.card && r.alive === 0 && r.best === 1 && r.depth < -0.05 && !r.swing && play.phase === 'done' && goldAlive() === 0; out.push(r);
  }
  progress = JSON.parse(base); saveProgress(); applyGear(); renderer.render = draw; loopPaused = false; return out;
};
const shopKeys = page => page.evaluate(() => ({ coins: progress.coins, owned: progress.owned.join(), eq: progress.equipped.putter + '/' + progress.equipped.ball,
  saved: JSON.parse(localStorage.getItem(SAVE_KEY)) }));
const realErrors = errs => errs.filter(e => !/Failed to load resource/.test(e));

/* three counters that share nothing but the page: each in its own browser, all at once */
async function coinShop() {
  const { browser, page, errors } = await open('?map');
  await fresh(page, '?map');
  /* a card, on whichever page it stands */
  const pick = id => page.evaluate(id => { shopGoPage(pageOf(shopUi.tab, id)); shopGrid.querySelector(`[data-id="${id}"]`).click(); }, id);
  const f0 = await page.evaluate(() => ({ coins: progress.coins, mull: progress.mulligans, owned: progress.owned.join(), eq: progress.equipped, feel: JSON.stringify(FEEL) === JSON.stringify(FEEL_BASE),
    style: putter.getObjectByName('head').userData.style, ball: ballMesh.material.userData.skin === ballSkin(SHOP_ITEMS.b1), map: !!ballMesh.material.map, wallet: mapCoinsN.textContent }));
  check('fresh save: 0 coins, 5 mulligans, starters owned and equipped, FEEL is base', f0.coins === 0 && f0.mull === 5 && f0.owned === 'p1,b1' && f0.eq.putter === 'p1' && f0.eq.ball === 'b1' && f0.feel && f0.style === 'heelblade' && f0.ball && f0.map && f0.wallet === '0', JSON.stringify(f0));
  await page.evaluate(() => showWorlds());
  check('worlds: wallet and shop button, no words, no small targets', await page.evaluate(() => getComputedStyle(mapWallet).display !== 'none' && shopBtn.getBoundingClientRect().width >= 64)
    && (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));

  /* economy through the real finishHole */
  const eco = await page.evaluate(() => {
    /* the hole goals pay their own coins (game.js); mark them all met so only the shop's pay is counted */
    progress.obj = { '1-1': 7, '1-2': 7 };
    const fin = (key, score) => { startHole(key); play.round.score = score; play.round.done = true; finishHole(); return progress.coins; };
    const p1 = holeAt('1-1').par, p2 = holeAt('1-2').par;
    const a = fin('1-1', p1), b = fin('1-1', p1), c = fin('1-1', p1 - 1), d = fin('1-2', 1), e = fin('1-1', p1 + 3);
    const chip = document.getElementById('doneCoins');
    for (const an of document.getAnimations()) { try { an.finish(); } catch (er) { /* loops */ } }
    return { a, b, c, d, e, p1, p2, chip: chip.textContent, shown: holeDone.classList.contains('show') && getComputedStyle(chip).opacity === '1', saved: JSON.parse(localStorage.getItem(SAVE_KEY)).coins };
  });
  const c3 = 20 + 5 + 10 + (eco.p1 - 1 === 1 ? 25 : 0), d4 = c3 + 5 + 10 * (eco.p2 - 1) + 25 + 10;
  const want = [15, 20, c3, d4, d4 + 5];
  check('finishing holes pays: first clear, par again, under par, an ace on a new hole, the capped worst', [eco.a, eco.b, eco.c, eco.d, eco.e].join() === want.join(), JSON.stringify(eco) + ' want ' + want);
  check('coins are saved with the progress', eco.saved === eco.e);
  check('hole-done card shows the coin pop (+N), wordless', eco.shown && eco.chip === '+5' && (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(eco));
  /* the chime is due 700 ms after the card: wait for it rather than a fixed sleep a busy machine overruns */
  await page.waitForFunction(() => sfxLog.includes('coin'), null, { timeout: 3000 }).catch(() => {});
  check('the coin pop chimes', await page.evaluate(() => sfxLog.includes('coin')));

  /* never negative */
  const neg = await page.evaluate(() => { progress.coins = -50; renderWallet(); const a = progress.coins; progress.coins = NaN; renderWallet(); return [a, progress.coins, mapCoinsN.textContent]; });
  check('coins can never go negative or NaN', neg[0] === 0 && neg[1] === 0 && neg[2] === '0', neg.join());

  /* the shop scene */
  await page.evaluate(() => { progress.coins = 100; saveProgress(); showMap(1); shopBtn.click(); });
  await page.waitForTimeout(400);
  const sc = await page.evaluate(() => ({ scene: currentScene, cards: shopGrid.querySelectorAll('.card').length, wallet: shopCoinsN.textContent, mull: shopMullN.textContent,
    eq: shopGrid.querySelector('.card.equipped') && shopGrid.querySelector('.card.equipped').dataset.id }));
  check('shop button opens the shop on putters (a page of 8), the starter equipped, coins and mulligans shown', sc.scene === 'shop' && sc.cards === 8 && sc.wallet === '100' && sc.mull === '5' && sc.eq === 'p1', JSON.stringify(sc));
  check('shop (putters): no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify([await visibleLetters(page), await smallTargets(page)]));
  const pix = await page.evaluate(() => {
    /* the pictures come one a frame: draw the ones still to come now */
    while (thumbWait.size) thumbTick();
    const busy = c => { if (!c.width) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4 * 37) s.add(d[i] >> 3 << 10 | d[i + 1] >> 3 << 5 | d[i + 2] >> 3); return s.size; };
    return { thumbs: [...shopGrid.querySelectorAll('canvas.thumb')].map(busy), view: busy(shopView) };
  });
  check('every card has a rendered thumbnail and the preview is drawn', pix.thumbs.length === 8 && pix.thumbs.every(n => n > 8) && pix.view > 8, JSON.stringify(pix));

  /* pages: arrows step and wrap, every page's thumbnails render, a swipe turns the page, nothing overlaps */
  const pages = await page.evaluate(() => {
    const ids = () => [...shopGrid.querySelectorAll('.card')].map(c => c.dataset.id);
    const busy = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4 * 37) s.add(d[i] >> 3 << 10 | d[i + 1] >> 3 << 5 | d[i + 2] >> 3); return s.size; };
    const per = PER_PAGE.putter, all = PUTTERS.map(p => p.id), drawn = () => [...shopGrid.querySelectorAll('canvas.thumb')].every(c => c.width && busy(c) > 8);
    const cardOf = () => { const b = shopGrid.querySelector('.card').getBoundingClientRect(); return [b.width, b.height].map(v => Math.round(v / stageScale)).join('x'); };
    const out = { n: shopPages(), want: Math.ceil(all.length / per), dots: shopDots.children.length, bad: [], size: [] }, last = out.n - 1;
    for (let p = 0; p <= last; p++) {
      while (thumbWait.size) thumbTick();
      if (ids().join() !== all.slice(p * per, p * per + per).join()) out.bad.push('page ' + p + ' ' + ids());
      if (!drawn()) out.bad.push('undrawn on ' + p);
      if ([...shopDots.children].findIndex(i => i.classList.contains('on')) !== p) out.bad.push('dot ' + p);
      out.size.push(cardOf()); shopNext.click();
    }
    out.wrap = ids()[0]; shopPrev.click(); out.back = ids()[0]; out.lastId = all[last * per];
    const r = el => el.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const boxes = [shopGrid, shopPager, shopStage, shopWallet, shopTabMull, shopTabBalls, shopTabPutters, shopBack].map(r);
    out.overlap = boxes.some((a, i) => boxes.some((b, j) => j > i && hit(a, b)));
    out.cardsIn = [...shopGrid.querySelectorAll('.card')].every(c => { const a = r(c), g = r(shopGrid); return a.top >= g.top - 1 && a.bottom <= g.bottom + 1 && a.left >= g.left - 1 && a.right <= g.right + 1; });
    shopGoPage(0);
    return out;
  });
  check('putter pages: eight cards of one size, arrows step and wrap, dots follow, every page renders',
    pages.n === pages.want && pages.dots === pages.n && pages.bad.length === 0 && pages.wrap === 'p1' && pages.back === pages.lastId && new Set(pages.size).size === 1, JSON.stringify(pages));
  check('shop layout: grid, pager, preview, wallet and tabs never overlap, cards stay inside the grid', !pages.overlap && pages.cardsIn, JSON.stringify(pages));
  check('shop (putter pages): no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  const g = await page.evaluate(() => { const r = shopGrid.getBoundingClientRect(); return { x: r.left + r.width * 0.75, y: r.top + r.height * 0.3, w: r.width }; });
  await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(g.x - g.w * 0.4, g.y + 4, { steps: 6 }); await page.mouse.up();
  const swiped = await page.evaluate(() => ({ pg: shopUi.page.putter, first: shopGrid.querySelector('.card').dataset.id, want: PUTTERS[PER_PAGE.putter].id, eq: progress.equipped.putter }));
  check('a swipe left across the grid turns the page (and buys or equips nothing)', swiped.pg === 1 && swiped.first === swiped.want && swiped.eq === 'p1', JSON.stringify(swiped));
  await page.waitForTimeout(350);
  await page.evaluate(() => shopGoPage(0));

  /* buy: short of coins boinks, nothing changes */
  const before = await shopKeys(page);
  await pick('p10');
  const poorUi = await page.evaluate(() => ({ locked: shopAction.classList.contains('locked'), sel: shopGrid.querySelector('.card.sel').dataset.id }));
  await page.evaluate(() => shopAction.click());
  const after = await shopKeys(page), boink = await page.evaluate(() => sfxLog[sfxLog.length - 1]);
  check('cannot buy without the coins: boink, no change', poorUi.locked && poorUi.sel === 'p10' && boink === 'boink' && JSON.stringify(before) === JSON.stringify(after), JSON.stringify({ poorUi, before: before.coins, after: after.coins, boink }));
  check('direct shopBuy refuses too', await page.evaluate(() => shopBuy('p10') === false && progress.coins === 100 && !progress.owned.includes('p10')));

  /* buy: deducts, owns, equips; FEEL follows */
  await pick('p2');
  await page.evaluate(() => shopAction.click());
  const bought = await page.evaluate(() => ({ coins: progress.coins, owned: progress.owned.includes('p2'), eq: progress.equipped.putter, feel: Object.assign({}, FEEL), base: FEEL_BASE, head: GEAR.putter.head,
    saved: JSON.parse(localStorage.getItem(SAVE_KEY)), log: sfxLog.slice(-3).join(), card: shopGrid.querySelector('.card.equipped').dataset.id, style: putter.getObjectByName('head').userData.style }));
  check('buying deducts the price, owns and equips it, and saves', bought.coins === 60 && bought.owned && bought.eq === 'p2' && bought.saved.coins === 60 && bought.saved.owned.includes('p2') && bought.saved.equipped.putter === 'p2' && bought.card === 'p2' && /coin/.test(bought.log), JSON.stringify(bought));
  check('the new putter changes FEEL (wider sweet spot, bigger tempo band) and the look', bought.feel.sweet > bought.base.sweet && bought.feel.tempoDead > bought.base.tempoDead && bought.feel.toeLoss < bought.base.toeLoss
    && bought.head === '#d9a63c' && bought.style === 'flange', JSON.stringify(bought.feel));
  check('buying an owned item does nothing', await page.evaluate(() => shopBuy('p2') === false && progress.coins === 60));

  /* the heads: each one sits inside the footprint the game keeps clear for a club (never past the face toward
     the ball, never under the ground, no wider or deeper), one head only, survives re-equips, and stays light */
  const heads = await page.evaluate(() => {
    const was = progress.equipped.putter, had = progress.owned.slice(), bad = [], v = new THREE.Vector3(), heavy = [];
    for (const p of PUTTERS) {
      if (!progress.owned.includes(p.id)) progress.owned.push(p.id);
      shopEquip(p.id); shopEquip(p.id);
      const g = putter, head = g.getObjectByName('head'), n = g.children.filter(o => o.name === 'head').length;
      g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); g.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(head);
      const ok = head.isGroup && head.userData.style === p.look.style && n === 1 && box.max.z <= 0.0015 && box.min.z >= -HEAD_D - 0.005 && box.min.y >= -0.001
        && box.max.x <= HEAD_W / 2 + 0.008 && box.min.x >= -HEAD_W / 2 - 0.008 && box.max.y <= 0.1 && GEAR.putter.style === p.look.style;
      let tris = 0, draws = 0; g.traverse(o => { if (o.isMesh) { draws += [].concat(o.material).length; tris += (o.geometry.index || o.geometry.attributes.position).count / 3 * (o.count || 1); } }); heavy.push([Math.round(tris), draws, p.id]);
      if (!ok) bad.push(p.id + ' ' + JSON.stringify([box.min.toArray(v.toArray()).map(x => +x.toFixed(4)), box.max.toArray().map(x => +x.toFixed(4)), n]));
    }
    progress.owned = had; shopEquip(was);
    return { bad, plain: putter.getObjectByName('head').userData.style === 'flange' && scene.children.filter(o => o.getObjectByName('head')).length === 1, tris: heavy.sort((a, b) => b[0] - a[0]).slice(0, 5), draws: Math.max(...heavy.map(h => h[1])) };
  });
  check('all 50 clubs are light enough for a phone: under 60k triangles and 20 draw calls', heads.tris[0][0] < 60000 && heads.draws <= 20, JSON.stringify([heads.tris, heads.draws]));
  check('putter heads: one head, inside the footprint, no clipping into the ball or the ground', heads.bad.length === 0, heads.bad.join(' | '));
  check('one club at a time: putting the first one back leaves nothing of the rest', heads.plain);
  const handed = await page.evaluate(() => { progress.owned.push('p25'); shopEquip('p25'); setPutter(GEAR.putter); const st = putter.getObjectByName('head').userData.style; progress.owned.pop(); shopEquip('p2'); return st; });
  check('any later setPutter keeps the style head', handed === 'trident', handed);

  /* forgiveness: the same off-centre, rushed gesture goes further and straighter with the better putter; a clean one is identical */
  const stroke = await page.evaluate(() => {
    /* back 160 px in 0.2 s, then forward through the touch point at `rush` times the pendulum's speed, drifting dx px sideways */
    const gesture = (dx, rush) => { const s = [{ t: 0, x: 600, y: 300 }]; for (let i = 1; i <= 10; i++) s.push({ t: i * 0.02, x: 600, y: 300 + i * 16 });
      for (let i = 1; s[s.length - 1].y > 280; i++) s.push({ t: 0.2 + i * 0.02, x: 600 + dx * Math.min(1, i / 10), y: 460 - 16 * rush * i }); return s; };
    const run = id => { shopEquip(id); const a = computeStroke(gesture(16, 1)), t = computeStroke(gesture(0, 1.5)), b = computeStroke(gesture(0, 1));
      return { contact: a.contactMul, turn: Math.abs(a.turn), tempo: Math.abs(t.tempoMul - 1), clean: b.power, cleanTurn: b.turn }; };
    const r = { p1: run('p1'), p10: (progress.owned.push('p10'), run('p10')) };
    progress.owned = progress.owned.filter(id => id !== 'p10'); shopEquip('p2');
    return r;
  });
  check('a pro putter forgives a mishit (less power lost, less turn, smaller tempo error) and changes nothing on a clean one',
    stroke.p10.turn < stroke.p1.turn && stroke.p10.contact > stroke.p1.contact && stroke.p10.tempo < stroke.p1.tempo
    && stroke.p10.clean === stroke.p1.clean && stroke.p10.cleanTurn === stroke.p1.cleanTurn, JSON.stringify(stroke));
  const phys = await page.evaluate(() => {
    const h = holeAt('1-1'), go = () => JSON.stringify(simulatePutt(h, h.tee, 3, 0.4));
    const a = go(); progress.owned.push('p10'); shopEquip('p10'); const b = go(); progress.owned = progress.owned.filter(id => id !== 'p10'); shopEquip('p2');
    return a === b;
  });
  check('the physics never changes with the putter', phys);

  /* balls tab */
  await page.evaluate(() => { progress.coins = 500; shopTabBalls.click(); });
  await page.waitForTimeout(300);
  check('ball tab: a page of 8 cards, as many pages as it needs, no words, no small targets', await page.evaluate(() => shopGrid.querySelectorAll('.card').length === PER_PAGE.ball && shopPages() === Math.ceil(BALLS.length / PER_PAGE.ball) && shopTabBalls.classList.contains('on'))
    && (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  await pick('b11');
  const ball = await page.evaluate(() => {
    const oldMap = ballMesh.material.map;
    shopAction.click();
    return { coins: progress.coins, eq: progress.equipped.ball, skin: ballMesh.material.userData.skin === ballSkin(SHOP_ITEMS.b11), newMap: ballMesh.material.map !== oldMap, w: ballMesh.material.map.image.width };
  });
  check('buying a premium ball pays, equips and re-skins the ball', ball.coins === 160 && ball.eq === 'b11' && ball.skin && ball.newMap && ball.w === 512, JSON.stringify(ball));
  await pick('b1'); const tapOwned = [await page.evaluate(() => progress.equipped.ball)]; await pick('b11'); tapOwned.push(...await page.evaluate(() => [progress.equipped.ball, progress.coins]));
  check('tapping an owned item equips it for free', tapOwned.join() === 'b1,b11,160', tapOwned.join());
  const skins = await page.evaluate(() => {
    const out = { disposed: 0, maps: new Set(), pulse: [] };
    for (const b of BALLS.filter(b => b.id !== 'b11')) {
      const old = ballMesh.material.map; old.addEventListener('dispose', () => out.disposed++);
      progress.owned.push(b.id); shopEquip(b.id); out.maps.add(ballMesh.material.map.uuid);
      if (b.pulse) out.pulse.push(ballMesh.material.userData.pulse === b.glow && ballMesh.material.emissiveIntensity > 0);
    }
    const raf = glowRaf;
    progress.owned = progress.owned.filter(id => ['b1', 'b11'].includes(id) || SHOP_ITEMS[id].kind === 'putter'); shopEquip('b11');
    return { disposed: out.disposed, maps: out.maps.size, pulse: out.pulse, raf };
  });
  check('every ball re-skins the ball and disposes the old skin; glowing ones breathe', skins.disposed === 61 && skins.maps === 61 && skins.pulse.length >= 5 && skins.pulse.every(Boolean) && skins.raf > 0, JSON.stringify(skins));

  /* in play: the side with the face or the number looks at the player from the tee, and at night a skin keeps its colours */
  const teed = await page.evaluate(() => {
    const base = JSON.stringify(progress), out = { face: [], night: {}, day: {} };
    for (const id of ['b8', 'b24', 'b9', 'b31']) if (!progress.owned.includes(id)) progress.owned.push(id);
    shopEquip('b8');
    for (const key of ['1-1', '1-2', '1-3']) {
      startHole(key); renderFrame(1 / 60);
      const f = new THREE.Vector3(0, 0, 1).applyQuaternion(ballMesh.quaternion), a = play.aim * Math.PI / 180;
      out.face.push(+(f.x * -Math.sin(a) + f.z * -Math.cos(a)).toFixed(3), +f.y.toFixed(3));
    }
    for (const night of [true, false]) {
      progress.neon = night; startHole('1-1');
      for (const id of ['b24', 'b9', 'b31']) {
        shopEquip(id); renderFrame(1 / 60); const m = ballMesh.material, s = m.userData.skin;
        out[night ? 'night' : 'day'][id] = [m.emissiveMap === s.map ? 'skin' : m.emissiveMap === s.glow && s.glow ? 'glow' : 'none', +(m.emissive.r * m.userData.glow).toFixed(2)];
      }
    }
    progress = JSON.parse(base); applyGear(); showMap(1); shopBtn.click(); return out;
  });
  check('teed up, the ball turns its face to the player on every hole', teed.face.every((v, i) => i % 2 ? v > 0.5 && v < 0.8 : v > 0.6), JSON.stringify(teed.face));
  check('at night a bought skin shines in its own colours, a faint glow is turned up, and by day nothing changes', teed.night.b24[0] === 'skin' && teed.night.b9[0] === 'glow' && teed.night.b31[0] === 'glow' && teed.night.b31[1] >= 0.69
    && teed.day.b24[0] === 'none' && teed.day.b9[0] === 'glow' && teed.day.b31[1] < 0.2, JSON.stringify(teed));

  /* mulligan packs */
  await page.evaluate(() => { progress.coins = 100; shopTabMull.click(); });
  await page.waitForTimeout(300);
  const mt = await page.evaluate(() => ({ cards: shopGrid.querySelectorAll('.card.pack').length, on: shopTabMull.classList.contains('on'), pager: getComputedStyle(shopPager).display, art: getComputedStyle(shopMullArt).display, view: getComputedStyle(shopView).display }));
  check('mulligan tab: 3 pack cards, its own preview, no pager', mt.cards === 3 && mt.on && mt.pager === 'none' && mt.art !== 'none' && mt.view === 'none', JSON.stringify(mt));
  check('mulligan tab: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify([await visibleLetters(page), await smallTargets(page)]));
  const mpoor = await page.evaluate(() => {
    shopGrid.querySelector('[data-id="m25"]').click(); const locked = shopAction.classList.contains('locked'); shopAction.click();
    return { locked, coins: progress.coins, mull: progress.mulligans, boink: sfxLog[sfxLog.length - 1], direct: shopBuyPack('m10'), saved: JSON.parse(localStorage.getItem(SAVE_KEY)).mulligans };
  });
  check('cannot buy a pack without the coins: boink, no change', mpoor.locked && mpoor.coins === 100 && mpoor.mull === 5 && mpoor.boink === 'boink' && mpoor.direct === false, JSON.stringify(mpoor));
  const mbuy = await page.evaluate(() => {
    shopGrid.querySelector('[data-id="m3"]').click(); shopAction.click();
    const a = { coins: progress.coins, mull: progress.mulligans, wallet: shopMullN.textContent, coinsN: shopCoinsN.textContent, saved: JSON.parse(localStorage.getItem(SAVE_KEY)) };
    progress.coins += 580; const b = shopBuyPack('m10') && shopBuyPack('m25');
    return Object.assign(a, { both: b, coins2: progress.coins, mull2: progress.mulligans, owned: progress.owned.some(id => id[0] === 'm') });
  });
  check('buying a pack costs coins, adds tokens, shows and saves them', mbuy.coins === 40 && mbuy.mull === 8 && mbuy.wallet === '8' && mbuy.coinsN === '40' && mbuy.saved.coins === 40 && mbuy.saved.mulligans === 8
    && mbuy.both && mbuy.coins2 === 40 && mbuy.mull2 === 43 && !mbuy.owned, JSON.stringify(mbuy));
  await page.evaluate(() => { progress.coins = 160; saveProgress(); shopTabBalls.click(); });

  /* equip persists across a reload and re-applies */
  await page.reload(); await page.waitForFunction(() => window.booted === true);
  const re = await page.evaluate(() => ({ eq: progress.equipped, coins: progress.coins, feel: JSON.stringify(FEEL) === JSON.stringify(feelOf('p2')), head: GEAR.putter.head,
    ball: ballMesh.material.userData.skin === ballSkin(SHOP_ITEMS.b11), glow: ballMesh.material.emissiveMap ? ballMesh.material.emissiveIntensity : 0, style: putter.getObjectByName('head').userData.style }));
  check('mulligan tokens persist across a reload', await page.evaluate(() => progress.mulligans === 43));
  check('equip persists across a reload: putter look and FEEL, ball skin, coins', re.eq.putter === 'p2' && re.eq.ball === 'b11' && re.coins === 160 && re.feel && re.head === '#d9a63c' && re.style === 'flange' && re.ball && re.glow > 0, JSON.stringify(re));
  const back = await page.evaluate(() => { shopEquip('p1'); shopEquip('b1'); return { feel: JSON.stringify(FEEL) === JSON.stringify(FEEL_BASE), style: putter.getObjectByName('head').userData.style, glow: ballMesh.material.emissiveMap ? 1 : 0, ball: ballMesh.material.userData.skin === ballSkin(SHOP_ITEMS.b1) }; });
  check('the starter putter puts FEEL back to base exactly', back.feel && back.style === 'heelblade' && back.glow === 0 && back.ball, JSON.stringify(back));
  check('cannot equip what you do not own', await page.evaluate(() => shopEquip('p9') === false && progress.equipped.putter === 'p1'));

  /* back to the worlds */
  await page.evaluate(() => { showWorlds(); shopBtn.click(); shopBack.click(); });
  check('the house button goes back to the worlds with the wallet', await page.evaluate(() => currentScene === 'worlds' && mapCoinsN.textContent === '160'));
  check('opened from home, the shop goes back home', await page.evaluate(() => { showTitle(); homeShop.click(); const there = currentScene; shopBack.click(); return there === 'shop' && currentScene === 'title'; }));
  /* the four counters: each its own page, with nothing over anything else and one tab lit */
  const counters = await page.evaluate(() => {
    const r = el => el.getBoundingClientRect(), hit = (a, b) => a.width && b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, bad = [], all = [shopTabPutters, shopTabBalls, shopTabMull, shopTabGold], stage = r(document.getElementById('stage'));
    showWorlds(); shopBtn.click();
    for (const t of all) {
      t.click();
      const els = { shopBack, shopStage, shopGrid, shopPager, shopWallet, goldWallet, ...Object.fromEntries(all.map(b => [b.id, b])) }, on = all.filter(b => b.getAttribute('aria-pressed') === 'true');
      if (on.length !== 1 || on[0] !== t) bad.push([t.id, 'lit', on.map(b => b.id)]);
      const names = Object.keys(els); names.forEach((a, i) => names.slice(i + 1).forEach(b => { if (hit(r(els[a]), r(els[b]))) bad.push([t.id, a, b]); }));
      for (const n of names) if (r(els[n]).width && (r(els[n]).right > stage.right + 1 || r(els[n]).bottom > stage.bottom + 1)) bad.push([t.id, n, 'off the stage']);
      const inside = [shopView, shopMullArt, shopStats, shopAction].filter(e => r(e).width); inside.forEach((a, i) => { for (const b of inside.slice(i + 1)) if (hit(r(a), r(b))) bad.push([t.id, a.id, b.id]); if (r(a).bottom > r(shopStage).bottom + 1) bad.push([t.id, a.id, 'out of the panel']); });
    }
    shopBack.click(); return bad;
  });
  check('all four counters lay out with nothing overlapping, one tab lit', counters.length === 0, JSON.stringify(counters));

  /* corrupt shop saves repair at boot */
  for (const [name, junk] of [
    ['junk types', { coins: 'lots', owned: 5, equipped: 'p9', firsts: 'x' }],
    ['negative coins, unknown and unowned ids', { coins: -300, owned: ['p4', 'zzz', null], equipped: { putter: 'p9', ball: { x: 1 } }, firsts: [1, '1-1'] }],
    ['NaN-ish and huge', { coins: 1e15, owned: [], equipped: { putter: 'b2', ball: 'p1' }, mulligans: 1e9 }],
    ['junk mulligans', { mulligans: 'lots' }],
    ['negative mulligans', { mulligans: -4 }],
  ]) {
    await page.evaluate(j => { const p = JSON.parse(localStorage.getItem(SAVE_KEY)); localStorage.setItem(SAVE_KEY, JSON.stringify(Object.assign(p, j))); }, junk);
    await page.reload(); await page.waitForFunction(() => window.booted === true);
    const rep = await page.evaluate(() => ({ coins: progress.coins, mull: progress.mulligans, mullSaved: JSON.parse(localStorage.getItem(SAVE_KEY)).mulligans, owned: progress.owned, eq: progress.equipped, firsts: Array.isArray(progress.firsts), feel: JSON.stringify(FEEL) === JSON.stringify(feelOf(progress.equipped.putter)), saved: JSON.parse(localStorage.getItem(SAVE_KEY)).coins }));
    check('corrupt save repairs (' + name + ')', Number.isInteger(rep.coins) && rep.coins >= 0 && rep.coins <= 999999 && rep.owned.includes('p1') && rep.owned.includes('b1') && rep.owned.every(id => typeof id === 'string' && /^[pb]\d+$/.test(id))
      && rep.owned.includes(rep.eq.putter) && rep.eq.putter[0] === 'p' && rep.owned.includes(rep.eq.ball) && rep.eq.ball[0] === 'b' && rep.firsts && rep.feel && rep.saved === rep.coins
      && Number.isInteger(rep.mull) && rep.mull >= 0 && rep.mull <= 9999 && rep.mullSaved === rep.mull && ({ 'junk mulligans': 5, 'negative mulligans': 5 }[name] ?? rep.mull) === rep.mull, JSON.stringify(rep));
  }
  await page.evaluate(() => { showMap(1); shopBtn.click(); });
  check('the repaired shop still opens cleanly', await page.evaluate(() => currentScene === 'shop' && shopGrid.querySelectorAll('.card').length === PER_PAGE.putter));

  check('no console errors', realErrors(errors).length === 0, realErrors(errors).join(' | '));
  await browser.close();
}

/* ---- the gold market ---- */
async function goldMarket() {
  const { browser, page, errors } = await open('?map');
  await fresh(page, '?map');
  const gm = await page.evaluate(() => {
    const keys = playable().flatMap(coursesOf).flatMap(c => WORLDS[c].holes.map(h => h.key));
    for (const k of keys.slice(0, GOLD[0].price + 1)) progress.lost[k] = 1;
    progress.coins = 5000; saveProgress(); showMap(playable()[0]); const chip = mapLostN.textContent;
    shopBtn.click(); shopTabGold.click();
    const cards = [...shopGrid.querySelectorAll('.card')].map(c => c.dataset.id);
    return { chip, cards, tab: shopTabGold.classList.contains('on'), left: goldLeftN.textContent, found: goldFoundN.textContent, coinsHidden: getComputedStyle(shopWallet).display === 'none', pages: shopPages() };
  });
  await page.waitForTimeout(300);
  check('gold tab: its own page of cards, its own wallet of gold balls', gm.tab && gm.cards.length === 8 && gm.cards[0] === 'g1' && gm.left === String(+gm.found) && +gm.found > 0 && gm.coinsHidden && gm.pages >= 2, JSON.stringify(gm));
  check('gold tab: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify([await visibleLetters(page), await smallTargets(page)]));
  const gpix = await page.evaluate(() => {
    const busy = c => { if (!c.width) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4 * 37) s.add(d[i] >> 3 << 10 | d[i + 1] >> 3 << 5 | d[i + 2] >> 3); return s.size; };
    const out = { thumbs: [], box: true }, r = el => el.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    for (let p = 0; p < shopPages(); p++) {
      shopGoPage(p); while (thumbWait.size) thumbTick(); for (const c of shopGrid.querySelectorAll('canvas.thumb')) out.thumbs.push(busy(c));
      const bs = [shopGrid, shopPager, shopStage, goldWallet, shopTabGold, shopTabMull, shopTabBalls, shopTabPutters, shopBack].map(r); if (bs.some((a, i) => bs.some((b, j) => j > i && hit(a, b)))) out.box = false;
      if ([...shopGrid.querySelectorAll('.card')].some(c => r(c).bottom > r(shopGrid).bottom + 1 || r(c).right > r(shopGrid).right + 1)) out.box = false;
    }
    shopGoPage(0); return out;
  });
  check('gold tab: every item has a drawn picture, nothing overlaps', gpix.thumbs.length === await page.evaluate(() => GOLD.length) && gpix.thumbs.every(n => n > 8) && gpix.box, JSON.stringify(gpix));
  /* a preview before buying: tapping an unowned item plays it in the shop's own picture, and buys nothing */
  const prev = await page.evaluate(async () => {
    const out = [];
    for (const it of GOLD) {
      shopTap(it.id);
      const seen = new Set(), t0 = performance.now(); let n = 0;
      while (seen.size < 2 && n++ < 60 && performance.now() - t0 < 30000) { await new Promise(r => requestAnimationFrame(r)); seen.add(shopView.toDataURL().length + shopView.toDataURL().slice(-400)); }
      out.push([it.id, shopUi.sel.gold === it.id && seen.size > 1 && !owns(it.id)]);
    }
    return out.filter(o => !o[1]).map(o => o[0]);
  });
  check('every gold item plays in the preview before it is bought', prev.length === 0, prev.join());
  /* the preview loops: every time round, the celebration waits for the ball to reach the cup */
  const early = await page.evaluate(() => {
    const bad = [];
    for (const id of ['g2', 'g7']) {
      goldStageSet(id); const st = goldStageGet(), at = []; let was = 0;
      for (let i = 0; i < 1500 && at.length < 3; i++) { goldStageStep(0.02, false); if (st.shot && !was) at.push(+st.t.toFixed(2)); was = st.shot && st.t > 0; }
      if (at.length < 3 || at.some(t => t < 0.74)) bad.push(id + ' ' + at.join('/'));
    }
    goldStageGet().id = null;
    return bad;
  });
  check('gold preview: on every loop the celebration waits for the ball to drop', early.length === 0, early.join());
  const gpoor = await page.evaluate(() => {
    const before = JSON.stringify(progress), rich = GOLD.find(it => !it.feat && it.price > goldLeft(progress));
    shopTap(rich.id); const locked = shopAction.classList.contains('locked'); shopAction.click();
    return { locked, same: JSON.stringify(progress) === before, boink: sfxLog[sfxLog.length - 1], direct: goldBuy(rich.id), viaCoins: shopBuy(rich.id), still: JSON.stringify(progress) === before };
  });
  check('cannot overspend gold balls: boink, no change, and coins never buy them', gpoor.locked && gpoor.same && gpoor.boink === 'boink' && gpoor.direct === false && gpoor.viaCoins === false && gpoor.still, JSON.stringify(gpoor));
  const gbuy = await page.evaluate(() => {
    const a = GOLD[0], found = goldFound(progress), lost = JSON.stringify(progress.lost), coins = progress.coins;
    shopTap(a.id); shopAction.click();
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    const r = { own: owns(a.id), worn: progress.equipped[a.kind] === a.id, left: goldLeft(progress) === found - a.price, found: goldFound(progress) === found && JSON.stringify(progress.lost) === lost, coins: progress.coins === coins,
      shown: goldLeftN.textContent === String(found - a.price), saved: saved.gold[a.id] === a.price && saved.equipped[a.kind] === a.id, twice: goldBuy(a.id) === false && goldSpent(progress) === a.price };
    showMap(playable()[0]); r.map = mapLostN.textContent; return r;
  });
  check('buying writes a receipt, wears the item, leaves the found balls and the coins alone', ['own', 'worn', 'left', 'found', 'coins', 'shown', 'saved', 'twice'].every(k => gbuy[k]) && gbuy.map === gm.chip, JSON.stringify([gbuy, gm.chip]));
  /* feats: rich but not good enough is still locked, with the count shown; meeting it opens the sale */
  const gfeat = await page.evaluate(() => {
    const keys = playable().flatMap(coursesOf).flatMap(c => WORLDS[c].holes.map(h => h.key)), out = [];
    const base = JSON.stringify(progress);
    for (const it of GOLD.filter(g => g.feat)) {
      progress = JSON.parse(base); progress.holes = {}; progress.obj = {}; progress.lost = {};
      /* rich without a sweep: every other hole's gold ball */
      keys.filter((k, i) => i % 2).forEach(k => { progress.lost[k] = 1; });
      showScene('shop'); shopUi.tab = 'gold'; shopTap(it.id);
      const f = goldFeat(progress, it.feat), rich = goldLeft(progress) >= it.price, no = goldBuy(it.id) === false && !owns(it.id), said = shopStats.textContent.includes(f.n + ' ' + f.of), lock = shopAction.classList.contains('locked');
      /* its card says so too, and pressing buy changes nothing */
      shopGoPage(Math.floor(GOLD.indexOf(it) / PER_PAGE.gold)); const card = shopGrid.querySelector(`[data-id="${it.id}"]`), told = card.classList.contains('shut') && card.textContent.trim() === f.n + ' ' + f.of, was = JSON.stringify(progress);
      shopAction.click(); const kept = JSON.stringify(progress) === was;
      keys.forEach(k => { progress.lost[k] = 1; progress.obj[k] = 7; progress.holes[k] = { best: 1, stars: 3 }; });
      out.push([it.id, rich, no, said, lock, told, kept, goldBuy(it.id) === true]);
    }
    progress = JSON.parse(base); saveProgress(); applyGear();
    return out.filter(o => o.includes(false));
  });
  check('a feat keeps an item locked however many gold balls you have, counts wordlessly, then opens', gfeat.length === 0, JSON.stringify(gfeat));
  /* every item, worn, in play: something of its own is on screen, the putt and the result are the same to the bit */
  const gplay = await page.evaluate(() => {
    /* every frame is stepped, one in eight is drawn, and small: software GL is slow, and what is counted (triangles, draw
       calls) does not depend on the size of the picture */
    const draw = renderer.render, size = renderer.getSize(new THREE.Vector2()); renderer.setSize(size.x / 5, size.y / 5, false); let nth = 0; let peak = [0, 0];
    /* what the gold costs: the same frame drawn with it and without it, the dearest frame of the run (the worn flag's whole stick counts) */
    renderer.render = (...a) => {
      if (nth++ % 8) return;
      const info = renderer.info.render; draw.apply(renderer, a);
      const parts = [flagGroup.children.some(o => /^gold/.test(o.name)) && flagGroup, goldCrown, ...(goldFx ? [goldFx.glow.mesh, goldFx.plain.mesh, goldFx.rib.mesh, ...goldFx.shows.map(s => s.g)] : [])].filter(o => o && o.visible);
      if (!parts.length) return;
      const c = info.calls, t = info.triangles; parts.forEach(o => { o.visible = false; }); draw.apply(renderer, a); parts.forEach(o => { o.visible = true; });
      peak = [Math.max(peak[0], c - info.calls), Math.max(peak[1], t - info.triangles)];
    };
    registerWorld(97, { holes: [{ par: 3, tee: [0, 0.5], cup: [0, 3.5], shape: rect(-0.6, 0, 0.6, 4) }] }); HERO_AT[97] = ['97-1', 0];
    const run = () => {
      startHole('97-1'); loopPaused = true;
      const h = play.hole, path = [], flag = flagGroup.children.map(o => o.name).join(); let alive = 0, crown = false; peak = [0, 0];
      poseputter(0, 0, 0); renderFrame(1 / 60); const club = putter.visible && putter.getObjectByName('head').userData.style, skin = ballMesh.visible && ballMesh.material.userData.skin;
      play.ball = newBall(h, 0, 2.2); beginPutt(0, 0.24);
      for (let i = 0; i < 600 && play.phase !== 'done'; i++) { if (play.phase === 'replay') endReplay(); advance(1 / 60); renderFrame(1 / 60); path.push(play.phase === 'roll' ? [play.ball.x, play.ball.z] : 0); alive = Math.max(alive, goldAlive()); crown = crown || goldCrownOn(); }
      return { path: JSON.stringify(path.filter(Boolean)), score: play.round.score, par: h.par, phase: play.phase, power: JSON.stringify(play.log), alive, crown, flag, club, skin, calls: peak[0], tris: peak[1], cup: JSON.stringify([h.cup, h.segs, h.par]) };
    };
    const base = JSON.stringify(progress), plain = JSON.parse(base); plain.equipped = { putter: 'p1', ball: 'b1' }; progress = plain; applyGear();
    const ref = run(), out = { ref: { score: ref.score, phase: ref.phase, alive: ref.alive }, bad: [], tris: 0, calls: 0, each: {} };
    const wear = ids => { progress.gold = Object.fromEntries(ids.map(id => [id, 1])); shopRepair(progress); progress.equipped = { putter: 'p1', ball: 'b1' }; ids.forEach(id => shopEquip(id)); };
    const same = r => r.path === ref.path && r.score === ref.score && r.power === ref.power && r.cup === ref.cup && r.phase === 'done';
    for (const it of GOLD.concat(['g15', 'g16', 'g23', 'g24'].map(id => SHOP_ITEMS[id]))) {
      wear([it.id]); const r = run(); out.each[it.id] = [r.calls, r.tris];
      const seen = it.kind === 'flag' ? r.flag !== ref.flag : it.kind === 'ball' ? r.skin === ballSkin(it) && r.skin !== ref.skin && r.crown === (it.id === 'g16') : it.kind === 'putter' ? r.club === it.look.style && r.club !== ref.club : r.alive > 5;
      if (!same(r) || !seen) out.bad.push([it.id, same(r), seen, r.alive]);
    }
    for (const pick of [0, 1, 2]) {   /* the first of each kind, the last, the one with the most draw calls */
      const by = {}; for (const it of GOLD) if (!by[it.kind] || pick === 1 || pick === 2 && out.each[it.id][0] > out.each[by[it.kind]][0]) by[it.kind] = it.id;
      wear(Object.values(by)); const r = run(); out.tris = Math.max(out.tris, r.tris); out.calls = Math.max(out.calls, r.calls);
      if (!same(r) || JSON.stringify(FEEL) !== JSON.stringify(FEEL_BASE)) out.bad.push('all ' + pick);
      const h = holeAt(playable()[0] + '-1'); out['sim' + pick] = JSON.stringify(simulatePutt(h, h.tee, 3, 0.4));
    }
    progress = JSON.parse(base); applyGear(); loopPaused = false; renderer.render = draw; renderer.setSize(size.x, size.y, false);
    const h = holeAt(playable()[0] + '-1'); out.sim = JSON.stringify(simulatePutt(h, h.tee, 3, 0.4)) === out.sim0 && out.sim0 === out.sim1; delete out.sim0; delete out.sim1; delete out.sim2;
    return out;
  });
  check('every gold item shows in play and changes no putt, score, aim or cup', gplay.ref.score === 1 && gplay.ref.phase === 'done' && gplay.ref.alive === 0 && gplay.bad.length === 0 && gplay.sim, JSON.stringify(gplay));
  check('everything worn at once stays light at its dearest frame: under 40k more triangles, under 90 more draw calls', gplay.tris > 1000 && gplay.tris < 40000 && gplay.calls > 10 && gplay.calls < 90, JSON.stringify([gplay.tris, gplay.calls, gplay.each]));
  const skips = await page.evaluate(SKIP);
  check('a tap skips a gold hole in one straight to the done card, on the course or the pad', skips.length === 2 && skips.every(r => r.ok), JSON.stringify(skips));
  /* the title's hole is rebuilt each time: no celebration left running, and the flag of whoever plays now */
  const title = await page.evaluate(() => {
    const base = JSON.stringify(progress), names = () => flagGroup.children.map(o => o.name).join(), out = {};
    progress.equipped = { putter: 'p1', ball: 'b1' }; showTitle(); out.plain = names();
    progress.gold = { g3: 8 }; shopEquip('g3'); goldShow(goldGet(), GOLD_ACES.volcano, cupTop(), false); goldRigStep(goldFx, 0.1); out.ran = goldAlive() > 0;
    showTitle(); out.worn = names(); out.alive = goldAlive(); out.phase = play.phase;
    progress.equipped = { putter: 'p1', ball: 'b1' }; showTitle(); out.back = names(); progress = JSON.parse(base); applyGear(); return out;
  });
  check('the title keeps no celebration and no other profile\'s flag', title.ran && title.alive === 0 && title.worn !== title.plain && title.back === title.plain && title.phase === 'title', JSON.stringify(title));
  /* the crown putter and the royal ball worn: each tab opens on its own card, picked out, with a live picture of it */
  const tabs = await page.evaluate(async () => {
    const base = JSON.stringify(progress), out = [];
    progress.gold = { g15: 28, g16: 30 }; shopRepair(progress); shopEquip('g15'); shopEquip('g16'); showMap(playable()[0]); shopBtn.click();
    for (const [t, first, mine] of [['putter', 'p1', 'g15'], ['ball', 'b1', 'g16']]) {
      shopSetTab(t); const sel = [...shopGrid.querySelectorAll('.card.sel')].map(c => c.dataset.id).join(), seen = new Set(), t0 = performance.now();
      /* up to ten frames, however long a busy machine takes over them; a minute at most */
      for (let n = 0; seen.size < 2 && n < 10 && performance.now() - t0 < 60000; n++) { await new Promise(r => requestAnimationFrame(r)); seen.add(shopView.toDataURL()); }
      const act = shopAction.getAttribute('aria-label'); shopTap(first); out.push([sel === mine, seen.size > 1, act === 'equipped', progress.equipped[t] === first]);
    }
    progress = JSON.parse(base); applyGear(); saveProgress(); return out;
  });
  check('the crown putter and the royal ball stand in their own tabs, picked out and moving', tabs.flat().every(Boolean), JSON.stringify(tabs));
  const goff = await page.evaluate(() => { const a = GOLD[0]; shopUi.tab = 'gold'; showScene('shop'); renderShop(); shopTap(a.id); shopAction.click(); const off = progress.equipped[a.kind] === undefined && owns(a.id); shopTap(a.id); return { off, on: progress.equipped[a.kind] === a.id }; });
  check('a worn effect can be taken off and put back on for free', goff.off && goff.on, JSON.stringify(goff));
  await page.reload(); await page.waitForFunction(() => window.booted === true);
  check('gold receipts, worn items and found balls persist across a reload', await page.evaluate(n => owns(GOLD[0].id) && progress.equipped[GOLD[0].kind] === GOLD[0].id && goldSpent(progress) === GOLD[0].price && goldFound(progress) === n, +gm.found));
  for (const [name, junk] of [['junk types', { gold: 'all', equipped: 7, lost: 3 }], ['free and foreign receipts', { gold: { g1: 0, g2: null, g99: 5 }, owned: ['g3'], equipped: { trail: 'g3', sink: ['g2'], flag: 'g99', ball: 'g2' } }], ['arrays', { gold: [1, 2], equipped: [], obj: [] }]]) {
    await page.evaluate(j => { const p = JSON.parse(localStorage.getItem(SAVE_KEY)); localStorage.setItem(SAVE_KEY, JSON.stringify(Object.assign(p, j))); }, junk);
    await page.reload(); await page.waitForFunction(() => window.booted === true);
    const rep = await page.evaluate(() => { showMap(playable()[0]); shopBtn.click(); shopTabGold.click(); startHole(playable()[0] + '-1'); renderFrame(0.016);
      return { left: goldLeft(progress), gold: progress.gold, eq: progress.equipped, ok: Object.keys(progress.gold).every(id => (SHOP_ITEMS[id] ? SHOP_ITEMS[id].gold : id === 'g99') && progress.gold[id] >= 1) && Object.values(progress.equipped).every(owns) && progress.owned.every(id => /^[pb]\d+$/.test(id)), saved: JSON.stringify(JSON.parse(localStorage.getItem(SAVE_KEY)).gold) === JSON.stringify(progress.gold) }; });
    check('corrupt gold save repairs (' + name + ')', rep.ok && rep.left >= 0 && rep.saved && (!junk.gold.g99 || rep.gold.g99 === junk.gold.g99), JSON.stringify(rep));
  }
  check('gold market: no console errors', realErrors(errors).length === 0, realErrors(errors).join(' | '));
  await browser.close();
}

/* ---- the quiet way ---- */
async function calmShop() {
  /* reduced motion: the preview holds still, the shop still works */
  const rm = await open('?map', { reducedMotion: 'reduce' });
  await rm.page.evaluate(() => { shopBtn.click(); });
  await rm.page.waitForTimeout(300);
  const still = await rm.page.evaluate(() => ({ scene: currentScene, raf: shopUi.raf, anim: getComputedStyle(shopGrid.querySelector('.card')).animationName }));
  const glow = await rm.page.evaluate(() => { progress.owned.push('b27', 'p26'); shopEquip('b27'); shopEquip('p26'); return { raf: glowRaf, k: ballMesh.material.emissiveIntensity }; });
  check('reduced motion: no spinning preview, no card bounce', still.scene === 'shop' && still.raf === 0 && still.anim === 'none', JSON.stringify(still));
  check('reduced motion: glowing gear holds a steady glow', glow.raf === 0 && glow.k > 0, JSON.stringify(glow));
  /* the calm versions: something to see, holding still; the same finish */
  const calm = await rm.page.evaluate(() => {
    registerWorld(97, { holes: [{ par: 3, tee: [0, 0.5], cup: [0, 3.5], shape: rect(-0.6, 0, 0.6, 4) }] }); HERO_AT[97] = ['97-1', 0];
    renderer.render = () => {};
    const bad = [], ids = new Map(), idOf = o => { if (!ids.has(o)) ids.set(o, ids.size); return ids.get(o); };
    /* every sprite, show mesh and ribbon point alive, and where it is */
    const goldStill = () => { if (!goldFx) return []; const out = [...goldFx.glow.list, ...goldFx.plain.list, ...goldFx.rib.pts].map(p => ({ id: idOf(p), at: [p.x, p.y, p.z, p.rot].join() }));
      for (const s of goldFx.shows) if (s.up) s.g.traverse(o => { out.push({ id: idOf(o), at: [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()].join() }); }); return out; };
    for (const it of GOLD.concat(['g15', 'g16'].map(id => SHOP_ITEMS[id]))) {
      progress.gold = { [it.id]: it.gold ? it.price : 1 }; shopRepair(progress); progress.equipped = { putter: 'p1', ball: 'b1' }; shopEquip(it.id);
      shopUi.tab = it.gold ? 'gold' : it.kind; showScene('shop'); shopTap(it.id); const raf = shopUi.raf;
      startHole('97-1'); loopPaused = true; play.ball = newBall(play.hole, 0, 2.2); beginPutt(0, 0.24);
      let alive = 0, moved = 0, dots = 0;
      for (let i = 0; i < 600 && play.phase !== 'done'; i++) { if (play.phase === 'replay') endReplay(); advance(1 / 60); const a = goldStill(); renderFrame(1 / 60); const b = goldStill(); alive = Math.max(alive, goldAlive()); dots = Math.max(dots, visibleTrail()); const was = new Map(a.map(v => [v.id, v.at])); if (b.some(v => was.has(v.id) && was.get(v.id) !== v.at)) moved++; }
      if (raf !== 0 || play.phase !== 'done' || moved || dots || (['trail', 'sink', 'ace'].includes(it.kind) && !alive)) bad.push([it.id, raf, play.phase, moved, dots, alive]);
    }
    return bad;
  });
  const rskip = await rm.page.evaluate(SKIP);
  check('reduced motion: a tap skips the still celebration too', rskip.length === 2 && rskip.every(r => r.ok), JSON.stringify(rskip));
  check('reduced motion: every gold item has a calm version that holds still', calm.length === 0, JSON.stringify(calm));
  check('reduced motion: no console errors', realErrors(rm.errors).length === 0, realErrors(rm.errors).join(' | '));
  await rm.browser.close();
}

Promise.all([coinShop(), goldMarket(), calmShop()]).then(done).catch(e => { console.error(e); process.exit(1); });
