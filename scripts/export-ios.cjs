/* export-ios: the iOS app's sim data, straight from the same sim the web game and the solver run.
   Holes stay authored in courses/cNN.sim.js and proven in JS; this writes them, resolved, to
   ios/PuttXCore/Sources/PuttXCore/Resources/holes.json, and writes golden putts (every hole's `sol`
   replay plus a fixed fan of extra shots, with every contact) to
   ios/PuttXCore/Tests/PuttXCoreTests/Resources/golden.json. The Swift sim must match them to the bit.
   It also writes each course's look palette (resolved as lookOf resolves it, by day) to
   ios/PuttX/Resources/looks.json, and the sprite's glyphs, as the same SVGs the web draws, into
   ios/PuttX/Assets.xcassets/Art.

   node scripts/export-ios.cjs          write both
   node scripts/export-ios.cjs --check  fail if either file is stale (CI) */
'use strict';
const fs = require('fs');
const path = require('path');
const { loadSim } = require('../tests/sim.cjs');

const ROOT = path.join(__dirname, '..');
const HOLES_OUT = path.join(ROOT, 'ios/PuttXCore/Sources/PuttXCore/Resources/holes.json');
const GOLDEN_OUT = path.join(ROOT, 'ios/PuttXCore/Tests/PuttXCoreTests/Resources/golden.json');
const LOOKS_OUT = path.join(ROOT, 'ios/PuttX/Resources/looks.json');
const PLAY_OUT = path.join(ROOT, 'ios/PuttXCore/Tests/PuttXCoreTests/Resources/play.json');
const ART_DIR = path.join(ROOT, 'ios/PuttX/Assets.xcassets/Art');
const S = loadSim();

/* course looks: run courses/cNN.look.js in a sandbox where THREE and every other name is an inert
   stub, and keep only plain data (colors, the jingle); the 3D builders are ported by hand */
function readLooks() {
  const vm = require('vm');
  const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : stub), apply: () => stub, construct: () => stub });
  const base = { WORLD_LOOK: {}, Math, Array, Object, String, Number, JSON };
  const ctx = vm.createContext(new Proxy(base, { has: () => true, get: (t, k) => (k in t ? t[k] : k === Symbol.unscopables ? undefined : stub), set: (t, k, v) => ((t[k] = v), true) }));
  const dir = path.join(ROOT, 'courses');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.look.js')).sort()) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
  const plain = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v) || (Array.isArray(v) && v.every(x => typeof x !== 'object'))));
  const src = fs.readFileSync(path.join(ROOT, 'src/game.js'), 'utf8');
  const DEFAULT = Function('return ' + src.match(/const DEFAULT_LOOK = (\{[\s\S]*?\});/)[1])();
  const L = base.WORLD_LOOK;
  /* lookOf, by day: the classic stands alone; a later course inherits its world's first course */
  return S.allCourses().map(c => {
    const w = S.worldOf(c);
    const look = c === S.CLASSIC ? Object.assign({}, DEFAULT, plain(L[c])) : Object.assign({}, DEFAULT, plain(L[w]), c !== w ? plain(L[c]) : null);
    return { course: c, ...look };
  });
}
/* the play layer's pure pieces, for the Swift stroke and rounding to be held to: computeStroke (a pad
   gesture to a stroke, for two putter feels) over a fixed set of synthetic gestures, and JS toFixed,
   which beginPutt rounds every logged putt with (ties go away from zero, unlike printf) */
