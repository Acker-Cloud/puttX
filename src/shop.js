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
/* f = [contact, tempo, line] forgiveness levels 0..4; each level is 10% more forgiving, so the best
   putter is exactly 40% kinder than the starter in any knob and never more */
const PUTTERS = [
  { id: 'p1', price: 0, f: [0, 0, 0], look: { head: '#c9ced6', metal: 0.85, shaft: '#d9dde3', grip: '#4a3826', shape: 'blade' } },
  { id: 'p2', price: 40, f: [1, 1, 0], look: { head: '#ffd66e', metal: 0.2, shaft: '#d9dde3', grip: '#ef7d6d', shape: 'blade' } },
  { id: 'p3', price: 80, f: [1, 0, 2], look: { head: '#d08452', metal: 0.55, shaft: '#eadccb', grip: '#3c2a1c', shape: 'blade' } },
  { id: 'p4', price: 130, f: [2, 1, 1], look: { head: '#74c465', metal: 0.2, shaft: '#d9dde3', grip: '#fff8ec', shape: 'mallet' } },
  { id: 'p5', price: 190, f: [2, 2, 2], look: { head: '#6fc0df', metal: 0.3, shaft: '#eef2f6', grip: '#3f83a2', shape: 'mallet' } },
  { id: 'p6', price: 260, f: [3, 2, 2], look: { head: '#454b59', metal: 0.5, shaft: '#2a2e36', grip: '#ef7d6d', shape: 'blade' } },
  { id: 'p7', price: 340, f: [2, 3, 3], look: { head: '#ef7d6d', metal: 0.3, shaft: '#fff8ec', grip: '#4a3826', shape: 'mallet' } },
  { id: 'p8', price: 440, f: [3, 3, 3], look: { head: '#f0c24a', metal: 0.6, shaft: '#f3e3b5', grip: '#2b2b33', shape: 'blade' } },
  { id: 'p9', price: 580, f: [4, 3, 4], look: { head: '#323a4a', metal: 0.4, shaft: '#15171c', grip: '#ffd66e', shape: 'mallet' } },
  { id: 'p10', price: 800, f: [4, 4, 4], look: { head: '#ffd66e', metal: 0.65, shaft: '#f0c24a', grip: '#fffdf7', shape: 'mallet' } },
  /* the crazy line: each has its own head model (PUTTER_HEADS below, keyed by look.style). Same
     forgiveness rule, and within this line too, dearer is never less forgiving. */
  { id: 'p11', price: 300, f: [2, 1, 2], look: { head: '#ef5d4d', metal: 0.2, shaft: '#ffd66e', grip: '#3f83a2', style: 'brick' } },
  { id: 'p12', price: 340, f: [1, 3, 1], look: { head: '#c98a4e', metal: 0.1, shaft: '#8a5a32', grip: '#4a3826', style: 'wood' } },
  { id: 'p13', price: 380, f: [2, 2, 1], look: { head: '#fffdf7', metal: 0.1, shaft: '#fffdf7', grip: '#e8414b', style: 'candy' } },
  { id: 'p14', price: 420, f: [1, 1, 3], look: { head: '#5fb35a', metal: 0.1, shaft: '#c9a476', grip: '#ff8fbf', style: 'cactus' } },
  { id: 'p15', price: 480, f: [3, 1, 2], look: { head: '#ffd84a', metal: 0.1, shaft: '#6fc0df', grip: '#ff9a3d', style: 'duck' } },
  { id: 'p16', price: 520, f: [2, 3, 2], look: { head: '#ffd84a', metal: 0.1, shaft: '#8fd06f', grip: '#6b4a2a', style: 'banana' } },
  { id: 'p17', price: 560, f: [3, 2, 2], look: { head: '#f6efdc', metal: 0.1, shaft: '#e6dcc6', grip: '#7d68c4', style: 'bone' } },
  { id: 'p18', price: 620, f: [2, 2, 3], look: { head: '#bfe9ff', metal: 0.5, shaft: '#e6f6ff', grip: '#3f83a2', style: 'ice' } },
  { id: 'p19', price: 680, f: [4, 1, 2], look: { head: '#b4bcc7', metal: 0.7, shaft: '#b88550', grip: '#ef5d4d', style: 'hammer' } },
  { id: 'p20', price: 740, f: [2, 2, 4], look: { head: '#6f8fa8', metal: 0.3, shaft: '#d9dde3', grip: '#2e4f6b', style: 'shark' } },
  { id: 'p21', price: 800, f: [3, 3, 2], look: { head: '#6b4fa8', metal: 0.25, shaft: '#2b2240', grip: '#74c465', style: 'claw' } },
  { id: 'p22', price: 880, f: [2, 4, 2], look: { head: '#f4f1ea', metal: 0.4, shaft: '#d9dde3', grip: '#ef5d4d', style: 'rocket' } },
  { id: 'p23', price: 960, f: [3, 3, 3], look: { head: '#9aa7b8', metal: 0.6, shaft: '#5d6878', grip: '#ffd66e', style: 'robot' } },
  { id: 'p24', price: 1040, f: [4, 2, 3], look: { head: '#f3ead8', metal: 0.1, shaft: '#2e2e38', grip: '#ff8fbf', style: 'skull' } },
  { id: 'p25', price: 1120, f: [2, 3, 4], look: { head: '#f0c24a', metal: 0.85, shaft: '#2f9c9a', grip: '#1f5f6b', style: 'trident' } },
  { id: 'p26', price: 1200, f: [3, 4, 3], look: { head: '#ff5fd2', metal: 0.3, shaft: '#2b2b40', grip: '#59f3ff', style: 'neon' } },
  { id: 'p27', price: 1320, f: [4, 3, 3], look: { head: '#b48cff', metal: 0.3, shaft: '#e9e2ff', grip: '#5b3fa8', style: 'crystal' } },
  { id: 'p28', price: 1460, f: [3, 4, 4], look: { head: '#3a2a26', metal: 0.1, shaft: '#2a2020', grip: '#ff7a3d', style: 'lava' } },
  { id: 'p29', price: 1640, f: [4, 4, 3], look: { head: '#f0c24a', metal: 0.85, shaft: '#d9dde3', grip: '#8e2b3a', style: 'sword' } },
  { id: 'p30', price: 2000, f: [4, 4, 4], look: { head: '#f0c24a', metal: 0.9, shaft: '#c69334', grip: '#c8402e', style: 'dragon' } },
];
const BALLS = [
  { id: 'b1', price: 0, base: '#fffdf7', band: '#ffd66e', mark: '#ef7d6d', pat: 'star' },
  { id: 'b2', price: 30, base: '#ffd66e', band: '#fffdf7', mark: '#ef7d6d', pat: 'star' },
  { id: 'b3', price: 45, base: '#e9f7e4', band: '#74c465', mark: '#4e9a45', pat: 'stripes' },
  { id: 'b4', price: 60, base: '#fffdf7', band: '#6fc0df', mark: '#4a94b5', pat: 'dots' },
  { id: 'b5', price: 75, base: '#fffdf7', band: '#ef7d6d', mark: '#ffd66e', pat: 'swirl' },
  { id: 'b6', price: 90, base: '#f3ecff', band: '#b7a7e0', mark: '#7d68c4', pat: 'checker' },
  { id: 'b7', price: 120, base: '#bfe8a6', band: '#3e8a3a', mark: '#ef5d6d', pat: 'melon' },
  { id: 'b8', price: 150, base: '#2e2e38', band: '#fffdf7', mark: '#2e2e38', pat: 'eight', rough: 0.2 },
  { id: 'b9', price: 200, base: '#3a2420', band: '#ff7a3d', mark: '#ffd66e', pat: 'lava', glow: 0.5 },
  { id: 'b10', price: 260, base: '#fffdf7', band: '#ef7d6d', mark: '#6fc0df', pat: 'rainbow', rough: 0.25 },
  { id: 'b11', price: 340, base: '#1d2340', band: '#8e7bd8', mark: '#fff3c4', pat: 'galaxy', glow: 0.35, rough: 0.2 },
  { id: 'b12', price: 450, base: '#f0c24a', band: '#fff3c4', mark: '#c69334', pat: 'gold', metal: 0.55, rough: 0.22 },
  /* the crazy line: looks only. `pulse` balls breathe their glow (held still under reduced motion) */
  { id: 'b13', price: 80, base: '#fffdf7', band: '#2e2e38', mark: '#c9ced6', pat: 'soccer' },
  { id: 'b14', price: 100, base: '#e8823a', band: '#2e2016', mark: '#f6a35e', pat: 'basket', rough: 0.6 },
  { id: 'b15', price: 110, base: '#d7e84a', band: '#fffdf7', mark: '#b5c93a', pat: 'tennis', rough: 0.85 },
  { id: 'b16', price: 130, base: '#fffdf7', band: '#d8443a', mark: '#e6dcc6', pat: 'baseball', rough: 0.5 },
  { id: 'b17', price: 150, base: '#d9a066', band: '#4a2a18', mark: '#b77b45', pat: 'cookie', rough: 0.85 },
  { id: 'b18', price: 170, base: '#ffcf5a', band: '#c8402e', mark: '#4e9a45', pat: 'pizza', rough: 0.6 },
  { id: 'b19', price: 190, base: '#f6fbff', band: '#bfe3ff', mark: '#8fc8ef', pat: 'snow', rough: 0.9 },
  { id: 'b20', price: 220, base: '#fffdf7', band: '#4aa3df', mark: '#1d2340', pat: 'eye', rough: 0.2 },
  { id: 'b21', price: 240, base: '#2a4fb8', band: '#6f9fe8', mark: '#14204a', pat: 'bowling', rough: 0.12, metal: 0.1 },
  { id: 'b22', price: 280, base: '#c9c9cf', band: '#a3a3ab', mark: '#e6e6ea', pat: 'moon', rough: 0.95 },
  { id: 'b23', price: 320, base: '#e9c99a', band: '#c47a45', mark: '#c8402e', pat: 'planet', rough: 0.5 },
  { id: 'b24', price: 360, base: '#2f86c8', band: '#5fb35a', mark: '#fffdf7', pat: 'earth', rough: 0.45 },
  { id: 'b25', price: 400, base: '#e3a65c', band: '#ff9ccf', mark: '#6fc0df', pat: 'donut', rough: 0.4 },
  { id: 'b26', price: 450, base: '#c9d2dc', band: '#fffdf7', mark: '#8fd3f0', pat: 'disco', metal: 0.85, rough: 0.15, glow: 0.3, pulse: 1 },
  { id: 'b27', price: 520, base: '#1a1530', band: '#ff5fd2', mark: '#59f3ff', pat: 'neon', glow: 0.9, rough: 0.3, pulse: 1 },
  { id: 'b28', price: 600, base: '#e9e2ff', band: '#9fe8ff', mark: '#ffb3e6', pat: 'holo', metal: 0.6, rough: 0.2, glow: 0.3, pulse: 1 },
  { id: 'b29', price: 680, base: '#ffb02e', band: '#fff0a0', mark: '#e8641e', pat: 'sun', glow: 0.85, rough: 0.5, pulse: 1 },
  { id: 'b30', price: 760, base: '#e8edf2', band: '#aab3bf', mark: '#ffd66e', pat: 'chrome', metal: 0.75, rough: 0.12 },
  { id: 'b31', price: 850, base: '#c8ffd8', band: '#2e7d4f', mark: '#ff9ccf', pat: 'smile', glow: 0.7, rough: 0.35, pulse: 1 },
  { id: 'b32', price: 1000, base: '#bff4ff', band: '#fffdf7', mark: '#c9b6ff', pat: 'diamond', metal: 0.5, rough: 0.05, glow: 0.25, pulse: 1 },
];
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
  { id: 'g2', kind: 'sink', style: 'splash', price: 5 },
  { id: 'g3', kind: 'flag', style: 'skull', price: 8 },
  { id: 'g4', kind: 'trail', style: 'comet', price: 10 },
  { id: 'g5', kind: 'flag', style: 'club', price: 12 },
  { id: 'g6', kind: 'sink', style: 'frost', price: 13 },
  { id: 'g7', kind: 'ace', style: 'fireworks', price: 15, feat: { kind: 'ace', n: 3 } },
  { id: 'g8', kind: 'sink', style: 'kintsugi', price: 16 },
  { id: 'g9', kind: 'trail', style: 'aurora', price: 18 },
  { id: 'g10', kind: 'sink', style: 'ghost', price: 20 },
  { id: 'g11', kind: 'flag', style: 'torch', price: 22 },
  { id: 'g12', kind: 'trail', style: 'fire', price: 25, feat: { kind: 'goals', n: 10 } },
  { id: 'g13', kind: 'sink', style: 'treasure', price: 28, feat: { kind: 'course' } },
  { id: 'g14', kind: 'ace', style: 'ufo', price: 30, feat: { kind: 'ace', n: 10 } },
  { id: 'g15', kind: 'putter', style: 'royal', price: 34, f: [0, 0, 0], look: { head: '#f0c24a', metal: 0.85, shaft: '#f3e3b5', grip: '#5b2bb0', style: 'royal' } },
  { id: 'g16', kind: 'ball', style: 'royal', price: 38, base: '#5b2bb0', band: '#f0c24a', mark: '#ff4a5e', pat: 'royal', glow: 0.3, rough: 0.2 },
  { id: 'g17', kind: 'ace', style: 'volcano', price: 75, feat: { kind: 'world' } },
  { id: 'g18', kind: 'ace', style: 'dragon', price: 120, feat: { kind: 'ace', n: 30 } },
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

