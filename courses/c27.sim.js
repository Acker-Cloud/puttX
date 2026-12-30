/* world 7, course 27: the haunted castle's masterpiece, the keep at midnight. Layered terraces,
   switchback stairs, chains of secret passages, portcullis gates over every drop, and a spiral
   chute that carries a good putt through two passages into the cup.
   Each hole's `sol` is printed by `PUTTX_ONLY=27 node scripts/solve.cjs --hole 27-K`. */
const C27_GARG = (x, z) => ({ x, z, r: 0.12, top: 0.3, look: 'gargoyle' });
const C27_MOAT = poly => ({ surf: 'water', poly });
/* a skee pocket: a shallow dish with a pipe mouth in the bottom */
const C27_POCKET = (x, z) => ({ x, z, r: 0.3, depth: 0.05, flat: 0.13 });
registerWorld(27, { holes: [
  /* 1: the barbican: the portcullis in the middle or the narrow postern door by the wall */
  { par: 2, sol: [[-1.25,0.6,0.5]], tee: [0, 0.5], cup: [-0.3, 5.3], shape: rect(-1.1, 0, 1.1, 6.2),
    inner: [[[-1.1, 3], [-0.3, 3]], [[0.3, 3], [0.7, 3]]],
    bumps: [{ x: 0, z: 1.8, r: 0.4, h: 0.1 }],
    posts: [C27_GARG(0.35, 4.6)],
    movers: [{ kind: 'gate', ax: 0, az: 3, bx: -0.6, bz: 3, len: 0.3, ang: 90, period: 3.9, phase: 0, rest: 0.3, look: 'bookcase' }] },
  /* 2: the keep green: a long lower lawn with a swale, a step up to a top tier that falls back
     toward you, a ridge across it and the cup on the flat behind */
  { par: 3, sol: [[5.5,0.92,0]], tee: [0, 0.5], cup: [0.7, 11.8], shape: rect(-1.8, 0, 1.8, 12.8),
    ramps: [{ x0: -1.8, z0: 5.0, x1: 1.8, z1: 6.0, axis: 'z', h0: 0, h1: 0.14 }],
    tiers: [{ poly: rect(-1.8, 6.0, 1.8, 12.8), h: 0.2, sz: -0.01 }],
    bumps: [{ x: -0.6, z: 2.8, r: 1.3, h: -0.09 }, { x: 0.9, z: 1.8, r: 0.9, h: 0.06 }, { x: -0.3, z: 9.0, r: 1.5, h: 0.13 }] },
  /* 3: the clock tower: time the great hand and go straight through the dial from six to twelve, or run
     round the outside of the hours; then up through the door to the belfry and the cup */
  { par: 3, sol: [[2,0.68,0],[4,0.72,0]], tee: [0, 0.5], cup: [0.75, 7.1], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0]].concat(C7_ARC(0, 3.7, 1.9, 161.6, 12.2, 14), [[0.4, 6.2], [1.2, 6.2], [1.2, 7.8], [-1.0, 7.8], [-1.0, 6.2], [-0.4, 6.2]], C7_ARC(0, 3.7, 1.9, -12.2, -161.6, 14)),
    ramps: [{ x0: -0.52, z0: 5.6, x1: 0.52, z1: 6.2, axis: 'z', h0: 0, h1: 0.15 }],
    tiers: [{ poly: rect(-1.12, 6.2, 1.32, 7.92), h: 0.15 }],
    posts: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11].map(k => ({ x: 1.3 * dsin(k * Math.PI / 6), z: 3.7 + 1.3 * dcos(k * Math.PI / 6), r: 0.07, top: 0.2, look: 'hour' })),
    movers: [{ kind: 'spin', x: 0, z: 3.7, len: 0.6, w: -3, phase: 0.6, look: 'clockhand' }] },
  /* 4: the dragon's mouth: across the court, up the tongue, between the teeth and down its throat, out by the
     curl of the tail where the cup is; miss the tongue and it is the long way round the head */
  { par: 3, sol: [[316,0.875,0],[8,0.625,0]], tee: [1.0, 0.5], cup: [-0.75, 7.0], aim0: -18, shape: rect(-1.8, 0, 1.8, 8),
    ramps: [{ x0: -0.3, z0: 2.6, x1: 0.3, z1: 3.4, axis: 'z', h0: 0, h1: 0.24 }, { x0: -0.3, z0: 3.4, x1: 0.3, z1: 4.2, axis: 'z', h0: 0.24, h1: 0.1 }],
    tiers: [{ poly: rect(-0.9, 3.4, 0.9, 4.8), h: 0.24 }, { poly: rect(-0.3, 4.2, 0.3, 4.75), h: 0.1 }],
    inner: [[[-0.3, 3.4], [-0.9, 3.4], [-0.9, 4.8], [0.9, 4.8], [0.9, 3.4], [0.3, 3.4]], [[-0.3, 2.65], [-0.3, 4.8]], [[0.3, 2.65], [0.3, 4.8]],
      C7_ARC(-0.75, 7.0, 0.55, 230, 70, 8)],
    posts: [{ x: -0.52, z: 3.2, r: 0.06, top: 0.34, look: 'tooth' }, { x: 0.52, z: 3.2, r: 0.06, top: 0.34, look: 'tooth' }],
    tubes: [{ a: [0, 4.35], b: [0.4, 5.2], dir: 20, keep: 0.3, add: 0.9 }] },
  /* 5: three cellars in a row: a chain of passages, a pair of mouths where only one goes on */
  { par: 3, sol: [[0,0.8,0],[62,0.56,0]], tee: [1.2, 0.5], cup: [-1.2, 4.2], aim0: 0, shape: rect(-1.8, 0, 1.8, 5),
    inner: [[[-0.6, 0], [-0.6, 5]], [[0.6, 0], [0.6, 5]]],
    tubes: [{ a: [1.2, 4.4], b: [0, 4.4], dir: 180 }, { a: [1.55, 3.4], b: [1.2, 1.2], dir: 0 },
      { a: [0.25, 0.6], b: [-1.2, 0.6], dir: 0 }, { a: [-0.25, 0.6], b: [0.95, 1.2], dir: 0 }],
    bumps: [{ x: 0, z: 2.4, r: 0.35, h: 0.12 }, { x: -1.3, z: 2.6, r: 0.35, h: 0.15 }],
    posts: [C27_GARG(-0.95, 3.5)] },
  /* 6: down the terraces: each drop has a portcullis and a narrow side door, a ghost in between */
  { par: 3, sol: [[326,0.84,0],[8,0.72,0]], tee: [0, 0.5], cup: [0.4, 8.4], shape: rect(-1.3, 0, 1.3, 9.5),
    tiers: [{ poly: rect(-1.3, 0, 1.3, 3), h: 0.45 }, { poly: rect(-1.3, 3, 1.3, 6), h: 0.25, sx: -0.03 }],
    inner: [[[-0.75, 3], [-0.3, 3]], [[0.3, 3], [1.3, 3]], [[-1.3, 6], [-0.75, 6]], [[-0.25, 6], [0.75, 6]]],
    bumps: [{ x: -0.5, z: 7.6, r: 0.5, h: 0.25 }],
    posts: [C27_GARG(0.9, 7.4)],
    movers: [
      { kind: 'gate', ax: 0, az: 3, bx: 0.6, bz: 3, len: 0.3, ang: 90, period: 3, phase: 0, look: 'portcullis' },
      { kind: 'slide', ax: -0.8, az: 4.5, bx: 0.8, bz: 4.5, r: 0.17, period: 2.6, phase: 0, look: 'skull' },
      { kind: 'gate', ax: -0.5, az: 6, bx: -0.89, bz: 6, len: 0.25, ang: 90, period: 3.4, phase: 0.5, rest: 0.3, look: 'crypt' },
    ] },
  /* 7: the tower spiral: up the stair, up the landing ramp, then through the portcullis and drop to the cup */
  { par: 4, crazy: true, sol: [[12,0.72,0],[40,0.96,0],[14,0.92,0]], tee: [-1.2, 0.5], cup: [1.2, 0.7], aim0: 0, shape: [[-1.8, 0], [-0.6, 0], [-0.6, 3.6], [0.6, 3.6], [0.6, 0], [1.8, 0], [1.8, 4.8], [-1.8, 4.8]],
    tiers: [{ poly: [[-1.8, 2.4], [-0.6, 2.4], [-0.6, 3.6], [-0.4, 3.6], [-0.4, 4.8], [-1.8, 4.8]], h: 0.15 },
      { poly: [[0.4, 3.6], [0.4, 4.8], [1.8, 4.8], [1.8, 2.2], [0.6, 2.2], [0.6, 3.6]], h: 0.3 }],
    ramps: [{ x0: -1.8, z0: 1.6, x1: -0.6, z1: 2.4, axis: 'z', h0: 0, h1: 0.15 }, { x0: -0.4, z0: 3.6, x1: 0.4, z1: 4.8, axis: 'x', h0: 0.15, h1: 0.3 }],
    inner: [[[0.6, 2.2], [0.95, 2.2]], [[1.45, 2.2], [1.8, 2.2]]],
    bumps: [{ x: -1.3, z: 4.25, r: 0.3, h: 0.1 }],
    movers: [{ kind: 'gate', ax: 1.2, az: 2.2, bx: 1.65, bz: 2.2, len: 0.25, ang: 90, period: 2.4, phase: 0, look: 'bookcase' }] },
  /* 8: the vortex crypt: up the tower stair, round the landing, off the battlement edge onto the
     ghost wind, into the secret passage, then three spectral vortices in a row, each one's drain
     dropping into the passage to the next, the last spinning the ball into the cup. */
  { par: 4, auto: true, sol: [[16,1,0]], tee: [0.4, 0.5], cup: [-8.6, 3.3], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 4.6), C7_VORTEX(-2.6, 3.3, 2), C7_VORTEX(-5.6, 3.3, 2), C7_VORTEX(-8.6, 3.3, 2)],
    walls: [ring(rect(-0.8, 0, 0.8, 4.6)), ring(C7_VORTEX(-2.6, 3.3, 2)), ring(C7_VORTEX(-5.6, 3.3, 2)), ring(C7_VORTEX(-8.6, 3.3, 2)), [[0, 0], [0, 3.8]],
      [[0.8, 4.0], [0.4, 4.6]], [[-0.8, 4.0], [-0.4, 4.6]], [[-0.8, 1.3], [-0.6, 0.6], [-0.6, 0]], [[0, 1.3], [-0.2, 0.6], [-0.2, 0]]],
    tiers: [{ poly: rect(0, 2.7, 0.8, 4.6), h: 0.4 }, { poly: rect(-0.8, 3.1, 0, 4.6), h: 0.4 }],
    ramps: [{ x0: 0, z0: 1.3, x1: 0.8, z1: 2.7, axis: 'z', h0: 0, h1: 0.4 }],
    zones: [{ push: [0, -0.9], poly: rect(-0.8, 0, 0, 3.1) }],
    drains: [{ ...C7_DRAIN(-2.6, 3.3), flat: 0.11 }, { ...C7_DRAIN(-5.6, 3.3), flat: 0.11 }, { ...C7_DRAIN(-8.6, 3.3), flat: 0.11 }],
    tubes: [{ a: [-0.4, 0.35], b: [-1.65, 1.7], dir: 0, keep: 0, add: 1.3 }, { a: [-2.6, 3.3], b: [-4.65, 1.7], dir: 0, keep: 0, add: 1.3 },
      { a: [-5.6, 3.3], b: [-7.65, 1.7], dir: 0, keep: 0, add: 1.3 }] },
  /* 9: the grand switchback: three flights of the stair, then the portcullis on the top landing */
  { par: 4, sol: [[82,0.96,1.5],[281.75,0.92,1.5]], tee: [-1.5, 0.6], cup: [1.4, 3.0], aim0: 90, shape: rect(-2, 0, 2, 3.6),
    inner: [[[-2, 1.2], [0.8, 1.2]], [[-0.8, 2.4], [2, 2.4]], [[0.5, 2.4], [0.5, 2.7]]],
    tiers: [{ poly: rect(0.8, 0, 2, 2.4), h: 0.15 }, { poly: [[-2, 1.2], [-0.8, 1.2], [-0.8, 2.4], [2, 2.4], [2, 3.6], [-2, 3.6]], h: 0.3 }],
    ramps: [{ x0: -0.4, z0: 0, x1: 0.8, z1: 1.2, axis: 'x', h0: 0, h1: 0.15 }, { x0: -0.8, z0: 1.2, x1: 0.8, z1: 2.4, axis: 'x', h0: 0.3, h1: 0.15 }],
    movers: [{ kind: 'slide', ax: -1.4, az: 1.6, bx: -1.4, bz: 3.2, r: 0.17, period: 3.5, phase: 0, rest: 0.35, look: 'spider' }, { kind: 'gate', ax: 0.5, az: 3, bx: 0.5, bz: 3.6, len: 0.3, ang: 0, period: 2.6, phase: 0, look: 'crypt' }] },
  /* 10: the gatehouse leap: three floating floors; a portcullis guards each drop, a passage skips one */
  { par: 4, sol: [[357,0.96,1]], tee: [0, 0.5], cup: [-0.4, 9.4], floors: [rect(-0.9, 0, 0.9, 3.0), rect(-1.5, 3.6, 1.5, 6.6), rect(-1.2, 7.2, 1.2, 10.2)],
    tiers: [{ poly: rect(-0.9, 0, 0.9, 3.0), h: 0.45 }, { poly: rect(-1.5, 3.6, 1.5, 6.6), h: 0.25 }],
    walls: [[[-0.25, 3], [-0.9, 3], [-0.9, 0], [0.9, 0], [0.9, 3], [0.25, 3]],
      [[-0.5, 3.6], [-1.5, 3.6], [-1.5, 6.6], [0.5, 6.6]], [[0.5, 3.6], [1.5, 3.6], [1.5, 6.6], [1.0, 6.6]],
      [[0.4, 7.2], [-1.2, 7.2], [-1.2, 10.2], [1.2, 10.2], [1.2, 7.2], [1.1, 7.2]]],
    tubes: [{ a: [-1.1, 6.1], b: [-0.6, 7.7], dir: 0 }],
    bumps: [{ x: 0.6, z: 9.2, r: 0.35, h: 0.15 }],
    movers: [
      { kind: 'gate', ax: 0, az: 3, bx: -0.49, bz: 3, len: 0.25, ang: 90, period: 2.8, phase: 0, look: 'portcullis' },
      { kind: 'slide', ax: -1, az: 5, bx: 1, bz: 5, r: 0.17, period: 2.8, phase: 0, look: 'ghost' },
      { kind: 'gate', ax: 0.75, az: 6.6, bx: 0.25, bz: 6.6, len: 0.25, ang: 90, period: 3.4, phase: 0.6, rest: 0.3, look: 'bookcase' },
      { kind: 'spin', x: -0.1, z: 8.4, len: 0.45, blades: 2, w: 1.5, phase: 0, look: 'windmill' },
    ] },
  /* 11: the throne stage: the polished floor and its dancers, the stage ramps, the portcullis, the dais */
  { par: 4, crazy: true, sol: [[44,0.87,4.75],[119,0.91,1.05]], tee: [0, 0.5], cup: [0, 8.4], shape: rect(-1.4, 0, 1.4, 9),
    zones: [{ surf: 'fast', poly: rect(-1.4, 1.4, 1.4, 5.0) }],
    tiers: [{ poly: rect(-1.4, 5.6, 1.4, 9), h: 0.2 }, { poly: rect(-0.6, 7.6, 0.6, 9), h: 0.32 }],
    ramps: [{ x0: -1.4, z0: 5.0, x1: -0.8, z1: 5.6, axis: 'z', h0: 0, h1: 0.2 }, { x0: 0.8, z0: 5.0, x1: 1.4, z1: 5.6, axis: 'z', h0: 0, h1: 0.2 },
      { x0: -0.35, z0: 7.0, x1: 0.35, z1: 7.6, axis: 'z', h0: 0.2, h1: 0.32 }],
    inner: [[[-0.8, 5.0], [-0.8, 5.6], [0.8, 5.6], [0.8, 5.0]], [[-1.4, 6.8], [-0.35, 6.8]], [[0.35, 6.8], [1.4, 6.8]]],
    tubes: [{ a: [1.1, 4.6], b: [-1.0, 7.4], dir: 0 }],
    posts: [C27_GARG(-0.95, 8.1), C27_GARG(0.95, 8.1)],
    movers: [
      { kind: 'slide', ax: -1, az: 2.6, bx: 1, bz: 2.6, r: 0.17, period: 4.1, phase: 0, rest: 0.35, look: 'knight' },
      { kind: 'orbit', x: -0.15, z: 4, rx: 0.7, rz: 0.5, r: 0.17, w: 1.6, phase: 1.2, look: 'cat' },
      { kind: 'gate', ax: 0, az: 6.8, bx: 0.7, bz: 6.8, len: 0.35, ang: 90, period: 3.9, phase: 0, rest: 0.3, look: 'crypt' },
    ] },
  /* 12: the secret library: four rooms, six passages, a sloping reading room and a ghost librarian */
  { par: 4, crazy: true, sol: [[351,0.99,4.8],[165,0.97,0],[12,1,0]], tee: [-0.8, 0.5], cup: [0.5, 0.7], aim0: 0, shape: rect(-1.6, 0, 1.6, 7.2),
    inner: [[[0, 0], [0, 7.2]], [[-1.6, 3.6], [1.6, 3.6]]],
    tiers: [{ poly: rect(0, 3.6, 1.6, 7.2), h: 0.3, sz: -0.04 }],
    zones: [{ surf: 'sand', poly: rect(-1.6, 6.0, -0.8, 7.2) }],
    tubes: [{ a: [-1.2, 3.0], b: [-0.8, 4.0], dir: 0 }, { a: [-0.35, 3.0], b: [-0.35, 0.5], dir: 0 },
      { a: [-0.35, 6.7], b: [0.4, 6.6], dir: 90 }, { a: [-1.2, 6.7], b: [-1.2, 1.5], dir: 0 },
      { a: [1.2, 4.1], b: [1.2, 3.1], dir: 180 }, { a: [0.4, 4.1], b: [-0.8, 4.6], dir: 0 }],
    bumps: [{ x: 1.0, z: 1.9, r: 0.4, h: 0.15 }],
    posts: [C27_GARG(0.9, 0.9)],
    movers: [{ kind: 'orbit', x: -0.8, z: 5.65, rx: 0.4, rz: 0.36, r: 0.17, w: 1.6, phase: 0, look: 'cauldron' }] },
  /* 13: the rampart green: a long dogleg green under the battlements, falling away to the right,
     with a saddle between two mounds at the turn */
  { par: 3, sol: [[14,0.84,0],[60,1,0]], tee: [1.0, 0.5], cup: [-1.9, 11.4], shape: [[0, 0], [2.2, 0], [2.2, 6.5], [0.5, 12.6], [-3.0, 12.6], [-3.0, 9.0], [0, 5.5]],
    tiers: [{ poly: [[0, 0], [2.2, 0], [2.2, 6.5], [0.5, 12.6], [-3.0, 12.6], [-3.0, 9.0], [0, 5.5]], h: 0.15, sx: 0.025 }],
    bumps: [{ x: 0.2, z: 7.6, r: 1.0, h: 0.15 }, { x: 1.8, z: 9.0, r: 1.0, h: 0.12 }, { x: 1.2, z: 3.0, r: 1.2, h: -0.08 }, { x: -1.0, z: 10.6, r: 1.1, h: 0.07 }] },
  /* 14: the oubliette board: a skee-ball rise with three pockets; the higher the pocket, the nearer
     its pipe drops the ball to the cup behind the wall */
  { par: 3, sol: [[24,0.8,0],[24,0.68,0]], tee: [0, 0.5], cup: [0.7, 7.7], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 2.0], [1.3, 2.0], [1.3, 8.4], [-1.3, 8.4], [-1.3, 2.0], [-0.7, 2.0]],
    inner: [[[-1.3, 5.2], [1.3, 5.2]]],
    ramps: [{ x0: -1.3, z0: 2.0, x1: 1.3, z1: 5.2, axis: 'z', h0: 0, h1: 0.352 }],
    drains: [C27_POCKET(0, 3.0), C27_POCKET(0.75, 3.9), C27_POCKET(-0.6, 4.6)],
    bumps: [{ x: -0.2, z: 7.0, r: 0.6, h: 0.08 }],
    tubes: [{ a: [0, 3.0], b: [-0.95, 5.65], dir: 0, keep: 0, add: 0.7 }, { a: [0.75, 3.9], b: [0, 5.65], dir: 0, keep: 0, add: 0.9 },
      { a: [-0.6, 4.6], b: [0.7, 5.65], dir: 0, keep: 0, add: 1.25 }] },
  /* 15: the cannon battery: three guns on the rampart, each with its own charge. The near gun drops the ball
     short in the bailey, the far gun overshoots, and the middle one, behind the portcullis, lands it by the gate */
  { par: 3, crazy: true, sol: [[0,1,0],[16,0.8125,0]], tee: [0, 0.5], cup: [1.2, 8.5], aim0: 0,
    floors: [rect(-1.5, 0, 1.5, 4.2), rect(-1.8, 4.35, 1.8, 9.4)],
    walls: [[[-1.5, 4.2], [-1.5, 3.3], [-1.5, 2.6], [-1.5, 0], [1.5, 0], [1.5, 2.6], [1.5, 3.3], [1.5, 4.2]], [[-1.5, 2.6], [1.5, 2.6]],
      [[-0.5, 2.6], [-0.5, 3.3], [-0.5, 4.2]], [[0.5, 2.6], [0.5, 3.3], [0.5, 4.2]], [[-1.8, 4.35], [-1.8, 9.4], [1.8, 9.4], [1.8, 4.35]],
      [[-1.8, 7.2], [-0.35, 7.2]], [[0.35, 7.2], [1.8, 7.2]], [[-0.45, 8.5], [0.45, 9.4]]],
    tiers: [{ poly: rect(-1.62, -0.12, 1.62, 3.3), h: 0.4 }],
    ramps: [{ x0: -1.62, z0: 3.3, x1: 1.62, z1: 4.32, axis: 'z', h0: 0.4, h1: 0.7 }],
    zones: [C27_MOAT(rect(-1.8, 4.35, 1.8, 5.0)), { surf: 'sand', poly: rect(-1.8, 5.9, -0.7, 7.2) }],
    posts: [C27_GARG(0.5, 2.15), C27_GARG(-0.5, 2.15), C27_GARG(1.36, 8.92)],
    tubes: [{ a: [1, 2.2], b: [1, 2.95], dir: 0, keep: 0, add: 2.9 }, { a: [0, 2.2], b: [0, 2.95], dir: 0, keep: 0, add: 3.3 }, { a: [-1, 2.2], b: [-1, 2.95], dir: 0, keep: 0, add: 4.4 }],
    movers: [{ kind: 'gate', ax: 0, az: 1.55, bx: -0.65, bz: 1.55, len: 0.42, ang: 90, period: 3.1, phase: -0.3, rest: 0.3, look: 'bookcase' }] },
  /* 16: the twin towers: up the stair to the near tower, through the passage to the far one,
     then drop through the portcullis to the courtyard; or jump down and take the long way */
  { par: 4, crazy: true, sol: [[331.75,0.58,1]], tee: [0, 0.5], cup: [-0.6, 8.7], shape: rect(-1.6, 0, 1.6, 9.5),
    tiers: [{ poly: rect(-1.6, 2.0, -0.4, 5.0), h: 0.3 }, { poly: rect(0.4, 4.0, 1.6, 7.0), h: 0.45 }],
    ramps: [{ x0: -1.6, z0: 1.2, x1: -0.4, z1: 2.0, axis: 'z', h0: 0, h1: 0.3 }],
    inner: [[[0.4, 7.0], [0.75, 7.0]], [[1.25, 7.0], [1.6, 7.0]]],
    zones: [C27_MOAT(rect(-0.4, 3.0, 0.4, 6.0))],
    tubes: [{ a: [-1.0, 4.5], b: [1.0, 4.5], dir: 0 }],
    movers: [{ kind: 'gate', ax: 1, az: 7, bx: 1.5, bz: 7, len: 0.25, ang: 90, period: 2.6, phase: 0, look: 'portcullis' }, { kind: 'slide', ax: -1.2, az: 7.9, bx: 0.2, bz: 7.9, r: 0.17, period: 2.8, phase: 0, look: 'pumpkin' }] },
  /* 17: the moat-side green: the longest lag in the castle, a swale running across it on the
     diagonal, a back tier and a mound guarding the left of the cup */
  { par: 3, sol: [[18,1,0],[58,0.92,0]], tee: [0, 0.5], cup: [-0.9, 13.6], shape: rect(-2.0, 0, 2.0, 14.6),
    ramps: [{ x0: -2.0, z0: 9.6, x1: 2.0, z1: 10.6, axis: 'z', h0: 0, h1: 0.12 }],
    tiers: [{ poly: rect(-2.0, 10.6, 2.0, 14.6), h: 0.12 }],
    bumps: [{ x: 1.2, z: 3.6, r: 1.2, h: -0.08 }, { x: 0, z: 5.6, r: 1.2, h: -0.08 }, { x: -1.2, z: 7.6, r: 1.2, h: -0.08 },
      { x: -1.9, z: 12.6, r: 1.0, h: 0.14 }, { x: 1.4, z: 12.0, r: 1.2, h: 0.08 }] },
  /* 18: the showpiece, storming the keep: over the drawbridge and through the gate, up the stair and
     off the buttress onto the roof, then down the well and out of the pipe to the cup; or hit it
     hard and leap off the roof's open edge onto the green */
  { par: 3, crazy: true, sol: [[4,1,0],[78,0.96,0]], tee: [-0.9, 0.5], cup: [1.2, 10.0], aim0: 0,
    shape: [[-1.8, 0], [1.8, 0], [1.8, 11], [-1.8, 11], [-1.8, 8.4], [-1.0, 8.4], [-1.0, 5.6], [-1.8, 5.6]],
    zones: [C27_MOAT(rect(-1.8, 1.8, -1.15, 3.2)), C27_MOAT(rect(-0.65, 1.8, 1.8, 3.2))],
    tiers: [{ poly: rect(-1.0, 5.6, 1.8, 8.4), h: 0.3 }, { poly: rect(1.0, 4.8, 1.8, 5.6), h: 0.3 }],
    ramps: [{ x0: -0.2, z0: 4.8, x1: 1.0, z1: 5.6, axis: 'x', h0: 0, h1: 0.3 }],
    inner: [[[-0.65, 3.2], [1.8, 3.2]], [[-1.8, 3.2], [-1.15, 3.2]], [[1.0, 5.6], [-1.0, 5.6]], [[-1.0, 8.4], [0.6, 8.4]], [[1.0, 4.8], [1.8, 5.6]]],
    drains: [{ x: -0.1, z: 7.0, r: 0.5, depth: 0.16, flat: 0.13 }],
    tubes: [{ a: [-0.1, 7.0], b: [0.3, 9.0], dir: 42, keep: 0, add: 1.35 }] },
] });
