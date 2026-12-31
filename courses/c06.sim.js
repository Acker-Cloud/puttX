/* world 6, volcano: cinder cones and crater cups, lava rivers and pools (water hazards drawn
   as lava), sticky volcanic mud, lava-tube tunnels, basalt columns and rolling boulders.
   Crater cups: a cone plus a narrower bowl at the same spot leaves a flat floor for the cup.
   Volcano feeders: a direct risky line, or a climb into a crater whose tube drops out near the cup. */
const V6_CRATER = (x, z, k = 1) => [{ x, z, r: 1.1 * k, h: 0.32 }, { x, z, r: 0.55 * k, h: -0.2 }];
const V6_LAVA = poly => ({ surf: 'water', poly });
const V6_MUD = poly => ({ surf: 'mud', poly });
const V6_COL = (x, z, r = 0.12) => ({ x, z, r, top: 0.3, look: 'basalt' });
/* a steam vent in the floor: it pushes the ball away, hardest half way out */
const V6_VENT = (x, z, r = 0.8, a = 1.2) => ({ x, z, r, a: -a });
/* points on a circle, from angle a0 to a1 in degrees (0 is +z, 90 is +x) */
const V6_ARC = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + dsin(a) * r, cz + dcos(a) * r]; });
/* a slab of basalt standing in the lava, its corners knocked off */
const V6_SLAB = (x0, z0, x1, z1, h = 0.12, c = 0.09) => ({ poly: [[x0 + c, z0], [x1 - c, z0], [x1, z0 + c], [x1, z1 - c], [x1 - c, z1], [x0 + c, z1], [x0, z1 - c], [x0, z0 + c]], h });
/* the crack between two slabs that face each other: a0 to a1 across, from the edge of one at p to the edge of the next at q, c and d what is off their corners */
const V6_CRACK = (a0, a1, p, q, c, d = 0.09) => [...(c ? [[a0, p - c]] : []), [a0 + c, p], [a1 - c, p], ...(c ? [[a1, p - c]] : []), ...(d ? [[a1, q + d]] : []), [a1 - d, q], [a0 + d, q], ...(d ? [[a0, q + d]] : [])];
registerWorld(6, { holes: [
  /* 1: the first vent: it blows out of the middle of the lane and shoves the ball toward the side it is on. Wide of it on the wall side is safe; tight by the lava gives you the corner, and a look round the board at the flag */
  { par: 3, sol: [[13.5,1,0],[40,0.615,0]], tee: [-0.5, 0.5], cup: [3.3, 7.3], aim0: 350,
    shape: [[-1.3, 0], [1.3, 0], [1.3, 5.6], [4.2, 5.6], [4.2, 8.0], [-1.3, 8.0]], wells: [V6_VENT(0.1, 3.4, 0.95, 2.2)], inner: [[[2.2, 8.0], [2.2, 6.7]]],
    zones: [V6_LAVA([[1.3, 3.4], [0.88, 3.7], [0.78, 4.6], [0.92, 5.3], [1.3, 5.6]]), V6_LAVA(rect(3.8, 5.6, 4.2, 6.6))] },
  /* 2: long green: the ash apron, a 9 m lag over a side-slope, a ridge and a swale, with two columns of basalt where the plain line goes */
  { par: 2, sol: [[17.5,0.845,0]], tee: [0, 0.5], cup: [0.5, 8.4], shape: rect(-1.6, 0, 1.6, 9.4),
    tiers: [{ poly: rect(-1.7, -0.1, 1.7, 9.5), h: 0.15, sx: 0.025 }],
    bumps: [{ x: 0.9, z: 4, r: 1.6, h: 0.12 }, { x: -0.8, z: 6.2, r: 1.3, h: -0.08 }], posts: [V6_COL(0.32, 5.6), V6_COL(0.62, 5.8)] },
  /* 3: first crater cup, lava behind it and two columns before it */
  { par: 3, sol: [[46.5,0.95,0],[79.21,0.43,0]], tee: [0, 0.5], cup: [2.2, 4.8], aim0: 0, shape: [[-0.7, 0], [0.7, 0], [0.7, 3.2], [3.6, 3.2], [3.6, 6.4], [-0.7, 6.4]],
    bumps: V6_CRATER(2.2, 4.8, 0.9), zones: [V6_LAVA(rect(3.2, 3.2, 3.6, 6.4)), V6_LAVA(rect(0.7, 3.2, 1.3, 3.7)), V6_LAVA(rect(1.3, 5.85, 3.2, 6.4))], posts: [V6_COL(1.0, 4.35), V6_COL(0.5, 5.6)] },
  /* 4: the first cannon: roll onto the pad and it fires you over the lava river; or creep over on the causeway, six balls wide, for a better look round the end of the wall at the flag */
  { par: 4, sol: [[39,0.375,0],[308,0.92,0]], tee: [-0.6, 0.5], cup: [0.6, 7.8], aim0: 0, shape: rect(-1.5, 0, 1.5, 8.8),
    kicks: [{ x: 0.8, z: 2.1, r: 0.22, up: 4.4, v: 2.0, dir: 0 }], inner: [[[-0.45, 6.2], [1.5, 6.2]]], bumps: [{ x: -0.7, z: 7.6, r: 0.75, h: 0.08 }],
    zones: [V6_LAVA(rect(-1.5, 2.6, -0.15, 3.4)), V6_LAVA(rect(0.18, 2.6, 1.5, 3.4)), V6_LAVA(rect(-1.5, 8.3, -0.6, 8.8))], posts: [V6_COL(0.1, 8.2)] },
  /* 5: long green: the tilted slab, 12 m of basalt that leans down to a lava stream along its low edge, with two tongues of lava in from the high side; round the tongues on the low side, then back up for the flag */
  { par: 3, sol: [[354,0.95,0],[48.5,0.72,0]], tee: [0.6, 0.5], cup: [1.1, 11.2], aim0: 350, shape: rect(-2, 0, 2, 12.4),
    tiers: [{ poly: rect(-2.1, -0.1, 2.1, 12.5), h: 0.1, sx: 0.036 }], bumps: [{ x: 0.7, z: 2.8, r: 1.1, h: 0.1 }, { x: 0.9, z: 7.4, r: 0.9, h: 0.08 }],
    zones: [V6_LAVA([[-2, 2.4], [-1.55, 2.8], [-1.4, 6], [-1.55, 9.2], [-2, 9.8]]), V6_LAVA([[2, 4.6], [0.8, 4.8], [0.15, 5.2], [0.23, 5.8], [1.0, 6.2], [2, 6.3]]), V6_LAVA([[2, 8.6], [0.9, 8.7], [0.25, 9.1], [0.33, 9.6], [1.0, 9.9], [2, 10.0]])] },
  /* 6: the sinkhole: swirl down the funnel and out its lava tube by the green, or ride the rim to the gap */
  { par: 3, sol: [[339,0.75,0]], tee: [-0.6, 0.5], cup: [-0.6, 6.35], aim0: 10, shape: rect(-1.4, 0, 1.4, 7.4),
    inner: [[[-0.75, 5.3], [1.4, 5.3]]],
    drains: [{ x: 0.3, z: 3.2, r: 1.45, depth: 0.3 }],
    tubes: [{ a: [0.3, 3.2], b: [1, 5.8], dir: 0, keep: 0.3, add: 0.5 }],
    bumps: V6_CRATER(-0.6, 6.35, 0.7), posts: [V6_COL(0.15, 6.35)],
    zones: [V6_LAVA(rect(-1.4, 7.05, -0.95, 7.4))] },
  /* 7: the lava flume: a half-pipe; swing the ball up one bank so it rides back over the other onto the cup shelf, but not so hard that it runs out into the lava (crazy, 3 parts) */
  { par: 3, crazy: true, sol: [[48,0.5,0],[268.5,0.47,0]], tee: [0, 0.5], cup: [-1.4, 6.0], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 8.4], [-0.8, 8.4], [-0.8, 6.8], [-2.0, 6.8], [-2.0, 5.2], [-0.8, 5.2]],
    inner: [[[-0.8, 5.2], [-0.8, 5.55]], [[-0.8, 6.45], [-0.8, 6.8]]],
    tiers: [{ poly: rect(-0.9, -0.1, -0.12, 8.5), h: -0.0432, sx: -0.36 }, { poly: rect(0.12, -0.1, 0.9, 8.5), h: -0.0432, sx: 0.36 }, { poly: rect(-2.1, 5.1, -0.8, 6.9), h: 0.245 }],
    zones: [V6_LAVA(rect(-2.0, 5.2, -1.84, 6.8)), V6_LAVA(rect(-0.8, 7.7, 0.8, 8.4)), { surf: 'fast', poly: rect(-0.8, 1.2, 0.8, 7.7) }] },
  /* 8: lava falls: three decks stepping down through two gaps, and a golem at the second (3 parts) */
  { par: 4, sol: [[40.5,0.95,0],[18.5,0.5,0]], tee: [0, 0.5], cup: [0.6, 8.2], shape: [[-1.2, 0], [1.2, 0], [1.2, 2.8], [1.2, 5.6], [1.2, 9], [-1.2, 9], [-1.2, 5.6], [-1.2, 2.8]],
    inner: [[[-1.2, 2.8], [0.1, 2.8]], [[0.7, 2.8], [1.2, 2.8]], [[-0.6, 5.6], [1.2, 5.6]]],
    tiers: [{ poly: rect(-1.4, -0.2, 1.4, 2.8), h: 0.42 }, { poly: rect(-1.4, 2.8, 1.4, 5.6), h: 0.2 }],
    posts: [V6_COL(0.2, 7.6), V6_COL(1.0, 7.6)], movers: [{ kind: 'slide', ax: -0.9, az: 4.75, bx: 0, bz: 4.75, r: 0.17, period: 3, phase: 0, rest: 0.3, look: 'golem' }],
    zones: [V6_LAVA([[0.3, 4.2], [1.2, 4.2], [1.2, 5.6], [-0.4, 5.6], [-0.4, 5.2], [0.3, 5.1]]), V6_LAVA(rect(-1.2, 8.6, -0.2, 9)), V6_LAVA([[-1.2, 6.6], [-0.75, 6.7], [-0.55, 7.0], [-0.75, 7.3], [-1.2, 7.4]]), V6_MUD(rect(-1.2, 3.6, -0.5, 4.4))] },
  /* 9: the two ridges: a rib of rock four balls wide to the mesa, and another from the mesa to the flag, with the lava a long way down on both sides; or walk the broad ledge round the outside, two legs of it */
  { par: 4, sol: [[114,0.675,0],[1.62,0.55,0]], tee: [0.7, 0.7], cup: [4.1, 6.7], aim0: 350, shape: rect(-1.4, 0, 4.8, 7.4),
    tiers: [{ poly: rect(-1.5, -0.1, 1.4, 2.2), h: 0.3 }, { poly: rect(-0.1, 2.1, 0.1, 4.7), h: 0.3 }, { poly: rect(-1.5, 4.6, 1.4, 7.5), h: 0.3 }, { poly: rect(1.3, 5.55, 3.0, 5.78), h: 0.3 }, { poly: rect(2.9, 4.2, 4.9, 7.5), h: 0.3 },
      { poly: rect(1.3, -0.1, 4.9, 0.9), h: 0.3 }, { poly: rect(3.95, 0.8, 4.9, 4.3), h: 0.3 }],
    zones: [V6_LAVA([[4.8, 0], [4.8, 0.55], [4.25, 0]]), V6_LAVA([[4.8, 2.0], [4.42, 2.15], [4.28, 2.5], [4.42, 2.85], [4.8, 3.0]]), V6_LAVA(rect(-1.4, 2.2, -0.1, 4.6)), V6_LAVA(rect(0.1, 2.2, 1.4, 4.6)), V6_LAVA(rect(1.4, 0.9, 3.95, 4.2)), V6_LAVA(rect(1.4, 4.2, 2.9, 5.55)), V6_LAVA(rect(1.4, 5.78, 2.9, 7.4))], posts: [V6_COL(2.7, 0.42), V6_COL(3.6, 6.35), V6_COL(0.5, 5.4)] },
  /* 10: the obsidian slide: over the edge onto black glass, down the chute, round two banks without slowing, and into the crater, round and round to the cup */
  { par: 3, auto: true, sol: [[-2.4,0.508,0]], tee: [0, 0.5], cup: [3.3, 2.6], aim0: 0,
    shape: [[-0.4, 0], [0.4, 0], [0.4, 4.4], [3.3, 4.4], ...V6_ARC(3.3, 2.6, 1.5, 28, -270, 30), [4.8, 4.4], [4.0, 5.2], [0.4, 5.2], [-0.4, 4.4]],
    tiers: [{ poly: rect(-0.5, -0.1, 0.5, 1.2), h: 0.35 }], ramps: [{ x0: -0.4, z0: 1.2, x1: 0.4, z1: 3.4, axis: 'z', h0: 0.35, h1: 0 }],
    drains: [{ x: 3.3, z: 2.6, r: 1.5, depth: 0.34, flat: 0.12 }], zones: [{ surf: 'ice', poly: rect(-0.4, 1.2, 0.4, 4.4) }, { surf: 'ice', poly: [[-0.4, 4.4], [4.0, 4.4], [4.0, 5.2], [0.4, 5.2]] }] },
  /* 11: the steam lift: the only way up is the vent in the corner, which blows the ball clean onto the deck; then round the lava pool and off the far edge to the flag */
  { par: 4, crazy: true, sol: [[316.5,0.825,0],[207,1,0],[52.58,0.21,0]], tee: [-0.7, 0.5], cup: [0.7, 9.0], aim0: 30, shape: [[-1.4, 0], [1.4, 0], [1.4, 3.2], [1.4, 7.0], [1.4, 10], [-1.4, 10], [-1.4, 7.0], [-1.4, 3.2]],
    kicks: [{ x: 1.0, z: 2.75, r: 0.2, up: 4.2, v: 1.05, dir: 0 }], tiers: [{ poly: rect(-1.5, 3.2, 1.5, 7.0), h: 0.44 }],
    inner: [[[-1.4, 3.2], [0.6, 3.2]], [[-1.4, 7.0], [-0.9, 7.0]], [[-0.2, 7.0], [1.4, 7.0]]],
    zones: [V6_LAVA([[1.4, 5.7], [0.4, 5.6], [-0.3, 5.85], [-0.1, 6.35], [1.4, 6.5]]), V6_LAVA(rect(-1.4, 9.4, -0.3, 10))], posts: [V6_COL(0.3, 2.3), V6_COL(0.1, 8.4)] },
  /* 12: long green: round the crater lake: up one shore, along the top and back down the other, with nothing between you and the lava but your line */
  { par: 3, sol: [[336,1,0],[73,1,0],[-175.85,0.15,0]], tee: [-1.0, 0.5], cup: [3.9, 0.8], aim0: 0, shape: [[-1.7, 0], [4.7, 0], [4.7, 6.8], [3.8, 7.7], [-0.8, 7.7], [-1.7, 6.8]],
    zones: [V6_LAVA([[-0.1, 0], [-0.3, 2.5], [-0.2, 4.8], [0.5, 5.9], [2.4, 5.9], [3.1, 4.8], [3.2, 2.5], [3.0, 0]]), { surf: 'sand', poly: [[-1.7, 6.8], [-1.7, 6.0], [-1.2, 6.2], [-0.2, 7.2], [0, 7.7], [-0.8, 7.7]] }], bumps: [{ x: 1.4, z: 6.8, r: 0.8, h: 0.08 }], posts: [V6_COL(3.75, 2.2)] },
  /* 13: lava jumps: two kickers over two lava rivers to a crater green (crazy, 3 parts) */
  { par: 4, sol: [[306,0.5,0],[1,1,0]], tee: [0, 0.5], cup: [0.3, 8.9], shape: rect(-1, 0, 1, 10),
    ramps: [{ x0: -1, z0: 2.3, x1: 1, z1: 3.3, axis: 'z', h0: 0, h1: 0.22 }, { x0: -0.35, z0: 5.6, x1: 0.35, z1: 6.6, axis: 'z', h0: 0, h1: 0.2 }],
    bumps: V6_CRATER(0.3, 8.9, 0.9),
    zones: [V6_LAVA(rect(-1, 3.3, 1, 4.3)), V6_LAVA(rect(-1, 6.6, 1, 7.4))] },
  /* 14: the stepping stones: slabs of basalt with a hand's breadth of lava between them. A ball with some pace skims from one to the next; a timid one drops in the crack. Three to the rock, turn, and three to the flag */
  { par: 4, sol: [[7.5,0.55,0],[87,0.625,0],[8.5,0.22,0]], tee: [0, 0.5], cup: [3.8, 6.6], aim0: 0, shape: [[-1.1, 0], [1.1, 0], [1.1, 3.0], [4.8, 3.0], [4.8, 7.6], [2.6, 7.6], [2.6, 5.5], [-1.1, 5.5]],
    tiers: [{ poly: rect(-1.2, -0.1, 1.2, 1.5), h: 0.12 }, V6_SLAB(-0.6, 1.6, 0.6, 2.35), V6_SLAB(-0.6, 2.45, 0.6, 3.19), V6_SLAB(-0.6, 3.29, 0.6, 3.9), { poly: rect(-1.2, 4.0, 0.75, 5.6), h: 0.12 },
      V6_SLAB(0.85, 4.2, 1.61, 5.24), V6_SLAB(1.71, 4.2, 2.46, 5.24), V6_SLAB(2.56, 4.2, 3.04, 5.24), { poly: rect(3.14, 2.9, 4.9, 7.7), h: 0.12 }, { poly: rect(2.6, 5.5, 3.2, 7.7), h: 0.12 }],
    zones: [V6_LAVA(rect(-1.1, 1.5, -0.6, 4.0)), V6_LAVA(rect(0.6, 1.5, 1.1, 4.0)), V6_LAVA(rect(1.1, 3.0, 3.14, 4.2)), V6_LAVA(rect(0.75, 4.0, 1.1, 4.2)), V6_LAVA(rect(0.75, 5.24, 3.14, 5.5)),
      ...[[1.5, 1.6, 0], [2.35, 2.45, 0.09], [3.19, 3.29, 0.09], [3.9, 4.0, 0.09, 0]].map(([p, q, c, d]) => V6_LAVA(V6_CRACK(-0.6, 0.6, p, q, c, d))), ...[[0.75, 0.85, 0], [1.61, 1.71, 0.09], [2.46, 2.56, 0.09], [3.04, 3.14, 0.09, 0]].map(([p, q, c, d]) => V6_LAVA(V6_CRACK(4.2, 5.24, p, q, c, d).map(([a, b]) => [b, a])))], posts: [V6_COL(3.4, 6.1)] },
  /* 15: the boulder run: a boulder rolls up and down each of the two alleys, end to end, and there is just room to be passed. Set off after it when it goes, and be round the corner before it comes back */
  { par: 4, sol: [[203,0.855,0],[87,0.625,1],[19.5,0.99,0]], tee: [0, 0.6], cup: [5.1, 2.0], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 5.0], [4.2, 5.0], [4.2, 1.2], [6.4, 1.2], [6.4, 6.2], [-0.6, 6.2]],
    movers: [{ kind: 'slide', ax: 0, az: 1.7, bx: 0, bz: 4.9, r: 0.28, period: 4.6, phase: 0, look: 'lavaball' }, { kind: 'slide', ax: 1.1, az: 5.6, bx: 4.4, bz: 5.6, r: 0.28, period: 4.6, phase: 1.6, look: 'lavaball' }],
    inner: [[[4.2, 3.4], [5.6, 3.4]]], zones: [V6_LAVA([[-0.6, 5.85], [-0.2, 6.0], [0.9, 6.0], [0.9, 6.2], [-0.6, 6.2]]), V6_LAVA(rect(4.2, 3.45, 5.0, 4.6)), V6_LAVA(rect(6.0, 1.2, 6.4, 2.4))], posts: [V6_COL(5.5, 4.6)] },
  /* 16: the geyser field: three rows of geysers going off in a wave, and lava in the gutters and dead ahead. Wait for a row to drop and go; then duck under the wall, turn, and up the ramp on the way back to the flag */
  { par: 5, crazy: true, sol: [[1.5,0.55,0],[90,0.575,0],[190,0.885,0]], tee: [0, 0.5], cup: [2.6, 3.0], aim0: 0,
    shape: [[-1.2, 0], [1.2, 0], [1.2, 6.2], [1.6, 6.2], [1.6, 4.9], [1.6, 2.2], [3.8, 2.2], [3.8, 4.9], [3.8, 7.8], [-1.2, 7.8]],
    inner: [[[1.9, 7.8], [1.9, 6.85]], [[1.6, 6.2], [2.7, 6.2]]],
    movers: [[-0.6, 2.0, 0], [0, 2.0, 0], [0.6, 2.0, 0], [-0.32, 3.3, 1.0], [0.32, 3.3, 1.0], [-0.6, 4.6, 2.0], [0, 4.6, 2.0], [0.6, 4.6, 2.0]].map(([x, z, phase]) => ({ kind: 'pop', x, z, r: 0.2, period: 2.8, phase, look: 'geyser' })),
    ramps: [{ x0: 1.6, z0: 4.9, x1: 3.8, z1: 6.0, axis: 'z', h0: 0.25, h1: 0 }], tiers: [{ poly: rect(1.55, 2.1, 3.9, 4.9), h: 0.25 }],
    zones: [V6_LAVA(rect(-1.2, 1.6, -0.88, 5.2)), V6_LAVA(rect(0.88, 1.6, 1.2, 5.2)), V6_LAVA([[-1.2, 7.0], [-0.7, 7.4], [1.5, 7.4], [1.85, 7.65], [1.85, 7.8], [-1.2, 7.8]]), V6_LAVA(rect(3.1, 2.2, 3.8, 2.7))], posts: [V6_COL(2.2, 3.7), V6_COL(3.1, 3.7), V6_COL(2.65, 4.0)] },
  /* 17: the battery: three cannons trained over the lava lake. The near one is a tap away and lands you in the far trench; the middle one is better; the last one, behind the columns, lands you below the ramp to the crater, with a wall to get round */
  { par: 5, crazy: true, sol: [[58.5,0.7,0],[68.5,0.47,0]], tee: [1.1, 0.5], cup: [0.5, 10.2], aim0: 0, shape: [[-1.7, 0], [1.7, 0], [1.7, 8.6], [1.7, 11.6], [-1.7, 11.6], [-1.7, 8.6]],
    kicks: [[1.15, 0.2], [0, 0.18], [-1.1, 0.18]].map(([x, r]) => ({ x, z: 2.45, r, up: 4.6, v: 2.4, dir: 0 })), inner: [[[0.57, 4.3], [0.57, 7.0]], [[-0.55, 4.3], [-0.55, 6.0]], [[-1.7, 6.4], [-1.0, 6.4]], [[-0.8, 7.5], [-0.8, 8.6], [1.7, 8.6]]],
    ramps: [{ x0: -1.7, z0: 7.5, x1: -0.8, z1: 8.6, axis: 'z', h0: 0, h1: 0.22 }], tiers: [{ poly: rect(-1.8, 8.6, 1.8, 11.7), h: 0.22 }], bumps: V6_CRATER(0.5, 10.2, 0.8),
    zones: [V6_LAVA(rect(-1.7, 2.9, 1.7, 4.2)), ...[1.15, 0, -1.1].map(x => ({ surf: 'sand', poly: rect(x - 0.5, 5.2, x + 0.5, 5.8) })), V6_LAVA([[-1.7, 10.7], [-1.0, 10.9], [-0.6, 11.25], [1.7, 11.25], [1.7, 11.6], [-1.7, 11.6]]), V6_LAVA(rect(1.3, 9.2, 1.7, 10.9)), V6_LAVA([[1.7, 8.0], [-0.1, 8.2], [-0.35, 8.54], [1.7, 8.54]])],
    posts: [V6_COL(-0.62, 1.95), V6_COL(-0.55, 1.35), V6_COL(-1.1, 1.7)] },
  /* 18: the summit: boulder run, two ledges up the cone and the summit crater, or the tube (crazy, 4 parts) */
  { par: 5, crazy: true, sol: [[-1.05,0.8,0],[88.5,0.76,0]], tee: [0, 0.5], cup: [0.3, 9.3], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 4], [0.8, 5], [3, 5], [3, 5.1], [3, 6.5], [3, 6.6], [3, 7.6], [3, 10.6], [-0.8, 10.6], [-0.8, 7.6], [-0.8, 6.6], [-0.8, 6.5], [-0.8, 5.1], [-0.8, 5], [-0.8, 4]],
    inner: [[[-0.8, 6.6], [1.6, 6.6]], [[1.6, 5], [1.6, 6.05]]],
    ramps: [{ x0: -0.8, z0: 4, x1: 0.8, z1: 5, axis: 'z', h0: 0, h1: 0.3 }, { x0: 1.6, z0: 6.6, x1: 3, z1: 7.6, axis: 'z', h0: 0.3, h1: 0.6 }],
    tiers: [{ poly: rect(-1, 5, 3.2, 6.6), h: 0.3 }, { poly: rect(-1, 6.6, 3.2, 10.8), h: 0.6 }],
    bumps: [...V6_CRATER(0.3, 9.3, 0.9), ...V6_CRATER(0, 5.8, 0.7)], tubes: [{ a: [0, 5.8], b: [2.2, 9.9], dir: 200 }],
    movers: [{ kind: 'slide', ax: -0.4, az: 2.5, bx: 0.4, bz: 2.5, r: 0.2, period: 2.6, phase: 0, rest: 0.3, look: 'lavaball' }],
    posts: [V6_COL(1.05, 9.1), V6_COL(0.95, 9.75)],
    zones: [V6_LAVA(rect(-0.8, 6.15, 0.3, 6.6)), V6_LAVA(rect(2.3, 5, 3, 5.6)), V6_LAVA(rect(-0.8, 7.6, 0.6, 8.2)), V6_LAVA(rect(-0.8, 10.2, 3, 10.6))] },
] });
