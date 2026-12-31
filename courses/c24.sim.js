/* world 4, course 24, snow peak, the summit circuit: the world's masterpiece. Stacked terraces and
   switchback stairs, chained ice caves, lift bars guarding every drop, sinkholes with caves at the
   bottom and a summit train that rides itself all the way home. */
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
const C24_MALLOW = (x, z, r = 0.15) => ({ x, z, r, top: 0.22, look: 'mallow' });
const C24_GUM = (x, z, r = 0.14) => ({ x, z, r, top: 0.24, look: 'gumdrop' });
const C24_GEM = (x, z, r = 0.16) => ({ x, z, r, top: 0.3, look: 'gem' });
registerWorld(24, { holes: [
  /* 1. the mitten: the bell is where the thumb begins, and it opens the way up to the fingers. Bounce it off the thumb and back into the palm, and you are straight below the door */
  { par: 3, sol: [[39,1,0],[9.5,0.845,0]], tee: [-0.35, 0.5], cup: [-0.35, 5.0], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 1.2], [1.05, 1.6], [1.05, 1.9], [1.95, 2.5], ...C24_ARC(1.75, 3.0, 0.52, 110, -30, 6), [1.05, 3.05], ...C24_ARC(0, 4.9, 1.05, 90, -90, 12), [-1.05, 1.6], [-0.8, 1.2]],
    inner: [[[-1.05, 3.6], [-0.4, 3.6]], [[0.4, 3.6], [1.05, 3.6]]], keys: [{ x: 1.15, z: 2.5, r: 0.17 }], doors: [{ line: [[-0.4, 3.6], [0.4, 3.6]], off: 0 }], posts: [C24_MAN(0.45, 4.7)] },
  /* 2. the candy cane: up the stick and round the crook. A firm putt rides the wall right round to the end of it; a soft one stops at the top, with the bend still to play */
  { par: 3, sol: [[6,1,0],[134.63,0.245,0]], tee: [1.0, 0.5], cup: [-1.0, 3.3], aim0: 0,
    shape: C4_LANE([[1.0, 0], [1.0, 1.4], [1.0, 2.8], ...C24_ARC(0, 4.2, 1.0, 90, -90, 14), [-1.0, 2.8]], () => 0.45), bumps: [{ x: -1.0, z: 3.95, r: 0.4, h: 0.12 }], posts: [C24_GUM(0, 5.15), C24_GUM(-0.75, 3.7, 0.12)] },
  /* 3. cave relay: the first cave fires you across the middle chamber into the second; the lift bar decides */
  { par: 3, sol: [[30,0.825,0],[20,0.365,0]], tee: [0, 0.5], cup: [0.4, 6.3], aim0: 50, shape: rect(-1.6, 0, 1.6, 7.2), inner: [[[-1.6, 2.4], [1.6, 2.4]], [[-1.6, 4.8], [1.6, 4.8]]],
    tubes: [{ a: [0.9, 1.9], b: [-0.9, 3.0], dir: 90 }, { a: [0.9, 3.0], b: [-0.9, 5.4], dir: 45 }],
    movers: [{ kind: 'orbit', x: 0, z: 3.5, rx: 0.7, rz: 0.5, r: 0.16, w: 1.6, phase: 0, look: 'sled' }], zones: [{ surf: 'ice', poly: rect(-1.6, 4.8, 1.6, 7.2) }],
    bumps: [{ x: 0.4, z: 6.3, r: 0.5, h: 0.08 }], posts: [C24_MAN(-0.2, 6.6), C24_MAN(-0.3, 1.4)] },
  /* 4. the summit green: a fourteen metre green that leans left all the way, a broad ridge across
     the middle and a crevasse behind it, open only on the left; go over the ridge and round the end of it, then through the gap in the snow fence and let the tilt bring the ball home */
  { par: 3, sol: [[0,0.875,0]], tee: [1.0, 0.5], cup: [-1.0, 12.8], shape: rect(-2, 0, 2, 14),
    tiers: [{ poly: rect(-2, 0, 2, 14), h: 0.03, sx: 0.018, sz: 0.004 }],
    zones: [{ surf: 'water', poly: [[-2, 8.2], [0.6, 7.6], [0.65, 8.1], [-2, 8.8]] }], posts: [C24_MAN(0.2, 12.4)], inner: [[[-2, 11.2], [0.4, 11.2]]],
    bumps: [{ x: 0.2, z: 6.0, r: 1.6, h: 0.16 }, { x: -1.6, z: 6.4, r: 1.2, h: 0.1 }, { x: -0.2, z: 9.4, r: 1.5, h: -0.12 }, { x: 1.2, z: 11.6, r: 1.0, h: 0.08 }] },
  /* 5. the cocoa mug: the cup is up among the marshmallows. Go in by the chink on the left, or take the handle round, and mind the cocoa: nothing rolls far in that */
  { par: 3, sol: [[12,0.75,0],[228.5,0.595,0]], tee: [0, 0.5], cup: [-0.9, 4.1], aim0: 0,
    shape: [[-0.5, 0], [0.5, 0], [0.5, 1.2], [1.1, 1.2], ...C24_ARC(1.1, 3.2, 1.4, 180, 0, 14), [1.1, 5.8], [-1.4, 5.8], [-1.4, 1.2], [-0.5, 1.2]],
    inner: [ring(C24_ARC(1.1, 3.2, 0.65, 180, 0, 10)), [[1.1, 3.2], [0.82, 3.2]], [[0.5, 3.2], [-1.4, 3.2]]],
    zones: [{ surf: 'mud', poly: rect(-1.4, 5.1, 1.1, 5.8) }], posts: [C24_MALLOW(0, 4.2), C24_MALLOW(-0.35, 4.85), C24_MALLOW(-1.1, 4.8), C24_MALLOW(0.6, 4.9)] },
  /* 6. lift tower: up the lift ramp past the gondola onto the deck, then through the gap at the far end of the fence while the seal is down, and off the drop to the lake */
  { par: 4, sol: [[3,0.75,0],[46,0.72,0]], tee: [0, 0.5], cup: [-0.6, 8.6], shape: rect(-1.4, 0, 1.4, 9.4), inner: [[[-1.4, 6.0], [0.45, 6.0]], [[1.05, 6.0], [1.4, 6.0]]],
    ramps: [{ x0: -0.35, z0: 2.0, x1: 0.35, z1: 3.6, axis: 'z', h0: 0, h1: 0.3 }], tiers: [{ poly: rect(-1.4, 3.6, 1.4, 6.0), h: 0.3 }],
    movers: [{ kind: 'gate', ax: -0.8, az: 4, bx: 0.8, bz: 4, len: 0.4, ang: 90, period: 3.2, phase: 0, look: 'gondola' }, { kind: 'pop', x: 0.75, z: 5.75, r: 0.17, period: 2.8, phase: 1, look: 'seal' }],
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
  { par: 3, sol: [[18,0.98,0]], tee: [0, 0.5], cup: [0.85, 7.4], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 3.0), rect(-0.8, 3.0, -0.4, 4.2), rect(0.4, 3.0, 0.8, 4.2), rect(-1.2, 4.2, 1.2, 7.8)],
    walls: [[[-0.8, 4.2], [-0.8, 0], [0.8, 0], [0.8, 4.2]], [[-0.8, 4.2], [-1.2, 4.2], [-1.2, 7.8], [1.2, 7.8], [1.2, 4.2], [0.8, 4.2]]],
    tiers: [{ poly: rect(-1.2, 6.2, 1.2, 7.8), h: 0.2 }], ramps: [{ x0: -0.24, z0: 5.6, x1: 0.24, z1: 6.2, axis: 'z', h0: 0, h1: 0.2 }],
    zones: [{ surf: 'ice', poly: rect(-0.8, 3.0, -0.4, 4.2) }, { surf: 'ice', poly: rect(0.4, 3.0, 0.8, 4.2) }],
    bumps: [{ x: 0.6, z: 5.0, r: 0.3, h: 0.1 }], posts: [C24_MAN(-0.5, 7.2)] },
  /* 9. the summit train: one putt into the cave, and the cave takes the ball to the top of the mountain, over the bell; the gate that the bell opens is halfway down the run, and the bowl at the bottom swirls it
     home */
  { par: 3, auto: true, sol: [[0, 0.7, 0]], tee: [0, 0.5], cup: [2.35, 1.7], aim0: 0,
    floors: [[[-0.5, 0], [0.5, 0], [0.5, 1.4], [0.22, 2.8], [0.22, 3.3], [-0.22, 3.3], [-0.22, 2.8], [-0.5, 1.4]], [[2.45, 7.8], [2.45, 6.0], [2.45, 4.5], ...C24_ARC(2.35, 1.7, 1.4, 4.1, 325.2, 22), [1.55, 4.5], [1.55, 6.0], [1.55, 7.8]]],
    walls: [ring([[-0.5, 0], [0.5, 0], [0.5, 1.4], [0.22, 2.8], [0.22, 3.3], [-0.22, 3.3], [-0.22, 2.8], [-0.5, 1.4]]), ring([[2.45, 7.8], [2.45, 6.0], [2.45, 4.5], ...C24_ARC(2.35, 1.7, 1.4, 4.1, 325.2, 22), [1.55, 4.5], [1.55, 6.0], [1.55, 7.8]])],
    tiers: [{ poly: rect(1.4, 6.7, 2.6, 7.9), h: 0.8 }], ramps: [{ x0: 1.4, z0: 3.4, x1: 2.6, z1: 6.7, axis: 'z', h0: 0, h1: 0.8 }],
    keys: [{ x: 2.0, z: 7.0, r: 0.17 }], doors: [{ line: [[1.55, 4.6], [2.45, 4.6]], off: 0 }],
    tubes: [{ a: [0, 3.0], b: [2.0, 7.4], dir: 180, keep: 0, add: 1.0 }], drains: [{ x: 2.35, z: 1.7, r: 1.2, depth: 0.28, flat: 0.12 }] },
  /* 10. the reindeer: up over his red nose and into his antlers. The bell is at the top of the left one, and the slope brings the ball back down when it has rung; then up the right one, which is open now */
  { par: 4, sol: [[19.5,0.8,0],[258.5,0.865,0]], tee: [0, 0.45], cup: [-1.9, 5.35], aim0: 0,
    shape: [...C24_ARC(0, 0.95, 0.85, 180, 60, 6), [0.6, 1.75], [0.85, 2.3], [0.95, 2.7], [1.7, 3.15], [2.7, 3.15], [2.95, 3.5], [2.75, 3.95], [2.15, 3.95], [2.4, 4.9], [2.3, 5.6], [1.9, 5.85], [1.5, 5.6], [1.4, 4.6], [0.95, 3.85], [0.35, 3.35],
      [-0.35, 3.35], [-0.95, 3.85], [-1.4, 4.6], [-1.5, 5.6], [-1.9, 5.85], [-2.3, 5.6], [-2.4, 4.9], [-2.15, 3.95], [-2.75, 3.95], [-2.95, 3.5], [-2.7, 3.15], [-1.7, 3.15], [-0.95, 2.7], [-0.85, 2.3], [-0.6, 1.75], ...C24_ARC(0, 0.95, 0.85, 300, 200, 5)],
    tiers: [{ poly: rect(1.2, 5.0, 2.6, 6.0), h: 0.15 }], ramps: [{ x0: 1.2, z0: 4.0, x1: 2.6, z1: 5.0, axis: 'z', h0: 0, h1: 0.15 }],
    keys: [{ x: 1.9, z: 5.3, r: 0.17 }], doors: [{ line: [[-0.95, 2.7], [-0.35, 3.35]], off: 0 }],
    posts: [{ x: 0, z: 1.35, r: 0.18, top: 0.3, look: 'nose' }, C4_COAL(0.35, 2.3), C4_COAL(-0.35, 2.3), C24_GEM(-1.6, 4.5, 0.12), C24_GEM(-2.0, 4.9, 0.12)] },
  /* 11. the cornice: a long green with a snow spine down the middle; tee off the right of it, and
     the cup sits on the left behind it, so the lag has to ride the spine or swing round its end, and round the two snowmen */
  { par: 2, sol: [[336,0.835,0]], tee: [1.4, 0.5], cup: [-1.1, 9.6], shape: rect(-2.2, 0, 2.2, 10.6),
    tiers: [{ poly: rect(-2.2, 0, 2.2, 10.6), h: 0.04, sx: -0.01, sz: 0.004 }],
    posts: [C24_MAN(-0.7, 8.6), C24_MAN(-1.2, 8.3)], bumps: [{ x: 0, z: 3.4, r: 1.1, h: 0.16 }, { x: -0.1, z: 5.4, r: 1.2, h: 0.18 }, { x: 0.1, z: 7.4, r: 1.0, h: 0.14 }, { x: -1.2, z: 7.6, r: 1.0, h: -0.07 }] },
  /* 12. twin chutes: the icy chute past the open water or the mogul chute, onto the terrace. The gate in the fence is shut, and its bell is at the bottom of the mogul chute: the quick way down is not the one that opens it, a penguin walks up and down in front, and the cup is round the end of a short fence behind */
  { par: 4, sol: [[48,0.875,0],[279,0.945,0]], tee: [0, 0.5], cup: [-0.7, 8.75], aim0: 0, shape: rect(-1.4, 0, 1.4, 9.2),
    inner: [[[0, 1.6], [0, 5.6]], [[-1.4, 7.0], [-0.35, 7.0]], [[0.35, 7.0], [1.4, 7.0]], [[-1.4, 7.6], [-0.35, 7.6]]],
    tiers: [{ poly: rect(-1.4, 0, 1.4, 1.4), h: 0.42 }, { poly: rect(-1.4, 5.6, 1.4, 7.0), h: 0.14 }],
    ramps: [{ x0: -1.4, z0: 1.4, x1: 1.4, z1: 5.6, axis: 'z', h0: 0.42, h1: 0.14 }],
    zones: [{ surf: 'water', poly: C24_POOL(-0.7, 3.6, 0.3, 0.35) }, { surf: 'ice', poly: rect(-1.4, 1.4, 0, 5.6) }],
    bumps: [{ x: 0.5, z: 2.6, r: 0.3, h: 0.12 }, { x: 0.9, z: 3.6, r: 0.3, h: 0.12 }, { x: 0.4, z: 4.6, r: 0.3, h: 0.12 }],
    keys: [{ x: 1.1, z: 6.3, r: 0.17 }], doors: [{ line: [[-0.35, 7.0], [0.35, 7.0]], off: 0 }], movers: [{ kind: 'slide', ax: -0.8, az: 6.5, bx: 0.5, bz: 6.5, r: 0.17, period: 3, phase: 0, rest: 0.2, look: 'penguin' }] },
  /* 13. snowball skee-ball: up the ramp and over the gutter onto the board; the two far corner rings pay best, their caves come out past the pool, round the fence from the cup, the near ones leave a longer way
     home */
  { par: 3, crazy: true, sol: [[6,0.875,0],[64.47,0.18,0],[-19.31,0.02,0]], tee: [0, 0.5], cup: [2.7, 5.6], aim0: 0,
    shape: [[-0.5, 0], [0.5, 0], [0.5, 2.9], [1.2, 2.9], [1.2, 1.4], [3.3, 1.4], [3.3, 6.2], [1.2, 6.2], [1.2, 6.9], [-1.2, 6.9], [-1.2, 2.9], [-0.5, 2.9]],
    inner: [[[1.2, 2.9], [1.2, 6.2]], [[1.2, 5.2], [2.2, 5.2]]],
    ramps: [{ x0: -0.5, z0: 1.8, x1: 0.5, z1: 2.9, axis: 'z', h0: 0, h1: 0.4 }], tiers: [{ poly: rect(-1.2, 3.5, 1.2, 6.9), h: 0.2 }],
    drains: [[0, 4.3], [0, 5.4], [-0.75, 6.3], [0.75, 6.3]].map(([x, z]) => ({ x, z, r: 0.42, depth: 0.12, flat: 0.13 })),
    tubes: [{ a: [0, 4.3], b: [1.7, 1.9], dir: 90, keep: 0, add: 0.5 }, { a: [0, 5.4], b: [2.8, 2.8], dir: 0, keep: 0, add: 0.6 }, { a: [-0.75, 6.3], b: [1.6, 4.8], dir: 60, keep: 0, add: 0.5 }, { a: [0.75, 6.3], b: [1.6, 4.8], dir: 60, keep: 0, add: 0.5 }, { a: [-0.95, 3.2], b: [1.7, 1.9], dir: 90, keep: 0, add: 0.5 }],
    zones: [{ surf: 'water', poly: rect(1.2, 3.7, 2.5, 4.25) }] },
  /* 14. the two sinkholes: the gate on the ramp is shut, and the bell is right beside you, but the wall keeps you off it: the only way in is down the left sinkhole, whose cave comes up under the bell. The right
     one just throws you back; and a groomer works the foot of the ramp */
  { par: 4, sol: [[0,0.75,0],[8.5,0.825,0],[-76.16,0.08,0]], tee: [-0.6, 0.5], cup: [-0.7, 7.6], aim0: 0, shape: rect(-1.6, 0, 1.6, 8.4), inner: [[[-1.6, 6.4], [0.5, 6.4]], [[0.2, 0], [0.2, 1.1]]],
    tiers: [{ poly: rect(-1.6, 0, 1.6, 1.6), h: 0.2 }, { poly: rect(-1.6, 6.4, 1.6, 8.4), h: 0.2 }],
    ramps: [{ x0: 0.5, z0: 5.7, x1: 1.6, z1: 6.4, axis: 'z', h0: 0, h1: 0.2 }],
    bumps: [{ x: 0.7, z: 3.4, r: 0.6, h: -0.25 }, { x: -0.8, z: 3.9, r: 0.6, h: -0.25 }],
    tubes: [{ a: [0.7, 3.4], b: [0.45, 0.4], dir: 60, keep: 0, add: 0.9 }, { a: [-0.8, 3.9], b: [-1.3, 0.3], dir: 90, keep: 0, add: 0.5 }], keys: [{ x: 1.1, z: 0.75, r: 0.18 }], doors: [{ line: [[0.5, 6.4], [1.6, 6.4]], off: 0 }],
    movers: [{ kind: 'slide', ax: 1.25, az: 5.3, bx: 0.35, bz: 5.3, r: 0.19, period: 3.4, phase: 0, rest: 0.3, look: 'groomer' }], zones: [{ surf: 'fast', poly: rect(-1.6, 1.6, 1.6, 4.9) }], posts: [C24_MAN(0.1, 7.0, 0.14), C24_MAN(-0.7, 7.0, 0.12)] },
  /* 15. the gingerbread house: the bell is in the kitchen on the left, and it opens the stair to the attic, where the cup is. Or go up the chimney, if you can find the fire in the corner behind the two gumdrops */
  { par: 4, crazy: true, sol: [[33,0.875,0],[0,1,0],[129,1,0]], tee: [0, 0.5], cup: [1.1, 5.3], aim0: 0,
    shape: [[-0.45, 0], [0.45, 0], [0.45, 1.2], [2.1, 1.2], [2.1, 4.6], [2.4, 4.6], [0, 7.4], [-0.9, 6.35], [-0.9, 7.0], [-1.6, 7.0], [-1.6, 5.535], [-2.4, 4.6], [-2.1, 4.6], [-2.1, 1.2], [-0.45, 1.2]],
    inner: [[[0.7, 1.2], [0.7, 3.4]], [[2.1, 4.6], [-1.0, 4.6]], [[-1.8, 4.6], [-2.1, 4.6]]],
    tiers: [{ poly: rect(-2.5, 4.6, 2.5, 7.5), h: 0.25 }], ramps: [{ x0: -1.8, z0: 3.6, x1: -1.0, z1: 4.6, axis: 'z', h0: 0, h1: 0.25 }],
    keys: [{ x: 1.5, z: 1.9, r: 0.17 }], doors: [{ line: [[-1.8, 4.6], [-1.0, 4.6]], off: 0 }], tubes: [{ a: [-1.75, 1.6], b: [-1.25, 6.7], dir: 180, keep: 0, add: 0.9 }],
    posts: [C24_GUM(-1.3, 1.65), C24_GUM(-1.75, 2.1), C24_GUM(0.1, 5.9), C24_GUM(-0.2, 4.1)], movers: [{ kind: 'slide', ax: -0.9, az: 3.0, bx: 0.3, bz: 3.0, r: 0.18, period: 3.6, phase: 0, rest: 0.25, look: 'penguin' }] },
  /* 16. the long run-out: a twelve metre green falling away from the tee, three tilted tiers on
     wide banks, a swale and a crown, and two snowmen before the cup; the pace is everything */
  { par: 2, sol: [[14,0.845,0]], tee: [-0.8, 0.5], cup: [0.8, 11.4], shape: rect(-1.8, 0, 1.8, 12.4),
    tiers: [{ poly: rect(-1.8, 0, 1.8, 4.0), h: 0.24, sx: -0.01, sz: -0.006 }, { poly: rect(-1.8, 5.2, 1.8, 8.4), h: 0.12, sx: 0.012 }, { poly: rect(-1.8, 9.4, 1.8, 12.4), h: 0.02, sx: -0.008 }],
    ramps: [{ x0: -1.8, z0: 4.0, x1: 1.8, z1: 5.2, axis: 'z', h0: 0.216, h1: 0.12 }, { x0: -1.8, z0: 8.4, x1: 1.8, z1: 9.4, axis: 'z', h0: 0.12, h1: 0.02 }],
    posts: [C24_MAN(0.5, 10.6), C24_MAN(1.0, 10.3)], bumps: [{ x: 0.5, z: 2.2, r: 1.2, h: -0.08 }, { x: -0.6, z: 6.8, r: 1.3, h: 0.12 }, { x: 0.2, z: 10.4, r: 0.9, h: -0.06 }] },
  /* 17. cave maze: four chambers; walk the gaps round or chain the two caves through the middle, and a yeti who comes up where he likes */
  { par: 3, crazy: true, sol: [[39,0.625,0],[38.5,0.95,0]], tee: [0, 0.5], cup: [-0.9, 8.0], aim0: 0, shape: rect(-1.6, 0, 1.6, 9.0),
    inner: [[[-1.6, 2.4], [1.0, 2.4]], [[-1.0, 4.6], [1.6, 4.6]], [[-1.6, 6.8], [1.0, 6.8]]],
    tubes: [{ a: [-0.9, 1.8], b: [0.9, 3.0], dir: 0 }, { a: [0.0, 4.0], b: [-0.9, 5.2], dir: 90 }],
    tiers: [{ poly: rect(-1.6, 6.8, 1.6, 9.0), h: 0.15 }], ramps: [{ x0: 1.0, z0: 6.2, x1: 1.6, z1: 7.4, axis: 'z', h0: 0, h1: 0.15 }],
    zones: [{ surf: 'ice', poly: rect(-1.6, 2.4, 1.6, 4.6) }], posts: [C24_MAN(0.3, 1.2), C24_MAN(-0.2, 8.4)], movers: [{ kind: 'pop', x: 0.1, z: 5.8, r: 0.16, period: 2.8, phase: 0, look: 'yeti' }] },
  /* 18. the snow queen's crown: ring the bell in the left jewel, come back along the band past the great snowball, and climb the stair to the middle point, whose gate is open now. The jewel on the right
     hides a cave that comes out behind the gate, for those who dare the lake */
  { par: 5, crazy: true, sol: [[354,0.375,0],[310,1,0],[19.5,0.365,0]], tee: [0, 0.5], cup: [0, 7.0], aim0: 0,
    shape: [[-0.55, 0], [0.55, 0], [0.55, 1.0], [2.5, 1.0], [2.95, 5.1], ...C24_ARC(2.7, 5.65, 0.6, 155, -145, 14), [1.25, 3.3], [0.4, 6.35], ...C24_ARC(0, 6.95, 0.72, 146, -146, 16), [-0.4, 6.35], [-1.25, 3.3], [-2.36, 5.16], ...C24_ARC(-2.7, 5.65, 0.6, 145, -155, 14), [-2.5, 1.0], [-0.55, 1.0]],
    inner: [[[1.25, 3.3], [0.4, 3.3]], [[-0.4, 3.3], [-1.25, 3.3]]],
    tiers: [{ poly: [[1.25, 3.3], [0.4, 6.3], [0.9, 6.4], [0.9, 7.8], [-0.9, 7.8], [-0.9, 6.4], [-0.4, 6.3], [-1.25, 3.3]], h: 0.25 }], ramps: [{ x0: -0.4, z0: 2.5, x1: 0.4, z1: 3.3, axis: 'z', h0: 0, h1: 0.25 }],
    keys: [{ x: 2.7, z: 5.6, r: 0.18 }], doors: [{ line: [[-0.4, 3.3], [0.4, 3.3]], off: 0 }], tubes: [{ a: [-2.75, 5.75], b: [-0.5, 4.0], dir: 20, keep: 0, add: 0.8 }],
    zones: [{ surf: 'water', poly: C24_POOL(-1.92, 3.42, 0.36, 0.42) }], movers: [{ kind: 'slide', ax: -1.2, az: 1.75, bx: 1.2, bz: 1.75, r: 0.22, period: 4.4, phase: 0, rest: 0.2, look: 'snowball' }],
    posts: [C24_GEM(1.9, 2.6), C24_GEM(0.35, 4.9), C24_GEM(-0.35, 5.5)] },
] });
