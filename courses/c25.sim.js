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
  return { holes: [
    /* 1 the moonlit dock green: 9 m, up a long gentle swell and down to a cup on a quiet shelf */
    { par: 2, sol: [[32.25,1,0]], tee: [0.5, 0.5], cup: [-0.7, 9.0], shape: rect(-1.8, 0, 1.8, 9.8),
      tiers: [{ poly: rect(-1.9, -0.1, 1.9, 9.9), h: 0, sx: 0.015 }],
      bumps: [{ x: 0.2, z: 4.4, r: 1.6, h: 0.12 }, { x: 1.0, z: 7.4, r: 1.0, h: -0.08 }],
      zones: [sand(rect(1.2, 8.4, 1.8, 9.8))] },
    /* 2 twin drawbridges over the moat, then the plank to the deck */
    { par: 3, sol: [[31.5,0.93,0]], tee: [0, 0.5], cup: [-0.7, 7.2], shape: rect(-1.4, 0, 1.4, 8),
      zones: [lagoon(rect(-0.7, 2.8, 0.7, 3.8))],
      movers: [
      { kind: 'slide', ax: -1, az: 2.55, bx: -0.5, bz: 2.55, r: 0.15, period: 3.8, phase: 0, rest: 0.4, look: 'mimic' },
      { kind: 'slide', ax: 1, az: 2.55, bx: 0.5, bz: 2.55, r: 0.15, period: 4.2, phase: 1.4, rest: 0.4, look: 'mimic' },
    ],
      ramps: [{ x0: -0.4, z0: 4.8, x1: 0.4, z1: 5.8, axis: 'z', h0: 0, h1: 0.25 }], tiers: [{ poly: rect(-1.5, 5.8, 1.5, 8.1), h: 0.25 }],
      inner: [[[-1.4, 5.8], [-0.4, 5.8]], [[0.4, 5.8], [1.4, 5.8]]], bumps: [{ x: 0, z: 1.8, r: 0.45, h: 0.15 }, { x: 0.4, z: 7.0, r: 0.4, h: 0.12 }] },
    /* 3 cave lift: the cave or the plank up to the deck, then off its edge to the green */
    { par: 3, sol: [[27.5,0.77,0],[5,0.95,0]], tee: [0, 0.5], cup: [-0.8, 7.6], shape: rect(-1.6, 0, 1.6, 8.4),
      ramps: [{ x0: -1.6, z0: 2.0, x1: -1.0, z1: 3.2, axis: 'z', h0: 0, h1: 0.35 }], tiers: [{ poly: rect(-1.7, 3.2, 1.7, 5.6), h: 0.35 }],
      inner: [[[-1.0, 3.2], [1.6, 3.2]], [[-1.6, 5.6], [-0.2, 5.6]]],
      tubes: [{ a: [1.0, 2.2], b: [1.0, 4.0], dir: 330 }], movers: [{ kind: 'slide', ax: -1, az: 4.6, bx: 0.4, bz: 4.6, r: 0.15, period: 2.6, phase: 0, look: 'barrel' }],
      zones: [lagoon(rect(0.4, 7.0, 1.6, 8.4))], bumps: [{ x: 0.2, z: 6.6, r: 0.45, h: 0.14 }], posts: [BARREL(-0.3, 1.8)] },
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
    { par: 3, auto: true, sol: [[0, 0.92, 0]], tee: [0, 0.5], cup: [-4.5, 4.5], aim0: 0,
      floors: [rect(-0.35, 0, 0.35, 7.9), rect(-2.2, 7.0, 0.35, 7.9), rect(-2.2, 2.6, -1.5, 7.9), arc(-1.85, 2.0, 0.95, 0, 360, 24), rect(-5.9, 2.7, -3.1, 6.3)],
      walls: [[[-0.35, 0], [0.35, 0], [0.35, 7.1], [-0.45, 7.9], [-1.4, 7.9], [-2.2, 7.1], [-2.2, 2.88], ...arc(-1.85, 2.0, 0.947, -21.7, -338.3, 18),
        [-1.5, 2.88], [-1.5, 7.0], [-0.35, 7.0], [-0.35, 0]], ring(rect(-5.9, 2.7, -3.1, 6.3))],
      ramps: [{ x0: -0.35, z0: 1.4, x1: 0.35, z1: 3.0, axis: 'z', h0: 0, h1: 0.3 }],
      tiers: [{ poly: rect(-0.4, 3.0, 0.4, 7.95), h: 0.3 }, { poly: rect(-2.25, 6.95, 0.4, 7.95), h: 0.3 }, { poly: rect(-2.25, 3.0, -1.45, 7.95), h: 0.3 }],
      zones: [{ push: [0, 0.8], poly: rect(-0.35, 3.0, 0.35, 7.0) }, { push: [-0.8, 0], poly: rect(-1.5, 7.0, -0.35, 7.9) }, { push: [-0.8, -1.2], poly: rect(-2.2, 7.0, -1.5, 7.9) }, { push: [0, -1.2], poly: rect(-2.2, 3.0, -1.5, 7.0) }],
      drains: [{ x: -1.85, z: 2.0, r: 1.1, depth: 0.35, flat: 0.13 }, { x: -4.5, z: 4.5, r: 1.3, depth: 0.35 }],
      tubes: [{ a: [-1.85, 2.0], b: [-4.5, 3.1], dir: 40, keep: 0, add: 1.4 }] },
    /* 6 gun deck: through the drawbridge off the deck, past the cannon on the green */
    { par: 3, sol: [[210,0.84,0],[32.25,0.76,0.5]], tee: [0, 0.5], cup: [0.6, 7.4], shape: rect(-1.4, 0, 1.4, 8),
      tiers: [{ poly: rect(-1.5, -0.1, 1.5, 3.4), h: 0.35 }],
      inner: [[[-1.4, 3.4], [-0.5, 3.4]], [[0.5, 3.4], [1.4, 3.4]]],
      movers: [{ kind: 'gate', ax: -0.25, az: 3.15, bx: 0.25, bz: 3.15, len: 0.25, ang: 90, period: 2.8, phase: 0, look: 'bridge' }, { kind: 'orbit', x: 0, z: 5.2, rx: 0.8, rz: 0.5, r: 0.15, w: 1.6, phase: 0, look: 'shark' }],
      zones: [lagoon(rect(-1.4, 6.4, -0.3, 7.2)), sand(rect(0.5, 3.8, 1.4, 4.4))], posts: [BARREL(-0.7, 1.6), BARREL(0.7, 1.6)], bumps: [{ x: 0.0, z: 6.6, r: 0.4, h: 0.12 }] },
    /* 7 the anchor: down the shank, glance off the crown and ride the fluke round to the cup on its tip; the wrong fluke has a cave back to the stock */
    { par: 3, sol: [[2,1,0],[106,1,0]], tee: [0, 0.6], cup: [2.05, 4.75], aim0: 0,
      shape: [...arc(0, 0.8, 0.82, 329.2, 30.8, 18), [0.42, 2.3], [1.4, 2.3], [1.4, 3.0], [0.42, 3.0], ...arc(0, 5.6, 1.6, 15.2, 90, 8), [1.6, 4.2], [2.5, 4.2], ...arc(0, 5.6, 2.5, 90, 13, 9), [0, 7.65],
        ...arc(0, 5.6, 2.5, -13, -90, 9), [-2.5, 4.2], [-1.6, 4.2], ...arc(0, 5.6, 1.6, -90, -15.2, 8), [-0.42, 3.0], [-1.4, 3.0], [-1.4, 2.3], [-0.42, 2.3]],
      tiers: [{ poly: rect(1.5, 4.1, 2.6, 5.1), h: 0.16 }], ramps: [{ x0: 1.5, z0: 5.1, x1: 2.6, z1: 5.7, axis: 'z', h0: 0.16, h1: 0 }],
      posts: [BARREL(1.36, 6.9), BARREL(2.1, 5.45)],
      tubes: [{ a: [-2.05, 4.6], b: [1.1, 2.65], dir: 270, keep: 0, add: 1.0 }] },
    /* 8 the fort: two gangplanks to the battlements, then the cave or the guarded drop to the cellar green */
    { par: 4, sol: [[46,1,0],[62,0.76,0]], tee: [-0.6, 0.5], cup: [-0.8, 9.4], aim0: 30, shape: rect(-1.6, 0, 1.6, 10.2),
      ramps: [{ x0: 0.9, z0: 1.8, x1: 1.6, z1: 3, axis: 'z', h0: 0, h1: 0.2 }, { x0: -1.6, z0: 4.4, x1: -0.9, z1: 5.6, axis: 'z', h0: 0.2, h1: 0.4 }],
      tiers: [{ poly: rect(-1.7, 3, 1.7, 8.2), h: 0.2 }, { poly: rect(-1.7, 5.6, 1.7, 8.2), h: 0.4 }],
      inner: [[[-1.6, 3], [0.9, 3]], [[-0.9, 5.6], [1.6, 5.6]], [[-1.6, 8.2], [0.4, 8.2]], [[1.2, 8.2], [1.6, 8.2]]],
      movers: [{ kind: 'gate', ax: 0.6, az: 7.95, bx: 1, bz: 7.95, len: 0.2, ang: 90, period: 2.6, phase: 0, look: 'crate' }],
      tubes: [{ a: [-1.2, 7.4], b: [0.9, 9.3], dir: 270, keep: 0.5 }],
      posts: [BARREL(-0.2, 4.2), BARREL(0.3, 6.6)], zones: [lagoon(rect(-0.2, 9.8, 0.6, 10.2)), sand(rect(-1.6, 1.4, -0.8, 2.2))], bumps: [{ x: 0.0, z: 9.0, r: 0.35, h: 0.1 }] },
    /* 9 the three-tier green: 12 m, up a step and up another, the top shelf falling away toward the moat */
    { par: 3, sol: [[335.75,1,0]], tee: [0, 0.5], cup: [1.0, 11.0], shape: rect(-2, 0, 2, 12),
      tiers: [{ poly: rect(-2.1, 4.2, 2.1, 7.6), h: 0.1 }, { poly: rect(-2.1, 8.6, 2.1, 12.1), h: 0.286, sz: -0.01 }],
      ramps: [{ x0: -2, z0: 3.2, x1: 2, z1: 4.2, axis: 'z', h0: 0, h1: 0.1 }, { x0: -2, z0: 7.6, x1: 2, z1: 8.6, axis: 'z', h0: 0.1, h1: 0.2 }],
      bumps: [{ x: -0.7, z: 1.9, r: 1.2, h: 0.1 }, { x: 0.8, z: 6.0, r: 1.0, h: -0.07 }, { x: -1.1, z: 10.6, r: 1.0, h: 0.1 }],
      zones: [lagoon(rect(-2, 8.0, -1.5, 9.4)), sand(rect(1.3, 5.0, 2, 6.0))] },
    /* 10 smugglers' relay: four chambers, three caves, every gap guarded */
    { par: 4, crazy: true, sol: [[32,0.84,2],[2,0.52,0],[18,0.52,0]], tee: [0, 0.5], cup: [0.9, 8.8], aim0: 30, shape: rect(-1.8, 0, 1.8, 9.6),
      inner: [[[-1.8, 2.4], [1.1, 2.4]], [[-1.1, 4.8], [1.8, 4.8]], [[-1.8, 7.2], [1.1, 7.2]]],
      tubes: [{ a: [-1.2, 1.7], b: [-1.2, 3.2], dir: 90 }, { a: [1.2, 4.1], b: [1.2, 5.6], dir: 270 }, { a: [-1.2, 6.5], b: [-1.2, 8.0], dir: 90 }],
      movers: [{ kind: 'slide', ax: 1.45, az: 2, bx: 1.45, bz: 3, r: 0.15, period: 2.4, phase: 0, look: 'cannon' }, { kind: 'slide', ax: -1.45, az: 4.4, bx: -1.45, bz: 5.3, r: 0.15, period: 2.8, phase: 1, look: 'barrel' }],
      bumps: [{ x: 0.2, z: 1.4, r: 0.5, h: 0.18 }, { x: 0, z: 3.6, r: 0.5, h: 0.2 }, { x: 0.2, z: 6.0, r: 0.5, h: 0.2 }],
      zones: [lagoon(rect(1.1, 6.6, 1.8, 7.8)), sand(rect(-1.8, 8.6, -0.8, 9.6))], posts: [BARREL(0.0, 8.6)] },
    /* 11 zig-zag rigging: three gangplanks up three decks to the crow's nest */
    { par: 4, sol: [[39.5,0.71,2.15],[312,0.73,0]], tee: [0, 0.5], cup: [0.8, 9.8], aim0: 25, shape: rect(-1.6, 0, 1.6, 10.6),
      ramps: [{ x0: 0.9, z0: 1.6, x1: 1.6, z1: 2.8, axis: 'z', h0: 0, h1: 0.14 }, { x0: -1.6, z0: 4.2, x1: -0.9, z1: 5.4, axis: 'z', h0: 0.14, h1: 0.28 },
        { x0: 0.9, z0: 6.8, x1: 1.6, z1: 8.0, axis: 'z', h0: 0.28, h1: 0.42 }],
      tiers: [{ poly: rect(-1.7, 2.8, 1.7, 10.7), h: 0.14 }, { poly: rect(-1.7, 5.4, 1.7, 10.7), h: 0.28 }, { poly: rect(-1.7, 8.0, 1.7, 10.7), h: 0.42 }],
      inner: [[[-1.6, 2.8], [0.9, 2.8]], [[-0.9, 5.4], [1.6, 5.4]], [[-1.6, 8.0], [0.9, 8.0]]],
      movers: [{ kind: 'slide', ax: -0.9, az: 3.9, bx: 0.6, bz: 3.9, r: 0.15, period: 3.2, phase: 0, rest: 0.35, look: 'crab' }, { kind: 'pop', x: 0.15, z: 6.4, r: 0.16, period: 2.8, phase: 1, look: 'kraken' }],
      posts: [BARREL(-0.4, 9.4), ANCHOR(1.2, 1.0)], zones: [sand(rect(-1.6, 9.8, -0.6, 10.6))], bumps: [{ x: 0.2, z: 9.2, r: 0.35, h: 0.08 }] },
    /* 12 the riptide: two tide races run across the green in opposite directions, so read the drift, then carry the bank or wash up on a beach */
    { par: 2, sol: [[4,0.92,0]], tee: [0, 0.5], cup: [0.9, 9.5], aim0: 0,
      shape: [[-1.8, 0], [1.8, 0], [1.8, 6.6], [1.8, 7.8], [1.8, 10.4], [-1.8, 10.4], [-1.8, 7.8], [-1.8, 6.6]],
      zones: [{ push: [1.6, 0], poly: rect(-1.8, 2.2, 1.2, 3.2) }, sand(rect(1.2, 2.2, 1.8, 3.2)),
        { push: [-1.6, 0], poly: rect(-1.2, 4.4, 1.8, 6.0) }, sand(rect(-1.8, 4.4, -1.2, 6.0))],
      ramps: [{ x0: -1.8, z0: 6.6, x1: 1.8, z1: 7.8, axis: 'z', h0: 0, h1: 0.2 }],
      tiers: [{ poly: rect(-1.9, 7.8, 1.9, 10.5), h: 0.2 }],
      bumps: [{ x: 0.1, z: 9.0, r: 0.6, h: 0.08 }], posts: [BARREL(1.1, 3.8), ANCHOR(-1.1, 3.8)] },
    /* 13 the capstan: time it past the turning capstan bar into the wheelhouse door and the tunnel drops it by the cup; or take the stairs, two decks down */
    { par: 3, crazy: true, sol: [[0,1,1],[0,0.2,0]], tee: [-0.3, 0.5], cup: [0.9, 9.1], aim0: 0,
      shape: [[-1.5, 0], [1.5, 0], [1.5, 4.4], [1.5, 6.8], [1.5, 9.8], [-1.5, 9.8], [-1.5, 6.8], [-1.5, 4.4]],
      tiers: [{ poly: rect(-1.6, -0.1, 1.6, 4.4), h: 0.4 }, { poly: rect(-1.6, 4.4, 1.6, 6.8), h: 0.2 }],
      ramps: [{ x0: 0.9, z0: 4.4, x1: 1.5, z1: 5.6, axis: 'z', h0: 0.4, h1: 0.2 }, { x0: -1.5, z0: 6.8, x1: -0.9, z1: 8.0, axis: 'z', h0: 0.2, h1: 0 }],
      inner: [[[-1.5, 4.4], [-0.65, 4.4], [-0.65, 3.7]], [[0.05, 3.7], [0.05, 4.4], [0.9, 4.4]], [[-0.65, 4.4], [0.05, 4.4]], [[-0.9, 6.8], [1.5, 6.8]]],
      movers: [{ kind: 'swing', x: 0.05, z: 3, len: 0.5, ang: 180, amp: 65, period: 3, phase: 0, look: 'sailboom' }],
      tubes: [{ a: [-0.3, 4.05], b: [0.4, 7.4], dir: 0, keep: 0, add: 0.8 }],
      zones: [sand(rect(-0.5, 5.2, 0.4, 6.0))], posts: [BARREL(-1.1, 5.0), BARREL(0.2, 8.9)],
      bumps: [{ x: -0.2, z: 8.8, r: 0.5, h: 0.08 }] },
    /* 14 the long galleon green: 14 m bow to stern, a long diagonal ridge, a hollow and a cup on the high side */
    { par: 3, sol: [[10.5,0.96,0]], tee: [-1.2, 0.5], cup: [1.2, 13.2], shape: rect(-2.4, 0, 2.4, 14.2),
      tiers: [{ poly: rect(-2.5, -0.1, 2.5, 14.3), h: 0, sx: 0.018, sz: 0.006 }],
      bumps: [{ x: -0.2, z: 4.0, r: 2.4, h: 0.16 }, { x: 1.2, z: 7.6, r: 1.6, h: -0.12 }, { x: -1.2, z: 9.6, r: 1.8, h: 0.14 }, { x: 0.2, z: 12.0, r: 1.0, h: -0.06 }],
      zones: [sand(rect(-2.4, 6.6, -1.6, 7.8)), lagoon(rect(1.8, 10.0, 2.4, 11.8))], posts: [ANCHOR(2.0, 2.0), BARREL(-2.0, 12.6)] },
    /* 15 the rigging: floating decks joined by rail-less planks; the cave skips the middle */
    { par: 4, crazy: true, sol: [[12,0.4,0],[9,0.46,0]], tee: [0, 0.5], cup: [1.0, 9.6], aim0: 0,
      floors: [rect(-1.0, 0, 1.0, 2.4), rect(-0.95, 2.3, -0.45, 4.1), rect(-1.6, 4.0, 0.4, 5.8), rect(0.3, 5.0, 1.6, 5.6), rect(1.0, 5.5, 1.6, 7.6), rect(-0.4, 7.5, 1.8, 10.4)],
      walls: [[[-0.45, 2.4], [1.0, 2.4], [1.0, 0], [-1.0, 0], [-1.0, 2.4], [-0.95, 2.4]],
        [[-0.95, 4.0], [-1.6, 4.0], [-1.6, 5.8], [0.4, 5.8], [0.4, 5.6]], [[0.4, 5.0], [0.4, 4.0], [-0.45, 4.0]],
        [[1.0, 7.5], [-0.4, 7.5], [-0.4, 10.4], [1.8, 10.4], [1.8, 7.5], [1.6, 7.5]]],
      tubes: [{ a: [0.6, 1.8], b: [0.2, 8.4], dir: 90 }],
      zones: [sand(rect(-1.6, 5.2, -0.9, 5.8))], bumps: [{ x: -0.6, z: 5.0, r: 0.4, h: 0.12 }, { x: 1.2, z: 8.6, r: 0.35, h: 0.1 }], posts: [BARREL(-0.4, 1.2)] },
    /* 16 cannon fort: three cannons on the ramparts, a cave out of the powder room, the gate to the green */
    { par: 4, sol: [[322,1,1.25],[6,0.48,0]], tee: [0, 0.5], cup: [0.7, 9.0], shape: rect(-1.6, 0, 1.6, 9.8),
      tiers: [{ poly: rect(-1.7, -0.1, 1.7, 4.6), h: 0.35 }, { poly: rect(-1.7, 4.6, 1.7, 7.2), h: 0.15 }],
      ramps: [{ x0: -1.2, z0: 7.2, x1: -0.5, z1: 8.2, axis: 'z', h0: 0.15, h1: 0 }],
      inner: [[[-1.6, 4.6], [-0.4, 4.6]], [[0.4, 4.6], [1.6, 4.6]], [[-1.6, 7.2], [-1.2, 7.2]], [[-0.5, 7.2], [1.6, 7.2]]],
      movers: [
      { kind: 'slide', ax: -1, az: 1.8, bx: 1, bz: 1.8, r: 0.15, period: 2.4, phase: 0, look: 'cannon' },
      { kind: 'slide', ax: 1, az: 3.2, bx: -1, bz: 3.2, r: 0.15, period: 3.6, phase: 1, rest: 0.3, look: 'crab' },
      { kind: 'pop', x: 0, z: 5.9, r: 0.16, period: 3, phase: 2, look: 'kraken' },
      { kind: 'slide', ax: -0.5, az: 4.34, bx: 0.5, bz: 4.34, r: 0.15, period: 3.6, phase: 0, rest: 0.4, look: 'mimic' },
    ],
      tubes: [{ a: [1.25, 6.6], b: [1.1, 8.0], dir: 0 }],
      zones: [lagoon(rect(-1.6, 8.6, -0.2, 9.4)), sand(rect(0.0, 8.0, 0.6, 8.6))], posts: [ANCHOR(1.3, 9.4)] },
    /* 17 the plank coaster: along the gun deck, round the corner, bump down the stairs, plunge into the whirlpool,
       down the cave at its eye, fired off the plank over the lagoon to treasure island, where the second whirlpool spins it into the cup */
    { par: 4, auto: true, sol: [[0, 0.72, 0]], tee: [0, 0.5], cup: [-3.2, 1.2], aim0: 0,
      floors: [rect(-0.35, 0, 0.35, 6.2), rect(-1.85, 5.5, -0.35, 6.2), arc(-2.7, 5.85, 0.97, 0, 360, 24), rect(-4.6, 0, -1.2, 4.6)],
      walls: [[[-0.35, 0], [0.35, 0], [0.35, 5.4], [-0.45, 6.2], [-1.8, 6.2], ...arc(-2.7, 5.85, 0.966, 68.7, -248.7, 18), [-1.8, 5.5], [-0.35, 5.5], [-0.35, 0]],
        ring(rect(-4.6, 0, -1.2, 4.6)), [[-2.95, 3.3], [-2.95, 4.6]], [[-2.45, 3.3], [-2.45, 4.6]]],
      tiers: [{ poly: rect(-0.4, -0.1, 0.4, 6.25), h: 0.45 }, { poly: rect(-0.9, 5.45, -0.3, 6.25), h: 0.45 }, { poly: rect(-1.35, 5.45, -0.9, 6.25), h: 0.3 },
        { poly: rect(-1.8, 5.45, -1.35, 6.25), h: 0.15 }, { poly: rect(-2.95, 3.3, -2.45, 4.6), h: 0.3 }],
      zones: [{ push: [-0.8, 0], poly: rect(-1.8, 5.5, -0.35, 6.2) }, lagoon(rect(-4.6, 2.6, -1.2, 3.3)), lagoon(rect(-4.6, 3.3, -2.95, 4.6)), lagoon(rect(-2.45, 3.3, -1.2, 4.6))],
      drains: [{ x: -2.7, z: 5.85, r: 0.94, depth: 0.35, flat: 0.13 }, { x: -3.2, z: 1.2, r: 1.25, depth: 0.35, flat: 0.12 }],
      tubes: [{ a: [-2.7, 5.85], b: [-2.7, 4.3], dir: 176, keep: 0, add: 2.95 }] },
    /* 18 the lighthouse: three chutes off the top of the rock, each one deeper and harder to hit; dead ahead is the dare, over the hump on the causeway to the chute that
       drops all the way to the cup. Miss them all and it is the stairs, deck by deck */
    { par: 4, crazy: true, sol: [[0,0.4,0],[36,0.84,0]], tee: [0, 0.5], cup: [0, 11.9], aim0: 0,
      shape: [[-1.8, 0], [1.8, 0], [1.8, 4.4], [1.8, 6.8], [1.8, 9.2], ...arc(0, 11.2, 1.8, 90, -90, 16), [-1.8, 9.2], [-1.8, 6.8], [-1.8, 4.4]],
      tiers: [{ poly: rect(-1.9, -0.1, 1.9, 4.4), h: 0.6 }, { poly: rect(-1.9, 4.4, 1.9, 6.8), h: 0.4 }, { poly: rect(-1.9, 6.8, 1.9, 9.2), h: 0.2 }],
      ramps: [{ x0: -1.8, z0: 4.4, x1: -1.2, z1: 5.6, axis: 'z', h0: 0.6, h1: 0.4 }, { x0: 1.2, z0: 6.8, x1: 1.8, z1: 8.0, axis: 'z', h0: 0.4, h1: 0.2 },
        { x0: -1.8, z0: 9.2, x1: -1.2, z1: 10.4, axis: 'z', h0: 0.2, h1: 0 }],
      inner: [[[-1.2, 4.4], [1.8, 4.4]], [[-1.8, 6.8], [1.2, 6.8]], [[-1.2, 9.2], [1.8, 9.2]]],
      zones: [lagoon(rect(-0.95, 3.3, -0.45, 4.4)), lagoon(rect(0.45, 3.3, 0.95, 4.4)), sand(rect(-0.2, 5.0, 0.8, 6.2))],
      tubes: [{ a: [-1.2, 2.2], b: [-0.6, 5.5], dir: 90, keep: 0, add: 0.8 }, { a: [1.4, 3.9], b: [0.6, 8.1], dir: 270, keep: 0, add: 0.8 },
        { a: [0, 3.9], b: [1.3, 9.6], dir: 0, keep: 0, add: 0.5 }],
      posts: [{ x: 1.2, z: 1.2, r: 0.3, top: 1.1, look: 'lighthouse' }, BARREL(-0.5, 7.6), BARREL(0.9, 11.9)],
      bumps: [{ x: 0, z: 3.0, r: 0.28, h: 0.03 }, { x: -0.7, z: 11.3, r: 0.6, h: 0.08 }] },
  ] };
})());
