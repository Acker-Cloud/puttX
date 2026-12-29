/* world 4, snow peak: ice sheets, ski-slope banks and moguls, avalanche bowls, snowmen, rolling
   snowballs, a ski-lift gate, frozen ponds round open water and drops between terraces. */
const C4_MAN = (x, z, r = 0.16) => ({ x, z, r, top: 0.4, look: 'snowman' });
const C4_BALL = (ax, az, bx, bz, period, phase = 0, r = 0.17) => ({ kind: 'slide', ax, az, bx, bz, r, period, phase, look: 'snowball' });
/* an open-water hole in the ice: a rough n-gon (deterministic, no randomness) */
const C4_POOL = (cx, cz, rx, rz = rx, n = 10) => Array.from({ length: n }, (_, i) => {
  const a = i * 2 * Math.PI / n, k = 1 + 0.08 * dcos(3 * a);
  return [+(cx + dsin(a) * rx * k).toFixed(3), +(cz + dcos(a) * rz * k).toFixed(3)];
});
/* a curved wall: n straight pieces round (cx, cz) from heading a0 to a1 degrees (0 is +z, 90 is +x) */
const C4_ARC = (cx, cz, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [+(cx + dsin(a) * r).toFixed(3), +(cz + dcos(a) * r).toFixed(3)];
});
registerWorld(4, { holes: [
  /* 1. first ice: an ice sheet with a mogul in the middle, the cup on felt beyond */
  { par: 2, sol: [[0,0.48,0]], tee: [0, 0.5], cup: [0, 5.2], shape: rect(-0.7, 0, 0.7, 6.4),
    zones: [{ surf: 'ice', poly: rect(-0.7, 1.4, 0.7, 4.0) }], bumps: [{ x: 0, z: 5.2, r: 0.65, h: 0.12 }] },
  /* 2. mogul field: turn left into a field of moguls, the cup on top of the last one */
  { par: 3, sol: [[2,1,0],[16,0.64,0]], tee: [0, 0.5], cup: [2.9, 4.7], aim0: 10, shape: [[-0.6, 0], [0.6, 0], [0.6, 3.4], [3.8, 3.4], [3.8, 5.9], [-0.6, 5.9]],
    bumps: [{ x: 0.1, z: 4.9, r: 0.4, h: 0.16 }, { x: 1.0, z: 4.0, r: 0.4, h: 0.18 }, { x: 1.5, z: 5.2, r: 0.42, h: 0.2 }, { x: 2.1, z: 3.95, r: 0.35, h: 0.14 }, { x: 2.9, z: 4.7, r: 0.6, h: 0.1 }] },
  /* 3. the zigzag: a lightning-bolt alley with two angled boards and ice between them; putt straight and firm and it banks twice */
  { par: 2, sol: [[0,0.92,0]], tee: [0, 0.5], cup: [2.35, 4.5], aim0: 0,
    shape: [[-0.5, 0], [0.5, 0], [0.5, 2], [2, 2], [3, 3.07], [3, 5.2], [2, 5.2], [2, 3], [0.57, 3], [-0.5, 2]],
    zones: [{ surf: 'ice', poly: [[0.5, 2], [2, 2], [2, 3], [0.57, 3]] }] },
  /* 4. the snowfield: a long, open green. A low ridge off the tee, a broad ramp up to the back
     tier, and a swale in front of the cup; read the tilt both ways and lag it close */
  { par: 3, sol: [[0,0.92,0]], tee: [0, 0.5], cup: [0.6, 9.9], shape: rect(-1.6, 0, 1.6, 11),
    tiers: [{ poly: rect(-1.6, 0, 1.6, 5.2), h: 0, sx: 0.012 }, { poly: rect(-1.6, 6.4, 1.6, 11), h: 0.14, sx: -0.012 }],
    ramps: [{ x0: -1.6, z0: 5.2, x1: 1.6, z1: 6.4, axis: 'z', h0: 0, h1: 0.14 }],
    bumps: [{ x: -0.7, z: 3.0, r: 1.2, h: 0.1 }, { x: 0.5, z: 8.2, r: 1.0, h: -0.08 }, { x: -1.0, z: 9.4, r: 1.1, h: 0.08 }] },
  /* 5. the quarter-pipe: the cup hides behind the snow fence; go past its end, run up the bank and let the slope roll the ball back down to the cup */
  { par: 2, sol: [[6,0.88,0]], tee: [-0.9, 0.5], cup: [0.75, 5.7], aim0: 8,
    shape: [[-1.4, 0], [1.4, 0], [1.4, 6.3], [1.4, 7.3], [1.4, 8.3], [0, 8.3], [-1.4, 8.3], [-1.4, 7.3], [-1.4, 6.3]],
    inner: [[[1.4, 4.9], [0, 4.9]]], ramps: [{ x0: -1.5, z0: 6.3, x1: 1.5, z1: 8.4, axis: 'z', h0: 0, h1: 0.58 }],
    bumps: [{ x: 0.1, z: 5.6, r: 0.3, h: 0.05 }, { x: -0.7, z: 3.0, r: 0.5, h: 0.09 }], posts: [C4_MAN(-0.95, 4.9)] },
  /* 6. frozen pond: glare ice round open water, the cup on a snowy island with water behind it */
  { par: 3, sol: [[34,0.8,0]], tee: [0, 0.5], cup: [-0.3, 5.1], shape: rect(-1.4, 0, 1.4, 6.4),
    zones: [{ surf: 'water', poly: C4_POOL(0.05, 3.0, 0.55, 0.5) }, { surf: 'water', poly: C4_POOL(-0.4, 6.0, 0.55, 0.22) }, { surf: 'water', poly: C4_POOL(0.85, 4.5, 0.3, 0.35, 8) },
      { surf: 'ice', poly: rect(-1.4, 1.6, 1.4, 6.4) }], bumps: [{ x: -0.3, z: 5.1, r: 0.6, h: 0.1 }] },
  /* 7. terraces: drop off the tee deck onto an ice shelf, then drop again and come back to the cup */
  { par: 3, sol: [[328,0.96,0],[112,0.76,0]], tee: [0, 0.5], cup: [2.4, 1.1], aim0: 20, shape: [[-0.6, 0], [0.6, 0], [0.6, 3], [1.8, 3], [1.8, 0.4], [3, 0.4], [3, 4.6], [-0.6, 4.6]],
    tiers: [{ poly: rect(-0.6, 0, 0.6, 3), h: 0.4 }, { poly: rect(-0.6, 3, 3, 4.6), h: 0.2 }],
    zones: [{ surf: 'ice', poly: rect(-0.6, 3, 3, 4.6) }], bumps: [{ x: 1.2, z: 3.8, r: 0.3, h: 0.1 }, { x: 2.4, z: 1.1, r: 0.55, h: 0.08 }] },
  /* 8. ski lift: a lift bar sweeps across the gap, then a climb to the summit deck */
  { par: 3, sol: [[358.5,0.97,1]], tee: [0, 0.5], cup: [0.35, 6.1], shape: rect(-1, 0, 1, 7), inner: [[[-1, 2.8], [-0.3, 2.8]], [[0.3, 2.8], [1, 2.8]]],
    movers: [{ kind: 'gate', ax: -0.44, az: 3.1, bx: 0.44, bz: 3.1, len: 0.35, ang: 90, period: 3.2, phase: 0, look: 'lift' }],
    ramps: [{ x0: -1, z0: 3.8, x1: 1, z1: 4.8, axis: 'z', h0: 0, h1: 0.25 }], tiers: [{ poly: rect(-1, 4.8, 1, 7), h: 0.25 }], posts: [C4_MAN(-0.3, 5.6)] },
  /* 9. avalanche bowl: off the tee deck into an icy bowl, up a narrow ramp to the cup shelf */
  { par: 4, crazy: true, sol: [[2,0.76,0]], tee: [0, 0.5], cup: [-0.6, 7.4], shape: rect(-1.3, 0, 1.3, 8.2),
    tiers: [{ poly: rect(-1.3, 0, 1.3, 2), h: 0.3 }, { poly: rect(-1.3, 6.4, 1.3, 8.2), h: 0.2 }], ramps: [{ x0: -0.4, z0: 5.6, x1: 0.4, z1: 6.4, axis: 'z', h0: 0, h1: 0.2 }],
    bumps: [{ x: 0, z: 4.1, r: 1.0, h: -0.35 }], zones: [{ surf: 'fast', poly: C4_POOL(0, 4.1, 1.1, 1.1, 12) }], posts: [C4_MAN(0.05, 7.3)] },
  /* 10. the fall line: a long green that falls away from the tee and leans left all the way;
     two wide moguls and a swale between them steer the lag toward the back corner */
  { par: 3, sol: [[20,0.96,0]], tee: [0.9, 0.5], cup: [-0.9, 11.2], shape: rect(-1.8, 0, 1.8, 12.2),
    tiers: [{ poly: rect(-1.8, 0, 1.8, 12.2), h: 0.16, sx: 0.014, sz: -0.012 }],
    bumps: [{ x: -0.6, z: 3.6, r: 1.3, h: 0.14 }, { x: 0.9, z: 6.6, r: 1.5, h: 0.12 }, { x: -0.4, z: 8.4, r: 1.6, h: -0.1 }] },
  /* 11. ski jump: fly the gap off the kicker, or creep over the narrow ice bridge */
  { par: 4, crazy: true, sol: [[13,1,0]], tee: [0, 0.5], cup: [-0.4, 7.3], aim0: 0,
    floors: [rect(-0.7, 0, 1.7, 3.6), rect(1.1, 3.6, 1.5, 4.4), rect(-1.2, 4.4, 1.8, 8.2)],
    walls: [[[-0.7, 3.6], [-0.7, 0], [1.7, 0], [1.7, 3.6], [1.5, 3.6]], [[1.1, 3.6], [0.7, 3.6], [0.7, 1.6]],
      [[1.5, 4.4], [1.8, 4.4], [1.8, 8.2], [-1.2, 8.2], [-1.2, 4.4], [-0.8, 4.4]], [[0.8, 4.4], [1.1, 4.4]]],
    ramps: [{ x0: -0.7, z0: 2.6, x1: 0.7, z1: 3.6, axis: 'z', h0: 0, h1: 0.25 }], zones: [{ surf: 'ice', poly: rect(1.1, 3.6, 1.5, 4.4) }],
    bumps: [{ x: 0.5, z: 5.5, r: 0.35, h: 0.12 }, { x: -0.4, z: 7.3, r: 0.55, h: 0.08 }], posts: [C4_MAN(0.35, 6.6)] },
  /* 12. ice cave: a tube through the snowbank, or the long way round over the ice */
  { par: 3, sol: [[21.75,0.79,0]], tee: [0, 0.5], cup: [-0.8, 5.4], aim0: 330, shape: rect(-1.5, 0, 1.5, 6.2), inner: [[[-1.5, 3.2], [1.0, 3.2]]],
    tubes: [{ a: [-1.0, 2.5], b: [-1.0, 4.0], dir: 270 }], posts: [C4_MAN(-0.45, 1.55)],
    zones: [{ surf: 'ice', poly: rect(-1.5, 3.2, 1.5, 6.2) }], bumps: [{ x: -0.8, z: 5.4, r: 0.6, h: 0.1 }] },
  /* 13. the igloo: its only door is at the back; bank off the curved back board and in at the door, or lay up behind and turn round */
  { par: 2, sol: [[348,0.8,0],[0,0.68,0]], tee: [0, 0.5], cup: [0, 4.55], aim0: 14,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.8], [1.5, 2.6], [1.5, 6.6], ...C4_ARC(0, 3.7, 3.4, 24, -24, 10), [-1.5, 6.6], [-1.5, 2.6], [-0.6, 1.8]],
    inner: [C4_ARC(0, 4.6, 0.65, 25, 335, 16)],
    zones: [{ surf: 'water', poly: C4_POOL(-1.0, 3.6, 0.3, 0.4) }, { surf: 'ice', poly: rect(-1.5, 2.6, 1.5, 4.0) }], drains: [{ x: 0, z: 4.55, r: 0.55, depth: 0.03, flat: 0.12 }] },
  /* 14. creek bridge: the brave line is the narrow humpback bridge straight over the open creek; the safe one is the ledge round its end */
  { par: 3, sol: [[358,0.76,0]], tee: [0, 0.5], cup: [-0.75, 6.4], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 1.6], [1.6, 2.5], [1.6, 7.6], [-1.2, 7.6], [-1.2, 5.4], [-1.6, 5.0], [-1.6, 2.5], [-0.7, 1.6]],
    ramps: [{ x0: -0.25, z0: 2.7, x1: 0.25, z1: 3.75, axis: 'z', h0: 0, h1: 0.16 }, { x0: -0.25, z0: 3.75, x1: 0.25, z1: 4.8, axis: 'z', h0: 0.16, h1: 0 }],
    zones: [{ surf: 'water', poly: [[-0.25, 2.8], [-0.25, 4.7], [-1.6, 4.7], [-1.6, 2.8]] }, { surf: 'water', poly: rect(0.25, 2.8, 0.85, 4.7) }],
    bumps: [{ x: 0.9, z: 6.2, r: 0.8, h: 0.08 }], posts: [{ x: -0.33, z: 4.88, r: 0.06 }, { x: 0.33, z: 4.88, r: 0.06 }] },
  /* 15. the summit: a snow cone with the cup in the crater on top; pace it exactly, too soft rolls back and too hard runs off the far side */
  { par: 2, sol: [[-2.5,0.84,0]], tee: [0, 0.5], cup: [0, 6.2],
    shape: [[-0.7, 0], [0.7, 0], [0.7, 4.35], [1.85, 5.43], [1.85, 6.97], [0.77, 8.05], [-0.77, 8.05], [-1.85, 6.97], [-1.85, 5.43], [-0.7, 4.35]],
    bumps: [{ x: 0, z: 6.2, r: 0.95, h: 0.34 }, { x: -0.5, z: 2.6, r: 0.9, h: 0.07 }], drains: [{ x: 0, z: 6.2, r: 0.32, depth: 0.05, flat: 0.12 }],
    zones: [{ surf: 'fast', poly: C4_POOL(0, 6.2, 1.1, 1.1, 12) }] },
  /* 16. the big bowl: a long, wide green with an avalanche bowl in the middle and a ridge on the
     right; the cup sits on the flat back tier above a gentle ramp */
  { par: 3, sol: [[0,0.88,0]], tee: [-1.2, 0.5], cup: [1.0, 10.6], shape: rect(-2, 0, 2, 11.6),
    tiers: [{ poly: rect(-2, 0, 2, 8.0), h: 0, sz: 0.008 }, { poly: rect(-2, 9.0, 2, 11.6), h: 0.18 }],
    ramps: [{ x0: -2, z0: 8.0, x1: 2, z1: 9.0, axis: 'z', h0: 0.064, h1: 0.18 }],
    bumps: [{ x: 0, z: 4.6, r: 1.8, h: -0.18 }, { x: 1.2, z: 2.2, r: 1.1, h: 0.12 }, { x: -1.2, z: 7.4, r: 1.0, h: 0.09 }] },
  /* 17. ski lift: ride the narrow lift ramp, beat the bar at the top, drop to the lake */
  { par: 5, crazy: true, sol: [[3,0.93,0.5]], tee: [0, 0.5], cup: [0.6, 8.9], shape: rect(-1.4, 0, 1.4, 10),
    ramps: [{ x0: -0.45, z0: 2.4, x1: 0.45, z1: 4.4, axis: 'z', h0: 0, h1: 0.4 }], tiers: [{ poly: rect(-1.4, 4.4, 1.4, 6.4), h: 0.4 }],
    movers: [{ kind: 'gate', ax: -0.8, az: 4.8, bx: 0.8, bz: 4.8, len: 0.35, ang: 90, period: 3.4, phase: 0, look: 'lift' }],
    zones: [{ surf: 'water', poly: C4_POOL(-0.5, 8.2, 0.45, 0.4) }, { surf: 'ice', poly: rect(-1.4, 6.4, 1.4, 7.6) }],
    posts: [C4_MAN(0.1, 9.3)], bumps: [{ x: 0.6, z: 8.9, r: 0.55, h: 0.08 }] },
  /* 18. the peak: tee off the summit, down the ice chute, across the mogul terrace, drop to the
     ice shelf and drop again to the cup by the lake. Off-floor tiers keep the outline walls level. */
  { par: 5, crazy: true, sol: [[342,0.92,1],[130,0.8,0]], tee: [0, 0.5], cup: [4.3, 1.2], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 5.2], [1.9, 5.2], [1.9, 4.0], [1.9, 0], [5, 0], [5, 2.6], [3.3, 2.6], [3.3, 4.0], [3.3, 6.8], [-0.7, 6.8]],
    tiers: [{ poly: rect(-1.2, -0.2, 1.3, 2.4), h: 0.9 }, { poly: rect(-1.2, 5.2, 3.8, 7.3), h: 0.55 }, { poly: rect(1.3, 2.6, 3.8, 5.2), h: 0.25 }],
    ramps: [{ x0: -1.2, z0: 2.4, x1: 1.3, z1: 5.2, axis: 'z', h0: 0.9, h1: 0.55 }],
    zones: [{ surf: 'ice', poly: rect(-0.7, 2.4, 0.7, 5.2) }, { surf: 'ice', poly: rect(1.9, 2.6, 3.3, 5.2) }, { surf: 'water', poly: C4_POOL(2.6, 0.9, 0.35, 0.3) }],
    bumps: [{ x: 0.2, z: 6.1, r: 0.3, h: 0.1 }, { x: 4.3, z: 1.2, r: 0.55, h: 0.1 }], posts: [C4_MAN(2.3, 3.6), C4_MAN(2.9, 4.4)],
    movers: [C4_BALL(1.2, 5.56, 1.2, 6.44, 2.4)] },
] });
