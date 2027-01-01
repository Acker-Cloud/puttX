/* world 8, course 18: the hydroponics ring. Same low gravity and grippy felt as course 8, but
   every hole has more going on: currents and a solar wind that carry the ball, pads from leaf to
   leaf, orchards of small planets, airlocks with a switch to find, and ever fewer hedges at the edge.
   Wrapped in a block so its helpers stay out of the other courses' way. */
{
  const ALIEN = (x, z, e = 1.25) => ({ x, z, r: 0.14, e, top: 0.3, look: 'alien' });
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
  /* a planet to swing round: the globe stands in the middle of its pull, in a slick ring that keeps the ball's speed;
     close in there is felt again, so a ball that falls in stops soon */
  const PLANET = (x, z, r = 0.36) => ({ x, z, r, top: 0.45, look: 'planet' });
  const CIRC = (x, z, r, n = 28) => Array.from({ length: n + 1 }, (_, i) => [x + r * dsin(i * 2 * Math.PI / n), z + r * dcos(i * 2 * Math.PI / n)]);
  const SLICK = (x, z, r, r0 = 0.62) => ({ surf: 'fast', poly: CIRC(x, z, r).concat(CIRC(x, z, r0).reverse()) });
  registerWorld(18, { g: 0.427, feltMu: 0.19, holes: [
    /* 1. the potting shed: up the lane to a bed with no far hedge, so mind the pace; then turn through the gate in
       the hedge to the cup, with a grower standing in the way */
    { par: 3, sol: [[336,0.75,0],[51.5,0.97,0]], tee: [0, 0.5], cup: [1.3, 7.0], aim0: 0,
      floors: [[[-0.6, 0], [0.6, 0], [0.6, 3.1], [3.8, 3.1], [3.8, 7.9], [0.6, 7.9], [0.6, 4.9], [-0.6, 4.9]]],
      walls: [[[-0.6, 3.9], [-0.6, 0], [0.6, 0], [0.6, 3.1], [3.8, 3.1], [3.8, 7.9], [0.6, 7.9], [0.6, 4.9]], [[0.6, 4.9], [2.45, 4.9]], [[3.05, 4.9], [3.8, 4.9]]],
      posts: [ALIEN(1.9, 6.3)] },
    /* 2. the station ring: the hub with the cup hangs in the middle of a great wheel. Run the ball right round the
       rim, in and out of the two bulkheads, to the one spoke; turn, and cross the void to the hub on a bridge with no rails */
    { par: 5, sol: [[48,1,0],[163,1,0],[37,1,0],[-155.14,0.32,0]], tee: [0, 0.5], cup: [0, 4.6], aim0: 0,
      floors: [[[-0.6, 0], [0.6, 0], [0.6, 1.75], [-0.6, 1.75]], ARC(0, 4.6, 3, -191.5, 45, 40).concat(ARC(0, 4.6, 2, 45, -191.5, 40)),
        [[1.31, 6.25], [0.78, 6.55], [0.2, 5.42], [-0.6, 5.2], [-0.85, 4.6], [-0.6, 4.0], [0, 3.75], [0.6, 4.0], [0.85, 4.6], [0.72, 5.1]]],
      walls: [[[-0.6, 1.66], [-0.6, 0], [0.6, 0], [0.6, 1.66], [0.4, 2.64]], ARC(0, 4.6, 3, -168.5, 45, 36).concat([[1.42, 6.01]]), ARC(0, 4.6, 2, 21, -191.5, 34), [[-1.73, 3.6], [-2.17, 3.35]], [[-2.6, 6.1], [-2.17, 5.85]], [[-0.6, 4.0], [0, 3.75]]] },
    /* 3. the lily pads: hop the first gap and stop on the leaf, turn and hop to the next, turn again and hop back towards
       where you started. Every leaf has a lip all round, so the pad is the only way off */
    { par: 5, sol: [[9,0.375,0],[154.73,0.85,0],[-170.54,0.09,0]], tee: [0, 0.4], cup: [2.6, -0.3], aim0: 0,
      floors: [rect(-0.6, 0, 0.6, 1.9), rect(-0.9, 2.4, 1.4, 4.8), rect(1.9, 2.4, 4.3, 4.8), rect(1.9, -1.3, 4.3, 1.2)],
      walls: [[[-0.6, 0], [0.6, 0]], ring(rect(-0.9, 2.4, 1.4, 4.8)), ring(rect(1.9, 2.4, 4.3, 4.8)), ring(rect(1.9, -1.3, 4.3, 1.2))],
      kicks: [{ x: 0, z: 1.4, r: 0.3, up: 1.7 }, { x: 0.88, z: 3.6, r: 0.32, up: 1.7 }, { x: 3.4, z: 2.9, r: 0.32, up: 1.7 }],
      posts: [ALIEN(3.2, 0.1)] },
    /* 4. the lazy river: the irrigation channel carries everything round the island planter, past two slanting logs, and the
       only door is at the back. Ride the current round, turn in past the sprinkler, and creep up on the cup, which sits on a molehill */
    { par: 3, sol: [[318,0.925,0],[110,0.5,0],[165.85,0.21,0]], tee: [0.2, 0.5], cup: [-0.4, 4.25], aim0: 0,
      floors: [[[-0.6, 0], [1.0, 0], [1.0, 1.6], [2.0, 2.6], [2.0, 6.8], [1.2, 7.6], [-1.2, 7.6], [-2.0, 6.8], [-2.0, 2.6], [-0.6, 1.6]]],
      walls: [ring([[-0.6, 0], [1.0, 0], [1.0, 1.6], [2.0, 2.6], [2.0, 6.8], [1.2, 7.6], [-1.2, 7.6], [-2.0, 6.8], [-2.0, 2.6], [-0.6, 1.6]]),
        [[-0.27, 6.5], [-0.9, 6.5], [-0.9, 3.7], [0.9, 3.7], [0.9, 6.5], [0.27, 6.5]], [[-0.9, 5.15], [0.3, 5.15]], [[0.9, 4.1], [1.42, 4.6]], [[2.0, 5.0], [1.48, 5.5]]],
      posts: [ALIEN(0.45, 4.2)], bumps: [{ x: -0.4, z: 4.25, r: 0.38, h: 0.12 }],
      zones: [{ push: [0, 0.9], poly: rect(0.9, 3.0, 2.0, 6.4) }, { push: [-0.9, 0], poly: rect(-1.0, 6.5, 1.4, 7.6) }, { push: [0, -0.9], poly: rect(-2.0, 3.6, -0.9, 6.5) }],
      movers: [{ kind: 'swing', x: 0, z: 5.98, len: 0.38, ang: 180, amp: 70, period: 2.6, phase: 0.3, look: 'robotarm' }] },
    /* 5. the long garden: a long green in the shape of an S, falling to the outside of both bends: a broad bank at
       the first, a hollow at the second, and no hedge at either, nor behind the cup: only a
       planter to catch the ball that runs long */
    { par: 3, sol: [[186,0.975,0],[241.5,0.5,0]], tee: [0, 0.5], cup: [-2.6, 12.3], aim0: -20,
      floors: [[[-1.3, 0], [1.3, 0], [1.2, 2], [0.2, 3.8], [-0.6, 5.2], [0.2, 6.8], [1.6, 8.2], [2.0, 10], [1.0, 12], [-1.2, 13.4], [-3.4, 13.6], [-3.8, 12], [-2.4, 11], [-0.8, 10.4], [-1.0, 9], [-2.6, 7.4], [-3.2, 5.2], [-2.8, 3.2], [-1.8, 1.6]]],
      walls: [[[-2.8, 3.2], [-1.8, 1.6], [-1.3, 0], [1.3, 0], [1.2, 2], [0.2, 3.8], [-0.6, 5.2], [0.2, 6.8], [1.6, 8.2]], [[-3.8, 12], [-2.4, 11], [-0.8, 10.4], [-1.0, 9], [-2.6, 7.4]]],
      tiers: [{ poly: rect(-5, -1, 3, 15), h: 0, sx: 0.075, sz: -0.015 }],
      bumps: [{ x: -1.7, z: 5.0, r: 1.2, h: 0.38 }, { x: 0.9, z: 9.2, r: 1.1, h: -0.3 }, { x: -1.05, z: 11.9, r: 0.8, h: 0.26 }],
      zones: [{ surf: 'sand', poly: [[-3.25, 11.7], [-3.7, 12.1], [-3.38, 13.4], [-2.6, 13.4], [-3.0, 12.7]] }] },
    /* 6. the seed drill: three gates across the row, and the switch for each is tucked round the corner of a side
       furrow just before it. In, out, on to the next one, and the cup is round the last corner */
    { par: 5, crazy: true, sol: [[321.5,1,0],[40,1,0],[320,1,0],[339.5,0.905,0]], tee: [0, 0.5], cup: [-1.45, 9.0], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0], [0.6, 1.8], [1.9, 1.8], [1.9, 3.0], [0.6, 3.0], [0.6, 6.2], [1.9, 6.2], [1.9, 7.4], [0.6, 7.4], [0.6, 9.8], [-1.9, 9.8], [-1.9, 8.6], [-0.6, 8.6], [-0.6, 5.2], [-1.9, 5.2], [-1.9, 4.0], [-0.6, 4.0]],
      inner: [[[0.6, 1.8], [0.6, 2.25]], [[-0.6, 4.0], [-0.6, 4.45]], [[0.6, 6.2], [0.6, 6.65]], [[-0.6, 8.6], [-0.6, 9.1]]],
      keys: [{ x: 1.6, z: 2.1, r: 0.16 }, { x: -1.6, z: 4.3, r: 0.16 }, { x: 1.6, z: 6.5, r: 0.16 }],
      doors: [{ line: [[-0.6, 3.3], [0.6, 3.3]], off: 0 }, { line: [[-0.6, 5.5], [0.6, 5.5]], off: 1 }, { line: [[-0.6, 7.7], [0.6, 7.7]], off: 2 }] },
    /* 7. the black hole run: up the chute and off the ramp, land in the gravity well, teleport onto
       the booster rail, then the black hole spins it round and round down into the cup */
    { par: 2, auto: true, sol: [[0,0.77,0]], tee: [0, 0.5], cup: [3.4, 6.4],
      floors: [rect(-0.35, 0, 0.35, 3), rect(-1.1, 3.8, 1.1, 6.8),
        [[2, 0.4], [2.8, 0.4], [2.8, 5], [4, 5], [4.8, 5.8], [4.8, 7], [4, 7.8], [2.8, 7.8], [2, 7]]],
      walls: [...box(-0.35, 0, 0.35, 3, 'n'), ...box(-1.1, 3.8, 1.1, 6.8, 's'),
        ring([[2, 0.4], [2.8, 0.4], [2.8, 5], [4, 5], [4.8, 5.8], [4.8, 7], [4, 7.8], [2.8, 7.8], [2, 7]])],
      ramps: [{ x0: -0.35, z0: 2.3, x1: 0.35, z1: 3, axis: 'z', h0: 0, h1: 0.25 }],
      drains: [{ x: 0, z: 5.5, r: 1, depth: 0.18, flat: 0.125 }, { x: 3.4, z: 6.4, r: 1.7, depth: 0.3 }],
      tubes: [{ a: [0, 5.5], b: [2.4, 0.8], dir: 0, keep: 0, add: 2.3 }] },
    /* 8. the sun mirror: the cup sits in a shell that faces away from you, with a sentry behind it. Bank off the
       great curved mirror at the back: hit it true and it focuses the ball into the shell; the sides are open */
    { par: 3, sol: [[17,0.8,0],[-134.92,0.12,0]], tee: [0, 0.5], cup: [0, 5.0], aim0: 0,
      floors: [[[-0.6, 0], [0.6, 0], [0.6, 1.4], [2.2, 2.6], [2.4, 5.2]].concat([2.1, 1.7, 1.2, 0.6, 0, -0.6, -1.2, -1.7, -2.1].map(x => [x, 7.4 - x * x * 0.32]), [[-2.4, 5.2], [-2.2, 2.6], [-0.6, 1.4]])],
      walls: [[[-0.6, 1.4], [-0.6, 0], [0.6, 0], [0.6, 1.4]], [[2.4, 5.2]].concat([2.1, 1.7, 1.2, 0.6, 0, -0.6, -1.2, -1.7, -2.1].map(x => [x, 7.4 - x * x * 0.32]), [[-2.4, 5.2]]), ARC(0, 5.0, 1.22, 14, 346, 22)],
      posts: [ALIEN(0, 6.4)] },
    /* 9. the trellis climb: up, round, up, round, up. A soft putt rolls back down the vine, a hard one goes off the
       open end of the landing, and the top one is open round the cup */
    { par: 6, sol: [[15,0.5,0],[111.5,0.3,0],[173,0.5,0],[68.5,0.7,0],[319,0.69,0]], tee: [0, 0.5], cup: [4.9, 4.9], aim0: 0,
      floors: [rect(-0.6, 0, 0.6, 3.4), rect(-0.6, 3.4, 2.2, 4.8), rect(1.0, 0.8, 2.2, 3.4), rect(1.0, -0.6, 3.8, 0.8), rect(2.6, 0.8, 3.8, 3.4), rect(2.6, 3.4, 5.6, 5.6)],
      walls: [[[-0.6, 4.8], [-0.6, 3.4], [-0.6, 0], [0.6, 0], [0.6, 3.4], [1.0, 3.4], [1.0, 0.8], [1.0, -0.6]], [[2.2, 4.8], [2.2, 3.4], [2.2, 0.8], [2.6, 0.8], [2.6, 3.4], [2.6, 5.6]], [[3.8, -0.6], [3.8, 0.8], [3.8, 3.4], [5.6, 3.4], [5.6, 4.0]]],
      tiers: [{ poly: rect(-0.72, 3.0, 2.32, 4.92), h: 0.25 }, { poly: rect(0.88, -0.72, 3.92, 1.1), h: 0.5 }, { poly: rect(2.48, 3.1, 5.72, 5.72), h: 0.75 }],
      ramps: [{ x0: -0.72, z0: 1.2, x1: 0.72, z1: 3.0, axis: 'z', h0: 0, h1: 0.25 }, { x0: 0.88, z0: 1.1, x1: 2.32, z1: 3.0, axis: 'z', h0: 0.5, h1: 0.25 }, { x0: 2.48, z0: 1.1, x1: 3.92, z1: 3.1, axis: 'z', h0: 0.5, h1: 0.75 }],
      posts: [ALIEN(4.2, 4.3)] },
    /* 10. the solar wind: it blows across the open deck and leans on everything, and there is no rail on the far
       side. Aim up into the wind for the first gate, let it carry you to the second, and up into it again for the cup */
    { par: 5, crazy: true, sol: [[210.5,0.8,0],[188.5,0.575,0],[-46.33,0.78,0]], tee: [1.1, 0.6], cup: [-1.1, 9.4], aim0: 0,
      floors: [rect(-1.8, 0, 1.8, 10.2)],
      walls: [[[1.8, 1.4], [1.8, 0], [-1.8, 0], [-1.8, 10.2], [-1.4, 10.2]], [[1.8, 3.7], [-0.8, 3.7]], [[-1.4, 3.7], [-1.8, 3.7]], [[1.8, 7.0], [1.32, 7.0]], [[0.8, 7.0], [-1.8, 7.0]]],
      zones: [{ push: [0.42, 0], poly: rect(-1.8, 1.4, 1.8, 3.6) }, { push: [0.42, 0], poly: rect(-1.8, 3.8, 1.8, 6.9) }, { push: [0.42, 0], poly: rect(-0.7, 7.1, 1.8, 10.2) }],
      posts: [ALIEN(-0.7, 8.6), ALIEN(-1.4, 8.4)] },
    /* 11. the airlock: roll in and find the switch behind the door you came by; the outer door shuts, the inner one
       opens, and the garden is down the passage: a vent blows across the turn, and there is no hedge behind it */
    { par: 5, sol: [[204,0.875,0],[160,0.825,0],[297,0.625,0],[229,0.73,0]], tee: [0, 0.5], cup: [-2.1, 1.0], aim0: 0,
      floors: [[[-0.6, 0], [0.6, 0], [0.6, 2.2], [1.8, 2.2], [1.8, 5.0], [-5.0, 5.0], [-5.0, 0.3], [-1.3, 0.3], [-1.3, 1.7], [-3.4, 1.7], [-3.4, 3.4], [-1.6, 3.4], [-1.6, 2.2], [-0.6, 2.2]]],
      walls: [[[-5.0, 1.5], [-5.0, 0.3], [-1.3, 0.3], [-1.3, 1.7], [-3.4, 1.7], [-3.4, 3.4], [-1.6, 3.4], [-1.6, 2.2], [-0.6, 2.2], [-0.6, 0], [0.6, 0], [0.6, 2.2], [1.8, 2.2], [1.8, 5.0], [-2.6, 5.0]],
        [[-1.6, 3.4], [-1.6, 4.1]], [[-1.6, 4.7], [-1.6, 5.0]], [[-0.6, 2.2], [-0.35, 2.2]], [[0.35, 2.2], [0.6, 2.2]], [[0.7, 2.2], [0.7, 4.3]], [[-3.4, 1.7], [-3.4, 0.95]]],
      keys: [{ x: 1.4, z: 2.6, r: 0.15 }], doors: [{ line: [[-0.35, 2.2], [0.35, 2.2]], on: 0 }, { line: [[-1.6, 4.1], [-1.6, 4.7]], off: 0 }],
      wells: [{ x: -3.9, z: 4.2, r: 1.0, a: -2 }] },
    /* 12. the orchard green: a broad ramp with no hedge at its sides, a hump and a hollow before it, and at the
       top a crowned green with no hedge behind it: it sheds all that is not struck to die at the cup */
    { par: 2, sol: [[350.5,0.81,0]], tee: [0, 0.5], cup: [0, 10.3],
      floors: [[[-1.5, 0], [1.5, 0], [2.6, 3], [2.8, 8], [2.2, 11.4], [0, 12.4], [-2.2, 11.4], [-2.8, 8], [-2.6, 3]]],
      walls: [[[2.6, 3], [1.5, 0], [-1.5, 0], [-2.6, 3]], [[-2.8, 8], [-2.2, 11.4]], [[2.2, 11.4], [2.8, 8]]],
      tiers: [{ poly: rect(-3.2, 6.4, 3.2, 13), h: 0.28 }],
      ramps: [{ x0: -3, z0: 5.0, x1: 3, z1: 6.4, axis: 'z', h0: 0, h1: 0.28 }],
      bumps: [{ x: 0, z: 10.3, r: 1.5, h: 0.15 }, { x: 0.9, z: 3, r: 1.5, h: -0.28 }, { x: -1, z: 2.4, r: 1.1, h: 0.26 }],
      zones: [{ surf: 'sand', poly: [[1.0, 7.5], [2.6, 7.3], [2.4, 9.9], [1.1, 10.0]] }] },
    /* 13. shut the vent: it blows straight out of the mouth of the bed where the cup is. The valve in the far corner
       shuts it off; or go at it flat out and beat it, but the passage has no end wall */
    { par: 5, sol: [[115,0.995,0],[37,0.875,0],[63,1,0],[229,0.855,0]], tee: [1.5, 0.5], cup: [-2.9, 9.1], aim0: 0,
      floors: [[[-2.2, 0], [2.2, 0], [2.2, 6.0], [0.4, 6.0], [0.4, 9.5], [-3.6, 9.5], [-3.6, 7.9], [-0.4, 7.9], [-0.4, 6.0], [-2.2, 6.0]]],
      walls: [[[-1.2, 9.5], [-3.6, 9.5], [-3.6, 7.9], [-0.4, 7.9], [-0.4, 6.0], [-2.2, 6.0], [-2.2, 0], [2.2, 0], [2.2, 6.0], [0.4, 6.0], [0.4, 9.0]],
        [[2.2, 1.7], [-1.4, 1.7]], [[-2.0, 1.7], [-2.2, 1.7]], [[2.2, 3.5], [1.2, 3.5]], [[0.4, 6.0], [0.22, 6.0]], [[-0.4, 6.0], [-0.25, 6.0]], [[-1.7, 9.5], [-1.7, 8.45]]],
      posts: [ALIEN(-2.6, 8.4)],
      wells: [{ x: 0, z: 4.6, r: 1.8, a: -2.5, off: 0 }], keys: [{ x: 1.8, z: 5.6, r: 0.16 }] },
    /* 14. the orchard of moons: five small planets stand on a deck with no rails, and each one bends the ball a
       little. Pick a row, trust the curve to the switch in the far corner, and then to the gate it opens */
    { par: 5, crazy: true, sol: [[204,0.825,0],[83,0.375,0],[351.5,0.925,0],[48.5,0.73,0]], tee: [0, 0.5], cup: [-1.5, 9.4], aim0: 0, keys: [{ x: -1.75, z: 5.3, r: 0.16 }], doors: [{ line: [[1.0, 7.0], [1.5, 7.0]], off: 0 }],
      floors: [rect(-2.2, 0, 2.2, 10.2)],
      walls: [[[-2.2, 2.4], [-2.2, 0], [2.2, 0], [2.2, 2.4]], [[-2.2, 6.0], [-2.2, 7.0], [1.0, 7.0]], [[1.5, 7.0], [2.2, 7.0], [2.2, 5.6]], [[-2.2, 9.6], [-2.2, 10.2], [2.2, 10.2], [2.2, 7.8]], [[0.2, 10.2], [0.2, 7.75]]],
      wells: [[0, 2.3], [-1.25, 3.7], [1.25, 3.7], [0, 5.1], [1.5, 5.6]].map(([x, z]) => ({ x, z, r: 0.95, a: 2 })),
      posts: [...[[0, 2.3], [-1.25, 3.7], [1.25, 3.7], [0, 5.1], [1.5, 5.6]].map(([x, z]) => PLANET(x, z, 0.24)), ALIEN(-0.8, 8.8)] },
    /* 15. the crop rows: four furrows across the lane; the ball hops crest to crest in slow motion, and the pace picks
       which furrow it settles in. Too fast and it sails off the open corner; at the end turn, round the hedge and past
       the scarecrow to the cup on its mound */
    { par: 4, sol: [[198,0.98,0],[41.5,0.8,0],[-177.12,0.23,0]], tee: [0, 0.5], cup: [3.6, 8.85], aim0: 0,
      floors: [[[-0.7, 0], [0.7, 0], [0.7, 8.2], [4.3, 8.2], [4.3, 10.2], [-0.7, 10.2]]],
      walls: [[[-0.7, 8.0], [-0.7, 0], [0.7, 0], [0.7, 8.2], [4.3, 8.2], [4.3, 10.2], [0.1, 10.2]], [[2.3, 8.2], [2.3, 9.6]]],
      ramps: [{ x0: -0.82, z0: 1.8, x1: 0.82, z1: 2.4, axis: 'z', h0: 0, h1: 0.36 }, { x0: -0.82, z0: 2.4, x1: 0.82, z1: 3.0, axis: 'z', h0: 0.36, h1: 0 },
        { x0: -0.82, z0: 3.3, x1: 0.82, z1: 3.9, axis: 'z', h0: 0, h1: 0.36 }, { x0: -0.82, z0: 3.9, x1: 0.82, z1: 4.5, axis: 'z', h0: 0.36, h1: 0 },
        { x0: -0.82, z0: 4.8, x1: 0.82, z1: 5.4, axis: 'z', h0: 0, h1: 0.36 }, { x0: -0.82, z0: 5.4, x1: 0.82, z1: 6.0, axis: 'z', h0: 0.36, h1: 0 },
        { x0: -0.82, z0: 6.3, x1: 0.82, z1: 6.9, axis: 'z', h0: 0, h1: 0.36 }, { x0: -0.82, z0: 6.9, x1: 0.82, z1: 7.5, axis: 'z', h0: 0.36, h1: 0 }],
      posts: [ALIEN(3.0, 9.6)], bumps: [{ x: 3.6, z: 8.85, r: 0.38, h: 0.12 }] },
    /* 16. the vine valley: a long green climbing gently across the slope with no hedge on the low side or behind, a valley
       winding up its middle, the cup on a shelf above it with a ridge on the near side */
    { par: 2, sol: [[357,0.875,0],[141.88,0.21,0]], tee: [0, 0.5], cup: [1.2, 11.6],
      floors: [[[-1.6, 0], [1.6, 0], [2.4, 2], [2.4, 11], [1.6, 13], [-1.4, 13], [-2.2, 11], [-2.2, 2]]],
      walls: [[[-1.4, 13], [-2.2, 11], [-2.2, 2], [-1.6, 0], [1.6, 0], [2.4, 2], [2.4, 3.6]]],
      tiers: [{ poly: rect(-3, -1, 3, 14), h: 0, sx: -0.075, sz: 0.025 }],
      bumps: [{ x: 0.9, z: 3.8, r: 1.4, h: -0.28 }, { x: -0.6, z: 6.5, r: 1.5, h: -0.3 }, { x: 0.7, z: 9.7, r: 1.0, h: 0.32 }],
      zones: [{ surf: 'sand', poly: CIRC(0.6, 10.6, 0.4) }] },
    /* 17. the harvest line: conveyors run the wrong way and pickers sweep the rows. Up past the first arm, turn, down
       against the belt, turn, through the last arm and round the corner to the crate, at the open end
       of the line */
    { par: 5, crazy: true, sol: [[6,0.7,0],[16,0.875,0],[216,1,0],[330,0.625,0.5],[39.5,0.645,0]], tee: [0, 0.5], cup: [3.6, 8.5], aim0: 0,
      floors: [[[-0.8, 0], [0.8, 0], [0.8, 5.4], [1.2, 5.4], [1.2, -0.4], [4.8, -0.4], [4.8, 9.1], [3.0, 9.1], [3.0, 1.2], [2.6, 1.2], [2.6, 7.0], [-0.8, 7.0]]],
      walls: [[[4.8, 8.2], [4.8, -0.4], [1.2, -0.4], [1.2, 5.4], [0.8, 5.4], [0.8, 0], [-0.8, 0], [-0.8, 7.0], [2.6, 7.0], [2.6, 1.2], [3.0, 1.2], [3.0, 9.1]],
        [[0.8, 5.4], [0.8, 5.85]], [[0.8, 6.55], [0.8, 7.0]], [[2.6, 1.2], [2.6, 0.8]], [[2.6, 0.1], [2.6, -0.4]], [[3.0, 4.9], [3.42, 4.9]], [[4.38, 4.9], [4.8, 4.9]], [[3.0, 7.1], [4.1, 7.1]]],
      zones: [{ push: [0, 0.32], poly: rect(1.2, 1.4, 2.6, 5.2) }],
      movers: [{ kind: 'swing', x: 0, z: 3.0, len: 0.5, ang: 180, amp: 70, period: 2.8, phase: 0, look: 'robotarm' }, { kind: 'swing', x: 1.9, z: 3.3, len: 0.42, ang: 0, amp: 70, period: 2.6, phase: 1, look: 'robotarm' },
        { kind: 'swing', x: 3.9, z: 5.42, len: 0.42, ang: 180, amp: 70, period: 2.1, phase: 2, look: 'robotarm' }] },
    /* 18. the hydroponic tower: leap to the island, pad across to the pump bed, start the pump and a bridge comes up;
       cross it to the top garden and swing round the last planet to the cup in its open corner. The brave leap straight there off the kicker */
    { par: 5, sol: [[174,0.75,0],[120,0.5,0],[171.5,0.925,0],[249.5,0.635,0]], tee: [0, 0.5], cup: [-1.1, 10.4], aim0: 0,
      floors: [rect(-0.7, 0, 0.7, 3.2), rect(-1.7, 3.7, 1.7, 6.0), rect(2.28, 3.7, 4.5, 5.9), rect(-1.9, 7.6, 4.5, 11.2)],
      walls: [...box(-0.7, 0, 0.7, 3.2, 'n'), [[1.7, 3.7], [1.1, 3.7]], [[-1.1, 3.7], [-1.7, 3.7], [-1.7, 5.2], [-1.7, 6.0]], [[-0.7, 6.0], [-0.7, 5.2], [-0.7, 4.9]], [[-0.7, 6.0], [1.7, 6.0]], [[2.28, 3.7], [4.5, 3.7], [4.5, 5.9]], [[2.28, 5.6], [2.28, 5.9], [3.0, 5.9]], [[4.2, 5.9], [4.5, 5.9]],
        [[2.9, 7.6], [-0.6, 7.6]], [[-1.6, 7.6], [-1.9, 7.6], [-1.9, 9.4]], [[-1.4, 11.2], [4.5, 11.2], [4.5, 9.6]]],
      ramps: [{ x0: -1.82, z0: 5.2, x1: -0.7, z1: 6.0, axis: 'z', h0: 0, h1: 0.32 }],
      kicks: [{ x: 0, z: 2.75, r: 0.38, up: 1.6 }, { x: 1.2, z: 4.75, r: 0.38, up: 1.5 }], keys: [{ x: 3.95, z: 4.5, r: 0.18 }], bridges: [{ poly: rect(3.1, 5.89, 4.1, 7.61), on: 0 }],
      wells: [{ x: 1.4, z: 9.5, r: 1.4, a: 2.4 }], zones: [SLICK(1.4, 9.5, 1.4)], posts: [PLANET(1.4, 9.5), ALIEN(-0.5, 9.9)] },
] });
}
