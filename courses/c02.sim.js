/* course 2, desert canyon: mesas joined by ramps, canyon drop-offs onto lower greens, sand traps,
   tilted canyon floors to read, tumbleweeds rolling across the lanes and cactus posts.
   Each hole's `sol` is printed by `PUTTX_ONLY=2 node scripts/solve.cjs --hole 2-K`. */
const C2_CACTUS = (x, z, r = 0.09) => ({ x, z, r, top: 0.34, look: 'cactus' });
const C2_ROCK = (x, z, r = 0.14) => ({ x, z, r, top: 0.2, look: 'rock' });
/* points along a circle from bearing a0 to a1 (degrees, 0 is +z and 90 is +x), for round greens and curved banks */
function c02Arc(cx, cz, r, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([Math.round((cx + dsin(a) * r) * 1000) / 1000, Math.round((cz + dcos(a) * r) * 1000) / 1000]); }
  return pts;
}
/* a winding fairway: the outline of a road through [x, z, width] points, on a smooth curve with n steps between points */
function c02Road(pts, n) {
  const at = (i, k) => pts[Math.max(0, Math.min(pts.length - 1, i))][k], r3 = v => Math.round(v * 1000) / 1000, mid = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = i ? 1 : 0; j <= n; j++) {
    const t = j / n, c = k => { const a = at(i - 1, k), b = at(i, k), d = at(i + 1, k), e = at(i + 2, k); return b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a))); };
    mid.push([c(0), c(1), c(2)]);
  }
  const side = s => mid.map(([x, z, w], i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(mid.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.sqrt(tx * tx + tz * tz); return [r3(x + s * w / 2 * tz / l), r3(z - s * w / 2 * tx / l)]; });
  return [...side(1), ...side(-1).reverse()];
}
registerWorld(2, { holes: [
  /* 1. up the first ramp onto a mesa, a cactus and a sand trap guard the cup */
  { par: 2, sol: [[19.25,1,0]], tee: [0, 0.5], cup: [-0.4, 5.6], shape: rect(-0.8, 0, 0.8, 6.4),
    ramps: [{ x0: -0.8, z0: 2.2, x1: 0.8, z1: 3.2, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.9, 3.2, 0.9, 6.5), h: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(0.1, 4.7, 0.8, 5.9) }],
    posts: [C2_CACTUS(-0.27, 4.5)] },
  /* 2. the half-pipe: the canyon floor is a gully with a bank up each side, and the cup is on a shelf over the left bank.
     Carve up the bank with the right pace, or lay up along the gully first. The shelf on the right is all sand */
  { par: 3, sol: [[326,0.6,0],[70,0.76,0]], tee: [0, 0.5], cup: [1.75, 6.3], aim0: 0,
    shape: [[-1.2, 0], [1.2, 0], [1.2, 5.25], [2.2, 5.25], [2.2, 6.8], [1.2, 6.8], [1.2, 7.4], [-1.2, 7.4], [-1.2, 4.2], [-2, 4.2], [-2, 2.6], [-1.2, 2.6]],
    tiers: [{ poly: rect(1.2, 5.15, 2.3, 6.9), h: 0.3 }, { poly: rect(-2.1, 2.5, -1.2, 4.3), h: 0.3 }],
    ramps: [{ x0: 0.3, z0: -0.1, x1: 1.2, z1: 7.5, axis: 'x', h0: 0, h1: 0.3 }, { x0: -1.2, z0: -0.1, x1: -0.3, z1: 7.5, axis: 'x', h0: 0.3, h1: 0 }],
    zones: [{ surf: 'sand', poly: rect(1.2, 5.25, 2.2, 5.6) }, { surf: 'sand', poly: rect(-2, 2.6, -1.2, 4.2) }],
    posts: [C2_CACTUS(0, 4.2), C2_ROCK(0.1, 2.6, 0.12), C2_CACTUS(1.38, 6.1, 0.11)] },
  /* 3. long green: the canyon fairway, eleven metres of rolling felt. A low swell on the left, a swale on the
     right, a broad step up to the back tier that falls away from you; the cup sits on the high left of the back tier */
  { par: 3, sol: [[-9.8,0.87,0]], tee: [0, 0.5], cup: [-0.9, 10.2],
    shape: c02Road([[0, 0, 2.4], [0.3, 3, 3.4], [0.5, 6.6, 3.2], [-0.3, 9.6, 3.8], [-0.5, 12, 3]], 6),
    ramps: [{ x0: -2.6, z0: 6, x1: 2.6, z1: 7.2, axis: 'z', h0: 0.072, h1: 0.2 }],
    tiers: [{ poly: rect(-2.6, -0.1, 2.6, 6), h: 0, sz: 0.012 }, { poly: rect(-2.6, 7.2, 2.6, 12.6), h: 0.308, sz: -0.015 }],
    bumps: [{ x: -1.1, z: 3.2, r: 1.3, h: 0.1 }, { x: 0.9, z: 4.6, r: 1.5, h: -0.08 }, { x: 0.8, z: 9.0, r: 1.3, h: 0.12 }],
    zones: [{ surf: 'sand', poly: [[0.4, 10.6], [1.4, 10.6], [1.05, 11.9], [0.4, 11.9]] }],
    posts: [C2_CACTUS(-0.95, 1.6), C2_ROCK(-0.8, 6.6, 0.13)] },
  /* 4. ricochet alley: the cup is round the corner, out of sight, and a bank board crosses the corner. Putt firm
     and straight at the board and it turns the ball up the rising alley to the cup; the sand waits for a basher */
  { par: 2, sol: [[358,1,0]], tee: [0, 0.5], cup: [3.4, 3.4], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 2.8], [4.2, 2.8], [4.2, 4.0], [0.7, 4.0], [-0.7, 3.0]],
    tiers: [{ poly: rect(0.7, 2.7, 4.3, 4.1), h: -0.021, sx: 0.03 }],
    bumps: [{ x: 2.2, z: 2.7, r: 0.8, h: 0.1 }],
    zones: [{ surf: 'sand', poly: rect(3.75, 2.8, 4.2, 4.0) }] },
  /* 5. the first hop: a row of three launch pads in front of a low rock wall. Roll over any one of them and it tosses the ball
     clean over the wall and down onto the big round green */
  { par: 2, sol: [[130.5,0.99,0]], tee: [0, 0.5], cup: [0.9, 5.8], aim0: 0,
    floors: [[[-0.75, 0], [0.75, 0], [0.75, 3.38], ...c02Arc(0, 5.2, 1.93, 157, -157, 28), [-0.75, 3.38]]],
    walls: [ring([[-0.75, 0], [0.75, 0], [0.75, 3.38], ...c02Arc(0, 5.2, 1.93, 157, -157, 28), [-0.75, 3.38]]), [[-0.75, 3], [0.75, 3]]],
    kicks: [-0.43, 0, 0.43].map(x => ({ x, z: 2.66, r: 0.21, up: 2.8 })),
    bumps: [{ x: 0.9, z: 5.8, r: 0.8, h: -0.03 }],
    posts: [C2_ROCK(-0.9, 5.6, 0.15)] },
  /* 6. the anthill: the cup sits in the crater on top of a cone in the middle of a round arena. Too soft and the ball
     rolls back down, off line and the cone throws it aside, too hard and it flies over into the sand behind */
  { par: 2, sol: [[0,0.72,0]], tee: [0, 0.5], cup: [0, 4.4],
    shape: [[-0.6, 0], [0.6, 0], [0.6, 2.2], [1.7, 3.3], [1.7, 5.5], [0.6, 6.6], [-0.6, 6.6], [-1.7, 5.5], [-1.7, 3.3], [-0.6, 2.2]],
    bumps: [{ x: 0, z: 4.4, r: 1.2, h: 0.22 }], drains: [{ x: 0, z: 4.4, r: 0.55, depth: 0.1 }],
    zones: [{ surf: 'sand', poly: [[-0.6, 6.6], [0.6, 6.6], [1.2, 6.0], [-1.2, 6.0]] }] },
  /* 7. switchback: up the canyon, round the ramp at the top, back down a leaning mesa past a tumbleweed */
  { par: 4, sol: [[23,0.62,0],[37,1,0],[129.5,1,0]], tee: [0, 0.5], cup: [2.9, 1.7], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 6], [1.8, 6], [1.8, 1], [3.4, 1], [3.4, 7.6], [-0.8, 7.6]],
    ramps: [{ x0: 0.8, z0: 6, x1: 1.8, z1: 7.6, axis: 'x', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(1.8, 0.9, 3.5, 7.7), h: 0.246, sx: 0.03 }],
    bumps: [{ x: -0.2, z: 3.4, r: 0.5, h: 0.22 }],
    zones: [{ surf: 'sand', poly: rect(1.8, 2.3, 2.5, 2.9) }, { surf: 'sand', poly: rect(-0.8, 6.9, 0.0, 7.6) }],
    movers: [{ kind: 'slide', ax: 2.25, az: 4, bx: 2.95, bz: 4, r: 0.17, period: 2.4, phase: 0, look: 'weed' }],
    posts: [C2_CACTUS(0.45, 5.0), C2_CACTUS(3.05, 5.6)] },
  /* 8. the runaway mine cart (auto, 5 parts). Down the chute off the high mesa, over the loop, off the launch pad and clean across
     the canyon, into the shaft at the far end, and round and round the kiva down in the canyon to the cup. A firm straight putt rides it all */
  { par: 3, auto: true, crazy: true, sol: [[0, 0.7, 0]], tee: [0, 0.5], cup: [2.7, 5.4], aim0: 0,
    floors: [[[-0.45, 0], [0.45, 0], [0.45, 2.2], [0.2, 2.95], [0.6, 3.05], [0.6, 4.3], [-0.2, 4.3], [-0.2, 2.95], [-0.45, 2.2]], rect(-0.35, 5.4, 0.85, 8.7), c02Arc(2.7, 5.4, 1.45, 0, 345, 23)],
    walls: [[[0.6, 4.25], [0.6, 3.05], [0.2, 2.95], [0.45, 2.2], [0.45, 0], [-0.45, 0], [-0.45, 2.2], [-0.2, 2.95], [-0.2, 4.25]], [[-0.35, 5.45], [-0.35, 7.3], [0.02, 7.9], [0.02, 8.7], [0.48, 8.7], [0.48, 7.9], [0.85, 7.3], [0.85, 5.45]], ring(c02Arc(2.7, 5.4, 1.45, 0, 345, 23))],
    tiers: [{ poly: rect(-0.6, -0.1, 0.6, 1), h: 0.35 }, { poly: rect(1, 3.8, 4.4, 7), h: -0.4 }],
    ramps: [{ x0: -0.6, z0: 1, x1: 0.6, z1: 2.5, axis: 'z', h0: 0.35, h1: 0 }],
    drains: [{ x: 2.7, z: 5.4, r: 1.2, depth: 0.3, flat: 0.12 }],
    kicks: [{ x: 0.24, z: 3.85, r: 0.2, up: 3.4 }],
    tubes: [{ a: [0, 3.3], b: [0.24, 3.25], dir: 0, loop: 0.5, min: 1.6, keep: 0, add: 3.3 }, { a: [0.25, 8.35], b: [1.76, 6.2], dir: 186, keep: 0, add: 0.9 }] },
  /* 9. the mine shaft: a tube up through the mesa, or the long ramp round the side */
  { par: 3, sol: [[348,0.69,0],[12,0.67,0]], tee: [0, 0.5], cup: [-0.6, 7.3],
    shape: [[-1, 0], [2.6, 0], [2.6, 8], [-1, 8]],
    inner: [[[1, 1.3], [1, 4]]],
    ramps: [{ x0: 1, z0: 2, x1: 2.6, z1: 4, axis: 'z', h0: 0, h1: 0.4 }],
    tiers: [{ poly: rect(-1.1, 4, 2.7, 8.1), h: 0.4 }],
    tubes: [{ a: [-0.55, 3.55], b: [0.6, 4.9], dir: 0, keep: 0.6, add: 0.4 }],
    zones: [{ surf: 'sand', poly: rect(-1, 2.6, -0.1, 3.1) }],
    movers: [{ kind: 'slide', ax: 2.25, az: 5.6, bx: 0.95, bz: 5.6, r: 0.17, period: 3.8, phase: 0, rest: 0.35, look: 'scorpion' }],
    posts: [C2_CACTUS(-0.2, 6.6), C2_CACTUS(-0.85, 6.5), C2_CACTUS(0.15, 7.45), C2_ROCK(0.45, 2.5)] },
  /* 10. horseshoe bend: the whole canyon leans back toward the tee. Putt hard up the right side, the curved
     back board swings the ball round the big rock, and it trickles home down the left to a cup beside the tee */
  { par: 2, sol: [[2,0.96,0]], tee: [-0.6, 0.5], cup: [0.35, 1.2], aim0: 0,
    shape: [[-1.2, 0], [-1.2, 3], [-1.16, 3.31], [-1.04, 3.6], [-0.85, 3.85], [-0.6, 4.04], [-0.31, 4.16], [0, 4.2], [0.31, 4.16], [0.6, 4.04], [0.85, 3.85], [1.04, 3.6], [1.16, 3.31], [1.2, 3], [1.2, 0]],
    inner: [[[0, 0], [0, 2.55]]],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 4.3), h: 0, sz: 0.05 }],
    posts: [C2_ROCK(0, 3.0, 0.35)] },
  /* 11. the sidewinder: the whole slab leans right, to the dry wash, and a sandstone outcrop sits on the direct line. Take
     the high road round the left and let it curl back, or the tight gap along the wash, then in behind the fence */
  { par: 3, sol: [[18,0.8,0],[26,0.64,0]], tee: [0, 0.5], cup: [-0.25, 7.8], aim0: 10,
    shape: [[-0.7, 0], [0.7, 0], [2, 1.6], [2, 6.2], [0.2, 6.9], [0.2, 8.4], [-1.8, 8.4], [-1.8, 1.6]],
    tiers: [{ poly: rect(-1.9, -0.1, 2.1, 8.5), h: 0.1, sx: 0.05 }],
    inner: [[[0.2, 6.9], [-0.75, 6.9]], ring([[-0.75, 3.4], [0.2, 3.2], [0.45, 3.9], [-0.1, 4.5], [-0.75, 4.3]])],
    zones: [{ surf: 'sand', poly: rect(-1.8, 2.2, -1.25, 6.6) }],
    posts: [C2_CACTUS(1.2, 5.4), C2_CACTUS(-0.9, 7.55, 0.11)] },
  /* 12. long green: a twelve metre canyon floor that leans hard to the right, a long low ridge across the middle
     and the cup tucked up on the high side at the back */
  { par: 3, sol: [[18.5,0.87,0]], tee: [-0.6, 0.5], cup: [1.75, 11.3],
    shape: c02Road([[-0.4, 0, 2.2], [-0.8, 3, 3], [-0.5, 6.4, 3.4], [0.5, 9.6, 3.4], [1, 13, 2.6]], 6),
    tiers: [{ poly: rect(-2.5, -0.1, 2.6, 13.4), h: 0.06, sx: 0.025 }],
    bumps: [{ x: -1.1, z: 6.6, r: 1.5, h: 0.12 }, { x: 1.2, z: 6.2, r: 1.5, h: 0.11 }, { x: -1.0, z: 10.0, r: 1.2, h: -0.08 }],
    zones: [{ surf: 'sand', poly: [[-1.1, 10], [-0.4, 10], [-0.1, 12], [-0.9, 12]] }],
    posts: [C2_CACTUS(0.5, 3.4), C2_ROCK(-1.8, 4.0, 0.13)] },
  /* 13. ridge walk: a bare ridge over the canyon with a groove worn down the middle of it that steadies a straight putt, and a bank
     board on the far side that turns a firm one on to the walled green */
  { par: 3, sol: [[357,0.875,0],[-1.5,0.22,0]], tee: [0, 0.5], cup: [2.7, 6.9], aim0: 0,
    floors: [[[-0.7, 0], [0.7, 0], [0.7, 2.2], [0.5, 2.2], [0.5, 4.1], [1.4, 4.1], [1.4, 3.8], [3.2, 3.8], [3.2, 7.6], [1.4, 7.6], [1.4, 5.1], [-0.5, 5.1], [-0.5, 2.2], [-0.7, 2.2]]],
    walls: [[[-0.7, 2.2], [-0.7, 0], [0.7, 0], [0.7, 2.2]], [[-0.5, 4.1], [-0.5, 4.4], [0.2, 5.1], [1.4, 5.1], [1.4, 7.6], [3.2, 7.6], [3.2, 3.8], [1.4, 3.8], [1.4, 4.1], [0.55, 4.1]]],
    bumps: [2.3, 2.8, 3.3, 3.8].map(z => ({ x: 0, z, r: 0.45, h: -0.025 })),
    zones: [{ surf: 'sand', poly: rect(1.4, 5.6, 2, 6.2) }],
    posts: [C2_CACTUS(2.4, 5.9), C2_CACTUS(1.8, 7.0)] },
  /* 14. the canyon jump: a launch pad on the lip throws the ball across a real canyon. Hit it firm and it lands on the far
     mesa beside the cup; the rope bridge on the left is slow and safe */
  { par: 3, crazy: true, sol: [[6,0.845,0]], tee: [0, 0.5], cup: [-0.7, 7.1], aim0: 0,
    floors: [[[-0.8, 0], [1.7, 0], [1.7, 3.2], [-0.8, 3.2]], rect(1.1, 3.19, 1.6, 4.01), [[-1.3, 4], [1.7, 4], [1.7, 7], [0.9, 8], [-0.6, 8], [-1.3, 7.2]]],
    walls: [[[-0.42, 3.15], [-0.8, 3.15], [-0.8, 0], [1.7, 0], [1.7, 3.2]], [[0.42, 3.15], [1.05, 3.15]], [[1, 4.06], [-1.3, 4.06], [-1.3, 7.2], [-0.6, 8], [0.9, 8], [1.7, 7], [1.7, 4]], [[1, 4.06], [1, 5.4]]],
    kicks: [{ x: 0, z: 2.62, r: 0.26, up: 3.4 }],
    zones: [{ surf: 'sand', poly: rect(1, 4.7, 1.7, 5.4) }],
    bumps: [{ x: -0.7, z: 7.1, r: 0.6, h: -0.03 }],
    posts: [C2_CACTUS(0.5, 6.3), C2_ROCK(-0.95, 5.8, 0.13)] },
  /* 15. long green: the mesa top, a broad two-tier green. Over the swale, up the wide step to a back tier that
     leans left, past the ridge to a cup on the flat back shelf */
  { par: 2, sol: [[4,0.94,0]], tee: [0, 0.5], cup: [-1.0, 11.2],
    shape: [[-1.4, 0], [1.4, 0], [2.2, 3], [2.2, 12.5], [-2.2, 12.5], [-2.2, 3]],
    ramps: [{ x0: -2.3, z0: 5.5, x1: 2.3, z1: 6.5, axis: 'z', h0: 0.055, h1: 0.18 }],
    tiers: [{ poly: rect(-2.3, -0.1, 2.3, 5.5), h: 0, sz: 0.01 }, { poly: rect(-2.3, 6.5, 2.3, 12.6), h: 0.18, sx: 0.01 }],
    bumps: [{ x: -0.8, z: 3.4, r: 1.6, h: -0.1 }, { x: 1.0, z: 9.0, r: 1.3, h: 0.14 }],
    zones: [{ surf: 'sand', poly: rect(1.2, 11.6, 2.2, 12.5) }],
    posts: [C2_CACTUS(-1.7, 1.8), C2_CACTUS(1.9, 7.4)] },
  /* 16. the slot canyon: drop off the tee mesa, a tumbleweed in each leg, then up to the green */
  { par: 5, crazy: true, sol: [[354,0.96,1],[116,0.8,2],[132.75,0.98,0],[132,0.56,0.5]], tee: [0, 0.5], cup: [3.1, 9.2],
    shape: [[-0.5, 0], [0.5, 0], [0.5, 4.2], [3.6, 4.2], [3.6, 10], [2.7, 10], [2.7, 5.0], [-0.5, 5.0]],
    ramps: [{ x0: 3.0, z0: 6.6, x1: 3.6, z1: 7.6, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.6, -0.1, 0.6, 2.6), h: 0.35 }, { poly: rect(2.6, 7.6, 3.7, 10.1), h: 0.3 }],
    bumps: [{ x: 1.6, z: 4.6, r: 0.3, h: 0.1 }],
    zones: [{ surf: 'sand', poly: rect(-0.5, 4.4, 0.5, 5.0) }, { surf: 'sand', poly: rect(2.7, 4.2, 3.6, 4.7) }],
    movers: [{ kind: 'slide', ax: -0.18, az: 3.4, bx: 0.18, bz: 3.4, r: 0.13, period: 1.8, phase: 0, look: 'weed' }, { kind: 'slide', ax: 3.15, az: 5.4, bx: 3.15, bz: 6.3, r: 0.13, period: 3, phase: 0, rest: 0.35, look: 'armadillo' }],
    posts: [C2_CACTUS(1.2, 4.75), C2_CACTUS(3.35, 8.4)] },
  /* 17. the giant's stairs: three mesas, each a step higher than the last, with a launch pad at the foot of every step. One hop
     for each stroke, or find the pace that skips straight from pad to pad to the top */
  { par: 4, crazy: true, sol: [[318,1,0],[154.62,0.11,0]], tee: [0, 0.5], cup: [-0.6, 8.4], aim0: 0,
    floors: [rect(-1, 0, 1, 9.6)],
    walls: [[[-1, 0], [1, 0], [1, 3.14], [1, 3.26], [1, 5.94], [1, 6.06], [1, 9.6], [-1, 9.6], [-1, 6.06], [-1, 5.94], [-1, 3.26], [-1, 3.14], [-1, 0]]],
    tiers: [{ poly: rect(-1.1, 3.2, 1.1, 6), h: 0.3 }, { poly: rect(-1.1, 6, 1.1, 9.7), h: 0.6 }],
    kicks: [{ x: 0, z: 2.8, r: 0.24, up: 3.3 }, { x: 0.35, z: 5.6, r: 0.24, up: 3.3 }],
    zones: [{ surf: 'sand', poly: rect(0.2, 8.8, 1, 9.6) }],
    posts: [C2_CACTUS(-0.45, 4.6), C2_ROCK(-0.35, 7.4, 0.13)] },
  /* 18. the lost mine: the plank straight over the creek (or the dry ford round its left end), up the ore ramp
     onto the mesa and into the mine shaft between the two boulders, which drops the ball on the leaning
     green behind. Miss the shaft and it is the long way down the chute on the left, into the sand */
  { par: 3, crazy: true, sol: [[0,1,0],[14,0.4,0]], tee: [0, 0.5], cup: [0.7, 9.4], aim0: 0,
    shape: rect(-1.6, 0, 1.6, 10.2),
    inner: [[[-1.6, 6.6], [0.9, 6.6]]],
    ramps: [{ x0: -0.5, z0: 4.0, x1: 0.5, z1: 5.2, axis: 'z', h0: 0, h1: 0.3 }, { x0: 0.9, z0: 6.6, x1: 1.65, z1: 7.6, axis: 'z', h0: 0.3, h1: 0.01 }],
    tiers: [{ poly: rect(-1.7, -0.1, 1.7, 3.0), h: 0.06 }, { poly: rect(-1.7, 5.2, 1.7, 6.6), h: 0.3 }, { poly: rect(-1.7, 6.6, 1.7, 10.3), h: 0.05, sx: -0.03 }],
    tubes: [{ a: [0, 6.1], b: [-1.0, 7.1], dir: 0, keep: 0.2, add: 0.6 }],
    zones: [{ surf: 'water', poly: rect(-1.6, 1.9, -0.22, 2.9) }, { surf: 'water', poly: rect(0.22, 1.9, 0.95, 2.9) },
      { surf: 'fast', poly: rect(-0.22, 1.8, 0.22, 3.0) }, { surf: 'sand', poly: rect(0.9, 7.6, 1.6, 8.7) }],
    posts: [C2_ROCK(-0.42, 6.15, 0.13), C2_ROCK(0.42, 6.15, 0.13), C2_CACTUS(-1.15, 3.6), C2_CACTUS(-0.9, 9.5)] },
] });