/* ---- textures and gear ---- */
function shopBallTexture(b) {
  if (b.pat === 'star') return ballTexture(b);
  const star = (x, cx, cy, R, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r : R; x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } x.fill(); };
  return canvasTex(256, 128, x => {
    const rnd = rng32(b.id.length * 97 + b.price);
    x.fillStyle = b.base; x.fillRect(0, 0, 256, 128);
    x.fillStyle = b.band;
    switch (b.pat) {
      case 'stripes': for (const y of [18, 54, 90]) x.fillRect(0, y, 256, 20); break;
      case 'dots': for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) { x.beginPath(); x.arc(c * 32 + (r % 2) * 16 + 8, 12 + r * 26, 8, 0, Math.PI * 2); x.fill(); } break;
      case 'checker': for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) x.fillRect(c * 32, r * 32, 32, 32); break;
      case 'swirl': x.beginPath(); x.moveTo(0, 128); for (let i = 0; i <= 64; i++) x.lineTo(i * 4, 64 + Math.sin(i / 64 * Math.PI * 6) * 16); x.lineTo(256, 128); x.fill(); break;
      case 'melon': for (let c = 0; c < 12; c++) { x.beginPath(); for (let y = 0; y <= 128; y += 8) x.lineTo(c * 21.3 + 6 + Math.sin(y / 9 + c) * 4, y); for (let y = 128; y >= 0; y -= 8) x.lineTo(c * 21.3 + 14 + Math.sin(y / 9 + c) * 4, y); x.fill(); } break;
      case 'eight': x.beginPath(); x.ellipse(64, 52, 26, 30, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = b.mark; x.font = '800 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('8', 64, 54); break;
      case 'lava': x.strokeStyle = b.band; x.lineWidth = 5; x.lineCap = 'round';
        for (let i = 0; i < 14; i++) { x.beginPath(); let px = rnd() * 256, py = rnd() * 128; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (rnd() - 0.5) * 50; py += (rnd() - 0.5) * 30; x.lineTo(px, py); } x.stroke(); }
        x.fillStyle = b.mark; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(rnd() * 256, rnd() * 128, 2 + rnd() * 4, 0, Math.PI * 2); x.fill(); } break;
      case 'rainbow': ['#ef7d6d', '#f6a35e', '#ffd66e', '#74c465', '#6fc0df', '#b7a7e0'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, 10 + i * 18, 256, 18); }); break;
      case 'galaxy':
        for (let i = 0; i < 7; i++) { const cx = rnd() * 256, cy = 20 + rnd() * 88, g = x.createRadialGradient(cx, cy, 0, cx, cy, 30 + rnd() * 30); g.addColorStop(0, i % 2 ? 'rgba(239,125,180,0.55)' : 'rgba(142,123,216,0.7)'); g.addColorStop(1, 'rgba(29,35,64,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); }
        x.fillStyle = '#fffdf7'; for (let i = 0; i < 160; i++) x.fillRect(rnd() * 256, rnd() * 128, 1.5, 1.5);
        x.fillStyle = b.mark; for (let i = 0; i < 6; i++) star(x, rnd() * 256, 16 + rnd() * 96, 6, 2.5); break;
      case 'gold': { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.45, b.base); g.addColorStop(1, '#c69334'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); x.fillStyle = b.band; x.fillRect(0, 56, 256, 14); break; }
      default: if (BALL_PATS[b.pat]) BALL_PATS[b.pat](x, b, rnd, star);
    }
    if (['stripes', 'dots', 'swirl', 'checker', 'melon', 'rainbow', 'gold'].includes(b.pat)) { x.fillStyle = b.pat === 'rainbow' ? '#fffdf7' : b.mark; star(x, 64, 30, 20, 9); }
  });
}
/* the crazy balls' skins: (2D context, ball, seeded random, star painter) on a 256 x 128 wrap,
   x around the ball, y pole to pole; x = 64 at the equator faces the camera at rest */
const poly = (x, pts) => { x.beginPath(); pts.forEach(([px, py]) => x.lineTo(px, py)); x.closePath(); x.fill(); };
const disc = (x, cx, cy, r) => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
const wave = (x, f, w) => { x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 64; i++) x.lineTo(i * 4, f(i * 4)); x.stroke(); };
const BALL_PATS = {
  soccer(x, b) {
    x.fillStyle = b.band;
    for (const [cy, off] of [[18, 0], [64, 32], [110, 0]]) for (let c = 0; c < 4; c++) {
      const cx = c * 64 + off + 16;
      poly(x, [0, 1, 2, 3, 4].map(k => [cx + Math.cos(k * 1.2566 - 1.5708) * 15, cy + Math.sin(k * 1.2566 - 1.5708) * 13]));
    }
    x.strokeStyle = b.mark; x.lineWidth = 2;
    for (let c = 0; c < 8; c++) { x.beginPath(); x.moveTo(c * 32 + 16, 30); x.lineTo(c * 32, 52); x.moveTo(c * 32 + 16, 98); x.lineTo(c * 32, 76); x.stroke(); }
  },
  basket(x, b, rnd) {
    x.fillStyle = b.mark; for (let i = 0; i < 400; i++) x.fillRect(rnd() * 256, rnd() * 128, 2, 2);
    x.strokeStyle = b.band; x.lineCap = 'round';
    wave(x, () => 64, 4);
    for (const c of [64, 192]) { x.lineWidth = 4; x.beginPath(); x.moveTo(c, 0); x.lineTo(c, 128); x.stroke(); }
    for (const c of [0, 128, 256]) { x.lineWidth = 4; x.beginPath(); for (let y = 0; y <= 128; y += 4) x.lineTo(c + Math.sin(y / 128 * Math.PI) * 30, y); x.stroke(); }
  },
  tennis(x, b, rnd) {
    x.fillStyle = b.mark; for (let i = 0; i < 700; i++) x.fillRect(rnd() * 256, rnd() * 128, 1.5, 1.5);
    x.strokeStyle = b.band; x.lineCap = 'round'; wave(x, u => 64 + Math.sin(u / 256 * Math.PI * 4) * 34, 7);
  },
  baseball(x, b) {
    x.strokeStyle = b.band; x.lineCap = 'round'; x.lineWidth = 3;
    for (const s of [-1, 1]) {
      const f = u => 64 + s * 26 + Math.sin(u / 256 * Math.PI * 4) * 22;
      x.strokeStyle = b.mark; wave(x, f, 2); x.strokeStyle = b.band; x.lineWidth = 3;
      for (let u = 4; u < 256; u += 9) { const y = f(u); x.beginPath(); x.moveTo(u - 4, y - 5); x.lineTo(u, y); x.lineTo(u - 4, y + 5); x.stroke(); }
    }
  },
  cookie(x, b, rnd) {
    x.fillStyle = b.mark; for (let i = 0; i < 300; i++) x.fillRect(rnd() * 256, rnd() * 128, 3, 3);
    x.fillStyle = b.band;
    for (let i = 0; i < 26; i++) { const cx = rnd() * 256, cy = 8 + rnd() * 112, r = 5 + rnd() * 5; poly(x, [0, 1, 2, 3, 4, 5].map(k => [cx + Math.cos(k + rnd()) * r, cy + Math.sin(k + rnd()) * r * 0.9])); }
  },
  pizza(x, b, rnd) {
    x.fillStyle = '#fff0a8'; for (let i = 0; i < 40; i++) disc(x, rnd() * 256, rnd() * 128, 3 + rnd() * 5);
    for (let i = 0; i < 16; i++) {
      const cx = (i % 8) * 32 + 16 + (rnd() - 0.5) * 10, cy = i < 8 ? 38 : 90;
      x.fillStyle = b.band; disc(x, cx, cy + (rnd() - 0.5) * 10, 11); x.fillStyle = '#9e2f22'; disc(x, cx - 3, cy - 2, 2); disc(x, cx + 4, cy + 3, 2);
    }
    x.strokeStyle = b.mark; x.lineWidth = 3; x.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const cx = rnd() * 256, cy = rnd() * 128; x.beginPath(); x.arc(cx, cy, 6, 0, 2.2); x.stroke(); }
  },
  snow(x, b, rnd) {
    x.fillStyle = b.band; for (let i = 0; i < 260; i++) x.fillRect(rnd() * 256, rnd() * 128, 2, 2);
    x.strokeStyle = b.mark; x.lineWidth = 2; x.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const cx = rnd() * 256, cy = 10 + rnd() * 108, r = 7 + rnd() * 5; x.lineWidth = 3; x.beginPath(); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.stroke(); }
  },
  eye(x, b) {
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 26); g.addColorStop(0, '#9fe0ff'); g.addColorStop(0.7, b.band); g.addColorStop(1, '#2e6f9e');
    x.fillStyle = g; disc(x, 64, 64, 26);
    x.fillStyle = b.mark; disc(x, 64, 64, 12);
    x.fillStyle = '#ffffff'; disc(x, 70, 57, 5); disc(x, 58, 70, 2.5);
  },
  bowling(x, b, rnd) {
    x.strokeStyle = b.band; x.lineCap = 'round';
    for (let i = 0; i < 9; i++) { x.globalAlpha = 0.35 + rnd() * 0.4; const y0 = rnd() * 128, a = 10 + rnd() * 20, k = 1 + Math.floor(rnd() * 3); wave(x, u => y0 + Math.sin(u / 256 * Math.PI * 2 * k + i) * a, 4 + rnd() * 8); }
    x.globalAlpha = 1; x.fillStyle = b.mark;
    for (const [cx, cy] of [[56, 40], [72, 40], [64, 56]]) disc(x, cx, cy, 6);
  },
  moon(x, b, rnd) {
    for (let i = 0; i < 26; i++) {
      const cx = rnd() * 256, cy = 10 + rnd() * 108, r = 3 + rnd() * 10;
      x.fillStyle = b.mark; disc(x, cx + 1.5, cy + 1.5, r); x.fillStyle = b.band; disc(x, cx, cy, r * 0.85);
    }
  },
  planet(x, b, rnd) {
    const cols = [b.base, b.band, '#f6e3c2', '#a85c34', b.band, '#f6e3c2', b.base];
    let y = 0;
    cols.forEach((c, i) => { const h = 128 / cols.length; x.fillStyle = c; x.beginPath(); x.moveTo(0, y); for (let u = 0; u <= 256; u += 8) x.lineTo(u, y + Math.sin(u / 20 + i) * 2); for (let u = 256; u >= 0; u -= 8) x.lineTo(u, y + h + Math.sin(u / 17 + i * 2) * 3); x.fill(); y += h; });
    x.fillStyle = b.mark; x.beginPath(); x.ellipse(90, 78, 16, 8, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ff8a6a'; x.beginPath(); x.ellipse(90, 78, 9, 4, 0, 0, Math.PI * 2); x.fill();
  },
  earth(x, b, rnd) {
    x.fillStyle = b.band;
    for (const [cx, cy, n] of [[40, 50, 9], [70, 84, 7], [150, 40, 10], [170, 78, 6], [220, 60, 8]]) for (let i = 0; i < n; i++) disc(x, cx + (rnd() - 0.5) * 34, cy + (rnd() - 0.5) * 24, 6 + rnd() * 8);
    x.fillStyle = b.mark; x.fillRect(0, 0, 256, 9); x.fillRect(0, 120, 256, 8);
    x.globalAlpha = 0.75; x.strokeStyle = b.mark; x.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const y0 = 16 + rnd() * 96, u0 = rnd() * 256; x.lineWidth = 3 + rnd() * 3; x.beginPath(); for (let u = 0; u < 50; u += 5) x.lineTo(u0 + u, y0 + Math.sin(u / 9) * 3); x.stroke(); }
    x.globalAlpha = 1;
  },
  donut(x, b, rnd) {
    x.fillStyle = b.band; x.beginPath(); x.moveTo(0, 0); x.lineTo(256, 0);
    for (let u = 256; u >= 0; u -= 8) x.lineTo(u, 72 + Math.sin(u / 11) * 5 + (u % 32 === 0 ? 7 : 0)); x.fill();
    const sp = ['#6fc0df', '#ffd66e', '#74c465', '#fffdf7', '#ef7d6d', '#b7a7e0'];
    for (let i = 0; i < 90; i++) { x.save(); x.translate(rnd() * 256, 6 + rnd() * 58); x.rotate(rnd() * Math.PI); x.fillStyle = sp[i % sp.length]; x.fillRect(-4, -1.5, 8, 3); x.restore(); }
  },
  disco(x, b, rnd, star) {
    const cs = [b.base, b.band, b.mark, '#9aa7b8', '#ffffff', '#d8c9ff'];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 16; c++) { x.fillStyle = cs[Math.floor(rnd() * cs.length)]; x.fillRect(c * 16 + 1, r * 16 + 1, 14, 14); }
    x.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) star(x, rnd() * 256, rnd() * 128, 5, 1.5);
  },
  neon(x, b, rnd, star) {
    x.lineCap = 'round';
    x.strokeStyle = b.band; wave(x, u => 40 + Math.sin(u / 256 * Math.PI * 6) * 10, 5);
    x.strokeStyle = b.mark; wave(x, u => 88 + Math.sin(u / 256 * Math.PI * 6 + 2) * 10, 5);
    x.fillStyle = '#ffd66e'; star(x, 64, 64, 12, 5); star(x, 192, 64, 12, 5);
  },
  holo(x, b) {
    for (let i = -128; i < 384; i += 4) { x.fillStyle = `hsl(${(i * 2.2) % 360}, 90%, 78%)`; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 4, 0); x.lineTo(i + 4 - 64, 128); x.lineTo(i - 64, 128); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,0.55)'; for (let u = 0; u < 256; u += 32) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u + 8, 0); x.lineTo(u - 56, 128); x.lineTo(u - 64, 128); x.fill(); }
  },
  sun(x, b, rnd) {
    x.fillStyle = b.mark; for (let i = 0; i < 300; i++) disc(x, rnd() * 256, rnd() * 128, 1 + rnd() * 2.5);
    for (let i = 0; i < 9; i++) { const cx = rnd() * 256, cy = 10 + rnd() * 108, g = x.createRadialGradient(cx, cy, 0, cx, cy, 14 + rnd() * 14); g.addColorStop(0, b.band); g.addColorStop(1, 'rgba(255,240,160,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); }
  },
  chrome(x, b) {
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.42, b.base); g.addColorStop(0.5, b.band); g.addColorStop(0.58, '#d9dde3'); g.addColorStop(1, '#ffffff');
    x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  },
  smile(x, b) {
    x.fillStyle = b.band; x.beginPath(); x.ellipse(54, 52, 4.5, 7, 0, 0, Math.PI * 2); x.ellipse(74, 52, 4.5, 7, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = b.band; x.lineWidth = 4.5; x.lineCap = 'round'; x.beginPath(); x.arc(64, 64, 15, 0.35, Math.PI - 0.35); x.stroke();
    x.fillStyle = b.mark; disc(x, 44, 70, 5); disc(x, 84, 70, 5);
  },
  diamond(x, b, rnd, star) {
    const cs = [b.base, b.band, b.mark, '#8fe0f5', '#ffffff'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) for (const up of [0, 1]) {
      const x0 = c * 32 - (r % 2) * 16, y0 = r * 32;
      x.fillStyle = cs[Math.floor(rnd() * cs.length)];
      poly(x, up ? [[x0, y0], [x0 + 32, y0], [x0 + 16, y0 + 32]] : [[x0 + 16, y0 + 32], [x0 + 48, y0 + 32], [x0 + 32, y0]]);
    }
    x.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) star(x, rnd() * 256, rnd() * 128, 5, 1.5);
  },
};
/* a soft studio light probe, so metal heads read as metal instead of going black (the courses
   have no environment); set per material on the gear only, never on the course scene */
