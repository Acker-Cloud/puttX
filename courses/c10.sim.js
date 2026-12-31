/* world 10, sky kingdom (the finale), course 10: the islands by day. Everything here is a flight or an
   edge: floating islands with no rail where it matters, cannons, springs and hoops from one to the
   next, windmills, bees and swans in the gardens, water in the clouds, a castle of three doors, and the crown at the end. */
/* a tier poly padded past its island's edge, so walls on that edge stand on the island's height both sides */
const C10_PAD = (x0, z0, x1, z1) => rect(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1);
/* a round pen of n wall corners (a sky whirlwind's rim), and an arc of points from heading a0 to a1 (degrees, 0 is +z) */
const C10_PEN = (cx, cz, r, n = 24) => Array.from({ length: n }, (_, i) => [+(cx + r * dsin(i * 2 * Math.PI / n)).toFixed(3), +(cz + r * dcos(i * 2 * Math.PI / n)).toFixed(3)]);
const C10_ARC = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [+(cx + r * dsin(a)).toFixed(3), +(cz + r * dcos(a)).toFixed(3)]; });
/* the rail round an island, open at its doorways: each gap is [side, from, to], side n (far), s (near), e (x1) or w (x0) */
const C10_RAIL = (x0, z0, x1, z1, ...gaps) => {
  const out = []; let line = null;
  for (const [k, a, b, at] of [['s', x0, x1, t => [t, z0]], ['e', z0, z1, t => [x1, t]], ['n', x1, x0, t => [t, z1]], ['w', z1, z0, t => [x0, t]]]) {
    const up = b > a, open = gaps.filter(q => q[0] === k).map(q => up ? [q[1], q[2]] : [q[2], q[1]]).sort((p, q) => up ? p[0] - q[0] : q[0] - p[0]);
    let t = a;
    const to = v => { if (Math.abs(v - t) < 1e-6) return; if (!line) out.push(line = [at(t)]); line.push(at(v)); };
    for (const [p, q] of open) { to(p); line = null; t = q; }
    to(b);
  }
  const last = out[out.length - 1];
  if (out.length > 1 && line && out[0][0][0] === x0 && out[0][0][1] === z0) { out[0] = last.concat(out[0].slice(1)); out.pop(); }
  return out;
};
registerWorld(10, { holes: [
  /* 1. the front gate: roll over the gold switch in the porch and the drawbridge comes up; cross it, then climb to the cup */
  { par: 5, sol: [[72.5,0.84,0],[10,0.7,0],[80,0.72,0]], tee: [-0.7, 0.5], cup: [4.2, 6.5], aim0: 65,
    floors: [rect(-1.3, 0, 1.2, 2.8), rect(1.2, 0.9, 2.3, 2.2), rect(-1.5, 4.6, 1.5, 7.0), rect(1.5, 5.22, 2.9, 5.97), rect(2.9, 4.7, 4.9, 7.2)],
    walls: [...C10_RAIL(-1.3, 0, 1.2, 2.8, ['e', 0.95, 2.1], ['n', -1.02, -0.33]), ...C10_RAIL(1.2, 0.9, 2.3, 2.2, ['w', 0.9, 2.2]), ...C10_RAIL(-1.5, 4.6, 1.5, 7.0, ['s', -1.02, -0.33], ['e', 5.22, 5.97]), ...C10_RAIL(2.9, 4.7, 4.9, 7.2, ['w', 5.22, 5.97])],
    ramps: [{ x0: 1.5, z0: 5.1, x1: 2.9, z1: 6.1, axis: 'x', h0: 0, h1: 0.18 }],
    tiers: [{ poly: C10_PAD(2.9, 4.7, 4.9, 7.2), h: 0.18 }],
    posts: [{ x: 3.75, z: 5.9, r: 0.13, look: 'cloud' }],
    keys: [{ x: 1.8, z: 1.6, r: 0.15 }],
    bridges: [{ poly: rect(-1.02, 2.79, -0.33, 4.61), on: 0 }],
    movers: [{ kind: 'slide', ax: 0.95, az: 5.05, bx: 0.95, bz: 6.55, r: 0.16, period: 4, phase: 0, rest: 0.3, look: 'swan' }] },
  /* 2. cloud bobsleigh: down the slick half-pipe from the high tower, weaving wall to wall round its cloud posts; the switch for the last bridge lies out in the sand */
  { par: 5, crazy: true, sol: [[210,0.875,0],[293,1,0],[49.5,0.865,0]], tee: [0, 0.5], cup: [3.7, 7.7], aim0: 0,
    floors: [rect(-0.6, 0, 0.6, 7.0), rect(-1.4, 7.0, 1.4, 9.6), rect(2.6, 6.9, 4.6, 9.6)],
    walls: [[[-0.6, 6.9], [-0.6, 4.3], [-0.6, 1.6], [-0.6, 0], [0.6, 0], [0.6, 1.6], [0.6, 4.3], [0.6, 6.9]], ...C10_RAIL(-1.4, 7.0, 1.4, 9.6, ['s', -1.4, 1.4], ['e', 8.65, 9.15]), ...C10_RAIL(2.6, 6.9, 4.6, 9.6, ['w', 8.65, 9.15], ['s', 2.6, 3.4])],
    tiers: [{ poly: rect(-0.7, -0.1, 0.7, 1.6), h: 0.8 }, { poly: rect(-0.7, 1.6, 0.7, 7.0), h: 0.88, sz: -0.05 }, { poly: rect(0.12, 1.6, 0.7, 7.0), h: 0.844, sx: 0.3, sz: -0.05 }, { poly: rect(-0.7, 1.6, -0.12, 7.0), h: 0.844, sx: -0.3, sz: -0.05 },
      { poly: rect(-1.5, 7.0, 4.7, 9.7), h: 0.3 }, { poly: rect(2.5, 6.8, 4.7, 7.1), h: 0.3 }],
    posts: [{ x: 0, z: 3.2, r: 0.12, look: 'cloud' }, { x: 0.3, z: 5.6, r: 0.1, look: 'cloud' }, { x: 3.35, z: 8.35, r: 0.13, look: 'cloud' }, { x: 0.35, z: 8.75, r: 0.13, look: 'cloud' }],
    zones: [{ surf: 'fast', poly: rect(-0.6, 1.6, 0.6, 7.0) }, { surf: 'sand', poly: C10_PEN(-0.65, 8.85, 0.6) }],
    keys: [{ x: -0.85, z: 9.05, r: 0.13 }],
    bridges: [{ poly: rect(1.39, 8.65, 2.61, 9.15), on: 0 }],
    bumps: [{ x: 3.7, z: 7.7, r: 0.5, h: 0.095 }, { x: 3.7, z: 7.7, r: 0.24, h: -0.05 }] },
  /* 3. trampoline clouds: a spring in the nose of each cloud throws you as far as you were going: too soft and you drop in the gap, too hot and the rail sends you back off the edge */
  { par: 4, sol: [[319.5,0.8,0],[330,0.5,0],[10,0.605,0]], tee: [0, 0.5], cup: [0.3, 9.95], aim0: 0,
    floors: [[[0.7, 0], [0.7, 1.9], [0.24, 1.9], [0.24, 2.35], [-0.24, 2.35], [-0.24, 1.9], [-0.7, 1.9], [-0.7, 0]], [[1.7, 2.85], [1.7, 4.75], [1.04, 4.75], [1.04, 5.2], [0.56, 5.2], [0.56, 4.75], [-0.4, 4.75], [-0.4, 2.85]],
      [[1.3, 5.7], [1.3, 7.6], [-0.26, 7.6], [-0.26, 8.05], [-0.74, 8.05], [-0.74, 7.6], [-1.1, 7.6], [-1.1, 5.7]], rect(-1.7, 8.55, 1, 10.75)],
    walls: [ring([[0.7, 0], [0.7, 1.9], [0.24, 1.9], [0.24, 2.35], [-0.24, 2.35], [-0.24, 1.9], [-0.7, 1.9], [-0.7, 0]]), [[1.7, 2.85], [1.7, 4.75], [1.04, 4.75], [1.04, 5.2], [0.56, 5.2], [0.56, 4.75], [-0.4, 4.75], [-0.4, 2.85]],
      [[1.3, 5.7], [1.3, 7.6], [-0.26, 7.6], [-0.26, 8.05], [-0.74, 8.05], [-0.74, 7.6], [-1.1, 7.6], [-1.1, 5.7]], ...C10_RAIL(-1.7, 8.55, 1, 10.75, ['s', -1.7, 1])],
    tiers: [{ poly: C10_PAD(-1.1, 5.7, 1.3, 8.05), h: 0.1 }, { poly: C10_PAD(-1.7, 8.55, 1, 10.75), h: 0.2 }],
    kicks: [[0, 2.1], [0.8, 4.95], [-0.5, 7.8]].map(([x, z]) => ({ x, z, r: 0.18, up: 3.1 })),
    posts: [{ x: 0.3, z: 4.05, r: 0.12, look: 'cloud' }, { x: 0.15, z: 6.9, r: 0.12, look: 'cloud' }, { x: 0.2, z: 9.3, r: 0.12, look: 'cloud' }],
    bumps: [{ x: 0.3, z: 9.95, r: 0.5, h: 0.09 }, { x: 0.3, z: 9.95, r: 0.24, h: -0.05 }] },
  /* 4. the edge of the world (long green): an 18 m ribbon of lawn over open sky with no rail anywhere; only a grass bank on the outside of each bend holds a ball that runs wide */
  { par: 4, sol: [[25.5,0.675,0],[321.5,0.55,0],[43.74,0.36,0]], tee: [0, 0.6], cup: [0.9, 15.4], aim0: 5,
    floors: [[[-0.8, 0], [0.8, 0], [1.0, 2.6], [2.4, 4.0], [3.5, 5.4], [3.6, 7.6], [2.4, 9.4], [0.6, 10.6], [-0.4, 12.0], [0.2, 13.4], [1.7, 14.2], [2.0, 15.8], [1.0, 16.6], [-0.6, 15.9], [-2.2, 14.0], [-2.4, 11.4], [-1.0, 9.4], [0.9, 8.0], [1.7, 6.6], [1.4, 5.6], [-0.4, 4.2], [-0.9, 2.6]]],
    walls: [[[-0.8, 1.2], [-0.8, 0], [0.8, 0], [0.8, 1.2]]],
    tiers: [{ poly: rect(-3, -1, 5, 18), h: 0.2 }],
    bumps: [{ x: 3.7, z: 6.5, r: 0.8, h: 0.22 }, { x: -0.8, z: 4.2, r: 0.7, h: 0.16 }, { x: -2.5, z: 12.6, r: 0.8, h: 0.2 }, { x: 1.4, z: 9.0, r: 0.6, h: 0.08 }, { x: 1.7, z: 16.5, r: 0.7, h: 0.16 }] },
  /* 5. the castle of three doors: pick a door past the swinging portcullis; gold leaves you by the switch, blue in the sand yard, red against the far wall. The switch opens the rampart: jump the gap to the crown isle, or cross the thin bridge */
  { par: 5, sol: [[6,0.625,0],[283,1,0],[127.81,0.21,0]], tee: [0, 0.5], cup: [4.2, 7.0], aim0: 0, castle: [-1.5, 5.5, 1.5, 6.1],
    floors: [rect(-0.7, 0, 0.7, 1.8), rect(-0.3, 1.8, 0.3, 2.8), rect(-1.5, 2.8, 1.5, 5.4), rect(-1.7, 6.4, 1.7, 9.4), rect(2.6, 6.2, 5.0, 9.4)],
    walls: [[[-0.3, 2.8], [-0.3, 1.8], [-0.7, 1.8], [-0.7, 0], [0.7, 0], [0.7, 1.8], [0.3, 1.8], [0.3, 2.8]], ...C10_RAIL(-1.5, 2.8, 1.5, 5.4, ['s', -0.3, 0.3]),
      [[-0.5, 4.7], [-0.5, 4.85], [-0.17, 5.4]], [[0.5, 4.7], [0.5, 4.85], [0.17, 5.4]], ...C10_RAIL(-1.7, 6.4, 1.7, 9.4, ['e', 7.5, 8.2], ['e', 8.8, 9.2]), ...C10_RAIL(2.6, 6.2, 5.0, 9.4, ['w', 7.2, 8.4], ['w', 8.8, 9.2])],
    ramps: [{ x0: 1.25, z0: 7.45, x1: 1.75, z1: 8.25, axis: 'x', h0: 0.25, h1: 0.36 }],
    tiers: [{ poly: rect(-1.8, 6.3, 5.1, 9.5), h: 0.25 }, { poly: rect(2.5, 6.1, 5.1, 9.5), h: 0.25 }],
    zones: [{ surf: 'sand', poly: rect(-1.7, 6.4, -0.6, 7.5) }],
    keys: [{ x: -1.2, z: 7.95, r: 0.13 }],
    doors: [{ line: [[1.7, 7.5], [1.7, 8.2]], off: 0 }],
    bridges: [{ poly: rect(1.69, 8.8, 2.61, 9.2), on: 0 }],
    posts: [{ x: 3.5, z: 7.3, r: 0.12, look: 'spire' }],
    bumps: [{ x: 4.2, z: 7.0, r: 0.5, h: 0.1 }, { x: 4.2, z: 7.0, r: 0.24, h: -0.05 }],
    movers: [{ kind: 'swing', x: 0, z: 4.35, len: 0.5, ang: 180, amp: 65, period: 2.8, phase: 0, look: 'wicket' }],
    tubes: [{ a: [0, 5.05], b: [0.0, 7.9], dir: 270, keep: 0, add: 0.7, color: '#ffd66e' }, { a: [1.0, 5.05], b: [-1.2, 6.8], dir: 0, keep: 0, add: 0.8, color: '#6fc0df' }, { a: [-1.0, 5.05], b: [0.9, 8.9], dir: 270, keep: 0, add: 0.6, color: '#ef7d6d' }] },
  /* 6. mill lane: five windmills up, down and up a zigzag lane, a lay-by between each pair, and a bank board at every corner to carry a brave ball on to the next */
  { par: 5, sol: [[336,0.875,0],[63,0.875,0],[200,1,1],[99,0.875,0]], tee: [0, 0.5], cup: [4.4, 7.0], aim0: 0,
    shape: [[-0.65, 0], [0.65, 0], [0.65, 6.1], [1.55, 6.1], [1.55, 0.4], [2.25, -0.4], [4.35, -0.4], [5.05, 0.4], [5.05, 7.6], [3.75, 7.6], [3.75, 1.1], [2.85, 1.1], [2.85, 6.6], [2.15, 7.4], [0.05, 7.4], [-0.65, 6.6]],
    inner: [[[-0.65, 3.6], [-0.1, 3.6]], [[2.85, 3.6], [2.3, 3.6]]],
    movers: [{ kind: 'spin', x: 0, z: 2.2, len: 0.46, blades: 2, w: 1.7, phase: 0.3, look: 'sails' }, { kind: 'spin', x: 0, z: 5.0, len: 0.46, blades: 2, w: -2.0, phase: 0, look: 'sails' }, { kind: 'spin', x: 2.2, z: 5.0, len: 0.46, blades: 2, w: 1.9, phase: 0.6, look: 'sails' },
      { kind: 'spin', x: 2.2, z: 2.2, len: 0.46, blades: 2, w: -1.7, phase: 0.2, look: 'sails' }, { kind: 'spin', x: 4.4, z: 3.6, len: 0.46, blades: 2, w: 2.3, phase: 0.5, look: 'sails' }] },
  /* 7. the fountain lawns: four round lawns with a fountain in the middle of each, throwing the ball at the bare edge; rest in its lee, line up the next bridge, go */
  { par: 5, sol: [[348,0.95,0],[127,0.875,0],[341.5,0.3,0],[259.5,0.72,0]], tee: [0, 0.5], cup: [-0.45, 7.1], aim0: 0,
    floors: [rect(-0.7, 0, 0.7, 1.3), rect(-0.36, 1.2, 0.36, 2.0), C10_PEN(0, 3.1, 1.3), rect(1.2, 2.76, 2.4, 3.42), C10_PEN(3.6, 3.1, 1.3), rect(3.26, 4.3, 3.92, 5.5), C10_PEN(3.6, 6.7, 1.3), rect(1.2, 6.36, 2.4, 7.02), C10_PEN(0, 6.7, 1.3)],
    walls: [...C10_RAIL(-0.7, 0, 0.7, 1.3, ['n', -0.36, 0.36]), C10_ARC(0, 3.1, 1.3, 250, 410, 10), C10_ARC(3.6, 3.1, 1.3, 45, 190, 10), C10_ARC(3.6, 6.7, 1.3, -30, 120, 10), C10_ARC(0, 6.7, 1.3, 210, 330, 8)],
    wells: [[0, 3.1], [3.6, 3.1], [3.6, 6.7]].map(([x, z]) => ({ x, z, r: 0.8, a: z + x < 4 ? -1.1 : -1.5 })).concat([{ x: 0.35, z: 6.5, r: 0.5, a: -1.4 }]) },
  /* 8. the well stair: ten steps go down round the shaft of a well to the cup at the bottom; there is no climbing back up, and the walls have only one low place for a spring to clear */
  { par: 4, sol: [[113,0.945,0],[307,1,0],[243,0.375,0],[220,0.97,0]], tee: [-1.4, 0.4], cup: [1.3, 2.6], aim0: 90,
    shape: [[-1.9, -0.2], [4.5, -0.2], [4.5, 5.4], [-1.9, 5.4]],
    inner: [[[-1.9, 1.1], [3.2, 1.1], [3.2, 4.1], [-0.6, 4.1]], [[1.1, 1.1], [1.1, 0.5]], [[2.2, -0.2], [2.2, 0.42]], [[4.5, 2.6], [3.82, 2.6]], [[1.6, 4.1], [1.6, 4.76]], [[0.3, 5.4], [0.3, 4.74]], [[-0.6, 4.1], [-0.6, 2.9]]],
    tiers: [[-2, -0.3, -0.2, 1.1], [-0.2, -0.3, 1.1, 1.1], [1.1, -0.3, 2.2, 1.1], [2.2, -0.3, 4.6, 1.1], [3.2, 1.1, 4.6, 2.6], [3.2, 2.6, 4.6, 4.1], [2.4, 4.1, 4.6, 5.5], [0.9, 4.1, 2.4, 5.5], [-2, 4.1, 0.9, 5.5], [-2, 1.1, -0.6, 4.1]].map((r, i) => ({ poly: rect(...r), h: +(0.45 - 0.045 * i).toFixed(3) })) },
  /* 9. triple horseshoe: uphill round three rainbow bends in a row, a board round the outside of each to ride and nothing at all on the inside; a ball that runs out of puff rolls back to the last bend, and a bee goes round and round the third */
  { par: 4, sol: [[354.5,1,0],[179,0.655,0],[-1,0.685,0]], tee: [0, 0.6], cup: [5.4, 1.0], aim0: 354,
    floors: [[[0.5, 0], [-0.5, 0], ...C10_ARC(0.9, 4.4, 1.4, 270, 450, 12), ...C10_ARC(2.7, 1.6, 0.4, 270, 90, 6), ...C10_ARC(4.5, 4.4, 1.4, 270, 450, 12), [5.9, 0.2], [4.9, 0.2],
      ...C10_ARC(4.5, 4.4, 0.4, 450, 270, 6), ...C10_ARC(2.7, 1.6, 1.4, 90, 270, 12), ...C10_ARC(0.9, 4.4, 0.4, 450, 270, 6)]],
    walls: [[[0.5, 1.4], [0.5, 0], [-0.5, 0], ...C10_ARC(0.9, 4.4, 1.4, 270, 450, 12), [2.3, 3.0]], C10_ARC(2.7, 1.6, 1.4, 225, 135, 6), [[3.1, 3.0], ...C10_ARC(4.5, 4.4, 1.4, 270, 450, 12), [5.9, 0.2], [4.9, 0.2], [4.9, 1.8]]],
    tiers: [{ poly: rect(1.2, 0.1, 4.2, 1.6), h: 0.18 }, { poly: rect(3.0, 4.4, 6.1, 6), h: 0.36 }],
    ramps: [{ x0: 1.2, z0: 1.6, x1: 2.4, z1: 4.4, axis: 'z', h0: 0.18, h1: 0 }, { x0: 3.0, z0: 1.6, x1: 4.2, z1: 4.4, axis: 'z', h0: 0.18, h1: 0.36 }, { x0: 4.8, z0: 2.4, x1: 6.0, z1: 4.4, axis: 'z', h0: 0.25, h1: 0.36 }, { x0: 4.8, z0: 0.1, x1: 6.0, z1: 2.4, axis: 'z', h0: 0.25, h1: 0.25 }],
    zones: [[0.9, 4.4, 270, 450], [2.7, 1.6, 270, 90], [4.5, 4.4, 270, 450]].map(([x, z, a, b]) => ({ surf: 'fast', poly: [...C10_ARC(x, z, 1.4, a, b, 12), ...C10_ARC(x, z, 0.4, b, a, 6)] })),
    posts: [{ x: 1.7, z: 2.9, r: 0.11, look: 'cloud' }, { x: 3.7, z: 3.0, r: 0.11, look: 'cloud' }],
    bumps: [{ x: 5.4, z: 1.0, r: 0.5, h: 0.08 }, { x: 5.4, z: 1.0, r: 0.24, h: -0.05 }],
    movers: [{ kind: 'orbit', x: 4.5, z: 4.4, rx: 0.9, r: 0.14, w: 1.4, phase: 0, look: 'bee' }] },
  /* 10. the cannon stair: five cannons fire you up a zigzag of six islands, each higher than the last; every gun has something standing in front of it */
  { par: 6, crazy: true, sol: [[36,1,0],[134.5,1,0],[300,0.945,0],[130,0.25,0.5],[148.5,0.595,0]], tee: [-0.6, 0.5], cup: [4.4, 8.6], aim0: 60,
    floors: [rect(-1.1, 0, 1.1, 2.2), rect(2.3, 0, 4.5, 2.2), rect(2.3, 3.4, 4.5, 5.6), rect(-1.1, 3.4, 1.1, 5.6), rect(-1.1, 6.8, 1.1, 9.2), rect(2.3, 6.8, 5.3, 9.4)],
    walls: [...C10_RAIL(-1.1, 0, 1.1, 2.2), ...C10_RAIL(2.3, 0, 4.5, 2.2), ...C10_RAIL(2.3, 3.4, 4.5, 5.6), ...C10_RAIL(-1.1, 3.4, 1.1, 5.6), ...C10_RAIL(-1.1, 6.8, 1.1, 9.2), ...C10_RAIL(2.3, 6.8, 5.3, 9.4), [[4.5, 0.85], [3.75, 0.85]]],
    tiers: [[2.3, 0, 4.5, 2.2], [2.3, 3.4, 4.5, 5.6], [-1.1, 3.4, 1.1, 5.6], [-1.1, 6.8, 1.1, 9.2], [2.3, 6.8, 5.3, 9.4]].map((r, i) => ({ poly: C10_PAD(...r), h: 0.2 * (i + 1) })),
    kicks: [{ x: 0.72, z: 1.7, r: 0.17, up: 4, v: 2.7, dir: 90 }, { x: 4.2, z: 0.4, r: 0.17, up: 4, v: 4.5, dir: 0 }, { x: 2.7, z: 5.2, r: 0.17, up: 4, v: 2.7, dir: 270 }, { x: -0.7, z: 3.8, r: 0.17, up: 4, v: 4.5, dir: 0 }, { x: 0.72, z: 7.3, r: 0.17, up: 4, v: 2.7, dir: 90 }],
    posts: [{ x: 0.2, z: 1.3, r: 0.13, look: 'cloud' }, { x: -0.3, z: 4.3, r: 0.13, look: 'cloud' }, { x: 3.7, z: 8.1, r: 0.13, look: 'cloud' }, { x: 4.2, z: 7.9, r: 0.13, look: 'cloud' }],
    zones: [{ surf: 'ice', poly: rect(-1.1, 3.4, 1.1, 5.6) }],
    movers: [{ kind: 'pop', x: 3.35, z: 4.95, r: 0.16, period: 2.8, phase: 0, look: 'tulip' }, { kind: 'slide', ax: -0.4, az: 7.85, bx: 0.7, bz: 7.85, r: 0.14, period: 3.4, phase: 0, rest: 0.25, look: 'cloud' }],
    bumps: [{ x: 4.4, z: 8.6, r: 0.5, h: 0.1 }, { x: 4.4, z: 8.6, r: 0.24, h: -0.05 }] },
  /* 11. the keep climb: three ramps wind up round the keep, square corners, and past the first there is no rail on the wall walk; then in through the roof door to the cup among the turrets */
  { par: 5, sol: [[25.5,1,0],[100,0.5,0],[180,0.625,0],[232.5,0.77,0]], tee: [-1.65, 0.5], cup: [0, 4.65], aim0: 0,
    floors: [[[-2.1, 0], [-1.2, 0], [-1.2, 2.5], [2.1, 2.5], [2.1, 6.7], [-2.1, 6.7]]],
    walls: [[[-1.2, 2.5], [-1.2, 0], [-2.1, 0], [-2.1, 6.7], [-0.6, 6.7]], [[1.4, 6.7], [2.1, 6.7], [2.1, 5.8]], [[2.1, 3.0], [2.1, 2.5], [-1.2, 2.5], [-1.2, 5.8], [1.2, 5.8], [1.2, 3.4], [-0.35, 3.4]], [[-0.95, 3.4], [-1.2, 3.4]]],
    ramps: [{ x0: -2.2, z0: 3.2, x1: -1.2, z1: 5.6, axis: 'z', h0: 0, h1: 0.15 }, { x0: -1.0, z0: 5.8, x1: 1.0, z1: 6.8, axis: 'x', h0: 0.15, h1: 0.3 }, { x0: 1.2, z0: 3.6, x1: 2.2, z1: 5.6, axis: 'z', h0: 0.45, h1: 0.3 }],
    tiers: [{ poly: rect(-2.2, 5.6, -1.0, 6.8), h: 0.15 }, { poly: rect(1.0, 5.6, 2.2, 6.8), h: 0.3 }, { poly: rect(-1.2, 2.4, 2.2, 3.6), h: 0.45 }, { poly: rect(-1.2, 3.4, 1.2, 5.8), h: 0.45 }],
    posts: [[0.98, 3.62], [-0.98, 5.58], [0.98, 5.58], [-0.3, 4.2]].map(([x, z]) => ({ x, z, r: 0.12, top: 0.45, look: 'spire' })),
    movers: [{ kind: 'pop', x: -1.65, z: 4.4, r: 0.15, period: 2.8, phase: 0, look: 'tulip' }, { kind: 'pop', x: 1.65, z: 4.6, r: 0.15, period: 3, phase: 1, look: 'tulip' }] },
  /* 12. (auto) the royal salute: up the lane onto the cannon, over the void to the rail, round the loop, down the pipe into one whirlwind and out of its eye into the other */
  { par: 3, auto: true, sol: [[-3,0.372,0]], tee: [0, 0.5], cup: [0.7, 6.6], aim0: 0,
    floors: [rect(-0.35, 0, 0.35, 3.4), rect(1.5, 2.4, 7.0, 3.5), C10_PEN(4.2, 6.2, 1.36), C10_PEN(0.7, 6.6, 1.64)],
    walls: [ring(rect(-0.35, 0, 0.35, 3.4)), ring(rect(1.5, 2.4, 7.0, 3.5)), ring(C10_PEN(4.2, 6.2, 1.36)), ring(C10_PEN(0.7, 6.6, 1.64))],
    tiers: [{ poly: C10_PAD(1.5, 2.4, 7.0, 3.5), h: 0.5 }, { poly: C10_PEN(4.2, 6.2, 1.46), h: 0.35 }, { poly: C10_PEN(0.7, 6.6, 1.74), h: 0.1 }],
    zones: [{ surf: 'fast', poly: rect(1.5, 2.4, 7.0, 3.5) }],
    kicks: [{ x: 0, z: 3.0, r: 0.18, up: 4, v: 3.2, dir: 90 }],
    drains: [{ x: 4.2, z: 6.2, r: 1.2, depth: 0.3, flat: 0.12 }, { x: 0.7, z: 6.6, r: 1.5, depth: 0.35, flat: 0.12 }],
    tubes: [{ a: [5.0, 2.82], b: [5.0, 3.08], dir: 90, loop: 0.45, min: 1.4, keep: 0.9, color: '#ffd66e' }, { a: [6.6, 3.08], b: [5.33, 6.2], dir: 330, keep: 0, add: 1.8, color: '#6fc0df' }, { a: [4.2, 6.2], b: [2.13, 6.6], dir: 240, keep: 0, add: 2.4, color: '#ef7d6d' }] },
  /* 13. the rainbow road: only one bridge is up when you start; each island hides the switch that raises the next, gold, then coral, then teal, all the way round to the cup */
  { par: 7, crazy: true, sol: [[181.5,0.925,0],[270,1,0],[88.5,0.575,0],[180,0.925,0],[260,0.75,0]], tee: [0, 0.5], cup: [-0.7, 8.3], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 1.8), rect(-0.3, 1.8, 0.3, 3.2), rect(-1.1, 3.2, 1.1, 5.4), rect(-2.5, 4.0, -1.1, 4.6), rect(-4.3, 3.4, -2.5, 5.2), rect(2.5, 3.4, 4.3, 5.2), rect(2.4, 6.6, 4.4, 8.8), rect(-1.4, 6.6, 1.0, 9.0)],
    walls: [...C10_RAIL(-0.8, 0, 0.8, 1.8, ['n', -0.3, 0.3]), ...C10_RAIL(-1.1, 3.2, 1.1, 5.4, ['s', -0.3, 0.3], ['w', 4.0, 4.6], ['e', 4.0, 4.6]), ...C10_RAIL(-4.3, 3.4, -2.5, 5.2, ['e', 4.0, 4.6]), ...C10_RAIL(2.5, 3.4, 4.3, 5.2, ['w', 4.0, 4.6], ['n', 3.4, 4.0]), ...C10_RAIL(2.4, 6.6, 4.4, 8.8, ['s', 3.4, 4.0], ['w', 7.5, 8.1]), ...C10_RAIL(-1.4, 6.6, 1.0, 9.0, ['e', 7.5, 8.1])],
    keys: [{ x: -3.7, z: 4.3, r: 0.13 }, { x: 3.7, z: 4.3, r: 0.13 }, { x: 3.7, z: 7.8, r: 0.13 }],
    bridges: [{ poly: rect(1.09, 4.0, 2.51, 4.6), on: 0 }, { poly: rect(3.4, 5.19, 4.0, 6.61), on: 1 }, { poly: rect(0.99, 7.5, 2.41, 8.1), on: 2 }],
    posts: [{ x: 0, z: 8.0, r: 0.13, look: 'cloud' }, { x: -0.55, z: 7.45, r: 0.13, look: 'cloud' }] },
  /* 14. weathervane: three bare bridges round a square of sky, and on each the wind blows the other way */
  { par: 4, sol: [[0,1,0],[81.5,0.55,0],[-185.33,0.73,0]], tee: [0, 0.5], cup: [4.3, 0.4], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 1.7), rect(-0.27, 1.7, 0.27, 4.2), rect(-0.9, 4.2, 0.9, 6.0), rect(0.9, 4.85, 3.4, 5.4), rect(3.4, 4.2, 5.2, 6.0), rect(4.0, 1.7, 4.54, 4.2), rect(3.3, -0.4, 5.3, 1.7)],
    walls: [...C10_RAIL(-0.8, 0, 0.8, 1.7, ['n', -0.27, 0.27]), ...C10_RAIL(-0.9, 4.2, 0.9, 6.0, ['s', -0.27, 0.27], ['e', 4.85, 5.4]), ...C10_RAIL(3.4, 4.2, 5.2, 6.0, ['w', 4.85, 5.4], ['s', 4.0, 4.54]), ...C10_RAIL(3.3, -0.4, 5.3, 1.7, ['n', 4.0, 4.54])],
    zones: [{ surf: 'fast', push: [1.3, 0], poly: rect(-0.27, 2.3, 0.27, 3.6) }, { surf: 'fast', push: [0, -1.3], poly: rect(1.5, 4.85, 2.8, 5.4) }, { surf: 'fast', push: [-1.3, 0], poly: rect(4.0, 2.3, 4.54, 3.6) },
      ...[rect(-0.27, 1.7, 0.27, 2.3), rect(-0.27, 3.6, 0.27, 4.2), rect(0.9, 4.85, 1.5, 5.4), rect(2.8, 4.85, 3.4, 5.4), rect(4.0, 3.6, 4.54, 4.2), rect(4.0, 1.7, 4.54, 2.3)].map(poly => ({ surf: 'fast', poly }))],
    bumps: [{ x: 4.3, z: 0.4, r: 0.6, h: 0.1 }, { x: 4.3, z: 0.4, r: 0.26, h: -0.05 }] },
  /* 15. swan lake: a crooked causeway over three pools with a swan across the first leg and two more out on the water, or a spring on each bank for whoever dares fly the water */
  { par: 5, sol: [[54,0.925,2],[330,0.375,0],[348.5,0.575,0],[40,0.54,0]], tee: [0, 0.5], cup: [1.3, 10.6], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 1.4], [2.1, 1.4], [2.1, 11.3], [-2.1, 11.3], [-2.1, 1.4], [-0.7, 1.4]],
    zones: [rect(-1.05, 2.5, 2.1, 4.0), rect(-2.1, 5.3, 1.05, 6.8), rect(-1.05, 8.0, 2.1, 9.5)].map(poly => ({ surf: 'water', poly })),
    kicks: [{ x: 1.0, z: 2.0, r: 0.18, up: 3.6 }, { x: -0.9, z: 4.75, r: 0.18, up: 3.6 }, { x: 0.9, z: 7.4, r: 0.18, up: 3.6 }],
    movers: [{ kind: 'slide', ax: -1.7, az: 3.3, bx: -0.85, bz: 3.3, r: 0.17, period: 4.4, phase: 0, rest: 0.3, look: 'swan' }, { kind: 'slide', ax: -1.6, az: 6.05, bx: 0.5, bz: 6.05, r: 0.17, period: 4, phase: 1.5, rest: 0.3, look: 'swan' }, { kind: 'slide', ax: 1.6, az: 8.75, bx: -0.5, bz: 8.75, r: 0.17, period: 3.6, phase: 3, rest: 0.3, look: 'swan' }] },
  /* 16. the royal croquet lawn: five hedges, five hoops, never two in a line; and a swan on the last lawn who will not be hurried */
  { par: 5, sol: [[57,1,0],[151,0.95,0],[229,0.97,0]], tee: [0, 0.5], cup: [0.9, 9.0], aim0: 35,
    shape: rect(-1.7, 0, 1.7, 9.8),
    inner: [[1.0, 1.9], [-0.9, 3.4], [0.5, 4.9], [-1.0, 6.4], [0.1, 7.9]].flatMap(([x, z]) => [[[-1.7, z], [x - 0.21, z]], [[x + 0.21, z], [1.7, z]]]),
    movers: [{ kind: 'slide', ax: -1.2, az: 8.6, bx: 0.3, bz: 8.6, r: 0.13, period: 3.6, phase: 0, rest: 0.3, look: 'swan' }] },
  /* 17. the sliding door: a swan glides to and fro behind two doorways, so one is always open; the right one is a kicker over the gap, the left one a slick stair down; then climb the bare rainbow to the crown isle, where a bee is waiting */
  { par: 4, crazy: true, sol: [[20,0.88,0],[52,0.72,0]], tee: [0, 0.5], cup: [-0.5, 11.9], aim0: 0,
    floors: [rect(-1.2, 0, 1.2, 4.0), rect(-1.2, 4.0, -0.4, 5.0), rect(0.5, 4.0, 1.1, 6.6), rect(-1.6, 6.6, 1.6, 8.8), rect(0.1, 8.8, 0.6, 10.4), rect(-1.3, 10.4, 1.3, 12.7)],
    walls: [[[-1.2, 5.0], [-1.2, 0], [1.2, 0], [1.2, 4.0], [1.1, 4.0]], [[-0.4, 5.0], [-0.4, 3.4]], [[-0.4, 4.0], [0.5, 4.0], [0.5, 3.4]], [[0.6, 8.8], [1.6, 8.8], [1.6, 6.6], [1.1, 6.6]], [[-1.6, 8.0], [-1.6, 8.8], [0.1, 8.8]], [[-1.3, 11.7], [-1.3, 12.7], [1.3, 12.7], [1.3, 11.7]]],
    ramps: [{ x0: -1.3, z0: 4.2, x1: -0.4, z1: 5.0, axis: 'z', h0: 0.3, h1: 0.45 }, { x0: 0.5, z0: 4.6, x1: 1.1, z1: 6.6, axis: 'z', h0: 0.3, h1: 0.1 }, { x0: 0.05, z0: 8.8, x1: 0.65, z1: 10.4, axis: 'z', h0: 0.1, h1: 0.35 }],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 4.6), h: 0.3 }, { poly: rect(-1.7, 6.6, 1.7, 8.9), h: 0.1 }, { poly: rect(-1.4, 10.4, 1.4, 12.8), h: 0.35 }],
    zones: [{ surf: 'fast', poly: rect(0.5, 4.0, 1.1, 6.6) }],
    bumps: [{ x: -0.5, z: 11.9, r: 0.5, h: 0.1 }, { x: -0.5, z: 11.9, r: 0.24, h: -0.05 }],
    movers: [{ kind: 'slide', ax: -0.6, az: 3.1, bx: 0.6, bz: 3.1, r: 0.16, period: 3.8, phase: 0, rest: 0.35, look: 'swan' }, { kind: 'orbit', x: 0.1, z: 11.35, rx: 0.42, r: 0.13, w: 1.5, phase: 0, look: 'bee' }] },
  /* 18. the crown kingdom: two crowns to win before the royal doors open. The cannon flies you to the first and the pipe brings you home; the windy bridge leads to the second; then up the red stair, both doors down, to the crown and its ring of turrets */
  { crazy: true, par: 7, sol: [[114,1,0],[40,1,0],[76,0.5,0],[0,0.625,0],[300,0.375,0],[339.5,0.72,0]], tee: [1.1, 3.3], cup: [0.4, 10.6], aim0: 290, regalia: ['crown', -3.15, 10.4, 0.85],
    floors: [rect(-1.8, 2.7, 1.8, 6.4), rect(-5.6, 3.4, -3.0, 4.1), rect(1.8, 4.5, 4.0, 5.05), rect(4.0, 3.8, 5.8, 5.8), rect(-0.35, 6.4, 0.35, 8.8), rect(-1.7, 8.8, 1.7, 11.6)],
    walls: [...C10_RAIL(-1.8, 2.7, 1.8, 6.4, ['e', 4.5, 5.05], ['n', -0.35, 0.35]), ...C10_RAIL(-5.6, 3.4, -3.0, 4.1), ...C10_RAIL(4.0, 3.8, 5.8, 5.8, ['w', 4.5, 5.05]), ...C10_RAIL(-1.7, 8.8, 1.7, 11.6, ['s', -0.35, 0.35]), [[-0.35, 6.4], [-0.35, 8.8]], [[0.35, 6.4], [0.35, 8.8]]],
    ramps: [{ x0: -0.45, z0: 7.0, x1: 0.45, z1: 8.8, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: C10_PAD(-1.7, 8.8, 1.7, 11.6), h: 0.3 }],
    zones: [{ surf: 'fast', push: [0, -1.2], poly: rect(2.3, 4.5, 3.4, 5.05) }, { surf: 'fast', poly: rect(1.8, 4.5, 2.3, 5.05) }, { surf: 'fast', poly: rect(3.4, 4.5, 4.0, 5.05) }],
    kicks: [{ x: -1.35, z: 3.75, r: 0.17, up: 3.6, v: 3, dir: 270 }],
    keys: [{ x: -4.5, z: 3.75, r: 0.16 }, { x: 5.35, z: 5.35, r: 0.13 }],
    doors: [{ line: [[-0.35, 6.4], [0.35, 6.4]], off: 0 }, { line: [[-0.35, 6.75], [0.35, 6.75]], off: 1 }],
    tubes: [{ a: [-5.2, 3.75], b: [1.3, 3.9], dir: 0, keep: 0, add: 0.8, color: '#ffd66e' }, { a: [5.35, 4.25], b: [1.4, 5.9], dir: 270, keep: 0, add: 0.75, color: '#ef7d6d' }],
    posts: [[-0.3, 3.45], [0.4, 9.7], [-0.45, 10.35], [-0.15, 11.3], [0.95, 11.3], [1.25, 10.35]].map(([x, z]) => ({ x, z, r: 0.12, top: z < 5 ? 0.3 : 0.45, look: 'spire' })),
    bumps: [{ x: 0.4, z: 10.6, r: 0.22, h: -0.03 }],
    movers: [{ kind: 'gate', ax: -0.75, az: 9.35, bx: 0.75, bz: 9.35, len: 0.45, ang: 90, period: 2.6, phase: 0, look: 'goldgate' }, { kind: 'orbit', x: 0, z: 4.7, rx: 0.5, rz: 0.4, r: 0.14, w: 1.6, phase: 0, look: 'bee' }] },
] });
