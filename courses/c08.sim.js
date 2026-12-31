/* world 8, space station: low gravity (0.427) so slopes and air float, grippy felt so rolls feel
   like Earth. Ramp jumps over the void between floating decks, crater bowls, alien bumpers,
   drifting asteroids, airlock gates, teleporter tubes and an orbiting satellite.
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
  /* a planet to swing round: the globe stands in the middle of its pull, in a slick ring that keeps the ball's speed;
     close in there is felt again, so a ball that falls in stops soon */
  const PLANET = (x, z, r = 0.36) => ({ x, z, r, top: 0.45, look: 'planet' });
  const CIRC = (x, z, r, n = 28) => Array.from({ length: n + 1 }, (_, i) => [x + r * dsin(i * 2 * Math.PI / n), z + r * dcos(i * 2 * Math.PI / n)]);
  const SLICK = (x, z, r, r0 = 0.62) => ({ surf: 'fast', poly: CIRC(x, z, r).concat(CIRC(x, z, r0).reverse()) });
  registerWorld(8, { g: 0.427, feltMu: 0.19, holes: [
    /* 1. first orbit: the lane is shut ahead and the green is round the corner; go past the planet at a stroll and
       its pull swings the ball round to it. Too slow and it falls in, too fast and it is off into space */
    { par: 3, sol: [[321,1,0],[311,0.52,0]], tee: [0, 0.5], cup: [4.5, 7.25], aim0: 0,
      floors: [[[-0.6, 0], [0.6, 0], [0.6, 1.9], [2.4, 1.9], [2.4, 3.7], [5.2, 3.7], [5.2, 7.9], [3.8, 7.9], [3.8, 5.3], [-0.9, 5.3], [-0.9, 1.9], [-0.6, 1.9]]],
      walls: [[[-0.9, 2.6], [-0.9, 1.9], [-0.6, 1.9], [-0.6, 0], [0.6, 0], [0.6, 1.9], [2.4, 1.9], [2.4, 3.7], [5.2, 3.7]], [[5.2, 5.3], [5.2, 7.9], [3.8, 7.9], [3.8, 5.3], [1.8, 5.3]], [[3.8, 6.0], [4.2, 6.0]], [[4.75, 6.0], [5.2, 6.0]]],
      wells: [{ x: 0.95, z: 3.5, r: 1.4, a: 2.5 }], zones: [SLICK(0.95, 3.5, 1.4)], posts: [PLANET(0.95, 3.5)] },
    /* 2. lunar fairway: a long green over a broad ridge and into a swale, the whole deck leaning left, and two pans
       of moon dust before the cup: thread them, or die in one */
    { par: 2, sol: [[7.5,0.945,0]], tee: [0, 0.5], cup: [-1.1, 11.5],
      shape: [[-1.4, 0], [1.4, 0], [2.2, 1.6], [2.6, 4.5], [2.5, 9.5], [1.6, 12.2], [0, 13.0], [-1.8, 12.4], [-2.6, 9.8], [-2.4, 4], [-2, 1.4]],
      tiers: [{ poly: rect(-3, -1, 3, 14), h: 0, sx: 0.08, sz: 0 }],
      bumps: [{ x: 0.7, z: 4.6, r: 1.5, h: 0.4 }, { x: -1.4, z: 7.4, r: 1.3, h: -0.28 }, { x: -0.1, z: 10.3, r: 1.0, h: 0.2 }],
      zones: [{ surf: 'sand', poly: CIRC(-1.75, 9.5, 0.65) }, { surf: 'sand', poly: CIRC(-0.25, 9.7, 0.65) }] },
    /* 3. moon hop: three craters punched clean through the deck and a pad before each; the right pace hops all
       three in one go, or stop on every step and hop them one by one */
    { par: 4, sol: [[178,0.63,0],[48.5,0.855,0]], tee: [0, 0.4], cup: [2.5, 9.6], aim0: 0,
      floors: [rect(-0.6, 0, 0.6, 1.85), rect(-0.6, 2.6, 0.6, 4.35), rect(-0.6, 5.1, 0.6, 6.85), [[-0.6, 7.6], [0.6, 7.6], [0.6, 8.7], [3.2, 8.7], [3.2, 10.3], [-0.6, 10.3]]],
      walls: [...box(-0.6, 0, 0.6, 1.85, 'n'), [[-0.6, 2.6], [-0.6, 4.35]], [[0.6, 2.6], [0.6, 4.35]], [[-0.6, 5.1], [-0.6, 6.85]], [[0.6, 5.1], [0.6, 6.85]], [[0.6, 7.6], [0.6, 8.7], [3.2, 8.7], [3.2, 10.3], [-0.6, 10.3], [-0.6, 7.6]]],
      kicks: [{ x: 0, z: 1.45, r: 0.26, up: 1.5 }, { x: 0, z: 3.95, r: 0.26, up: 1.5 }, { x: 0, z: 6.45, r: 0.26, up: 1.5 }],
      posts: [ALIEN(1.3, 9.3)] },
    /* 4. the serpentine: angled boards in the corners turn the ball round, up one lane, down the next, up the last;
       but the middle lane has a square end, and an alien keeps the door to the last room */
    { par: 4, sol: [[0,0.95,0],[290,1,0],[320.5,1,0]], tee: [0, 0.5], cup: [5.4, 5.4], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0], [0.6, 4.6], [1.2, 4.6], [1.2, 0], [4.2, 0], [4.2, 4.6], [6.0, 4.6], [6.0, 5.8], [3, 5.8], [3, 1.2], [2.4, 1.2], [2.4, 4.6], [1.2, 5.8], [0.6, 5.8], [-0.6, 4.6]],
      inner: [[[1.2, 2.6], [1.65, 2.6]], [[2.4, 3.2], [2.05, 3.2]], [[3, 2.6], [3.65, 2.6]]],
      posts: [ALIEN(4.6, 5.2)] },
    /* 5. the double slingshot: the first planet swings the ball one way, the second swings it back, and only that S
       goes through the slit; then the hatch, past the thruster on a deck with no end wall, and back up into the dock,
       which is open on the far side of the cup */
    { par: 4, sol: [[19,0.575,0],[110,0.55,0],[125.5,0.595,0]], tee: [0, 0.5], cup: [4.2, 5.5], aim0: 0,
      floors: [[[-0.6, 0], [0.6, 0], [0.6, 1.2], [1.8, 1.2], [1.8, 7.5], [3.7, 7.5], [3.7, 5.0], [5.2, 5.0], [5.2, 9.6], [-1.8, 9.6], [-1.8, 1.2], [-0.6, 1.2]]],
      walls: [[[-1.8, 1.8], [-1.8, 1.2], [-0.6, 1.2], [-0.6, 0], [0.6, 0], [0.6, 1.2], [1.8, 1.2], [1.8, 4.55]], [[1.8, 7.0], [1.8, 7.5], [3.7, 7.5], [3.7, 5.0], [5.2, 5.0]], [[5.2, 6.6], [5.2, 7.5]], [[4.0, 9.6], [-1.8, 9.6], [-1.8, 7.5], [-1.8, 4.55], [-1.8, 4.1]],
        [[-1.8, 4.55], [-0.6, 4.55]], [[1.8, 7.5], [-0.5, 7.5]], [[-1.1, 7.5], [-1.8, 7.5]], [[1.3, 9.6], [1.3, 8.0]], [[3.7, 6.9], [4.55, 6.9]]],
      wells: [{ x: 0.3, z: 3.1, r: 1.35, a: 2.4 }, { x: -0.3, z: 6.0, r: 1.35, a: 2.4 }, { x: 3.1, z: 8.9, r: 1.0, a: -2 }],
      zones: [SLICK(0.3, 3.1, 1.35), SLICK(-0.3, 6.0, 1.35)],
      posts: [PLANET(0.3, 3.1), PLANET(-0.3, 6.0), ALIEN(4.75, 6.1)] },
    /* 6. the docking bay: two airlocks to time, then the clamp switch in the corner of the inner lock lets the last
       door go; then along the berth, which has no end wall */
    { par: 5, sol: [[192,0.675,0],[123,0.75,0],[320,1,0],[288.5,0.49,0]], tee: [1.02, 0.5], cup: [4.0, 8.3], aim0: -14,
      floors: [[[-1.4, 0], [1.4, 0], [1.4, 6.6], [4.8, 6.6], [4.8, 9.0], [-1.4, 9.0]]],
      walls: [[[4.8, 6.6], [1.4, 6.6], [1.4, 0], [-1.4, 0], [-1.4, 9.0], [2.6, 9.0]], [[1.4, 2.3], [0.83, 2.3]], [[0.27, 2.3], [-1.4, 2.3]], [[1.4, 4.4], [0.28, 4.4]], [[-0.28, 4.4], [-1.4, 4.4]], [[1.4, 6.6], [-0.37, 6.6]], [[-0.93, 6.6], [-1.4, 6.6]], [[1.4, 6.6], [1.4, 7.7]], [[2.6, 9.0], [2.6, 7.25]]],
      keys: [{ x: 1.0, z: 5.0, r: 0.14 }], doors: [{ line: [[-0.93, 6.6], [-0.37, 6.6]], off: 0 }],
      posts: [ALIEN(3.5, 7.6)],
      movers: [{ kind: 'gate', ax: 0.55, az: 2.3, bx: -0.15, bz: 2.3, len: 0.33, ang: 90, period: 3.2, phase: 0, rest: 0.3, look: 'airlock' },
        { kind: 'gate', ax: 0, az: 4.4, bx: 0.7, bz: 4.4, len: 0.33, ang: 90, period: 3.2, phase: 4.6, rest: 0.3, look: 'laser' }] },
    /* 7. the engine bell: the cup is inside, its back is to you, and both of its mouths, round the side and round
       the back, have a thruster blowing out of them. Dead straight and firm goes in over the top; a timid one is blown away, and there is no wall
       behind the bell for a wild one */
    { par: 4, sol: [[78,0.875,0],[41.5,0.425,0],[-58.11,0.13,0]], tee: [1.5, 0.6], cup: [0, 5.6], aim0: 0,
      floors: [rect(-2.7, 0, 2.7, 8.6)],
      walls: [[[2.7, 8.6], [2.7, 0], [-2.7, 0], [-2.7, 8.6]], [[2.7, 1.8], [-1.6, 1.8]], [[-2.2, 1.8], [-2.7, 1.8]], ARC(0, 5.6, 1.22, 132, 348, 18), ARC(0, 5.6, 1.22, 12, 108, 8)],
      wells: [0, 120].map(a => ({ x: 1.75 * dsin(a * Math.PI / 180), z: 5.6 + 1.75 * dcos(a * Math.PI / 180), r: 0.85, a: -1.5 })) },
    /* 8. the sea of tranquility: a long green that swings left round one crater and right round the next, with a ridge
       across its waist; then a pan of moon dust on the last straight line; and only two putts read well make par */
    { par: 2, sol: [[3,1,0],[281.5,0.615,0]], tee: [0, 0.5], cup: [-1.6, 12.4], aim0: 12,
      shape: [[-1.3, 0], [1.3, 0], [2.6, 2.2], [3.4, 5], [2.9, 7.4], [1.2, 9], [0.8, 10.4], [0.6, 12.6], [-1.2, 13.8], [-3.0, 13], [-3.2, 10.6], [-2.2, 8.2], [-0.4, 6.8], [0.3, 5.2], [-0.4, 3.2], [-1.4, 1.6]],
      tiers: [{ poly: rect(-4, -1, 4, 15), h: 0, sx: -0.07, sz: 0.01 }],
      bumps: [{ x: 1.2, z: 3.6, r: 1.3, h: -0.28 }, { x: 0.6, z: 8.0, r: 1.3, h: 0.36 }, { x: -2.3, z: 10.4, r: 1.2, h: -0.26 }, { x: -0.7, z: 11.5, r: 0.9, h: 0.24 }],
      zones: [{ surf: 'sand', poly: CIRC(-1.3, 10.6, 0.75) }] },
    /* 9. greenhouse dogleg: a long green bending right round a broad shoulder, rising to the back */
    { par: 2, sol: [[12,0.875,0]], tee: [0, 0.5], cup: [5.2, 9.9], aim0: 20,
      shape: [[-1.4, 0], [1.4, 0], [1.6, 5], [3, 7.4], [6, 8.2], [6.6, 10], [5, 11.4], [1.6, 11], [-0.6, 9.6], [-1.6, 6.4]],
      tiers: [{ poly: rect(-2, -1, 7, 12), h: 0, sx: -0.07, sz: 0.04 }],
      bumps: [{ x: 0.9, z: 6.8, r: 1.5, h: 0.4 }, { x: 3.4, z: 9.4, r: 1.0, h: -0.28 }, { x: -0.3, z: 3.4, r: 1.4, h: 0.24 }] },
    /* 10. moonfall steps: tip the ball off the top and it bounces down the stairs in slow motion to the far landing;
       turn, and send it down the second flight, where a thruster blows across the way; then in at the
       slit and up the last lock, where the cup sits on top of a little moon of its own */
    { par: 4, sol: [[344,0.745,0],[121.5,1,0],[90.3,0.23,0]], tee: [0, 0.5], cup: [7.9, 7.8], aim0: 0,
      shape: [[-0.7, 0], [0.7, 0], [0.7, 1.6], [0.7, 2.3], [0.7, 3], [0.7, 3.7], [0.7, 4.4], [0.7, 5.9], [1.4, 5.9], [2.1, 5.9], [2.8, 5.9], [3.5, 5.9], [3.5, 4.6], [8.5, 4.6], [8.5, 8.4], [7.1, 8.4], [7.1, 6.1],
        [6.7, 6.1], [6.7, 8.4], [3.5, 8.4], [3.5, 7.1], [2.8, 7.1], [2.1, 7.1], [1.4, 7.1], [0.7, 7.1], [-0.7, 7.1], [-0.7, 4.4], [-0.7, 3.7], [-0.7, 3], [-0.7, 2.3], [-0.7, 1.6]],
      inner: [[[4.6, 4.6], [4.6, 5.6]], [[0.55, 5.9], [0.55, 6.5]], [[6.7, 6.1], [6.7, 5.25]]],
      tiers: [{ poly: rect(-0.82, -0.12, 0.82, 1.6), h: 1.6 }, { poly: rect(-0.82, 1.6, 0.82, 2.3), h: 1.4 }, { poly: rect(-0.82, 2.3, 0.82, 3), h: 1.2 },
        { poly: rect(-0.82, 3, 0.82, 3.7), h: 1 }, { poly: rect(-0.82, 3.7, 0.82, 4.4), h: 0.8 }, { poly: rect(-0.82, 4.4, 0.82, 5.78), h: 0.8 }, { poly: rect(-0.82, 5.78, 0.7, 7.22), h: 0.8 },
        { poly: rect(0.7, 5.78, 1.4, 7.22), h: 0.6 }, { poly: rect(1.4, 5.78, 2.1, 7.22), h: 0.4 }, { poly: rect(2.1, 5.78, 2.8, 7.22), h: 0.2 }],
      wells: [{ x: 5.5, z: 6.8, r: 1.3, a: -2.3 }], bumps: [{ x: 7.9, z: 7.8, r: 0.4, h: 0.15 }] },
    /* 11. the coaster: two loops stand across the lane where the bulkheads shut it, and only speed goes over the top.
       One full, dead straight putt rides both and the banked end throws it over the switch; then back down through the last loop */
    { par: 5, crazy: true, sol: [[-1.5,0.95,0],[170,0.8,0],[220,1,0],[15.17,0.18,0]], tee: [0, 0.5], cup: [6.2, 5.2], aim0: 0,
      shape: [[-0.6, 0], [0.9, 0], [0.9, 7.6], [2.9, 7.6], [2.9, 0.4], [6.8, 0.4], [6.8, 5.8], [5.4, 5.8], [5.4, 2.5], [4.4, 2.5], [4.4, 9.1], [0.6, 9.1], [-0.6, 7.9]],
      inner: [[[0.9, 2.06], [0.15, 2.92], [-0.6, 3.79]], [[-0.6, 4.9], [0.15, 5.77], [0.9, 6.64]], [[4.4, 4.12], [3.65, 4.98], [2.9, 5.85]], [[4.4, 0.4], [4.4, 1.2]], [[4.4, 1.8], [4.4, 2.5]], [[5.4, 3.4], [6.25, 3.4]]],
      keys: [{ x: 3.2, z: 7.95, r: 0.15 }], doors: [{ line: [[2.9, 7.6], [4.4, 7.6]], off: 0 }],
      tubes: [{ a: [0, 2.79], b: [0.3, 3.05], dir: 0, loop: 0.45, min: 2.2, keep: 0.92 }, { a: [0.3, 5.64], b: [0, 5.9], dir: 0, loop: 0.45, min: 2.2, keep: 0.92 }, { a: [3.8, 5.11], b: [3.5, 4.85], dir: 180, loop: 0.5, min: 2.4, keep: 0.5 }],
      posts: [ALIEN(5.9, 4.5)] },
    /* 12. the wormhole: it waits at the top of a rise that rolls a short putt back, and it sorts by speed. Just over
       the brow drops you on the cup's side; firm, with a crack to hop; hard, at the outpost with two gaps to jump */
    { par: 6, sol: [[118.5,0.93,0],[20,0.75,0],[60,0.25,0],[332.5,0.52,0]], tee: [-3.1, 0.65], cup: [5.3, 6.9], aim0: 90,
      floors: [[[-3.6, 0], [0.65, 0], [0.65, 5.2], [-0.65, 5.2], [-0.65, 1.3], [-3.6, 1.3]], rect(1.5, 0, 3.5, 2.6), rect(1.5, 3.5, 5.7, 5.6), rect(1.5, 6.1, 5.7, 8.9)],
      walls: [ring([[-3.6, 0], [0.65, 0], [0.65, 3.0], [0.65, 4.4], [0.65, 5.2], [-0.65, 5.2], [-0.65, 4.4], [-0.65, 3.0], [-0.65, 1.3], [-3.6, 1.3]]), ...box(1.5, 0, 3.5, 2.6, 'n'), [[1.5, 3.5], [1.5, 5.6], [4.2, 5.6]], [[5.7, 5.6], [5.7, 3.5]], [[4.2, 6.1], [1.5, 6.1], [1.5, 8.9], [5.7, 8.9], [5.7, 8.0]], [[4.0, 6.1], [4.0, 8.35]], [[0.65, 1.9], [-0.1, 1.9]]],
      tiers: [{ poly: rect(-0.77, 4.4, 0.77, 5.32), h: 0.3 }], ramps: [{ x0: -0.77, z0: 3.0, x1: 0.77, z1: 4.4, axis: 'z', h0: 0, h1: 0.3 }],
      kicks: [{ x: 2.5, z: 2.2, r: 0.2, up: 1.5 }, { x: 4.9, z: 5.15, r: 0.34, up: 1.5 }],
      tubes: [{ a: [0, 4.75], b: [2.0, 0.45], dir: 0, keep: 0.5, outs: [{ under: 1.1, b: [2.2, 8.1], dir: 90 }, { under: 2.0, b: [1.95, 4.0], dir: 90 }] }],
      posts: [ALIEN(4.8, 7.7)] },
    /* 13. skipping stones: hit it hard and flat and the ball skims pad to pad over the void to the far deck;
       lose your nerve and it drops between them. The gantry on the left is the long safe walk */
    { par: 3, crazy: true, sol: [[181.5,0.925,0],[-53.61,0.32,0]], tee: [0, 0.5], cup: [-2.0, 8.8], aim0: 0,
      floors: [[[-0.6, 0], [2.6, 0], [2.6, 8.0], [1.6, 8.0], [1.6, 0.9], [0.6, 0.9], [0.6, 2.2], [-0.6, 2.2]],
        rect(-0.4, 2.6, 0.4, 3.35), rect(-0.4, 3.7, 0.4, 4.45), rect(-0.4, 4.8, 0.4, 5.55), rect(-0.4, 5.9, 0.4, 6.65), [[-2.7, 7.05], [0.6, 7.05], [0.6, 8.0], [2.6, 8.0], [2.6, 9.4], [-2.7, 9.4]]],
      walls: [[[-0.6, 2.2], [-0.6, 0], [2.6, 0], [2.6, 4], [2.6, 9.4], [-2.7, 9.4], [-2.7, 7.05]], [[0.6, 2.2], [0.6, 0.9], [1.6, 0.9], [1.6, 4], [1.6, 8.0], [0.6, 8.0], [0.6, 7.05]], [[-0.75, 7.95], [-0.75, 9.4]]],
      tiers: [{ poly: rect(-0.72, -0.12, 2.72, 2.4), h: 0.4 }, { poly: rect(-0.6, 2.4, 0.6, 3.5), h: 0.32 }, { poly: rect(-0.6, 3.5, 0.6, 4.6), h: 0.24 }, { poly: rect(-0.6, 4.6, 0.6, 5.7), h: 0.16 }, { poly: rect(-0.6, 5.7, 0.6, 6.8), h: 0.08 }],
      ramps: [{ x0: 1.48, z0: 2.4, x1: 2.72, z1: 6.4, axis: 'z', h0: 0.4, h1: 0 }] },
    /* 14. skee ball: up the rise and over the gap, skip down the lane, roll back off the backboard into the
       bullseye crater, and its teleporter drops you by the cup; the side craters leave a long putt */
    { par: 2, auto: true, crazy: true, sol: [[0,0.66,0]], tee: [0, 0.5], cup: [3.6, 6.2], aim0: 0,
      floors: [rect(-0.6, 0, 0.6, 3), rect(-1.5, 3.7, 1.5, 8.2), rect(2.4, 3.6, 4.8, 7)],
      walls: [...box(-0.6, 0, 0.6, 3, 'n'), [[-1.5, 3.7], [-1.5, 6.6], [-1.5, 7.2], [-1.5, 7.7], [-1.5, 8.2], [1.5, 8.2], [1.5, 7.7], [1.5, 7.2], [1.5, 6.6], [1.5, 3.7]],
        ring(rect(2.4, 3.6, 4.8, 7))],
      tiers: [DECK(-1.5, 3.7, 1.5, 6.6, 0.12)],
      ramps: [{ x0: -0.6, z0: 2, x1: 0.6, z1: 3, axis: 'z', h0: 0, h1: 0.4 }, { x0: -1.62, z0: 3.7, x1: 1.62, z1: 4.3, axis: 'z', h0: 0.3, h1: 0.12 },
        { x0: -1.62, z0: 6.6, x1: 1.62, z1: 8.32, axis: 'z', h0: 0.12, h1: 1.152 }],
      bumps: [{ x: 0.85, z: 4.9, r: 0.4, h: -0.14 }, { x: -0.85, z: 4.9, r: 0.4, h: -0.14 }, { x: 0, z: 5.9, r: 0.5, h: -0.2 }, { x: 3.6, z: 6.2, r: 0.5, h: -0.08 }],
      tubes: [{ a: [0, 5.9], b: [3.6, 4.1], dir: 0, keep: 0, add: 1.65 }, { a: [0.85, 4.9], b: [4.3, 4.1], dir: 0, keep: 0.5, add: 0.3 },
        { a: [-0.85, 4.9], b: [2.9, 4.1], dir: 0, keep: 0.5, add: 0.3 }] },
    /* 15. the asteroid belt: rock streams across the deck and nothing at the sides. Pick the moment and find the
       first door; pick another for the second; then swing round the planet and slip between the moons of the cup */
    { par: 5, crazy: true, sol: [[144,0.625,0],[353,0.625,0],[36,0.855,0]], tee: [-0.9, 0.6], cup: [4.5, 8.4], aim0: 0,
      floors: [[[-1.9, 0], [1.9, 0], [1.9, 7.0], [5.7, 7.0], [5.7, 9.7], [-1.9, 9.7]]],
      walls: [[[-1.9, 1.5], [-1.9, 0], [1.9, 0], [1.9, 1.5]], [[-1.9, 3.1], [0.7, 3.1]], [[1.3, 3.1], [1.9, 3.1]], [[-1.9, 5.2], [-1.9, 5.9], [-1.4, 5.9]], [[1.9, 5.2], [1.9, 5.9], [-0.75, 5.9]], [[1.9, 5.9], [1.9, 7.0], [5.7, 7.0], [5.7, 9.7], [-1.9, 9.7], [-1.9, 5.9]], [[2.9, 9.7], [2.9, 7.85]]],
      wells: [{ x: 0.2, z: 7.7, r: 1.35, a: 2.5 }], zones: [SLICK(0.2, 7.7, 1.35)], posts: [PLANET(0.2, 7.7)],
      movers: [{ kind: 'slide', ax: -1.5, az: 2.2, bx: 1.5, bz: 2.2, r: 0.21, period: 3.4, phase: 0, look: 'asteroid' }, { kind: 'slide', ax: 1.5, az: 4.1, bx: -1.5, bz: 4.1, r: 0.21, period: 2.8, phase: 1, look: 'asteroid' },
        { kind: 'slide', ax: -1.5, az: 4.9, bx: 1.5, bz: 4.9, r: 0.21, period: 3.2, phase: 2, look: 'asteroid' },
        ...[0, 1, 2].map(i => ({ kind: 'orbit', x: 4.5, z: 8.4, rx: 0.72, rz: 0.72, r: 0.15, w: 1.2, phase: i * 2.0944, look: 'ufo' }))] },
    /* 16. the binary stars: three corners and hardly a rail. At each a planet on the inside pulls and its twin on the
       outside pushes, and a ball at the right pace is handed round from one pair to the next */
    { par: 5, sol: [[-37.69,0.85,0],[297,1,0],[31.5,0.845,0]], tee: [0, 0.6], cup: [-3.4, 5.0], aim0: 0,
      floors: [rect(-0.75, 0, 0.75, 4.2), rect(-4.1, 4.4, -2.7, 7.5), rect(-0.75, 2.6, 4.2, 4.2), rect(2.6, 2.6, 4.2, 7.5), rect(-2.7, 5.9, 4.2, 7.5), CIRC(1.05, 2.3, 0.44), CIRC(2.3, 4.5, 0.44), CIRC(2.3, 5.6, 0.44)],
      walls: [[[-0.75, 2.6], [-0.75, 0]], [[0.75, 0], [0.75, 1.75]], [[1.6, 2.6], [2.6, 2.6]], [[0.75, 4.2], [1.75, 4.2]], [[1.75, 5.9], [-2.7, 5.9], [-2.7, 4.4], [-4.1, 4.4], [-4.1, 7.5], [2.2, 7.5]], [[0.3, 5.9], [0.3, 6.95]], [[-0.7, 7.5], [-0.7, 6.45]]],
      wells: [{ x: 1.05, z: 2.3, r: 1.35, a: 2.4 }, { x: -0.65, z: 4.1, r: 1.3, a: -2.2 }, { x: 2.3, z: 4.5, r: 1.35, a: 2.4 }, { x: 4.1, z: 2.7, r: 1.3, a: -2.2 }, { x: 2.3, z: 5.6, r: 1.35, a: 2.4 }, { x: 4.1, z: 7.4, r: 1.3, a: -2.2 }],
      posts: [PLANET(1.05, 2.3, 0.3), PLANET(2.3, 4.5, 0.3), PLANET(2.3, 5.6, 0.3), ALIEN(-1.35, 6.75)] },
    /* 17. the rings of saturn: three hull rings round the cup, each with its one door somewhere else. Roll round
       the outer lane, in, round the next, in again; or find the wormhole at the back that skips a ring */
    { par: 6, sol: [[6,1,0],[267,1,0],[140,1,0],[237,1,0],[-124.38,0.21,0]], tee: [0, 0.5], cup: [0, 5.2], aim0: 0,
      shape: [[-0.6, 0], [0.6, 0]].concat(ARC(0, 5.2, 3.1, 168.8, -168.8, 32)),
      inner: [ARC(0, 5.2, 2.4, 46, 376, 26), ARC(0, 5.2, 1.7, 240, 570, 20), ARC(0, 5.2, 1.0, 78, 397, 14)],
      tubes: [{ a: [-0.6, 7.88], b: [1.95, 4.75], dir: 195, keep: 0.4, add: 0.3 }] },
    /* 18. the grand tour: leap off the launch ramp, swing round the planet, over the loop, hop, hop, and past the last
       thruster to the little moon at the open side of the dock: everything this course taught, one after the other */
    { par: 6, crazy: true, sol: [[27.5,0.855,0],[337,0.395,0],[88.5,0.45,0],[128.23,0.21,0]], tee: [0, 0.5], cup: [3.4, 9.95], aim0: 0,
      floors: [rect(-0.7, 0, 0.7, 3.0), [[-4.4, 3.8], [1.0, 3.8], [1.0, 6.1], [-1.0, 6.1], [-1.0, 7.6], [-3.0, 7.6], [-3.0, 10.4], [-2.2, 10.4], [-2.2, 11.9], [-4.4, 11.9]], rect(-1.7, 10.4, 0.3, 11.9), rect(0.75, 9.4, 4.2, 12.4)],
      walls: [...box(-0.7, 0, 0.7, 3.0, 'n'), [[1.0, 3.8], [1.0, 6.1], [-1.0, 6.1], [-1.0, 7.6], [-3.0, 7.6], [-3.0, 10.4], [-2.2, 10.4]], [[-1.0, 3.8], [-4.4, 3.8], [-4.4, 4.4]], [[-2.2, 11.9], [-4.4, 11.9], [-4.4, 6.6]],
        [[-4.4, 9.4], [-3.9, 9.23], [-3.0, 8.21]], [[-1.7, 11.9], [0.3, 11.9]], [[-1.7, 10.4], [0.3, 10.4]], [[0.75, 12.4], [4.2, 12.4], [4.2, 11.0]], [[4.2, 9.4], [0.75, 9.4]]],
      ramps: [{ x0: -0.7, z0: 2.2, x1: 0.7, z1: 3.0, axis: 'z', h0: 0, h1: 0.3 }],
      wells: [{ x: -2.5, z: 6.25, r: 1.3, a: 2.4 }, { x: 2.6, z: 11.3, r: 0.75, a: -2 }], zones: [SLICK(-2.5, 6.25, 1.3)], posts: [PLANET(-2.5, 6.25)], bumps: [{ x: 3.4, z: 9.95, r: 0.4, h: 0.13 }],
      kicks: [{ x: -2.6, z: 11.15, r: 0.32, up: 1.35 }, { x: -0.3, z: 11.15, r: 0.32, up: 1.55 }],
      tubes: [{ a: [-3.86, 8.86], b: [-3.55, 9.14], dir: 0, loop: 0.45, min: 2, keep: 0.8 }] },
] });
}
