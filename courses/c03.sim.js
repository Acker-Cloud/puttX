/* world 3, jungle temple: rivers and pools with narrow stone bridges, temple tunnels (tubes, some
   of them risky shortcuts), stepped temple tiers with ramps, mud, idol posts and a rolling boulder. */
const J3_IDOL = (x, z, r = 0.13) => ({ x, z, r, top: 0.3, look: 'idol' });
const J3_WATER = poly => ({ surf: 'water', poly });
const J3_MUD = poly => ({ surf: 'mud', poly });
/* a curved wall: n straight pieces round (cx, cz) from heading a0 to a1 degrees (0 is +z, 90 is +x) */
const J3_ARC = (cx, cz, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [+(cx + dsin(a) * r).toFixed(3), +(cz + dcos(a) * r).toFixed(3)];
});
/* a crocodile's tooth */
const J3_TOOTH = (x, z) => ({ x, z, r: 0.1, top: 0.22, look: 'tooth' });
/* the outline of a lane along a centre line, w(i) the half width at point i, closed at the far end by the points of `end` */
const J3_LANE = (pts, w, end = []) => {
  const side = s => pts.map(([x, z], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], k = s * w(i) / Math.sqrt(dx * dx + dz * dz);
    return [+(x + dz * k).toFixed(3), +(z - dx * k).toFixed(3)];
  });
  return [...side(1), ...end, ...side(-1).reverse()];
};
registerWorld(3, { holes: [
  /* 1: the talking idol. Roll into its mouth: a soft putt comes out far from the cup, a firm one runs right past it, a hard one comes back at it from behind */
  { par: 3, sol: [[0,0.625,0],[-99.29,0.06,0]], tee: [0, 0.5], cup: [-0.35, 5.6], aim0: 0,
    floors: [[[-0.8, 0], [0.8, 0], [0.8, 1.5], [0.32, 2.6], [-0.32, 2.6], [-0.8, 1.5]], [[-1.5, 3.2], [1.5, 3.2], [1.5, 6.2], [0.9, 6.9], [-0.9, 6.9], [-1.5, 6.2]]],
    walls: [ring([[-0.8, 0], [0.8, 0], [0.8, 1.5], [0.32, 2.6], [-0.32, 2.6], [-0.8, 1.5]]), ring([[-1.5, 3.2], [1.5, 3.2], [1.5, 6.2], [0.9, 6.9], [-0.9, 6.9], [-1.5, 6.2]])],
    tubes: [{ a: [0, 2.2], b: [0.75, 6.4], dir: 230, keep: 0.45, add: 0.3, outs: [{ under: 1.3, b: [1.1, 3.6], dir: 0 }, { under: 2.4, b: [0, 3.6], dir: 0 }] }],
    posts: [J3_IDOL(0.5, 4.7), J3_IDOL(-1.0, 4.9)] },
  /* 2: temple steps: a narrow ramp to the first terrace, a side ramp to the second */
  { par: 3, sol: [[3,0.875,0],[-99,0.18,0]], tee: [0, 0.5], cup: [-0.45, 6.5], shape: rect(-0.9, 0, 0.9, 7.2),
    ramps: [{ x0: -0.5, z0: 2.2, x1: 0.5, z1: 3.0, axis: 'z', h0: 0, h1: 0.2 }, { x0: 0.2, z0: 4.8, x1: 0.9, z1: 5.5, axis: 'z', h0: 0.2, h1: 0.4 }],
    tiers: [{ poly: rect(-0.9, 3.0, 0.9, 5.5), h: 0.2 }, { poly: rect(-0.9, 5.5, 0.9, 7.2), h: 0.4 }],
    zones: [J3_MUD(rect(-0.9, 3.6, -0.1, 4.6))], posts: [J3_IDOL(0, 6.3)] },
  /* 3: the python: nose to tail down a snake asleep in the grass. Play the rails round its bends and between its eyes, to the cup on its nose */
  { par: 3, sol: [[312,1,0],[269,0.885,0]], tee: [0.8, 0.5], cup: [-0.8, 7.75], aim0: 0,
    shape: J3_LANE(Array.from({ length: 31 }, (_, i) => [0.8 * dcos(i * Math.PI / 10), i * 0.2]), i => 0.5 - 0.004 * i, J3_ARC(-0.8, 6.95, 0.98, 155, -155, 14)),
    posts: [{ x: -1.25, z: 6.95, r: 0.13, top: 0.2, look: 'eye' }, { x: -0.35, z: 6.95, r: 0.13, top: 0.2, look: 'eye' }] },
  /* 4: the temple lawn, a long green: a leaning front, a ridge and a swale, then a broad bank up to the flat top tier */
  { par: 3, sol: [[-1,0.85,0]], tee: [0, 0.5], cup: [0.7, 9.6], shape: rect(-1.6, 0, 1.6, 10.6),
    tiers: [{ poly: rect(-1.6, 0, 1.6, 7.2), h: 0.06, sx: 0.01 }, { poly: rect(-1.6, 8.0, 1.6, 10.6), h: 0.36 }],
    ramps: [{ x0: -1.6, z0: 7.2, x1: 1.6, z1: 8.0, axis: 'z', h0: 0.06, h1: 0.36 }],
    bumps: [{ x: -0.5, z: 3.6, r: 1.5, h: 0.12 }, { x: 0.9, z: 5.6, r: 1.1, h: -0.07 }] },
  /* 5: the rapids: two cross-currents run opposite ways; aim upstream and firm to thread the idols between them, too soft and you are swept off to the pool */
  { par: 2, sol: [[-3.9,0.85,0],[-94.93,0.11,0]], tee: [0.6, 0.5], cup: [0.5, 6.9], aim0: 350, shape: rect(-1.4, 0, 1.4, 7.4),
    zones: [J3_WATER(rect(1.0, 1.9, 1.4, 3.1)), J3_WATER(rect(-1.4, 4.0, -1.1, 5.2)), { surf: 'fast', push: [2.2, 0], poly: rect(-1.0, 1.9, 0.9, 3.1) }, { surf: 'fast', push: [-2.2, 0], poly: rect(-1.1, 4.0, 1.0, 5.2) }],
    posts: [J3_IDOL(-0.5, 3.55, 0.12), J3_IDOL(0.15, 3.55, 0.12), J3_IDOL(0.8, 3.55, 0.12), J3_IDOL(0.75, 6.15, 0.12)] },
  /* 6: the plunge pool. The stone lip throws the ball clean over the water; the pace decides if it gets there. The rope walk at the side is dry and slow */
  { par: 3, sol: [[180,0.97,0]], tee: [-0.4, 0.6], cup: [0.75, 7.1], aim0: 0,
    shape: [[-1.2, 0], [1.4, 0], [1.4, 7.8], [-1.2, 7.8]],
    kicks: [{ x: -0.4, z: 2.3, r: 0.2, up: 2.6 }], zones: [J3_WATER(rect(-1.2, 2.65, 0.85, 3.3)), J3_MUD(rect(0.85, 2.8, 1.4, 3.2))],
    ramps: [{ x0: -1.2, z0: 5.2, x1: 1.4, z1: 6.0, axis: 'z', h0: 0, h1: 0.1 }], tiers: [{ poly: rect(-1.2, 6.0, 1.4, 7.8), h: 0.1 }],
    posts: [J3_IDOL(0.35, 6.5), J3_IDOL(-0.5, 7.0)] },
  /* 7: switchback. Up the ramp, round the terrace past the mud, and up the back stair to the cup between its idols */
  { par: 3, sol: [[355.5,1,0],[160,0.72,0]], tee: [0, 0.5], cup: [2.4, 0.8], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 4.2], [1.8, 4.2], [1.8, 0], [3.0, 0], [3.0, 5.0], [2.4, 5.6], [0, 5.6], [-0.6, 5.0]],
    ramps: [{ x0: -0.6, z0: 3.2, x1: 0.6, z1: 4.2, axis: 'z', h0: 0, h1: 0.2 }, { x0: 1.8, z0: 2.4, x1: 3.0, z1: 3.4, axis: 'z', h0: 0.4, h1: 0.2 }],
    tiers: [{ poly: [[-0.6, 4.2], [3.0, 4.2], [3.0, 5.6], [-0.6, 5.6]], h: 0.2 }, { poly: rect(1.8, 3.4, 3.0, 4.2), h: 0.2 }, { poly: rect(1.8, 0, 3.0, 2.4), h: 0.4 }],
    zones: [J3_MUD(rect(1.0, 4.2, 1.6, 4.9))], posts: [J3_IDOL(2.0, 1.2), J3_IDOL(2.75, 0.45)] },
  /* 8: the crocodile, from teeth to tail: down its throat, past the live frog in its belly, and round the curl of its tail to the cup at the tip */
  { par: 3, crazy: true, sol: [[1.5,0.925,0],[-176.87,0.03,0]], tee: [0, 0.5], cup: [1.85, 6.85], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.2], [1.5, 1.7], [1.5, 2.1], [0.34, 4.6], ...J3_ARC(0, 5.75, 1.15, 160, 24, 8), ...J3_ARC(1, 7.2, 0.55, -90, 90, 8), [1.55, 6.75], [1.85, 6.45], [2.15, 6.75], ...J3_ARC(1, 7.2, 1.15, 90, -90, 12), ...J3_ARC(0, 5.75, 1.15, -8, -160, 9), [-0.34, 4.6], [-1.5, 2.1], [-1.5, 1.7], [-0.6, 1.2]],
    posts: [[1.16, 2.35], [0.89, 2.93], [0.63, 3.49], [0.42, 3.95]].flatMap(([x, z]) => [J3_TOOTH(x, z), J3_TOOTH(-x, z)]),
    movers: [{ kind: 'slide', ax: -0.55, az: 5.4, bx: 0.55, bz: 5.4, r: 0.19, period: 3.2, phase: 0, rest: 0.3, look: 'frog' }] },
  /* 9: the turtle moat: a round island behind a ring of water; the front bridge is short, but the river turtle swims across it and an idol guards the cup; or walk round to the wide side
     bridges */
  { par: 3, sol: [[198.5,0.91,0]], tee: [-0.3, 0.5], cup: [0, 4.9], aim0: 4,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 1.6], ...J3_ARC(0, 4.9, 2.4, 145, -145, 12), [-0.8, 1.6]],
    zones: [J3_WATER([...J3_ARC(0, 4.9, 1.5, 191, 257, 6), ...J3_ARC(0, 4.9, 1.0, 257, 199, 6)]), J3_WATER([...J3_ARC(0, 4.9, 1.5, 285, 435, 12), ...J3_ARC(0, 4.9, 1.0, 430, 292, 12)]), J3_WATER([...J3_ARC(0, 4.9, 1.5, 105, 169, 6), ...J3_ARC(0, 4.9, 1.0, 161, 112, 6)])],
    posts: [J3_IDOL(0.08, 4.4, 0.12)], movers: [{ kind: 'slide', ax: -0.8, az: 3.55, bx: 0.8, bz: 3.55, r: 0.15, period: 5.2, phase: 0, rest: 0.3, look: 'turtle' }] },
  /* 10: the idol's three wishes: soft, firm or hard, the idol always grants it. Each pace has its own pipe, its own whirlpool and its own way into the great bowl at the end. Just hit its mouth */
  { par: 3, auto: true, sol: [[0, 0.6, 0]], tee: [0, 0.5], cup: [0, 7.6], aim0: 0,
    floors: [[[-0.6, 0], [0.6, 0], [0.6, 1.4], [0.26, 2.9], [-0.26, 2.9], [-0.6, 1.4]], [[-3.1, 3.3], [3.1, 3.3], [3.1, 6.0], [1.7, 9.2], [-1.7, 9.2], [-3.1, 6.0]]],
    walls: [ring([[-0.6, 0], [0.6, 0], [0.6, 1.4], [0.26, 2.9], [-0.26, 2.9], [-0.6, 1.4]]), ring([[-3.1, 3.3], [3.1, 3.3], [3.1, 6.0], [1.7, 9.2], [-1.7, 9.2], [-3.1, 6.0]])],
    tubes: [{ a: [0, 2.5], b: [-2.75, 4.5], dir: 40, keep: 0, add: 0.7, outs: [{ under: 1.6, b: [0.95, 4.5], dir: 40 }, { under: 2.5, b: [-0.9, 4.5], dir: 40 }] },
      { a: [-1.85, 4.5], b: [-1.35, 7.6], dir: 40, keep: 0, add: 0.9 }, { a: [0, 4.5], b: [0, 6.25], dir: -50, keep: 0, add: 0.9 }, { a: [1.85, 4.5], b: [1.35, 7.6], dir: 220, keep: 0, add: 0.9 }],
    drains: [{ x: -1.85, z: 4.5, r: 0.78, depth: 0.2 }, { x: 0, z: 4.5, r: 0.78, depth: 0.2 }, { x: 1.85, z: 4.5, r: 0.78, depth: 0.2 }, { x: 0, z: 7.6, r: 1.2, depth: 0.3, flat: 0.12 }] },
  /* 11: the river god: no bridge, only his mouth. Soft comes up on the near rock, firm on the rock by the cup, hard is flung right across to the far corner */
  { par: 3, sol: [[54,1,0],[-12.51,0.18,0]], tee: [0.4, 0.5], cup: [-0.9, 7.0], aim0: 350, shape: rect(-1.6, 0, 1.6, 7.8),
    zones: [J3_WATER([[-1.6, 2.9], [1.6, 2.9], [1.6, 5.5], [1.1, 5.5], [1.1, 4.4], [1.4, 4.1], [1.4, 3.6], [1.1, 3.3], [0.6, 3.3], [0.3, 3.6], [0.3, 4.1], [0.6, 4.4], [0.6, 5.5], [-0.5, 5.5], [-0.5, 4.9], [-0.2, 4.6], [-0.2, 4.1], [-0.5, 3.8], [-1.0, 3.8], [-1.3, 4.1], [-1.3, 4.6], [-1.0, 4.9], [-1.0, 5.5], [-1.6, 5.5]]), J3_MUD(rect(0.7, 7.1, 1.6, 7.8))],
    tubes: [{ a: [0, 2.4], b: [1.3, 6.0], dir: 0, keep: 0.35, add: 0.4, outs: [{ under: 1.4, b: [0.85, 3.7], dir: 0 }, { under: 2.5, b: [-0.75, 4.2], dir: 0 }] }],
    posts: [J3_IDOL(-0.3, 6.4), J3_IDOL(0.3, 7.0), J3_IDOL(-0.4, 2.35), J3_IDOL(0.4, 2.35)] },
  /* 12: the ricochet: off the first carved corner, along the gallery, off the second and up to the cup, with the pool waiting behind it */
  { par: 2, sol: [[310.5,0.97,0]], tee: [0, 0.5], cup: [1.6, 3.75], aim0: 0,
    shape: [[-0.5, 0], [0.5, 0], [0.5, 1.44], [1.5, 1.44], [2.25, 2.44], [2.25, 4.4], [1.25, 4.4], [1.25, 2.44], [0.5, 2.44], [-0.5, 1.6]],
    zones: [J3_WATER(rect(1.25, 4.0, 2.25, 4.4))] },
  /* 13: three temple terraces, each ramp on the other side, a boulder guarding the top */
  { par: 4, sol: [[296,0.92,0],[10,0.56,0]], tee: [0, 0.5], cup: [0.5, 8.4], shape: [[-1.2, 0], [1.2, 0], [1.2, 2.5], [1.2, 5], [1.2, 7], [1.2, 9], [-1.2, 9], [-1.2, 7], [-1.2, 5], [-1.2, 2.5]],
    ramps: [{ x0: 0.5, z0: 1.7, x1: 1.2, z1: 2.5, axis: 'z', h0: 0, h1: 0.15 }, { x0: -1.2, z0: 4.3, x1: -0.5, z1: 5, axis: 'z', h0: 0.15, h1: 0.3 },
      { x0: -0.25, z0: 6.4, x1: 0.25, z1: 7, axis: 'z', h0: 0.3, h1: 0.42 }],
    tiers: [{ poly: rect(-1.2, 2.5, 1.2, 5), h: 0.15 }, { poly: rect(-1.2, 5, 1.2, 7), h: 0.3 }, { poly: rect(-1.2, 7, 1.2, 9), h: 0.42 }],
    zones: [J3_MUD(rect(-0.2, 3.3, 1.2, 3.9)), J3_MUD(rect(0.5, 5.6, 1.2, 6.3))], posts: [J3_IDOL(-0.6, 5.9), J3_IDOL(0.75, 4.6)],
    movers: [{ kind: 'slide', ax: -0.8, az: 7.75, bx: 0.8, bz: 7.75, r: 0.18, period: 2.4, phase: 0, look: 'stonehead' }], bumps: [{ x: 0.5, z: 8.4, r: 0.45, h: -0.08 }] },
  /* 14: the high lawn, a long green: a leaning front, a big ridge and a swale, a broad bank up to the back tier */
  { par: 2, sol: [[13.5,0.97,0]], tee: [0, 0.5], cup: [0.9, 12.7], shape: rect(-1.7, 0, 1.7, 13.6),
    tiers: [{ poly: rect(-1.7, 0, 1.7, 8.5), h: 0.05, sx: -0.01 }, { poly: rect(-1.7, 9.5, 1.7, 13.6), h: 0.22, sx: 0.008 }],
    ramps: [{ x0: -1.7, z0: 8.5, x1: 1.7, z1: 9.5, axis: 'z', h0: 0.05, h1: 0.22 }],
    bumps: [{ x: 0.6, z: 4.5, r: 2.0, h: 0.15 }, { x: -1.0, z: 6.6, r: 1.2, h: -0.08 }, { x: 0.8, z: 11.6, r: 1.0, h: 0.08 }] },
  /* 15: the mud bank: the causeway winds over the river, but the brave jump straight for the bank in the middle and let its mud catch them */
  { par: 4, crazy: true, sol: [[180,1,0],[311.5,0.8,0],[49,0.72,0]], tee: [-0.7, 0.5], cup: [-0.8, 9.2], aim0: 0, shape: rect(-1.5, 0, 1.5, 10),
    kicks: [{ x: -0.7, z: 2.0, r: 0.2, up: 3.2 }],
    zones: [J3_WATER(rect(-1.5, 2.4, 0.8, 3.6)), J3_WATER(rect(-0.65, 4.6, 1.5, 5.8)), J3_WATER(rect(-1.5, 6.8, -0.4, 7.5)), J3_WATER(rect(0.7, 6.8, 1.5, 7.5)), J3_MUD(rect(-1.5, 3.6, 0.4, 4.6))],
    posts: [J3_IDOL(-0.3, 8.6), J3_IDOL(0.5, 9.2)] },
  /* 16: the lost city: over the hill, across the stream, up to the plaza, through the gate tunnel */
  { par: 5, crazy: true, sol: [[324,0.96,0],[122,0.8,0],[68,1,0],[0,0.44,0]], tee: [0, 0.5], cup: [2.6, 1.0], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 3.6], [0.8, 6.0], [1.8, 6.0], [1.8, 0], [3.4, 0], [3.4, 2.4], [3.4, 7.8], [-0.8, 7.8], [-0.8, 3.6]],
    bumps: [{ x: 0, z: 2.0, r: 0.6, h: 0.35 }],
    ramps: [{ x0: 0.8, z0: 6.0, x1: 1.8, z1: 7.8, axis: 'x', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(1.8, 2.4, 3.4, 7.8), h: 0.3 }],
    inner: [[[1.8, 2.4], [3.4, 2.4]]],
    zones: [J3_WATER(rect(-0.8, 4.4, -0.15, 5.0)), J3_WATER(rect(0.3, 4.4, 0.8, 5.0)), J3_MUD(rect(1.8, 4.0, 2.6, 5.0))],
    tubes: [{ a: [2.6, 3.0], b: [2.6, 2.0], dir: 180, keep: 0, add: 0.5 }],
    posts: [J3_IDOL(3.1, 3.4), J3_IDOL(2.1, 3.4), J3_IDOL(2.15, 0.8)] },
  /* 17: the idol garden: off the high deck and down the slope, rattling through the idols, out of the funnel and onto the green */
  { par: 2, crazy: true, sol: [[2,0.2,0]], tee: [0.1, 0.5], cup: [-0.5, 7.9], aim0: 0,
    shape: [[-1.2, 0], [1.2, 0], [1.2, 1.74], [0.9, 2.3], [1.2, 2.86], [0.9, 3.42], [1.2, 3.98], [0.3, 5.5], [1.3, 6.1], [1.3, 8.0], [0.7, 8.6], [-0.7, 8.6], [-1.3, 8.0], [-1.3, 6.1], [-0.3, 5.5],
      [-1.2, 3.98], [-0.9, 3.42], [-1.2, 2.86], [-0.9, 2.3], [-1.2, 1.74]],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 1.5), h: 0.6 }, { poly: rect(-1.3, 1.5, 1.3, 5.5), h: 0.825, sz: -0.15 }],
    posts: [J3_IDOL(-0.31, 2.3, 0.12), J3_IDOL(0.31, 2.3, 0.12), J3_IDOL(-0.62, 2.86, 0.12), J3_IDOL(0, 2.86, 0.12), J3_IDOL(0.62, 2.86, 0.12),
      J3_IDOL(-0.31, 3.42, 0.12), J3_IDOL(0.31, 3.42, 0.12), J3_IDOL(-0.62, 3.98, 0.12), J3_IDOL(0, 3.98, 0.12), J3_IDOL(0.62, 3.98, 0.12)],
    bumps: [{ x: 0.3, z: 7.0, r: 0.7, h: 0.14 }] },
  /* 18: the great temple. Over the moat past the rolling stone, through the gate, and up to the temple door: how hard you go in is how high you come out. Soft is the garden, firm the
     terrace, hard the very top. Or climb it, stair by stair, round to the back */
  { par: 5, crazy: true, sol: [[312,0.8,0],[80,0.675,0],[290,1,0],[142.63,0.02,0]], tee: [-1.8, 0.5], cup: [0, 7.35], aim0: 0,
    shape: [[-2.5, 0], [-1.1, 0], [-1.1, 1.6], [2.5, 1.6], [2.5, 10.2], [-2.5, 10.2]],
    zones: [J3_WATER(rect(-1.2, 1.6, 2.5, 2.1)), J3_MUD(rect(1.7, 7.6, 2.5, 8.4))],
    tiers: [{ poly: rect(-1.6, 5.2, 1.6, 9.0), h: 0.2 }, { poly: rect(-0.8, 6.1, 0.8, 8.1), h: 0.42 }],
    ramps: [{ x0: 0.8, z0: 4.4, x1: 1.4, z1: 5.2, axis: 'z', h0: 0, h1: 0.2 }, { x0: -0.35, z0: 8.1, x1: 0.35, z1: 8.8, axis: 'z', h0: 0.42, h1: 0.2 }],
    inner: [[[-0.8, 8.1], [-0.8, 6.1], [0.8, 6.1], [0.8, 8.1]], [[-2.5, 3.6], [1.0, 3.6]], [[1.8, 3.6], [2.5, 3.6]]],
    tubes: [{ a: [-0.6, 4.7], b: [-0.45, 6.45], dir: 0, keep: 0.3, add: 0.3, outs: [{ under: 1.3, b: [-2.05, 6.2], dir: 0 }, { under: 2.4, b: [-1.2, 5.6], dir: 0 }] }],
    posts: [J3_IDOL(-1.0, 4.95), J3_IDOL(-0.2, 4.95), J3_IDOL(-0.5, 7.85, 0.1), J3_IDOL(0.5, 7.7, 0.1)],
    movers: [{ kind: 'slide', ax: -2.1, az: 2.75, bx: -0.9, bz: 2.75, r: 0.18, period: 4.4, phase: 0, rest: 0.3, look: 'stonehead' }] },
] });
