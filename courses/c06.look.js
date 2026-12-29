/* world 6, volcano: dark basalt walls, ash-green felt, orange lava, a smoky red-orange sky,
   hexagonal basalt columns, rolling boulders, a smoking volcano on the skyline and slow embers. */
const VOLCANO_SVG = '<svg viewBox="0 0 64 64"><circle cx="24" cy="12" r="6" fill="#cfc0a6"/><circle cx="34" cy="8" r="5" fill="#cfc0a6"/>' +
  '<path d="M6 56 L24 22 H40 L58 56 Z" fill="#6e5233"/><path d="M24 22 H40 L37 30 L33 26 L30 34 L27 27 Z" fill="#f0642c"/>' +
  '<rect x="4" y="54" width="56" height="6" rx="3" fill="#4a3826"/></svg>';
function v6Basalt(p) {
  const g = new THREE.Group(), top = p.top || 0.3;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r * 1.06, top, 6), mat('#4b4650', { roughness: 0.85, flatShading: true }));
  col.position.y = top / 2; col.castShadow = true;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.96, p.r, 0.03, 6), mat('#6c6672', { roughness: 0.8, flatShading: true }));
  cap.position.y = top + 0.015;
  g.add(col, cap); return g;
}
/* a steam vent: a bumper with a basalt drum of true radius, a glowing throat and a hot rim up top */
function v6Vent(p) {
  const g = new THREE.Group(), top = p.top || 0.3;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, top, 20), mat('#4b4650', { roughness: 0.85 })); drum.position.y = top / 2; drum.castShadow = true;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 1.02, p.r * 1.02, 0.05, 20), mat('#ffd66e', { roughness: 0.6 })); band.position.y = top * 0.72;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r * 0.8, p.r * 0.2, 8, 20), mat('#6c6672', { roughness: 0.8 })); rim.rotation.x = Math.PI / 2; rim.position.y = top;
  const throat = new THREE.Mesh(new THREE.CircleGeometry(p.r * 0.72, 18), new THREE.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false })); throat.rotation.x = -Math.PI / 2; throat.position.y = top + 0.004;
  g.add(drum, band, rim, throat); return g;
}
function v6Rock(r, s, color) {
  const geo = new THREE.DodecahedronGeometry(s, 0), a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) { const k = 0.8 + r() * 0.35; a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * 0.8, a.getZ(i) * k); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat(color, { roughness: 1, flatShading: true })); m.castShadow = true; return m;
}
function v6Boulder(m) {
  const g = new THREE.Group(), r = rng32(Math.round(m.ax * 100 + m.az * 10 + 6));
  const geo = new THREE.IcosahedronGeometry(m.r, 1), a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) { const k = 0.88 + r() * 0.2; a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); }
  geo.computeVertexNormals();
  const s = new THREE.Mesh(geo, mat('#5a4a44', { roughness: 1, flatShading: true, emissive: 0x3a0e04 })); s.castShadow = true; g.add(s); return g;
}
function v6Prop(r) {
  const g = new THREE.Group(), k = r();
  if (k < 0.55) {
    const s = 0.16 + r() * 0.16, m = v6Rock(r, s, r() < 0.5 ? '#3e3a40' : '#57504f'); m.position.y = s * 0.4; g.add(m); g.userData.prop = s * 1.2;
  } else if (k < 0.8) {
    for (let i = 0; i < 3; i++) { const s = 0.06 + r() * 0.08, m = v6Rock(r, s, '#4b4650'); m.position.set((r() - 0.5) * 0.4, s * 0.4, (r() - 0.5) * 0.4); g.add(m); }
    const glow = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), new THREE.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.01; g.add(glow); g.userData.prop = 0.36;
  } else {
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const hgt = 0.25 + r() * 0.5, c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, hgt, 6), mat('#4b4650', { roughness: 0.85, flatShading: true }));
      c.position.set((i % 2) * 0.19 - 0.1, hgt / 2, Math.floor(i / 2) * 0.17 - 0.08); c.castShadow = true; g.add(c);
    }
    g.userData.prop = 0.34;
  }
  return g;
}
WORLD_LOOK[6] = {
  /* felt and mud are dark enough that the white ball reads at well over 3:1; lava is the water hazard */
  felt: '#4f7254', wall: '#625c68', ground: '#2f2729', skirt: '#2c282d', sky: ['#5c2a2a', '#f0a066'], fog: true,
  sand: '#7a6a5c', mud: '#4e3426', water: '#f0642c', ice: '#6fa8c0', fast: '#5d5560', push: '#f08a3c', tube: '#f0642c',
  flag: '#ffd66e', icon: VOLCANO_SVG,
  jingle: [392, 494, 587, 740, 988],
  prop: v6Prop,
  post: p => p.look === 'basalt' ? v6Basalt(p) : p.look === 'vent' ? v6Vent(p) : defaultPost(p, lookOf(6)),
  mover: m => m.look === 'boulder' ? v6Boulder(m) : defaultMover(m, lookOf(6)),
  decor(group, h) {
    const B = holeBounds(h), far = B.z1 + 22;
    /* the volcano on the skyline, well past the back of the hole */
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 13, 9, 9, 1, true), mat('#4a3c3a', { roughness: 1, flatShading: true }));
    cone.position.set(B.cx, 4.3, far);
    const lava = new THREE.Mesh(new THREE.CircleGeometry(3.1, 9), new THREE.MeshBasicMaterial({ color: 0xff6a24, toneMapped: false }));
    lava.rotation.x = -Math.PI / 2; lava.position.set(B.cx, 8.6, far);
    const smoke = new THREE.Group(), puff = mat('#8a7a76', { roughness: 1, flatShading: true, transparent: true, opacity: 0.75 });
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + i * 0.35, 0), puff); s.position.set(B.cx + i * 0.9 - 1.5, 10 + i * 1.6, far + i * 0.4); smoke.add(s); }
    group.add(cone, lava, smoke);
    /* scenery stays tidy: no prop touching another, a wall, or the camera's view from the tee */
    const a0 = (h.aim0 !== undefined ? h.aim0 : Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]) * 180 / Math.PI) * Math.PI / 180;
    const camX = h.tee[0] - Math.sin(a0) * 1.8, camZ = h.tee[1] - Math.cos(a0) * 1.8, kept = [];
    for (const o of group.children) {
      const rad = o.userData.prop;
      if (rad === undefined) continue;
      const x = o.position.x, z = o.position.z;
      if (Math.hypot(x - h.tee[0], z - h.tee[1]) < 3 || Math.hypot(x - camX, z - camZ) < 2.6
        || h.segs.some(q => { const c = closestOnSeg(q[0], q[1], q[2], q[3], x, z); return Math.hypot(x - c[0], z - c[1]) < rad + 0.2; })
        || h.floors.some(f => f.some((p, i) => { const q = f[(i + 1) % f.length], c = closestOnSeg(p[0], p[1], q[0], q[1], x, z); return Math.hypot(x - c[0], z - c[1]) < rad + 0.2; }))
        || kept.some(k => Math.hypot(x - k.x, z - k.z) < rad + k.rad + 0.12)) { o.visible = false; continue; }
      kept.push({ x, z, rad });
    }
    /* embers drifting up around the course */
    const n = 160, pos = new Float32Array(n * 3), r = rng32(66);
    for (let i = 0; i < n; i++) {
      /* only in a ring around the hole, never over the playing surface or in front of the camera */
      const a = r() * Math.PI * 2, d = B.ext + 1.5 + r() * 6;
      pos[i * 3] = B.cx + Math.sin(a) * d; pos[i * 3 + 1] = 0.3 + r() * 4.7; pos[i * 3 + 2] = B.cz + Math.abs(Math.cos(a)) * d;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffa040, size: 0.035, transparent: true, opacity: 0.8, depthWrite: false }));
    group.add(pts); group.userData.embers = pts; group.userData.crater = lava; group.userData.smoke = smoke;
    /* lava pools glow a little */
    const glow = [];
    group.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString() === 'f0642c') { o.material.emissive.set('#b8360a'); o.material.emissiveIntensity = 0.55; glow.push(o.material); } });
    group.userData.glow = glow;
  },
  tick(group, dt, t) {
    if (reducedMotion()) return;
    const pts = group.userData.embers, lava = group.userData.crater, smoke = group.userData.smoke;
    if (lava) lava.material.color.setRGB(1, 0.38 + 0.08 * Math.sin(t * 1.3), 0.12);
    if (smoke) smoke.rotation.y = Math.sin(t * 0.1) * 0.05;
    for (const m of group.userData.glow || []) m.emissiveIntensity = 0.5 + 0.12 * Math.sin(t * 1.7);
    if (!pts) return;
    const a = pts.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { let y = a.getY(i) + dt * 0.25; if (y > 5) y -= 4.7; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(y * 1.7 + i) * dt * 0.03); }
    a.needsUpdate = true;
  },
};
