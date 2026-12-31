/* holes-check (Node): every registered hole is well formed and nothing on it is stuffed into
   anything else, its stored bot solution still sinks within par, it is not a gimme, and full-power
   and random putts never escape, NaN or run forever. Holes are checked on worker threads.
   Per hole:
     - par 2 to 5 (6 from world 7, 7 from world 9); tee and cup on the floor, clear of walls, posts, tubes and water, on flat ground
       and not straddling a tier edge; the tee outside every mover's sweep
     - posts clear of walls, each other, the cup, the tee and tube mouths
     - movers never pinch a ball against a wall, never sweep the cup, never hit a post
     - tube mouths and exits on flat floor, clear of walls; each exit has room to roll out
     - `sol` sinks within par
     - launch pads, wells, loops, sorters, switches, doors and bridges stand clear of everything, and no order of
       pressing switches ever leaves a ball where the cup cannot be reached
     - at most 4% of a 72 x 20 grid of putts from the tee is an ace (the cup is friendly; the tee shot is not),
       except an `auto` hole: one ace line that at least half of nearby putts ride in (at most 2 a course)
     - 180 full-power putts plus 60 random ones stay in (walled holes) and terminate
   PUTTX_ONLY=3 checks one course. PUTTX_ALL_WORLDS=1 also requires all thirty courses of 18, each with 3 to 6 `crazy` holes. */
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');

if (!isMainThread) {
  const S = require('./sim.cjs').loadSim();
  const out = [];
  for (const key of workerData.keys) out.push(...checkHole(S, S.holeAt(key)));
  parentPort.postMessage(out);
  return;
}

