/* course 1 look: construction yard. Yellow girders, red-and-white boom barriers, rubber belts, dirt,
   cones, girder stacks and toy diggers around the course. Names are c01-prefixed: every course shares one scope. */
const C01_SVG = '<svg viewBox="0 0 64 64"><path d="M32 6 L48 54 H16 Z" fill="#ef7d6d"/><path d="M26 24 H38 L41 33 H23 Z M21 40 H43 L45 46 H19 Z" fill="#fff8ec"/><rect x="10" y="52" width="44" height="7" rx="3" fill="#c95a4c"/></svg>';
const C01 = { red: '#ef7d6d', redDown: '#c95a4c', yellow: '#ffd66e', yellowDown: '#dca63f', cream: '#fff8ec', ink: '#5a4634', inkStrong: '#4a3826', steel: '#cfc0a6' };
function c01Box(w, h, d, color, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, { roughness: 0.6 }));
  m.position.set(x, y, z); m.castShadow = true; return m;
}
function c01Cone() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 16), mat(C01.red, { roughness: 0.5 })); c.position.y = 0.15;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.04, 16), mat(C01.cream, { roughness: 0.5 })); band.position.y = 0.15;
  const base = c01Box(0.2, 0.025, 0.2, C01.redDown, 0, 0.012, 0);
  c.castShadow = true; g.add(c, band, base); g.userData.c01r = 0.14; return g;
}
function c01Girders(r) {
  const g = new THREE.Group(), n = 1 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) g.add(c01Box(0.7, 0.08, 0.12, i % 2 ? C01.yellowDown : C01.red, 0, 0.04 + i * 0.08, (i % 2) * 0.05));
  g.userData.c01r = 0.37; return g;
}
function c01Digger(r) {
  const g = new THREE.Group();
  g.add(c01Box(0.42, 0.09, 0.09, C01.inkStrong, 0, 0.045, 0.13), c01Box(0.42, 0.09, 0.09, C01.inkStrong, 0, 0.045, -0.13));
  g.add(c01Box(0.34, 0.12, 0.32, C01.yellow, 0, 0.15, 0), c01Box(0.16, 0.17, 0.2, C01.yellowDown, -0.07, 0.295, 0.04));
  g.add(c01Box(0.012, 0.09, 0.15, '#6fc0df', 0.012, 0.31, 0.04), c01Box(0.06, 0.05, 0.3, C01.ink, -0.17, 0.2, 0));
  const boom = new THREE.Group(); boom.position.set(0.12, 0.24, -0.08); boom.rotation.z = 0.6;
  boom.add(c01Box(0.34, 0.07, 0.07, C01.yellow, 0.17, 0, 0));
  const stick = new THREE.Group(); stick.position.x = 0.33; stick.rotation.z = -1.7;
  stick.add(c01Box(0.26, 0.06, 0.06, C01.yellowDown, 0.13, 0, 0), c01Box(0.1, 0.09, 0.13, C01.ink, 0.27, 0.02, 0));
  boom.add(stick); g.add(boom);
  const k = 0.85 + r() * 0.3; g.scale.setScalar(k); g.userData.c01r = 0.5 * k; return g;
}
function c01Barrels() {
  const g = new THREE.Group();
  [[0, 0], [0.13, 0.05], [0.04, 0.13]].forEach(([x, z], i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 14), mat(i % 2 ? C01.red : C01.yellow, { roughness: 0.6 }));
    b.position.set(x, 0.08, z); b.castShadow = true; g.add(b);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.025, 14), mat(C01.cream)); ring.position.set(x, 0.1, z); g.add(ring);
  });
  g.userData.c01r = 0.22; return g;
}
/* girder column: an I-beam with a red cap plate */
function c01Column(p) {
  const g = new THREE.Group(), h = p.top || 0.22, w = p.r * 1.9;
  g.add(c01Box(w, h, w * 0.22, C01.yellow, 0, h / 2, w * 0.39), c01Box(w, h, w * 0.22, C01.yellow, 0, h / 2, -w * 0.39), c01Box(w * 0.2, h, w * 0.6, C01.yellowDown, 0, h / 2, 0));
  g.add(c01Box(w * 1.1, 0.03, w * 1.1, C01.red, 0, h + 0.015, 0));
  return g;
}
/* traffic cone as a peg: a round rubber foot the size of the collision disc, the cone standing on it */
function c01Peg(p) {
  const g = new THREE.Group(), h = p.top || 0.3;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, 0.05, 18), mat(C01.redDown, { roughness: 0.6 })); foot.position.y = 0.025;
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.18, p.r * 0.8, h - 0.05, 18), mat(C01.red, { roughness: 0.5 })); cone.position.y = 0.05 + (h - 0.05) / 2;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.44, p.r * 0.56, (h - 0.05) * 0.22, 18), mat(C01.cream, { roughness: 0.5 })); band.position.y = 0.05 + (h - 0.05) * 0.5;
  cone.castShadow = true; g.add(foot, cone, band); return g;
}
/* site container: a solid red box with a cream roof, filling a closed rectangle of girders (its
   footprint is the walls' inside, so what the ball meets is still the girder) */
