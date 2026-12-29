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
/* crane jib: a yellow truss arm (the collision bar) on a red slewing hub with a little cab */
function c01Crane(m) {
  const g = new THREE.Group(), n = m.blades || 1, L = m.len * 2;
  for (let i = 0; i < n; i++) {
    const arm = new THREE.Group(); arm.rotation.y = i * Math.PI / n;
    arm.add(c01Box(0.1, 0.035, L, C01.yellow, 0, 0.13, 0), c01Box(0.1, 0.035, L, C01.yellow, 0, 0.045, 0));
    const ribs = Math.max(3, Math.round(L / 0.16));
    for (let k = 0; k <= ribs; k++) arm.add(c01Box(0.085, 0.07, 0.025, C01.yellowDown, 0, 0.088, -L / 2 + k * L / ribs));
    arm.add(c01Box(0.11, 0.12, 0.05, C01.red, 0, 0.09, L / 2 - 0.025), c01Box(0.11, 0.12, 0.05, C01.red, 0, 0.09, -L / 2 + 0.025));
    g.add(arm);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 16), mat(C01.red, { roughness: 0.5 })); hub.position.y = 0.13; hub.castShadow = true;
  g.add(hub, c01Box(0.12, 0.1, 0.12, C01.cream, 0, 0.31, 0), c01Box(0.13, 0.03, 0.13, C01.redDown, 0, 0.375, 0));
  return g;
}
/* boom barrier: a red and white striped bar a hair slimmer and lower than the girder it slides into,
   so the retracted part hides inside the wall instead of poking through it */
function c01Boom(m) {
  const g = new THREE.Group(), L = m.len * 2, n = Math.max(3, Math.round(L / 0.12) | 1);
  for (let k = 0; k < n; k++) g.add(c01Box(0.074, 0.13, L / n, k % 2 ? C01.cream : C01.red, 0, 0.065, -L / 2 + (k + 0.5) * L / n));
  return g;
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
/* wrecking ball: the iron ball is the collision disc; the shackle and the short chain hang above it */
function c01Wreck(m) {
  const g = new THREE.Group(), iron = mat('#4b4a52', { roughness: 0.45, metalness: 0.4 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(m.r, 24, 16), iron); ball.position.y = m.r; ball.castShadow = true;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.05, 14), mat(C01.red, { roughness: 0.5 })); cap.position.y = m.r * 2 + 0.01;
  g.add(ball, cap);
  for (let i = 0; i < 6; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 6, 12), iron); link.scale.y = 1.5;
    link.position.y = m.r * 2 + 0.07 + i * 0.062; link.rotation.y = i % 2 ? Math.PI / 2 : 0; link.castShadow = true; g.add(link);
  }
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
  mover: (m, look) => m.look === 'crane' ? c01Crane(m) : m.look === 'boom' ? c01Boom(m) : m.look === 'wreck' ? c01Wreck(m) : defaultMover(m, look),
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
