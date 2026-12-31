/* course 2 look, desert canyon: every hole stands on a striped sandstone mesa over a canyon floor,
   saguaro and boulder posts, rolling tumbleweeds, buttes on an orange horizon. */
const C2_SUN_SVG = '<svg viewBox="0 0 64 64"><g stroke="#f0a43a" stroke-width="5" stroke-linecap="round"><path d="M32 4 V12 M32 52 V60 M4 32 H12 M52 32 H60 M12 12 L18 18 M46 46 L52 52 M12 52 L18 46 M46 18 L52 12"/></g><circle cx="32" cy="32" r="14" fill="#ffd66e" stroke="#f0a43a" stroke-width="3"/></svg>';
const C2_CANYON_Y = -2.2;
const C2_STRATA = ['#c8693e', '#d9824f', '#b9583a', '#e09a62'];
function c2Saguaro(r, top, green = '#4e9a45') {
  const g = new THREE.Group(), m = mat(green, { roughness: 0.75 }), hgt = Math.max(top, r * 2.4);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, hgt, 14), m); trunk.position.y = hgt / 2;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), m); cap.position.y = hgt;
  trunk.castShadow = cap.castShadow = true; g.add(trunk, cap);
  /* two short arms up high, clear of a rolling ball */
  for (const [s, y0] of [[1, 0.55], [-1, 0.7]]) {
    const ar = r * 0.55, out = new THREE.Mesh(new THREE.CylinderGeometry(ar, ar, r * 0.9, 10), m);
    out.rotation.z = Math.PI / 2; out.position.set(s * r * 1.35, hgt * y0, 0);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(ar, ar, hgt * 0.32, 10), m); up.position.set(s * r * 1.75, hgt * y0 + hgt * 0.16, 0);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(ar, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), m); tip.position.set(s * r * 1.75, hgt * y0 + hgt * 0.32, 0);
    out.castShadow = up.castShadow = true; g.add(out, up, tip);
  }
  const flower = new THREE.Mesh(new THREE.SphereGeometry(r * 0.35, 8, 6), mat('#ef7d6d')); flower.position.y = hgt + r * 0.7; g.add(flower);
  return g;
}
function c2Boulder(r, seed, color = '#c8693e') {
  const g = new THREE.Group(), m = rockMesh(r, seed, mat(color, { roughness: 1, flatShading: true })); m.position.y = r * 0.6; m.userData.r = r; g.add(m); return g;
}
/* a pinball pop bumper: the cream body is what the ball strikes, the red cap overhangs it above ball height */
function c2Bumper(p) {
  const g = new THREE.Group(), top = p.top || 0.24;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, top * 0.7, 20), mat('#fffdf7', { roughness: 0.4 })); body.position.y = top * 0.35;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 1.22, p.r * 1.12, top * 0.3, 20), mat('#ef7d6d', { roughness: 0.4 })); cap.position.y = top * 0.85;
  const stud = new THREE.Mesh(new THREE.SphereGeometry(p.r * 0.4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffd66e', { roughness: 0.4 })); stud.position.y = top;
  body.castShadow = cap.castShadow = true; g.add(body, cap, stud);
  return g;
}
function c2Butte(r, w, hgt) {
  /* a flat-topped sandstone tower in strata, rising from the canyon floor */
  const g = new THREE.Group(), n = C2_STRATA.length;
  for (let i = 0; i < n; i++) {
    const k = 1 - i * 0.07, s = new THREE.Mesh(new THREE.CylinderGeometry(w * k * 0.96, w * k, hgt / n, 7), mat(C2_STRATA[(i + Math.floor(r() * 4)) % n], { roughness: 1, flatShading: true }));
    s.position.y = C2_CANYON_Y + hgt / n * (i + 0.5); g.add(s);
  }
  return g;
}
/* a rock outcrop filling a closed ring of rails: a sandstone block in two strata, inside the rails */
function c2Outcrop(w, h) {
  const g = new THREE.Group(), n = w.length - 1, pts = w.slice(0, n), cx = pts.reduce((a, p) => a + p[0], 0) / n, cz = pts.reduce((a, p) => a + p[1], 0) / n;
  const lo = Math.min(...pts.map(p => groundH(h, p[0], p[1]))), hi = Math.max(...pts.map(p => groundH(h, p[0], p[1])));
  [[0.92, lo, hi + 0.2 - lo, C2_STRATA[0]], [0.72, hi + 0.2, 0.13, C2_STRATA[1]]].forEach(([k, y, depth, color]) => {
    const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(cx + (x - cx) * k, -(cz + (z - cz) * k))));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), mat(color, { roughness: 1, flatShading: true }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.castShadow = m.receiveShadow = true; g.add(m);
  });
  return g;
}
/* scenery tidy: scatterProps only spaces prop centres from the course, so drop any prop whose footprint
   would touch a mesa side or another prop */
