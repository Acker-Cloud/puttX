/* world 8, course 28: the reactor spire, the world's masterpiece. Cannons and
   wormholes between floating decks, locks that keep their own time, switches behind you, ice with
   no shore, each hole a little more intricate than the last. Same low gravity and grippy felt as course 8.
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
  registerWorld(28, { g: 0.427, feltMu: 0.19, holes: [
    /* 1. cold start: the way through is shut until the starter switch in the near corner is pressed; it is behind you
       as you come in, so roll past it, turn, and come back for it on the way out. The cup hangs over the edge of the deck */
    { par: 4, sol: [[18,1,0],[70,0.75,0],[58.63,0.42,0]], tee: [0, 0.5], cup: [1.5, 6.6], aim0: 0,
      floors: [[[-0.6, 0], [0.6, 0], [0.6, 2], [2.1, 2], [2.1, 7.4], [-2.1, 7.4], [-2.1, 2], [-0.6, 2]]],
      walls: [[[0.2, 7.4], [-2.1, 7.4], [-2.1, 2], [-0.6, 2], [-0.6, 0], [0.6, 0], [0.6, 2], [2.1, 2], [2.1, 6.0]],
        [[2.1, 4.8], [-1.1, 4.8]], [[-1.7, 4.8], [-2.1, 4.8]], [[0.2, 7.4], [0.2, 5.9]]],
      keys: [{ x: 1.7, z: 2.4, r: 0.15 }], doors: [{ line: [[-1.7, 4.8], [-1.1, 4.8]], off: 0 }] },
    /* 2. coolant drop: launch to the high deck, where the far side has no rail; turn and tip the ball over the step to
       the pipe hall, and feed it through the slot to the cup */
    { par: 4, sol: [[205,1,0],[58.5,0.355,0]], tee: [0, 0.5], cup: [3.1, 8.3], aim0: 0,
      floors: [rect(-0.6, 0, 0.6, 3.25), rect(-1.4, 3.7, 1.5, 5.9), rect(1.5, 3.7, 3.7, 9.1)],
      walls: [...box(-0.6, 0, 0.6, 3.25, 'n'), [[-1.1, 3.7], [-1.4, 3.7], [-1.4, 5.9], [0.2, 5.9]], [[1.1, 3.7], [1.5, 3.7], [1.5, 5.1]], [[1.5, 5.9], [1.5, 9.1], [3.7, 9.1], [3.7, 5.9], [3.7, 3.7], [1.65, 3.7]], [[3.7, 6.6], [2.15, 6.6]]],
      tiers: [{ poly: rect(-1.52, 3.58, 1.5, 6.02), h: 0.3 }],
      ramps: [{ x0: -0.72, z0: 2.35, x1: 0.72, z1: 3.25, axis: 'z', h0: 0, h1: 0.42 }],
      posts: [ALIEN(2.6, 7.7)] },
    /* 3. the reactor apron: a long green stepping down a broad ramp to a hollow middle, then up again to the back
       tier, with the pit open on both sides of it */
    { par: 2, sol: [[18,1,0]], tee: [0, 0.5], cup: [0.8, 10.8],
      floors: [[[-1.4, 0], [1.4, 0], [2.5, 2.5], [2.5, 10], [1.6, 12.6], [-1.6, 12.6], [-2.5, 10], [-2.5, 2.5]]],
      walls: [[[2.5, 3.4], [2.5, 2.5], [1.4, 0], [-1.4, 0], [-2.5, 2.5], [-2.5, 3.4]], [[-1.6, 12.6], [1.6, 12.6], [2.5, 10], [2.5, 9.4]]],
      tiers: [{ poly: rect(-3, -1, 3, 4), h: 0.35 }, { poly: rect(-3, 5.2, 3, 8), h: 0.05 }, { poly: rect(-3, 9, 3, 13.5), h: 0.3 }],
      ramps: [{ x0: -3, z0: 4, x1: 3, z1: 5.2, axis: 'z', h0: 0.35, h1: 0.05 }, { x0: -3, z0: 8, x1: 3, z1: 9, axis: 'z', h0: 0.05, h1: 0.3 }],
      bumps: [{ x: 1.0, z: 6.6, r: 1.3, h: -0.2 }, { x: 0.9, z: 2.2, r: 1.2, h: 0.2 }, { x: -0.5, z: 11.0, r: 1.2, h: 0.18 }],
      zones: [{ surf: 'sand', poly: CIRC(0.8, 9.4, 0.5) }] },
    /* 4. the tokamak: plasma runs round the ring and carries the ball with it. The hatch to the core is shut, and its
       switch is just upstream of where you come in: ride all the way round for it, then round again to the hatch */
    { par: 5, crazy: true, sol: [[48,1,0],[293,1,0],[350,0.95,0],[58.5,0.26,0]], tee: [0, 0.4], cup: [0.3, 3.95], aim0: 0,
      floors: [[[-0.6, 0], [0.6, 0], [0.6, 1.75], [-0.6, 1.75]], CIRC(0, 4.6, 3.0, 40)],
      walls: [[[-0.6, 1.66], [-0.6, 0], [0.6, 0], [0.6, 1.66]], ARC(0, 4.6, 3, -168.5, 168.5, 44), ARC(0, 4.6, 1.75, 10, 350, 36), [[0.6, 1.66], [0.5, 2.92]]],
      zones: Array.from({ length: 10 }, (_, i) => -150 + 30 * i).map(a => ({ push: [0.44 * dcos((a + 15) * Math.PI / 180), -0.44 * dsin((a + 15) * Math.PI / 180)], poly: ARC(0, 4.6, 2.95, a, a + 30, 4).concat(ARC(0, 4.6, 1.8, a + 30, a, 4)) })),
      keys: [{ x: 1.0, z: 2.35, r: 0.18 }], doors: [{ line: [[-0.304, 6.323], [0.304, 6.323]], off: 0 }],
      wells: [{ x: 0.1, z: 5.0, r: 0.95, a: -1.8 }] },
    /* 5. the reactor pit: the walkway winds down four sides round the open core. Tip the ball straight in from
       the top, or ride the walkway down for a softer way in; then between the rods into the core, which
       drops it on the control deck */
    { par: 3, sol: [[228,0.6875,0],[0,0.3125,0]], tee: [-1.6, 0.4], cup: [4.8, 3.1], aim0: 0,
      floors: [[[-2, 0], [2, 0], [2, 3.5], [1.5, 4], [-1.5, 4], [-2, 3.5]], rect(2.9, 0.4, 5.4, 3.7)],
      walls: [ring([[-2, 0], [-1.2, 0], [0, 0], [2, 0], [2, 3.5], [1.5, 4], [-1.5, 4], [-2, 3.5]]), ring(rect(2.9, 0.4, 5.4, 3.7))],
      tiers: [{ poly: rect(-2.12, -0.12, -1.2, 4.12), h: 0.44 }, { poly: rect(1.2, 3.1, 2.12, 4.12), h: 0.3 }, { poly: rect(1.2, -0.12, 2.12, 0.9), h: 0.15 }],
      ramps: [{ x0: -1.2, z0: 3.2, x1: 1.2, z1: 4.12, axis: 'x', h0: 0.44, h1: 0.3 }, { x0: 1.2, z0: 0.9, x1: 2.12, z1: 3.1, axis: 'z', h0: 0.15, h1: 0.3 }, { x0: 0, z0: -0.12, x1: 1.2, z1: 0.8, axis: 'x', h0: 0, h1: 0.15 }],
      bumps: [{ x: 4.8, z: 3.1, r: 0.4, h: -0.05 }],
      posts: [ALIEN(0.42, 2.42), ALIEN(-0.42, 1.58), ALIEN(-0.42, 2.42), ALIEN(0.42, 1.58), ALIEN(4.2, 2.3)],
      tubes: [{ a: [0, 2], b: [3.4, 0.85], dir: 45, keep: 0.3, add: 0.6 }] },
    /* 6. the event horizon: up the chute, round the banked turn into the gravity well, teleport
       into the first black hole, spiral down to its core, teleport again into the second black
       hole and spiral round and round into the cup */
    { par: 2, auto: true, crazy: true, sol: [[0,0.65,0]], tee: [0, 0.5], cup: [4.6, 7.6],
      floors: [[[-0.3, 0], [0.3, 0], [0.3, 3.2], [2.2, 3.2], [2.5, 2.9], [3.5, 2.9], [3.8, 3.2], [3.8, 4.2], [3.5, 4.5], [2.5, 4.5], [2.2, 4.2], [0.5, 4.2], [-0.3, 3.4]],
        [[-0.2, 5.2], [0.6, 5.2], [0.6, 6.2], [1.8, 6.2], [2.6, 7], [2.6, 8.2], [1.8, 9], [0.6, 9], [-0.2, 8.2]],
        [[3.2, 5.2], [4, 5.2], [4, 6.2], [5.2, 6.2], [6, 7], [6, 8.2], [5.2, 9], [4, 9], [3.2, 8.2]]],
      walls: [ring([[-0.3, 0], [0.3, 0], [0.3, 3.2], [2.2, 3.2], [2.5, 2.9], [3.5, 2.9], [3.8, 3.2], [3.8, 4.2], [3.5, 4.5], [2.5, 4.5], [2.2, 4.2], [0.5, 4.2], [-0.3, 3.4]]),
        ring([[-0.2, 5.2], [0.6, 5.2], [0.6, 6.2], [1.8, 6.2], [2.6, 7], [2.6, 8.2], [1.8, 9], [0.6, 9], [-0.2, 8.2]]),
        ring([[3.2, 5.2], [4, 5.2], [4, 6.2], [5.2, 6.2], [6, 7], [6, 8.2], [5.2, 9], [4, 9], [3.2, 8.2]])],
      bumps: [{ x: -0.25, z: 4.15, r: 0.5, h: 0.08 }],
      drains: [{ x: 3, z: 3.7, r: 1.2, depth: 0.3, flat: 0.125 }, { x: 1.2, z: 7.6, r: 1.7, depth: 0.3, flat: 0.125 }, { x: 4.6, z: 7.6, r: 1.7, depth: 0.3 }],
      zones: [{ push: [0.8, 0], poly: rect(0.6, 3.2, 2.2, 4.2) }],
      tubes: [{ a: [3, 3.7], b: [0.2, 5.6], dir: 0, keep: 0, add: 1.2 }, { a: [1.2, 7.6], b: [3.6, 5.6], dir: 0, keep: 0, add: 1.7 }] },
    /* 7. the centrifuge: two arms whirl in the drum, and the way out is round the side. Slip in, slip past, stop
       short of the open corner, then down the shaft, through the last lock and round the baffle to the
       cup, which has the void on two sides */
    { par: 5, sol: [[179,1,1],[38.5,0.45,0],[230,0.8,0],[218.5,0.47,0]], tee: [0, 0.5], cup: [4.8, -1.0], aim0: 0,
      floors: [[[-0.6, 0], [0.6, 0]].concat(ARC(0, 4.2, 2, 162.5, 105, 5), [[3.6, 3.68], [3.6, -1.7], [5.4, -1.7], [5.4, 5.2], [2.4, 5.2]], ARC(0, 4.2, 2, 72, -162.5, 20))],
      walls: [[[5.4, 0.3], [5.4, 3.6]], [[4.9, 5.2], [2.4, 5.2]].concat(ARC(0, 4.2, 2, 72, -162.5, 20), [[-0.6, 0], [0.6, 0]], ARC(0, 4.2, 2, 162.5, 105, 5), [[3.6, 3.68], [3.6, -1.7]]),
        [[2.6, 3.68], [2.6, 4.6]], [[5.4, 3.2], [4.15, 3.2]], [[3.6, 1.9], [4.6, 1.9]], [[5.2, 1.9], [5.4, 1.9]], [[5.4, 0.3], [4.2, 0.3]]],
      movers: [{ kind: 'spin', x: 0, z: 4.2, len: 1.45, w: 1.8, blades: 2, phase: 0, look: 'satellite' }, { kind: 'gate', ax: 4.9, az: 1.9, bx: 4.25, bz: 1.9, len: 0.34, ang: 90, period: 3, phase: 0, rest: 0.3, look: 'airlock' }] },
    /* 8. the wormhole relay: three rooms and no doors. Past the spinning dish into the first hole; round the bulkhead to
       the second; and out into the last room facing away from the cup */
    { par: 5, sol: [[180,0.875,0],[130,1,0],[238.5,0.95,0],[311.5,0.49,0]], tee: [0, 0.4], cup: [-0.3, 5.0], aim0: 0,
      floors: [rect(-0.9, 0, 0.9, 3.2), rect(1.6, 0, 4.6, 3.2), rect(-0.9, 4.1, 4.6, 6.9)],
      walls: [ring(rect(-0.9, 0, 0.9, 3.2)), ring(rect(1.6, 0, 4.6, 3.2)), ring(rect(-0.9, 4.1, 4.6, 6.9)), [[3.1, 3.2], [3.1, 0.75]], [[2.6, 6.9], [2.6, 4.7]], [[1.2, 4.1], [1.2, 6.25]]],
      tubes: [{ a: [0, 2.7], b: [2.3, 0.5], dir: 0 }, { a: [3.85, 2.7], b: [4.0, 4.6], dir: 0 }],
      movers: [{ kind: 'spin', x: 0, z: 1.65, len: 0.6, w: 1.3, blades: 1, phase: 0, look: 'satellite' }] },
    /* 9. the cannon chain: four decks, and a cannon on each that throws the ball one way only, in a long
       slow arc over the rail to the next. It is never where you land, so find each breech in turn; the cup is on top of a little moon */
    { par: 5, sol: [[40,1,0],[150,1,0],[124,1,0],[308.5,0.52,0]], tee: [0.7, 0.6], cup: [-1.7, 9.2], aim0: 0,
      floors: [rect(-1.2, 0, 1.2, 3.0), rect(2.4, 1.0, 6.0, 4.0), rect(2.6, 5.8, 5.6, 8.8), rect(-2.4, 6.0, 1.4, 9.9)],
      walls: [ring(rect(-1.2, 0, 1.2, 3.0)), ring(rect(2.4, 1.0, 6.0, 4.0)), ring(rect(2.6, 5.8, 5.6, 8.8)), [[-2.4, 8.9], [-2.4, 6.0], [1.4, 6.0], [1.4, 9.9], [-0.6, 9.9]], [[-0.6, 9.9], [-0.6, 7.3]]],
      posts: [ALIEN(-1.4, 8.5)], bumps: [{ x: -1.7, z: 9.2, r: 0.4, h: 0.13 }],
      kicks: [{ x: -0.7, z: 2.4, r: 0.28, up: 3.4, v: 2.4, dir: 90 }, { x: 5.0, z: 3.4, r: 0.28, up: 3.4, v: 2.0, dir: 0 }, { x: 3.3, z: 6.5, r: 0.28, up: 3.4, v: 2.0, dir: 270 }] },
    /* 10. the fuel rod drop: tip the ball off the top deck and it rattles down through the deflector vanes into one of
       three bays; then the lock at the bottom, which keeps its own time, and round the bulkhead to the cup */
    { par: 4, crazy: true, sol: [[294,0.875,0],[330,0.99,0]], tee: [0.25, 0.5], cup: [1.2, 9.2], aim0: 0,
      shape: [[-1.6, 0], [1.6, 0], [1.6, 1.6], [1.6, 2.5], [1.6, 3.4], [1.6, 4.3], [1.6, 5.2], [1.6, 9.7], [-1.6, 9.7], [-1.6, 5.2], [-1.6, 4.3], [-1.6, 3.4], [-1.6, 2.5], [-1.6, 1.6]],
      inner: [[[-0.55, 5.3], [-0.55, 6.3]], [[0.55, 5.3], [0.55, 6.3]], [[1.6, 7.6], [-0.7, 7.6]], [[-1.3, 7.6], [-1.6, 7.6]], [[0.1, 9.7], [0.1, 8.2]],
        [[-1.25, 2.45], [-1, 2.2], [-0.75, 2.45]], [[-0.25, 2.45], [0, 2.2], [0.25, 2.45]], [[0.75, 2.45], [1, 2.2], [1.25, 2.45]], [[-0.75, 3.35], [-0.5, 3.1], [-0.25, 3.35]], [[0.25, 3.35], [0.5, 3.1], [0.75, 3.35]], [[-1.25, 4.25], [-1, 4], [-0.75, 4.25]], [[-0.25, 4.25], [0, 4], [0.25, 4.25]], [[0.75, 4.25], [1, 4], [1.25, 4.25]]],
      tiers: [{ poly: rect(-1.72, -0.12, 1.72, 1.6), h: 1.6 }],
      ramps: [{ x0: -1.72, z0: 1.6, x1: 1.72, z1: 5.2, axis: 'z', h0: 1.6, h1: 0 }],
      movers: [{ kind: 'gate', ax: -1.0, az: 7.6, bx: -0.35, bz: 7.6, len: 0.33, ang: 90, period: 3, phase: 0, rest: 0.3, look: 'airlock' }] },
    /* 11. the coolant loop: a long S-bend green, a hump at the first turn, a hollow at the second, no rail on the outside of the
       big bend, and the cup up on the far lobe */
    { par: 3, sol: [[355.5,0.945,0],[38.5,0.76,0]], tee: [0, 0.5], cup: [1.6, 12.2],
      floors: [[[-1.4, 0], [1.4, 0], [2.2, 3], [1.2, 5.4], [-0.6, 6.6], [-1, 8.2], [0.4, 10.4], [2.6, 11], [3.4, 12.4], [1.8, 13.4], [-1, 13], [-2.8, 11], [-3.2, 8], [-2.6, 5.6], [-0.8, 4], [-1.6, 2]]],
      walls: [[[-2.6, 5.6], [-0.8, 4], [-1.6, 2], [-1.4, 0], [1.4, 0], [2.2, 3], [1.2, 5.4], [-0.6, 6.6], [-1, 8.2], [0.4, 10.4], [2.6, 11]], [[1.8, 13.4], [-1, 13], [-2.8, 11]]],
      tiers: [{ poly: rect(-4, -1, 4, 14), h: 0, sx: 0.06, sz: 0 }],
      bumps: [{ x: 0.3, z: 2.6, r: 1.2, h: 0.24 }, { x: -1.8, z: 7, r: 1.4, h: -0.3 }, { x: -0.3, z: 11.4, r: 1.3, h: 0.32 }],
      zones: [{ surf: 'sand', poly: CIRC(0.6, 12.1, 0.5) }, { surf: 'sand', poly: CIRC(-2.05, 10.9, 0.6) }] },
    /* 12. the comet: a lake of ice with no shore, where nothing slows down, and patches of comet dust where it does. Send
       the ball from patch to patch round the rocks, just hard enough to stop on the next one; the cup is on the last */
    { par: 4, sol: [[342,0.325,0],[38.88,0.12,0]], tee: [0, 0.6], cup: [0.3, 9.1], aim0: 0,
      floors: [rect(-2.4, 0, 2.4, 10.4)],
      walls: [[[-2.4, 1.2], [-2.4, 0], [2.4, 0], [2.4, 1.2]]],
      zones: [{ surf: 'sand', poly: CIRC(1.5, 3.9, 0.7) }, { surf: 'sand', poly: CIRC(-1.5, 6.4, 0.7) }, { surf: 'ice', poly: CIRC(0.3, 9.1, 0.8).reverse().concat([[0.3, 10.4], [2.4, 10.4], [2.4, 1.3], [-2.4, 1.3], [-2.4, 10.4], [0.3, 10.4]]) }],
      posts: [PLANET(0, 2.5, 0.44), PLANET(-1.15, 2.9, 0.4), PLANET(-0.7, 4.3, 0.36), PLANET(0.7, 5.7, 0.4), PLANET(-0.9, 7.8, 0.36), PLANET(1.1, 7.7, 0.36)] },
    /* 13. power up: the cup is on a rock across the gap and nothing to leap from. The switch in the control room
       brings up the launch pad, and the net behind the rock; then come back out, and leap */
    { par: 5, sol: [[210,0.925,0],[220,0.825,0],[240,0.825,0],[-0.49,0.62,0]], tee: [0.7, 0.5], cup: [0.3, 9.6], aim0: 0,
      floors: [rect(-1.3, 0, 1.3, 4.6), rect(-3.8, 2.6, -1.3, 4.6), rect(-0.6, 4.6, 0.6, 7.4), rect(-1.3, 8.1, 1.3, 10.6)],
      walls: [[[-0.6, 7.4], [-0.6, 4.6], [-3.8, 4.6], [-3.8, 2.6], [-1.3, 2.6], [-1.3, 0], [1.3, 0], [1.3, 4.6], [0.6, 4.6], [0.6, 7.4]], [[1.3, 1.9], [0.2, 1.9]], [[-1.3, 2.6], [-1.3, 3.2]], [[-1.3, 3.85], [-1.3, 4.6]], [[-2.5, 4.6], [-2.5, 3.4]],
        [[-1.3, 10.3], [-1.3, 10.6], [-1.15, 10.6]], [[1.15, 10.6], [1.3, 10.6], [1.3, 10.3]]],
      kicks: [{ x: 0, z: 6.85, r: 0.5, up: 1.6, on: 0 }],
      keys: [{ x: -3.4, z: 4.1, r: 0.18 }], doors: [{ line: [[-1.15, 10.6], [1.15, 10.6]], on: 0 }] },
    /* 14. the terraced green: three broad terraces climbing to the back, joined by full-width ramps, nothing at the
       sides or the back, and the cup on the crown of the last one, which sheds a careless ball */
    { par: 2, sol: [[0.85,0.87,0]], tee: [0, 0.5], cup: [-0.3, 11.7],
      floors: [[[-1.6, 0], [1.6, 0], [2.2, 1], [2.2, 12.6], [1.2, 13.6], [-1.2, 13.6], [-2.2, 12.6], [-2.2, 1]]],
      walls: [[[2.2, 3.4], [2.2, 1], [1.6, 0], [-1.6, 0], [-2.2, 1], [-2.2, 3.4]], [[-2.2, 10.2], [-2.2, 12.6]], [[2.2, 12.6], [2.2, 10.2]]],
      tiers: [{ poly: rect(-3, 4.6, 3, 9), h: 0.2 }, { poly: rect(-3, 9.8, 3, 14), h: 0.4 }],
      ramps: [{ x0: -2.6, z0: 3.6, x1: 2.6, z1: 4.6, axis: 'z', h0: 0, h1: 0.2 }, { x0: -2.6, z0: 9, x1: 2.6, z1: 9.8, axis: 'z', h0: 0.2, h1: 0.4 }],
      bumps: [{ x: 0.6, z: 6.8, r: 1.3, h: 0.24 }, { x: -1.2, z: 7.6, r: 1.1, h: -0.2 }, { x: -0.3, z: 11.7, r: 1.4, h: 0.14 }, { x: -0.4, z: 2.4, r: 1.2, h: 0.16 }],
      zones: [{ surf: 'sand', poly: CIRC(-1.0, 10.4, 0.55) }] },
    /* 15. the hairpins: each turn is open to the void on the outside, with a small moon at the inside corner to swing
       the ball round into the next lane */
    { par: 5, sol: [[36,0.875,0],[170,0.375,0],[10,0.905,0]], tee: [0, 0.5], cup: [4.0, 5.0], aim0: 0,
      floors: [rect(-0.6, 0, 0.6, 3.6), rect(-0.6, 3.6, 2.6, 5.3), rect(1.4, 1.0, 2.6, 3.6), rect(1.4, -0.7, 4.6, 1.0), rect(3.4, 1.0, 4.6, 5.8), CIRC(1.0, 3.5, 0.44), CIRC(3.0, 1.1, 0.44)],
      walls: [[[-0.6, 4.6], [-0.6, 3.6], [-0.6, 0], [0.6, 0], [0.6, 3.1]], [[1.4, 3.1], [1.4, 1.0], [1.4, -0.7]], [[2.6, 1.5], [2.6, 3.6], [2.6, 5.3]], [[3.4, 1.5], [3.4, 5.8], [4.6, 5.8], [4.6, 1.0], [4.6, 0.0]]],
      wells: [{ x: 1.0, z: 3.5, r: 1.5, a: 2.4 }, { x: 3.0, z: 1.1, r: 1.5, a: 2.4 }],
      posts: [PLANET(1.0, 3.5, 0.3), PLANET(3.0, 1.1, 0.3), ALIEN(4.1, 4.2)] },
    /* 16. the gauntlet: three locks with no rails between them, the first and the last on their own beat; then the berth is round the corner
       and an alien has the best line to it */
    { par: 5, sol: [[60,0.925,1.5],[47,0.625,0],[48.5,0.615,0]], tee: [0.9, 0.5], cup: [3.7, 8.9], aim0: 0,
      floors: [rect(-1.5, 0, 1.5, 7.8), rect(-1.5, 7.8, 4.5, 9.7)],
      walls: [[[-1.5, 1.4], [-1.5, 0], [1.5, 0], [1.5, 1.4]], [[1.5, 2.2], [-0.58, 2.2]], [[-1.28, 2.2], [-1.5, 2.2], [-1.5, 3.2]], [[1.5, 3.8], [1.5, 4.6], [1.38, 4.6]], [[0.68, 4.6], [-1.5, 4.6]], [[1.5, 7.0], [-0.58, 7.0]], [[-1.28, 7.0], [-1.5, 7.0], [-1.5, 9.7], [2.6, 9.7]], [[1.5, 7.0], [1.5, 7.8], [4.5, 7.8]]],
      posts: [ALIEN(2.6, 8.6)],
      movers: [{ kind: 'gate', ax: -0.93, az: 2.2, bx: -0.2, bz: 2.2, len: 0.38, ang: 90, period: 3.2, phase: 0, rest: 0.35, look: 'laser' },
        { kind: 'gate', ax: -0.93, az: 7.0, bx: -0.2, bz: 7.0, len: 0.38, ang: 90, period: 3.2, phase: 3, rest: 0.35, look: 'laser' }] },
    /* 17. reactor pinball: up the plunger lane, round the hood and down through the bumpers into the drain dish between
       the flippers; it drops you on the launch deck for the jump to the cup hall. Too soft and it rolls back */
    { par: 4, crazy: true, sol: [[336,0.875,0],[19.5,0.555,0],[208.5,0.825,0],[19.5,1,0]], tee: [1.6, 0.5], cup: [-3.4, 8.1], aim0: 0,
      floors: [[[-2, 0], [2, 0], [2, 4.9], [1.6, 5.5], [1.0, 5.8], [-1.0, 5.8], [-1.6, 5.5], [-2, 4.9]], rect(-4.7, 0, -3.1, 3.2), rect(-5.2, 3.6, -2.8, 8.7)],
      walls: [ring([[-2, 0], [2, 0], [2, 1.2], [2, 2.7], [2, 4.0], [2, 4.9], [1.6, 5.5], [1.0, 5.8], [-1.0, 5.8], [-1.6, 5.5], [-2, 4.9], [-2, 4.0], [-2, 2.7], [-2, 1.2]]),
        [[1.2, 0], [1.2, 1.2], [1.2, 2.7], [1.2, 4.0]], [[-2, 2.5], [-0.9, 1.5]], [[1.2, 2.5], [0.1, 1.5]], ...box(-4.7, 0, -3.1, 3.2, 'n'), [[-5.2, 3.6], [-5.2, 5.4]], [[-5.2, 7.4], [-5.2, 8.7], [-2.8, 8.7], [-2.8, 3.6]], [[-5.2, 5.4], [-3.45, 5.4]], [[-2.8, 6.8], [-4.55, 6.8]]],
      tiers: [{ poly: rect(-2.12, 1.2, 2.12, 5.92), h: -0.276, sz: 0.23 }],
      ramps: [{ x0: -4.7, z0: 2.4, x1: -3.1, z1: 3.2, axis: 'z', h0: 0, h1: 0.14 }],
      drains: [{ x: -0.4, z: 0.6, r: 0.5, depth: 0.07, flat: 0.13 }],
      posts: [ALIEN(-0.4, 4.3, 1.4), ALIEN(-1.15, 3.7, 1.4), ALIEN(0.35, 3.7, 1.4), ALIEN(-0.4, 3.0, 1.4), ALIEN(-3.9, 4.6)], bumps: [{ x: -3.4, z: 8.1, r: 0.36, h: 0.14 }],
      tubes: [{ a: [-0.4, 0.6], b: [-3.9, 0.5], dir: 0, keep: 0, add: 0.9 }] },
    /* 18. the black hole: the mass driver throws you over the void; swing round the last planet; wake the bridge; and
       at the end of it the great funnel turns, with rocks still falling round it, and the cup is at the bottom */
    { par: 6, crazy: true, sol: [[216,0.625,0],[57,0.75,0],[0,0.575,0],[58.5,0.72,0]], tee: [-0.45, 0.5], cup: [-0.6, 13.6], aim0: 0,
      floors: [rect(-0.9, 0, 0.9, 3.2), [[-1.6, 5.4], [5.4, 5.4], [5.4, 9.2], [3.4, 9.2], [3.4, 7.8], [-1.6, 7.8]], CIRC(-0.6, 13.6, 2.2, 36), rect(1.4, 12.9, 4.4, 14.3)],
      walls: [[[-0.9, 3.2], [-0.9, 0], [0.9, 0], [0.9, 3.2]], [[-1.6, 5.4], [-1.6, 7.8], [0.4, 7.8]], [[5.4, 6.4], [5.4, 9.2]], [[3.4, 7.8], [3.4, 9.2]], [[0.2, 5.4], [3.0, 5.4]], [[4.4, 12.9], [4.4, 14.3], [1.5, 14.3]], ARC(-0.6, 13.6, 2.2, 72, -252, 32)],
      kicks: [{ x: 0.4, z: 2.6, r: 0.24, up: 2.4, v: 2.9, dir: 0 }],
      wells: [{ x: 2.2, z: 7.0, r: 1.4, a: 2.4 }], posts: [PLANET(2.2, 7.0)], zones: [SLICK(2.2, 7.0, 1.4)],
      keys: [{ x: 3.8, z: 8.8, r: 0.16 }], bridges: [{ poly: rect(4.0, 9.19, 5.0, 12.91), on: 0 }],
      drains: [{ x: -0.6, z: 13.6, r: 2.0, depth: 0.35 }],
      movers: [0, 1, 2].map(i => ({ kind: 'orbit', x: -0.6, z: 13.6, rx: 1.45, rz: 1.45, r: 0.2, w: 1.1, phase: i * 2.0944, look: 'asteroid' })) }
] });
}
