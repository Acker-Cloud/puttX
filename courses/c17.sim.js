/* world 7, course 17: the castle's east wing at dusk. The same haunted castle as course 7, with
   more going on in every hole: twin drawbridges, staircases of three flights, chained secret
   passages, battlements over the moat and a banister slide that rides itself in.
   Each hole's `sol` is printed by `PUTTX_ONLY=17 node scripts/solve.cjs --hole 17-K`. */
const C17_GARG = (x, z) => ({ x, z, r: 0.12, top: 0.3, look: 'gargoyle' });
const C17_MOAT = poly => ({ surf: 'water', poly });
/* a hump right across a lane 1.6 wide: up to H over L metres, then down again */
const C17_HUMP = (z, H, L = 0.6) => [{ x0: -0.8, z0: z, x1: 0.8, z1: z + L, axis: 'z', h0: 0, h1: H }, { x0: -0.8, z0: z + L, x1: 0.8, z1: z + 2 * L, axis: 'z', h0: H, h1: 0 }];
registerWorld(17, { holes: [
  /* 1: the skull stones: three walls, and on the line to each arch a stone that drops the arch's gate when it is trodden on. Slip past
     the stone and go straight on, or take the servants' corridor beside it */
  { par: 4, sol: [[33,0.875,0],[50,0.99,0]], tee: [1.0, 0.5], cup: [0.45, 9.6], aim0: -25, shape: rect(-1.3, 0, 1.3, 10.3),
    inner: [[[-0.7, 4.6], [-0.7, 3.2], [-0.55, 3.2]], [[-0.05, 3.2], [1.3, 3.2]], [[-1.3, 5.6], [0.2, 5.6]], [[0.7, 5.6], [0.75, 5.6], [0.75, 7.0]], [[-0.75, 9.3], [-0.75, 8.0], [-0.7, 8.0]], [[-0.2, 8.0], [1.3, 8.0]]],
    keys: [{ x: 0.05, z: 1.95, r: 0.2 }, { x: 0.1, z: 4.5, r: 0.2 }, { x: -0.1, z: 6.95, r: 0.2 }],
    doors: [{ line: [[-0.55, 3.2], [-0.05, 3.2]], on: 0 }, { line: [[0.2, 5.6], [0.7, 5.6]], on: 1 }, { line: [[-0.7, 8.0], [-0.2, 8.0]], on: 2 }] },
  /* 2: the dragon's back: three humps, each taller than the last, then the lair; the cup hides
     round the corner, so carry all three and tap in. Too soft and the ball rolls back into a hollow */
  { par: 2, sol: [[342,0.95,0],[-184.1,0.15,0]], tee: [0, 0.5], cup: [1.1, 7.4],
    shape: [[-0.8, 0], [0.8, 0], [0.8, 7.0], [1.4, 7.0], [1.4, 9.2], [-1.4, 9.2], [-1.4, 7.0], [-0.8, 7.0]],
    ramps: [...C17_HUMP(1.8, 0.12), ...C17_HUMP(3.8, 0.16), ...C17_HUMP(5.8, 0.28)] },
  /* 3: the draughty gallery: three screens across a long gallery and a broken window before each one. The wind blows away from
     every way round, so aim off into it, and keep the pace up */
  { par: 4, sol: [[159,0.75,0],[201.5,1,0],[151.5,0.925,0],[198.5,0.72,0]], tee: [0, 0.5], cup: [-0.55, 9.3], aim0: 0, shape: rect(-1.1, 0, 1.1, 10),
    inner: [[[-1.1, 3.0], [0.55, 3.0]], [[-0.55, 5.6], [1.1, 5.6]], [[-1.1, 8.2], [0.55, 8.2]]],
    zones: [ { push: [-1.7, 0], poly: rect(-1.1, 1.3, 1.1, 2.6) }, { push: [1.7, 0], poly: rect(-1.1, 3.9, 1.1, 5.0) }, { push: [-1.7, 0], poly: rect(-1.1, 6.5, 1.1, 7.6) }],
    posts: [C17_GARG(-0.1, 8.9)] },
  /* 4: the terrace green: a long green in three broad tiers like the grand staircase, a swale on
     the bottom terrace, a ridge on the middle one, and a knob by the cup to read */
  { par: 2, sol: [[352.5,0.95,0],[111.52,0.23,0]], tee: [0, 0.5], cup: [-0.8, 12.0], shape: rect(-1.9, 0, 1.9, 13.4),
    ramps: [{ x0: -1.9, z0: 4.0, x1: 1.9, z1: 5.0, axis: 'z', h0: 0, h1: 0.1 }, { x0: -1.9, z0: 9.0, x1: 1.9, z1: 10.0, axis: 'z', h0: 0.1, h1: 0.2 }],
    tiers: [{ poly: rect(-1.9, 5.0, 1.9, 13.4), h: 0.1 }, { poly: rect(-1.9, 10.0, 1.9, 13.4), h: 0.2 }],
    bumps: [{ x: 1.0, z: 2.4, r: 1.4, h: -0.08 }, { x: -0.9, z: 7.4, r: 1.2, h: 0.1 }, { x: -0.2, z: 11.3, r: 0.8, h: 0.15 }] },
  /* 5: hop, skip and turn: two springs not quite in a line, over the first gap and the second in one hard putt down the one line that
     catches both, or one at a time; then turn to face the last island, and fly the screen there too if you can */
  { par: 4, sol: [[178.5,0.825,0],[101.78,0.79,0]], tee: [0, 0.5], cup: [3.4, 6.35], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 2.6), rect(-0.8, 3.1, 0.8, 5.3), rect(-0.8, 5.8, 0.8, 8.0), rect(1.3, 5.9, 3.9, 8.0)], moat: [rect(-1.7, 2.66, 1.7, 3.04), rect(-1.7, 5.36, 1.24, 5.74), rect(0.86, 5.74, 1.24, 8.4)],
    walls: [[[-0.3, 2.6], [-0.8, 2.6], [-0.8, 0], [0.8, 0], [0.8, 2.6], [0.3, 2.6]], [[-0.8, 3.1], [-0.8, 5.3], [-0.2, 5.3]], [[0.8, 3.1], [0.8, 5.3], [0.4, 5.3]],
      [[-0.8, 5.8], [-0.8, 8.0], [0.8, 8.0], [0.8, 7.25]], [[0.8, 5.8], [0.8, 6.65]], [[1.3, 5.9], [2.1, 5.9], [3.9, 5.9], [3.9, 8.0], [1.3, 8.0]], [[2.1, 5.9], [2.1, 7.2]]],
    kicks: [{ x: 0, z: 2.28, r: 0.17, up: 2.8 }, { x: 0.1, z: 4.98, r: 0.17, up: 2.8 }, { x: 0.48, z: 6.95, r: 0.17, up: 2.8 }],
    posts: [C17_GARG(2.9, 6.9)] },
  /* 6: the belfry: up the tower stair and along the loft under three swinging bells, no parapet on the inside: a bell that catches you
     tips you into the court, and the court lets you out by the foot of the stair */
  { par: 3, sol: [[-1,1,0],[11,0.845,0],[-100.51,0.07,0]], tee: [-1.8, 0.5], cup: [1.75, 0.8], aim0: 0,
    shape: [[-2.4, 0], [2.7, 0], [2.7, 4.3], [-1.7, 4.3], [-2.4, 3.6]],
    ramps: [{ x0: -2.52, z0: 1.4, x1: -1.2, z1: 2.6, axis: 'z', h0: 0, h1: 0.36 }], tiers: [{ poly: rect(-2.52, 2.6, -1.2, 4.42), h: 0.36 }, { poly: rect(-1.2, 3.2, 1.3, 4.42), h: 0.36 }],
    inner: [[[-1.2, 1.0], [-1.2, 3.2]], [[1.3, 0], [1.3, 2.4], [1.3, 3.2]], [[1.3, 2.4], [2.15, 2.4]]],
    posts: [C17_GARG(2.2, 1.4)],
    movers: [{ kind: 'slide', ax: -0.7, az: 3.5, bx: -0.7, bz: 4.0, r: 0.17, period: 1.9, phase: 0, look: 'bell' }, { kind: 'slide', ax: 0.05, az: 4.0, bx: 0.05, bz: 3.5, r: 0.17, period: 2.2, phase: 0, look: 'bell' }, { kind: 'slide', ax: 0.8, az: 3.5, bx: 0.8, bz: 4.0, r: 0.17, period: 2.5, phase: 0, look: 'bell' }] },
  /* 7: the hall of mirrors: a diamond keep in a diamond hall. Hit one face of the keep and the boards pass
     the ball round behind it, past the spider that guards each side, to the mouth of the passage; then in, and round the corner */
  { par: 3, sol: [[4.5,0.95,0],[318.5,0.855,0]], tee: [0, 0.5], cup: [1.7, 6.75], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 2.8], [2.0, 4.2], [2.0, 5.02], [1.12, 5.9], [0.26, 5.9], [0.26, 6.4], [2.0, 6.4], [2.0, 7.4], [-0.26, 7.4], [-0.26, 5.9], [-1.12, 5.9], [-2.0, 5.02], [-2.0, 4.2], [-0.6, 2.8]],
    inner: [ring([[0, 3.3], [0.9, 4.2], [0, 5.0], [-0.9, 4.2]])],
    ramps: [{ x0: -2.12, z0: 4.3, x1: 2.12, z1: 4.9, axis: 'z', h0: 0.12, h1: 0 }],
    tiers: [{ poly: rect(-2.12, -0.12, 2.12, 4.3), h: 0.12 }],
    posts: [C17_GARG(0.95, 6.85)],
    movers: [{ kind: 'slide', ax: -1.62, az: 5, bx: -1.2, bz: 4.7, r: 0.17, period: 2.3, phase: 0, rest: 0.3, look: 'spider' }, { kind: 'slide', ax: 1.62, az: 5, bx: 1.2, bz: 4.7, r: 0.17, period: 2.7, phase: 0, rest: 0.3, look: 'spider' }] },
  /* 8: the ballroom lawn: a long kidney of a green that leans toward the tall glass, a hollow to
     cross and a broad hump before the cup */
  { par: 2, sol: [[342,1,0],[140.86,0.21,0]], tee: [0, 0.5], cup: [1.75, 10.2], shape: [[-1.2, 0], [1.2, 0], [1.6, 3.0], [0.9, 6.0], [2.4, 8.5], [2.4, 11.2], [-0.4, 11.2], [-0.8, 7.5], [-1.6, 4.0]],
    tiers: [{ poly: [[-1.2, 0], [1.2, 0], [1.6, 3.0], [0.9, 6.0], [2.4, 8.5], [2.4, 11.2], [-0.4, 11.2], [-0.8, 7.5], [-1.6, 4.0]], h: 0.1, sx: 0.03 }],
    bumps: [{ x: -0.2, z: 4.6, r: 1.3, h: -0.1 }, { x: 0.8, z: 8.3, r: 1.1, h: 0.17 }] },
  /* 9: the banister slide: up the stair, round the landing, down the banister on the ghost wind,
     into the secret passage, round and round the first spectral vortex, down its drain into the
     second passage and round the second vortex into the cup. A decent putt rides it all. */
  { par: 3, auto: true, sol: [[1.5,0.86,0]], tee: [0.4, 0.5], cup: [-5.6, 3.3], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 4.6), C7_VORTEX(-2.6, 3.3), C7_VORTEX(-5.6, 3.3)],
    walls: [ring(rect(-0.8, 0, 0.8, 4.6)), ring(C7_VORTEX(-2.6, 3.3)), ring(C7_VORTEX(-5.6, 3.3)), [[0, 0], [0, 3.8]],
      [[0.8, 4.0], [0.4, 4.6]], [[-0.8, 4.0], [-0.4, 4.6]], [[-0.8, 1.3], [-0.6, 0.6], [-0.6, 0]], [[0, 1.3], [-0.2, 0.6], [-0.2, 0]]],
    tiers: [{ poly: rect(-0.8, 2.3, 0.8, 4.6), h: 0.2 }],
    ramps: [{ x0: 0, z0: 1.5, x1: 0.8, z1: 2.3, axis: 'z', h0: 0, h1: 0.2 }, { x0: -0.8, z0: 1.5, x1: 0, z1: 2.3, axis: 'z', h0: 0, h1: 0.2 }],
    zones: [{ push: [0, -0.9], poly: rect(-0.8, 0, 0, 3.8) }],
    drains: [C7_DRAIN(-2.6, 3.3), C7_DRAIN(-5.6, 3.3)],
    tubes: [{ a: [-0.4, 0.35], b: [-1.65, 0.5], dir: 0, keep: 0, add: 1.8 }, { a: [-2.6, 3.3], b: [-4.65, 0.5], dir: 0, keep: 0, add: 1.8 }] },
  /* 10: the alchemist's pipe: one pipe, three ways out. A soft putt goes to the cell with the key, a firm one to the
     court where the locked door is, and a hard one comes straight back; you need the first two, in that order */
  { par: 6, crazy: true, sol: [[60,0.925,0],[110,1,0],[40,0.875,0],[80,0.5,0]], tee: [0, 0.5], cup: [1.9, 5.5], aim0: 0,
    shape: [[-2.6, 0], [0.9, 0], [0.9, 3.4], [2.6, 3.4], [2.6, 6.2], [-2.6, 6.2]],
    inner: [[[-0.9, 0], [-0.9, 0.35]], [[-0.9, 0.95], [-0.9, 3.4]], [[-2.6, 3.4], [0.9, 3.4]], [[0.7, 3.4], [0.7, 4.4]], [[0.7, 5.0], [0.7, 6.2]]],
    keys: [{ x: -2.25, z: 1.2, r: 0.13 }], doors: [{ line: [[-0.9, 0.35], [-0.9, 0.95]], off: 0 }, { line: [[0.7, 4.4], [0.7, 5.0]], off: 0 }],
    tubes: [{ a: [0, 2.7], b: [-0.55, 0.5], dir: 0, keep: 0.3, add: 0.5, outs: [{ under: 1.2, b: [-1.75, 2.95], dir: 180 }, { under: 2.3, b: [-2.0, 4.7], dir: 90 }] },
      { a: [-2.2, 5.8], b: [0.55, 0.5], dir: 0, keep: 0, add: 0.8 }],
    posts: [C17_GARG(1.5, 4.9)] },
  /* 11: the banquet: up the bench and run the whole length of the high table, between the candlesticks, or crawl round the floor among
     the stools; and the cup is where the king dropped it, behind the throne between two tall candles, where his ghost walks up and down */
  { par: 3, sol: [[6,0.7,0],[43,0.855,0]], tee: [0, 0.5], cup: [0.1, 8.75], aim0: 0, shape: rect(-1.7, 0, 1.7, 9.2),
    ramps: [{ x0: -0.3, z0: 1.3, x1: 0.3, z1: 2.0, axis: 'z', h0: 0, h1: 0.2 }], tiers: [{ poly: rect(-0.55, 2.0, 0.55, 6.2), h: 0.2 }],
    inner: [[[-0.95, 7.5], [0.95, 7.5]], [[-0.37, 1.35], [-0.37, 1.95]], [[0.37, 1.35], [0.37, 1.95]]],
    posts: [...[[-0.11, 2.7], [0.11, 3.3], [-0.11, 3.9], [0.11, 4.5], [-0.11, 5.1], [0.11, 5.7]].map(([x, z]) => ({ x, z, r: 0.06, top: 0.3, look: 'candle' })),
      ...[[0.9, 2.5], [1.35, 3.1], [0.9, 3.7], [1.35, 4.3], [0.9, 4.9], [1.35, 5.5], [0.9, 6.1]].flatMap(([x, z]) => [-1, 1].map(s => ({ x: x * s, z, r: 0.15, top: 0.2, look: 'stool' }))), ...[-1.32, 1.32].map(x => ({ x, z: 7.5, r: 0.1, top: 0.3, look: 'candle' })), ...[-0.35, 0.55].map(x => ({ x, z: 8.47, r: 0.08, top: 0.3, look: 'candle' })), { x: 0, z: 7.15, r: 0.26, top: 0.6, face: 0, look: 'throne' }],
    movers: [{ kind: 'slide', ax: -1.2, az: 8.05, bx: 1.2, bz: 8.05, r: 0.17, period: 2.6, phase: 0, look: 'ghost' }] },
  /* 12: the night shift: two rows of graves with something climbing out between them, a candle to light round the back of the yard, and
     then the mausoleum stands open: down its coffin and up in the crypt next door */
  { par: 5, crazy: true, sol: [[312.5,0.93,0],[260,0.925,0],[107,0.625,0],[85.13,0.16,0]], tee: [0, 0.5], cup: [3.3, 6.8], aim0: 0, shape: [[-2, 0], [2, 0], [2, 4.2], [3.8, 4.2], [3.8, 7.4], [-2, 7.4]],
    inner: [[[2, 4.2], [2, 7.4]], [[0.5, 7.4], [0.5, 6.32]], [[0.5, 5.87], [0.5, 4.8], [2, 4.8]], [[-2, 5.9], [-0.7, 5.9]]],
    keys: [{ x: -1.5, z: 6.6, r: 0.13 }], doors: [{ line: [[0.5, 5.87], [0.5, 6.32]], off: 0 }],
    tubes: [{ a: [1.6, 5.2], b: [2.4, 4.7], dir: 0, keep: 0.4, add: 0.5 }],
    posts: [...[-1.75, -1.25, -0.75, -0.25, 0.25, 0.75, 1.25, 1.75].map(x => [x, 1.9]), ...[-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map(x => [x, 3.8])].map(([x, z]) => ({ x, z, r: 0.12, top: 0.36, look: 'tomb' })).concat([C17_GARG(2.8, 6.5)]),
    movers: [{ kind: 'pop', x: 0, z: 2.85, r: 0.17, period: 2.8, phase: 0, look: 'zombie' }, { kind: 'pop', x: -1.1, z: 2.85, r: 0.17, period: 3.2, phase: 2, look: 'zombie' }, { kind: 'pop', x: -0.6, z: 4.8, r: 0.17, period: 3, phase: 1, look: 'zombie' }] },
  /* 13: the living chessboard: a rank of pawns, a rook and a knight that never stop moving, and a second rank of pawns; and the king has
     castled, his wall is up in front of him, so it is round by an edge file for the mate */
  { par: 3, sol: [[12,0.75,0],[58.5,0.47,0]], tee: [0, 0.5], cup: [0.2, 7.2], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 2.0], [1.6, 2.0], [1.6, 7.6], [-1.6, 7.6], [-1.6, 2.0], [-0.6, 2.0]],
    ramps: [{ x0: -0.72, z0: 1.3, x1: 0.72, z1: 2.0, axis: 'z', h0: 0, h1: 0.12 }],
    tiers: [{ poly: rect(-1.72, 2.0, 1.72, 7.72), h: 0.12 }], inner: [[[-1.2, 5.9], [1.2, 5.9]]],
    zones: Array.from({ length: 56 }, (_, k) => { const r = k >> 2, x = -1.6 + 0.8 * (k & 3) + 0.4 * (r & 1), z = 2.0 + 0.4 * r; return { surf: 'fast', poly: rect(x, z, x + 0.4, z + 0.4) }; }),
    posts: [...[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map(x => [x, 3.0]), ...[-1, -0.5, 0, 0.5, 1].map(x => [x, 5.2])].map(([x, z]) => ({ x, z, r: 0.15, top: 0.3, look: 'pawn' })),
    movers: [{ kind: 'slide', ax: -1, az: 3.7, bx: 1, bz: 3.7, r: 0.17, period: 3.4, phase: 0, look: 'rook' }, { kind: 'slide', ax: 1, az: 4.45, bx: -1, bz: 4.45, r: 0.17, period: 3.8, phase: 0.8, rest: 0.35, look: 'knight' }] },
  /* 14: the trebuchets: load one with the stone in the corner and it throws you over the moat; load the next and it throws
     you onto the roof of the keep */
  { par: 5, crazy: true, sol: [[54,0.825,0],[280,0.75,0],[300,0.75,0],[70,0.97,0]], tee: [-0.9, 0.5], cup: [-0.7, 8.7], aim0: 45,
    floors: [rect(-1.6, 0, 1.6, 3.6), rect(-1.6, 4.3, 1.6, 9.6)], moat: [rect(-2.5, 3.66, 2.5, 4.24)],
    walls: [[[-1.6, 3.6], [-1.6, 0], [1.6, 0], [1.6, 3.6], [-1.6, 3.6]], [[-1.6, 4.3], [-1.6, 6.8], [-1.6, 9.6], [1.6, 9.6], [1.6, 6.8], [1.6, 4.3]], [[-1.6, 6.8], [1.6, 6.8]]],
    tiers: [{ poly: rect(-1.72, 6.8, 1.72, 9.72), h: 0.3 }],
    keys: [{ x: 1.2, z: 2.7, r: 0.16 }, { x: -1.15, z: 6.3, r: 0.16 }],
    kicks: [{ x: -0.6, z: 3.1, r: 0.18, up: 3, v: 2.3, dir: 0, on: 0 }, { x: 0.8, z: 6.35, r: 0.18, up: 3.5, v: 1.7, dir: 0, on: 1 }],
    posts: [C17_GARG(0.4, 2.1), C17_GARG(0, 5.9)] },
  /* 15: the wyvern's coil: its tail lies in a loop across the front way and its gold is in the corner beyond the
     causeway; only a real hit goes over the coil. Take the gold and come home, under the coil from behind if you like: the treasury
     by the tee stands open, and the cup is behind its far wall */
  { par: 6, crazy: true, sol: [[183,1,0],[67,0.875,0],[193,0.5,0],[232,0.685,0]], tee: [0, 0.5], cup: [-3.2, 3.0], aim0: 0, shape: [[-3.6, 0], [1.6, 0], [1.6, 6.4], [-1.6, 6.4], [-1.6, 3.4], [-3.6, 3.4]],
    inner: [[[-1.6, 0], [-1.6, 0.75]], [[-1.6, 1.2], [-1.6, 3.4]], [[-0.35, 1.7], [-0.35, 3.0], [-0.95, 3.0]], [[0.45, 1.7], [0.45, 3.0], [1.6, 3.0]], [[-3.6, 1.75], [-2.4, 1.75]]],
    tubes: [{ a: [-0.05, 2.4], b: [0.22, 2.4], dir: 0, loop: 0.4, min: 2.6, keep: 0.8 }],
    keys: [{ x: 1.25, z: 5.85, r: 0.13 }], doors: [{ line: [[-1.6, 0.75], [-1.6, 1.2]], off: 0 }],
    zones: [C17_MOAT(rect(-0.9, 4.0, 0, 5.2)), C17_MOAT(rect(0.45, 4.0, 1.6, 5.2))],
    posts: [{ x: 0.24, z: 2.05, r: 0.1, top: 0.3, look: 'brazier' }, C17_GARG(-2.55, 2.6), C17_GARG(-1.2, 3.4)] },
  /* 16: the long gallery: fourteen metres of green climbing gently away, leaning left then right
     over a run of low ridges and between two rows of pillars, the cup tucked behind the last ridge */
  { par: 2, sol: [[-1.5,0.95,0],[-157.76,0.08,0]], tee: [0, 0.5], cup: [0.6, 13.2], shape: rect(-1.5, 0, 1.5, 14),
    tiers: [{ poly: rect(-1.5, 0, 1.5, 14), h: 0.1, sz: 0.008 }],
    posts: [...[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map(x => [x, 4.6]), ...[-1, -0.5, 0, 0.5, 1].map(x => [x, 9.4])].map(([x, z]) => ({ x, z, r: 0.13, top: 0.45, look: 'pillar' })),
    bumps: [{ x: -1.2, z: 3.5, r: 1.6, h: 0.12 }, { x: 1.3, z: 7.5, r: 1.6, h: 0.14 }, { x: -0.6, z: 11.0, r: 1.2, h: 0.1 }, { x: 0.4, z: 5.5, r: 1.0, h: -0.06 }] },
  /* 17: the moat walk: a tower in a ward in a moat in a ring road. The lever is on one side of the road and the bridge
     comes down on the other: round and throw it, round again and over, then half round the tower to the cup */
  { par: 5, crazy: true, sol: [[327,1,0],[340,1,0],[177,0.5,0],[28.5,0.73,0]], tee: [0, 0.5], cup: [0.7, 3.35], aim0: 0,
    floors: [[[-0.45, 0], [0.45, 0], [0.45, 1.6], [2.75, 1.6], [2.75, 6.5], [2.05, 7.2], [-2.05, 7.2], [-2.75, 6.5], [-2.75, 1.6], [-0.45, 1.6], [-0.45, 2.45], [-1.9, 2.45], [-1.9, 6.35], [1.9, 6.35], [1.9, 2.45], [-0.45, 2.45], [-0.45, 1.6]], rect(-1.4, 2.95, 1.4, 5.75)],
    walls: [[[-0.45, 1.6], [-0.45, 0], [0.45, 0], [0.45, 1.6], [2.75, 1.6], [2.75, 6.5], [2.05, 7.2], [-2.05, 7.2], [-2.75, 6.5], [-2.75, 1.6], [-0.45, 1.6]],
      [[-1.2, 6.35], [-1.9, 6.35], [-1.9, 2.45], [1.9, 2.45], [1.9, 6.35], [-0.6, 6.35]], [[-1.2, 5.75], [-1.4, 5.75], [-1.4, 2.95], [1.4, 2.95], [1.4, 5.75], [-0.6, 5.75]], ring(rect(-0.55, 3.8, 0.55, 4.9))],
    keys: [{ x: 2.32, z: 4.6, r: 0.13 }], bridges: [{ poly: rect(-1.2, 5.74, -0.6, 6.36), on: 0 }], moat: [rect(-1.84, 2.51, 1.84, 6.29)],
    movers: [{ kind: 'slide', ax: 0.7, az: 6.63, bx: 0.7, bz: 6.92, r: 0.17, period: 2.6, phase: 0, look: 'skull' }] },
  /* 18: down the haunted tower: out of the attic at the very top and round and down, a landing at a time: the bell, the locked
     door, the candles, the portcullis, the garden gate
     with its lever in the corner, and the cup on the other side of the wall */
  { par: 6, crazy: true, sol: [[324,0.75,0],[211.5,1,0],[37,0.5,0],[63,1,0],[100,0.595,0]], tee: [0.3, 2.75], cup: [1.1, 6.35], aim0: -30,
    shape: [[-2.1, 1.0], [2.1, 1.0], [2.1, 5.0], [2.1, 7.6], [-2.1, 7.6], [-2.1, 5.0]],
    tiers: [{ poly: rect(-2.22, 2.3, -0.7, 5.0), h: 0.09 }, { poly: rect(-2.22, 0.88, 0.7, 2.3), h: 0.18 }, { poly: rect(0.7, 0.88, 2.22, 3.7), h: 0.27 }, { poly: rect(-0.7, 3.7, 2.22, 5.0), h: 0.36 }, { poly: rect(-0.7, 2.3, 0.7, 3.7), h: 0.45 }],
    inner: [[[-0.6, 3.7], [-0.7, 3.7], [-0.7, 2.3], [0.7, 2.3], [0.7, 3.7], [-0.1, 3.7]], [[-0.7, 3.7], [-0.7, 5.0], [2.1, 5.0]], [[2.1, 4.4], [1.5, 5.0]], [[2.1, 1.6], [1.5, 1.0]], [[-1.5, 1.0], [-2.1, 1.6]], [[-2.1, 4.0], [-1.5, 4.0]], [[-0.9, 4.0], [-0.7, 4.0]], [[-0.2, 5.0], [-0.2, 6.9]]],
    keys: [{ x: 1.1, z: 3.1, r: 0.13 }, { x: -1.75, z: 7.2, r: 0.13 }], doors: [{ line: [[0.7, 2.3], [2.1, 2.3]], off: 0 }, { line: [[-0.2, 6.9], [-0.2, 7.6]], off: 1 }],
    posts: [[0.1, 1.45], [-0.45, 1.85], [-0.9, 1.35]].map(([x, z]) => ({ x, z, r: 0.08, top: 0.36, look: 'candle' })),
    movers: [{ kind: 'slide', ax: 0.55, az: 4.05, bx: 0.55, bz: 4.65, r: 0.17, period: 2.6, phase: 0, look: 'bell' }, { kind: 'gate', ax: -1.2, az: 4.0, bx: -1.8, bz: 4.0, len: 0.3, ang: 90, period: 3, phase: 0, rest: 0.3, look: 'portcullis' }] },
] });
