/* world 5, course 25, pirate cove by moonlight: the masterpiece. The galleon and the smugglers'
   fort stacked in layers: decks over decks, chained treasure-cave tubes, switchback gangplanks and
   drawbridges guarding every drop. Each hole's `sol` is printed by `node scripts/solve.cjs --hole 25-N`. */
registerWorld(25, (() => {
  const BARREL = (x, z, r = 0.14) => ({ x, z, r, top: 0.26, look: 'barrel' });
  const ANCHOR = (x, z) => ({ x, z, r: 0.1, top: 0.3, look: 'anchor' });
  const sand = poly => ({ surf: 'sand', poly });
  const lagoon = poly => ({ surf: 'water', poly });
  /* points on a circle, from angle a0 to a1 in degrees (0 is +z, 90 is +x), for round whirlpool walls */
  const arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + dsin(a) * r, cz + dcos(a) * r]; });
  const PEG = (x, z) => ({ x, z, r: 0.07, top: 0.2, look: 'peg' });
  const MAST = (x, z) => ({ x, z, r: 0.09, top: 1.3, look: 'mast' });
  const TOWER = (x, z) => ({ x, z, r: 0.16, top: 0.5, look: 'tower' });
  /* one spoke of the ship's wheel at heading a, from r0 to r1 out of its hub */
  const SPOKE = (a, r0, r1) => { const x = dsin(a * Math.PI / 180), z = dcos(a * Math.PI / 180); return [[x * r0, 3.2 + z * r0], [x * r1, 3.2 + z * r1]]; };
  return { holes: [
    /* 1 the moonlit dock green: 9 m, up a long gentle swell and down past two barrels in the way to a cup on a quiet shelf, with a beach behind it */
    { par: 2, sol: [[330,0.97,0]], tee: [0.5, 0.5], cup: [-0.7, 9.0], shape: rect(-1.8, 0, 1.8, 9.8),
      tiers: [{ poly: rect(-1.9, -0.1, 1.9, 9.9), h: 0, sx: 0.015 }],
      bumps: [{ x: 0.2, z: 4.4, r: 1.6, h: 0.12 }, { x: 1.0, z: 7.4, r: 1.0, h: -0.08 }],
      zones: [sand(rect(1.2, 8.4, 1.8, 9.8)), sand(rect(-1.8, 9.4, 1.2, 9.8))], posts: [BARREL(-0.3, 6.3), BARREL(-0.62, 6.5)] },
    /* 2 the three planks: hand-wide, middling or broad over the first channel, and three more the other way about over the second, so the brave plank and the safe one lie in one line. Pick your pair */
    { par: 3, sol: [[3,0.875,0],[-177.95,0.1,0]], tee: [-0.2, 0.5], cup: [1.0, 8.8], aim0: 0,
      floors: [rect(-1.6, 0, 1.6, 2.3), rect(-1.18, 2.2, -0.82, 4.0), rect(-0.24, 2.2, 0.28, 4.0), rect(0.7, 2.2, 1.5, 4.0), rect(-1.6, 3.9, 1.6, 5.8), rect(-1.5, 5.7, -0.7, 7.5), rect(-0.28, 5.7, 0.24, 7.5), rect(0.82, 5.7, 1.18, 7.5), rect(-1.6, 7.4, 1.6, 9.7)],
      walls: [[[-1.18, 2.3], [-1.6, 2.3], [-1.6, 0], [1.6, 0], [1.6, 2.3], [1.5, 2.3]], [[0.7, 2.3], [0.28, 2.3]], [[-0.24, 2.3], [-0.82, 2.3]], [[1.5, 3.9], [1.6, 3.9], [1.6, 5.8], [1.18, 5.8]], [[-1.18, 3.9], [-1.6, 3.9], [-1.6, 5.8], [-1.5, 5.8]], [[-0.82, 3.9], [-0.24, 3.9]], [[0.28, 3.9], [0.7, 3.9]], [[-0.7, 5.8], [-0.28, 5.8]], [[0.24, 5.8], [0.82, 5.8]],
        [[-1.5, 7.4], [-1.6, 7.4], [-1.6, 9.7], [1.6, 9.7], [1.6, 7.4], [1.18, 7.4]], [[-0.7, 7.4], [-0.28, 7.4]], [[0.24, 7.4], [0.82, 7.4]]],
      zones: [sand(rect(-1.6, 8.4, -0.9, 9.7))], posts: [BARREL(0.1, 8.5)] },
    /* 3 the waterspouts: two loops in a row, each with a reef to go round for anybody who comes at it too softly. Hard enough, twice, and you are on the green */
    { par: 4, sol: [[216,1,0],[301.5,0.8,0],[286.5,0.885,0]], tee: [0.3, 0.5], cup: [0.3, 10.1], aim0: 340,
      shape: [[-1.4, 0], [1.6, 0], [1.6, 11], [-1.4, 11]],
      inner: [[[-1.4, 3.0], [-0.98, 3.4], [-0.98, 5.0]], [[0.3, 2.6], [-0.38, 3.4], [-0.38, 5.0], [0.7, 5.0]], [[1.6, 3.6], [0.95, 3.6]], [[1.6, 6.4], [1.18, 6.8], [1.18, 8.4]], [[-0.1, 6.0], [0.58, 6.8], [0.58, 8.4], [-0.5, 8.4]], [[-1.4, 7.1], [-0.75, 7.1]]],
      tubes: [{ a: [-0.78, 4.1], b: [-0.575, 4.1], dir: 0, loop: 0.4, min: 2.2, keep: 0.8 }, { a: [0.98, 7.5], b: [0.775, 7.5], dir: 0, loop: 0.4, min: 2.2, keep: 0.8 }], posts: [PEG(-0.53, 3.72), PEG(0.73, 7.12), BARREL(-0.4, 9.7)],
      zones: [lagoon(rect(0.5, 3.7, 0.95, 4.3)), lagoon(rect(-0.75, 7.2, -0.3, 7.8)), sand(rect(-1.4, 8.9, -0.8, 10.2))] },
    /* 4 the spiral keep: four legs round the outside, up a plank on each, to the courtyard on top; or storm the breach, straight up the steep ramp on the far side */
    { par: 3, sol: [[350,0.96,0],[174,0.64,0]], tee: [0, 0.5], cup: [3.1, 1.6], aim0: 0,
      shape: [[-0.45, 0], [0.3, 0], [0.45, 0], [1.6, 0], [2.8, 0], [4.55, 0], [4.55, 4.6], [4.05, 5.1], [0.05, 5.1], [-0.45, 4.6]],
      inner: [[[0.45, 0], [0.45, 4.2], [2.34, 4.2]], [[2.86, 4.2], [3.65, 4.2], [3.65, 0.9], [1.35, 0.9], [1.35, 3.0]], [[4.05, 0], [4.55, 0.5]], [[0.45, 0.5], [0.95, 0]]],
      ramps: [{ x0: 0.45, z0: 4.2, x1: 1.65, z1: 5.1, axis: 'x', h0: 0, h1: 0.11 }, { x0: 3.65, z0: 2.6, x1: 4.55, z1: 3.8, axis: 'z', h0: 0.22, h1: 0.11 }, { x0: 1.6, z0: 0, x1: 2.8, z1: 0.9, axis: 'x', h0: 0.33, h1: 0.22 },
        { x0: 0.45, z0: 1.2, x1: 1.35, z1: 2.4, axis: 'z', h0: 0.33, h1: 0.44 }, { x0: 2.34, z0: 2.9, x1: 2.86, z1: 4.2, axis: 'z', h0: 0.44, h1: 0.11 }],
      tiers: [{ poly: rect(1.65, 4.2, 4.6, 5.2), h: 0.11 }, { poly: rect(3.65, 3.8, 4.6, 5.2), h: 0.11 }, { poly: rect(2.8, -0.1, 4.6, 2.6), h: 0.22 }, { poly: rect(0.45, -0.1, 1.6, 1.2), h: 0.33 }, { poly: rect(0.45, 2.4, 1.35, 4.2), h: 0.44 }, { poly: rect(1.35, 0.9, 3.65, 4.2), h: 0.44 }],
      posts: [BARREL(2.75, 2.1)] },
    /* 5 the rum barrel run: up the gangplank, the tide carries it round the hairpin on the deck and along the
       plank, off the end into the rum whirlpool, down the cave at its eye and out into the treasure whirlpool, round and round into the cup */
    { par: 3, auto: true, sol: [[0,0.92,0]], tee: [0, 0.5], cup: [-4.5, 4.5], aim0: 0,
      floors: [rect(-0.35, 0, 0.35, 7.9), rect(-2.2, 7.0, 0.35, 7.9), rect(-2.2, 2.6, -1.5, 7.9), arc(-1.85, 2.0, 0.95, 0, 360, 24), rect(-5.9, 2.7, -3.1, 6.3)],
      walls: [[[-0.35, 0], [0.35, 0], [0.35, 7.1], [-0.45, 7.9], [-1.4, 7.9], [-2.2, 7.1], [-2.2, 2.88], ...arc(-1.85, 2.0, 0.947, -21.7, -338.3, 18),
        [-1.5, 2.88], [-1.5, 7.0], [-0.35, 7.0], [-0.35, 0]], ring(rect(-5.9, 2.7, -3.1, 6.3))],
      ramps: [{ x0: -0.35, z0: 1.4, x1: 0.35, z1: 3.0, axis: 'z', h0: 0, h1: 0.3 }],
      tiers: [{ poly: rect(-0.4, 3.0, 0.4, 7.95), h: 0.3 }, { poly: rect(-2.25, 6.95, 0.4, 7.95), h: 0.3 }, { poly: rect(-2.25, 3.0, -1.45, 7.95), h: 0.3 }],
      zones: [{ push: [0, 0.8], poly: rect(-0.35, 3.0, 0.35, 7.0) }, { push: [-0.8, 0], poly: rect(-1.5, 7.0, -0.35, 7.9) }, { push: [-0.8, -1.2], poly: rect(-2.2, 7.0, -1.5, 7.9) }, { push: [0, -1.2], poly: rect(-2.2, 3.0, -1.5, 7.0) }],
      drains: [{ x: -1.85, z: 2.0, r: 1.1, depth: 0.32, flat: 0.13 }, { x: -4.5, z: 4.5, r: 1.3, depth: 0.32 }],
      tubes: [{ a: [-1.85, 2.0], b: [-4.5, 3.1], dir: 40, keep: 0, add: 0.9 }] },
    /* 6 the shark's circle: three sharks swim round and round the flag. Round the corner of the quay, off the ledge, across the bay, and in between a tail and a fin */
    { par: 3, sol: [[285,0.625,0],[-5.56,0.21,0]], tee: [3.2, 1.7], cup: [0, 6.2], aim0: 270,
      shape: [[-0.9, 0.7], [3.8, 0.7], [3.8, 2.6], [0.9, 2.6], [0.45, 3.2], [0.45, 4.35], ...arc(0, 6.2, 1.9, 166, -166, 30), [-0.45, 3.2], [-0.9, 2.6]],
      tiers: [{ poly: rect(-1, 0.6, 3.9, 2.6), h: 0.25 }], inner: [[[-0.9, 2.6], [-0.35, 2.6]], [[0.35, 2.6], [0.9, 2.6]]], posts: [BARREL(1.2, 1.3)],
      movers: [{ kind: 'orbit', x: 0, z: 6.2, rx: 0.74, r: 0.15, w: 1.65, phase: 0, look: 'shark' }, { kind: 'orbit', x: 0, z: 6.2, rx: 0.74, r: 0.15, w: 1.65, phase: 2.0944, look: 'shark' }, { kind: 'orbit', x: 0, z: 6.2, rx: 0.74, r: 0.15, w: 1.65, phase: 4.1888, look: 'shark' }], zones: [sand(arc(0, 6.2, 1.84, -40, 40, 10).concat(arc(0, 6.2, 1.3, 40, -40, 10)))] },
    /* 7 the anchor: down the shank, glance off the crown and ride the fluke round to the cup on its tip; the wrong fluke has a cave back to the stock */
    { par: 3, sol: [[2,1,0],[106,1,0]], tee: [0, 0.6], cup: [2.05, 4.75], aim0: 0,
      shape: [...arc(0, 0.8, 0.82, 329.2, 30.8, 18), [0.42, 2.3], [1.4, 2.3], [1.4, 3.0], [0.42, 3.0], ...arc(0, 5.6, 1.6, 15.2, 90, 8), [1.6, 4.2], [2.5, 4.2], ...arc(0, 5.6, 2.5, 90, 13, 9), [0, 7.65],
        ...arc(0, 5.6, 2.5, -13, -90, 9), [-2.5, 4.2], [-1.6, 4.2], ...arc(0, 5.6, 1.6, -90, -15.2, 8), [-0.42, 3.0], [-1.4, 3.0], [-1.4, 2.3], [-0.42, 2.3]],
      tiers: [{ poly: rect(1.5, 4.1, 2.6, 5.1), h: 0.16 }], ramps: [{ x0: 1.5, z0: 5.1, x1: 2.6, z1: 5.7, axis: 'z', h0: 0.16, h1: 0 }],
      posts: [BARREL(1.36, 6.9), BARREL(2.1, 5.45)],
      tubes: [{ a: [-2.05, 4.6], b: [1.1, 2.65], dir: 270, keep: 0, add: 1.0 }] },
    /* 8 the fort: two gangplanks to the battlements, then the cave or the guarded drop to the cellar green */
    { par: 5, sol: [[145.5,1,0],[197,1,0],[4.49,0.78,0]], tee: [-0.6, 0.5], cup: [-0.8, 9.4], aim0: 30, shape: rect(-1.6, 0, 1.6, 10.2),
      ramps: [{ x0: 0.9, z0: 1.8, x1: 1.6, z1: 3, axis: 'z', h0: 0, h1: 0.2 }, { x0: -1.6, z0: 4.4, x1: -0.9, z1: 5.6, axis: 'z', h0: 0.2, h1: 0.4 }],
      tiers: [{ poly: rect(-1.7, 3, 1.7, 8.2), h: 0.2 }, { poly: rect(-1.7, 5.6, 1.7, 8.2), h: 0.4 }],
      inner: [[[-1.6, 3], [0.9, 3]], [[-0.9, 5.6], [1.6, 5.6]], [[-1.6, 8.2], [0.4, 8.2]], [[1.2, 8.2], [1.6, 8.2]]],
      movers: [{ kind: 'gate', ax: 0.6, az: 7.95, bx: 1, bz: 7.95, len: 0.2, ang: 90, period: 2.6, phase: 0, look: 'crate' }],
      tubes: [{ a: [-1.2, 7.4], b: [0.9, 9.3], dir: 270, keep: 0.5 }],
      posts: [BARREL(-0.2, 4.2), BARREL(0.3, 6.6)], zones: [lagoon(rect(-0.2, 9.8, 0.6, 10.2)), sand(rect(-1.6, 1.4, -0.8, 2.2))], bumps: [{ x: 0.0, z: 9.0, r: 0.35, h: 0.1 }] },
    /* 9 the moonlit S: 13 m of green that swings round the bay and back, with water on the inside of both bends and a ridge between them */
    { par: 3, sol: [[18,1,0],[-6.28,0.33,0]], tee: [-0.4, 0.5], cup: [-0.7, 12.1], aim0: 4,
      shape: [[-1.4, 0], [1.4, 0], [1.4, 3.6], [2.7, 5.4], [2.7, 8.2], [1.4, 10], [1.4, 13], [-1.4, 13], [-1.4, 9.4], [0.1, 7.6], [0.1, 6.0], [-1.4, 4.4]],
      bumps: [{ x: 0.7, z: 3.4, r: 1.3, h: 0.12 }, { x: 2.0, z: 6.8, r: 1.0, h: 0.1 }, { x: -0.6, z: 10.4, r: 1.0, h: -0.08 }],
      zones: [lagoon([[0.1, 6.0], [0.1, 7.6], [-0.4, 8.2], [0.5, 8.1], [1.0, 7.4], [1.06, 6.4], [0.6, 5.6], [-0.4, 5.47]]), lagoon([[1.4, 10.0], [2.12, 9.0], [1.4, 9.5], [0.6, 10.3], [0.46, 11.2], [0.8, 12.0], [1.4, 12.2]])] },
    /* 10 the ship's wheel: four spokes to get past, open at the rim, at the hub, at the rim, at the hub. The flag is just over the wall from the tee, and all the way round */
    { par: 5, crazy: true, sol: [[78,1,0],[270,1,0],[350,0.825,0],[-19.43,0.16,0]], tee: [0, 1.2], cup: [-1.65, 2.5], aim0: 60,
      shape: arc(0, 3.2, 2.6, 180, -174, 59),
      inner: [arc(0, 3.2, 0.3, 0, 360, 10), SPOKE(144, 0.3, 1.9), SPOKE(72, 1.0, 2.6), SPOKE(0, 0.3, 1.9), SPOKE(-72, 1.0, 2.6), SPOKE(-144, 0.3, 2.6)],
      zones: [sand(arc(0, 3.2, 2.55, 20, 52, 6).concat(arc(0, 3.2, 2.0, 52, 20, 6)))], posts: [{ x: 0, z: 3.2, r: 0.12, top: 1.3, look: 'mast' }] },
    /* 11 the raft: ring the bell and three rafts come up out of the bay, lashed corner to corner with nothing at the edges; one long diagonal crosses all of them, or take them a raft at a time */
    { par: 5, sol: [[136.5,0.825,0],[1.25,0.35,0],[8.5,0.95,0],[69.5,0.77,0]], tee: [-0.7, 1.4], cup: [-0.6, 9.0], aim0: 118,
      floors: [rect(-1.3, 0, 1.3, 2.4), rect(-1.3, 6.6, 1.5, 9.8)],
      walls: [[[-0.95, 2.4], [-1.3, 2.4], [-1.3, 0], [1.3, 0], [1.3, 2.4], [0.05, 2.4]], [[1.0, 6.6], [1.5, 6.6], [1.5, 9.8], [-1.3, 9.8], [-1.3, 6.6], [0.1, 6.6]]],
      keys: [{ x: 0.85, z: 0.6, r: 0.13 }], doors: [{ line: [[-0.95, 2.4], [0.05, 2.4]], off: 0 }],
      bridges: [{ poly: rect(-0.95, 2.39, 0.05, 3.81), on: 0 }, { poly: rect(-0.4, 3.8, 0.6, 5.21), on: 0 }, { poly: rect(0.1, 5.2, 1.0, 6.61), on: 0 }],
      posts: [BARREL(0.4, 8.2), ANCHOR(-0.9, 7.4)], zones: [sand(rect(0.7, 8.8, 1.5, 9.8))] },
    /* 12 the riptide: two tide races run across the green in opposite directions, so read the drift, then carry the bank or wash up on a beach */
    { par: 2, sol: [[5.5,0.845,0]], tee: [0, 0.5], cup: [0.9, 9.5], aim0: 0,
      shape: [[-1.8, 0], [1.8, 0], [1.8, 6.6], [1.8, 7.8], [1.8, 10.4], [-1.8, 10.4], [-1.8, 7.8], [-1.8, 6.6]],
      zones: [{ push: [1.6, 0], poly: rect(-1.8, 2.2, 1.2, 3.2) }, sand(rect(1.2, 2.2, 1.8, 3.2)),
        { push: [-1.6, 0], poly: rect(-1.2, 4.4, 1.8, 6.0) }, sand(rect(-1.8, 4.4, -1.2, 6.0)), sand(rect(-1.8, 9.98, 1.8, 10.4))],
      ramps: [{ x0: -1.8, z0: 6.6, x1: 1.8, z1: 7.8, axis: 'z', h0: 0, h1: 0.2 }],
      tiers: [{ poly: rect(-1.9, 7.8, 1.9, 10.5), h: 0.2 }],
      bumps: [{ x: 0.1, z: 9.0, r: 0.6, h: 0.08 }], posts: [BARREL(1.1, 3.8), ANCHOR(-1.1, 3.8)] },
    /* 13 the capstan: time it past the turning capstan bar into the wheelhouse door and the tunnel drops it by the cup; or take the stairs, two decks down */
    { par: 3, crazy: true, sol: [[48,1,0],[12.85,0.21,0]], tee: [-0.3, 0.5], cup: [0.9, 9.1], aim0: 0,
      shape: [[-1.5, 0], [1.5, 0], [1.5, 4.4], [1.5, 6.8], [1.5, 9.8], [-1.5, 9.8], [-1.5, 6.8], [-1.5, 4.4]],
      tiers: [{ poly: rect(-1.6, -0.1, 1.6, 4.4), h: 0.4 }, { poly: rect(-1.6, 4.4, 1.6, 6.8), h: 0.2 }],
      ramps: [{ x0: 0.9, z0: 4.4, x1: 1.5, z1: 5.6, axis: 'z', h0: 0.4, h1: 0.2 }, { x0: -1.5, z0: 6.8, x1: -0.9, z1: 8.0, axis: 'z', h0: 0.2, h1: 0 }],
      inner: [[[-1.5, 4.4], [-0.65, 4.4], [-0.65, 3.7]], [[0.05, 3.7], [0.05, 4.4], [0.9, 4.4]], [[-0.65, 4.4], [0.05, 4.4]], [[-0.9, 6.8], [1.5, 6.8]]],
      movers: [{ kind: 'swing', x: 0.05, z: 3, len: 0.5, ang: 180, amp: 65, period: 2.6, phase: 0, look: 'sailboom' }],
      tubes: [{ a: [-0.3, 4.05], b: [0.4, 7.4], dir: 0, keep: 0, add: 0.8 }],
      zones: [sand(rect(-0.5, 5.2, 0.4, 6.0))], posts: [BARREL(-1.1, 5.0), BARREL(0.45, 8.75), BARREL(-0.6, 8.3)],
      bumps: [{ x: -0.2, z: 8.8, r: 0.5, h: 0.08 }] },
    /* 14 the tide creek: 14 m bow to stern, with a creek cut in from the port rail across all but the last yard; go round the end of it, over the long ridge, to a cup on the high side */
    { par: 3, sol: [[337.5,1,0],[268.5,0.625,0]], tee: [1.2, 0.5], cup: [1.2, 13.2], shape: rect(-2.4, 0, 2.4, 14.2), aim0: 345,
      tiers: [{ poly: rect(-2.5, -0.1, 2.5, 14.3), h: 0, sx: 0.018, sz: 0.006 }],
      bumps: [{ x: -0.2, z: 3.6, r: 1.8, h: 0.14 }, { x: -1.0, z: 10.2, r: 1.8, h: 0.14 }, { x: 0.2, z: 12.4, r: 1.0, h: -0.06 }],
      zones: [sand(rect(-2.4, 5.8, -1.9, 7.4)), lagoon([[2.4, 6.0], [-0.4, 6.1], [-0.9, 6.5], [-0.9, 7.1], [-0.4, 7.5], [2.4, 7.6]])], posts: [ANCHOR(2.0, 2.0), BARREL(-2.0, 12.6)] },
    /* 15 the rigging: floating decks joined by rail-less planks; the cave skips the first plank and lines you up for the second */
    { par: 4, crazy: true, sol: [[201,0.875,0],[110,0.25,0],[-1,0.625,0]], tee: [0, 0.5], cup: [0.2, 9.6], aim0: 0,
      floors: [rect(-1.0, 0, 1.0, 2.4), rect(-1.0, 2.3, -0.4, 4.1), rect(-1.6, 4.0, 0.4, 5.8), rect(0.3, 4.95, 1.7, 5.6), rect(1.0, 5.5, 1.7, 7.6), rect(-0.4, 7.5, 1.8, 10.4)],
      walls: [[[-0.4, 2.4], [1.0, 2.4], [1.0, 0], [-1.0, 0], [-1.0, 2.4]],
        [[-1.0, 4.0], [-1.6, 4.0], [-1.6, 5.8], [0.4, 5.8], [0.4, 5.6]], [[0.4, 4.95], [0.4, 4.0], [-0.4, 4.0]],
        [[1.0, 7.5], [-0.4, 7.5], [-0.4, 10.4], [1.8, 10.4], [1.8, 7.5], [1.7, 7.5]]],
      tubes: [{ a: [0.7, 2.0], b: [-1.2, 5.3], dir: 90, keep: 0, add: 0.9 }],
      zones: [sand(rect(-1.6, 4.05, -1.0, 4.6))], bumps: [{ x: 1.2, z: 8.6, r: 0.35, h: 0.1 }], posts: [BARREL(0.1, 1.5)] },
    /* 16 the kraken wakes: four arms reach out of the deep and sweep the arena about the flag, and its beak fills the doorway. Out of the cave and round the corner, pick a side, wait for the arm to go by, and slip in behind it */
    { par: 3, crazy: true, sol: [[227,0.98,0],[339.5,0.72,0]], tee: [2.9, 0.8], cup: [0, 6.95], aim0: 270,
      shape: [[-0.8, 0], [3.4, 0], [3.4, 1.4], [0.8, 1.4], [0.8, 2.7], [0.6, 3.4], ...arc(0, 6.1, 2.15, 155, -155, 28), [-0.6, 3.4], [-0.8, 2.7]],
      movers: [[135, 0], [45, 1.1], [-45, 2.2], [-135, 3.3]].map(([a, phase]) => ({ kind: 'swing', x: dsin(a * Math.PI / 180) * 1.62, z: 6.1 + dcos(a * Math.PI / 180) * 1.62, len: 0.9, ang: a + 180, amp: 66, period: 4.4, phase, look: 'tentacle' })),
      posts: [{ x: 0, z: 4.45, r: 0.28, top: 0.5, look: 'skull' }], zones: [lagoon(rect(0.7, 0, 1.7, 0.42))] },
    /* 17 the windlass houses: two round towers, and in each the big wheel turns like a revolving door. Step in behind a spoke, let it carry you round, and step out at your door */
    { par: 4, sol: [[42,0.625,0],[228.5,0.95,0],[39.5,0.97,0]], tee: [0, 0.5], cup: [-4.4, 7.6], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0], [0.6, 1.5], [0.35, 1.9], ...arc(0, 3.2, 1.25, 163.7, -73.7, 22), ...arc(-3.4, 3.2, 1.25, 73.7, 16.3, 6), [-3.05, 5.1], [-2.2, 5.5], [-2.2, 8.3], [-5.0, 8.3], [-5.0, 5.5], [-3.75, 5.1], ...arc(-3.4, 3.2, 1.25, 343.7, 106.3, 22), ...arc(0, 3.2, 1.25, -106.3, -163.7, 6), [-0.35, 1.9], [-0.6, 1.5]],
      movers: [{ kind: 'spin', x: 0, z: 3.2, len: 0.8, blades: 2, w: -0.9, phase: 0, look: 'wheel' }, { kind: 'spin', x: -3.4, z: 3.2, len: 0.8, blades: 2, w: 0.9, phase: -0.6, look: 'wheel' }],
      posts: [BARREL(-3.7, 7.0), ANCHOR(-2.7, 6.0)], zones: [sand(rect(-2.9, 7.3, -2.2, 8.3))] },
    /* 18 the harbour boss: ring the quay bell to drop the first drawbridge, cross into the fort, ring its bell to drop the second, and board the galleon for the flag in her bow, past the wheel. A
       hard, true putt over the powder keg in the corner of the fort jumps the water and needs no second bridge */
    { par: 5, crazy: true, sol: [[117,1,0],[70,1,0],[113,0.5,0],[188.5,0.855,0]], tee: [-0.8, 0.6], cup: [3.6, 1.7], aim0: 90,
      floors: [rect(-1.3, 0, 1.3, 2.6), rect(-1.6, 3.7, 1.4, 6.8), [[2.5, 7.4], [2.5, 2.7], [2.85, 1.6], [3.6, 0.5], [4.35, 1.6], [4.7, 2.7], [4.7, 7.4]]],
      walls: [[[-1.0, 2.6], [-1.3, 2.6], [-1.3, 0], [1.3, 0], [1.3, 2.6], [-0.3, 2.6]], [[-1.0, 3.7], [-1.6, 3.7], [-1.6, 6.8], [1.4, 6.8], [1.4, 6.5]], [[1.4, 5.9], [1.4, 4.9]], [[1.4, 4.2], [1.4, 3.7], [-0.3, 3.7]],
        [[2.5, 4.2], [2.5, 2.7], [2.85, 1.6], [3.6, 0.5], [4.35, 1.6], [4.7, 2.7], [4.7, 7.4], [2.5, 7.4], [2.5, 6.7]], [[2.5, 5.7], [2.5, 4.9]]],
      keys: [{ x: 0.9, z: 0.6, r: 0.13 }, { x: -0.65, z: 5.6, r: 0.13 }], doors: [{ line: [[-1.0, 2.6], [-0.3, 2.6]], off: 0 }, { line: [[1.4, 4.2], [1.4, 4.9]], off: 1 }],
      bridges: [{ poly: rect(-1.0, 2.59, -0.3, 3.71), on: 0 }, { poly: rect(1.39, 4.2, 2.51, 4.9), on: 1 }], kicks: [{ x: 1.1, z: 6.2, r: 0.2, up: 2.6 }],
      movers: [{ kind: 'spin', x: 3.6, z: 3.3, len: 0.5, blades: 2, w: 1.2, phase: 0, look: 'wheel' }],
      posts: [{ x: 0.1, z: 1.7, r: 0.3, top: 1.1, look: 'lighthouse' }, TOWER(-1.2, 6.4), BARREL(0.3, 4.9), MAST(3.6, 5.3), BARREL(4.1, 6.4)] },
  ] };
})());