function c01Hut(x0, z0, x1, z1) {
  const g = new THREE.Group(), w = x1 - x0 - 0.1, d = z1 - z0 - 0.1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  g.add(c01Box(w, 0.34, d, C01.red, cx, 0.17, cz), c01Box(w + 0.04, 0.03, d + 0.04, C01.cream, cx, 0.355, cz));
  const ribs = Math.max(2, Math.round(d / 0.22));
  for (let i = 1; i < ribs; i++) g.add(c01Box(w + 0.02, 0.16, 0.03, C01.redDown, cx, 0.25, cz - d / 2 + i * d / ribs));
  return g;
}
/* the middle of a round girder ring (a roundabout): a spoil heap with a cone on top, inside the girders */
function c01Island(ringPts, y) {
  const g = new THREE.Group(), n = ringPts.length - 1, cx = ringPts.slice(0, n).reduce((a, p) => a + p[0], 0) / n, cz = ringPts.slice(0, n).reduce((a, p) => a + p[1], 0) / n;
  const r = Math.min(...ringPts.map(p => Math.hypot(p[0] - cx, p[1] - cz))) - 0.06;
  const heap = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#8a6236', { roughness: 1, flatShading: true }));
  heap.scale.y = 0.42 / r * 0.5; heap.position.y = 0.08; heap.castShadow = true;
  const cone = c01Cone(); cone.position.y = heap.position.y + 0.2;
  delete cone.userData.c01r; g.add(heap, cone); g.position.set(cx, y, cz); return g;
}
/* scenery tidy: scatterProps only spaces prop centres from the course, so drop any prop whose footprint
   would touch a wall, a floor edge or another prop. Every prop carries its footprint radius in userData.c01r */
