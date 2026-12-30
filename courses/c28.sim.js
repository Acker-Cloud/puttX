/* world 8, course 28: the reactor spire, the world's masterpiece. Floating decks at layered
   heights, chained teleporter tubes, switchback ramps and airlock gates guarding the jumps,
   each hole a little more intricate than the last. Same low gravity and grippy felt as course 8.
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
  registerWorld(28, { g: 0.427, feltMu: 0.19, holes: [
    /* 1. first hop: the tube is the only way off the tee deck */
    { par: 2, sol: [[42,0.88,0],[16,1,0]], tee: [0, 0.5], cup: [2.3, 2.75],
      floors: [rect(-0.8, 0, 0.8, 2.6), rect(1.6, 0, 3.8, 3.4)],
      walls: [ring(rect(-0.8, 0, 0.8, 2.6)), ring(rect(1.6, 0, 3.8, 3.4))],
      bumps: [{ x: 2.3, z: 2.75, r: 0.45, h: -0.12 }],
      posts: [ALIEN(3.0, 1.9)],
      tubes: [{ a: [0, 2.1], b: [3.3, 0.45], dir: 0, keep: 0.6, add: 0.2 }] },
    /* 2. jump then tube: launch to the middle deck, then teleport to the green */
    { par: 3, sol: [[8,0.76,0]], tee: [0, 0.5], cup: [-2.7, 5.4],
      floors: [rect(-0.6, 0, 0.6, 3), rect(-1.2, 3.8, 1.2, 5.8), rect(-3.6, 3, -1.8, 6.2)],
      walls: [...box(-0.6, 0, 0.6, 3, 'n'), ...box(-1.2, 3.8, 1.2, 5.8, 's'), ring(rect(-3.6, 3, -1.8, 6.2))],
      tiers: [DECK(-1.2, 3.8, 1.2, 5.8, 0.1)],
      ramps: [{ x0: -0.6, z0: 2.2, x1: 0.6, z1: 3, axis: 'z', h0: 0, h1: 0.22 }],
      bumps: [{ x: 0, z: 4.9, r: 0.45, h: -0.12 }],
      posts: [ALIEN(-2.2, 4.6), ALIEN(-3.2, 4.4)],
      tubes: [{ a: [0.75, 5.35], b: [-2.7, 3.45], dir: 0, keep: 0.5, add: 0.2 }] },
    /* 3. the reactor apron: a long green stepping down a broad ramp to a hollow middle, then up again to the back tier */
    { par: 2, sol: [[4.25,0.99,0]], tee: [0, 0.5], cup: [0.8, 10.8],
      shape: [[-1.4, 0], [1.4, 0], [2.5, 2.5], [2.5, 10], [1.6, 12.6], [-1.6, 12.6], [-2.5, 10], [-2.5, 2.5]],
      tiers: [{ poly: rect(-3, -1, 3, 4), h: 0.2 }, { poly: rect(-3, 5.2, 3, 8), h: 0.05 }, { poly: rect(-3, 9, 3, 13.5), h: 0.2 }],
      ramps: [{ x0: -3, z0: 4, x1: 3, z1: 5.2, axis: 'z', h0: 0.2, h1: 0.05 }, { x0: -3, z0: 8, x1: 3, z1: 9, axis: 'z', h0: 0.05, h1: 0.2 }],
      bumps: [{ x: -1, z: 6.6, r: 1.3, h: -0.1 }, { x: 1.3, z: 2.2, r: 1.2, h: 0.1 }, { x: -0.6, z: 11.4, r: 1.5, h: 0.07 }] },
    /* 4. switchback descent: down the ramp, round the hairpin, down again to the green */
    { par: 3, sol: [[336.5,0.89,0]], tee: [0, 0.5], cup: [2.8, 0.4],
      shape: [[-0.5, 0], [0.5, 0], [0.5, 3.4], [1, 3.4], [1, -0.6], [3.6, -0.6], [3.6, 1.6], [2, 1.6], [2, 4.4], [-0.5, 4.4]],
      tiers: [{ poly: rect(-0.6, -0.1, 0.6, 1.2), h: 0.4 }, { poly: rect(-0.6, 3, 2.1, 4.5), h: 0.2 }],
      ramps: [{ x0: -0.5, z0: 1.2, x1: 0.5, z1: 3, axis: 'z', h0: 0.4, h1: 0.2 }, { x0: 1, z0: 1.6, x1: 2, z1: 3.4, axis: 'z', h0: 0, h1: 0.2 }],
      bumps: [{ x: 2.8, z: 0.4, r: 0.5, h: -0.12 }],
      posts: [ALIEN(1.5, 0.1), ALIEN(0.75, 3.9)] },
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
    { par: 4, auto: true, crazy: true, sol: [[0,0.65,0]], tee: [0, 0.5], cup: [4.6, 7.6],
      floors: [[[-0.3, 0], [0.3, 0], [0.3, 3.2], [2.2, 3.2], [2.5, 2.9], [3.5, 2.9], [3.8, 3.2], [3.8, 4.2], [3.5, 4.5], [2.5, 4.5], [2.2, 4.2], [0.5, 4.2], [-0.3, 3.4]],
        [[-0.2, 5.2], [0.6, 5.2], [0.6, 6.2], [1.8, 6.2], [2.6, 7], [2.6, 8.2], [1.8, 9], [0.6, 9], [-0.2, 8.2]],
        [[3.2, 5.2], [4, 5.2], [4, 6.2], [5.2, 6.2], [6, 7], [6, 8.2], [5.2, 9], [4, 9], [3.2, 8.2]]],
      walls: [ring([[-0.3, 0], [0.3, 0], [0.3, 3.2], [2.2, 3.2], [2.5, 2.9], [3.5, 2.9], [3.8, 3.2], [3.8, 4.2], [3.5, 4.5], [2.5, 4.5], [2.2, 4.2], [0.5, 4.2], [-0.3, 3.4]]),
        ring([[-0.2, 5.2], [0.6, 5.2], [0.6, 6.2], [1.8, 6.2], [2.6, 7], [2.6, 8.2], [1.8, 9], [0.6, 9], [-0.2, 8.2]]),
        ring([[3.2, 5.2], [4, 5.2], [4, 6.2], [5.2, 6.2], [6, 7], [6, 8.2], [5.2, 9], [4, 9], [3.2, 8.2]])],
      bumps: [{ x: -0.25, z: 4.15, r: 0.5, h: 0.08 }],
      drains: [{ x: 3, z: 3.7, r: 1.2, depth: 0.3, flat: 0.125 }, { x: 1.2, z: 7.6, r: 1.7, depth: 0.3, flat: 0.125 }, { x: 4.6, z: 7.6, r: 1.7, depth: 0.3 }],
      zones: [{ push: [0.8, 0], poly: rect(0.6, 3.2, 2.2, 4.2) },
        { surf: 'fast', poly: [[3.2, 6.2], [5.2, 6.2], [6, 7], [6, 8.2], [5.2, 9], [4, 9], [3.2, 8.2]] }],
      tubes: [{ a: [3, 3.7], b: [0.2, 5.6], dir: 0, keep: 0, add: 1.2 }, { a: [1.2, 7.6], b: [3.6, 5.6], dir: 0, keep: 0, add: 1.7 }] },
    /* 7. the catwalk: straight up the ramp and along the narrow gantry to the top deck, or the long way
       under it through the gap in the bulkhead; fall off and you are on the low road anyway */
    { par: 3, sol: [[358,0.76,0],[72,0.88,0]], tee: [0, 0.5], cup: [-1.2, 7.9], aim0: 0,
      shape: [[-2, 0], [2, 0], [2, 5], [2, 5.6], [2, 6.2], [2, 9], [-2, 9], [-2, 6.2], [-2, 5.6], [-2, 5]],
      inner: [[[0.95, 3.4], [2, 3.4]], [[-2, 3.4], [-0.36, 3.4]]],
      tiers: [{ poly: rect(-0.3, 2.6, 0.3, 6.2), h: 0.5 }, { poly: rect(-2.12, 6.2, 2.12, 9.12), h: 0.5 }],
      ramps: [{ x0: -0.3, z0: 1.4, x1: 0.3, z1: 2.6, axis: 'z', h0: 0, h1: 0.5 }, { x0: 1.3, z0: 5, x1: 2.12, z1: 6.2, axis: 'z', h0: 0, h1: 0.5 },
        { x0: -2.12, z0: 5, x1: -1.3, z1: 6.2, axis: 'z', h0: 0, h1: 0.5 }],
      bumps: [{ x: -1.2, z: 7.9, r: 0.45, h: -0.06 }] },
    /* 8. satellite relay: tube in, dodge the spinning satellite to the second tube, out to the green */
    { par: 3, sol: [[14,1,1.5],[14,0.96,0]], tee: [0, 0.5], cup: [1.6, 5.6],
      floors: [rect(-0.8, 0, 0.8, 2.2), rect(1.6, 0, 4, 3), rect(-1, 3.8, 2.4, 6.4)],
      walls: [ring(rect(-0.8, 0, 0.8, 2.2)), ring(rect(1.6, 0, 4, 3)), ring(rect(-1, 3.8, 2.4, 6.4))],
      bumps: [{ x: 1.6, z: 5.6, r: 0.45, h: -0.12 }],
      posts: [ALIEN(0.7, 5.0), ALIEN(-0.4, 1.4)],
      tubes: [{ a: [0.4, 1.8], b: [2, 0.4], dir: 45 }, { a: [3.55, 2.55], b: [-0.5, 4.3], dir: 0, keep: 0.5 }],
      movers: [{ kind: 'spin', x: 2.8, z: 1.6, len: 0.55, blades: 1, w: 1.2, phase: 0, look: 'satellite' }] },
    /* 9. jump, teleport up, drop: tee deck, landing deck, the high reactor deck, then off its edge to the green */
    { par: 4, sol: [[330,0.96,2],[34,0.72,26.25]], tee: [0, 0.5], cup: [3.2, 7.4],
      floors: [rect(-0.6, 0, 0.6, 3), rect(-1.2, 3.8, 1.2, 5.8), rect(2.2, 3, 4, 6), rect(1.6, 6, 4.4, 8)],
      walls: [...box(-0.6, 0, 0.6, 3, 'n'), ...box(-1.2, 3.8, 1.2, 5.8, 's'), ...box(2.2, 3, 4, 6, 'n'), [[2.1, 6], [1.6, 6], [1.6, 8], [4.4, 8], [4.4, 6], [4.1, 6]]],
      tiers: [DECK(-1.2, 3.8, 1.2, 5.8, 0.1), { poly: rect(2.08, 2.88, 4.12, 6), h: 0.4 }],
      ramps: [{ x0: -0.6, z0: 2.2, x1: 0.6, z1: 3, axis: 'z', h0: 0, h1: 0.22 }],
      bumps: [{ x: 3.4, z: 4.2, r: 0.4, h: -0.12 }, { x: 2.3, z: 6.8, r: 0.4, h: -0.15 }],
      posts: [ALIEN(3.6, 7.1), ALIEN(-0.7, 5.3)],
      tubes: [{ a: [0.75, 5.35], b: [3.1, 3.45], dir: 0, keep: 0.5, add: 0.2 }],
      movers: [{ kind: 'orbit', x: 3.1, z: 4.9, rx: 0.5, rz: 0.5, r: 0.17, w: 1.6, phase: 0, look: 'ufo' }] },
    /* 10. the fuel rod drop: tip the ball off the top deck and it rattles down through the deflector vanes
       into one of three bays; the middle bay points at the cup */
    { par: 2, crazy: true, sol: [[8,0.68,0]], tee: [0.25, 0.5], cup: [0, 7.1], aim0: 0,
      shape: [[-1.6, 0], [1.6, 0], [1.6, 1.6], [1.6, 2.5], [1.6, 3.4], [1.6, 4.3], [1.6, 5.2], [1.6, 7.6], [-1.6, 7.6], [-1.6, 5.2], [-1.6, 4.3], [-1.6, 3.4], [-1.6, 2.5], [-1.6, 1.6]],
      inner: [[[-0.55, 5.3], [-0.55, 6.3]], [[0.55, 5.3], [0.55, 6.3]],
        [[-1.25, 2.45], [-1, 2.2], [-0.75, 2.45]], [[-0.25, 2.45], [0, 2.2], [0.25, 2.45]], [[0.75, 2.45], [1, 2.2], [1.25, 2.45]], [[-0.75, 3.35], [-0.5, 3.1], [-0.25, 3.35]], [[0.25, 3.35], [0.5, 3.1], [0.75, 3.35]], [[-1.25, 4.25], [-1, 4], [-0.75, 4.25]], [[-0.25, 4.25], [0, 4], [0.25, 4.25]], [[0.75, 4.25], [1, 4], [1.25, 4.25]]],
      tiers: [{ poly: rect(-1.72, -0.12, 1.72, 1.6), h: 1.6 }],
      ramps: [{ x0: -1.72, z0: 1.6, x1: 1.72, z1: 5.2, axis: 'z', h0: 1.6, h1: 0 }] },
    /* 11. the coolant loop: a long S-bend green, a hump at the first turn, a hollow at the second, the cup up on the far lobe */
    { par: 3, sol: [[354,1,0],[0,0.12,0],[8,0.72,0]], tee: [0, 0.5], cup: [1.6, 12.2],
      shape: [[-1.4, 0], [1.4, 0], [2.2, 3], [1.2, 5.4], [-0.6, 6.6], [-1, 8.2], [0.4, 10.4], [2.6, 11], [3.4, 12.4], [1.8, 13.4], [-1, 13], [-2.8, 11], [-3.2, 8], [-2.6, 5.6], [-0.8, 4], [-1.6, 2]],
      tiers: [{ poly: rect(-4, -1, 4, 14), h: 0, sx: 0.02, sz: 0 }],
      bumps: [{ x: 0.6, z: 2.6, r: 1.2, h: 0.12 }, { x: -1.8, z: 7, r: 1.4, h: -0.12 }, { x: -0.6, z: 11.2, r: 1.5, h: 0.14 }] },
    /* 12. tube roulette: two teleporters off the tee, one to the launch deck, one to a second tube */
    { par: 3, sol: [[20,1,0],[0,0.44,0]], tee: [0, 0.5], cup: [0, 5.4],
      floors: [rect(-1, 0, 1, 2.4), rect(-3.6, 0, -2, 3.2), rect(2, 0, 3.6, 3.2), rect(-3.6, 4, 3.6, 6.4)],
      walls: [ring(rect(-1, 0, 1, 2.4)), ...box(-3.6, 0, -2, 3.2, 'n'), ring(rect(2, 0, 3.6, 3.2)), [[-3.6, 4], [-3.6, 6.4], [3.6, 6.4], [3.6, 4], [-2, 4]]],
      inner: [[[0, 1.2], [0, 2.4]]],
      ramps: [{ x0: -3.6, z0: 2.4, x1: -2, z1: 3.2, axis: 'z', h0: 0, h1: 0.22 }],
      bumps: [{ x: 0, z: 5.4, r: 0.5, h: -0.12 }, { x: -2.2, z: 5.2, r: 0.5, h: -0.15 }],
      posts: [ALIEN(-0.7, 5.0), ALIEN(0.7, 5.0), ALIEN(0, 6.0), ALIEN(1.8, 5.3)],
      tubes: [{ a: [-0.55, 1.95], b: [-2.8, 0.45], dir: 0 }, { a: [0.55, 1.95], b: [2.8, 0.45], dir: 0, keep: 0.6 }, { a: [2.8, 2.75], b: [2.9, 4.45], dir: 270, keep: 0.5 }] },
    /* 13. the ion stream: two amber currents sweep everything to the left; aim upstream to thread the gap
       in the bulkhead, then again to hold the line to the cup */
    { par: 3, sol: [[330,0.96,0]], tee: [0, 0.5], cup: [-0.7, 8.2], aim0: 0,
      shape: rect(-1.5, 0, 1.5, 9),
      inner: [[[-1.5, 4.8], [-1, 4.8]], [[-0.3, 4.8], [1.5, 4.8]]],
      zones: [{ push: [1.1, 0], poly: rect(-1.5, 2.4, 1.5, 4.4) }, { push: [1.1, 0], poly: rect(-1.5, 5.2, 1.5, 7.2) }],
      bumps: [{ x: -0.7, z: 8.2, r: 0.45, h: -0.06 }] },
    /* 14. reactor pinball: up the plunger lane, round the hood and down through the bumpers into the drain dish between
       the flippers; it drops you on the launch deck for the jump to the cup. Too soft and it rolls back */
    { par: 4, crazy: true, sol: [[0,0.8,0],[18,0.8,0]], tee: [1.6, 0.5], cup: [-4.6, 5.4], aim0: 0,
      floors: [[[-2, 0], [2, 0], [2, 4.9], [1.6, 5.5], [1.0, 5.8], [-1.0, 5.8], [-1.6, 5.5], [-2, 4.9]], rect(-4.7, 0, -3.1, 3.2), rect(-5.2, 3.6, -2.8, 6.6)],
      walls: [ring([[-2, 0], [2, 0], [2, 1.2], [2, 2.7], [2, 4.0], [2, 4.9], [1.6, 5.5], [1.0, 5.8], [-1.0, 5.8], [-1.6, 5.5], [-2, 4.9], [-2, 4.0], [-2, 2.7], [-2, 1.2]]),
        [[1.2, 0], [1.2, 1.2], [1.2, 2.7], [1.2, 4.0]], [[-2, 2.5], [-0.9, 1.5]], [[1.2, 2.5], [0.1, 1.5]], ...box(-4.7, 0, -3.1, 3.2, 'n'), ...box(-5.2, 3.6, -2.8, 6.6, 's')],
      tiers: [{ poly: rect(-2.12, 1.2, 2.12, 5.92), h: -0.276, sz: 0.23 }],
      ramps: [{ x0: -4.7, z0: 2.4, x1: -3.1, z1: 3.2, axis: 'z', h0: 0, h1: 0.14 }],
      bumps: [{ x: -4.6, z: 5.4, r: 0.4, h: -0.03 }],
      drains: [{ x: -0.4, z: 0.6, r: 0.5, depth: 0.07, flat: 0.13 }],
      posts: [ALIEN(-0.4, 4.3, 1.4), ALIEN(-1.15, 3.7, 1.4), ALIEN(0.35, 3.7, 1.4), ALIEN(-0.4, 3.0, 1.4), ALIEN(-3.9, 4.9)],
      tubes: [{ a: [-0.4, 0.6], b: [-3.9, 0.5], dir: 0, keep: 0, add: 0.9 }] },
    /* 15. the tube ladder: slip the airlock to the first tube, dodge the satellite to the second, launch to the green */
    { par: 4, crazy: true, sol: [[342,0.97,0.5],[102,0.91,0]], tee: [0, 0.4], cup: [4.5, 5.6],
      floors: [rect(-0.4, 0, 0.4, 3), rect(1.4, 0, 3, 2.6), rect(3.6, 0, 5.4, 3.4), rect(3.2, 4.2, 5.8, 6.6)],
      walls: [ring(rect(-0.4, 0, 0.4, 3)), ring(rect(1.4, 0, 3, 2.6)), ...box(3.6, 0, 5.4, 3.4, 'n'), ...box(3.2, 4.2, 5.8, 6.6, 's')],
      tiers: [DECK(3.6, 0, 5.4, 3.4, 0.3), DECK(3.2, 4.2, 5.8, 6.6, 0.1, 0)],
      ramps: [{ x0: 3.6, z0: 2.6, x1: 5.4, z1: 3.4, axis: 'z', h0: 0.3, h1: 0.5 }],
      bumps: [{ x: 4.5, z: 5.6, r: 0.45, h: -0.12 }],
      posts: [ALIEN(3.9, 5.9), ALIEN(5.1, 5.3)],
      tubes: [{ a: [0, 2.6], b: [2.2, 0.45], dir: 0 }, { a: [2.2, 2.2], b: [4.5, 0.45], dir: 0, keep: 0.6 }],
      movers: [{ kind: 'gate', ax: 0.17, az: 1.8, bx: 0.84, bz: 1.8, len: 0.4, ang: 90, period: 2.8, phase: 0, look: 'airlock' }, { kind: 'swing', x: 2.2, z: 1.35, len: 0.4, ang: 180, amp: 65, period: 2.8, phase: 0, look: 'robotarm' }] },
    /* 16. airlock gauntlet: jump past the door at the lip, cross the asteroid bridge, then the tube or the long drop */
    { par: 4, sol: [[194,0.92,0.5],[24,0.76,0]], tee: [0, 0.5], cup: [2.6, 8.6],
      floors: [rect(-0.6, 0, 0.6, 3), rect(-1.4, 3.6, 1.4, 5.2), rect(-0.4, 5.2, 0.4, 7.6), rect(-1.2, 7.6, 3.4, 9.6)],
      walls: [...box(-0.6, 0, 0.6, 3, 'n'), [[-0.4, 5.2], [-1.4, 5.2], [-1.4, 3.6]], [[1.4, 3.6], [1.4, 5.2], [0.4, 5.2]],
        [[-0.4, 7.6], [-1.2, 7.6], [-1.2, 9.6], [3.4, 9.6], [3.4, 7.6], [0.4, 7.6]]],
      ramps: [{ x0: -0.6, z0: 2.2, x1: 0.6, z1: 3, axis: 'z', h0: 0, h1: 0.22 }],
      bumps: [{ x: 1.6, z: 8.5, r: 0.45, h: -0.14 }],
      posts: [ALIEN(-0.7, 9.0), ALIEN(2.1, 9.15)],
      tubes: [{ a: [1.0, 4.8], b: [-0.75, 8.1], dir: 90, keep: 0.5, add: 0.2 }],
      movers: [
      { kind: 'gate', ax: -1.9, az: 3.9, bx: 1.9, bz: 3.9, len: 0.5, ang: 90, period: 4.4, phase: 0, rest: 0.3, look: 'laser' },
      { kind: 'slide', ax: -0.75, az: 6.4, bx: 0.75, bz: 6.4, r: 0.14, period: 2.6, phase: 0, look: 'asteroid' },
    ] },
    /* 17. the terraced green: three broad terraces climbing to the back, joined by full-width ramps, humps and hollows on each */
    { par: 2, sol: [[28.75,1,0]], tee: [0, 0.5], cup: [-1, 11.6],
      shape: [[-1.6, 0], [1.6, 0], [2.2, 1], [2.2, 12.6], [1.2, 13.6], [-1.2, 13.6], [-2.2, 12.6], [-2.2, 1]],
      tiers: [{ poly: rect(-3, 4.6, 3, 9), h: 0.12 }, { poly: rect(-3, 9.8, 3, 14), h: 0.24 }],
      ramps: [{ x0: -2.6, z0: 3.6, x1: 2.6, z1: 4.6, axis: 'z', h0: 0, h1: 0.12 }, { x0: -2.6, z0: 9, x1: 2.6, z1: 9.8, axis: 'z', h0: 0.12, h1: 0.24 }],
      bumps: [{ x: 1, z: 6.8, r: 1.4, h: 0.12 }, { x: -1.2, z: 7.6, r: 1.1, h: -0.1 }, { x: 0.8, z: 11.4, r: 1.3, h: -0.08 }, { x: -0.4, z: 2.4, r: 1.2, h: 0.08 }] },
    /* 18. the mass driver: roll the ball into the breech and the cannon does the rest: up the rail, a long
       slow arc over the void, one skip on the landing deck and down into the dock where the cup is */
    { par: 2, auto: true, crazy: true, sol: [[348,0.4,0]], tee: [0.3, 0.5], cup: [0, 10.6], aim0: 0,
      floors: [rect(-0.7, 0, 0.7, 4.2), [[-1.8, 6.6], [1.8, 6.6], [1.8, 8.5], [0.9, 9.8], [0.9, 12], [-0.9, 12], [-0.9, 9.8], [-1.8, 8.5]]],
      walls: [[[-0.7, 4.2], [-0.7, 3.6], [-0.7, 3], [-0.7, 0], [0.7, 0], [0.7, 3], [0.7, 3.6], [0.7, 4.2]], [[-0.7, 2.25], [0.7, 2.25]],
        [[1.8, 6.6], [1.8, 8.5], [0.9, 9.8], [0.9, 11.2], [0.9, 11.6], [0.9, 12], [-0.9, 12], [-0.9, 11.6], [-0.9, 11.2], [-0.9, 9.8], [-1.8, 8.5], [-1.8, 6.6]]],
      ramps: [{ x0: -0.82, z0: 3, x1: 0.82, z1: 4.32, axis: 'z', h0: 0, h1: 0.55 }, { x0: -1.92, z0: 6.6, x1: 1.92, z1: 7.1, axis: 'z', h0: 0.25, h1: 0 },
        { x0: -1.02, z0: 11.2, x1: 1.02, z1: 12.12, axis: 'z', h0: 0, h1: 0.6 }],
      bumps: [{ x: 0, z: 10.6, r: 1, h: -0.35 }],
      tubes: [{ a: [0, 1.9], b: [0, 2.6], dir: 0, keep: 0, add: 4.15 }] },
] });
}