function c2Tidy(group, h) {
  const edges = h.segs.slice();
  for (const f of h.floors) f.forEach((p, i) => { const q = f[(i + 1) % f.length]; edges.push([p[0], p[1], q[0], q[1]]); });
  const kept = [];
  for (const o of group.children.slice()) {
    const r = o.userData.c2r;
    if (r === undefined) continue;
    const x = o.position.x, z = o.position.z;
    const nearEdge = edges.some(s => { const c = closestOnSeg(s[0], s[1], s[2], s[3], x, z); return Math.hypot(x - c[0], z - c[1]) < r + 0.12; });
    const nearProp = kept.some(k => Math.hypot(x - k.position.x, z - k.position.z) < r + k.userData.c2r + 0.1);
    /* and nothing tall in the aim camera's frame round the tee */
    const nearTee = Math.hypot(x - h.tee[0], z - h.tee[1]) < 2.4;
    if (nearEdge || nearProp || nearTee) { group.remove(o); disposeGroup(o); } else kept.push(o);
  }
}
WORLD_LOOK[2] = {
  felt: '#4b7a3a', wall: '#f0b878', ground: null, fog: true, sky: ['#e8763c', '#ffd49a'], flag: '#6fc0df', icon: C2_SUN_SVG,
  sand: '#a86d38', water: '#2f86c8', fast: '#8a5a32', skirt: '#c8693e', tube: '#6e5233', push: '#e9a23b',
  jingle: [440, 554, 659, 831, 880],
  prop(r) {
    const g = new THREE.Group(), k = r();
    const o = k < 0.5 ? c2Saguaro(0.06 + r() * 0.04, 0.45 + r() * 0.4, r() < 0.5 ? '#4e9a45' : '#438a3b')
      : k < 0.85 ? c2Boulder(0.18 + r() * 0.25, Math.floor(r() * 1e6), C2_STRATA[Math.floor(r() * 4)]) : c2Butte(r, 0.3 + r() * 0.25, 0.9 + r() * 0.6);
    if (k < 0.85) o.position.y = C2_CANYON_Y;
    /* footprint radius, for c2Tidy: saguaro arms reach about 2.3 trunk radii, a butte's base is its widest stratum */
    g.userData.c2r = k < 0.5 ? o.children[0].geometry.parameters.radiusTop * 2.4 : k < 0.85 ? o.children[0].userData.r * 1.1 : o.children[0].geometry.parameters.radiusBottom;
    g.add(o); return g;
  },
  post(p, look) {
    const g = new THREE.Group();
    if (p.look === 'cactus') g.add(c2Saguaro(p.r, p.top || 0.34));
    else if (p.look === 'rock') g.add(c2Boulder(p.r * 1.05, Math.round(p.x * 100 + p.z * 7) + 11));
    else if (p.look === 'bumper') g.add(c2Bumper(p));
    else return defaultPost(p, look);
    return g;
  },
  decor(group, h) {
    for (const w of h.inner) if (w.length > 4 && w[0][0] === w[w.length - 1][0] && w[0][1] === w[w.length - 1][1]) group.add(c2Outcrop(w, h));
    c2Tidy(group, h);
    const B = holeBounds(h);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(70, 40), mat('#d99a5f', { roughness: 1 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(B.cx, C2_CANYON_Y, B.cz); floor.receiveShadow = true; group.add(floor);
    /* each playing floor stands on its own mesa: striped sandstone from the skirt down to the canyon */
    const bands = C2_STRATA.length;
    for (const f of h.floors) {
      /* a floor sunk below the mesa tops (a pit, a kiva) starts its own rock lower, so the rock never pokes through it */
      const low = Math.min(0, ...f.map(([x, z]) => groundH(h, x, z)), ...h.drains.filter(d => inPoly(f, d.x, d.z)).map(d => groundH(h, d.x, d.z) + 0.3));
      const band = (low - 0.47 - C2_CANYON_Y) / bands;
      const shape = new THREE.Shape(f.map(([x, z]) => new THREE.Vector2(x, -z)));
      for (let i = 0; i < bands; i++) {
        const geo = new THREE.ExtrudeGeometry(shape, { depth: band + 0.01, bevelEnabled: false });
        const m = new THREE.Mesh(geo, mat(C2_STRATA[i], { roughness: 1 }));
        m.rotation.x = -Math.PI / 2; m.position.y = C2_CANYON_Y + band * i; m.receiveShadow = m.castShadow = true; group.add(m);
      }
    }
    /* buttes on the horizon, well clear of the camera behind the tee */
    const r = rng32(2002);
    for (let i = 0; i < 9; i++) {
      const a = -1.2 + r() * 2.4, d = 16 + r() * 12, b = c2Butte(r, 1 + r() * 1.6, 3 + r() * 3.5);
      b.position.set(B.cx + Math.sin(a) * d, 0, B.cz + Math.cos(a) * d); group.add(b);
    }
    const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshBasicMaterial({ color: '#fff1c4', fog: false }));
    sunDisc.position.set(B.cx - 14, 13, B.cz + 48); sunDisc.lookAt(B.cx, 0, B.cz); group.add(sunDisc);
  },
};

/* ---- what moves in the canyon (see MOVER_LOOKS in game.js) ---- */
{
  const wood = (c = '#e4dcd2') => texturedOf(GEAR_TEX.wood(), c, 0.82), iron = () => satinOf('#7a746c'), rust = () => satinOf('#7c675a'), rope = () => mat('#cdb184', { roughness: 0.95 }), ink = () => mat('#1d1713', { roughness: 0.7 });
  /* the canyon's rock: bands of red, ochre and cream, a little uneven */
  const strata = () => gearCanvas('strata', 256, (x, r, n) => {
    const c = ['#a8674a', '#b87a55', '#c99a72', '#9a5a40', '#ad7050', '#d2ab84', '#8f5039'];
    for (let y = 0, i = 0; y < n; i++) { const h = 6 + r() * 20; x.fillStyle = c[Math.floor(r() * c.length)]; x.beginPath(); x.moveTo(0, y); for (let u = 0; u <= n; u += 8) x.lineTo(u, y + Math.sin(u / n * Math.PI * 4 + i) * 2.5); x.lineTo(n, n); x.lineTo(0, n); x.fill(); y += h; }
    for (let i = 0; i < 1400; i++) { x.fillStyle = r() < 0.5 ? 'rgba(70,26,12,.16)' : 'rgba(255,236,206,.16)'; x.fillRect(r() * n, r() * n, 1 + r() * 3, 1 + r() * 1.4); }
  });
  Object.assign(MOVER_LOOKS, {
    /* a tumbleweed: a loose ball of dry, curling twigs you can see through, straw to weathered grey */
    weed(m) {
      const g = new THREE.Group(), k = moverKit(), r = rng32(Math.round((m.ax || 0) * 97 + (m.az || 0) * 13) + 5), R = m.r, v = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Vector3(), ax = new THREE.Vector3(), C = ['#d9c08c', '#b99a66', '#8d744f'].map(c => mat(c, { roughness: 0.95 }));
      const any = u => { do u.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); while (u.lengthSq() > 1 || u.lengthSq() < 1e-3); return u.normalize(); };
      for (let t = 0; t < 96; t++) {
        any(v).multiplyScalar(R * (0.35 + 0.6 * Math.sqrt(r()))); any(d); q.copy(v).normalize(); d.addScaledVector(q, -0.8 * d.dot(q)).normalize();
        const pts = [], step = R * (0.2 + r() * 0.18);
        for (let i = 0; i < 6; i++) { pts.push(v.toArray()); v.addScaledVector(d, step); if (v.length() > R * 0.955) { v.setLength(R * 0.955); q.copy(v).normalize(); d.addScaledVector(q, -1.5 * d.dot(q)).normalize(); } d.applyAxisAngle(any(ax), (r() - 0.5) * 1.2).normalize(); }
        k.wire(C[t % 3], pts, R * (0.017 + r() * 0.013), 9, 3);
        if (t % 3 === 0) for (const e of [2, 4]) { const p = pts[e]; any(ax); k.strut(C[(t + 1) % 3], p, [p[0] + ax.x * R * 0.16, p[1] + ax.y * R * 0.16, p[2] + ax.z * R * 0.16].map((c, i, a) => c * Math.min(1, R * 0.97 / Math.hypot(...a))), R * 0.014, R * 0.005, 3); }
      }
      moverRoll(g, moverPart(g, k, [0, R, 0]), R, R * 0.13); return g;
    },
    /* a round of red sandstone, its bands wrapped about it */
    sandstone(m) {
      const g = new THREE.Group(), k = moverKit(), R = m.r, f = rockRadius(41, { cuts: 20, deep: 0.88, grain: 0.05 }), n = lumpNoise(9);
      k.lump(texturedOf(strata(), '#ffffff', 0.94), 16, (x, y, z) => R * f(x, y, z) * (1 - 0.03 * (0.5 + 0.5 * Math.sin(y * 21 + n(x * 3, y * 3, z * 3) * 4))), [0, 0, 0]);
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* an armadillo on the trot: a jointed shell, a long nose, ears up; it waits, then hurries across */
    armadillo(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, sh = paintOf('#9b8772', 0.5), d = paintOf('#5f4f42', 0.62), sk = mat('#c7a48c', { roughness: 0.8 }), pink = mat('#d99c86', { roughness: 0.7 });
      const back = (z, w, y) => { const pts = []; for (let i = 0; i <= 12; i++) { const a = -1.72 + i / 12 * 3.44; pts.push([Math.sin(a) * w, r * 0.62 + Math.cos(a) * y - r * 0.12, z]); } return pts; };
      k.ball(d, r * 0.86, [0, r * 0.62, -r * 0.06], [0.98, 0.78, 1.0]); for (let i = -7; i <= 7; i++) { const u = i / 7.6, w = Math.sqrt(1 - u * u); k.wire(Math.abs(i) < 5 && i % 2 ? d : sh, back(u * r * 1.0 - r * 0.06, w * r * 0.9, w * r * 0.86), r * (Math.abs(i) < 5 ? 0.088 : 0.12), 22, 7); }
      k.ball(sh, r * 0.42, [0, r * 0.56, r * 0.78], [0.9, 0.8, 1.05]); k.add(sk, new THREE.ConeGeometry(r * 0.26, r * 0.7, 16), [0, r * 0.44, r * 1.24], [Q90 + 0.18, 0, 0]); k.ball(pink, r * 0.085, [0, r * 0.38, r * 1.57], undefined, 12); k.ball(d, r * 0.26, [0, r * 0.78, r * 0.86], [0.95, 0.5, 1.2]);
      for (const s of [-1, 1]) { k.ball(paintOf('#100d0b', 0.08), r * 0.062, [s * r * 0.22, r * 0.58, r * 1.12], undefined, 10); k.add(pink, new THREE.SphereGeometry(1, 14, 10), [s * r * 0.2, r * 1.06, r * 0.72], [-0.2, 0, -s * 0.28], [r * 0.12, r * 0.26, r * 0.05]);
        for (const [z, q] of [[0.52, 0], [-0.58, Math.PI]]) { const l = moverKit(); l.limb(sk, [0, 0, 0], [0, -r * 0.3, r * 0.04], r * 0.13); for (let c = -1; c <= 1; c++) l.cone(d, r * 0.035, r * 0.14, [c * r * 0.07, -r * 0.4, r * 0.16], [Q90, 0, 0], 6); const o = moverPart(g, l, [s * r * 0.44, r * 0.44, z * r]); o.userData.ch = { rx: [0, 0, 0.6, 3.4 / r, q + (s > 0 ? 0 : Math.PI)] }; o.userData.by = 1; } }
      const t = moverKit(); for (let i = 0; i < 7; i++) t.rod(i % 2 ? d : sk, r * (0.13 - i * 0.015), r * (0.115 - i * 0.015), r * 0.12, [0, -i * r * 0.035, -r * 0.1 * i], 'z', 12); moverPart(g, t, [0, r * 0.46, -r * 0.98]).userData.ch = { ry: [0, 0, 0.3, 5, 0] };
      g.add(k.done()); g.userData.turn = true; return g;
    },
    /* a mine cart: a riveted iron tub of ore on four flanged wheels */
    minecart(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, i = iron(), ru = rust(), gold = metalOf('#f2b732', 0.28), rock = mat('#6a5648', { roughness: 1, flatShading: true });
      moverAxle(g, r * 0.3, r * 0.62, r * 0.48, r * 0.14, i, ru); moverAxle(g, r * 0.3, r * 0.62, -r * 0.48, r * 0.14, i, ru);
      k.box(wood('#b3a294'), r * 1.0, r * 0.18, r * 1.72, 0.006, [0, r * 0.42, 0]);
      for (const s of [-1, 1]) { k.box(ru, r * 0.07, r * 0.86, r * 1.62, 0.004, [s * r * 0.7, r * 0.92, 0], [0, 0, -s * 0.13]); k.box(ru, r * 1.36, r * 0.86, r * 0.07, 0.004, [0, r * 0.92, s * r * 0.8], [s * 0.13, 0, 0]); k.box(i, r * 0.12, r * 0.1, r * 1.86, 0.004, [s * r * 0.77, r * 1.34, 0]); k.box(i, r * 1.62, r * 0.1, r * 0.12, 0.004, [0, r * 1.34, s * r * 0.88]);
        for (const z of [-0.5, 0, 0.5]) { k.box(i, r * 0.05, r * 0.84, r * 0.1, 0.003, [s * r * 0.745, r * 0.92, z * r], [0, 0, -s * 0.13]); for (const y of [0.66, 0.9, 1.14]) k.ball(i, r * 0.035, [s * r * (0.735 + (y - 0.66) * 0.13), y * r, z * r], undefined, 7); } k.rod(i, r * 0.06, r * 0.06, r * 0.26, [0, r * 0.46, s * r * 0.94], 'z', 10); }
      const q = rng32(21); for (let n = 0; n < 17; n++) k.rock(n % 3 ? rock : gold, r * (0.17 + q() * 0.15), n + 40, [(q() - 0.5) * r * 1.0, r * (1.28 + q() * 0.18), (q() - 0.5) * r * 1.2], { cuts: 9, deep: 0.62 }, 2);
      g.add(k.done()); return g;
    },
    /* a black scorpion scuttling with its sting up */
    scorpion(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, c = paintOf('#33211c', 0.24), d = paintOf('#6b3a22', 0.4), sting = litOf('#ffb02e', 0.5);
      k.lump(c, 10, (x, y, z) => r * (0.6 + 0.02 * Math.cos(z * 26)), [0, r * 0.52, -r * 0.14], undefined, [0.86, 0.56, 1.2]); k.ball(c, r * 0.4, [0, r * 0.5, r * 0.5], [1.05, 0.66, 0.86]);
      for (const s of [-1, 1]) {
        k.limb(d, [s * r * 0.3, r * 0.46, r * 0.62], [s * r * 0.76, r * 0.42, r * 0.7], r * 0.1); k.limb(d, [s * r * 0.76, r * 0.42, r * 0.7], [s * r * 0.62, r * 0.44, r * 1.0], r * 0.1); k.ball(c, r * 0.24, [s * r * 0.5, r * 0.45, r * 1.06], [0.8, 0.7, 1.15]); for (const e of [-1, 1]) k.add(c, new THREE.ConeGeometry(r * 0.085, r * 0.36, 10), [s * r * 0.48 + e * r * 0.09, r * 0.45, r * 1.38], [Q90, 0, 0]);
        k.ball(litOf('#ffe08a', 0.8), r * 0.05, [s * r * 0.12, r * 0.7, r * 0.72], undefined, 8);
        /* four legs a side, in two gaits */
        for (let q = 0; q < 4; q++) { const l = moverKit(), z = (0.36 - q * 0.26) * r; l.strut(d, [0, 0, 0], [s * r * 0.42, r * 0.3, 0], r * 0.06, r * 0.05, 7); l.strut(d, [s * r * 0.42, r * 0.3, 0], [s * r * 0.62, -r * 0.42, -r * 0.05], r * 0.05, r * 0.02, 7); const o = moverPart(g, l, [s * r * 0.4, r * 0.44, z]); o.userData.ch = { ry: [0, 0, 0.34, 2.6 / r, q * Math.PI + (s > 0 ? 0 : Math.PI)] }; o.userData.by = 1; }
      }
      let p = [0, r * 0.56, -r * 0.8]; for (let q = 0; q < 6; q++) { const a = -0.25 + q * 0.42, n = [0, p[1] + Math.sin(a + 0.5) * r * 0.36, p[2] - Math.cos(a + 0.5) * r * 0.36]; k.ball(q % 2 ? d : c, r * (0.23 - q * 0.017), [0, (p[1] + n[1]) / 2, (p[2] + n[2]) / 2], [0.9, 1, 1], 14); p = n; }
      k.ball(sting, r * 0.17, [0, p[1], p[2]], undefined, 14); k.add(c, new THREE.ConeGeometry(r * 0.07, r * 0.34, 10), [0, p[1] - r * 0.12, p[2] + r * 0.2], [2.2, 0, 0]);
      g.add(k.done()); g.userData.turn = true; return g;
    },
    /* a rattlesnake: it comes up out of its burrow coiled, head raised, rattle going */
    rattler(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, skin = texturedOf(GEAR_TEX.scales(), '#d2ab6c', 0.6), dark = texturedOf(GEAR_TEX.scales(), '#7a4e2a', 0.6), cream = mat('#f1dfb8', { roughness: 0.6 }), pts = [];
      for (let i = 0; i <= 44; i++) { const u = i / 44, a = u * Math.PI * 5.2, d = r * (0.78 - 0.44 * u); pts.push([Math.sin(a) * d, r * (0.22 + 1.05 * u), Math.cos(a) * d]); }
      k.tube(skin, pts, r * 0.215, 130); for (let i = 1; i < 44; i += 2) { const [x, y, z] = pts[i], l = Math.hypot(x, z) || 1; k.ball(dark, r * 0.13, [x + x / l * r * 0.12, y + r * 0.1, z + z / l * r * 0.12], undefined, 8); }
      const e = pts[44], neck = [e, [0, r * 1.5, r * 0.3], [0, r * 1.95, r * 0.18], [0, r * 2.2, r * 0.42]]; k.tube(skin, neck, r * 0.17, 30); k.ball(skin, r * 0.26, [0, r * 2.24, r * 0.6], [0.95, 0.62, 1.35]); k.ball(cream, r * 0.22, [0, r * 2.16, r * 0.62], [0.92, 0.4, 1.3]);
      moverEyes(k, r * 0.085, r * 2.35, r * 0.72, r * 0.17, { white: '#ffd23e' }); k.wire(litOf('#ff3a4a', 0.3), [[0, r * 2.16, r * 0.9], [0, r * 2.13, r * 1.08], [r * 0.05, r * 2.18, r * 1.2]], r * 0.018, 8, 5);
      moverRise(g, moverPart(g, k), r * 2.6);
      const t = moverKit(); for (let q = 0; q < 5; q++) t.ball(cream, r * (0.12 - q * 0.013), [0, q * r * 0.12, 0], [1, 0.8, 1], 12); const tail = moverPart(g.children[0], t, [-r * 0.72, r * 0.5, -r * 0.5]); tail.rotation.z = 0.35; tail.userData.ch = { rz: [0.35, 0, 0.22, 34, 0] };
      const h = moverKit(); h.add(mat('#8a5a34', { roughness: 1 }), new THREE.TorusGeometry(r * 1.02, r * 0.11, 8, 30), [0, 0.002, 0], [Q90, 0, 0], [1, 1, 0.5]); h.add(mat('#2a1a10', { roughness: 1 }), new THREE.CircleGeometry(r, 30), [0, 0.003, 0], [-Q90, 0, 0]); g.add(h.done()); return g;
    },
    /* a five-barred ranch gate: hung on its post when it swings, on rollers when it slides */
    corral(m) {
      const k = moverKit(), w = wood(), d = wood('#ad9b8b'), i = iron(), L = m.len, a = m.kind === 'gate' ? -L : 0.03, n = L - a, q = (a + L) / 2;
      for (let y = 0; y < 4; y++) k.box(w, 0.036, 0.034, n - 0.03, 0.006, [0, 0.035 + y * 0.05, q]);
      for (const z of [a + 0.02, L - 0.02]) k.box(d, 0.05, 0.225, 0.04, 0.006, [0, 0.113, z]); k.box(d, 0.044, 0.21, 0.034, 0.006, [0, 0.11, q]);
      for (const x of [-1, 1]) { k.strut(d, [x * 0.024, 0.035, a + 0.03], [x * 0.024, 0.185, q], 0.011, 0.011, 8); k.strut(d, [x * 0.024, 0.035, L - 0.03], [x * 0.024, 0.185, q], 0.011, 0.011, 8); for (const z of [a + 0.02, q, L - 0.02]) for (let y = 0; y < 4; y++) k.ball(i, 0.006, [x * 0.026, 0.035 + y * 0.05, z], undefined, 7); }
      if (m.kind === 'gate') for (const z of [-0.7, 0.7]) k.rod(i, 0.017, 0.017, 0.056, [0, 0.017, z * L], 'x', 16);
      else { k.rod(d, 0.06, 0.054, 0.4, [0, 0.2, 0], 'y', 18); k.cone(d, 0.056, 0.05, [0, 0.424, 0], undefined, 18); for (const y of [0.06, 0.16]) k.rod(i, 0.065, 0.065, 0.024, [0, y, 0], 'y', 20); k.add(mat('#efe3c6', { roughness: 0.6 }), new THREE.TorusGeometry(0.05, 0.011, 8, 18, 3.6), [0, 0.32, 0.066], [0, 0, -0.25]); k.ringed(rope(), 0.063, 0.009, [0, 0.262, 0], [Q90, 0, 0]); }
      return k.done();
    },
    /* a dust devil: ribbons of sand winding up into a widening funnel, with twigs caught in it */
    devil(m) {
      const g = new THREE.Group(), r = m.r, C = ['#e2b27a', '#c98d55', '#f3d3a2'];
      const wide = (v, l) => r * (l ? 1 : 0.74) * (0.92 - 0.42 * Math.sin(v * Math.PI * 0.75) + 0.75 * v * v);
      for (let l = 0; l < 2; l++) {
        const k = moverKit(), q = rng32(l + 4), M = C.map(c => mat(c, { roughness: 1, transparent: true, opacity: l ? 0.62 : 0.8 })), prof = [];
        for (let u = 0; u <= 16; u++) prof.push([wide(u / 16, l) * 0.93, r * (0.05 + u / 16 * 3)]);
        k.add(mat('#dcae7a', { roughness: 1, transparent: true, opacity: l ? 0.2 : 0.3, side: THREE.DoubleSide, depthWrite: false }), new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), 32));
        for (let i = 0; i < 22; i++) { const pts = [], a0 = i * 0.61 + l * 0.3, v0 = q() * 0.55, v1 = Math.min(1, v0 + 0.3 + q() * 0.4); for (let u = 0; u <= 10; u++) { const v = v0 + (v1 - v0) * u / 10, a = a0 + v * (6.4 + l), d = wide(v, l) * (0.94 + 0.05 * q()); pts.push([Math.sin(a) * d, r * (0.05 + v * 3), Math.cos(a) * d]); } k.wire(M[i % 3], pts, r * (0.016 + q() * 0.024), 22, 4); }
        for (let i = 0; i < 9; i++) { const a = q() * 6.3, v = q(), d = wide(v, 1); k.strut(mat('#7d6344', { roughness: 1 }), [Math.sin(a) * d, r * (0.3 + v * 2.6), Math.cos(a) * d], [Math.sin(a + 0.35) * d, r * (0.36 + v * 2.6), Math.cos(a + 0.35) * d], r * 0.03, r * 0.015, 4); }
        moverPart(g, k).userData.ch = { ry: [0, l ? 7.5 : 5.2] };
      }
      const f = moverKit(); f.ringed(mat('#d9a56c', { roughness: 1, transparent: true, opacity: 0.55 }), r * 0.86, r * 0.17, [0, r * 0.05, 0], [Q90, 0, 0], [1, 1, 0.5]); g.add(f.done()); return g;
    },
    /* a mine's horse whim: two bound beams through the king post, the rope drum turning above them */
    whim(m) {
      const k = moverKit(), w = wood(), d = wood('#ad9b8b'), i = iron(), L = m.len, n = m.blades || 1;
      for (let q = 0; q < n; q++) { k.turn(q * Math.PI / n); k.box(w, 0.086, 0.1, L * 2 - 0.012, 0.012, [0, 0.085, 0]); for (const z of [-1, 1]) { k.box(i, 0.1, 0.112, 0.05, 0.004, [0, 0.085, z * (L - 0.028)]); k.box(i, 0.094, 0.108, 0.02, 0.003, [0, 0.085, z * L * 0.55]); k.ringed(i, 0.018, 0.005, [0, 0.15, z * (L - 0.03)]); k.strut(d, [0, 0.36, z * 0.03], [0, 0.13, z * L * 0.62], 0.012, 0.012, 8); } }
      k.turn(0); k.rod(d, 0.072, 0.056, 0.6, [0, 0.3, 0], 'y', 20); for (const y of [0.15, 0.6]) k.rod(i, 0.076, 0.076, 0.024, [0, y, 0], 'y', 24); for (const y of [0.4, 0.55]) k.rod(w, 0.15, 0.15, 0.02, [0, y, 0], 'y', 30); for (let y = 0; y < 6; y++) k.ringed(rope(), 0.108, 0.0125, [0, 0.42 + y * 0.022, 0], [Q90, 0, 0]); k.rod(rope(), 0.106, 0.106, 0.14, [0, 0.475, 0], 'y', 24);
      return k.done();
    },
  });
}
