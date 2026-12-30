/* course 22, the canyon masterpiece: the world 2 desert at its most intricate. Stacked terraces, chained
   mine shafts, switchback ramps, a slot canyon, an oasis, twin dust devils, three-river floods and island
   hops, and a mine railway finale that rides itself into the cup.
   Each hole's `sol` is printed by `PUTTX_ONLY=22 node scripts/solve.cjs --hole 22-K`. */
const C22_CACTUS = (x, z, r = 0.09) => ({ x, z, r, top: 0.34, look: 'cactus' });
const C22_ROCK = (x, z, r = 0.14) => ({ x, z, r, top: 0.2, look: 'rock' });
const C22_BUMPER = (x, z, r = 0.16) => ({ x, z, r, e: 1.5, top: 0.24, look: 'bumper' });
const C22_DEVIL = (cx, cz, s, k) => [
  { push: [k, 0], poly: [[cx - s, cz + s], [cx + s, cz + s], [cx, cz]] }, { push: [0, -k], poly: [[cx + s, cz + s], [cx + s, cz - s], [cx, cz]] },
  { push: [-k, 0], poly: [[cx + s, cz - s], [cx - s, cz - s], [cx, cz]] }, { push: [0, k], poly: [[cx - s, cz - s], [cx - s, cz + s], [cx, cz]] }];
