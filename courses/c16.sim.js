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
registerWorld(16, { holes: [
  /* 1: long green: the dusk apron, an 8 m lag across the fall line over a low ridge */
  { par: 2, sol: [[-3.25,0.91,0]], tee: [0, 0.5], cup: [0.5, 7.9], shape: rect(-1.5, 0, 1.5, 8.9),
    tiers: [{ poly: rect(-1.6, -0.1, 1.6, 9), h: 0.15, sx: -0.03 }],
    bumps: [{ x: -0.6, z: 4.5, r: 1.5, h: 0.1 }, { x: 1, z: 2.4, r: 1, h: -0.05 }] },
  /* 2: off the ash deck through the gap, over the creek bridge (3 parts) */
  { par: 3, sol: [[29.5,1,0]], tee: [-0.5, 0.6], cup: [-0.5, 6.6], aim0: 15, shape: rect(-1.2, 0, 1.2, 7.6),
    inner: [[[-1.2, 2.6], [0.3, 2.6]]],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 2.6), h: 0.3 }],
    bumps: [...V16_CRATER(-0.5, 6.6, 0.85)],
    zones: [V16_LAVA(rect(-1.2, 4.3, 0.45, 4.9)), V16_MUD(rect(0.45, 5.2, 1.2, 5.7)), V16_LAVA(rect(0.5, 7.2, 1.2, 7.6))] },
  /* 3: the basalt honeycomb: drop from cell to cell round the outside, or turn into the side cell and thread the door past the column (3 parts) */
  { par: 3, sol: [[154,1,0]], tee: [-1.3, 1.5], cup: [0.27, 3.85], aim0: 0,
    floors: [V16_HEX(-1.3, 1.75), V16_HEX(0, 2.5), V16_HEX(-1.3, 3.25), V16_HEX(-1.3, 4.75), V16_HEX(0, 5.5), V16_HEX(0, 4)],
    walls: [...V16_EDGE([-1.3, 1.75], 120, 180, 240, 300), ...V16_EDGE([0, 2.5], 60, 120, 180), ...V16_EDGE([-1.3, 3.25], 240, 300, 60), ...V16_EDGE([-1.3, 4.75], 240, 300, 0), ...V16_EDGE([0, 5.5], 300, 0, 60, 120), ...V16_EDGE([0, 4], 60, 120),
      ...V16_DOOR([-1.3, 1.75], 60, 0.5), ...V16_DOOR([-1.3, 1.75], 0, 0.44), ...V16_EDGE([0, 2.5], 300), ...V16_DOOR([0, 2.5], 0, 0.36), ...V16_DOOR([-1.3, 4.75], 120, 0.46)],
    tiers: [{ poly: V16_HEX(-1.3, 1.75, 0.866), h: 0.3 }, { poly: V16_HEX(0, 2.5, 0.866), h: 0.3 }, { poly: V16_HEX(-1.3, 3.25, 0.866), h: 0.22 }, { poly: V16_HEX(-1.3, 4.75, 0.866), h: 0.14 }, { poly: V16_HEX(0, 5.5, 0.866), h: 0.08 }],
    zones: [V16_LAVA(V16_HEX(0, 5.8, 0.38))], posts: [V16_COL(0.0, 3.1)] },
  /* 4: up the ramp to the crater shelf (3 parts) */
  { par: 3, sol: [[2,0.92,0]], tee: [0, 0.5], cup: [0.3, 6.6], shape: rect(-1.2, 0, 1.2, 7.8),
    ramps: [{ x0: -0.5, z0: 3, x1: 0.5, z1: 4.2, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-1.3, 4.2, 1.3, 7.9), h: 0.3 }],
    inner: [[[-1.2, 4.2], [-0.5, 4.2]], [[0.5, 4.2], [1.2, 4.2]]],
    bumps: [{ x: 0, z: 1.8, r: 0.5, h: 0.2 }, ...V16_CRATER(0.3, 6.6, 0.85)],
    zones: [V16_MUD(rect(-1.2, 4.7, -0.4, 5.3)), V16_LAVA(rect(-1.2, 7.4, 1.2, 7.8))] },
  /* 5: long green: up the bank to the top tier, which tilts back at you, past a shoulder and a knoll */
  { par: 3, sol: [[2.25,0.79,0]], tee: [0, 0.5], cup: [0.6, 10.2], shape: rect(-1.8, 0, 1.8, 11.2),
    tiers: [{ poly: rect(-1.9, -0.1, 1.9, 5), h: 0.05 }, { poly: rect(-1.9, 6.2, 1.9, 11.3), h: 0.262, sz: -0.01 }],
    ramps: [{ x0: -1.8, z0: 5, x1: 1.8, z1: 6.2, axis: 'z', h0: 0.05, h1: 0.2 }],
    bumps: [{ x: 1, z: 3, r: 1.8, h: 0.12 }, { x: -0.9, z: 8.5, r: 1.3, h: 0.09 }] },
  /* 6: dogleg off the deck: drop down the side chute, past the boulder, into the crater (3 parts) */
  { par: 3, sol: [[28,0.8,0],[93.75,0.95,0]], tee: [0, 0.5], cup: [-2.8, 5.2], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 6], [-3.6, 6], [-3.6, 4.2], [-0.7, 4.2]],
    tiers: [{ poly: rect(-0.8, -0.1, 0.8, 3.4), h: 0.25 }],
    ramps: [{ x0: -0.7, z0: 3.4, x1: 0.7, z1: 4.4, axis: 'z', h0: 0.25, h1: 0 }],
    bumps: [{ x: 0, z: 5.2, r: 0.5, h: 0.25 }, ...V16_CRATER(-2.8, 5.2, 0.8)],
    movers: [{ kind: 'orbit', x: -1.6, z: 5.1, rx: 0.8, rz: 0.42, r: 0.16, w: 1.6, phase: 0, look: 'salamander' }],
    zones: [V16_LAVA(rect(-2.3, 5.65, -1.9, 6))] },
  /* 7: eruption pinball: fire it up the plunger lane, round the dome and down through the steam vents to the apron; the lava drain waits in the middle (crazy, 4 parts) */
  { par: 2, crazy: true, sol: [[0,0.96,0]], tee: [-1.65, 0.5], cup: [0.6, 1.1], aim0: 0,
    shape: [[-1.95, 0], [-1.35, 0], [1.35, 0], [1.35, 1.5], [1.35, 2.5], [1.35, 3.5], [1.35, 4.6], ...V16_ARC(-0.3, 4.6, 1.65, 90, -90, 20), [-1.95, 3.5], [-1.95, 2.5], [-1.95, 1.5]],
    inner: [[[-1.35, 0], [-1.35, 1.5], [-1.35, 2.2], [-1.35, 2.9], [-1.35, 3.6], [-1.35, 4.4]], [[1.35, 2.6], [0.75, 2.1]], [[-1.35, 2.6], [-0.75, 2.1]]],
    tiers: [{ poly: rect(-1.35, 1.5, 1.45, 6.4), h: -0.225, sz: 0.15 }, { poly: rect(-2.05, 1.5, -1.35, 6.4), h: -0.225, sz: 0.15 }],
    posts: [{ x: -0.5, z: 4.6, r: 0.16, e: 1.25, top: 0.3, look: 'vent' }, { x: 0.5, z: 4.6, r: 0.16, e: 1.25, top: 0.3, look: 'vent' }, { x: 0, z: 3.8, r: 0.16, e: 1.25, top: 0.3, look: 'vent' }, V16_COL(0, 2.0), V16_COL(-0.7, 3.3, .08), V16_COL(0.7, 3.3, .08)],
    zones: [V16_LAVA(rect(-0.3, 0, 0.3, 0.4))] },
  /* 8: lava falls: three decks stepping down, a boulder on the middle one (crazy, 3 parts) */
  { par: 4, crazy: true, sol: [[8,0.88,0.5]], tee: [0, 0.5], cup: [0.6, 8.4], shape: rect(-1.2, 0, 1.2, 9.2),
    inner: [[[-1.2, 2.8], [0.1, 2.8]], [[0.7, 2.8], [1.2, 2.8]], [[-0.6, 5.8], [1.2, 5.8]]],
    tiers: [{ poly: rect(-1.4, -0.2, 1.4, 2.8), h: 0.44 }, { poly: rect(-1.4, 2.8, 1.4, 5.8), h: 0.22 }],
    movers: [{ kind: 'slide', ax: -0.8, az: 4.2, bx: 0.8, bz: 4.2, r: 0.18, period: 2.6, phase: 0, look: 'lavaball' }],
    posts: [V16_COL(0.2, 7.8), V16_COL(1.0, 7.8)],
    zones: [V16_LAVA(rect(-1.2, 3.2, -0.6, 3.7)), V16_LAVA(rect(-1.2, 8.8, -0.2, 9.2)), V16_MUD(rect(0.6, 5, 1.2, 5.6))] },
  /* 9: the caldera express: down the chute, off the banked corner, round the first vortex into
     its lava tube, which spits the ball at a fixed pace into the second vortex and the cup (auto) */
  { par: 3, auto: true, sol: [[0, 0.9, 0]], tee: [0, 0.5], cup: [2.4, 2], aim0: 0,
    shape: [[-0.4, 0], [3.7, 0], [3.7, 6.6], [2.9, 7.4], [0.4, 7.4], [-0.4, 6.6]],
    inner: [[[0.4, 0], [0.4, 5.2]], [[0.4, 4.2], [3.7, 4.2]]],
    tiers: [{ poly: rect(-0.5, -0.1, 0.4, 1.6), h: 0.3 }],
    ramps: [{ x0: -0.4, z0: 1.6, x1: 0.4, z1: 3.2, axis: 'z', h0: 0.3, h1: 0 }],
    drains: [{ x: 2.3, z: 5.8, r: 1.5, depth: 0.3, flat: 0.11 }, { x: 2.4, z: 2, r: 1.4, depth: 0.3, flat: 0.12 }],
    tubes: [{ a: [2.3, 5.8], b: [1.4, 0.5], dir: 0, keep: 0, add: 1.45 }],
    zones: [{ surf: 'fast', poly: rect(-0.4, 1.6, 0.4, 3.2) }] },
  /* 10: two craters on the plateau: the left tube drops by the cup, the right one sends you back (3 parts) */
  { par: 3, sol: [[2,0.8,0],[82,0.64,0]], tee: [0, 0.5], cup: [-0.6, 8.2], aim0: 0, shape: rect(-1.5, 0, 1.5, 9),
    ramps: [{ x0: -1.5, z0: 1.6, x1: 1.5, z1: 2.6, axis: 'z', h0: 0, h1: 0.24 }],
    tiers: [{ poly: rect(-1.6, 2.6, 1.6, 5.4), h: 0.24 }],
    inner: [[[-1.5, 5.4], [-0.2, 5.4]], [[0.5, 5.4], [1.5, 5.4]]],
    bumps: [...V16_CRATER(0.8, 4, 0.75), ...V16_CRATER(-0.8, 4, 0.75), ...V16_CRATER(-0.6, 8.2, 0.85)],
    tubes: [{ a: [0.8, 4], b: [0.9, 6.6], dir: 330 }, { a: [-0.8, 4], b: [-1, 0.6], dir: 20 }],
    zones: [V16_LAVA(rect(-1.5, 6.6, -0.4, 7.1)), V16_LAVA(rect(0.4, 8.7, 1.5, 9))] },
  /* 11: the gorge: creep along the rim ledge, lay up down the ramp, or slam it down one ramp and up the other (3 parts) */
  { par: 3, sol: [[350,1,0],[26,0.64,0]], tee: [0.25, 0.5], cup: [-0.3, 7.6], aim0: 0, shape: rect(-1.2, 0, 1.2, 8.6),
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 2.2), h: 0.36 }, { poly: rect(0.7, 2.2, 1.3, 6.2), h: 0.36 }, { poly: rect(-1.3, 6.2, 1.3, 8.7), h: 0.36 }],
    ramps: [{ x0: -0.4, z0: 2.2, x1: 0.7, z1: 3.4, axis: 'z', h0: 0.36, h1: 0 }, { x0: -1.2, z0: 5, x1: -0.4, z1: 6.2, axis: 'z', h0: 0, h1: 0.36 }],
    inner: [[[-1.2, 2.2], [-0.4, 2.2]], [[-0.4, 6.2], [0.7, 6.2]]],
    bumps: V16_CRATER(-0.3, 7.6, 0.7),
    zones: [V16_LAVA(rect(-1.2, 2.25, -0.45, 3.1))] },
  /* 12: long green: the caldera floor, 12 m over a swale, a broad shoulder and a knoll on a side-slope */
  { par: 3, sol: [[14,1,0]], tee: [0, 0.5], cup: [0.9, 12.3], shape: rect(-2.2, 0, 2.2, 13.4),
    tiers: [{ poly: rect(-2.3, -0.1, 2.3, 13.5), h: 0.2, sx: 0.025, sz: -0.004 }],
    bumps: [{ x: -1, z: 4.5, r: 2, h: -0.12 }, { x: 1.2, z: 7.5, r: 2.2, h: 0.16 }, { x: -0.8, z: 10.2, r: 1.4, h: 0.08 }] },
  /* 13: the lava lake: straight over on the bare basalt beam, or take the walled bridge to the island and ride its crater tube (crazy, 3 parts) */
  { par: 3, crazy: true, sol: [[180,0.88,0],[14,0.44,0]], tee: [0.5, 0.5], cup: [1.2, 7.8], aim0: 0, shape: rect(-2, 0, 2, 8.8),
    tiers: [{ poly: rect(-2.1, -0.1, 2.1, 2.2), h: 0.15 }, { poly: rect(0.34, 2.2, 0.66, 6.6), h: 0.15 }, { poly: [[-0.6, 2.2], [0.1, 2.2], [-0.58, 3.8], [-1.28, 3.8]], h: 0.15 },
      { poly: rect(-1.9, 3.8, -0.58, 5.4), h: 0.15 }, { poly: rect(-2.1, 6.6, 2.1, 8.9), h: 0.15 }],
    inner: [[[-0.6, 2.2], [-1.28, 3.8], [-1.9, 3.8], [-1.9, 5.4], [-0.58, 5.4], [-0.58, 3.8], [0.1, 2.2]]],
    bumps: V16_CRATER(-1.25, 4.6, 0.65),
    tubes: [{ a: [-1.25, 4.6], b: [-1.4, 7], dir: 0 }],
    zones: [V16_LAVA(rect(0.66, 2.2, 2, 6.6)), V16_LAVA([[0.1, 2.2], [0.34, 2.2], [0.34, 3.8], [-0.58, 3.8]]), V16_LAVA(rect(-0.58, 3.8, 0.34, 5.4)), V16_LAVA(rect(-2, 5.4, 0.34, 6.6)),
      V16_LAVA([[-2, 2.2], [-0.6, 2.2], [-1.28, 3.8], [-2, 3.8]]), V16_LAVA(rect(-2, 3.8, -1.9, 5.4))] },
  /* 14: the basalt windmill: time the putt past the turning arm and down the tunnel to the cup green (3 parts) */
  { par: 3, sol: [[318,0.96,0]], tee: [0, 0.5], cup: [-0.65, 6.9], aim0: 0,
    shape: [[-1.4, 0], [1.4, 0], [1.4, 3], [0.25, 3.6], [0.25, 4.6], [1.4, 4.6], [1.4, 7.8], [-1.4, 7.8], [-1.4, 4.6], [-0.25, 4.6], [-0.25, 3.6], [-1.4, 3]],
    movers: [{ kind: 'spin', x: 0.38, z: 2.7, len: 0.45, w: 1.2, phase: 0, look: 'obsidian' }],
    zones: [V16_LAVA(rect(0.5, 7.45, 1.4, 7.8))] },
  /* 15: the gated drop: a sliding basalt gate guards the gap off the deck (crazy, 3 parts) */
  { par: 4, crazy: true, sol: [[-1,0.71,0]], tee: [0, 0.5], cup: [0.8, 8], shape: rect(-1.4, 0, 1.4, 9),
    tiers: [{ poly: rect(-1.5, -0.1, 1.5, 4), h: 0.4 }],
    inner: [[[-1.4, 4], [-0.45, 4]], [[0.45, 4], [1.4, 4]]],
    movers: [{ kind: 'gate', ax: -0.84, az: 3.6, bx: 0.84, bz: 3.6, len: 0.3, ang: 90, period: 3.4, look: 'basalt' }],
    bumps: [{ x: -0.5, z: 5.8, r: 0.5, h: 0.25 }, ...V16_CRATER(0.8, 8, 0.85)],
    zones: [V16_LAVA(rect(-1.4, 6.6, -0.2, 7.1)), V16_MUD(rect(0.6, 5, 1.4, 5.6)), V16_LAVA(rect(-1.4, 8.7, 0, 9))] },
  /* 16: chained tubes: crater to the upper deck, crater to the cup green, or the long way down the ramps (crazy, 4 parts) */
  { par: 4, crazy: true, sol: [[10,0.8,0],[106,0.88,0]], tee: [0, 0.5], cup: [2.6, 1.2], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 4.4], [1.8, 4.4], [1.8, 0], [3.4, 0], [3.4, 7], [-0.8, 7]],
    tiers: [{ poly: rect(-0.9, 4.4, 3.5, 7.1), h: 0.35 }],
    ramps: [{ x0: -0.8, z0: 3.2, x1: 0.8, z1: 4.4, axis: 'z', h0: 0, h1: 0.35 }, { x0: 1.8, z0: 3.4, x1: 3.4, z1: 4.4, axis: 'z', h0: 0, h1: 0.35 }],
    bumps: [...V16_CRATER(0, 1.8, 0.7), ...V16_CRATER(1.2, 6, 0.7), ...V16_CRATER(2.6, 1.2, 0.85)],
    tubes: [{ a: [0, 1.8], b: [-0.3, 5.6], dir: 60 }, { a: [1.2, 6], b: [2.9, 3], dir: 180 }],
    posts: [V16_COL(2.2, 2.4)],
    zones: [V16_LAVA(rect(1.8, 4.4, 2.2, 5)), V16_LAVA(rect(3, 6.2, 3.4, 7)), V16_MUD(rect(-0.8, 6.6, 0.4, 7))] },
  /* 17: long green: off the high tee shelf, down the broad bank and over a knoll to a flat cup */
  { par: 3, sol: [[0,0.65,0]], tee: [0, 0.5], cup: [-0.7, 9.4], shape: rect(-1.7, 0, 1.7, 10.4),
    tiers: [{ poly: rect(-1.8, -0.1, 1.8, 3.5), h: 0.25 }, { poly: rect(-1.8, 4.7, 1.8, 10.5), h: 0.12 }],
    ramps: [{ x0: -1.7, z0: 3.5, x1: 1.7, z1: 4.7, axis: 'z', h0: 0.25, h1: 0.12 }],
    bumps: [{ x: 0.9, z: 7.4, r: 1.4, h: 0.1 }, { x: -1, z: 2, r: 1.2, h: -0.06 }, { x: -1.3, z: 6.2, r: 1.2, h: 0.07 }] },
  /* 18: the vent: boulder run, ramp to the ledge, the gated drop into the summit crater, or the tube (crazy, 4 parts) */
  { par: 5, crazy: true, sol: [[8,0.92,0],[0,0.44,0]], tee: [0, 0.5], cup: [0.6, 9.6], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 4], [3, 4], [3, 10.8], [-0.8, 10.8]],
    inner: [[[-0.8, 6.8], [1.5, 6.8]], [[2.25, 6.8], [3, 6.8]]],
    ramps: [{ x0: -0.8, z0: 3, x1: 0.8, z1: 4.2, axis: 'z', h0: 0, h1: 0.36 }],
    tiers: [{ poly: rect(-1, 4.2, 3.2, 6.8), h: 0.36 }, { poly: rect(-1, 6.8, 3.2, 11), h: 0.15 }],
    movers: [{ kind: 'pop', x: 0, z: 1.8, r: 0.18, period: 3, phase: 0, look: 'geyser' }, { kind: 'slide', ax: 1.5, az: 6.4, bx: 2.6, bz: 6.4, r: 0.18, period: 4, phase: 0, rest: 0.35, look: 'golem' }],
    bumps: [...V16_CRATER(0.6, 9.6, 0.9), ...V16_CRATER(0.3, 5.5, 0.7)],
    tubes: [{ a: [0.3, 5.5], b: [2.4, 10.2], dir: 230 }],
    zones: [V16_LAVA(rect(1.2, 4.2, 3, 4.7)), V16_LAVA(rect(-0.8, 7.4, 0.2, 7.9)), V16_LAVA(rect(1.6, 8.4, 3, 8.9)), V16_MUD(rect(-0.8, 10.4, 1.2, 10.8))] },
] });