function checkHole(S, h) {
  const res = [], check = (name, ok, detail) => res.push([`${h.key}: ${name}`, !!ok, ok ? '' : detail]);
  const R = S.BALL_R + S.WALL_HALF;
  const ptSeg = (x, z, sg) => { const p = S.closestOnSeg(sg[0], sg[1], sg[2], sg[3], x, z); return Math.hypot(x - p[0], z - p[1]); };
  const wallGap = (x, z) => Math.min(Infinity, ...h.segs.map(sg => ptSeg(x, z, sg)));
  const cross = (ax, az, bx, bz, cx, cz) => (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  /* a and b: [ax, az, bx, bz], and anything after that (a bar's half-width) is not a coordinate */
  const segSeg = (a, b) => {
    const A = a.slice(0, 4), B = b.slice(0, 4), d1 = cross(...A, b[0], b[1]), d2 = cross(...A, b[2], b[3]), d3 = cross(...B, a[0], a[1]), d4 = cross(...B, a[2], a[3]);
    if (d1 * d2 < 0 && d3 * d4 < 0) return 0;
    return Math.min(ptSeg(a[0], a[1], b), ptSeg(a[2], a[3], b), ptSeg(b[0], b[1], a), ptSeg(b[2], b[3], a));
  };
  /* flat: the ground varies less than 1.5 cm over a disc, so nothing sits on a tier edge or a steep bank */
  const flat = (x, z, r) => {
    const y0 = S.groundH(h, x, z);
    for (let a = 0; a < 16; a++) for (const k of [0.5, 1]) if (Math.abs(S.groundH(h, x + Math.cos(a) * r * k, z + Math.sin(a) * r * k) - y0) > 0.015) return false;
    return true;
  };
  const water = (x, z) => (S.zoneAt(h, x, z) || {}).surf === 'water';
  /* a mover's sweep as a set of capsules [ax, az, bx, bz, r] */
  const round = (n, f) => Array.from({ length: n }, (_, i) => { const [ax, az] = f(i / n), [bx, bz] = f((i + 1) / n); return [ax, az, bx, bz]; });
  const reach = (m, deg) => [m.x + Math.sin(deg * Math.PI / 180) * m.len, m.z + Math.cos(deg * Math.PI / 180) * m.len];
  const sweep = m => m.kind === 'pop' ? [[m.x, m.z, m.x, m.z, m.r]]
    : m.kind === 'orbit' ? round(64, u => [m.x + m.rx * Math.sin(u * 2 * Math.PI), m.z + (m.rz || m.rx) * Math.cos(u * 2 * Math.PI)]).map(c => [...c, m.r])
    : m.kind === 'swing' ? (m.both ? [0, 180] : [0]).flatMap(half => Array.from({ length: 25 }, (_, i) => [m.x, m.z, ...reach(m, (m.ang || 0) + half + m.amp * (i / 12 - 1)), S.WALL_HALF]))
    : m.kind === 'spin' ? [[m.x, m.z, m.x, m.z, m.len + S.WALL_HALF]]
    : m.kind === 'gate' ? (() => { const a = (m.ang || 0) * Math.PI / 180, dx = Math.sin(a) * m.len, dz = Math.cos(a) * m.len;
      return [[m.ax - dx, m.az - dz, m.bx - dx, m.bz - dz, S.WALL_HALF], [m.ax + dx, m.az + dz, m.bx + dx, m.bz + dz, S.WALL_HALF], [m.ax, m.az, m.bx, m.bz, S.WALL_HALF]]; })()
    : [[m.ax, m.az, m.bx, m.bz, m.r]];
  /* inside a sweep: the sim's own measure, which also covers the strip between the ends of a gate moving broadside, or this suite's own capsules */
  const inSweep = (m, x, z, pad) => S.sweepGap(m, x, z) < pad || sweep(m).some(([ax, az, bx, bz, r]) => ptSeg(x, z, [ax, az, bx, bz]) < r + pad);

  const course = Number(h.key.split('-')[0]), world = S.isExtra(course) ? 0 : (course - 1) % 10 + 1, most = course === S.CLASSIC ? 5 : !world || world >= 9 ? 7 : world >= 7 ? 6 : 5;
  check(`par 2..${most}`, h.par >= 2 && h.par <= most, 'par ' + h.par);
  for (const [what, p] of [['tee', h.tee], ['cup', h.cup]]) {
    const ok = S.onFloor(h, ...p) && wallGap(...p) >= R + (what === 'cup' ? S.CUP_R : 0.01) && !water(...p) && flat(...p, what === 'cup' ? S.CUP_R + S.BALL_R : S.BALL_R * 2)
      && h.posts.every(q => Math.hypot(p[0] - q.x, p[1] - q.z) >= q.r + S.BALL_R + (what === 'cup' ? S.CUP_R : 0.05))
      && h.tubes.every(t => [t.a, t.b].every(e => Math.hypot(p[0] - e[0], p[1] - e[1]) >= S.TUBE_R + S.BALL_R + 0.1));
    check(`${what} on flat floor, clear of walls, posts, tubes and water`, ok, JSON.stringify({ p, wall: +wallGap(...p).toFixed(3), flat: flat(...p, S.BALL_R * 2) }));
  }
  check('tee outside every mover sweep', h.movers.every(m => !inSweep(m, ...h.tee, S.BALL_R + 0.05)));
  check('no mover sweeps the cup', h.movers.every(m => !inSweep(m, ...h.cup, S.CUP_R)));

  const stuffed = [];
  h.posts.forEach((p, i) => {
    if (wallGap(p.x, p.z) < p.r + S.WALL_HALF - 1e-9) stuffed.push(`post ${i} in a wall`);
    if (!S.onFloor(h, p.x, p.z)) stuffed.push(`post ${i} off the floor`);
    h.posts.forEach((q, j) => { if (j > i && Math.hypot(p.x - q.x, p.z - q.z) < p.r + q.r) stuffed.push(`posts ${i},${j} overlap`); });
    h.tubes.forEach((t, j) => [t.a, t.b].forEach(e => { if (Math.hypot(p.x - e[0], p.z - e[1]) < p.r + S.TUBE_R + 0.02) stuffed.push(`post ${i} on tube ${j}`); }));
    h.movers.forEach((m, j) => { if (inSweep(m, p.x, p.z, p.r)) stuffed.push(`mover ${j} sweeps post ${i}`); });
  });
  h.tubes.forEach((t, j) => {
    for (const [end, e] of [['mouth', t.a], ['exit', t.b]]) {
      if (!S.onFloor(h, ...e) || water(...e)) stuffed.push(`tube ${j} ${end} off the floor`);
      if (wallGap(...e) < S.TUBE_R + S.WALL_HALF + 0.02) stuffed.push(`tube ${j} ${end} in a wall`);
      if (!flat(...e, S.TUBE_R)) stuffed.push(`tube ${j} ${end} not on flat ground`);
      h.movers.forEach((m, k) => { if (inSweep(m, ...e, S.TUBE_R)) stuffed.push(`mover ${k} sweeps tube ${j} ${end}`); });
    }
    for (const o of [t].concat(t.outs || [])) {
      const a = o.dir * Math.PI / 180;
      for (let d = 0.05; d <= 0.3; d += 0.05) {
        const x = o.b[0] + Math.sin(a) * d, z = o.b[1] + Math.cos(a) * d;
        if (!S.onFloor(h, x, z) || wallGap(x, z) < R) { stuffed.push(`tube ${j} exit points into a wall`); break; }
      }
    }
    for (const o of t.outs || []) if (!S.onFloor(h, ...o.b) || water(...o.b) || wallGap(...o.b) < S.TUBE_R + S.WALL_HALF + 0.02 || !flat(...o.b, S.TUBE_R)) stuffed.push(`sorter ${j} exit ${o.b} not on clear, flat floor`);
    if (t.outs && t.outs.some((o, i) => !(o.under > (i ? t.outs[i - 1].under : 0.4)))) stuffed.push(`sorter ${j}: its speeds must climb`);
    if (t.loop) {
      const a = t.dir * Math.PI / 180, dx = t.b[0] - t.a[0], dz = t.b[1] - t.a[1], side = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)), on = Math.abs(dx * Math.sin(a) + dz * Math.cos(a));
      if (!(t.loop >= 0.3 && t.loop <= 0.6 && t.min >= 1.2 && t.min <= 3.6)) stuffed.push(`loop ${j}: radius 0.3 to 0.6, min 1.2 to 3.6`);
      if (side < 0.2 || side > 0.35 || on > 0.3) stuffed.push(`loop ${j}: its way out must be 0.2 to 0.35 beside its way in, and level with it`);
      if (Math.abs(S.groundH(h, ...t.a) - S.groundH(h, ...t.b)) > 0.02) stuffed.push(`loop ${j} not level`);
    }
  });
  /* walls stand taller than the ground beside them, so the picture never shows a ball rolling over one */
  h.segs.forEach((sg, i) => { if (h.segTop[i][0] - h.segTop[i][1] > 0.6) stuffed.push(`wall ${i} spans a ${(h.segTop[i][0] - h.segTop[i][1]).toFixed(2)} m height change`); });
  /* the machinery */
  const D = h.def, all = S.variantOf(h, 0), lines = (D.doors || []).flatMap(d => d.line.slice(1).map((q, i) => [...d.line[i], ...q])), overWall = h.walls.concat(h.inner).flatMap(w => w.slice(1).map((q, i) => [...w[i], ...q]));
  const nk = h.keys.length, linked = e => [e.on, e.off].every(k => k === undefined || (Number.isInteger(k) && k >= 0 && k < nk));
  if (nk > 3) stuffed.push('more than three switches');
  for (const k of ['kicks', 'wells', 'doors', 'bridges']) (D[k] || []).forEach((e, i) => { if (!linked(e)) stuffed.push(`${k} ${i} names a switch that is not there`); });
  h.keys.forEach((k, i) => { if (![].concat(D.doors || [], D.bridges || [], D.kicks || [], D.wells || []).some(e => e.on === i || e.off === i)) stuffed.push(`switch ${i} does nothing`); });
  const spots = h.keys.map((k, i) => ['switch ' + i, k.x, k.z, k.r]).concat((D.kicks || []).map((k, i) => ['pad ' + i, k.x, k.z, k.r]));
  spots.forEach(([n, x, z, r], i) => {
    const doorGap = Math.min(Infinity, ...lines.map(sg => ptSeg(x, z, sg)));
    if (!S.onFloor(h, x, z) && !(D.bridges || []).some(b => S.inPoly(b.poly, x, z))) stuffed.push(n + ' off the floor');
    if (Math.min(wallGap(x, z), doorGap) < r + S.WALL_HALF) stuffed.push(n + ' in a wall or a door');
    if (!flat(x, z, r)) stuffed.push(n + ' not on flat ground');
    if (Math.hypot(x - h.cup[0], z - h.cup[1]) < r + S.CUP_R + 0.1 || Math.hypot(x - h.tee[0], z - h.tee[1]) < r + 0.12) stuffed.push(n + ' on the cup or the tee');
    h.tubes.forEach((t, j) => [t.a, t.b].concat((t.outs || []).map(o => o.b)).forEach(e => { if (Math.hypot(x - e[0], z - e[1]) < r + S.TUBE_R + 0.03) stuffed.push(`${n} on tube ${j}`); }));
    h.posts.forEach((p, j) => { if (Math.hypot(x - p.x, z - p.z) < r + p.r) stuffed.push(`${n} under post ${j}`); });
    spots.forEach(([m, u, v, q], j) => { if (j > i && Math.hypot(x - u, z - v) < r + q) stuffed.push(`${n} on ${m}`); });
  });
  (D.wells || []).forEach((w, i) => {
    if (!(w.r >= 0.3 && w.r <= 2 && Math.abs(w.a) >= 0.2 && Math.abs(w.a) <= 2.5)) stuffed.push(`well ${i}: r 0.3 to 2, a 0.2 to 2.5`);
    if (Math.hypot(w.x - h.cup[0], w.z - h.cup[1]) < w.r * 0.5 && w.a < 0) stuffed.push(`well ${i} pushes balls off the cup`);
    for (let a = 0; a < 24; a++) for (const k of [0.3, 0.6, 0.95]) { const x = w.x + Math.cos(a * Math.PI / 12) * w.r * k, z = w.z + Math.sin(a * Math.PI / 12) * w.r * k; if (S.onFloor(h, x, z) && Math.hypot(x - h.cup[0], z - h.cup[1]) > S.DISH_R && Math.abs(S.groundH(h, x, z) - S.groundH(h, w.x, w.z)) > 0.02) { stuffed.push(`well ${i} not on flat floor`); a = 99; break; } }
  });
  (D.kicks || []).forEach((k, i) => { if (!(k.up >= 1 && k.up <= 5 && (k.v === undefined || (k.v >= 0.5 && k.v <= 5)))) stuffed.push(`pad ${i}: up 1 to 5, v 0.5 to 5`); });
  (D.doors || []).forEach((d, i) => {
    for (const p of [h.tee, h.cup]) if (d.line.slice(1).some((q, j) => ptSeg(...p, [...d.line[j], ...q]) < R + 0.1)) stuffed.push(`door ${i} on the tee or the cup`);
    for (const e of [d.line[0], d.line[d.line.length - 1]]) if (Math.min(...overWall.map(sg => ptSeg(...e, sg))) > 0.07 && !h.posts.some(p => Math.hypot(p.x - e[0], p.z - e[1]) < p.r + 0.07) && S.onFloor(h, e[0], e[1]) && !lines.some((sg, j) => ptSeg(...e, sg) < 0.02 && !d.line.some((q, u) => u && sg[0] === d.line[u - 1][0] && sg[1] === d.line[u - 1][1]))) stuffed.push(`door ${i} leaves a gap at ${e}`);
    h.movers.forEach((m, j) => { if (d.line.slice(1).some((q, u) => [0, 0.25, 0.5, 0.75, 1].some(v => inSweep(m, d.line[u][0] + (q[0] - d.line[u][0]) * v, d.line[u][1] + (q[1] - d.line[u][1]) * v, S.WALL_HALF + S.BALL_R)))) stuffed.push(`mover ${j} sweeps door ${i}`); });
    h.tubes.forEach((t, j) => [t.a, t.b].forEach(e => { if (d.line.slice(1).some((q, u) => ptSeg(...e, [...d.line[u], ...q]) < S.TUBE_R + S.WALL_HALF)) stuffed.push(`door ${i} on tube ${j}`); }));
  });
  (D.bridges || []).forEach((b, i) => {
    const xs = [...new Set(b.poly.map(p => p[0]))], zs = [...new Set(b.poly.map(p => p[1]))];
    if (b.on === undefined) stuffed.push(`bridge ${i} needs a switch (on)`);
    if (b.poly.length !== 4 || xs.length !== 2 || zs.length !== 2) stuffed.push(`bridge ${i} is not a rectangle`);
    if (new Set(b.poly.map(p => S.groundH(h, ...p).toFixed(2))).size > 1) stuffed.push(`bridge ${i} is not level`);
    if (S.onFloor(h, (xs[0] + xs[1]) / 2, (zs[0] + zs[1]) / 2)) stuffed.push(`bridge ${i} lies on floor`);
  });
  if (all !== h) stuffed.push('no hole without switches');
  check('nothing stuffed into anything', stuffed.length === 0, stuffed.slice(0, 4).join(' | '));

  /* a mover must never pinch a resting ball against a wall: its sweep keeps a whole ball (plus
     the wall's collision margin) clear of every wall line, or it shoves the ball through */
  const pinch = [];
  for (const m of h.movers) for (const sg of h.segs) {
    /* an arm hinged on a wall has to stay a third of a right angle off it at both ends of its arc, so the wedge
       between them opens outward and lets the ball go; any other arm, and any disc, keeps a whole ball clear */
    if (m.kind === 'swing' && ptSeg(m.x, m.z, sg) < 0.12) {
      const wedge = Math.min(...sweep(m).map(([ax, az, bx, bz]) => { const u = 0.3 / m.len; return ptSeg(ax + (bx - ax) * u, az + (bz - az) * u, sg) - ptSeg(m.x, m.z, sg); })), tip = Math.min(...sweep(m).map(([, , bx, bz]) => ptSeg(bx, bz, sg)));
      if (wedge < 0.15 || tip < 2 * R) pinch.push('swing hinge@' + sg.map(v => +v.toFixed(2)).join(',') + ' wedge ' + wedge.toFixed(3) + ' tip ' + tip.toFixed(3));
      continue;
    }
    const room = m.kind === 'swing' ? Math.min(...sweep(m).map(([ax, az, bx, bz]) => segSeg([ax, az, bx, bz], sg))) - 2 * R
      : m.kind === 'pop' || m.kind === 'orbit' ? Math.min(...sweep(m).map(([ax, az, bx, bz]) => segSeg([ax, az, bx, bz], sg))) - m.r - S.BALL_R - R : m.kind === 'spin' ? ptSeg(m.x, m.z, sg) - m.len - 2 * R
      : m.kind === 'gate' ? Math.min(...sweep(m).map(([ax, az, bx, bz]) => segSeg([ax, az, bx, bz], sg))) - 2 * R - 1e-6 + (sweep(m).some(([ax, az, bx, bz]) => segSeg([ax, az, bx, bz], sg) === 0) ? 2 * R : 0)
      : segSeg([m.ax, m.az, m.bx, m.bz], sg) - m.r - S.BALL_R - R;
    if (m.kind === 'gate' && sweep(m).some(([ax, az, bx, bz]) => segSeg([ax, az, bx, bz], sg) === 0)) continue;   /* a gate sliding into a slot in a wall */
    if (room < -1e-9) pinch.push(m.kind + '@' + sg.map(v => +v.toFixed(2)).join(',') + ' short by ' + (-room).toFixed(3));
  }
  check('movers never pinch a ball against a wall', pinch.length === 0, pinch.slice(0, 2).join(' | '));
  /* a mover says all it needs to: a missing field would only show as a ball lost to NaN */
  const need = { spin: ['x', 'z', 'len', 'w', 'phase'], slide: ['ax', 'az', 'bx', 'bz', 'r', 'period'], gate: ['ax', 'az', 'bx', 'bz', 'len', 'period'], orbit: ['x', 'z', 'rx', 'r', 'w'], swing: ['x', 'z', 'len', 'ang', 'amp', 'period'], pop: ['x', 'z', 'r', 'period'] };
  const odd = h.movers.filter(m => !need[m.kind] || need[m.kind].some(k => !Number.isFinite(m[k])) || (m.rest !== undefined && !(m.rest > 0 && m.rest <= 0.7)) || (m.kind === 'swing' && !(m.amp > 0 && m.amp <= 85)) || (m.kind === 'pop' && m.period * (m.up || 0.45) < 0.9));
  check('every mover is fully given: its kind, its fields, and a rest, arc and stay within reason', odd.length === 0, JSON.stringify(odd[0]));
  /* two movers never run through each other, unless they travel together (wagons in a train) */
  const through = [];
  h.movers.forEach((m, i) => h.movers.forEach((n, j) => {
    if (j <= i) return;
    let near = Infinity;
    for (let t = 0; t < 24; t += 0.05) {
      const a = S.moverState(m, t), b = S.moverState(n, t), A = a.bars ? a.bars.map(q => [...q, S.WALL_HALF]) : [[a.x, a.z, a.x, a.z, m.kind === 'pop' ? Math.max(0, a.r) : m.r]], B = b.bars ? b.bars.map(q => [...q, S.WALL_HALF]) : [[b.x, b.z, b.x, b.z, n.kind === 'pop' ? Math.max(0, b.r) : n.r]];
      for (const p of A) for (const q of B) near = Math.min(near, segSeg(p, q) - p[4] - q[4]);
    }
    if (near < 0) through.push(`${i},${j} by ${(-near).toFixed(2)}`);
  }));
  check('no mover runs through another', through.length === 0, through.join(' | '));

  /* a putt into the water costs two strokes in play (the stroke and the penalty), so it counts two here */
  let at = h.tee, last = null, cost = 0, held = 0;
  for (const [a, p, t0] of h.sol || []) { last = S.simulatePutt(h, at, a, p, t0, held); held = last.keys; cost += last.end === 'oob' ? 2 : 1; if (last.end === 'stop') at = [last.x, last.z]; else if (last.end !== 'oob') break; }
  check(`bot solution sinks within par ${h.par}`, !!h.sol && cost <= h.par && last && last.end === 'sunk', JSON.stringify(h.sol));

  if (h.auto) {
    /* an "auto" hole is a showpiece: one controlled line that nearly plays itself into the cup.
       Its sol is a single ace, and at least half of the putts near that line ace too. */
    const [a0, p0] = h.sol[0];
    let near = 0, tot = 0;
    for (const da of [-0.6, 0, 0.6]) for (let k = -3; k <= 3; k++) { tot++; if (S.simulatePutt(h, h.tee, a0 + da, Math.min(1, Math.max(0.02, p0 + k * 0.012)), 0).end === 'sunk') near++; }
    check('auto hole: its sol is an ace and the line around it nearly always aces', h.sol.length === 1 && near / tot >= 0.5, `${near} of ${tot}`);
  } else {
    let aces = 0;
    for (let a = 0; a < 72; a++) for (let p = 1; p <= 20; p++) if (S.simulatePutt(h, h.tee, a * 5, p / 20, 0).end === 'sunk') aces++;
    check('not a gimme: at most 4% of tee shots ace', aces / 1440 <= 0.04, `${aces} of 1440`);
  }

  let seed = 12345 + h.key.length;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bad = [];
  for (let a = 0; a < 360; a += 2) {
    const r = S.simulatePutt(h, h.tee, a, 1, (a % 10) * 0.3);
    if (!Number.isFinite(r.x) || r.end === 'timeout' || (!h.open && (r.end === 'oob' && !h.zones.some(z => z.surf === 'water')))) bad.push(a);
    else if (!h.open && r.end === 'stop' && !S.onFloor(h, r.x, r.z)) bad.push(a + 'off');
  }
  for (let i = 0; i < 60; i++) {
    const r = S.simulatePutt(h, h.tee, rnd() * 360, rnd(), rnd() * 5);
    if (!Number.isFinite(r.x) || r.end === 'timeout') bad.push('r' + i);
  }
  /* no way to lock yourself out: games of random putts, and from wherever the ball lies, with whatever is pressed, there is a way to the cup */
  if (h.keys.length) {
    const V = require('../scripts/tune.cjs').ways(S, h), stuck = [];
    for (let g = 0; g < 14; g++) for (let q = h.tee, K = 0, i = 0; i < 9; i++) {
      const r = S.simulatePutt(h, q, rnd() * 360, 0.2 + 0.8 * rnd(), rnd() * 5, K);
      if (r.end === 'sunk') break;
      if (r.end === 'timeout') bad.push('k' + g);
      if (r.keys !== K && h.keys.length) K = r.keys;
      if (r.end === 'stop') { q = [r.x, r.z]; if (V(K)(...q) >= 100) stuck.push(q.map(v => +v.toFixed(2)).join() + ' with ' + K.toString(2)); }
    }
    check('the cup can be reached from everywhere, whatever is pressed', stuck.length === 0, stuck.slice(0, 3).join(' | '));
  }
  check('240 fuzz putts stay in and terminate', bad.length === 0, bad.slice(0, 5).join());
  return res;
}

