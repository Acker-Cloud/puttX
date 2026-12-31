/* course 1, construction yard: conveyor belts, crane arms, dirt, girders, scaffold decks and a boom gate.
   Each hole's `sol` is printed by scripts/solve.cjs; holes-check replays it. */
/* points along a circle from bearing a0 to a1 (degrees, 0 is +z and 90 is +x), for curved boards and round ponds */
function c01Arc(cx, cz, r, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([Math.round((cx + dsin(a) * r) * 1000) / 1000, Math.round((cz + dcos(a) * r) * 1000) / 1000]); }
  return pts;
}
/* belts round a bend: wedges of the ring between radius r0 and r1, each pushing at k m/s2 along the way round from bearing a0 to a1 */
function c01Belts(cx, cz, r0, r1, a0, a1, n, k) {
  const s = (a1 - a0) / n;
  return Array.from({ length: n }, (_, i) => { const a = a0 + s * i, t = (a + s / 2 + (s > 0 ? 90 : -90)) * Math.PI / 180; return { push: [k * dsin(t), k * dcos(t)], poly: [...c01Arc(cx, cz, r1, a, a + s, 4), ...c01Arc(cx, cz, r0, a + s, a, 4)] }; });
}
/* a winding fairway: the outline of a road through [x, z, width] points, on a smooth curve with n steps between points */
function c01Road(pts, n) {
  const at = (i, k) => pts[Math.max(0, Math.min(pts.length - 1, i))][k], r3 = v => Math.round(v * 1000) / 1000, mid = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = i ? 1 : 0; j <= n; j++) {
    const t = j / n, c = k => { const a = at(i - 1, k), b = at(i, k), d = at(i + 1, k), e = at(i + 2, k); return b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a))); };
    mid.push([c(0), c(1), c(2)]);
  }
  const side = s => mid.map(([x, z, w], i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(mid.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.sqrt(tx * tx + tz * tz); return [r3(x + s * w / 2 * tz / l), r3(z - s * w / 2 * tx / l)]; });
  return [...side(1), ...side(-1).reverse()];
}
registerWorld(1, { holes: [
  /* 1: the belt. A cross conveyor shoves the ball toward a dirt pocket short of the cup */
  { par: 2, sol: [[348,0.99,0]], tee: [0, 0.5], cup: [-0.3, 6.6], shape: rect(-0.75, 0, 0.75, 7.4),
    zones: [{ push: [1.6, 0], poly: rect(-0.75, 3, 0.75, 4.2) }, { surf: 'sand', poly: rect(0.2, 4.9, 0.75, 6) }],
    bumps: [{ x: -0.45, z: 2, r: 0.4, h: 0.1 }] },
  /* 2: girder dogleg. Bank off the back girder past a dirt mound in the corner */
  { par: 3, sol: [[28,1,0],[38,0.96,0]], tee: [0, 0.5], cup: [-3.4, 3.9], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 4.6], [-4, 4.6], [-4, 3.2], [-0.7, 3.2]],
    inner: [[[-1.9, 4.6], [-1.9, 4.05]], [[-2.7, 3.2], [-2.7, 3.7]]],
    bumps: [{ x: 0.1, z: 3.95, r: 0.45, h: 0.16 }],
    zones: [{ surf: 'sand', poly: rect(-4, 4.25, -3, 4.6) }] },
  /* 3: the plank bridge. Straight over the flooded footing on a bare plank with no rails, or the long dry way round the pond */
  { par: 2, sol: [[32,0.92,0]], tee: [0, 0.5], cup: [-0.3, 6.4], shape: rect(-1.6, 0, 1.6, 7.4),
    tiers: [{ poly: rect(-0.42, 3.2, 0.42, 4.2), h: 0.12 }],
    ramps: [{ x0: -0.42, z0: 2.55, x1: 0.42, z1: 3.2, axis: 'z', h0: 0, h1: 0.12 }, { x0: -0.42, z0: 4.2, x1: 0.42, z1: 4.85, axis: 'z', h0: 0.12, h1: 0 }],
    zones: [{ surf: 'water', poly: [[0.42, 2.66], ...c01Arc(0, 3.7, 1.05, 156, 24, 8), [0.42, 4.74]] },
            { surf: 'water', poly: [[-0.42, 4.74], ...c01Arc(0, 3.7, 1.05, -24, -156, 8), [-0.42, 2.66]] },
            { surf: 'sand', poly: rect(0.9, 6.8, 1.6, 7.4) }] },
  /* 4: the first loop. The kerbs funnel any firm putt up into the big yellow loop and over it onto a round dished yard, where
     the slope feeds the cup. Too soft and it slides back out for another go */
  { par: 2, sol: [[-1.5,0.825,0],[59.41,0.02,0]], tee: [0, 0.5], cup: [0, 6.1], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.2], [0.2, 2.95], [0.5, 3.05], ...c01Arc(0.1, 5.6, 1.9, 167.8, -170.9, 24), [-0.2, 2.95], [-0.6, 1.2]],
    tubes: [{ a: [0, 3.2], b: [0.25, 3.2], dir: 0, loop: 0.5, min: 1.6, keep: 0.8, add: 0 }],
    bumps: [{ x: 0, z: 6.1, r: 0.8, h: -0.03 }] },
  /* 5: the crane gate. Two site containers block the lane: thread the tunnel between them under the slewing jib, or go round either end */
  { par: 3, sol: [[0,0.76,0]], tee: [0, 0.5], cup: [0, 6.6], shape: rect(-1.4, 0, 1.4, 7.6),
    inner: [ring(rect(0.25, 3.5, 0.8, 4.6)), ring(rect(-0.8, 3.5, -0.25, 4.6))],
    movers: [{ kind: 'spin', x: 0.38, z: 2.8, len: 0.42, w: 1.3, phase: 0, look: 'crane' }],
    bumps: [{ x: 0, z: 5.5, r: 0.4, h: 0.1 }],
    zones: [{ surf: 'sand', poly: rect(-1.4, 6.9, -0.5, 7.6) }] },
  /* 6: pipe run (3 parts). Scaffold deck, then a drop or the pipe, then a girder and a crane on the yard */
  { par: 3, sol: [[26,0.88,1],[28,0.96,0]], tee: [0, 0.5], cup: [-0.6, 8], shape: rect(-1.2, 0, 1.2, 9),
    tiers: [{ poly: rect(-1.2, 0, 1.2, 3.6), h: 0.4 }],
    tubes: [{ a: [0.8, 3], b: [-0.85, 5.75], dir: 90 }],
    inner: [[[-1.2, 5.2], [0.3, 5.2]]],
    movers: [{ kind: 'swing', x: 0.15, z: 7, len: 0.6, ang: 200, amp: 70, period: 3.2, phase: 1, look: 'digger' }],
    zones: [{ surf: 'sand', poly: rect(-1.2, 8.5, 1.2, 9) }] },
  /* 7: the haul road (long green). A broad lower apron, a gentle bank up to the top tier, a dirt ridge
     that leans the lag right and a swale short of the cup */
  { par: 3, sol: [[2,1,0]], tee: [0, 0.5], cup: [-0.7, 11.8], shape: c01Road([[0, 0, 2], [0.1, 3, 3], [0.7, 6.4, 3], [-0.2, 10, 3.4], [-0.5, 13, 2.6]], 6),
    tiers: [{ poly: rect(-2.4, -0.1, 2.6, 6), h: 0, sx: -0.01 }, { poly: rect(-2.4, 7.4, 2.6, 13.1), h: 0.16, sx: 0.01 }],
    ramps: [{ x0: -2.4, z0: 6, x1: 2.6, z1: 7.4, axis: 'z', h0: 0, h1: 0.16 }],
    bumps: [{ x: 1.6, z: 3.5, r: 1.6, h: 0.14 }, { x: -0.6, z: 9.2, r: 1.1, h: -0.07 }, { x: 1.2, z: 11, r: 1.4, h: 0.1 }] },
  /* 8: the horseshoe. Up the slab, off the curved back board and down the far lane: the slope brings a firm putt home */
  { par: 2, sol: [[6,0.88,0]], tee: [-1, 0.5], cup: [1, 1.2], aim0: 0,
    shape: [[-0.5, 0], [-1.5, 0], ...c01Arc(0, 3, 1.5, -90, 90, 24), [1.5, 0], [0.5, 0], ...c01Arc(0, 3, 0.5, 90, -90, 8)],
    tiers: [{ poly: rect(-1.6, -0.1, 1.6, 4.6), h: 0, sz: 0.05 }, { poly: rect(-1.6, -0.1, -0.4, 0.9), h: 0.045 }],
    zones: [{ surf: 'sand', poly: rect(0.5, 0, 1.5, 0.5) }] },
  /* 9: the spoil heap. The cup sits in the crater on top of a gravel mound with four turf gullies: lag to the foot of
     one, then pace it up to the rim. Too soft rolls back down to the foot, too hot flies over the top */
  { par: 3, sol: [[0,0.72,0]], tee: [0, 0.5], cup: [0, 5.2],
    shape: [[-0.8, 0], [0.8, 0], ...c01Arc(0, 5.2, 2, 156.4, -156.4, 14)],
    bumps: [{ x: 0, z: 5.2, r: 0.9, h: 0.32 },
            ...[45, 135, 225, 315].flatMap(a => [1.25, 1, 0.75, 0.5].map((d, i) => ({ x: c01Arc(0, 5.2, d, a, a, 1)[0][0], z: c01Arc(0, 5.2, d, a, a, 1)[0][1], r: 0.26, h: i ? -0.05 : -0.04 })))],
    drains: [{ x: 0, z: 5.2, r: 0.42, depth: 0.09, flat: 0.14 }],
    zones: [0, 90, 180, 270].map(a => ({ surf: 'fast', poly: [...c01Arc(0, 5.2, 1.3, a - 33, a + 33, 6), ...c01Arc(0, 5.2, 0.36, a + 20, a - 20, 3)] })) },
  /* 10: scaffold climb (3 parts). Ramp to the first lift, cross the belt that wants you off the edge, ramp to the top deck */
  { par: 4, sol: [[326,0.8,0],[356,1,0],[2,0.56,0]], tee: [0.6, 0.5], cup: [0.6, 8.3], aim0: -20,
    shape: [[-1.4, 0], [1.4, 0], [1.4, 3.4], [1.4, 6.2], [1.4, 9], [-1.4, 9], [-1.4, 6.2], [-1.4, 3.4]],
    tiers: [{ poly: rect(-1.4, 3.4, 1.4, 6.2), h: 0.22 }, { poly: rect(-1.4, 6.2, 1.4, 9), h: 0.41 }],
    ramps: [{ x0: -1.4, z0: 2.2, x1: -0.6, z1: 3.4, axis: 'z', h0: 0, h1: 0.22 },
            { x0: 0.6, z0: 5, x1: 1.4, z1: 6.2, axis: 'z', h0: 0.22, h1: 0.41 }],
    inner: [[[0.6, 5], [0.6, 6.2]], [[1.4, 7.1], [-0.5, 7.1]], [[-0.6, 3.4], [1.4, 3.4]], [[-1.4, 6.2], [0.6, 6.2]]],
    zones: [{ push: [0, -0.9], poly: rect(-0.6, 3.4, 0.5, 6.2) }],
    bumps: [{ x: -0.95, z: 8.3, r: 0.35, h: 0.12 }] },
  /* 11: the poured slab (long green). One long slab leaning to the right, a low hump to read round and a
     soft dip by the cup */
  { par: 2, sol: [[12,0.97,0]], tee: [0, 0.5], cup: [0.5, 8.8], shape: c01Road([[0, 0, 2], [0, 3, 3.1], [0.1, 7, 3.3], [0.3, 10, 2.4]], 6),
    tiers: [{ poly: rect(-2, -0.1, 2.2, 10.1), h: 0.05, sx: 0.026 }],
    bumps: [{ x: -0.6, z: 4.5, r: 1.8, h: 0.12 }, { x: 1.1, z: 7.4, r: 1.2, h: -0.06 }] },
  /* 12: gap jump (3 parts, open). Launch off the plank ramp over the trench, or creep round the side plank */
  { crazy: true, par: 3, sol: [[358,1,0]], tee: [0, 0.5], cup: [0, 7.2],
    floors: [rect(-0.8, 0, 0.8, 3.5), rect(0.75, 2.6, 1.35, 5.3), rect(-0.8, 4.3, 0.8, 8)],
    walls: [[[0.8, 2.6], [0.8, 0], [-0.8, 0], [-0.8, 3.5]], [[-0.8, 4.3], [-0.8, 8], [0.8, 8], [0.8, 5.3]]],
    ramps: [{ x0: -0.35, z0: 2.4, x1: 0.35, z1: 3.5, axis: 'z', h0: 0, h1: 0.22 }],
    zones: [{ surf: 'sand', poly: rect(-0.8, 7.6, 0.8, 8) }],
    bumps: [{ x: -0.35, z: 5.6, r: 0.35, h: 0.1 }] },
  /* 13: the site coaster (auto, 5 parts). Down off the tee deck, over the first loop, round the banked boards at the top, over the
     second loop the other way and into the round hopper, where the ball winds down to the cup. A firm straight putt rides it all */
  { par: 3, auto: true, crazy: true, sol: [[0,0.8,0]], tee: [0, 0.5], cup: [-3.22, 1.9], aim0: 0,
    shape: [[-0.35, 0], [0.35, 0], [0.35, 2.3], [0.2, 3.15], [0.5, 3.25], [0.5, 5.2], ...c01Arc(-0.95, 5.2, 1.45, 90, -90, 24), [-2.22, 3.9], [-2.6, 3.7], ...c01Arc(-3.22, 1.9, 1.41, 26, -270, 32), [-1.81, 3.9], [-1.55, 5.2], ...c01Arc(-0.95, 5.2, 0.6, -90, 90, 12), [-0.35, 2.3]],
    tiers: [{ poly: rect(-0.45, -0.1, 0.45, 1), h: 0.35 }],
    ramps: [{ x0: -0.45, z0: 1, x1: 0.45, z1: 2.1, axis: 'z', h0: 0.35, h1: 0 }],
    drains: [{ x: -3.22, z: 1.9, r: 1.2, depth: 0.3, flat: 0.12 }],
    tubes: [{ a: [0, 3.4], b: [0.25, 3.4], dir: 0, loop: 0.5, min: 1.6, keep: 0.9, add: 0 }, { a: [-2.01, 3.6], b: [-2.26, 3.6], dir: 180, loop: 0.4, min: 1.2, keep: 0, add: 1.3 }],
    zones: c01Belts(-0.95, 5.2, 0.6, 1.45, 90, -90, 4, 2) },
  /* 14: the short cut. A site container fills the yard. Hit it firm and straight and the ball goes over the loop beside it and comes
     out in front of the cup; the wide road round the other side is always open, but it comes out behind the fence */
  { par: 3, sol: [[9,0.99,0]], tee: [1.22, 0.5], cup: [0.85, 6.9], aim0: 0,
    shape: [[-1.2, 0], [1.9, 0], [1.9, 7.4], [1.2, 8.2], [-1.2, 8.2], [-1.9, 7.4], [-1.9, 0.9]],
    inner: [ring(rect(-0.75, 2.5, 0.6, 5.1)), [[1.9, 2.3], [1.46, 3.95], [1.9, 4.05]], [[0.6, 2.5], [0.99, 3.95], [0.99, 4.6], [0.6, 5.1]], [[0.2, 8.2], [0.2, 6.3]]],
    tubes: [{ a: [1.22, 4.2], b: [1.47, 4.25], dir: 0, loop: 0.45, min: 2.6, keep: 0.8, add: 0 }],
    zones: [{ surf: 'sand', poly: rect(-1.9, 3.4, -1.3, 4.6) }],
    bumps: [{ x: 0.85, z: 6.9, r: 0.5, h: -0.03 }] },
  /* 15: boom gate climb (3 parts). Ramp to the deck, beat the barrier, then the chute or the pipe to the green */
  { crazy: true, par: 3, sol: [[0.5,0.93,0]], tee: [0, 0.5], cup: [0.6, 8.7], shape: rect(-1.4, 0, 1.4, 9.6),
    tiers: [{ poly: rect(-1.4, 3.6, 1.4, 6.4), h: 0.35 }],
    ramps: [{ x0: -0.5, z0: 2.4, x1: 0.5, z1: 3.6, axis: 'z', h0: 0, h1: 0.35 }],
    inner: [[[-1.4, 3.6], [-0.5, 3.6]], [[0.5, 3.6], [1.4, 3.6]], [[-1.4, 4.6], [-0.3, 4.6]], [[0.3, 4.6], [1.4, 4.6]], [[-1.4, 6.4], [-0.45, 6.4]], [[0.35, 6.4], [1.4, 6.4]]],
    movers: [{ kind: 'gate', ax: -0.62, az: 4.6, bx: 0, bz: 4.6, len: 0.31, ang: 90, period: 4.4, rest: 0.5, look: 'boom' }],
    tubes: [{ a: [1, 5.6], b: [1, 7.4], dir: 0 }],
    bumps: [{ x: -0.2, z: 7.8, r: 0.45, h: 0.18 }],
    zones: [{ surf: 'sand', poly: rect(-1.4, 8.9, -0.3, 9.6) }] },
  /* 16: the long pour (long green). An uphill slab that winds left and back right again: over two low dirt ridges, through a wide
     swale, past the bunker on the bend and a crown that kicks a short lag away from the cup */
  { par: 3, sol: [[0,0.95,0],[40,0.655,0]], tee: [0, 0.5], cup: [-0.9, 12.6], aim0: 6, shape: c01Road([[0, 0, 2], [0.1, 3, 2.8], [1.5, 6.6, 3], [0.6, 10.2, 3.2], [-0.8, 13.6, 2.6]], 6),
    tiers: [{ poly: rect(-3, -0.2, 3.6, 14.4), h: 0, sz: 0.012 }],
    bumps: [{ x: -0.6, z: 4.6, r: 1.4, h: 0.13 }, { x: 2, z: 5.6, r: 1.5, h: 0.14 }, { x: 0.9, z: 9.4, r: 1.5, h: -0.08 }, { x: 0.2, z: 12.2, r: 1.1, h: 0.09 }],
    zones: [{ surf: 'sand', poly: rect(-0.8, 8.4, -0.35, 9.8) }] },
  /* 17: the quarry (3 parts). Drop two gravel benches into the pit, past the crane, and straight up the haul ramp;
     or walk the turf rim round the left, where one soft putt too wide falls in. Then over the spoil hump to the cup */
  { crazy: true, par: 3, sol: [[338,0.92,0],[20,1,0]], tee: [0, 0.5], cup: [1, 7.8], aim0: 0, shape: [[-1.7, 0], [1.7, 0], [1.7, 8.6], [-1.7, 8.6], [-1.7, 6.4], [-1.7, 1.6]],
    tiers: [{ poly: rect(-1.8, -0.1, 1.8, 8.7), h: 0.3 }, { poly: rect(-1.8, 1.6, 1.1, 5.5), h: 0.15 }, { poly: rect(-1.8, 2.5, 0.6, 4.6), h: 0 }],
    ramps: [{ x0: -1.8, z0: 4.6, x1: -0.95, z1: 6.4, axis: 'z', h0: 0, h1: 0.3 }],
    inner: [[[-0.95, 6.4], [1.1, 6.4], [1.1, 7.1]]],
    movers: [{ kind: 'orbit', x: -0.6, z: 3.7, rx: 0.38, rz: 0.38, r: 0.15, w: 1.6, phase: 0, look: 'mixer' }],
    zones: [{ surf: 'sand', poly: rect(0, 4, 0.6, 4.6) }, { surf: 'fast', poly: rect(-1.7, 1.6, 1.1, 5.5) }, { surf: 'fast', poly: rect(-1.7, 5.5, -0.95, 6.4) }],
    bumps: [{ x: 0, z: 7.6, r: 0.45, h: 0.12 }] },
  /* 18: topping out (4 parts). Over the loop, up the belt and onto the top deck past the crane in one great putt, or round the dirt a
     step at a time. Then through the doorway and along the deck: into the pipe, which spins the ball down the big hopper to the cup, or down the chute to it */
  { crazy: true, par: 3, sol: [[180,1,0],[309.5,0.78,0]], tee: [1.5, 0.5], cup: [-2, 3.4], aim0: 0,
    shape: [[0, 0], [2.4, 0], [2.4, 6.14], [2.4, 6.26], [2.4, 8.4], [-3.6, 8.4], [-3.6, 6.2], [-2.5, 6.2], [-2.5, 5.025], ...c01Arc(-2, 3.4, 1.7, -17.1, -342.9, 36), [-1.5, 6.2], [0, 6.2]],
    inner: [[[2.4, 1.7], [1.7, 2.95], [2.4, 3.15]], [[0.85, 1.9], [1.3, 2.95], [1.3, 3.6]], [[0, 6.2], [1.15, 6.2]], [[2.05, 6.2], [2.4, 6.2]], [[-0.7, 6.2], [-0.7, 7.45]], [[-0.7, 8], [-0.7, 8.4]], [[-2.2, 8.4], [-2.9, 7.52], [-3.6, 7.52]], [[-2.5, 6.2], [-2.9, 7.08], [-3.6, 7.08]]],
    tiers: [{ poly: rect(-3.7, 6.2, 2.5, 8.5), h: 0.35 }],
    ramps: [{ x0: 1.15, z0: 4.8, x1: 2.05, z1: 6.2, axis: 'z', h0: 0, h1: 0.35 }, { x0: -2.6, z0: 5.1, x1: -1.4, z1: 6.2, axis: 'z', h0: 0, h1: 0.35 }],
    drains: [{ x: -2, z: 3.4, r: 1.25, depth: 0.28, flat: 0.12 }],
    movers: [{ kind: 'spin', x: 1.6, z: 7.4, len: 0.5, w: 1.3, phase: 0, look: 'crane' }],
    tubes: [{ a: [1.5, 3.2], b: [1.75, 3.2], dir: 0, loop: 0.5, min: 2.4, keep: 0.85, add: 0 }, { a: [-3.2, 7.3], b: [-2.94, 4.5], dir: 186, keep: 0, add: 1.2 }],
    zones: [{ push: [0, 1.6], poly: rect(1.15, 4.8, 2.05, 6.2) }, { surf: 'sand', poly: rect(0, 2.2, 0.8, 3.2) }] },
] });