let gearEnv = null;
function shopEnv() {
  if (gearEnv || !renderer) return gearEnv;
  const t = canvasTex(256, 128, x => {
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#f4fbff'); g.addColorStop(0.3, '#9fd2ea'); g.addColorStop(0.5, '#fff1d6'); g.addColorStop(0.56, '#8a7360'); g.addColorStop(1, '#3c2a1c');
    x.fillStyle = g; x.fillRect(0, 0, 256, 128);
    x.fillStyle = '#ffffff'; x.fillRect(40, 18, 46, 26); x.fillRect(170, 24, 30, 18);
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer);
  gearEnv = pm.fromEquirectangular(t).texture;
  pm.dispose(); t.dispose();
  return gearEnv;
}
function shine(group) {
  const env = shopEnv();
  group.traverse(o => { if (o.isMesh && o.material && o.material.metalness > 0) { o.material.envMap = env; o.material.envMapIntensity = 0.2 + 0.6 * o.material.metalness; o.material.needsUpdate = true; } });
}
/* ---- the crazy putter heads ----
   Each builder returns the parts of one head in the putter's own frame, the frame buildPutter
   uses: the face is the plane z = 0 looking down +z at the ball, the head sits on y = 0 and
   fills x in [-HEAD_W / 2, HEAD_W / 2], z in [-HEAD_D, 0], so nothing ever reaches past the face
   toward the ball or further than the plain head reaches toward a wall. The shaft meets the top
   of the heel at (HEAD_W * 0.36, HEAD_H, -HEAD_D / 2); a short neck fills any gap under it. */
const ZC = -0.026, AX = Math.PI / 2;
/* one mesh: geometry, material, position, rotation [x, y, z], scale */
function hp(geo, m, pos, rot, scl) {
  const o = new THREE.Mesh(geo, m);
  if (pos) o.position.fromArray(pos);
  if (rot) o.rotation.set(rot[0], rot[1], rot[2]);
  if (scl) o.scale.fromArray(scl);
  o.castShadow = true;
  return o;
}
const hmat = (c, o) => mat(c, Object.assign({ roughness: 0.45 }, o));
const glowMat = (c, k, o) => mat(c, Object.assign({ roughness: 0.35, emissive: new THREE.Color(c), emissiveIntensity: k }, o));
const along = (r0, r1, len, seg) => new THREE.CylinderGeometry(r0, r1, len, seg || 20);  /* rotate z by AX to lie along x */
const ball = (r, w, h) => new THREE.SphereGeometry(r, w || 20, h || 14);
/* a few small textures for the heads */
const headTex = {
  wood: () => canvasTex(128, 64, x => { const r = rng32(5); x.fillStyle = '#c98a4e'; x.fillRect(0, 0, 128, 64); for (let i = 0; i < 22; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(110,64,28,0.45)' : 'rgba(255,220,170,0.35)'; x.lineWidth = 1 + r() * 2.5; x.beginPath(); const y0 = r() * 64; for (let u = 0; u <= 128; u += 8) x.lineTo(u, y0 + Math.sin(u / 14 + i) * 2.5); x.stroke(); } }),
  candy: () => canvasTex(128, 64, x => { x.fillStyle = '#fffdf7'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#e8414b'; for (let i = -64; i < 160; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 14, 0); x.lineTo(i + 46, 64); x.lineTo(i + 32, 64); x.fill(); } x.fillStyle = '#74c465'; for (let i = -64; i < 160; i += 32) { x.beginPath(); x.moveTo(i + 18, 0); x.lineTo(i + 22, 0); x.lineTo(i + 54, 64); x.lineTo(i + 50, 64); x.fill(); } }),
  lava: () => canvasTex(128, 64, x => { const r = rng32(9); x.fillStyle = '#2a1e1c'; x.fillRect(0, 0, 128, 64); for (let i = 0; i < 200; i++) { x.fillStyle = r() < 0.5 ? '#3d2c28' : '#1b1312'; x.fillRect(r() * 128, r() * 64, 3, 3); }
    x.lineCap = 'round'; for (let i = 0; i < 12; i++) { let px = r() * 128, py = r() * 64; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 30; py += (r() - 0.5) * 18; x.lineTo(px, py); } x.strokeStyle = '#ff5a1f'; x.lineWidth = 6; x.stroke(); x.strokeStyle = '#ffd66e'; x.lineWidth = 2.5; x.stroke(); } }),
};
const PUTTER_HEADS = {
  brick(L) {
    const m = hmat(L.head, { roughness: 0.3 }), out = [hp(new THREE.BoxGeometry(HEAD_W, 0.034, HEAD_D * 0.96), m, [0, 0.017, ZC])];
    for (let i = 0; i < 4; i++) for (const dz of [-0.012, 0.012]) out.push(hp(along(0.0095, 0.0095, 0.008, 18), m, [-0.0638 + i * 0.0425, 0.038, ZC + dz]));
    return out;
  },
  wood(L) {
    const t = headTex.wood(), m = hmat('#ffffff', { map: t, roughness: 0.7 }), dark = hmat('#7a4a26', { roughness: 0.7 });
    return [hp(along(0.024, 0.024, 0.15, 24), m, [0, 0.0245, ZC], [0, 0, AX]),
      hp(along(0.025, 0.025, 0.012, 24), dark, [-0.058, 0.0252, ZC], [0, 0, AX]), hp(along(0.025, 0.025, 0.012, 24), dark, [0.058, 0.0252, ZC], [0, 0, AX]),
      hp(along(0.021, 0.021, 0.01, 24), hmat('#e9b872', { roughness: 0.8 }), [-0.08, 0.024, ZC], [0, 0, AX]), hp(along(0.021, 0.021, 0.01, 24), hmat('#e9b872', { roughness: 0.8 }), [0.08, 0.024, ZC], [0, 0, AX])];
  },
  candy() {
    const m = hmat('#ffffff', { map: headTex.candy(), roughness: 0.18 });
    return [hp(along(0.022, 0.022, 0.126, 24), m, [0, 0.022, ZC], [0, 0, AX]), hp(ball(0.022), m, [-0.063, 0.022, ZC]), hp(ball(0.022), m, [0.063, 0.022, ZC])];
  },
  cactus(L) {
    const g = hmat(L.head, { roughness: 0.6 }), sp = hmat('#fffdf7', { roughness: 0.4 }), out = [];
    out.push(hp(new THREE.CapsuleGeometry(0.022, 0.12, 6, 16), g, [0, 0.023, ZC], [0, 0, AX], [1, 1, 1.1]));
    out.push(hp(new THREE.CapsuleGeometry(0.009, 0.014, 4, 10), g, [-0.045, 0.05, ZC]), hp(new THREE.CapsuleGeometry(0.008, 0.01, 4, 10), g, [0.02, 0.046, ZC]));
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
      const x0 = -0.066 + i * 0.022, a = s * 0.9;
      out.push(hp(new THREE.ConeGeometry(0.0022, 0.009, 6), sp, [x0 + s * 0.004, 0.023 + Math.cos(a) * 0.024, ZC + Math.sin(a) * 0.024], [a, 0, 0]));
    }
    const petal = hmat('#ff8fbf', { roughness: 0.5 });
    for (let k = 0; k < 5; k++) out.push(hp(ball(0.0055, 10, 8), petal, [-0.045 + Math.cos(k * 1.2566) * 0.006, 0.066, ZC + Math.sin(k * 1.2566) * 0.006]));
    out.push(hp(ball(0.004, 10, 8), hmat('#ffd66e'), [-0.045, 0.069, ZC]));
    return out;
  },
  duck(L) {
    const y = hmat(L.head, { roughness: 0.25 }), o = hmat('#ff9a3d', { roughness: 0.35 }), k = hmat('#2e2e38', { roughness: 0.2 });
    return [hp(ball(1, 28, 18), y, [0.006, 0.025, ZC], null, [0.074, 0.025, 0.025]),
      hp(new THREE.ConeGeometry(0.012, 0.024, 14), y, [0.074, 0.04, ZC], [0, 0, -0.7]),
      hp(ball(1, 16, 10), hmat('#f0c23a', { roughness: 0.3 }), [0.02, 0.046, ZC], null, [0.03, 0.007, 0.016]),
      hp(ball(0.019, 22, 16), y, [-0.05, 0.058, ZC]),
      hp(ball(1, 14, 10), o, [-0.07, 0.054, ZC], null, [0.013, 0.005, 0.011]),
      hp(ball(0.0035, 10, 8), k, [-0.062, 0.066, ZC - 0.012]), hp(ball(0.0035, 10, 8), k, [-0.062, 0.066, ZC + 0.012])];
  },
  banana(L) {
    const pts = [[-0.064, 0.034], [-0.034, 0.02], [0, 0.016], [0.034, 0.02], [0.064, 0.034]].map(([px, py]) => new THREE.Vector3(px, py, ZC));
    const brown = hmat('#6b4a2a', { roughness: 0.7 });
    return [hp(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.016, 14, false), hmat(L.head, { roughness: 0.4 })),
      hp(ball(0.016, 16, 12), hmat(L.head, { roughness: 0.4 }), [-0.064, 0.034, ZC]), hp(ball(0.016, 16, 12), hmat(L.head, { roughness: 0.4 }), [0.064, 0.034, ZC]),
      hp(new THREE.CylinderGeometry(0.005, 0.007, 0.014, 10), brown, [-0.078, 0.04, ZC], [0, 0, 0.9]), hp(ball(0.006, 10, 8), brown, [0.079, 0.036, ZC])];
  },
  bone(L) {
    const m = hmat(L.head, { roughness: 0.5 }), out = [hp(along(0.012, 0.012, 0.13, 18), m, [0, 0.022, ZC], [0, 0, AX])];
    for (const sx of [-1, 1]) for (const dz of [-0.0095, 0.0095]) out.push(hp(ball(0.016), m, [sx * 0.068, 0.022, ZC + dz]));
    return out;
  },
  ice(L) {
    const m = hmat(L.head, { roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.55, depthWrite: false }), core = hmat('#ffffff', { roughness: 0.3, transparent: true, opacity: 0.55 });
    const box = new THREE.BoxGeometry(HEAD_W * 0.98, 0.044, HEAD_D * 0.98), edges = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: '#ffffff' }));
    edges.position.set(0, 0.022, ZC);
    const out = [hp(box, m, [0, 0.022, ZC]), edges, hp(new THREE.BoxGeometry(0.1, 0.02, 0.024), core, [0, 0.022, ZC], [0.2, 0.3, 0.1])];
    const r = rng32(3);
    for (let i = 0; i < 6; i++) out.push(hp(ball(0.003 + r() * 0.003, 8, 6), core, [(r() - 0.5) * 0.14, 0.01 + r() * 0.025, ZC + (r() - 0.5) * 0.03]));
    out[0].renderOrder = 1;
    return out;
  },
  hammer(L) {
    const m = hmat(L.head, { roughness: 0.25, metalness: 0.85 }), dark = hmat('#5d6672', { roughness: 0.3, metalness: 0.7 });
    return [hp(along(0.017, 0.017, 0.11, 20), m, [-0.012, 0.022, ZC], [0, 0, AX]),
      hp(along(0.022, 0.02, 0.018, 24), m, [-0.076, 0.022, ZC], [0, 0, AX]),
      hp(along(0.0185, 0.0185, 0.006, 20), dark, [-0.062, 0.022, ZC], [0, 0, AX]),
      hp(new THREE.BoxGeometry(0.042, 0.012, 0.009), m, [0.062, 0.016, ZC - 0.01], [0, 0.12, -0.45]),
      hp(new THREE.BoxGeometry(0.042, 0.012, 0.009), m, [0.062, 0.016, ZC + 0.01], [0, -0.12, -0.45]),
      hp(new THREE.BoxGeometry(0.03, 0.03, 0.03), hmat(L.shaft, { roughness: 0.7 }), [0.04, 0.026, ZC])];
  },
  shark(L) {
    const g = hmat(L.head, { roughness: 0.35, metalness: 0.3 }), w = hmat('#fffdf7', { roughness: 0.5 }), k = hmat('#1d2340', { roughness: 0.2 });
    const fin = new THREE.Shape(); fin.moveTo(-0.032, 0); fin.quadraticCurveTo(-0.01, 0.02, 0.012, 0.05); fin.quadraticCurveTo(0.012, 0.02, 0.026, 0); fin.closePath();
    const tail = new THREE.Shape(); tail.moveTo(0, 0); tail.lineTo(-0.02, 0.022); tail.lineTo(-0.012, 0); tail.lineTo(-0.02, -0.014); tail.closePath();
    const ex = sh => new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
    return [hp(ball(1, 28, 18), g, [0.004, 0.021, ZC], null, [0.078, 0.021, 0.025]),
      hp(ball(1, 22, 14), w, [0.008, 0.013, ZC], null, [0.066, 0.012, 0.021]),
      hp(ex(fin), g, [-0.004, 0.036, ZC - 0.003]), hp(ex(tail), g, [-0.07, 0.022, ZC - 0.003]),
      hp(ball(0.0035, 10, 8), k, [0.058, 0.028, ZC - 0.019]), hp(ball(0.0035, 10, 8), k, [0.058, 0.028, ZC + 0.019])];
  },
  claw(L) {
    const m = hmat(L.head, { roughness: 0.4, metalness: 0.25 }), wt = hmat('#fffdf7', { roughness: 0.3 }), eye = glowMat('#ffd66e', 0.6), k = hmat('#1d2340');
    const out = [hp(new THREE.CapsuleGeometry(0.022, 0.124, 6, 18), m, [0, 0.023, ZC], [0, 0, AX], [1, 1, 1.12])];
    for (let i = 0; i < 4; i++) out.push(hp(new THREE.ConeGeometry(0.005, 0.014, 10), wt, [-0.042 + i * 0.026, 0.009, -0.007], [Math.PI, 0, 0]));
    for (const dz of [-0.012, 0, 0.012]) out.push(hp(new THREE.ConeGeometry(0.005, 0.02, 10), wt, [-0.078, 0.012, ZC + dz], [0, 0, AX + 0.4]));
    for (const dz of [-0.009, 0.009]) { out.push(hp(ball(0.0065, 14, 10), eye, [-0.035, 0.043, ZC + dz]), hp(new THREE.BoxGeometry(0.002, 0.003, 0.007), k, [-0.035, 0.0495, ZC + dz])); }
    return out;
  },
  rocket(L) {
    const w = hmat(L.head, { roughness: 0.3, metalness: 0.3 }), red = hmat('#ef5d4d', { roughness: 0.35 }), out = [];
    out.push(hp(along(0.019, 0.019, 0.1, 22), w, [0.004, 0.022, ZC], [0, 0, AX]));
    out.push(hp(new THREE.ConeGeometry(0.019, 0.034, 22), red, [-0.063, 0.022, ZC], [0, 0, AX]));
    out.push(hp(along(0.0195, 0.0195, 0.008, 22), red, [0.03, 0.022, ZC], [0, 0, AX]));
    out.push(hp(ball(0.007, 14, 10), glowMat('#6fc0df', 0.4, { metalness: 0.3, roughness: 0.1 }), [-0.02, 0.039, ZC]));
    for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; out.push(hp(new THREE.BoxGeometry(0.024, 0.011, 0.003), red, [0.064, 0.022 + Math.cos(a) * 0.024, ZC + Math.sin(a) * 0.022], [a, 0, 0])); }
    const flame = glowMat('#ff8a2a', 1.4, { roughness: 0.6 }); flame.userData.pulse = 1.4;
    out.push(hp(new THREE.ConeGeometry(0.012, 0.018, 16), flame, [0.078, 0.022, ZC], [0, 0, -AX]));
    return out;
  },
  robot(L) {
    const m = hmat(L.head, { roughness: 0.3, metalness: 0.6 }), d = hmat('#2e3440', { roughness: 0.3 }), eye = glowMat('#59f3ff', 1.2), bolt = hmat('#ffd66e', { metalness: 0.6, roughness: 0.3 });
    eye.userData.pulse = 1.2;
    const out = [hp(new THREE.BoxGeometry(0.15, 0.036, 0.048), m, [0, 0.018, ZC]), hp(new THREE.BoxGeometry(0.07, 0.004, 0.032), d, [-0.028, 0.038, ZC])];
    for (const dz of [-0.008, 0.008]) out.push(hp(new THREE.BoxGeometry(0.01, 0.004, 0.006), eye, [-0.04, 0.0405, ZC + dz]));
    for (let i = 0; i < 3; i++) out.push(hp(new THREE.BoxGeometry(0.003, 0.003, 0.012), eye, [-0.018 + i * 0.006, 0.0405, ZC]));
    for (const sx of [-1, 1]) out.push(hp(along(0.012, 0.012, 0.01, 18), d, [sx * 0.08, 0.02, ZC], [0, 0, AX]));
    for (const [bx, bz] of [[-0.068, -0.02], [-0.068, 0.02], [0.03, -0.02], [0.03, 0.02]]) out.push(hp(ball(0.0035, 10, 8), bolt, [bx, 0.037, ZC + bz]));
    out.push(hp(new THREE.CylinderGeometry(0.0018, 0.0018, 0.024, 8), d, [-0.07, 0.048, ZC]));
    const tip = glowMat('#ef5d4d', 1); tip.userData.pulse = 1;
    out.push(hp(ball(0.0055, 12, 8), tip, [-0.07, 0.062, ZC]));
    return out;
  },
  skull(L) {
    const m = hmat(L.head, { roughness: 0.55 }), k = hmat('#2e2e38', { roughness: 0.6 }), wt = hmat('#ffffff', { roughness: 0.2 }), pink = hmat('#ff9ccf', { roughness: 0.6 });
    const out = [hp(ball(1, 28, 18), m, [0, 0.03, ZC], null, [0.075, 0.03, 0.025]), hp(new THREE.BoxGeometry(0.07, 0.016, 0.03), m, [-0.01, 0.009, ZC + 0.006])];
    for (const ex of [-0.032, 0.012]) { out.push(hp(ball(1, 18, 12), k, [ex, 0.054, ZC], null, [0.013, 0.006, 0.011]), hp(ball(0.003, 8, 6), wt, [ex - 0.004, 0.0595, ZC - 0.004])); }
    out.push(hp(new THREE.ConeGeometry(0.005, 0.004, 3), k, [-0.01, 0.059, ZC + 0.008]));
    for (let i = 0; i < 5; i++) out.push(hp(new THREE.BoxGeometry(0.008, 0.009, 0.003), wt, [-0.03 + i * 0.01, 0.012, -0.0016]));
    for (const ex of [-0.05, 0.03]) out.push(hp(ball(1, 12, 8), pink, [ex, 0.05, ZC + 0.012], null, [0.007, 0.003, 0.006]));
    return out;
  },
  trident(L) {
    const g = hmat(L.head, { roughness: 0.2, metalness: 0.85 }), gem = glowMat('#2fd4c8', 0.7, { roughness: 0.1 }), out = [];
    gem.userData.pulse = 0.7;
    out.push(hp(new THREE.BoxGeometry(0.16, 0.02, 0.016), g, [0, 0.014, -0.009]));
    for (const sx of [-1, 1]) out.push(hp(ball(0.011, 16, 12), g, [sx * 0.076, 0.016, -0.011]));
    for (const [px, len] of [[-0.062, 0.018], [0, 0.022], [0.062, 0.018]]) {
      out.push(hp(new THREE.CylinderGeometry(0.0055, 0.0055, len, 12), g, [px, 0.014, -0.017 - len / 2], [AX, 0, 0]));
      out.push(hp(new THREE.ConeGeometry(0.009, 0.014, 4), g, [px, 0.014, -0.017 - len - 0.006], [-AX, 0, 0]));
    }
    out.push(hp(new THREE.OctahedronGeometry(0.01), gem, [0, 0.03, -0.012]));
    return out;
  },
  neon(L) {
    const base = hmat('#2b2b40', { roughness: 0.5 }), pink = glowMat(L.head, 2, { roughness: 0.3, toneMapped: false }), cyan = glowMat('#59f3ff', 2, { roughness: 0.3, toneMapped: false });
    pink.userData.pulse = 2; cyan.userData.pulse = 2;
    const v = pts => pts.map(([px, pz]) => new THREE.Vector3(px, 0.024, pz));
    const loop = new THREE.CatmullRomCurve3(v([[-0.074, -0.007], [0, -0.006], [0.074, -0.007], [0.075, -0.026], [0.074, -0.045], [0, -0.046], [-0.074, -0.045], [-0.075, -0.026]]), true, 'catmullrom', 0.15);
    const zig = new THREE.CatmullRomCurve3(v([[-0.058, -0.03], [-0.03, -0.016], [-0.005, -0.036], [0.022, -0.016], [0.05, -0.034]]), false, 'catmullrom', 0.05);
    const out = [hp(new THREE.BoxGeometry(HEAD_W, 0.014, HEAD_D), base, [0, 0.007, ZC]), hp(new THREE.TubeGeometry(loop, 80, 0.0045, 10, true), pink), hp(new THREE.TubeGeometry(zig, 48, 0.0042, 10, false), cyan)];
    for (const [px, pz] of [[-0.06, -0.007], [0.06, -0.007], [-0.06, -0.045], [0.06, -0.045]]) out.push(hp(new THREE.CylinderGeometry(0.002, 0.002, 0.012, 6), base, [px, 0.018, pz]));
    return out;
  },
  crystal(L) {
    const m = mat(L.head, { roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.82, flatShading: true, emissive: new THREE.Color('#7a4dff'), emissiveIntensity: 0.45 });
    m.userData.pulse = 0.45;
    const core = glowMat('#ffffff', 1.2); core.userData.pulse = 1.2;
    const out = [hp(along(0.021, 0.021, 0.094, 6), m, [0, 0.022, ZC], [0, 0, AX]),
      hp(new THREE.ConeGeometry(0.021, 0.036, 6), m, [-0.065, 0.022, ZC], [0, 0, AX]), hp(new THREE.ConeGeometry(0.021, 0.036, 6), m, [0.065, 0.022, ZC], [0, 0, -AX]),
      hp(ball(0.008, 12, 8), core, [0, 0.022, ZC])];
    for (const [px, tilt] of [[-0.03, 0.35], [-0.012, -0.2], [0.018, 0.25]]) out.push(hp(new THREE.ConeGeometry(0.006, 0.026, 6), m, [px, 0.046, ZC], [0, 0, tilt]));
    out[0].renderOrder = 1;
    return out;
  },
  lava() {
    const t = headTex.lava(), m = mat('#ffffff', { map: t, emissiveMap: t, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 1.5, roughness: 0.9, flatShading: true });
    m.userData.pulse = 1.5;
    const geo = new THREE.IcosahedronGeometry(1, 2), pos = geo.attributes.position, r = rng32(17), seen = new Map();
    for (let i = 0; i < pos.count; i++) {
      const key = [pos.getX(i), pos.getY(i), pos.getZ(i)].map(v => v.toFixed(3)).join();
      if (!seen.has(key)) seen.set(key, 0.86 + r() * 0.2);
      const k = seen.get(key); pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
    }
    geo.computeVertexNormals();
    return [hp(geo, m, [0, 0.025, ZC], null, [0.078, 0.024, 0.0235])];
  },
  sword(L) {
    const g = hmat(L.head, { roughness: 0.2, metalness: 0.85 }), steel = hmat('#d9dde3', { roughness: 0.15, metalness: 0.9 }), gem = glowMat('#e8414b', 0.8, { roughness: 0.1 });
    gem.userData.pulse = 0.8;
    const out = [hp(new THREE.BoxGeometry(0.13, 0.016, 0.018), g, [0, 0.02, ZC + 0.012])];
    for (const sx of [-1, 1]) out.push(hp(new THREE.TorusGeometry(0.009, 0.0045, 10, 20), g, [sx * 0.07, 0.024, ZC + 0.012], [0, 0, 0]));
    out.push(hp(new THREE.OctahedronGeometry(0.02, 0), g, [0, 0.022, ZC + 0.006], null, [1, 0.6, 0.75]));
    out.push(hp(ball(0.0075, 14, 10), gem, [0, 0.034, ZC + 0.006]));
    const blade = new THREE.Shape(); blade.moveTo(-0.012, 0); blade.lineTo(0.012, 0); blade.lineTo(0.012, 0.016); blade.lineTo(0, 0.024); blade.lineTo(-0.012, 0.016); blade.closePath();
    out.push(hp(new THREE.ExtrudeGeometry(blade, { depth: 0.005, bevelEnabled: false }), steel, [0, 0.0175, ZC + 0.003], [AX, 0, 0]));
    return out;
  },
  dragon(L) {
    const g = hmat(L.head, { roughness: 0.22, metalness: 0.9 }), red = hmat('#c8402e', { roughness: 0.4 }), eye = glowMat('#ff3b2f', 1.3), wt = hmat('#fffdf7', { roughness: 0.3 }), k = hmat('#4a3826');
    eye.userData.pulse = 1.3;
    const out = [hp(ball(1, 28, 18), g, [0.016, 0.027, ZC], null, [0.062, 0.027, 0.025]), hp(ball(1, 22, 14), g, [-0.05, 0.02, ZC], null, [0.034, 0.018, 0.019])];
    for (const dz of [-0.007, 0.007]) out.push(hp(ball(0.0025, 8, 6), k, [-0.081, 0.027, ZC + dz]));
    for (const dz of [-0.012, 0.012]) {
      out.push(hp(ball(0.0058, 12, 8), eye, [-0.022, 0.045, ZC + dz]));
      out.push(hp(new THREE.ConeGeometry(0.0058, 0.032, 12), g, [0.03, 0.056, ZC + dz], [dz * 12, 0, -1.05]));
      out.push(hp(new THREE.ConeGeometry(0.003, 0.008, 8), wt, [-0.07, 0.006, ZC + dz * 1.1], [Math.PI, 0, 0]));
    }
    for (let i = 0; i < 3; i++) out.push(hp(new THREE.ConeGeometry(0.005, 0.014, 4), red, [0.045 + i * 0.013, 0.052 - i * 0.004, ZC], [0, 0, -0.4]));
    return out;
  },
};
/* the gold market's putter: a jewelled crown for a head, inside the same footprint */
PUTTER_HEADS.royal = L => {
  const g = hmat(L.head, { roughness: 0.2, metalness: 0.85, side: THREE.DoubleSide }), velvet = hmat('#6a2fd0', { roughness: 0.85 }), pearl = hmat('#fffdf7', { roughness: 0.15 }), out = [];
  const oval = (r0, r1, y, h, m) => hp(new THREE.CylinderGeometry(r0, r1, h, 40, 1, true), m, [0, y, ZC], null, [1, 1, 0.29]);
  out.push(oval(0.082, 0.082, 0.011, 0.022, g), hp(new THREE.CylinderGeometry(0.081, 0.081, 0.002, 40), g, [0, 0.0015, ZC], null, [1, 1, 0.29]));
  out.push(hp(new THREE.TorusGeometry(0.0815, 0.0032, 8, 44), g, [0, 0.0045, ZC], [AX, 0, 0], [1, 0.29, 1]), hp(new THREE.TorusGeometry(0.0815, 0.0028, 8, 44), g, [0, 0.0215, ZC], [AX, 0, 0], [1, 0.29, 1]));
  out.push(hp(ball(1, 24, 12), velvet, [0, 0.02, ZC], null, [0.076, 0.02, 0.021]));
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 + 0.314, x = Math.cos(a) * 0.079, z = ZC + Math.sin(a) * 0.0215;
    out.push(hp(new THREE.ConeGeometry(0.0085, 0.024, 4), g, [x, 0.034, z], [0, Math.PI / 4, 0]), hp(ball(0.0042, 10, 8), pearl, [x, 0.0475, z]));
  }
  ['#ff3b52', '#38d67a', '#4aa8ff', '#ff3b52', '#38d67a'].forEach((c, i) => {
    const m = glowMat(c, 0.7, { roughness: 0.08 }), x = (i - 2) * 0.028, z = Math.sqrt(1 - (x / 0.082) ** 2) * 0.0238; m.userData.pulse = 0.7;
    for (const s of [-1, 1]) out.push(hp(new THREE.OctahedronGeometry(0.0062), m, [x, 0.013, ZC + s * z], null, [1, 1, 0.22]));
  });
  return out;
};
/* the gold market's ball: royal purple under a gold band, lattice and rubies */
BALL_PATS.royal = (x, b, rnd, star) => {
  x.strokeStyle = b.band; x.lineWidth = 3; x.globalAlpha = 0.8;
  for (let i = -128; i < 384; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.moveTo(i, 128); x.lineTo(i + 128, 0); x.stroke(); }
  x.globalAlpha = 1; x.fillStyle = b.band; x.fillRect(0, 46, 256, 36);
  x.fillStyle = '#fff3c4'; x.fillRect(0, 48, 256, 3); x.fillStyle = '#c69334'; x.fillRect(0, 77, 256, 4);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? b.mark : '#fffdf7'; if (i % 2) poly(x, [[i * 32, 53], [i * 32 + 10, 64], [i * 32, 75], [i * 32 - 10, 64]]); else star(x, i * 32, 64, 10, 4.5); }
};
/* swaps a putter's plain head for its style's model; the plain head and sight line are disposed */
function dressPutter(g, look) {
  if (!g || !look || !PUTTER_HEADS[look.style]) return g;
  const was = g.getObjectByName('head');
  if (was && was.userData.style === look.style) return g;
  for (const o of g.children.slice()) {
    if (!o.isMesh) continue;
    g.remove(o); o.geometry.dispose(); for (const m of [].concat(o.material)) m.dispose();
  }
  const head = new THREE.Group(); head.name = 'head'; head.userData.style = look.style;
  head.add(...PUTTER_HEADS[look.style](look));
  /* the neck: from inside the head up to where the shaft starts */
  head.add(hp(new THREE.CylinderGeometry(0.0072, 0.0085, 0.03, 12), hmat(look.shaft, { metalness: look.metal, roughness: 0.3 }), [HEAD_W * 0.36, HEAD_H - 0.013, -HEAD_D / 2]));
  g.add(head);
  return g;
}
/* the glow of `pulse` materials breathes; returns whether anything in `obj` pulses */
function pulseGroup(obj, t) {
  let any = false;
  if (obj) obj.traverse(o => { const m = o.material; if (o.isMesh && m && m.userData.pulse) { any = true; m.emissiveIntensity = m.userData.pulse * (0.72 + 0.28 * Math.sin(t * 2.6 + o.id)); } });
  return any;
}
/* dresses a ball material from a ball item (map, roughness, metalness, glow); disposes the old map */
function dressBall(m, b) {
  const old = m.map, t = shopBallTexture(b);
  m.map = t; m.roughness = b.rough !== undefined ? b.rough : 0.32; m.metalness = b.metal || 0;
  m.envMap = shopEnv(); m.envMapIntensity = b.metal ? 1 : 0.35;
  m.emissiveMap = b.glow ? t : null; m.emissive.set(b.glow ? '#ffffff' : '#000000'); m.emissiveIntensity = b.glow || 0;
  m.userData.pulse = b.pulse ? b.glow || 0 : 0;
  m.needsUpdate = true;
  if (old && old !== t) old.dispose();
}
/* puts the equipped gear on: putter look and feel, ball skin, and the swing pad's little ball and head */
function applyGear() {
  const p = SHOP_ITEMS[progress.equipped.putter], b = SHOP_ITEMS[progress.equipped.ball];
  delete GEAR.putter.style; delete GEAR.putter.shape;
  Object.assign(GEAR.putter, { shape: 'blade' }, p.look);
  for (const k of Object.keys(FEEL)) delete FEEL[k];
  Object.assign(FEEL, feelOf(p.id));
  Object.assign(GEAR.ball, { base: b.base, band: b.band, mark: b.mark, pat: b.pat });
  if (renderer && scene) { setPutter(GEAR.putter); dressPutter(putter, GEAR.putter); shine(putter); }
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
const COIN_SVG = '<svg class="coin" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="35" r="26" fill="#c69334"/><circle cx="32" cy="30" r="26" fill="#ffd66e" stroke="#dca63f" stroke-width="4"/><circle cx="32" cy="30" r="16" fill="none" stroke="#fff3c4" stroke-width="4"/><path d="M32 20 L35 27 L42 27 L36.5 31.5 L38.5 39 L32 34.5 L25.5 39 L27.5 31.5 L22 27 L29 27 Z" fill="#dca63f"/></svg>';
const CHECK_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 33 L27 46 L51 19" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SHOP_LOCK_SVG = '<svg class="lk" viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="28" width="40" height="30" rx="6" fill="currentColor"/><path d="M20 28 V20 A12 12 0 0 1 44 20 V28" fill="none" stroke="currentColor" stroke-width="7"/></svg>';
const SPARKLE_SVG = '<svg class="spark" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 C34 22 42 30 60 32 C42 34 34 42 32 60 C30 42 22 34 4 32 C22 30 30 22 32 4 Z" fill="#ffd66e" stroke="#dca63f" stroke-width="3" stroke-linejoin="round"/></svg>';
const STAT_ICONS = [
  /* contact: the sweet spot on a face */
  '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="20" width="56" height="24" rx="9" fill="#c9ced6" stroke="#6f7881" stroke-width="4"/><rect x="24" y="22" width="16" height="20" rx="4" fill="#74c465"/><circle cx="32" cy="32" r="4" fill="#fff"/></svg>',
  /* tempo: a metronome */
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 58 L28 8 H36 L44 58 Z" fill="#c9a476" stroke="#8a6538" stroke-width="4" stroke-linejoin="round"/><path d="M32 46 L46 16" stroke="#4a3826" stroke-width="5" stroke-linecap="round"/><circle cx="42" cy="24" r="5" fill="#ef7d6d"/></svg>',
  /* line: the ball rolling dead straight */
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 54 V14" stroke="#6fc0df" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 11"/><path d="M22 18 L32 6 L42 18" fill="none" stroke="#4a94b5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="52" r="9" fill="#fffdf7" stroke="#e6d2ab" stroke-width="3"/></svg>',
];

/* ---- the studio: shop pictures, drawn by the game's renderer ----
   The view canvas sits under the opaque shop scene, so its bottom-left corner is scratch space:
   render the item there, copy the pixels into a 2D canvas in the same task, put things back. */
let studio = null;
function shadowBlobTex() {
  return canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(74,53,35,0.45)'); g.addColorStop(1, 'rgba(74,53,35,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
}
function shopStudio() {
  if (studio) return studio;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.01, 20);
  s.add(new THREE.HemisphereLight(0xfff4e0, 0x8a7360, 1.3));
  const key = new THREE.DirectionalLight(0xffe2b8, 2.2); key.position.set(1.2, 2, 2); s.add(key);
  const rim = new THREE.DirectionalLight(0xcfeeff, 0.6); rim.position.set(-2, 1, -1.5); s.add(rim);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowBlobTex(), transparent: true, depthWrite: false, toneMapped: false }));
  blob.rotation.x = -Math.PI / 2; s.add(blob);
  const ballGeo = new THREE.SphereGeometry(BALL_R, 40, 28);
  const tee = new THREE.Group(), wood = mat('#e9b872', { roughness: 0.6 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.009, 0.014, 20), wood); cup.position.y = -0.007;
  const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.002, 0.07, 12), wood); peg.position.y = -0.049;
  tee.add(cup, peg);
  studio = { scene: s, cam, blob, ballGeo, tee, wood, item: null, itemId: null, ballId: null, v: new THREE.Vector4(), sc: new THREE.Vector4() };
  return studio;
}
/* builds (or reuses) the model for an item. Putters stand at address with a ball; balls sit on a tee. */
function studioModel(id, big) {
  const st = shopStudio(), it = SHOP_ITEMS[id], key = id + (big ? '+' + progress.equipped.ball : '');
  if (st.itemId === key) return st.item;
  if (st.item) {
    st.scene.remove(st.item);
    st.item.traverse(o => {
      if (!o.geometry || o.material === st.wood) return;
      if (o.geometry !== st.ballGeo) o.geometry.dispose();
      for (const m of [].concat(o.material)) { if (m.map) m.map.dispose(); m.dispose(); }
    });
  }
  const g = new THREE.Group();
  if (it.kind === 'putter') {
    /* the face looks down +z, the shaft rises toward the player at +x; the big picture sets your
       own ball up in front of the face */
    const p = dressPutter(buildPutter(it.look), it.look); p.visible = true;
    shine(p);
    g.add(p);
    if (big) {
      const ball = new THREE.Mesh(st.ballGeo, new THREE.MeshStandardMaterial({ roughness: 0.32 }));
      dressBall(ball.material, SHOP_ITEMS[progress.equipped.ball]);
      ball.position.set(-HEAD_W * 0.42, BALL_R, BALL_R + 0.055); ball.rotation.y = -0.6;
      g.add(ball);
    }
  } else {
    const ball = new THREE.Mesh(st.ballGeo, new THREE.MeshStandardMaterial({ roughness: 0.32 }));
    dressBall(ball.material, it);
    ball.position.y = BALL_R + 0.002;
    g.add(ball, st.tee);
  }
  g.userData.kind = it.kind;
  st.scene.add(g);
  st.item = g; st.itemId = key;
  return g;
}
/* frames the model and draws it into a 2D canvas of w x h stage px */
function studioShot(canvas, id, w, h, spin, big, bg) {
  if (!renderer) return;
  const st = shopStudio(), g = studioModel(id, big), cam = st.cam;
  const k = SHOTS[g.userData.kind + (big ? 'Big' : '')];
  cam.fov = k.fov; cam.aspect = w / h; cam.updateProjectionMatrix();
  if (k.pos) {
    g.rotation.y = k.yaw + spin;
    st.blob.scale.set(k.blob[0], k.blob[1], 1); st.blob.position.set(k.blob[2], 0.0005, k.blob[3]);
    cam.position.fromArray(k.pos); cam.lookAt(k.look[0], k.look[1], k.look[2]);
  } else {
    const fitKey = w + 'x' + h;
    if (!g.userData[fitKey]) {
      g.rotation.y = k.yaw; g.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(k.on ? g.getObjectByName(k.on) : g), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
      const half = Math.min(k.fov / 2, Math.atan(Math.tan(k.fov / 2 * Math.PI / 180) * cam.aspect) * 180 / Math.PI) * Math.PI / 180;
      const dist = sz.length() / 2 / Math.sin(half) * k.fit, dir = new THREE.Vector3().fromArray(k.dir).normalize();
      const hb = new THREE.Box3().setFromObject(g.getObjectByName('head')), hc = hb.getCenter(new THREE.Vector3()), hs = hb.getSize(new THREE.Vector3());
      g.userData[fitKey] = { pos: c.clone().addScaledVector(dir, dist), look: c.clone().add(new THREE.Vector3(0, sz.length() * k.drop, 0)), c: hc, sz: hs };
    }
    const f = g.userData[fitKey];
    g.rotation.y = k.yaw + spin;
    st.blob.scale.set(Math.max(f.sz.x, 0.1) * k.blob[0], Math.max(f.sz.z, 0.08) * k.blob[1], 1); st.blob.position.set(f.c.x, 0.0005, f.c.z);
    cam.position.copy(f.pos); cam.lookAt(f.look);
  }
  st.scene.background = (st.scene.background || new THREE.Color()).set(bg);
  studioDraw(canvas, st.scene, cam, w, h);
}
function studioDraw(canvas, scn, cam, w, h) {
  const st = shopStudio(), pr = renderer.getPixelRatio();
  renderer.getViewport(st.v); renderer.getScissor(st.sc);
  const scissor = renderer.getScissorTest();
  renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setScissorTest(true);
  renderer.render(scn, cam);
  const cw = Math.round(w * pr), ch = Math.round(h * pr);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const x = canvas.getContext('2d');
  x.clearRect(0, 0, cw, ch);
  x.drawImage(view, 0, view.height - ch, cw, ch, 0, 0, cw, ch);
  renderer.setViewport(st.v); renderer.setScissor(st.sc); renderer.setScissorTest(scissor);
}
/* camera for each picture. Balls: position, look-at and shadow blob [sx, sz, x, z]. Putters frame
   themselves (their size is the game's business): look along `dir` at the head (or the whole
   club), far enough to fit it, `drop` lowers the subject in the frame. */