(async () => {
  const { check, done } = require('./lib.cjs');
  const S = require('./sim.cjs').loadSim();
  const STRICT = process.env.PUTTX_ALL_WORLDS === '1';
  const worlds = S.allCourses();
  if (STRICT) check('all thirty courses are registered (plus the extras: the classic and the bonus nine)', worlds.filter(w => !S.isExtra(w)).length === 30, worlds.join());
  for (const w of worlds) check(`course ${w}: ${S.HOLES_PER} holes`, S.WORLDS[w].holes.length === (w === S.BONUS ? 9 : S.HOLES_PER) || !STRICT, 'has ' + S.WORLDS[w].holes.length);
  for (const w of worlds) {
    const hs = S.WORLDS[w].holes, auto = hs.filter(h => h.auto).length, crazy = hs.filter(h => h.crazy).length;
    check(`course ${w}: at most 2 auto holes, 3 to 6 crazy holes`, auto <= 2 && ((crazy >= 3 && crazy <= 6) || S.isExtra(w) || !STRICT), `auto ${auto}, crazy ${crazy}`);
  }
  check('at least one course registered', worlds.length > 0);
  if (STRICT) {
    /* variety: what moves belongs to its world, and is not the same thing to and fro all game long */
    const all = worlds.flatMap(w => S.WORLDS[w].holes.flatMap(h => h.movers.map(m => ({ w, m, world: S.isExtra(w) ? w : (w - 1) % 10 + 1 }))));
    const fresh = m => ['orbit', 'swing', 'pop'].includes(m.kind) || m.rest > 0, by = (k, f) => all.reduce((o, a) => { (o[k(a)] = o[k(a)] || new Set()).add(f(a)); return o; }, {});
    const looks = by(a => a.world, a => a.m.look), homes = by(a => a.m.look, a => a.world), wears = {}; for (const { m } of all) wears[m.look] = (wears[m.look] || 0) + 1;
    check('every world has at least six different moving things', Object.values(looks).every(s => s.size >= 6), Object.entries(looks).map(([w, s]) => w + ': ' + s.size).join(', '));
    check('no moving thing is borrowed from another world', Object.values(homes).every(s => s.size === 1), Object.entries(homes).filter(([, s]) => s.size > 1).map(([l]) => l).join(', '));
    check('no one look on more than twelve movers', Object.values(wears).every(k => k <= 12), JSON.stringify(wears));
    check('at least a third of all movers go round, swing, pop up or wait, on every course', all.filter(a => fresh(a.m)).length * 3 >= all.length && worlds.every(w => S.isExtra(w) || all.some(a => a.w === w && fresh(a.m))), all.filter(a => fresh(a.m)).length + ' of ' + all.length);
  }
  const keys = worlds.flatMap(w => S.WORLDS[w].holes.map(h => h.key));
  const n = Math.max(1, Math.min(os.cpus().length, 4)), parts = Array.from({ length: n }, (_, i) => keys.filter((_, k) => k % n === i));
  const results = await Promise.all(parts.filter(p => p.length).map(p => new Promise((res, rej) => {
    const wk = new Worker(__filename, { workerData: { keys: p } });
    wk.on('message', res); wk.on('error', rej);
  })));
  const all = results.flat().sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }));
  for (const [name, ok, detail] of all) check(name, ok, detail);
  done();
})().catch(e => { console.error(e); process.exit(1); });
