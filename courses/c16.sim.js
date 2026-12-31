/* world 6, course 16: the lava tubes. Same volcano, more going on: decks that drop to lower greens,
   crater mouths that feed tubes to other decks, boulders and basalt gates guarding the drops.
   Crater cups: a cone plus a narrower bowl at one spot leaves a flat floor for the cup. */
const V16_CRATER = (x, z, k = 1) => [{ x, z, r: 1.1 * k, h: 0.32 }, { x, z, r: 0.55 * k, h: -0.2 }];
const V16_LAVA = poly => ({ surf: 'water', poly });
const V16_MUD = poly => ({ surf: 'mud', poly });
const V16_COL = (x, z, r = 0.12) => ({ x, z, r, top: 0.3, look: 'basalt' });
/* points on a circle, from angle a0 to a1 in degrees (0 is +z, 90 is +x) */
const V16_ARC = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + dsin(a) * r, cz + dcos(a) * r]; });
/* basalt honeycomb: hexagonal cells 1.5 m across the flats. HV is the corner of cell c at angle a, EDGE the full wall on the
   side facing each angle, DOOR that wall with a gap w wide in its middle */
const V16_HV = (c, a, r = 0.866) => [c[0] + dsin(a * Math.PI / 180) * r, c[1] + dcos(a * Math.PI / 180) * r];
const V16_HEX = (x, z, r = 0.9) => [30, 90, 150, 210, 270, 330].map(a => V16_HV([x, z], a, r));
const V16_EDGE = (c, ...as) => as.map(a => [V16_HV(c, a - 30), V16_HV(c, a + 30)]);
const V16_DOOR = (c, a, w) => { const [p, q] = V16_EDGE(c, a)[0], k = 0.5 - w / 1.732, m = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; return [[p, m(p, q, k)], [m(q, p, k), q]]; };
/* a steam vent in the floor: it pushes the ball away, hardest half way out */
const V16_VENT = (x, z, r = 0.8, a = 1.2) => ({ x, z, r, a: -a });
/* a round table of rock */
const V16_DISC = (x, z, r) => V16_ARC(x, z, r, 0, 345, 23);
/* a spine of rock along [x, z, half width] points: up one side and back down the other */
const V16_SPINE = pts => {
  const side = s => pts.map(([x, z, w], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.sqrt(dx * dx + dz * dz); return [x + s * dz / l * w, z - s * dx / l * w]; });
  return side(1).concat(side(-1).reverse());
};
/* a lake of lava with rocks standing in it, h high (or one height each): the lava's outline runs out to each rock, round it and back */
const V16_HOLES = (lake, rocks) => { const area = p => p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0); return [...lake, lake[0], ...rocks.flatMap(r => { const q = area(r) * area(lake) > 0 ? r.slice().reverse() : r; return [...q, q[0], lake[0]]; })]; };
const V16_LAKE = (shape, h, rocks) => ({ shape, tiers: rocks.map((poly, i) => ({ poly, h: Array.isArray(h) ? h[i] : h })), zones: [V16_LAVA(V16_HOLES(shape, rocks))] });
registerWorld(16, { holes: [
  /* 1: long green: the dusk apron: a long lag across the fall line and over a low ridge, with a lick of lava waiting on the low side; then turn down the fall line for the flag, and mind the pace */
  { par: 3, sol: [[357,0.75,0],[-176.25,0.25,0]], tee: [0, 0.5], cup: [3.6, 9.0], aim0: 0, shape: [[-1.6, 0], [1.6, 0], [1.6, 7.6], [4.6, 7.6], [4.6, 10.2], [-1.6, 10.2]],
    tiers: [{ poly: rect(-1.7, -0.1, 4.7, 10.3), h: 0.18, sx: -0.03 }],
    bumps: [{ x: -0.6, z: 4.5, r: 1.5, h: 0.1 }, { x: 1, z: 2.4, r: 0.9, h: -0.05 }],
    zones: [V16_LAVA([[1.6, 4.6], [0.8, 4.9], [0.45, 5.6], [0.8, 6.3], [1.6, 6.6]]), V16_LAVA(rect(4.2, 7.6, 4.6, 10.2))], posts: [V16_COL(2.9, 9.0)] },
  /* 2: off the ash deck through the gap, over the creek bridge, and round the end of the wall to the crater (4 parts) */
  { par: 3, sol: [[156,1,0],[39,0.905,0]], tee: [-0.5, 0.6], cup: [-0.4, 7.7], aim0: 15, shape: rect(-1.2, 0, 1.2, 8.7),
    inner: [[[-1.2, 2.6], [0.3, 2.6]], [[-1.2, 6.3], [0.45, 6.3]]],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 2.6), h: 0.3 }],
    bumps: [...V16_CRATER(-0.4, 7.7, 0.78)],
    zones: [V16_LAVA(rect(-1.2, 4.3, 0.4, 4.9)), V16_MUD(rect(-1.2, 5.6, -0.4, 6.25)), V16_LAVA(rect(0.6, 8.3, 1.2, 8.7))] },
  /* 3: the basalt honeycomb: drop from cell to cell round the outside, or turn into the side cell and thread the door past the column (3 parts) */
  { par: 3, sol: [[6,0.845,0]], tee: [-1.3, 1.5], cup: [0.27, 3.85], aim0: 0,
    floors: [V16_HEX(-1.3, 1.75), V16_HEX(0, 2.5), V16_HEX(-1.3, 3.25), V16_HEX(-1.3, 4.75), V16_HEX(0, 5.5), V16_HEX(0, 4)],
    walls: [...V16_EDGE([-1.3, 1.75], 120, 180, 240, 300), ...V16_EDGE([0, 2.5], 60, 120, 180), ...V16_EDGE([-1.3, 3.25], 240, 300, 60), ...V16_EDGE([-1.3, 4.75], 240, 300, 0), ...V16_EDGE([0, 5.5], 300, 0, 60, 120), ...V16_EDGE([0, 4], 60, 120),
      ...V16_DOOR([-1.3, 1.75], 60, 0.56), ...V16_DOOR([-1.3, 1.75], 0, 0.5), ...V16_EDGE([0, 2.5], 300), ...V16_DOOR([0, 2.5], 0, 0.46), ...V16_DOOR([-1.3, 4.75], 120, 0.54)],
    tiers: [{ poly: V16_HEX(-1.3, 1.75, 0.866), h: 0.3 }, { poly: V16_HEX(0, 2.5, 0.866), h: 0.3 }, { poly: V16_HEX(-1.3, 3.25, 0.866), h: 0.22 }, { poly: V16_HEX(-1.3, 4.75, 0.866), h: 0.14 }, { poly: V16_HEX(0, 5.5, 0.866), h: 0.08 }],
    zones: [V16_LAVA(V16_HEX(0, 5.8, 0.38))], posts: [V16_COL(0.0, 3.1)] },
  /* 4: up the ramp to the shelf, round the slab that stands across the top of it, and into the crater behind (3 parts) */
  { par: 3, sol: [[7.5,1,0],[28.5,0.72,0]], tee: [0, 0.5], cup: [0.3, 7.4], shape: rect(-1.4, 0, 1.4, 8.6),
    ramps: [{ x0: -0.65, z0: 3, x1: 0.65, z1: 4.2, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-1.5, 4.2, 1.5, 8.7), h: 0.3 }],
    inner: [[[-1.4, 4.2], [-0.65, 4.2]], [[0.65, 4.2], [1.4, 4.2]], [[-0.55, 5.7], [0.75, 5.7]]],
    bumps: [{ x: 0, z: 1.8, r: 0.5, h: 0.15 }, ...V16_CRATER(0.3, 7.4, 0.8)],
    zones: [V16_MUD(rect(-1.4, 4.7, -0.7, 5.3)), V16_LAVA(rect(-1.4, 8.2, -0.3, 8.6))] },
  /* 5: the dragon's back: one winding spine of rock over the lava lake, no rails, with a hump on each leg that throws a fast ball in the air. Knuckle to knuckle */
  { par: 4, sol: [[173,0.77,0],[20,0.3,0],[318.5,0.47,0]], tee: [0, 0.7], cup: [0.3, 8.8], aim0: 0,
    ...V16_LAKE(rect(-1.8, 0, 3.4, 9.8), 0.3, [V16_SPINE([[0, 0, 1], [0, 1.6, 1], [0, 1.9, 0.54], [0, 3.1, 0.50], [0, 3.6, 0.66], [0.15, 4, 0.76], [0.5, 4.4, 0.64], [0.95, 4.8, 0.50], [1.4, 5.2, 0.56], [1.75, 5.7, 0.74], [1.75, 6.2, 0.70], [1.5, 6.7, 0.50], [1.15, 7.2, 0.52], [0.95, 7.5, 0.79], [0.8, 7.75, 0.98], [0.65, 8.1, 1.16], [0.52, 8.5, 1.2], [0.42, 8.9, 1.1], [0.36, 9.25, 0.82], [0.33, 9.45, 0.5]])]),
    bumps: [{ x: 0, z: 2.7, r: 0.42, h: 0.03 }, { x: 0.95, z: 4.8, r: 0.42, h: 0.03 }, { x: 1.4, z: 6.85, r: 0.42, h: 0.03 }] },
  /* 6: the vent slalom: half a wall, and the other half, and a vent blowing in the way of each gap, with lava in the elbow. Out wide, back across, and out again; then round the corner to the flag */
  { par: 4, sol: [[45,1,0],[63,1,0],[21.5,0.845,0]], tee: [0, 0.5], cup: [3.1, 9.1], aim0: 0, shape: [[-1, 0], [1, 0], [1, 7.8], [3.8, 7.8], [3.8, 9.8], [-1, 9.8]], inner: [[[1, 3.6], [0.02, 3.6]], [[-1, 5.6], [-0.02, 5.6]], [[2.1, 9.8], [2.1, 8.5]]],
    wells: [V16_VENT(-0.26, 2.6, 0.68, 1.45), V16_VENT(0.26, 4.6, 0.68, 1.45), V16_VENT(-0.26, 6.6, 0.68, 1.45)],
    zones: [V16_LAVA(rect(0.58, 2.2, 1, 3.6)), V16_LAVA(rect(-1, 4.2, -0.58, 5.6)), V16_LAVA(rect(0.58, 6.2, 1, 7.6)), V16_LAVA(rect(3.4, 7.8, 3.8, 8.6))] },
  /* 7: eruption pinball: fire it up the plunger lane, round the dome and down through the steam vents to the apron; the lava drain waits in the middle (crazy, 4 parts) */
  { par: 2, crazy: true, sol: [[1.5,0.96,0]], tee: [-1.65, 0.5], cup: [0.6, 1.1], aim0: 0,
    shape: [[-1.95, 0], [-1.35, 0], [1.35, 0], [1.35, 1.5], [1.35, 2.5], [1.35, 3.5], [1.35, 4.6], ...V16_ARC(-0.3, 4.6, 1.65, 90, -90, 20), [-1.95, 3.5], [-1.95, 2.5], [-1.95, 1.5]],
    inner: [[[-1.35, 0], [-1.35, 1.5], [-1.35, 2.2], [-1.35, 2.9], [-1.35, 3.6], [-1.35, 4.4]], [[1.35, 2.6], [0.75, 2.1]], [[-1.35, 2.6], [-0.75, 2.1]]],
    tiers: [{ poly: rect(-1.35, 1.5, 1.45, 6.4), h: -0.225, sz: 0.15 }, { poly: rect(-2.05, 1.5, -1.35, 6.4), h: -0.225, sz: 0.15 }],
    posts: [{ x: -0.5, z: 4.6, r: 0.16, e: 1.25, top: 0.3, look: 'vent' }, { x: 0.5, z: 4.6, r: 0.16, e: 1.25, top: 0.3, look: 'vent' }, { x: 0, z: 3.8, r: 0.16, e: 1.25, top: 0.3, look: 'vent' }, V16_COL(0, 2.0), V16_COL(-0.7, 3.3, .08), V16_COL(0.7, 3.3, .08)],
    zones: [V16_LAVA(rect(-0.3, 0, 0.3, 0.4))] },
  /* 8: the fuse: the big gun is cold until you light it. Down the side gallery past the golem to the fuse, back to the gun, over the lava, then time the basalt gate to the crater */
  { par: 5, crazy: true, sol: [[282,0.95,0],[310,0.75,1.5],[67,1,0],[-1.5,0.845,0]], tee: [-0.3, 0.6], cup: [0.5, 8.5], aim0: 280, shape: [[-4, 0.4], [-1.4, 0.4], [-1.4, 0], [1.4, 0], [1.4, 9.8], [-1.4, 9.8], [-1.4, 1.6], [-4, 1.6]],
    keys: [{ x: -3.6, z: 1.3, r: 0.13 }], kicks: [{ x: 0.95, z: 2.5, r: 0.18, up: 4.6, v: 2.2, dir: 0, on: 0 }], inner: [[[-1.4, 3.0], [0.6, 3.0]], [[-1.4, 6.5], [-0.75, 6.5]], [[-0.05, 6.5], [1.4, 6.5]]],
    movers: [{ kind: 'slide', ax: -2.3, az: 0.77, bx: -2.3, bz: 1.23, r: 0.17, period: 2.6, phase: 0, rest: 0.25, look: 'golem' }, { kind: 'gate', ax: -0.84, az: 6.1, bx: 0.84, bz: 6.1, len: 0.34, ang: 90, period: 3.2, look: 'basalt' }],
    bumps: V16_CRATER(0.5, 8.5, 0.85), zones: [V16_LAVA(rect(-1.4, 3.05, 1.4, 4.2)), V16_LAVA(rect(-1.4, 8.6, -0.7, 9.8))], posts: [V16_COL(0.3, 1.9)] },
  /* 9: the caldera express: down the chute, off the banked corner and into the lava tube, which spits
     the ball at a fixed pace into the vortex, round and round and into the cup (auto) */
  { par: 3, auto: true, sol: [[0,0.75,0]], tee: [0, 0.5], cup: [2.4, 2], aim0: 0,
    shape: [[-0.4, 0], [3.7, 0], [3.7, 4.0], [2.1, 5.0], [2.1, 5.4], [1.6, 5.4], [1.2, 5.6], [0.4, 5.6], [-0.4, 4.8]],
    inner: [[[0.4, 0], [0.4, 3.6], [1.2, 5.0], [2.1, 5.0]]],
    tiers: [{ poly: rect(-0.5, -0.1, 0.4, 1.6), h: 0.3 }],
    ramps: [{ x0: -0.4, z0: 1.6, x1: 0.4, z1: 3.2, axis: 'z', h0: 0.3, h1: 0 }],
    drains: [{ x: 2.4, z: 2, r: 1.4, depth: 0.3, flat: 0.12 }],
    tubes: [{ a: [1.8, 5.2], b: [1.4, 0.5], dir: 0, keep: 0, add: 1.1 }],
    zones: [{ surf: 'fast', poly: rect(-0.4, 1.6, 0.4, 3.2) }] },
  /* 10: the valve: one great vent blows in the middle of the crater and the flag is right behind it. Skirt it by the low wall to the valve on the far side, and it dies and the putt is plain; or swing round it on the high side while it blows, with lava on the rim either way */
  { par: 4, sol: [[31.5,0.8,0],[310.5,0.77,0]], tee: [-1.7, 0.6], cup: [0.95, 6.1], aim0: 0, shape: [[-2.1, 0], [-1.3, 0], [-1.3, 3.2], ...V16_ARC(0, 5.2, 2.1, 218.3, -90, 40)],
    wells: [{ ...V16_VENT(0, 5.2, 1.3, 2.4), off: 0 }], keys: [{ x: 1.5, z: 4.35, r: 0.13 }],
    zones: [V16_LAVA(V16_ARC(0, 5.2, 2.06, -30, 28, 8).concat(V16_ARC(0, 5.2, 1.52, 28, -30, 8))), V16_LAVA(V16_ARC(0, 5.2, 2.06, 145, 198, 7).concat(V16_ARC(0, 5.2, 1.6, 198, 145, 7)))], posts: [V16_COL(1.35, 6.4), V16_COL(1.15, 5.6)] },
  /* 11: the gorge: creep along the rim ledge, lay up down the ramp, or slam it down one ramp and up the other (3 parts) */
  { par: 3, sol: [[348,1,0],[90.81,0.245,0]], tee: [0.25, 0.5], cup: [-0.3, 7.6], aim0: 0, shape: rect(-1.2, 0, 1.2, 8.6),
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 2.2), h: 0.26 }, { poly: rect(0.7, 2.2, 1.3, 6.2), h: 0.26 }, { poly: rect(-1.3, 6.2, 1.3, 8.7), h: 0.26 }],
    ramps: [{ x0: -0.4, z0: 2.2, x1: 0.7, z1: 3.4, axis: 'z', h0: 0.26, h1: 0 }, { x0: -1.2, z0: 5, x1: -0.4, z1: 6.2, axis: 'z', h0: 0, h1: 0.26 }],
    inner: [[[-1.2, 2.2], [-0.4, 2.2]], [[-0.4, 6.2], [0.7, 6.2]]],
    bumps: V16_CRATER(-0.3, 7.6, 0.7),
    zones: [V16_LAVA(rect(-1.2, 2.25, -0.45, 3.1))] },
  /* 12: long green: three bays of lava reach across 13 m of ash from one side and then the other, and a vent blows in the mouth of the middle one. Thread it leg by leg */
  { par: 4, sol: [[307.5,1,0],[300,1,0],[158.14,0.21,0]], tee: [1.2, 0.5], cup: [1.2, 12.7], aim0: 340, shape: rect(-2.2, 0, 2.2, 13.7),
    bumps: [{ x: -1, z: 2.4, r: 1.2, h: 0.1 }, { x: 0.6, z: 11.6, r: 1.2, h: 0.09 }], wells: [V16_VENT(1.42, 7.4, 0.72, 1.0)],
    zones: [V16_LAVA([[2.2, 3.4], [0.2, 3.5], [-0.5, 3.9], [-0.5, 4.5], [0.2, 4.9], [2.2, 5.0]]), V16_LAVA([[-2.2, 6.6], [-0.2, 6.7], [0.5, 7.1], [0.5, 7.7], [-0.2, 8.1], [-2.2, 8.2]]), V16_LAVA([[2.2, 9.6], [0.5, 9.7], [-0.2, 10.1], [-0.2, 10.5], [0.5, 10.9], [2.2, 11.0]])] },
  /* 13: the obsidian blades: a bare causeway over the lake with three blades of black glass turning on it, one way, the other way, and back. Go by each when it lies along the road */
  { par: 4, crazy: true, sol: [[348,0.425,0],[13,0.685,0]], tee: [0, 0.5], cup: [0.9, 8.5], aim0: 0, shape: rect(-1.6, 0, 1.6, 9.6),
    movers: [[2.7, 1.8], [4.4, -1.8], [6.1, 1.8]].map(([z, w]) => ({ kind: 'spin', x: 0, z, len: 0.5, w, phase: z, look: 'obsidian' })),
    zones: [V16_LAVA(rect(-1.6, 1.7, -0.82, 7.0)), V16_LAVA(rect(0.82, 1.7, 1.6, 7.0)), V16_LAVA(rect(-1.6, 9.2, 0, 9.6))], posts: [V16_COL(0.35, 7.9), V16_COL(1.0, 7.75)] },
  /* 14: the anvils: three flat-topped rocks, each lower than the last and each across a crack from the one before. Hit it hard enough to clear the crack; the board at the back of the rock stops it */
  { par: 4, sol: [[349.5,1,0],[339,0.5,0]], tee: [0, 0.6], cup: [1.0, 6.5], aim0: 0,
    ...V16_LAKE(rect(-1.4, 0, 3.6, 7.9), [0.44, 0.31, 0.18, 0.05], [rect(-1, 0, 1, 1.86), V16_DISC(0, 3.1, 1.0), V16_DISC(2.1, 3.87, 1.0), V16_DISC(1.23, 6.26, 1.3)]),
    posts: [V16_COL(1.25, 6.0)],
    inner: [V16_ARC(0, 3.1, 0.95, -80, 35, 8), V16_ARC(2.1, 3.87, 0.95, 20, 140, 9), V16_ARC(1.23, 6.26, 1.25, -115, 75, 12)] },
  /* 15: the drowned bridge: ring the gong on the rock across the rib and a bridge of basalt rises out of the lava; over it, round the golem, and along the last rib to the flag */
  { par: 5, crazy: true, sol: [[276,0.8,0],[111.5,1,0.5],[50,0.78,0]], tee: [0.6, 1.8], cup: [3.9, 7.1], aim0: 280,
    floors: [V16_ARC(0, 2.2, 1.3, 22.5, 382.5, 8), rect(-2.3, 1.87, -1.1, 2.53), V16_ARC(-3.1, 2.2, 1.0, 22.5, 382.5, 8), rect(-1.4, 4.6, 1.4, 7.4), rect(1.3, 6.3, 2.7, 6.92), V16_ARC(3.5, 6.6, 1.05, 22.5, 382.5, 8)],
    walls: [V16_ARC(0, 2.2, 1.3, 22.5, 247.5, 5).concat([[-1.2, 1.87]]), [[-1.2, 2.53], ...V16_ARC(0, 2.2, 1.3, 292.5, 337.5, 1), [-0.4, 3.4]], [[0.4, 3.4], [0.5, 3.4]], V16_ARC(-3.1, 2.2, 1.0, 112.5, 427.5, 7),
      [[-0.4, 4.6], [-1.4, 4.6], [-1.4, 7.4], [1.4, 7.4], [1.4, 6.92]], [[1.4, 6.3], [1.4, 4.6], [0.4, 4.6]], V16_ARC(3.5, 6.6, 1.05, 292.5, 607.5, 7)],
    keys: [{ x: -3.55, z: 2.2, r: 0.15 }], bridges: [{ poly: rect(-0.4, 3.39, 0.4, 4.61), on: 0 }], doors: [{ line: [[-0.4, 3.4], [0.4, 3.4]], off: 0 }],
    movers: [{ kind: 'slide', ax: -1.0, az: 5.6, bx: 1.0, bz: 5.6, r: 0.16, period: 3.2, phase: 0, rest: 0.35, look: 'golem' }], posts: [V16_COL(3.5, 6.65)] },
  /* 16: the three throats: one mouth in the lava tube and three ways it can spit you, by pace. Just right leaves you a short putt to the second tube, which comes out by the flag; too soft leaves you a corner to turn, and too hard leaves you in the mud with lava dead ahead */
  { par: 4, crazy: true, sol: [[33,1,0],[33,0.875,0],[318.5,0.47,0]], tee: [-1.2, 0.5], cup: [-0.4, 9.7], aim0: 33, shape: rect(-1.9, 0, 1.9, 10.4),
    inner: [[[-1.9, 2.8], [1.9, 2.8]], [[-0.62, 2.8], [-0.62, 5.0]], [[0.62, 2.8], [0.62, 5.0]], [[-0.7, 7.0], [1.9, 7.0]]],
    tubes: [{ a: [0, 2.3], b: [-1.25, 3.2], dir: 0, keep: 0.3, outs: [{ under: 1.5, b: [0, 3.2], dir: 0, keep: 0.6, add: 0.3 }, { under: 2.1, b: [1.25, 3.2], dir: 0, keep: 0.6, add: 0.6 }] }, { a: [0.95, 6.3], b: [1.3, 7.5], dir: 0, keep: 0.4, add: 0.8 }],
    zones: [V16_MUD(rect(-1.9, 4.2, -0.62, 5.0)), V16_LAVA(rect(-1.9, 5.2, -0.85, 6.2)), V16_LAVA([[-1.1, 8.2], [-0.5, 8.0], [-0.3, 8.6], [-0.6, 9.1], [-1.2, 8.9]])], posts: [V16_COL(-0.6, 1.0), V16_COL(0.3, 9.1), V16_COL(1.5, 5.3)] },
  /* 17: long green: the hog's back: 12 m along the crest of a long ridge that falls away to lava on both sides; the further off the crest you stray, the faster it takes you */
  { par: 3, sol: [[354,0.95,0],[10,0.5,0]], tee: [0.4, 0.5], cup: [-0.4, 11.2], aim0: 0, shape: rect(-1.6, 0, 1.6, 12.2),
    tiers: [{ poly: rect(-1.7, -0.1, 1.7, 12.3), h: 0.12 }, { poly: rect(-1.7, 1.8, 0, 9.6), h: 0.12, sx: 0.034 }, { poly: rect(0, 1.8, 1.7, 9.6), h: 0.12, sx: -0.034 }],
    bumps: [{ x: 0, z: 5.6, r: 1.0, h: 0.07 }], zones: [V16_LAVA([[-1.6, 2.2], [-1.25, 2.7], [-1.12, 5.6], [-0.95, 8.6], [-1.1, 9.3], [-1.6, 9.5]]), V16_LAVA([[1.6, 2.2], [1.25, 2.7], [1.12, 5.6], [0.95, 8.6], [1.1, 9.3], [1.6, 9.5]])] },
  /* 18: the summit: past the geyser and up the ramp to the ledge, over the first crater, by the vent that blows toward the lava, through the golem's gate, and down round the wall into the summit crater (crazy, 5 parts) */
  { par: 5, crazy: true, sol: [[12,0.925,0],[52,0.875,0]], tee: [0, 0.5], cup: [0.1, 9.85], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 4], [3, 4], [3, 10.8], [-0.8, 10.8]],
    inner: [[[-0.8, 6.8], [1.5, 6.8]], [[2.25, 6.8], [3, 6.8]], [[-0.8, 8.7], [1.4, 8.7]]],
    ramps: [{ x0: -0.8, z0: 3, x1: 0.8, z1: 4.2, axis: 'z', h0: 0, h1: 0.36 }],
    tiers: [{ poly: rect(-1, 4.2, 3.2, 6.8), h: 0.36 }, { poly: rect(-1, 6.8, 3.2, 11), h: 0.15 }],
    movers: [{ kind: 'pop', x: 0, z: 1.8, r: 0.18, period: 3, phase: 0, look: 'geyser' }, { kind: 'slide', ax: 1.5, az: 6.4, bx: 2.6, bz: 6.4, r: 0.18, period: 3.4, phase: 0, rest: 0.35, look: 'golem' }],
    bumps: [...V16_CRATER(0.1, 9.85, 0.8), ...V16_CRATER(0.3, 5.5, 0.7)],
    wells: [V16_VENT(2.2, 5.5, 0.5, 2.0)],
    zones: [V16_LAVA(rect(1.2, 4.2, 3, 4.7)), V16_LAVA(rect(-0.8, 7.4, 0.2, 7.9)), V16_LAVA(rect(2.5, 8.2, 3, 9.6)), V16_MUD(rect(-0.8, 10.4, 1.2, 10.8))] },
] });