function playGolden() {
  const vm = require('vm');
  const src = fs.readFileSync(path.join(ROOT, 'src/game.js'), 'utf8'), grab = re => src.match(re)[0];
  const code = [grab(/^const SWING_FULL = .*$/m), grab(/^const FEEL_BASE = .*$/m), grab(/^const FEEL = .*$/m), grab(/^function computeStroke\(samples\) \{[\s\S]*?\n\}/m)].join('\n');
  const ctx = vm.createContext({ Math });
  vm.runInContext('const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));\n' + code + '\nglobalThis.api = { computeStroke, FEEL, FEEL_BASE };', ctx);
  const { computeStroke, FEEL, FEEL_BASE } = ctx.api;
  const feels = [Object.assign({}, FEEL_BASE), { sweet: 0.3, tempoDead: 0.3, tempoK: 0.12, pathK: 0.35, toeLoss: 0.1, twist: 3 }];
  /* a gesture: touch, an eased pull back of `back` px over tb seconds, then a push through at `fwd`
     px/s drifting `drift` px/s sideways, sampled at `hz`, starting `off` px to the side */
  const gesture = (back, tb, fwd, drift, off, hz) => {
    const out = [{ t: 0, x: 60, y: 120 }];
    const nb = Math.max(2, Math.round(tb * hz));
    /* an ease-out in plain arithmetic, so the samples are the same bits in every engine */
    for (let i = 1; i <= nb; i++) { const u = i / nb; out.push({ t: i / hz, x: 60 + off * u, y: 120 + back * u * (2 - u) }); }
    let y = 120 + back, x = 60 + off, t = nb / hz;
    while (y > 60 && out.length < 400) { t += 1 / hz; y -= fwd / hz; x += drift / hz; out.push({ t, x, y }); }
    return out;
  };
  const strokes = [];
  for (const [fi, feel] of feels.entries()) {
    for (const back of [10, 40, 120, 240, 300]) for (const tb of [0.25, 0.6]) for (const ratio of [0.5, 1, 2.2]) for (const drift of [0, 90]) for (const off of [0, 14, -30]) for (const hz of [120, 240]) {
      const samples = gesture(back, tb, back / 0.2 * ratio, drift, off, hz);
      for (const k of Object.keys(FEEL)) delete FEEL[k];
      Object.assign(FEEL, feel);
      const r = computeStroke(samples);
      strokes.push({ feel: fi, samples: samples.map(q => [q.t, q.x, q.y]), stroke: r && { power: r.power, turn: r.turn, clean: r.clean } });
    }
  }
  const fixed = [];
  for (const [x, f] of [[0.125, 2], [-0.125, 2], [2.5, 0], [-2.5, 0], [1.005, 2], [1.0005, 3], [12.3456785, 6], [359.99951, 3], [-0.0001, 3], [0.99995, 4], [1e-7, 6]]) fixed.push([x, f, +x.toFixed(f)]);
  for (let i = 0; i < 300; i++) { const x = ((i * 2654435761) % 1000003) / 997.1 - 400, f = [3, 4, 6][i % 3]; fixed.push([x, f, +x.toFixed(f)]); }
  /* JSON writes -0 as 0; a toFixed of a tiny negative is -0, so the sign travels as a string */
  for (const c of fixed) if (Object.is(c[2], -0)) c[2] = '-0';
  return JSON.stringify({ v: 1, feels, strokes, fixed }) + '\n';
}

/* the glyphs: every symbol of the sprite in src/shell.html as a template (g-home, g-w1, ...),
   its filled parts (class s) spelled out for Xcode. The web crops each symbol to its ink; the app trims its own, so here
   they all keep the 32 grid they are drawn on */
function readSprite() {
  const src = fs.readFileSync(path.join(ROOT, 'src/shell.html'), 'utf8'), out = {};
  for (const [, id, body] of src.matchAll(/<symbol id="(g-[A-Za-z0-9]+)" viewBox="[^"]*">(.*?)<\/symbol>/g)) {
    out[id] = `<svg viewBox="0 0 32 32"><g fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body.replace(/class="s"/g, 'fill="#000" stroke="none"')}</g></svg>`;
  }
  return out;
}
/* an asset catalog image set holding one SVG, kept as vectors, for the app to colour */
function imageSet(name, svg) {
  let xml = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  /* Xcode sizes a vector from width and height; the web's SVGs only carry a viewBox */
  const root = xml.slice(0, xml.indexOf('>')), vb = root.match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/);
  if (vb && !/\swidth=/.test(root)) xml = xml.replace('<svg ', `<svg width="${vb[1]}" height="${vb[2]}" `);
  const contents = { images: [{ filename: name + '.svg', idiom: 'universal' }], info: { author: 'export-ios', version: 1 },
    properties: { 'preserves-vector-representation': true, 'template-rendering-intent': 'template' } };
  return { [`${name}.imageset/${name}.svg`]: xml + '\n', [`${name}.imageset/Contents.json`]: JSON.stringify(contents, null, 2) + '\n' };
}

