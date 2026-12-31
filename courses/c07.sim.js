/* world 7, the haunted castle: windmills guarding ramps, portcullis gates, secret-passage tubes
   (only one mouth is the good one), the moat, castle stair tiers, drifting ghosts and gargoyles.
   Each hole's `sol` is printed by `PUTTX_ONLY=7 node scripts/solve.cjs --hole 7-K`. */
const C7_GARG = (x, z) => ({ x, z, r: 0.12, top: 0.3, look: 'gargoyle' });
const C7_MOAT = poly => ({ surf: 'water', poly });
/* the spectral vortex: a walled round bowl (radius 1.3) over a drain, fed by a straight lane of
   length L on its +x side; a ball spat up the lane from (cx + 0.95, cz - L + 0.4) heading 0
   spirals round and down */
const C7_VORTEX = (cx, cz, L = 3.2) => {
  const R = 1.3, p = [[cx + R, cz]];
  for (let i = 1; i < 24; i++) {
    const a = i / 24 * 2 * Math.PI, x = R * dcos(a), z = R * dsin(a);
    if (z < 0 && x > 0.6) break;
    p.push([cx + x, cz + z]);
  }
  return p.concat([[cx + 0.6, cz - Math.sqrt(R * R - 0.36)], [cx + 0.6, cz - L], [cx + 1.3, cz - L], [cx + 1.3, cz]]);
};
const C7_DRAIN = (x, z) => ({ x, z, r: 1.3, depth: 0.35 });
/* an arc of wall points round (cx, cz), radius R, from heading a0 to a1 degrees (0 is +z, 90 is +x), n segments */
const C7_ARC = (cx, cz, R, a0, a1, n) => {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; p.push([cx + R * dsin(a), cz + R * dcos(a)]); }
  return p;
};
/* an eight-sided green round (cx, cz), R to its flats; starts and ends on the side facing the tee */
const C7_OCT = (cx, cz, R) => { const k = R * 0.4142; return [[cx + k, cz - R], [cx + R, cz - k], [cx + R, cz + k], [cx + k, cz + R], [cx - k, cz + R], [cx - R, cz + k], [cx - R, cz - k], [cx - k, cz - R]]; };
registerWorld(7, { holes: [
  /* 1: down with the drawbridge: the lever stands by the left wall; roll over it and the bridge comes down.
     Come off the wall at the right pace and the same putt is halfway to the bridge */
  { par: 3, sol: [[130.5,0.95,0],[59.5,0.77,0]], tee: [-0.9, 0.5], cup: [-0.6, 6.4], aim0: 45,
    floors: [rect(-1.4, 0, 1.4, 3), rect(-1.4, 3.9, 1.4, 7.2)],
    walls: [[[-0.42, 3], [-1.4, 3], [-1.4, 0], [1.4, 0], [1.4, 3], [0.42, 3]], [[-0.42, 3.9], [-1.4, 3.9], [-1.4, 7.2], [1.4, 7.2], [1.4, 3.9], [0.42, 3.9]]],
    keys: [{ x: 1.0, z: 2.2, r: 0.16 }], bridges: [{ poly: rect(-0.42, 2.99, 0.42, 3.91), on: 0 }], moat: [rect(-2.2, 3.06, 2.2, 3.84)],
    posts: [C7_GARG(-0.1, 5.4)] },
  /* 2: the crooked corridor: a bank-shot alley of four corners; play the angled board at each one, and mind the pillar in every passage */
  { par: 3, sol: [[6,1,0],[350,1,0],[-3.81,0.1,0]], tee: [0, 0.5], cup: [-1.43, 9.4], aim0: 0,
    shape: [[-0.43, 0], [0.43, 0], [0.43, 3.6], [2.8, 3.6], [3.66, 4.46], [3.66, 7.07], [2.8, 7.93], [-1.0, 7.93], [-1.0, 10], [-1.86, 10], [-1.86, 7.93], [-1.0, 7.07], [2.8, 7.07], [2.8, 4.46], [0.43, 4.46], [-0.43, 3.6]],
    posts: [[0.04, 2.3], [3.2, 5.7], [1.0, 7.54]].map(([x, z]) => ({ x, z, r: 0.12, top: 0.4, look: 'pillar' })) },
  /* 3: the castle mill: time the sails and slip through on the hill, then the arch at the right, or step into the millrace at the side and be carried
     round to the far corner */
  { par: 2, sol: [[30,1,1],[-152.4,0.17,0]], tee: [0.3, 0.5], cup: [-0.1, 6.5], aim0: 0, shape: rect(-2, 0, 1.2, 7.4),
    inner: [[[-1.2, 1.7], [-1.2, 6.3]], [[-1.2, 3.2], [-0.62, 3.2]], [[0.62, 3.2], [1.2, 3.2]], [[-1.2, 5.1], [0.45, 5.1]]],
    ramps: [{ x0: -1.2, z0: 1.7, x1: 1.2, z1: 2.5, axis: 'z', h0: 0, h1: 0.15 }, { x0: -2.0, z0: 3.4, x1: -1.2, z1: 4.4, axis: 'z', h0: 0, h1: 0.15 }],
    tiers: [{ poly: [[-1.2, 2.5], [1.32, 2.5], [1.32, 7.52], [-2.12, 7.52], [-2.12, 4.4], [-1.2, 4.4]], h: 0.15 }],
    zones: [{ push: [0, 1.3], poly: rect(-2, 1.7, -1.2, 5.6) }],
    posts: [C7_GARG(0.5, 6.2), C7_GARG(-0.2, 4.3)],
    movers: [{ kind: 'spin', x: 0, z: 3.2, len: 0.4, blades: 2, w: 1.9, phase: 0, look: 'windmill' }] },
  /* 4: the secret knock: two walls, two knocking stones. The first opens to a soft knock, the second to a firm
     one; the wrong knock and the wall hands the ball back */
  { par: 4, sol: [[55.5,0.675,0],[51.5,0.55,0],[57.68,0.04,0]], tee: [0, 0.5], cup: [-0.4, 7.7], aim0: 0, shape: rect(-1.3, 0, 1.3, 8.5),
    inner: [[[-1.3, 3.2], [1.3, 3.2]], [[-1.3, 5.8], [1.3, 5.8]]],
    tubes: [{ a: [0, 2.6], b: [-0.9, 0.6], dir: 20, keep: 0.3, add: 0.5, outs: [{ under: 1.3, b: [-0.7, 3.65], dir: 20 }, { under: 2.4, b: [0.9, 0.6], dir: -20 }] },
      { a: [0.5, 5.2], b: [1.0, 8.0], dir: 180, keep: 0.3, add: 0.5, outs: [{ under: 1.2, b: [0.95, 3.6], dir: -40 }, { under: 2.4, b: [-0.7, 6.25], dir: 0 }] }],
    zones: [{ surf: 'sand', poly: rect(0.5, 6.4, 1.3, 7.4) }] },
  /* 5: the arrow slits: three walls and one line that sees through all of them */
  { par: 3, sol: [[19.5,0.8,0],[59.5,0.855,0]], tee: [-1.1, 0.5], cup: [-0.8, 7.3], aim0: 18.7, shape: rect(-1.6, 0, 1.6, 8),
    inner: [[[-1.6, 2.2], [-0.735, 2.2]], [[-0.315, 2.2], [1.6, 2.2]], [[-1.6, 4], [-0.125, 4]], [[0.295, 4], [1.6, 4]], [[-1.6, 5.8], [0.485, 5.8]], [[0.905, 5.8], [1.6, 5.8]]],
    posts: [C7_GARG(0, 6.9)] },
  /* 6: the library: the book that moves the bookcases is behind you. Turn round for it and four cases slide aside
     in one slanting line to the cup; or walk the aisles, left, right, left and right */
  { par: 4, sol: [[226.5,0.825,0],[24.68,0.57,0]], tee: [-0.6, 0.75], cup: [1.6, 7.25], aim0: 90, shape: rect(-1.9, 0, 1.9, 7.8),
    inner: [[[-1.9, 1.5], [-1.31, 1.5]], [[-0.89, 1.5], [1.25, 1.5]], [[-1.25, 3], [-0.56, 3]], [[-0.14, 3], [1.9, 3]], [[-1.9, 4.5], [0.19, 4.5]], [[0.61, 4.5], [1.25, 4.5]], [[-1.25, 6], [0.94, 6]], [[1.36, 6], [1.9, 6]]],
    keys: [{ x: -1.62, z: 0.75, r: 0.13 }],
    doors: [{ line: [[-1.31, 1.5], [-0.89, 1.5]], off: 0 }, { line: [[-0.56, 3], [-0.14, 3]], off: 0 }, { line: [[0.19, 4.5], [0.61, 4.5]], off: 0 }, { line: [[0.94, 6], [1.36, 6]], off: 0 }] },
  /* 7: banish the poltergeist: it haunts one side of the causeway and throws everything into the moat. Ring the bell in the side
     chapel and it is gone; or lean into it, hard and close, if you dare */
  { par: 4, sol: [[163.5,0.675,0],[3,0.625,0],[49.5,0.845,0]], tee: [-1.1, 0.5], cup: [1.0, 7.4], aim0: 58, shape: [[-1.5, 0], [1.5, 0], [1.5, 2.1], [2.4, 2.1], [2.4, 2.9], [1.5, 2.9], [1.5, 8.6], [-1.5, 8.6]],
    keys: [{ x: 2.05, z: 2.5, r: 0.13 }], wells: [{ x: 0.5, z: 5, r: 1.0, a: -2.5, off: 0 }],
    zones: [C7_MOAT(rect(0.27, 3.8, 1.5, 6.2)), C7_MOAT(rect(-1.5, 3.8, -0.27, 6.2))],
    posts: [C7_GARG(-0.42, 3.2), C7_GARG(0.5, 6.8)] },
  /* 8: the burial mound: the cup sits in the little crater on top; pace it to the rim or it rolls off the far side */
  { par: 2, sol: [[0,0.68,0]], tee: [0, 0.5], cup: [0, 4.5], shape: [[-0.7, 0], [0.7, 0]].concat(C7_OCT(0, 4.5, 1.8)),
    bumps: [{ x: 0, z: 4.5, r: 0.85, h: 0.3 }],
    drains: [{ x: 0, z: 4.5, r: 0.25, depth: 0.04, flat: 0.13 }] },
  /* 9: the bell-tower green: a long two-tier green; the lower lawn has a swale, one stair climbs to the top tier
     at the left, and up there the cup is back across the ridge */
  { par: 2, sol: [[18,0.875,0],[219,0.98,0]], tee: [0, 0.5], cup: [-1.0, 9.7], shape: rect(-1.8, 0, 1.8, 12.2),
    ramps: [{ x0: 1.15, z0: 6.2, x1: 1.8, z1: 7.2, axis: 'z', h0: 0, h1: 0.12 }],
    inner: [[[-1.8, 7.2], [1.15, 7.2], [1.15, 6.2]]],
    tiers: [{ poly: rect(-1.8, 7.2, 1.8, 12.2), h: 0.12, sx: -0.012 }],
    bumps: [{ x: 0.7, z: 3.4, r: 1.4, h: -0.1 }, { x: -1.0, z: 2.0, r: 1.0, h: 0.06 }, { x: 0.5, z: 9.9, r: 1.2, h: 0.13 }] },
  /* 10: the four cells: each cell's switch opens the door to the next, round and round to the last cell and the cup */
  { par: 5, crazy: true, sol: [[165,1,0],[10,0.325,0],[158.5,0.95,1],[40,0.845,0]], tee: [-1.3, 0.5], cup: [-1.3, 3.1], aim0: 30, shape: rect(-1.8, 0, 1.8, 4.8),
    inner: [[[0, 0], [0, 0.32]], [[0, 0.86], [0, 3.88]], [[0, 4.42], [0, 4.8]], [[-1.8, 2.4], [0.93, 2.4]], [[1.47, 2.4], [1.8, 2.4]]],
    keys: [{ x: -0.45, z: 1.95, r: 0.15 }, { x: 0.45, z: 1.95, r: 0.15 }, { x: 1.35, z: 4.35, r: 0.15 }],
    doors: [{ line: [[0, 0.32], [0, 0.86]], off: 0 }, { line: [[0.93, 2.4], [1.47, 2.4]], off: 1 }, { line: [[0, 3.88], [0, 4.42]], off: 2 }],
    posts: [C7_GARG(0.85, 1.25), C7_GARG(-0.7, 3.9)],
    movers: [{ kind: 'orbit', x: 0.8, z: 3.45, rx: 0.3, r: 0.17, w: 1.3, phase: 0, look: 'cauldron' }] },
  /* 11: the round table: the cup is just past the head of the table, behind a screen. Ride round to the head and
     roll in off the rail over the knight's bell; then ride all the way back, past the jester, to the gate it opened */
  { par: 4, sol: [[144,1,0],[228.5,0.825,0],[41.75,0.24,0]], tee: [-1.475, 0.5], cup: [1.642, 3.76], aim0: 0,
    shape: [[-2, 0], [-0.95, 0]].concat(C7_ARC(0, 4.2, 2, 208.36, -90, 22)),
    inner: [C7_ARC(0, 4.2, 0.95, 0, 360, 24), [[1.0, 2.468], [0.75, 2.901]], [[0.823, 4.675], [1.732, 5.2]]],
    tiers: [{ poly: rect(-2.2, -0.2, 2.2, 6.4), h: 0.08, sx: -0.04 }],
    posts: [{ x: 0, z: 4.2, r: 0.86, top: 0.3, look: 'table' }, ...[-110, -55, 128].map(a => ({ x: 1.27 * dsin(a * Math.PI / 180), z: 4.2 + 1.27 * dcos(a * Math.PI / 180), r: 0.1, top: 0.2, look: 'stool' }))],
    keys: [{ x: -0.1, z: 5.42, r: 0.13 }],
    doors: [{ line: [[0.75, 2.901], [0.475, 3.377]], off: 0 }],
    movers: [{ kind: 'pop', x: 0.1, z: 2.74, r: 0.17, period: 3, phase: 0, look: 'zombie' }] },
  /* 12: the crypt: the door slams behind you. The stone in the archway shuts it, and the only ways on are two coffins: the near one
     goes back to the hall, where the long passage now stands open; the far one comes up in the crypt,
     round the wall from the cup */
  { par: 4, crazy: true, sol: [[313.5,0.925,0],[230,0.5,0],[259.5,0.97,0]], tee: [-0.9, 0.5], cup: [-1.3, 6.65], aim0: 25, shape: rect(-1.6, 0, 1.7, 8.2),
    inner: [[[-1.6, 2.4], [-0.3, 2.4], [-0.3, 2.95]], [[0.3, 2.95], [0.3, 2.4], [1.0, 2.4]], [[0.9, 2.4], [0.9, 7.2]], [[-1.6, 5.4], [0.9, 5.4]], [[-0.75, 5.4], [-0.75, 4.6]], [[0.2, 5.4], [0.2, 7.75]]],
    keys: [{ x: 0, z: 3.0, r: 0.2 }],
    doors: [{ line: [[-0.3, 2.4], [0.3, 2.4]], on: 0 }, { line: [[1.0, 2.4], [1.7, 2.4]], off: 0 }],
    tubes: [{ a: [-1.2, 5.0], b: [0.55, 5.8], dir: 0, keep: 0.35, add: 0.4 }, { a: [0.55, 5.0], b: [1.3, 0.5], dir: 0, keep: 0.4, add: 0.5 }],
    posts: [C7_GARG(-0.65, 7.2), C7_GARG(-0.3, 6.5)],
    movers: [{ kind: 'pop', x: -0.8, z: 3.9, r: 0.17, period: 3, phase: 0, look: 'zombie' }] },
  /* 13: the siege ramp: run at the castle wall, off the ramp, over the moat and the battlements, past the
     ghost in the bailey and up the stair into the keep in one go; or the long way in by the postern door */
  { par: 4, crazy: true, sol: [[0,1,0],[18.5,0.72,0]], tee: [-0.6, 0.5], cup: [1.05, 7.65], aim0: 0,
    floors: [[[-1.6, 0], [1.6, 0], [1.6, 9], [-0.4, 9], [-1.6, 7.8]]],
    walls: [[[-1.6, 7.8], [-1.6, 6.9], [-1.6, 0], [1.6, 0], [1.6, 6.9], [1.6, 9], [-0.4, 9], [-1.6, 7.8]], [[-1.6, 4.3], [0.65, 4.3]], [[1.15, 4.3], [1.6, 4.3]], [[-1.6, 6.9], [-0.85, 6.9]], [[-0.35, 6.9], [1.6, 6.9]]],
    ramps: [{ x0: -0.97, z0: 2.4, x1: -0.23, z1: 3.5, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.85, z0: 6.3, x1: -0.35, z1: 6.9, axis: 'z', h0: 0, h1: 0.15 }],
    tiers: [{ poly: rect(-1.72, 6.9, 1.72, 9.12), h: 0.15 }],
    bumps: [{ x: 0.35, z: 8.0, r: 0.6, h: 0.08 }],
    zones: [C7_MOAT(rect(-1.6, 3.5, 0.5, 4.1))],
    posts: [C7_GARG(1.2, 8.3)],
    movers: [{ kind: 'slide', ax: -1.15, az: 5.5, bx: 0.1, bz: 5.5, r: 0.17, period: 3.5, phase: 0, rest: 0.35, look: 'spider' }] },
  /* 14: the round labyrinth: a ring within a ring and the cup in the very middle. The inner ring is locked and its lamp hangs at the far
     end of the outer one, past the way in: go by, light it, and come back */
  { par: 6, crazy: true, sol: [[355.5,1,0],[190,0.375,0],[-1.5,0.7,0],[213,1,0],[160,0.83,0]], tee: [-2.2, 0.5], cup: [0, 4.2], aim0: 0,
    shape: [[-2.55, 0], [-1.85, 0]].concat(C7_ARC(0, 4.2, 2.55, 226.5, -90, 26)),
    inner: [C7_ARC(0, 4.2, 1.88, 80, -260, 26), C7_ARC(0, 4.2, 1.24, 289.5, -46.5, 22)],
    keys: [{ x: 1.42, z: 2.5, r: 0.13 }], doors: [{ line: C7_ARC(0, 4.2, 1.24, 313.5, 289.5, 1), off: 0 }] },
  /* 15: the pit and the pendulum: a bare causeway over the pit with a great blade swinging across it, or the long gallery round the side;
     and then a plank, no way round, to the pillar where the cup is */
  { par: 5, crazy: true, sol: [[186,0.8,0],[103,1,0],[120.77,0.11,0]], tee: [0.4, 0.5], cup: [3.2, 7.0], aim0: -8,
    floors: [[[-2.2, 0.8], [-1.1, 0.8], [-1.1, 0], [1.1, 0], [1.1, 2.2], [-1.5, 2.2], [-1.5, 5], [1.4, 5], [1.4, 7.6], [-2.2, 7.6]], rect(-0.31, 2.19, 0.25, 5.01), rect(1.39, 5.6, 2.41, 6.1), rect(2.4, 5, 3.8, 7.6)], pit: [rect(-1.45, 2.26, 1.4, 4.94), rect(1.46, 4.95, 2.34, 7.65)],
    walls: [[[0.25, 2.2], [1.1, 2.2], [1.1, 0], [-1.1, 0], [-1.1, 0.8], [-2.2, 0.8], [-2.2, 7.6], [1.4, 7.6], [1.4, 6.1]], [[1.4, 5.6], [1.4, 5], [0.25, 5]], [[-0.31, 2.2], [-1.5, 2.2], [-1.5, 5], [-0.31, 5]], [[2.4, 5.6], [2.4, 5], [3.8, 5], [3.8, 7.6], [2.4, 7.6], [2.4, 6.1]]],
    posts: [C7_GARG(-0.4, 6.2)],
    movers: [{ kind: 'swing', x: 0.95, z: 3.6, len: 0.9, ang: 270, amp: 60, period: 2.6, phase: 0, look: 'halberd' }] },
  /* 16: the graveyard green: a long dogleg green, tilted toward the old well side, with a row of tombs across the
     bend, a burial mound among them, a dip, and three headstones watching the cup */
  { par: 2, sol: [[-3.5,0.905,0]], tee: [-1.0, 0.5], cup: [1.95, 12.0], shape: [[-2.0, 0], [0.2, 0], [0.2, 5.0], [3.0, 7.5], [3.0, 13.0], [0.0, 13.0], [-2.0, 7.0]],
    tiers: [{ poly: [[-2.0, 0], [0.2, 0], [0.2, 5.0], [3.0, 7.5], [3.0, 13.0], [0.0, 13.0], [-2.0, 7.0]], h: 0.12, sx: -0.024, sz: 0.004 }],
    bumps: [{ x: -0.5, z: 6.2, r: 1.3, h: 0.16 }, { x: 1.3, z: 9.4, r: 1.3, h: -0.1 }, { x: -1.2, z: 2.5, r: 1.0, h: 0.07 }],
    posts: [[-1.5, 5.2], [-0.9, 5.2], [-0.3, 5.2], [0.9, 11.1], [1.5, 11.0], [2.1, 11.1]].map(([x, z]) => ({ x, z, r: 0.12, top: 0.3, look: 'tomb' })) },
  /* 17: the vault with two locks: a key in each side chapel, one door for each, and the cup in the treasury behind them */
  { par: 5, sol: [[72,1,0],[301.5,1,0],[19,0.81,0]], tee: [-0.9, 0.5], cup: [-0.8, 6.3], aim0: 70,
    shape: [[-1.5, 0], [1.5, 0], [1.5, 1.2], [2.5, 1.2], [2.5, 1.8], [1.5, 1.8], [1.5, 3.2], [0.35, 3.6], [0.35, 5], [1.3, 5], [1.3, 7], [-1.3, 7], [-1.3, 5], [-0.35, 5], [-0.35, 3.6], [-1.5, 3.2], [-1.5, 1.8], [-2.5, 1.8], [-2.5, 1.2], [-1.5, 1.2]],
    keys: [{ x: 2.2, z: 1.5, r: 0.13 }, { x: -2.2, z: 1.5, r: 0.13 }],
    doors: [{ line: [[-0.35, 4.0], [0.35, 4.0]], off: 0 }, { line: [[-0.35, 4.6], [0.35, 4.6]], off: 1 }],
    posts: [{ x: 0, z: 2.2, r: 0.35, top: 0.24, look: 'well' }, C7_GARG(0.1, 6.0)] },
  /* 18: storming the castle: throw the lever and the drawbridge falls, time the portcullis, climb to the battlements, ring the
     bell up there and jump down into the ward: the throne room stands open, with a screen across it */
  { par: 6, crazy: true, sol: [[57,0.5,0],[0,0.5,0],[27,0.625,0],[-3,0.865,0]], tee: [-1.7, 0.5], cup: [0.8, 0.6], aim0: 35,
    floors: [rect(-2.4, 0, -0.1, 2.4), [[-2.4, 3.2], [-0.1, 3.2], [-0.1, 6.2], [0.1, 6.2], [0.1, 0], [2.4, 0], [2.4, 8.2], [-2.4, 8.2]]],
    walls: [[[-1.55, 2.4], [-2.4, 2.4], [-2.4, 0], [-0.1, 0], [-0.1, 2.4], [-0.95, 2.4]], [[-0.95, 3.2], [-0.1, 3.2], [-0.1, 6.2], [0.1, 6.2], [0.1, 0], [2.4, 0], [2.4, 6.2], [2.4, 8.2], [-2.4, 8.2], [-2.4, 6.2], [-2.4, 3.2], [-1.55, 3.2]],
      [[-2.4, 4.8], [-1.55, 4.8]], [[-0.95, 4.8], [-0.1, 4.8]], [[0.1, 3.2], [0.95, 3.2]], [[1.55, 3.2], [2.4, 3.2]], [[0.1, 1.95], [0.95, 1.95]]],
    tiers: [{ poly: rect(-2.52, 6.2, 2.52, 8.32), h: 0.3 }],
    ramps: [{ x0: -2.4, z0: 5.2, x1: -0.1, z1: 6.2, axis: 'z', h0: 0, h1: 0.3 }],
    keys: [{ x: -0.55, z: 1.8, r: 0.13 }, { x: 1.25, z: 7.5, r: 0.13 }],
    bridges: [{ poly: rect(-1.55, 2.39, -0.95, 3.21), on: 0 }], moat: [rect(-2.9, 2.46, -0.16, 3.14)],
    doors: [{ line: [[0.95, 3.2], [1.55, 3.2]], off: 1 }],
    posts: [C7_GARG(1.55, 0.95), C7_GARG(-0.1, 7.2)],
    movers: [{ kind: 'gate', ax: -1.25, az: 4.8, bx: -1.85, bz: 4.8, len: 0.3, ang: 90, period: 3.2, phase: 0, rest: 0.3, look: 'portcullis' }] },
] });
