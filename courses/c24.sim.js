/* world 4, course 24, snow peak, the summit circuit: the world's masterpiece. Stacked terraces and
   switchback stairs, chained ice caves, lift bars guarding every drop, sinkholes with caves at the
   bottom and a grand bobsled run that rides itself all the way home. */
const C24_MAN = (x, z, r = 0.16) => ({ x, z, r, top: 0.4, look: 'snowman' });
/* an open-water hole in the ice: a rough n-gon (deterministic, no randomness) */
const C24_POOL = (cx, cz, rx, rz = rx, n = 10) => Array.from({ length: n }, (_, i) => {
  const a = i * 2 * Math.PI / n, k = 1 + 0.08 * dcos(3 * a);
  return [+(cx + dsin(a) * rx * k).toFixed(3), +(cz + dcos(a) * rz * k).toFixed(3)];
});
/* a rounded board: n straight pieces round (cx, cz) from heading a0 to a1 degrees (0 is +z, 90 is +x) */
const C24_ARC = (cx, cz, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [+(cx + dsin(a) * r).toFixed(3), +(cz + dcos(a) * r).toFixed(3)];
});
registerWorld(24, { holes: [
  /* 1. gondola deck: off the deck, over the ice past the snowball, up the ramp to the cup shelf */
  { par: 3, sol: [[12.75,0.81,0]], tee: [0, 0.5], cup: [0.4, 6.7], shape: rect(-1, 0, 1, 7.6),
    tiers: [{ poly: rect(-1, 0, 1, 1.6), h: 0.3 }, { poly: rect(-1, 5.0, 1, 7.6), h: 0.22 }],
    ramps: [{ x0: -1, z0: 4.2, x1: 1, z1: 5.0, axis: 'z', h0: 0, h1: 0.22 }],
    zones: [{ surf: 'fast', poly: rect(-1, 1.6, 1, 4.2) }], movers: [{ kind: 'slide', ax: -0.55, az: 3, bx: 0.55, bz: 3, r: 0.16, period: 2.8, phase: 0, look: 'snowball' }], posts: [C24_MAN(-0.3, 6.3)] },
  /* 2. switchback stair: up the first ramp through the fence, across, up the second ramp to the top terrace */
  { par: 3, sol: [[50,1,0],[292,1,0]], tee: [-0.6, 0.5], cup: [0.6, 5.8], aim0: 20, shape: rect(-1.4, 0, 1.4, 6.6),
    inner: [[[-1.4, 2.2], [0.6, 2.2]], [[-0.6, 4.4], [1.4, 4.4]]],
    tiers: [{ poly: rect(-1.4, 2.2, 1.4, 4.4), h: 0.2 }, { poly: rect(-1.4, 4.4, 1.4, 6.6), h: 0.4 }],
    ramps: [{ x0: 0.6, z0: 1.6, x1: 1.4, z1: 2.8, axis: 'z', h0: 0, h1: 0.2 }, { x0: -1.4, z0: 3.8, x1: -0.6, z1: 5.0, axis: 'z', h0: 0.2, h1: 0.4 }],
    bumps: [{ x: 0.6, z: 5.8, r: 0.5, h: 0.06 }], posts: [C24_MAN(0, 3.3)] },
  /* 3. cave relay: the first cave fires you across the middle chamber into the second; the lift bar decides */
  { par: 3, sol: [[58,0.76,1.5],[2,0.92,0]], tee: [0, 0.5], cup: [0.4, 6.3], aim0: 50, shape: rect(-1.6, 0, 1.6, 7.2), inner: [[[-1.6, 2.4], [1.6, 2.4]], [[-1.6, 4.8], [1.6, 4.8]]],
    tubes: [{ a: [0.9, 1.9], b: [-0.9, 3.0], dir: 90 }, { a: [0.9, 3.0], b: [-0.9, 5.4], dir: 45 }],
    movers: [{ kind: 'orbit', x: 0, z: 3.5, rx: 0.7, rz: 0.5, r: 0.16, w: 1.6, phase: 0, look: 'sled' }], zones: [{ surf: 'ice', poly: rect(-1.6, 4.8, 1.6, 7.2) }],
    bumps: [{ x: 0.4, z: 6.3, r: 0.5, h: 0.08 }], posts: [C24_MAN(-0.2, 6.6), C24_MAN(-0.3, 1.4)] },
  /* 4. the summit green: a fourteen metre green that leans left all the way, a broad ridge across
     the middle and a swale behind it; lag over the ridge and let the tilt bring it home */
  { par: 3, sol: [[6,1,0],[64,0.96,0]], tee: [1.0, 0.5], cup: [-1.0, 12.8], shape: rect(-2, 0, 2, 14),
    tiers: [{ poly: rect(-2, 0, 2, 14), h: 0.03, sx: 0.012, sz: 0.004 }],
    bumps: [{ x: 0.2, z: 6.0, r: 1.6, h: 0.16 }, { x: -1.6, z: 6.4, r: 1.2, h: 0.1 }, { x: -0.2, z: 9.4, r: 1.5, h: -0.12 }, { x: 1.2, z: 11.6, r: 1.0, h: 0.08 }] },
  /* 5. sinkhole lift: roll into the sinkhole and its cave lifts you to the high shelf; drop off the shelf to the cup */
  { par: 3, sol: [[330,1,0],[110,1,0]], tee: [0, 0.5], cup: [0.9, 2.0], aim0: 0, shape: rect(-1.4, 0, 1.4, 6.6), inner: [[[0.2, 0], [0.2, 3.4]]],
    tiers: [{ poly: rect(-1.4, 4.6, 1.4, 6.6), h: 0.3 }], ramps: [{ x0: -1.4, z0: 3.8, x1: -0.4, z1: 4.6, axis: 'z', h0: 0, h1: 0.3 }],
    bumps: [{ x: -0.6, z: 2.6, r: 0.6, h: -0.25 }, { x: 0.9, z: 2.0, r: 0.5, h: 0.06 }], tubes: [{ a: [-0.6, 2.6], b: [-0.4, 5.6], dir: 90 }],
    zones: [{ surf: 'ice', poly: rect(-1.4, 4.6, 1.4, 6.6) }], posts: [C24_MAN(0.9, 5.6)] },
  /* 6. lift tower: up the lift ramp past the first bar or the cave onto the deck, then through the fence gap past the second bar, down to the lake */
  { par: 4, sol: [[358,0.88,0],[8,0.56,0]], tee: [0, 0.5], cup: [-0.6, 8.6], shape: rect(-1.4, 0, 1.4, 9.4), inner: [[[-1.4, 6.0], [-0.3, 6.0]], [[0.3, 6.0], [1.4, 6.0]]],
    ramps: [{ x0: -0.45, z0: 2.0, x1: 0.45, z1: 3.6, axis: 'z', h0: 0, h1: 0.3 }], tiers: [{ poly: rect(-1.4, 3.6, 1.4, 6.0), h: 0.3 }],
    movers: [{ kind: 'gate', ax: -0.8, az: 4, bx: 0.8, bz: 4, len: 0.35, ang: 90, period: 3.2, phase: 0, look: 'gondola' }, { kind: 'pop', x: 0, z: 5.75, r: 0.17, period: 2.8, phase: 1, look: 'seal' }], tubes: [{ a: [1.0, 1.4], b: [0.9, 4.9], dir: 330 }],
    zones: [{ surf: 'water', poly: C24_POOL(0.5, 8.0, 0.4, 0.35) }, { surf: 'ice', poly: rect(-1.4, 6.0, 1.4, 7.4) }],
    bumps: [{ x: -0.6, z: 8.6, r: 0.5, h: 0.08 }], posts: [C24_MAN(0.1, 9.0)] },
  /* 7. the snow globe pinball table: fire the plunger lane, ride the arch round the top and drop through the bumpers and between the flippers; the harder the shot, the further round it falls */
  { par: 2, crazy: true, sol: [[20,1,0]], tee: [-1.66, 0.5], cup: [0.75, 0.55], aim0: 0,
    shape: [[-1.85, 0], [1.25, 0], [1.25, 2.3], [1.25, 3.5], ...C24_ARC(-0.3, 3.5, 1.55, 90, -90, 18).slice(1), [-1.85, 2.3]],
    inner: [[[-1.2, 0], [-1.2, 1.7], [-1.2, 3.3]], [[-1.2, 1.8], [-0.5, 1.2]], [[1.25, 1.8], [0.3, 1.2]]],
    ramps: [{ x0: -1.9, z0: 1.0, x1: 1.3, z1: 5.1, axis: 'z', h0: 0, h1: 0.59 }],
    zones: [{ surf: 'fast', poly: [[-1.85, 0.9], [-1.2, 0.9], [-1.2, 3.5], ...C24_ARC(-0.3, 3.5, 1.55, -30, -90, 6)] }],
    posts: [{ x: -0.1, z: 3.6, r: 0.17, e: 1.15, look: 'bumper' }, { x: -0.65, z: 2.8, r: 0.17, e: 1.15, look: 'bumper' }, { x: 0.45, z: 2.8, r: 0.17, e: 1.15, look: 'bumper' }] },
  /* 8. crevasse: cross one of the two ice bridges over the crevasse, then up the narrow ramp to the cup shelf */
  { par: 3, sol: [[341,0.92,0]], tee: [0, 0.5], cup: [0.6, 7.0], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 3.0), rect(-0.8, 3.0, -0.4, 4.2), rect(0.4, 3.0, 0.8, 4.2), rect(-1.2, 4.2, 1.2, 7.8)],
    walls: [[[-0.8, 4.2], [-0.8, 0], [0.8, 0], [0.8, 4.2]], [[-0.8, 4.2], [-1.2, 4.2], [-1.2, 7.8], [1.2, 7.8], [1.2, 4.2], [0.8, 4.2]]],
    tiers: [{ poly: rect(-1.2, 6.2, 1.2, 7.8), h: 0.2 }], ramps: [{ x0: -0.3, z0: 5.6, x1: 0.3, z1: 6.2, axis: 'z', h0: 0, h1: 0.2 }],
    zones: [{ surf: 'ice', poly: rect(-0.8, 3.0, -0.4, 4.2) }, { surf: 'ice', poly: rect(0.4, 3.0, 0.8, 4.2) }],
    bumps: [{ x: 0.6, z: 5.0, r: 0.3, h: 0.1 }], posts: [C24_MAN(-0.5, 7.2)] },
  /* 9. the grand bobsled: the push-start booster, the banked turn at the top, up the kicker onto the
     race deck and off its lip into the collector drain; its cave fires you sideways into the big
     spiral drain, whose cave feeds the cup drain. Seven stages, one putt. */
  { par: 4, auto: true, sol: [[-3, 0.955, 0]], tee: [0, 0.5], cup: [4.6, 2.0], aim0: 0, shape: rect(-0.5, 0, 5.6, 6.0),
    inner: [[[0.5, 0], [0.5, 4.6], [5.6, 4.6]], [[-0.5, 5.3], [0.2, 6.0]]],
    tiers: [{ poly: rect(2.4, 4.6, 3.4, 6.0), h: 0.2 }], ramps: [{ x0: 1.4, z0: 4.6, x1: 2.4, z1: 6.0, axis: 'x', h0: 0, h1: 0.2 }],
    zones: [{ surf: 'fast', push: [0, 1.2], poly: rect(-0.5, 1.0, 0.5, 4.0) }],
    drains: [{ x: 4.7, z: 5.3, r: 0.8, depth: 0.22, flat: 0.12 }, { x: 2.1, z: 2.2, r: 1.15, depth: 0.3, flat: 0.12 }, { x: 4.6, z: 2.0, r: 1.0, depth: 0.25, flat: 0.12 }],
    tubes: [{ a: [4.7, 5.3], b: [0.85, 2.2], dir: 40, keep: 0, add: 1.0 }, { a: [2.1, 2.2], b: [4.6, 0.85], dir: 40, keep: 0, add: 1.0 }] },
  /* 10. gate terraces: four terraces, each snow fence open at one gap; lift bars slide across the top two */
  { par: 4, sol: [[358,0.72,16],[306,0.56,0]], tee: [0, 0.5], cup: [0.4, 8.8], shape: rect(-1.4, 0, 1.4, 9.6),
    inner: [[[-1.4, 2.6], [-0.3, 2.6]], [[0.3, 2.6], [1.4, 2.6]], [[-1.4, 5.2], [0.5, 5.2]], [[1.1, 5.2], [1.4, 5.2]], [[-1.4, 7.6], [-1.1, 7.6]], [[-0.5, 7.6], [1.4, 7.6]]],
    tiers: [{ poly: rect(-1.4, 0, 1.4, 2.6), h: 0.42 }, { poly: rect(-1.4, 2.6, 1.4, 5.2), h: 0.28 }, { poly: rect(-1.4, 5.2, 1.4, 7.6), h: 0.14 }],
    movers: [
      { kind: 'gate', ax: -0.5, az: 2.35, bx: 0.5, bz: 2.35, len: 0.3, ang: 90, period: 2.8, phase: 0, look: 'iceblock' },
      { kind: 'gate', ax: 0.2, az: 4.95, bx: 0.8, bz: 4.95, len: 0.3, ang: 90, period: 3.1, phase: 1, rest: 0.3, look: 'iceblock' },
    ],
    zones: [{ surf: 'ice', poly: rect(-1.4, 2.6, 1.4, 5.2) }, { surf: 'water', poly: C24_POOL(-0.3, 6.4, 0.35, 0.3) }],
    bumps: [{ x: 0.6, z: 6.6, r: 0.3, h: 0.1 }, { x: 0.4, z: 8.8, r: 0.5, h: 0.06 }], posts: [C24_MAN(-0.4, 8.9)] },
  /* 11. the cornice: a long green with a snow spine down the middle; tee off the right of it, and
     the cup sits on the left behind it, so the lag has to ride the spine or swing round its end */
  { par: 3, sol: [[36,1,0],[44,0.84,0]], tee: [1.4, 0.5], cup: [-1.1, 9.6], shape: rect(-2.2, 0, 2.2, 10.6),
    tiers: [{ poly: rect(-2.2, 0, 2.2, 10.6), h: 0.04, sx: -0.01, sz: 0.004 }],
    bumps: [{ x: 0, z: 3.4, r: 1.1, h: 0.16 }, { x: -0.1, z: 5.4, r: 1.2, h: 0.18 }, { x: 0.1, z: 7.4, r: 1.0, h: 0.14 }, { x: -1.2, z: 7.6, r: 1.0, h: -0.07 }] },
  /* 12. twin chutes: the icy chute past the open water or the mogul chute, onto the terrace, then through the gated fence to the cup */
  { par: 4, sol: [[5,0.74,1]], tee: [0, 0.5], cup: [-0.5, 8.4], shape: rect(-1.4, 0, 1.4, 9.2),
    inner: [[[0, 1.6], [0, 5.6]], [[-1.4, 7.0], [-0.3, 7.0]], [[0.3, 7.0], [1.4, 7.0]]],
    tiers: [{ poly: rect(-1.4, 0, 1.4, 1.4), h: 0.42 }, { poly: rect(-1.4, 5.6, 1.4, 7.0), h: 0.14 }],
    ramps: [{ x0: -1.4, z0: 1.4, x1: 1.4, z1: 5.6, axis: 'z', h0: 0.42, h1: 0.14 }],
    zones: [{ surf: 'water', poly: C24_POOL(-0.7, 3.6, 0.3, 0.35) }, { surf: 'ice', poly: rect(-1.4, 1.4, 0, 5.6) }],
    bumps: [{ x: 0.5, z: 2.6, r: 0.3, h: 0.12 }, { x: 0.9, z: 3.6, r: 0.3, h: 0.12 }, { x: 0.4, z: 4.6, r: 0.3, h: 0.12 }],
    movers: [{ kind: 'swing', x: 0, z: 6.75, len: 0.5, ang: 180, amp: 65, period: 2.8, phase: 0, look: 'slalom' }], posts: [C24_MAN(0.4, 8.6)] },
  /* 13. snowball skee-ball: up the ramp and over the gutter onto the board; the two far corner rings pay best, their caves come out past the pool by the cup, the near ones leave a longer way
     home */
  { par: 3, crazy: true, sol: [[2,0.88,0],[22,0.36,0]], tee: [0, 0.5], cup: [2.7, 5.6], aim0: 0,
    shape: [[-0.5, 0], [0.5, 0], [0.5, 2.9], [1.2, 2.9], [1.2, 1.4], [3.3, 1.4], [3.3, 6.2], [1.2, 6.2], [1.2, 6.9], [-1.2, 6.9], [-1.2, 2.9], [-0.5, 2.9]],
    inner: [[[1.2, 2.9], [1.2, 6.2]]],
    ramps: [{ x0: -0.5, z0: 1.8, x1: 0.5, z1: 2.9, axis: 'z', h0: 0, h1: 0.4 }], tiers: [{ poly: rect(-1.2, 3.5, 1.2, 6.9), h: 0.2 }],
    drains: [[0, 4.3], [0, 5.4], [-0.75, 6.3], [0.75, 6.3]].map(([x, z]) => ({ x, z, r: 0.42, depth: 0.12, flat: 0.13 })),
    tubes: [{ a: [0, 4.3], b: [1.7, 1.9], dir: 90, keep: 0, add: 0.5 }, { a: [0, 5.4], b: [2.8, 2.8], dir: 0, keep: 0, add: 0.6 }, { a: [-0.75, 6.3], b: [1.6, 4.8], dir: 60, keep: 0, add: 0.5 }, { a: [0.75, 6.3], b: [1.6, 4.8], dir: 60, keep: 0, add: 0.5 }, { a: [-0.95, 3.2], b: [1.7, 1.9], dir: 90, keep: 0, add: 0.5 }],
    zones: [{ surf: 'water', poly: rect(1.2, 3.7, 2.5, 4.25) }], posts: [C24_MAN(2.45, 4.9, 0.13)] },
  /* 14. sinkholes: three icy sinkholes with a cave at the bottom of each; one to the cup shelf, two back up the hill */
  { par: 4, sol: [[17,0.78,0]], tee: [0, 0.5], cup: [0.6, 7.6], shape: rect(-1.6, 0, 1.6, 8.4),
    tiers: [{ poly: rect(-1.6, 0, 1.6, 1.6), h: 0.25 }, { poly: rect(-1.6, 6.4, 1.6, 8.4), h: 0.2 }],
    ramps: [{ x0: 0.9, z0: 5.8, x1: 1.6, z1: 6.4, axis: 'z', h0: 0, h1: 0.2 }],
    bumps: [{ x: -0.8, z: 3.0, r: 0.6, h: -0.25 }, { x: 0.7, z: 3.4, r: 0.6, h: -0.25 }, { x: -0.3, z: 4.9, r: 0.6, h: -0.25 }],
    tubes: [{ a: [-0.3, 4.9], b: [-1.0, 7.0], dir: 90 }, { a: [-0.8, 3.0], b: [-1.2, 1.0], dir: 90 }, { a: [0.7, 3.4], b: [1.2, 1.0], dir: 270 }],
    zones: [{ surf: 'fast', poly: rect(-1.6, 1.6, 1.6, 5.8) }], posts: [C24_MAN(1.1, 8.0)] },
  /* 15. lift chain: three decks up the mountain, a lift bar at the top of every ramp, then off the summit deck to the lake */
  { par: 5, crazy: true, sol: [[7.5,0.82,2],[144.5,0.85,2],[316.5,0.55,2.6]], tee: [0, 0.5], cup: [0.5, 11.0], shape: rect(-1.4, 0, 1.4, 11.8),
    ramps: [{ x0: -0.45, z0: 1.4, x1: 0.45, z1: 2.6, axis: 'z', h0: 0, h1: 0.14 }, { x0: 0.5, z0: 4.4, x1: 1.4, z1: 5.4, axis: 'z', h0: 0.14, h1: 0.28 },
      { x0: -1.4, z0: 7.0, x1: -0.5, z1: 8.0, axis: 'z', h0: 0.28, h1: 0.42 }],
    tiers: [{ poly: rect(-1.4, 2.6, 1.4, 5.4), h: 0.14 }, { poly: rect(-1.4, 5.4, 1.4, 8.0), h: 0.28 }, { poly: rect(-1.4, 8.0, 1.4, 9.4), h: 0.42 }],
    movers: [
      { kind: 'gate', ax: -0.8, az: 3, bx: 0.8, bz: 3, len: 0.35, ang: 90, period: 3, phase: 0, look: 'gondola' },
      { kind: 'slide', ax: -0.8, az: 5.8, bx: 0.8, bz: 5.8, r: 0.17, period: 3.8, phase: 1, rest: 0.3, look: 'groomer' },
      { kind: 'slide', ax: -0.8, az: 8.4, bx: 0.8, bz: 8.4, r: 0.16, period: 3.8, phase: 2, rest: 0.35, look: 'penguin' },
    ],
    zones: [{ surf: 'ice', poly: rect(-1.4, 8.0, 1.4, 9.4) }, { surf: 'water', poly: C24_POOL(-0.5, 10.6, 0.35, 0.3) }],
    bumps: [{ x: 0.5, z: 11.0, r: 0.4, h: 0.05 }], posts: [C24_MAN(-0.6, 4.0), C24_MAN(0.6, 7.0)] },
  /* 16. the long run-out: a twelve metre green falling away from the tee, three tilted tiers on
     wide banks, a swale and a crown; the pace is everything */
  { par: 3, sol: [[162,0.88,0],[6,0.24,0]], tee: [-0.8, 0.5], cup: [0.8, 11.4], shape: rect(-1.8, 0, 1.8, 12.4),
    tiers: [{ poly: rect(-1.8, 0, 1.8, 4.0), h: 0.24, sx: -0.01, sz: -0.006 }, { poly: rect(-1.8, 5.2, 1.8, 8.4), h: 0.12, sx: 0.012 }, { poly: rect(-1.8, 9.4, 1.8, 12.4), h: 0.02, sx: -0.008 }],
    ramps: [{ x0: -1.8, z0: 4.0, x1: 1.8, z1: 5.2, axis: 'z', h0: 0.216, h1: 0.12 }, { x0: -1.8, z0: 8.4, x1: 1.8, z1: 9.4, axis: 'z', h0: 0.12, h1: 0.02 }],
    bumps: [{ x: 0.5, z: 2.2, r: 1.2, h: -0.08 }, { x: -0.6, z: 6.8, r: 1.3, h: 0.12 }, { x: 0.2, z: 10.4, r: 0.9, h: -0.06 }] },
  /* 17. cave maze: four chambers; walk the gaps round or chain the caves through the middle */
  { par: 4, crazy: true, sol: [[40,0.96,0],[37,0.82,0]], tee: [0, 0.5], cup: [-0.9, 8.0], aim0: 0, shape: rect(-1.6, 0, 1.6, 9.0),
    inner: [[[-1.6, 2.4], [1.0, 2.4]], [[-1.0, 4.6], [1.6, 4.6]], [[-1.6, 6.8], [1.0, 6.8]]],
    tubes: [{ a: [-0.9, 1.8], b: [0.9, 3.0], dir: 0 }, { a: [0.0, 4.0], b: [-0.9, 5.2], dir: 90 }, { a: [0.9, 6.2], b: [0.9, 7.4], dir: 270 }],
    tiers: [{ poly: rect(-1.6, 6.8, 1.6, 9.0), h: 0.15 }], ramps: [{ x0: 1.0, z0: 6.2, x1: 1.6, z1: 7.4, axis: 'z', h0: 0, h1: 0.15 }],
    zones: [{ surf: 'ice', poly: rect(-1.6, 2.4, 1.6, 4.6) }], posts: [C24_MAN(0.3, 1.2), C24_MAN(-0.2, 8.4)], movers: [{ kind: 'pop', x: 0.1, z: 5.8, r: 0.16, period: 2.8, phase: 0, look: 'yeti' }] },
  /* 18. the ice palace: up the grand stair, through the gate while the lift bar is clear (or by the secret passage in the corner),
     down into the courtyard, round the snowman guard and in at the door of the round keep, whose floor gathers the ball home */
  { par: 4, crazy: true, sol: [[358.5,0.97,0.5]], tee: [0, 0.5], cup: [0, 9.6], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 3.4], [1.8, 3.4], [1.8, 5.4], [1.8, 8.654], ...C24_ARC(0, 9.5, 0.9, 160, -160, 16), [-1.8, 8.654], [-1.8, 5.4], [-1.8, 3.4], [-0.7, 3.4]],
    inner: [[[-1.8, 5.4], [-0.32, 5.4]], [[0.32, 5.4], [1.8, 5.4]]], tiers: [{ poly: rect(-2.1, 3.4, 2.1, 5.4), h: 0.24 }],
    ramps: [{ x0: -0.7, z0: 1.6, x1: 0.7, z1: 3.4, axis: 'z', h0: 0, h1: 0.24 }, { x0: -2.1, z0: 5.4, x1: 2.1, z1: 6.6, axis: 'z', h0: 0.24, h1: 0 }],
    drains: [{ x: 0, z: 9.6, r: 0.6, depth: 0.05, flat: 0.12 }], tubes: [{ a: [-1.4, 4.9], b: [1.3, 7.9], dir: 300 }],
    posts: [C24_MAN(0, 7.5)], movers: [{ kind: 'swing', x: 0, z: 5.02, len: 0.5, ang: 180, amp: 65, period: 2.8, phase: 0, look: 'slalom' }] },
] });
