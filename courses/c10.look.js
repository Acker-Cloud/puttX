/* world 10, sky kingdom: grassy floating islands on earthy skirts and rock roots, cloud-white
   walls, golden gates and windmills, clouds drifting far below and a golden castle on the horizon. */
const C10_CROWN_SVG = '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="50" rx="26" ry="8" fill="#fffdf7"/><path d="M10 44 L14 16 L24 30 L32 10 L40 30 L50 16 L54 44 Z" fill="#ffd66e"/><rect x="10" y="40" width="44" height="8" rx="3" fill="#e9b640"/><circle cx="32" cy="27" r="4" fill="#ef7d6d"/><circle cx="14" cy="16" r="3.5" fill="#6fc0df"/><circle cx="50" cy="16" r="3.5" fill="#6fc0df"/><circle cx="32" cy="10" r="3.5" fill="#ef7d6d"/></svg>';
const C10_GOLD = '#ffd66e', C10_CLOUD = '#fffdf7';
/* a puff of low-poly spheres */
function c10Cloud(r, s) {
  const g = new THREE.Group(), m = mat(C10_CLOUD, { roughness: 1, flatShading: true, emissive: 0x6a6f78 }), n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const k = s * (0.5 + r() * 0.5), b = new THREE.Mesh(new THREE.IcosahedronGeometry(k, 1), m);
    b.position.set((i - (n - 1) / 2) * s * 0.75, (r() - 0.5) * s * 0.3, (r() - 0.5) * s * 0.6); b.scale.y = 0.7; g.add(b);
  }
  return g;
}
/* clouds drift far below the islands */
function c10Prop(r) {
  const g = new THREE.Group(), c = c10Cloud(r, 0.3 + r() * 0.35);
  c.position.y = -1.3 - r() * 1.2; g.add(c); g.userData.c10drift = { c, base: c.position.x, sp: 0.2 + r() * 0.3, ph: r() * 6.28 };
  return g;
}
/* a golden turret of the post's own radius under a coral cone roof */
function c10Spire(p) {
  const g = new THREE.Group(), top = p.top || 0.5, gold = mat(C10_GOLD, { roughness: 0.45, metalness: 0.2 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, top, 14), gold); body.position.y = top / 2;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 1.12, p.r * 1.12, 0.05, 14), mat(C10_CLOUD, { roughness: 0.6 })); band.position.y = top;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(p.r * 1.25, 0.24, 14), mat('#ef7d6d', { roughness: 0.5 })); roof.position.y = top + 0.145;
  body.castShadow = roof.castShadow = true; g.add(body, band, roof); return g;
}
/* the castle of three doors: a golden wall standing in the gap behind the tube doors (h.castle: x0, z0, x1, z1), an arch over each door */
function c10Castle(h) {
  const [x0, z0, x1, z1] = h.castle, g = new THREE.Group(), gold = mat(C10_GOLD, { roughness: 0.5, metalness: 0.15 }), y = groundH(h, h.tubes[0].a[0], h.tubes[0].a[1]);
  const keep = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1.05, z1 - z0), gold); keep.position.set((x0 + x1) / 2, y - 0.025, (z0 + z1) / 2); keep.castShadow = true; g.add(keep);
  for (let i = 0, n = Math.round((x1 - x0) / 0.3); i < n; i += 2) {
    const m = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) / n, 0.1, z1 - z0), gold); m.position.set(x0 + (i + 0.5) * (x1 - x0) / n, y + 0.55, (z0 + z1) / 2); m.castShadow = true; g.add(m);
  }
  for (const t of h.tubes) {
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.28), mat('#3a2c4f', { roughness: 1 })), arch = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20, 0, Math.PI), door.material);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 20, Math.PI), mat(t.color, { roughness: 0.5 }));
    for (const [o, dy, dz] of [[door, 0.14, 0.012], [arch, 0.28, 0.012], [rim, 0.28, 0.02]]) { o.position.set(t.a[0], y + dy, z0 - dz); o.rotation.y = Math.PI; g.add(o); }
  }
  for (const x of [x0, x1]) { const s = c10Spire({ r: 0.2, top: 1.25 }); s.position.set(x, y - 0.5, (z0 + z1) / 2); g.add(s); }
  return g;
}
function c10Post(p) {
  if (p.look === 'spire') return c10Spire(p);
  if (p.look !== 'cloud') return defaultPost(p, lookOf(10));
  const g = new THREE.Group(), m = mat(C10_CLOUD, { roughness: 1, flatShading: true }), top = p.top || 0.22;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, b = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r * 0.62, 1), m);
    b.position.set(Math.cos(a) * p.r * 0.4, top * 0.45, Math.sin(a) * p.r * 0.4); b.castShadow = true; g.add(b);
  }
  const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r * 0.6, 1), m); cap.position.y = top * 0.85; cap.castShadow = true; g.add(cap);
  return g;
}
WORLD_LOOK[10] = {
  felt: '#317a3b', wall: C10_CLOUD, ground: null, fog: true, sky: ['#4fa8ec', '#f4fbff'], flag: C10_GOLD, icon: C10_CROWN_SVG,
  ice: '#3f8fbf', fast: '#c0569e', push: '#5b7fd6', sand: '#8a6236', skirt: '#8a6538',
  jingle: [784, 988, 1175, 1568, 1976],
  prop: c10Prop,
  post: c10Post,
  decor(group, h) {
    /* rock roots: an upside-down square pyramid under every island wider than a bridge */
    const rock = mat('#6e5233', { roughness: 1, flatShading: true });
    for (const f of h.floors) {
      const xs = f.map(p => p[0]), zs = f.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), d = Math.max(...zs) - Math.min(...zs);
      /* skip bridges, and L shapes whose bounding box would stick a root out under open sky */
      const area = Math.abs(f.reduce((a, p, i) => { const q = f[(i + 1) % f.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
      if (Math.min(w, d) < 0.7 || area < w * d * 0.8) continue;
      /* nor an island with a corner cut off: the root's top would show past the slanted edge */
      const k = f.length === 4 ? 0.94 : 0.7, mx = (Math.max(...xs) + Math.min(...xs)) / 2, mz = (Math.max(...zs) + Math.min(...zs)) / 2;
      if ([[-1, -1], [1, -1], [1, 1], [-1, 1]].some(([sx, sz]) => !inPoly(f, mx + sx * w * k / 2, mz + sz * d * k / 2))) continue;
      /* the square pyramid is turned to line up with x and z first, then the wrap stretches it to the island, so it never pokes out past an edge */
      const deep = 0.6 + Math.min(w, d) * 0.5, root = new THREE.Mesh(new THREE.CylinderGeometry(0.7071, 0.06, deep, 4, 1), rock);
      root.rotation.y = Math.PI / 4;
      const wrap = new THREE.Group(); wrap.add(root); wrap.scale.set(w * k, 1, d * k);
      wrap.position.set(mx, -0.5 - deep / 2, mz);
      group.add(wrap);
    }
    /* a slanted island edge is drawn by a square grid and comes out saw-toothed: a slim trim along it hides the teeth */
    const trim = mat('#8a6538', { roughness: 1 });
    for (const f of h.floors) for (let i = 0; i < f.length; i++) {
      const [ax, az] = f[i], [bx, bz] = f[(i + 1) % f.length];
      if (Math.abs(bx - ax) < 0.01 || Math.abs(bz - az) < 0.01) continue;
      const cx = f.reduce((a, p) => a + p[0], 0) / f.length, cz = f.reduce((a, p) => a + p[1], 0) / f.length;
      const at = (x, z) => { const d = Math.hypot(cx - x, cz - z) || 1; return groundH(h, x + (cx - x) / d * 0.03, z + (cz - z) / d * 0.03) + 0.004; };
      const A = new THREE.Vector3(ax, at(ax, az), az), B = new THREE.Vector3(bx, at(bx, bz), bz);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, A.distanceTo(B)), trim);
      strip.position.copy(A).add(B).multiplyScalar(0.5); strip.lookAt(B); strip.receiveShadow = true; group.add(strip);
    }
    /* a gate that slides out past a bare bridge rides a golden rail, so it never hangs in the air */
    for (const m of h.movers) {
      if (m.kind !== 'gate') continue;
      const a = (m.ang || 0) * Math.PI / 180, ux = Math.sin(a), uz = Math.cos(a);
      const ends = [[m.ax - ux * m.len, m.az - uz * m.len], [m.ax + ux * m.len, m.az + uz * m.len], [m.bx - ux * m.len, m.bz - uz * m.len], [m.bx + ux * m.len, m.bz + uz * m.len]];
      if (ends.every(([x, z]) => onFloor(h, x, z))) continue;
      const along = ends.map(([x, z]) => x * ux + z * uz), lo = Math.min(...along), hi = Math.max(...along), mx = (m.ax + m.bx) / 2, mz = (m.az + m.bz) / 2;
      const off = mx * ux + mz * uz, y = groundH(h, mx, mz), gold = mat(C10_GOLD, { roughness: 0.4, metalness: 0.2 });
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, hi - lo + 0.06), gold);
      rail.position.set(mx + ux * ((lo + hi) / 2 - off), y - 0.03, mz + uz * ((lo + hi) / 2 - off)); rail.rotation.y = a; rail.castShadow = true; group.add(rail);
      for (const t of [lo - 0.03, hi + 0.03]) {
        const stop = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mat('#ef7d6d', { roughness: 0.5 }));
        stop.position.set(mx + ux * (t - off), y - 0.01, mz + uz * (t - off)); group.add(stop);
      }
    }
    if (h.castle) group.add(c10Castle(h));
    /* keep the drifting clouds out from behind the tee, where they would fill the aim view, and off each other */
    {
      const a0 = (h.aim0 || 0) * Math.PI / 180, fx = Math.sin(a0), fz = Math.cos(a0), kept = [];
      for (const o of group.children.filter(c => c.userData && c.userData.c10drift)) {
        const x = o.position.x, z = o.position.z, dx = x - h.tee[0], dz = z - h.tee[1], along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx);
        if ((along < 1 && along > -5 && side < 3) || kept.some(k => Math.hypot(k.position.x - x, k.position.z - z) < 1.1)) { group.remove(o); disposeGroup(o); } else kept.push(o);
      }
    }
    /* a golden castle on its own island far beyond the course */
    const pts = h.floors.flat(), cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, z1 = Math.max(...pts.map(p => p[1]));
    const castle = new THREE.Group(), gold = mat(C10_GOLD, { roughness: 0.5, metalness: 0.15 }), roof = mat('#ef7d6d', { roughness: 0.6 });
    const isle = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 0.3, 2.4, 7), rock); isle.position.y = -1.2;
    const lawn = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.12, 7), mat('#3a8a45', { roughness: 1 })); lawn.position.y = 0.06;
    const keep = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1.4), gold); keep.position.y = 0.8;
    castle.add(isle, lawn, keep);
    for (const [x, z, s] of [[-1, -0.8, 1], [1, -0.8, 1], [-1, 0.8, 0.9], [1, 0.8, 0.9], [0, 0, 1.4]]) {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 2.2 * s, 10), gold); tw.position.set(x, 1.1 * s, z);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.8, 10), roof); cone.position.set(x, 2.2 * s + 0.4, z);
      castle.add(tw, cone);
    }
    castle.position.set(cx + 7, -0.4, z1 + 14); castle.rotation.y = 0.4;
    group.add(castle);
    /* big soft clouds around the horizon */
    const r = rng32(1010), far = [];
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + r() * 0.4, c = c10Cloud(r, 1 + r() * 0.8);
      c.position.set(cx + Math.sin(a) * (22 + r() * 8), -2.5 + r() * 3, z1 / 2 + Math.cos(a) * (22 + r() * 8));
      group.add(c); far.push({ c, a, base: c.position.y });
    }
    group.userData.c10far = far;
  },
  tick(group, dt, t) {
    if (reducedMotion()) return;
    for (const o of group.children) {
      const d = o.userData && o.userData.c10drift;
      if (d) { d.c.position.x = d.base + Math.sin(t * d.sp * 0.3 + d.ph) * 0.6; d.c.position.y += Math.sin(t * d.sp + d.ph) * dt * 0.03; }
    }
    for (const f of group.userData.c10far || []) f.c.position.y = f.base + Math.sin(t * 0.25 + f.a * 3) * 0.25;
  },
};

