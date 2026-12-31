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
  const PEG = (x, z) => ({ x, z, r: 0.07, top: 0.2, look: 'peg' });
  const MAST = (x, z) => ({ x, z, r: 0.09, top: 1.3, look: 'mast' });
  /* a spit of sand w wide, from (x0, z0) to (x1, z1) */
  const SPIT = (x0, z0, x1, z1, w) => { const l = Math.sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0)), a = (z1 - z0) / l * w / 2, b = (x1 - x0) / l * w / 2; return [[x0 - a, z0 + b], [x0 + a, z0 - b], [x1 + a, z1 - b], [x1 - a, z1 + b]]; };
  /* the sea serpent: a winding body 0.84 across, 2 coils long, and a round head. The outer board is open where the bare plank leaves the second coil and where it meets the fourth */
  const SERPENT = () => {
    const A = 0.9, k = 2 * Math.PI / 4.1, w = 0.42, xp = 0.78;
    const side = s => Array.from({ length: 83 }, (_, i) => { const z = i * 0.1, m = -A * k * dcos(k * z), n = Math.sqrt(1 + m * m); return [-A * dsin(k * z) + s * w / n, z - s * w * m / n]; });
    const L = side(1), R = side(-1), head = arc(-0.97, 8.9, 1.05, 104, -212, 30), runs = [[]];
    for (const p of L) if (Math.abs(p[0] - xp) < 0.24 && p[1] > 3.2 && p[1] < 7.1) { if (runs[runs.length - 1].length) runs.push([]); } else runs[runs.length - 1].push(p);
    runs[runs.length - 1].push(...head);
    return { floors: [L.concat(head, R.slice().reverse()), rect(xp - 0.14, 3.65, xp + 0.14, 6.6)], walls: [...runs, [L[0], ...R, head[30]]] };
  };
  return { holes: [
    /* 1 shore lane: round the corner, or the cave in the far corner */
    { par: 2, sol: [[328,1,0]], tee: [0, 0.5], cup: [1.9, 5.4], aim0: 0,
      shape: [[-0.8, 0], [0.8, 0], [0.8, 4.2], [2.6, 4.2], [2.6, 6.2], [-0.8, 6.2]],
      zones: [sand(rect(-0.8, 2.0, 0.1, 2.8))], bumps: [{ x: 0.9, z: 5.3, r: 0.45, h: 0.14 }],
      tubes: [{ a: [-0.45, 5.6], b: [2.25, 4.6], dir: 0 }], posts: [BARREL(1.3, 4.6)] },
    /* 2 the bell on the hill: putt up the slope to ring it and the ball rolls home to you while the gangplank comes up; over the gap to the smugglers' rock, and along the bare spit to the cove behind it */
    { par: 4, sol: [[90,1,0],[8.5,0.575,0],[-106.69,0.42,0]], tee: [-0.6, 1.0], cup: [-4.0, 5.3], aim0: 90,
      floors: [rect(-1.2, 0, 1.2, 2.6), rect(1.1, 0.6, 3.1, 1.4), [[-0.9, 3.6], [0.7, 3.6], [1.3, 4.6], [1.3, 6.5], [-1.5, 6.5], [-1.5, 4.4]], rect(-2.9, 5.45, -1.45, 6.1), arc(-3.7, 5.75, 1.15, 22.5, 382.5, 8)],
      walls: [[[-0.35, 2.6], [-1.2, 2.6], [-1.2, 0], [1.2, 0], [1.2, 0.6], [3.1, 0.6], [3.1, 1.4], [1.2, 1.4], [1.2, 2.6], [0.35, 2.6]], [[0.35, 3.6], [0.7, 3.6], [1.3, 4.6], [1.3, 6.5], [-1.5, 6.5], [-1.5, 6.1]], [[-1.5, 5.45], [-1.5, 4.4], [-0.9, 3.6], [-0.35, 3.6]], arc(-3.7, 5.75, 1.15, 112.5, 427.5, 7)],
      ramps: [{ x0: 1.3, z0: 0.6, x1: 2.4, z1: 1.4, axis: 'x', h0: 0, h1: 0.22 }], tiers: [{ poly: rect(2.4, 0.5, 3.2, 1.5), h: 0.22 }],
      keys: [{ x: 2.75, z: 1.0, r: 0.14 }], bridges: [{ poly: rect(-0.35, 2.59, 0.35, 3.61), on: 0 }], doors: [{ line: [[-0.35, 2.6], [0.35, 2.6]], off: 0 }],
      posts: [BARREL(-0.6, 5.2), ANCHOR(0.7, 0.45), PEG(-3.6, 6.1)], bumps: [{ x: 0.5, z: 5.5, r: 0.5, h: 0.1 }] },
    /* 3 the compass rose: two rings of wall about the flag, one door in each, on opposite sides; ride the round boards from door to door until you are in the middle */
    { par: 4, sol: [[18,0.825,0],[311.5,0.675,0],[281.5,0.945,0]], tee: [0, 0.5], cup: [0, 4.0], aim0: 45,
      shape: [[-0.6, 0], [0.6, 0], ...arc(0, 4.0, 2.5, 166, -166, 40)],
      inner: [arc(0, 4.0, 1.65, 99, 441, 34), arc(0, 4.0, 0.85, -72, 252, 24)], posts: [PEG(-1.2, 4.0)], zones: [sand(rect(-0.35, 6.0, 0.35, 6.5))] },
    /* 4 cannon deck: up the plank, dodge the cannonball, off the end to the green */
    { par: 3, sol: [[6,0.75,0],[48.5,0.845,0]], tee: [0, 0.5], cup: [-0.6, 7.8], shape: rect(-1.2, 0, 1.2, 8.6),
      ramps: [{ x0: -0.4, z0: 1.8, x1: 0.4, z1: 3, axis: 'z', h0: 0, h1: 0.3 }], tiers: [{ poly: rect(-1.3, 3, 1.3, 6), h: 0.3 }],
      inner: [[[-1.2, 3], [-0.4, 3]], [[0.4, 3], [1.2, 3]], [[-1.2, 6], [0.45, 6]]],
      movers: [{ kind: 'slide', ax: -0.8, az: 4.5, bx: 0.8, bz: 4.5, r: 0.21, period: 2.2, phase: 0, look: 'barrel' }], zones: [lagoon(rect(0.5, 7.6, 1.2, 8.6))],
      bumps: [{ x: 0.3, z: 7.0, r: 0.4, h: 0.12 }], posts: [BARREL(-0.8, 1.4)] },
    /* 5 the skimming stone: a pad on the end of the jetty and one on each raft. Straight and hard, the ball skips from raft to raft to the island like a flat stone; then it is a plain walk along the spit to the lighthouse */
    { par: 4, sol: [[180,0.95,0],[89.5,0.605,0]], tee: [0, 0.5], cup: [4.1, 9.0], aim0: 0,
      floors: [rect(-1.1, 0, 1.1, 2.4), rect(-0.8, 2.9, 0.8, 5.0), rect(-0.8, 5.5, 0.8, 7.6), arc(0, 9.3, 1.35, 22.5, 382.5, 8), rect(1.2, 8.85, 2.8, 9.68), arc(3.8, 9.25, 1.2, 22.5, 382.5, 8)],
      walls: [[[-0.25, 2.4], [-1.1, 2.4], [-1.1, 0], [1.1, 0], [1.1, 2.4], [0.25, 2.4]], [[-0.8, 2.9], [-0.8, 5.0], [-0.25, 5.0]], [[0.25, 5.0], [0.8, 5.0], [0.8, 2.9]], [[-0.8, 5.5], [-0.8, 7.6], [-0.25, 7.6]], [[0.25, 7.6], [0.8, 7.6], [0.8, 5.5]], arc(0, 9.3, 1.35, 67.5, -112.5, 4), arc(3.8, 9.25, 1.2, 247.5, -67.5, 7)],
      kicks: [{ x: 0, z: 2.1, r: 0.19, up: 2.2 }, { x: 0, z: 4.7, r: 0.18, up: 2.2 }, { x: 0, z: 7.3, r: 0.18, up: 2.2 }], posts: [BARREL(-0.4, 9.8), { x: 3.75, z: 9.6, r: 0.24, top: 1.1, look: 'lighthouse' }] },
    /* 6 the ford: 11 m of shore green with a creek right across it, and one ford by the starboard rail. Lay up to the ford and turn for the flag, or bank it through off the rail */
    { par: 3, sol: [[21,1,0],[60,0.97,0]], tee: [-0.9, 0.5], cup: [-1.0, 10.4], aim0: 20, shape: rect(-2, 0, 2, 11.4),
      tiers: [{ poly: rect(-2.1, -0.1, 2.1, 11.5), h: 0, sx: -0.02, sz: 0.01 }],
      bumps: [{ x: 0.9, z: 3.0, r: 1.2, h: 0.1 }, { x: 0.2, z: 8.0, r: 1.3, h: 0.14 }, { x: -1.2, z: 9.0, r: 0.8, h: -0.07 }],
      zones: [sand(rect(-2, 1.6, -1.5, 2.8)), lagoon([[-2, 5.0], [0.3, 4.9], [0.62, 5.2], [0.67, 5.9], [0.4, 6.2], [-2, 6.1]]), lagoon(rect(1.84, 4.6, 2, 6.4))], posts: [ANCHOR(1.5, 8.6)] },
    /* 7 the galleon: up the stern plank, then past the cannon to starboard, or down the sandy port side into the hatch that comes up on the foredeck by the cup in the bow */
    { par: 4, sol: [[10.5,0.95,0],[-5.04,0.77,0]], tee: [0, 0.5], cup: [-0.3, 8.75], aim0: 0,
      shape: [[-0.5, 0], [0.5, 0], [0.5, 2.0], [1.3, 2.0], [1.62, 3.4], [1.7, 5.0], [1.55, 6.6], [1.15, 8.0], [0.62, 9.0], [0, 9.8], [-0.62, 9.0], [-1.15, 8.0], [-1.55, 6.6], [-1.7, 5.0], [-1.62, 3.4], [-1.3, 2.0], [-0.5, 2.0]],
      ramps: [{ x0: -0.5, z0: 1.1, x1: 0.5, z1: 2.0, axis: 'z', h0: 0, h1: 0.25 }, { x0: -0.26, z0: 6.9, x1: 0.26, z1: 7.7, axis: 'z', h0: 0.25, h1: 0.4 }],
      tiers: [{ poly: rect(-1.8, 2.0, 1.8, 9.9), h: 0.25 }, { poly: rect(-1.8, 7.7, 1.8, 9.9), h: 0.4 }, { poly: rect(-0.45, 3.65, 0.45, 5.55), h: 0.38 }],
      inner: [ring([[0.5, 3.6], [0.5, 5.6], [-0.5, 5.6], [-0.5, 3.6]]), [[-1.24, 7.7], [-0.26, 7.7]], [[0.26, 7.7], [1.24, 7.7]]],
      movers: [{ kind: 'pop', x: -1.06, z: 4.7, r: 0.2, period: 2.6, phase: 0, look: 'kraken' }],
      tubes: [{ a: [1.05, 5.4], b: [0, 6.0], dir: 0, keep: 0.1, add: 0.4 }],
      posts: [BARREL(1.0, 3.5), BARREL(-0.85, 6.5), { x: 0, z: 4.6, r: 0.09, top: 1.3, look: 'mast' }], zones: [sand(rect(0.5, 4.2, 1.7, 4.9))] },
    /* 8 the gangplank express: up the gangplank, round the banked corner on the deck, off the edge into the
       little whirlpool, down the cave at its eye, and out into the big whirlpool that spins it round into the cup */
    { par: 3, auto: true, sol: [[0,0.87,0]], tee: [0, 0.5], cup: [-1.85, 2.6], aim0: 0,
      floors: [rect(-0.35, 0, 0.35, 6.8), rect(-1.55, 6.2, -0.35, 6.8), arc(-2.4, 6.5, 0.95, 0, 360, 24), rect(-3.3, 0, -0.35, 5.3)],
      walls: [[[-0.35, 0], [0.35, 0], [0.35, 6.1], [-0.35, 6.8], [-1.5, 6.8], ...arc(-2.4, 6.5, 0.949, 72, -252, 16), [-1.5, 6.2], [-0.35, 6.2], [-0.35, 0],
        [-3.3, 0], [-3.3, 5.3], [-0.35, 5.3]]],
      ramps: [{ x0: -0.35, z0: 1.4, x1: 0.35, z1: 3.0, axis: 'z', h0: 0, h1: 0.3 }],
      tiers: [{ poly: rect(-0.4, 3.0, 0.4, 6.85), h: 0.3 }, { poly: rect(-1.5, 6.15, -0.3, 6.85), h: 0.3 }],
      drains: [{ x: -2.4, z: 6.5, r: 1.1, depth: 0.3 }, { x: -1.85, z: 2.6, r: 1.3, depth: 0.32, flat: 0.12 }],
      tubes: [{ a: [-2.4, 6.5], b: [-1.85, 1.2], dir: 46, keep: 0, add: 0.9 }] },
    /* 9 horseshoe bay: hit it hard up one leg, the banked back board swings it round and down the other leg to the green tucked in beside it */
    { par: 2, sol: [[10,0.92,0],[83.73,0.11,0]], tee: [-1.0, 0.5], cup: [2.7, 1.1], aim0: 0,
      shape: [[-1.5, 0], [-0.5, 0], [-0.5, 3.4], [0.5, 3.4], [0.5, 2.2], [0.5, 1.0], [1.5, 0], [3.1, 0], [3.1, 1.6], [1.5, 1.6], [1.5, 2.2], [1.5, 3.4], ...arc(0, 4.2, 1.5, 90, -90, 20), [-1.5, 3.4]],
      tiers: [{ poly: rect(-1.6, -0.1, -0.45, 3.4), h: 0.25 }, { poly: rect(-1.6, 3.4, 1.6, 6), h: -0.26, sz: 0.15 }],
      ramps: [{ x0: 0.5, z0: 2.2, x1: 1.5, z1: 3.4, axis: 'z', h0: 0, h1: 0.25 }],
      zones: [sand(rect(2.75, 1.1, 3.1, 1.6))] },
    /* 10 the lagoon dogleg: 13 m of fairway that turns the corner of the bay, with a bunker in the elbow. Lay up long for a sight of the flag tucked in behind the corner, or shave the corner over the ridge */
    { par: 3, sol: [[13.5,0.925,0],[19.5,0.875,0]], tee: [0, 0.5], cup: [4.1, 8.5], aim0: 0, shape: [[-1.6, 0], [1.6, 0], [1.6, 5.2], [4.8, 8.4], [4.8, 11.4], [2.2, 11.4], [-1.6, 7.6]],
      bumps: [{ x: 0.9, z: 3.4, r: 1.4, h: 0.14 }, { x: 1.2, z: 7.0, r: 1.2, h: 0.13 }, { x: -1.2, z: 5.6, r: 1.1, h: -0.08 }, { x: 2.7, z: 9.9, r: 0.9, h: -0.09 }],
      zones: [sand([[-1.6, 5.4], [-1.1, 6.6], [0.2, 8.1], [1.5, 9.3], [1.3, 10.5], [-1.6, 7.6]]), lagoon([[1.6, 4.0], [1.6, 5.2], [3.4, 7.0], [2.9, 7.1], [2.0, 6.2], [1.05, 5.2], [1.05, 4.4]])] },
    /* 11 the sea serpent: follow its coils round to its head, or run off its back along the bare plank that joins one coil to the next */
    { par: 4, sol: [[246,1,0],[310,1,0],[279.5,0.625,0]], tee: [-0.67, 0.55], cup: [-1.2, 9.2], aim0: 0, ...SERPENT(), posts: [PEG(-0.6, 9.55), PEG(-1.6, 8.75), PEG(-0.02, 8.25), PEG(-0.6, 1.6)] },
    /* 12 the ship in a bottle: in through the neck, off one side of her bow or the other, past the bilge water on that side, and round the curve of the glass to the cup behind her stern */
    { par: 3, sol: [[325.5,0.925,0],[55.6,0.81,0]], tee: [0.6, 0.5], cup: [0, 7.65], aim0: 345,
      shape: [[-1, 0], [1, 0], [1, 1.2], [0.28, 1.2], [0.28, 2.6], [0.7, 3.0], [1.4, 3.5], [1.7, 4.2], [1.7, 7.2], ...arc(0, 7.0, 1.7, 80, -80, 14), [-1.7, 7.2], [-1.7, 4.2], [-1.4, 3.5], [-0.7, 3.0], [-0.28, 2.6], [-0.28, 1.2], [-1, 1.2]],
      inner: [ring([[0, 3.7], [0.5, 4.7], [0.55, 5.6], [0.42, 6.5], [-0.42, 6.5], [-0.55, 5.6], [-0.5, 4.7]])], tiers: [{ poly: [[0, 3.7], [0.5, 4.7], [0.55, 5.6], [0.42, 6.5], [-0.42, 6.5], [-0.55, 5.6], [-0.5, 4.7]], h: 0.12 }],
      zones: [lagoon([[1.7, 5.4], [1.2, 5.6], [0.98, 6.0], [1.2, 6.4], [1.7, 6.6]]), lagoon([[-1.7, 4.4], [-1.2, 4.6], [-0.95, 5.0], [-1.2, 5.4], [-1.7, 5.6]])], posts: [MAST(0, 4.9), MAST(0, 5.8), BARREL(0.45, 7.75), BARREL(-0.5, 7.25)] },
    /* 13 the secret cave: ring the loose stone behind the rock to open the hidden door, and the cave behind it climbs to the ledge below the flag; or go down the alley, up the steps and all the way round by the clifftop */
    { par: 3, crazy: true, sol: [[297,1,0],[340,0.97,0]], tee: [0.4, 0.5], cup: [-0.2, 8.3], aim0: 0,
      shape: [[-2, 0], [2, 0], [2, 4.2], [2, 9.2], [-2, 9.2], [-2, 4.2]], tiers: [{ poly: rect(-2.1, 4.2, 2.1, 9.3), h: 0.35 }],
      ramps: [{ x0: -2, z0: 2.8, x1: -1.3, z1: 4.2, axis: 'z', h0: 0, h1: 0.35 }],
      inner: [[[-1.3, 1.5], [-1.3, 4.2], [2, 4.2]], [[0.7, 4.2], [0.7, 3.0]], [[0.3, 4.2], [0.3, 6.6], [1.2, 6.6]]], keys: [{ x: -0.95, z: 0.5, r: 0.13 }], doors: [{ line: [[0.7, 3.0], [2, 3.0]], off: 0 }],
      tubes: [{ a: [1.35, 3.6], b: [1.35, 4.7], dir: 0, keep: 0, add: 1.0 }], movers: [{ kind: 'slide', ax: -1.65, az: 6.0, bx: -0.05, bz: 6.0, r: 0.17, period: 3.0, phase: 0, rest: 0.35, look: 'mimic' }],
      posts: [{ x: 1.2, z: 1.75, r: 0.26, top: 0.5, look: 'skull' }, BARREL(0.5, 8.1)], zones: [lagoon(rect(-0.5, 2.3, 0.5, 4.1)), sand(rect(-2, 8.4, -1, 9.2))] },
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
    /* 15 the listing wreck: the whole deck leans to port and two of its planks are gone. High along the starboard rail past the first hole, then down across her to the open side past the second */
    { par: 5, crazy: true, sol: [[211.5,0.8,0],[100,1,0],[352.5,0.595,0]], tee: [0.4, 0.5], cup: [-0.4, 9.2], aim0: 330,
      floors: [rect(-1.3, 0, 1.3, 2.4), rect(-1.3, 2.3, -0.8, 3.6), rect(-1.3, 3.5, 1.3, 5.4), rect(0.5, 5.3, 1.0, 6.6), [[-1.3, 6.5], [1.3, 6.5], [1.3, 8.6], [0.7, 9.9], [0, 10.6], [-0.7, 9.9], [-1.3, 8.6]]],
      walls: [[[1.3, 2.4], [1.3, 0], [-1.3, 0], [-1.3, 5.4]], [[-1.3, 6.5], [-1.3, 8.6], [-0.7, 9.9], [0, 10.6], [0.7, 9.9], [1.3, 8.6], [1.3, 6.5]], [[1.3, 3.5], [1.3, 5.4]]],
      tiers: [{ poly: rect(-1.4, -0.1, 1.4, 10.7), h: 0.1, sx: -0.045 }],
      movers: [{ kind: 'swing', x: 0.1, z: 7.8, len: 0.6, ang: 180, amp: 65, period: 2.8, phase: 0, look: 'sailboom' }],
      posts: [BARREL(0.5, 1.7), BARREL(0.0, 4.4), BARREL(0.8, 4.5), BARREL(0.6, 8.7)] },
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
    /* 17 the sandbars: a string of bars in the shallows, each turned away from the last, with a bank at each corner to stop you and open water everywhere else. Bar by bar to the flag */
    { par: 5, sol: [[0,0.55,0],[80,0.825,0],[-72.82,0.44,0]], tee: [0, 0.5], cup: [-1.7, 9.9], aim0: 0,
      floors: [rect(-1, 0, 1, 2.0), SPIT(0, 1.9, 0, 4.9, 0.7), arc(0, 4.9, 0.85, 0, 360, 16), SPIT(0, 4.9, 3.3, 6.5, 0.7), arc(3.3, 6.5, 0.85, 0, 360, 16), SPIT(3.3, 6.5, 1.6, 9.2, 0.7), arc(1.6, 9.2, 0.85, 0, 360, 16), SPIT(1.6, 9.2, -1.3, 9.6, 0.7), arc(-1.3, 9.6, 1.3, 0, 360, 20)],
      walls: [[[-0.35, 2.0], [-1, 2.0], [-1, 0], [1, 0], [1, 2.0], [0.35, 2.0]], arc(0, 4.9, 0.85, -110, 25, 7), arc(3.3, 6.5, 0.85, 0, 135, 7), arc(1.6, 9.2, 0.85, -45, 105, 8), arc(-1.3, 9.6, 1.3, 118, 438, 18)],
      posts: [BARREL(-1.0, 9.4), PEG(3.75, 6.9)], zones: [sand(arc(-1.3, 9.6, 1.24, -30, 40, 6).concat(arc(-1.3, 9.6, 0.9, 40, -30, 6)))] },
    /* 18 skull island: jump the creek off the gangplank, feed the skull's cave (or take the plank up the far shore) to the terrace, then the rail-less bridge to the summit green */
    { par: 4, crazy: true, sol: [[36,1,0],[349.5,0.73,0]], tee: [0, 0.5], cup: [-0.9, 11.6], aim0: 0,
      shape: [[-2, 0], [2, 0], [2, 3.0], [2, 7.6], [2, 9.0], [2, 10.2], [2, 12.6], [-2, 12.6], [-2, 10.2], [-2, 9.0], [-2, 7.6], [-2, 3.0]],
      ramps: [{ x0: -0.3, z0: 1.8, x1: 0.3, z1: 3.0, axis: 'z', h0: 0, h1: 0.25 }, { x0: -2, z0: 6.4, x1: -1.3, z1: 7.6, axis: 'z', h0: 0, h1: 0.25 },
        { x0: -0.28, z0: 9.0, x1: 0.28, z1: 10.2, axis: 'z', h0: 0.25, h1: 0.4 }],
      tiers: [{ poly: rect(-2.1, 7.6, 2.1, 9.0), h: 0.25 }, { poly: rect(-2.1, 10.2, 2.1, 12.7), h: 0.4 }],
      inner: [[[-1.3, 7.6], [2, 7.6]], [[-2, 9.0], [-0.4, 9.0]], [[0.4, 9.0], [2, 9.0]], [[-2, 10.2], [-0.4, 10.2]], [[0.4, 10.2], [2, 10.2]]],
      zones: [lagoon(rect(-2, 3.0, 1.2, 3.55)), sand(rect(-1.0, 3.55, 1.0, 4.6)), lagoon(rect(-2, 9.0, -0.28, 10.2)), lagoon(rect(0.28, 9.0, 2, 10.2))],
      tubes: [{ a: [0.7, 6.0], b: [1.3, 8.3], dir: 270, keep: 0.2, add: 0.6 }],
      posts: [{ x: 0.7, z: 6.6, r: 0.3, top: 0.5, look: 'skull' }, BARREL(1.2, 11.9)],
      bumps: [{ x: -0.6, z: 5.6, r: 0.6, h: 0.14 }, { x: -0.45, z: 11.0, r: 0.5, h: 0.1 }] },
  ] };
})());
