#!/usr/bin/env node
/* tune: how hard a hole really is, and the proof of its par, in seconds. Three people play it on the exact
   physics: new (aim 3 deg, pace 14%), avg (1.7 deg, 8%) and sharp (0.8 deg, 3.5%); they choose each putt on a
   coarser copy of the physics, know what every switch, pad, loop and pipe leads to, and wait for the movers.
   The numbers are held to the curve of docs/COURSE_GUIDE.md (`target`). The fewest strokes anyone's perfect
   putts needed is `best`; --write stores that line as the hole's `sol` when the old one no longer sinks.
   Usage: node scripts/tune.cjs --hole 25-3[,25-4] | --course 25  [--runs 12] [--write] [--jobs 3]
   Exit 1 when a hole misses its par or its band.
   --hardest --course 1,2: only how hard each hole is for the average player, no proof; --out <file> keeps the
   numbers as JSON (scripts/hardest.cjs marks each course's hardest holes from it). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const { simSource } = require('./build.cjs');
const ROOT = path.join(__dirname, '..');
const NAMES = ['BALL_R', 'WALL_HALF', 'STEP_MAX', 'G', 'groundH', 'onFloor', 'zoneAt', 'closestOnSeg', 'simulatePutt', 'capOf', 'allCourses', 'WORLDS', 'restSpot', 'holeAt', 'variantOf', 'isExtra'];
function load(only, hz) {
  let s = simSource(only);
  if (!s.includes('const SIM_DT = 1 / 240;')) throw Error('SIM_DT not found');
  if (hz) s = s.replace('const SIM_DT = 1 / 240;', `const SIM_DT = 1 / ${hz};`);
  const c = vm.createContext({}); vm.runInContext(s + `\n;globalThis.__s={${NAMES.join(',')}};`, c); return c.__s;
}
/* the curve: an average player's strokes over par, by how far into the game the course is (world 1 course 1 = 1, world 10 course 3 = 30) */
const stepOf = c => ((c - 1) % 10) * 3 + Math.floor((c - 1) / 10) + 1;
const target = c => +(-0.4 + 0.35 * (Math.exp(0.07 * (stepOf(c) - 1)) - 1)).toFixed(2);