function c01Tidy(group, h) {
  const edges = h.segs.slice();
  for (const f of h.floors) f.forEach((p, i) => { const q = f[(i + 1) % f.length]; edges.push([p[0], p[1], q[0], q[1]]); });
  const kept = [];
  for (const o of group.children.slice()) {
    const r = o.userData.c01r;
    if (r === undefined) continue;
    const x = o.position.x, z = o.position.z;
    const nearEdge = edges.some(s => { const c = closestOnSeg(s[0], s[1], s[2], s[3], x, z); return Math.hypot(x - c[0], z - c[1]) < r + 0.15; });
    const nearProp = kept.some(k => Math.hypot(x - k.position.x, z - k.position.z) < r + k.userData.c01r + 0.1);
    /* the big pieces (diggers, girder stacks) stay out of the aim camera's frame round the tee */
    const nearTee = r > 0.3 && Math.hypot(x - h.tee[0], z - h.tee[1]) < 2.2;
    if (nearEdge || nearProp || nearTee) { group.remove(o); disposeGroup(o); } else kept.push(o);
  }
}
WORLD_LOOK[1] = {
  /* felt and dirt keep the white ball at >= 3:1 (render-check) */
  felt: '#36803a', sand: '#8a6236', wall: C01.yellow, ground: '#c9a476', sky: ['#9fd8ef', '#fff1d6'], flag: C01.red, icon: C01_SVG,
  push: '#5a4634', skirt: '#a8804e', tube: C01.red, fast: '#7d7468',
  jingle: [523, 659, 784, 659, 1047],
  prop: r => { const k = r(); return k < 0.4 ? c01Cone() : k < 0.65 ? c01Girders(r) : k < 0.85 ? c01Barrels() : c01Digger(r); },
  post: (p, look) => p.look === 'girder' ? c01Column(p) : p.look === 'cone' ? c01Peg(p) : defaultPost(p, look),
  decor: (group, h) => {
    for (const w of h.inner) {
      if (w.length > 9 && w[0][0] === w[w.length - 1][0] && w[0][1] === w[w.length - 1][1]) { group.add(c01Island(w, groundH(h, w[0][0], w[0][1]))); continue; }
      if (w.length !== 5 || w[0][0] !== w[4][0] || w[0][1] !== w[4][1]) continue;
      const xs = w.map(p => p[0]), zs = w.map(p => p[1]);
      group.add(c01Hut(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)));
    }
    c01Tidy(group, h);
  },
};

