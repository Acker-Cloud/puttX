/* world 4, course 24, the summit circuit: alpenglow at the very top. A violet-to-rose dusk sky,
   dark pine lanes for contrast, deeper glacier ice and a cold blue flag; the props, snowmen,
   snowballs and lift bars come from course 4. */
/* a pinball bumper made as a snow globe: a red drum with a yellow ring at ball height, a glass dome and a tiny pine on top */
function c24Bumper(p) {
  const g = new THREE.Group(), r = p.r, red = mat('#ef7d6d', { roughness: 0.4 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 28), red); drum.position.y = 0.07; drum.castShadow = true;
  const ringM = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, 0.035, 28), mat('#ffd66e', { roughness: 0.4, emissive: 0x6a5010 })); ringM.position.y = 0.1;
  const snow = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.94, 0.03, 28), mat('#fffdf7', { roughness: 0.9 })); snow.position.y = 0.155;
  const pine = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, r * 0.8, 8), mat('#4e9a45', { roughness: 0.9, flatShading: true })); pine.position.y = 0.17 + r * 0.4;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 0.84, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#dff3fb', { roughness: 0.1, transparent: true, opacity: 0.3 })); dome.position.y = 0.17;
  g.add(drum, ringM, snow, pine, dome); return g;
}
WORLD_LOOK[24] = { post: (p, look) => p.look === 'bumper' ? c24Bumper(p) : WORLD_LOOK[4] && WORLD_LOOK[4].post ? WORLD_LOOK[4].post(p, look) : defaultPost(p, look),
  sky: ['#7d74c9', '#f7c9c3'], felt: '#2c5f3a', ice: '#3f86a8', flag: '#6fc0df', skirt: '#d9d3ea', jingle: [523, 659, 784, 1047, 1319, 1568] };
