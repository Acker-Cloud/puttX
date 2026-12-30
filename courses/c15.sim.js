/* world 5, course 15, pirate cove at sunset: the smugglers' side of the cove. More going on per
   hole: chained treasure-cave tubes, switchback gangplanks, drawbridges over drops, cannon decks.
   Each hole's `sol` is printed by `node scripts/solve.cjs --hole 15-N`; holes-check replays it. */
registerWorld(15, (() => {
  const BARREL = (x, z, r = 0.14) => ({ x, z, r, top: 0.26, look: 'barrel' });
  const ANCHOR = (x, z) => ({ x, z, r: 0.1, top: 0.3, look: 'anchor' });
  const TOWER = (x, z) => ({ x, z, r: 0.16, top: 0.5, look: 'tower' });
  const sand = poly => ({ surf: 'sand', poly });
  const lagoon = poly => ({ surf: 'water', poly });
  /* points on a circle, from angle a0 to a1 in degrees (0 is +z, 90 is +x), for round whirlpool walls */
  const arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + dsin(a) * r, cz + dcos(a) * r]; });
  return { holes: [
    /* 1 shore lane: round the corner, or the cave in the far corner */
    { par: 2, sol: [[328,1,0]], tee: [0, 0.5], cup: [1.9, 5.4], aim0: 0,
      shape: [[-0.8, 0], [0.8, 0], [0.8, 4.2], [2.6, 4.2], [2.6, 6.2], [-0.8, 6.2]],
      zones: [sand(rect(-0.8, 2.0, 0.1, 2.8))], bumps: [{ x: 0.9, z: 5.3, r: 0.45, h: 0.14 }],
      tubes: [{ a: [-0.45, 5.6], b: [2.25, 4.6], dir: 0 }], posts: [BARREL(1.3, 4.6)] },
    /* 2 drawbridge, then the gangplank up to the deck */
    { par: 3, sol: [[322,0.84,1],[4,0.88,0]], tee: [0.6, 0.5], cup: [-0.6, 6.9], shape: rect(-1.2, 0, 1.2, 7.6),
      zones: [lagoon(rect(-0.5, 2.6, 1.2, 3.4))], movers: [{ kind: 'gate', ax: -0.78, az: 2.35, bx: -0.3, bz: 2.35, len: 0.2, ang: 90, period: 4.2, phase: 0, rest: 0.3, look: 'crate' }],
      ramps: [{ x0: 0.0, z0: 4.4, x1: 1.2, z1: 5.4, axis: 'z', h0: 0, h1: 0.25 }], tiers: [{ poly: rect(-1.3, 5.4, 1.3, 7.7), h: 0.25 }],
      inner: [[[-1.2, 5.4], [0.0, 5.4]]], bumps: [{ x: 0.6, z: 6.7, r: 0.4, h: 0.12 }, { x: -0.6, z: 4.0, r: 0.45, h: 0.15 }], posts: [ANCHOR(0.9, 1.8)] },
    /* 3 cave relay: three chambers, two caves */
    { par: 3, sol: [[28,0.96,0],[0,0.12,0],[210,0.88,0]], tee: [0, 0.5], cup: [-0.7, 6.3], aim0: 30, shape: rect(-1.6, 0, 1.6, 7),
      inner: [[[-1.6, 2.6], [1.0, 2.6]], [[-1.0, 4.8], [1.6, 4.8]]],
      tubes: [{ a: [-1.0, 1.8], b: [-1.0, 3.3], dir: 90 }, { a: [1.0, 4.0], b: [1.0, 5.6], dir: 270 }],
      bumps: [{ x: 0.3, z: 1.6, r: 0.5, h: 0.18 }, { x: 0, z: 3.7, r: 0.5, h: 0.2 }],
      zones: [sand(rect(1.0, 2.2, 1.6, 3.0))], posts: [BARREL(0.2, 6.0)] },
    /* 4 cannon deck: up the plank, dodge the cannonball, off the end to the green */
    { par: 3, sol: [[176,0.92,0.5],[30,0.98,0]], tee: [0, 0.5], cup: [-0.6, 7.8], shape: rect(-1.2, 0, 1.2, 8.6),
      ramps: [{ x0: -0.4, z0: 1.8, x1: 0.4, z1: 3, axis: 'z', h0: 0, h1: 0.3 }], tiers: [{ poly: rect(-1.3, 3, 1.3, 6), h: 0.3 }],
      inner: [[[-1.2, 3], [-0.4, 3]], [[0.4, 3], [1.2, 3]], [[-1.2, 6], [0.2, 6]]],
      movers: [{ kind: 'slide', ax: -0.8, az: 4.5, bx: 0.8, bz: 4.5, r: 0.15, period: 2.6, phase: 0, look: 'barrel' }], zones: [lagoon(rect(0.5, 7.6, 1.2, 8.6))],
      bumps: [{ x: 0.3, z: 7.0, r: 0.4, h: 0.12 }], posts: [BARREL(-0.8, 1.4)] },
    /* 5 wheel bay: through the ship's wheel onto the listing green, or the cave round it */
    { par: 3, sol: [[3.25,0.99,0]], tee: [0, 0.5], cup: [0.6, 6.0], shape: rect(-1.4, 0, 1.4, 6.8),
      tiers: [{ poly: rect(-1.5, -0.1, 1.5, 6.9), h: 0.2, sx: 0.06 }],
      inner: [[[-1.4, 3.2], [-0.8, 3.2]], [[0.8, 3.2], [1.4, 3.2]]], movers: [{ kind: 'swing', x: 0, z: 3.2, len: 0.55, ang: 180, amp: 60, period: 3, phase: 0, look: 'sailboom' }],
      tubes: [{ a: [-1.0, 1.7], b: [1.0, 4.1], dir: 0 }],
      zones: [sand(rect(-1.4, 4.6, -0.3, 5.4))], posts: [BARREL(-0.2, 6.2)] },
    /* 6 the long shore green: 11 m up a green that climbs gently and leans toward the lagoon, across a ridge and a swale */
    { par: 3, sol: [[0,0.91,0]], tee: [0, 0.5], cup: [1.0, 10.4], shape: rect(-2, 0, 2, 11.4),
      tiers: [{ poly: rect(-2.1, -0.1, 2.1, 11.5), h: 0, sx: -0.02, sz: 0.01 }],
      bumps: [{ x: 0.9, z: 3.8, r: 1.4, h: 0.12 }, { x: -0.6, z: 6.2, r: 1.8, h: 0.15 }, { x: 1.2, z: 8.2, r: 1.1, h: -0.1 }, { x: -1.2, z: 10.2, r: 0.9, h: 0.07 }],
      zones: [sand(rect(-2, 1.6, -1.3, 2.8)), lagoon(rect(1.5, 5.0, 2, 6.8))], posts: [ANCHOR(-1.6, 8.4)] },
    /* 7 the galleon: up the stern plank, then past the cannon to starboard, or down the sandy port side into the hatch that comes up on the foredeck by the cup in the bow */
    { par: 4, sol: [[348,0.96,0.5],[173.75,0.92,0]], tee: [0, 0.5], cup: [-0.3, 8.75], aim0: 0,
      shape: [[-0.5, 0], [0.5, 0], [0.5, 2.0], [1.3, 2.0], [1.62, 3.4], [1.7, 5.0], [1.55, 6.6], [1.15, 8.0], [0.62, 9.0], [0, 9.8], [-0.62, 9.0], [-1.15, 8.0], [-1.55, 6.6], [-1.7, 5.0], [-1.62, 3.4], [-1.3, 2.0], [-0.5, 2.0]],
      ramps: [{ x0: -0.5, z0: 1.1, x1: 0.5, z1: 2.0, axis: 'z', h0: 0, h1: 0.25 }, { x0: -0.35, z0: 6.9, x1: 0.35, z1: 7.7, axis: 'z', h0: 0.25, h1: 0.4 }],
      tiers: [{ poly: rect(-1.8, 2.0, 1.8, 9.9), h: 0.25 }, { poly: rect(-1.8, 7.7, 1.8, 9.9), h: 0.4 }, { poly: rect(-0.45, 3.65, 0.45, 5.55), h: 0.38 }],
      inner: [ring([[0.5, 3.6], [0.5, 5.6], [-0.5, 5.6], [-0.5, 3.6]]), [[-1.24, 7.7], [-0.35, 7.7]], [[0.35, 7.7], [1.24, 7.7]]],
      movers: [{ kind: 'pop', x: -1.06, z: 4.7, r: 0.15, period: 3, phase: 0, look: 'kraken' }],
      tubes: [{ a: [1.05, 5.4], b: [0, 6.0], dir: 0, keep: 0.1, add: 0.4 }],
      posts: [BARREL(1.1, 3.6), { x: 0, z: 4.6, r: 0.09, top: 1.3, look: 'mast' }], zones: [sand(rect(0.5, 4.2, 1.7, 4.9))] },
    /* 8 the gangplank express: up the gangplank, round the banked corner on the deck, off the edge into the
       little whirlpool, down the cave at its eye, and out into the big whirlpool that spins it round into the cup */
    { par: 3, auto: true, sol: [[0,0.87,0]], tee: [0, 0.5], cup: [-1.85, 2.6], aim0: 0,
      floors: [rect(-0.35, 0, 0.35, 6.8), rect(-1.55, 6.2, -0.35, 6.8), arc(-2.4, 6.5, 0.95, 0, 360, 24), rect(-3.3, 0, -0.35, 5.3)],
      walls: [[[-0.35, 0], [0.35, 0], [0.35, 6.1], [-0.35, 6.8], [-1.5, 6.8], ...arc(-2.4, 6.5, 0.949, 72, -252, 16), [-1.5, 6.2], [-0.35, 6.2], [-0.35, 0],
        [-3.3, 0], [-3.3, 5.3], [-0.35, 5.3]]],
      ramps: [{ x0: -0.35, z0: 1.4, x1: 0.35, z1: 3.0, axis: 'z', h0: 0, h1: 0.3 }],
      tiers: [{ poly: rect(-0.4, 3.0, 0.4, 6.85), h: 0.3 }, { poly: rect(-1.5, 6.15, -0.3, 6.85), h: 0.3 }],
      drains: [{ x: -2.4, z: 6.5, r: 1.1, depth: 0.3 }, { x: -1.85, z: 2.6, r: 1.3, depth: 0.35, flat: 0.12 }],
      tubes: [{ a: [-2.4, 6.5], b: [-1.85, 1.2], dir: 46, keep: 0, add: 1.2 }] },
    /* 9 horseshoe bay: hit it hard up one leg, the banked back board swings it round and down the other leg to the green tucked in beside it */
    { par: 2, sol: [[10,0.92,0],[6,0.96,0]], tee: [-1.0, 0.5], cup: [2.7, 1.1], aim0: 0,
      shape: [[-1.5, 0], [-0.5, 0], [-0.5, 3.4], [0.5, 3.4], [0.5, 2.2], [0.5, 1.0], [1.5, 0], [3.1, 0], [3.1, 1.6], [1.5, 1.6], [1.5, 2.2], [1.5, 3.4], ...arc(0, 4.2, 1.5, 90, -90, 20), [-1.5, 3.4]],
      tiers: [{ poly: rect(-1.6, -0.1, -0.45, 3.4), h: 0.25 }, { poly: rect(-1.6, 3.4, 1.6, 6), h: -0.26, sz: 0.15 }],
      ramps: [{ x0: 0.5, z0: 2.2, x1: 1.5, z1: 3.4, axis: 'z', h0: 0, h1: 0.25 }],
      zones: [sand(rect(2.75, 1.1, 3.1, 1.6))] },
    /* 10 the two-tier green: 12 m, down a broad step from the fort lawn to a lower green that rolls away round a hollow */
    { par: 3, sol: [[2,0.69,0]], tee: [-0.8, 0.5], cup: [1.1, 11.2], shape: rect(-2, 0, 2, 12.2),
      tiers: [{ poly: rect(-2.1, -0.1, 2.1, 5.2), h: 0.15, sx: 0 }, { poly: rect(-2.1, 6.4, 2.1, 12.3), h: 0.064, sz: -0.01 }],
      ramps: [{ x0: -2, z0: 5.2, x1: 2, z1: 6.4, axis: 'z', h0: 0.15, h1: 0 }],
      bumps: [{ x: -0.5, z: 2.8, r: 1.3, h: 0.1 }, { x: 0.4, z: 8.6, r: 1.5, h: -0.12 }, { x: -1.0, z: 10.6, r: 1.1, h: 0.12 }],
      zones: [sand(rect(1.2, 2.0, 2, 3.4)), sand(rect(-2, 7.6, -1.4, 8.8))], posts: [BARREL(1.6, 7.4)] },
    /* 11 crow's nest: three decks, a cannon on the middle one, a cave up to the top */
    { par: 4, sol: [[15,0.56,0],[350,0.04,0],[8,1,0]], tee: [0, 0.5], cup: [0.7, 8.8], aim0: 20, shape: rect(-1.4, 0, 1.4, 9.6),
      ramps: [{ x0: 0.6, z0: 2.6, x1: 1.4, z1: 3.8, axis: 'z', h0: 0, h1: 0.2 }, { x0: -1.4, z0: 6.2, x1: -0.6, z1: 7.4, axis: 'z', h0: 0.2, h1: 0.4 }],
      tiers: [{ poly: rect(-1.5, 3.8, 1.5, 9.7), h: 0.2 }, { poly: rect(-1.5, 7.4, 1.5, 9.7), h: 0.4 }],
      inner: [[[-1.4, 3.8], [0.6, 3.8]], [[-0.6, 7.4], [1.4, 7.4]]],
      movers: [{ kind: 'orbit', x: 0, z: 5, rx: 0.8, rz: 0.5, r: 0.15, w: 1.6, phase: 0, look: 'shark' }], tubes: [{ a: [1.0, 6.7], b: [-0.9, 8.3], dir: 90 }],
      zones: [sand(rect(-1.4, 1.2, -0.3, 2.0))], posts: [BARREL(0.0, 8.7)], bumps: [{ x: 0, z: 6.4, r: 0.35, h: 0.1 }] },
    /* 12 three islands: walk the planks (no rails!) or take the cave from the middle island */
    { par: 4, sol: [[357,0.76,0],[350,0.08,0],[10,1,0]], tee: [0, 0.5], cup: [0.6, 9.6], aim0: 0,
      floors: [rect(-1.2, 0, 1.2, 2.6), rect(-0.3, 2.5, 0.3, 4.5), rect(-1.4, 4.4, 1.4, 6.8), rect(0.6, 6.7, 1.2, 8.3), rect(-1.2, 8.2, 1.4, 10.4)],
      walls: [[[-0.3, 2.6], [-1.2, 2.6], [-1.2, 0], [1.2, 0], [1.2, 2.6], [0.3, 2.6]],
        [[-0.3, 4.4], [-1.4, 4.4], [-1.4, 6.8], [0.6, 6.8]], [[1.2, 6.8], [1.4, 6.8], [1.4, 4.4], [0.3, 4.4]],
        [[0.6, 8.2], [-1.2, 8.2], [-1.2, 10.4], [1.4, 10.4], [1.4, 8.2], [1.2, 8.2]]],
      tubes: [{ a: [-1.0, 5.6], b: [-0.8, 9.0], dir: 90 }],
      bumps: [{ x: 0.2, z: 5.6, r: 0.45, h: 0.15 }], zones: [sand(rect(-1.2, 9.6, -0.2, 10.4))], posts: [BARREL(-0.6, 1.4)] },
    /* 13 the hold: the long gangplank or the cave up to the top deck, then past the drawbridge and down */
    { par: 4, crazy: true, sol: [[10,0.76,0],[84,0.56,0],[26,0.56,0]], tee: [0.4, 0.5], cup: [0.3, 8.3], aim0: 0, shape: rect(-1.8, 0, 1.8, 9.2),
      ramps: [{ x0: -1.8, z0: 1.4, x1: -1.2, z1: 5.0, axis: 'z', h0: 0, h1: 0.4 }],
      tiers: [{ poly: rect(-1.2, 3.4, 1.9, 7.0), h: 0.4 }, { poly: rect(-1.9, 5.0, -1.2, 7.0), h: 0.4 }],
      inner: [[[-1.2, 1.4], [-1.2, 3.4], [1.8, 3.4]], [[-1.8, 7.0], [-0.2, 7.0]], [[0.8, 7.0], [1.8, 7.0]]],
      tubes: [{ a: [1.1, 2.4], b: [1.1, 4.0], dir: 0 }],
      movers: [{ kind: 'gate', ax: 0.05, az: 6.75, bx: 0.55, bz: 6.75, len: 0.25, ang: 90, period: 3, phase: 0, look: 'crate' }, { kind: 'spin', x: -0.3, z: 4.9, len: 0.45, blades: 2, w: 1.3, phase: 0, look: 'capstan' }],
      zones: [lagoon(rect(-1.8, 8.4, -0.6, 9.2)), sand(rect(0.6, 0.9, 1.8, 1.5))],
      bumps: [{ x: -0.5, z: 1.6, r: 0.45, h: 0.18 }, { x: 1.2, z: 8.2, r: 0.4, h: 0.12 }], posts: [BARREL(1.3, 6.2)] },
    /* 14 the sea locks: three lock gates stepping down to the harbour, swinging in a green wave; one well-timed putt runs all three, or lock through one basin at a time */
    { par: 3, sol: [[178,0.96,0.5]], tee: [0, 0.5], cup: [-0.72, 8.0], aim0: 0,
      shape: rect(-1.1, 0, 1.1, 10.4),
      tiers: [{ poly: rect(-1.2, -0.1, 1.2, 2.6), h: 0.36 }, { poly: rect(-1.2, 2.6, 1.2, 5.0), h: 0.24 }, { poly: rect(-1.2, 5.0, 1.2, 7.4), h: 0.12 }],
      inner: [[[-1.1, 2.6], [-0.3, 2.6]], [[0.3, 2.6], [1.1, 2.6]], [[-1.1, 5.0], [-0.3, 5.0]], [[0.3, 5.0], [1.1, 5.0]], [[-1.1, 7.4], [-0.3, 7.4]], [[0.3, 7.4], [1.1, 7.4]]],
      movers: [
      { kind: 'gate', ax: -0.6, az: 2.35, bx: 0.6, bz: 2.35, len: 0.26, ang: 90, period: 3.2, phase: 0, look: 'bridge' },
      { kind: 'slide', ax: -0.65, az: 4.74, bx: 0.65, bz: 4.74, r: 0.15, period: 3.8, phase: 1.53, rest: 0.35, look: 'crab' },
      { kind: 'gate', ax: -0.6, az: 7.15, bx: 0.6, bz: 7.15, len: 0.26, ang: 90, period: 3.2, phase: 2.88, look: 'bridge' },
    ],
      zones: [sand(rect(0.55, 2.7, 1.1, 4.2)), lagoon(rect(-1.1, 5.1, -0.55, 6.6))], posts: [BARREL(-0.2, 8.45)] },
    /* 15 treasure vault: through a drawbridge off the top deck, across the cannon deck, down to the vault */
    { par: 4, crazy: true, sol: [[24.5,0.6,0],[89,0.52,0],[51.25,0.58,0.5]], tee: [0, 0.5], cup: [-0.8, 8.6], shape: rect(-1.6, 0, 1.6, 9.4),
      tiers: [{ poly: rect(-1.7, -0.1, 1.7, 3), h: 0.4 }, { poly: rect(-1.7, 3, 1.7, 6.2), h: 0.2 }],
      inner: [[[-1.6, 3], [-1.2, 3]], [[-0.6, 3], [0.6, 3]], [[1.2, 3], [1.6, 3]], [[-1.6, 6.2], [-0.4, 6.2]], [[0.4, 6.2], [1.6, 6.2]]],
      movers: [
      { kind: 'gate', ax: -1.15, az: 2.75, bx: -0.65, bz: 2.75, len: 0.2, ang: 90, period: 3, phase: 0, look: 'crate' },
      { kind: 'gate', ax: 1.15, az: 2.75, bx: 0.65, bz: 2.75, len: 0.2, ang: 90, period: 3.4, phase: 1.5, look: 'crate' },
      { kind: 'slide', ax: -1, az: 4.4, bx: 1, bz: 4.4, r: 0.15, period: 2.4, phase: 0, look: 'cannon' },
    ],
      tubes: [{ a: [1.15, 5.6], b: [1.0, 7.0], dir: 0 }],
      zones: [lagoon(rect(0.3, 8.0, 1.6, 9.4)), sand(rect(-1.6, 6.8, -0.6, 7.4))],
      bumps: [{ x: -0.1, z: 7.6, r: 0.4, h: 0.14 }], posts: [BARREL(-0.4, 1.6), ANCHOR(-1.1, 5.4)] },
    /* 16 storm the fort: over the drawbridge and in at the gate, where the sally port tunnels under the keep to the green; or the long way round the beach end of the moat */
    { par: 3, crazy: true, sol: [[0,0.84,0],[48,0.92,0]], tee: [0, 0.5], cup: [-1.1, 8.5], aim0: 0,
      shape: [[-1.8, 0], [1.8, 0], [1.8, 3.0], [1.8, 4.2], [1.8, 6.4], [1.8, 9.2], [-1.8, 9.2], [-1.8, 6.4], [-1.8, 4.2], [-1.8, 3.0]],
      ramps: [{ x0: -0.35, z0: 3.0, x1: 0.35, z1: 4.2, axis: 'z', h0: 0, h1: 0.3 }],
      tiers: [{ poly: rect(-1.2, 4.2, 1.2, 6.4), h: 0.3 }],
      inner: [[[-0.6, 5.1], [-0.6, 4.2], [-1.2, 4.2], [-1.2, 6.4], [1.2, 6.4], [1.2, 4.2], [0.6, 4.2], [0.6, 5.1], [-0.6, 5.1]]],
      zones: [lagoon(rect(-1.8, 3.0, -0.35, 4.2)), lagoon(rect(0.35, 3.0, 1.2, 4.2)), sand(rect(1.2, 3.0, 1.8, 4.2))],
      tubes: [{ a: [0, 4.7], b: [0.9, 6.9], dir: 300, keep: 0.2, add: 0.6 }],
      posts: [TOWER(-0.9, 4.5), TOWER(0.9, 4.5), TOWER(-0.9, 6.1), TOWER(0.9, 6.1), BARREL(1.5, 6.75)],
      bumps: [{ x: -0.3, z: 7.9, r: 0.6, h: 0.08 }] },
    /* 17 the skull rock green: 13 m past the skull's shadow, over two long ridges to a cup tucked behind a hollow */
    { par: 3, sol: [[0,0.9,0]], tee: [0.8, 0.5], cup: [-0.9, 12.3], shape: rect(-2.2, 0, 2.2, 13.3),
      tiers: [{ poly: rect(-2.3, -0.1, 2.3, 13.4), h: 0, sx: 0.022 }],
      bumps: [{ x: -0.8, z: 3.6, r: 2.0, h: 0.16 }, { x: 1.0, z: 7.4, r: 2.2, h: 0.14 }, { x: -0.6, z: 10.4, r: 1.2, h: -0.12 }, { x: 1.2, z: 11.6, r: 0.9, h: 0.06 }],
      zones: [sand(rect(1.4, 4.4, 2.2, 5.6)), lagoon(rect(-2.2, 7.6, -1.6, 9.4))], posts: [ANCHOR(1.8, 1.4)] },
    /* 18 skull island: jump the creek off the gangplank, feed the skull's cave (or take the plank up the far shore) to the terrace, then the rail-less bridge to the summit green */
    { par: 4, crazy: true, sol: [[6,1,0],[174,1,0]], tee: [0, 0.5], cup: [-0.9, 11.6], aim0: 0,
      shape: [[-2, 0], [2, 0], [2, 3.0], [2, 7.6], [2, 9.0], [2, 10.2], [2, 12.6], [-2, 12.6], [-2, 10.2], [-2, 9.0], [-2, 7.6], [-2, 3.0]],
      ramps: [{ x0: -0.4, z0: 1.8, x1: 0.4, z1: 3.0, axis: 'z', h0: 0, h1: 0.25 }, { x0: -2, z0: 6.4, x1: -1.3, z1: 7.6, axis: 'z', h0: 0, h1: 0.25 },
        { x0: -0.35, z0: 9.0, x1: 0.35, z1: 10.2, axis: 'z', h0: 0.25, h1: 0.4 }],
      tiers: [{ poly: rect(-2.1, 7.6, 2.1, 9.0), h: 0.25 }, { poly: rect(-2.1, 10.2, 2.1, 12.7), h: 0.4 }],
      inner: [[[-1.3, 7.6], [2, 7.6]], [[-2, 9.0], [-0.4, 9.0]], [[0.4, 9.0], [2, 9.0]], [[-2, 10.2], [-0.4, 10.2]], [[0.4, 10.2], [2, 10.2]]],
      zones: [lagoon(rect(-2, 3.0, 1.2, 3.55)), sand(rect(-1.0, 3.55, 1.0, 5.0)), lagoon(rect(-2, 9.0, -0.35, 10.2)), lagoon(rect(0.35, 9.0, 2, 10.2))],
      tubes: [{ a: [0.7, 6.0], b: [1.3, 8.3], dir: 270, keep: 0.2, add: 0.6 }],
      posts: [{ x: 0.7, z: 6.6, r: 0.3, top: 0.5, look: 'skull' }, BARREL(1.2, 11.9)],
      bumps: [{ x: -0.6, z: 5.6, r: 0.6, h: 0.14 }, { x: -0.45, z: 11.0, r: 0.5, h: 0.1 }] },
  ] };
})());