const SHOTS = {
  putter: { dir: [0.22, 0.5, 0.84], fov: 30, yaw: 0.55, on: 'head', fit: 0.92, drop: 0.25, blob: [1.4, 1.6] },
  putterBig: { dir: [0.34, 0.42, 0.84], fov: 30, yaw: 0.45, on: 'head', fit: 1.4, drop: 0.1, blob: [1.6, 3.2] },
  ball: { pos: [0, 0.115, 0.44], look: [0, 0.025, 0], fov: 30, yaw: -0.35, blob: [0.16, 0.16, 0, 0] },
  ballBig: { pos: [0, 0.12, 0.36], look: [0, 0.03, 0], fov: 30, yaw: -0.35, blob: [0.16, 0.16, 0, 0] },
};
const THUMB_W = { putter: 132, ball: 108, gold: 168 }, THUMB_H = 150, VIEW_W = 340, VIEW_H = 230;
const thumbCache = {};
function thumbFor(id) {
  const it = SHOP_ITEMS[id];
  if (!thumbCache[id]) { const c = document.createElement('canvas'); if (it.gold) goldThumb(c, id); else studioShot(c, id, THUMB_W[it.kind], THUMB_H, 0, false, '#383d47'); thumbCache[id] = c; }
  const c = document.createElement('canvas'), src = thumbCache[id];
  c.className = 'thumb'; c.width = src.width; c.height = src.height;
  if (src.width) c.getContext('2d').drawImage(src, 0, 0);
  return c;
}

