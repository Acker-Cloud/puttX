/* world 3, course 23, the jungle temple's masterpiece: deep inside the temple, layered terraces,
   chained tunnels, switchback stairs, sky bridges and stone doors sliding across the drops. */
const J23_IDOL = (x, z, r = 0.12) => ({ x, z, r, top: 0.3, look: 'idol' });
const J23_WATER = poly => ({ surf: 'water', poly });
const J23_MUD = poly => ({ surf: 'mud', poly });
/* a curved wall: n straight pieces round (cx, cz) from heading a0 to a1 degrees (0 is +z, 90 is +x) */
const J23_ARC = (cx, cz, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [+(cx + dsin(a) * r).toFixed(3), +(cz + dcos(a) * r).toFixed(3)];
});
/* a round room of radius R at (cx, cz) with smaller round rooms on its rim, each [heading, distance, radius, half its door seen from the big room, and from its own middle];
   the front is left open g degrees to either side as the way in */
const J23_STAR = (cx, cz, R, g, rooms) => {
  const out = []; let from = 180 - g;
  for (const [a, d, r, u, v] of rooms) {
    out.push(...J23_ARC(cx, cz, R, from, a + u, Math.max(1, Math.round((from - a - u) / 16))), ...J23_ARC(cx + dsin(a * Math.PI / 180) * d, cz + dcos(a * Math.PI / 180) * d, r, a + 180 - v, a - 180 + v, 12).slice(1, -1));
    from = a - u;
  }
  return [...out, ...J23_ARC(cx, cz, R, from, g - 180, Math.max(1, Math.round((from + 180 - g) / 16)))];
};
registerWorld(23, { holes: [
  /* 1: the jaguar's paw: up the wrist and over the round of the pad, into one of four toes. The cup is in the left one, and the pad rolls a lazy putt into the wrong toe */
  { par: 2, sol: [[318,0.905,0]], tee: [0, 0.5], cup: [1.75, 3.6], aim0: 0,
    shape: [[-0.55, 0], [0.55, 0], ...J23_STAR(0, 3.2, 1.35, 24, [72, 24, -24, -72].map(a => [a, 1.7, 0.5, 13.5, 39.2]))],
    bumps: [{ x: 0, z: 3.2, r: 1.1, h: 0.17 }] },
  /* 2: two tunnels in a chain, or the plank straight over the gorge */
  { par: 3, sol: [[-3,0.625,0],[8.5,0.73,0]], tee: [0, 0.5], cup: [2.6, 5.3], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 2.4), rect(-0.2, 2.4, 0.2, 3.2), rect(1.6, 0, 3.2, 2.4), rect(-0.8, 3.2, 3.2, 6.0)],
    walls: [[[-0.2, 2.4], [-0.8, 2.4], [-0.8, 0], [0.8, 0], [0.8, 2.4], [0.2, 2.4]], ring(rect(1.6, 0, 3.2, 2.4)), [[-0.2, 3.2], [-0.8, 3.2], [-0.8, 6], [3.2, 6], [3.2, 3.2], [0.2, 3.2]]],
    tubes: [{ a: [0.5, 2.0], b: [1.9, 0.4], dir: 0, keep: 0.6 }, { a: [2.9, 2.0], b: [2.9, 3.6], dir: 0, keep: 0, add: 0.5 }],
    zones: [J23_WATER(rect(2.2, 0.9, 3.2, 1.3))], posts: [J23_IDOL(1.7, 4.4)], bumps: [{ x: 1.9, z: 4.9, r: 0.5, h: 0.17 }] },
  /* 3: the golden lawn, a long green: a leaning top tier, a broad bank down into the bellied middle with its hump, a bank back up to the last tier, and two idols on guard before the cup */
  { par: 3, sol: [[9,0.875,0],[121.97,0.07,0]], tee: [0, 0.5], cup: [0.9, 13.4],
    shape: [[-1.6, 0], [1.6, 0], [1.6, 5], [2.6, 6], [2.6, 10], [1.6, 11], [1.6, 14.4], [-1.6, 14.4], [-1.6, 11], [-0.6, 10], [-0.6, 6], [-1.6, 5]],
    tiers: [{ poly: rect(-1.6, 0, 2.6, 5), h: 0.25, sx: 0.02 }, { poly: rect(-1.6, 5.8, 2.6, 10), h: 0.1, sx: -0.01 }, { poly: rect(-1.6, 10.8, 2.6, 14.4), h: 0.4, sx: -0.015 }],
    ramps: [{ x0: -1.6, z0: 5, x1: 2.6, z1: 5.8, axis: 'z', h0: 0.25, h1: 0.1 }, { x0: -1.6, z0: 10, x1: 2.6, z1: 10.8, axis: 'z', h0: 0.1, h1: 0.4 }],
    posts: [J23_IDOL(0.75, 12.4), J23_IDOL(0.2, 13.0)],
    bumps: [{ x: 0.6, z: 2.8, r: 1.3, h: 0.1 }, { x: 1.4, z: 8.0, r: 1.2, h: 0.12 }, { x: 0.6, z: 12.6, r: 0.9, h: -0.06 }] },
  /* 4: the causeway: the brave line is straight up the stair and along the narrow spine above the river to the high green; the safe one is the side door, the sunken road and its ramp */
  { par: 3, sol: [[0,0.8,0]], tee: [0, 0.5], cup: [0.6, 7.3], aim0: 0,
    shape: rect(-1.4, 0, 1.4, 8.0),
    inner: [[[-0.8, 1.4], [-0.2, 1.4]], [[0.2, 1.4], [1.4, 1.4]]],
    ramps: [{ x0: -0.2, z0: 1.4, x1: 0.2, z1: 2.4, axis: 'z', h0: 0, h1: 0.3 }, { x0: -1.4, z0: 4.0, x1: -0.8, z1: 5.2, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.2, 2.4, 0.2, 5.2), h: 0.3 }, { poly: rect(-1.4, 5.2, 1.4, 8.0), h: 0.3 }],
    zones: [J23_WATER(rect(0.2, 1.4, 1.4, 5.2)), J23_MUD(rect(-0.8, 2.6, -0.2, 3.6))],
    posts: [J23_IDOL(-0.5, 6.0), J23_IDOL(1.0, 6.2), J23_IDOL(0.25, 6.55, 0.12)],
    bumps: [{ x: -0.1, z: 6.9, r: 0.55, h: 0.1 }] },
  /* 5: the whispering temple: a perfect oval. Putt from the one stone to the other: whichever way you go, the wall sends the ball home, and only the pace is yours to get right */
  { par: 2, sol: [[300,1,0]], tee: [0, 1.0], cup: [0, 4.4], aim0: 40,
    shape: Array.from({ length: 40 }, (_, i) => [+(2.0 * dsin(i * Math.PI / 20)).toFixed(3), +(2.7 - 2.624 * dcos(i * Math.PI / 20)).toFixed(3)]),
    posts: [{ x: 0, z: 2.7, r: 0.3, top: 0.4, look: 'idol' }] },
  /* 6: the crossover: over the sky bridge, off its end and round the serpent's loop, then under the bridge you came by; or take the brave gap in the rail and drop straight onto the green by
     the pool */
  { par: 3, sol: [[34,1,0],[150.18,0.09,0]], tee: [-0.24, 0.5], cup: [-2.75, 1.95], aim0: 0,
    floors: [rect(-0.4, 0, 0.4, 4.6), [...J23_ARC(1.2, 4.6, 1.6, -90, 180, 20), [0.4, 3.0], [0.4, 3.8], ...J23_ARC(1.2, 4.6, 0.8, 180, -90, 14)], rect(-3.2, 1.5, -0.4, 4.6)],
    walls: [[[-0.4, 2.7], ...J23_ARC(1.2, 4.6, 1.6, -90, 180, 20), [0.4, 3.0]], [[0.4, 3.8], ...J23_ARC(1.2, 4.6, 0.8, 180, -90, 14), [0.4, 0], [-0.4, 0], [-0.4, 2.0]], [[-0.4, 2.0], [-0.4, 1.5], [-3.2, 1.5], [-3.2, 4.6], [-0.4, 4.6]]],
    ramps: [{ x0: -0.4, z0: 3.8, x1: 0.4, z1: 4.8, axis: 'z', h0: 0.32, h1: 0 }],
    tiers: [{ poly: rect(-0.4, 0, 0.4, 3.8), h: 0.32 }],
    zones: [{ surf: 'fast', poly: [...J23_ARC(1.2, 4.6, 1.6, -90, 180, 20), [0.4, 3.0], [0.4, 3.8], ...J23_ARC(1.2, 4.6, 0.8, 180, -90, 14)] }, J23_WATER(rect(-2.0, 1.5, -0.75, 3.0))],
    tubes: [{ a: [0.66, 3.4], b: [-0.75, 3.75], dir: 262, keep: 0.6 }], posts: [J23_IDOL(-2.45, 2.65)] },
  /* 7: the three doors: the narrow middle door runs down the chute to the anthill and the cup behind it; the wide left door drops into the mud, the right one into the long gallery round the back */
  { par: 3, sol: [[1.5,0.55,0],[43.81,0.05,0]], tee: [0, 0.5], cup: [0.3, 7.0], aim0: 0,
    shape: rect(-1.5, 0, 1.5, 7.6),
    tiers: [{ poly: rect(-1.5, 0, 1.5, 3.6), h: 0.3 }],
    ramps: [{ x0: -1.3, z0: 3.6, x1: -0.55, z1: 4.4, axis: 'z', h0: 0.3, h1: 0 }, { x0: -0.16, z0: 3.6, x1: 0.16, z1: 4.4, axis: 'z', h0: 0.3, h1: 0 },
      { x0: 0.7, z0: 3.6, x1: 1.15, z1: 4.4, axis: 'z', h0: 0.3, h1: 0 }],
    inner: [[[-1.5, 3.6], [-1.3, 3.6]], [[-0.55, 3.6], [-0.16, 3.6]], [[0.16, 3.6], [0.7, 3.6]], [[1.15, 3.6], [1.5, 3.6]],
      [[-0.55, 3.6], [-0.55, 5.0]], [[0.7, 3.6], [0.7, 6.3]]],
    zones: [J23_MUD(rect(-1.5, 4.6, -0.55, 5.6))],
    posts: [J23_IDOL(-0.36, 3.3), J23_IDOL(0.36, 3.3)],
    bumps: [{ x: 0.05, z: 5.8, r: 0.45, h: 0.12 }] },
  /* 8: the volcano: just enough pace climbs into the crater, whose shaft comes out by the cup; too much flies over into the river. The long way is round its foot, over the stone neck and up
     the stair */
  { par: 3, sol: [[0,0.625,0],[-100.5,0.12,0]], tee: [0, 0.5], cup: [-0.6, 8.3], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.4], [1.7, 1.9], [1.7, 7.6], [1.7, 9.2], [-1.7, 9.2], [-1.7, 7.6], [-1.7, 1.9], [-0.6, 1.4]],
    bumps: [{ x: 0, z: 3.4, r: 0.75, h: 0.4 }], drains: [{ x: 0, z: 3.4, r: 0.5, depth: 0.16, flat: 0.16 }],
    tiers: [{ poly: rect(-1.8, 7.6, 1.8, 9.3), h: 0.16 }], ramps: [{ x0: -1.7, z0: 6.8, x1: 0.3, z1: 7.6, axis: 'z', h0: 0, h1: 0.16 }],
    zones: [J23_WATER(rect(-1.7, 5.3, 0.5, 5.9)), J23_WATER(rect(1.5, 5.2, 1.7, 6.0))],
    tubes: [{ a: [0, 3.4], b: [0.9, 8.3], dir: 270, keep: 0, add: 0.9 }], posts: [J23_IDOL(-0.75, 7.9, 0.1)] },
  /* 9: the valley lawn, a long green: a broad leaning lawn with a deep swale across the middle and a low ridge off the back left */
  { par: 2, sol: [[6.75,0.99,0]], tee: [0, 0.5], cup: [0.9, 11.5], shape: rect(-1.8, 0, 1.8, 12.6),
    tiers: [{ poly: rect(-1.8, 0, 1.8, 12.6), h: 0.2, sx: 0.012 }],
    bumps: [{ x: 0.3, z: 6.2, r: 2.2, h: -0.18 }, { x: -1.0, z: 9.6, r: 1.2, h: 0.08 }] },
  /* 10: round the black lake: into the idol's mouth, and it skips the ball from bank to bank like a flat stone, over the water, off the carved corner, over the water again, round the next
     corner and into the whirlpool. Hit it and watch */
  { par: 3, auto: true, sol: [[0, 0.6, 0]], tee: [0, 0.5], cup: [3.6, 1.9], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 6.0], [3.4, 6.0], [3.4, 3.2], ...J23_ARC(3.6, 1.9, 1.3, -10, -330, 20), [4.6, 3.4], [4.6, 5.8], [3.5, 7.2], [0.5, 7.2], [-0.6, 6.3]],
    zones: [J23_WATER(rect(-0.6, 3.7, 0.6, 4.5)), J23_WATER(rect(1.25, 6.0, 1.8, 7.2)), J23_WATER(rect(3.4, 4.1, 4.6, 4.6)), { surf: 'fast', push: [2, 0], poly: rect(2.2, 6.05, 3.4, 7.15) }, { surf: 'fast', push: [0, -3], poly: rect(3.45, 5.2, 4.55, 6.0) }],
    tubes: [{ a: [0, 2.0], b: [0, 2.7], dir: 0, keep: 0, add: 3.4 }], posts: [J23_IDOL(-0.36, 2.1), J23_IDOL(0.36, 2.1)],
    kicks: [{ x: 0, z: 3.4, r: 0.2, up: 2.6 }, { x: 1.1, z: 6.6, r: 0.25, up: 2.6 }, { x: 4.0, z: 4.9, r: 0.25, up: 2.4 }], drains: [{ x: 3.6, z: 1.9, r: 1.1, depth: 0.3, flat: 0.12 }] },
  /* 11: the temple steps lawn, a long green: three broad tiers climbing away, each leaning the other way, a mound, a hump, and two idols on guard before the cup */
  { par: 3, sol: [[8,0.885,0]], tee: [0, 0.5], cup: [0.9, 10.8], shape: rect(-1.5, 0, 1.5, 11.6),
    tiers: [{ poly: rect(-1.5, 0, 1.5, 3.6), h: 0.03, sx: 0.02 }, { poly: rect(-1.5, 4.3, 1.5, 7.4), h: 0.2, sx: -0.02 }, { poly: rect(-1.5, 8.1, 1.5, 11.6), h: 0.4, sx: 0.02 }],
    ramps: [{ x0: -1.5, z0: 3.6, x1: 1.5, z1: 4.3, axis: 'z', h0: 0.03, h1: 0.2 }, { x0: -1.5, z0: 7.4, x1: 1.5, z1: 8.1, axis: 'z', h0: 0.2, h1: 0.4 }],
    posts: [J23_IDOL(0.5, 9.9), J23_IDOL(1.0, 9.5)],
    bumps: [{ x: 0.7, z: 2.0, r: 1.0, h: 0.08 }, { x: -0.6, z: 5.9, r: 1.2, h: 0.1 }, { x: 0.6, z: 9.2, r: 0.8, h: -0.05 }] },
  /* 12: the canopy walk: up the plank ramp, across the treetop deck, up the second ramp back to the cup */
  { par: 4, crazy: true, sol: [[357,1,0],[133,1,0],[170.5,0.585,0]], tee: [0, 0.5], cup: [1.6, 0.6], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 1.6), rect(-0.32, 1.6, 0.32, 3.2), rect(-0.8, 3.2, 2.6, 4.4), rect(1.58, 1.6, 2.22, 3.2), rect(1.2, 0, 2.6, 1.6)],
    walls: [[[-0.32, 1.6], [-0.8, 1.6], [-0.8, 0], [0.8, 0], [0.8, 1.6], [0.32, 1.6]], [[-0.32, 3.2], [-0.8, 3.2], [-0.8, 4.4], [2.6, 4.4], [2.6, 3.2], [2.22, 3.2]], [[1.58, 3.2], [0.32, 3.2]],
      [[1.58, 1.6], [1.2, 1.6], [1.2, 0], [2.6, 0], [2.6, 1.6], [2.22, 1.6]]],
    ramps: [{ x0: -0.32, z0: 1.6, x1: 0.32, z1: 3.2, axis: 'z', h0: 0, h1: 0.2 }, { x0: 1.58, z0: 1.6, x1: 2.22, z1: 3.2, axis: 'z', h0: 0.4, h1: 0.2 }],
    tiers: [{ poly: rect(-0.8, 3.2, 2.6, 4.4), h: 0.2 }, { poly: rect(1.2, 0, 2.6, 1.6), h: 0.4 }],
    posts: [J23_IDOL(1.0, 3.9), J23_IDOL(2.25, 0.9, 0.1)] },
  /* 13: the monkey's face: round the pools of its eyes, or into its mouth. Soft and it laughs the ball out over its forehead, firm and it comes out of the ear with the cup, hard and it is the other ear */
  { par: 3, crazy: true, sol: [[0,0.5,0],[73.49,0.06,0]], tee: [0, 0.4], cup: [2.3, 4.1], aim0: 0,
    shape: [[-0.5, 0], [0.5, 0], ...J23_STAR(0, 4, 1.7, 17.1, [80, -80].map(a => [a, 2.0, 0.75, 21.5, 56.1]))],
    zones: [J23_WATER(J23_ARC(0.62, 4.55, 0.3, 0, 330, 11)), J23_WATER(J23_ARC(-0.62, 4.55, 0.3, 0, 330, 11))], bumps: [{ x: 0, z: 3.95, r: 0.32, h: 0.1 }],
    tubes: [{ a: [0, 3.2], b: [-2.05, 4.3], dir: 90, keep: 0.3, add: 0.3, outs: [{ under: 1.4, b: [0, 5.3], dir: 180 }, { under: 2.4, b: [1.95, 4.7], dir: 180 }] }] },
  /* 14: the aqueduct: up the stair, ride the temple conveyor across the top, down the far stair to the cup */
  { par: 3, sol: [[342,0.825,0],[-1,0.72,0]], tee: [0, 0.5], cup: [3.0, 0.8], aim0: 0,
    shape: [[-0.5, 0], [0.5, 0], [0.5, 5], [2.5, 5], [2.5, 0], [3.5, 0], [3.5, 6], [-0.5, 6]],
    ramps: [{ x0: -0.5, z0: 3.4, x1: 0.5, z1: 4.2, axis: 'z', h0: 0, h1: 0.2 }, { x0: 2.5, z0: 3.6, x1: 3.5, z1: 5, axis: 'z', h0: 0, h1: 0.2 }],
    tiers: [{ poly: rect(-0.5, 4.2, 0.5, 5), h: 0.2 }, { poly: rect(-0.5, 5, 3.5, 6), h: 0.2 }],
    zones: [{ push: [1.2, 0], poly: rect(0.6, 5.05, 2.4, 5.95) }, J23_WATER(rect(3.1, 2.6, 3.5, 3.0)), J23_MUD(rect(2.5, 1.6, 3.0, 2.0))],
    posts: [J23_IDOL(2.8, 2.4, 0.11), J23_IDOL(0, 2.2)] },
  /* 15: the tree of the world: up the trunk past the python, past the tree frog and into the nest at the crown, and the ball winds down through the hollow heart and out along the hanging bough to the cup */
  { par: 3, crazy: true, sol: [[354,1,0],[179,0.595,0]], tee: [0, 0.5], cup: [-2.1, 3.5], aim0: 0,
    shape: [[-0.5, 0], [0.5, 0], [0.5, 1.94], ...J23_ARC(2.0, 3.7, 0.6, 190, -90, 14), [0.5, 2.94], [0.5, 5.53], ...J23_ARC(0, 6.6, 1.2, 150, -150, 18), [-0.5, 5.53], [-0.5, 5.36], ...J23_ARC(-2.0, 3.6, 0.6, 10, -270, 14), [-0.5, 4.36]],
    drains: [{ x: 0, z: 6.6, r: 0.95, depth: 0.22, flat: 0.16 }], tubes: [{ a: [0, 6.6], b: [-1.23, 4.24], dir: 230, keep: 0, add: 0.8 }],
    movers: [{ kind: 'orbit', x: 0, z: 3.6, rx: 0.14, rz: 0.4, r: 0.13, w: 1.5, phase: 0, look: 'python' }, { kind: 'orbit', x: 0, z: 6.6, rx: 0.62, rz: 0.62, r: 0.13, w: -1.4, phase: 0, look: 'frog' }], posts: [J23_IDOL(2.1, 3.8)] },
  /* 16: the sky bridges: up the plank ramp to the high deck, then the second plank or the tunnel to the far deck */
  { par: 4, crazy: true, sol: [[358,0.68,0],[82,0.96,0],[16,0.96,0]], tee: [0, 0.5], cup: [2.8, 8.0], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 2.0), rect(-0.25, 2.0, 0.25, 3.6), rect(-1.2, 3.6, 2.8, 5.0), rect(2.0, 5.0, 2.4, 6.6), rect(0.8, 6.6, 3.4, 8.6)],
    walls: [[[-0.25, 2.0], [-0.8, 2.0], [-0.8, 0], [0.8, 0], [0.8, 2.0], [0.25, 2.0]], [[-0.25, 3.6], [-1.2, 3.6], [-1.2, 5.0], [2.0, 5.0]], [[2.4, 5.0], [2.8, 5.0], [2.8, 3.6], [0.25, 3.6]],
      [[2.0, 6.6], [0.8, 6.6], [0.8, 8.6], [3.4, 8.6], [3.4, 6.6], [2.4, 6.6]]],
    ramps: [{ x0: -0.25, z0: 2.0, x1: 0.25, z1: 3.6, axis: 'z', h0: 0, h1: 0.2 }],
    tiers: [{ poly: rect(-1.2, 3.6, 2.8, 5.0), h: 0.2 }, { poly: rect(2.0, 5.0, 2.4, 6.6), h: 0.2 }, { poly: rect(0.8, 6.6, 3.4, 8.6), h: 0.2 }],
    tubes: [{ a: [-0.9, 4.6], b: [1.2, 7.0], dir: 0, keep: 0, add: 0.45 }],
    zones: [J23_MUD(rect(0.6, 3.6, 1.4, 4.4))], posts: [J23_IDOL(2.2, 7.6), J23_IDOL(1.4, 8.1, 0.11)] },
  /* 17: the serpent's hill: the brave putt goes over the hump and straight across the stone neck between the pools; the safe one feeds the serpent's mouth and lays up through the tunnel */
  { par: 3, crazy: true, sol: [[20,0.92,0]], tee: [0, 0.5], cup: [-0.5, 9.4], aim0: 0,
    shape: rect(-1.0, 0, 1.0, 10.2),
    ramps: [{ x0: -1.0, z0: 3.2, x1: 1.0, z1: 4.2, axis: 'z', h0: 0, h1: 0.3 }, { x0: -1.0, z0: 4.8, x1: 1.0, z1: 5.8, axis: 'z', h0: 0.3, h1: 0 }],
    tiers: [{ poly: rect(-1.0, 4.2, 1.0, 4.8), h: 0.3 }],
    tubes: [{ a: [-0.6, 2.9], b: [-0.6, 6.2], dir: 90, keep: 0, add: 0.8 }],
    zones: [J23_WATER(rect(-1.0, 7.4, -0.31, 8.4)), J23_WATER(rect(0.31, 7.4, 1.0, 8.4))],
    posts: [J23_IDOL(0.6, 2.6), J23_IDOL(0.55, 9.0)],
    bumps: [{ x: -0.2, z: 9.9, r: 0.45, h: 0.07 }] },
  /* 18: the great pyramid: three terraces, three stairs, each on another side, and the great stone rolling along the first of them. Climb it stair by stair, or trust the mouth in its
    front wall: soft is the first terrace, firm the second, and hard goes clean through and out at the back */
  { par: 5, crazy: true, sol: [[307.5,0.8,0],[171.5,0.925,0],[240,1,0],[118.5,0.5,0]], tee: [-2.8, 0.5], cup: [0.05, 5.8], aim0: 0,
    shape: [[-3.6, 0], [-2.0, 0], [-2.0, 2.0], [3.6, 2.0], [3.6, 9.4], [-3.6, 9.4]],
    zones: [J23_WATER(rect(-2.5, 1.2, -2.0, 1.7))],
    tiers: [{ poly: rect(-2.65, 3.15, 2.65, 8.45), h: 0.15 }, { poly: rect(-1.9, 3.9, 1.9, 7.7), h: 0.3 }, { poly: rect(-1.15, 4.65, 1.15, 6.95), h: 0.45 }],
    ramps: [{ x0: 2.65, z0: 3.5, x1: 3.25, z1: 4.4, axis: 'x', h0: 0.15, h1: 0 }, { x0: -1.3, z0: 7.7, x1: -0.4, z1: 8.2, axis: 'z', h0: 0.3, h1: 0.15 }, { x0: -1.65, z0: 5.3, x1: -1.15, z1: 6.2, axis: 'x', h0: 0.3, h1: 0.45 }],
    inner: [[[2.65, 3.5], [2.65, 3.15], [-2.65, 3.15], [-2.65, 8.45], [2.65, 8.45], [2.65, 4.4]], [[-0.4, 7.7], [1.9, 7.7], [1.9, 3.9], [-1.9, 3.9], [-1.9, 7.7], [-1.3, 7.7]], [[-1.15, 6.2], [-1.15, 6.95], [1.15, 6.95], [1.15, 4.65], [-1.15, 4.65], [-1.15, 5.3]]],
    tubes: [{ a: [0.4, 2.7], b: [0.4, 8.75], dir: 0, keep: 0.3, add: 0.3, outs: [{ under: 1.3, b: [0.4, 3.52], dir: 90 }, { under: 2.3, b: [0.6, 4.28], dir: 270 }] }],
    movers: [{ kind: 'slide', ax: 2.27, az: 7.9, bx: 2.27, bz: 5.0, r: 0.2, period: 5.6, phase: 0, rest: 0.3, look: 'stonehead' }],
    posts: [J23_IDOL(0.8, 2.75), J23_IDOL(0, 2.75), J23_IDOL(-0.6, 6.1), J23_IDOL(-0.6, 5.4)] },
] });