/* ---- what moves among the clouds (see MOVER_LOOKS in game.js) ---- */
{
  const gold = (r = 0.26) => metalOf('#f0bd48', r, { metalness: 0.75 }), ivory = () => paintOf('#fbf6ea', 0.38), canvas = (c = '#fff8e8') => mat(c, { roughness: 0.9, side: THREE.DoubleSide }), leaf = (c = '#3f8f43') => mat(c, { roughness: 0.85 }), soft = (c = '#ffffff') => mat(c, { roughness: 0.95 }), ink = () => paintOf('#1a1420', 0.08), petal = c => paintOf(c, 0.42), stone = (c = '#e8e0d2') => texturedOf(GEAR_TEX.stone(), c, 0.85), glass = (c, o) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, transparent: true, opacity: o, side: THREE.DoubleSide, clearcoat: 1 });
  /* a small rose: a bud and two whorls of petals */
  const rose = (k, m, x, y, z, r) => { k.ball(m, r * 0.6, [x, y, z], undefined, 9); for (let i = 0; i < 5; i++) k.ball(m, r * 0.5, [x + Math.sin(i * 1.257) * r * 0.55, y + Math.cos(i * 1.257) * r * 0.55, z], [1, 1, 0.7], 8); };
  Object.assign(MOVER_LOOKS, {
    /* a mill of the islands: spars on a white tower, a canvas sail standing on each */
    sails(m) {
      const k = moverKit(), L = m.len, n = m.blades || 1, C = ['#fff8e8', '#e8584a', '#fff8e8', '#3f9fd8'].map(c => canvas(c)), w = ivory(), g = gold();
      for (let b = 0; b < n; b++) { k.turn(b * Math.PI / n); k.box(w, 0.1, 0.078, L * 2 - 0.05, 0.014, [0, 0.046, 0]); k.box(g, 0.103, 0.014, L * 2 - 0.05, 0.004, [0, 0.05, 0]); for (const e of [-1, 1]) { k.ball(g, 0.05, [0, 0.047, e * (L - 0.05)], [1, 0.9, 1], 18); const l = L - 0.17, c = C[(b * 2 + (e > 0 ? 1 : 0)) % 4]; k.skin(c, 6, 10, (v, a) => { const u = a, z = 0.1 + u * l, top = 0.2 * (1 - u) + 0.03 * u, y = 0.088 + (1 - v) * top, q = Math.sin(v * Math.PI) * Math.sin(Math.min(1, u * 1.4) * Math.PI) * 0.045; return [e * q, y, e * z]; }, 0, 1); k.strut(w, [0, 0.088, e * 0.1], [0, 0.3, e * 0.09], 0.005); k.strut(w, [0, 0.292, e * 0.1], [0, 0.118, e * (L - 0.07)], 0.0032); } }
      k.turn(0); k.spin(stone('#f4eee2'), [[0.092, 0], [0.076, 0.2], [0.082, 0.22], [0.07, 0.232]], undefined, undefined, undefined, 28); k.add(petal('#3f7fd0'), new THREE.ConeGeometry(0.094, 0.13, 28), [0, 0.294, 0]); k.ball(g, 0.018, [0, 0.365, 0], undefined, 14); k.ringed(g, 0.086, 0.007, [0, 0.228, 0], [Q90, 0, 0]); for (let i = 0; i < 4; i++) { k.turn(i * Q90 + 0.785); k.box(litOf('#ffd98a', 0.8), 0.022, 0.034, 0.006, 0.002, [0, 0.165, 0.08]); } return k.done();
    },
    /* a bumblebee at grass height, going round and round its flower */
    bee(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, y = mat('#ffc526', { roughness: 0.92 }), b = mat('#2a2028', { roughness: 0.92 }), n = lumpNoise(4), Y = r * 0.72, fuzz = (x, yy, z) => 1 + 0.04 * n(x * 16, yy * 16, z * 16);
      for (let i = 0; i < 6; i++) { const z0 = -0.98 + i * 0.29, z1 = z0 + 0.3; k.skin(i % 2 ? y : b, 5, 34, (v, a) => { const z = z0 + (z1 - z0) * v, q = Math.sqrt(Math.max(0, 1 - z * z)) * 0.8 * fuzz(Math.sin(a), z * 2, Math.cos(a)) + 0.004; return [Math.sin(a) * q * r, Y + Math.cos(a) * q * r * 0.96, z * r]; }); } k.lump(y, 10, (x, yy, z) => r * 0.66 * fuzz(x, yy, z), [0, Y, r * 0.42]); k.ball(b, r * 0.42, [0, Y, r * 0.78], [1.05, 1, 0.85], 22);
      moverEyes(k, r * 0.19, Y + r * 0.1, r * 1.02, r * 0.22, { white: '#ffffff' }); k.wire(paintOf('#ff9a8a', 0.3), [[-r * 0.1, Y - r * 0.16, r * 1.12], [0, Y - r * 0.21, r * 1.14], [r * 0.1, Y - r * 0.16, r * 1.12]], r * 0.024, 8, 6); for (const s of [-1, 1]) { k.wire(b, [[s * r * 0.14, Y + r * 0.36, r * 0.9], [s * r * 0.22, Y + r * 0.7, r * 1.0], [s * r * 0.36, Y + r * 0.86, r * 1.16]], r * 0.032, 10, 6); k.ball(b, r * 0.07, [s * r * 0.37, Y + r * 0.88, r * 1.18], undefined, 9); for (const z of [-0.2, 0.1, 0.4]) k.limb(b, [s * r * 0.4, Y - r * 0.6, z * r], [s * r * 0.5, Y - r * 0.68, (z - 0.1) * r], r * 0.05); k.ball(y, r * 0.14, [s * r * 0.5, Y - r * 0.6, -r * 0.12], undefined, 10); } k.cone(b, r * 0.07, r * 0.2, [0, Y, -r * 1.02], [-Q90, 0, 0], 8);
      const o = moverPart(g, k); o.userData.ch = { py: [0, 0, r * 0.08, 5.2, 0], rz: [0, 0, 0.06, 3.1, 1] }; for (const s of [-1, 1]) { const w = moverKit(), t = glass('#dff2ff', 0.55); w.add(t, new THREE.SphereGeometry(1, 16, 8), [s * r * 0.56, r * 0.08, -r * 0.1], [0, s * 0.35, 0], [r * 0.6, r * 0.02, r * 0.34]); w.add(t, new THREE.SphereGeometry(1, 14, 8), [s * r * 0.42, r * 0.04, -r * 0.42], [0, s * 0.8, 0], [r * 0.4, r * 0.018, r * 0.24]); moverPart(o, w, [s * r * 0.14, Y + r * 0.72, r * 0.14]).userData.ch = { rz: [s * 0.35, 0, 0.5, 31, s > 0 ? 0 : Math.PI] }; } return g;
    },
    /* a tulip that comes up, opens for a moment and thinks better of it */
    tulip(m) {
      const g = new THREE.Group(), all = new THREE.Group(), r = m.r, k = moverKit(), c = ['#e8384f', '#ffb52a', '#c04fd0', '#ff7fae'][Math.floor(Math.abs(m.x * 5 + m.z * 3)) % 4], p = petal(c), d = petal(new THREE.Color(c).multiplyScalar(0.72).getStyle()), l = leaf(), st = mat('#ffd84a', { roughness: 0.7 });
      const cup = v => 0.99 - 0.1 * v - 0.3 * Math.max(0, v - 0.55) ** 1.5 * 2; k.spin(l, [[r * 0.5, 0], [r * 0.985, 0], [r * 0.98, r * 0.24], [r * 0.9, r * 0.36], [0, r * 0.36]]); for (let i = 0; i < 6; i++) { const o = i % 2, a0 = i * Math.PI / 3, w = 0.66, sc = o ? 0.93 : 1; k.skin(o ? d : p, 12, 10, (v, a) => { const u = a / w, t = 1 - v, y = 0.28 + t * (2.0 - u * u * 0.95 * t), q = cup(t) * sc * (1 - 0.05 * u * u) + (t > 0.8 ? (t - 0.8) * 0.5 : 0); return [Math.sin(a0 + a) * q * r, y * r, Math.cos(a0 + a) * q * r]; }, -w, w); }
      p.side = d.side = THREE.DoubleSide; k.ball(d, r * 0.8, [0, r * 0.6, 0], [1, 0.5, 1], 18); for (let i = 0; i < 6; i++) { k.strut(leaf('#a8c65a'), [Math.sin(i * 1.047) * r * 0.16, r * 0.8, Math.cos(i * 1.047) * r * 0.16], [Math.sin(i * 1.047) * r * 0.3, r * 1.62, Math.cos(i * 1.047) * r * 0.3], r * 0.03); k.ball(st, r * 0.08, [Math.sin(i * 1.047) * r * 0.3, r * 1.68, Math.cos(i * 1.047) * r * 0.3], [0.8, 1.7, 0.8], 8); }
      all.add(k.done()); g.add(all); moverRise(g, all, r * 2.7); const b = moverKit(), q = rng32(6); b.add(mat('#4a3322', { roughness: 1 }), new THREE.CircleGeometry(r * 1.03, 30), [0, 0.003, 0], [-Q90, 0, 0]); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; b.skin(l, 8, 4, (v, u) => { const t = 1 - v, w = Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) * 0.2 * u, o = 1.04 + t * 0.62; return [(Math.sin(a) * o + Math.cos(a) * w) * r, (0.02 + Math.sin(t * 2.6) * 0.34 - Math.abs(u) * 0.02) * r, (Math.cos(a) * o - Math.sin(a) * w) * r]; }, -1, 1); } l.side = THREE.DoubleSide; for (let i = 0; i < 10; i++) b.rock(mat('#6a4a30', { roughness: 1, flatShading: true }), r * (0.1 + q() * 0.06), i + 2, [Math.sin(i * 0.628) * r * 1.06, r * 0.01, Math.cos(i * 0.628) * r * 1.06], undefined, 1); g.add(b.done()); return g;
    },
    /* a white garden gate on its post, roses up the hinge, swinging in the breeze */
    wicket(m) {
      const k = moverKit(), L = m.len, w = ivory(), g = gold(), n = Math.max(4, Math.round(L / 0.066)), d = (L - 0.05) / n, l = leaf(), p = petal('#ff7fae'), y = petal('#ffd25a');
      k.box(w, 0.078, 0.31, 0.078, 0.01, [0, 0.155, 0]); k.box(g, 0.092, 0.018, 0.092, 0.005, [0, 0.314, 0]); k.ball(g, 0.034, [0, 0.352, 0], undefined, 18); for (const h of [0.052, 0.186]) k.box(w, 0.098, 0.036, L - 0.034, 0.007, [0, h, L / 2 + 0.015]); for (let i = 0; i < n; i++) { const z = 0.05 + (i + 0.5) * d, h = 0.2 + 0.05 * Math.sin((i + 0.5) / n * Math.PI); k.box(w, 0.03, h, d * 0.66, 0.006, [0, h / 2 + 0.01, z]); k.add(w, new THREE.CylinderGeometry(0.0, d * 0.46, 0.036, 4), [0, h + 0.026, z], [0, Math.PI / 4, 0], [0.62, 1, 1]); }
      const a = Math.atan2(0.134, L - 0.12); for (const x of [-1, 1]) { k.box(w, 0.012, 0.03, Math.hypot(0.134, L - 0.12), 0.003, [x * 0.03, 0.119, L / 2 + 0.02], [-a, 0, 0]); for (const h of [0.052, 0.186]) k.box(g, 0.006, 0.016, 0.1, 0.002, [x * 0.049, h, 0.075]); k.ringed(g, 0.022, 0.0055, [x * 0.051, 0.122, L - 0.045], [0, Q90, 0]); }
      k.wire(l, Array.from({ length: 12 }, (_, i) => [Math.sin(i * 1.1) * 0.05, 0.02 + i * 0.027, Math.cos(i * 1.1) * 0.05]), 0.006, 50, 5); for (let i = 0; i < 16; i++) { const t = i * 0.72, h = 0.03 + i * 0.018; k.add(l, new THREE.SphereGeometry(1, 7, 5), [Math.sin(t) * 0.056, h, Math.cos(t) * 0.056], [0.3, t, 0], [0.016, 0.007, 0.024]); if (i % 3 === 1) rose(k, i % 2 ? p : y, Math.sin(t) * 0.062, h + 0.01, Math.cos(t) * 0.062, 0.015); } return k.done();
    },
    /* a palace gate: gilded bars, spearheads, a crown in the middle */
    goldgate(m) {
      const k = moverKit(), L = m.len, g = gold(), d = gold(0.42), n = Math.max(4, Math.round(L * 2 / 0.066)), s = (L * 2 - 0.03) / n, r = petal('#c22a4a'), H = z => 0.21 + 0.05 * Math.cos(z / L * Q90);
      for (const y of [0.018, 0.092, 0.182]) k.box(d, y < 0.05 ? 0.1 : 0.062, y < 0.05 ? 0.034 : 0.018, L * 2 - 0.004, 0.005, [0, y, 0]); for (let i = 0; i <= n; i++) { const z = -L + 0.015 + i * s; k.rod(g, 0.0105, 0.0105, H(z), [0, H(z) / 2, z], 'y', 10); k.add(g, new THREE.OctahedronGeometry(0.018, 0), [0, H(z) + 0.016, z], undefined, [0.6, 1.5, 0.75]); k.ball(d, 0.0145, [0, H(z) - 0.01, z], [1, 0.6, 1], 10); if (i < n) for (const x of [-1, 1]) k.ringed(g, s * 0.36, 0.0052, [x * 0.026, 0.055, z + s / 2], [0, Q90, 0]); }
      for (const z of [-1, 1]) k.box(d, 0.094, 0.2, 0.026, 0.006, [0, 0.1, z * (L - 0.014)]); for (const x of [-1, 1]) { k.rod(ivory(), 0.05, 0.05, 0.012, [x * 0.032, 0.137, 0], 'x', 30); k.ringed(g, 0.05, 0.007, [x * 0.037, 0.137, 0], [0, Q90, 0]); k.flank(g, [[-0.03, 0.118], [0.03, 0.118], [0.036, 0.158], [0.016, 0.139], [0, 0.166], [-0.016, 0.139], [-0.036, 0.158]], x * 0.041 - 0.004, x * 0.041 + 0.004, 0.001); for (const z of [-0.018, 0, 0.018]) k.ball(r, 0.0052, [x * 0.0465, 0.126, z], undefined, 8); } return k.done();
    },
    /* a swan with somewhere to be: it glides, waits, glides back */
    swan(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, w = mat('#fdfcf8', { roughness: 0.55 }), o = paintOf('#ff8a1f', 0.3), b = ink();
      k.lump(w, 14, (x, y, z) => r * (1 - 0.12 * Math.max(0, z)), [0, r * 0.52, -r * 0.04], undefined, [0.84, 0.54, 1.02]); k.skin(w, 8, 12, (v, u) => { const t = 1 - v; return [u * r * 0.4 * (1 - t * 0.55), r * (0.62 + t * 0.6 - 0.06 * u * u), -r * (0.66 + t * 0.62)]; }, -1, 1); w.side = THREE.DoubleSide;
      const N = [[0, 0.6, 0.66], [0, 1.0, 0.98], [0, 1.45, 0.88], [0, 1.88, 0.62], [0, 2.16, 0.66], [0, 2.2, 0.88]].map(p => p.map(v => v * r)); k.tube(w, N, r * 0.155, 30); k.ball(w, r * 0.225, [0, r * 2.18, r * 0.94], [0.92, 0.92, 1.15], 20); k.cone(o, r * 0.11, r * 0.36, [0, r * 2.1, r * 1.3], [Q90 + 0.12, 0, 0], 12, [1.15, 1, 0.7]); k.ball(b, r * 0.09, [0, r * 2.2, r * 1.16], [1.2, 0.7, 0.7], 10); for (const s of [-1, 1]) k.ball(b, r * 0.042, [s * r * 0.17, r * 2.25, r * 1.04], undefined, 9);
      for (const s of [-1, 1]) { const f = moverKit(); for (let i = 0; i < 5; i++) f.add(w, new THREE.SphereGeometry(1, 16, 10), [s * r * (0.1 + i * 0.012), r * (0.16 + i * 0.085), -r * (0.18 + i * 0.17)], [0.32 + i * 0.09, s * 0.12, 0], [r * 0.12, r * (0.3 - i * 0.022), r * (0.62 - i * 0.045)]); const q = moverPart(g, f, [s * r * 0.66, r * 0.52, r * 0.18]); q.userData.ch = { rz: [0, 0, 0.1, 2.1, s > 0 ? 0 : Math.PI] }; } k.spin(petal('#f7c948'), [[r * 0.17, r * 0.02], [r * 0.2, r * 0.09], [r * 0.18, r * 0.13]], [0, r * 1.42, r * 0.83], [0.4, 0, 0]);
      const c = moverPart(g, k); c.userData.ch = { rz: [0, 0, 0.035, 1.7, 0] }; g.userData.turn = true; return g;
    },
    /* a balloon that has come down for a look: wicker basket, eight silk gores, gold ropes */
    balloon(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, B = mat('#b9834a', { roughness: 0.9 }), D = mat('#8a5a2e', { roughness: 0.9 }), C = ['#e8485a', '#fff6e2', '#3f9fd8', '#fff6e2'].map(c => paintOf(c, 0.4)), o = gold(), R = r * 1.45, y0 = r * 3.25;
      k.rod(B, r * 0.88, r * 0.985, r * 0.92, [0, r * 0.47, 0], 'y', 32); for (let i = 0; i < 5; i++) k.ringed(i % 2 ? D : B, r * (0.895 + i * 0.023), r * 0.05, [0, r * (0.1 + i * 0.19), 0], [Q90, 0, 0]); for (let i = 0; i < 20; i++) k.strut(D, [Math.sin(i * 0.314) * r * 0.9, r * 0.03, Math.cos(i * 0.314) * r * 0.9], [Math.sin(i * 0.314) * r * 1.0, r * 0.92, Math.cos(i * 0.314) * r * 1.0], r * 0.026, r * 0.026, 5); k.ringed(petal('#8a2f4a'), r * 0.97, r * 0.085, [0, r * 0.94, 0], [Q90, 0, 0]); k.rod(D, r * 0.85, r * 0.85, r * 0.04, [0, r * 0.7, 0], 'y', 26); for (let i = 0; i < 4; i++) { const a = i * Q90 + 0.785; k.ball(mat('#6f5a3c', { roughness: 0.95 }), r * 0.16, [Math.sin(a) * r * 1.05, r * 0.62, Math.cos(a) * r * 1.05], [1, 1.35, 1], 10); }
      const e = moverKit(), P = v => { const t = v * Math.PI * 0.86; return [Math.sin(t) * R * (1 - 0.1 * v), y0 + Math.cos(t) * R * 1.08]; }; for (let i = 0; i < 12; i++) e.skin(C[i % 4], 18, 5, (v, a) => { const [q, y] = P(v), u = (a - i * Math.PI / 6) / (Math.PI / 6), f = q * (0.95 + 0.05 * Math.sin(u * Math.PI)); return [Math.sin(a) * f, y, Math.cos(a) * f]; }, i * Math.PI / 6, (i + 1) * Math.PI / 6); const [mq, my] = P(1); e.ringed(o, mq, r * 0.05, [0, my, 0], [Q90, 0, 0]); e.ball(o, r * 0.1, [0, y0 + R * 1.09, 0], undefined, 12); e.ringed(o, R * 0.965, r * 0.035, [0, y0 + R * 0.02, 0], [Q90, 0, 0]);
      for (let i = 0; i < 8; i++) { const a = i * 0.785; e.strut(o, [Math.sin(a) * r * 0.95, r * 0.94, Math.cos(a) * r * 0.95], [Math.sin(a) * mq, my, Math.cos(a) * mq], r * 0.018, r * 0.018, 5); } e.add(litOf('#ff9a2a', 1.6), new THREE.ConeGeometry(r * 0.16, r * 0.5, 10), [0, r * 1.45, 0]); e.rod(o, r * 0.12, r * 0.16, r * 0.14, [0, r * 1.16, 0], 'y', 14); const all = moverPart(g, k); moverPart(all, e).userData.ch = { rz: [0, 0, 0.045, 1.3, 0], rx: [0, 0, 0.04, 1.7, 1] }; return g;
    },
    /* a clipped hedge that has learnt to walk: planter on gilt feet, roses, a ball at each end */
    hedge(m) {
      const k = moverKit(), L = m.len, a = leaf('#2f7a3a'), b = leaf('#4a9a4c'), p = petal('#ff7fae'), y = petal('#fff0b8'), c = stone('#f2eadc'), g = gold(), q = rng32(Math.round(L * 90)), n = lumpNoise(5);
      k.box(c, 0.1, 0.07, L * 2 - 0.004, 0.006, [0, 0.043, 0]); k.box(g, 0.103, 0.01, L * 2 - 0.002, 0.003, [0, 0.074, 0]); for (const x of [-1, 1]) for (let i = 0; i < Math.round(L / 0.05); i++) k.ball(g, 0.006, [x * 0.05, 0.042, -L + 0.03 + i * (L * 2 - 0.06) / (Math.round(L / 0.05) - 1)], undefined, 7);
      const box = (u, w, h) => { const e = 5; return 1 / (Math.abs(u[0] / w) ** e + Math.abs(u[1] / h) ** e + Math.abs(u[2] / (L - 0.012)) ** e) ** (1 / e); }; k.lump(a, 24, (x, yy, z) => box([x, yy, z], 0.05, 0.072) * (1 + 0.1 * n(x * 9 + z * 30 * L, yy * 9, z * 34 * L) - 0.05), [0, 0.145, 0]);
      const N = Math.round(L * 210); for (let i = 0; i < N; i++) { const z = (q() * 2 - 1) * (L - 0.02), t = q() * Math.PI * 1.5 - Math.PI * 0.25, X = Math.cos(t), Y = Math.sin(t), e = 1 / Math.max(Math.abs(X), Math.abs(Y)); k.add(i % 3 ? b : a, new THREE.OctahedronGeometry(0.0095, 0), [X * e * 0.049, 0.145 + Y * e * 0.071, z], [q() * 3, q() * 3, 0], [1, 0.55, 1.5]); } for (let i = 0; i < Math.round(L * 34); i++) { const s = q() < 0.5 ? -1 : 1, z = (q() * 2 - 1) * (L - 0.05), h = 0.1 + q() * 0.09, r = 0.0125; const m2 = i % 3 ? p : y; k.ball(m2, r * 0.75, [s * 0.053, h, z], undefined, 8); for (let j = 0; j < 5; j++) k.ball(m2, r * 0.5, [s * 0.053, h + Math.cos(j * 1.257) * r * 0.65, z + Math.sin(j * 1.257) * r * 0.65], [0.7, 1, 1], 7); }
      for (const e of [-1, 1]) k.lump(b, 9, (x, yy, z) => 0.05 * (0.95 + 0.12 * n(x * 9, yy * 9, z * 9)), [0, 0.262, e * (L - 0.052)]); return k.done();
    },
    /* a small cloud, half asleep, drifting to and fro */
    cloud(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, w = soft('#ffffff'), s = soft('#dfe9f7'), i = ink(), n = lumpNoise(8), puff = (a, x, y, z, q = w) => k.lump(q, 8, (X, Y, Z) => a * r * (0.97 + 0.06 * n(X * 3, Y * 3, Z * 3)), [x * r, y * r, z * r]);
      puff(0.52, 0, 0.5, 0, s); for (let j = 0; j < 7; j++) { const a = j * 0.8976; puff(0.42 + (j % 2) * 0.05, Math.sin(a) * 0.55, 0.44, Math.cos(a) * 0.55, j % 3 ? w : s); } puff(0.56, -0.12, 0.98, -0.05); puff(0.42, 0.42, 0.86, 0.02); puff(0.36, -0.5, 0.82, 0.05); puff(0.38, 0.1, 1.34, -0.1);
      for (const e of [-1, 1]) { k.add(i, new THREE.TorusGeometry(r * 0.1, r * 0.024, 6, 14, Math.PI), [e * r * 0.24, r * 0.62, r * 0.985], [0.1, e * 0.2, Math.PI]); k.ball(soft('#ffb6c4'), r * 0.09, [e * r * 0.42, r * 0.47, r * 0.92], [1.2, 0.7, 0.4], 10); } k.ball(i, r * 0.05, [0, r * 0.44, r * 1.0], [1, 0.9, 0.5], 9);
      const b = moverPart(g, k); b.userData.ch = { py: [0, 0, r * 0.05, 1.7, 0], rz: [0, 0, 0.05, 1.1, 1] }; const z = moverKit(), q = gold(); z.flank(q, Array.from({ length: 10 }, (_, j) => { const a = j * Math.PI / 5, e = j % 2 ? 0.045 : 0.1; return [Math.sin(a) * e * r * 2, Math.cos(a) * e * r * 2]; }), -r * 0.03, r * 0.03, 0.001); const st = moverPart(b, z, [r * 0.52, r * 1.62, 0]); st.userData.ch = { ry: [0, 1.6], py: [r * 1.62, 0, r * 0.08, 2.2, 0] }; return g;
    },
  });
}
