/* world 4, snow peak: ice sheets, ski-slope banks and moguls, avalanche bowls, snowmen, rolling
   snowballs, a ski-lift gate, frozen ponds round open water and drops between terraces. */
const C4_MAN = (x, z, r = 0.16) => ({ x, z, r, top: 0.4, look: 'snowman' });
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
/* the outline of a chain of round pads [x, z, r], each overlapping the next */
const C4_BEADS = C => {
  const out = [], R = v => +v.toFixed(3), inside = (p, c) => c && (p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]) < c[2] * c[2];
  const walk = i => {
    const c = C[i], q = C[i + 1], ps = C4_ARC(c[0], c[1], c[2], 180, 540, 24).slice(1);
    let k = i ? ps.findIndex(p => inside(p, C[i - 1])) : 0, done = false;
    for (let n = 0; n < 24; n++) {
      const p = ps[(k + n) % 24];
      if (inside(p, C[i - 1])) continue;
      if (!inside(p, q)) { out.push(p); continue; }
      if (done) continue;
      const dx = q[0] - c[0], dz = q[1] - c[1], d2 = dx * dx + dz * dz, t = (c[2] * c[2] - q[2] * q[2] + d2) / (2 * d2), h = Math.sqrt(c[2] * c[2] / d2 - t * t);
      out.push([R(c[0] + dx * t - dz * h), R(c[1] + dz * t + dx * h)]); walk(i + 1); out.push([R(c[0] + dx * t + dz * h), R(c[1] + dz * t - dx * h)]); done = true;
    }
  };
  walk(0);
  return out.filter((p, i) => { const o = out[(i + 1) % out.length]; return (p[0] - o[0]) * (p[0] - o[0]) + (p[1] - o[1]) * (p[1] - o[1]) > 0.0064; });
};
/* the outline of a lane along a centre line, w(i) the half width at point i, closed at the far end by the points of `end` */
const C4_LANE = (pts, w, end = []) => {
  const side = s => pts.map(([x, z], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], k = s * w(i) / Math.sqrt(dx * dx + dz * dz);
    return [+(x + dz * k).toFixed(3), +(z - dx * k).toFixed(3)];
  });
  return [...side(1), ...end, ...side(-1).reverse()];
};
/* a lump of coal: a snowman's button */
const C4_COAL = (x, z) => ({ x, z, r: 0.08, top: 0.12, look: 'coal' });
registerWorld(4, { holes: [
  /* 1. the snowman: up from his foot, round the coal buttons on his belly, and the cup is the end of his nose */
  { par: 2, sol: [[112.5,0.73,0]], tee: [0, 0.5], cup: [0, 4.95], aim0: 0,
    shape: C4_BEADS([[0, 1.2, 1.2], [0, 3.1, 0.95], [0, 4.75, 0.85]]), posts: [C4_COAL(0, 2.5), C4_COAL(0, 3.05), C4_COAL(0, 3.6), C4_COAL(-0.32, 5.2), C4_COAL(0.32, 5.2)] },
  /* 2. mogul field: turn left into a field of moguls, the cup on top of the last one */
  { par: 3, sol: [[4.5,0.95,0],[84.92,0.26,0]], tee: [0, 0.5], cup: [2.9, 4.7], aim0: 10, shape: [[-0.6, 0], [0.6, 0], [0.6, 3.4], [3.8, 3.4], [3.8, 5.9], [-0.6, 5.9]],
    bumps: [{ x: 0.1, z: 4.9, r: 0.4, h: 0.16 }, { x: 1.0, z: 4.0, r: 0.4, h: 0.18 }, { x: 1.5, z: 5.2, r: 0.42, h: 0.2 }, { x: 2.1, z: 3.95, r: 0.35, h: 0.14 }, { x: 2.9, z: 4.7, r: 0.6, h: 0.1 }] },
  /* 3. the bell and the gate: one switch, one door, both dead ahead. Roll over the bell and the gate is gone before you get there; then off the far wall and round the snowman to the cup */
  { par: 3, sol: [[354,1,0],[164.94,0.21,0]], tee: [0, 0.5], cup: [1.65, 4.9], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 2.4], [0.5, 2.9], [0.5, 3.6], [2.2, 3.6], [2.2, 5.6], [-0.1, 5.6], [-0.9, 4.8], [-0.9, 3.6], [-0.5, 3.6], [-0.5, 2.9], [-0.8, 2.4]],
    keys: [{ x: 0, z: 1.9, r: 0.13 }], doors: [{ line: [[-0.5, 3.25], [0.5, 3.25]], off: 0 }], posts: [C4_MAN(1.65, 4.5, 0.12)], bumps: [{ x: 1.65, z: 4.9, r: 0.55, h: 0.06 }] },
  /* 4. the snowfield: a long, open green. A low ridge off the tee, a run between two ponds at the
     broad ramp up to the back tier, then the one gap in the snow fence, with a snowman on watch behind it */
  { par: 3, sol: [[-0.5,0.97,0]], tee: [0, 0.5], cup: [0.6, 9.9], shape: rect(-1.6, 0, 1.6, 11),
    tiers: [{ poly: rect(-1.6, 0, 1.6, 5.2), h: 0, sx: 0.012 }, { poly: rect(-1.6, 6.4, 1.6, 11), h: 0.3, sx: -0.012 }], zones: [{ surf: 'water', poly: C4_POOL(-0.9, 4.6, 0.55, 0.4) }, { surf: 'water', poly: C4_POOL(1.0, 4.9, 0.5, 0.35) }], posts: [C4_MAN(0.6, 9.0)],
    inner: [[[-1.6, 7.6], [-0.1, 7.6]], [[0.6, 7.6], [1.6, 7.6]]],
    ramps: [{ x0: -1.6, z0: 5.2, x1: 1.6, z1: 6.4, axis: 'z', h0: 0, h1: 0.3 }],
    bumps: [{ x: -0.7, z: 3.0, r: 1.2, h: 0.1 }, { x: 0.5, z: 8.2, r: 1.0, h: -0.08 }, { x: -1.0, z: 9.4, r: 1.1, h: 0.08 }] },
  /* 5. the quarter-pipe: the cup hides behind the snow fence; go past its end, run up the bank and let the slope roll the ball back down to the cup */
  { par: 2, sol: [[342,0.97,0]], tee: [-0.9, 0.5], cup: [0.75, 5.5], aim0: 8,
    shape: [[-1.4, 0], [1.4, 0], [1.4, 6.3], [1.4, 7.3], [1.4, 8.3], [0, 8.3], [-1.4, 8.3], [-1.4, 7.3], [-1.4, 6.3]],
    inner: [[[1.4, 4.9], [0, 4.9]]], ramps: [{ x0: -1.5, z0: 6.3, x1: 1.5, z1: 8.4, axis: 'z', h0: 0, h1: 0.58 }],
    bumps: [{ x: -0.7, z: 3.0, r: 0.5, h: 0.09 }], posts: [C4_MAN(-0.95, 4.9)] },
  /* 6. frozen pond: glare ice round open water, the cup on a snowy island with water behind it */
  { par: 3, crazy: true, sol: [[210,0.75,0],[2.32,0.17,0]], tee: [0, 0.5], cup: [-0.3, 5.1], shape: rect(-1.4, 0, 1.4, 6.4),
    zones: [{ surf: 'water', poly: C4_POOL(0.05, 3.0, 0.55, 0.5) }, { surf: 'water', poly: C4_POOL(-0.4, 6.0, 0.55, 0.22) }, { surf: 'water', poly: C4_POOL(0.85, 4.5, 0.3, 0.35, 8) },
      { surf: 'ice', poly: rect(-1.4, 1.6, 1.4, 3.7) }], bumps: [{ x: -0.3, z: 5.1, r: 0.6, h: 0.1 }] },
  /* 7. terraces: drop off the tee deck onto an ice shelf, then drop again and come back to the cup */
  { par: 3, sol: [[327,1,0],[-151.99,0.255,0]], tee: [0, 0.5], cup: [1.8, 0.4], aim0: 20, shape: [[-0.6, 0], [0.6, 0], [0.6, 3], [1.8, 3], [1.8, 1.4], [1.3, 1.4], [1.3, -0.4], [3.4, -0.4], [3.4, 1.4], [3, 1.4], [3, 4.6], [-0.6, 4.6]],
    tiers: [{ poly: rect(-0.6, 0, 0.6, 3), h: 0.4 }, { poly: rect(-0.6, 3, 3, 4.6), h: 0.2 }],
    zones: [{ surf: 'ice', poly: rect(-0.6, 3, 3, 4.6) }], bumps: [{ x: 1.2, z: 3.8, r: 0.3, h: 0.1 }, { x: 1.8, z: 0.4, r: 0.45, h: 0.06 }], posts: [C4_MAN(2.4, 0.9)] },
  /* 8. ring the bell: up the piste to the bell at the top, and the ball rolls all the way back down through the gate that it opened, into the yard, where the cup waits round the end of a fence. Too soft and
     the bell never rings */
  { par: 3, sol: [[0.5,0.93,0],[29,0.72,0]], tee: [0.55, 3.2], cup: [0.6, 0.6], aim0: 0,
    shape: [[-1.1, 0], [1.1, 0], [1.1, 7.8], [0.6, 8.4], [-0.6, 8.4], [-1.1, 7.8]],
    inner: [[[1.1, 2.7], [0, 2.7]], [[0.1, 0], [0.1, 1.2]]],
    ramps: [{ x0: -1.4, z0: 4.2, x1: 1.4, z1: 8.6, axis: 'z', h0: 0, h1: 0.5 }], bumps: [{ x: 1.1, z: 5.8, r: 1.5, h: 0.12 }],
    keys: [{ x: 0.1, z: 7.2, r: 0.16 }], doors: [{ line: [[-1.1, 2.7], [0, 2.7]], off: 0 }] },
  /* 9. the bobsleigh run: a push at the start, and the ball does the rest: down the mountain on blue ice, bend after bend up the walls, through the finish tunnel and round and round the
     bowl by the start where the crowd is waiting */
  { par: 3, auto: true, sol: [[0, 0.6, 0]], tee: [0.75, 0.5], cup: [3.0, 4.2], aim0: 0,
    floors: [C4_LANE(Array.from({ length: 40 }, (_, i) => [0.75 * dcos(i * Math.PI / 13), 0.2 * i]), i => i > 35 ? 0.45 - (i - 35) * 0.045 : 0.45, [[-0.47, 8.3], [-1.03, 8.3]]), C4_ARC(3.0, 4.2, 1.35, 0, 345, 23)],
    walls: [ring(C4_LANE(Array.from({ length: 40 }, (_, i) => [0.75 * dcos(i * Math.PI / 13), 0.2 * i]), i => i > 35 ? 0.45 - (i - 35) * 0.045 : 0.45, [[-0.47, 8.3], [-1.03, 8.3]])), ring(C4_ARC(3.0, 4.2, 1.35, 0, 345, 23))],
    tiers: [{ poly: rect(-2, -1, 1.5, 8.6), h: 1.482, sz: -0.19 }, { poly: rect(-2, 7.9, 1.5, 8.7), h: -0.019 }], zones: [{ surf: 'ice', poly: rect(-2, 1.2, 1.5, 7.6) }],
    tubes: [{ a: [-0.75, 8.05], b: [2.1, 4.5], dir: 0, keep: 0, add: 1.3 }], drains: [{ x: 3.0, z: 4.2, r: 1.1, depth: 0.25, flat: 0.12 }] },
  /* 10. the fall line: a long green that falls away from the tee and leans left all the way;
     two wide moguls and a swale between them steer the lag past the ponds toward the back corner, where two snowmen stand before the cup */
  { par: 3, sol: [[30,0.875,0],[73.3,0.15,0]], tee: [0.9, 0.5], cup: [-0.9, 11.2], shape: rect(-1.8, 0, 1.8, 12.2),
    tiers: [{ poly: rect(-1.8, 0, 1.8, 12.2), h: 0.16, sx: 0.014, sz: -0.012 }],
    zones: [{ surf: 'water', poly: C4_POOL(-1.0, 7.0, 0.75, 0.5) }, { surf: 'water', poly: C4_POOL(0.5, 9.2, 0.7, 0.4) }], posts: [C4_MAN(-0.9, 10.2), C4_MAN(-0.3, 10.6, 0.13)],
    bumps: [{ x: -0.6, z: 3.6, r: 1.3, h: 0.14 }, { x: 0.9, z: 6.6, r: 1.5, h: 0.12 }, { x: -0.4, z: 8.4, r: 1.6, h: -0.1 }] },
  /* 11. ski jump: fly the gap off the kicker, or creep over the narrow ice bridge */
  { par: 4, sol: [[4.5,0.95,0],[298.5,0.595,0]], tee: [0, 0.5], cup: [-0.7, 7.4], aim0: 0,
    floors: [rect(-0.7, 0, 1.7, 3.6), rect(1.1, 3.6, 1.5, 4.4), rect(-1.2, 4.4, 1.8, 8.2)],
    walls: [[[-0.7, 3.6], [-0.7, 0], [1.7, 0], [1.7, 3.6], [1.5, 3.6]], [[1.1, 3.6], [0.7, 3.6], [0.7, 1.6]],
      [[1.5, 4.4], [1.8, 4.4], [1.8, 8.2], [-1.2, 8.2], [-1.2, 4.4], [-0.8, 4.4]], [[0.8, 4.4], [1.1, 4.4]]],
    ramps: [{ x0: -0.7, z0: 2.6, x1: 0.7, z1: 3.6, axis: 'z', h0: 0, h1: 0.25 }], zones: [{ surf: 'ice', poly: rect(1.1, 3.6, 1.5, 4.4) }],
    inner: [[[-1.2, 6.1], [0.35, 6.1]]], bumps: [{ x: -0.7, z: 7.4, r: 0.55, h: 0.07 }], posts: [C4_MAN(0.1, 7.0, 0.14)] },
  /* 12. the toll gate: the short way is shut, and its bell is in the nook by the tee. Spend a stroke to ring it and go straight in past the penguin, or keep your stroke and go the long way round the ice */
  { par: 4, sol: [[296,1,0],[237,1,0],[350,0.845,0]], tee: [0, 0.5], cup: [-0.8, 5.6], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.2], [1.7, 1.2], [1.7, 2.2], [0.6, 2.2], [0.6, 3.4], [2.6, 3.4], [2.6, 8.4], [-1.2, 8.4], [-1.2, 5.0], [-0.6, 5.0]],
    inner: [[[0.6, 3.4], [0.6, 7.2], [-0.4, 7.2]], [[-1.2, 5.0], [-0.1, 5.0]]],
    keys: [{ x: 1.35, z: 1.7, r: 0.13 }], doors: [{ line: [[-0.6, 3.4], [0.6, 3.4]], off: 0 }],
    zones: [{ surf: 'ice', poly: rect(0.6, 3.4, 2.6, 8.4) }], posts: [C4_MAN(-0.75, 6.7, 0.14), C4_MAN(1.6, 5.4)],
    movers: [{ kind: 'slide', ax: -0.25, az: 4.4, bx: 0.25, bz: 4.4, r: 0.17, period: 2.8, phase: 0, rest: 0.2, look: 'penguin' }] },
  /* 13. the igloo: its only door is at the back; bank off the curved back board and in at the door, or lay up behind and turn round */
  { par: 3, sol: [[348.5,0.97,0]], tee: [0, 0.5], cup: [0, 4.55], aim0: 14,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.8], [1.5, 2.6], [1.5, 6.6], ...C4_ARC(0, 3.7, 3.4, 24, -24, 10), [-1.5, 6.6], [-1.5, 2.6], [-0.6, 1.8]],
    inner: [C4_ARC(0, 4.6, 0.65, 25, 335, 16)],
    posts: [C4_MAN(0, 6.0)],
    zones: [{ surf: 'water', poly: C4_POOL(-1.0, 3.6, 0.3, 0.4) }, { surf: 'ice', poly: rect(-1.5, 2.6, 1.5, 4.0) }], drains: [{ x: 0, z: 4.55, r: 0.55, depth: 0.03, flat: 0.12 }] },
  /* 14. creek bridge: the brave line is the narrow humpback bridge straight over the open creek; the safe one is the ledge round its end. Then time the snowball through the gap */
  { par: 3, crazy: true, sol: [[24,0.75,0],[49.5,0.845,0]], tee: [0, 0.5], cup: [-0.75, 8.5], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 1.6], [1.6, 2.5], [1.6, 9.4], [-1.2, 9.4], [-1.2, 5.4], [-1.6, 5.0], [-1.6, 2.5], [-0.7, 1.6]],
    ramps: [{ x0: -0.25, z0: 2.7, x1: 0.25, z1: 3.75, axis: 'z', h0: 0, h1: 0.16 }, { x0: -0.25, z0: 3.75, x1: 0.25, z1: 4.8, axis: 'z', h0: 0.16, h1: 0 }],
    zones: [{ surf: 'water', poly: [[-0.25, 2.8], [-0.25, 4.7], [-1.6, 4.7], [-1.6, 2.8]] }, { surf: 'water', poly: rect(0.25, 2.8, 0.85, 4.7) }],
    inner: [[[-1.2, 7.2], [0.6, 7.2]]], bumps: [{ x: -0.75, z: 8.5, r: 0.5, h: 0.06 }, { x: 0.9, z: 6.2, r: 0.8, h: 0.08 }], movers: [{ kind: 'slide', ax: 1.0, az: 7.7, bx: 1.0, bz: 6.3, r: 0.19, period: 3.6, phase: 0, rest: 0.3, look: 'snowball' }], posts: [{ x: -0.33, z: 4.88, r: 0.06 }, { x: 0.33, z: 4.88, r: 0.06 }] },
  /* 15. the summit: a snow cone with the cup in the crater on top; putt past the snowman and pace it exactly, for too soft rolls back and too hard runs off the far side */
  { par: 3, crazy: true, sol: [[0,0.845,0]], tee: [-0.2, 0.5], cup: [0, 6.2],
    shape: [[-0.7, 0], [0.7, 0], [0.7, 4.35], [1.85, 5.43], [1.85, 6.97], [0.77, 8.05], [-0.77, 8.05], [-1.85, 6.97], [-1.85, 5.43], [-0.7, 4.35]],
    bumps: [{ x: 0, z: 6.2, r: 0.95, h: 0.26 }, { x: -0.5, z: 2.6, r: 0.9, h: 0.07 }], drains: [{ x: 0, z: 6.2, r: 0.33, depth: 0.05, flat: 0.12 }],
    zones: [{ surf: 'fast', poly: C4_POOL(0, 6.2, 1.1, 1.1, 12) }], posts: [C4_MAN(0.1, 3.6)] },
  /* 16. the penguin: the bell is in the tip of the flipper that it waves at you, and the bell opens its beak; slide back over the ice on its belly, up through the neck and round the snowman to the cup */
  { par: 4, sol: [[30,0.875,0],[326.5,0.98,0]], tee: [0, 0.5], cup: [1.42, 6.1], aim0: 0,
    shape: [[-0.55, 0], [0.55, 0], [0.55, 0.77], [1.0, 1.24], [1.28, 1.8], [1.41, 2.35], [2.45, 3.4], [2.5, 3.85], [2.15, 4.1], [1.41, 3.4], [1.2, 4.15], [0.72, 4.9], [0.72, 5.4], [0.94, 5.75], [2.05, 5.95], [2.05, 6.15], [0.92, 6.5], ...C4_ARC(0, 6.1, 1.0, 45, -135, 12),
      [-0.72, 4.9], [-1.2, 4.15], [-1.41, 3.4], [-2.15, 4.1], [-2.5, 3.85], [-2.45, 3.4], [-1.41, 2.35], [-1.28, 1.8], [-1.0, 1.24], [-0.55, 0.77]],
    keys: [{ x: 2.2, z: 3.72, r: 0.15 }], doors: [{ line: [[0.94, 5.75], [0.92, 6.5]], off: 0 }],
    zones: [{ surf: 'ice', poly: C4_ARC(0, 2.95, 1, 0, 340, 17).map(([x, z]) => [+(x * 0.85).toFixed(3), +(2.95 + (z - 2.95) * 1.5).toFixed(3)]) }], posts: [C4_COAL(0.3, 6.5), C4_MAN(0.45, 5.75, 0.12)] },
  /* 17. the peak: tee off the summit, down the ice chute, across the mogul terrace, drop to the
     ice shelf and drop again to the cup by the lake. Off-floor tiers keep the outline walls level. */
  { par: 4, crazy: true, sol: [[36,0.875,0],[10,0.625,0],[119.5,0.645,0]], tee: [0, 0.5], cup: [4.3, 1.2], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 5.2], [1.9, 5.2], [1.9, 4.0], [1.9, 0], [5, 0], [5, 2.6], [3.3, 2.6], [3.3, 4.0], [3.3, 6.8], [-0.7, 6.8]],
    tiers: [{ poly: rect(-1.2, -0.2, 1.3, 2.4), h: 0.9 }, { poly: rect(-1.2, 5.2, 3.8, 7.3), h: 0.55 }, { poly: rect(1.3, 2.6, 3.8, 5.2), h: 0.25 }],
    ramps: [{ x0: -1.2, z0: 2.4, x1: 1.3, z1: 5.2, axis: 'z', h0: 0.9, h1: 0.55 }],
    zones: [{ surf: 'ice', poly: rect(-0.7, 2.4, 0.7, 5.2) }, { surf: 'ice', poly: rect(1.9, 2.6, 3.3, 5.2) }, { surf: 'water', poly: C4_POOL(2.6, 0.9, 0.35, 0.3) }, { surf: 'water', poly: C4_POOL(3.0, 1.7, 0.26, 0.26) }],
    bumps: [{ x: 0.2, z: 6.1, r: 0.3, h: 0.1 }, { x: 4.3, z: 1.2, r: 0.55, h: 0.07 }], posts: [C4_MAN(2.3, 3.6), C4_MAN(2.9, 4.4)],
    movers: [{ kind: 'slide', ax: 1.2, az: 5.56, bx: 1.2, bz: 6.44, r: 0.17, period: 2.4, phase: 0, look: 'snowball' }] },
  /* 18. the ice palace: the great door is shut, and its bell hangs in the left tower. Ring it, then up the hall between the skating penguins to the throne. Mind the moat across the court. The same bell opens the right
     tower: a firm putt straight across the court takes the secret stair up to the throne itself */
  { par: 5, sol: [[318,0.95,0],[140,0.8,0],[50,1,0]], tee: [0, 0.5], cup: [0, 8.6], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.8], [1.5, 1.8], [1.5, 2.6], ...C4_ARC(2.3, 3.0, 0.8, 240, -60, 12), [1.5, 3.4], [1.5, 4.2], [1.7, 4.2], [1.7, 7.6], [1.1, 7.6], [1.1, 8.7], [0.6, 9.3], [-0.6, 9.3], [-1.1, 8.7], [-1.1, 7.6], [-1.7, 7.6], [-1.7, 4.2], [-1.5, 4.2], [-1.5, 3.4], ...C4_ARC(-2.3, 3.0, 0.8, 60, -240, 12), [-1.5, 2.6], [-1.5, 1.8], [-0.6, 1.8]],
    inner: [[[-1.6, 4.2], [-0.35, 4.2]], [[0.35, 4.2], [1.6, 4.2]]],
    keys: [{ x: 2.45, z: 3.0, r: 0.15 }], doors: [{ line: [[-0.35, 4.2], [0.35, 4.2]], off: 0 }, { line: [[-1.5, 2.6], [-1.5, 3.4]], off: 0 }],
    ramps: [{ x0: -1.1, z0: 7.0, x1: 1.1, z1: 7.6, axis: 'z', h0: 0, h1: 0.16 }], tiers: [{ poly: rect(-1.2, 7.6, 1.2, 9.4), h: 0.16 }],
    tubes: [{ a: [-2.45, 3.0], b: [-0.78, 8.72], dir: 180, keep: 0.2, add: 0.3 }], zones: [{ surf: 'water', poly: [[-1.5, 2.0], [0.2, 2.0], [0.2, 2.2], [-1.5, 2.2]] }, { surf: 'ice', poly: rect(-1.7, 4.4, 1.7, 7.0) }],
    movers: [{ kind: 'slide', ax: -1.3, az: 5.4, bx: 1.3, bz: 5.4, r: 0.25, period: 3.6, phase: 0, rest: 0.3, look: 'penguin' }, { kind: 'slide', ax: 1.3, az: 6.4, bx: -1.3, bz: 6.4, r: 0.25, period: 4.2, phase: 0, rest: 0.3, look: 'penguin' }],
    posts: [C4_MAN(-0.55, 8.4, 0.13), C4_MAN(0.55, 8.4, 0.13)] },
] });
