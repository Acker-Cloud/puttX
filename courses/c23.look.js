/* world 3, course 23: deep in the temple at golden morning. Misty jade sky, sandstone walls, gold
   tunnels, carved stone doors, and hanging vines on the skyline. Inherits WORLD_LOOK[3]. */
function j23Door(m) {
  const g = new THREE.Group(), stone = mat('#c2b38a', { roughness: 0.9, flatShading: true });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF * 2, 0.2, m.len * 2), stone); slab.position.y = 0.1; slab.castShadow = true; g.add(slab);
  const eye = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF * 2 + 0.01, 0.07, m.len * 0.5), mat('#ffd66e', { roughness: 0.4, emissive: 0x6a5010 }));
  eye.position.y = 0.12; g.add(eye);
  const moss = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF * 2 + 0.02, 0.03, m.len * 2 + 0.02), mat('#5f9a4e', { roughness: 1 })); moss.position.y = 0.215; g.add(moss);
  return g;
}
function j23Vine(r) {
  const g = new THREE.Group(), leaf = mat(r() < 0.5 ? '#74c465' : '#4e9a45', { roughness: 0.9 }), n = 4 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const b = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 5), leaf); b.position.y = 0.12 + i * 0.17; b.rotation.z = (i % 2 ? 1 : -1) * 0.35; b.castShadow = true; g.add(b);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, n * 0.17 + 0.1, 6), mat('#6e5233')); stem.position.y = (n * 0.17 + 0.1) / 2; g.add(stem);
  return g;
}
/* the volcano's bands: thin painted rings that follow the cone, dark rock at the foot to a glowing rim at the crater */
function j23Volcano(group, h, cx, cz) {
  for (const [r, w, col] of [[1.12, 0.045, '#6b5a3c'], [0.9, 0.045, '#7d5a36'], [0.7, 0.045, '#9a5530'], [0.5, 0.05, '#e8703a']]) {
    const pos = [], idx = [], N = 72;
    for (let i = 0; i <= N; i++) {
      const a = i / N * Math.PI * 2;
      for (const k of [r - w, r + w]) { const x = cx + Math.sin(a) * k, z = cz + Math.cos(a) * k; pos.push(x, groundH(h, x, z) + 0.006, z); }
      if (i < N) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat(col, { roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; group.add(m);
  }
}
WORLD_LOOK[23] = {
  decor(group, h) { if (WORLD_LOOK[3] && WORLD_LOOK[3].decor) WORLD_LOOK[3].decor(group, h); if (h.key === '23-8') j23Volcano(group, h, 0, 3.4); },
  sky: ['#9fd8c4', '#fff4d6'], felt: '#2e6a4c', wall: '#b8aa80', skirt: '#7c7458', tube: '#ffc94a', flag: '#ffd66e', fast: '#8a7946',
  jingle: [440, 554, 659, 880, 784],
  prop: r => { const k = r(), w3 = typeof j3Palm === 'function', o = !w3 || (k >= 0.55 && k < 0.8) ? j23Vine(r) : k < 0.3 ? j3Palm(r) : k < 0.55 ? j3Fern(r) : j3Ruin(r); o.userData.prop = true; return o; },
  mover: m => m.look === 'door' ? j23Door(m) : WORLD_LOOK[3] && WORLD_LOOK[3].mover ? WORLD_LOOK[3].mover(m) : defaultMover(m, lookOf(23)),
};
