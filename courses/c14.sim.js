/* world 4, course 14, snow peak, the back bowls: more intricate than course 4. Terraces that step
   down the mountain, ice caves (tubes) that cut through the snowbanks, ski-lift bars guarding the
   decks, rolling snowballs and a luge that rides itself home. */
const C14_MAN = (x, z, r = 0.16) => ({ x, z, r, top: 0.4, look: 'snowman' });
/* an open-water hole in the ice: a rough n-gon (deterministic, no randomness) */
const C14_POOL = (cx, cz, rx, rz = rx, n = 10) => Array.from({ length: n }, (_, i) => {
  const a = i * 2 * Math.PI / n, k = 1 + 0.08 * dcos(3 * a);
  return [+(cx + dsin(a) * rx * k).toFixed(3), +(cz + dcos(a) * rz * k).toFixed(3)];
});
/* a rounded board: n straight pieces round (cx, cz) from heading a0 to a1 degrees (0 is +z, 90 is +x) */
const C14_ARC = (cx, cz, r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [+(cx + dsin(a) * r).toFixed(3), +(cz + dcos(a) * r).toFixed(3)];
});
/* the outline of a snowflake: six arms w to each side of their middle and L long, barbed and pointed, the first towards the tee */
const C14_FLAKE = (cx, cz, w, L) => Array.from({ length: 6 }, (_, k) => {
  const a = (180 + 60 * k) * Math.PI / 180, at = (r, o) => [+(cx + dsin(a) * r + dcos(a) * o).toFixed(3), +(cz + dcos(a) * r - dsin(a) * o).toFixed(3)], q = L * 0.5;
  return [at(w * 1.732, -w), at(q, -w), at(q + 0.3, -w - 0.3), at(q + 0.62, -w - 0.3), at(q + 0.62, -w), at(L - 0.42, -w), at(L, 0), at(L - 0.42, w), at(q + 0.62, w), at(q + 0.62, w + 0.3), at(q + 0.3, w + 0.3), at(q, w)];
}).flat();
/* a line across an arm at heading a, r out from the middle */
const C14_ACROSS = (cx, cz, a, r, w) => [-w, w].map(o => [+(cx + dsin(a * Math.PI / 180) * r + dcos(a * Math.PI / 180) * o).toFixed(3), +(cz + dcos(a * Math.PI / 180) * r - dsin(a * Math.PI / 180) * o).toFixed(3)]);
/* a yard of radius R with three igloos of radius r, d out from its middle: at the back and to either side of it, from the right of the way in to the left of it */
const C14_IGLOOS = (cx, cz, R, r, d) => {
  const D = 180 / Math.PI, t = (R * R - r * r + d * d) / (2 * d), A = Math.acos(t / R) * D, B = Math.acos((d - t) / r) * D, out = [];
  [290, 360, 430].forEach((a, i) => out.push(...(i ? [] : C14_ARC(cx, cz, R, 204, a - A, 3)), ...C14_ARC(cx + dsin(a / D) * d, cz + dcos(a / D) * d, r, a - 180 + B, a + 180 - B, 14), ...C14_ARC(cx, cz, R, a + A, i < 2 ? a + 70 - A : 516, 3).slice(1, i < 2 ? -1 : 4)));
  return out;
};
const C14_BAUBLE = (x, z, r = 0.13) => ({ x, z, r, top: 0.26, look: 'bauble' });
registerWorld(14, { holes: [
  /* 1. the snowflake: six arms round a crystal heart. The bell hangs in the heart and the cup's arm is shut until it rings: roll over it, then turn into the arm that opened */
  { par: 3, sol: [[-3,0.875,0],[90.5,0.345,0]], tee: [0, 0.75], cup: [1.66, 3.96], aim0: 0, shape: C14_FLAKE(0, 3, 0.42, 2.6),
    keys: [{ x: 0, z: 3, r: 0.14 }], doors: [{ line: C14_ACROSS(0, 3, 60, 0.95, 0.42), off: 0 }] },
  /* 2. the back bowl green: a long open green in two broad tiers that lean opposite ways, joined by a
     stiff bank; a snowball rolls along the top of the bank, a crevasse cuts off the straight way to the cup, and two snowmen stand on watch before it */
  { par: 3, sol: [[330,1,0],[300,0.55,0]], tee: [0.6, 0.5], cup: [-0.9, 9.4], shape: rect(-2, 0, 2, 10.5),
    tiers: [{ poly: rect(-2, 0, 2, 4.2), h: 0, sx: -0.012 }, { poly: rect(-2, 5.4, 2, 10.5), h: 0.3, sx: 0.012 }],
    ramps: [{ x0: -2, z0: 4.2, x1: 2, z1: 5.4, axis: 'z', h0: 0, h1: 0.3 }],
    zones: [{ surf: 'water', poly: C14_POOL(1.3, 3.6, 0.5, 0.35) }, { surf: 'water', poly: [[-2, 7.3], [-0.6, 7.5], [-0.5, 7.9], [-2, 7.9]] }], posts: [C14_MAN(-0.6, 8.6), C14_MAN(-1.2, 8.9)],
    bumps: [{ x: 0.9, z: 2.6, r: 1.3, h: 0.12 }, { x: -0.4, z: 7.6, r: 1.2, h: -0.09 }, { x: 1.2, z: 8.8, r: 1.0, h: 0.07 }],
    movers: [{ kind: 'slide', ax: -1.6, az: 6.2, bx: 0.6, bz: 6.2, r: 0.22, period: 4, phase: 0, rest: 0.2, look: 'snowball' }] },
  /* 3. the curling sheet: the whole sheet leans, so start the ball wide and let it curl round the guard stones into the house; every line has its own pace, and open water waits behind the
     house on the high side */
  { par: 2, sol: [[14.5,0.95,0]], tee: [0, 0.6], cup: [0.35, 6.6], aim0: 0, shape: [[-0.9, 0], [0.9, 0], [1.3, 1.4], [1.3, 8.0], [-1.3, 8.0], [-1.3, 1.4]],
    tiers: [{ poly: rect(-1.4, -0.1, 1.4, 8.1), h: 0.05, sx: -0.03 }],
    zones: [{ surf: 'water', poly: rect(-1.3, 7.45, 0.45, 8.0) }, { surf: 'ice', poly: rect(-1.3, 1.6, 1.3, 5.4) }],
    posts: [{ x: 0.2, z: 4.3, r: 0.13, look: 'stone' }, { x: -0.35, z: 4.8, r: 0.13, look: 'stone' }, { x: 0.55, z: 4.75, r: 0.13, look: 'stone' }, { x: 0.0, z: 6.05, r: 0.13, look: 'stone' }] },
  /* 4. the snowflake mill: time the turning blades and take the door and ramp to the deck, where a snow fence hides the cup; or go round by the icy side aisle, whose longer ramp comes out past the fence */
  { par: 3, sol: [[27,1,0]], tee: [0, 0.5], cup: [-0.75, 6.85], aim0: 0, shape: [[-1.3, 0], [1.3, 0], [1.3, 1.2], [1.9, 1.8], [1.9, 7.4], [-1.3, 7.4]],
    inner: [[[-1.3, 3.6], [-0.3, 3.6]], [[0.3, 3.6], [1.1, 3.6], [1.1, 5.6]], [[-1.3, 5.6], [0.25, 5.6]]],
    ramps: [{ x0: -0.3, z0: 3.6, x1: 0.3, z1: 4.6, axis: 'z', h0: 0, h1: 0.25 }, { x0: 1.1, z0: 4.4, x1: 1.9, z1: 5.6, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.3, 4.6, 1.1, 5.6), h: 0.25 }, { poly: rect(-1.3, 3.6, -0.3, 4.6), h: 0.25 }, { poly: rect(0.3, 3.6, 1.1, 4.6), h: 0.25 }, { poly: rect(-1.3, 5.6, 1.9, 7.4), h: 0.25 }],
    movers: [{ kind: 'spin', x: 0.42, z: 2.6, len: 0.5, blades: 2, w: 2, phase: 0.4, look: 'flake' }], posts: [C14_MAN(0.9, 6.9, 0.14)], zones: [{ surf: 'ice', poly: rect(1.1, 2.4, 1.9, 4.4) }] },
  /* 5. the ski jump: a lake from bank to bank, and a jump that sleeps until its bell rings. The bell is in the start hut on the left: ring it, turn round, and fly */
  { par: 3, sol: [[75,1,0],[349.5,0.635,0]], tee: [-0.4, 0.5], cup: [-0.75, 6.8], aim0: 0,
    shape: [[-1.2, 0], [0.7, 0], [0.7, 0.5], [1.7, 0.5], [1.7, 1.5], [0.7, 1.5], [0.7, 2.5], [1.2, 3.1], [1.2, 8.2], [-1.6, 8.2], [-1.6, 3.1], [-1.2, 2.5]],
    keys: [{ x: 1.2, z: 1.0, r: 0.18 }], kicks: [{ x: -0.1, z: 3.1, r: 0.26, up: 4.0, on: 0 }],
    zones: [{ surf: 'water', poly: rect(-1.6, 3.7, 1.2, 4.7) }], posts: [C14_MAN(0.5, 5.8), C14_MAN(-1.2, 7.7)] },
  /* 6. the igloo village: three igloos round a yard. The cup is in the big one straight ahead, and its door is shut: the bell is in the one on the left. Or drop down the chimney of the one on the
     right, which comes out by the cup */
  { par: 3, sol: [[37.5,1,0],[100.35,0.09,0]], tee: [0, 0.5], cup: [0, 5.35], aim0: 0,
    shape: [[0.5, 0], [0.5, 2.0], ...C14_IGLOOS(0, 3.2, 1.3, 0.85, 1.95).reverse(), [-0.5, 2.0], [-0.5, 0]],
    keys: [{ x: 1.5, z: 4.0, r: 0.16 }], doors: [{ line: [[-0.44, 4.423], [0.44, 4.423]], off: 0 }],
    tubes: [{ a: [-2.3, 3.45], b: [-0.5, 5.3], dir: 20, keep: 0, add: 0.5 }], posts: [C14_MAN(-0.75, 3.1)] },
  /* 7. the frozen lake: glare ice from bank to bank, where a ball hardly slows. Skate from one green island to the next, mind the fishing holes, and stop on the last one, which is a little mound */
  { par: 2, sol: [[19,0.3,0],[340,0.5,0]], tee: [0, 0.5], cup: [-0.9, 6.6], aim0: 0,
    shape: C14_ARC(0, 4.0, 3.7, 192, 528, 26).map(([x, z]) => [+(x * 0.6).toFixed(3), z]),
    bumps: [{ x: -0.9, z: 6.6, r: 0.55, h: 0.05 }], zones: [{ surf: 'felt', poly: C14_POOL(0, 0.6, 0.8, 0.7) }, { surf: 'felt', poly: C14_POOL(0.9, 3.9, 0.8, 0.75) }, { surf: 'felt', poly: C14_POOL(-0.9, 6.5, 0.5, 0.5) },
      { surf: 'water', poly: C14_POOL(-1.2, 4.3, 0.95, 0.45) }, { surf: 'water', poly: C14_POOL(0.1, 5.4, 0.45, 0.35) }, { surf: 'water', poly: C14_POOL(-0.35, 2.9, 0.45, 0.35) }, { surf: 'ice', poly: rect(-2.3, 0, 2.3, 7.8) }] },
  /* 8. avalanche bowl: one narrow ramp up to the shelf, and the icy bowl before it gathers every ball that misses, square in front of it for another go; two penguins cross the shelf, and the cup is tucked away in the corner */
  { par: 3, sol: [[184.5,0.865,0]], tee: [0, 0.5], cup: [-0.95, 7.75], shape: rect(-1.4, 0, 1.4, 8.2),
    tiers: [{ poly: rect(-1.4, 0, 1.4, 1.8), h: 0.3 }, { poly: rect(-1.4, 6.2, 1.4, 8.2), h: 0.2 }],
    ramps: [{ x0: -0.3, z0: 5.4, x1: 0.3, z1: 6.2, axis: 'z', h0: 0, h1: 0.2 }],
    bumps: [{ x: 0, z: 3.9, r: 1.0, h: -0.3 }], zones: [{ surf: 'fast', poly: C14_POOL(0, 3.9, 1.1, 1.1, 12) }],
    movers: [{ kind: 'slide', ax: -0.9, az: 6.6, bx: 0.2, bz: 6.6, r: 0.17, period: 3.2, phase: 0, rest: 0.3, look: 'penguin' }, { kind: 'slide', ax: 0.9, az: 7.1, bx: -0.2, bz: 7.1, r: 0.17, period: 3.2, phase: 0, rest: 0.3, look: 'penguin' }] },
  /* 9. high road, low road: the high road climbs the narrow ridge to the deck, where the ice cave drops you by the cup;
     the low road is the long icy lane round the fence, past the snowman who stands in it */
  { par: 3, sol: [[138,0.8,0],[-18.49,0.32,0]], tee: [-1.2, 0.5], cup: [0.4, 7.4], aim0: 0,
    shape: [[-1.5, 0], [1.5, 0], [1.5, 7.6], [0.7, 8.4], [-0.7, 8.4], [-1.5, 7.6]], inner: [[[-1.5, 5.6], [0.5, 5.6], [0.5, 1.7]]],
    tiers: [{ poly: rect(-1.5, 3.8, 0.5, 5.6), h: 0.26 }], ramps: [{ x0: -1.5, z0: 2.0, x1: -0.9, z1: 3.8, axis: 'z', h0: 0, h1: 0.26 }],
    posts: [C14_MAN(1.0, 4.6)], tubes: [{ a: [0.0, 4.7], b: [-0.9, 6.3], dir: 50 }], zones: [{ surf: 'ice', poly: rect(0.5, 2.6, 1.5, 5.0) }],
    bumps: [{ x: -0.6, z: 7.55, r: 0.5, h: 0.08 }] },
  /* 10. the luge: up the climb, round the iced horseshoe on its curved boards, down the chute and into the
     finish bowl, which swirls you home. A firm putt rides the whole run in. */
  { par: 3, auto: true, sol: [[0,0.8,0]], tee: [-0.575, 0.5], cup: [1.0, 1.05], aim0: 0,
    shape: [[-1.15, 0], [1.4, 0], [2.05, 0.65], [2.05, 1.5], [1.15, 2.6], ...C14_ARC(0, 4.6, 1.15, 90, -90)], inner: [[[0, 0], [0, 4.6]]],
    tiers: [{ poly: [[-1.45, 3.8], [1.45, 3.8], ...C14_ARC(0, 4.6, 1.45, 90, -90)], h: 0.12 }],
    ramps: [{ x0: -1.15, z0: 1.6, x1: 0, z1: 3.8, axis: 'z', h0: 0, h1: 0.12 }, { x0: 0, z0: 2.8, x1: 1.15, z1: 3.8, axis: 'z', h0: 0, h1: 0.12 }],
    drains: [{ x: 1.0, z: 1.05, r: 0.95, depth: 0.22, flat: 0.12 }],
    zones: [{ surf: 'ice', poly: [[-1.15, 3.8], [0, 3.8], [0, 2.8], [1.15, 2.8], ...C14_ARC(0, 4.6, 1.15, 90, -90)] }] },
  /* 11. the long traverse: a broad green that leans hard left and turns the corner of the mountain, so the cup is out of sight from the tee. A wide swale at the corner gathers a good lay-up, and
     a crevasse beyond it, open only on the far side, a careless one */
  { par: 3, sol: [[24,0.95,0],[89,0.74,0]], tee: [-0.8, 0.5], cup: [1.4, 11.0], aim0: 12, shape: [[-1.8, 0], [1.8, 0], [1.8, 4.6], [3.8, 6.2], [3.8, 11.8], [0.8, 11.8], [0.8, 7.8], [-1.8, 6]],
    zones: [{ surf: 'water', poly: [[0.8, 9.3], [2.3, 9.5], [2.2, 9.9], [0.8, 9.9]] }], tiers: [{ poly: [[-1.8, 0], [1.8, 0], [1.8, 4.6], [3.8, 6.2], [3.8, 11.8], [0.8, 11.8], [0.8, 7.8], [-1.8, 6]], h: 0.04, sx: 0.016, sz: 0.008 }],
    bumps: [{ x: 1.6, z: 6.4, r: 1.6, h: -0.12 }, { x: 0.6, z: 3.2, r: 1.1, h: 0.12 }, { x: 2.6, z: 9.0, r: 1.2, h: 0.1 }] },
  /* 12. the slalom: off the start deck and down the steep run through a field of snowmen; the fences at the bottom funnel every ball out to the finish, and the lodge is round the corner */
  { par: 3, sol: [[36,0.925,0],[-94.68,0.13,0]], tee: [0, 0.5], cup: [-2.6, 7.5], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 1.0], [1.4, 1.5], [1.4, 3.5], [1.4, 5.4], [0.4, 6.3], [1.2, 6.3], [1.2, 8.6], [-3.2, 8.6], [-3.2, 6.8], [-1.0, 6.8], [-0.4, 6.3], [-1.4, 5.4], [-1.4, 3.5], [-1.4, 1.5], [-0.7, 1.0]],
    tiers: [{ poly: rect(-1.7, -0.3, 1.7, 1.4), h: 0.7 }], ramps: [{ x0: -1.7, z0: 1.4, x1: 1.7, z1: 6.3, axis: 'z', h0: 0.7, h1: 0 }], zones: [{ surf: 'water', poly: C14_POOL(-1.5, 8.05, 0.5, 0.35) }],
    posts: [C14_MAN(-0.99, 2.2, 0.12), C14_MAN(-0.33, 2.2, 0.12), C14_MAN(0.33, 2.2, 0.12), C14_MAN(0.99, 2.2, 0.12), C14_MAN(-0.66, 3.0, 0.12), C14_MAN(0, 3.0, 0.12), C14_MAN(0.66, 3.0, 0.12),
      C14_MAN(-0.99, 3.8, 0.12), C14_MAN(-0.33, 3.8, 0.12), C14_MAN(0.33, 3.8, 0.12), C14_MAN(0.99, 3.8, 0.12), C14_MAN(-0.66, 4.6, 0.12), C14_MAN(0, 4.6, 0.12), C14_MAN(0.66, 4.6, 0.12)] },
  /* 13. the Christmas tree: up from the trunk through three tiers of branches hung with baubles, with a snowball loose in the lowest. The bell is out on the lowest branch on the left, and it opens the way up to the star */
  { par: 4, crazy: true, sol: [[334.5,0.95,0],[117,1,0],[-5.25,0.53,0]], tee: [0, 0.5], cup: [0, 6.5], aim0: 0,
    shape: [[-0.4, 0], [0.4, 0], [0.4, 1.2], [2.0, 1.2], [0.6, 3.3], [1.6, 3.3], [0.45, 5.0], [1.2, 5.0], [0.25, 7.0], [-0.25, 7.0], [-1.2, 5.0], [-0.45, 5.0], [-1.6, 3.3], [-0.6, 3.3], [-2.0, 1.2], [-0.4, 1.2]],
    keys: [{ x: 1.4, z: 1.5, r: 0.14 }], doors: [{ line: [[-0.45, 5.0], [0.45, 5.0]], off: 0 }], movers: [{ kind: 'slide', ax: -0.45, az: 2.8, bx: 0.45, bz: 2.8, r: 0.17, period: 3.2, phase: 0, rest: 0.2, look: 'snowball' }],
    posts: [C14_BAUBLE(-1.2, 1.7), C14_BAUBLE(0, 2.1), C14_BAUBLE(-0.8, 3.7), C14_BAUBLE(0.75, 3.8), C14_BAUBLE(0, 4.35), C14_BAUBLE(0.5, 5.4), C14_BAUBLE(-0.4, 5.7), C14_BAUBLE(0, 5.95)] },
  /* 14. the ice caves: three chambers up the slope. The bell is at the end of the middle one, past the great ice block, and the door it opens is at the other end; the cave in the first wall is quick, but it
     comes out on the wrong side of the block */
  { par: 4, sol: [[163.5,0.8,0],[200.5,0.955,0]], tee: [0.5, 0.5], cup: [-0.6, 7.6], aim0: 330, shape: rect(-1.4, 0, 1.4, 8.4), inner: [[[-1.4, 2.4], [0.8, 2.4]], [[-0.75, 5.2], [1.4, 5.2]]],
    tubes: [{ a: [-0.9, 1.8], b: [-0.9, 2.9], dir: 0 }], keys: [{ x: 1.05, z: 4.7, r: 0.15 }], doors: [{ line: [[-1.4, 5.2], [-0.75, 5.2]], off: 0 }],
    movers: [{ kind: 'gate', ax: -0.4, az: 3.8, bx: 0.6, bz: 3.8, len: 0.3, ang: 90, period: 3, phase: 0, look: 'iceblock' }],
    zones: [{ surf: 'water', poly: C14_POOL(0.3, 6.8, 0.35) }, { surf: 'ice', poly: rect(-1.4, 5.2, 1.4, 8.4) }], posts: [C14_MAN(-0.2, 1.2), C14_MAN(-1.0, 6.7)] },
  /* 15. the half-pipe: the bell is up on the rim. Ride the bank with just the pace to reach it, and the gate at the bottom of the pipe is open; the seal down there likes the middle, and there is open water behind it */
  { par: 4, crazy: true, sol: [[303,1,0],[-16.42,0.42,0]], tee: [0, 0.5], cup: [-0.5, 7.8], aim0: 0, shape: [[-1.2, 0], [1.2, 0], [1.2, 2.6], [1.8, 2.6], [1.8, 4.4], [1.2, 4.4], [1.2, 8.8], [-1.2, 8.8]],
    inner: [[[1.2, 6.0], [0.4, 6.0]], [[-0.4, 6.0], [-1.2, 6.0]]],
    tiers: [{ poly: rect(-1.2, 0, 1.2, 1.4), h: 0.35 }, { poly: rect(1.2, 2.6, 1.8, 4.4), h: 0.35 }, { poly: rect(-1.2, 1.4, 1.2, 6.0), h: 0.15 }],
    ramps: [{ x0: 0.6, z0: 1.4, x1: 1.2, z1: 6.0, axis: 'x', h0: 0.15, h1: 0.35 }, { x0: -1.2, z0: 1.4, x1: -0.6, z1: 6.0, axis: 'x', h0: 0.35, h1: 0.15 }],
    keys: [{ x: 1.5, z: 3.5, r: 0.16 }], doors: [{ line: [[-0.4, 6.0], [0.4, 6.0]], off: 0 }],
    posts: [C14_MAN(-0.3, 2.8), C14_MAN(0.3, 4.0), C14_MAN(-0.1, 7.3)], movers: [{ kind: 'pop', x: 0, z: 5.3, r: 0.17, period: 3, phase: 0, look: 'seal' }],
    zones: [{ surf: 'water', poly: C14_POOL(0.4, 7.0, 0.35, 0.3) }, { surf: 'water', poly: [[-1.2, 6.7], [-0.35, 6.7], [-0.35, 7.0], [-1.2, 7.0]] }] },
  /* 16. the glacier green: three long tiers stepping down the mountain, each tilted its own way, with a crevasse across the middle one and another across the lowest: round the left end of the first and the right end of the second */
  { par: 3, sol: [[157.5,0.8,0],[339.5,0.895,0]], tee: [0, 0.5], cup: [-0.9, 11.2], shape: rect(-1.8, 0, 1.8, 12.2),
    tiers: [{ poly: rect(-1.8, 0, 1.8, 3.8), h: 0.3, sx: 0.01 }, { poly: rect(-1.8, 5.0, 1.8, 7.6), h: 0.15, sx: -0.012 }, { poly: rect(-1.8, 8.8, 1.8, 12.2), h: 0, sx: 0.012 }],
    ramps: [{ x0: -1.8, z0: 3.8, x1: 1.8, z1: 5.0, axis: 'z', h0: 0.3, h1: 0.15 }, { x0: -1.8, z0: 7.6, x1: 1.8, z1: 8.8, axis: 'z', h0: 0.15, h1: 0 }],
    zones: [{ surf: 'water', poly: [[-1.8, 5.7], [-0.9, 5.9], [0.7, 6.3], [0.75, 6.7], [-0.6, 6.45], [-1.8, 6.4]] }, { surf: 'water', poly: [[1.8, 9.2], [0.2, 9.4], [0.1, 9.75], [1.8, 9.8]] }],
    bumps: [{ x: -0.6, z: 2.0, r: 1.1, h: 0.1 }, { x: 0.1, z: 10.0, r: 1.0, h: -0.08 }], posts: [C14_MAN(-0.6, 10.2)] },
  /* 17. the listening cave: the cave knows how hard you knock. Softly it lets you out in the yard before the gate; firmly, up on the ledge, over the bell and down again; too hard, and it
     throws you back to the start */
  { par: 4, crazy: true, sol: [[0,0.5,0],[203,0.865,0]], tee: [0, 0.5], cup: [-0.8, 6.6], aim0: 0,
    floors: [rect(-0.7, 0, 0.7, 3.0), rect(-1.6, 3.4, 1.6, 7.6)],
    walls: [ring(rect(-0.7, 0, 0.7, 3.0)), ring(rect(-1.6, 3.4, 1.6, 7.6)), [[-1.6, 5.2], [-0.7, 5.2]], [[-0.1, 5.2], [0.6, 5.2], [0.6, 7.6]]],
    tiers: [{ poly: rect(0.6, 5.0, 1.6, 7.6), h: 0.3 }], ramps: [{ x0: 0.6, z0: 4.2, x1: 1.6, z1: 5.2, axis: 'z', h0: 0, h1: 0.3 }],
    movers: [{ kind: 'slide', ax: -1.0, az: 4.6, bx: 0.2, bz: 4.6, r: 0.18, period: 3.4, phase: 0, rest: 0.25, look: 'snowball' }],
    zones: [{ surf: 'water', poly: C14_POOL(0.1, 6.9, 0.35, 0.4) }], keys: [{ x: 1.1, z: 6.0, r: 0.14 }], doors: [{ line: [[-0.7, 5.2], [-0.1, 5.2]], off: 0 }],
    tubes: [{ a: [0, 2.6], b: [-0.45, 1.7], dir: 180, keep: 0, add: 1.3, outs: [{ under: 1.6, b: [-1.2, 3.8], dir: 60 }, { under: 2.3, b: [1.1, 7.2], dir: 180 }] }], posts: [C14_MAN(-0.4, 5.95, 0.14), C14_MAN(-1.1, 6.1, 0.13)] },
  /* 18. the yeti's mountain: up from terrace to terrace, each stair at the other end from the last. The yeti walks the first ledge, the bell hangs at the dead end of the second, and it opens the last
     stair to the summit */
  { par: 5, crazy: true, sol: [[30,0.95,0],[193,0.875,0],[121.5,0.8,0],[-0.5,0.47,0]], tee: [0, 0.5], cup: [0, 8.5], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.1], [2.8, 1.1], [2.2, 3.4], [1.7, 5.3], [1.2, 7.2], [0.4, 9.3], [-0.4, 9.3], [-1.2, 7.2], [-1.7, 5.3], [-2.2, 3.4], [-2.8, 1.1], [-0.6, 1.1]],
    inner: [[[2.2, 3.4], [2.0, 3.4]], [[1.1, 3.4], [-2.2, 3.4]], [[1.7, 5.3], [-0.6, 5.3]], [[-1.45, 5.3], [-1.7, 5.3]], [[1.2, 7.2], [0.42, 7.2]], [[-0.42, 7.2], [-1.2, 7.2]]],
    tiers: [{ poly: rect(-2.6, 3.4, 2.6, 5.3), h: 0.2 }, { poly: rect(-2.6, 5.3, 2.6, 7.2), h: 0.4 }, { poly: rect(-2.6, 7.2, 2.6, 9.6), h: 0.55 }],
    ramps: [{ x0: 1.1, z0: 2.6, x1: 2.0, z1: 3.4, axis: 'z', h0: 0, h1: 0.2 }, { x0: -1.45, z0: 4.5, x1: -0.6, z1: 5.3, axis: 'z', h0: 0.2, h1: 0.4 }, { x0: -0.42, z0: 6.6, x1: 0.42, z1: 7.2, axis: 'z', h0: 0.4, h1: 0.55 }],
    keys: [{ x: 1.1, z: 5.9, r: 0.14 }], doors: [{ line: [[-0.42, 7.2], [0.42, 7.2]], off: 0 }],
    movers: [{ kind: 'slide', ax: 0.9, az: 4.1, bx: -0.3, bz: 4.1, r: 0.2, period: 4, phase: 0, rest: 0.3, look: 'yeti' }],
    zones: [{ surf: 'water', poly: C14_POOL(-0.9, 2.5, 0.6, 0.4) }], posts: [C14_MAN(-0.35, 8.05, 0.12)] },
] });
