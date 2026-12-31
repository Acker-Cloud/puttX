/* the pour chute of hole 9: an S down the bank from (0, z0) to (0, z0 + L), as centre points every 0.2 m and the
   two edges w either side of them (left is +x) */
function c21Chute(z0, L, A, w) {
  const pts = [], r3 = v => Math.round(v * 1000) / 1000;
  for (let i = 0; i <= Math.round(L / 0.2); i++) { const t = i * 0.2 / L * 2 * Math.PI; pts.push([r3(A * dsin(t) * (1 - dcos(t)) / 1.3), r3(z0 + i * 0.2)]); }
  const edge = s => pts.map(([x, z], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], n = Math.sqrt(tx * tx + tz * tz);
    return [r3(x + s * w * tz / n), r3(z - s * w * tx / n)];
  });
  return { pts, left: edge(1), right: edge(-1) };
}
const c21Run = c21Chute(1.5, 6.6, 0.7, 0.42);
/* one checkpoint of hole 10: a girder across the lane at z with a doorway, and the boom that slides along in front of it */
const c21Door = z => [[[-0.8, z], [0.13, z]], [[0.61, z], [0.8, z]]];
registerWorld(21, { holes: [
  /* 1: the chicane. Two angled girders turn the ball through the S: one firm putt off both boards runs up the cup
     lane, a soft one dies in the bend, and a hump guards the cup with a dirt pocket behind it */
  { par: 2, sol: [[47,0.905,0]], tee: [0, 0.5], cup: [-2, 4.3], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 2], [-0.1, 2.8], [-1.1, 2.8], [-1.1, 5.2], [-2.5, 5.2], [-2.5, 2.4], [-1.7, 1.6], [-0.7, 1.6]],
    zones: [{ surf: 'sand', poly: rect(-2.5, 4.7, -1.1, 5.2) }],
    bumps: [{ x: -1.5, z: 3.6, r: 0.32, h: 0.07 }] },
  /* 2: pipe skip (3 parts). Two girder walls with gaps on opposite sides, or one pipe over both */
  { par: 3, sol: [[337.5,0.925,0],[48.5,0.895,0]], tee: [0, 0.5], cup: [-0.4, 8.2], shape: rect(-1.2, 0, 1.2, 9),
    inner: [[[-1.2, 3], [0.6, 3]], [[-0.6, 6], [1.2, 6]]],
    tubes: [{ a: [-0.7, 2.3], b: [0.6, 6.7], dir: 0 }],
    zones: [{ push: [1.2, 0], poly: rect(-1.2, 3.6, 1.2, 4.6) }, { surf: 'sand', poly: rect(0.4, 8.4, 1.2, 9) }],
    bumps: [{ x: 0.2, z: 7.5, r: 0.35, h: 0.12 }] },
  /* 3: the roller coaster. Three loops in a row, each one asking a little more: how many can you ride in one go? There is a
     landing between each pair for a ball that runs out of puff */
  { par: 3, crazy: true, sol: [[6,0.875,0],[18.5,0.595,0]], tee: [0, 0.5], cup: [-0.7, 9.3], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.1], [0.2, 2.6], [0.47, 2.7], [0.47, 7], [1.1, 7.9], [1.1, 9.4], [0.4, 10.2], [-0.9, 10.2], [-1.5, 9.5], [-1.5, 8.6], [-0.22, 7], [-0.22, 2.5], [-0.6, 1.1]],
    tubes: [{ a: [0, 2.9], b: [0.25, 2.9], dir: 0, loop: 0.5, min: 1.6, keep: 0.92, add: 0 }, { a: [0.25, 4.7], b: [0, 4.7], dir: 0, loop: 0.45, min: 1.8, keep: 0.92, add: 0 }, { a: [0, 6.5], b: [0.25, 6.5], dir: 0, loop: 0.4, min: 2, keep: 0.85, add: 0 }],
    bumps: [{ x: -0.7, z: 9.3, r: 0.7, h: -0.04 }] },
  /* 4: the hoist (3 parts). The cup is up on the pour deck: thread the two columns into the hoist pipe and it lifts
     the ball onto the deck beside the cup, or take the steep plank up the other side */
  { par: 3, sol: [[28.75,0.98,0]], tee: [0, 0.5], cup: [-0.2, 7.1], shape: rect(-1.5, 0, 1.5, 8),
    tiers: [{ poly: rect(-1.5, 5, 1.5, 8), h: 0.3 }],
    ramps: [{ x0: 0.5, z0: 3.8, x1: 1.5, z1: 5, axis: 'z', h0: 0, h1: 0.3 }],
    inner: [[[-1.5, 5], [0.5, 5]], [[0.5, 3.8], [0.5, 5]]],
    posts: [{ x: -0.48, z: 3.7, r: 0.12, look: 'girder' }, { x: -0.96, z: 3.7, r: 0.12, look: 'girder' }],
    tubes: [{ a: [-0.9, 4.5], b: [-0.9, 5.6], dir: 0, keep: 0, add: 0.8 }],
    bumps: [{ x: 0.3, z: 6.3, r: 0.45, h: 0.08 }],
    zones: [{ surf: 'sand', poly: rect(0.9, 7.4, 1.5, 8) }] },
  /* 5: the pour (long green). Three broad slabs stepping up by gentle banks, the first leaning left and
     the second right, a dirt ridge on each and a swale beside the cup */
  { par: 2, sol: [[343.25,0.98,0]], tee: [0, 0.5], cup: [-0.6, 12.4], shape: rect(-2, 0, 2, 13.5),
    tiers: [{ poly: rect(-2, 0, 2, 4.2), h: 0, sx: 0.01 }, { poly: rect(-2, 5.4, 2, 9), h: 0.15, sx: -0.01 }, { poly: rect(-2, 10, 2, 13.5), h: 0.26 }],
    ramps: [{ x0: -2, z0: 4.2, x1: 2, z1: 5.4, axis: 'z', h0: 0, h1: 0.15 }, { x0: -2, z0: 9, x1: 2, z1: 10, axis: 'z', h0: 0.15, h1: 0.26 }],
    bumps: [{ x: 1.4, z: 2.5, r: 1.5, h: 0.12 }, { x: -1.3, z: 7.2, r: 1.3, h: 0.12 }, { x: 0.8, z: 11.4, r: 1.1, h: -0.07 }] },
  /* 6: the spiral hopper (auto, 5 parts). Down the chute off the tee deck, round the girder hairpin, back
     down the return belt to the pipe, which spits the ball into the hopper on the pour deck; it spirals
     down that funnel into a second pipe and out into the yard hopper, round and round into the cup */
  { par: 3, auto: true, sol: [[0,0.7,0]], tee: [0.4, 0.5], cup: [-2.8, 1.9], aim0: 0, shape: rect(-4.8, 0, 0.8, 8),
    inner: [[[0, 0], [0, 7]], [[-0.8, 0], [-0.8, 8]], [[-4.8, 4], [-0.8, 4]], [[0.8, 7.4], [0.4, 8]], [[-0.4, 8], [-0.8, 7.4]],
            [[-0.8, 2.2], [-0.595, 1.8], [-0.595, 0]], [[0, 2.2], [-0.205, 1.8], [-0.205, 0]]],
    tiers: [{ poly: rect(0, 0, 0.8, 3), h: 0.4 }, { poly: rect(-4.8, 4, -0.8, 8), h: 0.3 }],
    ramps: [{ x0: 0, z0: 3, x1: 0.8, z1: 4.5, axis: 'z', h0: 0.4, h1: 0 }],
    zones: [{ push: [0, -2], poly: rect(-0.8, 0, 0, 7) }, { push: [0, 1.6], poly: rect(0, 4.5, 0.8, 7) },
            { push: [-1.6, 0], poly: rect(-0.2, 7, 0.8, 8) }, { push: [-0.8, -1.6], poly: rect(-0.8, 7, -0.2, 8) }],
    tubes: [{ a: [-0.4, 0.6], b: [-1.1, 6.96], dir: 270, keep: 0, add: 1.2 }, { a: [-2.8, 6], b: [-4.5, 0.94], dir: 90, keep: 0, add: 1.2 }],
    drains: [{ x: -2.8, z: 6, r: 1.2, depth: 0.3, flat: 0.1 }, { x: -2.8, z: 1.9, r: 1.2, depth: 0.3 }] },
  /* 7: the nail board. Off the edge of the deck and down the slope through five rows of cones, tick tock, to the bottom, where the
     cup waits in front of the bins. Every line rattles down its own way: find a good one and it does the same again */
  { par: 2, sol: [[347.5,0.355,0]], tee: [0, 0.5], cup: [0, 6.3], aim0: 0,
    shape: [[-1.26, 0], [1.26, 0], [1.26, 7.3], [-1.26, 7.3]],
    inner: [[[-0.42, 6.85], [-0.42, 7.3]], [[0.42, 6.85], [0.42, 7.3]]],
    tiers: [{ poly: rect(-1.4, -0.1, 1.4, 1.6), h: 0.36 }],
    ramps: [{ x0: -1.4, z0: 1.6, x1: 1.4, z1: 5.2, axis: 'z', h0: 0.36, h1: 0 }],
    posts: [0, 1, 2, 3, 4].flatMap(j => (j % 2 ? [-0.84, -0.28, 0.28, 0.84] : [-0.56, 0, 0.56]).map(x => ({ x, z: 2.2 + j * 0.6, r: 0.06, top: 0.24, look: 'cone' }))) },
  /* 8: the long wall (long green). A wide slab with a low spoil ridge running across it on the diagonal,
     a swale past the ridge and a dirt bunker right of the cup */
  { par: 2, sol: [[4,0.93,0]], tee: [0, 0.5], cup: [0.7, 10.8], shape: rect(-2.2, 0, 2.2, 12),
    tiers: [{ poly: rect(-2.2, 0, 2.2, 12), h: 0, sx: 0.008, sz: 0.006 }],
    bumps: [{ x: -1.5, z: 4, r: 1.2, h: 0.12 }, { x: -0.3, z: 5, r: 1.2, h: 0.12 }, { x: 0.9, z: 6, r: 1.2, h: 0.12 }, { x: -0.8, z: 9, r: 1.4, h: -0.09 }],
    zones: [{ surf: 'sand', poly: rect(1.6, 8, 2.2, 9.8) }] },
  /* 9: the pour chute (3 parts). Through the gap in the kerb and the concrete chute carries the ball down the bank,
     round both banked boards and out onto the green. Too hot jumps the chute into the dirt */
  { par: 3, crazy: true, sol: [[16,0.96,0],[24,0.48,0]], tee: [0, 0.5], cup: [1, 9.8], shape: rect(-1.7, 0, 1.7, 10.6),
    tiers: [{ poly: rect(-1.7, 0, 1.7, 1.5), h: 0.44 }],
    ramps: [{ x0: -1.7, z0: 1.5, x1: 1.7, z1: 8.1, axis: 'z', h0: 0.44, h1: 0 }],
    inner: [[[-1.7, 1.5], [-0.42, 1.5]], [[0.42, 1.5], [1.7, 1.5]], c21Run.left.slice(5, 16), c21Run.right.slice(18, 29)],
    bumps: [...c21Run.pts.slice(1).map(([x, z], i) => ({ x, z, r: 0.3, h: -0.01 * Math.min(5, 33 - i) })), { x: 0.4, z: 9.3, r: 0.45, h: 0.1 }],
    zones: [{ surf: 'sand', poly: [[1.7, 1.5], ...c21Run.left, [1.7, 8.1]] }, { surf: 'sand', poly: [[-1.7, 1.5], ...c21Run.right, [-1.7, 8.1]] },
            { surf: 'sand', poly: rect(-1.7, 9.9, -0.9, 10.6) }] },
  /* 10: the green wave (4 parts). Three boom gates open one after another: a firm straight putt on the beat runs all three,
     dropping a step at each. The site track on the left is always open but has a dogleg in it. Then round the last girder to the cup */
  { par: 3, sol: [[1.5,0.55,0],[150,1,0],[59,0.845,0]], tee: [0.37, 0.5], cup: [-0.4, 8.85], aim0: 0, shape: rect(-0.8, 0, 2, 9.4),
    tiers: [{ poly: rect(-0.9, -0.1, 2.1, 2.7), h: 0.24 }, { poly: rect(-0.9, 2.7, 2.1, 4.5), h: 0.16 }, { poly: rect(-0.9, 4.5, 2.1, 6.3), h: 0.08 }],
    inner: [[[-0.8, 7.6], [1.15, 7.6]], [[0.8, 1.5], [0.8, 6.6]], [[0.8, 4.6], [1.3, 4.6]], ...c21Door(2.6), ...c21Door(4.4), ...c21Door(6.2)],
    movers: [
      { kind: 'slide', ax: -0.42, az: 2.34, bx: 0.42, bz: 2.34, r: 0.15, period: 4, phase: 5.59, rest: 0.3, look: 'roller' },
      { kind: 'gate', ax: -0.44, az: 4.2, bx: 0.37, bz: 4.2, len: 0.2, ang: 90, period: 4, phase: 4.76, look: 'girder' },
      { kind: 'slide', ax: 0.42, az: 5.94, bx: -0.42, bz: 5.94, r: 0.15, period: 4, phase: 3.87, rest: 0.3, look: 'roller' },
    ],
    zones: [{ surf: 'sand', poly: rect(1.4, 5.6, 2, 6.6) }],
    bumps: [{ x: 0.5, z: 8.5, r: 0.4, h: 0.08 }] },
  /* 11: pipe chain (4 parts). Three lanes joined by gaps or pipes, then the jib guarding the cup */
  { par: 4, sol: [[28,0.86,0],[164,1,0],[215,0.95,0],[24,0.92,0]], tee: [-1.6, 0.5], cup: [1.6, 7.8], aim0: 0, shape: rect(-2.4, 0, 2.4, 9),
    inner: [[[-0.8, 0], [-0.8, 8.2]], [[0.8, 0.8], [0.8, 9]]],
    movers: [{ kind: 'spin', x: 1.6, z: 5.9, len: 0.55, w: 1.3, phase: 0, look: 'crane' }],
    tubes: [{ a: [-1.6, 4.5], b: [0, 5], dir: 90 }, { a: [0, 1.4], b: [1.6, 3.6], dir: 270 }],
    zones: [{ push: [0, -0.8], poly: rect(-0.8, 2, 0.8, 4.2) }, { surf: 'sand', poly: rect(-2.4, 6, -1.6, 7) }],
    bumps: [{ x: -1.3, z: 2.6, r: 0.35, h: 0.12 }] },
  /* 12: the stunt jump (open). Over the loop, off the lip and clean across the trench: the loop always lets go at the same pace, so
     any firm putt makes the jump. The site plank on the left creeps round for the careful */
  { par: 3, crazy: true, sol: [[0,0.5,0],[69.5,0.77,0]], tee: [0, 0.5], cup: [-0.75, 8.6], aim0: 0,
    floors: [[[-0.7, 0], [1.35, 0], [1.35, 6], [0.8, 6], [0.8, 4.6], [-0.7, 4.6]], rect(-1.4, 5.5, 1.4, 9.6)],
    walls: [[[-0.7, 4.6], [-0.7, 0], [1.35, 0], [1.35, 5.5]], [[-1.4, 5.5], [-1.4, 9.6], [1.4, 9.6], [1.4, 5.5]], [[-0.7, 0.9], [-0.2, 2.35], [-0.2, 3.3]], [[0.75, 0.9], [0.2, 2.35], [0.75, 2.6], [0.75, 4.6]]],
    ramps: [{ x0: -0.15, z0: 3.7, x1: 0.65, z1: 4.6, axis: 'z', h0: 0, h1: 0.3 }],
    tubes: [{ a: [0, 2.65], b: [0.25, 2.7], dir: 0, loop: 0.5, min: 1.6, keep: 0, add: 3.8 }],
    zones: [{ surf: 'sand', poly: rect(0.5, 8.9, 1.4, 9.6) }],
    bumps: [{ x: -0.75, z: 8.6, r: 0.6, h: -0.03 }] },
  /* 13: terraces (long green). Up a long leaning slab, a broad bank to the top terrace, then hard left
     along a terrace that tilts back, past a hump and a little swale to the cup */
  { par: 3, sol: [[10,1,0],[6,0.52,0]], tee: [0, 0.5], cup: [3.4, 11.2], aim0: 0, shape: [[-1.6, 0], [1.6, 0], [1.6, 9], [4.6, 9], [4.6, 12.6], [-1.6, 12.6]],
    tiers: [{ poly: rect(-1.6, 0, 1.6, 7.5), h: 0, sz: 0.012 }, { poly: rect(-1.6, 8.7, 4.6, 12.6), h: 0.2, sx: -0.012 }],
    ramps: [{ x0: -1.6, z0: 7.5, x1: 1.6, z1: 8.7, axis: 'z', h0: 0.09, h1: 0.2 }],
    bumps: [{ x: 0.9, z: 3.5, r: 1.5, h: 0.14 }, { x: -0.4, z: 11, r: 1.2, h: 0.12 }, { x: 2.2, z: 10.2, r: 0.9, h: -0.06 }] },
  /* 14: the tower road (4 parts). The road climbs round the outside of the tower, a leg at a time, and the angled boards
     turn a firm putt round the corners. Go all the way round to walk in at the top, or take the steep slot half way */
  { par: 4, sol: [[350,0.92,0],[192,0.88,0]], tee: [-1.6, 0.5], cup: [-0.8, 3.7], aim0: 0, shape: [[-2, 0], [-1.2, 0], [-1.2, 1.6], [2, 1.6], [2, 5.6], [-2, 5.6]],
    inner: [[[-1.2, 1.6], [-1.2, 2.4]], [[-2, 5.1], [-1.5, 5.6]], [[1.5, 5.6], [2, 5.1]], [[2, 2.1], [1.5, 1.6]], [[-1.2, 2.4], [-1.2, 4.8], [0.5, 4.8]], [[0.87, 4.8], [1.2, 4.8], [1.2, 2.4], [0, 2.4]]],
    tiers: [{ poly: rect(-2, 4.8, -1.2, 5.7), h: 0.08 }, { poly: rect(1.2, 4.8, 2.1, 5.7), h: 0.16 }, { poly: rect(1.2, 1.5, 2.1, 2.4), h: 0.24 }, { poly: rect(-1.2, 2.4, 1.2, 4.8), h: 0.32 }, { poly: rect(-1.2, 1.5, 0, 2.4), h: 0.32 }],
    ramps: [{ x0: -2.1, z0: 2.4, x1: -1.2, z1: 4.8, axis: 'z', h0: 0, h1: 0.08 }, { x0: -1.2, z0: 4.8, x1: 1.2, z1: 5.7, axis: 'x', h0: 0.08, h1: 0.16 },
      { x0: 1.2, z0: 2.4, x1: 2.1, z1: 4.8, axis: 'z', h0: 0.24, h1: 0.16 }, { x0: 0, z0: 1.5, x1: 1.2, z1: 2.4, axis: 'x', h0: 0.32, h1: 0.24 },
      { x0: 0.5, z0: 3.9, x1: 0.87, z1: 4.8, axis: 'z', h0: 0.32, h1: 0.14 }],
    zones: [{ surf: 'fast', poly: rect(-2, 4.8, -1.2, 5.6) }, { surf: 'fast', poly: rect(1.2, 4.8, 2, 5.6) }, { surf: 'fast', poly: rect(1.2, 1.6, 2, 2.4) }] },
  /* 15: the washboard. Six low ridges cross the haul road and the cup is in the fifth dip: a soft putt is held in every dip on
     the way, a hot one skips from crest to crest and right over it */
  { par: 2, sol: [[323.5,0.97,0]], tee: [0, 0.5], cup: [0.35, 7.2], aim0: 0, shape: rect(-1.1, 0, 1.1, 9.6),
    ramps: [1.6, 2.8, 4, 5.2, 6.4, 7.6].flatMap(z => [{ x0: -1.2, z0: z, x1: 1.2, z1: z + 0.3, axis: 'z', h0: 0, h1: 0.06 }, { x0: -1.2, z0: z + 0.3, x1: 1.2, z1: z + 0.6, axis: 'z', h0: 0.06, h1: 0 }]),
    zones: [{ surf: 'sand', poly: rect(-1.1, 8.9, 1.1, 9.6) }] },
  /* 16: the crossing. Three lanes of site traffic run across the yard with a strip of safe turf between each: cross one lane at a
     time, or find the moment when all three are clear and send it straight through */
  { par: 3, sol: [[30,0.895,0]], tee: [0, 0.5], cup: [-0.3, 8], aim0: 0,
    shape: [[-1, 0], [1, 0], [1.7, 1], [1.7, 7.8], [0.9, 8.8], [-0.9, 8.8], [-1.7, 7.8], [-1.7, 1]],
    movers: [
      { kind: 'slide', ax: -1.3, az: 2.3, bx: 1.3, bz: 2.3, r: 0.17, period: 5, phase: 0, look: 'dumper' },
      { kind: 'slide', ax: 1.3, az: 3.9, bx: -1.3, bz: 3.9, r: 0.17, period: 4.2, phase: 1, rest: 0.2, look: 'roller' },
      { kind: 'slide', ax: -1.3, az: 5.5, bx: 1.3, bz: 5.5, r: 0.17, period: 3.6, phase: 2, look: 'mixer' },
    ],
    zones: [2.3, 3.9, 5.5].map(z => ({ surf: 'fast', poly: rect(-1.7, z - 0.27, 1.7, z + 0.27) })),
    inner: [ring(rect(-0.8, 6.6, 0.4, 7.2))] },
  /* 17: island hop (4 parts, open). Pipe or plank to the island, pipe or plank to the green, past the jib */
  { par: 3, crazy: true, sol: [[1.5,0.8,0],[49,0.375,0]], tee: [0, 0.5], cup: [3.6, 8.2], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 3), rect(-0.3, 2.95, 0.3, 5.05), rect(-1.2, 5, 1.2, 7), rect(1.15, 5.7, 3, 6.3), rect(2.95, 4.5, 5, 9)],
    walls: [[[-0.3, 3], [-0.8, 3], [-0.8, 0], [0.8, 0], [0.8, 3], [0.3, 3]],
            [[-0.3, 5], [-1.2, 5], [-1.2, 7], [1.2, 7], [1.2, 6.3]], [[1.2, 5.7], [1.2, 5], [0.3, 5]],
            [[2.95, 5.7], [2.95, 4.5], [5, 4.5], [5, 9], [2.95, 9], [2.95, 6.3]]],
    tubes: [{ a: [-0.5, 2.3], b: [-0.6, 6.4], dir: 90 }, { a: [0.6, 5.5], b: [4, 5.2], dir: 0 }],
    movers: [{ kind: 'orbit', x: 4, z: 6.8, rx: 0.36, rz: 0.36, r: 0.15, w: 1.6, phase: 0, look: 'mixer' }],
    zones: [{ surf: 'sand', poly: rect(2.95, 8.6, 3.2, 9) }],
    bumps: [{ x: 3.6, z: 8.2, r: 0.4, h: -0.06 }] },
  /* 18: topping out the tower (6 parts): the whole yard in one round trip. Over the loop and up the belt to the crane deck, over two
     more loops on the high girder, into the pipe or down the chute to the hopper, round and round and out through its floor, and
     home: the cup is right beside the tee */
  { par: 5, crazy: true, sol: [[-1.5,0.95,0],[280,0.75,0],[0,0.125,0],[198.5,0.845,0]], tee: [-1.5, 0.5], cup: [1.2, 0.95], aim0: 0,
    shape: [[-2.4, 0], [-0.1, 0], [-0.1, 6.14], [-0.1, 6.4], [0.2, 6.88], [2.3, 6.88], [2.5, 6.2], [2.8, 6.2], ...c01Arc(3.2, 4, 1.6, -14.5, -171, 20), [2.95, 1.9], [0.5, 1.9], [0.5, 0], [4.8, 0], [4.8, 1.9], [3.45, 1.9], ...c01Arc(3.2, 4, 1.6, 171, 14.5, 20), [3.6, 6.2], [4.5, 6.2], [4.5, 8.4], [2.5, 8.4], [2.3, 7.53], [0.36, 7.53], [0.3, 7.28], [-0.1, 8.4], [-2.4, 8.4], [-2.4, 6.26], [-2.4, 6.14]],
    inner: [[[-2.4, 1.7], [-1.7, 2.95], [-1.7, 3.6]], [[-0.8, 1.9], [-1.3, 2.95], [-0.8, 3.1]], [[-2.4, 6.2], [-1.95, 6.2]], [[-1.05, 6.2], [-0.1, 6.2]]],
    tiers: [{ poly: rect(-2.5, 6.2, 4.6, 8.5), h: 0.4 }],
    ramps: [{ x0: -1.95, z0: 4.8, x1: -1.05, z1: 6.2, axis: 'z', h0: 0, h1: 0.4 }, { x0: 2.7, z0: 5.3, x1: 3.7, z1: 6.2, axis: 'z', h0: 0, h1: 0.4 }],
    drains: [{ x: 3.2, z: 4, r: 1.25, depth: 0.28, flat: 0.1 }],
    movers: [{ kind: 'spin', x: -1.5, z: 7.35, len: 0.5, w: 1.3, phase: 0, look: 'crane' }],
    tubes: [{ a: [-1.5, 3.2], b: [-1.25, 3.2], dir: 0, loop: 0.5, min: 2.2, keep: 0.85, add: 0 }, { a: [0.55, 7.08], b: [0.55, 7.33], dir: 90, loop: 0.4, min: 1.4, keep: 0.95, add: 0 },
      { a: [1.75, 7.33], b: [1.75, 7.08], dir: 90, loop: 0.4, min: 1.2, keep: 0.8, add: 0 }, { a: [4.05, 7.75], b: [4.1, 5], dir: 186, keep: 0, add: 1.2 }, { a: [3.2, 4], b: [4.3, 0.95], dir: 270, keep: 0, add: 1.2 }],
    zones: [{ push: [0, 1.6], poly: rect(-1.95, 4.8, -1.05, 6.2) }, { surf: 'sand', poly: rect(-0.8, 2.2, -0.1, 3.2) }],
    bumps: [{ x: 1.9, z: 1.25, r: 0.3, h: 0.05 }] },
] });
