/* world 5, pirate cove: beach sand, lagoons, drawbridge gates, ship decks with gangplank ramps,
   cannonballs, barrel and anchor posts, the ship's wheel and treasure-cave tubes.
   Each hole's `sol` is printed by `node scripts/solve.cjs --hole 5-N`; holes-check replays it. */
registerWorld(5, (() => {
  const BARREL = (x, z, r = 0.14) => ({ x, z, r, top: 0.26, look: 'barrel' });
  const ANCHOR = (x, z) => ({ x, z, r: 0.1, top: 0.3, look: 'anchor' });
  const PEG = (x, z) => ({ x, z, r: 0.07, top: 0.2, look: 'peg' });
  const sand = poly => ({ surf: 'sand', poly });
  const lagoon = poly => ({ surf: 'water', poly });
  /* points on a circle, from angle a0 to a1 in degrees (0 is +z, 90 is +x), for round greens and bunkers */
  const arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + dsin(a) * r, cz + dcos(a) * r]; });
  return { holes: [
    /* 1 the long beach green: a 10 m lag across a green that leans toward the lagoon, over a broad dune ridge and a swale */
    { par: 3, sol: [[0,0.72,0]], tee: [0, 0.5], cup: [0.9, 9.6], shape: rect(-2, 0, 2, 10.6),
      tiers: [{ poly: rect(-2.1, -0.1, 2.1, 10.7), h: 0, sx: 0.025 }],
      bumps: [{ x: -0.6, z: 4.5, r: 1.6, h: 0.14 }, { x: 1.1, z: 6.9, r: 1.2, h: -0.1 }, { x: -1.0, z: 8.7, r: 1.0, h: 0.08 }],
      zones: [sand(rect(1.3, 2.6, 2, 3.8)), lagoon(rect(-2, 9.4, -1.5, 10.6))] },
    /* 2 the humpback bridge: straight over the lagoon on a narrow bridge with no rails, or the long way round the beach end */
    { par: 2, sol: [[356,0.84,0]], tee: [0, 0.5], cup: [-0.9, 6.4], shape: rect(-1.5, 0, 1.5, 7.2),
      ramps: [{ x0: -0.25, z0: 1.9, x1: 0.25, z1: 2.9, axis: 'z', h0: 0, h1: 0.2 }, { x0: -0.25, z0: 4.1, x1: 0.25, z1: 5.1, axis: 'z', h0: 0.2, h1: 0 }],
      tiers: [{ poly: rect(-0.25, 2.9, 0.25, 4.1), h: 0.2 }],
      zones: [lagoon([[-1.5, 2.5], [-0.9, 2.62], [-0.25, 2.7], [-0.25, 4.3], [-0.9, 4.42], [-1.5, 4.5]]),
        lagoon([[0.25, 2.7], [0.62, 2.74], [0.86, 2.95], [0.96, 3.5], [0.86, 4.05], [0.62, 4.26], [0.25, 4.3]])],
      bumps: [{ x: 0, z: 6.3, r: 0.6, h: 0.1 }], posts: [PEG(-0.42, 1.85), PEG(0.42, 1.85), PEG(-0.45, 5.15), PEG(0.45, 5.15)] },
    /* 3 gangplank up to the deck, round the rail, back to the cup by the deck's edge */
    { par: 2, sol: [[22,1,0],[46,0.96,0]], tee: [0, 0.5], cup: [-0.75, 4.35], aim0: 22, shape: rect(-1.4, 0, 1.4, 6.6),
      tiers: [{ poly: rect(-1.4, 3.6, 1.4, 6.6), h: 0.3 }], ramps: [{ x0: 0.7, z0: 2.4, x1: 1.4, z1: 3.6, axis: 'z', h0: 0, h1: 0.3 }],
      inner: [[[0, 5.1], [0, 3.6], [-1.4, 3.6]]], posts: [BARREL(-0.7, 5.8)], zones: [sand(rect(-1.4, 1.0, -0.3, 2.4))] },
    /* 4 broadside: the cup hides behind the wreck's bow, so bank it off either rail and round the stern onto the knoll */
    { par: 2, sol: [[26,1,0]], tee: [0, 0.5], cup: [0, 5.3], shape: rect(-1.25, 0, 1.25, 6.4),
      inner: [ring([[0, 2.3], [0.5, 3.9], [-0.5, 3.9]])], bumps: [{ x: 0, z: 5.3, r: 0.38, h: 0.055 }], posts: [BARREL(0, 3.4)] },
    /* 5 treasure cave: the long way round the rock, or the cave */
    { par: 2, sol: [[16,1,0],[26,0.96,0]], tee: [1.2, 0.5], cup: [-1.2, 0.9], aim0: 0,
      shape: [[-1.8, 0], [-0.6, 0], [-0.6, 4.4], [0.6, 4.4], [0.6, 0], [1.8, 0], [1.8, 6], [-1.8, 6]],
      tubes: [{ a: [1.45, 3.4], b: [-1.2, 5.2], dir: 180 }], bumps: [{ x: 0, z: 5.3, r: 0.5, h: 0.2 }, { x: -1.0, z: 3.4, r: 0.4, h: 0.15 }],
      zones: [sand(rect(0.6, 2.9, 1.1, 3.9)), sand(rect(-1.8, 1.7, -1.05, 2.3)), sand(rect(-1.35, 2.3, -0.6, 2.9))], posts: [BARREL(-1.15, 1.65)] },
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
    /* 7 beach, gangplank, deck with a cannon, then off the stern down to the lagoon green */
    { par: 4, sol: [[26.5,0.99,2]], tee: [0, 0.5], cup: [-0.7, 8.4], aim0: 18, shape: [[-1.4, 0], [1.4, 0], [1.4, 3.4], [1.4, 6], [1.4, 9.2], [-1.4, 9.2], [-1.4, 6], [-1.4, 3.4]],
      tiers: [{ poly: rect(-1.4, 3.4, 1.4, 6), h: 0.35 }], ramps: [{ x0: 0.7, z0: 2.2, x1: 1.4, z1: 3.4, axis: 'z', h0: 0, h1: 0.35 }],
      inner: [[[-1.4, 3.4], [0.7, 3.4]], [[-1.4, 6], [-0.2, 6]]],
      movers: [{ kind: 'slide', ax: -0.9, az: 4.7, bx: 0.9, bz: 4.7, r: 0.15, period: 2.6, phase: 0, look: 'cannon' }], zones: [lagoon(rect(0.2, 7.3, 1.4, 9.2))],
      posts: [BARREL(-0.2, 7.9)], bumps: [{ x: -0.6, z: 7.0, r: 0.35, h: 0.12 }] },
    /* 8 the dune sea green: 12 m, up a broad swell onto a back-to-front top tier, round a pot bunker */
    { par: 3, sol: [[6,1,0]], tee: [0, 0.5], cup: [-1.0, 11.2], shape: rect(-2, 0, 2, 12.4),
      tiers: [{ poly: rect(-2.1, -0.1, 2.1, 6.0), h: 0 }, { poly: rect(-2.1, 7.2, 2.1, 12.5), h: 0.0636, sz: 0.012 }],
      ramps: [{ x0: -2, z0: 6.0, x1: 2, z1: 7.2, axis: 'z', h0: 0, h1: 0.15 }],
      bumps: [{ x: 0.8, z: 3.4, r: 1.5, h: 0.16 }, { x: -1.2, z: 9.0, r: 1.2, h: -0.09 }, { x: 0.9, z: 10.4, r: 1.0, h: 0.1 }],
      zones: [sand(rect(-0.5, 8.2, 0.3, 9.0)), lagoon(rect(1.5, 0.6, 2, 2.2))] },
    /* 9 skull rock volcano: the cup is on top of the cone, so pace it exactly or it rolls back down into the sand moat */
    { par: 2, crazy: true, sol: [[0,0.8,0]], tee: [0, 0.5], cup: [0, 5.0], shape: [[-0.7, 0], [0.7, 0], ...arc(0, 5.0, 1.9, 158.4, -158.4, 36)],
      bumps: [{ x: 0, z: 5.0, r: 0.62, h: 0.36 }],
      zones: [sand(arc(0, 5.0, 1.4, 0, 360, 36).concat(arc(0, 5.0, 0.95, 360, 0, 36)))] },
    /* 10 plinko: tap it off the top deck and it rattles down through the mooring posts to the green; the middle slot is the one you want */
    { par: 2, sol: [[0,0.28,0]], tee: [0.05, 0.5], cup: [0, 6.2], shape: [[-1.3, 0], [1.3, 0], [1.3, 1.4], [1.3, 2.4], [1.3, 3.4], [1.3, 4.4], [1.3, 7.0], [-1.3, 7.0], [-1.3, 4.4], [-1.3, 3.4], [-1.3, 2.4], [-1.3, 1.4]],
      tiers: [{ poly: rect(-1.4, -0.1, 1.4, 1.4), h: 0.45 }, { poly: rect(-1.4, 1.4, 1.4, 4.4), h: 0.66, sz: -0.15 }],
      posts: [PEG(-0.9, 2.0), PEG(-0.3, 2.0), PEG(0.3, 2.0), PEG(0.9, 2.0), PEG(-0.6, 2.6), PEG(0, 2.6), PEG(0.6, 2.6),
        PEG(-0.9, 3.2), PEG(-0.3, 3.2), PEG(0.3, 3.2), PEG(0.9, 3.2), PEG(-0.6, 3.8), PEG(0, 3.8), PEG(0.6, 3.8)],
      inner: [[[-0.45, 4.4], [-0.45, 5.1]], [[0.45, 4.4], [0.45, 5.1]]],
      zones: [sand(rect(-1.3, 5.6, -0.6, 7.0)), sand(rect(0.6, 5.6, 1.3, 7.0))] },
    /* 11 smuggler's caves: zig-zag through the hideout, or find the cave on the dune */
    { par: 3, sol: [[32,1,0],[26,1,0]], tee: [0, 0.6], cup: [1.2, 7.4], aim0: 30, shape: rect(-2, 0, 2, 8.4),
      inner: [[[-2, 2.8], [1.2, 2.8]], [[-1.2, 5.6], [2, 5.6]], [[0.5, 8.4], [0.5, 6.9]]],
      bumps: [{ x: 1.55, z: 5.05, r: 0.4, h: 0.16 }, { x: 0, z: 4.2, r: 0.5, h: 0.22 }],
      tubes: [{ a: [1.55, 5.05], b: [-1.5, 6.3], dir: 90 }],
      zones: [sand(rect(1.2, 3.3, 2, 4.3)), lagoon(rect(-2, 3.6, -1.3, 4.6)), sand(rect(0, 6.8, 0.45, 8.4))],
      posts: [BARREL(1.2, 6.6)] },
    /* 12 the kraken: over the lagoon gap into its arena, where five curling arms guard the mouth; ride a channel in along an arm or pick your way round to the next one */
    { par: 3, crazy: true, kraken: true, sol: [[8,0.96,0]], tee: [0, 0.5], cup: [0, 6.6], aim0: 0,
      shape: [[-0.9, 0], [0.9, 0], [0.9, 3.4], ...arc(0, 6.6, 2.2, 154, -154, 30), [-0.9, 3.4]],
      inner: [0, 72, 144, 216, 288].map(a0 => Array.from({ length: 9 }, (_, i) => { const u = i / 8, r = 0.45 + 1.25 * u, a = (a0 + 20 + 120 * u) * Math.PI / 180; return [dsin(a) * r, 6.6 + dcos(a) * r]; })),
      zones: [lagoon(rect(-0.9, 2.0, 0.08, 3.0)), lagoon(rect(0.56, 2.0, 0.9, 3.0))] },
    /* 13 crow's nest: two gangplanks to the top deck, where the wheel turns */
    { par: 4, crazy: true, sol: [[38,0.8,0],[192,0.97,0]], tee: [0, 0.6], cup: [-0.8, 7.35], aim0: 25,
      shape: [[-1.6, 0], [1.6, 0], [1.6, 3], [1.6, 5.6], [1.6, 8], [0, 8], [-1.6, 8], [-1.6, 5.6], [-1.6, 4.4], [-1.6, 3]],
      tiers: [{ poly: rect(-1.7, 3, 1.7, 8.1), h: 0.25 }, { poly: rect(-1.7, 5.6, 0, 8.1), h: 0.5 }],
      ramps: [{ x0: 1.0, z0: 1.8, x1: 1.6, z1: 3, axis: 'z', h0: 0, h1: 0.25 }, { x0: -1.6, z0: 4.4, x1: -1.0, z1: 5.6, axis: 'z', h0: 0.25, h1: 0.5 }],
      inner: [[[-1.6, 3], [1.0, 3]]], movers: [{ kind: 'spin', x: -0.8, z: 6.4, len: 0.4, blades: 2, w: 1.4, phase: 0, look: 'wheel' }],
      posts: [BARREL(0.5, 4.3), BARREL(-0.3, 3.7)], zones: [sand(rect(0.3, 5.0, 1.6, 6.0))] },
    /* 14 cannon deck: dodge the cannonballs, down the gangplank or drop into the sand */
    { par: 4, sol: [[328,0.86,1.5]], tee: [0, 0.5], cup: [0.7, 8.1], shape: [[-1.4, 0], [1.4, 0], [1.4, 4.4], [1.4, 9], [-1.4, 9], [-1.4, 4.4]],
      tiers: [{ poly: rect(-1.5, -0.1, 1.5, 4.4), h: 0.35 }],
      ramps: [{ x0: -1.1, z0: 4.4, x1: -0.5, z1: 5.6, axis: 'z', h0: 0.35, h1: 0 }],
      inner: [[[-0.5, 4.4], [1.4, 4.4]], [[-1.4, 4.4], [-1.1, 4.4]]],
      movers: [{ kind: 'slide', ax: -0.9, az: 1.8, bx: 0.9, bz: 1.8, r: 0.15, period: 2.4, phase: 0, look: 'cannon' }, { kind: 'slide', ax: 0.9, az: 3.2, bx: -0.9, bz: 3.2, r: 0.15, period: 3, phase: 1, look: 'barrel' }],
      zones: [sand(rect(0.4, 4.4, 1.4, 5.6)), lagoon(rect(-1.4, 6.6, -0.2, 7.6))],
      posts: [ANCHOR(0.2, 7.6), ANCHOR(1.15, 7.4)] },
    /* 15 lagoon islands: drawbridge, then the cave or the plank to the last island */
    { par: 4, crazy: true, sol: [[5,0.58,1.5],[42,0.42,0]], tee: [0, 0.5], cup: [0.6, 8.2], shape: [[-2, 0], [2, 0], [2, 4.5], [2, 9], [-2, 9], [-2, 4.5]],
      zones: [lagoon(rect(-2, 2.2, -0.3, 3.4)), lagoon(rect(0.3, 2.2, 2, 3.4)), lagoon(rect(-2, 5.6, 1.6, 6.6))],
      movers: [{ kind: 'gate', ax: 0, az: 2, bx: 0.9, bz: 2, len: 0.3, ang: 90, period: 4.4, phase: 0, rest: 0.3, look: 'bridge' }],
      tubes: [{ a: [-1.2, 5.0], b: [-1.2, 7.1], dir: 0 }],
      bumps: [{ x: 0.5, z: 4.4, r: 0.5, h: 0.2 }], posts: [BARREL(0.2, 7.5)] },
    /* 16 the shipwreck: up the gangplank onto the listing wreck, through the hull or off the stern */
    { par: 4, crazy: true, sol: [[353.25,0.97,0]], tee: [0.8, 0.5], cup: [1.0, 9.1], aim0: 0, shape: [[-1.8, 0], [1.8, 0], [1.8, 3.2], [1.8, 7], [1.8, 10], [-1.8, 10], [-1.8, 7], [-1.8, 3.2]],
      tiers: [{ poly: rect(-1.9, 3.2, 1.9, 7), h: 0.3, sx: 0.06 }],
      ramps: [{ x0: 0.4, z0: 2.0, x1: 1.0, z1: 3.2, axis: 'z', h0: 0, h1: 0.34 }],
      inner: [[[-1.8, 3.2], [0.4, 3.2]], [[1.0, 3.2], [1.8, 3.2]]],
      posts: [BARREL(0.2, 4.5), BARREL(-0.6, 5.3), BARREL(0.9, 5.9), BARREL(-1.3, 6.3)],
      tubes: [{ a: [-1.2, 4.2], b: [-1.2, 8.0], dir: 0 }],
      zones: [lagoon(rect(-0.4, 8.6, 0.4, 10)), sand(rect(-1.8, 1.2, -0.6, 2.2))], bumps: [{ x: 0.3, z: 7.9, r: 0.4, h: 0.14 }] },
    /* 17 skull rock green: 13 m from the skull to the flag, a long diagonal ridge, a hollow and a green leaning to the sea */
    { par: 3, sol: [[346,1,0]], tee: [0, 0.5], cup: [-0.7, 12.2], shape: rect(-2.2, 0, 2.2, 13.2),
      tiers: [{ poly: rect(-2.3, -0.1, 2.3, 13.3), h: 0, sx: -0.022 }],
      bumps: [{ x: 0.9, z: 4.2, r: 2.0, h: 0.18 }, { x: -1.3, z: 7.8, r: 1.6, h: 0.12 }, { x: 0.7, z: 9.8, r: 1.3, h: -0.1 }, { x: 1.4, z: 12.2, r: 0.9, h: 0.08 }],
      zones: [sand(rect(-2.2, 4.6, -1.4, 5.6)), lagoon(rect(1.7, 7.0, 2.2, 9.0))], posts: [ANCHOR(-1.8, 1.2)] },
    /* 18 board the ship: gangplank up, past the wheel, down the hatch (or walk the plank and jump) to treasure island */
    { par: 4, crazy: true, sol: [[330,0.6,2],[0,0.72,0],[14.5,0.86,1]], tee: [0, 0.5], cup: [-0.8, 12.0], aim0: -20,
      shape: [[-2, 0], [2, 0], [2, 4], [2, 8.4], [2, 13], [-2, 13], [-2, 8.4], [-2, 4]],
      tiers: [{ poly: rect(-2.1, 4, 2.1, 8.4), h: 0.4 }, { poly: rect(-0.2, 8.4, 0.2, 9.2), h: 0.4 }],
      ramps: [{ x0: -2, z0: 2.6, x1: -1.3, z1: 4, axis: 'z', h0: 0, h1: 0.4 }],
      inner: [[[-1.3, 4], [2, 4]], [[-2, 8.4], [-0.2, 8.4]], [[0.2, 8.4], [2, 8.4]]],
      movers: [{ kind: 'spin', x: 0.4, z: 5.6, len: 0.5, blades: 2, w: 1.3, phase: 0, look: 'wheel' }, { kind: 'slide', ax: -1.5, az: 7, bx: 0.4, bz: 7, r: 0.15, period: 3.8, phase: 0, rest: 0.35, look: 'crab' }],
      tubes: [{ a: [1.4, 7.6], b: [1.2, 10.6], dir: 0 }],
      zones: [lagoon(rect(-2, 8.4, -0.2, 9.8)), lagoon(rect(0.2, 8.4, 2, 9.8)), lagoon(rect(-0.2, 9.2, 0.2, 9.8)), sand(rect(0.4, 1.4, 2, 2.4))],
      bumps: [{ x: 0.8, z: 0.9, r: 0.5, h: 0.18 }, { x: 0.2, z: 11.4, r: 0.45, h: 0.16 }], posts: [ANCHOR(-0.2, 12.3), BARREL(1.4, 12.2)] },
  ] };
})());
