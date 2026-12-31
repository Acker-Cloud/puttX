/* world 9, course 29: the grand candy works, the world's masterpiece. Layered wafer decks,
   chained candy-cane pipes, conveyor switchbacks and candy presses guarding the drops. */
const C29_GUM = (x, z, r = 0.13, e = 1.12) => ({ x, z, r, e, look: 'gumdrop' });
const C29_BELT = (poly, ax, az) => ({ push: [ax, az], poly });
const C29_PIPE = (a, b, dir, keep, add) => ({ a, b, dir, keep, add, color: '#ef7d6d' });
const C29_MUD = (x0, z0, x1, z1) => ({ surf: 'mud', poly: rect(x0, z0, x1, z1) });
const C29_WATER = (x0, z0, x1, z1) => ({ surf: 'water', poly: rect(x0, z0, x1, z1) });
const C29_LOOP = (a, b, dir, loop, min, keep = 0.9) => ({ a, b, dir, loop, min, keep, add: 0.01 });
const C29_SORT = (a, b, dir, outs, keep, add) => ({ a, b, dir, outs, keep, add });
const C29_PAD = (x, z, up = 2.6, r = 0.18) => ({ x, z, r, up });
const C29_ROPE = (z, x0, x1, n, look, o) => Array.from({ length: n }, (_, i) => Object.assign({ kind: 'slide', ax: x0 + i * 0.42, az: z, bx: x1 - (n - 1 - i) * 0.42, bz: z, r: 0.16, look: i === n - 1 ? 'engine' : look }, o));
registerWorld(29, { holes: [
  /* 1: the sherbet fans: a vent blows across each wafer, from the right, from the left and from the right again, and there is no edge to save you; aim into the wind and let it straighten you */
  { par: 5, sol: [[6,0.75,0],[17,0.375,0],[307,0.625,0],[351.5,0.445,0]], tee: [0, 0.5], cup: [0.4, 11.6], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 1.5), rect(-0.3, 1.49, 0.3, 3.2), rect(-0.9, 3.19, 1.3, 4.7), rect(0.58, 4.69, 1.14, 6.4), rect(-0.9, 6.39, 1.3, 7.9), rect(-0.8, 7.89, -0.16, 9.6), rect(-1.3, 9.59, 1.2, 12.4)],
    walls: [[[-0.3, 1.5], [-0.8, 1.5], [-0.8, 0], [0.8, 0], [0.8, 1.5], [0.3, 1.5]], [[-0.3, 3.2], [-0.9, 3.2], [-0.9, 4.7], [0.58, 4.7]], [[1.14, 6.4], [1.3, 6.4], [1.3, 7.9], [-0.16, 7.9]], [[-0.8, 9.6], [-1.3, 9.6], [-1.3, 12.4], [1.2, 12.4], [1.2, 9.6], [-0.16, 9.6]]],
    wells: [{ x: -0.65, z: 2.4, r: 0.85, a: -2.0 }, { x: 1.5, z: 5.6, r: 0.85, a: -2.0 }, { x: -1.12, z: 8.8, r: 0.85, a: -2.0 }],
    zones: [C29_MUD(-0.9, 3.8, 0.4, 4.3), C29_MUD(-0.1, 6.8, 1.3, 7.4)], posts: [C29_GUM(-0.2, 10.9)] },
  /* 2: the trampoline floor: jellies all over an open wafer; roll between them to the plank, or pick the one that throws you over the chocolate on to the cup's own wafer */
  { par: 3, sol: [[350.5,0.67,0],[83.28,0.32,0]], tee: [0, 0.5], cup: [0.65, 8.2], aim0: 0,
    floors: [rect(-1.4, 0, 1.4, 5.6), rect(-1.2, 5.59, -0.78, 6.81), rect(-1.4, 6.8, 1.4, 9.0)],
    walls: [[[-1.4, 1.4], [-1.4, 0], [1.4, 0], [1.4, 1.4]], [[-0.78, 6.8], [0.2, 6.8]], [[-1.2, 6.8], [-1.4, 6.8], [-1.4, 9.0]], [[1.4, 9.0], [1.4, 6.8]]],
    kicks: [[-0.55, 1.7], [0.35, 2.0], [-0.95, 2.8], [0, 3.1], [0.95, 3.0], [-0.5, 4.1], [0.5, 4.2], [0.85, 5.3], [-0.1, 5.2]].map(([x, z]) => C29_PAD(x, z, 2.6, 0.2)),
    zones: [C29_MUD(-1.4, 6.9, 1.4, 7.2)] },
  /* 3: the doughnut funnels: three bowls, each with a hole in the bottom and two doughnuts waltzing round it; wait for the gap, and each hole drops you a wafer nearer the cup */
  { par: 4, sol: [[0,0.375,0],[0,0.625,0.5],[60,0.875,0],[8.5,0.845,0]], tee: [0, 0.5], cup: [-1.9, 1.4], aim0: 0,
    floors: [rect(-1.1, 0, 1.1, 4.4), rect(1.8, 0.4, 4.0, 4.8), rect(-1.1, 5.2, 3.4, 7.4), rect(-3.2, 0.6, -1.7, 6.2)],
    walls: [[[-1.1, 3.2], [-1.1, 0], [1.1, 0], [1.1, 3.2]], [[1.8, 1.6], [1.8, 4.8], [4.0, 4.8], [4.0, 1.6]], [[2.2, 5.2], [3.4, 5.2], [3.4, 7.4], [2.2, 7.4]], ring(rect(-3.2, 0.6, -1.7, 6.2))],
    drains: [{ x: 0, z: 3.3, r: 0.95, depth: 0.14, flat: 0.2 }, { x: 2.9, z: 1.5, r: 0.95, depth: 0.14, flat: 0.2 }, { x: 0, z: 6.3, r: 0.95, depth: 0.14, flat: 0.2 }],
    movers: [[0, 3.3, 1.3], [2.9, 1.5, -1.5], [0, 6.3, 1.7]].flatMap(([x, z, w]) => [0, Math.PI].map(phase => ({ kind: 'orbit', x, z, rx: 0.52, r: 0.17, w, phase, look: 'donut' }))),
    zones: [C29_MUD(-3.2, 3.2, -2.6, 3.6)], posts: [C29_GUM(-2.2, 2.4)],
    tubes: [C29_PIPE([0, 3.3], [2.2, 4.4], 90, 0, 0.6), C29_PIPE([2.9, 1.5], [3.0, 6.9], 270, 0, 0.6), C29_PIPE([0, 6.3], [-2.4, 5.7], 180, 0, 0.6)] },
  /* 4: long green: the caramel terraces: the first leans one way, the second the other, and each has chocolate all along its low side; the third is small and flat, with the cup on it */
  { par: 3, sol: [[177,0.82,0]], tee: [0, 0.5], cup: [-0.6, 12.0], shape: rect(-2.4, 0, 2.4, 13.4),
    tiers: [{ poly: rect(-2.5, -0.1, 2.5, 4.6), h: 0.34, sx: 0.037 }, { poly: rect(-2.5, 5.8, 2.5, 9), h: 0.2, sx: -0.042 }, { poly: rect(-2.5, 10.2, 2.5, 13.5), h: 0.04 }],
    ramps: [{ x0: -2.5, z0: 4.6, x1: 2.5, z1: 5.8, axis: 'z', h0: 0.34, h1: 0.2 }, { x0: -2.5, z0: 9, x1: 2.5, z1: 10.2, axis: 'z', h0: 0.2, h1: 0.04 }],
    bumps: [{ x: -0.6, z: 7.6, r: 1.2, h: 0.08 }],
    zones: [C29_WATER(-2.32, 1.6, -1.5, 4.6), C29_WATER(1.3, 5.8, 2.32, 9), C29_WATER(-2.32, 12.8, 2.32, 13.32), C29_WATER(-2.32, 10.2, -1.7, 12.8)] },
  /* 5: the gobstopper: a sweet as wide as the corridor rolls up it and down it. Follow it, dive into the alcoves for the two switches, and be out of the far door before it comes back */
  { par: 5, crazy: true, sol: [[12,0.875,1],[331.5,0.925,0],[150,0.75,1.5],[51.5,0.73,0]], tee: [0, 0.5], cup: [2.6, 6.9], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 1.6], [0.38, 1.6], [0.38, 2.8], [1.5, 2.8], [1.5, 3.7], [0.38, 3.7], [0.38, 7.6], [3.4, 7.6], [3.4, 5.0], [1.9, 5.0], [1.9, 8.8], [-0.38, 8.8], [-0.38, 5.9], [-1.5, 5.9], [-1.5, 5.0], [-0.38, 5.0], [-0.38, 1.6], [-0.8, 1.6]].slice(0, 9).concat([[1.7, 7.6], [1.7, 5.0], [3.6, 5.0], [3.6, 8.8], [-0.38, 8.8], [-0.38, 5.9], [-1.5, 5.9], [-1.5, 5.0], [-0.38, 5.0], [-0.38, 1.6], [-0.8, 1.6]]),
    keys: [{ x: 1.15, z: 3.25, r: 0.13 }, { x: -1.15, z: 5.45, r: 0.13 }], doors: [{ line: [[0.38, 7.6], [0.38, 8.8]], off: 0 }, { line: [[1.7, 7.6], [1.7, 8.8]], off: 1 }],
    posts: [C29_GUM(2.2, 7.6)],
    movers: [{ kind: 'slide', ax: 0, az: 2.1, bx: 0, bz: 7.6, r: 0.27, period: 9, rest: 0.12, look: 'gumball' }] },
  /* 6: the chocolate box: eight little trays round a solid middle, one of them full of chocolate; the first switch lets you up the left-hand side, the second lets you out at the top */
  { par: 6, sol: [[54,0.75,0],[340,1,0],[88.5,0.45,0],[350,0.875,0],[57,0.625,0],[348.5,0.855,0]], tee: [0, 0.4], cup: [0.35, 7.0], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.2], [2.0, 1.2], [2.0, 5.2], [0.8, 5.2], [0.8, 7.7], [-0.8, 7.7], [-0.8, 5.2], [-2.0, 5.2], [-2.0, 1.2], [-0.6, 1.2]],
    inner: [ring(rect(-0.65, 2.5, 0.65, 3.9)), [[-0.65, 1.2], [-0.65, 1.55]], [[-0.65, 2.1], [-0.65, 2.5]], [[0.65, 1.2], [0.65, 1.6]], [[0.65, 2.15], [0.65, 2.5]],
      [[-2.0, 2.5], [-1.7, 2.5]], [[-1.15, 2.5], [-0.65, 2.5]], [[0.65, 2.5], [1.2, 2.5]], [[1.75, 2.5], [2.0, 2.5]], [[-2.0, 3.9], [-0.65, 3.9]], [[0.65, 3.9], [0.85, 3.9]], [[1.4, 3.9], [2.0, 3.9]],
      [[-0.65, 3.9], [-0.65, 4.3]], [[-0.65, 4.85], [-0.65, 5.2]], [[0.65, 3.9], [0.65, 4.25]], [[0.65, 4.8], [0.65, 5.2]], [[-0.8, 5.2], [-0.28, 5.2]], [[0.28, 5.2], [0.8, 5.2]]],
    keys: [{ x: -1.65, z: 3.5, r: 0.13 }, { x: 1.65, z: 4.8, r: 0.13 }],
    doors: [{ line: [[1.2, 2.5], [1.75, 2.5]], off: 0 }, { line: [[-0.28, 5.2], [0.28, 5.2]], off: 1 }],
    zones: [C29_WATER(-1.92, 3.98, -0.73, 5.12), C29_MUD(-0.8, 5.5, 0.8, 5.9)], posts: [C29_GUM(0.0, 6.5)] },
  /* 7: the candy-cane bridges: crest the humpback bridge to the island and die in the caramel, then turn across the second bridge, and across a third as thin as a cane to the cup */
  { par: 5, sol: [[180,0.825,0],[90,0.875,0],[175.5,0.72,0]], tee: [0, 0.5], cup: [4.6, 3.0], aim0: 0,
    floors: [rect(-1.0, 0, 1.0, 2.2), rect(-0.26, 2.19, 0.26, 4.2), rect(-1.3, 4.19, 1.2, 6.2), rect(1.19, 5.5, 2.9, 5.94), rect(2.89, 4.9, 5.2, 6.7), rect(4.05, 3.79, 4.47, 4.91), rect(3.0, 1.6, 5.4, 3.8)],
    walls: [[[0.26, 2.2], [1.0, 2.2], [1.0, 0], [-1.0, 0], [-1.0, 2.2], [-0.26, 2.2]], [[-0.26, 4.2], [-1.3, 4.2], [-1.3, 6.2]], [[0.26, 4.2], [1.2, 4.2], [1.2, 5.5]], [[1.2, 5.94], [1.2, 6.2]], [[2.9, 5.5], [2.9, 4.9], [4.05, 4.9]], [[4.47, 4.9], [5.2, 4.9], [5.2, 6.7]], [[2.9, 5.94], [2.9, 6.7]], [[4.05, 3.8], [3.0, 3.8], [3.0, 1.6]], [[4.47, 3.8], [5.4, 3.8], [5.4, 1.6], [3.0, 1.6]]],
    bumps: [{ x: 0, z: 3.2, r: 0.7, h: 0.1 }, { x: 2.05, z: 5.72, r: 0.55, h: 0.05 }],
    zones: [C29_MUD(-1.3, 5.5, 0.9, 6.2), C29_MUD(3.8, 5.3, 4.7, 6.0)], posts: [C29_GUM(4.1, 2.7)] },
  /* 8: the candy mixer cascade: a belt chute up to the pipe bowl, the pipe spins the ball round the wafer deck's
     mixer drain, its plughole pipe drops it to the green and spins it round the second drain, into the cup */
  { par: 4, auto: true, sol: [[0, 0.6, 0]], tee: [0, 0.5], cup: [-0.6, 10.4], aim0: 0,
    floors: [rect(-0.4, 0, 0.4, 4.4), rect(1.0, 4.6, 4.2, 8.0), rect(-2.4, 8.6, 1.2, 12.4)],
    walls: [ring(rect(-0.4, 0, 0.4, 4.4)), ring(rect(1.0, 4.6, 4.2, 8.0)), ring(rect(-2.4, 8.6, 1.2, 12.4))],
    ramps: [{ x0: -0.4, z0: 1, x1: 0.4, z1: 3, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.4, 3, 0.4, 4.4), h: 0.3 }, { poly: rect(1.0, 4.6, 4.2, 8.0), h: 0.25 }],
    zones: [C29_BELT(rect(-0.4, 0.8, 0.4, 3.4), 0, 2.0)],
    bumps: [{ x: 0, z: 3.95, r: 0.35, h: -0.08 }],
    drains: [{ x: 2.6, z: 6.3, r: 1.2, depth: 0.3, flat: 0.13 }, { x: -0.6, z: 10.4, r: 1.2, depth: 0.3, flat: 0.12 }],
    tubes: [C29_PIPE([0, 3.95], [1.35, 7.3], 90, 0, 1.2), C29_PIPE([2.6, 6.3], [0.65, 11.4], 270, 0, 1.2)] },
  /* 9: the cannon battery: the right gun fires at the wafer with the switch, and a plank leads from there to the wafer with the bridge it puts out; or take the left gun and hit the little one at the far edge, with nothing but chocolate past it */
  { par: 4, crazy: true, sol: [[138,0.95,0],[288.5,0.325,0],[289,0.99,0]], tee: [0, 0.5], cup: [1.3, 8.9], aim0: 0,
    floors: [rect(-1.5, 0, 1.5, 3.0), rect(0.4, 4.4, 2.0, 6.2), rect(-2.0, 4.4, -0.4, 6.2), rect(-0.41, 5.6, 0.41, 5.95), rect(-2.0, 7.0, 1.7, 9.4)],
    walls: [[[-1.5, 3.0], [-1.5, 0], [1.5, 0], [1.5, 3.0]], [[2.0, 4.4], [2.0, 6.2], [0.4, 6.2]], [[-2.0, 6.2], [-2.0, 4.4]], [[-2.0, 7.0], [-2.0, 9.4], [1.7, 9.4], [1.7, 7.0]]],
    kicks: [{ x: 0.95, z: 2.5, r: 0.18, up: 3.4, v: 3.2, dir: 3 }, { x: -0.95, z: 2.5, r: 0.18, up: 3.4, v: 3.2, dir: 0 }, { x: -0.62, z: 5.95, r: 0.1, up: 3.4, v: 3.0, dir: 355 }],
    keys: [{ x: 1.7, z: 5.85, r: 0.13 }], bridges: [{ poly: rect(-1.93, 6.19, -1.55, 7.01), on: 0 }],
    zones: [C29_MUD(0.4, 4.4, 2.0, 5.45), C29_MUD(-2.0, 4.4, -0.4, 5.5), C29_MUD(-2.0, 7.1, 1.7, 8.1)], posts: [C29_GUM(0, 1.6), C29_GUM(0.35, 8.6)] },
  /* 10: long green: the big dipper: a deep wide swale you must climb out of, and a green beyond it that runs away to the chocolate on three sides */
  { par: 2, sol: [[4.5,0.78,0]], tee: [0, 0.5], cup: [-0.5, 10.3], shape: rect(-2.2, 0, 2.2, 12),
    tiers: [{ poly: rect(-2.3, -0.1, 2.3, 12.1), h: 0.16, sz: -0.006, sx: 0.032 }],
    bumps: [{ x: 0.2, z: 5.4, r: 2.4, h: -0.17 }, { x: -0.2, z: 8.7, r: 1.2, h: 0.08 }],
    zones: [C29_WATER(-2.12, 7.2, -1.3, 11.92), C29_WATER(0.5, 7.2, 2.12, 11.92), C29_WATER(-1.3, 11.1, 0.5, 11.92)] },
  /* 11: the pinball table: plunge it up the lane and round the top arch, down the belt through the gumdrops and the jelly, and out between the flippers: too fast and it goes down the chocolate drain, and the cup is tucked in behind the left one */
  { par: 3, crazy: true, sol: [[345,1,0],[78.5,0.97,0]], tee: [-1.5, 0.5], cup: [1.35, 1.15], aim0: 0,
    shape: [[-1.8, 0], [1.8, 0], ...Array.from({ length: 13 }, (_, i) => [+(1.8 * dcos(i * Math.PI / 12)).toFixed(3), +(4.2 + 1.8 * dsin(i * Math.PI / 12)).toFixed(3)]), ],
    inner: [[[-1.2, 0], [-1.2, 4.0]], [[1.8, 2.5], [0.95, 1.9]], [[-1.2, 2.5], [-0.35, 1.9]]],
    tiers: [{ poly: rect(-1.95, -0.1, 1.95, 1.9), h: 0.076 }, { poly: rect(-1.95, 1.9, 1.95, 6.2), h: 0, sz: 0.04 }],
    zones: [C29_WATER(-1.12, 0.08, 0.95, 0.95), C29_BELT(rect(-1.15, 1.9, 1.8, 4.8), 0, -2.2)],
    posts: [C29_GUM(0.95, 4.3, 0.16), C29_GUM(-0.3, 4.4, 0.16), C29_GUM(0.35, 3.7, 0.16), C29_GUM(-0.6, 3.1), C29_GUM(1.2, 3.2)],
    movers: [{ kind: 'pop', x: 0.3, z: 2.7, r: 0.17, period: 3, phase: 0, look: 'jelly' }] },
  /* 12: the pantry shelves: four shelves, each a drop below the last, and only one stretch of each edge has a wafer waiting under it; the rest is over the chocolate */
  { par: 4, sol: [[54,1,0],[310,1,0],[103.96,0.09,0]], tee: [-1.1, 0.5], cup: [1.0, 7.4], aim0: 20,
    floors: [rect(-1.6, 0, 1.6, 2.2), rect(0.5, 2.19, 1.6, 3.4), rect(-1.6, 2.8, 0.51, 4.3), rect(-1.6, 4.29, -0.6, 5.5), rect(-0.61, 4.7, 1.6, 6.2), rect(0.5, 6.19, 1.6, 8.0)],
    walls: [[[0.5, 2.2], [-1.6, 2.2], [-1.6, 0], [1.6, 0], [1.6, 3.4]], [[0.5, 4.3], [-0.6, 4.3]], [[-1.6, 4.3], [-1.6, 5.5]], [[1.6, 6.2], [1.6, 8.0], [0.5, 8.0], [0.5, 7.0]]],
    tiers: [{ poly: rect(-1.7, -0.1, 1.7, 2.2), h: 0.42 }, { poly: rect(0.5, 2.2, 1.7, 3.5), h: 0.28 }, { poly: rect(-1.7, 2.7, 0.5, 4.3), h: 0.28 }, { poly: rect(-1.7, 4.3, -0.6, 5.6), h: 0.14 }, { poly: rect(-0.6, 4.6, 1.7, 6.2), h: 0.14 }],
    zones: [C29_MUD(0.5, 2.3, 1.6, 2.9), C29_MUD(-1.6, 4.4, -0.6, 5.0), C29_MUD(0.5, 6.2, 1.6, 6.6)], posts: [C29_GUM(-0.5, 1.5), C29_GUM(0.4, 5.4)] },
  /* 13: the gingerbread castle: over the drawbridge and in between the turrets, past the guard to the switch in the corner tower, which lifts the portcullis at the foot of the ramp to the keep */
  { par: 5, sol: [[178.5,0.95,0],[163,1,0],[257,0.75,0],[331.5,0.76,0]], tee: [0, 0.5], cup: [0.95, 8.6], aim0: 0, shape: rect(-1.6, 0, 1.6, 9.2),
    inner: [[[-1.6, 4.0], [-0.32, 4.0]], [[0.32, 4.0], [1.6, 4.0]], [[-1.6, 7.4], [-0.3, 7.4]], [[0.3, 7.4], [1.6, 7.4]], [[1.0, 4.0], [1.0, 4.9]], [[-0.3, 6.3], [-0.3, 7.4]], [[0.3, 6.3], [0.3, 7.4]]],
    zones: [C29_WATER(-1.52, 1.9, -0.18, 3.5), C29_WATER(0.18, 1.9, 1.52, 3.5), C29_WATER(-1.52, 8.1, 0.3, 9.12), C29_MUD(1.0, 4.0, 1.6, 4.6)],
    ramps: [{ x0: -0.3, z0: 6.4, x1: 0.3, z1: 7.4, axis: 'z', h0: 0, h1: 0.25 }], tiers: [{ poly: rect(-1.7, 7.4, 1.7, 9.3), h: 0.25 }],
    keys: [{ x: 1.3, z: 4.3, r: 0.13 }], doors: [{ line: [[-0.3, 6.3], [0.3, 6.3]], off: 0 }],
    movers: [{ kind: 'slide', ax: -0.8, az: 5.4, bx: 0.8, bz: 5.4, r: 0.22, period: 3.4, rest: 0.25, look: 'gummy' }],
    posts: [{ x: -0.75, z: 4.35, r: 0.14, top: 0.5, look: 'turret' }, { x: 0.62, z: 4.35, r: 0.14, top: 0.5, look: 'turret' }] },
  /* 14: the grand station: two sugar trains, two platforms. Cross behind the first train to the switch on platform one, cross before the second to the switch on platform two, and leave by the plank */
  { par: 7, crazy: true, sol: [[37.5,1,0],[278.5,0.825,0],[0,0.925,1.5],[88.5,0.95,0],[10,0.425,0],[68.5,0.855,0]], tee: [0, 0.5], cup: [-0.9, 9.0], aim0: 20, shape: rect(-1.7, 0, 1.7, 9.8),
    inner: [[[-1.7, 3.6], [-0.3, 3.6]], [[0.3, 3.6], [1.7, 3.6]], [[-1.7, 6.6], [0.5, 6.6]], [[1.1, 6.6], [1.7, 6.6]]],
    zones: [C29_MUD(-1.7, 2.7, 1.7, 3.55), C29_MUD(-1.7, 5.6, 1.7, 6.55), C29_WATER(-1.62, 7.2, 0.6, 8.2), C29_WATER(1.0, 7.2, 1.62, 8.2)],
    keys: [{ x: 1.4, z: 3.2, r: 0.13 }, { x: -1.4, z: 6.2, r: 0.13 }], doors: [{ line: [[-0.3, 3.6], [0.3, 3.6]], off: 0 }, { line: [[0.5, 6.6], [1.1, 6.6]], off: 1 }],
    movers: [...C29_ROPE(2.0, -1.4, 1.4, 3, 'wagon', { period: 5 }), ...C29_ROPE(4.8, -1.4, 1.4, 3, 'wagon', { period: 4, phase: 1.5 })] },
  /* 15: long green: the hourglass: the fairway pinches to a neck with chocolate on both hands, and leans one way before it and the other way after */
  { par: 3, sol: [[4.5,0.7,0],[48.5,0.385,0]], tee: [0, 0.5], cup: [1.1, 11.0], shape: rect(-2.3, 0, 2.3, 12.4),
    tiers: [{ poly: rect(-2.4, -0.1, 2.4, 6.2), h: 0.1, sx: 0.03 }, { poly: rect(-2.4, 6.2, 2.4, 12.5), h: 0.1, sx: -0.03 }],
    bumps: [{ x: 0.6, z: 9.2, r: 1.2, h: 0.09 }],
    zones: [{ surf: 'water', poly: [[-2.22, 3.4], [-0.68, 5.6], [-0.68, 6.8], [-2.22, 9.0]] }, { surf: 'water', poly: [[2.22, 3.4], [2.22, 9.0], [0.68, 6.8], [0.68, 5.6]] }, C29_WATER(-2.22, 11.6, 2.22, 12.32), C29_WATER(2.0, 9.0, 2.22, 11.6)] },
  /* 16: the rollercoaster: three loops in a chain and nothing after each but a short wafer: fast enough to go over the top, slow enough to stay on the other side */
  { par: 6, crazy: true, sol: [[210,0.75,0],[71.5,0.3,0],[113,0.5,0],[157,0.75,0],[-87.46,0.79,0]], tee: [0, 0.4], cup: [2.2, 1.1], aim0: 0,
    floors: [rect(-0.5, 0, 0.8, 4.6), rect(0.79, 3.5, 5.0, 4.6), rect(3.9, 0.4, 5.0, 3.51), rect(1.4, 0.4, 3.91, 1.7)],
    walls: [[[-0.5, 4.0], [-0.5, 0], [0.8, 0], [0.8, 3.5], [3.9, 3.5], [3.9, 1.7], [1.4, 1.7], [1.4, 0.4]], [[-0.5, 1.4], [-0.18, 1.4], [-0.18, 1.8]], [[0.8, 1.4], [0.18, 1.4], [0.18, 1.8]], [[1.95, 3.5], [1.95, 3.84], [2.35, 3.84]], [[1.95, 4.6], [1.95, 4.2], [2.35, 4.2]], [[3.9, 2.95], [4.27, 2.95], [4.27, 2.55]], [[5.0, 2.95], [4.63, 2.95], [4.63, 2.55]]],
    zones: [C29_MUD(-0.5, 3.6, 0.8, 4.3), C29_MUD(3.95, 3.5, 4.65, 4.6), C29_MUD(3.9, 0.7, 5.0, 1.35)],
    tubes: [C29_LOOP([0, 2.0], [0.27, 2.08], 0, 0.45, 2.5), C29_LOOP([2.55, 4.02], [2.63, 4.29], 90, 0.45, 2.5), C29_LOOP([4.45, 2.35], [4.72, 2.27], 180, 0.45, 2.5)] },
  /* 17: the cooling fans: three fans down the corridor, each blowing the ball to the chocolate on either hand, and a side room with a switch for every one; turn off as many as you think you need */
  { par: 5, sol: [[4.29,0.67,0],[349.5,0.845,0]], tee: [0, 0.5], cup: [0.5, 9.2], aim0: 0,
    shape: [[-1, 0], [1, 0], [1, 0.4], [2.4, 0.4], [2.4, 1.5], [1, 1.5], [1, 3.7], [2.4, 3.7], [2.4, 4.8], [1, 4.8], [1, 9.8], [-1, 9.8], [-1, 1.5], [-2.4, 1.5], [-2.4, 0.4], [-1, 0.4]],
    inner: [[[1, 0.4], [1, 0.7]], [[1, 1.2], [1, 1.5]], [[-1, 0.4], [-1, 0.7]], [[-1, 1.2], [-1, 1.5]], [[1, 3.7], [1, 4.0]], [[1, 4.5], [1, 4.8]]],
    wells: [{ x: 0, z: 2.8, r: 0.95, a: -1.9, off: 0 }, { x: 0, z: 5.6, r: 0.95, a: -1.7, off: 1 }, { x: 0, z: 7.6, r: 0.95, a: -1.6, off: 2 }],
    keys: [{ x: 2.05, z: 0.95, r: 0.13 }, { x: -2.05, z: 0.95, r: 0.13 }, { x: 2.05, z: 4.25, r: 0.13 }],
    zones: [C29_WATER(-0.92, 2.1, -0.66, 3.5), C29_WATER(0.66, 2.1, 0.92, 3.5), C29_WATER(-0.92, 4.9, -0.66, 8.3), C29_WATER(0.66, 4.9, 0.92, 8.3), C29_MUD(1.5, 0.4, 2.4, 1.5), C29_MUD(-2.4, 0.4, -1.5, 1.5), C29_MUD(1.5, 3.7, 2.4, 4.8), C29_MUD(-1, 3.8, 1, 4.6)],
    posts: [C29_GUM(0, 2.8), C29_GUM(0, 5.6), C29_GUM(0, 7.6)] },
  /* 18: the packing machine: the hopper sorts you, a press stamps the hall, the switch behind it puts out the bridge, the loop throws you over into the mixer, and the last pipe sets you down at a thin wafer to the box */
  { par: 7, crazy: true, sol: [[-2,1,0],[260,1,0],[70,1,0],[353,0.875,0],[197,0.75,0.5],[0,0.8,0],[64.19,0.21,0]], tee: [0, 0.5], cup: [3.7, 8.0], aim0: 0,
    floors: [rect(-0.5, 0, 0.5, 3.6), rect(1.2, 0, 2.4, 5.6), rect(3.2, 3.6, 5.8, 5.8), rect(4.6, 0, 5.8, 3.61), rect(2.8, 0, 4.61, 2.9), rect(-0.2, 6.4, 1.8, 8.8), rect(1.79, 7.37, 2.81, 7.79), rect(2.8, 6.6, 4.6, 8.8)],
    walls: [ring(rect(-0.5, 0, 0.5, 3.6)), [[2.4, 4.67], [2.4, 0], [1.2, 0], [1.2, 5.6], [2.4, 5.6], [2.4, 5.13]], [[3.2, 4.67], [3.2, 3.6], [4.6, 3.6], [4.6, 1.2]], [[3.2, 5.13], [3.2, 5.8], [5.8, 5.8], [5.8, 0], [2.8, 0], [2.8, 2.9], [4.6, 2.9]], [[4.6, 0], [4.6, 0.6]],
      [[1.8, 7.37], [1.8, 6.4], [-0.2, 6.4], [-0.2, 8.8], [1.8, 8.8], [1.8, 7.79]], [[2.8, 7.37], [2.8, 6.6], [4.6, 6.6], [4.6, 8.8], [2.8, 8.8], [2.8, 7.79]]],
    zones: [C29_BELT(rect(-0.5, 1.2, 0.5, 2.2), 0, -1.6), C29_MUD(1.2, 4.6, 2.4, 5.6), C29_MUD(4.6, 0, 5.8, 1.3), C29_MUD(-0.2, 8.0, 1.8, 8.8)],
    bumps: [{ x: 3.7, z: 1.5, r: 0.4, h: 0.07 }],
    keys: [{ x: 1.6, z: 4.95, r: 0.13 }], bridges: [{ poly: rect(2.39, 4.67, 3.21, 5.13), on: 0 }],
    movers: [{ kind: 'gate', ax: 1.5, az: 2.4, bx: 2.1, bz: 2.4, len: 0.4, ang: 90, period: 2.6, phase: 0, look: 'press' }, { kind: 'spin', x: 3.7, z: 1.5, len: 0.7, blades: 2, w: 1.6, phase: 0, look: 'lollipop' }],
    tubes: [C29_SORT([0, 3.1], [1.8, 3.2], 0, [{ under: 2.4, b: [1.8, 0.5], dir: 0 }], 0.5, 0.4), C29_LOOP([5.05, 2.7], [5.33, 2.6], 180, 0.45, 2.3), C29_PIPE([3.1, 2.55], [0.2, 7.58], 90, 0.3, 0.6)] },
] });
