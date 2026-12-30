/* world 8, course 18: the hydroponics ring. Same low gravity and grippy felt as course 8, but
   every hole has more going on: decks stepping down, tube shortcuts beside ramp jumps, asteroid
   bridges into tubes, switchback climbs and airlocks guarding the gaps.
   Wrapped in a block so its helpers stay out of the other courses' way. */
{
  const ALIEN = (x, z, e = 1.25) => ({ x, z, r: 0.14, e, top: 0.3, look: 'alien' });
  /* a raised deck: the tier reaches past the floor so walls on its edge stand on one height */
  const DECK = (x0, z0, x1, z1, h, pad = 0.12) => ({ poly: rect(x0 - pad, z0 - pad, x1 + pad, z1 + pad), h });
  /* walls round a rectangle, leaving the named sides open: s (z0), e (x1), n (z1), w (x0) */
  const box = (x0, z0, x1, z1, open = '') => {
    const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], k = 'senw', out = [];
    const i0 = [0, 1, 2, 3].find(i => open.includes(k[(i + 3) % 4]));
    if (i0 === undefined) return [ring(c)];
    let cur = null;
    for (let j = 0; j < 4; j++) {
      const i = (i0 + j) % 4;
      if (open.includes(k[i])) { cur = null; continue; }
      if (!cur) { cur = [c[i]]; out.push(cur); }
      cur.push(c[(i + 1) % 4]);
    }
    return out;
  };
  /* an arc of wall points round (cx, cz), radius R, from heading a0 to a1 degrees (0 is +z, 90 is +x), n segments */
  const ARC = (cx, cz, R, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + R * dsin(a), cz + R * dcos(a)]; });
  registerWorld(18, { g: 0.427, feltMu: 0.19, holes: [
    /* 1. the lander: leap off the ramp and set down on the seed bed; or roll out across the lower floor and
       come at it up the ramp round the back */
    { par: 2, sol: [[0,0.7,0],[169,0.4,0]], tee: [0, 0.5], cup: [0.38, 5.15], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0], [0.6, 1.8], [1.9, 1.8], [1.9, 7.4], [-1.9, 7.4], [-1.9, 1.8], [-0.6, 1.8]],
      ramps: [{ x0: -0.35, z0: 2.0, x1: 0.35, z1: 2.9, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.45, z0: 5.8, x1: 0.45, z1: 6.6, axis: 'z', h0: 0.2, h1: 0 }],
      tiers: [{ poly: rect(-0.75, 4.0, 0.75, 5.8), h: 0.2 }] },
    /* 2. crater steps: three drops, deck to deck, each one turning */
    { par: 3, sol: [[322.75,0.94,0]], tee: [0, 0.5], cup: [1.5, 6.6],
      floors: [rect(-0.6, 0, 0.6, 2.2), rect(-1.4, 2.2, 1.2, 4.4), rect(1.2, 1.6, 3.4, 5), rect(0.4, 5, 3.4, 7.4)],
      walls: [[[-0.6, 2.2], [-0.6, 0], [0.6, 0], [0.6, 2.2]], [[-0.8, 2.2], [-1.4, 2.2], [-1.4, 4.4], [1.1, 4.4]],
        [[1.2, 2.1], [1.2, 1.6], [3.4, 1.6], [3.4, 7.4], [0.4, 7.4], [0.4, 5], [1.3, 5]]],
      tiers: [{ poly: rect(1.2, 1.48, 3.52, 5), h: 0.2 }, { poly: rect(-0.72, -0.12, 0.72, 2.2), h: 0.6 },
        { poly: [[-1.52, 2.08], [-0.72, 2.08], [-0.72, 2.2], [1.2, 2.2], [1.2, 4.52], [-1.52, 4.52]], h: 0.4 }],
      bumps: [{ x: -0.5, z: 3.4, r: 0.45, h: -0.14 }, { x: 2.5, z: 4.2, r: 0.45, h: -0.14 }, { x: 2.4, z: 6.3, r: 0.45, h: -0.16 }],
      posts: [ALIEN(1.15, 5.85)] },
    /* 3. teleporter fork: jump the gap and drop off the side deck, or thread the tube to the green */
    { par: 3, sol: [[327.5,0.93,0]], tee: [0.3, 0.5], cup: [2.1, 6.2], aim0: -15,
      floors: [rect(-1, 0, 1, 2.6), rect(-1.6, 3.4, 0.6, 5.6), rect(0.6, 3.8, 3, 7)],
      walls: [[[-1, 2.6], [-1, 0], [1, 0], [1, 2.6], [0, 2.6], [0, 1.8]], [[0.6, 3.8], [0.6, 3.4], [-1.6, 3.4], [-1.6, 5.6], [0.6, 5.6]],
        [[0.6, 5.6], [0.6, 7], [3, 7], [3, 3.8], [0.6, 3.8]]],
      tiers: [DECK(-1.6, 3.4, 0.6, 5.6, 0.12, 0)],
      ramps: [{ x0: -1, z0: 1.8, x1: 0, z1: 2.6, axis: 'z', h0: 0, h1: 0.24 }],
      bumps: [{ x: 1.5, z: 5.2, r: 0.45, h: -0.16 }],
      posts: [ALIEN(1.4, 6.3), ALIEN(2.55, 5.5)],
      tubes: [{ a: [0.55, 2.15], b: [2.55, 4.2], dir: 270 }] },
    /* 4. the lazy river: the irrigation channel carries everything round the island planter. Leap the lip
       onto the island and past the sprinkler, or ride the current round and turn in at the back door */
    { par: 3, sol: [[0,0.6,0],[32.75,0.53,0]], tee: [0.2, 0.5], cup: [0.35, 5.9], aim0: 0,
      floors: [[[-0.6, 0], [1.0, 0], [1.0, 1.6], [2.0, 2.6], [2.0, 6.8], [1.2, 7.6], [-1.2, 7.6], [-2.0, 6.8], [-2.0, 2.6], [-0.6, 1.6]]],
      walls: [ring([[-0.6, 0], [1.0, 0], [1.0, 1.6], [2.0, 2.6], [2.0, 6.8], [1.2, 7.6], [-1.2, 7.6], [-2.0, 6.8], [-2.0, 2.6], [-0.6, 1.6]]),
        [[-0.3, 6.5], [-0.6, 6.5], [-0.9, 6.2], [-0.9, 3.7], [0.9, 3.7], [0.9, 6.2], [0.6, 6.5], [0.3, 6.5]]],
      ramps: [{ x0: -0.25, z0: 2.2, x1: 0.25, z1: 3.0, axis: 'z', h0: 0, h1: 0.24 }],
      zones: [{ push: [0, 0.9], poly: rect(0.9, 3.0, 2.0, 6.4) }, { push: [-0.9, 0], poly: rect(-1.0, 6.5, 1.4, 7.6) }, { push: [0, -0.9], poly: rect(-2.0, 3.6, -0.9, 6.5) }],
      posts: [ALIEN(-0.45, 5.75)],
      movers: [{ kind: 'swing', x: 0, z: 4.75, len: 0.35, ang: 180, amp: 70, period: 2.6, phase: 0.3, look: 'robotarm' }] },
    /* 5. the long garden: a long green bending left past a broad ridge, falling away to a hollow by the cup */
    { par: 2, sol: [[354,0.92,0]], tee: [0, 0.5], cup: [-4, 10], aim0: -10,
      shape: [[-1.4, 0], [1.4, 0], [1.8, 4], [1.2, 8], [-0.6, 10.8], [-3, 11.6], [-5, 10.8], [-5.2, 9], [-3.4, 8.2], [-1.6, 6.4], [-1.8, 3]],
      tiers: [{ poly: rect(-6, -1, 2.5, 12.5), h: 0, sx: 0.02, sz: -0.015 }],
      bumps: [{ x: -0.2, z: 6.5, r: 1.5, h: 0.14 }, { x: -2.6, z: 9.6, r: 1, h: -0.1 }, { x: 0.4, z: 2.8, r: 1.2, h: 0.08 }] },
    /* 6. airlock double jump: launch, slip the door, launch off the side ramp, or tube across */
    { par: 4, sol: [[8,0.84,1],[0,0.88,0]], tee: [0, 0.5], cup: [-2.8, 7.4],
      floors: [rect(-0.6, 0, 0.6, 3), rect(-1, 3.8, 1, 7.2), rect(-3.6, 5.4, -1.6, 8.4)],
      walls: [...box(-0.6, 0, 0.6, 3, 'n'), [[-1, 5.9], [-1, 3.8], [1, 3.8], [1, 7.2], [-1, 7.2]], [[-1.6, 8.4], [-1.6, 5.4], [-3.6, 5.4], [-3.6, 8.4], [-1.6, 8.4]]],
      ramps: [{ x0: -0.6, z0: 2.2, x1: 0.6, z1: 3, axis: 'z', h0: 0, h1: 0.22 }, { x0: -1, z0: 5.9, x1: -0.3, z1: 7.2, axis: 'x', h0: 0.22, h1: 0 }],
      bumps: [{ x: -2.4, z: 6.5, r: 0.4, h: -0.18 }],
      posts: [ALIEN(-2.2, 7.7)],
      tubes: [{ a: [0.65, 4.2], b: [-3.15, 5.85], dir: 20, keep: 0.5, add: 0.2 }],
      movers: [{ kind: 'gate', ax: 0, az: 5.1, bx: 2.05, bz: 5.1, len: 1, ang: 90, period: 3.4, phase: 0, look: 'airlock' }] },
    /* 7. the black hole run: up the chute and off the ramp, land in the gravity well, teleport onto
       the booster rail, then the black hole spins it round and round down into the cup */
    { par: 3, auto: true, crazy: true, sol: [[0,0.77,0]], tee: [0, 0.5], cup: [3.4, 6.4],
      floors: [rect(-0.35, 0, 0.35, 3), rect(-1.1, 3.8, 1.1, 6.8),
        [[2, 0.4], [2.8, 0.4], [2.8, 5], [4, 5], [4.8, 5.8], [4.8, 7], [4, 7.8], [2.8, 7.8], [2, 7]]],
      walls: [...box(-0.35, 0, 0.35, 3, 'n'), ...box(-1.1, 3.8, 1.1, 6.8, 's'),
        ring([[2, 0.4], [2.8, 0.4], [2.8, 5], [4, 5], [4.8, 5.8], [4.8, 7], [4, 7.8], [2.8, 7.8], [2, 7]])],
      ramps: [{ x0: -0.35, z0: 2.3, x1: 0.35, z1: 3, axis: 'z', h0: 0, h1: 0.25 }],
      drains: [{ x: 0, z: 5.5, r: 1, depth: 0.18, flat: 0.125 }, { x: 3.4, z: 6.4, r: 1.7, depth: 0.3 }],
      zones: [{ surf: 'fast', poly: [[2, 5], [4, 5], [4.8, 5.8], [4.8, 7], [4, 7.8], [2.8, 7.8], [2, 7]] }],
      tubes: [{ a: [0, 5.5], b: [2.4, 0.8], dir: 0, keep: 0, add: 2.3 }] },
    /* 8. the sun mirror: the cup sits in a shell that faces away from you. Bank off the great curved mirror
       at the back: hit it true and it focuses the ball into the shell */
    { par: 2, sol: [[6,0.5,0],[296,0.3,0]], tee: [0, 0.5], cup: [0, 4.3], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0], [0.6, 1.4], [1.9, 2.6], [2.1, 4.6]].concat([1.8, 1.4, 1.0, 0.5, 0, -0.5, -1.0, -1.4, -1.8].map(x => [x, 6.4 - x * x * 0.32]), [[-2.1, 4.6], [-1.9, 2.6], [-0.6, 1.4]]),
      inner: [ARC(0, 4.3, 0.55, 126, 234, 8)],
      posts: [ALIEN(0, 3.2)] },
    /* 9. switchback climb: up the ramp, hairpin, up again, then drop to the crater green */
    { par: 4, sol: [[336,1,0],[132,0.92,0]], tee: [0, 0.4], cup: [3.3, 3.5],
      floors: [rect(-0.5, 0, 0.5, 3), rect(-0.5, 3, 1.9, 4), rect(0.9, 0, 1.9, 3), rect(1.9, 0, 3.9, 1.4), rect(2.3, 1.4, 4.3, 4.6)],
      walls: [[[0.5, 3], [0.5, 0], [-0.5, 0], [-0.5, 4], [1.9, 4], [1.9, 1.4]], [[0.9, 3], [0.9, 0], [3.9, 0], [3.9, 1.4]],
        [[2.3, 1.4], [2.3, 4.6], [4.3, 4.6], [4.3, 1.4], [3.9, 1.4]]],
      tiers: [{ poly: rect(0.78, -0.12, 4.02, 1.52), h: 0.4 }, { poly: rect(-0.62, 2.6, 2.02, 4.12), h: 0.2 }],
      ramps: [{ x0: -0.5, z0: 1, x1: 0.5, z1: 2.6, axis: 'z', h0: 0, h1: 0.2 }, { x0: 0.9, z0: 0.8, x1: 1.9, z1: 2.6, axis: 'z', h0: 0.4, h1: 0.2 }],
      bumps: [{ x: 3.3, z: 3.5, r: 0.8, h: -0.15 }],
      posts: [ALIEN(1.4, 3.5), ALIEN(2.9, 2.3)] },
    /* 10. tube relay: tee deck, tube, asteroid deck, jump, then past the satellite on the cup deck */
    { par: 3, sol: [[347.75,0.98,1.5],[10,0.84,0]], tee: [0, 0.5], cup: [1.6, 6.4],
      floors: [rect(-0.8, 0, 0.8, 2.4), rect(2, 0, 3.6, 4), rect(1, 4.8, 3.8, 7)],
      walls: [...box(-0.8, 0, 0.8, 2.4), ...box(2, 0, 3.6, 4, 'n'), ...box(1, 4.8, 3.8, 7, 's')],
      ramps: [{ x0: 2, z0: 3.2, x1: 3.6, z1: 4, axis: 'z', h0: 0, h1: 0.2 }],
      bumps: [{ x: 1.9, z: 5.6, r: 0.4, h: -0.18 }],
      posts: [ALIEN(-0.1, 1.75), ALIEN(-0.45, 1.3, 1.1), ALIEN(1.3, 6.75)],
      tubes: [{ a: [-0.45, 2.0], b: [2.8, 0.5], dir: 0 }],
      movers: [{ kind: 'pop', x: 2.8, z: 2.2, r: 0.16, period: 3, phase: 0, look: 'martian' }, { kind: 'orbit', x: 3.05, z: 6.05, rx: 0.35, rz: 0.35, r: 0.15, w: 1.7, phase: 0, look: 'ufo' }] },
    /* 11. tilted greenhouse: the whole module leans, the planter sand waits by the bend, aliens kick */
    { par: 3, sol: [[10,0.92,0],[0,0.64,0]], tee: [0, 0.5], cup: [3, 5.05],
      shape: [[-0.8, 0], [0.8, 0], [0.8, 4], [3.6, 4], [3.6, 6], [-0.8, 6]],
      inner: [[[1.6, 6], [1.6, 5.2]]],
      tiers: [{ poly: rect(-1, -1, 4, 7), h: 0, sx: -0.06, sz: 0 }],
      bumps: [{ x: 0, z: 5, r: 0.5, h: -0.2 }],
      zones: [{ surf: 'sand', poly: rect(0.8, 4, 1.5, 4.7) }],
      posts: [ALIEN(2.25, 4.55), ALIEN(-0.3, 2.6), ALIEN(2.4, 5.6)] },
    /* 12. the orchard green: a broad ramp up to the back tier, a planter bunker guarding the cup, a hump and a hollow */
    { par: 2, sol: [[6.75,0.96,0]], tee: [0, 0.5], cup: [0.4, 10.2],
      shape: [[-1.5, 0], [1.5, 0], [2.6, 3], [2.8, 8], [2.2, 11.4], [0, 12.4], [-2.2, 11.4], [-2.8, 8], [-2.6, 3]],
      tiers: [{ poly: rect(-3.2, 6.4, 3.2, 13), h: 0.16 }],
      ramps: [{ x0: -3, z0: 5.2, x1: 3, z1: 6.4, axis: 'z', h0: 0, h1: 0.16 }],
      bumps: [{ x: -1.2, z: 9.2, r: 1.4, h: 0.12 }, { x: 0.6, z: 3, r: 1.6, h: -0.1 }, { x: -1, z: 2.2, r: 1, h: 0.08 }],
      zones: [{ surf: 'sand', poly: [[1.2, 8.6], [2.2, 8.4], [2.4, 9.6], [1.4, 9.8]] }] },
    /* 13. the irrigation canal: over the little arched bridge, or the long way round the canal's end, then
       up the bank to the raised bed where the cup is */
    { par: 3, sol: [[354,0.73,0]], tee: [0.6, 0.5], cup: [-0.9, 8], aim0: 0,
      shape: rect(-2, 0, 1.6, 9),
      tiers: [{ poly: rect(-2.12, 6.6, 1.72, 9.12), h: 0.3 }],
      ramps: [{ x0: 0.35, z0: 2.8, x1: 0.85, z1: 3.3, axis: 'z', h0: 0, h1: 0.14 }, { x0: 0.35, z0: 3.3, x1: 0.85, z1: 3.8, axis: 'z', h0: 0.14, h1: 0 },
        { x0: -2.12, z0: 5.6, x1: 1.72, z1: 6.6, axis: 'z', h0: 0, h1: 0.3 }],
      zones: [{ surf: 'water', poly: rect(-1, 2.8, 0.35, 3.8) }, { surf: 'water', poly: rect(0.85, 2.8, 1.6, 3.8) }],
      bumps: [{ x: -0.9, z: 8, r: 0.5, h: -0.06 }] },
    /* 14. the compost volcano: off the angled board and up the cone; the cup sits in the crater on top,
       too soft rolls back down, too hard goes over the far side */
    { par: 3, sol: [[18,0.96,0]], tee: [0, 0.5], cup: [2.6, 3.7], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0], [0.6, 2.2], [4.4, 2.2], [4.4, 5.2], [0.6, 5.2], [-0.6, 4]],
      bumps: [{ x: 2.6, z: 3.7, r: 0.8, h: 0.45 }, { x: 2.6, z: 3.7, r: 0.28, h: -0.12 }] },
    /* 15. the crop rows: four furrows across the lane; the ball hops crest to crest in slow motion, and the
       pace picks which furrow it settles in or carries it through to the green round the corner */
    { par: 3, crazy: true, sol: [[22,0.88,0]], tee: [0, 0.5], cup: [1.9, 7.8], aim0: 0,
      shape: [[-0.7, 0], [0.7, 0], [0.7, 7.2], [2.4, 7.2], [2.4, 9], [-0.7, 9]],
      ramps: [{ x0: -0.82, z0: 1.8, x1: 0.82, z1: 2.3, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.82, z0: 2.3, x1: 0.82, z1: 2.8, axis: 'z', h0: 0.3, h1: 0 },
        { x0: -0.82, z0: 3.2, x1: 0.82, z1: 3.7, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.82, z0: 3.7, x1: 0.82, z1: 4.2, axis: 'z', h0: 0.3, h1: 0 },
        { x0: -0.82, z0: 4.6, x1: 0.82, z1: 5.1, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.82, z0: 5.1, x1: 0.82, z1: 5.6, axis: 'z', h0: 0.3, h1: 0 },
        { x0: -0.82, z0: 6, x1: 0.82, z1: 6.5, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.82, z0: 6.5, x1: 0.82, z1: 7, axis: 'z', h0: 0.3, h1: 0 }],
      bumps: [{ x: 1.9, z: 7.8, r: 0.45, h: -0.06 }] },
    /* 16. the vine valley: a long green climbing gently, a valley winding up its middle, the cup on a shelf beside a ridge */
    { par: 2, sol: [[3,0.97,0]], tee: [0, 0.5], cup: [0.9, 11.4],
      shape: [[-1.6, 0], [1.6, 0], [2.2, 2], [2.2, 11], [1.4, 13], [-1.4, 13], [-2.2, 11], [-2.2, 2]],
      tiers: [{ poly: rect(-3, -1, 3, 14), h: 0, sx: -0.02, sz: 0.012 }],
      bumps: [{ x: 1, z: 4, r: 1.4, h: -0.1 }, { x: 0, z: 6.5, r: 1.6, h: -0.12 }, { x: -0.8, z: 9, r: 1.4, h: -0.1 }, { x: 1.2, z: 9.4, r: 1.2, h: 0.12 }] },
    /* 17. airlock maze: three bulkheads, three doors to time, or thread the rock to the tube */
    { par: 4, crazy: true, sol: [[206,0.96,0],[0,0.4,0]], tee: [0, 0.5], cup: [1.1, 8.4], shape: rect(-1.8, 0, 1.8, 9),
      inner: [[[-1.8, 2.2], [0.9, 2.2]], [[-0.9, 4.4], [1.8, 4.4]], [[-1.8, 6.6], [0.9, 6.6]]],
      posts: [ALIEN(0.2, 5.6), ALIEN(-0.5, 3.3), ALIEN(0.3, 7.8)],
      tubes: [{ a: [-1.35, 1.6], b: [-1.3, 5.2], dir: 90, keep: 0.6, add: 0.2 }],
      movers: [
      { kind: 'gate', ax: 1.2, az: 2.2, bx: 0.45, bz: 2.2, len: 0.34, ang: 90, period: 2.8, phase: 0, look: 'airlock' },
      { kind: 'gate', ax: -1.2, az: 4.4, bx: -0.45, bz: 4.4, len: 0.34, ang: 90, period: 4.3, phase: 2, rest: 0.3, look: 'laser' },
      { kind: 'gate', ax: 1.2, az: 6.6, bx: 0.45, bz: 6.6, len: 0.34, ang: 90, period: 2.6, phase: 1, look: 'airlock' },
      { kind: 'slide', ax: -1.35, az: 0.55, bx: -1.35, bz: 1.05, r: 0.15, period: 2.7, phase: 0, rest: 0.35, look: 'rover' },
    ] },
    /* 18. the reservoir: leap the water off the ramp onto the island, turn, and leap again to the far shore
       where the cup is; or take the two footbridges and spend the strokes. Lips hold what lands */
    { par: 5, crazy: true, sol: [[0,0.8,0],[270,0.7,0],[333,0.3,0]], tee: [0, 0.5], cup: [-4.5, 8.3], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0], [0.6, 1.6], [1.9, 1.6], [1.9, 9.5], [-5.4, 9.5], [-5.4, 4.4], [-0.6, 4.4]],
      inner: [[[-1.3, 8.7], [1.3, 8.7]]],
      ramps: [{ x0: -0.5, z0: 2.4, x1: 0.5, z1: 3.4, axis: 'z', h0: 0, h1: 0.5 }, { x0: -1.3, z0: 4.5, x1: 0.55, z1: 4.95, axis: 'z', h0: 0.16, h1: 0 },
        { x0: -1.3, z0: 5.9, x1: -0.1, z1: 7.5, axis: 'x', h0: 0.38, h1: 0 }, { x0: -2.55, z0: 5.95, x1: -2.1, z1: 9.5, axis: 'x', h0: 0, h1: 0.28 },
        { x0: -2.55, z0: 4.4, x1: -2.1, z1: 5.15, axis: 'x', h0: 0, h1: 0.28 }],
      zones: [{ surf: 'water', poly: rect(-0.6, 3.4, 0.6, 4.5) }, { surf: 'water', poly: rect(-1.3, 4.4, -0.6, 4.5) }, { surf: 'water', poly: rect(-2.1, 4.4, -1.3, 5.2) },
        { surf: 'water', poly: rect(1.3, 3.4, 1.9, 9.5) }, { surf: 'water', poly: rect(-1.3, 8.7, 1.3, 9.5) }, { surf: 'water', poly: rect(-2.1, 5.9, -1.3, 9.5) }],
      bumps: [{ x: 0.2, z: 6.7, r: 1.1, h: -0.15 }, { x: -4, z: 6.7, r: 1.2, h: -0.12 }, { x: -4.5, z: 8.3, r: 0.4, h: -0.05 }] },
] });
}