/* the way home from anywhere, in metres (about 100 more where there is no way), for each set of pressed switches */
function ways(S, h0) {
  const C = 0.05, pts = h0.floors.concat((h0.def.bridges || []).map(b => b.poly)).flat(), xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
  const x0 = Math.min(...xs), z0 = Math.min(...zs), nx = Math.ceil((Math.max(...xs) - x0) / C) + 1, nz = Math.ceil((Math.max(...zs) - z0) / C) + 1, R = S.BALL_R + S.WALL_HALF, memo = [];
  const id = (x, z) => { const i = Math.round((x - x0) / C), j = Math.round((z - z0) / C); return i >= 0 && j >= 0 && i < nx && j < nz ? j * nx + i : -1; };
  function grid(h) {
    const free = new Uint8Array(nx * nz), H = new Float64Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * C, z = z0 + j * C, zn = S.zoneAt(h, x, z), n = j * nx + i;
      H[n] = S.groundH(h, x, z);
      free[n] = S.onFloor(h, x, z) && !(zn && zn.surf === 'water') && h.segs.every(s => { const p = S.closestOnSeg(s[0], s[1], s[2], s[3], x, z); return Math.hypot(x - p[0], z - p[1]) >= R; }) ? 1 : 0;
    }
    return { free, H };
  }
  function from(h, g, seeds) {   /* seeds [[x, z, d]] */
    const dist = new Float64Array(nx * nz).fill(Infinity);
    const flood = q => { for (let k = 0; k < q.length; k++) { const c = q[k], i = c % nx, j = (c - i) / nx; for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const n = b * nx + a; if (!g.free[n] || g.H[c] - g.H[n] > S.STEP_MAX || dist[n] <= dist[c] + C) continue; dist[n] = dist[c] + C; q.push(n); } } };
    const put = l => { const q = []; for (const [x, z, d] of l) { const c = id(x, z); if (c >= 0 && d < dist[c]) { dist[c] = d; q.push(c); } } flood(q); return q.length; };
    const at = (x, z) => { const c = id(x, z); return c < 0 ? Infinity : dist[c]; };
    /* what carries a ball: a pipe, a loop, a pad */
    const lifts = h.tubes.flatMap(t => [[t.a, [t.b].concat((t.outs || []).map(o => o.b))]]).concat(h.kicks.map(k => { const T = 2 * k.up / (S.G * h.g), L = []; for (const v of k.v ? [k.v] : [1, 1.6, 2.4]) for (const a of k.dir !== undefined ? [k.dir] : [0, 45, 90, 135, 180, 225, 270, 315]) L.push([k.x + Math.sin(a * Math.PI / 180) * v * T, k.z + Math.cos(a * Math.PI / 180) * v * T]); return [[k.x, k.z], L]; }));
    put(seeds);
    for (let i = 0; i < 5; i++) if (!put(lifts.map(([a, to]) => [a[0], a[1], Math.min(...to.map(b => at(b[0], b[1]))) + 0.3]))) break;
    return at;
  }
  const V = keys => memo[keys] || (memo[keys] = (() => {
    const h = S.variantOf(h0, keys), g = grid(h), seeds = [[h.cup[0], h.cup[1], 0]];
    h0.keys.forEach((k, i) => { if (!(keys >> i & 1)) { const d = V(keys | 1 << i)(k.x, k.z); if (d < 100) for (let a = 0; a < 8; a++) seeds.push([k.x + Math.cos(a) * k.r * 0.6, k.z + Math.sin(a) * k.r * 0.6, d + 0.2]); } });
    const at = from(h, g, seeds);
    return (x, z) => { let d = at(x, z); if (d === Infinity) for (const [a, b] of [[C, 0], [-C, 0], [0, C], [0, -C]]) d = Math.min(d, at(x + a, z + b) + C); return d === Infinity ? 100 + Math.hypot(x - h.cup[0], z - h.cup[1]) : d; };
  })());
  return V;
}
const WHO = { new: [3, 0.14, 0.3], avg: [1.7, 0.08, 0.15], pro: [0.8, 0.035, 0.07] };
function measure(S, Q, key, runs, hardest) {
  const T = Date.now(), h = S.holeAt(key), hq = Q.holeAt(key), V = ways(S, h), plans = new Map(), moving = h.movers.length > 0;
  const val = (r, at, K) => r.end === 'sunk' ? -1 : r.end === 'oob' ? V(K)(at[0], at[1]) + 3 : V(r.keys)(r.x, r.z);
  /* where the hole's own line plays from: people learn a hole, so its line is one of the putts they weigh up there */
  const known = []; { let at = h.tee, K = 0; for (const [a, p, t0] of h.sol || []) { known.push([at, K, a, p]); const r = S.simulatePutt(h, at, a, p, t0 || 0, K); if (r.end === 'stop') { at = [r.x, r.z]; K = r.keys; } else if (r.end !== 'oob') break; } }
  const cands = (at, K) => {
    const near = Math.hypot(at[0] - h.cup[0], at[1] - h.cup[1]) < 1.2, G = near ? 0.03 : 0.12, k = at.map(v => Math.round(v / G)).join() + near + K;
    if (plans.has(k)) return plans.get(k);
    const c = [], s = Math.atan2(h.cup[0] - at[0], h.cup[1] - at[1]) * 180 / Math.PI, tee = Math.hypot(at[0] - h.tee[0], at[1] - h.tee[1]) < 0.05;
    const go = (g, w) => { w = Math.min(1, Math.max(0.02, w)); c.push([val(Q.simulatePutt(hq, at, g, w, 0, K), at, K), g, w]); };
    if (near) for (let a = -18; a <= 18; a += 3) for (const w of [.03, .06, .09, .13, .18, .24]) go(s + a, w);
    else { const st = tee ? 6 : 10; for (let a = 0; a < 360; a += st) for (let q = 1; q <= 8; q++) go(a, q / 8); for (const w of [.15, .25, .35, .45, .6, .8]) for (const a of [-3, 0, 3]) go(s + a, w); }
    for (const [q, k2, a, p] of known) if (k2 === K && Math.hypot(at[0] - q[0], at[1] - q[1]) < 0.3) for (const da of [-1, 0, 1]) for (const dp of [-0.02, 0, 0.02]) go(a + da, p + dp);
    c.sort((u, v) => u[0] - v[0]);
    const f = near ? [[1, 0], [-1, 0], [0, .015], [0, -.015]] : [[3, 0], [-3, 0], [1.5, .05], [-1.5, -.05], [0, .05], [0, -.05]];
    for (const b of c.slice(0, tee ? 9 : 5)) for (const [da, dp] of f) go(b[1] + da, b[2] + dp);
    c.sort((u, v) => u[0] - v[0]);
    /* a person picks a line that forgives: of the best few, the one whose near misses end best */
    const top = c.slice(0, 7).map(b => { let e = b[0]; for (const [da, dp] of [[1.7, 1], [-1.7, 1], [0, 1.08], [0, .92]]) e += val(Q.simulatePutt(hq, at, b[1] + da, Math.min(1, b[2] * dp), 0, K), at, K); return [e, b[1], b[2]]; }).sort((u, v) => u[0] - v[0]);
    const r = { safe: [top[0][1], top[0][2]], keen: c.slice(0, 12).map(b => [b[1], b[2], b[0]]) };
    plans.set(k, r); return r;
  };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gs = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd());
  const o = { key, par: h.par };
  for (const [who, [sa, sp, sw]] of Object.entries(WHO)) {
    if (hardest && who !== 'avg') continue;
    const sc = [], roll = []; let oob = 0, back = 0, put = 0, cap = 0, ace = 0, sh = 0, sin = 0;
    for (let run = 0; run < runs; run++) {
      let at = h.tee.slice(), st = 0, t = 0, K = 0;
      for (;;) {
        const [a, w] = cands(at, K).safe, d0 = V(K)(at[0], at[1]), e0 = Math.hypot(at[0] - h.cup[0], at[1] - h.cup[1]);
        /* with things on the move, they watch and go at the best moment of the next four seconds */
        if (moving && e0 > 0.4) { let b = null; for (let k = 0; k < 9; k++) { const v = val(Q.simulatePutt(hq, at, a, w, t + k * 0.5, K), at, K); if (!b || v < b[0] - 0.05) b = [v, t + k * 0.5]; } t = Math.max(t, b[1] + gs() * sw); }
        const r = S.simulatePutt(h, at, a + gs() * sa, Math.min(1, Math.max(.02, w * (1 + gs() * sp))), t, K), dur = r.t - t;
        st++; put++; roll.push(dur); t = (t + 2.3 + dur) % 60; if (e0 < 1) sh++;
        if (r.end === 'sunk') { if (e0 < 1) sin++; if (st === 1) ace++; break; }
        if (r.end === 'oob') { st++; oob++; K = r.keys; } else { const q = S.restSpot(S.variantOf(h, r.keys), r.x, r.z); if (e0 > 1 && r.keys === K && V(K)(q[0], q[1]) > d0 - .3) back++; at = [q[0], q[1]]; K = r.keys; }
        if (st >= S.capOf(h)) { st = S.capOf(h); cap++; break; }
      }
      sc.push(st);
    }
    const f = v => +v.toFixed(2), mean = sc.reduce((a, b) => a + b) / runs;
    o[who] = { mean: f(mean), over: f(mean - h.par), cap: f(cap / runs), ace: f(ace / runs), oob: f(oob / runs), back: f(back / put), wait: f(roll.reduce((a, b) => a + b) / roll.length), short: sh ? f(sin / sh) : null, atPar: f(sc.filter(s => s <= h.par).length / runs) };
  }
  if (hardest) { o.s = +((Date.now() - T) / 1000).toFixed(1); return o; }
  /* the proof: the old line if it still sinks within par, else perfect putts down the plans, best line kept */
  const play = sol => { let at = h.tee, cost = 0, K = 0; for (const [a, p, t0] of sol || []) { const r = S.simulatePutt(h, at, a, p, t0 || 0, K); cost += r.end === 'oob' ? 2 : 1; K = r.keys; if (r.end === 'sunk') return cost; if (r.end === 'stop') at = [r.x, r.z]; else if (r.end !== 'oob') return Infinity; } return Infinity; };
  let best = play(h.sol) <= h.par ? { sol: h.sol, n: play(h.sol) } : null; const old = !!best, until = Date.now() + (h.auto ? 0 : 9000);
  for (let run = 0; run < 60 && Date.now() < until && !(best && best.n < h.par && run > 6); run++) {
    let at = h.tee.slice(), K = 0; const sol = [];
    while (sol.length < (best ? best.n - 1 : h.par + 2)) {
      const c = cands(at, K).keen; let hit = null;
      /* near enough to drop: the fine lines round the best few */
      for (const [a0, p0, v] of c.slice(0, 4)) { if (v > 0.45 || hit) break; for (const t0 of moving ? [0, 0.5, 1, 1.5, 2] : [0]) for (let da = -1.5; da <= 1.51 && !hit; da += 0.5) for (let dp = -0.03; dp <= 0.031 && !hit; dp += 0.01) { const q = [+(a0 + da).toFixed(2), +Math.min(1, Math.max(0.02, p0 + dp)).toFixed(3), t0]; if (S.simulatePutt(h, at, ...q, K).end === 'sunk') hit = q; } }
      if (hit) { sol.push(hit); break; }
      const pick = c[run === 0 ? 0 : Math.floor(Math.pow(rnd(), 2) * c.length)]; let b = null;
      for (const t0 of moving ? [0, 0.5, 1, 1.5, 2] : [0]) { const q = [+pick[0].toFixed(2), +pick[1].toFixed(3), t0], r = S.simulatePutt(h, at, ...q, K); if (r.end === 'stop') { const v = val(r, at, K); if (!b || v < b.v) b = { q, r, v }; } }
      if (!b) { sol.length = 99; break; }
      sol.push(b.q); at = [b.r.x, b.r.z]; K = b.r.keys;
    }
    const n = sol.length < 50 ? play(sol) : Infinity;
    if (n < Infinity && (!best || n < best.n)) best = { sol, n };
  }
  o.best = best && best.n; o.sol = best && best.sol; o.oldSol = old; o.s = +((Date.now() - T) / 1000).toFixed(1);
  return o;
}
if (!isMainThread && workerData.only) {
  const S = load(workerData.only), Q = load(workerData.only, 100);
  parentPort.on('message', k => parentPort.postMessage(measure(S, Q, k, workerData.runs, workerData.hardest)));
  return;
}
module.exports = { target, stepOf, ways };
if (require.main !== module) return;
const args = process.argv.slice(2), val = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const holes = (val('--hole') || '').split(',').filter(Boolean), course = val('--course') ? val('--course').split(',').map(Number) : null;
const cs = course || [...new Set(holes.map(k => Number(k.split('-')[0])))], only = [...new Set(cs.flatMap(c => c <= 30 ? [(c - 1) % 10 + 1, c] : [c]))];
const S = load(only), keys = holes.length ? holes : cs.flatMap(c => S.WORLDS[c].holes.map(h => h.key)), runs = Number(val('--runs')) || 12;
const pad = (v, n) => String(v === null ? '-' : v).padStart(n), sg = v => (v > 0 ? '+' : '') + v.toFixed(2);
/* writes a hole's sol over the old one: the course file holds one `sol: [...]` per hole, in order */
function write(rows) {
  for (const c of cs) {
    const f = path.join(ROOT, 'courses', `c${String(c).padStart(2, '0')}.sim.js`); let src = fs.readFileSync(f, 'utf8');
    for (const [i, h] of S.WORLDS[c].holes.entries()) {
      const r = rows.find(q => q.key === h.key); if (!r || r.oldSol && r.best <= h.par || !r.sol || r.best > h.par) continue;
      const re = /sol:\s*\[/g; let m, n = -1; while ((m = re.exec(src)) && ++n < i); if (!m) { console.log(`${h.key}: no sol to write over (give the hole sol: [])`); continue; }
      let a = m.index + m[0].length - 1, d = 0, e = a; for (; e < src.length; e++) { if (src[e] === '[') d++; else if (src[e] === ']' && --d === 0) break; }
      src = src.slice(0, a) + JSON.stringify(r.sol) + src.slice(e + 1); console.log(`${h.key}: sol written`);
    }
    fs.writeFileSync(f, src);
  }
}
const hardest = args.includes('--hardest');
const rows = [], q = keys.slice(), jobs = Math.min(keys.length, Number(val('--jobs')) || 3); let bad = 0, live = jobs;
console.log('hole   par best |  new   avg   pro | target | avg: cap  oob  back  roll  <1m  ace  par% |');
for (let i = 0; i < jobs; i++) {
  const w = new Worker(__filename, { workerData: { only, runs, hardest } }), next = () => { if (q.length) w.postMessage(q.shift()); else { w.terminate(); if (!--live) finish(); } };
  w.on('error', e => { console.error(e); process.exit(2); });
  w.on('message', o => {
    rows.push(o); if (hardest) { console.log(`${o.key.padEnd(6)} ${pad(o.par, 3)} | ${sg(o.avg.over)}  ${o.s} s`); next(); return; }
    const c = Number(o.key.split('-')[0]), t = target(c), notes = [], a = o.avg;
    if (!o.best || o.best > o.par) notes.push(`PAR NOT PROVEN (best ${o.best})`);
    if (!S.isExtra(c)) { if (a.over < t - 0.6) notes.push('too easy'); if (a.over > t + 0.8) notes.push('too hard'); }
    if (a.short !== null && a.short < 0.7) notes.push('short putts miss: is the cup on a slope?');
    if (a.back > 0.22) notes.push('putts that get nowhere'); if (a.wait > 8) notes.push('long rolls'); if (a.ace > 0.12 && !S.holeAt(o.key).auto) notes.push('aces too often'); if (o.pro.cap > 0.25) notes.push('even a sharp player hits the cap');
    if (notes.length) bad++;
    console.log(`${o.key.padEnd(6)} ${pad(o.par, 3)} ${pad(o.best, 4)} | ${sg(o.new.over)} ${sg(a.over)} ${sg(o.pro.over)} | ${sg(t)}  |     ${[a.cap, a.oob, a.back, a.wait, a.short, a.ace, a.atPar].map(v => pad(v === null ? null : v.toFixed(2), 5)).join('')} | ${o.s}s ${notes.join('; ')}`);
    next();
  });
  next();
}
function finish() {
  if (hardest) { if (val('--out')) fs.writeFileSync(val('--out'), JSON.stringify(rows.map(o => ({ key: o.key, par: o.par, over: o.avg.over, cap: o.avg.cap, oob: o.avg.oob })))); process.exit(0); }
  const m = f => rows.reduce((s, r) => s + f(r), 0) / rows.length;
  if (rows.length > 1) console.log(`mean   ${m(r => r.par).toFixed(2)}      | ${sg(m(r => r.new.over))} ${sg(m(r => r.avg.over))} ${sg(m(r => r.pro.over))} |  par total ${rows.reduce((s, r) => s + r.par, 0)}`);
  if (args.includes('--write')) write(rows);
  process.exit(bad ? 1 : 0);
}