/* defaults are resolved here, with the sim's own `||` and `!== undefined` rules, so Swift never
   has to know them; render-only keys (look, color) ride along */
const num = (v, d) => (v !== undefined ? v : d);
/* which edition of a hole this is: 2 once it has been rebuilt since it shipped (scripts/editions.cjs), when its best score starts again */
const EDITIONS = path.join(ROOT, 'courses/editions.json'), editions = fs.existsSync(EDITIONS) ? Object.entries(JSON.parse(fs.readFileSync(EDITIONS, 'utf8'))) : [];
const edition = key => Math.max(1, ...editions.filter(([, keys]) => keys.includes(key)).map(([n]) => +n));
function hole(h, bare = false) {
  return {
    key: h.key, ed: bare ? undefined : edition(h.key), par: h.par, g: h.g, feltMu: h.feltMu, open: h.open,
    tee: h.tee, cup: h.cup, aim0: num(h.aim0, null), crazy: !!h.crazy, auto: !!h.auto, sol: bare ? [] : h.sol || [],
    floors: h.floors, walls: h.walls, segTop: h.segTop,
    bumps: h.bumps.map(b => ({ x: b.x, z: b.z, r: b.r, h: b.h })),
    drains: h.drains.map(d => ({ x: d.x, z: d.z, r: d.r, depth: d.depth, flat: d.flat || 0 })),
    ramps: h.ramps.map(r => ({ x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1, axis: r.axis === 'x' ? 'x' : 'z', h0: r.h0 || 0, h1: r.h1 !== undefined ? r.h1 : r.h })),
    tiers: h.tiers.map(t => ({ poly: t.poly, h: t.h, sx: t.sx || 0, sz: t.sz || 0 })),
    zones: h.zones.map(z => ({ poly: z.poly, surf: z.surf || null, push: z.push || null })),
    posts: h.posts.map(p => ({ x: p.x, z: p.z, r: p.r, top: p.top || 0.22, e: p.e || 0, look: p.look || null })),
    movers: h.movers.map(m => m.kind === 'spin'
      ? { kind: 'spin', x: m.x, z: m.z, len: m.len, w: m.w, phase: m.phase, blades: m.blades || 1, look: m.look || null }
      : m.kind === 'orbit' || m.kind === 'swing' || m.kind === 'pop'
      ? { kind: m.kind, x: m.x, z: m.z, w: num(m.w, 0), rx: num(m.rx, 0), rz: m.rz || m.rx || 0, r: num(m.r, 0), len: num(m.len, 0), ang: m.ang || 0, amp: num(m.amp, 0), both: !!m.both, up: m.up || 0, period: num(m.period, 0), phase: m.phase || 0, foot: m.foot === undefined ? null : m.foot, look: m.look || null }
      : { kind: m.kind, ax: m.ax, az: m.az, bx: m.bx, bz: m.bz, period: m.period, phase: m.phase || 0, r: num(m.r, 0), len: num(m.len, 0), ang: m.ang || 0, rest: m.rest || 0, rise: m.rise || 0, foot: m.foot === undefined ? null : m.foot, look: m.look || null }),
    tubes: h.tubes.map(t => ({ a: t.a, b: t.b, dir: t.dir, keep: num(t.keep, 0.7), add: t.add || 0.3, color: t.color || null, loop: t.loop || 0, min: t.min || 0, outs: (t.outs || []).map(o => ({ under: o.under, b: o.b, dir: o.dir })) })),
    kicks: h.kicks.map(k => ({ x: k.x, z: k.z, r: k.r, up: k.up, v: k.v || 0, dir: num(k.dir, null) })), wells: h.wells.map(w => ({ x: w.x, z: w.z, r: w.r, a: w.a })),
    keys: h.keys.map(k => ({ x: k.x, z: k.z, r: k.r })), doors: h.doors.map(d => d.line),
    /* one whole hole for each set of pressed switches, from 1 up: what variantOf makes in JS */
    variants: bare || !h.keys.length ? [] : Array.from({ length: (1 << h.keys.length) - 1 }, (_, i) => hole(S.variantOf(h, i + 1), true)),
  };
}

