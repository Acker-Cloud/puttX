/* course 1, construction yard: conveyor belts, crane arms, dirt, girders, scaffold decks and a boom gate.
   Each hole's `sol` is printed by scripts/solve.cjs; holes-check replays it. */
/* points along a circle from bearing a0 to a1 (degrees, 0 is +z and 90 is +x), for curved boards and round ponds */
function c01Arc(cx, cz, r, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([Math.round((cx + dsin(a) * r) * 1000) / 1000, Math.round((cz + dcos(a) * r) * 1000) / 1000]); }
  return pts;
}
registerWorld(1, { holes: [
  /* 1: the belt. A cross conveyor shoves the ball toward a dirt pocket short of the cup */
  { par: 2, sol: [[22,1,0]], tee: [0, 0.5], cup: [-0.3, 6.6], shape: rect(-0.75, 0, 0.75, 7.4),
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
    tiers: [{ poly: rect(-0.32, 3.2, 0.32, 4.2), h: 0.12 }],
    ramps: [{ x0: -0.32, z0: 2.55, x1: 0.32, z1: 3.2, axis: 'z', h0: 0, h1: 0.12 }, { x0: -0.32, z0: 4.2, x1: 0.32, z1: 4.85, axis: 'z', h0: 0.12, h1: 0 }],
    zones: [{ surf: 'water', poly: [[0.32, 2.62], ...c01Arc(0, 3.7, 1.05, 162, 18, 8), [0.32, 4.78]] },
            { surf: 'water', poly: [[-0.32, 4.78], ...c01Arc(0, 3.7, 1.05, -18, -162, 8), [-0.32, 2.62]] },
            { surf: 'sand', poly: rect(0.9, 6.8, 1.6, 7.4) }] },
  /* 4: scaffold deck. A narrow plank ramp climbs to the deck; miss it and the deck face bounces you back */
  { par: 3, sol: [[352,1,0]], tee: [0, 0.5], cup: [0.55, 6.6], shape: rect(-1, 0, 1, 7.4),
    tiers: [{ poly: rect(-1, 4.6, 1, 7.4), h: 0.25 }],
    ramps: [{ x0: -0.65, z0: 3.3, x1: 0.05, z1: 4.6, axis: 'z', h0: 0, h1: 0.25 }],
    inner: [[[-1, 4.6], [-0.65, 4.6]], [[0.05, 4.6], [1, 4.6]]],
    bumps: [{ x: 0.1, z: 5.8, r: 0.35, h: 0.1 }],
    zones: [{ surf: 'sand', poly: rect(0.15, 7, 1, 7.4) }, { surf: 'sand', poly: rect(-1, 1.6, -0.2, 2.4) }] },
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
  { par: 3, sol: [[2,1,0]], tee: [0, 0.5], cup: [-0.7, 11.8], shape: rect(-1.8, 0, 1.8, 13),
    tiers: [{ poly: rect(-1.8, 0, 1.8, 6), h: 0, sx: -0.01 }, { poly: rect(-1.8, 7.4, 1.8, 13), h: 0.16, sx: 0.01 }],
    ramps: [{ x0: -1.8, z0: 6, x1: 1.8, z1: 7.4, axis: 'z', h0: 0, h1: 0.16 }],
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
    bumps: [{ x: 0, z: 5.2, r: 0.85, h: 0.45 },
            ...[45, 135, 225, 315].flatMap(a => [1.25, 1, 0.75, 0.5].map((d, i) => ({ x: c01Arc(0, 5.2, d, a, a, 1)[0][0], z: c01Arc(0, 5.2, d, a, a, 1)[0][1], r: 0.26, h: i ? -0.05 : -0.04 })))],
    drains: [{ x: 0, z: 5.2, r: 0.3, depth: 0.07, flat: 0.14 }],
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
  { par: 2, sol: [[2,0.76,0]], tee: [0, 0.5], cup: [0.5, 8.8], shape: rect(-1.6, 0, 1.6, 10),
    tiers: [{ poly: rect(-1.6, 0, 1.6, 10), h: 0.05, sx: 0.02 }],
    bumps: [{ x: -0.6, z: 4.5, r: 1.8, h: 0.12 }, { x: 1.1, z: 7.4, r: 1.2, h: -0.06 }] },
  /* 12: gap jump (3 parts, open). Launch off the plank ramp over the trench, or creep round the side plank */
  { crazy: true, par: 3, sol: [[358,1,0]], tee: [0, 0.5], cup: [0, 7.2],
    floors: [rect(-0.8, 0, 0.8, 3.5), rect(0.75, 2.6, 1.35, 5.3), rect(-0.8, 4.3, 0.8, 8)],
    walls: [[[0.8, 2.6], [0.8, 0], [-0.8, 0], [-0.8, 3.5]], [[-0.8, 4.3], [-0.8, 8], [0.8, 8], [0.8, 5.3]]],
    ramps: [{ x0: -0.35, z0: 2.4, x1: 0.35, z1: 3.5, axis: 'z', h0: 0, h1: 0.22 }],
    zones: [{ surf: 'sand', poly: rect(-0.8, 7.6, 0.8, 8) }],
    bumps: [{ x: -0.35, z: 5.6, r: 0.35, h: 0.1 }] },
  /* 13: cement mixer (3 parts). Up the narrow ramp under the crane or the long side ramp, then into the crater */
  { par: 4, sol: [[182,1,1]], tee: [0, 0.5], cup: [0.85, 7.6], shape: rect(-1.5, 0, 1.5, 8.5),
    tiers: [{ poly: rect(-1.5, 5, 1.5, 8.5), h: 0.3 }],
    ramps: [{ x0: -0.3, z0: 3.8, x1: 0.3, z1: 5, axis: 'z', h0: 0, h1: 0.3 },
            { x0: -1.5, z0: 2.8, x1: -0.8, z1: 5, axis: 'z', h0: 0, h1: 0.3 }],
    movers: [{ kind: 'spin', x: 0, z: 5.95, len: 0.55, w: 1.6, phase: 0, look: 'crane' }],
    inner: [[[0.3, 7], [1.5, 7]], [[-0.8, 5], [-0.3, 5]], [[0.3, 5], [1.5, 5]]],
    bumps: [{ x: 0.85, z: 7.6, r: 0.5, h: -0.1 }],
    zones: [{ surf: 'sand', poly: rect(0.45, 3.2, 1.5, 5) }, { surf: 'sand', poly: rect(-1.5, 8.1, 1.5, 8.5) }] },
  /* 14: the site office: the container fills the yard, so go round it. A firm putt off the angled board on the right
     skims the dirt and runs up to the neck; the left is clean but takes a lay-up. Then ride over the belt into the booth round the cup */
  { par: 3, sol: [[320,1,0],[314,0.68,0]], tee: [0, 0.5], cup: [1.15, 7.95], aim0: 20,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.9], [2, 3.3], [2, 4.5], [0.31, 6.19], [0.31, 6.6], [1.7, 6.6], [1.7, 8.4], [-1.7, 8.4], [-1.7, 6.6], [-0.31, 6.6], [-0.31, 6.19], [-2, 4.5], [-2, 3.3], [-0.6, 1.9]],
    inner: [[[0.55, 7.65], [0.55, 8.4]], ring(rect(-0.9, 3.1, 0.9, 4.4))],
    zones: [{ surf: 'sand', poly: rect(-2, 3.3, -1.1, 4.2) }, { push: [-1.3, 0], poly: rect(-1.7, 6.9, 1.7, 7.5) }, { surf: 'sand', poly: rect(-1.7, 7.5, -0.9, 8.4) }] },
  /* 15: boom gate climb (3 parts). Ramp to the deck, beat the barrier, then the chute or the pipe to the green */
  { crazy: true, par: 3, sol: [[2,0.96,1],[358,0.88,0]], tee: [0, 0.5], cup: [0.6, 8.7], shape: rect(-1.4, 0, 1.4, 9.6),
    tiers: [{ poly: rect(-1.4, 3.6, 1.4, 6.4), h: 0.35 }],
    ramps: [{ x0: -0.35, z0: 2.4, x1: 0.35, z1: 3.6, axis: 'z', h0: 0, h1: 0.35 }],
    inner: [[[-1.4, 3.6], [-0.35, 3.6]], [[0.35, 3.6], [1.4, 3.6]], [[-1.4, 4.6], [-0.3, 4.6]], [[0.3, 4.6], [1.4, 4.6]], [[-1.4, 6.4], [-0.45, 6.4]], [[0.35, 6.4], [1.4, 6.4]]],
    movers: [{ kind: 'gate', ax: -0.62, az: 4.6, bx: 0, bz: 4.6, len: 0.31, ang: 90, period: 3.8, rest: 0.35, look: 'boom' }],
    tubes: [{ a: [1, 5.6], b: [1, 7.4], dir: 0 }],
    bumps: [{ x: -0.2, z: 7.8, r: 0.45, h: 0.18 }],
    zones: [{ surf: 'sand', poly: rect(-1.4, 8.9, -0.3, 9.6) }] },
  /* 16: the long pour (long green). An uphill slab over two low dirt ridges, a wide swale, a bunker
     on the right and a crown that kicks a short lag away from the cup */
  { par: 3, sol: [[2,0.92,0]], tee: [0, 0.5], cup: [0.6, 12.4], shape: rect(-1.7, 0, 1.7, 14),
    tiers: [{ poly: rect(-1.7, 0, 1.7, 14), h: 0, sz: 0.012 }],
    bumps: [{ x: -1, z: 5, r: 1.5, h: 0.15 }, { x: 1.2, z: 6.5, r: 1.5, h: 0.12 }, { x: 0, z: 9.5, r: 1.6, h: -0.08 }, { x: -1.2, z: 12, r: 1.2, h: 0.1 }],
    zones: [{ surf: 'sand', poly: rect(-1.7, 8.6, -1.1, 10.4) }] },
  /* 17: the quarry (3 parts). Drop two gravel benches into the pit, past the crane, and straight up the haul ramp;
     or walk the turf rim round the left, where one soft putt too wide falls in. Then over the spoil hump to the cup */
  { crazy: true, par: 3, sol: [[338,0.92,0],[20,1,0]], tee: [0, 0.5], cup: [1, 7.8], aim0: 0, shape: [[-1.7, 0], [1.7, 0], [1.7, 8.6], [-1.7, 8.6], [-1.7, 6.4], [-1.7, 1.6]],
    tiers: [{ poly: rect(-1.8, -0.1, 1.8, 8.7), h: 0.3 }, { poly: rect(-1.8, 1.6, 1.1, 5.5), h: 0.15 }, { poly: rect(-1.8, 2.5, 0.6, 4.6), h: 0 }],
    ramps: [{ x0: -1.8, z0: 4.6, x1: -0.95, z1: 6.4, axis: 'z', h0: 0, h1: 0.3 }],
    inner: [[[-0.95, 6.4], [1.1, 6.4], [1.1, 7.1]]],
    movers: [{ kind: 'orbit', x: -0.6, z: 3.7, rx: 0.38, rz: 0.38, r: 0.15, w: 1.6, phase: 0, look: 'mixer' }],
    zones: [{ surf: 'sand', poly: rect(0, 4, 0.6, 4.6) }, { surf: 'fast', poly: rect(-1.7, 1.6, 1.1, 5.5) }, { surf: 'fast', poly: rect(-1.7, 5.5, -0.95, 6.4) }],
    bumps: [{ x: 0, z: 7.6, r: 0.45, h: 0.12 }] },
  /* 18: topping out (4 parts, open). The belt ramp, the boom gate on the deck, the chute or the pipe, the crane green */
  { crazy: true, par: 5, sol: [[326,0.8,0],[100,1,0]], tee: [0, 0.5], cup: [0.4, 9.4], aim0: 0,
    floors: [rect(-1, 0, 1, 3.05), rect(-0.45, 3, 0.45, 4.45), rect(-1.2, 4.4, 3.4, 6), rect(-0.2, 5.99, 3.6, 10.2)],
    walls: [[[-0.45, 3.05], [-1, 3.05], [-1, 0], [1, 0], [1, 3.05], [0.45, 3.05]],
            [[-0.45, 4.4], [-1.2, 4.4], [-1.2, 6], [2, 6]], [[0.45, 4.4], [3.4, 4.4], [3.4, 6], [3.6, 6], [3.6, 10.2], [-0.2, 10.2], [-0.2, 6]],
            [[3, 6], [3.4, 6]], [[1.3, 4.4], [1.3, 4.75]], [[1.3, 5.65], [1.3, 6]]],
    tiers: [{ poly: rect(-1.2, 4.4, 3.4, 6), h: 0.4 }],
    ramps: [{ x0: -0.45, z0: 3.05, x1: 0.45, z1: 4.4, axis: 'z', h0: 0, h1: 0.4 }],
    zones: [{ push: [0, 1.6], poly: rect(-0.45, 3.05, 0.45, 4.4) }],
    movers: [{ kind: 'gate', ax: 1.3, az: 4.85, bx: 1.3, bz: 5.55, len: 0.45, ang: 0, period: 3, look: 'girder' }, { kind: 'swing', x: 1.7, z: 8, len: 0.55, ang: 270, amp: 60, period: 3, phase: 0, look: 'barrier' }],
    tubes: [{ a: [2.8, 5.2], b: [3.05, 6.9], dir: -20 }],
    bumps: [{ x: 0.4, z: 9.4, r: 0.5, h: -0.1 }, { x: 0.6, z: 7.4, r: 0.45, h: 0.2 }] },
] });
