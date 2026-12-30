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
  /* 1: over the drawbridge; a gargoyle guards the cup */
  { par: 2, sol: [[358.25,0.63,0]], tee: [0, 0.5], cup: [0, 5.3], shape: rect(-0.9, 0, 0.9, 6),
    zones: [C7_MOAT(rect(-0.9, 2.6, -0.15, 3.4)), C7_MOAT(rect(0.35, 2.6, 0.9, 3.4))],
    posts: [C7_GARG(0.05, 4.4)] },
  /* 2: the crooked corridor: a bank-shot alley; play the angled board at each corner */
  { par: 2, sol: [[8,1,0],[16,0.44,0]], tee: [0, 0.5], cup: [3.7, 6.2], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 3.6], [3.0, 3.6], [4.2, 4.8], [4.2, 7.0], [3.0, 7.0], [3.0, 4.8], [0.6, 4.8], [-0.6, 3.6]] },
  /* 3: the castle lawn: a long green that falls toward the keep wall, a swale to cross and a
     broad ridge to read before the cup */
  { par: 3, sol: [[0,0.75,0]], tee: [0, 0.5], cup: [-0.9, 10.7], shape: [[-1.6, 0], [1.6, 0], [1.6, 6], [2.2, 8], [2.2, 11.6], [-1.8, 11.6], [-1.8, 6.5], [-1.6, 4]],
    tiers: [{ poly: [[-1.6, 0], [1.6, 0], [1.6, 6], [2.2, 8], [2.2, 11.6], [-1.8, 11.6], [-1.8, 6.5], [-1.6, 4]], h: 0.1, sx: 0.025 }],
    bumps: [{ x: 0.6, z: 4.4, r: 1.5, h: -0.12 }, { x: -0.3, z: 8.0, r: 1.7, h: 0.14 }, { x: 1.3, z: 10.4, r: 1.1, h: 0.08 }] },
  /* 4: three secret passages under the wall; only one comes out by the cup */
  { par: 3, sol: [[192,0.72,0],[58,0.68,0]], tee: [0, 0.5], cup: [-0.3, 5.6], aim0: -14, shape: rect(-1.2, 0, 1.2, 6.5),
    inner: [[[-1.2, 3.2], [1.2, 3.2]]],
    tubes: [{ a: [0.65, 2.5], b: [-0.9, 0.6], dir: 20 }, { a: [0, 2.6], b: [0.85, 5.9], dir: 200 }, { a: [-0.65, 2.5], b: [0.6, 3.7], dir: -20 }] },
  /* 5: zig-zag castle stairs */
  { par: 3, sol: [[324,1,0]], tee: [0.4, 0.5], cup: [-0.3, 6.8], shape: rect(-0.9, 0, 0.9, 7.6),
    tiers: [{ poly: rect(-0.9, 2.5, 0.9, 7.6), h: 0.15 }, { poly: rect(-0.9, 4.6, 0.9, 7.6), h: 0.3 }],
    ramps: [{ x0: -0.9, z0: 1.8, x1: -0.35, z1: 2.5, axis: 'z', h0: 0, h1: 0.15 }, { x0: 0.35, z0: 3.9, x1: 0.9, z1: 4.6, axis: 'z', h0: 0.15, h1: 0.3 }],
    posts: [C7_GARG(-0.45, 3.6), C7_GARG(0.05, 6.15)] },
  /* 6: a ghost drifts across the great hall corner */
  { par: 3, sol: [[2.75,0.62,0]], tee: [0, 0.5], cup: [3.1, 5.0], shape: [[-0.8, 0], [0.8, 0], [0.8, 4.2], [3.8, 4.2], [3.8, 5.8], [-0.8, 5.8]],
    bumps: [{ x: -0.1, z: 5.0, r: 0.6, h: 0.32 }],
    zones: [{ surf: 'sand', poly: rect(2.6, 4.2, 3.8, 4.6) }, { surf: 'sand', poly: rect(2.6, 5.4, 3.8, 5.8) }],
    movers: [{ kind: 'slide', ax: 1.4, az: 4.55, bx: 1.4, bz: 5.45, r: 0.17, period: 2.6, phase: 0, look: 'ghost' }, { kind: 'slide', ax: 2.4, az: 5.45, bx: 2.4, bz: 4.55, r: 0.17, period: 2, phase: 0.7, look: 'pumpkin' }] },
  /* 7: jump the moat off the drawbridge ramp, or tiptoe the narrow side bridge; the courtyard tilts */
  { par: 2, sol: [[6,0.81,0]], tee: [0, 0.5], cup: [0.5, 5.9], shape: rect(-1.4, 0, 1.4, 7),
    ramps: [{ x0: -0.3, z0: 2.3, x1: 0.3, z1: 3.0, axis: 'z', h0: 0, h1: 0.18 }],
    tiers: [{ poly: rect(-1.4, 3.6, 1.4, 7), h: 0.045, sx: 0.03 }],
    zones: [C7_MOAT(rect(-0.95, 3.0, 1.4, 3.6))] },
  /* 8: the burial mound: the cup sits in the little crater on top; pace it to the rim or it rolls off the far side */
  { par: 2, sol: [[0,0.68,0]], tee: [0, 0.5], cup: [0, 4.5], shape: [[-0.7, 0], [0.7, 0]].concat(C7_OCT(0, 4.5, 1.8)),
    bumps: [{ x: 0, z: 4.5, r: 0.85, h: 0.3 }],
    drains: [{ x: 0, z: 4.5, r: 0.25, depth: 0.04, flat: 0.13 }] },
  /* 9: the bell-tower green: a long two-tier green, a swale on the lower lawn, a step up and a
     ridge on the top tier that breaks the putt toward the tower */
  { par: 3, sol: [[-3,1,0]], tee: [0, 0.5], cup: [0.9, 11.7], shape: rect(-1.8, 0, 1.8, 12.8),
    ramps: [{ x0: -1.8, z0: 6.2, x1: 1.8, z1: 7.2, axis: 'z', h0: 0, h1: 0.12 }],
    tiers: [{ poly: rect(-1.8, 7.2, 1.8, 12.8), h: 0.12, sx: -0.012 }],
    bumps: [{ x: 0.7, z: 3.4, r: 1.4, h: -0.1 }, { x: -1.0, z: 2.0, r: 1.0, h: 0.06 }, { x: -0.6, z: 9.6, r: 1.5, h: 0.12 }] },
  /* 10: the drop deck: two secret passages and a daring jump down to the crypt green */
  { par: 3, crazy: true, sol: [[1.25,0.85,0.5]], tee: [0, 0.5], cup: [-0.7, 7.2], floors: [rect(-1, 0, 1, 3.4), rect(-1.4, 4.2, 1.4, 8)],
    tiers: [{ poly: rect(-1, 0, 1, 3.4), h: 0.35 }],
    walls: [[[-0.2, 3.4], [-1, 3.4], [-1, 0], [1, 0], [1, 3.4], [0.2, 3.4]], [[-0.4, 4.2], [-1.4, 4.2], [-1.4, 8], [1.4, 8], [1.4, 4.2], [0.4, 4.2]]],
    tubes: [{ a: [0.62, 2.9], b: [1.0, 4.7], dir: 0 }, { a: [-0.62, 2.9], b: [-0.7, 0.4], dir: 0 }],
    bumps: [{ x: 0.3, z: 5.5, r: 0.5, h: 0.2 }],
    movers: [{ kind: 'spin', x: 0.1, z: 6.2, len: 0.5, blades: 2, w: 1.5, phase: 0, look: 'windmill' }] },
  /* 11: the round table: ride the curved wall right round the great table, past the knights' stools, and
     die against the buttress by the cup; or lay up at the door and slip past the jester's ghost the short way */
  { par: 3, sol: [[0,0.6,0],[98,0.3,0]], tee: [-1.475, 0.5], cup: [1.3, 3.0], aim0: 0,
    shape: [[-2, 0], [-0.95, 0]].concat(C7_ARC(0, 4.2, 2, 208.36, -90, 22)),
    inner: [[[1.06, 2.504], [0.795, 2.928]]],
    tiers: [{ poly: rect(-2.2, -0.2, 2.2, 6.4), h: 0.08, sx: -0.04 }],
    posts: [{ x: 0, z: 4.2, r: 0.95, top: 0.26, look: 'table' }, ...[-100, -40, 20, 80].map(a => ({ x: 1.25 * dsin(a * Math.PI / 180), z: 4.2 + 1.25 * dcos(a * Math.PI / 180), r: 0.1, top: 0.2, look: 'stool' }))],
    movers: [{ kind: 'pop', x: 0.1, z: 2.74, r: 0.17, period: 3, phase: 0, look: 'zombie' }] },
  /* 12: the ghost ballroom: two dancing ghosts on a polished floor, the cup up on the stage */
  { par: 3, sol: [[30,0.96,0],[4,0.8,0]], tee: [0, 0.5], cup: [0.6, 7.05], shape: rect(-1.3, 0, 1.3, 7.6),
    zones: [{ surf: 'fast', poly: rect(-1.3, 1.5, 1.3, 5.8) }],
    tiers: [{ poly: rect(-1.3, 6.4, 1.3, 7.6), h: 0.15 }],
    ramps: [{ x0: -0.25, z0: 5.8, x1: 0.25, z1: 6.4, axis: 'z', h0: 0, h1: 0.15 }],
    inner: [[[-1.3, 6.4], [-0.25, 6.4], [-0.25, 5.8]], [[1.3, 6.4], [0.25, 6.4], [0.25, 5.8]]],
    posts: [C7_GARG(-0.65, 5.95), C7_GARG(0.65, 5.95), C7_GARG(0.25, 6.8)],
    movers: [{ kind: 'slide', ax: -0.75, az: 3, bx: 0.75, bz: 3, r: 0.17, period: 3, phase: 0, look: 'ghost' }, { kind: 'slide', ax: 0.75, az: 4.5, bx: -0.75, bz: 4.5, r: 0.17, period: 2.4, phase: 1.2, look: 'skull' }] },
  /* 13: the siege ramp: run at the castle wall, off the ramp, over the moat and the battlements, past the
     ghost in the bailey and up the stair into the keep in one go; or the long way in by the postern door */
  { par: 3, crazy: true, sol: [[0,0.96,0],[20,0.76,0]], tee: [-0.6, 0.5], cup: [1.05, 7.65], aim0: 0,
    floors: [[[-1.6, 0], [1.6, 0], [1.6, 9], [-0.4, 9], [-1.6, 7.8]]],
    walls: [[[-1.6, 7.8], [-1.6, 6.9], [-1.6, 0], [1.6, 0], [1.6, 6.9], [1.6, 9], [-0.4, 9], [-1.6, 7.8]], [[-1.6, 4.3], [0.65, 4.3]], [[1.15, 4.3], [1.6, 4.3]], [[-1.6, 6.9], [-0.85, 6.9]], [[-0.35, 6.9], [1.6, 6.9]]],
    ramps: [{ x0: -1.0, z0: 2.4, x1: -0.2, z1: 3.5, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.85, z0: 6.3, x1: -0.35, z1: 6.9, axis: 'z', h0: 0, h1: 0.15 }],
    tiers: [{ poly: rect(-1.72, 6.9, 1.72, 9.12), h: 0.15 }],
    bumps: [{ x: 0.35, z: 8.0, r: 0.6, h: 0.08 }],
    zones: [C7_MOAT(rect(-1.6, 3.5, 0.5, 4.1))],
    posts: [C7_GARG(1.2, 8.3)],
    movers: [{ kind: 'slide', ax: -1.15, az: 5.5, bx: 0.1, bz: 5.5, r: 0.17, period: 3.5, phase: 0, rest: 0.35, look: 'spider' }] },
  /* 14: three dungeon rooms joined by secret passages; pick the right mouths */
  { par: 4, crazy: true, sol: [[16,0.56,0],[196,1,1.5],[8,0.48,0],[14,0.44,0]], tee: [0, 0.5], cup: [0.4, 9.4], aim0: 14, floors: [rect(-1, 0, 1, 2.8), rect(-1, 3.6, 1, 6.4), rect(-1, 7.2, 1, 10)],
    walls: [ring(rect(-1, 0, 1, 2.8)), ring(rect(-1, 3.6, 1, 6.4)), ring(rect(-1, 7.2, 1, 10)), [[-1, 5], [-0.25, 5]], [[0.25, 5], [1, 5]]],
    zones: [{ surf: 'sand', poly: rect(-1, 3.6, -0.3, 4.4) }],
    tubes: [{ a: [0.6, 2.35], b: [0.7, 3.95], dir: 0 }, { a: [0, 2.35], b: [-0.7, 0.45], dir: 20 }, { a: [-0.6, 2.35], b: [-0.7, 3.95], dir: 0 },
      { a: [0.6, 6.0], b: [-0.6, 7.5], dir: 0 }, { a: [-0.6, 6.0], b: [0.7, 0.45], dir: -20 }],
    movers: [{ kind: 'gate', ax: 0, az: 5, bx: -0.5, bz: 5, len: 0.25, ang: 90, period: 2.6, phase: 0, look: 'portcullis' }, { kind: 'swing', x: 0, z: 8.5, len: 0.5, ang: 180, amp: 65, period: 2.8, phase: 0, look: 'halberd' }] },
  /* 15: bridge, island and bridge across the moat while ghosts patrol */
  { par: 4, crazy: true, sol: [[164,0.6,0],[312,0.36,0],[10,0.76,0]], tee: [0, 0.5], cup: [0.7, 8.1], aim0: 18, shape: rect(-1.6, 0, 1.6, 9),
    zones: [C7_MOAT(rect(-1.6, 1.8, 0.6, 3.6)), C7_MOAT(rect(1.1, 1.8, 1.6, 3.6)), C7_MOAT(rect(-0.6, 4.8, 1.6, 6.6)), C7_MOAT(rect(-1.6, 4.8, -1.1, 6.6))],
    posts: [C7_GARG(0.15, 7.7), C7_GARG(1.25, 7.5)],
    movers: [{ kind: 'slide', ax: -1, az: 4.2, bx: 1, bz: 4.2, r: 0.17, period: 4.3, phase: 0, rest: 0.35, look: 'knight' }, { kind: 'orbit', x: 0.2, z: 6.75, rx: 0.65, rz: 0.4, r: 0.17, w: 1.6, phase: 1.5, look: 'cat' }] },
  /* 16: the graveyard green: a long dogleg green between the tombs, tilted toward the old well
     side, with a burial mound in the bend and a dip before the cup */
  { par: 3, sol: [[0.5,0.91,0]], tee: [-1.0, 0.5], cup: [1.6, 12.0], shape: [[-2.0, 0], [0.2, 0], [0.2, 5.0], [3.0, 7.5], [3.0, 13.0], [0.0, 13.0], [-2.0, 7.0]],
    tiers: [{ poly: [[-2.0, 0], [0.2, 0], [0.2, 5.0], [3.0, 7.5], [3.0, 13.0], [0.0, 13.0], [-2.0, 7.0]], h: 0.12, sx: -0.02, sz: 0.004 }],
    bumps: [{ x: -0.5, z: 6.2, r: 1.3, h: 0.16 }, { x: 1.3, z: 9.6, r: 1.4, h: -0.1 }, { x: -1.2, z: 2.5, r: 1.0, h: 0.07 }] },
  /* 17: round the tower: up the stairs, along the battlement, through the portcullis */
  { par: 4, sol: [[8,0.84,0],[46,0.98,1.5],[2,0.88,0]], tee: [-1.1, 0.5], cup: [1.1, 0.6], aim0: 0, shape: [[-1.6, 0], [-0.6, 0], [-0.6, 3.6], [0.6, 3.6], [0.6, 0], [1.6, 0], [1.6, 4.6], [-1.6, 4.6]],
    tiers: [{ poly: rect(-1.6, 2.5, 1.6, 4.6), h: 0.15 }, { poly: rect(0.5, 0, 1.6, 4.6), h: 0.3 }],
    ramps: [{ x0: -1.6, z0: 1.5, x1: -0.6, z1: 2.5, axis: 'z', h0: 0, h1: 0.15 }, { x0: -0.3, z0: 3.6, x1: 0.5, z1: 4.6, axis: 'x', h0: 0.15, h1: 0.3 }],
    inner: [[[0.6, 2], [0.875, 2]], [[1.375, 2], [1.6, 2]]],
    bumps: [{ x: -1.1, z: 4.1, r: 0.35, h: 0.1 }],
    movers: [{ kind: 'gate', ax: 1.125, az: 2, bx: 1.375, bz: 2, len: 0.25, ang: 90, period: 3.1, phase: 0, rest: 0.3, look: 'portcullis' }] },
  /* 18: the showpiece: through the gate, up the tower stairs, into the right secret passage, down to the throne room */
  { par: 4, crazy: true, sol: [[0,0.84,1.5],[9.75,0.99,0]], tee: [0, 0.5], cup: [3.4, 7.3], floors: [rect(-1.2, 0, 1.2, 7), rect(2.0, 3.0, 4.8, 8.0)],
    walls: [ring(rect(-1.2, 0, 1.2, 7)), ring(rect(2.0, 3.0, 4.8, 8.0)), [[-1.2, 2.2], [-0.3, 2.2]], [[0.3, 2.2], [1.2, 2.2]]],
    tiers: [{ poly: rect(-1.2, 3.8, 1.2, 7), h: 0.2 }, { poly: rect(-1.2, 5.4, 1.2, 7), h: 0.4 }, { poly: rect(2.6, 6.4, 4.2, 8.0), h: 0.1 }],
    ramps: [{ x0: -1.2, z0: 3.0, x1: 0, z1: 3.8, axis: 'z', h0: 0, h1: 0.2 }, { x0: 0, z0: 4.6, x1: 1.2, z1: 5.4, axis: 'z', h0: 0.2, h1: 0.4 },
      { x0: 2.9, z0: 5.8, x1: 3.9, z1: 6.4, axis: 'z', h0: 0, h1: 0.1 }],
    tubes: [{ a: [0.7, 6.6], b: [3.4, 3.4], dir: 0 }, { a: [0, 6.6], b: [-0.8, 0.5], dir: 0 }, { a: [-0.7, 6.6], b: [0.8, 2.7], dir: 0 }],
    posts: [C7_GARG(2.65, 6.1), C7_GARG(4.15, 6.1)],
    movers: [
      { kind: 'gate', ax: 0, az: 2.2, bx: 0.6, bz: 2.2, len: 0.3, ang: 90, period: 3, phase: 0, look: 'crypt' },
      { kind: 'spin', x: 0, z: 5.85, len: 0.4, blades: 2, w: 1.7, phase: 0, look: 'broom' },
      { kind: 'slide', ax: 2.4, az: 5, bx: 4.4, bz: 5, r: 0.17, period: 3, phase: 0, look: 'ghost' },
    ] },
] });
