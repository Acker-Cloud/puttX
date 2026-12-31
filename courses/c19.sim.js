/* world 9, course 19: the candy factory's night shift. More intricate than course 9: split lanes,
   belts that hand the ball from deck to deck, candy-cane pipes, candy presses over drops. */
const C19_GUM = (x, z, r = 0.13, e = 1.12) => ({ x, z, r, e, look: 'gumdrop' });
const C19_BELT = (poly, ax, az, surf) => (surf ? { surf, push: [ax, az], poly } : { push: [ax, az], poly });
const C19_PIPE = (a, b, dir, keep, add) => ({ a, b, dir, keep, add, color: '#ef7d6d' });
const C19_MUD = (x0, z0, x1, z1) => ({ surf: 'mud', poly: rect(x0, z0, x1, z1) });
const C19_LOOP = (a, b, dir, loop, min, keep = 0.9) => ({ a, b, dir, loop, min, keep, add: 0.01 });
const C19_SORT = (a, b, dir, outs, keep, add) => ({ a, b, dir, outs, keep, add });
const C19_WATER = (x0, z0, x1, z1) => ({ surf: 'water', poly: rect(x0, z0, x1, z1) });
registerWorld(19, { holes: [
  /* 1: the night belts: three wide belts, and the last has no rail at its low end; aim up each belt for the gap in its far wall and let it bring you back in line */
  { par: 5, sol: [[33,1,0],[227,1,0],[313,1,0],[51.5,0.97,0]], tee: [0, 0.5], cup: [-0.6, 10.0], aim0: 25,
    floors: [rect(-1, 0, 1, 1.6), rect(-1.3, 1.59, 1.2, 3.1), rect(0.2, 3.09, 1.2, 4.4), rect(-1.2, 4.39, 1.3, 5.9), rect(-1.2, 5.89, -0.2, 7.2), rect(-1.3, 7.19, 1.2, 8.7), rect(-1.2, 8.69, 1.2, 10.8)],
    walls: [[[-1, 1.6], [-1, 0], [1, 0], [1, 1.6], [1.2, 1.6], [1.2, 4.4]], [[-1, 1.6], [-1.3, 1.6], [-1.3, 3.1], [0.36, 3.1]], [[0.96, 3.1], [1.2, 3.1]], [[0.2, 3.1], [0.2, 4.4], [-1.2, 4.4], [-1.2, 7.2]], [[-1.2, 5.9], [-0.96, 5.9]], [[-0.36, 5.9], [1.3, 5.9], [1.3, 4.4], [1.2, 4.4]], [[-0.2, 5.9], [-0.2, 7.2], [1.2, 7.2], [1.2, 10.8], [-1.2, 10.8], [-1.2, 8.7]], [[-1.3, 8.7], [0.35, 8.7]], [[0.85, 8.7], [1.2, 8.7]]],
    zones: [C19_BELT(rect(-1.3, 1.6, 1.2, 3.0), -1.0, 0), C19_BELT(rect(-1.2, 4.5, 1.3, 5.8), 1.0, 0), C19_BELT(rect(-1.3, 7.3, 1.2, 8.6), -0.9, 0), C19_MUD(0.2, 3.2, 1.2, 3.8), C19_MUD(-1.2, 6.0, -0.2, 6.6), C19_MUD(0.2, 8.8, 1.2, 9.3)],
    posts: [C19_GUM(-0.1, 9.7)] },
  /* 2: the candyfloss wheels: each spinning head pulls the ball round the end of a wall, so the right pace swings up, about, down and about again; then the plank to the cup */
  { par: 4, sol: [[-38.21,0.8,0],[200,0.95,0],[40,0.99,0]], tee: [0, 0.5], cup: [-3.7, 5.2], aim0: 0,
    floors: [rect(-2.1, 0, 0.6, 4.7), rect(-3.6, 0, -2.09, 2.6), rect(-3.08, 2.59, -2.55, 3.51), rect(-4.4, 3.5, -2.1, 5.8)],
    walls: [[[-0.65, 3.2], [-0.65, 0], [0.6, 0], [0.6, 3.0]], [[-0.65, 0], [-3.6, 0], [-3.6, 1.4]], [[-2.1, 4.7], [-2.1, 1.5]], [[-3.6, 1.4], [-3.6, 2.6], [-3.08, 2.6]], [[-2.55, 2.6], [-2.1, 2.6]], [[-2.55, 3.5], [-2.1, 3.5], [-2.1, 5.8], [-4.4, 5.8], [-4.4, 3.5], [-3.08, 3.5]]],
    wells: [{ x: -0.65, z: 3.4, r: 1.1, a: 2.3 }, { x: -2.1, z: 1.3, r: 1.1, a: 2.3 }], posts: [C19_GUM(-3.3, 4.7)] },
  /* 3: long green: the grape green: a wide slab that falls away to the left between two chocolate ponds, one from either side; hold it up on the high side past the first, then let it run across in front of the second */
  { par: 2, sol: [[321,1,0],[-74.77,0.47,0]], tee: [0, 0.5], cup: [-1.1, 11.2], aim0: 350, shape: rect(-2.2, 0, 2.2, 12.8),
    tiers: [{ poly: rect(-2.3, -0.1, 2.3, 12.9), h: 0.1, sx: -0.03 }],
    bumps: [{ x: -1.2, z: 3.0, r: 1.3, h: 0.08 }, { x: 0.9, z: 10.4, r: 1.1, h: 0.08 }],
    zones: [{ surf: 'water', poly: [[2.12, 3.6], [2.12, 6.8], [1.2, 6.9], [0.1, 6.5], [-0.5, 5.6], [-0.4, 4.6], [0.5, 3.8]] }, { surf: 'water', poly: [[-2.12, 7.6], [-1.2, 7.5], [-0.1, 7.9], [0.35, 8.7], [0.1, 9.6], [-0.8, 10.1], [-2.12, 10.2]] }, C19_WATER(-2.12, 12.1, 2.12, 12.72)] },
  /* 4: the meringue wave: ride up the great wave and curl back down the far side of the chocolate, or creep across its foot in two */
  { par: 2, sol: [[331.5,0.825,0]], tee: [-1.2, 0.6], cup: [1.2, 1.5], aim0: 0,
    shape: [[-1.8, 0], [1.8, 0], [1.8, 5.2], [1.8, 6.0], [1.8, 6.6], [-1.8, 6.6], [-1.8, 6.0], [-1.8, 5.2]],
    ramps: [{ x0: -1.9, z0: 4.0, x1: 1.9, z1: 4.6, axis: 'z', h0: 0, h1: 0.06 }, { x0: -1.9, z0: 4.6, x1: 1.9, z1: 5.2, axis: 'z', h0: 0.06, h1: 0.24 }, { x0: -1.9, z0: 5.2, x1: 1.9, z1: 6.7, axis: 'z', h0: 0.24, h1: 0.99 }],
    zones: [{ surf: 'water', poly: rect(-0.62, 0.08, 0.62, 3.9) }, { surf: 'fast', poly: rect(-1.8, 4.6, 1.8, 6.6) }],
    posts: [C19_GUM(1.2, 2.9)] },
  /* 5: the toy train: it goes round and round the cup on its wafer island; over the first plank, line up, over the second, and slip in behind the last wagon */
  { par: 5, sol: [[108,0.75,0],[157,0.5,0],[-6.71,0.63,0]], tee: [3.3, 1.5], cup: [0, 4.7], aim0: 245,
    floors: [rect(1.9, 0, 3.8, 2.2), rect(1.09, 0.45, 1.91, 0.95), rect(-1.1, 0, 1.1, 2.2), rect(-0.2, 2.19, 0.2, 3.36), [[-0.56, 3.35], [0.56, 3.35], [1.35, 4.14], [1.35, 5.26], [0.56, 6.05], [-0.56, 6.05], [-1.35, 5.26], [-1.35, 4.14]]],
    walls: [[[1.9, 0.45], [1.9, 0], [3.8, 0], [3.8, 2.2], [1.9, 2.2], [1.9, 0.95]], [[0.2, 2.2], [1.1, 2.2], [1.1, 0.95]], [[1.1, 0.45], [1.1, 0], [-1.1, 0], [-1.1, 2.2], [-0.2, 2.2]], [[1.35, 4.7], [1.35, 5.26], [0.56, 6.05], [-0.56, 6.05], [-1.35, 5.26], [-1.35, 4.7]]],
    posts: [C19_GUM(0, 1.25)],
    movers: [[0, 'wagon'], [0.6, 'wagon'], [1.2, 'wagon'], [1.8, 'wagon'], [2.4, 'engine']].map(([phase, look]) => ({ kind: 'orbit', x: 0, z: 4.7, rx: 0.68, r: 0.16, w: 1.1, phase, look })) },
  /* 6: the swiss roll: round and round the sponge to the jam in the middle, one lane of it against a belt and one with a chocolate leak; the hole in the jam drops you beside a pudding bowl with the cup in the bottom */
  { par: 6, sol: [[269,0.98,0],[73,0.875,0],[70,0.875,0],[30,0.625,0],[-0.5,0.72,0]], tee: [1.4, 0.4], cup: [3.4, 0.35], aim0: 270,
    floors: [[[-1.4, 0], [1.8, 0], [1.8, 3.2], [1.4, 3.6], [-1.4, 3.6], [-1.8, 3.2], [-1.8, 0.4]], rect(2.6, 2.4, 4.8, 3.9), rect(3.92, 1.69, 4.27, 2.41), rect(2.4, -0.7, 4.8, 1.7)],
    walls: [ring([[-1.4, 0], [1.8, 0], [1.8, 3.2], [1.4, 3.6], [-1.4, 3.6], [-1.8, 3.2], [-1.8, 0.4]]), [[3.92, 2.4], [2.6, 2.4], [2.6, 3.9], [4.8, 3.9], [4.8, 2.4], [4.27, 2.4]], [[3.92, 1.7], [2.4, 1.7], [2.4, -0.7], [4.8, -0.7], [4.8, 1.7], [4.27, 1.7]],
      [[1.8, 0.8], [-1.0, 0.8], [-1.0, 2.8], [1.0, 2.8], [1.0, 1.6], [-0.2, 1.6]], [[-1.0, 1.2], [-0.6, 0.8]], [[-1.0, 2.4], [-0.6, 2.8]], [[1.8, 1.2], [1.4, 0.8]]],
    zones: [C19_BELT(rect(-1.8, 0.8, -1.0, 2.4), 0, -1.45), C19_WATER(-0.35, 0.85, 0.85, 1.25)],
    drains: [{ x: 3.4, z: 0.35, r: 0.85, depth: 0.12 }], 
    tubes: [C19_PIPE([0.6, 2.2], [2.95, 3.5], 90, 0.2, 0.7)] },
  /* 7: the green wave: three presses that work one after the other, so a ball at the right pace, set off at the right moment, finds every one of them open; then two planks */
  { par: 5, sol: [[6,0.825,2],[310,0.25,0],[0,0.45,0],[98.5,0.7,0]], tee: [0, 0.5], cup: [2.9, 8.0], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 6.6), rect(0.14, 6.59, 0.5, 7.61), rect(-1, 7.6, 0.9, 9.6), rect(0.89, 8.9, 1.91, 9.28), rect(1.9, 7.3, 3.7, 9.8)],
    walls: [[[0.14, 6.6], [-0.8, 6.6], [-0.8, 0], [0.8, 0], [0.8, 6.6], [0.5, 6.6]], [[0.14, 7.6], [-1, 7.6], [-1, 9.6], [0.9, 9.6], [0.9, 9.28]], [[0.9, 8.9], [0.9, 7.6], [0.5, 7.6]], [[1.9, 8.9], [1.9, 7.3], [3.7, 7.3], [3.7, 9.8], [1.9, 9.8], [1.9, 9.28]]],
    zones: [C19_MUD(-0.8, 5.6, 0.8, 6.3)],
    movers: [[2.0, 0], [3.5, -1.8], [5.0, -3.6]].map(([z, phase]) => ({ kind: 'gate', ax: -0.34, az: z, bx: 0.34, bz: z, len: 0.3, ang: 90, period: 2.6, phase, look: 'press' })),
    posts: [C19_GUM(0.15, 8.4), C19_GUM(2.5, 8.6)] },
  /* 8: the treadmill: beat the belt to the switch at the top, let the belt carry you back down, and the door it opened is beside the tee, with two planks behind it */
  { par: 7, sol: [[18.5,0.72,0],[128.5,0.875,0],[12.5,0.995,0],[352.5,0.97,0]], tee: [0, 0.6], cup: [1.4, 7.6], aim0: 0,
    floors: [rect(-0.55, 0, 0.55, 5.4), rect(0.54, 0, 1.9, 1.4), rect(1.15, 1.39, 1.61, 2.41), rect(0.9, 2.4, 2.7, 5.2), rect(2.04, 5.19, 2.52, 6.21), rect(0.9, 6.2, 2.8, 8.2)],
    walls: [[[0.55, 0.25], [0.55, 0], [-0.55, 0], [-0.55, 5.4], [0.55, 5.4], [0.55, 0.95]], [[0.55, 0], [1.9, 0], [1.9, 1.4], [1.61, 1.4]], [[1.15, 1.4], [0.55, 1.4]], [[1.61, 2.4], [2.7, 2.4], [2.7, 5.2], [2.52, 5.2]], [[2.04, 5.2], [0.9, 5.2], [0.9, 2.4], [1.15, 2.4]], [[2.04, 6.2], [0.9, 6.2], [0.9, 8.2], [2.8, 8.2], [2.8, 6.2], [2.52, 6.2]]],
    zones: [C19_BELT(rect(-0.55, 1.5, 0.55, 3.6), 0, -1.4), C19_MUD(-0.55, 4.7, 0.55, 5.4)],
    keys: [{ x: 0, z: 4.3, r: 0.13 }], doors: [{ line: [[0.55, 0.25], [0.55, 0.95]], off: 0 }],
    posts: [C19_GUM(1.5, 3.8), C19_GUM(2.3, 3.7), C19_GUM(1.9, 7.2)] },
  /* 9: the candy mixer: a belt chute up the ramp, a belt round the deck into the pipe bowl, the pipe spins the ball
     round the first mixer drain, its plughole pipe spins it round the second, into the cup */
  { par: 3, auto: true, sol: [[0, 0.6, 0]], tee: [0, 0.5], cup: [-0.1, 7.9], aim0: 0,
    floors: [[[-0.4, 0], [0.4, 0], [0.4, 3.6], [3.4, 3.6], [3.4, 4.4], [-0.4, 4.4]], rect(-1.6, 5.4, 4.2, 10.4)],
    walls: [ring([[-0.4, 0], [0.4, 0], [0.4, 3.6], [3.4, 3.6], [3.4, 4.4], [-0.4, 4.4]]), ring(rect(-1.6, 5.4, 4.2, 10.4))],
    ramps: [{ x0: -0.4, z0: 1, x1: 0.4, z1: 3, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.4, 3, 3.4, 4.4), h: 0.3 }],
    zones: [C19_BELT(rect(-0.4, 0.8, 0.4, 3.6), 0, 2.4), C19_BELT(rect(-0.4, 3.6, 2.4, 4.4), 1.6, 0)],
    bumps: [{ x: 2.9, z: 4.0, r: 0.35, h: -0.08 }],
    drains: [{ x: 2.7, z: 7.9, r: 1.2, depth: 0.3, flat: 0.13 }, { x: -0.1, z: 7.9, r: 1.2, depth: 0.3 }],
    tubes: [C19_PIPE([2.9, 4.0], [3.95, 8.9], 270, 0, 1.2), C19_PIPE([2.7, 7.9], [-1.35, 6.9], 90, 0, 1.2)] },
  /* 10: the nougat labyrinth: a tilted hard-candy board full of holes that drop you back at the start; snake between them to the cup */
  { par: 2, crazy: true, sol: [[166.5,0.93,0]], tee: [0, 0.5], cup: [0, 6.7], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 1.6], [1.2, 1.6], [1.2, 7.5], [-1.2, 7.5], [-1.2, 1.6], [-0.8, 1.6]],
    ramps: [{ x0: -1.2, z0: 1.6, x1: 1.2, z1: 2.4, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.3, 2.4, 1.3, 7.6), h: 0.25, sx: 0.03 }, { poly: rect(-0.28, 6.42, 0.28, 6.98), h: 0.25 }],
    zones: [{ surf: 'fast', poly: rect(-1.2, 2.4, 1.2, 7.5) }],
    posts: [C19_GUM(0.36, 4.75), C19_GUM(-0.35, 5.25)],
    tubes: [[0.1, 3.1], [-0.6, 3.6], [0.75, 3.8], [0.1, 4.3], [-0.95, 4.8], [0.8, 4.9], [0.05, 5.5], [-0.55, 6.0], [0.6, 6.1], [0.05, 7.25]].map((a, i) => ({ a, b: [i % 2 ? 0.45 : -0.45, 1.2], dir: 180, keep: 0, add: 0.4 })) },
  /* 11: skee-ball: off the wafer ramp, over the gutter, onto the tilted deck; the caramel ring holds a ball by the cup, the gutter rolls the rest back to you */
  { par: 2, crazy: true, sol: [[2.5,0.94,0]], tee: [0, 0.5], cup: [0.35, 5.0], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 3.4], [1.3, 3.4], [1.3, 6.2], [-1.3, 6.2], [-1.3, 3.4], [-0.8, 3.4]],
    ramps: [{ x0: -0.8, z0: 2.4, x1: 0.8, z1: 3.4, axis: 'z', h0: 0, h1: 0.22 }],
    tiers: [{ poly: rect(-1.3, 3.9, 1.3, 6.2), h: -0.059, sz: 0.045 }, { poly: rect(0.03, 4.68, 0.67, 5.32), h: 0.166 }],
    zones: [C19_MUD(-1.22, 5.85, 1.22, 6.12), C19_BELT(rect(-1.3, 3.4, 1.1, 3.65), 1.5, 0.8), C19_BELT(rect(-1.3, 3.65, 1.1, 3.9), 1.5, -0.8), C19_BELT(rect(1.1, 3.4, 1.3, 3.9), -1.5, 0), C19_MUD(-0.09, 4.56, 0.79, 4.68), C19_MUD(-0.09, 5.32, 0.79, 5.44), C19_MUD(-0.09, 4.68, 0.03, 5.32), C19_MUD(0.67, 4.68, 0.79, 5.32)],
    tubes: [{ a: [1.1, 3.65], b: [0.5, 1.2], dir: 180, keep: 0, add: 0.5 }] },
  /* 12: long green: off the high tier and down the broad step, to a green with chocolate on three sides: it is all touch, for whatever you give it on top it doubles on the way down */
  { par: 3, sol: [[37,0.625,0]], tee: [0, 0.5], cup: [1.0, 9.7], shape: rect(-2.3, 0, 2.3, 12),
    tiers: [{ poly: rect(-2.4, -0.1, 2.4, 4.8), h: 0.36, sx: -0.012 }, { poly: rect(-2.4, 6.4, 2.4, 12.1), h: 0.06, sx: 0.024 }],
    ramps: [{ x0: -2.4, z0: 4.8, x1: 2.4, z1: 6.4, axis: 'z', h0: 0.36, h1: 0.06 }],
    bumps: [{ x: 0.2, z: 8.0, r: 1.2, h: 0.1 }, { x: 1.2, z: 2.8, r: 1.3, h: -0.08 }],
    zones: [C19_WATER(-2.22, 11.1, 2.22, 11.92), C19_WATER(-2.22, 7.0, -1.2, 11.1), C19_WATER(2.05, 7.0, 2.22, 11.1)] },
  /* 13: the candy-cane slalom: three canes swing across the run-up and there is no time to be polite, for the loop at the end only takes a ball at full tilt; or thread the taffy lane beside it */
  { par: 6, crazy: true, sol: [[-1.5,0.575,0],[320,0.75,0],[98.5,0.7,0],[51.12,0.11,0]], tee: [0, 0.5], cup: [3.4, 8.7], aim0: 0,
    floors: [rect(-0.7, 0, 1.9, 9.4), rect(1.89, 7.9, 2.71, 8.26), rect(2.7, 7.2, 4.4, 9.6)],
    walls: [[[-0.7, 9.4], [-0.7, 0], [1.9, 0], [1.9, 7.9]], [[1.9, 8.26], [1.9, 9.4]], [[0.7, 1.2], [0.7, 5.7], [0.47, 5.7], [0.47, 6.5]], [[-0.7, 5.7], [-0.2, 5.7], [-0.2, 6.5]], [[2.7, 7.9], [2.7, 7.2], [4.4, 7.2], [4.4, 9.6], [2.7, 9.6], [2.7, 8.26]], [[0.7, 3.4], [1.25, 3.4]], [[1.35, 5.0], [1.9, 5.0]]],
    ramps: [{ x0: -0.8, z0: 6.6, x1: 2.0, z1: 7.4, axis: 'z', h0: 0, h1: 0.28 }], tiers: [{ poly: rect(-0.8, 7.4, 4.5, 9.7), h: 0.28 }, { poly: rect(2.6, 7.1, 4.5, 7.5), h: 0.28 }],
    zones: [C19_MUD(0.7, 1.4, 1.9, 2.2), C19_MUD(0.7, 5.6, 1.9, 6.0)],
    posts: [C19_GUM(0.28, 5.72, 0.1), C19_GUM(3.4, 8.0)],
    movers: [[0.5, 1.9, 270, 0], [-0.5, 3.1, 90, 1.5], [0.5, 4.3, 270, 3]].map(([x, z, ang, phase]) => ({ kind: 'swing', x, z, len: 0.5, ang, amp: 60, period: 2.6, phase, look: 'cane' })),
    tubes: [C19_LOOP([0, 6.05], [0.27, 6.1], 0, 0.5, 2.8)] },
  /* 14: the canal: a towpath one ball wide along the chocolate to each basin, and in every basin a switch that opens the next lock gate */
  { par: 6, sol: [[174,0.875,0],[73,0.875,0],[0,0.625,0],[128.5,1,0]], tee: [0.3, 0.5], cup: [0.7, 11.3], aim0: 8, shape: rect(-1.2, 0, 1.2, 12.2),
    inner: [[[-1.2, 4.0], [0.4, 4.0]], [[0.96, 4.0], [1.2, 4.0]], [[-0.9, 6.2], [-1.2, 6.2]], [[-0.4, 6.2], [1.2, 6.2]], [[-1.2, 8.4], [-0.96, 8.4]], [[-0.4, 8.4], [1.2, 8.4]], [[-1.2, 10.4], [0.3, 10.4]], [[0.85, 10.4], [1.2, 10.4]]],
    zones: [C19_WATER(-1.12, 1.7, 0.5, 3.92), C19_WATER(0.92, 1.7, 1.12, 3.92), C19_WATER(-1.12, 6.28, -0.88, 8.32), C19_WATER(-0.5, 6.28, 1.12, 8.32), C19_MUD(-1.2, 5.3, 0.2, 6.1), C19_MUD(-1.2, 8.5, -0.2, 8.9)],
    keys: [{ x: 0.75, z: 5.6, r: 0.13 }, { x: -0.7, z: 9.9, r: 0.13 }],
    doors: [{ line: [[-0.9, 6.2], [-0.4, 6.2]], off: 0 }, { line: [[0.3, 10.4], [0.85, 10.4]], off: 1 }],
    posts: [C19_GUM(0, 4.9), C19_GUM(0.2, 9.4)] },
  /* 15: long green: the great crown: a dome fills the fairway and sheds the ball to the chocolate on either side, with more behind the cup; go gently over the very top of it, or creep along the foot */
  { par: 3, sol: [[2.04,0.55,0],[4.36,0.45,0]], tee: [0, 0.5], cup: [0.6, 10.2], shape: [[-1.4, 0], [1.4, 0], [2.4, 4], [2.4, 12.6], [-2.4, 12.6], [-2.4, 4]],
    tiers: [{ poly: [[-1.5, -0.1], [1.5, -0.1], [2.5, 4], [2.5, 12.7], [-2.5, 12.7], [-2.5, 4]], h: 0.1, sx: 0.008 }],
    bumps: [{ x: 0, z: 6.4, r: 1.7, h: 0.24 }, { x: 1.2, z: 9.2, r: 0.7, h: 0.05 }],
    zones: [C19_WATER(-2.32, 4.6, -1.75, 12.52), C19_WATER(1.75, 4.6, 2.32, 12.52), C19_WATER(-1.75, 11.2, 1.75, 12.52)] },
  /* 16: the liquorice lace: a black ribbon from wafer to wafer with nothing at the edges; every leg is a straight one, and every wafer has a rail on one side only */
  { par: 6, crazy: true, sol: [[3,0.625,0],[90,0.5,0],[-1.5,0.575,0],[-88.72,0.62,0]], tee: [0, 0.4], cup: [-0.3, 7.0], aim0: 0,
    floors: [rect(-0.5, 0, 0.5, 1.2), rect(-0.21, 1.19, 0.21, 3.0), rect(-0.6, 2.99, 0.7, 4.3), rect(0.69, 3.48, 2.6, 3.88), rect(2.59, 3.0, 3.8, 4.3), rect(3.0, 4.29, 3.36, 6.2), rect(2.6, 6.19, 3.8, 7.5), rect(0.8, 6.58, 2.61, 6.98), rect(-1.2, 5.8, 0.81, 7.9)],
    walls: [[[0.21, 1.2], [0.5, 1.2], [0.5, 0], [-0.5, 0], [-0.5, 1.2], [-0.21, 1.2]], [[-0.6, 3.0], [-0.6, 4.3], [0.7, 4.3]], [[2.6, 3.0], [3.8, 3.0], [3.8, 4.3]], [[3.8, 6.2], [3.8, 7.5], [2.6, 7.5]], [[0.8, 6.98], [0.8, 7.9], [-1.2, 7.9], [-1.2, 5.8]]],
    zones: [C19_MUD(-0.3, 3.4, 0.4, 4.0), C19_MUD(3.0, 3.3, 3.5, 4.0), C19_MUD(2.9, 6.5, 3.5, 7.2)] },
  /* 17: the wedding cake: a ramp a side winds up and up round it to the cup on the icing at the top; step off the edge and you start again from the plate */
  { par: 6, crazy: true, sol: [[60,0.925,0],[30,0.675,0],[89,0.905,0],[173,0.375,0],[170,0.48,0]], tee: [0.3, 0.5], cup: [0, 3.3], aim0: 50, shape: rect(-2.9, 0, 2.9, 6.6),
    inner: [[[2.0, 4.5], [2.0, 5.7], [1.15, 5.7]], [[-1.6, 5.7], [-2.0, 5.7], [-2.0, 4.9]], [[-2.0, 3.0], [-2.0, 1.7], [-0.9, 1.7]], [[1.15, 3.7], [1.15, 4.85], [-1.15, 4.85], [-1.15, 3.7]]],
    ramps: [{ x0: 1.15, z0: 2.9, x1: 2.0, z1: 4.5, axis: 'z', h0: 0, h1: 0.14 }, { x0: -0.35, z0: 4.85, x1: 1.15, z1: 5.7, axis: 'x', h0: 0.28, h1: 0.14 }, { x0: -2.0, z0: 3.25, x1: -1.15, z1: 4.85, axis: 'z', h0: 0.42, h1: 0.28 }],
    tiers: [{ poly: rect(1.15, 4.49, 2.0, 5.7), h: 0.14 }, { poly: rect(-2.0, 4.84, -0.34, 5.7), h: 0.28 }, { poly: rect(-2.0, 1.7, 1.15, 3.26), h: 0.42 }, { poly: rect(-1.16, 1.7, 1.15, 4.86), h: 0.42 }],
    zones: [{ surf: 'fast', poly: rect(-1.1, 1.75, 1.1, 4.8) }], posts: [C19_GUM(0.85, 4.55), C19_GUM(-0.85, 4.55), C19_GUM(-0.5, 2.9)] },
  /* 18: the gumball machine: the sorter's three pipes feed three belts. The slow one sets you down safe and far, the firm one rolls over the switch for the bridge, the fast one fires you over the gap; then past the mixer to the last switch, its door and the plank */
  { par: 7, crazy: true, sol: [[1,0.855,0],[50,0.375,0],[260,0.95,0],[260,0.595,0]], tee: [0, 0.5], cup: [-1.8, 6.8], aim0: 0,
    floors: [rect(-0.45, 0, 0.45, 3.6), rect(1.1, 0, 4.1, 4.6), rect(1.1, 5.3, 4.1, 7.8), rect(-0.3, 6.94, 1.11, 7.35), rect(-2.6, 6.0, -0.29, 8.6)],
    walls: [ring(rect(-0.45, 0, 0.45, 3.6)), [[1.36, 4.6], [1.1, 4.6], [1.1, 0], [4.1, 0], [4.1, 4.6]], [[1.86, 4.6], [3.1, 4.6], [3.1, 0]], [[2.1, 0], [2.1, 2.9]], [[1.36, 5.3], [1.1, 5.3], [1.1, 6.9]], [[1.86, 5.3], [3.1, 5.3]], [[4.1, 5.3], [4.1, 7.8], [1.1, 7.8], [1.1, 7.4]], [[-0.3, 6.94], [-0.3, 6.0], [-2.6, 6.0], [-2.6, 8.6], [-0.3, 8.6], [-0.3, 7.35]]],
    zones: [C19_BELT(rect(1.1, 0.9, 2.1, 2.4), 0, 0.9), C19_BELT(rect(2.1, 0.9, 3.1, 2.4), 0, 1.7), C19_BELT(rect(3.1, 0.9, 4.1, 2.4), 0, 2.8), C19_MUD(1.1, 2.5, 2.1, 2.9), C19_MUD(2.1, 3.1, 3.1, 3.7), C19_MUD(3.1, 5.3, 4.1, 6.1), C19_MUD(3.1, 3.0, 4.1, 3.8), C19_MUD(-1.4, 6.0, -1.1, 7.6)],
    bumps: [{ x: 2.5, z: 6.5, r: 0.4, h: 0.07 }],
    keys: [{ x: 2.6, z: 2.7, r: 0.13 }, { x: 2.8, z: 5.6, r: 0.13 }], bridges: [{ poly: rect(1.36, 4.59, 1.86, 5.31), on: 0 }], doors: [{ line: [[1.1, 6.9], [1.1, 7.4]], off: 1 }],
    kicks: [{ x: 3.86, z: 4.1, r: 0.18, up: 3.4, v: 3.7, dir: 0 }],
    movers: [{ kind: 'spin', x: 2.5, z: 6.5, len: 0.75, blades: 2, w: 1.6, phase: 0, look: 'lollipop' }],
    tubes: [C19_SORT([0, 3.1], [3.6, 0.5], 0, [{ under: 1.5, b: [1.6, 0.5], dir: 0 }, { under: 3.1, b: [2.6, 0.5], dir: 0 }], 0.5)] },
] });