/* a putt, recorded to the bit: JSON numbers from V8 round-trip exactly */
const rec = r => ({ end: r.end, x: r.x, z: r.z, t: r.t, steps: r.steps, keys: r.keys, hits: r.hits.map(([k, v]) => [k, v]) });
function golden(h) {
  const out = { key: h.key, sol: [], fan: [] };
  let at = h.tee.slice(), keys = 0;
  for (const [a, p, t0] of h.sol || []) {
    const r = S.simulatePutt(h, at, a, p, t0 || 0, keys);
    out.sol.push({ from: at, a, p, t0: t0 || 0, k0: keys, ...rec(r) }); keys = r.keys;
    if (r.end === 'stop') at = [r.x, r.z]; else if (r.end !== 'oob') break;
  }
  /* the fan: toward the cup and either side of it, soft to firm, at two mover phases */
  const toCup = Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]) * 180 / Math.PI;
  const base = Math.round((h.aim0 !== undefined ? h.aim0 : toCup) * 4) / 4;
  for (const da of [-17, 0, 23]) for (const p of [0.35, 0.8]) for (const t0 of [0, 1.375]) {
    const r = S.simulatePutt(h, h.tee, base + da, p, t0);
    out.fan.push({ a: base + da, p, t0, ...rec(r) });
  }
  /* and with every switch pressed */
  if (h.keys.length) for (const da of [-17, 0, 23]) for (const p of [0.45, 0.9]) { const k0 = (1 << h.keys.length) - 1; out.fan.push({ a: base + da, p, t0: 0, k0, ...rec(S.simulatePutt(h, h.tee, base + da, p, 0, k0)) }); }
  return out;
}

/* the machinery's own test holes (tests/mech-holes.cjs): every pad, well, loop, sorter and switch, whatever the courses use */
const mech = require('../tests/mech-holes.cjs')(S).map(({ h, putts }) => ({ hole: hole(h), putts: putts.map(([from, a, p, t0, k0]) => ({ from, a, p, t0, k0, ...rec(S.simulatePutt(h, from, a, p, t0, k0)) })) }));
const MECH_OUT = path.join(ROOT, 'ios/PuttXCore/Tests/PuttXCoreTests/Resources/mech.json');

const holes = [], gold = [];
for (const c of S.allCourses()) for (const h of S.WORLDS[c].holes) { holes.push(hole(h)); gold.push(golden(h)); }
const courses = S.allCourses().map(c => ({ id: c, world: S.worldOf(c), g: S.WORLDS[c].g, holes: S.WORLDS[c].holes.length }));
const holesJson = JSON.stringify({ v: 1, worldOrder: S.WORLD_ORDER, courseStep: S.COURSE_STEP, extras: S.EXTRAS, courses, holes }) + '\n';
const goldenJson = JSON.stringify({ v: 1, putts: gold }) + '\n';

const looks = readLooks();
const looksJson = JSON.stringify({ v: 1, looks: looks.map(({ icon, ...l }) => l) }, null, 1) + '\n';
const art = { 'Contents.json': JSON.stringify({ info: { author: 'export-ios', version: 1 }, properties: { 'provides-namespace': false } }, null, 2) + '\n' };
const sprite = readSprite();
for (const [n, svg] of Object.entries(sprite)) Object.assign(art, imageSet(n, svg));
/* every glyph the app draws by name (ClubKit.swift's ClubGlyph) must be in the sprite: a renamed or lost symbol is caught here */
const kit = fs.readFileSync(path.join(ROOT, 'ios/PuttX/UI/ClubKit.swift'), 'utf8').match(/enum ClubGlyph: String \{([\s\S]*?)\n\}/)[1];
const missing = [...kit.matchAll(/^ *case ([\w, ]+)$/gm)].flatMap(m => m[1].split(',')).map(g => 'g-' + g.trim()).filter(g => !sprite[g]);
for (const g of missing) console.error(`missing: ${g} is drawn by the app and is not in the sprite of src/shell.html`);

