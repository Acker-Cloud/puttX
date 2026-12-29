/* world 6, volcano: cinder cones and crater cups, lava rivers and pools (water hazards drawn
   as lava), sticky volcanic mud, lava-tube tunnels, basalt columns and rolling boulders.
   Crater cups: a cone plus a narrower bowl at the same spot leaves a flat floor for the cup.
   Volcano feeders: a direct risky line, or a climb into a crater whose tube drops out near the cup. */
const V6_CRATER = (x, z, k = 1) => [{ x, z, r: 1.1 * k, h: 0.32 }, { x, z, r: 0.55 * k, h: -0.2 }];
const V6_LAVA = poly => ({ surf: 'water', poly });
const V6_MUD = poly => ({ surf: 'mud', poly });
const V6_COL = (x, z, r = 0.12) => ({ x, z, r, top: 0.3, look: 'basalt' });
const V6_ROCK = (ax, az, bx, bz, period, phase = 0, r = 0.18) => ({ kind: 'slide', ax, az, bx, bz, r, period, phase, look: 'boulder' });
registerWorld(6, { holes: [
  /* 1: the bank shot: off the big basalt board and round the wall, or thread the lava needle straight at the flag */
  { par: 2, sol: [[22,0.8,0]], tee: [0.2, 0.5], cup: [-0.9, 5.4], aim0: 20,
    shape: [[-1.2, 0], [1.2, 0], [1.2, 4.9], [-0.1, 5.8], [-1.2, 5.8]],
    inner: [[[-1.2, 4], [-0.79, 4]], [[-0.39, 4], [0.4, 4]]],
    zones: [V6_LAVA(rect(-1.2, 3.65, -0.85, 4)), V6_LAVA(rect(-0.33, 3.65, 0.05, 4))] },
  /* 2: long green: the ash apron, a 9 m lag over a side-slope, a ridge and a swale */
  { par: 2, sol: [[12,0.91,0]], tee: [0, 0.5], cup: [0.5, 8.4], shape: rect(-1.6, 0, 1.6, 9.4),
    tiers: [{ poly: rect(-1.7, -0.1, 1.7, 9.5), h: 0.15, sx: 0.025 }],
    bumps: [{ x: 0.9, z: 4, r: 1.6, h: 0.12 }, { x: -0.8, z: 6.2, r: 1.3, h: -0.08 }] },
  /* 3: first crater cup, lava behind it */
  { par: 2, sol: [[42,0.64,0],[27.25,0.96,0]], tee: [0, 0.5], cup: [2.2, 4.8], aim0: 0, shape: [[-0.7, 0], [0.7, 0], [0.7, 3.2], [3.6, 3.2], [3.6, 6.4], [-0.7, 6.4]],
    bumps: V6_CRATER(2.2, 4.8, 0.9), zones: [V6_LAVA(rect(3.2, 3.2, 3.6, 6.4)), V6_LAVA(rect(0.7, 3.2, 1.3, 3.7)), V6_LAVA(rect(1.3, 6, 3.2, 6.4))] },
  /* 4: the fissure: leap the lava crack off the high side with real pace, or creep down the narrow ramp at its end */
  { par: 2, sol: [[28,0.96,0]], tee: [0.9, 0.5], cup: [-1.0, 7.0], aim0: 0, shape: [[-1.6, 0], [1.6, 0], [1.6, 4.0], [1.6, 7.6], [-1.6, 7.6], [-1.6, 3.4], [-1.6, 1.6]],
    tiers: [{ poly: [[-1.7, -0.1], [1.7, -0.1], [1.7, 4.0], [0.2, 4.0], [0.2, 2.9], [-1.7, 2.9]], h: 0.3 },
      { poly: [[-1.7, 3.4], [-1.0, 3.4], [-1.0, 3.7], [-0.3, 3.7], [-0.3, 4.7], [1.7, 4.7], [1.7, 7.7], [-1.7, 7.7]], h: -0.06 }],
    zones: [V6_LAVA(rect(-1.0, 2.9, 0.2, 3.7)), V6_LAVA(rect(-0.3, 3.7, 0.2, 4.7)), V6_LAVA(rect(0.2, 4.0, 1.6, 4.7))], posts: [V6_COL(0.38, 5.8)],
    ramps: [{ x0: -1.6, z0: 1.6, x1: -1.0, z1: 3.4, axis: 'z', h0: 0.3, h1: -0.06 }] },
  /* 5: long green: two tiers joined by a broad bank, a cross-slope swale below and a crown above */
  { par: 3, sol: [[356,1,0]], tee: [0, 0.5], cup: [-0.7, 11.4], shape: rect(-1.8, 0, 1.8, 12.4),
    tiers: [{ poly: rect(-1.9, -0.1, 1.9, 5.5), h: 0.1, sz: 0.004 }, { poly: rect(-1.9, 7, 1.9, 12.5), h: 0.1925, sz: 0.015 }],
    ramps: [{ x0: -1.8, z0: 5.5, x1: 1.8, z1: 7, axis: 'z', h0: 0.122, h1: 0.2975 }],
    bumps: [{ x: 1.2, z: 3, r: 2, h: -0.1 }, { x: 0.8, z: 9.6, r: 1.4, h: 0.1 }] },
  /* 6: the sinkhole: swirl down the funnel and out its lava tube by the green, or ride the rim to the gap */
  { par: 3, sol: [[340,0.76,0]], tee: [-0.6, 0.5], cup: [-0.6, 6.35], aim0: 10, shape: rect(-1.4, 0, 1.4, 7.4),
    inner: [[[-0.75, 5.3], [1.4, 5.3]]],
    drains: [{ x: 0.3, z: 3.2, r: 1.45, depth: 0.3 }],
    tubes: [{ a: [0.3, 3.2], b: [1, 5.8], dir: 0, keep: 0.3, add: 0.5 }],
    bumps: V6_CRATER(-0.6, 6.35, 0.7),
    zones: [V6_LAVA(rect(-1.4, 7.05, -0.95, 7.4))] },
  /* 7: the lava flume: a half-pipe; swing the ball up one bank so it rides back over the other onto the cup shelf, but not so hard that it runs out into the lava (crazy, 3 parts) */
  { par: 2, crazy: true, sol: [[64,0.92,0],[88,1,0]], tee: [0, 0.5], cup: [-1.4, 6.0], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 8.4], [-0.8, 8.4], [-0.8, 6.8], [-2.0, 6.8], [-2.0, 5.2], [-0.8, 5.2]],
    tiers: [{ poly: rect(-0.9, -0.1, -0.12, 8.5), h: -0.0432, sx: -0.36 }, { poly: rect(0.12, -0.1, 0.9, 8.5), h: -0.0432, sx: 0.36 }, { poly: rect(-2.1, 5.1, -0.8, 6.9), h: 0.245 }],
    zones: [V6_LAVA(rect(-0.8, 7.7, 0.8, 8.4)), { surf: 'fast', poly: rect(-0.8, 1.2, 0.8, 7.7) }] },
  /* 8: lava falls: three decks stepping down through two gaps (crazy, 3 parts) */
  { par: 4, sol: [[38,1,0],[8,0.72,0]], tee: [0, 0.5], cup: [0.6, 8.2], shape: [[-1.2, 0], [1.2, 0], [1.2, 2.8], [1.2, 5.6], [1.2, 9], [-1.2, 9], [-1.2, 5.6], [-1.2, 2.8]],
    inner: [[[-1.2, 2.8], [0.1, 2.8]], [[0.7, 2.8], [1.2, 2.8]], [[-0.6, 5.6], [1.2, 5.6]]],
    tiers: [{ poly: rect(-1.4, -0.2, 1.4, 2.8), h: 0.42 }, { poly: rect(-1.4, 2.8, 1.4, 5.6), h: 0.2 }],
    posts: [V6_COL(0.2, 7.6), V6_COL(1.0, 7.6)],
    zones: [V6_LAVA(rect(0.2, 4.2, 1.2, 4.8)), V6_LAVA(rect(-1.2, 8.6, -0.2, 9)), V6_MUD(rect(-1.2, 3.6, -0.5, 4.4))] },
  /* 9: volcano feeder: skirt the lava round the cone, or climb into the crater tube */
  { par: 3, sol: [[186,0.96,0]], tee: [0, 0.5], cup: [-0.9, 7], aim0: 0, shape: rect(-1.6, 0, 1.6, 8),
    bumps: V6_CRATER(0, 3.8, 1.2), tubes: [{ a: [0, 3.8], b: [1.05, 6.6], dir: 270 }], posts: [V6_COL(-0.25, 6.3), V6_COL(-0.6, 6.1)],
    zones: [V6_LAVA(rect(-1.6, 2.5, -1.15, 5.5)), V6_LAVA(rect(1.15, 2.5, 1.6, 5.5)), V6_LAVA(rect(-1.6, 7.6, 1.6, 8)), V6_MUD(rect(0, 6.35, 0.75, 6.85))] },
  /* 10: the horseshoe: whip it round the curved back board, past the lava pool, and down the far leg to the cup */
  { par: 2, sol: [[0,0.84,0]], tee: [-0.15, 0.5], cup: [1.2, 1.1], aim0: 0,
    shape: [[-0.6, 0], [1.8, 0], [1.8, 2.3], [1.777, 2.534], [1.709, 2.759], [1.598, 2.967], [1.449, 3.149], [1.267, 3.298], [1.059, 3.409], [0.834, 3.477], [0.6, 3.5],
      [0.366, 3.477], [0.141, 3.409], [-0.067, 3.298], [-0.249, 3.149], [-0.398, 2.967], [-0.509, 2.759], [-0.577, 2.534], [-0.6, 2.3]],
    inner: [[[0.6, 0], [0.6, 1.9]]],
    tiers: [{ poly: rect(-0.7, -0.1, 1.9, 3.7), h: 0.09 }, { poly: rect(0.6, -0.1, 1.9, 2.3), h: 0, sz: 0.039 }],
    zones: [V6_LAVA(rect(0.35, 2.1, 0.85, 2.6))] },
  /* 11: lava tube ride: ramp to a plateau, then the crater tube or a drop over the lava (crazy, 3 parts) */
  { par: 3, crazy: true, sol: [[348,1,0],[34,0.76,0]], tee: [0, 0.5], cup: [2, 8.9], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 3], [0.7, 4.2], [2.6, 4.2], [2.6, 6.2], [2.6, 9.5], [-0.7, 9.5], [-0.7, 6.2], [-0.7, 3]],
    ramps: [{ x0: -0.7, z0: 3, x1: 0.7, z1: 4.2, axis: 'z', h0: 0, h1: 0.35 }],
    tiers: [{ poly: rect(-0.9, 4.2, 2.8, 6.2), h: 0.35 }],
    bumps: V6_CRATER(1.5, 5.2, 0.7), tubes: [{ a: [1.5, 5.2], b: [-0.2, 8.4], dir: 75 }], posts: [V6_COL(1.4, 8.2), V6_COL(0.9, 7.7)],
    zones: [V6_LAVA(rect(-0.7, 6.5, 2.6, 6.9))] },
  /* 12: long green: the caldera floor, 12 m downhill-to-uphill over a ridge and two swales */
  { par: 3, sol: [[346.61,0.87,0]], tee: [0, 0.5], cup: [-1, 12.2], shape: rect(-2, 0, 2, 13.2),
    tiers: [{ poly: rect(-2.1, -0.1, 2.1, 13.3), h: 0.2, sx: -0.03, sz: 0.006 }],
    bumps: [{ x: 0.8, z: 5, r: 2.2, h: 0.15 }, { x: -1.1, z: 8, r: 1.6, h: -0.1 }, { x: 1.3, z: 10.4, r: 1.5, h: -0.08 }] },
  /* 13: lava jumps: two kickers over two lava rivers to a crater green (crazy, 3 parts) */
  { par: 4, sol: [[50,0.44,0],[20,1,0]], tee: [0, 0.5], cup: [0.3, 8.9], shape: rect(-1, 0, 1, 10),
    ramps: [{ x0: -1, z0: 2.3, x1: 1, z1: 3.3, axis: 'z', h0: 0, h1: 0.22 }, { x0: -0.4, z0: 5.6, x1: 0.4, z1: 6.6, axis: 'z', h0: 0, h1: 0.2 }],
    bumps: V6_CRATER(0.3, 8.9, 0.9),
    zones: [V6_LAVA(rect(-1, 3.3, 1, 4.3)), V6_LAVA(rect(-1, 6.6, 1, 7.4))] },
  /* 14: switchback up the flank: three legs, two ramps, ash and lava */
  { par: 3, sol: [[42,0.88,0],[290,0.76,0]], tee: [0, 0.5], cup: [1.2, 7.2], shape: [[-1.8, 0], [1.8, 0], [1.8, 2.7], [1.8, 5.3], [1.8, 8], [-1.8, 8], [-1.8, 5.3], [-1.8, 2.7]],
    inner: [[[-1.8, 2.7], [1, 2.7]], [[-1, 5.3], [1.8, 5.3]]],
    tiers: [{ poly: rect(-1.9, 2.7, 1.9, 5.3), h: 0.2 }, { poly: rect(-1.9, 5.3, 1.9, 8.1), h: 0.4 }],
    ramps: [{ x0: 1, z0: 2.2, x1: 1.8, z1: 3.2, axis: 'z', h0: 0, h1: 0.2 }, { x0: -1.8, z0: 4.8, x1: -1, z1: 5.8, axis: 'z', h0: 0.2, h1: 0.4 }],
    posts: [V6_COL(0.4, 6.6)],
    zones: [{ surf: 'sand', poly: rect(-0.4, 2.75, 0, 5.25) }, V6_LAVA(rect(-1.8, 0, -1.2, 1.2)), V6_LAVA(rect(0.2, 7.6, 1.8, 8))] },
  /* 15: long green: up the cone's flank, 11 m uphill with a saddle between two low shoulders */
  { par: 3, sol: [[6.5,1,0]], tee: [0, 0.5], cup: [0.6, 10.6], shape: rect(-1.8, 0, 1.8, 11.6),
    tiers: [{ poly: rect(-1.9, -0.1, 1.9, 11.7), h: 0, sz: 0.03, sx: 0.012 }],
    bumps: [{ x: -1.3, z: 6, r: 1.8, h: 0.16 }, { x: 1.6, z: 6.6, r: 1.6, h: 0.14 }, { x: -0.2, z: 3, r: 1.4, h: -0.07 }] },
  /* 16: tube maze: ramp to the deck, then the crater tube or the drop, then the cup plateau (crazy, 4 parts) */
  { par: 5, crazy: true, sol: [[330,0.88,0],[28,1,0]], tee: [0, 0.5], cup: [2.9, 0.7], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 2], [0.7, 3.2], [2.2, 3.2], [2.2, 2.4], [2.2, 1.4], [2.2, 0], [3.6, 0], [3.6, 1.4], [3.6, 2.4], [3.6, 3.2], [3.6, 5], [-0.7, 5], [-0.7, 3.2], [-0.7, 2]],
    ramps: [{ x0: -0.7, z0: 2, x1: 0.7, z1: 3.2, axis: 'z', h0: 0, h1: 0.38 }, { x0: 2.2, z0: 1.4, x1: 3.6, z1: 2.4, axis: 'z', h0: 0.2, h1: 0 }],
    tiers: [{ poly: rect(-0.9, 3.2, 3.8, 5.2), h: 0.38 }, { poly: rect(2, -0.2, 3.8, 1.4), h: 0.2 }],
    bumps: V6_CRATER(1.6, 4.2, 0.65), tubes: [{ a: [1.6, 4.2], b: [3.1, 2.9], dir: 180 }],
    posts: [V6_COL(2.6, 1.1)],
    zones: [V6_LAVA(rect(2.2, 2.4, 2.6, 3.15)), V6_LAVA(rect(3.2, 3.6, 3.6, 5))] },
  /* 17: crater moat: a narrow ramp over the lava moat to the island crater (crazy, 3 parts) */
  { par: 4, crazy: true, sol: [[216,0.72,0],[326,0.44,0]], tee: [0, 0.5], cup: [-0.4, 6.5], shape: rect(-2, 0, 2, 9),
    ramps: [{ x0: 0.5, z0: 3.7, x1: 1.1, z1: 4.5, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.2, 4.5, 1.2, 7.5), h: 0.25 }],
    bumps: [...V6_CRATER(-0.4, 6.5, 0.85), ...V6_CRATER(-1.5, 2, 0.7)], tubes: [{ a: [-1.5, 2], b: [0.6, 5.1], dir: 340 }], posts: [V6_COL(0.1, 5.8)],
    zones: [V6_LAVA(rect(-2, 3.7, 0.5, 4.45)), V6_LAVA(rect(1.1, 3.7, 2, 4.45)), V6_LAVA(rect(-2, 4.45, -1.25, 9)), V6_LAVA(rect(1.25, 4.45, 2, 9)), V6_LAVA(rect(-1.25, 7.55, 1.25, 9))] },
  /* 18: the summit: boulder run, two ledges up the cone and the summit crater, or the tube (crazy, 4 parts) */
  { par: 5, crazy: true, sol: [[2,0.8,0.5],[88,0.8,0]], tee: [0, 0.5], cup: [0.3, 9.3], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 4], [0.8, 5], [3, 5], [3, 5.1], [3, 6.5], [3, 6.6], [3, 7.6], [3, 10.6], [-0.8, 10.6], [-0.8, 7.6], [-0.8, 6.6], [-0.8, 6.5], [-0.8, 5.1], [-0.8, 5], [-0.8, 4]],
    inner: [[[-0.8, 6.6], [1.6, 6.6]], [[1.6, 5], [1.6, 6.05]]],
    ramps: [{ x0: -0.8, z0: 4, x1: 0.8, z1: 5, axis: 'z', h0: 0, h1: 0.3 }, { x0: 1.6, z0: 6.6, x1: 3, z1: 7.6, axis: 'z', h0: 0.3, h1: 0.6 }],
    tiers: [{ poly: rect(-1, 5, 3.2, 6.6), h: 0.3 }, { poly: rect(-1, 6.6, 3.2, 10.8), h: 0.6 }],
    bumps: [...V6_CRATER(0.3, 9.3, 0.9), ...V6_CRATER(0, 5.8, 0.7)], tubes: [{ a: [0, 5.8], b: [2.2, 9.9], dir: 200 }],
    movers: [V6_ROCK(-0.4, 2.5, 0.4, 2.5, 2.2)],
    zones: [V6_LAVA(rect(-0.8, 6.15, 0.3, 6.6)), V6_LAVA(rect(2.3, 5, 3, 5.6)), V6_LAVA(rect(-0.8, 7.6, 0.4, 8.1)), V6_LAVA(rect(-0.8, 10.2, 3, 10.6))] },
] });
