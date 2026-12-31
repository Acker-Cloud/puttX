/* course 11, construction yard (late shift): world 1's second course. The same belts, cranes,
   boom gates and scaffold decks as course 1, but most holes chain three or four parts and offer a
   short risky line next to a safe long one. Each hole's `sol` is printed by scripts/solve.cjs. */
/* a walled box whose side walls are split around tier edges, so no single wall spans a tall height change */
function c11Box(x0, z0, x1, z1, cuts) {
  const zs = cuts.flatMap(c => [c - 0.06, c + 0.06]);
  return [[x0, z0], [x1, z0], ...zs.map(z => [x1, z]), [x1, z1], [x0, z1], ...zs.slice().reverse().map(z => [x0, z])];
}
/* points along a circle from bearing a0 to a1 (degrees, 0 is +z and 90 is +x), for curved boards */
function c11Arc(cx, cz, r, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([Math.round((cx + dsin(a) * r) * 1000) / 1000, Math.round((cz + dcos(a) * r) * 1000) / 1000]); }
  return pts;
}
/* a wedge of the roundabout of hole 3, from bearing a0 to a1 */
const c11Wedge = (a0, a1) => [...c11Arc(0, 4.2, 1.45, a0, a1, 4), ...c11Arc(0, 4.2, 0.5, a1, a0, 3)];
registerWorld(11, { holes: [
  /* 1: the corkscrew. Two loops one after the other, each a step to the side of the last: a firm putt winds over both and out
     onto the green. A softer one rides the first and waits between them */
  { par: 2, sol: [[-2.65,0.81,0]], tee: [0, 0.5], cup: [0.06, 6.7], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.1], [0.2, 2.65], [0.5, 2.75], [0.5, 4.05], [0.75, 4.15], [1.4, 5.2], [1.4, 7], [0.7, 8], [-0.7, 8], [-1.4, 7], [-1.4, 5.2], [0.05, 4.6], [0.05, 3.9], [-0.2, 3.4], [-0.2, 2.65], [-0.6, 1.1]],
    tubes: [{ a: [0, 2.9], b: [0.25, 2.9], dir: 0, loop: 0.45, min: 1.6, keep: 0.9, add: 0 }, { a: [0.27, 4.3], b: [0.52, 4.35], dir: 0, loop: 0.45, min: 1.4, keep: 0.75, add: 0 }],
    bumps: [{ x: 0.06, z: 6.7, r: 0.8, h: -0.03 }] },
  /* 2: the slab yard (long green). A lower apron, a broad bank up to a top tier that leans left, a dirt
     ridge on each side and a soft swale left of the cup */
  { par: 3, sol: [[0,0.9,0]], tee: [0, 0.5], cup: [-0.4, 11.2], shape: rect(-1.9, 0, 1.9, 12.5),
    tiers: [{ poly: rect(-1.9, 0, 1.9, 5), h: 0, sz: 0.008 }, { poly: rect(-1.9, 6.2, 1.9, 12.5), h: 0.2, sx: -0.012 }],
    ramps: [{ x0: -1.9, z0: 5, x1: 1.9, z1: 6.2, axis: 'z', h0: 0.04, h1: 0.2 }],
    bumps: [{ x: -1.3, z: 3, r: 1.6, h: 0.13 }, { x: 1.4, z: 8.5, r: 1.5, h: 0.15 }, { x: -0.5, z: 10, r: 1, h: -0.06 }] },
  /* 3: the roundabout (3 parts). The traffic belt sweeps the ball round the island past the dirt exit and the far exit to
     the cup road on the right: go left with the traffic, or turn right against it, short and tight round the kerb */
  { par: 3, sol: [[22,0.88,0]], tee: [0, 0.5], cup: [-2.5, 4.2], aim0: 0,
    shape: [[-0.45, 0], [0.45, 0], [0.45, 2.82], ...c11Arc(0, 4.2, 1.45, 162, 108, 5), [3, 3.75], [3, 4.65], ...c11Arc(0, 4.2, 1.45, 72, 18, 5), [0.45, 7], [-0.45, 7], ...c11Arc(0, 4.2, 1.45, -18, -72, 5), [-3, 4.65], [-3, 3.75], ...c11Arc(0, 4.2, 1.45, -108, -162, 5), [-0.45, 2.82]],
    inner: [c11Arc(0, 4.2, 0.5, 0, 360, 16)],
    zones: [{ push: [0.3, 1.5], poly: c11Wedge(150, 90) }, { push: [-0.9, 1.2], poly: c11Wedge(90, 45) }, { push: [-1.5, 0], poly: c11Wedge(45, 0) },
      { surf: 'sand', poly: rect(2.2, 3.75, 3, 4.65) }] },
  /* 4: the pipe corner (3 parts). Round the girder dogleg against the belt, or thread the pipe past it */
  { par: 3, sol: [[8,0.56,0],[20,1,0]], tee: [0, 0.5], cup: [-3.45, 4.2], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 5], [-4, 5], [-4, 3.4], [-0.7, 3.4]],
    inner: [[[-2, 5], [-2, 4.5]]],
    zones: [{ push: [1.3, 0], poly: rect(-2.9, 3.4, -2.2, 5) }, { surf: 'sand', poly: rect(-4, 4.65, -3, 5) }],
    tubes: [{ a: [0.35, 2.4], b: [-2.6, 3.75], dir: 0 }],
    bumps: [{ x: 0, z: 4.3, r: 0.45, h: 0.15 }] },
  /* 5: pick your loop. The one on the right is easy and lands on the wide yard; the one on the left wants a real hit and lands
     beside the cup, behind the fence */
  { par: 2, sol: [[5.5,0.96,0]], tee: [0, 0.5], cup: [0.4, 5.7], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [1.5, 1.4], [1.5, 7.6], [-1.6, 7.6], [-1.6, 1.4]],
    inner: [[[1.5, 1.5], [0.85, 3.3], [1.5, 3.45]], [[-1.6, 1.5], [-0.8, 3.3], [-1.6, 3.45]], [[-0.4, 4], [-0.4, 3.2], [0, 1.9], [0.45, 3.3], [0.45, 4], [0.1, 4]], [[0.1, 4], [0.1, 6.55]]],
    tubes: [{ a: [0.65, 3.6], b: [0.9, 3.65], dir: 0, loop: 0.45, min: 3, keep: 0.4, add: 0 }, { a: [-0.6, 3.6], b: [-0.85, 3.65], dir: 0, loop: 0.45, min: 1.4, keep: 0.8, add: 0 }],
    bumps: [{ x: 0.4, z: 5.7, r: 0.5, h: -0.03 }] },
  /* 6: the hopper run (auto, 5 parts). Up the plank to the deck belt, round the banked girder, down the
     chute to the pipe, which spits the ball into the first hopper; it spirals down that funnel into a
     second pipe and out into the last hopper, round and round into the cup. A firm straight putt rides it all */
  { par: 3, auto: true, crazy: true, sol: [[0,0.8,0]], tee: [0, 0.5], cup: [-2, 1.6], aim0: 0, shape: [[-6.6, 0], [0.4, 0], [0.4, 7.4], [-3.9, 7.4], [-3.9, 6.6], [-6.6, 6.6]],
    inner: [[[-0.4, 0], [-0.4, 6.6], [-3.9, 6.6]], [[0.4, 6.6], [-0.4, 7.4]], [[-2.4, 6.6], [-2.8, 6.805], [-3.9, 6.805]], [[-2.4, 7.4], [-2.8, 7.195], [-3.9, 7.195]]],
    tiers: [{ poly: rect(-0.4, 3, 0.4, 7.4), h: 0.3 }],
    ramps: [{ x0: -0.4, z0: 1.5, x1: 0.4, z1: 3, axis: 'z', h0: 0, h1: 0.3 },
            { x0: -2.4, z0: 6.6, x1: -0.4, z1: 7.4, axis: 'x', h0: 0, h1: 0.3 }],
    zones: [{ push: [0, 1], poly: rect(-0.4, 3, 0.4, 6.6) }, { push: [-1, 0], poly: rect(-3.9, 6.6, -0.4, 7.4) }],
    tubes: [{ a: [-3.4, 7], b: [-6.3, 3.44], dir: 90, keep: 0, add: 1.3 }, { a: [-4.6, 4.4], b: [-1.04, 3.3], dir: 180, keep: 0, add: 1.3 }],
    drains: [{ x: -4.6, z: 4.4, r: 1.2, depth: 0.3, flat: 0.1 }, { x: -2, z: 1.6, r: 1.2, depth: 0.3 }] },
  /* 7: the hopper (3 parts). Off the angled girder, up the loading plank and into the hopper: the funnel swirls
     the ball round and down to the cup. Too soft stops on the plank, too hot runs through and out the far side */
  { par: 2, sol: [[0,0.88,0]], tee: [0, 0.5], cup: [3.7, 3.2], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 1.7], ...c11Arc(3.7, 3.2, 1.7, 180, -107, 20), [0.1, 2.7], [-0.7, 1.9]],
    tiers: [{ poly: rect(2, 1.4, 5.5, 5), h: 0.12 }],
    ramps: [{ x0: 1, z0: 1.6, x1: 2, z1: 2.8, axis: 'x', h0: 0, h1: 0.12 }],
    drains: [{ x: 3.7, z: 3.2, r: 1.15, depth: 0.15, flat: 0.12 }] },
  /* 8: the wrecking ball (3 parts). The iron ball swings across the breach in the wall: time the putt through it, or creep
     round through the rubble on the right. Either way it drops into the gutted room: out by the far corner to the cup */
  { par: 3, sol: [[177,1,0],[90,0.865,0]], tee: [0, 0.5], cup: [-0.7, 7.1], aim0: 0, shape: rect(-1.7, 0, 1.7, 8.2),
    inner: [[[-1.1, 3.3], [-0.45, 3.3]], [[0.45, 3.3], [1.7, 3.3]], [[-1.7, 5.4], [0.2, 5.4]], [[1.3, 5.4], [1.7, 5.4]]],
    tiers: [{ poly: rect(-1.8, -0.1, 1.8, 3.4), h: 0.12 }],
    movers: [{ kind: 'slide', ax: -0.75, az: 2.85, bx: 0.75, bz: 2.85, r: 0.18, period: 3.6, rest: 0.2, phase: 4.2, look: 'wreck' }],
    zones: [{ surf: 'sand', poly: rect(-1.7, 1.9, -1.1, 3.6) }],
    bumps: [{ x: -0.6, z: 4.4, r: 0.35, h: 0.1 }] },
  /* 9: the skip chute (3 parts). Off the ramp, over the dirt pit and up the tilted board like a skee ball: the top left pipe
     lands by the cup, the top right one short, the low one at the far end. Miss the lot and the ball rolls back into the pit */
  { par: 3, sol: [[4,0.84,0],[0,0.6,0]], crazy: true, tee: [0, 0.5], cup: [1.6, 5.6], aim0: 0, shape: [[-1, 0], [1, 0], [1, 1.8], [3, 1.8], [3, 7.2], [1, 7.2], [-1, 7.2], [-1, 3.85], [-1, 3.75]],
    inner: [[[1, 1.8], [1, 3.2]], [[1, 3.85], [1, 7.2]], [[-1, 3.2], [-0.45, 3.2]], [[0.45, 3.2], [1, 3.2]]],
    ramps: [{ x0: -0.45, z0: 2, x1: 0.45, z1: 3.2, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-1.1, 3.8, 1, 7.3), h: -0.212, sz: 0.09 }],
    tubes: [{ a: [0, 5], b: [2.7, 2.2], dir: 0, keep: 0, add: 0.9 }, { a: [0.55, 6.2], b: [2.1, 6.9], dir: 180, keep: 0, add: 0.6 }, { a: [-0.55, 6.2], b: [1.5, 3.6], dir: 0, keep: 0, add: 0.8 }],
    zones: [{ surf: 'sand', poly: rect(-1, 3.2, 1, 3.8) }],
    bumps: [{ x: 2.2, z: 4.8, r: 0.4, h: 0.12 }] },
  /* 10: the spoil heap (long green). Downhill off the top deck, a long bank to a lower green that leans
     right, a wide dirt ridge across the line and a hump short and left of the cup */
  { par: 3, sol: [[4.5,1,0]], tee: [0, 0.5], cup: [0.9, 11.8], shape: rect(-1.9, 0, 1.9, 13),
    tiers: [{ poly: rect(-1.9, 0, 1.9, 4), h: 0.3 }, { poly: rect(-1.9, 5.5, 1.9, 13), h: 0.12, sx: 0.012 }],
    ramps: [{ x0: -1.9, z0: 4, x1: 1.9, z1: 5.5, axis: 'z', h0: 0.3, h1: 0.12 }],
    bumps: [{ x: 0.8, z: 7.5, r: 2, h: 0.12 }, { x: -1, z: 9.5, r: 1.4, h: 0.1 }] },
  /* 11: scaffold switchback (3 parts). Up the right ramp, across the top, up the middle ramp the wrong way, along the top deck */
  { par: 4, sol: [[356,1,0],[191.5,1,0],[16.03,0.17,0]], tee: [1.06, 0.5], cup: [-1.06, 4.1], aim0: 0, shape: rect(-1.6, 0, 1.6, 7),
    inner: [[[0.53, 0], [0.53, 5.6]], [[-0.53, 1.4], [-0.53, 7]]],
    tiers: [{ poly: rect(0.53, 4, 1.6, 7), h: 0.2 }, { poly: rect(-0.53, 5, 0.53, 7), h: 0.2 },
            { poly: rect(-0.53, 0, 0.53, 3), h: 0.4 }, { poly: rect(-1.6, 0, -0.53, 7), h: 0.4 }],
    ramps: [{ x0: 0.53, z0: 2, x1: 1.6, z1: 4, axis: 'z', h0: 0, h1: 0.2 },
            { x0: -0.53, z0: 3, x1: 0.53, z1: 5, axis: 'z', h0: 0.4, h1: 0.2 }],
    zones: [{ surf: 'sand', poly: rect(-1.6, 5.6, -0.53, 6.4) }],
    bumps: [{ x: -0.95, z: 2.7, r: 0.4, h: 0.06 }] },
  /* 12: the long haul (4 parts, open). Off the deck, along the belt, down the pipe over the trench, to the jib green */
  { par: 3, sol: [[332,0.92,0],[63,1,0],[0,0.2,0]], tee: [0, 0.5], cup: [2.5, 9.2], aim0: 0,
    floors: [rect(-0.7, 0, 0.7, 6), rect(0.65, 4.6, 3.6, 6), rect(0.8, 7, 3.6, 10)],
    walls: [[[0.7, 4.6], [0.7, 0], [-0.7, 0], [-0.7, 6], [2, 6]], [[0.7, 4.6], [3.6, 4.6], [3.6, 6]],
            [[3.6, 7], [3.6, 10], [0.8, 10], [0.8, 7]]],
    tiers: [{ poly: rect(-0.7, 0, 0.7, 3), h: 0.4 }],
    zones: [{ push: [1.2, 0], poly: rect(0.7, 4.6, 3, 6) }, { surf: 'sand', poly: rect(0.8, 9.65, 2, 10) }],
    tubes: [{ a: [3.15, 5.3], b: [3.1, 7.5], dir: 280 }],
    movers: [{ kind: 'pop', x: 1.6, z: 8.3, r: 0.17, period: 3, phase: 0, look: 'pile' }],
    bumps: [{ x: 2.5, z: 9.2, r: 0.45, h: -0.08 }, { x: 2.3, z: 7.9, r: 0.3, h: 0.1 }] },
  /* 13: beat the boom. A barrier slides to and fro across the foot of the loop, waiting at each side: putt while the way in is
     clear, over the top and down the belt to the cup */
  { par: 3, sol: [[25,0.92,0]], tee: [0, 0.5], cup: [-1, 7.3], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 3.4], [0.2, 4.1], [0.5, 4.2], [0.5, 5], [0.9, 5.6], [0.9, 8.2], [-1.9, 8.2], [-1.9, 5.6], [-0.2, 5], [-0.2, 4.1], [-0.7, 3.4]],
    movers: [{ kind: 'gate', ax: -0.3, az: 2.9, bx: 0.3, bz: 2.9, len: 0.24, ang: 90, period: 3.6, rest: 0.4, look: 'boom' }],
    tubes: [{ a: [0, 4.35], b: [0.25, 4.35], dir: 0, loop: 0.5, min: 1.6, keep: 0.8, add: 0 }],
    zones: [{ push: [-1, 0], poly: rect(-1.9, 6.1, 0.9, 6.6) }, { surf: 'sand', poly: rect(0.2, 7.5, 0.9, 8.2) }],
    bumps: [{ x: -1, z: 7.3, r: 0.7, h: -0.05 }] },
  /* 14: pipe relay (4 parts). The pipe or the gap into the crane yard, the second pipe or the top gap, then down the belt lane */
  { par: 3, crazy: true, sol: [[352,1,0],[40,0.36,0]], tee: [-1, 0.5], cup: [1, 1.4], aim0: 0, shape: rect(-2, 0, 2, 9),
    inner: [[[0, 0], [0, 8.2]], [[-1.4, 4], [0, 4]]],
    movers: [{ kind: 'spin', x: -1, z: 6, len: 0.6, w: 1.3, phase: 0, look: 'crane' }],
    tubes: [{ a: [-0.4, 3.4], b: [-1.2, 8.3], dir: 90 }, { a: [-1.6, 4.6], b: [1, 6.6], dir: 180 }],
    zones: [{ push: [0, 1.2], poly: rect(0, 3.2, 2, 4.2) }, { surf: 'sand', poly: rect(0, 0, 0.6, 2.4) }],
    bumps: [{ x: 1.3, z: 2.6, r: 0.35, h: 0.12 }] },
  /* 15: the back lot (long green). A long dogleg green that leans left, a wide dirt ridge off the tee,
     a swale at the bend and a crown to read past */
  { par: 2, sol: [[0,0.9,0]], tee: [0, 0.5], cup: [2.2, 12.8], aim0: 0, shape: [[-1.6, 0], [1.6, 0], [1.6, 7], [3.4, 9], [3.4, 14], [-0.6, 14], [-1.6, 9]],
    tiers: [{ poly: rect(-1.6, 0, 3.4, 14), h: 0, sx: 0.01, sz: 0.006 }],
    bumps: [{ x: -0.8, z: 4, r: 1.8, h: 0.16 }, { x: 1.2, z: 9, r: 1.5, h: -0.08 }, { x: 0.4, z: 11.5, r: 1.2, h: 0.1 }] },
  /* 16: skywalk (3 parts, open). Walk the bare plank over the drop, or take the walled catwalk through the dirt */
  { par: 3, crazy: true, sol: [[-0.5,1,0.5],[-128.91,0.02,0]], tee: [0, 0.5], cup: [-0.7, 8.3], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 2.5), rect(-0.3, 2.45, 0.3, 6), rect(-1.2, 5.95, 1.35, 9), rect(0.75, 1.5, 1.35, 6)],
    walls: [[[-0.3, 5.95], [-1.2, 5.95], [-1.2, 9], [1.35, 9], [1.35, 1.5], [0.8, 1.5], [0.8, 0], [-0.8, 0], [-0.8, 2.5], [-0.3, 2.5]],
            [[0.3, 2.5], [0.75, 2.5], [0.75, 5.95], [0.3, 5.95]]],
    zones: [{ push: [0.5, 0], poly: rect(-0.3, 3.2, 0.3, 4.6) }, { surf: 'sand', poly: rect(0.8, 3.2, 1.35, 4.4) }],
    movers: [{ kind: 'swing', x: -0.2, z: 7.4, len: 0.5, ang: 90, amp: 60, period: 3, phase: 0, look: 'barrier' }],
    bumps: [{ x: -0.7, z: 8.3, r: 0.4, h: -0.05 }] },
  /* 17: the big dipper. Off the high deck and down the long slide, over the loop at the bottom and up the bank to the green on
     the other side. The slide finds the speed for the loop; the putt only decides how far up the green it carries */
  { par: 2, crazy: true, sol: [[-7.15,0.77,0]], tee: [0, 0.5], cup: [-0.6, 9.9], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 1.9], [0.6, 3.6], [0.2, 5.2], [0.5, 5.3], [0.5, 6.4], [1.3, 7.8], [1.3, 10.4], [0.7, 11.2], [-0.7, 11.2], [-1.3, 10.4], [-1.3, 7.8], [-0.2, 6.4], [-0.2, 5.2], [-0.6, 3.6], [-0.6, 1.9]],
    tiers: [{ poly: rect(-0.7, -0.1, 0.7, 1.5), h: 0.6 }, { poly: rect(-1.4, 8.4, 1.4, 11.3), h: 0.3 }],
    ramps: [{ x0: -0.7, z0: 1.5, x1: 0.7, z1: 4.2, axis: 'z', h0: 0.6, h1: 0 }, { x0: -1.4, z0: 6.6, x1: 1.4, z1: 8.4, axis: 'z', h0: 0, h1: 0.3 }],
    tubes: [{ a: [0, 5.45], b: [0.25, 5.45], dir: 0, loop: 0.55, min: 2, keep: 0.9, add: 0 }],
    bumps: [{ x: -0.6, z: 9.9, r: 0.7, h: -0.04 }] },
  /* 18: topping out (4 parts). Ramp to the crane deck, the boom over the narrow ramp, the top deck and its pocket */
  { par: 4, crazy: true, sol: [[142,0.68,0],[290,0.96,2],[56,1,0],[78,1,0]], tee: [-1, 0.5], cup: [-1.2, 10], aim0: 0, shape: c11Box(-2, 0, 2, 11, [3.2, 6.4]),
    tiers: [{ poly: rect(-2, 3.2, 2, 6.4), h: 0.22 }, { poly: rect(-2, 6.4, 2, 11), h: 0.44 }],
    ramps: [{ x0: 1, z0: 2, x1: 2, z1: 3.2, axis: 'z', h0: 0, h1: 0.22 }, { x0: -1.5, z0: 5.2, x1: -0.9, z1: 6.4, axis: 'z', h0: 0.22, h1: 0.44 }],
    inner: [[[-2, 3.2], [1, 3.2]], [[-2, 6.4], [-1.5, 6.4]], [[-0.9, 6.4], [2, 6.4]], [[-2, 8.6], [0.8, 8.6]]],
    movers: [{ kind: 'orbit', x: 0.3, z: 4.8, rx: 0.36, rz: 0.36, r: 0.15, w: 1.6, phase: 0, look: 'mixer' }, { kind: 'gate', ax: -0.6, az: 6.4, bx: -1.2, bz: 6.4, len: 0.32, ang: 90, period: 3.9, rest: 0.3, look: 'girder' }],
    tubes: [{ a: [1.4, 5.8], b: [1.4, 7.4], dir: 0 }],
    zones: [{ push: [1, 0], poly: rect(-2, 2, 0.6, 2.8) }, { surf: 'sand', poly: rect(0.6, 10.5, 2, 11) }],
    bumps: [{ x: -1.2, z: 10, r: 0.45, h: -0.08 }, { x: 0.2, z: 9.6, r: 0.4, h: 0.15 }] },
] });