/* the extras, from the web's own code (src/game.js 6c): lost-ball spots for a hole of every fourth
   course, and the daily hole for a spread of dates */
function extrasGolden() {
  const src = fs.readFileSync(path.join(ROOT, 'src/game.js'), 'utf8');
  const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  const names = ['BALL_R', 'WALL_HALF', 'TUBE_R', 'simulatePutt', 'groundH', 'onFloor', 'zoneAt', 'closestOnSeg'];
  const lostSpot = new Function(...names, cut('const LOST_SHOTS', '/* the search runs').replace('let lostMesh = null;', '') + '\nreturn lostSpot;')(...names.map(n => S[n]));
  const dailyKey = new Function('allCourses', 'WORLDS', cut('function dailyKey', 'function finishDaily') + '\nreturn dailyKey;')(S.allCourses, S.WORLDS);
  const lost = {};
  S.allCourses().forEach((c, i) => { if (i % 4 === 0) { const h = S.WORLDS[c].holes[3 % S.WORLDS[c].holes.length]; lost[h.key] = lostSpot(h); } });
  const daily = {};
  for (let i = 0; i < 40; i++) { const d = new Date(Date.UTC(2026, 0, 1 + i * 37)), ds = d.toISOString().slice(0, 10); daily[ds] = dailyKey(ds); }
  return JSON.stringify({ v: 1, lost, daily }) + '\n';
}
/* the pro shop's stock (src/gear.js) and economy (src/shop.js): the app's catalogue (shop.json) and
   golden values for its pure rules (coins per finish, each putter's feel) */
function shopData() {
  const src = fs.readFileSync(path.join(ROOT, 'src/shop.js'), 'utf8');
  const g = fs.readFileSync(path.join(ROOT, 'src/game.js'), 'utf8'), base = g.slice(g.indexOf('const FEEL_BASE'), g.indexOf(';', g.indexOf('const FEEL_BASE')) + 1);
  const gear = fs.readFileSync(path.join(ROOT, 'src/gear.js'), 'utf8'), stock = gear.slice(gear.indexOf('const putterOf ='), gear.indexOf('/* ---- the kit'));
  const body = stock + src.slice(src.indexOf('const COIN ='), src.indexOf('/* ---- save repair'));
  return new Function('clamp', 'holeAt', 'coursesOf', 'playable', 'WORLDS', base + body + '\nreturn { COIN, COIN_MAX, coinsFor, PUTTERS, BALLS, PACKS, MULL_START, MULL_MAX, PREMIUM, STARTER, feelOf, FEEL_BASE, GOLD, goldFound, goldSpent, goldLeft, goldFeat, goldMet };')((v, a, b) => Math.min(b, Math.max(a, v)), S.holeAt, S.coursesOf, S.playable, S.WORLDS);
}
const SHOP = shopData();
const shopJson = JSON.stringify({ v: 1, coin: SHOP.COIN, coinMax: SHOP.COIN_MAX, premium: SHOP.PREMIUM, starter: SHOP.STARTER,
  putters: SHOP.PUTTERS.map(({ kind, ...p }) => p), balls: SHOP.BALLS.map(({ kind, ...b }) => b), packs: SHOP.PACKS,
  gold: SHOP.GOLD.map(({ id, kind, style, price, feat }) => ({ id, kind, style, price, feat })) }, null, 1) + '\n';
