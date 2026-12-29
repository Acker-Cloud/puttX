/* world 3, jungle temple: rivers and pools with narrow stone bridges, temple tunnels (tubes, some
   of them risky shortcuts), stepped temple tiers with ramps, mud, idol posts and a rolling boulder. */
const J3_IDOL = (x, z, r = 0.13) => ({ x, z, r, top: 0.3, look: 'idol' });
const J3_ROCK = (ax, az, bx, bz, period, phase = 0, r = 0.18) => ({ kind: 'slide', ax, az, bx, bz, r, period, phase, look: 'boulder' });
const J3_WATER = poly => ({ surf: 'water', poly });
const J3_MUD = poly => ({ surf: 'mud', poly });
/* a curved wall: n straight pieces round (cx, cz) from heading a0 to a1 degrees (0 is +z, 90 is +x) */
const J3_ARC = (cx, cz, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [+(cx + dsin(a) * r).toFixed(3), +(cz + dcos(a) * r).toFixed(3)];
});
registerWorld(3, { holes: [
  /* 1: the stream. A stone bridge off to the left, the cup back on the right behind a mound */
  { par: 2, sol: [[1,0.76,0]], tee: [0, 0.5], cup: [-0.25, 5.3], aim0: 4, shape: rect(-0.8, 0, 0.8, 6),
    zones: [J3_WATER(rect(-0.8, 2.6, 0, 3.2)), J3_WATER(rect(0.45, 2.6, 0.8, 3.2))],
    bumps: [{ x: 0.1, z: 4.4, r: 0.45, h: 0.12 }], posts: [J3_IDOL(0.45, 4.9, 0.12)] },
  /* 2: temple steps: a narrow ramp to the first terrace, a side ramp to the second */
  { par: 3, sol: [[322.25,0.89,0]], tee: [0, 0.5], cup: [-0.45, 6.5], shape: rect(-0.9, 0, 0.9, 7.2),
    ramps: [{ x0: -0.3, z0: 2.2, x1: 0.3, z1: 3.0, axis: 'z', h0: 0, h1: 0.2 }, { x0: 0.35, z0: 4.8, x1: 0.9, z1: 5.5, axis: 'z', h0: 0.2, h1: 0.4 }],
    tiers: [{ poly: rect(-0.9, 3.0, 0.9, 5.5), h: 0.2 }, { poly: rect(-0.9, 5.5, 0.9, 7.2), h: 0.4 }],
    zones: [J3_MUD(rect(-0.9, 3.6, -0.1, 4.6))], posts: [J3_IDOL(0, 6.3)] },
  /* 3: the tunnel. Bank round the dogleg, or thread the temple tunnel by the pool */
  { par: 3, sol: [[2.25,0.63,0]], tee: [0, 0.5], cup: [3.0, 5.2], aim0: 0, shape: [[-0.6, 0], [0.6, 0], [0.6, 4.4], [3.7, 4.4], [3.7, 6.0], [-0.6, 6.0]],
    zones: [J3_WATER(rect(-0.6, 3.3, -0.1, 4.0))], tubes: [{ a: [-0.35, 2.9], b: [1.5, 5.2], dir: 90, keep: 0, add: 0.55 }],
    posts: [J3_IDOL(2.4, 4.85), J3_IDOL(2.4, 5.55)], bumps: [{ x: 0.05, z: 5.25, r: 0.5, h: 0.25 }] },
  /* 4: the temple lawn, a long green: a leaning front, a ridge and a swale, then a broad bank up to the flat top tier */
  { par: 3, sol: [[0,0.88,0]], tee: [0, 0.5], cup: [0.7, 9.6], shape: rect(-1.6, 0, 1.6, 10.6),
    tiers: [{ poly: rect(-1.6, 0, 1.6, 7.2), h: 0.06, sx: 0.01 }, { poly: rect(-1.6, 8.0, 1.6, 10.6), h: 0.2 }],
    ramps: [{ x0: -1.6, z0: 7.2, x1: 1.6, z1: 8.0, axis: 'z', h0: 0.06, h1: 0.2 }],
    bumps: [{ x: -0.5, z: 3.6, r: 1.5, h: 0.12 }, { x: 0.9, z: 5.6, r: 1.1, h: -0.07 }] },
  /* 5: the rapids: two cross-currents run opposite ways; aim upstream and firm to thread the idols between them, too soft and you are swept off to the pool */
  { par: 2, sol: [[140,0.96,0]], tee: [0.6, 0.5], cup: [-0.75, 6.7], aim0: 350, shape: rect(-1.4, 0, 1.4, 7.4),
    zones: [J3_WATER(rect(0.9, 1.9, 1.4, 3.1)), J3_WATER(rect(-1.4, 4.0, -0.9, 5.2)), { surf: 'fast', push: [2.2, 0], poly: rect(-1.0, 1.9, 0.9, 3.1) }, { surf: 'fast', push: [-2.2, 0], poly: rect(-0.9, 4.0, 1.0, 5.2) }],
    posts: [J3_IDOL(-0.5, 3.55, 0.12), J3_IDOL(0.15, 3.55, 0.12), J3_IDOL(0.8, 3.55, 0.12), J3_IDOL(-0.95, 6.1, 0.12)] },
  /* 6: the waterfall. Jump the plunge pool off the upper deck, or take the side tunnel down */
  { par: 3, sol: [[358.5,0.97,0]], tee: [0, 0.5], cup: [0.6, 6.5], shape: rect(-1, 0, 1, 7),
    tiers: [{ poly: rect(-1, 0, 1, 3), h: 0.35 }], inner: [[[-1, 3], [-0.5, 3]], [[0.5, 3], [1, 3]], [[0.15, 5.9], [1, 5.9]]],
    zones: [J3_WATER(rect(-1, 3, 1, 3.7)), J3_MUD(rect(-0.5, 3.7, 0.5, 4.4))], tubes: [{ a: [0.75, 2.6], b: [-0.75, 4.1], dir: 0 }],
    posts: [J3_IDOL(0.45, 5.45), J3_IDOL(-0.4, 6.1)], bumps: [{ x: 0, z: 4.9, r: 0.5, h: 0.16 }] },
  /* 7: switchback. Up the ramp, round the terrace, up the back stair to the cup; or the tunnel by the pool */
  { par: 3, sol: [[8,0.32,0],[104,0.52,0]], tee: [0, 0.5], cup: [2.4, 0.8], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 4.2], [1.8, 4.2], [1.8, 0], [3.0, 0], [3.0, 5.6], [-0.6, 5.6]],
    ramps: [{ x0: -0.6, z0: 3.2, x1: 0.6, z1: 4.2, axis: 'z', h0: 0, h1: 0.2 }, { x0: 1.8, z0: 2.4, x1: 3.0, z1: 3.4, axis: 'z', h0: 0.4, h1: 0.2 }],
    tiers: [{ poly: [[-0.6, 4.2], [3.0, 4.2], [3.0, 5.6], [-0.6, 5.6]], h: 0.2 }, { poly: rect(1.8, 3.4, 3.0, 4.2), h: 0.2 }, { poly: rect(1.8, 0, 3.0, 2.4), h: 0.4 }],
    zones: [J3_WATER(rect(0.1, 2.75, 0.6, 3.1)), J3_MUD(rect(1.0, 4.6, 1.6, 5.6))],
    tubes: [{ a: [0.38, 2.4], b: [2.4, 1.9], dir: 180, keep: 0, add: 0.6 }], posts: [J3_IDOL(2.0, 1.2), J3_IDOL(2.75, 0.45)] },
  /* 8: the pyramid: up the temple stair to the cup on top, behind the idol; too soft rolls back down, too hard runs off the far side. A stair on every face */
  { par: 3, sol: [[2.5,0.66,0]], tee: [0, 0.5], cup: [0, 5.25],
    shape: [[-0.7, 0], [0.7, 0], [0.7, 2.0], [2.3, 2.8], [2.3, 7.2], [1.5, 7.8], [-1.5, 7.8], [-2.3, 7.2], [-2.3, 2.8], [-0.7, 2.0]],
    tiers: [{ poly: rect(-1.25, 3.65, 1.25, 6.35), h: 0.12 }, { poly: rect(-0.8, 4.1, 0.8, 5.9), h: 0.24 }],
    ramps: [{ x0: -0.25, z0: 3.2, x1: 0.25, z1: 4.1, axis: 'z', h0: 0, h1: 0.24 }, { x0: -0.25, z0: 5.9, x1: 0.25, z1: 6.8, axis: 'z', h0: 0.24, h1: 0 },
      { x0: -1.7, z0: 4.75, x1: -0.8, z1: 5.25, axis: 'x', h0: 0, h1: 0.24 }, { x0: 0.8, z0: 4.75, x1: 1.7, z1: 5.25, axis: 'x', h0: 0.24, h1: 0 }],
    posts: [J3_IDOL(0, 4.62)], drains: [{ x: 0, z: 5.25, r: 0.45, depth: 0.03, flat: 0.12 }] },
  /* 9: the turtle moat: a round island behind a ring of water; the front bridge is short, but the river turtle swims across it and an idol guards the cup; or walk round to the wide side
     bridges */
  { par: 2, sol: [[198,0.96,0]], tee: [-0.3, 0.5], cup: [0, 4.9], aim0: 4,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 1.6], ...J3_ARC(0, 4.9, 2.4, 145, -145, 12), [-0.8, 1.6]],
    zones: [J3_WATER([...J3_ARC(0, 4.9, 1.5, 191, 257, 6), ...J3_ARC(0, 4.9, 1.0, 257, 199, 6)]), J3_WATER([...J3_ARC(0, 4.9, 1.5, 285, 435, 12), ...J3_ARC(0, 4.9, 1.0, 430, 292, 12)]), J3_WATER([...J3_ARC(0, 4.9, 1.5, 105, 169, 6), ...J3_ARC(0, 4.9, 1.0, 161, 112, 6)])],
    posts: [J3_IDOL(0.08, 4.4, 0.12)], movers: [{ kind: 'slide', ax: -0.8, az: 3.55, bx: 0.8, bz: 3.55, r: 0.15, period: 4, phase: 0, look: 'turtle' }] },
  /* 10: the shrine lawn, a long green: a widening fairway falling away from the tee, a ridge, a swale, a flat back to the cup */
  { par: 3, sol: [[2,0.85,0]], tee: [0, 0.5], cup: [1.6, 11.0], shape: [[-1.4, 0], [1.4, 0], [1.4, 5], [2.6, 7], [2.6, 12.2], [-0.6, 12.2], [-1.4, 9]],
    tiers: [{ poly: [[-1.4, 0], [1.4, 0], [1.4, 5], [2.6, 7], [2.6, 9.5], [-1.4, 9.5]], h: 0.25, sz: -0.015 }, { poly: rect(-1.4, 9.5, 2.6, 12.2), h: 0.1 }],
    bumps: [{ x: 0.2, z: 4.0, r: 1.6, h: 0.1 }, { x: 1.4, z: 7.8, r: 1.2, h: -0.08 }, { x: -0.3, z: 10.6, r: 1.0, h: 0.07 }] },
  /* 11: twin tunnels out of the sealed shrine: the left one to the long green, the right one up by the cup */
  { par: 4, crazy: true, sol: [[56,0.64,0],[8,0.68,0]], tee: [0, 0.5], cup: [2.3, 6.4], aim0: 20,
    floors: [rect(-1, 0, 1, 2), rect(-1, 3, 3, 8)],
    walls: [ring(rect(-1, 0, 1, 2)), [[1, 3], [-1, 3], [-1, 8], [1, 8], [3, 8], [3, 5.5], [3, 3], [1, 3]], [[1, 5.5], [3, 5.5]], [[1, 5.5], [1, 6.6]], [[1, 7.4], [1, 8]]],
    ramps: [{ x0: 0.2, z0: 6.6, x1: 1.0, z1: 7.4, axis: 'x', h0: 0, h1: 0.3 }], tiers: [{ poly: rect(1, 5.5, 3, 8), h: 0.3 }],
    tubes: [{ a: [0.6, 1.5], b: [-0.6, 3.4], dir: 0, keep: 0.5 }, { a: [-0.6, 1.6], b: [1.4, 7.6], dir: 90, keep: 0, add: 0.55 }],
    posts: [J3_IDOL(-0.33, 1.25, 0.11), J3_IDOL(-0.85, 1.05, 0.1)], zones: [J3_MUD(rect(-1, 5, 0.2, 5.8))] },
  /* 12: the ricochet: off the first carved corner, along the gallery, off the second and up to the cup, with the pool waiting behind it */
  { par: 2, sol: [[6,0.8,0]], tee: [0, 0.5], cup: [1.95, 3.7], aim0: 0,
    shape: [[-0.5, 0], [0.5, 0], [0.5, 1.44], [1.5, 1.44], [2.25, 2.44], [2.25, 4.4], [1.25, 4.4], [1.25, 2.44], [0.5, 2.44], [-0.5, 1.6]],
    zones: [J3_WATER(rect(1.25, 4.0, 2.25, 4.4))] },
  /* 13: three temple terraces, each ramp on the other side, a boulder guarding the top */
  { par: 4, sol: [[296,0.92,0],[10,0.56,0]], tee: [0, 0.5], cup: [0.5, 8.4], shape: [[-1.2, 0], [1.2, 0], [1.2, 2.5], [1.2, 5], [1.2, 7], [1.2, 9], [-1.2, 9], [-1.2, 7], [-1.2, 5], [-1.2, 2.5]],
    ramps: [{ x0: 0.5, z0: 1.7, x1: 1.2, z1: 2.5, axis: 'z', h0: 0, h1: 0.15 }, { x0: -1.2, z0: 4.3, x1: -0.5, z1: 5, axis: 'z', h0: 0.15, h1: 0.3 },
      { x0: -0.25, z0: 6.4, x1: 0.25, z1: 7, axis: 'z', h0: 0.3, h1: 0.42 }],
    tiers: [{ poly: rect(-1.2, 2.5, 1.2, 5), h: 0.15 }, { poly: rect(-1.2, 5, 1.2, 7), h: 0.3 }, { poly: rect(-1.2, 7, 1.2, 9), h: 0.42 }],
    zones: [J3_MUD(rect(-0.2, 3.3, 1.2, 3.9)), J3_MUD(rect(0.5, 5.6, 1.2, 6.3))], posts: [J3_IDOL(-0.6, 5.9), J3_IDOL(0.75, 4.6)],
    movers: [J3_ROCK(-0.8, 7.75, 0.8, 7.75, 2.4)], bumps: [{ x: 0.5, z: 8.4, r: 0.45, h: -0.08 }] },
  /* 14: the high lawn, a long green: a leaning front, a big ridge and a swale, a broad bank up to the back tier */
  { par: 3, sol: [[2,0.94,0]], tee: [0, 0.5], cup: [-0.8, 12.6], shape: rect(-1.7, 0, 1.7, 13.6),
    tiers: [{ poly: rect(-1.7, 0, 1.7, 8.5), h: 0.05, sx: -0.01 }, { poly: rect(-1.7, 9.5, 1.7, 13.6), h: 0.22, sx: 0.008 }],
    ramps: [{ x0: -1.7, z0: 8.5, x1: 1.7, z1: 9.5, axis: 'z', h0: 0.05, h1: 0.22 }],
    bumps: [{ x: 0.6, z: 4.5, r: 2.0, h: 0.15 }, { x: -1.0, z: 6.6, r: 1.2, h: -0.08 }, { x: 0.8, z: 11.6, r: 1.0, h: 0.08 }] },
  /* 15: the idol's eye. Drop off the deck, thread the tunnel between the idols, or leap the river */
  { par: 4, crazy: true, sol: [[352,0.76,0],[2,0.4,0]], tee: [0, 0.5], cup: [-0.5, 7.4], shape: rect(-1, 0, 1, 8.2),
    tiers: [{ poly: rect(-1, 0, 1, 2.5), h: 0.4 }, { poly: rect(-1, 2.5, 1, 4.5), h: 0.2 }],
    inner: [[[-1, 2.5], [-0.35, 2.5]], [[0.35, 2.5], [1, 2.5]], [[-1, 4.5], [0.2, 4.5]]],
    zones: [J3_WATER(rect(-1, 4.5, 1, 5.1)), J3_MUD(rect(0.2, 5.1, 1, 6.0))],
    tubes: [{ a: [0.6, 4.05], b: [-0.6, 5.6], dir: 0, keep: 0.4 }], posts: [J3_IDOL(0.6, 3.6), J3_IDOL(0.25, 3.95), J3_IDOL(-0.1, 6.9)],
    bumps: [{ x: 0.5, z: 6.9, r: 0.5, h: 0.2 }] },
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
  { par: 3, sol: [[2,0.2,0]], tee: [0.1, 0.5], cup: [-0.5, 7.9], aim0: 0,
    shape: [[-1.2, 0], [1.2, 0], [1.2, 1.74], [0.9, 2.3], [1.2, 2.86], [0.9, 3.42], [1.2, 3.98], [0.3, 5.5], [1.3, 6.1], [1.3, 8.0], [0.7, 8.6], [-0.7, 8.6], [-1.3, 8.0], [-1.3, 6.1], [-0.3, 5.5],
      [-1.2, 3.98], [-0.9, 3.42], [-1.2, 2.86], [-0.9, 2.3], [-1.2, 1.74]],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 1.5), h: 0.6 }, { poly: rect(-1.3, 1.5, 1.3, 5.5), h: 0.825, sz: -0.15 }],
    posts: [J3_IDOL(-0.31, 2.3, 0.12), J3_IDOL(0.31, 2.3, 0.12), J3_IDOL(-0.62, 2.86, 0.12), J3_IDOL(0, 2.86, 0.12), J3_IDOL(0.62, 2.86, 0.12),
      J3_IDOL(-0.31, 3.42, 0.12), J3_IDOL(0.31, 3.42, 0.12), J3_IDOL(-0.62, 3.98, 0.12), J3_IDOL(0, 3.98, 0.12), J3_IDOL(0.62, 3.98, 0.12)],
    bumps: [{ x: 0.3, z: 7.0, r: 0.7, h: 0.14 }] },
  /* 18: the temple. Climb the steps, through the idol's mouth tunnel, then leap the river to the cup */
  { par: 5, crazy: true, sol: [[306,1,0],[0,0.96,0],[4,0.6,0]], tee: [0, 0.5], cup: [0.3, 9.4], shape: [[-1.5, 0], [1.5, 0], [1.5, 3], [1.5, 5], [1.5, 6.5], [1.5, 10], [-1.5, 10], [-1.5, 6.5], [-1.5, 5], [-1.5, 3]],
    ramps: [{ x0: -0.35, z0: 2.2, x1: 0.35, z1: 3.0, axis: 'z', h0: 0, h1: 0.2 }, { x0: 0.9, z0: 4.3, x1: 1.5, z1: 5.0, axis: 'z', h0: 0.2, h1: 0.4 },
      { x0: -0.4, z0: 7.4, x1: 0.4, z1: 8.0, axis: 'z', h0: 0, h1: 0.2 }],
    tiers: [{ poly: rect(-1.5, 3, 1.5, 5), h: 0.2 }, { poly: rect(-1.5, 5, 1.5, 6.5), h: 0.4 }],
    inner: [[[-1.5, 6.5], [1.5, 6.5]]],
    zones: [J3_WATER(rect(-1.5, 8.0, 1.1, 8.6)), J3_MUD(rect(-1.5, 3.4, -0.6, 4.4))],
    tubes: [{ a: [0, 6.0], b: [0, 6.9], dir: 0, keep: 0.5, add: 0.3 }],
    posts: [J3_IDOL(-0.3, 5.75, 0.12), J3_IDOL(0.3, 5.75, 0.12), J3_IDOL(-0.6, 9.2, 0.11)] },
] });