/* ---- what moves on the site (see MOVER_LOOKS in game.js) ---- */
{
  const yellow = () => paintOf('#f0ae1c', 0.36), amber = () => paintOf('#c4830f', 0.5), red = () => paintOf('#d23a2a', 0.34), cream = () => paintOf('#f7f1e4', 0.4), ink = () => mat('#22242a', { roughness: 0.62 }), rubber = () => mat('#1b1c20', { roughness: 0.92 }),
    steel = () => metalOf('#c3c9d1', 0.24), iron = () => satinOf('#6d7178'), glass = () => paintOf('#2f5266', 0.06), concrete = () => texturedOf(GEAR_TEX.stone(), '#d3d0c6', 0.95), lamp = c => litOf(c, 1.7);
  /* red and white (or black and yellow) bands down a bar along z, from z0 to z1 */
  const banded = (k, a, b, w, h, y, z0, z1, n) => { for (let i = 0; i < n; i++) { const d = (z1 - z0) / n; k.add(i % 2 ? b : a, new THREE.BoxGeometry(w, h, d), [0, y, z0 + (i + 0.5) * d]); } };
  Object.assign(MOVER_LOOKS, {
    /* a tower crane's jib: chords, web and a hook block one way, concrete ballast the other, a cab on the slew ring */
    crane(m) {
      const k = moverKit(), y = yellow(), d = amber(), r = red(), L = m.len, n = Math.max(6, Math.round(L / 0.06));
      for (const s of [-1, 1]) { k.rod(y, 0.0125, 0.0125, L * 2 - 0.02, [s * 0.037, 0.03, 0], 'z', 10); k.rod(y, 0.0125, 0.0125, L * 2 - 0.02, [s * 0.037, 0.1, 0], 'z', 10); }
      k.rod(y, 0.013, 0.013, L * 2 - 0.1, [0, 0.168, 0], 'z', 10); k.box(d, 0.066, 0.012, L * 2 - 0.03, 0.003, [0, 0.03, 0]);
      for (let i = 0; i < n * 2; i++) { const a = -L + 0.02 + i * (L - 0.02) / n, b = a + (L - 0.02) / n, up = i % 2; for (const s of [-1, 1]) { k.strut(d, [s * 0.037, up ? 0.1 : 0.03, a], [s * 0.037, up ? 0.03 : 0.1, b], 0.0055); if (Math.abs(a) < L - 0.09) k.strut(d, [s * 0.037, 0.1, a], [0, 0.168, (a + b) / 2], 0.005); } }
      const c = concrete(); for (const q of [0, 1, 2]) k.box(c, 0.1, 0.13, 0.046, 0.006, [0, 0.085, -L + 0.026 + q * 0.05]);
      banded(k, r, cream(), 0.094, 0.05, 0.1, L - 0.1, L - 0.004, 4); k.box(ink(), 0.05, 0.05, 0.06, 0.01, [0, 0.045, L - 0.05]); k.ringed(steel(), 0.016, 0.005, [0, 0.022, L - 0.05], [0, Q90, 0]);
      k.rod(iron(), 0.085, 0.085, 0.03, [0, 0.015, 0], 'y', 32); k.rod(y, 0.066, 0.056, 0.17, [0, 0.11, 0], 'y', 28); k.rod(steel(), 0.075, 0.075, 0.016, [0, 0.196, 0], 'y', 32);
      k.box(r, 0.13, 0.11, 0.12, 0.014, [0, 0.26, 0]); k.box(glass(), 0.112, 0.066, 0.02, 0.004, [0, 0.268, 0.056]); for (const s of [-1, 1]) k.box(glass(), 0.012, 0.06, 0.08, 0.004, [s * 0.062, 0.27, 0]); k.box(cream(), 0.142, 0.016, 0.134, 0.006, [0, 0.322, 0]);
      k.strut(y, [0, 0.33, -0.02], [0, 0.45, 0], 0.012); k.strut(ink(), [0, 0.445, 0], [0, 0.172, L * 0.72], 0.0035); k.strut(ink(), [0, 0.445, 0], [0, 0.152, -L + 0.1], 0.0035); k.ball(lamp('#ff3a22'), 0.014, [0, 0.462, 0], undefined, 12);
      return k.done();
    },
    /* an excavator slewing on its tracks: boom, stick and a toothed bucket along the ground */
    digger(m) {
      const k = moverKit(), y = yellow(), d = amber(), i = ink(), s = steel(), L = m.len;
      k.rod(iron(), 0.07, 0.07, 0.04, [0, 0.02, 0], 'y', 30); k.box(y, 0.19, 0.1, 0.17, 0.024, [0, 0.31, -0.035]); k.rod(y, 0.056, 0.05, 0.24, [0, 0.14, 0], 'y', 26); k.box(i, 0.196, 0.03, 0.18, 0.01, [0, 0.262, -0.035]);
      k.box(d, 0.19, 0.09, 0.05, 0.02, [0, 0.31, -0.13]); for (let q = 0; q < 4; q++) k.box(i, 0.11, 0.007, 0.006, 0.002, [0, 0.29 + q * 0.014, -0.156]); k.rod(i, 0.011, 0.011, 0.07, [-0.06, 0.39, -0.11], 'y', 12);
      k.box(y, 0.09, 0.13, 0.11, 0.014, [0.048, 0.42, 0.0]); k.box(glass(), 0.078, 0.086, 0.012, 0.003, [0.048, 0.43, 0.053]); k.box(glass(), 0.012, 0.086, 0.086, 0.003, [0.09, 0.43, 0]); k.box(cream(), 0.1, 0.014, 0.124, 0.005, [0.048, 0.49, 0]); k.ball(lamp('#ff9a1f'), 0.013, [0.048, 0.508, -0.03], undefined, 12);
      /* the arm the ball meets: a box beam from the king post to the bucket */
      k.box(y, 0.074, 0.085, L - 0.17, 0.014, [0, 0.085, (L - 0.13) / 2 + 0.01]); k.limb(y, [-0.02, 0.3, 0.05], [-0.02, 0.27, L * 0.42], 0.024); k.limb(y, [-0.02, 0.27, L * 0.42], [0, 0.12, L - 0.15], 0.021);
      k.limb(s, [-0.02, 0.285, 0.07], [0, 0.14, L * 0.4], 0.0085); k.limb(i, [0, 0.13, L * 0.36], [-0.01, 0.2, L * 0.3], 0.014); for (const z of [L * 0.42]) k.rod(i, 0.017, 0.017, 0.07, [-0.02, 0.27, z], 'x', 16);
      k.box(d, 0.1, 0.12, 0.018, 0.005, [0, 0.07, L - 0.148]); k.box(d, 0.1, 0.02, 0.13, 0.005, [0, 0.014, L - 0.082]); for (const q of [-1, 1]) k.flank(d, [[L - 0.15, 0.004], [L - 0.15, 0.13], [L - 0.12, 0.13], [L - 0.02, 0.03], [L - 0.02, 0.004]], q * 0.044 - 0.006, q * 0.044 + 0.006, 0.0015);
      for (let q = -1.5; q < 2; q++) k.box(s, 0.014, 0.014, 0.034, 0.003, [q * 0.026, 0.014, L - 0.012]);
      return k.done();
    },
    /* a road barrier turning on its post: the striped arm, a counterweight behind the hinge, a lamp on the tip */
    barrier(m) {
      const k = moverKit(), r = red(), w = cream(), i = ink(), L = m.len;
      k.box(iron(), 0.17, 0.03, 0.17, 0.008, [0, 0.015, 0]); k.box(yellow(), 0.11, 0.25, 0.11, 0.016, [0, 0.15, 0]); k.box(i, 0.118, 0.012, 0.118, 0.004, [0, 0.235, 0]); k.box(cream(), 0.12, 0.03, 0.12, 0.012, [0, 0.288, 0]); k.box(i, 0.06, 0.07, 0.006, 0.003, [0, 0.17, 0.056]);
      banded(k, r, w, 0.072, 0.095, 0.092, 0.05, L - 0.012, Math.max(5, Math.round(L / 0.075) | 1)); k.box(i, 0.082, 0.02, L - 0.05, 0.004, [0, 0.036, (L + 0.05) / 2]); k.box(i, 0.088, 0.105, 0.018, 0.005, [0, 0.092, L - 0.008]);
      for (const q of [0.36, 0.86]) { k.rod(i, 0.012, 0.012, 0.02, [0, 0.146, L * q], 'y', 12); k.ball(lamp('#ff8a1c'), 0.021, [0, 0.166, L * q], undefined, 14); }
      return k.done();
    },
    /* a rolled steel joist on the move, bolted end plates and a stencilled stripe: it shuts a doorway */
    girder(m) {
      const k = moverKit(), s = paintOf('#c2402c', 0.46), i = iron(), L = m.len;
      k.box(s, 0.1, 0.022, L * 2, 0.003, [0, 0.013, 0]); k.box(s, 0.1, 0.022, L * 2, 0.003, [0, 0.169, 0]); k.box(s, 0.03, 0.15, L * 2 - 0.01, 0.002, [0, 0.091, 0]);
      for (let z = -1; z <= 1; z++) k.box(s, 0.094, 0.14, 0.014, 0.002, [0, 0.091, z * (L - 0.007)]);
      const n = Math.max(3, Math.round(L / 0.09)); for (let q = 0; q < n; q++) for (const x of [-1, 1]) { const z = -L + (q + 0.5) * L * 2 / n; k.ball(i, 0.009, [x * 0.019, 0.055, z], [0.7, 1, 1], 8); k.ball(i, 0.009, [x * 0.019, 0.125, z], [0.7, 1, 1], 8); k.ball(i, 0.0085, [x * 0.034, 0.181, z], [1, 0.6, 1], 8); }
      k.box(cream(), 0.034, 0.03, L * 0.7, 0.001, [0, 0.092, 0]);
      return k.done();
    },
    /* a sliding site gate: a striped bar in a steel frame */
    boom(m) {
      const k = moverKit(), i = iron(), L = m.len;
      banded(k, red(), cream(), 0.06, 0.1, 0.086, -L + 0.014, L - 0.014, Math.max(5, Math.round(L * 2 / 0.09) | 1));
      for (const y of [0.026, 0.146]) k.rod(i, 0.0125, 0.0125, L * 2 - 0.01, [0, y, 0], 'z', 12); for (const z of [-1, 1]) k.box(i, 0.086, 0.15, 0.018, 0.005, [0, 0.082, z * (L - 0.009)]);
      return k.done();
    },
    /* the wrecking ball: forged iron with its seam and lifting eye, a chain up to a hook */
    wreck(m) {
      const k = moverKit(), i = metalOf('#4d5057', 0.5), s = steel(), r = m.r, n = lumpNoise(3);
      k.lump(i, 14, (x, y, z) => r * (1 - 0.035 * n(x * 5, y * 5, z * 5) - 0.02 * n(x * 14, y * 14, z * 14)), [0, r, 0]); k.ringed(satinOf('#7d8189'), r * 0.985, 0.009, [0, r, 0], [Q90, 0, 0]);
      k.rod(s, 0.062, 0.046, 0.05, [0, r * 2 + 0.008, 0], 'y', 24); k.ringed(s, 0.03, 0.0095, [0, r * 2 + 0.054, 0]);
      for (let q = 0; q < 6; q++) k.ringed(s, 0.021, 0.0068, [0, r * 2 + 0.102 + q * 0.043, 0], [0, q % 2 ? 0 : Q90, 0], [0.8, 1.35, 1]); k.box(yellow(), 0.06, 0.07, 0.06, 0.012, [0, r * 2 + 0.375, 0]); k.box(ink(), 0.064, 0.014, 0.064, 0.004, [0, r * 2 + 0.375, 0]);
      return k.done();
    },
    /* a road roller: two steel drums that roll, a seat, a wheel and a roof */
    roller(m) {
      const g = new THREE.Group(), k = moverKit(), y = yellow(), i = ink(), r = m.r, R = r * 0.5;
      for (const s of [-1, 1]) { const d = moverKit(), st = metalOf('#b4bac2', 0.34), w = r * 1.45; d.rod(st, R, R, w, [0, 0, 0], 'x', 40); for (const e of [-1, 1]) { d.rod(i, R * 0.84, R * 0.84, 0.006, [e * w / 2, 0, 0], 'x', 30); for (let q = 0; q < 6; q++) { const a = q * Math.PI / 3; d.box(y, 0.008, R * 0.66, R * 0.16, 0.002, [e * (w / 2 + 0.003), Math.cos(a) * R * 0.42, Math.sin(a) * R * 0.42], [a, 0, 0]); } d.rod(st, 0.012, 0.012, 0.02, [e * (w / 2 + 0.006), 0, 0], 'x', 12); } moverRoll(g, moverPart(g, d, [0, R, s * r * 0.5]), R); }
      for (const s of [-1, 1]) k.box(y, 0.014, 0.03, r * 1.5, 0.006, [s * r * 0.83, R + 0.004, 0]); k.box(y, r * 1.1, r * 0.42, r * 0.66, 0.018, [0, R * 2 + r * 0.24, r * 0.42]); k.box(i, r * 0.8, r * 0.26, 0.006, 0.004, [0, R * 2 + r * 0.25, r * 0.75]); for (let q = 0; q < 4; q++) k.box(steel(), r * 0.7, 0.004, 0.004, 0.001, [0, R * 2 + r * (0.16 + q * 0.06), r * 0.775]);
      k.box(y, r * 1.1, 0.03, r * 0.8, 0.01, [0, R * 2 + 0.014, -r * 0.42]); k.box(i, r * 0.6, 0.03, r * 0.42, 0.012, [0, R * 2 + 0.07, -r * 0.5]); k.box(i, r * 0.6, 0.09, 0.026, 0.01, [0, R * 2 + 0.115, -r * 0.7]); k.limb(i, [0, R * 2 + r * 0.42, r * 0.12], [0, R * 2 + r * 0.7, -r * 0.08], 0.006); k.ringed(i, 0.03, 0.005, [0, R * 2 + r * 0.72, -r * 0.09], [Q90 - 0.5, 0, 0]);
      const top = R * 2 + r * 1.5; for (const x of [-1, 1]) for (const z of [-0.78, 0.2]) k.limb(steel(), [x * r * 0.5, R * 2, z * r], [x * r * 0.5, top, z * r], 0.006); k.box(red(), r * 1.24, 0.018, r * 1.3, 0.008, [0, top, -r * 0.29]); k.ball(lamp('#ff9a1f'), 0.015, [0, top + 0.02, -r * 0.3], undefined, 12);
      for (const x of [-1, 1]) k.ball(lamp('#fff3c8'), 0.011, [x * r * 0.38, R * 2 + r * 0.28, r * 0.76], [1, 1, 0.5], 12);
      g.add(k.done()); g.userData.turn = true; return g;
    },
    /* a mixer lorry: the drum turns on its slope, the wheels turn on the road */
    mixer(m) {
      const g = new THREE.Group(), k = moverKit(), d = moverKit(), i = ink(), c = cream(), rd = red(), r = m.r;
      for (const z of [0.62, -0.18, -0.62]) moverAxle(g, r * 0.25, r * 0.56, r * z, r * 0.24, rubber(), steel());
      k.box(i, r * 0.72, r * 0.16, r * 1.76, 0.008, [0, r * 0.36, 0]); k.box(rd, r * 1.16, r * 0.8, r * 0.5, 0.02, [0, r * 0.8, r * 0.66]); k.box(glass(), r * 0.96, r * 0.36, 0.012, 0.004, [0, r * 0.95, r * 0.912]); for (const s of [-1, 1]) { k.box(glass(), 0.012, r * 0.32, r * 0.28, 0.004, [s * r * 0.58, r * 0.95, r * 0.68]); k.ball(lamp('#fff3c8'), r * 0.07, [s * r * 0.42, r * 0.54, r * 0.92], [1, 1, 0.5], 12); k.box(rd, r * 0.2, r * 0.05, r * 1.1, 0.005, [s * r * 0.6, r * 0.56, -r * 0.4]); }
      k.box(steel(), r * 1.1, r * 0.1, r * 0.06, 0.004, [0, r * 0.42, r * 0.93]); k.box(c, r * 1.18, r * 0.06, r * 0.52, 0.008, [0, r * 1.22, r * 0.66]); k.box(i, r * 0.2, r * 0.9, r * 0.1, 0.006, [0, r * 0.85, -r * 0.8]); k.flank(steel(), [[-r * 0.98, r * 0.5], [-r * 0.76, r * 1.5], [-r * 0.7, r * 1.5], [-r * 0.9, r * 0.5]], -r * 0.13, r * 0.13);
      const R = r * 0.56, prof = [[0, -0.62], [0.5, -0.6], [0.72, -0.44], [1, -0.05], [0.98, 0.15], [0.55, 0.78], [0.5, 0.9], [0.4, 0.9], [0.4, 0.8]].map(([a, b]) => [a * R, b * r]);
      d.spin(c, prof, [0, 0, 0], undefined, undefined, 36); for (const [at, w] of [[-0.2, 0.9], [0.24, 0.93]]) d.ringed(rd, R * w, r * 0.05, [0, r * at, 0], [Q90, 0, 0]); for (let q = 0; q < 3; q++) { const pts = []; for (let u = 0; u <= 14; u++) { const v = u / 14, a = q * Math.PI * 2 / 3 + v * 2.6, rr = R * (v < 0.4 ? 0.74 + 0.27 * v / 0.4 : 1.01 - 0.45 * (v - 0.4) / 0.6); pts.push([Math.cos(a) * rr, r * (-0.44 + v * 1.2), Math.sin(a) * rr]); } d.tube(rd, pts, r * 0.03, 40); }
      const hold = new THREE.Group(); hold.position.set(0, r * 1.02, -r * 0.18); hold.rotation.x = -1.16; const drum = moverPart(hold, d); drum.userData.ch = { ry: [0, 1.6] }; g.add(hold, k.done()); return g;
    },
    /* a little dumper truck with its load of rubble */
    dumper(m) {
      const g = new THREE.Group(), k = moverKit(), y = yellow(), i = ink(), r = m.r, rock = mat('#8d7a62', { roughness: 1, flatShading: true });
      moverAxle(g, r * 0.34, r * 0.6, r * 0.52, r * 0.28, rubber(), amber()); moverAxle(g, r * 0.34, r * 0.6, -r * 0.5, r * 0.28, rubber(), amber());
      k.box(i, r * 0.7, r * 0.2, r * 1.7, 0.008, [0, r * 0.44, 0]); k.flank(y, [[-r * 0.98, r * 0.6], [-r * 0.94, r * 1.24], [r * 0.28, r * 1.36], [r * 0.12, r * 0.6]], -r * 0.7, r * 0.7, 0.006); k.box(i, r * 1.2, 0.01, r * 0.98, 0.002, [0, r * 1.31, -r * 0.34], [-0.1, 0, 0]);
      const q = rng32(8); for (let n = 0; n < 16; n++) k.rock(rock, r * (0.16 + q() * 0.14), n + 3, [(q() - 0.5) * r * 0.96, r * (1.32 + q() * 0.14), -r * 0.34 + (q() - 0.5) * r * 0.86], { cuts: 9, deep: 0.62 }, 2);
      k.box(y, r * 0.94, r * 0.8, r * 0.46, 0.018, [0, r * 0.98, r * 0.62]); k.box(glass(), r * 0.78, r * 0.36, 0.012, 0.004, [0, r * 1.14, r * 0.852]); for (const s of [-1, 1]) { k.box(glass(), 0.012, r * 0.32, r * 0.26, 0.004, [s * r * 0.47, r * 1.14, r * 0.62]); k.ball(lamp('#fff3c8'), r * 0.075, [s * r * 0.32, r * 0.72, r * 0.86], [1, 1, 0.5], 12); }
      k.box(i, r * 1.1, r * 0.16, r * 0.1, 0.005, [0, r * 0.42, r * 0.92]); k.box(y, r * 1.3, r * 0.06, r * 0.62, 0.006, [0, r * 1.43, r * 0.5]); k.ball(lamp('#ff9a1f'), r * 0.08, [0, r * 1.52, r * 0.6], undefined, 12);
      g.add(k.done()); g.userData.turn = true; return g;
    },
    /* a hydraulic bollard: a banded steel post that comes up through a hatch */
    pile(m) {
      const g = new THREE.Group(), k = moverKit(), y = yellow(), i = ink(), r = m.r, H = r * 1.9;
      k.rod(y, r * 0.985, r * 0.985, H, [0, H / 2, 0], 'y', 44); for (const q of [0.3, 0.66]) k.rod(i, r, r, H * 0.17, [0, H * q, 0], 'y', 44); k.spin(steel(), [[0, H + r * 0.16], [r * 0.6, H + r * 0.15], [r * 0.92, H + r * 0.08], [r, H], [r * 0.9, H - 0.004]]);
      k.ringed(lamp('#ff7a1c'), r * 0.62, r * 0.055, [0, H + r * 0.15, 0], [Q90, 0, 0]); for (let q = 0; q < 6; q++) k.ball(ink(), r * 0.05, [Math.cos(q * Math.PI / 3) * r * 0.36, H + r * 0.155, Math.sin(q * Math.PI / 3) * r * 0.36], [1, 0.5, 1], 8);
      moverRise(g, moverPart(g, k), H + r * 0.3, 1);
      const p = moverKit(); p.add(iron(), new THREE.RingGeometry(r * 1.02, r * 1.16, 44), [0, 0.0035, 0], [-Q90, 0, 0]); p.add(mat('#17181b', { roughness: 1 }), new THREE.CircleGeometry(r * 1.02, 44), [0, 0.003, 0], [-Q90, 0, 0]); g.add(p.done()); return g;
    },
  });
}