/* ---- the shop scene ----
   Four tabs: putters, balls, mulligan packs, the gold market. All but the packs show a page of cards
   at a time (wordless arrows, dots, or a swipe across the grid); packs fit on one page. */
const TOKEN_SVG = '<svg class="tok" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="35" r="26" fill="#3f83a2"/><circle cx="32" cy="30" r="26" fill="#6fc0df" stroke="#4a94b5" stroke-width="4"/><path d="M24 22 A12 12 0 1 1 21 36" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/><path d="M17 15 L24 23 L32 18" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARROW_SVG = '<svg class="arr" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 32 H48 M34 17 L50 32 L34 47" fill="none" stroke="#6f7881" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PER_PAGE = { putter: 10, ball: 12, mull: 3, gold: 8 };
const shopList = kind => kind === 'putter' ? PUTTERS : kind === 'ball' ? BALLS : kind === 'gold' ? GOLD : PACKS;
const shopUi = { tab: 'putter', sel: { putter: null, ball: null, mull: 'm10', gold: 'g1' }, page: { putter: 0, ball: 0, mull: 0, gold: 0 }, spin: 0, raf: 0, last: 0, swipe: null, swiped: 0 };
const shopPages = (kind = shopUi.tab) => Math.ceil(shopList(kind).length / PER_PAGE[kind]);
/* the card a coin tab opens on: the worn one, or the starter while gold gear is worn (its card is in the market) */
const tabGear = kind => { const id = progress.equipped[kind]; return SHOP_ITEMS[id].gold ? STARTER[kind] : id; };
const pageOf = (kind, id) => Math.max(0, Math.floor(shopList(kind).findIndex(it => it.id === id) / PER_PAGE[kind]));
function openShop() {
  sfx('tap');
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
function packArt(pk) {
  const n = pk.n >= 25 ? 5 : pk.n >= 10 ? 3 : 1;
  let g = '';
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0 : (i - (n - 1) / 2) * 22, y = 18 - Math.abs(i - (n - 1) / 2) * 10;
    g += `<g transform="translate(${50 + x} ${30 + y})">${TOKEN_SVG.replace('<svg class="tok" viewBox="0 0 64 64" aria-hidden="true">', '<svg width="64" height="64" viewBox="0 0 64 64">')}</g>`;
  }
  return `<svg class="pack" viewBox="0 0 164 120" aria-hidden="true">${g}</svg>`;
}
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
      b.innerHTML = `<span class="art">${packArt(it)}<span class="plus">+${it.n}</span></span><span class="tag">${COIN_SVG}<span class="n">${it.price}</span></span>`;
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
    tag.innerHTML = eq ? CHECK_SVG : own ? '' : COIN_SVG + `<span class="n">${it.price}</span>`;
    if (own && !eq) tag.className = 'tag none';
    b.append(tag);
    if (it.price >= PREMIUM) b.insertAdjacentHTML('beforeend', SPARKLE_SVG);
    shopGrid.append(b);
  });
  /* the pager: arrows wrap around, dots show where you are */
  shopPager.classList.toggle('one', pages < 2);
  shopDots.innerHTML = Array.from({ length: pages }, (_, n) => `<i class="${n === pg ? 'on' : ''}"></i>`).join('');
  shopDots.setAttribute('aria-label', 'page ' + (pg + 1) + ' of ' + pages);
  shopStage.classList.toggle('mull', kind === 'mull');
  if (kind === 'mull') {
    const pk = PACKS.find(p => p.id === sel) || PACKS[1], poor = progress.coins < pk.price, now = progress.mulligans;
    shopMullArt.innerHTML = packArt(pk) + `<span class="plus">+${pk.n}</span>`;
    shopStats.innerHTML = `<div class="tokens" aria-label="mulligans ${now}, then ${Math.min(MULL_MAX, now + pk.n)}">${TOKEN_SVG}<span class="n">${now}</span>${ARROW_SVG}${TOKEN_SVG}<span class="n up">${Math.min(MULL_MAX, now + pk.n)}</span></div>`;
    shopAction.className = 'btn' + (poor ? ' locked' : ' go');
    shopAction.setAttribute('aria-label', 'buy for ' + pk.price);
    shopAction.innerHTML = COIN_SVG + `<span class="n">${pk.price}</span>` + (poor ? SHOP_LOCK_SVG : '');
    renderWallet();
    return;
  }
  if (kind === 'gold') { goldPanel(SHOP_ITEMS[sel]); shopWake(); return; }
  /* the preview panel: stats against the equipped putter, or the ball's colours */
  const it = SHOP_ITEMS[sel], eqIt = SHOP_ITEMS[progress.equipped[kind]];
  if (kind === 'putter') {
    shopStats.innerHTML = STAT_ICONS.map((icon, k) => {
      const lv = it.f[k] + 1, was = eqIt.f[k] + 1;
      return `<div class="stat" aria-label="forgiveness ${lv} of 5">${icon}<span class="pips">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= Math.min(lv, was) ? 'on' : n <= lv ? 'on up' : n <= was ? 'down' : ''}"></i>`).join('')}</span></div>`;
    }).join('');
  } else {
    const sw = it.pat === 'rainbow' || it.pat === 'holo' ? ['#ef7d6d', '#ffd66e', '#74c465', '#6fc0df'] : [it.base, it.band, it.mark];
    shopStats.innerHTML = `<div class="swatches" aria-label="colours">${sw.map(c => `<i style="background:${c}"></i>`).join('')}</div>` + (it.price >= PREMIUM ? `<div class="sparks" aria-label="premium">${SPARKLE_SVG}${SPARKLE_SVG}${SPARKLE_SVG}</div>` : '');
  }
  const own = owns(sel), eq = isEquipped(sel), poor = !own && progress.coins < it.price;
  shopAction.className = 'btn' + (eq ? ' eq' : own ? '' : poor ? ' locked' : ' go');
  shopAction.setAttribute('aria-label', eq ? 'equipped' : own ? 'equip' : 'buy for ' + it.price);
  shopAction.innerHTML = eq || own ? CHECK_SVG : COIN_SVG + `<span class="n">${it.price}</span>` + (poor ? SHOP_LOCK_SVG : '');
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
  studioShot(shopView, id, VIEW_W, VIEW_H, shopUi.spin, true, '#30343d');
}
/* the preview turns slowly while the shop is open (still under reduced motion); glowing gear breathes */
function shopLoop(now) {
  shopUi.raf = 0;
  if (currentScene !== 'shop') return;
  const dt = shopUi.last ? Math.min(0.1, (now - shopUi.last) / 1000) : 0;
  shopUi.last = now;
  shopUi.spin = Math.sin(now / 1000 * 0.7) * (shopUi.tab === 'ball' ? 1.6 : 0.35) + (shopUi.tab === 'ball' ? now / 1000 * 0.4 : 0);
  if (studio) pulseGroup(studio.item, now / 1000);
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
const GOLD_CELLS = ['glow', 'star', 'spark', 'flame', 'flake', 'coin', 'smoke', 'drop'];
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
  const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 56), glowFlat(c, 0, plain ? { blending: THREE.NormalBlending } : null)); m.rotation.x = -Math.PI / 2; m.position.y = 0.008; m.renderOrder = 4; g.add(m);
  return t => { const k = (t - t0) / len; m.visible = k > 0 && k < 1; m.scale.setScalar(r0 + (r1 - r0) * Math.sqrt(clamp(k, 0, 1)) + 1e-4); m.material.opacity = 0.9 * (1 - clamp(k, 0, 1)); };
}
const stillRing = (r, at, plain, o, n = 12, R = 0.15) => ringOf(n, a => goldBit(r, plain, Object.assign({ x: at.x + Math.cos(a) * R, y: at.y + 0.03, z: at.z + Math.sin(a) * R, life: 1.6, s0: 0.06 }, o)));
const GOLD_SINKS = {
  splash: { dur: 1.3, hero: 0.35, still: (r, at) => stillRing(r, at, 1, { cell: 'drop', c0: '#8fdcff' }),
    make(r, g, at) {
      const w = [goldWave(g, '#dff8ff', 0.09, 0.26, 0, 0.55, 1), goldWave(g, '#7fd4ff', 0.09, 0.34, 0.12, 0.7, 1), goldWave(g, '#dff8ff', 0.08, 0.22, 0.34, 0.6, 1)];
      const pool = new THREE.Mesh(new THREE.CircleGeometry(CUP_R * 0.97, 40), new THREE.MeshBasicMaterial({ color: '#2f9fe0', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false })); pool.rotation.x = -Math.PI / 2; g.add(pool);
      /* the crown: a thrown-up sheet of water with a scalloped lip */
      const geo = new THREE.CylinderGeometry(1, 0.62, 1, 48, 4, true).translate(0, 0.5, 0), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.7) p.setY(i, p.getY(i) + 0.22 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 9));
      const crown = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#9be2ff', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); g.add(crown);
      let done = 0;
      return t => {
        w.forEach(f => f(t)); const u = t / 0.62;
        crown.visible = u < 1; crown.scale.set(0.075 + 0.075 * ease(u * 1.3), Math.max(0.001, 0.17 * Math.sin(Math.min(1, u) * Math.PI)), 0.075 + 0.075 * ease(u * 1.3)); crown.material.opacity = 0.6 * (1 - ease(u));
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

/* ---- flags: a worn flag swaps the whole stick and dresses the rim; the hole's number stays on the cloth ---- */
function goldCloth(w, h, draw, n) {
  const geo = new THREE.PlaneGeometry(w, h, 14, 6).translate(w / 2, -h / 2, 0), out = [];
  for (const flip of [0, 1]) {
    const t = canvasTex(256, 176, x => draw(x, n)); t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; t.repeat.set(flip ? -1 : 1, 1); t.offset.set(flip ? 1 : 0, 0);
    /* the back face is mirrored by the camera already: drawn mirrored again, so the number reads right */
    const f = new THREE.Mesh(geo, waveMat(mat('#ffffff', { map: t, alphaTest: 0.5, side: flip ? THREE.BackSide : THREE.FrontSide, roughness: 0.8 }))); f.position.set(0.008, 0.71, 0); f.castShadow = !flip; f.name = 'gold-cloth'; out.push(f);
  }
  return out;
}
const GOLD_FLAGS = {
  skull(fg, cup, n) {
    const wood = mat('#6b4526', { roughness: 0.8 }), gold = mat('#f0c24a', { metalness: 0.85, roughness: 0.25 });
    fg.add(hp(new THREE.CylinderGeometry(0.0085, 0.0095, 0.84, 12), wood, [0, 0.31, 0]), hp(ball(0.017), gold, [0, 0.742, 0]), hp(new THREE.TorusGeometry(0.0115, 0.0035, 8, 16), gold, [0, 0.52, 0], [AX, 0, 0]));
    fg.add(...goldCloth(0.31, 0.21, (x, num) => {
      const R = rng32(4); x.fillStyle = '#17161c'; x.beginPath(); x.moveTo(0, 0); x.lineTo(244, 0);
      for (let y = 0; y <= 176; y += 11) x.lineTo(256 - R() * 30, y);
      for (let u = 240; u >= 0; u -= 16) x.lineTo(u, 176 - R() * 14);
      x.closePath(); x.fill();
      x.strokeStyle = x.fillStyle = '#fffdf7'; x.lineWidth = 13; x.lineCap = 'round';
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(84 - s * 54, 104); x.lineTo(84 + s * 54, 150); x.stroke(); for (const [a, b] of [[-54 * s, 104], [54 * s, 150]]) { disc(x, 84 + a, b - 7, 8.5); disc(x, 84 + a, b + 7, 8.5); } }
      x.beginPath(); x.ellipse(84, 62, 42, 39, 0, 0, TAU); x.fill(); x.beginPath(); x.roundRect(60, 86, 48, 32, 8); x.fill();
      x.fillStyle = '#17161c'; disc(x, 68, 66, 11.5); disc(x, 100, 66, 11.5); poly(x, [[84, 78], [77, 91], [91, 91]]); for (const u of [72, 84, 96]) x.fillRect(u - 1.5, 101, 3, 17);
      x.fillStyle = '#ffd66e'; x.font = '900 76px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(num, 187, 88, 84);
    }, n));
    /* a rope round the rim, and a few doubloons */
    const rope = mat('#ffffff', { map: canvasTex(64, 16, x => { x.fillStyle = '#d9b26e'; x.fillRect(0, 0, 64, 16); x.strokeStyle = '#8a6030'; x.lineWidth = 4; for (let i = -16; i < 80; i += 16) { x.beginPath(); x.moveTo(i, 16); x.lineTo(i + 16, 0); x.stroke(); } }), roughness: 0.9 }); rope.map.wrapS = THREE.RepeatWrapping; rope.map.repeat.set(12, 1);
    cup.add(hp(new THREE.TorusGeometry(CUP_R + 0.012, 0.006, 8, 72), rope, [0, 0.003, 0], [AX, 0, 0]));
    ringOf(5, (a, i) => cup.add(hp(new THREE.CylinderGeometry(0.012, 0.012, 0.003, 18), gold, [Math.cos(a + 0.5) * (0.142 + i % 2 * 0.014), 0.004, Math.sin(a + 0.5) * (0.142 + i % 2 * 0.014)])));
  },
  /* the members' pin: brass stick, deep green silk, an ivory number in a laurel */
  club(fg, cup, n) {
    const brass = mat('#c9a24b', { metalness: 0.9, roughness: 0.26 }), dark = mat('#8a6a2a', { metalness: 0.9, roughness: 0.35 });
    fg.add(hp(new THREE.CylinderGeometry(0.0065, 0.0075, 0.84, 16), brass, [0, 0.31, 0]), hp(ball(0.0135), brass, [0, 0.752, 0]), hp(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 20), dark, [0, 0.734, 0]));
    for (const y of [0.09, 0.105, 0.485]) fg.add(hp(new THREE.TorusGeometry(0.0085, 0.002, 8, 20), dark, [0, y, 0], [AX, 0, 0]));
    fg.add(...goldCloth(0.3, 0.2, (x, num) => {
      x.fillStyle = '#c9a24b'; x.fillRect(0, 0, 256, 176); x.fillStyle = '#123f2c'; x.fillRect(0, 7, 249, 162);
      x.strokeStyle = 'rgba(201,162,75,.75)'; x.lineWidth = 2.5; x.strokeRect(12, 18, 226, 140);
      x.fillStyle = '#d9b765';
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = Math.PI / 2 - s * (0.35 + i * 0.27), px = 125 + Math.cos(a) * 60, py = 86 + Math.sin(a) * 56; for (const o of [-0.55, 0.55]) { x.save(); x.translate(px, py); x.rotate(a - s * Math.PI / 2 + o); x.beginPath(); x.ellipse(8, 0, 9.5, 3.6, 0, 0, TAU); x.fill(); x.restore(); } }
      x.fillStyle = '#f6efdd'; x.font = '700 78px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(num, 125, 90, 84);
    }, n));
    /* a brass collar round the cup, engraved with ticks */
    const collar = new THREE.Mesh(new THREE.RingGeometry(CUP_R + 0.001, CUP_R + 0.022, 64), brass); collar.rotation.x = -Math.PI / 2; collar.position.y = 0.0035; collar.receiveShadow = true; cup.add(collar);
    const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.009, 0.0008, 0.0016), dark, 36), o = new THREE.Object3D(); ringOf(36, (a, i) => { o.position.set(Math.cos(a) * (CUP_R + 0.0115), 0.004, Math.sin(a) * (CUP_R + 0.0115)); o.rotation.set(0, -a, 0); o.updateMatrix(); ticks.setMatrixAt(i, o.matrix); }); cup.add(ticks);
  },
  torch(fg, cup, n) {
    const iron = mat('#33343c', { metalness: 0.7, roughness: 0.4 });
    fg.add(hp(new THREE.CylinderGeometry(0.008, 0.01, 0.82, 12), iron, [0, 0.3, 0]), hp(new THREE.CylinderGeometry(0.036, 0.013, 0.05, 10, 1, true), Object.assign(iron.clone(), { side: THREE.DoubleSide }), [0, 0.73, 0]), hp(new THREE.TorusGeometry(0.036, 0.004, 8, 20), iron, [0, 0.755, 0], [AX, 0, 0]));
    ringOf(5, a => fg.add(hp(new THREE.ConeGeometry(0.005, 0.03, 6), iron, [Math.cos(a) * 0.037, 0.769, Math.sin(a) * 0.037])));
    for (const [c, s, a] of [['#ff5a1a', 1, 0.75], ['#ffb02e', 0.7, 0.85], ['#fff3b0', 0.4, 0.95]]) { const f = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.13], [0.012, 0.095], [0.027, 0.055], [0.033, 0.03], [0.025, 0.008], [0.001, 0]].map(([p, q]) => new THREE.Vector2(p * s, q * s)), 16), glowFlat(c, a, { blending: THREE.NormalBlending, side: THREE.FrontSide })); f.position.y = 0.745; f.name = 'gold-flame'; f.renderOrder = 3; fg.add(f); }
    const cloth = goldCloth(0.29, 0.19, (x, num) => {
      const g = x.createLinearGradient(0, 0, 0, 176); g.addColorStop(0, '#ffb02e'); g.addColorStop(0.55, '#ef4a1a'); g.addColorStop(1, '#8e1608'); x.fillStyle = g;
      x.beginPath(); x.moveTo(0, 0); x.lineTo(200, 0); x.quadraticCurveTo(222, 20, 256, 22); x.quadraticCurveTo(206, 44, 214, 66); x.quadraticCurveTo(222, 84, 250, 90); x.quadraticCurveTo(200, 104, 210, 128); x.quadraticCurveTo(214, 146, 238, 158); x.quadraticCurveTo(190, 156, 176, 176); x.lineTo(0, 176); x.fill();
      x.strokeStyle = '#ffe27a'; x.lineWidth = 7; x.strokeRect(9, 9, 150, 158); x.fillStyle = '#fffdf7'; x.font = '900 118px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(num, 86, 94, 126);
    }, n); for (const f of cloth) f.position.y = 0.66; fg.add(...cloth);
    const lava = new THREE.Mesh(new THREE.RingGeometry(CUP_R + 0.001, CUP_R + 0.05, 56), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, x => { const R = rng32(8); x.translate(128, 128); const g = x.createRadialGradient(0, 0, 80, 0, 0, 128); g.addColorStop(0, 'rgba(255,214,90,1)'); g.addColorStop(0.3, 'rgba(255,110,20,.95)'); g.addColorStop(1, 'rgba(190,20,0,0)'); x.fillStyle = g; x.fillRect(-128, -128, 256, 256); x.strokeStyle = 'rgba(60,14,4,.75)'; x.lineWidth = 3; for (let i = 0; i < 34; i++) { const a = R() * TAU; x.beginPath(); x.moveTo(Math.cos(a) * 88, Math.sin(a) * 88); x.lineTo(Math.cos(a + 0.12) * 108, Math.sin(a + 0.12) * 108); x.lineTo(Math.cos(a - 0.05) * 122, Math.sin(a - 0.05) * 122); x.stroke(); } }), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    lava.rotation.x = -Math.PI / 2; lava.position.y = 0.004; lava.renderOrder = 2; cup.add(lava);
    fg.userData.flame = 0.79;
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
  if (goldWorn('ball').gold && !party.on) {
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
const GOLD_SVG = '<svg class="gold" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="22" fill="#c69334"/><circle cx="32" cy="30" r="22" fill="#ffd66e" stroke="#dca63f" stroke-width="4"/><circle cx="25" cy="24" r="3" fill="#dca63f"/><circle cx="37" cy="22" r="3" fill="#dca63f"/><circle cx="31" cy="33" r="3" fill="#dca63f"/><circle cx="41" cy="34" r="3" fill="#dca63f"/><circle cx="23" cy="36" r="3" fill="#dca63f"/></svg>';
/* the done card's three goals in one medal */
const GOALS_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="17" r="12" fill="#6fc0df"/><circle cx="16" cy="44" r="12" fill="#ef7d6d"/><circle cx="48" cy="44" r="12" fill="#ffd66e"/><path d="M26 17 L31 22 L39 12 M10 44 L15 49 L23 39 M42 44 L47 49 L55 39" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const kindSvg = k => ({
  trail: '<svg viewBox="0 0 64 64"><path d="M4 50 Q20 54 34 38" stroke="#ffd66e" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="44" cy="26" r="15" fill="#fff"/></svg>',
  sink: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="46" rx="26" ry="10" fill="#0d0e12" stroke="#fff" stroke-width="5"/><path d="M32 6 V32 M20 22 L32 36 L44 22" stroke="#6fc0df" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ace: BIRD_SVG.ace, flag: FLAG_SVG.replace('#4a3826', '#fff'),
  ball: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#fff"/><circle cx="24" cy="24" r="3" fill="#9aa3b0"/><circle cx="38" cy="24" r="3" fill="#9aa3b0"/><circle cx="31" cy="36" r="3" fill="#9aa3b0"/></svg>',
  putter: '<svg viewBox="0 0 64 64"><path d="M50 6 L34 48" stroke="#d9dee6" stroke-width="7" stroke-linecap="round"/><rect x="8" y="44" width="34" height="14" rx="5" fill="#fff"/></svg>',
})[k];
const featIcon = (feat, f) => feat.kind === 'ace' ? BIRD_SVG.ace : feat.kind === 'goals' ? GOALS_SVG : feat.kind === 'course' ? GOLD_SVG + FLAG_SVG.replace('#4a3826', '#d9dee6') : GOLD_SVG + (lookOf(worldOf(f.c)).icon || '');
function goldCard(b, it, i, sel) {
  const own = owns(it.id), eq = isEquipped(it.id), f = !own && it.feat ? goldFeat(progress, it.feat) : null, shut = f && f.n < f.of, poor = !own && (shut || goldLeft(progress) < it.price);
  b.className = 'card' + (own ? ' owned' : '') + (eq ? ' equipped' : '') + (it.id === sel ? ' sel' : '') + (poor ? ' poor' : '');
  b.setAttribute('aria-label', 'gold ' + it.kind + ' ' + (i + 1) + (eq ? ', equipped' : own ? ', owned' : ', costs ' + it.price + ' gold balls') + (f ? ', done ' + f.n + ' of ' + f.of : ''));
  b.append(thumbFor(it.id));
  b.insertAdjacentHTML('beforeend', `<span class="kind">${kindSvg(it.kind)}</span>` + (shut ? `<span class="feat">${SHOP_LOCK_SVG}${featIcon(it.feat, f)}<span>${f.n}/${f.of}</span></span>` : '')
    + `<span class="tag${own && !eq ? ' none' : ''}">${eq ? CHECK_SVG : own ? '' : GOLD_SVG + `<span class="n">${it.price}</span>`}</span>` + (it.price >= 50 ? SPARKLE_SVG : ''));
}
function goldPanel(it) {
  const own = owns(it.id), eq = isEquipped(it.id), left = goldLeft(progress), f = it.feat ? goldFeat(progress, it.feat) : null, poor = left < it.price || f && f.n < f.of;
  const meter = (icon, n, of, label) => `<div class="meter${n >= of ? ' met' : ''}" aria-label="${label} ${n} of ${of}">${icon}<span class="bar"><i style="width:${Math.min(100, n / of * 100)}%"></i></span><span class="n">${n}/${of}</span></div>`;
  shopStats.innerHTML = own ? `<div class="sparks" aria-label="yours">${SPARKLE_SVG}${SPARKLE_SVG}${SPARKLE_SVG}</div>` : meter(GOLD_SVG, Math.min(left, it.price), it.price, 'gold balls') + (f ? meter(featIcon(it.feat, f), f.n, f.of, 'done') : '');
  shopAction.className = 'btn' + (eq ? ' eq' : own ? '' : poor ? ' locked' : ' go');
  shopAction.setAttribute('aria-label', eq ? 'take off' : own ? 'equip' : 'buy for ' + it.price + ' gold balls');
  shopAction.innerHTML = own ? CHECK_SVG : GOLD_SVG + `<span class="n">${it.price}</span>` + (poor ? SHOP_LOCK_SVG : '');
}

/* ---- the shop: the little stage every effect plays on, before it is bought ---- */
let goldStage = null;
const GOLD_CAMS = { trail: [[0, 0.52, 0.76], [0, 0, 0.03]], ball: [[0, 0.17, 0.3], [0, 0.03, 0]], sink: [[0, 0.44, 0.62], [0, 0.045, 0]], ace: [[0, 0.68, 1.16], [0, 0.25, 0]], flag: [[0.16, 0.6, 1.16], [0.13, 0.42, 0]] };
function goldStageGet() {
  if (goldStage) return goldStage;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.01, 20);
  s.add(new THREE.HemisphereLight(0xfff4e0, 0x55606e, 1.5)); const key = new THREE.DirectionalLight(0xffe2b8, 2.4); key.position.set(1.2, 2, 1.6); s.add(key);
  const turf = new THREE.Mesh(new THREE.RingGeometry(CUP_R, 0.95, 72, 1), new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(256, 256, x => { const r = rng32(3); x.fillStyle = '#2f7d3a'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 32) { x.fillStyle = i % 64 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; x.fillRect(i, 0, 32, 256); } for (let i = 0; i < 5000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,200,.07)' : 'rgba(0,20,0,.12)'; x.fillRect(r() * 256, r() * 256, 1.5, 1.5); } }) }));
  turf.rotation.x = -Math.PI / 2;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(CUP_R, 40), turf.material); lid.rotation.x = -Math.PI / 2;
  const cup = new THREE.Group(), white = mat('#f4f1ea', { side: THREE.BackSide }); cup.add(new THREE.Mesh(new THREE.CylinderGeometry(CUP_R, CUP_R, CUP_SINK, 48, 1, true).translate(0, -CUP_SINK / 2, 0), white));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(CUP_R, 40), mat('#2b2620')); floor.rotation.x = -Math.PI / 2; floor.position.y = -CUP_SINK; cup.add(floor);
  const rim = new THREE.Mesh(new THREE.RingGeometry(CUP_R, CUP_R + 0.005, 56), mat('#ffffff')); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.002; cup.add(rim);
  const b = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 32, 24), new THREE.MeshStandardMaterial({ roughness: 0.32 })), shade = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshBasicMaterial({ map: shadowBlobTex(), transparent: true, depthWrite: false })), crown = goldCrownMesh();
  shade.rotation.x = -Math.PI / 2; shade.position.y = 0.003;
  s.add(turf, lid, cup, b, shade, crown);
  goldStage = { scene: s, cam, rig: goldRig(s, cam), cup, lid, ball: b, shade, crown, flag: null, dress: null, id: null, skin: null, t: 0, shot: 0 };
  return goldStage;
}
function goldStageSet(id) {
  const st = goldStageGet(), it = SHOP_ITEMS[id], cam = GOLD_CAMS[it.kind], skin = it.kind === 'ball' ? id : progress.equipped.ball;
  goldRigClear(st.rig); st.rig.rnd = rng32(11); st.id = id; st.t = 0; st.shot = 0;
  if (st.skin !== skin) { dressBall(st.ball.material, SHOP_ITEMS[skin]); st.skin = skin; }
  for (const g of [st.flag, st.dress]) if (g) { st.scene.remove(g); disposeGroup(g); }
  st.flag = st.dress = null;
  if (it.kind === 'flag') { st.flag = new THREE.Group(); st.dress = new THREE.Group(); goldDressFlag(st.flag, st.dress, '9', it.style); st.scene.add(st.flag, st.dress); }
  st.cup.visible = it.kind !== 'trail' && it.kind !== 'ball'; st.lid.visible = !st.cup.visible; st.crown.visible = false;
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
    if (it.kind === 'ball') goldCrownPose(st.crown, X(u), 0, Z(u), calm ? 0 : t);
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
  st.cam.aspect = w / h; st.cam.updateProjectionMatrix(); st.scene.background = (st.scene.background || new THREE.Color()).set(bg);
  studioDraw(canvas, st.scene, st.cam, w, h);
}
/* a card's picture: the effect stopped at its best moment. The putter has the club studio's own */
const GOLD_SNAP = { trail: 1.5, ball: 0.04, flag: 0.6, splash: 1, kintsugi: 1.6, frost: 1.35, ghost: 1.6, treasure: 1.15, fireworks: 2.8, ufo: 2, volcano: 2.1, dragon: 2.55 };
function goldThumb(canvas, id) {
  const it = SHOP_ITEMS[id];
  if (it.kind === 'putter') { studioShot(canvas, id, THUMB_W.gold, THUMB_H, 0, false, '#262a33'); return; }
  goldStageSet(id);
  for (let i = Math.round((GOLD_SNAP[it.style] || GOLD_SNAP[it.kind]) * 50); i > 0; i--) goldStageStep(0.02, false);
  goldStageDraw(canvas, THUMB_W.gold, THUMB_H, '#262a33');
  goldStageGet().id = null;
}
/* the panel's picture: set up when the choice changes, moved on by the shop's loop, still under reduced motion */
function goldPreview(id) {
  const st = goldStageGet();
  if (st.id !== id) { goldStageSet(id); goldStageStep(0, reducedMotion()); }
  goldStageDraw(shopView, VIEW_W, VIEW_H, '#1d2129');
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
  holeDone.insertAdjacentHTML('beforeend', `<div class="chip" id="doneCoins" aria-label="coins won">${COIN_SVG}<span class="n">+0</span></div>`);
  shopBtn.addEventListener('click', openShop);
  shopBack.addEventListener('click', () => { sfx('tap'); showWorlds(); });
  shopTabPutters.addEventListener('click', () => shopSetTab('putter'));
  shopTabBalls.addEventListener('click', () => shopSetTab('ball'));
  shopTabMull.addEventListener('click', () => shopSetTab('mull'));
  shopTabGold.addEventListener('click', () => shopSetTab('gold'));
  shopPrev.addEventListener('click', () => shopGoPage(shopUi.page[shopUi.tab] - 1));
  shopNext.addEventListener('click', () => shopGoPage(shopUi.page[shopUi.tab] + 1));
  shopGrid.addEventListener('pointerdown', shopSwipeDown);
  shopGrid.addEventListener('pointerup', shopSwipeUp);
  shopGrid.addEventListener('pointercancel', () => { shopUi.swipe = null; });
  /* every later setPutter (the shop's own, or a left-hander swap) gets its style's head back */
  const plainSetPutter = setPutter;
  setPutter = gear => { plainSetPutter(gear); dressPutter(putter, gear); shine(putter); startGlow(); };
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
  mapCoinsN.textContent = progress.coins;
  shopCoinsN.textContent = progress.coins;
  shopMullN.textContent = progress.mulligans;
  goldLeftN.textContent = goldLeft(progress); goldFoundN.textContent = goldFound(progress);
}
