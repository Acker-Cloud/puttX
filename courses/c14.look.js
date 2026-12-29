/* world 4, course 14, the back bowls: late afternoon on the far side of the mountain. A warm
   apricot sky over the peaks, deeper spruce-green lanes and a golden flag; everything else
   (snowmen, snowballs, lift bars, pines and snowfall) comes from course 4. */
/* a curling stone: a polished granite stone at ball height with a red handle on top */
function c14Stone(p) {
  const g = new THREE.Group(), r = p.r, granite = mat('#8b939c', { roughness: 0.35 }), red = mat('#ef7d6d', { roughness: 0.45 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r, 0.11, 28), granite); body.position.y = 0.055; body.castShadow = true;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.005, r * 1.005, 0.03, 28), mat('#5c646d', { roughness: 0.6 })); band.position.y = 0.06;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.95, 0.03, 28), red); top.position.y = 0.125;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.06, 10), red); stem.position.set(0, 0.165, -r * 0.3);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.028, r * 1.25), red); grip.position.set(0, 0.2, r * 0.1); grip.castShadow = true;
  g.add(body, band, top, stem, grip); return g;
}
WORLD_LOOK[14] = { post: (p, look) => p.look === 'stone' ? c14Stone(p) : WORLD_LOOK[4] && WORLD_LOOK[4].post ? WORLD_LOOK[4].post(p, look) : defaultPost(p, look),
  sky: ['#f2b98a', '#fdeedd'], felt: '#2f6f55', flag: '#ffd66e', skirt: '#e6dccf', jingle: [587, 740, 880, 1175, 1480] };
