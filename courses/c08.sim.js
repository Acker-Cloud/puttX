/* world 8, space station: low gravity (0.427) so slopes and air float, grippy felt so rolls feel
   like Earth. Ramp jumps over the void between floating decks, crater bowls, alien bumpers,
   drifting asteroids, airlock gates, teleporter tubes and an orbiting satellite.
   Wrapped in a block so its helpers stay out of the other courses' way. */
{
  const ALIEN = (x, z, e = 1.25) => ({ x, z, r: 0.14, e, top: 0.3, look: 'alien' });
  const ROCK = (ax, az, bx, bz, period, phase = 0, r = 0.18) => ({ kind: 'slide', ax, az, bx, bz, r, period, phase, look: 'asteroid' });
  const LOCK = (ax, az, bx, bz, len, ang, period, phase = 0) => ({ kind: 'gate', ax, az, bx, bz, len, ang, period, phase, look: 'airlock' });
  const SAT = (x, z, len, w, phase = 0, blades = 1) => ({ kind: 'spin', x, z, len, w, phase, blades, look: 'satellite' });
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
  registerWorld(8, { g: 0.427, feltMu: 0.19, holes: [
    /* 1. launch pad: one ramp jump over the void, then round the bulkhead to the cup */
    { par: 3, sol: [[334,1,0],[0,0.08,0]], tee: [0, 0.5], cup: [2.85, 5.5],
      floors: [rect(-0.7, 0, 0.7, 3), [[-1.2, 4], [1.2, 4], [1.2, 5], [3.4, 5], [3.4, 6], [-1.2, 6]]],
      walls: [...box(-0.7, 0, 0.7, 3, 'n'), [[3.4, 5], [1.2, 5], [1.2, 4], [-1.2, 4], [-1.2, 6], [3.4, 6]]],
      ramps: [{ x0: -0.7, z0: 2.2, x1: 0.7, z1: 3, axis: 'z', h0: 0, h1: 0.22 }] },
    /* 2. lunar fairway: a long green over a broad ridge and a swale, the whole deck leaning left */
    { par: 2, sol: [[0,0.89,0]], tee: [0, 0.5], cup: [-0.6, 9.4],
      shape: [[-1.4, 0], [1.4, 0], [2.2, 1.6], [2.6, 4.5], [2.4, 8], [1.6, 10.4], [0, 11.2], [-1.8, 10.6], [-2.6, 8.2], [-2.4, 4], [-2, 1.4]],
      tiers: [{ poly: rect(-3, -1, 3, 12), h: 0, sx: 0.03, sz: 0 }],
      bumps: [{ x: 0.6, z: 4.6, r: 1.6, h: 0.15 }, { x: -1.2, z: 7.2, r: 1.3, h: -0.12 }, { x: -0.6, z: 9.6, r: 2, h: 0.06 }] },
    /* 3. stepping down: drop deck to deck; turn on the middle deck or fall off its open edge */
    { par: 2, sol: [[208,1,0]], tee: [0, 0.5], cup: [2.75, 2.7],
      floors: [rect(-0.6, 0, 0.6, 2.4), rect(-1.2, 2.4, 1.4, 4.6), rect(1.4, 2, 3.4, 6.6)],
      walls: [[[-0.6, 2.4], [-0.6, 0], [0.6, 0], [0.6, 2.4]], [[-1.2, 2.4], [-1.2, 4.6], [1.4, 4.6], [1.4, 6.6]], [[3.4, 2], [1.4, 2], [1.4, 2.4]]],
      tiers: [{ poly: rect(-0.72, -0.12, 0.72, 2.4), h: 0.5 }, { poly: rect(-1.32, 2.4, 1.4, 4.72), h: 0.25 }],
      bumps: [{ x: -0.35, z: 3.6, r: 0.42, h: -0.16 }, { x: 2.3, z: 5.2, r: 0.5, h: -0.2 }] },
    /* 4. the serpentine: angled boards in every corner turn the ball round, up one lane, down the next, up the last */
    { par: 3, sol: [[10,1,0],[86,0.88,0]], tee: [0, 0.5], cup: [3.6, 2.8], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0], [0.6, 3.6], [1.2, 3.6], [1.2, 1.2], [2.4, 0], [3, 0], [4.2, 1.2], [4.2, 3.6], [3, 3.6], [3, 1.2], [2.4, 1.2], [2.4, 3.6],
        [1.2, 4.8], [0.6, 4.8], [-0.6, 3.6]] },
    /* 5. the double slingshot: two planets in their gravity wells stand in the way. Let the first bend the ball
       one way and the second bend it back, and glide through the bulkhead into dock */
    { par: 2, sol: [[0,0.9,0],[17,0.3,0]], tee: [0, 0.5], cup: [0, 8.8], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0], [1.7, 1.6], [1.7, 7.2], [0.9, 8.2], [0.9, 9.5], [-0.9, 9.5], [-0.9, 8.2], [-1.7, 7.2], [-1.7, 1.6]],
      drains: [{ x: 0.35, z: 3.0, r: 1.3, depth: 0.35, flat: 0.35 }, { x: -0.35, z: 5.8, r: 1.3, depth: 0.35, flat: 0.35 }],
      inner: [[[-0.9, 8.2], [-0.3, 8.2]], [[0.3, 8.2], [0.9, 8.2]]],
      posts: [{ x: 0.35, z: 3.0, r: 0.38, top: 0.45, look: 'planet' }, { x: -0.35, z: 5.8, r: 0.38, top: 0.45, look: 'planet' }] },
    /* 6. airlocks: time the doors, jump to the crater deck */
    { par: 4, sol: [[17,0.92,1]], tee: [0, 0.5], cup: [-0.9, 7.6],
      floors: [rect(-0.6, 0, 0.6, 4.6), rect(-1.6, 5.6, 1, 8.4)],
      walls: [...box(-0.6, 0, 0.6, 4.6, 'n'), ...box(-1.6, 5.6, 1, 8.4, 'w')],
      ramps: [{ x0: -0.6, z0: 3.8, x1: 0.6, z1: 4.6, axis: 'z', h0: 0, h1: 0.22 }],
      bumps: [{ x: -0.1, z: 7.0, r: 0.5, h: -0.22 }],
      movers: [LOCK(0.17, 1.7, 1.25, 1.7, 0.6, 90, 2.6), LOCK(-0.17, 3.0, -1.25, 3.0, 0.6, 90, 3.2, 1.5)] },
    /* 7. satellite: a slow windmill orbit guards the aliens' pocket */
    { par: 3, sol: [[18,0.56,0]], tee: [0, 0.5], cup: [0.75, 5.15],
      shape: [[-0.8, 0], [0.8, 0], [1.6, 1.5], [1.6, 4.6], [0.8, 6], [-0.8, 6], [-1.6, 4.6], [-1.6, 1.5]],
      bumps: [{ x: -0.7, z: 4.7, r: 0.45, h: -0.2 }],
      posts: [ALIEN(0.3, 4.55), ALIEN(1.05, 4.35), ALIEN(0.25, 5.5)],
      movers: [SAT(0, 2.8, 0.72, 1.3, 0, 2)] },
    /* 8. stairway to orbit: two ramp jumps, each deck higher than the last */
    { par: 4, sol: [[2,0.6,0],[60,0.96,0]], tee: [0, 0.5], cup: [2.9, 5.9],
      floors: [rect(-0.6, 0, 0.6, 3), rect(-1, 3.6, 1, 6), rect(1.45, 3.8, 3.6, 6.6)],
      walls: [...box(-0.6, 0, 0.6, 3, 'n'), [[1, 3.6], [0.25, 3.6], [-1, 3.6], [-1, 6], [0.25, 6], [1, 6]], ...box(1.45, 3.8, 3.6, 6.6, 'n')],
      tiers: [DECK(-1, 3.6, 1, 6, 0.2), DECK(1.45, 3.8, 3.6, 6.6, 0.32)],
      ramps: [{ x0: -0.6, z0: 2.2, x1: 0.6, z1: 3, axis: 'z', h0: 0, h1: 0.4 }, { x0: 0.3, z0: 3.6, x1: 1, z1: 6, axis: 'x', h0: 0.2, h1: 0.42 }],
      bumps: [{ x: 2.4, z: 5.2, r: 0.4, h: -0.16 }],
      posts: [ALIEN(2.45, 6.25), ALIEN(3.3, 5.45)] },
    /* 9. greenhouse dogleg: a long green bending right round a broad shoulder, rising to the back */
    { par: 2, sol: [[4,0.96,0]], tee: [0, 0.5], cup: [4.8, 9.8], aim0: 20,
      shape: [[-1.4, 0], [1.4, 0], [1.6, 5], [3, 7.4], [6, 8.2], [6.6, 10], [5, 11.4], [1.6, 11], [-0.6, 9.6], [-1.6, 6.4]],
      tiers: [{ poly: rect(-2, -1, 7, 12), h: 0, sx: -0.025, sz: 0.015 }],
      bumps: [{ x: 0.8, z: 6.8, r: 1.8, h: 0.16 }, { x: 3.2, z: 9.6, r: 1.1, h: -0.1 }, { x: -0.3, z: 3.4, r: 1.4, h: 0.1 }] },
    /* 10. moonfall steps: tip the ball off the top and it bounces down the stairs in slow motion; turn on the
       landing and send it down the second flight to the basin */
    { par: 3, sol: [[34,1,0],[8,0.92,0]], tee: [0, 0.5], cup: [5, 5.7], aim0: 0,
      shape: [[-0.7, 0], [0.7, 0], [0.7, 1.6], [0.7, 2.3], [0.7, 3], [0.7, 3.7], [0.7, 4.4], [1.4, 4.4], [2.1, 4.4], [2.8, 4.4], [3.5, 4.4], [3.5, 3.9], [5.7, 3.9],
        [5.7, 6.3], [3.5, 6.3], [3.5, 5.8], [2.8, 5.8], [2.1, 5.8], [1.4, 5.8], [0.7, 5.8], [-0.7, 5.8], [-0.7, 4.4], [-0.7, 3.7], [-0.7, 3], [-0.7, 2.3], [-0.7, 1.6]],
      tiers: [{ poly: rect(-0.82, -0.12, 0.82, 1.6), h: 1.6 }, { poly: rect(-0.82, 1.6, 0.82, 2.3), h: 1.4 }, { poly: rect(-0.82, 2.3, 0.82, 3), h: 1.2 },
        { poly: rect(-0.82, 3, 0.82, 3.7), h: 1 }, { poly: rect(-0.82, 3.7, 0.82, 4.4), h: 0.8 }, { poly: rect(-0.82, 4.4, 0.7, 5.92), h: 0.8 },
        { poly: rect(0.7, 4.28, 1.4, 5.92), h: 0.6 }, { poly: rect(1.4, 4.28, 2.1, 5.92), h: 0.4 }, { poly: rect(2.1, 4.28, 2.8, 5.92), h: 0.2 }] },
    /* 11. the abyss: jump the void through a narrow launch, or ride the long way round */
    { par: 3, crazy: true, sol: [[130,0.88,0],[66,0.8,0]], tee: [0, 0.5], cup: [-0.55, 6],
      floors: [[[-0.7, 0], [2.6, 0], [2.6, 6.6], [-1.2, 6.6], [-1.2, 4.4], [1.6, 4.4], [1.6, 1.2], [0.7, 1.2], [0.7, 3], [-0.7, 3]]],
      walls: [[[-0.7, 3], [-0.7, 0], [2.6, 0], [2.6, 6.6], [1, 6.6]], [[-1.2, 6.6], [-1.2, 4.4]], [[0.7, 3], [0.7, 1.2], [1.6, 1.2], [1.6, 4.4], [-1.2, 4.4]]],
      inner: [[[-0.7, 2.3], [-0.3, 2.3], [-0.3, 3]], [[0.7, 2.3], [0.3, 2.3], [0.3, 3]]],
      ramps: [{ x0: -0.7, z0: 2.3, x1: 0.7, z1: 3, axis: 'z', h0: 0, h1: 0.24 }],
      bumps: [{ x: 2.1, z: 3, r: 0.5, h: -0.18 }] },
    /* 12. moon dome: the cup sits on top of a hill ringed by aliens; short rolls back, long runs off */
    { par: 2, sol: [[9.25,0.63,0]], tee: [0, 0.5], cup: [0, 4.6], shape: rect(-1.6, 0, 1.6, 6.6),
      bumps: [{ x: 0, z: 4.6, r: 0.95, h: 0.3 }],
      posts: [ALIEN(0, 3.55), ALIEN(-0.85, 3.95), ALIEN(0.85, 3.95), ALIEN(-1.05, 4.95), ALIEN(1.05, 4.95), ALIEN(-0.5, 5.75), ALIEN(0.5, 5.75)] },
    /* 13. skipping stones: hit it hard and flat and the ball skims pad to pad over the void to the far deck;
       lose your nerve and it drops between them. The gantry on the left is the long safe walk */
    { par: 3, crazy: true, sol: [[180,0.8125,0],[76,0.75,0]], tee: [0, 0.5], cup: [-0.9, 8.6], aim0: 0,
      floors: [[[-0.6, 0], [2.6, 0], [2.6, 8.0], [1.6, 8.0], [1.6, 0.9], [0.6, 0.9], [0.6, 2.2], [-0.6, 2.2]],
        rect(-0.4, 2.6, 0.4, 3.35), rect(-0.4, 3.7, 0.4, 4.45), rect(-0.4, 4.8, 0.4, 5.55), rect(-0.4, 5.9, 0.4, 6.65), [[-1.6, 7.05], [0.6, 7.05], [0.6, 8.0], [2.6, 8.0], [2.6, 9.4], [-1.6, 9.4]]],
      walls: [[[-0.6, 2.2], [-0.6, 0], [2.6, 0], [2.6, 4], [2.6, 9.4], [-1.6, 9.4], [-1.6, 7.05]], [[0.6, 2.2], [0.6, 0.9], [1.6, 0.9], [1.6, 4], [1.6, 8.0], [0.6, 8.0], [0.6, 7.05]], [[-0.3, 7.9], [-1.6, 7.9]]],
      tiers: [{ poly: rect(-0.72, -0.12, 2.72, 2.4), h: 0.4 }, { poly: rect(-0.6, 2.4, 0.6, 3.5), h: 0.32 }, { poly: rect(-0.6, 3.5, 0.6, 4.6), h: 0.24 }, { poly: rect(-0.6, 4.6, 0.6, 5.7), h: 0.16 }, { poly: rect(-0.6, 5.7, 0.6, 6.8), h: 0.08 }],
      ramps: [{ x0: 1.48, z0: 2.4, x1: 2.72, z1: 6.4, axis: 'z', h0: 0.4, h1: 0 }],
      bumps: [{ x: -0.9, z: 8.6, r: 0.45, h: -0.06 }] },
    /* 14. skee ball: up the rise and over the gap, skip down the lane, roll back off the backboard into the
       bullseye crater, and its teleporter drops you by the cup; the side craters leave a long putt */
    { par: 4, auto: true, crazy: true, sol: [[0,0.66,0]], tee: [0, 0.5], cup: [3.6, 6.2], aim0: 0,
      floors: [rect(-0.6, 0, 0.6, 3), rect(-1.5, 3.7, 1.5, 8.2), rect(2.4, 3.6, 4.8, 7)],
      walls: [...box(-0.6, 0, 0.6, 3, 'n'), [[-1.5, 3.7], [-1.5, 6.6], [-1.5, 7.2], [-1.5, 7.7], [-1.5, 8.2], [1.5, 8.2], [1.5, 7.7], [1.5, 7.2], [1.5, 6.6], [1.5, 3.7]],
        ring(rect(2.4, 3.6, 4.8, 7))],
      tiers: [DECK(-1.5, 3.7, 1.5, 6.6, 0.12)],
      ramps: [{ x0: -0.6, z0: 2, x1: 0.6, z1: 3, axis: 'z', h0: 0, h1: 0.4 }, { x0: -1.62, z0: 3.7, x1: 1.62, z1: 4.3, axis: 'z', h0: 0.3, h1: 0.12 },
        { x0: -1.62, z0: 6.6, x1: 1.62, z1: 8.32, axis: 'z', h0: 0.12, h1: 1.152 }],
      bumps: [{ x: 0.85, z: 4.9, r: 0.4, h: -0.14 }, { x: -0.85, z: 4.9, r: 0.4, h: -0.14 }, { x: 0, z: 5.9, r: 0.5, h: -0.2 }, { x: 3.6, z: 6.2, r: 0.5, h: -0.08 }],
      tubes: [{ a: [0, 5.9], b: [3.6, 4.1], dir: 0, keep: 0, add: 1.65 }, { a: [0.85, 4.9], b: [4.3, 4.1], dir: 0, keep: 0.5, add: 0.3 },
        { a: [-0.85, 4.9], b: [2.9, 4.1], dir: 0, keep: 0.5, add: 0.3 }] },
    /* 15. the descent: high deck, crater deck, then tube or drop to the rock garden */
    { par: 4, crazy: true, sol: [[14,0.93,0]], tee: [0, 0.5], cup: [0.5, 8],
      floors: [rect(-0.6, 0, 0.6, 2.4), rect(-1.6, 2.8, 1.6, 5.6), rect(-0.2, 6.4, 3, 8.6)],
      walls: [...box(-0.6, 0, 0.6, 2.4, 'n'), [[0.2, 5.6], [-1.6, 5.6], [-1.6, 2.8], [1.6, 2.8], [1.6, 5.6]], ...box(-0.2, 6.4, 3, 8.6)],
      tiers: [DECK(-0.6, 0, 0.6, 2.4, 0.7), DECK(-1.6, 2.8, 1.6, 5.6, 0.3)],
      bumps: [{ x: -0.6, z: 4.3, r: 0.5, h: -0.2 }, { x: 0.7, z: 3.9, r: 0.45, h: -0.2 }],
      tubes: [{ a: [-1.15, 5.15], b: [2.6, 6.85], dir: 0, keep: 0.5, add: 0.2 }],
      movers: [ROCK(0.25, 7.1, 2.05, 7.1, 2.6)] },
    /* 16. the upper deck: a long two-tier green, a broad ramp up to the back tier, a hump and a hollow to read */
    { par: 2, sol: [[33,0.97,0]], tee: [0, 0.5], cup: [-0.2, 10.2],
      shape: [[-1.6, 0], [1.6, 0], [2.2, 2], [2.4, 6], [2.6, 9], [2.2, 12], [0.8, 13], [-1, 12.9], [-2.2, 11.6], [-2.6, 8], [-2.4, 4], [-2.1, 1.6]],
      tiers: [{ poly: rect(-3, 7.6, 3, 13.5), h: 0.18 }],
      ramps: [{ x0: -2.7, z0: 6.4, x1: 2.7, z1: 7.6, axis: 'z', h0: 0, h1: 0.18 }],
      bumps: [{ x: -1, z: 3.5, r: 1.8, h: 0.14 }, { x: 1.2, z: 10.5, r: 1.6, h: -0.1 }, { x: -0.8, z: 11.6, r: 1.2, h: 0.1 }] },
    /* 17. the rings of saturn: two hull rings round the cup, each with its own doors. Bank round the outer ring
       to a door, then round the inner one; or thread the wormhole at the back that drops you inside */
    { par: 3, sol: [[6,0.5,0],[316,0.3,0]], tee: [0, 0.5], cup: [0, 4.7], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0]].concat(ARC(0, 4.7, 2.5, 166.1, -166.1, 28)),
      inner: [ARC(0, 4.7, 1.6, 55, 161, 11), ARC(0, 4.7, 1.6, 199, 367, 17), ARC(0, 4.7, 0.8, 148, 392, 18)],
      tubes: [{ a: [-0.45, 6.75], b: [-1.15, 4.3], dir: 170, keep: 0.4, add: 0.3 }] },
    /* 18. the grand tour: three jumps, each one turning, between floating decks to the crater cup */
    { par: 5, crazy: true, sol: [[340,0.92,0],[198,0.92,0]], tee: [0, 0.5], cup: [-3, 8.8],
      floors: [rect(-0.6, 0, 0.6, 2.8), rect(-1, 3.6, 1, 6), rect(-3.8, 4.2, -1.6, 6.6), rect(-4.4, 7.4, -1.8, 9.8)],
      walls: [...box(-0.6, 0, 0.6, 2.8, 'n'), [[-1, 4.6], [-1, 3.6], [1, 3.6], [1, 6], [-0.15, 6], [-1, 6]],
        [[-2.6, 6.6], [-2.45, 6.6], [-1.6, 6.6], [-1.6, 4.2], [-3.8, 4.2], [-3.8, 5.65], [-3.8, 6.6]], ring(rect(-4.4, 7.4, -1.8, 9.8))],
      tiers: [DECK(-1, 3.6, 1, 6, 0.1), DECK(-3.8, 4.2, -1.6, 6.6, 0.25), DECK(-4.4, 7.4, -1.8, 9.8, 0.1)],
      ramps: [{ x0: -0.6, z0: 2, x1: 0.6, z1: 2.8, axis: 'z', h0: 0, h1: 0.3 }, { x0: -1, z0: 4.6, x1: -0.3, z1: 6, axis: 'x', h0: 0.42, h1: 0.1 },
        { x0: -3.8, z0: 5.8, x1: -2.6, z1: 6.6, axis: 'z', h0: 0.25, h1: 0.55 }],
      bumps: [{ x: -3, z: 8.8, r: 0.75, h: -0.15 }],
      posts: [ALIEN(0.5, 4.5), ALIEN(-2.2, 5.1)] },
] });
}
