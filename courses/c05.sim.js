/* world 5, pirate cove: beach sand, lagoons, drawbridge gates, ship decks with gangplank ramps,
   cannonballs, barrel and anchor posts, the ship's wheel and treasure-cave tubes.
   Each hole's `sol` is printed by `node scripts/solve.cjs --hole 5-N`; holes-check replays it. */
registerWorld(5, (() => {
  const BARREL = (x, z, r = 0.14) => ({ x, z, r, top: 0.26, look: 'barrel' });
  const ANCHOR = (x, z) => ({ x, z, r: 0.1, top: 0.3, look: 'anchor' });
  const MAST = (x, z) => ({ x, z, r: 0.09, top: 1.3, look: 'mast' });
  const TOWER = (x, z) => ({ x, z, r: 0.16, top: 0.5, look: 'tower' });
  const PEG = (x, z) => ({ x, z, r: 0.07, top: 0.2, look: 'peg' });
  const sand = poly => ({ surf: 'sand', poly });
  const lagoon = poly => ({ surf: 'water', poly });
  /* points on a circle, from angle a0 to a1 in degrees (0 is +z, 90 is +x), for round greens and bunkers */
  const arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + dsin(a) * r, cz + dcos(a) * r]; });
  /* a strip w wide from one point to another; X marks the spot with two, and the trail on a treasure map is a dash at each point */
  const strip = (ax, az, bx, bz, w) => { const k = w / 2 / Math.sqrt((bx - ax) * (bx - ax) + (bz - az) * (bz - az)), nx = (bz - az) * k, nz = (ax - bx) * k; return [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]]; };
  const X_MARK = (x, z, k = 0.42) => [sand(strip(x - k, z - k, x + k, z + k, 0.17)), sand(strip(x - k, z + k, x + k, z - k, 0.17))];
  const TRAIL = pts => pts.slice(1).map((p, i) => { const q = pts[i]; return { surf: 'fast', poly: strip(q[0], q[1], q[0] + (p[0] - q[0]) * 0.6, q[1] + (p[1] - q[1]) * 0.6, 0.1) }; });
  return { holes: [
    /* 1 the crescent beach: a long curve of sandbar round the lagoon, with a sea wall all along the outside and nothing but water on the inside; lay up to the bend, past the anchor, and lay up again */
    { par: 3, sol: [[25.5,1,0],[-161.66,0.1,0]], tee: [-0.1, 0.95], cup: [6.6, 4.5], aim0: 0,
      shape: arc(4.3, 0.6, 5.2, -92, 38, 26).concat(arc(4.3, 0.6, 3.0, 38, -92, 20)),
      zones: [lagoon(arc(4.3, 0.6, 3.75, -76, 37, 20).concat(arc(4.3, 0.6, 2.98, 37, -76, 20))), sand(arc(4.3, 0.6, 5.15, -20, 4, 6).concat(arc(4.3, 0.6, 4.65, 4, -20, 6)))],
      bumps: [{ x: 1.05, z: 3.9, r: 0.9, h: 0.1 }], posts: [ANCHOR(2.38, 4.98)] },
    /* 2 the humpback bridge: straight over the lagoon on a narrow bridge with no rails, or the long way round the beach end; then round the end of the harbour wall to the flag */
    { par: 3, sol: [[33,0.875,0],[49.5,0.72,0]], tee: [0, 0.5], cup: [0.8, 8.6], aim0: 0, shape: rect(-1.5, 0, 1.5, 9.4),
      ramps: [{ x0: -0.25, z0: 1.9, x1: 0.25, z1: 2.9, axis: 'z', h0: 0, h1: 0.2 }, { x0: -0.25, z0: 4.1, x1: 0.25, z1: 5.1, axis: 'z', h0: 0.2, h1: 0 }],
      tiers: [{ poly: rect(-0.25, 2.9, 0.25, 4.1), h: 0.2 }],
      zones: [lagoon([[-1.5, 2.5], [-0.9, 2.62], [-0.25, 2.7], [-0.25, 4.3], [-0.9, 4.42], [-1.5, 4.5]]),
        lagoon([[0.25, 2.7], [0.62, 2.74], [0.86, 2.95], [0.96, 3.5], [0.86, 4.05], [0.62, 4.26], [0.25, 4.3]]), sand(rect(-1.5, 6.0, -0.5, 6.9))],
      inner: [[[-0.2, 7.2], [1.5, 7.2]]], bumps: [{ x: 0.4, z: 6.2, r: 0.7, h: 0.12 }], posts: [PEG(-0.42, 1.85), PEG(0.42, 1.85), PEG(-0.45, 5.15), PEG(0.45, 5.15), BARREL(0.15, 8.0)] },
    /* 3 board the ship: ring the bell on the quay to raise the gangplank, then over it and past the mast to the cup in the bow; a bank off the quay wall rings the bell and boards in one */
    { par: 3, sol: [[133.5,0.925,0],[40,0.74,0]], tee: [-0.6, 0.5], cup: [0.2, 7.7], aim0: 45,
      floors: [rect(-1.3, 0, 1.3, 3), [[-0.75, 4], [0.75, 4], [1.2, 5], [1.25, 6.6], [0.8, 7.9], [0, 8.9], [-0.8, 7.9], [-1.25, 6.6], [-1.2, 5]]],
      walls: [[[-0.35, 3], [-1.3, 3], [-1.3, 0], [1.3, 0], [1.3, 3], [0.35, 3]], [[0.35, 4], [0.75, 4], [1.2, 5], [1.25, 6.6], [0.8, 7.9], [0, 8.9], [-0.8, 7.9], [-1.25, 6.6], [-1.2, 5], [-0.75, 4], [-0.35, 4]]],
      keys: [{ x: 0.85, z: 1.9, r: 0.13 }], bridges: [{ poly: rect(-0.35, 2.99, 0.35, 4.01), on: 0 }], doors: [{ line: [[-0.35, 3], [0.35, 3]], off: 0 }],
      posts: [MAST(0, 6.1), BARREL(-0.75, 5.4), BARREL(0.8, 6.6)], zones: [sand(rect(-1.3, 1.7, -0.5, 2.6))] },
    /* 4 the broadside: up the length of a galleon's side while her guns fire across the lane one after another, round her bow, and back down the far side under one more to the flag */
    { par: 3, sol: [[1.5,0.925,0],[138.5,1,0]], tee: [0.3, 0.5], cup: [-2.2, 1.7], aim0: 0,
      shape: [[-0.5, 0], [1.0, 0], [1.0, 7.0], [0.2, 8.0], [-1.8, 8.0], [-2.6, 7.0], [-2.6, 1.2], [-0.5, 1.2]],
      inner: [ring([[-0.5, 1.2], [-0.5, 5.4], [-0.62, 6.0], [-0.85, 6.5], [-1.08, 6.0], [-1.2, 5.4], [-1.2, 1.2]])], tiers: [{ poly: rect(-1.2, 1.2, -0.5, 6.4), h: 0.12 }],
      movers: [{ kind: 'slide', ax: -0.22, az: 2.2, bx: 0.72, bz: 2.2, r: 0.15, period: 3.4, phase: 0, rest: 0.4, look: 'cannon' }, { kind: 'slide', ax: 0.72, az: 3.7, bx: -0.22, bz: 3.7, r: 0.15, period: 3.4, phase: 0.9, rest: 0.4, look: 'cannon' },
        { kind: 'slide', ax: -0.22, az: 5.2, bx: 0.72, bz: 5.2, r: 0.15, period: 3.4, phase: 1.8, rest: 0.4, look: 'cannon' }, { kind: 'slide', ax: -1.48, az: 4.4, bx: -2.32, bz: 4.4, r: 0.15, period: 2.8, phase: 0.5, look: 'barrel' }],
      zones: [sand(rect(-2.6, 5.2, -1.85, 6.2))], posts: [MAST(-0.85, 2.2), MAST(-0.85, 4.6), BARREL(-1.95, 2.75), BARREL(-1.55, 2.0)] },
    /* 5 the treasure map: X marks the spot, twice. Dig up the key first and the gate on the dune path opens; the straight way back to the path runs over the false X, and its pit drops you on the far beach */
    { par: 4, sol: [[217.5,0.675,0],[107,0.875,0],[50,0.97,0]], tee: [0, 0.6], cup: [-1.3, 7.6], aim0: 322,
      shape: [[-1.0, 0], [1.0, 0], [1.5, 1.2], [2.3, 2.2], [2.5, 4.2], [2.3, 6.4], [1.6, 8.2], [0.2, 8.9], [-1.6, 8.6], [-2.4, 7.2], [-2.4, 6.4], [-2.5, 5.0], [-2.1, 3.0], [-1.4, 1.4]],
      tiers: [{ poly: rect(-2.6, 6.4, 2.6, 9), h: 0.22 }], ramps: [{ x0: 0.7, z0: 5.2, x1: 2.6, z1: 6.4, axis: 'z', h0: 0, h1: 0.22 }], inner: [[[-2.4, 6.4], [0.7, 6.4], [0.7, 4.9]]],
      keys: [{ x: -1.5, z: 2.5, r: 0.15 }], doors: [{ line: [[0.7, 4.9], [2.43, 4.9]], off: 0 }],
      zones: [...X_MARK(-0.6, 3.6), ...X_MARK(-1.3, 7.6), ...TRAIL([[-0.6, 1.5], [-0.1, 2.3], [0.6, 2.9], [1.0, 3.7], [1.2, 4.5], [1.4, 5.4], [1.4, 6.2], [1.0, 6.9], [0.3, 7.3], [-0.5, 7.5]]), lagoon(arc(1.9, 3.7, 0.4, 0, 360, 14)), lagoon([[-2.3, 4.0], [-2.42, 4.6], [-2.0, 4.95], [-1.5, 4.85], [-1.1, 4.5], [-0.97, 4.0], [-1.15, 3.5], [-1.55, 3.3], [-2.17, 3.36]])],
      tubes: [{ a: [-0.6, 3.6], b: [1.6, 2.4], dir: 200, keep: 0, add: 0.9 }],
      posts: [{ x: 0.15, z: 3.9, r: 0.28, top: 0.5, look: 'skull' }, BARREL(-0.6, 7.9), ANCHOR(0.9, 8.1)] },
    /* 6 skee-ball: roll it up the ramp and over the lip onto the scoring board; short drops far from the flag, the sides drop behind the wall, and the top pocket between the pegs drops you beside the cup */
    { par: 3, sol: [[0,0.84,0],[54,0.76,0]], tee: [0, 1.25], cup: [-2.95, 0.98], aim0: 0,
      floors: [rect(-0.6, 0.75, 0.6, 3), rect(-1.2, 2.95, 1.2, 6.2), rect(-3.4, 0.5, -1.5, 5.6)],
      walls: [[[-0.6, 3], [-0.6, 0.75], [0.6, 0.75], [0.6, 3], [1.2, 3], [1.2, 4.2], [1.2, 5.2], [1.2, 6.2], [-1.2, 6.2], [-1.2, 5.2], [-1.2, 4.2], [-1.2, 3], [-0.6, 3]], ring(rect(-3.4, 0.5, -1.5, 5.6))],
      inner: [[[-3.4, 2.5], [-2.15, 2.5]]],
      ramps: [{ x0: -0.6, z0: 2.1, x1: 0.6, z1: 3.0, axis: 'z', h0: 0, h1: 0.24 }],
      tiers: [{ poly: rect(-1.3, 3.5, 1.3, 6.3), h: -0.385, sz: 0.11 }],
      zones: [sand(rect(-3.4, 4.0, -2.5, 4.8))],
      posts: [PEG(-0.24, 5.45), PEG(0.24, 5.45), BARREL(-2.42, 1.42)],
      tubes: [{ a: [0, 4.4], b: [-3.0, 5.2], dir: 90, keep: 0, add: 0.6 }, { a: [-0.7, 5.0], b: [-3.0, 3.5], dir: 90, keep: 0, add: 0.7 }, { a: [0.7, 5.0], b: [-3.0, 3.0], dir: 90, keep: 0, add: 0.7 }, { a: [0, 5.8], b: [-1.85, 2.2], dir: 180, keep: 0, add: 0.55 }] },
    /* 7 the powder run: along the jetty, up and over the loop, off the plank with a bang, over the creek and into the whirlpool, which spins it round and round into the cup */
    { par: 3, auto: true, sol: [[0,0.66,0]], tee: [0, 0.5], cup: [-0.6, 6.1], aim0: 0,
      shape: [[-0.4, 0], [0.4, 0], [0.4, 4.0], [0.5, 4.95], ...arc(-0.6, 6.1, 1.5, 136, -212, 34), [-0.4, 3.85]],
      drains: [{ x: -0.6, z: 6.1, r: 1.5, depth: 0.36, flat: 0.12 }], kicks: [{ x: 0.1, z: 3.6, r: 0.2, up: 2.2 }],
      tubes: [{ a: [-0.1, 2.0], b: [0.1, 2.0], dir: 0, loop: 0.42, min: 1.6, keep: 0.85 }], zones: [lagoon(rect(-0.4, 3.85, 0.4, 4.2))] },
    /* 8 the dune sea: a long climb over the dunes to a shelf, then along it to the flag. Short, and the bank rolls you back down; long, and the shelf falls away to the sea */
    { par: 3, sol: [[354,0.875,0],[219,0.72,0]], tee: [0, 0.5], cup: [-3.9, 8.8], aim0: 0, shape: [[-2, 0], [2, 0], [2, 7.6], [2, 10.4], [-5, 10.4], [-5, 7.6], [-2, 7.6]],
      tiers: [{ poly: rect(-5.1, 7.6, 2.1, 10.5), h: 0.25 }], ramps: [{ x0: -2, z0: 6.3, x1: 2, z1: 7.6, axis: 'z', h0: 0, h1: 0.25 }],
      bumps: [{ x: 0.9, z: 3.2, r: 1.5, h: 0.16 }, { x: -1.1, z: 4.8, r: 1.1, h: -0.08 }, { x: 0.6, z: 8.9, r: 0.7, h: 0.08 }],
      zones: [sand(rect(-0.4, 5.0, 0.5, 5.8)), lagoon(rect(-1.4, 9.8, 2, 10.4)), sand(rect(-5, 9.6, -3.4, 10.4))], inner: [[[-2.3, 10.4], [-2.3, 8.75]]], posts: [ANCHOR(1.5, 8.2)] },
    /* 9 skull rock volcano: the cup is in the crater on top of the cone, and a skull stands dead in line with it; go by on one side, then pace it over the lip; short, and it rolls back down into the sand moat */
    { par: 3, crazy: true, sol: [[156,0.925,0],[-0.5,0.47,0]], tee: [0, 0.5], cup: [0, 5.0], shape: [[-0.7, 0], [0.7, 0], ...arc(0, 5.0, 1.9, 158.4, -158.4, 36)],
      bumps: [{ x: 0, z: 5.0, r: 0.85, h: 0.34 }, { x: 0, z: 5.0, r: 0.45, h: -0.12 }], posts: [{ x: 0, z: 2.7, r: 0.2, top: 0.45, look: 'skull' }],
      zones: [sand(arc(0, 5.0, 1.75, 0, 360, 36).concat(arc(0, 5.0, 1.3, 360, 0, 36)))] },
    /* 10 plinko: tap it off the top deck and it rattles down through the mooring posts; the middle slot runs on down to the flag, the other two are full of sand */
    { par: 3, sol: [[162,1,0],[29.5,0.47,0]], tee: [0.05, 0.5], cup: [0.6, 7.9], aim0: 0, shape: [[-1.3, 0], [1.3, 0], [1.3, 1.4], [1.3, 2.4], [1.3, 3.4], [1.3, 4.4], [1.3, 8.7], [-1.3, 8.7], [-1.3, 4.4], [-1.3, 3.4], [-1.3, 2.4], [-1.3, 1.4]],
      tiers: [{ poly: rect(-1.4, -0.1, 1.4, 1.4), h: 0.45 }, { poly: rect(-1.4, 1.4, 1.4, 4.4), h: 0.66, sz: -0.15 }],
      posts: [PEG(-0.9, 2.0), PEG(-0.3, 2.0), PEG(0.3, 2.0), PEG(0.9, 2.0), PEG(-1.13, 2.6), PEG(-0.6, 2.6), PEG(0, 2.6), PEG(0.6, 2.6), PEG(1.13, 2.6),
        PEG(-0.9, 3.2), PEG(-0.3, 3.2), PEG(0.3, 3.2), PEG(0.9, 3.2), PEG(-1.13, 3.8), PEG(-0.6, 3.8), PEG(0, 3.8), PEG(0.6, 3.8), PEG(1.13, 3.8), BARREL(0.2, 7.0)],
      inner: [[[-0.4, 4.4], [-0.4, 5.6]], [[0.4, 4.4], [0.4, 5.6]]],
      zones: [sand(rect(-1.3, 4.6, -0.4, 5.6)), sand(rect(0.4, 4.6, 1.3, 5.6)), lagoon(rect(-1.3, 7.3, -0.5, 8.7))] },
    /* 11 the smugglers' cave: one mouth in the cliff, three passages behind it, and your pace picks the one you ride. Firm comes out on the high ledge with a clear sight of the flag */
    { par: 3, sol: [[24,0.675,0],[100.5,0.925,0]], tee: [-0.9, 0.5], cup: [-0.9, 7.3], aim0: 22, shape: rect(-1.8, 0, 1.8, 8.2),
      inner: [[[-1.8, 3], [1.8, 3]], [[-0.5, 3], [-0.5, 5.2]], [[0.5, 3], [0.5, 5.2]], [[0.5, 5.2], [0.9, 5.2]], [[-1.3, 5.2], [-0.5, 5.2]], [[0.2, 8.2], [0.2, 6.9]]],
      tubes: [{ a: [0, 2.6], b: [0, 3.5], dir: 0, keep: 0.8, add: 0.4, outs: [{ under: 1.9, b: [-1.2, 3.4], dir: 0 }, { under: 2.45, b: [1.3, 5.6], dir: 0, keep: 0.3 }] }],
      zones: [sand(rect(-1.8, 3.8, -0.5, 4.6)), lagoon(rect(-0.4, 7.6, 0.15, 8.2))], posts: [BARREL(-0.15, 6.4), BARREL(-1.35, 6.4), ANCHOR(0.9, 1.4)] },
    /* 12 the kraken: over the lagoon gap into its arena, where five curling arms guard the mouth; ride a channel in along an arm or pick your way round to the next one */
    { par: 3, crazy: true, kraken: true, sol: [[174,0.8,0],[20,0.655,0]], tee: [0, 0.5], cup: [0, 6.6], aim0: 0,
      shape: [[-0.9, 0], [0.9, 0], [0.9, 3.4], ...arc(0, 6.6, 2.2, 154, -154, 30), [-0.9, 3.4]],
      inner: [0, 72, 144, 216, 288].map(a0 => Array.from({ length: 9 }, (_, i) => { const u = i / 8, r = 0.45 + 1.25 * u, a = (a0 + 56 + 120 * u) * Math.PI / 180; return [dsin(a) * r, 6.6 + dcos(a) * r]; })),
      zones: [lagoon(rect(-0.9, 2.0, 0.13, 3.0)), lagoon(rect(0.47, 2.0, 0.9, 3.0))] },
    /* 13 the rope bridges: no rails, and the trade wind blows across both of them, so set off upwind and let it carry you back to the middle */
    { par: 4, crazy: true, sol: [[0,0.625,0],[98.5,0.74,0]], tee: [0, 0.5], cup: [4.3, 5.9], aim0: -4,
      floors: [rect(-1.0, 0, 1.0, 1.9), rect(-0.31, 1.8, 0.31, 4.4), arc(0, 5.2, 1.0, 22.5, 382.5, 8), rect(0.8, 4.89, 3.2, 5.51), arc(4.0, 5.2, 1.2, 22.5, 382.5, 8)],
      walls: [[[-0.31, 1.9], [-1.0, 1.9], [-1.0, 0], [1.0, 0], [1.0, 1.9], [0.31, 1.9]], arc(0, 5.2, 1.0, 67.5, -112.5, 4), arc(4.0, 5.2, 1.2, 157.5, -67.5, 5)],
      zones: [{ push: [0.2, 0], poly: rect(-0.31, 1.95, 0.31, 4.3) }, { push: [0, -0.2], poly: rect(0.95, 4.89, 2.85, 5.51) }],
      posts: [PEG(-0.42, 4.4), PEG(0.42, 4.4), BARREL(3.9, 5.75)] },
    /* 14 the rowing benches: one straight aisle down the galley. Stray off it and you are sat among the oarsmen, with the aisle to find again; then round the corner past the boom to the captain's table */
    { par: 4, sol: [[348,0.5,0],[68.5,0.77,0.5]], tee: [0.5, 0.5], cup: [-3.1, 6.6], aim0: 0, shape: [[-1.2, 0], [1.2, 0], [1.2, 7.6], [-3.8, 7.6], [-3.8, 5.9], [-1.2, 5.9]],
      inner: [...[1.9, 2.9, 3.9, 4.9, 5.9].flatMap(z => [[[-1.2, z], [-0.33, z]], [[0.33, z], [1.2, z]]]), [[-1.6, 7.6], [-1.6, 7.05]]],
      movers: [{ kind: 'swing', x: -1.6, z: 7.05, len: 0.62, ang: 180, amp: 60, period: 3.4, phase: 0, look: 'sailboom' }], posts: [BARREL(-2.6, 6.75)] },
    /* 15 lagoon islands: drawbridge, then the cave or the plank to the last island */
    { par: 4, crazy: true, sol: [[5,0.58,1.5],[42,0.42,0]], tee: [0, 0.5], cup: [0.6, 8.2], shape: [[-2, 0], [2, 0], [2, 4.5], [2, 9], [-2, 9], [-2, 4.5]],
      zones: [lagoon(rect(-2, 2.2, -0.3, 3.4)), lagoon(rect(0.3, 2.2, 2, 3.4)), lagoon(rect(-2, 5.6, 1.6, 6.6))],
      movers: [{ kind: 'gate', ax: 0, az: 2, bx: 0.9, bz: 2, len: 0.3, ang: 90, period: 4.4, phase: 0, rest: 0.3, look: 'bridge' }],
      tubes: [{ a: [-1.2, 5.0], b: [-1.2, 7.1], dir: 0 }],
      bumps: [{ x: 0.5, z: 4.4, r: 0.5, h: 0.2 }], posts: [BARREL(0.2, 7.5)] },
    /* 16 the harbour bell: down the long pier to ring it, back to the quay, over the drawbridge it lowered, and up the steps to the fort */
    { par: 5, crazy: true, sol: [[84,1,0],[0,0.7,0],[-90.9,0.21,0]], tee: [-0.3, 0.6], cup: [-0.8, 7.4], aim0: 90,
      floors: [rect(-1.2, 0, 1.2, 2.2), rect(1.1, 0.5, 4.2, 1.3), rect(-1.5, 3.2, 1.5, 8.6)],
      walls: [[[-0.36, 2.2], [-1.2, 2.2], [-1.2, 0], [1.2, 0], [1.2, 0.5], [4.2, 0.5], [4.2, 1.3], [1.2, 1.3], [1.2, 2.2], [0.36, 2.2]], [[0.36, 3.2], [1.5, 3.2], [1.5, 8.6], [-1.5, 8.6], [-1.5, 3.2], [-0.36, 3.2]], [[-1.5, 6.2], [0.5, 6.2], [0.5, 5.1]]],
      keys: [{ x: 3.75, z: 0.9, r: 0.14 }], bridges: [{ poly: rect(-0.36, 2.19, 0.36, 3.21), on: 0 }], doors: [{ line: [[-0.36, 2.2], [0.36, 2.2]], off: 0 }],
      ramps: [{ x0: 0.5, z0: 5.1, x1: 1.5, z1: 6.2, axis: 'z', h0: 0, h1: 0.2 }], tiers: [{ poly: rect(-1.6, 6.2, 1.6, 8.7), h: 0.2 }],
      movers: [{ kind: 'slide', ax: -1.05, az: 4.2, bx: 0.45, bz: 4.2, r: 0.15, period: 3, phase: 0, rest: 0.3, look: 'mimic' }],
      posts: [BARREL(-0.15, 6.85), TOWER(-1.2, 8.3), ANCHOR(-0.8, 0.5)], zones: [sand(rect(-0.2, 7.6, 0.6, 8.6))] },
    /* 17 skull rock green: 13 m that leans to starboard, with the sea cutting in deep from the left and then from the right; start it wide and the slope swings the ball round the first bay, then lay up for the second */
    { par: 3, sol: [[3,0.8,0],[48.5,0.595,0]], tee: [0.9, 0.5], cup: [0.9, 12.2], aim0: 4, shape: rect(-2.2, 0, 2.2, 13.2),
      tiers: [{ poly: rect(-2.3, -0.1, 2.3, 13.3), h: 0, sx: 0.026 }],
      bumps: [{ x: 1.4, z: 5.0, r: 1.2, h: 0.1 }, { x: -1.3, z: 7.4, r: 1.2, h: 0.1 }, { x: 0.2, z: 11.4, r: 1.0, h: -0.08 }],
      zones: [lagoon([[-2.2, 3.6], [-0.3, 3.7], [0.4, 4.2], [0.55, 5.0], [0.2, 5.8], [-0.8, 6.1], [-2.2, 6.0]]), lagoon([[2.2, 8.2], [0.9, 8.3], [0.3, 8.8], [0.15, 9.5], [0.5, 10.2], [1.1, 10.5], [2.2, 10.5]]), sand(rect(-2.2, 12.4, -0.9, 13.2))], posts: [{ x: 1.7, z: 7.2, r: 0.28, top: 0.5, look: 'skull' }] },
    /* 18 board the ship: gangplank up, past the wheel, down the hatch (or walk the plank and jump) to treasure island */
    { par: 5, crazy: true, sol: [[330,1,0.5],[50,0.75,0],[258.5,0.48,0]], tee: [0, 0.5], cup: [-0.8, 12.0], aim0: -20,
      shape: [[-2, 0], [2, 0], [2, 4], [2, 8.4], [2, 13], [-2, 13], [-2, 8.4], [-2, 4]],
      tiers: [{ poly: rect(-2.1, 4, 2.1, 8.4), h: 0.4 }, { poly: rect(-0.2, 8.4, 0.2, 9.2), h: 0.4 }],
      ramps: [{ x0: -2, z0: 2.5, x1: -1.2, z1: 4, axis: 'z', h0: 0, h1: 0.4 }],
      inner: [[[-1.2, 4], [2, 4]], [[-2, 8.4], [-0.2, 8.4]], [[0.2, 8.4], [2, 8.4]]],
      movers: [{ kind: 'spin', x: 0.3, z: 5.6, len: 0.6, blades: 2, w: 1.3, phase: 0, look: 'wheel' }, { kind: 'slide', ax: -1.5, az: 7, bx: 0.4, bz: 7, r: 0.17, period: 3.2, phase: 0, rest: 0.3, look: 'crab' }],
      tubes: [{ a: [1.4, 7.6], b: [1.2, 10.6], dir: 0 }],
      zones: [lagoon(rect(-2, 8.4, -0.2, 9.8)), lagoon(rect(0.2, 8.4, 2, 9.8)), lagoon(rect(-0.2, 9.2, 0.2, 9.8)), sand(rect(-0.4, 1.4, 2, 2.2))],
      bumps: [{ x: 0.8, z: 0.9, r: 0.5, h: 0.18 }, { x: 0.2, z: 11.4, r: 0.45, h: 0.16 }], posts: [ANCHOR(-0.2, 12.3), BARREL(1.4, 12.2)] },
  ] };
})());
