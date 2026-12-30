/* world 7, course 17: the castle's east wing at dusk. The same haunted castle as course 7, with
   more going on in every hole: twin drawbridges, staircases of three flights, chained secret
   passages, battlements over the moat and a banister slide that rides itself in.
   Each hole's `sol` is printed by `PUTTX_ONLY=17 node scripts/solve.cjs --hole 17-K`. */
const C17_GARG = (x, z) => ({ x, z, r: 0.12, top: 0.3, look: 'gargoyle' });
const C17_MOAT = poly => ({ surf: 'water', poly });
/* a hump right across a lane 1.6 wide: up to H over L metres, then down again */
const C17_HUMP = (z, H, L = 0.6) => [{ x0: -0.8, z0: z, x1: 0.8, z1: z + L, axis: 'z', h0: 0, h1: H }, { x0: -0.8, z0: z + L, x1: 0.8, z1: z + 2 * L, axis: 'z', h0: H, h1: 0 }];
registerWorld(17, { holes: [
  /* 1: two drawbridges over the moat: the narrow middle one or the wide one by the wall */
  { par: 2, sol: [[-2.25,0.72,0]], tee: [0, 0.5], cup: [-0.35, 5.5], shape: rect(-1, 0, 1, 6.4),
    zones: [C17_MOAT(rect(-1, 2.6, -0.2, 3.3)), C17_MOAT(rect(0.2, 2.6, 0.55, 3.3))],
    posts: [C17_GARG(0, 4.5), C17_GARG(0.5, 4.9)] },
  /* 2: the dragon's back: three humps, each taller than the last, then the lair; the cup hides
     round the corner, so carry all three and tap in. Too soft and the ball rolls back into a hollow */
  { par: 2, sol: [[346,1,0],[0,0.6,0]], tee: [0, 0.5], cup: [0.95, 7.5],
    shape: [[-0.8, 0], [0.8, 0], [0.8, 7.0], [1.4, 7.0], [1.4, 9.2], [-1.4, 9.2], [-1.4, 7.0], [-0.8, 7.0]],
    ramps: [...C17_HUMP(1.8, 0.12), ...C17_HUMP(3.8, 0.16), ...C17_HUMP(5.8, 0.26)] },
  /* 3: two secret passages under the hall wall, or the long way through the side door past a ghost */
  { par: 3, sol: [[14,0.75,0]], tee: [0, 0.5], cup: [0.5, 6.2], aim0: 10, shape: rect(-1.3, 0, 1.3, 7),
    inner: [[[-0.7, 3.2], [1.3, 3.2]]],
    tubes: [{ a: [0.9, 2.5], b: [0.6, 4.0], dir: 0 }, { a: [0.2, 2.5], b: [-0.8, 0.5], dir: 0 }],
    movers: [{ kind: 'slide', ax: -0.9, az: 4.7, bx: 0.6, bz: 4.7, r: 0.17, period: 2.6, phase: 0, look: 'pumpkin' }] },
  /* 4: the terrace green: a long green in three broad tiers like the grand staircase, a swale on
     the bottom terrace, a ridge on the middle one, and a knob by the cup to read */
  { par: 3, sol: [[338,0.92,0],[0,0.28,0],[16,0.48,0]], tee: [0, 0.5], cup: [-0.8, 12.4], shape: rect(-1.9, 0, 1.9, 13.4),
    ramps: [{ x0: -1.9, z0: 4.0, x1: 1.9, z1: 5.0, axis: 'z', h0: 0, h1: 0.1 }, { x0: -1.9, z0: 9.0, x1: 1.9, z1: 10.0, axis: 'z', h0: 0.1, h1: 0.2 }],
    tiers: [{ poly: rect(-1.9, 5.0, 1.9, 13.4), h: 0.1 }, { poly: rect(-1.9, 10.0, 1.9, 13.4), h: 0.2 }],
    bumps: [{ x: 1.0, z: 2.4, r: 1.4, h: -0.08 }, { x: -0.9, z: 7.4, r: 1.2, h: 0.1 }, { x: 0.8, z: 11.4, r: 0.9, h: 0.06 }] },
  /* 5: the ghost gallery round the corner; a secret passage cuts the corner if you find it */
  { par: 3, sol: [[0.75,0.98,0]], tee: [0, 0.5], cup: [3.3, 5.2], shape: [[-0.8, 0], [0.8, 0], [0.8, 4.4], [4.0, 4.4], [4.0, 6.0], [-0.8, 6.0]],
    bumps: [{ x: -0.15, z: 5.25, r: 0.55, h: 0.3 }],
    tubes: [{ a: [-0.5, 3.0], b: [1.4, 4.75], dir: 75, keep: 0.5, add: 0.2 }],
    movers: [{ kind: 'slide', ax: 1.9, az: 4.75, bx: 1.9, bz: 5.65, r: 0.17, period: 2.4, phase: 0, look: 'skull' }, { kind: 'slide', ax: 2.7, az: 5.65, bx: 2.7, bz: 4.75, r: 0.17, period: 2, phase: 0.7, look: 'ghost' }] },
  /* 6: island hopping: bridge, the windmill island, the other bridge */
  { par: 3, sol: [[36,0.6,0],[260,0.96,0.5],[16,0.92,0]], tee: [0, 0.5], cup: [0.6, 7.1], aim0: 15, shape: rect(-1.5, 0, 1.5, 8),
    zones: [C17_MOAT(rect(-1.5, 2.4, 0.9, 3.4)), C17_MOAT(rect(-0.9, 5.0, 1.5, 6.0))],
    posts: [C17_GARG(-0.1, 6.7)],
    movers: [{ kind: 'spin', x: 0, z: 4.2, len: 0.5, blades: 2, w: 1.5, phase: 0, look: 'windmill' }] },
  /* 7: the hall of mirrors: a diamond keep in a diamond hall. Hit one face of the keep and the boards pass
     the ball round behind it, past the ghost that walks each side, to the foot of the vault; then up into it */
  { par: 2, sol: [[314,1,1],[58,0.8,0]], tee: [0, 0.5], cup: [0.1, 6.8], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 2.8], [2.0, 4.2], [2.0, 5.02], [1.12, 5.9], [0.4, 5.9], [0.4, 7.1], [-0.4, 7.1], [-0.4, 5.9], [-1.12, 5.9], [-2.0, 5.02], [-2.0, 4.2], [-0.6, 2.8]],
    inner: [ring([[0, 3.3], [0.9, 4.2], [0, 5.0], [-0.9, 4.2]])],
    ramps: [{ x0: -2.12, z0: 4.3, x1: 2.12, z1: 4.9, axis: 'z', h0: 0.12, h1: 0 }, { x0: -0.52, z0: 6.0, x1: 0.52, z1: 6.4, axis: 'z', h0: 0, h1: 0.08 }],
    tiers: [{ poly: rect(-2.12, -0.12, 2.12, 4.3), h: 0.12 }, { poly: rect(-0.52, 6.4, 0.52, 7.22), h: 0.08 }],
    movers: [{ kind: 'slide', ax: -1.62, az: 5, bx: -1.2, bz: 4.7, r: 0.17, period: 2.9, phase: 0, rest: 0.3, look: 'spider' }, { kind: 'slide', ax: 1.62, az: 5, bx: 1.2, bz: 4.7, r: 0.17, period: 3.4, phase: 0, rest: 0.3, look: 'spider' }] },
  /* 8: the ballroom lawn: a long kidney of a green that leans toward the tall glass, a hollow to
     cross and a broad hump before the cup */
  { par: 3, sol: [[344.75,0.96,0]], tee: [0, 0.5], cup: [1.1, 10.2], shape: [[-1.2, 0], [1.2, 0], [1.6, 3.0], [0.9, 6.0], [2.4, 8.5], [2.4, 11.2], [-0.4, 11.2], [-0.8, 7.5], [-1.6, 4.0]],
    tiers: [{ poly: [[-1.2, 0], [1.2, 0], [1.6, 3.0], [0.9, 6.0], [2.4, 8.5], [2.4, 11.2], [-0.4, 11.2], [-0.8, 7.5], [-1.6, 4.0]], h: 0.1, sx: 0.03 }],
    bumps: [{ x: -0.2, z: 4.6, r: 1.3, h: -0.1 }, { x: 0.4, z: 8.4, r: 1.2, h: 0.12 }] },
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
  /* 10: three dungeon rooms: a passage or the side door, a ghost, then the portcullis and the mill */
  { par: 4, sol: [[134,1,0.5],[13,0.93,0.5]], tee: [0, 0.5], cup: [0.6, 8.9], shape: rect(-1.2, 0, 1.2, 9.6),
    inner: [[[-0.6, 3.2], [1.2, 3.2]], [[-1.2, 6.4], [-0.25, 6.4]], [[0.25, 6.4], [1.2, 6.4]]],
    tubes: [{ a: [0.8, 2.6], b: [0.8, 3.7], dir: 0 }, { a: [0.1, 2.6], b: [-0.7, 0.5], dir: 0 }],
    bumps: [{ x: 0.2, z: 5.6, r: 0.45, h: 0.18 }],
    movers: [
      { kind: 'orbit', x: 0, z: 4.6, rx: 0.75, rz: 0.6, r: 0.17, w: 1.5, phase: 0, look: 'cauldron' },
      { kind: 'gate', ax: 0, az: 6.4, bx: 0.5, bz: 6.4, len: 0.25, ang: 90, period: 2.6, phase: 0, look: 'bookcase' },
      { kind: 'spin', x: -0.3, z: 7.8, len: 0.5, blades: 2, w: 1.6, phase: 0, look: 'broom' },
    ] },
  /* 11: round the tower: up the stair, past the ghost on the landing, down and through the portcullis */
  { par: 3, sol: [[34,1,0],[4,0.76,0]], tee: [-1.05, 0.5], cup: [1.05, 0.6], aim0: 0, shape: [[-1.6, 0], [-0.5, 0], [-0.5, 3.4], [0.5, 3.4], [0.5, 0], [1.6, 0], [1.6, 4.6], [-1.6, 4.6]],
    tiers: [{ poly: rect(-1.6, 2.3, 1.6, 4.6), h: 0.15 }],
    ramps: [{ x0: -1.6, z0: 1.4, x1: -0.5, z1: 2.3, axis: 'z', h0: 0, h1: 0.15 }, { x0: 0.5, z0: 1.4, x1: 1.6, z1: 2.3, axis: 'z', h0: 0, h1: 0.15 }],
    inner: [[[0.5, 1.2], [0.875, 1.2]], [[1.375, 1.2], [1.6, 1.2]]],
    bumps: [{ x: -1.1, z: 4.1, r: 0.35, h: 0.12 }],
    movers: [{ kind: 'pop', x: 0, z: 4, r: 0.17, period: 2.8, phase: 0, look: 'zombie' }, { kind: 'gate', ax: 1.125, az: 1.2, bx: 1.375, bz: 1.2, len: 0.25, ang: 90, period: 2.4, phase: 0, look: 'portcullis' }] },
  /* 12: graveyard switchbacks: hills in the turns, a ghost in the aisle, a passage from the first corner */
  { par: 4, sol: [[344,0.76,1],[49,0.8,0]], tee: [-1.4, 0.5], cup: [1.4, 6.3], shape: rect(-2.1, 0, 2.1, 7),
    inner: [[[-0.7, 0], [-0.7, 5.6]], [[0.7, 7], [0.7, 1.4]]],
    bumps: [{ x: -0.7, z: 6.4, r: 0.45, h: 0.25 }, { x: 0.7, z: 0.6, r: 0.45, h: 0.25 }, { x: 1.4, z: 4.6, r: 0.45, h: -0.22 }],
    tubes: [{ a: [-1.85, 3.0], b: [0, 4.4], dir: 180 }],
    posts: [C17_GARG(1.05, 5.6)],
    movers: [{ kind: 'slide', ax: -0.35, az: 2.6, bx: 0.35, bz: 2.6, r: 0.17, period: 2, phase: 0, look: 'pumpkin' }] },
  /* 13: the living chessboard: two rooks patrol their ranks and a row of pawns guards the king's square;
     thread two pawns for the bold line, or go round by the edge file and bank back along the last rank */
  { par: 3, sol: [[6,0.64,0]], tee: [0, 0.5], cup: [0.2, 4.7], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 2.0], [1.6, 2.0], [1.6, 5.6], [-1.6, 5.6], [-1.6, 2.0], [-0.6, 2.0]],
    ramps: [{ x0: -0.72, z0: 1.3, x1: 0.72, z1: 2.0, axis: 'z', h0: 0, h1: 0.12 }],
    tiers: [{ poly: rect(-1.72, 2.0, 1.72, 5.72), h: 0.12 }],
    zones: Array.from({ length: 36 }, (_, k) => { const r = k >> 2, x = -1.6 + 0.8 * (k & 3) + 0.4 * (r & 1), z = 2.0 + 0.4 * r; return { surf: 'fast', poly: rect(x, z, x + 0.4, z + 0.4) }; }),
    posts: [-1.0, -0.6, -0.2, 0.2, 0.6, 1.0].map(x => ({ x, z: 4.2, r: 0.15, top: 0.3, look: 'pawn' })),
    movers: [{ kind: 'slide', ax: -1, az: 2.6, bx: 1, bz: 2.6, r: 0.15, period: 3.4, phase: 0, look: 'rook' }, { kind: 'slide', ax: 1, az: 3.4, bx: -1, bz: 3.4, r: 0.15, period: 3.8, phase: 0.8, rest: 0.35, look: 'knight' }] },
  /* 14: the secret library: four rooms, eight passages, only four of them go forward */
  { par: 4, crazy: true, sol: [[6,0.48,0],[6,0.88,1.6],[32,0.88,0],[6,0.88,0]], tee: [0.8, 0.5], cup: [-0.5, 0.7], aim0: 0, shape: rect(-1.6, 0, 1.6, 7.2),
    inner: [[[0, 0], [0, 7.2]], [[-1.6, 3.6], [1.6, 3.6]]],
    tubes: [{ a: [1.2, 3.0], b: [0.8, 4.0], dir: 0 }, { a: [0.35, 3.0], b: [0.35, 0.5], dir: 0 },
      { a: [0.35, 6.7], b: [-0.4, 6.6], dir: 270 }, { a: [1.2, 6.7], b: [1.2, 1.5], dir: 0 },
      { a: [-1.2, 4.1], b: [-1.2, 3.1], dir: 180 }, { a: [-0.4, 4.1], b: [0.8, 4.6], dir: 0 }],
    bumps: [{ x: -1.0, z: 1.9, r: 0.4, h: 0.15 }],
    posts: [C17_GARG(-0.9, 0.9)],
    movers: [{ kind: 'pop', x: 0.8, z: 5.4, r: 0.17, period: 3, phase: 0, look: 'zombie' }] },
  /* 15: the gargoyle tumble: tap the ball off the top deck and it clatters down the slope between the
     stone gargoyles to the green; pick the left or the right channel round the first one */
  { par: 2, sol: [[10,0.92,0]], tee: [0, 0.5], cup: [0, 6.0], shape: rect(-1.4, 0, 1.4, 6.8),
    tiers: [{ poly: rect(-1.4, 0, 1.4, 1.4), h: 0.432 }, { poly: rect(-1.4, 1.4, 1.4, 5.0), h: 0.6, sz: -0.12 }],
    posts: [C17_GARG(0, 2.2), C17_GARG(-0.7, 2.9), C17_GARG(0.7, 2.9), C17_GARG(0, 3.6), C17_GARG(-0.7, 4.3), C17_GARG(0.7, 4.3)] },
  /* 16: the long gallery: fourteen metres of green climbing gently away, leaning left then right
     over a run of low ridges, the cup tucked behind the last one */
  { par: 3, sol: [[0,0.97,0]], tee: [0, 0.5], cup: [0.6, 13.2], shape: rect(-1.5, 0, 1.5, 14),
    tiers: [{ poly: rect(-1.5, 0, 1.5, 14), h: 0.1, sz: 0.008 }],
    bumps: [{ x: -1.2, z: 3.5, r: 1.6, h: 0.12 }, { x: 1.3, z: 7.5, r: 1.6, h: 0.14 }, { x: -0.6, z: 11.0, r: 1.2, h: 0.1 }, { x: 0.4, z: 5.5, r: 1.0, h: -0.06 }] },
  /* 17: the crypt descent: three floating floors; leap through the portcullis, over the windmill
     deck and down to the crypt, or find the passage that skips the middle */
  { par: 4, crazy: true, sol: [[356,1,1.05]], tee: [0, 0.5], cup: [-0.3, 9.0], floors: [rect(-0.8, 0, 0.8, 3.0), rect(-1.4, 3.6, 1.4, 6.4), rect(-1.0, 7.0, 1.0, 10)],
    tiers: [{ poly: rect(-0.8, 0, 0.8, 3.0), h: 0.45 }, { poly: rect(-1.4, 3.6, 1.4, 6.4), h: 0.22 }],
    walls: [[[-0.25, 3.0], [-0.8, 3.0], [-0.8, 0], [0.8, 0], [0.8, 3.0], [0.25, 3.0]],
      [[-0.5, 3.6], [-1.4, 3.6], [-1.4, 6.4], [-0.3, 6.4]], [[0.5, 3.6], [1.4, 3.6], [1.4, 6.4], [0.3, 6.4]],
      [[-0.3, 7.0], [-1.0, 7.0], [-1.0, 10], [1.0, 10], [1.0, 7.0], [0.3, 7.0]]],
    tubes: [{ a: [1.0, 5.9], b: [0.6, 7.5], dir: 0 }, { a: [-1.0, 5.9], b: [-0.5, 0.5], dir: 0 }],
    bumps: [{ x: 0.35, z: 8.4, r: 0.4, h: 0.15 }],
    movers: [{ kind: 'gate', ax: 0, az: 3, bx: 0.39, bz: 3, len: 0.25, ang: 90, period: 2.8, phase: 0, look: 'portcullis' }, { kind: 'swing', x: 0, z: 5, len: 0.5, ang: 180, amp: 65, period: 3, phase: 0, look: 'halberd' }] },
  /* 18: the showpiece: through the gate, up the switchback stair, into the right passage and
     onto the throne dais past a ghost */
  { par: 5, crazy: true, sol: [[62,1,1],[242,0.88,0],[74,0.88,0],[0,0.4,0]], tee: [0, 0.5], cup: [0, 9.3], shape: rect(-2.0, 0, 2.0, 10),
    inner: [[[-2.0, 2.6], [-0.3, 2.6]], [[0.3, 2.6], [2.0, 2.6]], [[-2.0, 3.6], [1.0, 3.6]], [[-1.0, 4.6], [2.0, 4.6]], [[-2.0, 5.6], [2.0, 5.6]]],
    tiers: [{ poly: [[1.0, 2.6], [2.0, 2.6], [2.0, 4.6], [0.6, 4.6], [0.6, 3.6], [1.0, 3.6]], h: 0.15 },
      { poly: [[-2.0, 3.6], [-1.0, 3.6], [-1.0, 4.6], [2.0, 4.6], [2.0, 5.6], [-2.0, 5.6]], h: 0.3 },
      { poly: rect(-0.8, 8.4, 0.8, 10), h: 0.15 }],
    ramps: [{ x0: 0.2, z0: 2.6, x1: 1.0, z1: 3.6, axis: 'x', h0: 0, h1: 0.15 }, { x0: -1.0, z0: 3.6, x1: 0.6, z1: 4.6, axis: 'x', h0: 0.3, h1: 0.15 },
      { x0: -0.4, z0: 7.8, x1: 0.4, z1: 8.4, axis: 'z', h0: 0, h1: 0.15 }],
    tubes: [{ a: [1.5, 5.1], b: [1.5, 6.1], dir: 0 }, { a: [-0.2, 5.1], b: [-1.5, 0.5], dir: 0 }],
    posts: [C17_GARG(-0.55, 9.0), C17_GARG(0.55, 9.0)],
    movers: [{ kind: 'gate', ax: 0, az: 2.6, bx: -0.6, bz: 2.6, len: 0.3, ang: 90, period: 3, phase: 0, look: 'crypt' }, { kind: 'slide', ax: -1.4, az: 7, bx: 1.4, bz: 7, r: 0.17, period: 3.2, phase: 0, look: 'ghost' }] },
] });
