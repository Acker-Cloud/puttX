/* world 7, course 27: the haunted castle's masterpiece, the keep at midnight. Layered terraces,
   switchback stairs, chains of secret passages, portcullis gates over every drop, and a spiral
   chute that carries a good putt through two passages into the cup.
   Each hole's `sol` is printed by `PUTTX_ONLY=27 node scripts/solve.cjs --hole 27-K`. */
const C27_GARG = (x, z) => ({ x, z, r: 0.12, top: 0.3, look: 'gargoyle' });
const C27_MOAT = poly => ({ surf: 'water', poly });
/* a skee pocket: a shallow dish with a pipe mouth in the bottom */
const C27_POCKET = (x, z) => ({ x, z, r: 0.3, depth: 0.05, flat: 0.13 });
/* a puddle of spilled potion round (x, z), about r across the middle, its edge a little uneven */
const C27_POOL = (surf, x, z, r) => ({ surf, poly: Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, k = r * (1 + 0.09 * dsin(a * 3 + x) + 0.05 * dcos(a * 5 + z)); return [x + k * dsin(a), z + k * dcos(a)]; }) });
registerWorld(27, { holes: [
  /* 1: the three gates: the portcullises lift one after another in a wave; go as the first one lifts, at the right pace, and
     the wave carries you through all three */
  { par: 3, sol: [[225,0.75,0],[350,0.625,0],[28.5,0.97,0]], tee: [0, 0.5], cup: [0.55, 7.4], shape: rect(-1, 0, 1, 8.2),
    inner: [[[-1, 2.2], [-0.3, 2.2]], [[0.3, 2.2], [1, 2.2]], [[-1, 4.2], [-0.3, 4.2]], [[0.3, 4.2], [1, 4.2]], [[-1, 6.2], [-0.3, 6.2]], [[0.3, 6.2], [1, 6.2]]],
    movers: [0.65, 1.55, 2.7].map((t, i) => ({ kind: 'gate', ax: 0, az: 2.2 + 2 * i, bx: -0.71, bz: 2.2 + 2 * i, len: 0.3, ang: 90, period: 3.6, phase: -t * 2 * Math.PI / 3.6, rest: 0.3, look: 'portcullis' })) },
  /* 2: the keep green: a long lower lawn with a swale, a step up to a top tier that falls back
     toward you, a ridge across it and the cup on the flat behind */
  { par: 2, sol: [[21,0.875,0],[-65.55,0.21,0]], tee: [0, 0.5], cup: [0.8, 10.9], shape: rect(-1.8, 0, 1.8, 12.8),
    ramps: [{ x0: -1.8, z0: 5.0, x1: 1.8, z1: 6.0, axis: 'z', h0: 0, h1: 0.14 }],
    tiers: [{ poly: rect(-1.8, 6.0, 1.8, 12.8), h: 0.2, sz: -0.01 }],
    bumps: [{ x: -0.6, z: 2.8, r: 1.3, h: -0.09 }, { x: 0.5, z: 7.6, r: 0.9, h: 0.08 }, { x: -0.3, z: 9.0, r: 1.5, h: 0.17 }] },
  /* 3: the clock tower: time the great hand and go straight through the dial from six to twelve, or run round the outside of the
     hours; then up to the belfry, past the bell on the gallery, and down into the garden */
  { par: 4, sol: [[318,1,0],[320,1,0],[-156.56,0.18,0]], tee: [0, 0.5], cup: [3.25, 4.9], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0]].concat(C7_ARC(0, 3.7, 1.9, 161.6, 12.2, 14), [[0.4, 6.2], [1.2, 6.2], [1.2, 6.5], [2.5, 6.5], [2.5, 4.2], [3.9, 4.2], [3.9, 7.8], [-1.0, 7.8], [-1.0, 6.2], [-0.4, 6.2]], C7_ARC(0, 3.7, 1.9, -12.2, -161.6, 14)),
    ramps: [{ x0: -0.52, z0: 5.6, x1: 0.52, z1: 6.2, axis: 'z', h0: 0, h1: 0.15 }],
    tiers: [{ poly: rect(-1.12, 6.2, 2.5, 7.92), h: 0.15 }],
    posts: [...[1, 2, 3, 4, 5, 7, 8, 9, 10, 11].map(k => ({ x: 1.3 * dsin(k * Math.PI / 6), z: 3.7 + 1.3 * dcos(k * Math.PI / 6), r: 0.07, top: 0.2, look: 'hour' })), C27_GARG(3.0, 5.8)],
    movers: [{ kind: 'spin', x: 0, z: 3.7, len: 0.6, w: -3, phase: 0.6, look: 'clockhand' }, { kind: 'slide', ax: 1.85, az: 6.8, bx: 1.85, bz: 7.5, r: 0.17, period: 2.4, phase: 0, look: 'bell' }] },
  /* 4: the dragon's mouth: across the court, up the tongue, between the teeth and down its throat, out past the
     tail with the cup behind it; miss the tongue and it is the long way, round the head by
     the one side that is open and round the tail */
  { par: 2, sol: [[-23.45,0.8,0],[70,0.99,0]], tee: [1.0, 0.5], cup: [-1.2, 7.5], aim0: -18, shape: rect(-1.8, 0, 1.8, 8),
    ramps: [{ x0: -0.3, z0: 2.6, x1: 0.3, z1: 3.4, axis: 'z', h0: 0, h1: 0.24 }, { x0: -0.3, z0: 3.4, x1: 0.3, z1: 4.2, axis: 'z', h0: 0.24, h1: 0.1 }],
    tiers: [{ poly: rect(-0.9, 3.4, 0.9, 4.8), h: 0.24 }, { poly: rect(-0.3, 4.2, 0.3, 4.75), h: 0.1 }],
    inner: [[[-0.3, 3.4], [-0.9, 3.4], [-0.9, 4.8], [0.9, 4.8], [0.9, 3.4], [0.3, 3.4]], [[-0.3, 2.65], [-0.3, 4.8]], [[0.3, 2.65], [0.3, 4.8]],
      [[-1.8, 6.0], [-1.3, 6.02], [-0.8, 6.12], [-0.3, 6.35], [0.1, 6.75]], [[0.9, 4.1], [1.8, 4.1]]],
    posts: [{ x: -0.52, z: 3.2, r: 0.06, top: 0.34, look: 'tooth' }, { x: 0.52, z: 3.2, r: 0.06, top: 0.34, look: 'tooth' }],
    tubes: [{ a: [0, 4.35], b: [0.4, 5.2], dir: 20, keep: 0.3, add: 0.9 }] },
  /* 5: two levers, one order: the near lever lies right in front of the first lock and opens it, but it drops a gate across the side
     chamber where the lever of the second lock is, and then that is a long way round. Take the far one first */
  { par: 5, sol: [[84,1,0],[7,0.625,0],[130,1,0],[311.5,0.605,0]], tee: [-0.2, 0.5], cup: [1.7, 6.3], aim0: 10,
    shape: [[-2, 0], [3.1, 0], [3.1, 3.7], [2.1, 3.7], [2.1, 6.8], [-2, 6.8]],
    inner: [[[2, 0], [2, 0.5]], [[2, 1.1], [2, 2.9]], [[2.1, 3.7], [-0.95, 3.7]], [[-1.5, 3.7], [-2, 3.7]], [[-0.7, 3.7], [-0.7, 5.85]], [[-0.7, 6.3], [-0.7, 6.8]], [[0.3, 6.8], [0.3, 4.4]], [[2.1, 5.0], [1.05, 5.0]]],
    keys: [{ x: -1.2, z: 2.9, r: 0.2 }, { x: 2.55, z: 0.8, r: 0.13 }],
    doors: [{ line: [[-1.5, 3.7], [-0.95, 3.7]], off: 0 }, { line: [[-0.7, 5.85], [-0.7, 6.3]], off: 1 }, { line: [[2, 0.5], [2, 1.1]], on: 0 }],
    posts: [C27_GARG(0.6, 2.0), C27_GARG(1.0, 5.8)] },
  /* 6: the gauntlet: every trap in the castle in one passage, there and back: the hands, the portcullis, the axe, the bell and the
     portcullis again, with a safe place to stand after each */
  { par: 5, crazy: true, sol: [[6,0.55,0],[141.5,0.925,0],[51.7,0.1,0]], tee: [-0.75, 0.5], cup: [0.75, 0.7], aim0: 0, shape: rect(-1.4, 0, 1.4, 7),
    inner: [[[0, 0], [0, 5.9]], [[-1.4, 3.2], [-0.8, 3.2]], [[-0.2, 3.2], [0, 3.2]], [[0, 2.6], [0.2, 2.6]], [[0.8, 2.6], [1.4, 2.6]]],
    movers: [{ kind: 'pop', x: -1.05, z: 1.9, r: 0.17, period: 2.6, phase: 0, look: 'zombie' }, { kind: 'pop', x: -0.4, z: 1.9, r: 0.17, period: 2.6, phase: 3.1416, look: 'zombie' },
      { kind: 'gate', ax: -0.5, az: 3.2, bx: -1.12, bz: 3.2, len: 0.305, ang: 90, period: 3, phase: 0, rest: 0.3, look: 'portcullis' },
      { kind: 'swing', x: -1.4, z: 4.7, len: 0.85, ang: 90, amp: 45, period: 2.8, phase: 0, look: 'halberd' },
      { kind: 'slide', ax: 0.35, az: 4.4, bx: 1.05, bz: 4.4, r: 0.17, period: 2.2, phase: 0, look: 'bell' },
      { kind: 'gate', ax: 0.5, az: 2.6, bx: 1.12, bz: 2.6, len: 0.305, ang: 90, period: 2.6, phase: 1, rest: 0.3, look: 'portcullis' }] },
  /* 7: the looking glass: two halls, the same in every stone but the wrong way round, and what you press on this side opens on
     the other. Press, go through the glass, press again, come back, and the cup is where you started */
  { par: 6, crazy: true, sol: [[42,0.875,0],[201.5,0.925,0],[70,0.875,0],[50,0.5,0],[250,0.925,0],[13.07,0.57,0]], tee: [0.9, 0.5], cup: [1.6, 5.8], aim0: 20, shape: rect(-2, 0, 2, 6.2),
    inner: [[[0, 0], [0, 6.2]], [[0, 3.4], [0.7, 3.4]], [[1.3, 3.4], [2, 3.4]], [[-2, 3.4], [-1.3, 3.4]], [[-0.7, 3.4], [0, 3.4]], [[2, 4.5], [1.2, 4.5]]],
    keys: [{ x: 1.6, z: 2.2, r: 0.13 }, { x: -1.6, z: 2.2, r: 0.13 }],
    doors: [{ line: [[-1.3, 3.4], [-0.7, 3.4]], off: 0 }, { line: [[0.7, 3.4], [1.3, 3.4]], off: 1 }],
    tubes: [{ a: [0.4, 2.9], b: [-0.4, 5.7], dir: 180, keep: 0.3, add: 0.5 }, { a: [-0.4, 2.9], b: [0.4, 0.5], dir: 0, keep: 0.3, add: 0.5 }, { a: [-1.6, 5.7], b: [1.6, 0.5], dir: 0, keep: 0.3, add: 0.5 }],
    posts: [C27_GARG(1, 1.7), C27_GARG(-1, 1.7), C27_GARG(0.8, 5.0), C27_GARG(-1, 4.5)] },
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
  /* 9: the spilled potions: three rooms of the laboratory with bottles broken all over the floor. The brown one stops a ball dead, the
     pale one will not let it stop; the dry way winds between them to every door */
  { par: 4, sol: [[60,0.7,0],[51.5,0.97,0]], tee: [0.3, 0.5], cup: [-0.9, 7.7], aim0: 0, shape: rect(-1.8, 0, 1.8, 8.6),
    inner: [[[-1.8, 3.6], [-1.3, 3.6]], [[-0.85, 3.6], [1.8, 3.6]], [[-1.8, 6.2], [0.85, 6.2]], [[1.3, 6.2], [1.8, 6.2]]],
    zones: [C27_POOL('mud', -0.95, 2.3, 0.62), C27_POOL('ice', 0.75, 2.2, 0.8), C27_POOL('mud', 0.75, 4.85, 0.62), C27_POOL('ice', -0.75, 5.1, 0.7), C27_POOL('mud', 0.1, 7.3, 0.42), C27_POOL('ice', 1.05, 7.8, 0.5)],
    posts: [C27_GARG(-0.1, 1.6)] },
  /* 10: the revolving bookcases: two round rooms, each with a wall that turns in the middle of it, one each way. Go in behind it and
     out ahead of it, twice, and the way out is round the side and
     down the back stair */
  { par: 4, sol: [[204,0.875,1],[109.5,0.955,0]], tee: [0, 0.5], cup: [2.4, 2.6], aim0: 0,
    shape: [[-0.45, 0], [0.45, 0]].concat(C7_ARC(0, 2.6, 1, 153.3, 17.5, 12), C7_ARC(0, 5, 1, 162.5, 107.5, 5), [[1.3, 4.7], [1.3, 1.9], [2.9, 1.9], [2.9, 6.0], [1.3, 6.0], [1.3, 5.3]], C7_ARC(0, 5, 1, 72.5, -162.5, 20), C7_ARC(0, 2.6, 1, -17.5, -153.3, 12)),
    inner: [[[1.3, 4.2], [2.3, 4.2]]],
    posts: [C27_GARG(2.15, 3.4)],
    movers: [{ kind: 'spin', x: 0, z: 2.6, len: 0.78, w: 2.4, phase: 0, look: 'bookcase' }, { kind: 'spin', x: 0, z: 5, len: 0.78, w: -2.6, phase: 1, look: 'bookcase' }] },
  /* 11: the brave jump: the drawbridge is up and its lever is away in the side tower. Go and throw it, or run at the spring on the bank
     with everything you have and fly the moat; then the gatehouse */
  { par: 6, crazy: true, sol: [[120,1,0],[350,0.925,0],[210,0.675,0],[351.5,0.675,0],[-94.51,0.13,0]], tee: [-0.6, 0.5], cup: [-0.9, 8.6], aim0: 0,
    floors: [[[-1.6, 0], [1.6, 0], [1.6, 0.6], [2.8, 0.6], [2.8, 3.2], [2.1, 3.2], [2.1, 1.4], [1.6, 1.4], [1.6, 3.2], [-1.6, 3.2]], rect(-1.6, 4.6, 1.6, 9.2)], moat: [rect(-2.6, 3.26, 3.4, 4.54)],
    walls: [[[0.33, 3.2], [-0.2, 3.2]], [[-1.0, 3.2], [-1.6, 3.2], [-1.6, 0], [1.6, 0], [1.6, 0.6], [2.8, 0.6], [2.8, 3.2], [2.1, 3.2], [2.1, 1.4], [1.6, 1.4], [1.6, 3.2], [1.07, 3.2]],
      [[0.33, 4.6], [0.1, 4.6]], [[-1.3, 4.6], [-1.6, 4.6], [-1.6, 6.8], [-1.6, 9.2], [1.6, 9.2], [1.6, 6.8], [1.6, 4.6], [1.07, 4.6]], [[-1.6, 6.8], [0.2, 6.8]], [[0.8, 6.8], [1.6, 6.8]]],
    kicks: [{ x: -0.6, z: 2.85, r: 0.2, up: 3 }], keys: [{ x: 2.45, z: 2.8, r: 0.17 }], bridges: [{ poly: rect(0.33, 3.19, 1.07, 4.61), on: 0 }],
    posts: [C27_GARG(-0.2, 7.9)],
    movers: [{ kind: 'gate', ax: 0.5, az: 6.8, bx: -0.1, bz: 6.8, len: 0.3, ang: 90, period: 3, phase: 0, rest: 0.3, look: 'portcullis' }] },
  /* 12: the witches' dance: light the candle in the side chapel to be let in, and there is the fire with the cup in it, and a cauldron,
     a cat and a ghost going round and round it. Wait for the gap */
  { par: 3, crazy: true, sol: [[66,1,0],[2.96,0.57,0]], tee: [-1.0, 0.5], cup: [0, 6.2], aim0: 95,
    shape: [[-1.5, 0], [1.5, 0], [1.5, 1.5], [2.8, 1.5], [2.8, 2.3], [1.5, 2.3], [1.5, 3.2], [0.3, 3.2]].concat(C7_ARC(0, 6.2, 1.9, 170.9, -170.9, 26), [[-0.3, 3.2], [-1.5, 3.2]]),
    keys: [{ x: 2.5, z: 1.9, r: 0.13 }], doors: [{ line: [[-0.3, 3.2], [0.3, 3.2]], off: 0 }],
    posts: [C27_GARG(0, 2.0)],
    movers: [{ kind: 'orbit', x: 0, z: 6.2, rx: 0.6, r: 0.17, w: 1.9, phase: 0, look: 'cauldron' }, { kind: 'orbit', x: 0, z: 6.2, rx: 0.6, r: 0.17, w: 1.9, phase: 2.0944, look: 'cat' }, { kind: 'orbit', x: 0, z: 6.2, rx: 0.6, r: 0.17, w: 1.9, phase: 4.1888, look: 'ghost' }] },
  /* 13: the rampart green: a long dogleg green under the battlements, falling away to the right,
     with a saddle between two mounds at the turn */
  { par: 2, sol: [[12,1,0],[157.58,0.21,0]], tee: [1.0, 0.5], cup: [-1.9, 11.4], shape: [[0, 0], [2.2, 0], [2.2, 6.5], [0.5, 12.6], [-3.0, 12.6], [-3.0, 9.0], [0, 5.5]],
    tiers: [{ poly: [[0, 0], [2.2, 0], [2.2, 6.5], [0.5, 12.6], [-3.0, 12.6], [-3.0, 9.0], [0, 5.5]], h: 0.15, sx: 0.025 }],
    bumps: [{ x: 0.2, z: 7.6, r: 1.0, h: 0.15 }, { x: 1.8, z: 9.0, r: 1.0, h: 0.12 }, { x: 1.2, z: 3.0, r: 1.2, h: -0.08 }, { x: -1.0, z: 10.6, r: 1.1, h: 0.12 }] },
  /* 14: the oubliette board: a skee-ball rise with three pockets; the higher the pocket, the nearer
     its pipe drops the ball to the cup behind the wall */
  { par: 3, sol: [[24,0.875,0],[-12.28,0.195,0],[-101.16,0.11,0]], tee: [0, 0.5], cup: [0.7, 7.7], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 2.0], [1.3, 2.0], [1.3, 8.4], [-1.3, 8.4], [-1.3, 2.0], [-0.7, 2.0]],
    inner: [[[-1.3, 5.2], [1.3, 5.2]]],
    ramps: [{ x0: -1.3, z0: 2.0, x1: 1.3, z1: 5.2, axis: 'z', h0: 0, h1: 0.352 }],
    drains: [C27_POCKET(0, 3.0), C27_POCKET(0.75, 3.9), C27_POCKET(-0.6, 4.6)],
    bumps: [{ x: 0.1, z: 7.1, r: 0.6, h: 0.1 }],
    tubes: [{ a: [0, 3.0], b: [-0.95, 5.65], dir: 0, keep: 0, add: 0.7 }, { a: [0.75, 3.9], b: [0, 5.65], dir: 0, keep: 0, add: 0.9 },
      { a: [-0.6, 4.6], b: [0.7, 5.65], dir: 0, keep: 0, add: 1.05 }] },
  /* 15: the cannon battery: three guns on the rampart, each with its own charge. The near gun drops the ball
     short in the bailey, the far gun overshoots, and the middle one, behind the portcullis, lands it by the gate,
     which has a portcullis of its own */
  { par: 3, crazy: true, sol: [[0,1,0],[-171.3,0.145,0],[-112.32,0.02,0]], tee: [0, 0.5], cup: [1.2, 8.5], aim0: 0,
    floors: [rect(-1.5, 0, 1.5, 4.2), rect(-1.8, 4.35, 1.8, 9.4)],
    walls: [[[-1.5, 4.2], [-1.5, 3.3], [-1.5, 2.6], [-1.5, 0], [1.5, 0], [1.5, 2.6], [1.5, 3.3], [1.5, 4.2]], [[-1.5, 2.6], [1.5, 2.6]],
      [[-0.5, 2.6], [-0.5, 3.3], [-0.5, 4.2]], [[0.5, 2.6], [0.5, 3.3], [0.5, 4.2]], [[-1.8, 4.35], [-1.8, 9.4], [1.8, 9.4], [1.8, 4.35]],
      [[-1.8, 7.2], [-0.27, 7.2]], [[0.27, 7.2], [1.8, 7.2]], [[-0.45, 8.5], [0.45, 9.4]]],
    tiers: [{ poly: rect(-1.62, -0.12, 1.62, 3.3), h: 0.4 }],
    ramps: [{ x0: -1.62, z0: 3.3, x1: 1.62, z1: 4.32, axis: 'z', h0: 0.4, h1: 0.7 }],
    zones: [C27_MOAT(rect(-1.8, 4.35, 1.8, 5.0)), { surf: 'sand', poly: rect(-1.8, 5.9, -0.7, 7.2) }],
    posts: [C27_GARG(0.5, 2.15), C27_GARG(-0.5, 2.15), C27_GARG(1.36, 8.92)],
    tubes: [{ a: [1, 2.2], b: [1, 2.95], dir: 0, keep: 0, add: 2.9 }, { a: [0, 2.2], b: [0, 2.95], dir: 0, keep: 0, add: 3.3 }, { a: [-1, 2.2], b: [-1, 2.95], dir: 0, keep: 0, add: 4.4 }],
    movers: [{ kind: 'gate', ax: 0, az: 1.55, bx: -0.65, bz: 1.55, len: 0.42, ang: 90, period: 3.1, phase: -0.3, rest: 0.3, look: 'bookcase' },
      { kind: 'gate', ax: 0, az: 7.2, bx: 0.56, bz: 7.2, len: 0.27, ang: 90, period: 2.8, phase: 1, rest: 0.3, look: 'portcullis' }] },
  /* 16: the witches' cauldron: first you have to fall in. The spout drops you in the cellar with the key; back in the kitchen the
     door is open, and now you must creep round the rim and not fall in */
  { par: 5, sol: [[0,0.25,0],[17,0.75,0],[138.5,0.825,0],[301.5,0.97,0]], tee: [0, 0.5], cup: [1.45, 6.6], aim0: 0,
    shape: [[-3.5, 0], [1.9, 0], [1.9, 7.6], [-1.9, 7.6], [-1.9, 3.2], [-3.5, 3.2]],
    inner: [[[-1.9, 0], [-1.9, 0.3]], [[-1.9, 0.9], [-1.9, 3.2]], [[-1.9, 5.2], [-0.35, 5.2]], [[0.35, 5.2], [1.9, 5.2]]],
    drains: [{ x: 0, z: 2.95, r: 1.4, depth: 0.31, flat: 0.13 }],
    tubes: [{ a: [0, 2.95], b: [-3.1, 0.5], dir: 0, keep: 0, add: 0.9 }],
    keys: [{ x: -2.4, z: 2.6, r: 0.13 }], doors: [{ line: [[-1.9, 0.3], [-1.9, 0.9]], off: 0 }, { line: [[-0.35, 5.2], [0.35, 5.2]], off: 0 }],
    posts: [C27_GARG(0.75, 6.0)] },
  /* 17: the moat-side green: the longest lag in the castle, a swale running across it on the
     diagonal, a back tier and a mound guarding the left of the cup */
  { par: 2, sol: [[349.5,1,0]], tee: [0, 0.5], cup: [-0.9, 13.6], shape: rect(-2.0, 0, 2.0, 14.6),
    ramps: [{ x0: -2.0, z0: 9.6, x1: 2.0, z1: 10.6, axis: 'z', h0: 0, h1: 0.16 }],
    tiers: [{ poly: rect(-2.0, 10.6, 2.0, 14.6), h: 0.16 }],
    bumps: [{ x: 1.2, z: 3.6, r: 1.2, h: -0.08 }, { x: 0, z: 5.6, r: 1.2, h: -0.08 }, { x: -1.2, z: 7.6, r: 1.2, h: -0.08 },
      { x: -1.7, z: 12.4, r: 1.1, h: 0.2 }, { x: 1.4, z: 12.0, r: 1.2, h: 0.08 }] },
  /* 18: the throne room: down with the drawbridge, past the knights in the great hall, a candle in one chapel to open the throne room
     and one in the other to lay the old king's ghost, up the stair under the last portcullis to his feet; and in the corner behind you
     a crack in the wall that hears only a soft knock */
  { par: 6, crazy: true, sol: [[294,0.925,0],[13,0.75,0],[210,0.425,0],[40,0.635,0]], tee: [-0.8, 0.5], cup: [0, 11.0], aim0: 45,
    floors: [rect(-1.4, 0, 1.4, 2.6), [[-2.8, 3.4], [2.8, 3.4], [2.8, 5.6], [3.7, 5.6], [3.7, 6.4], [2.8, 6.4], [2.8, 7.0], [0.5, 7.0], [0.5, 8.6], [2.0, 8.6], [2.0, 12.2], [-2.0, 12.2], [-2.0, 8.6], [-0.5, 8.6], [-0.5, 7.0], [-2.8, 7.0], [-2.8, 6.4], [-3.7, 6.4], [-3.7, 5.6], [-2.8, 5.6]]], moat: [rect(-3.4, 2.66, 3.4, 3.34)],
    walls: [[[-0.3, 2.6], [-1.4, 2.6], [-1.4, 0], [1.4, 0], [1.4, 2.6], [0.3, 2.6]],
      [[0.3, 3.4], [2.8, 3.4], [2.8, 5.6], [3.7, 5.6], [3.7, 6.4], [2.8, 6.4], [2.8, 7.0], [0.5, 7.0], [0.5, 8.6], [2.0, 8.6], [2.0, 12.2], [-2.0, 12.2], [-2.0, 8.6], [-0.5, 8.6], [-0.5, 7.0], [-2.8, 7.0], [-2.8, 6.4], [-3.7, 6.4], [-3.7, 5.6], [-2.8, 5.6], [-2.8, 3.4], [-0.3, 3.4]]],
    ramps: [{ x0: -0.62, z0: 7.2, x1: 0.62, z1: 8.4, axis: 'z', h0: 0, h1: 0.3 }], tiers: [{ poly: rect(-2.12, 8.4, 2.12, 12.32), h: 0.3 }],
    keys: [{ x: 0.9, z: 2.0, r: 0.13 }, { x: 3.3, z: 6.0, r: 0.13 }, { x: -3.3, z: 6.0, r: 0.13 }],
    bridges: [{ poly: rect(-0.3, 2.59, 0.3, 3.41), on: 0 }], doors: [{ line: [[-0.5, 7.0], [0.5, 7.0]], off: 1 }], wells: [{ x: 0, z: 10.0, r: 1.0, a: -2.2, off: 2 }],
    tubes: [{ a: [-2.4, 3.8], b: [2.4, 3.8], dir: 0, keep: 0.3, add: 0.5, outs: [{ under: 0.6, b: [-1.65, 9.0], dir: 0 }] }],
    posts: [...[[1.4, 4.2], [-1.4, 4.2], [1.4, 6.2], [-1.4, 6.2]].map(([x, z]) => ({ x, z, r: 0.18, top: 0.45, look: 'pillar' })), { x: 0, z: 11.65, r: 0.3, top: 0.6, look: 'throne' }],
    movers: [{ kind: 'slide', ax: -0.9, az: 4.7, bx: 0.9, bz: 4.7, r: 0.17, period: 2.6, phase: 0, rest: 0.3, look: 'knight' }, { kind: 'slide', ax: 0.9, az: 5.7, bx: -0.9, bz: 5.7, r: 0.17, period: 2.9, phase: 0, rest: 0.3, look: 'rook' }] },
] });
