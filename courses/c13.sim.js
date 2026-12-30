/* world 3, course 13, jungle temple at dusk: the same rivers, tunnels and terraces as course 3, but
   every hole has more going on: three-part holes, side tunnels, sliding stone doors and boulders. */
const J13_IDOL = (x, z, r = 0.12) => ({ x, z, r, top: 0.3, look: 'idol' });
const J13_WATER = poly => ({ surf: 'water', poly });
const J13_MUD = poly => ({ surf: 'mud', poly });
/* a curved wall: n straight pieces round (cx, cz) from heading a0 to a1 degrees (0 is +z, 90 is +x) */
const J13_ARC = (cx, cz, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [+(cx + dsin(a) * r).toFixed(3), +(cz + dcos(a) * r).toFixed(3)];
});
registerWorld(13, { holes: [
  /* 1: two stone bridges over the stream, then the temple step up to the cup */
  { par: 3, sol: [[5.75,0.69,0]], tee: [0, 0.5], cup: [0.5, 6.3], shape: rect(-1, 0, 1, 7),
    zones: [J13_WATER(rect(-1, 2.4, -0.55, 3.0)), J13_WATER(rect(-0.15, 2.4, 0.15, 3.0)), J13_WATER(rect(0.55, 2.4, 1, 3.0))],
    ramps: [{ x0: -0.35, z0: 4.4, x1: 0.35, z1: 5.0, axis: 'z', h0: 0, h1: 0.18 }], tiers: [{ poly: rect(-1, 5.0, 1, 7), h: 0.18 }],
    bumps: [{ x: 0.55, z: 3.8, r: 0.4, h: 0.1 }], posts: [J13_IDOL(-0.1, 5.9)] },
  /* 2: the split shrine: the long left aisle through the mud, or the right one past the pool */
  { par: 3, sol: [[4.5,0.92,0]], tee: [0, 0.5], cup: [-0.6, 5.8], aim0: 0, shape: rect(-1.2, 0, 1.2, 6.6),
    inner: [[[0, 1.6], [0, 5.0]]],
    zones: [J13_WATER(rect(-1.2, 2.6, -0.45, 3.3)), J13_MUD(rect(0.05, 3.8, 1.2, 4.4))],
    tubes: [{ a: [0.6, 3.0], b: [-0.6, 4.2], dir: 0, keep: 0, add: 0.6 }],
    posts: [J13_IDOL(0.6, 5.4), J13_IDOL(-0.15, 6.1)], bumps: [{ x: -0.6, z: 1.5, r: 0.45, h: 0.12 }] },
  /* 3: the dusk lawn, a long green doglegging left: a leaning front with a ridge, a broad bank up to the top tier, a swale before the cup */
  { par: 3, sol: [[186,0.96,0]], tee: [0, 0.5], cup: [-1.4, 10.4],
    shape: [[-1.5, 0], [1.5, 0], [1.5, 6.5], [0.5, 7.5], [0.5, 11.4], [-2.5, 11.4], [-2.5, 6.5], [-1.5, 5.5]],
    tiers: [{ poly: rect(-2.5, 0, 1.5, 6.5), h: 0.05, sx: 0.012 }, { poly: rect(-2.5, 7.3, 1.5, 11.4), h: 0.2 }],
    ramps: [{ x0: -2.5, z0: 6.5, x1: 1.5, z1: 7.3, axis: 'z', h0: 0.05, h1: 0.2 }],
    bumps: [{ x: 0.3, z: 3.5, r: 1.4, h: 0.12 }, { x: -0.6, z: 8.6, r: 1.0, h: -0.07 }] },
  /* 4: the waterfall: drop through the gap to the middle terrace, round the wall, drop to the cup; or the tunnel */
  { par: 3, sol: [[14,0.4,0],[22,0.76,0]], tee: [0, 0.5], cup: [0.4, 6.9], shape: rect(-1, 0, 1, 7.6),
    tiers: [{ poly: rect(-1, 0, 1, 2.6), h: 0.4 }, { poly: rect(-1, 2.6, 1, 4.6), h: 0.2 }],
    inner: [[[-1, 2.6], [-0.3, 2.6]], [[0.3, 2.6], [1, 2.6]], [[-0.4, 4.6], [1, 4.6]]],
    zones: [J13_WATER(rect(0.3, 2.6, 1, 3.3)), J13_MUD(rect(-1, 3.5, -0.2, 4.0))],
    tubes: [{ a: [0.7, 2.1], b: [0.6, 5.1], dir: 0, keep: 0, add: 0.6 }],
    posts: [J13_IDOL(-0.3, 6.3), J13_IDOL(0.75, 6.2, 0.11)], bumps: [{ x: -0.5, z: 5.6, r: 0.45, h: 0.14 }] },
  /* 5: two rivers, two bridges, a boulder behind each */
  { par: 3, sol: [[38,0.92,1],[6.75,0.66,0]], tee: [0, 0.5], cup: [0.3, 6.5], shape: rect(-1, 0, 1, 7.2),
    zones: [J13_WATER(rect(-1, 2.0, 0.2, 2.6)), J13_WATER(rect(0.7, 2.0, 1, 2.6)), J13_WATER(rect(-1, 4.2, -0.7, 4.8)), J13_WATER(rect(-0.2, 4.2, 1, 4.8))],
    movers: [{ kind: 'slide', ax: -0.6, az: 3.4, bx: 0.6, bz: 3.4, r: 0.17, period: 2.4, phase: 0, look: 'stonehead' }, { kind: 'slide', ax: 0.6, az: 5.5, bx: -0.6, bz: 5.5, r: 0.17, period: 3.9, phase: 1, rest: 0.4, look: 'frog' }], bumps: [{ x: -0.3, z: 1.2, r: 0.4, h: 0.1 }] },
  /* 6: the switchback: up the stair, across the terrace, down the far stair; or the tunnel by the pool */
  { par: 4, sol: [[9,0.35,0],[150.5,0.67,0]], tee: [0, 0.5], cup: [2.3, 0.8], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 4.4], [1.7, 4.4], [1.7, 0], [2.9, 0], [2.9, 6], [-0.7, 6]],
    ramps: [{ x0: -0.7, z0: 3.6, x1: 0.7, z1: 4.4, axis: 'z', h0: 0, h1: 0.2 }, { x0: 1.7, z0: 3.2, x1: 2.9, z1: 4.4, axis: 'z', h0: 0, h1: 0.2 }],
    tiers: [{ poly: rect(-0.7, 4.4, 2.9, 6), h: 0.2 }],
    zones: [J13_WATER(rect(0.1, 2.95, 0.7, 3.3)), J13_MUD(rect(0.6, 5.0, 1.5, 6))],
    tubes: [{ a: [0.4, 2.6], b: [2.3, 2.0], dir: 180, keep: 0, add: 0.6 }],
    movers: [{ kind: 'pop', x: 2.3, z: 2.65, r: 0.17, period: 3, phase: 0, look: 'idol' }], posts: [J13_IDOL(1.95, 1.3), J13_IDOL(2.65, 0.4, 0.1)] },
  /* 7: the stepped lawn, a long green: three broad tiers falling away from the tee, a hump on the middle one, a low mound by the cup */
  { par: 3, sol: [[28,0.84,0]], tee: [0, 0.5], cup: [-0.5, 11.3], shape: rect(-1.5, 0, 1.5, 12.4),
    tiers: [{ poly: rect(-1.5, 0, 1.5, 4), h: 0.3 }, { poly: rect(-1.5, 4.8, 1.5, 8.5), h: 0.15, sx: 0.01 }, { poly: rect(-1.5, 9.3, 1.5, 12.4), h: 0 }],
    ramps: [{ x0: -1.5, z0: 4, x1: 1.5, z1: 4.8, axis: 'z', h0: 0.3, h1: 0.15 }, { x0: -1.5, z0: 8.5, x1: 1.5, z1: 9.3, axis: 'z', h0: 0.15, h1: 0 }],
    bumps: [{ x: -0.6, z: 6.6, r: 1.3, h: 0.1 }, { x: 0.9, z: 10.2, r: 0.9, h: 0.06 }] },
  /* 8: the island shrine: walk the plank bridge over the gorge, or take the tunnel across */
  { par: 3, sol: [[-0.25,0.65,0]], tee: [0, 0.5], cup: [0.5, 6.2], aim0: 0,
    floors: [rect(-0.6, 0, 0.6, 2.4), rect(-0.2, 2.4, 0.2, 4.0), rect(-1.2, 4.0, 1.2, 6.8)],
    walls: [[[-0.2, 2.4], [-0.6, 2.4], [-0.6, 0], [0.6, 0], [0.6, 2.4], [0.2, 2.4]], [[-0.2, 4.0], [-1.2, 4.0], [-1.2, 6.8], [1.2, 6.8], [1.2, 4.0], [0.2, 4.0]]],
    tubes: [{ a: [0.36, 2.0], b: [-0.8, 4.6], dir: 0, keep: 0.5 }],
    zones: [J13_MUD(rect(-1.2, 5.2, -0.2, 5.6))], posts: [J13_IDOL(-0.1, 6.3), J13_IDOL(0.8, 5.5, 0.11)] },
  /* 9: the serpent run: up the stair into the idol's mouth, shot out along the high gallery, off the
     carved corner, down the conveyor into the serpent's tail tunnel, then spat sideways into the
     coin-funnel bowl to spiral round and round into the cup. Hit it firm and straight and watch */
  { par: 3, auto: true, sol: [[0, 0.7, 0]], tee: [0, 0.5], cup: [2.0, 0.7], aim0: 0,
    floors: [rect(-0.35, 0, 0.35, 3.8), [[0.9, 3.2], [3.5, 3.2], [3.5, 0.4], [4.2, 0.4], [4.2, 3.5], [3.8, 3.9], [0.9, 3.9]], rect(0.7, -1.2, 3.3, 2.6)],
    walls: [ring(rect(-0.35, 0, 0.35, 3.8)), ring([[0.9, 3.2], [3.5, 3.2], [3.5, 0.4], [4.2, 0.4], [4.2, 3.5], [3.8, 3.9], [0.9, 3.9]]), ring(rect(0.7, -1.2, 3.3, 2.6))],
    ramps: [{ x0: -0.35, z0: 1.2, x1: 0.35, z1: 2.0, axis: 'z', h0: 0, h1: 0.15 }],
    tiers: [{ poly: rect(-0.35, 2.0, 0.35, 3.8), h: 0.15 }, { poly: [[0.9, 3.2], [3.5, 3.2], [3.5, 0.4], [4.2, 0.4], [4.2, 3.5], [3.8, 3.9], [0.9, 3.9]], h: 0.45 }],
    zones: [{ push: [0, -1.2], poly: rect(3.55, 1.25, 4.15, 3.2) }],
    tubes: [{ a: [0, 3.4], b: [1.25, 3.68], dir: 90, keep: 0, add: 2.0 }, { a: [3.95, 0.85], b: [0.95, -0.6], dir: 10, keep: 0, add: 1.4 }],
    drains: [{ x: 2.0, z: 0.7, r: 1.0, depth: 0.3 }] },
  /* 10: the swinging stones: time a putt down the causeway between the pools while three stones swing across it in a wave, or creep round the muddy ledge */
  { par: 3, sol: [[176,0.96,0],[68,0.76,0]], tee: [-0.4, 0.5], cup: [-0.5, 6.6], aim0: 6,
    shape: [[-1.2, 0], [1.8, 0], [1.8, 7.4], [-1.2, 7.4]],
    zones: [J13_WATER(rect(-1.2, 1.7, -0.3, 4.9)), J13_WATER(rect(0.3, 1.7, 0.95, 4.9)), J13_MUD(rect(0.95, 3.0, 1.8, 3.3))],
    movers: [
      { kind: 'slide', ax: -0.8, az: 2.3, bx: 0.8, bz: 2.3, r: 0.14, period: 2.8, phase: 0, look: 'totem' },
      { kind: 'slide', ax: -0.8, az: 3.3, bx: 0.8, bz: 3.3, r: 0.17, period: 2.8, phase: 1.2, look: 'totem' },
      { kind: 'slide', ax: -0.8, az: 4.3, bx: 0.8, bz: 4.3, r: 0.14, period: 2.8, phase: 2.4, look: 'totem' },
    ], posts: [J13_IDOL(-0.2, 5.8)] },
  /* 11: the long climb, a long green: a broad lawn rising away and leaning left, a big ridge, a swale, a mound guarding the back tier */
  { par: 3, sol: [[12,0.96,0]], tee: [0, 0.5], cup: [1.0, 12.4], shape: rect(-2, 0, 2, 13.6),
    tiers: [{ poly: rect(-2, 0, 2, 9), h: 0, sz: 0.012, sx: -0.006 }, { poly: rect(-2, 9, 2, 13.6), h: 0.108, sx: -0.006 }],
    bumps: [{ x: -0.8, z: 4.0, r: 1.8, h: 0.14 }, { x: 1.0, z: 7.5, r: 1.2, h: -0.08 }, { x: -0.6, z: 11.0, r: 1.0, h: 0.07 }] },
  /* 12: the sleeping serpent: drop off its tail and ride the rail round and round its coils; the pace decides how deep you get, and a boulder rolls across the way in to the heart */
  { par: 2, sol: [[12,1,2],[4,0.37,0]], tee: [-0.24, 0.5], cup: [1.6, 3.0], aim0: 0,
    shape: [[-0.4, 0], [0.4, 0], ...J13_ARC(1.6, 3, 1.2, 270, 90, 14), ...J13_ARC(1.2, 3, 1.6, 90, -90, 18)],
    tiers: [{ poly: rect(-0.5, -0.1, 0.4, 1.0), h: 0.3 }], ramps: [{ x0: -0.5, z0: 1.0, x1: 0.4, z1: 2.4, axis: 'z', h0: 0.3, h1: 0 }],
    bumps: [{ x: 1.6, z: 3.0, r: 1.4, h: -0.08 }], zones: [{ surf: 'fast', poly: [[-0.4, 2.4], [0.4, 2.4], ...J13_ARC(1.2, 3, 0.8, -90, 90, 12), ...J13_ARC(1.2, 3, 1.6, 90, -90, 18)] }, { surf: 'fast', poly: [...J13_ARC(1.6, 3, 1.2, 270, 90, 14), ...J13_ARC(1.6, 3, 0.4, 90, 270, 8)] }],
    movers: [{ kind: 'slide', ax: 0.62, az: 3.05, bx: 0.94, bz: 3.05, r: 0.1, period: 3.6, phase: 0, rest: 0.3, look: 'frog' }],
    inner: [[...J13_ARC(1.2, 3, 0.8, -90, 90, 12), ...J13_ARC(1.6, 3, 0.4, 90, 270, 8).slice(1)]] },
  /* 13: the stone door slides across the only gap in the temple wall; drop through, cross the bridge; or the tunnel */
  { par: 4, crazy: true, sol: [[0.5,0.68,1]], tee: [0, 0.5], cup: [-0.5, 7.6], shape: rect(-1.2, 0, 1.2, 8.4),
    tiers: [{ poly: rect(-1.2, 0, 1.2, 3.0), h: 0.4 }],
    inner: [[[-1.2, 3.0], [-0.35, 3.0]], [[0.35, 3.0], [1.2, 3.0]]],
    movers: [{ kind: 'gate', ax: -0.6, az: 3, bx: 0.6, bz: 3, len: 0.25, ang: 90, period: 3.9, phase: 0, rest: 0.3, look: 'door' }],
    zones: [J13_WATER(rect(-1.2, 5.2, -0.1, 5.7)), J13_WATER(rect(0.4, 5.2, 1.2, 5.7)), J13_MUD(rect(0.3, 3.6, 1.2, 4.2))],
    tubes: [{ a: [0.95, 2.6], b: [-0.85, 6.2], dir: 0, keep: 0, add: 0.45 }],
    posts: [J13_IDOL(0.3, 6.8), J13_IDOL(-0.6, 4.3)], bumps: [{ x: 0.6, z: 7.6, r: 0.4, h: 0.12 }] },
  /* 14: the zigzag: up the stair, across the canopy walk, up the back stair, then drop into the cup lane; or the tunnel */
  { par: 4, crazy: true, sol: [[3, 0.35, 0], [0, 0.4, 0]], tee: [0, 0.5], cup: [2.8, 4.6], aim0: 0,
    shape: [[-0.4, 0], [0.4, 0], [0.4, 4.2], [1.2, 4.2], [1.2, 0], [3.4, 0], [3.4, 5.4], [-0.4, 5.4]],
    inner: [[[2.2, 0.8], [2.2, 5.4]]],
    ramps: [{ x0: -0.4, z0: 3.4, x1: 0.4, z1: 4.2, axis: 'z', h0: 0, h1: 0.2 }, { x0: 1.2, z0: 3.2, x1: 2.2, z1: 4.2, axis: 'z', h0: 0.4, h1: 0.2 }],
    tiers: [{ poly: rect(-0.4, 4.2, 2.2, 5.4), h: 0.2 }, { poly: rect(1.2, 0, 2.2, 3.2), h: 0.4 }],
    zones: [J13_WATER(rect(0.05, 2.9, 0.4, 3.25)), J13_MUD(rect(2.2, 2.2, 2.8, 2.6))],
    tubes: [{ a: [0.2, 2.55], b: [2.8, 1.4], dir: 0, keep: 0, add: 0.5 }],
    movers: [{ kind: 'orbit', x: 2.8, z: 3.2, rx: 0.22, rz: 0.6, r: 0.13, w: 1.7, phase: 0, look: 'python' }], posts: [J13_IDOL(1.7, 1.6), J13_IDOL(3.1, 3.95, 0.1)] },
  /* 15: the leap: launch off the kicker over the gorge, or creep round the narrow ledge through the mud */
  { par: 4, crazy: true, sol: [[3,0.95,0],[4.5,1,0]], tee: [0, 0.5], cup: [-0.6, 7.2], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 3.6), rect(0.8, 1.6, 1.4, 4.4), rect(-1.2, 4.4, 1.4, 8)],
    walls: [[[-0.3, 3.6], [-0.8, 3.6], [-0.8, 0], [0.8, 0], [0.8, 1.6], [1.4, 1.6], [1.4, 8], [-1.2, 8], [-1.2, 4.4], [-0.45, 4.4]], [[0.3, 3.6], [0.8, 3.6], [0.8, 4.4], [0.45, 4.4]]],
    ramps: [{ x0: -0.3, z0: 2.4, x1: 0.3, z1: 3.6, axis: 'z', h0: 0, h1: 0.3 }],
    zones: [J13_MUD(rect(0.8, 2.6, 1.4, 3.2))],
    posts: [J13_IDOL(0.2, 6.6), J13_IDOL(-0.9, 6.0, 0.11)], bumps: [{ x: 0.5, z: 5.6, r: 0.5, h: 0.18 }],
    movers: [{ kind: 'slide', ax: -0.7, az: 5.2, bx: 0, bz: 5.2, r: 0.15, period: 2.6, phase: 0, look: 'stonehead' }] },
  /* 16: the horseshoe: ride the rail round the curved back wall of the leaning gallery; the pace decides how far down the return lane it runs */
  { par: 2, sol: [[4,0.6,0]], tee: [-0.5, 1.9], cup: [0.5, 1.0], aim0: -8,
    shape: [[-1, 1.4], [0, 1.4], [0, -0.4], [1, -0.4], [1, 3.2], [0.966, 3.459], [0.866, 3.7], [0.707, 3.907], [0.5, 4.066], [0.259, 4.166], [0, 4.2], [-0.259, 4.166], [-0.5, 4.066], [-0.707, 3.907], [-0.866, 3.7], [-0.966, 3.459], [-1, 3.2]],
    inner: [[[0, 1.4], [0, 3.2]]],
    tiers: [{ poly: [[-1, 1.4], [0, 1.4], [0, 3.2], [1, 3.2], [0.966, 3.459], [0.866, 3.7], [0.707, 3.907], [0.5, 4.066], [0.259, 4.166], [0, 4.2], [-0.259, 4.166], [-0.5, 4.066], [-0.707, 3.907], [-0.866, 3.7], [-0.966, 3.459], [-1, 3.2]], h: 0.23, sx: -0.05 }],
    ramps: [{ x0: 0, z0: -0.4, x1: 1, z1: 3.2, axis: 'z', h0: 0, h1: 0.18 }] },
  /* 17: the crocodile pits: off the ledge into a field of eight pools; thread the narrow necks straight through or bank round the edge, then climb the stair to the altar */
  { par: 3, crazy: true, sol: [[2,0.8,0],[58,0.72,0]], tee: [0, 0.5], cup: [-0.6, 7.5], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 1.5], [1.5, 1.5], [1.5, 8.4], [-1.5, 8.4], [-1.5, 1.5], [-0.7, 1.5]],
    tiers: [{ poly: rect(-1.5, 0, 1.5, 1.5), h: 0.25 }, { poly: rect(-1.5, 6.4, 1.5, 8.4), h: 0.2 }],
    ramps: [{ x0: 0.15, z0: 5.6, x1: 0.75, z1: 6.4, axis: 'z', h0: 0, h1: 0.2 }],
    zones: [J13_WATER(J13_ARC(-0.3, 2.9, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(0.66, 2.9, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(-1, 3.1, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(-0.24, 3.95, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(0.72, 3.95, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(-0.17, 5, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(0.79, 5, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(-0.95, 4.6, 0.25, 0, 330, 11))],
    posts: [J13_IDOL(0, 7.35)] },
  /* 18: the sun temple: two stairs, the stone door before the idol's mouth, then jump the river to the boulder green */
  { par: 5, crazy: true, sol: [[240,1,0],[302,0.8,0],[2.75,0.67,0]], tee: [0, 0.5], cup: [0.3, 9.8], shape: rect(-1.5, 0, 1.5, 10.4),
    ramps: [{ x0: 0.8, z0: 2.0, x1: 1.5, z1: 2.8, axis: 'z', h0: 0, h1: 0.2 }, { x0: -1.5, z0: 4.3, x1: -0.8, z1: 5.0, axis: 'z', h0: 0.2, h1: 0.4 },
      { x0: -0.4, z0: 7.4, x1: 0.4, z1: 8.0, axis: 'z', h0: 0, h1: 0.2 }],
    tiers: [{ poly: rect(-1.5, 2.8, 1.5, 5.0), h: 0.2 }, { poly: rect(-1.5, 5.0, 1.5, 6.5), h: 0.4 }],
    inner: [[[-1.5, 6.5], [1.5, 6.5]]],
    zones: [J13_WATER(rect(-1.5, 8.0, 1.0, 8.6)), J13_MUD(rect(-0.4, 3.4, 0.6, 4.2))],
    movers: [{ kind: 'gate', ax: -0.9, az: 5.55, bx: 0.9, bz: 5.55, len: 0.3, ang: 90, period: 3.4, phase: 0, look: 'bamboo' }, { kind: 'orbit', x: 0, z: 9, rx: 0.7, rz: 0.5, r: 0.15, w: 1.6, phase: 0, look: 'python' }],
    tubes: [{ a: [0, 6.05], b: [0, 6.95], dir: 0, keep: 0.5, add: 0.3 }],
    posts: [J13_IDOL(-0.6, 1.6), J13_IDOL(0.5, 1.2), J13_IDOL(-0.6, 9.7, 0.11)] },
] });
