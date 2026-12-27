/* world 10, course 30: the sky kingdom under the aurora, the grand finale of the whole game.
   Floating islands at layered heights, rainbow bridges, chained teleport tubes, switchback ramps
   and gates guarding the jumps, building to the sky throne. */
/* a tier poly padded past its island's edge, so walls on that edge stand on the island's height both sides */
const C30_PAD = (x0, z0, x1, z1) => rect(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1);
registerWorld(30, { holes: [
  /* 1. aurora green (long green): a 9 m opener that falls right to left and climbs gently to the
     back, with a swale on the left and a low hump on the right; read it and roll it */
  { par: 2, sol: [[6.5,0.91,0]], tee: [0, 0.6], cup: [0.9, 8.0],
    shape: [[-0.9, 0], [0.9, 0], [1.6, 2], [2.2, 5], [2.2, 8], [1.4, 9.6], [-0.4, 9.8], [-1.6, 8.4], [-1.8, 5], [-1.4, 2]],
    tiers: [{ poly: rect(-3, -1, 3, 11), h: 0, sx: -0.02, sz: 0.012 }],
    bumps: [{ x: -0.6, z: 5, r: 1.4, h: -0.08 }, { x: 1.2, z: 3.5, r: 1.2, h: 0.08 }] },
  /* 2. tube hop: a bare rainbow or the tube to the windmill isle, then drop off its lip onto the green */
  { par: 3, sol: [[4,0.74,0]], tee: [0, 0.6], cup: [0.5, 7.6],
    floors: [rect(-0.8, 0, 0.8, 2), rect(-0.25, 2, 0.25, 4.2), rect(-1.2, 4.2, 1.2, 6), rect(-1.4, 6, 1.4, 8.4)],
    walls: [[[-0.25, 2], [-0.8, 2], [-0.8, 0], [0.8, 0], [0.8, 2], [0.25, 2]], [[-1.2, 4.2], [-1.2, 6], [-1.4, 6], [-1.4, 8.4], [1.4, 8.4], [1.4, 6], [1.2, 6], [1.2, 4.2]]],
    tiers: [{ poly: C30_PAD(-0.8, 0, 0.8, 2), h: 0.3 }, { poly: rect(-0.25, 2, 0.25, 4.2), h: 0.3 }, { poly: rect(-1.3, 4.1, 1.3, 6), h: 0.3 }],
    zones: [{ surf: 'fast', poly: rect(-0.25, 2, 0.25, 4.2) }],
    bumps: [{ x: 0.5, z: 7.6, r: 0.3, h: -0.05 }],
    movers: [{ kind: 'spin', x: 0, z: 5.1, len: 0.35, w: 1.7, phase: 0, blades: 2, look: 'windmill' }],
    tubes: [{ a: [0.5, 1.4], b: [0.8, 4.6], dir: 0 }] },
  /* 3. rainbow bend: a walled rainbow rail turns hard left; bank it round onto the green past the sliding cloud */
  { par: 3, sol: [[4,1,0],[44,0.72,0]], tee: [0, 0.6], cup: [4.0, 4.4], aim0: 20,
    floors: [rect(-0.6, 0, 0.6, 1.6), [[-0.3, 1.6], [0.3, 1.6], [0.3, 3.4], [2.4, 3.4], [2.4, 4.0], [-0.3, 4.0]], rect(2.4, 2.4, 4.6, 5.0)],
    walls: [[[-0.3, 1.6], [-0.6, 1.6], [-0.6, 0], [0.6, 0], [0.6, 1.6], [0.3, 1.6]], [[-0.3, 1.6], [-0.3, 4.0], [2.4, 4.0]], [[0.3, 1.6], [0.3, 3.4], [2.4, 3.4]],
      [[2.4, 3.4], [2.4, 2.4], [4.6, 2.4], [4.6, 5.0], [2.4, 5.0], [2.4, 4.0]]],
    zones: [{ surf: 'fast', poly: [[-0.3, 1.6], [0.3, 1.6], [0.3, 3.4], [2.4, 3.4], [2.4, 4.0], [-0.3, 4.0]] }],
    bumps: [{ x: 3.3, z: 3.2, r: 0.4, h: 0.1 }, { x: 4.0, z: 4.4, r: 0.3, h: -0.05 }],
    movers: [{ kind: 'slide', ax: 3.3, az: 2.75, bx: 3.3, bz: 4.65, r: 0.12, period: 2.4, look: 'cloud' }] },
  /* 4. gate jump: a golden gate guards the kicker off the high tee; land on the isle and climb the windy bridge */
  { par: 3, sol: [[46,0.92,0],[0,0.76,0]], tee: [0, 0.6], cup: [0.5, 8.0],
    floors: [rect(-0.8, 0, 0.8, 2.6), rect(-1.2, 3.5, 1.2, 5.5), rect(-0.3, 5.5, 0.3, 6.8), rect(-1.2, 6.8, 1.2, 8.8)],
    walls: [[[-0.8, 2.6], [-0.8, 0], [0.8, 0], [0.8, 2.6]], [[-0.8, 2.6], [-0.4, 2.6]], [[0.4, 2.6], [0.8, 2.6]], [[-1.2, 3.5], [-1.2, 5.5], [-0.3, 5.5]], [[1.2, 3.5], [1.2, 5.5], [0.3, 5.5]],
      [[-1.2, 7.8], [-1.2, 8.8], [1.2, 8.8], [1.2, 7.8]]],
    tiers: [{ poly: C30_PAD(-0.8, 0, 0.8, 2.6), h: 0.35 }, { poly: rect(-1.3, 3.5, 1.3, 5.5), h: 0.1 }, { poly: C30_PAD(-1.2, 6.8, 1.2, 8.8), h: 0.3 }],
    ramps: [{ x0: -0.4, z0: 2.1, x1: 0.4, z1: 2.6, axis: 'z', h0: 0.35, h1: 0.47 }, { x0: -0.3, z0: 5.5, x1: 0.3, z1: 6.8, axis: 'z', h0: 0.1, h1: 0.3 }],
    zones: [{ push: [0.9, 0], poly: rect(-0.3, 5.8, 0.3, 6.5) }],
    bumps: [{ x: -0.4, z: 4.5, r: 0.35, h: 0.08 }],
    movers: [{ kind: 'gate', ax: -0.35, az: 1.8, bx: 0.35, bz: 1.8, len: 0.25, ang: 90, period: 2.2, look: 'gate' }] },
  /* 5. northern lights (long green): a 13 m three-tier green; up the front bank onto the long
     plateau, then down the back step to the cup shelf, all of it leaning left */
  { par: 3, sol: [[6,0.92,0]], tee: [0, 0.6], cup: [-0.6, 12.0],
    shape: [[-1, 0], [1, 0], [1.8, 2.5], [2.2, 6], [2.4, 9.5], [1.8, 12.4], [0.2, 13.4], [-1.6, 13], [-2.4, 10.5], [-2.2, 6.5], [-1.8, 2.5]],
    tiers: [{ poly: rect(-3, -1, 3, 3.5), h: 0, sx: 0.015 }, { poly: rect(-3, 3.5, 3, 5), h: -0.21, sx: 0.015, sz: 0.06 }, { poly: rect(-3, 5, 3, 9), h: 0.09, sx: 0.015 },
      { poly: rect(-3, 9, 3, 10), h: 0.54, sx: 0.015, sz: -0.05 }, { poly: rect(-3, 10, 3, 14), h: 0.04, sx: 0.015 }],
    bumps: [{ x: 1.2, z: 7, r: 1.2, h: 0.1 }, { x: -1, z: 6.5, r: 1, h: -0.06 }] },
  /* 6. (auto) aurora drop: up the rainbow into the gold tube, shot along the high sky rail and off
     its end, down into the first whirlwind; its eye swallows the ball into the blue tube, which
     slings it round and round the big aurora whirlwind and down into the cup */
  { par: 4, auto: true, sol: [[0, 0.8, 0]], tee: [0, 0.5], cup: [3.0, 6.0], aim0: 0,
    floors: [rect(-0.3, 0, 0.3, 4.0), rect(1.2, 0.7, 4.2, 1.3), C10_PEN(5.6, 1.2, 1.15), C10_PEN(3.0, 6.0, 1.64)],
    walls: [ring(rect(-0.3, 0, 0.3, 4.0)), [[4.15, 0.7], [1.2, 0.7], [1.2, 1.3], [4.15, 1.3]], ring(C10_PEN(5.6, 1.2, 1.15)), ring(C10_PEN(3.0, 6.0, 1.64))],
    tiers: [{ poly: C30_PAD(-0.3, 3.4, 0.3, 4.0), h: 0.3 }, { poly: [[1.1, 0.6], [4.2, 0.6], [4.2, 1.4], [1.1, 1.4]], h: 0.9 }, { poly: C10_PEN(5.6, 1.2, 1.25), h: 0.2 },
      { poly: C10_PEN(3.0, 6.0, 1.74), h: 0.1 }],
    ramps: [{ x0: -0.4, z0: 1.4, x1: 0.4, z1: 3.4, axis: 'z', h0: 0, h1: 0.3 }],
    zones: [{ surf: 'fast', poly: rect(-0.3, 1.4, 0.3, 3.4) }, { surf: 'fast', poly: rect(1.2, 0.7, 4.2, 1.3) }],
    drains: [{ x: 5.6, z: 1.2, r: 1.1, depth: 0.3, flat: 0.14 }, { x: 3.0, z: 6.0, r: 1.5, depth: 0.35 }],
    tubes: [{ a: [0, 3.7], b: [1.5, 1.0], dir: 90, keep: 0, add: 2.2, color: '#ffd66e' },
      { a: [5.6, 1.2], b: [4.43, 6.0], dir: 240, keep: 0, add: 2.4, color: '#6fc0df' }] },
  /* 7. plinko falls: off the high deck and down the tilted board through the cloud pegs to one of
     three slots; the cup waits below the left one, so pick the side you drop in from */
  { crazy: true, par: 3, sol: [[10,1,0]], tee: [0, 0.6], cup: [-0.45, 8.1], aim0: 0,
    shape: [[-1.4, 0], [1.4, 0], [1.4, 2.0], [1.4, 3.8], [1.4, 5.6], [1.4, 8.3], [0.7, 9.0], [-0.7, 9.0], [-1.4, 8.3], [-1.4, 5.6], [-1.4, 3.8], [-1.4, 2.0]],
    bumps: [{ x: -0.45, z: 8.1, r: 0.5, h: 0.08 }, { x: -0.45, z: 8.1, r: 0.24, h: -0.05 }],
    inner: [[[-0.47, 4.9], [-0.47, 5.9]], [[0.47, 4.9], [0.47, 5.9]]],
    tiers: [{ poly: rect(-1.5, -0.1, 1.5, 2.0), h: 0.54 }, { poly: rect(-1.5, 2.0, 1.5, 5.6), h: 0.84, sz: -0.15 }],
    posts: [{ x: -0.9, z: 2.9, r: 0.09, e: 0.9, look: 'cloud' }, { x: -0.3, z: 2.9, r: 0.09, e: 0.9, look: 'cloud' }, { x: 0.3, z: 2.9, r: 0.09, e: 0.9, look: 'cloud' }, { x: 0.9, z: 2.9, r: 0.09, e: 0.9, look: 'cloud' },
      { x: -0.6, z: 3.6, r: 0.09, e: 0.9, look: 'cloud' }, { x: 0.6, z: 3.6, r: 0.09, e: 0.9, look: 'cloud' },
      { x: -0.9, z: 4.3, r: 0.09, e: 0.9, look: 'cloud' }, { x: -0.3, z: 4.3, r: 0.09, e: 0.9, look: 'cloud' }, { x: 0.3, z: 4.3, r: 0.09, e: 0.9, look: 'cloud' }, { x: 0.9, z: 4.3, r: 0.09, e: 0.9, look: 'cloud' }] },
  /* 8. chained tubes: the bare rainbow down to the green, or the gold tube to the perch whose blue tube chains on to the high isle */
  { par: 3, crazy: true, sol: [[180,0.94,0],[37.5,0.5,0]], tee: [0, 0.5], cup: [1.0, 7.0],
    floors: [rect(-0.8, 0, 0.8, 1.6), rect(-0.2, 1.6, 0.2, 5.6), rect(1.4, 1.0, 2.4, 2.4), rect(1.4, 3.4, 2.6, 5.0), rect(1.6, 5.0, 2.2, 5.6), rect(-1.2, 5.6, 2.4, 7.8)],
    walls: [[[-0.2, 1.6], [-0.8, 1.6], [-0.8, 0], [0.8, 0], [0.8, 1.6], [0.2, 1.6]], ring(rect(1.4, 1.0, 2.4, 2.4)), [[1.6, 5.0], [1.4, 5.0], [1.4, 3.4], [2.6, 3.4], [2.6, 5.0], [2.2, 5.0]],
      [[-1.2, 5.6], [-1.2, 7.8], [2.4, 7.8], [2.4, 5.6], [2.2, 5.6]]],
    tiers: [{ poly: C30_PAD(-0.8, 0, 0.8, 1.6), h: 0.5 }, { poly: rect(-0.2, 1.6, 0.2, 4.6), h: 0.5 }, { poly: C30_PAD(1.4, 1.0, 2.4, 2.4), h: 0.8 }, { poly: C30_PAD(1.4, 3.4, 2.6, 5.0), h: 0.6 },
      { poly: rect(-1.3, 5.6, 2.5, 7.9), h: 0.2 }],
    ramps: [{ x0: -0.2, z0: 4.6, x1: 0.2, z1: 5.6, axis: 'z', h0: 0.5, h1: 0.2 }, { x0: 1.6, z0: 5.0, x1: 2.2, z1: 5.6, axis: 'z', h0: 0.6, h1: 0.2 }],
    zones: [{ surf: 'fast', poly: rect(-0.2, 1.6, 0.2, 5.6) }],
    bumps: [{ x: 1.0, z: 7.0, r: 0.5, h: 0.12 }, { x: 1.0, z: 7.0, r: 0.22, h: -0.05 }],
    tubes: [{ a: [0.5, 1.15], b: [1.9, 1.35], dir: 0, keep: 0, add: 1.0, color: '#ffd66e' }, { a: [1.9, 2.05], b: [2.0, 3.8], dir: 0, color: '#6fc0df' }] },
  /* 9. floating stairs: three ramp bridges climb past a hump and a golden gate */
  { par: 3, sol: [[0,0.88,0.5],[0,0.72,0]], tee: [0, 0.6], cup: [-0.4, 10.3],
    floors: [rect(-0.8, 0, 0.8, 2), rect(-0.3, 2, 0.3, 3), rect(-1.4, 3, 1.4, 5), rect(-0.3, 5, 0.3, 6), rect(-1.4, 6, 1.4, 8), rect(-0.3, 8, 0.3, 9), rect(-1.2, 9, 1.2, 11)],
    walls: [[[-0.3, 2], [-0.8, 2], [-0.8, 0], [0.8, 0], [0.8, 2], [0.3, 2]], [[-1.2, 9.6], [-1.2, 11], [1.2, 11], [1.2, 9.6]]],
    ramps: [{ x0: -0.3, z0: 2, x1: 0.3, z1: 3, axis: 'z', h0: 0, h1: 0.25 }, { x0: -0.3, z0: 5, x1: 0.3, z1: 6, axis: 'z', h0: 0.25, h1: 0.5 },
      { x0: -0.3, z0: 8, x1: 0.3, z1: 9, axis: 'z', h0: 0.5, h1: 0.75 }],
    tiers: [{ poly: rect(-1.4, 3, 1.4, 5), h: 0.25 }, { poly: rect(-1.4, 6, 1.4, 8), h: 0.5 }, { poly: C30_PAD(-1.2, 9, 1.2, 11), h: 0.75 }],
    bumps: [{ x: 0, z: 4.0, r: 0.35, h: 0.1 }, { x: 0.3, z: 10.2, r: 0.4, h: 0.1 }],
    movers: [{ kind: 'gate', ax: -0.6, az: 7.2, bx: 0.6, bz: 7.2, len: 0.3, ang: 90, period: 2.6, look: 'gate' }] },
  /* 10. three rainbows: the slick windy one, the gated middle one or the long hump, up to the crater green */
  { par: 3, sol: [[0,0.81,0]], tee: [0, 0.6], cup: [0, 6.5],
    floors: [rect(-1.4, 0, 1.4, 1.8), rect(0.9, 1.8, 1.3, 5), rect(-0.2, 1.8, 0.2, 5), rect(-1.3, 1.8, -0.8, 5), rect(-1.6, 5, 1.6, 7.4)],
    walls: [[[-1.3, 1.8], [-1.4, 1.8], [-1.4, 0], [1.4, 0], [1.4, 1.8], [1.3, 1.8]], [[-0.8, 1.8], [-0.2, 1.8]], [[0.2, 1.8], [0.9, 1.8]], [[-1.6, 6.4], [-1.6, 7.4], [1.6, 7.4], [1.6, 6.4]]],
    ramps: [{ x0: 0.9, z0: 1.8, x1: 1.3, z1: 5, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.2, z0: 1.8, x1: 0.2, z1: 5, axis: 'z', h0: 0, h1: 0.3 }, { x0: -1.3, z0: 1.8, x1: -0.8, z1: 5, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: C30_PAD(-1.6, 5, 1.6, 7.4), h: 0.3 }],
    zones: [{ surf: 'fast', push: [0.7, 0], poly: rect(0.9, 2.4, 1.3, 4.4) }],
    bumps: [{ x: -1.05, z: 3.4, r: 0.3, h: 0.08 }, { x: 0, z: 6.5, r: 0.6, h: 0.15 }, { x: 0, z: 6.5, r: 0.25, h: -0.06 }],
    movers: [{ kind: 'gate', ax: -0.45, az: 3.4, bx: 0.45, bz: 3.4, len: 0.25, ang: 90, period: 2.2, look: 'gate' }] },
  /* 11. gatehouse jumps: two kickers, each guarded by a golden gate, over two gaps; or the tube from the middle isle */
  { par: 4, crazy: true, sol: [[2.75,1,0]], tee: [0, 0.6], cup: [0.5, 8.0],
    floors: [rect(-0.8, 0, 0.8, 2.4), rect(-1.2, 3.0, 1.2, 5.6), rect(-1.3, 6.2, 1.3, 8.8)],
    walls: [[[-0.8, 2.4], [-0.8, 0], [0.8, 0], [0.8, 2.4]], [[-0.8, 2.4], [-0.4, 2.4]], [[0.4, 2.4], [0.8, 2.4]],
      [[-1.2, 3.0], [-1.2, 5.6], [-0.4, 5.6]], [[1.2, 3.0], [1.2, 5.6], [0.4, 5.6]], [[-1.3, 6.2], [-1.3, 8.8], [1.3, 8.8], [1.3, 6.2]]],
    tiers: [{ poly: C30_PAD(-0.8, 0, 0.8, 2.4), h: 0.5 }, { poly: C30_PAD(-1.2, 3.0, 1.2, 5.6), h: 0.25 }],
    ramps: [{ x0: -0.4, z0: 1.9, x1: 0.4, z1: 2.4, axis: 'z', h0: 0.5, h1: 0.62 }, { x0: -0.4, z0: 5.1, x1: 0.4, z1: 5.6, axis: 'z', h0: 0.25, h1: 0.37 }],
    bumps: [{ x: 0.5, z: 8.0, r: 0.3, h: -0.05 }],
    movers: [{ kind: 'gate', ax: -0.45, az: 1.6, bx: 0.45, bz: 1.6, len: 0.15, ang: 90, period: 2.2, look: 'gate' },
      { kind: 'gate', ax: 0.45, az: 4.8, bx: -0.45, bz: 4.8, len: 0.15, ang: 90, period: 1.8, look: 'gate' }],
    tubes: [{ a: [0.85, 4.0], b: [-0.8, 7.0], dir: 10 }] },
  /* 12. rainbow moat: the cup sits on a plateau ringed by a slick moat; climb the narrow front stair or go round to the back one */
  { par: 3, sol: [[1.75,0.59,0]], tee: [0, 0.6], cup: [0.3, 5.0],
    floors: [rect(-0.7, 0, 0.7, 2), rect(-0.3, 2, 0.3, 3), rect(-2, 3, 2, 7.4)],
    walls: [[[-0.3, 2], [-0.7, 2], [-0.7, 0], [0.7, 0], [0.7, 2], [0.3, 2]], [[-0.3, 3], [-2, 3], [-2, 7.4], [2, 7.4], [2, 3], [0.3, 3]]],
    tiers: [{ poly: rect(-0.8, 4.4, 0.8, 6.0), h: 0.2 }],
    ramps: [{ x0: -0.3, z0: 6.0, x1: 0.3, z1: 6.6, axis: 'z', h0: 0.2, h1: 0 }, { x0: -0.3, z0: 3.6, x1: 0.3, z1: 4.4, axis: 'z', h0: 0, h1: 0.2 }],
    zones: [{ surf: 'fast', poly: rect(-2, 3, 2, 4.4) }, { surf: 'fast', poly: rect(-2, 4.4, -0.8, 7.4) }, { surf: 'fast', poly: rect(0.8, 4.4, 2, 7.4) }],
    movers: [{ kind: 'slide', ax: -1.2, az: 6.9, bx: 1.2, bz: 6.9, r: 0.12, period: 3, look: 'cloud' }] },
  /* 13. crown links (long green): a 15 m S of a green between two broad ridges and a swale; the
     longest lag in the kingdom, to a cup tucked in at the back left */
  { par: 3, sol: [[24,1,0],[16,0.84,0]], tee: [0, 0.6], cup: [-0.6, 13.4],
    shape: [[-1, 0], [1, 0], [2.4, 3], [2.8, 7], [3, 11], [2.2, 14], [0, 15], [-2, 14.4], [-2.8, 11], [-2.6, 7], [-2.2, 3]],
    tiers: [{ poly: rect(-3, -1, 4, 16), h: 0, sz: 0.01 }],
    bumps: [{ x: -1, z: 4, r: 2, h: 0.15 }, { x: 1.5, z: 10, r: 2, h: 0.15 }, { x: 0.5, z: 7, r: 1.5, h: -0.08 }] },
  /* 14. tower climb: the windmill-guarded tube to the top of the tower, or the ramp, the landing and the switchback ramp */
  { par: 4, sol: [[18,0.88,0],[0,0.2,0]], tee: [0, 0.6], cup: [-3.2, 7.6],
    floors: [rect(-0.7, 0, 0.7, 2), rect(-1.6, 2, 1.6, 4.6), rect(-0.5, 4.6, 0.5, 5.8), rect(-1.6, 5.8, 1.6, 6.8), rect(-2.6, 5.8, -1.6, 6.8), rect(-3.8, 5.4, -2.6, 8.4)],
    walls: [[[0.5, 4.6], [1.6, 4.6], [1.6, 2], [0.7, 2], [0.7, 0], [-0.7, 0], [-0.7, 2], [-1.6, 2], [-1.6, 4.6], [-0.5, 4.6]],
      [[0.5, 5.8], [1.6, 5.8], [1.6, 6.8], [-2.6, 6.8]], [[-0.5, 5.8], [-2.6, 5.8]], [[-2.6, 6.8], [-2.6, 8.4], [-3.8, 8.4], [-3.8, 5.4], [-2.6, 5.4], [-2.6, 5.8]]],
    tiers: [{ poly: rect(-1.6, 5.7, 1.7, 6.9), h: 0.4 }, { poly: C30_PAD(-3.8, 5.4, -2.6, 8.4), h: 0.8 }],
    ramps: [{ x0: -0.5, z0: 4.6, x1: 0.5, z1: 5.8, axis: 'z', h0: 0, h1: 0.4 }, { x0: -2.6, z0: 5.7, x1: -1.6, z1: 6.9, axis: 'x', h0: 0.8, h1: 0.4 }],
    bumps: [{ x: -3.2, z: 7.6, r: 0.3, h: -0.05 }],
    movers: [{ kind: 'spin', x: 0.9, z: 3.9, len: 0.3, w: 1.9, phase: 0, blades: 2, look: 'windmill' }],
    tubes: [{ a: [1.2, 3.2], b: [-3.2, 5.85], dir: 0, keep: 0, add: 0.6 }] },
  /* 15. stardust cape: the fairway doglegs round a great bunker; play the two felt legs, or blast
     straight across the sand at the flag and leave a short one from the far lip */
  { par: 2, sol: [[20,1,0],[26,0.48,0]], tee: [0, 0.6], cup: [2.85, 4.8], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [3.4, 2.8], [3.4, 5.5], [-0.6, 5.5]],
    zones: [{ surf: 'sand', poly: [[0.62, 0.02], [0.62, 2.6], [0.3, 2.9], [0.3, 4.2], ...C10_ARC(0, 0.6, 4.3, 22, 52, 6), [3.45, 2.85]] }],
    bumps: [{ x: 2.85, z: 4.8, r: 0.5, h: 0.08 }, { x: 2.85, z: 4.8, r: 0.24, h: -0.05 }] },
  /* 16. cloud labyrinth: three walls bar the way, each with its door on the other side; walk it
     room by room, or bank off the side boards and thread two doors with one putt */
  { par: 3, sol: [[52,0.96,0],[72,0.8,0]], tee: [0, 0.6], cup: [-0.8, 7.2], aim0: 30,
    shape: [[-1.5, 0], [1.5, 0], [1.5, 8.0], [-1.5, 8.0]],
    inner: [[[-1.5, 2.4], [0.3, 2.4]], [[1.5, 4.4], [-0.3, 4.4]], [[-1.5, 6.2], [0.3, 6.2]]],
    bumps: [{ x: -0.8, z: 7.2, r: 0.5, h: 0.08 }, { x: -0.8, z: 7.2, r: 0.24, h: -0.05 }] },
  /* 17. (auto) sky cascade: up the rainbow into the gold tube, along the top step of the sky stair
     and over two cloud falls to the blue tube, which slings the ball round the first whirlwind;
     its eye drops it into the red tube and out round and round the aurora whirlwind into the cup */
  { par: 4, auto: true, sol: [[0, 0.8, 0]], tee: [0, 0.5], cup: [-0.1, 8.4], aim0: 0,
    floors: [rect(-0.3, 0, 0.3, 4.0), rect(1.2, 0.7, 5.4, 1.3), C10_PEN(3.2, 5.6, 1.36), C10_PEN(-0.1, 8.4, 1.64)],
    walls: [ring(rect(-0.3, 0, 0.3, 4.0)), ring([[1.2, 0.7], [2.65, 0.7], [3.95, 0.7], [5.4, 0.7], [5.4, 1.3], [3.95, 1.3], [2.65, 1.3], [1.2, 1.3]]), ring(C10_PEN(3.2, 5.6, 1.36)), ring(C10_PEN(-0.1, 8.4, 1.64))],
    tiers: [{ poly: C30_PAD(-0.3, 3.4, 0.3, 4.0), h: 0.3 }, { poly: [[1.1, 0.6], [2.6, 0.6], [2.6, 1.4], [1.1, 1.4]], h: 1.0 }, { poly: rect(2.6, 0.6, 4.0, 1.4), h: 0.65 },
      { poly: [[4.0, 0.6], [5.5, 0.6], [5.5, 1.4], [4.0, 1.4]], h: 0.3 }, { poly: C10_PEN(3.2, 5.6, 1.46), h: 0.45 }, { poly: C10_PEN(-0.1, 8.4, 1.74), h: 0.1 }],
    ramps: [{ x0: -0.4, z0: 1.4, x1: 0.4, z1: 3.4, axis: 'z', h0: 0, h1: 0.3 }],
    zones: [{ surf: 'fast', poly: rect(-0.3, 1.4, 0.3, 3.4) }, { surf: 'fast', poly: rect(1.2, 0.7, 5.4, 1.3) }],
    drains: [{ x: 3.2, z: 5.6, r: 1.2, depth: 0.3, flat: 0.12 }, { x: -0.1, z: 8.4, r: 1.5, depth: 0.35 }],
    tubes: [{ a: [0, 3.7], b: [1.5, 1.0], dir: 90, keep: 0, add: 1.6, color: '#ffd66e' },
      { a: [5.1, 1.0], b: [4.33, 5.6], dir: 330, keep: 0, add: 1.0, color: '#6fc0df' },
      { a: [3.2, 5.6], b: [1.33, 8.4], dir: 240, keep: 0, add: 2.4, color: '#ef7d6d' }] },
  /* 18. the sky throne: the gold tube chains through the perch to the windmill isle (or ride the windy rainbow), take the
     gated kicker over the gap onto the slick court past two gates, then up the royal ramp to the throne */
  { par: 5, crazy: true, sol: [[24,0.4,0],[358,0.85,0.9],[0,0.36,0]], tee: [0, 0.6], cup: [0.3, 11.9],
    floors: [rect(-0.8, 0, 0.8, 2.2), rect(-0.22, 2.2, 0.22, 4.6), rect(1.8, 1.0, 2.8, 2.6), rect(-1.4, 4.6, 1.4, 6.6), rect(-1.6, 7.0, 1.6, 10), rect(-0.35, 10, 0.35, 11), rect(-1, 11, 1, 12.6)],
    walls: [[[-0.26, 2.2], [-0.8, 2.2], [-0.8, 0], [0.8, 0], [0.8, 2.2], [0.26, 2.2]], ring(rect(1.8, 1.0, 2.8, 2.6)),
      [[-0.26, 2.2], [-0.26, 4.6], [-1.4, 4.6], [-1.4, 6.6], [-0.5, 6.6]], [[0.26, 2.2], [0.26, 4.6], [1.4, 4.6], [1.4, 6.6], [0.5, 6.6]],
      [[-1.6, 7.0], [-1.6, 10], [-0.28, 10], [-0.28, 11], [-1, 11], [-1, 12.6], [1, 12.6], [1, 11], [0.28, 11], [0.28, 10], [1.6, 10], [1.6, 7.0]]],
    tiers: [{ poly: C30_PAD(1.8, 1.0, 2.8, 2.6), h: 0.6 }, { poly: rect(-1.4, 4.6, 1.4, 6.6), h: 0.3 }, { poly: C30_PAD(-1, 11, 1, 12.6), h: 0.4 }],
    ramps: [{ x0: -0.22, z0: 2.2, x1: 0.22, z1: 4.6, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.5, z0: 6.2, x1: 0.5, z1: 6.6, axis: 'z', h0: 0.3, h1: 0.4 },
      { x0: -0.35, z0: 10, x1: 0.35, z1: 11, axis: 'z', h0: 0, h1: 0.4 }],
    zones: [{ surf: 'fast', push: [-1.0, 0], poly: rect(-0.22, 3, 0.22, 3.9) }, { surf: 'fast', poly: rect(-0.22, 2.2, 0.22, 3) }, { surf: 'fast', poly: rect(-0.22, 3.9, 0.22, 4.6) },
      { surf: 'fast', poly: rect(-1.6, 7.0, 1.6, 10) }],
    posts: [{ x: -0.35, z: 11.6, r: 0.12, look: 'cloud' }, { x: 0.65, z: 12.25, r: 0.12, look: 'cloud' }],
    bumps: [{ x: 0.3, z: 11.9, r: 0.5, h: 0.12 }, { x: 0.3, z: 11.9, r: 0.24, h: -0.05 }],
    movers: [{ kind: 'spin', x: 0.6, z: 5.3, len: 0.36, w: 1.7, phase: 0, blades: 2, look: 'windmill' },
      { kind: 'gate', ax: -0.35, az: 5.95, bx: 0.35, bz: 5.95, len: 0.15, ang: 90, period: 2.4, look: 'gate' },
      { kind: 'gate', ax: -0.95, az: 8.4, bx: 0.95, bz: 8.4, len: 0.4, ang: 90, period: 2.8, look: 'gate' },
      { kind: 'gate', ax: 0.95, az: 9.3, bx: -0.95, bz: 9.3, len: 0.4, ang: 90, period: 2.2, look: 'gate' }],
    tubes: [{ a: [0.5, 1.7], b: [2.3, 1.4], dir: 0, keep: 0, add: 1.0, color: '#ffd66e' }, { a: [2.3, 2.2], b: [0, 4.95], dir: 0, keep: 0, add: 0.8, color: '#6fc0df' }] },
] });
