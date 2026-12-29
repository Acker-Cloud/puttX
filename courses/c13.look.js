/* world 3, course 13: the jungle temple at dusk. Warm sunset sky, deeper felt, sliding stone
   doors carved with a gold glyph and a spinning idol. Everything else comes from WORLD_LOOK[3]. */
function j13Door(m) {
  const g = new THREE.Group(), stone = mat('#a39a7c', { roughness: 0.9, flatShading: true });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF * 2, 0.2, m.len * 2), stone); slab.position.y = 0.1; slab.castShadow = true; g.add(slab);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF * 2 + 0.02, 0.03, m.len * 2 + 0.02), mat('#74c465', { roughness: 1 })); cap.position.y = 0.215; g.add(cap);
  for (const s of [-1, 1]) {
    const glyph = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF * 2 + 0.01, 0.06, m.len * 0.6), mat('#ffd66e', { roughness: 0.4, emissive: 0x6a5010 }));
    glyph.position.set(0, 0.11, s * m.len * 0.45); g.add(glyph);
  }
  return g;
}
/* the spinning idol: one stone arm through a slim pillar at ball height (the sim's bar, nothing wider),
   and the carved head riding above it, clear of the ball */
function j13Arms(m) {
  const g = new THREE.Group(), stone = mat('#a39a7c', { roughness: 0.9, flatShading: true }), gold = mat('#ffd66e', { roughness: 0.4, emissive: 0x6a5010 });
  const arm = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF * 2, 0.14, m.len * 2), stone); arm.position.y = 0.07; arm.castShadow = true; g.add(arm);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(WALL_HALF, WALL_HALF, 0.3, 8), stone); pillar.position.y = 0.15; g.add(pillar);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.3), stone); head.position.y = 0.41; head.castShadow = true; g.add(head);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.34), mat('#74c465', { roughness: 1 })); brow.position.y = 0.555; g.add(brow);
  for (const f of [-1, 1]) {
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.14), mat('#5a4634', { roughness: 0.9 })); mouth.position.set(f * 0.151, 0.35, 0); g.add(mouth);
    for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.045, 0.06), gold); eye.position.set(f * 0.151, 0.45, s * 0.07); g.add(eye); }
    const tip = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF * 2 + 0.01, 0.05, 0.12), gold); tip.position.set(0, 0.08, f * (m.len - 0.06)); g.add(tip);
  }
  return g;
}
/* the swinging stone: a round millstone the size of the sim's disc (the group sits m.r above the ground), hung on a chain */
function j13Swing(m) {
  const g = new THREE.Group(), r = m.r, stone = mat('#a39a7c', { roughness: 0.9 }), gold = mat('#ffd66e', { roughness: 0.4, emissive: 0x6a5010 }), chain = mat('#5a4634', { roughness: 0.8 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 1.7, 20), stone); drum.position.y = -r * 0.08; drum.castShadow = true;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.035, 20), gold); band.position.y = r * 0.35;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.8, r * 0.7, 20), stone); cap.position.y = r * 1.1;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.7, 8), chain); rod.position.y = r * 1.4 + 0.35;
  g.add(drum, band, cap, rod);
  for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), gold); k.position.y = r * 1.4 + 0.1 + i * 0.2; g.add(k); }
  return g;
}
WORLD_LOOK[13] = {
  sky: ['#f0a77c', '#ffe6b8'], felt: '#2a6540', ground: '#4f5a2c', flag: '#ef7d6d', tube: '#ffb35c', fast: '#3f8f7a',
  jingle: [349, 440, 523, 698, 659],
  mover: m => m.look === 'door' ? j13Door(m) : m.look === 'arms' ? j13Arms(m) : m.look === 'swing' ? j13Swing(m) : WORLD_LOOK[3] && WORLD_LOOK[3].mover ? WORLD_LOOK[3].mover(m) : defaultMover(m, lookOf(13)),
};
