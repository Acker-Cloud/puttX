/* course 2, desert canyon: mesas joined by ramps, canyon drop-offs onto lower greens, sand traps,
   tilted canyon floors to read, tumbleweeds rolling across the lanes and cactus posts.
   Each hole's `sol` is printed by `PUTTX_ONLY=2 node scripts/solve.cjs --hole 2-K`. */
const C2_CACTUS = (x, z, r = 0.09) => ({ x, z, r, top: 0.34, look: 'cactus' });
const C2_ROCK = (x, z, r = 0.14) => ({ x, z, r, top: 0.2, look: 'rock' });
registerWorld(2, { holes: [
  /* 1. up the first ramp onto a mesa, a cactus and a sand trap guard the cup */
  { par: 2, sol: [[19.25,1,0]], tee: [0, 0.5], cup: [-0.4, 5.6], shape: rect(-0.8, 0, 0.8, 6.4),
    ramps: [{ x0: -0.8, z0: 2.2, x1: 0.8, z1: 3.2, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.9, 3.2, 0.9, 6.5), h: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(0.1, 4.7, 0.8, 5.9) }],
    posts: [C2_CACTUS(-0.27, 4.5)] },
  /* 2. the half-pipe: the canyon floor is a gully with a bank up each side, and the cup is on a shelf over the left bank.
     Carve up the bank with the right pace, or lay up along the gully first. The shelf on the right is all sand */
  { par: 3, sol: [[326,0.6,0],[70,0.76,0]], tee: [0, 0.5], cup: [1.75, 6.3], aim0: 0,
    shape: [[-1.2, 0], [1.2, 0], [1.2, 5.25], [2.2, 5.25], [2.2, 6.8], [1.2, 6.8], [1.2, 7.4], [-1.2, 7.4], [-1.2, 4.2], [-2, 4.2], [-2, 2.6], [-1.2, 2.6]],
    tiers: [{ poly: rect(1.2, 5.15, 2.3, 6.9), h: 0.3 }, { poly: rect(-2.1, 2.5, -1.2, 4.3), h: 0.3 }],
    ramps: [{ x0: 0.3, z0: -0.1, x1: 1.2, z1: 7.5, axis: 'x', h0: 0, h1: 0.3 }, { x0: -1.2, z0: -0.1, x1: -0.3, z1: 7.5, axis: 'x', h0: 0.3, h1: 0 }],
    zones: [{ surf: 'sand', poly: rect(1.2, 5.25, 2.2, 5.6) }, { surf: 'sand', poly: rect(-2, 2.6, -1.2, 4.2) }],
    posts: [C2_CACTUS(0, 4.2), C2_ROCK(0.1, 2.6, 0.12), C2_CACTUS(1.38, 6.1, 0.11)] },
  /* 3. long green: the canyon fairway, eleven metres of rolling felt. A low swell on the left, a swale on the
     right, a broad step up to the back tier that falls away from you; the cup sits on the high left of the back tier */
  { par: 3, sol: [[336,0.96,0]], tee: [0, 0.5], cup: [-0.9, 10.2],
    shape: [[-1.4, 0], [1.4, 0], [1.9, 2.5], [1.9, 11.5], [-1.9, 11.5], [-1.9, 2.5]],
    ramps: [{ x0: -2, z0: 6, x1: 2, z1: 7.2, axis: 'z', h0: 0.072, h1: 0.2 }],
    tiers: [{ poly: rect(-2, -0.1, 2, 6), h: 0, sz: 0.012 }, { poly: rect(-2, 7.2, 2, 11.6), h: 0.308, sz: -0.015 }],
    bumps: [{ x: -1.1, z: 3.2, r: 1.3, h: 0.1 }, { x: 0.9, z: 4.6, r: 1.5, h: -0.08 }, { x: 0.8, z: 9.0, r: 1.3, h: 0.12 }],
    zones: [{ surf: 'sand', poly: rect(0.9, 10.7, 1.9, 11.5) }],
    posts: [C2_CACTUS(-1.2, 1.4), C2_ROCK(-1.55, 6.6, 0.13)] },
  /* 4. ricochet alley: the cup is round the corner, out of sight, and a bank board crosses the corner. Putt firm
     and straight at the board and it turns the ball up the rising alley to the cup; the sand waits for a basher */
  { par: 2, sol: [[358,1,0]], tee: [0, 0.5], cup: [3.4, 3.4], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 2.8], [4.2, 2.8], [4.2, 4.0], [0.7, 4.0], [-0.7, 3.0]],
    tiers: [{ poly: rect(0.7, 2.7, 4.3, 4.1), h: -0.021, sx: 0.03 }],
    bumps: [{ x: 2.2, z: 2.7, r: 0.8, h: 0.1 }],
    zones: [{ surf: 'sand', poly: rect(3.75, 2.8, 4.2, 4.0) }] },
  /* 5. a tilted canyon floor: the long dogleg left leans toward you */
  { par: 3, sol: [[324,1,0],[62,0.88,0]], tee: [0, 0.5], cup: [3.6, 5.0], aim0: 20,
    shape: [[-0.9, 0], [0.9, 0], [0.9, 3.6], [4.2, 3.6], [4.2, 5.5], [-0.9, 5.5]],
    tiers: [{ poly: rect(-1, -0.1, 4.3, 5.6), h: 0, sz: 0.045, sx: -0.012 }],
    zones: [{ surf: 'sand', poly: rect(2.0, 3.6, 2.9, 4.2) }],
    inner: [[[2.9, 5.5], [2.9, 4.55]]],
    posts: [C2_CACTUS(-0.3, 4.6), C2_CACTUS(2.2, 5.05), C2_ROCK(0.45, 2.2)] },
  /* 6. the anthill: the cup sits on top of a steep cone in the middle of a round arena. Too soft and the ball
     rolls back down, off line and the cone throws it aside, too hard and it flies over into the sand behind */
  { par: 2, sol: [[0,0.68,0]], tee: [0, 0.5], cup: [0, 4.4],
    shape: [[-0.6, 0], [0.6, 0], [0.6, 2.2], [1.7, 3.3], [1.7, 5.5], [0.6, 6.6], [-0.6, 6.6], [-1.7, 5.5], [-1.7, 3.3], [-0.6, 2.2]],
    bumps: [{ x: 0, z: 4.4, r: 0.75, h: 0.36 }],
    zones: [{ surf: 'sand', poly: [[-0.6, 6.6], [0.6, 6.6], [1.2, 6.0], [-1.2, 6.0]] }] },
  /* 7. switchback: up the canyon, round the ramp at the top, back down a leaning mesa past a tumbleweed */
  { par: 4, sol: [[20,0.64,0],[115.75,0.9,2]], tee: [0, 0.5], cup: [2.9, 1.7], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 6], [1.8, 6], [1.8, 1], [3.4, 1], [3.4, 7.6], [-0.8, 7.6]],
    ramps: [{ x0: 0.8, z0: 6, x1: 1.8, z1: 7.6, axis: 'x', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(1.8, 0.9, 3.5, 7.7), h: 0.246, sx: 0.03 }],
    bumps: [{ x: -0.2, z: 3.4, r: 0.5, h: 0.22 }],
    zones: [{ surf: 'sand', poly: rect(1.8, 2.3, 2.5, 2.9) }, { surf: 'sand', poly: rect(-0.8, 6.9, 0.0, 7.6) }],
    movers: [{ kind: 'slide', ax: 2.25, az: 4, bx: 2.95, bz: 4, r: 0.17, period: 2.4, phase: 0, look: 'weed' }],
    posts: [C2_CACTUS(0.45, 5.0), C2_CACTUS(3.05, 5.6)] },
  /* 8. the narrow bridge straight up the mesa, or the wide ramp the long way round */
  { par: 3, sol: [[22.25,0.83,0]], tee: [0, 0.5], cup: [-0.8, 6.4], shape: rect(-1.6, 0, 1.6, 7.2),
    ramps: [{ x0: -0.17, z0: 3, x1: 0.17, z1: 4, axis: 'z', h0: 0, h1: 0.3 }, { x0: 0.9, z0: 2.6, x1: 1.6, z1: 4, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-1.7, 4, 1.7, 7.3), h: 0.3 }],
    bumps: [{ x: 0.7, z: 6.2, r: 0.4, h: 0.15 }],
    zones: [{ surf: 'sand', poly: rect(-1.6, 2.2, -0.4, 3.4) }, { surf: 'sand', poly: rect(-1.6, 6.85, -0.2, 7.2) }],
    posts: [C2_CACTUS(-0.45, 5.6), C2_CACTUS(-0.9, 5.45), C2_CACTUS(-1.3, 5.7), C2_ROCK(0.7, 1.4)] },
  /* 9. the mine shaft: a tube up through the mesa, or the long ramp round the side */
  { par: 4, sol: [[348,0.69,0],[12,0.67,0]], tee: [0, 0.5], cup: [-0.6, 7.3],
    shape: [[-1, 0], [2.6, 0], [2.6, 8], [-1, 8]],
    inner: [[[1, 1.3], [1, 4]]],
    ramps: [{ x0: 1, z0: 2, x1: 2.6, z1: 4, axis: 'z', h0: 0, h1: 0.4 }],
    tiers: [{ poly: rect(-1.1, 4, 2.7, 8.1), h: 0.4 }],
    tubes: [{ a: [-0.55, 3.55], b: [0.6, 4.9], dir: 0, keep: 0.6, add: 0.4 }],
    zones: [{ surf: 'sand', poly: rect(-1, 2.6, -0.1, 3.1) }],
    movers: [{ kind: 'slide', ax: 2.25, az: 5.6, bx: 0.95, bz: 5.6, r: 0.17, period: 3.8, phase: 0, rest: 0.35, look: 'scorpion' }],
    posts: [C2_CACTUS(-0.2, 6.6), C2_CACTUS(-0.85, 6.5), C2_CACTUS(0.15, 7.45), C2_ROCK(0.45, 2.5)] },
  /* 10. horseshoe bend: the whole canyon leans back toward the tee. Putt hard up the right side, the curved
     back board swings the ball round the big rock, and it trickles home down the left to a cup beside the tee */
  { par: 2, sol: [[2,0.96,0]], tee: [-0.6, 0.5], cup: [0.35, 1.2], aim0: 0,
    shape: [[-1.2, 0], [-1.2, 3], [-1.16, 3.31], [-1.04, 3.6], [-0.85, 3.85], [-0.6, 4.04], [-0.31, 4.16], [0, 4.2], [0.31, 4.16], [0.6, 4.04], [0.85, 3.85], [1.04, 3.6], [1.16, 3.31], [1.2, 3], [1.2, 0]],
    inner: [[[0, 0], [0, 2.55]]],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 4.3), h: 0, sz: 0.05 }],
    posts: [C2_ROCK(0, 3.0, 0.35)] },
  /* 11. the sidewinder: the whole slab leans right, to the dry wash, and a sandstone outcrop sits on the direct line. Take
     the high road round the left and let it curl back, or the tight gap along the wash, then in behind the fence */
  { par: 3, sol: [[18,0.8,0],[26,0.64,0]], tee: [0, 0.5], cup: [-0.25, 7.8], aim0: 10,
    shape: [[-0.7, 0], [0.7, 0], [2, 1.6], [2, 6.2], [0.2, 6.9], [0.2, 8.4], [-1.8, 8.4], [-1.8, 1.6]],
    tiers: [{ poly: rect(-1.9, -0.1, 2.1, 8.5), h: 0.1, sx: 0.05 }],
    inner: [[[0.2, 6.9], [-0.75, 6.9]], ring([[-0.75, 3.4], [0.2, 3.2], [0.45, 3.9], [-0.1, 4.5], [-0.75, 4.3]])],
    zones: [{ surf: 'sand', poly: rect(-1.8, 2.2, -1.25, 6.6) }],
    posts: [C2_CACTUS(1.2, 5.4), C2_CACTUS(-0.9, 7.55, 0.11)] },
  /* 12. long green: a twelve metre canyon floor that leans hard to the right, a long low ridge across the middle
     and the cup tucked up on the high side at the back */
  { par: 3, sol: [[18,0.83,0]], tee: [-0.6, 0.5], cup: [1.2, 11.6],
    shape: [[-1.4, 0], [1.0, 0], [2.2, 3], [2.2, 12.6], [-2.2, 12.6], [-2.2, 3]],
    tiers: [{ poly: rect(-2.3, -0.1, 2.3, 12.7), h: 0.06, sx: 0.025 }],
    bumps: [{ x: -1.1, z: 6.6, r: 1.5, h: 0.12 }, { x: 1.2, z: 6.2, r: 1.5, h: 0.11 }, { x: -1.0, z: 10.0, r: 1.2, h: -0.08 }],
    zones: [{ surf: 'sand', poly: rect(-2.2, 11.8, -1.2, 12.6) }],
    posts: [C2_CACTUS(1.8, 2.6), C2_ROCK(-1.8, 4.0, 0.13)] },
  /* 13. ridge walk: a narrow humped ridge over the canyon to a walled green */
  { par: 4, sol: [[178,0.92,0],[14,0.64,0]], tee: [0, 0.5], cup: [2.5, 6.8], aim0: 0,
    floors: [[[-0.7, 0], [0.7, 0], [0.7, 2.2], [0.4, 2.2], [0.4, 4.3], [1.4, 4.3], [1.4, 3.8], [3.2, 3.8], [3.2, 7.6], [1.4, 7.6], [1.4, 5.1], [-0.4, 5.1], [-0.4, 2.2], [-0.7, 2.2]]],
    walls: [[[-0.7, 2.2], [-0.7, 0], [0.7, 0], [0.7, 2.2]], [[-0.4, 4.3], [-0.4, 5.1], [0.4, 5.1]], [[1.4, 5.1], [1.4, 7.6], [3.2, 7.6], [3.2, 3.8], [1.4, 3.8], [1.4, 4.3]]],
    bumps: [{ x: 0.0, z: 3.2, r: 0.35, h: 0.08 }],
    zones: [{ surf: 'sand', poly: rect(1.4, 5.6, 2.2, 6.2) }],
    posts: [C2_CACTUS(2.9, 5.8), C2_CACTUS(1.8, 7.0)] },
  /* 14. flash flood: jump the river off the kicker, or take the plank bridge round the side */
  { par: 4, crazy: true, sol: [[2,0.93,0]], tee: [0, 0.5], cup: [-1.0, 7.9], shape: rect(-1.6, 0, 1.6, 9),
    ramps: [{ x0: -0.45, z0: 2.4, x1: 0.45, z1: 3.4, axis: 'z', h0: 0, h1: 0.22 }],
    zones: [{ surf: 'fast', poly: rect(0.85, 3.3, 1.35, 4.5) }, { surf: 'fast', poly: rect(-0.45, 2.4, 0.45, 3.4) }, { surf: 'water', poly: rect(-1.6, 3.5, 1.6, 4.3) }],
    inner: [[[-1.6, 6.9], [-0.3, 6.9]]],
    bumps: [{ x: 0.1, z: 5.9, r: 0.5, h: 0.24 }, { x: 0.9, z: 7.4, r: 0.45, h: 0.2 }],
    posts: [C2_CACTUS(-1.1, 2.0), C2_CACTUS(-0.2, 8.3), C2_ROCK(0.6, 8.6)] },
  /* 15. long green: the mesa top, a broad two-tier green. Over the swale, up the wide step to a back tier that
     leans left, past the ridge to a cup on the flat back shelf */
  { par: 3, sol: [[4,0.94,0]], tee: [0, 0.5], cup: [-1.0, 11.2],
    shape: [[-1.4, 0], [1.4, 0], [2.2, 3], [2.2, 12.5], [-2.2, 12.5], [-2.2, 3]],
    ramps: [{ x0: -2.3, z0: 5.5, x1: 2.3, z1: 6.5, axis: 'z', h0: 0.055, h1: 0.18 }],
    tiers: [{ poly: rect(-2.3, -0.1, 2.3, 5.5), h: 0, sz: 0.01 }, { poly: rect(-2.3, 6.5, 2.3, 12.6), h: 0.18, sx: 0.01 }],
    bumps: [{ x: -0.8, z: 3.4, r: 1.6, h: -0.1 }, { x: 1.0, z: 9.0, r: 1.3, h: 0.14 }],
    zones: [{ surf: 'sand', poly: rect(1.2, 11.6, 2.2, 12.5) }],
    posts: [C2_CACTUS(-1.7, 1.8), C2_CACTUS(1.9, 7.4)] },
  /* 16. the slot canyon: drop off the tee mesa, a tumbleweed in each leg, then up to the green */
  { par: 5, crazy: true, sol: [[354,0.96,1],[116,0.8,2],[132.75,0.98,0],[132,0.56,0.5]], tee: [0, 0.5], cup: [3.1, 9.2],
    shape: [[-0.5, 0], [0.5, 0], [0.5, 4.2], [3.6, 4.2], [3.6, 10], [2.7, 10], [2.7, 5.0], [-0.5, 5.0]],
    ramps: [{ x0: 3.0, z0: 6.6, x1: 3.6, z1: 7.6, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.6, -0.1, 0.6, 2.6), h: 0.35 }, { poly: rect(2.6, 7.6, 3.7, 10.1), h: 0.3 }],
    bumps: [{ x: 1.6, z: 4.6, r: 0.3, h: 0.1 }],
    zones: [{ surf: 'sand', poly: rect(-0.5, 4.4, 0.5, 5.0) }, { surf: 'sand', poly: rect(2.7, 4.2, 3.6, 4.7) }],
    movers: [{ kind: 'slide', ax: -0.18, az: 3.4, bx: 0.18, bz: 3.4, r: 0.13, period: 1.8, phase: 0, look: 'weed' }, { kind: 'slide', ax: 3.15, az: 5.4, bx: 3.15, bz: 6.3, r: 0.13, period: 3, phase: 0, rest: 0.35, look: 'armadillo' }],
    posts: [C2_CACTUS(1.2, 4.75), C2_CACTUS(3.35, 8.4)] },
  /* 17. the gap jump: fly the kicker over the canyon, or walk the ledge round the left */
  { par: 4, crazy: true, sol: [[1.25,0.88,0]], tee: [0, 0.5], cup: [-0.75, 6.95],
    floors: [[[-0.8, 0], [1.4, 0], [1.4, 3.9], [0.9, 3.9], [0.9, 3.0], [-0.8, 3.0]], rect(-1.2, 3.8, 1.4, 7.6)],
    walls: [[[-0.8, 3.0], [-0.8, 0], [1.4, 0], [1.4, 3.8]], [[0.9, 1.4], [0.9, 2.1]], [[-1.2, 3.8], [-1.2, 7.6], [1.4, 7.6], [1.4, 3.8]], [[-1.2, 6.2], [-0.1, 6.2]]],
    ramps: [{ x0: -0.35, z0: 2.2, x1: 0.35, z1: 3.0, axis: 'z', h0: 0, h1: 0.2 }],
    bumps: [{ x: 0.7, z: 5.4, r: 0.4, h: 0.14 }],
    zones: [{ surf: 'sand', poly: rect(0.4, 7.0, 1.4, 7.6) }],
    posts: [C2_CACTUS(-0.75, 5.4), C2_CACTUS(0.1, 7.0)] },
  /* 18. the lost mine: the plank straight over the creek (or the dry ford round its left end), up the ore ramp
     onto the mesa and into the mine shaft between the two boulders, which drops the ball on the leaning
     green behind. Miss the shaft and it is the long way down the chute on the left, into the sand */
  { par: 3, crazy: true, sol: [[0,1,0],[14,0.4,0]], tee: [0, 0.5], cup: [0.7, 9.4], aim0: 0,
    shape: rect(-1.6, 0, 1.6, 10.2),
    inner: [[[-1.6, 6.6], [0.9, 6.6]]],
    ramps: [{ x0: -0.5, z0: 4.0, x1: 0.5, z1: 5.2, axis: 'z', h0: 0, h1: 0.3 }, { x0: 0.9, z0: 6.6, x1: 1.65, z1: 7.6, axis: 'z', h0: 0.3, h1: 0.01 }],
    tiers: [{ poly: rect(-1.7, -0.1, 1.7, 3.0), h: 0.06 }, { poly: rect(-1.7, 5.2, 1.7, 6.6), h: 0.3 }, { poly: rect(-1.7, 6.6, 1.7, 10.3), h: 0.05, sx: -0.03 }],
    tubes: [{ a: [0, 6.1], b: [-1.0, 7.1], dir: 0, keep: 0.2, add: 0.6 }],
    zones: [{ surf: 'water', poly: rect(-1.6, 1.9, -0.22, 2.9) }, { surf: 'water', poly: rect(0.22, 1.9, 0.95, 2.9) },
      { surf: 'fast', poly: rect(-0.22, 1.8, 0.22, 3.0) }, { surf: 'sand', poly: rect(0.9, 7.6, 1.6, 8.7) }],
    posts: [C2_ROCK(-0.42, 6.15, 0.13), C2_ROCK(0.42, 6.15, 0.13), C2_CACTUS(-1.15, 3.6), C2_CACTUS(-0.9, 9.5)] },
] });