/* the gold market's sums (found, spent, left, every feat) on a spread of saves, fixed by a seed */
function goldCases() {
  const keys = S.allCourses().flatMap(c => S.WORLDS[c].holes.map(h => h.key)), out = [];
  let x = 7; const rnd = () => (x = x * 48271 % 2147483647) / 2147483647;
  for (const [pl, po, pa, pg] of [[0, 0, 0, 0], [0.05, 0.02, 0.01, 0.1], [0.4, 0.3, 0.02, 0.3], [0.8, 0.5, 0.05, 0.5], [0.97, 0.9, 0.08, 0.8], [1, 1, 1, 1], [0.1, 0, 0, 1]]) {
    const p = { lost: { '777-1': 1 }, obj: { '777-1': 7 }, holes: { '777-1': { best: 1, stars: 3 } }, gold: {} };
    for (const k of keys) {
      if (rnd() < pl) p.lost[k] = 1;
      if (rnd() < po) p.obj[k] = 1 + Math.floor(rnd() * 7);
      if (rnd() < 0.8) p.holes[k] = { best: rnd() < pa ? 1 : 3, stars: 2 };
    }
    for (const g of SHOP.GOLD) if (rnd() < pg) p.gold[g.id] = 1 + Math.floor(rnd() * g.price);
    if (pg > 0.2) p.gold.g900 = 7;   /* a newer build's item */
    out.push({ save: p, found: SHOP.goldFound(p), spent: SHOP.goldSpent(p), left: SHOP.goldLeft(p), feats: SHOP.GOLD.filter(g => g.feat).map(g => { const f = SHOP.goldFeat(p, g.feat); return [f.n, f.of]; }), met: SHOP.GOLD.map(g => SHOP.goldMet(p, g)) });
  }
  return out;
}
const shopGolden = () => JSON.stringify({ v: 1, gold: goldCases(), goldFeel: Object.fromEntries(SHOP.GOLD.filter(g => g.kind === 'putter').map(g => [g.id, SHOP.feelOf(g.id)])),
  coins: [1, 2, 3, 4, 5, 6, 9].flatMap(s => [2, 3, 4, 5].flatMap(par => [true, false].map(first => [s, par, first, SHOP.coinsFor(s, par, first)]))),
  feel: Object.fromEntries(SHOP.PUTTERS.map(p => [p.id, SHOP.feelOf(p.id)])) }) + '\n';
const SHOP_OUT = path.join(ROOT, 'ios/PuttXCore/Sources/PuttXCore/Resources/shop.json');
const SHOP_GOLD = path.join(ROOT, 'ios/PuttXCore/Tests/PuttXCoreTests/Resources/shopgold.json');
const EXTRAS_OUT = path.join(ROOT, 'ios/PuttXCore/Tests/PuttXCoreTests/Resources/extras.json');
const files = [[SHOP_OUT, shopJson], [SHOP_GOLD, shopGolden()], [EXTRAS_OUT, extrasGolden()], [HOLES_OUT, holesJson], [GOLDEN_OUT, goldenJson], [MECH_OUT, JSON.stringify({ v: 1, mech }) + '\n'], [LOOKS_OUT, looksJson], [PLAY_OUT, playGolden()], ...Object.entries(art).map(([f, s]) => [path.join(ART_DIR, f), s])];
if (process.argv.includes('--check')) {
  /* play.json's outputs come from log2 and atan2, which engines may round differently in the last
     bit: fresh means the same gestures and the same strokes to 1e-12 (the Swift test's own tolerance) */
  const near = (a, b) => {
    if (typeof a === 'number' && typeof b === 'number') return a === b || Math.abs(a - b) <= 1e-12;
    if (a && b && typeof a === 'object' && typeof b === 'object') { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => near(a[k], b[k])); }
    return a === b;
  };
  const same = (f, s) => f === PLAY_OUT ? near(JSON.parse(fs.readFileSync(f, 'utf8')), JSON.parse(s)) : fs.readFileSync(f, 'utf8') === s;
  const stale = files.filter(([f, s]) => !fs.existsSync(f) || !same(f, s)).map(([f]) => f);
  /* and nothing left over: an image set the web no longer has */
  for (const f of fs.readdirSync(ART_DIR, { recursive: true })) if (path.extname(f) && path.extname(f) !== '.imageset' && !(f in art)) stale.push(path.join(ART_DIR, f));
  for (const f of stale) console.error('stale: ' + path.relative(ROOT, f) + ' (run node scripts/export-ios.cjs)');
  process.exit(stale.length || missing.length ? 1 : 0);
}
fs.rmSync(ART_DIR, { recursive: true, force: true });
for (const [f, s] of files) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }
const n = gold.reduce((s, g) => s + g.sol.length + g.fan.length, 0);
console.log(`${holes.length} holes, ${n} golden putts, ${looks.length} looks, ${Object.keys(art).length >> 1} art sets`);