/* points along a circle from bearing a0 to a1 (degrees, 0 is +z and 90 is +x) */
const c22Arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [Math.round((cx + dsin(a) * r) * 1000) / 1000, Math.round((cz + dcos(a) * r) * 1000) / 1000]; });
/* the oasis moat of hole 2, from bearing a0 to a1 round the island */
const c22Moat = (a0, a1) => ({ surf: 'water', poly: [...c22Arc(0, 4.4, 1.25, a0, a1, 8), ...c22Arc(0, 4.4, 0.6, a1, a0, 8)] });
/* a lane w wide along a centre line, with mitred corners: its closed outline (hole 15) */
function c22Lane(pts, w) {
  const u = pts.slice(1).map((p, i) => { const dx = p[0] - pts[i][0], dz = p[1] - pts[i][1], n = Math.sqrt(dx * dx + dz * dz); return [dx / n, dz / n]; });
  const side = s => pts.map((p, i) => {
    const a = u[Math.max(0, i - 1)], b = u[Math.min(u.length - 1, i)], nx = -(a[1] + b[1]), nz = a[0] + b[0], k = s * w / 2 / (nz * b[0] - nx * b[1]);
    return [Math.round((p[0] + nx * k) * 1000) / 1000, Math.round((p[1] + nz * k) * 1000) / 1000];
  });
  return [...side(-1), ...side(1).reverse()];
}
/* the rattler's coil (hole 17): a rail that winds in 0.68 m a turn, from bearing a0 to a1 */
const c22Coil = (a0, a1) => Array.from({ length: (a1 - a0) / 10 + 1 }, (_, i) => { const d = a0 + i * 10; return c22Arc(0, 5.2, 2.25 - 0.68 * (d - 270) / 360, d, d, 1)[0]; });
registerWorld(22, { holes: [
  /* 1. the narrow ramp straight up, or the wide one on the right; the cup hides behind a rock spur */
  { par: 2, sol: [[23.75,0.99,0]], tee: [0, 0.5], cup: [0.5, 5.4], shape: rect(-1, 0, 1, 6),
    inner: [[[1, 4.6], [0, 4.6]]],
    ramps: [{ x0: -0.3, z0: 2.4, x1: 0.3, z1: 3.4, axis: 'z', h0: 0, h1: 0.25 }, { x0: -1.1, z0: 2.4, x1: -0.6, z1: 3.4, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.1, 3.4, 1.1, 6.1), h: 0.25 }],
    posts: [C22_CACTUS(-0.45, 4.5), C22_ROCK(0.6, 1.5)] },
  /* 2. the oasis: the cup is on an island. A narrow causeway crosses the moat on the left and a broad one at the back; the
     cactus and the water shut the front, so work round the shore first. Miss the island and it is a wet ball */
  { par: 3, sol: [[330,0.88,0],[88,0.56,0]], tee: [0, 0.5], cup: [0, 4.4], aim0: 25,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 2.1], [1.4, 2.6], [2.1, 3.5], [2.1, 5.3], [1.4, 6.3], [0.6, 6.8], [-0.6, 6.8], [-1.4, 6.3], [-2.1, 5.3], [-2.1, 3.5], [-1.4, 2.6], [-0.6, 2.1]],
    tiers: [{ poly: c22Arc(0, 4.4, 1.25, 0, 345, 23), h: 0 }],
    zones: [c22Moat(-150, -20), c22Moat(20, 80), c22Moat(100, 210),
      { surf: 'sand', poly: [[-1.4, 2.6], [-2.1, 3.5], [-2.1, 3.9], [-1.3, 3.9], [-1.1, 3.1]] }],
    posts: [C22_CACTUS(0, 2.75, 0.11)] },
  /* 3. over the dunes, then left up the long ramp to the shelf green */
  { par: 3, sol: [[28,0.8,0],[42,0.84,0],[42,0.96,0]], tee: [0, 0.5], cup: [2.6, 6.6], aim0: 20,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 4.2], [3.2, 4.2], [3.2, 7.4], [-0.7, 7.4]],
    inner: [[[-0.7, 6.0], [0.0, 6.0]]],
    ramps: [{ x0: 0.7, z0: 4.1, x1: 1.7, z1: 7.5, axis: 'x', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(1.7, 4.1, 3.3, 7.5), h: 0.3 }],
    bumps: [{ x: -0.2, z: 2.0, r: 0.5, h: 0.25 }, { x: 0.3, z: 3.4, r: 0.45, h: 0.22 }, { x: -0.1, z: 5.2, r: 0.4, h: 0.18 }],
    zones: [{ surf: 'sand', poly: rect(-0.7, 6.4, -0.1, 7.4) }],
    posts: [C22_CACTUS(2.3, 5.2), C22_ROCK(2.9, 7.05, 0.12)] },
  /* 4. long green: the snake. Thirteen metres of canyon floor that kinks left then right, leaning left all the
     way, a ridge on the inside of the first bend and a swale short of the cup */
  { par: 3, sol: [[0.75,0.86,0]], tee: [0, 0.5], cup: [-0.6, 11.8], aim0: 10,
    shape: [[-1.2, 0], [1.2, 0], [1.2, 4], [2.8, 6.5], [2.8, 9], [0.6, 13], [-1.8, 13], [-1.8, 10], [-0.2, 7.5], [-1.2, 4]],
    tiers: [{ poly: rect(-1.9, -0.1, 2.9, 13.1), h: 0.1, sz: 0.01, sx: -0.012 }],
    bumps: [{ x: 1.6, z: 8.0, r: 1.4, h: 0.14 }, { x: -0.5, z: 3.0, r: 1.2, h: -0.07 }, { x: -0.3, z: 10.3, r: 1.0, h: -0.06 }],
    zones: [{ surf: 'sand', poly: rect(0.0, 12.4, 0.9, 13) }],
    posts: [C22_CACTUS(1.0, 1.4), C22_ROCK(-1.4, 12.5, 0.12)] },
  /* 5. three decks down: drop through the left gap, cross the middle deck past the tumbleweed, drop through
     the right gap; or dive into the shaft on the top deck */
  { par: 3, sol: [[228,0.92,0],[52.25,0.94,2]], tee: [0, 0.5], cup: [0, 8.2], shape: rect(-1.5, 0, 1.5, 9),
    inner: [[[-1.5, 3], [0.6, 3]], [[-0.6, 6], [1.5, 6]]],
    tiers: [{ poly: rect(-1.6, -0.1, 1.6, 3), h: 0.42 }, { poly: rect(-1.6, 3, 1.6, 6), h: 0.22 }, { poly: rect(-1.6, 6, 1.6, 9.1), h: 0.02 }],
    tubes: [{ a: [-0.9, 2.3], b: [0.9, 6.6], dir: 0, keep: 0.5, add: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(-1.5, 8.4, -0.7, 9) }],
    movers: [{ kind: 'orbit', x: 0, z: 4.5, rx: 0.8, rz: 0.6, r: 0.15, w: 1.6, phase: 0, look: 'devil' }],
    posts: [C22_CACTUS(0.5, 7.6), C22_CACTUS(-0.4, 7.4), C22_ROCK(0.9, 1.4)] },
  /* 6. the corral jump: charge the ramp and the ball flies off its lip, over the fence and into the round corral
     where the cup is. Too timid and it drops short, too wild and it sails clean over into the sand behind */
  { par: 2, sol: [[4,0.96,0]], tee: [0, 0.5], cup: [-0.22, 4.95],
    floors: [rect(-0.7, 0, 0.7, 4.0), rect(-1.4, 4.0, 1.4, 6.5)],
    walls: [[[-0.7, 4.0], [-0.7, 0], [0.7, 0], [0.7, 4.0]], [[-0.7, 4.0], [-1.4, 4.0], [-1.4, 6.5], [1.4, 6.5], [1.4, 4.0], [0.7, 4.0]],
      [[0.43, 5.05], [0.35, 5.15], [0.25, 5.23], [0.13, 5.28], [0, 5.3], [-0.13, 5.28], [-0.25, 5.23], [-0.35, 5.15], [-0.43, 5.05], [-0.48, 4.93], [-0.5, 4.8], [-0.48, 4.67], [-0.43, 4.55], [-0.35, 4.45], [-0.25, 4.37], [-0.13, 4.32], [-0, 4.3], [0.13, 4.32], [0.25, 4.37], [0.35, 4.45], [0.43, 4.55]]],
    ramps: [{ x0: -0.7, z0: 2.8, x1: 0.7, z1: 4.0, axis: 'z', h0: 0, h1: 0.2 }],
    zones: [{ surf: 'sand', poly: rect(-0.9, 5.7, 0.9, 6.5) }],
    posts: [C22_CACTUS(-1.1, 4.4), C22_ROCK(1.1, 6.1, 0.13)] },
  /* 7. the kicker over the flood or the plank, past the windmill, up to the mesa */
  { par: 3, sol: [[24,0.98,0]], tee: [0, 0.5], cup: [-0.6, 8.4], shape: rect(-1.4, 0, 1.4, 9),
    ramps: [{ x0: -0.4, z0: 2.2, x1: 0.4, z1: 3.0, axis: 'z', h0: 0, h1: 0.22 }, { x0: -1.5, z0: 6.5, x1: 1.5, z1: 7.3, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.5, 7.3, 1.5, 9.1), h: 0.25 }],
    zones: [{ surf: 'fast', poly: rect(-0.4, 2.2, 0.4, 3.0) }, { surf: 'water', poly: rect(-1.4, 3.1, 0.9, 3.9) }, { surf: 'fast', poly: rect(0.9, 3.0, 1.4, 4.0) },
      { surf: 'sand', poly: rect(0.5, 8.6, 1.4, 9) }],
    movers: [{ kind: 'swing', x: 0, z: 5.2, len: 0.55, ang: 180, amp: 65, period: 3, phase: 0, look: 'corral' }],
    posts: [C22_CACTUS(0.3, 8.3), C22_CACTUS(-1.0, 1.6)] },
  /* 8. canyon pinball: plunge the ball up the lane on the right and round the top arch, and it drops onto the
     tilted table, pings off the three bumpers and runs down between the flipper boards to the cup in the drain */
  { par: 2, sol: [[8,0.56,0]], tee: [-1.45, 0.5], cup: [0.175, 0.7], aim0: 0,
    shape: [[-1.75, 0], [-1.75, 3.9], [-1.71, 4.18], [-1.6, 4.45], [-1.43, 4.68], [-1.2, 4.85], [-0.93, 4.96], [-0.65, 5], [0.5, 5], [0.76, 4.97], [1, 4.87], [1.21, 4.71], [1.37, 4.5], [1.47, 4.26], [1.5, 4], [1.5, 2.9], [0.6, 2], [1.05, 0], [-0.7, 0], [-0.25, 2], [-0.7, 2.45], [-1.15, 2.9], [-1.15, 0]],
    inner: [[[-1.15, 2.9], [-1.15, 3.9]]],
    tiers: [{ poly: rect(-1.8, -0.1, -1.15, 5.1), h: 0.44 }, { poly: [[-1.15, 2.9], [-1.15, 5.1], [1.6, 5.1], [1.6, 2.9], [0.6, 2.0], [-0.25, 2.0]], h: -0.35, sz: 0.15 },
      { poly: rect(-0.8, -0.1, 1.15, 2.0), h: -0.11 }],
    posts: [C22_BUMPER(-0.2, 4.0), C22_BUMPER(0.75, 4.0), C22_BUMPER(0.28, 3.3)] },
  /* 9. the switchbacks: tip the ball off the top deck and it runs the three rails down the cliff face, left,
     right, left, and out onto the green. Or send it down the open gutter on the right, past two rails, twice as fast */
  { par: 2, crazy: true, sol: [[66,0.84,0]], tee: [0.3, 0.5], cup: [0, 8.3], aim0: 0,
    shape: [[-1.5, 0], [1.5, 0], [1.5, 3.1], [1.5, 4.7], [1.5, 9.4], [-1.5, 9.4], [-1.5, 4.7], [-1.5, 3.1]],
    inner: [[[-0.8, 2.5], [0.7, 3.25]], [[1.5, 3.5], [-0.7, 4.6]], [[-1.5, 4.9], [0.7, 6.0]]],
    tiers: [{ poly: rect(-1.6, -0.1, 1.6, 1.5), h: 0.96 }, { poly: rect(-1.6, 1.5, 1.6, 6.3), h: 1.26, sz: -0.2 }, { poly: rect(-1.6, 6.3, 1.6, 9.5), h: 0 }],
    zones: [{ surf: 'fast', poly: rect(-1.5, 1.5, 1.5, 6.3) }, { surf: 'sand', poly: rect(-1.5, 8.5, -0.6, 9.4) }, { surf: 'sand', poly: rect(0.6, 8.5, 1.5, 9.4) }],
    posts: [C22_CACTUS(1.1, 0.5), C22_CACTUS(-1.1, 7.0)] },
  /* 10. long green: the three shelves. Up a broad step to a middle shelf with a big low dune, then a step back
     down to the cup shelf: the putt has to climb, crest and die */
  { par: 3, sol: [[0,0.99,0]], tee: [0, 0.5], cup: [1.3, 10.8],
    shape: [[-1.4, 0], [1.4, 0], [2.4, 3], [2.4, 12], [-2.4, 12], [-2.4, 3]],
    ramps: [{ x0: -2.5, z0: 4, x1: 2.5, z1: 5, axis: 'z', h0: 0.06, h1: 0.2 }, { x0: -2.5, z0: 8, x1: 2.5, z1: 9, axis: 'z', h0: 0.2, h1: 0.1 }],
    tiers: [{ poly: rect(-2.5, -0.1, 2.5, 4), h: 0, sz: 0.015 }, { poly: rect(-2.5, 5, 2.5, 8), h: 0.2 }, { poly: rect(-2.5, 9, 2.5, 12.1), h: 0.1, sx: -0.008 }],
    bumps: [{ x: -1.0, z: 6.5, r: 1.5, h: 0.15 }, { x: 1.2, z: 2.5, r: 1.3, h: -0.08 }],
    zones: [{ surf: 'sand', poly: rect(-2.4, 11.2, -1.2, 12) }],
    posts: [C22_CACTUS(2.0, 6.4), C22_ROCK(-2.0, 3.2, 0.12)] },
  /* 11. three rivers: the plank, the island shaft or kicker, the far plank, then the green */
  { par: 4, sol: [[210,0.84,1.5],[76,0.4,0]], tee: [0, 0.5], cup: [-0.6, 10.2], shape: rect(-1.6, 0, 1.6, 11),
    ramps: [{ x0: -0.35, z0: 1.7, x1: 0.35, z1: 2.5, axis: 'z', h0: 0, h1: 0.2 }, { x0: -0.3, z0: 4.7, x1: 0.3, z1: 5.5, axis: 'z', h0: 0, h1: 0.2 }],
    tubes: [{ a: [1.0, 5.0], b: [1.0, 6.9], dir: 0, keep: 0.5, add: 0.3 }],
    zones: [{ surf: 'fast', poly: rect(-0.35, 1.7, 0.35, 2.5) }, { surf: 'fast', poly: rect(-0.3, 4.7, 0.3, 5.5) },
      { surf: 'water', poly: rect(-1.1, 2.6, 1.6, 3.3) }, { surf: 'fast', poly: rect(-1.6, 2.5, -1.1, 3.4) },
      { surf: 'water', poly: rect(-1.6, 5.6, 1.6, 6.3) }, { surf: 'water', poly: rect(-1.6, 8.4, 1.1, 9.0) }, { surf: 'fast', poly: rect(1.1, 8.3, 1.6, 9.1) }],
    movers: [{ kind: 'orbit', x: -0.2, z: 4.2, rx: 0.8, rz: 0.35, r: 0.15, w: 1.7, phase: 0, look: 'devil' }, { kind: 'slide', ax: -1.1, az: 7.6, bx: 0.4, bz: 7.6, r: 0.15, period: 3.2, phase: 1, rest: 0.35, look: 'scorpion' }],
    posts: [C22_CACTUS(0.9, 1.4), C22_CACTUS(0.3, 10.0), C22_ROCK(-1.2, 4.9, 0.12)] },
  /* 12. twin dust devils spinning opposite ways down the canyon, then up the ramp to the mesa */
  { par: 4, crazy: true, sol: [[340,0.9,0],[10,0.44,0]], tee: [0, 0.5], cup: [0.6, 9.1], shape: rect(-1.4, 0, 1.4, 10),
    ramps: [{ x0: -1.5, z0: 7, x1: 0.2, z1: 7.8, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.5, 7.8, 1.5, 10.1), h: 0.25 }],
    zones: [...C22_DEVIL(0, 3.0, 0.85, 1.6), ...C22_DEVIL(0, 5.4, 0.85, -1.6), { surf: 'sand', poly: rect(0.5, 6.6, 1.4, 7.4) }],
    posts: [C22_CACTUS(1.1, 1.6), C22_CACTUS(-1.1, 1.6), C22_CACTUS(-0.2, 9.3), C22_ROCK(1.05, 9.6, 0.12)] },
  /* 13. island hop: kick over the first gap, kick over the second, then the shaft or a long carry to the green */
  { par: 4, crazy: true, sol: [[2,0.92,0.5],[265,0.91,0.5]], tee: [0, 0.5], cup: [0.5, 11.6],
    floors: [rect(-0.7, 0, 0.7, 3.0), rect(-1.0, 3.6, 1.0, 6.0), rect(-1.0, 6.6, 1.0, 9.0), rect(-1.2, 9.6, 1.4, 12.4)],
    walls: [[[-0.7, 3.0], [-0.7, 0], [0.7, 0], [0.7, 3.0]], [[-1.0, 3.6], [-1.0, 6.0]], [[1.0, 3.6], [1.0, 6.0]], [[-1.0, 6.6], [-1.0, 9.0]], [[1.0, 6.6], [1.0, 9.0]],
      [[-1.2, 9.6], [-1.2, 12.4], [1.4, 12.4], [1.4, 9.6]]],
    ramps: [{ x0: -0.35, z0: 2.2, x1: 0.35, z1: 3.0, axis: 'z', h0: 0, h1: 0.2 }, { x0: -0.3, z0: 5.2, x1: 0.3, z1: 6.0, axis: 'z', h0: 0, h1: 0.2 },
      { x0: 0.2, z0: 8.2, x1: 0.8, z1: 9.0, axis: 'z', h0: 0, h1: 0.2 }],
    tubes: [{ a: [-0.5, 8.4], b: [-0.5, 10.4], dir: 15, keep: 0.5, add: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(-1.2, 11.8, -0.3, 12.4) }],
    movers: [{ kind: 'slide', ax: -0.6, az: 4.6, bx: 0.6, bz: 4.6, r: 0.12, period: 2.2, phase: 0, look: 'weed' }],
    posts: [C22_CACTUS(-0.2, 11.2), C22_CACTUS(1.1, 10.8)] },
  /* 14. the fort: up the drawbridge and through the gate between the two towers into the courtyard, then round
     the keep wall to the cup. Slip off the bridge into the dry moat and it is the postern ramp, far left */
  { par: 3, sol: [[0,0.92,0],[90,0.68,0]], tee: [0, 0.5], cup: [-0.85, 7.6], aim0: 0,
    shape: rect(-1.5, 0, 1.5, 8.6),
    inner: [[[-1.5, 4.6], [-0.3, 4.6]], [[0.3, 4.6], [0.95, 4.6]], [[-1.5, 6.5], [-0.1, 6.5]]],
    ramps: [{ x0: -0.3, z0: 3.2, x1: 0.3, z1: 4.6, axis: 'z', h0: 0, h1: 0.3 }, { x0: 0.95, z0: 3.4, x1: 1.55, z1: 4.6, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-1.6, 4.6, 1.6, 8.7), h: 0.3 }],
    zones: [{ surf: 'sand', poly: rect(-1.5, 3.4, -0.3, 4.6) }, { surf: 'sand', poly: rect(0.3, 3.4, 0.95, 4.6) }, { surf: 'sand', poly: rect(0.7, 7.9, 1.5, 8.6) }],
    posts: [{ x: -0.62, z: 4.95, r: 0.17, top: 0.55 }, { x: 0.62, z: 4.95, r: 0.17, top: 0.55 }, C22_CACTUS(-1.1, 2.2), C22_CACTUS(1.1, 2.6), C22_ROCK(0.75, 6.6, 0.14)] },
  /* 15. lightning canyon (4 parts). A slot canyon zigzags down four steps: bank a firm putt off the elbow or lay up at each bend.
     A tumbleweed rolls across the long leg, and a flash flood cuts the last one, with a ford on the left */
  { par: 5, sol: [[328,0.96,0],[282,1,0.5],[40,0.4,0]], crazy: true, tee: [0, 0.5], cup: [0.95, 9.5], aim0: 0, shape: c22Lane([[0, 0], [0, 2], [1.4, 3.4], [-0.9, 5.7], [1, 7.6], [1, 10.1]], 0.84),
    tiers: [{ poly: rect(-3, -0.1, 3, 3.4), h: 0.36 }, { poly: rect(-3, 3.4, 3, 5.7), h: 0.24 }, { poly: rect(-3, 5.7, 3, 7.6), h: 0.12 }],
    zones: [{ surf: 'sand', poly: [[1.05, 3.4], [2.1, 3.4], [2.1, 4], [1.6, 4]] }, { surf: 'water', poly: rect(0.5, 8.2, 1.02, 8.65) }, { surf: 'fast', poly: rect(1.02, 8.1, 1.42, 8.75) }],
    movers: [{ kind: 'pop', x: 0.25, z: 4.55, r: 0.13, period: 2.8, phase: 0, look: 'rattler' }],
    posts: [C22_CACTUS(0.05, 6.65)] },
  /* 16. long green: the dogleg. Up the long lane and round the corner to the left, a ridge on the corner and the
     whole green leaning back toward the tee; the lag has to turn the corner off the far wall or die at it */
  { par: 3, sol: [[336,1,0],[16,0.7,0],[18,0.6,0]], tee: [0.2, 0.5], cup: [4.9, 9.0], aim0: 0,
    shape: [[-1.0, 0], [1.4, 0], [1.4, 7.5], [6.0, 7.5], [6.0, 10.5], [-1.0, 10.5]],
    tiers: [{ poly: rect(-1.1, -0.1, 6.1, 10.6), h: 0.1, sz: 0.01, sx: 0.006 }],
    bumps: [{ x: 0.2, z: 9.0, r: 1.2, h: 0.12 }, { x: 0.2, z: 4.0, r: 1.3, h: -0.07 }, { x: 3.2, z: 9.6, r: 1.0, h: 0.07 }],
    zones: [{ surf: 'sand', poly: rect(5.2, 9.8, 6.0, 10.5) }],
    posts: [C22_CACTUS(-0.6, 6.0), C22_CACTUS(2.4, 7.9)] },
  /* 17. the coiled rattler: hug the outside rail and a firm putt rides the coil round and round to the cup at its heart.
     Or lay up on the pad, charge the kicker and jump the snake */
  { par: 3, sol: [[356,1,0],[210,1,0],[0,0.24,0]], crazy: true, tee: [-1.91, 0.5], cup: [0, 5.2], aim0: 0,
    floors: [[...c22Coil(270, 630)], rect(-2.25, 0, 0.6, 3.6), rect(-2.25, 3.5, -1.57, 5.25)],
    walls: [[[0.6, 3.36], [0.6, 0], [-2.25, 0], ...c22Coil(270, 990)], [[-1.57, 1.5], [-1.57, 5.2]]],
    ramps: [{ x0: -0.35, z0: 1.7, x1: 0.35, z1: 2.8, axis: 'z', h0: 0, h1: 0.28 }],
    zones: [{ surf: 'fast', poly: rect(-0.35, 1.7, 0.35, 2.8) }],
    bumps: [{ x: 0, z: 5.2, r: 0.55, h: -0.06 }],
    posts: [C22_ROCK(-0.42, 5.55, 0.12)] },
  /* 18. the canyon express: off the summit deck down the fast chute, two corner boards, down the rail into the
     first shaft, along the ice flume into the second shaft, spat into the first coin-funnel drain that spins
     it down into a third shaft at its heart, which fires it into the second drain to spiral round into the cup.
     A firm straight putt rides it all the way. */
  { par: 4, auto: true, crazy: true, sol: [[0, 0.85, 0]], tee: [0, 0.5], cup: [1.3, 6.35], aim0: 0,
    shape: [[0.4, 0], [-0.4, 0], [-0.4, 3.5], [-3.4, 3.5], [-3.4, 9.4], [2.6, 9.4], [2.6, 4.3], [0.4, 4.3], [0.4, 3.5], [0.4, 3.0]],
    inner: [[[0.4, 3.5], [-0.4, 4.3]], [[-2.6, 3.5], [-3.4, 4.3]], [[0.4, 4.3], [-2.6, 4.3], [-2.6, 8.4]], [[-3.4, 8.4], [2.6, 8.4]],
      [[-2.6, 7.4], [-2.8, 7.85]], [[-3.4, 7.4], [-3.2, 7.85]], [[1.7, 8.4], [2.15, 8.7]], [[1.7, 9.4], [2.15, 9.1]]],
    ramps: [{ x0: -0.5, z0: 2, x1: 0.5, z1: 3.3, axis: 'z', h0: 1.0, h1: 0.8 }, { x0: -2.6, z0: 3.4, x1: -0.4, z1: 4.4, axis: 'x', h0: 0.42, h1: 0.74 },
      { x0: -3.5, z0: 4.4, x1: -2.5, z1: 7.75, axis: 'z', h0: 0.39, h1: 0.06 }],
    tiers: [{ poly: rect(-2.6, 4.1, 2.7, 8.4), h: 0.35 }, { poly: rect(-0.5, -0.1, 0.5, 2), h: 1.0 }, { poly: rect(-0.5, 3.3, 0.5, 4.4), h: 0.76, sx: 0.05 },
      { poly: rect(-3.5, 3.4, -2.5, 4.4), h: 0.654, sz: -0.06 }, { poly: rect(-3.5, 7.75, -2.5, 8.4), h: 0.06 },
      { poly: rect(-3.5, 8.4, 2.7, 9.5), h: 0.3 }],
    drains: [{ x: -1.25, z: 6.35, r: 1.1, depth: 0.28, flat: 0.16 }, { x: 1.3, z: 6.35, r: 1.1, depth: 0.28 }],
    tubes: [{ a: [-3.0, 8.0], b: [-2.9, 8.9], dir: 90, keep: 0.3, add: 1.4 }, { a: [2.3, 8.9], b: [-0.7, 7.4], dir: 250, keep: 0, add: 0.7 },
      { a: [-1.25, 6.35], b: [0.75, 5.3], dir: 70, keep: 0, add: 1.0 }],
    zones: [{ surf: 'fast', poly: rect(-0.4, 2, 0.4, 3.3) }, { surf: 'ice', poly: rect(-3.4, 8.4, 2.6, 9.4) }],
    posts: [C22_CACTUS(-2.25, 4.65), C22_ROCK(2.2, 8.0, 0.13)] },
] });
