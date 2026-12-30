/* course 12, desert canyon deep: the world 2 canyon, more intricate. Mesas stacked in tiers, mine-shaft
   tubes, switchback ramps, a geyser, a great kiva, dust devils, flash floods and tumbleweeds.
   Each hole's `sol` is printed by `PUTTX_ONLY=12 node scripts/solve.cjs --hole 12-K`. */
const C12_CACTUS = (x, z, r = 0.09) => ({ x, z, r, top: 0.34, look: 'cactus' });
const C12_ROCK = (x, z, r = 0.14) => ({ x, z, r, top: 0.2, look: 'rock' });
const C12_PEG = (x, z) => ({ x, z, r: 0.08, top: 0.3, look: 'cactus' });
registerWorld(12, { holes: [
  /* 1. two ramps up the mesa: the wide one on the right, the narrow one on the left */
  { par: 2, sol: [[23,1,0]], tee: [0, 0.5], cup: [-0.3, 5.6], shape: rect(-1, 0, 1, 6.5),
    ramps: [{ x0: 0.45, z0: 2.5, x1: 1, z1: 3.5, axis: 'z', h0: 0, h1: 0.3 }, { x0: -1, z0: 2.5, x1: -0.45, z1: 3.5, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-1.1, 3.5, 1.1, 6.6), h: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(0.2, 4.9, 1, 6.0) }],
    posts: [C12_CACTUS(-0.3, 4.6), C12_ROCK(0, 1.6)] },
  /* 2. pick a shaft: up the ramp to three mine shafts, each in its own dished hollow. The middle one drops the ball
     on the green below the cup, the left one in the sand, and the right one up on the high side, where it can trickle in */
  { par: 2, sol: [[334,0.96,0]], tee: [0, 0.5], cup: [-0.35, 7.2], aim0: 0,
    shape: rect(-1.3, 0, 1.3, 8.2),
    inner: [[[-1.3, 4.6], [1.3, 4.6]]],
    ramps: [{ x0: -1.4, z0: 1.8, x1: 1.4, z1: 2.8, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-1.4, 2.8, 1.4, 4.6), h: 0.3 }, { poly: rect(-1.4, 4.6, 1.4, 8.3), h: 0.04, sx: -0.03 }],
    bumps: [{ x: 0, z: 4.0, r: 0.43, h: -0.11 }, { x: 0.86, z: 4.0, r: 0.43, h: -0.11 }, { x: -0.86, z: 4.0, r: 0.43, h: -0.11 }],
    tubes: [{ a: [0, 4.0], b: [0, 5.1], dir: 0, keep: 0.5, add: 0.45 }, { a: [0.86, 4.0], b: [0.95, 5.1], dir: 0, keep: 0.4, add: 0.8 },
      { a: [-0.86, 4.0], b: [-0.95, 5.1], dir: 0, keep: 0.4, add: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(0.6, 5.9, 1.3, 7.0) }],
    posts: [C12_CACTUS(0.9, 7.7), C12_ROCK(0.35, 6.1, 0.13)] },
  /* 3. the geyser: putt up the cone into the crater and the vent spouts the ball out on the mesa. Too soft and the cone
     sheds it. The ramp on the right is the plain way up, but it comes out behind the wall, in the sand */
  { par: 3, sol: [[344,1,0],[0,0.2,0]], tee: [0, 0.5], cup: [0.3, 7.75], aim0: 0, shape: rect(-1.7, 0, 1.7, 8.4),
    inner: [[[-0.9, 4.1], [-0.9, 5.34]], [[-0.9, 6.75], [-0.9, 5.4], [1.7, 5.4]]],
    tiers: [{ poly: rect(-1.8, 5.4, 1.8, 8.5), h: 0.3 }],
    ramps: [{ x0: -1.8, z0: 4.2, x1: -0.9, z1: 5.4, axis: 'z', h0: 0, h1: 0.3 }],
    bumps: [{ x: 0.2, z: 3.3, r: 0.8, h: 0.42 }, { x: 0.3, z: 7.75, r: 0.45, h: -0.05 }],
    drains: [{ x: 0.2, z: 3.3, r: 0.3, depth: 0.08, flat: 0.14 }],
    tubes: [{ a: [0.2, 3.3], b: [1.2, 5.9], dir: 0, keep: 0, add: 1 }],
    zones: [{ surf: 'sand', poly: rect(0.7, 4.3, 1.7, 5.4) }, { surf: 'sand', poly: rect(-1.7, 7.85, -0.7, 8.4) }],
    posts: [C12_CACTUS(-0.45, 7.05), C12_CACTUS(0.6, 7.05), C12_ROCK(-1.2, 2.6, 0.12)] },
  /* 4. long green: the dry wash, a twelve metre green that bends left round a long low ridge. The whole wash
     leans left and climbs gently; a swale guards the front of the cup shelf */
  { par: 3, sol: [[2,0.87,0]], tee: [0, 0.5], cup: [2.6, 10.4], aim0: 10,
    shape: [[-1.3, 0], [1.3, 0], [1.6, 6], [3.8, 8.5], [3.8, 11.5], [0.2, 11.5], [-1.6, 7]],
    tiers: [{ poly: rect(-1.7, -0.1, 3.9, 11.6), h: 0.08, sz: 0.012, sx: -0.015 }],
    bumps: [{ x: 0.3, z: 5.8, r: 1.6, h: 0.15 }, { x: 2.3, z: 8.5, r: 1.1, h: -0.08 }, { x: -0.6, z: 2.6, r: 1.2, h: 0.07 }],
    zones: [{ surf: 'sand', poly: [[0.2, 11.5], [-1.0, 8.6], [-0.2, 9.2], [0.9, 11.5]] }],
    posts: [C12_CACTUS(-1.1, 6.2), C12_ROCK(3.4, 11.1, 0.12)] },
  /* 5. slickrock slide: off the tee mesa down a fast chute, across the canyon floor past a tumbleweed, up to the green */
  { par: 3, sol: [[-0.75,0.99,0]], tee: [0, 0.5], cup: [0.45, 8.2], shape: rect(-0.9, 0, 0.9, 9),
    ramps: [{ x0: -0.9, z0: 2, x1: 0.9, z1: 3.5, axis: 'z', h0: 0.4, h1: 0 }, { x0: -0.9, z0: 6, x1: 0.2, z1: 6.8, axis: 'z', h0: 0, h1: 0.2 }],
    tiers: [{ poly: rect(-1, -0.1, 1, 2), h: 0.4 }, { poly: rect(-1, 6.8, 1, 9.1), h: 0.2 }],
    zones: [{ surf: 'fast', poly: rect(-0.9, 2, 0.9, 3.5) }, { surf: 'sand', poly: rect(0.3, 3.7, 0.9, 4.3) }],
    movers: [{ kind: 'slide', ax: -0.5, az: 4.9, bx: 0.5, bz: 4.9, r: 0.17, period: 2.2, phase: 0, look: 'sandstone' }],
    posts: [C12_CACTUS(-0.2, 7.7), C12_ROCK(0.55, 6.2, 0.13)] },
  /* 6. switchback: up the lane, round the ramp at the top, back down the leaning mesa, or dive into the shaft */
  { par: 3, sol: [[2,0.92,0]], tee: [0, 0.5], cup: [-2.6, 1.8], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 7.6], [-3.4, 7.6], [-3.4, 1], [-1.8, 1], [-1.8, 6], [-0.8, 6]],
    ramps: [{ x0: -1.8, z0: 6, x1: -0.8, z1: 7.6, axis: 'x', h0: 0.3, h1: 0 }],
    tiers: [{ poly: rect(-3.5, 0.9, -1.8, 7.7), h: 0.164, sz: 0.02 }],
    bumps: [{ x: -0.2, z: 3.0, r: 0.45, h: 0.2 }],
    tubes: [{ a: [0.3, 4.6], b: [-2.6, 5.2], dir: 180, keep: 0.5, add: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(-2.4, 2.3, -1.8, 2.9) }],
    movers: [{ kind: 'slide', ax: -2.2, az: 3.6, bx: -3, bz: 3.6, r: 0.17, period: 2.4, phase: 0, look: 'weed' }],
    posts: [C12_CACTUS(0.45, 5.6), C12_CACTUS(-3.0, 6.0)] },
  /* 7. flash flood: fly the kicker over the river or cross the plank on the left, then up to the mesa green */
  { par: 3, sol: [[0,1,0],[23.75,0.92,0]], tee: [0, 0.5], cup: [0.7, 8.7], shape: rect(-1.6, 0, 1.6, 9.5),
    ramps: [{ x0: -0.45, z0: 2.4, x1: 0.45, z1: 3.4, axis: 'z', h0: 0, h1: 0.22 }, { x0: -1.6, z0: 6.6, x1: 0, z1: 7.4, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.7, 7.4, 1.7, 9.6), h: 0.25 }],
    zones: [{ surf: 'fast', poly: rect(-0.45, 2.4, 0.45, 3.4) }, { surf: 'water', poly: rect(-1.6, 3.5, 0.85, 4.3) }, { surf: 'water', poly: rect(1.35, 3.5, 1.6, 4.3) },
      { surf: 'fast', poly: rect(0.85, 3.4, 1.35, 4.4) }, { surf: 'sand', poly: rect(-1.6, 8.9, -0.6, 9.5) }],
    bumps: [{ x: 0.1, z: 5.6, r: 0.45, h: 0.2 }],
    posts: [C12_CACTUS(-1.1, 2.0), C12_CACTUS(0.1, 8.9)] },
  /* 8. the mine whim: the hoist's four spokes turn across the mouth of the ore chute. Time the putt between the
     spokes and ride the chute down to the green, or skip the whim and drop off the open right end into the sand */
  { par: 3, sol: [[56,0.96,0]], tee: [0, 0.5], cup: [0.55, 7.0], aim0: 0,
    shape: rect(-1.2, 0, 1.2, 8),
    inner: [[[-0.7, 3.75], [-0.3, 3.75]], [[0.3, 3.75], [1.2, 3.75]]],
    ramps: [{ x0: -0.3, z0: 3.75, x1: 0.3, z1: 4.95, axis: 'z', h0: 0.3, h1: 0.035 }],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 3.75), h: 0.3 }, { poly: rect(-1.3, 3.75, 1.3, 8.1), h: 0.035, sx: -0.025 }],
    zones: [{ surf: 'fast', poly: rect(-0.3, 3.75, 0.3, 4.95) }, { surf: 'sand', poly: rect(-1.2, 3.75, -0.5, 6.6) }],
    movers: [{ kind: 'spin', x: 0.33, z: 2.85, len: 0.7, blades: 2, w: 1.3, phase: 0, look: 'whim' }],
    posts: [C12_CACTUS(-0.85, 7.3), C12_ROCK(0.9, 5.4, 0.13)] },
  /* 9. the mine railway: off the top deck down the fast chute, banked off two corner boards, down the rail,
     into the shaft, and spat out sideways at a fixed pace into the big coin-funnel drain that spirals it
     round and round into the cup. A firm straight putt rides it all the way in. */
  { par: 3, auto: true, sol: [[0, 0.8, 0]], tee: [0, 0.5], cup: [0.6, 6.35], aim0: 0,
    shape: [[-0.4, 0], [0.4, 0], [0.4, 3.5], [3.4, 3.5], [3.4, 8.4], [-1.4, 8.4], [-1.4, 4.3], [-0.4, 4.3], [-0.4, 3.5], [-0.4, 3.0]],
    inner: [[[-0.4, 3.5], [0.4, 4.3]], [[2.6, 3.5], [3.4, 4.3]], [[-0.4, 4.3], [2.6, 4.3], [2.6, 8.4]],
      [[2.6, 7.4], [2.8, 7.85]], [[3.4, 7.4], [3.2, 7.85]]],
    ramps: [{ x0: -0.5, z0: 2, x1: 0.5, z1: 3.3, axis: 'z', h0: 0.9, h1: 0.7 }, { x0: 0.4, z0: 3.4, x1: 2.6, z1: 4.4, axis: 'x', h0: 0.64, h1: 0.42 },
      { x0: 2.5, z0: 4.4, x1: 3.5, z1: 7.75, axis: 'z', h0: 0.39, h1: 0.06 }],
    tiers: [{ poly: rect(-1.5, 4.1, 2.6, 8.5), h: 0.3 }, { poly: rect(-0.5, -0.1, 0.5, 2), h: 0.9 }, { poly: rect(-0.5, 3.3, 0.5, 4.4), h: 0.68, sx: -0.1 },
      { poly: rect(2.5, 3.4, 3.5, 4.4), h: 0.654, sz: -0.06 }, { poly: rect(2.5, 7.75, 3.5, 8.5), h: 0.06 }],
    drains: [{ x: 0.6, z: 6.35, r: 1.5, depth: 0.3 }],
    tubes: [{ a: [3.0, 8.0], b: [2.05, 5.6], dir: 340, keep: 0, add: 1.4 }],
    zones: [{ surf: 'fast', poly: rect(-0.4, 2, 0.4, 3.3) }],
    posts: [C12_CACTUS(-0.9, 4.9), C12_ROCK(1.7, 7.9, 0.13)] },
  /* 10. the ore conveyor: roll the ball onto the belt and it is carried up the mesa face and tipped out on top,
     where the mesa top leans hard left, away from the cup. Fall off the belt into the sand wash, or take the steep ramp on the left */
  { par: 3, sol: [[20,1,0],[90,0.76,0]], tee: [0, 0.5], cup: [-0.75, 7.6],
    shape: rect(-1.4, 0, 1.4, 8.6),
    ramps: [{ x0: -0.3, z0: 2.5, x1: 0.3, z1: 5.5, axis: 'z', h0: 0, h1: 0.35 }, { x0: 0.8, z0: 3.9, x1: 1.4, z1: 5.5, axis: 'z', h0: 0, h1: 0.28 }],
    tiers: [{ poly: rect(-1.5, 5.5, 1.5, 8.7), h: 0.35, sx: -0.06 }],
    zones: [{ push: [0, 2.5], poly: rect(-0.3, 2.5, 0.3, 5.5) }, { surf: 'sand', poly: rect(-1.4, 3.2, -0.3, 5.5) }, { surf: 'sand', poly: rect(0.5, 7.9, 1.4, 8.6) }],
    posts: [C12_CACTUS(0.55, 4.6), C12_ROCK(-0.9, 2.4, 0.13), C12_CACTUS(1.0, 6.3)] },
  /* 11. long green: the punch bowl. A long rising front tier with a ridge on the left, a broad step up, and the
     cup in a wide shallow bowl on the back tier: too soft stays on the rim, too firm climbs the far side */
  { par: 3, sol: [[0,0.95,0]], tee: [0, 0.5], cup: [-0.7, 10.8],
    shape: [[-1.2, 0], [1.2, 0], [1.9, 3], [1.9, 12.4], [-1.9, 12.4], [-1.9, 3]],
    ramps: [{ x0: -2, z0: 6.5, x1: 2, z1: 7.5, axis: 'z', h0: 0.0975, h1: 0.25 }],
    tiers: [{ poly: rect(-2, -0.1, 2, 6.5), h: 0, sz: 0.015 }, { poly: rect(-2, 7.5, 2, 12.5), h: 0.25 }],
    bumps: [{ x: 1.0, z: 4.0, r: 1.4, h: 0.12 }, { x: -0.7, z: 10.8, r: 1.6, h: -0.12 }, { x: -1.0, z: 2.0, r: 1.0, h: -0.06 }],
    zones: [{ surf: 'sand', poly: rect(1.0, 11.6, 1.9, 12.4) }],
    posts: [C12_CACTUS(1.5, 8.2), C12_ROCK(-1.5, 5.6, 0.12)] },
  /* 12. the rockslide: tip the ball off the high mesa and it tumbles down the scree through a field of cactus
     pegs into the wash at the bottom, where the cup sits in the middle and a sand trap waits at each end */
  { par: 3, crazy: true, sol: [[0,0.8,0]], tee: [0, 0.5], cup: [0, 5.8],
    shape: [[-1.4, 0], [1.4, 0], [1.4, 3.2], [1.4, 6.3], [-1.4, 6.3], [-1.4, 3.2]],
    ramps: [{ x0: -1.5, z0: 1.5, x1: 1.5, z1: 5.0, axis: 'z', h0: 0.6, h1: 0.04 }],
    tiers: [{ poly: rect(-1.5, -0.1, 1.5, 1.5), h: 0.6 }, { poly: rect(-1.5, 5.0, 1.5, 6.4), h: 0.04 }],
    zones: [{ surf: 'sand', poly: rect(-1.4, 5.0, -0.85, 6.3) }, { surf: 'sand', poly: rect(0.85, 5.0, 1.4, 6.3) }],
    posts: [C12_PEG(-0.95, 2.4), C12_PEG(-0.25, 2.4), C12_PEG(0.45, 2.4), C12_PEG(1.15, 2.4), C12_PEG(-0.6, 3.1), C12_PEG(0.1, 3.1), C12_PEG(0.8, 3.1),
      C12_PEG(-0.95, 3.8), C12_PEG(-0.25, 3.8), C12_PEG(0.45, 3.8), C12_PEG(1.15, 3.8), C12_ROCK(0, 5.3, 0.13)] },
  /* 13. the dust devil: a whirlwind spins in the canyon mouth, then up the ramp to the mesa green */
  { par: 3, crazy: true, sol: [[26.75,0.96,0]], tee: [0, 0.5], cup: [-0.5, 7.4], shape: rect(-1.4, 0, 1.4, 8.4),
    ramps: [{ x0: -0.2, z0: 5.6, x1: 1.4, z1: 6.4, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.5, 6.4, 1.5, 8.5), h: 0.25 }],
    zones: [{ push: [1.6, 0], poly: [[-0.9, 4.6], [0.9, 4.6], [0, 3.7]] }, { push: [0, -1.6], poly: [[0.9, 4.6], [0.9, 2.8], [0, 3.7]] },
      { push: [-1.6, 0], poly: [[0.9, 2.8], [-0.9, 2.8], [0, 3.7]] }, { push: [0, 1.6], poly: [[-0.9, 2.8], [-0.9, 4.6], [0, 3.7]] },
      { surf: 'sand', poly: rect(-1.4, 5.4, -0.6, 6.4) }],
    posts: [C12_CACTUS(1.1, 1.8), C12_CACTUS(-1.1, 2.0), C12_CACTUS(0.2, 7.5), C12_ROCK(-1.0, 8.0, 0.12)] },
  /* 14. the gap jumps: kick over the first canyon to the island, then the second kicker or the shaft to the green;
     the cautious walk the left ledge */
  { par: 4, crazy: true, sol: [[4,0.96,0.5]], tee: [0, 0.5], cup: [0.6, 9.0],
    floors: [[[-0.8, 0], [1.4, 0], [1.4, 4.1], [0.9, 4.1], [0.9, 3.0], [-0.8, 3.0]], rect(-1.2, 3.9, 1.4, 6.4), rect(-1.2, 7.1, 1.4, 9.8)],
    walls: [[[-0.8, 3.0], [-0.8, 0], [1.4, 0], [1.4, 6.4]], [[0.9, 1.4], [0.9, 2.1]], [[-1.2, 3.9], [-1.2, 6.4]], [[-1.2, 7.1], [-1.2, 9.8], [1.4, 9.8], [1.4, 7.1]]],
    ramps: [{ x0: -0.35, z0: 2.2, x1: 0.35, z1: 3.0, axis: 'z', h0: 0, h1: 0.2 }, { x0: 0.2, z0: 5.6, x1: 0.8, z1: 6.4, axis: 'z', h0: 0, h1: 0.2 }],
    tubes: [{ a: [-0.6, 5.8], b: [-0.6, 7.6], dir: 10, keep: 0.5, add: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(-1.2, 9.2, -0.3, 9.8) }],
    movers: [{ kind: 'slide', ax: -0.7, az: 4.6, bx: 0.9, bz: 4.6, r: 0.15, period: 3.1, phase: 0, rest: 0.3, look: 'minecart' }],
    posts: [C12_CACTUS(-0.2, 8.6), C12_CACTUS(1.1, 8.2)] },
  /* 15. long green: the saddle. A wide fan of felt falling gently away, a swale in the middle, and the cup
     on the saddle between two big low dunes at the back */
  { par: 3, sol: [[-1.75,0.99,0]], tee: [0, 0.5], cup: [0, 9.6],
    shape: [[-1.2, 0], [1.2, 0], [2.6, 4], [2.6, 12], [-2.6, 12], [-2.6, 4]],
    tiers: [{ poly: rect(-2.7, -0.1, 2.7, 12.1), h: 0.12, sz: -0.008 }],
    bumps: [{ x: -1.4, z: 9.5, r: 1.3, h: 0.18 }, { x: 1.4, z: 9.5, r: 1.3, h: 0.18 }, { x: 0.5, z: 5.0, r: 1.8, h: -0.1 }],
    zones: [{ surf: 'sand', poly: rect(-2.6, 11.3, -1.4, 12) }],
    posts: [C12_CACTUS(-2.1, 4.6), C12_CACTUS(2.2, 11.5)] },
  /* 16. the switchback climb: three lanes, two ramps, each shelf higher than the last */
  { par: 4, crazy: true, sol: [[4,1,1],[192,0.92,0],[0,0.6,0]], tee: [0, 0.5], cup: [2.0, 6.4], aim0: 0,
    shape: rect(-0.5, 0, 2.5, 7.2),
    inner: [[[0.5, 0], [0.5, 6]], [[1.5, 1.2], [1.5, 7.2]]],
    ramps: [{ x0: -0.6, z0: 4.8, x1: 0.5, z1: 6, axis: 'z', h0: 0, h1: 0.14 }, { x0: 0.5, z0: 2.4, x1: 1.5, z1: 3.6, axis: 'z', h0: 0.28, h1: 0.14 },
      { x0: 1.5, z0: 1.2, x1: 2.6, z1: 2.4, axis: 'z', h0: 0.28, h1: 0.42 }],
    tiers: [{ poly: rect(-0.6, 6, 1.5, 7.3), h: 0.14 }, { poly: rect(0.5, 3.6, 1.5, 6), h: 0.14 }, { poly: rect(0.5, -0.1, 2.6, 1.2), h: 0.28 },
      { poly: rect(0.5, 1.2, 1.5, 2.4), h: 0.28 }, { poly: rect(1.5, 2.4, 2.6, 7.3), h: 0.42 }],
    zones: [{ surf: 'sand', poly: rect(0.5, 6.6, 1.0, 7.2) }],
    movers: [{ kind: 'pop', x: 0, z: 2.8, r: 0.12, period: 2.6, phase: 0, look: 'rattler' }, { kind: 'slide', ax: 1, az: 4.4, bx: 1, bz: 5.4, r: 0.12, period: 2.2, phase: 0.8, look: 'armadillo' }],
    posts: [C12_CACTUS(2.2, 4.2), C12_CACTUS(1.75, 5.2)] },
  /* 17. the rope bridges: three planks over the gorge. The thinnest one runs straight at the ramp up the mesa; the middling
     one on the left ends in a blind yard, the broad one on the right goes round by the side ramp. The cup is behind the spur */
  { par: 3, sol: [[0,0.92,0],[22,0.88,0]], crazy: true, tee: [0, 0.5], cup: [1.5, 8.75], aim0: 0,
    floors: [rect(-1.5, 0, 1.2, 2.2), rect(-0.11, 2.15, 0.11, 4.05), rect(0.65, 2.15, 1.05, 4.05), rect(-1.4, 2.15, -0.75, 4.05), rect(-2.4, 4, 2.4, 9.4)],
    walls: [[[1.2, 2.2], [1.2, 0], [-1.5, 0], [-1.5, 2.2]], [[-2.4, 4], [-2.4, 9.4], [2.4, 9.4], [2.4, 4]],
      [[-0.55, 4.1], [-0.55, 5.9]], [[0.55, 4.1], [0.55, 6.4], [2.4, 6.4]], [[-1.7, 7.1], [-0.3, 7.1]], [[0.3, 7.1], [2.4, 7.1]], [[0.75, 8.1], [2.4, 8.1]]],
    ramps: [{ x0: -0.3, z0: 5.9, x1: 0.3, z1: 7.1, axis: 'z', h0: 0, h1: 0.3 }, { x0: -2.5, z0: 5.9, x1: -1.7, z1: 7.1, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-2.5, 7.1, 2.5, 9.5), h: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(1.3, 5.6, 2.4, 6.4) }],
    posts: [C12_CACTUS(0.35, 8.9), C12_CACTUS(-1.2, 8.7)] },
  /* 18. the great kiva (4 parts). Through the sliding stone door, off the high deck and into the plaza, where the kiva spins
     the ball down to a shaft under the wall: it comes out just short of the ford. Miss it and it is the long stair on the
     right. Then over the flash flood by the ford to the cup */
  { par: 4, sol: [[0,0.72,0],[214,0.84,0]], crazy: true, tee: [0.36, 0.5], cup: [-1, 10.45], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 2.6], [2, 2.6], [2, 11.4], [-2, 11.4], [-2, 2.6], [-0.8, 2.6]],
    inner: [[[-0.8, 2.6], [0.12, 2.6]], [[0.6, 2.6], [0.8, 2.6]], [[-1.2, 6.4], [2, 6.4]]],
    tiers: [{ poly: rect(-0.9, -0.1, 0.9, 2.6), h: 0.45 }, { poly: rect(-2.1, 2.6, 2.1, 6.4), h: 0.3 }],
    ramps: [{ x0: -2.1, z0: 6.4, x1: -1.2, z1: 7.6, axis: 'z', h0: 0.3, h1: 0 }],
    drains: [{ x: -0.45, z: 4.6, r: 1.1, depth: 0.25, flat: 0.14 }],
    tubes: [{ a: [-0.45, 4.6], b: [1.2, 7.4], dir: 270, keep: 0, add: 1.15 }],
    movers: [{ kind: 'gate', ax: -0.3, az: 2.4, bx: 0.36, bz: 2.4, len: 0.27, ang: 90, period: 3.5, phase: 0, rest: 0.35, look: 'corral' }],
    zones: [{ surf: 'water', poly: rect(-0.78, 8.2, 2, 8.9) }, { surf: 'water', poly: rect(-2, 8.2, -1.44, 8.9) }, { surf: 'fast', poly: rect(-1.44, 8.1, -0.78, 9) }, { surf: 'sand', poly: rect(-2, 10.8, -1.5, 11.4) }],
    posts: [C12_CACTUS(1.3, 3.8), C12_CACTUS(0.3, 10.7), C12_ROCK(-1.15, 9.55, 0.14)] },
] });
