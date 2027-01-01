/* The pro shop's goods: every putter and ball, what it costs, how it is made and how it is photographed.
     PUTTERS, BALLS          the stock. Ids are for ever (saves hold them); a rebuilt item keeps its id, price and feel
     HEADS[style](k, look)   a putter head, built from real parts with the kit k
     SKINS[pat]              a ball, painted on the sphere itself: a colour, a height and a glow for every direction
     buildClub(look)         the whole club: head, hosel, shaft and grip, one mesh a material
     gearArt(id, w, h, o)    its photograph on a clear canvas, with the shadow it throws
   Balls are looks only. Putters are looks and FEEL (see shop.js); nothing here touches the physics. */

/* ---- the stock ----
   f = [contact, tempo, line] forgiveness, levels 0..4, each 10% kinder. `line` is the shelf it stands on: in each,
   dearer is never less forgiving. `dust` sheds a little gold through the stroke. The g ids stood in the gold market
   once: see shopRepair. */
const putterOf = (id, price, f, style, line, head, shaft, grip, o) => ({ id, price, f, line, look: Object.assign({ style, head, metal: 0.8, shaft, grip }, o) });
const PUTTERS = [
  putterOf('p1', 0, [0, 0, 0], 'heelblade', 'tour', '#c9ced6', 'steel', '#26282d'),
  putterOf('p2', 40, [1, 1, 0], 'flange', 'tour', '#d9a63c', 'steel', '#ef6a55'),
  putterOf('p3', 80, [1, 0, 2], 'walnut', 'tour', '#c9713d', 'steel', '#4a2c1a'),
  putterOf('p4', 130, [2, 1, 1], 'halfmoon', 'tour', '#4fae4a', 'steel', '#f4f1ea'),
  putterOf('p31', 160, [1, 2, 2], 'hickory', 'tour', '#b98a3a', 'hickory', '#5a3420'),
  putterOf('p5', 190, [2, 2, 2], 'fang', 'tour', '#3a8fd0', 'steel', '#1c3d5c'),
  putterOf('p6', 260, [3, 2, 2], 'stealth', 'tour', '#4a4f5a', 'black', '#ef6a55'),
  putterOf('p7', 340, [2, 3, 3], 'spider', 'tour', '#ef6048', 'steel', '#2a2a30'),
  putterOf('p32', 390, [3, 3, 2], 'twoball', 'tour', '#59616f', 'black', '#f4f1ea'),
  putterOf('p8', 440, [3, 3, 3], 'bullseye', 'tour', '#e0a92f', 'steel', '#2b2b33'),
  putterOf('p33', 510, [3, 4, 3], 'carbon', 'tour', '#2b2e35', 'carbon', '#e8414b'),
  putterOf('p9', 580, [4, 3, 4], 'wing', 'tour', '#1f2a44', 'black', '#e0b04a'),
  putterOf('p34', 660, [4, 4, 3], 'damascus', 'tour', '#aeb6c0', 'steel', '#7a2f2a'),
  putterOf('p35', 730, [3, 4, 4], 'skeleton', 'tour', '#9aa4b2', 'carbon', '#38c6b8'),
  putterOf('p10', 800, [4, 4, 4], 'goldtour', 'tour', '#f0c24a', 'gold', '#f7f1e2'),
  putterOf('p36', 900, [4, 4, 4], 'pearl', 'tour', '#e9a58d', 'rose', '#f6e9e4'),
  /* the wild ones: something else entirely, that happens to putt */
  putterOf('p37', 250, [2, 1, 1], 'skateboard', 'wild', '#ff5a3c', 'black', '#28c0c4'),
  putterOf('p38', 280, [1, 2, 2], 'hotdog', 'wild', '#d9843b', 'steel', '#e8382f'),
  putterOf('p11', 300, [2, 1, 2], 'brick', 'wild', '#e23b2e', 'yellow', '#2f7fd0'),
  putterOf('p12', 340, [1, 3, 1], 'log', 'wild', '#8a5a34', 'branch', '#4f7d3a'),
  putterOf('p13', 380, [2, 2, 1], 'candy', 'wild', '#e8303c', 'candy', '#e8303c'),
  putterOf('p14', 420, [1, 1, 3], 'cactus', 'wild', '#4f9f4a', 'branch', '#ff7fb0'),
  putterOf('p39', 450, [2, 2, 2], 'sneaker', 'wild', '#ff3f55', 'steel', '#f6f6f2'),
  putterOf('p15', 480, [3, 1, 2], 'duck', 'wild', '#ffd02e', 'blue', '#ff8f2b'),
  putterOf('p40', 500, [2, 2, 2], 'dachshund', 'wild', '#a65a2a', 'steel', '#d8382f'),
  putterOf('p16', 520, [2, 3, 2], 'banana', 'wild', '#ffd42f', 'bamboo', '#7a5a2a'),
  putterOf('p17', 560, [3, 2, 2], 'bone', 'wild', '#f1e8d2', 'bone', '#6f57c0'),
  putterOf('p41', 590, [2, 3, 2], 'piano', 'wild', '#17181c', 'black', '#f4f1ea'),
  putterOf('p18', 620, [2, 2, 3], 'ice', 'wild', '#a9e2ff', 'ice', '#3f8fc4'),
  putterOf('p42', 650, [2, 2, 3], 'racer', 'wild', '#e3262e', 'carbon', '#ffd23e'),
  putterOf('p19', 680, [4, 1, 2], 'hammer', 'wild', '#b4bcc7', 'hickory', '#d8382f'),
  putterOf('p43', 710, [3, 2, 3], 'croc', 'wild', '#5f8f3a', 'branch', '#d9c27a'),
  putterOf('p20', 740, [2, 2, 4], 'shark', 'wild', '#5d86a3', 'steel', '#23465f'),
  putterOf('p44', 770, [3, 3, 2], 'guitar', 'wild', '#e2571e', 'black', '#f4ead2'),
  putterOf('p21', 800, [3, 3, 2], 'monster', 'wild', '#7a4fd0', 'black', '#7fe04a'),
  putterOf('p45', 840, [3, 2, 3], 'train', 'wild', '#1f7a4a', 'steel', '#c9352b'),
  putterOf('p22', 880, [2, 4, 2], 'rocket', 'wild', '#f4f1ea', 'steel', '#ef4a3c'),
  putterOf('p46', 920, [3, 3, 3], 'submarine', 'wild', '#ffc21f', 'blue', '#1f5f8f'),
  putterOf('p23', 960, [3, 3, 3], 'robot', 'wild', '#8fa3b8', 'steel', '#ffc83d'),
  putterOf('p47', 1000, [3, 3, 3], 'chest', 'wild', '#8a4f26', 'gold', '#c22f35'),
  putterOf('p24', 1040, [4, 2, 3], 'skull', 'wild', '#f0e7d2', 'bone', '#2a2a30'),
  putterOf('p48', 1080, [3, 3, 3], 'galleon', 'wild', '#7c4a26', 'branch', '#1d1d22'),
  putterOf('p25', 1120, [2, 3, 4], 'trident', 'wild', '#e6b23a', 'teal', '#17665f'),
  putterOf('p49', 1160, [3, 3, 4], 'saucer', 'wild', '#b8c2d0', 'ice', '#8cf04a'),
  putterOf('p26', 1200, [3, 4, 3], 'neon', 'wild', '#ff3fc8', 'black', '#3ff0ff'),
  putterOf('p27', 1320, [4, 3, 3], 'crystal', 'wild', '#a56bff', 'ice', '#5b2fa8'),
  putterOf('p28', 1460, [3, 4, 4], 'lava', 'wild', '#2a1c19', 'black', '#ff6a22'),
  putterOf('p50', 1550, [4, 3, 4], 'castle', 'wild', '#a9a49a', 'steel', '#3a62c4'),
  putterOf('p29', 1640, [4, 4, 3], 'sword', 'wild', '#cfd6df', 'gold', '#8a1f2e'),
  putterOf('g23', 1750, [4, 4, 3], 'lamp', 'wild', '#f0bd3c', 'gold', '#17665f', { metal: 0.85, dust: 1 }),
  putterOf('g15', 1880, [4, 4, 4], 'royal', 'wild', '#f0c24a', 'gold', '#5b2bb0', { metal: 0.85, dust: 1 }),
  putterOf('p30', 2000, [4, 4, 4], 'dragon', 'wild', '#1fa06a', 'gold', '#c2261f'),
];

/* a ball: base, band and mark are its colours (the swing pad and the shop's swatches use them too), finish is
   how it takes the light: [roughness, metalness, clearcoat]. `glow` lights what its skin says glows; `pulse` breathes */
const ballItem = (id, price, pat, base, band, mark, finish, o) => Object.assign({ id, price, pat, base, band, mark, finish }, o);
const SATIN = [0.42, 0, 1], GLOSS = [0.22, 0, 1], MATT = [0.88, 0, 0], METAL = [0.24, 1, 0], SOFT = [0.6, 0, 0.3];
const BALLS = [
  /* cheapest first: golf balls, other games' balls, things to eat, planets and stones, faces, showpieces */
  ballItem('b1', 0, 'tour', '#fbfaf4', '#ffc83d', '#ef5a44', SATIN),
  ballItem('b2', 30, 'range', '#ffd21f', '#e23b2e', '#ffffff', SATIN),
  ballItem('b3', 45, 'stripes', '#fbfaf4', '#3da64a', '#1d6b30', SATIN),
  ballItem('b4', 60, 'dots', '#fbfaf4', '#2f9fe0', '#ff5a7a', SATIN),
  ballItem('b5', 75, 'swirl', '#fbfaf4', '#ff4a4a', '#ffc21f', GLOSS),
  ballItem('b33', 80, 'split', '#ff4f8b', '#ffffff', '#ff4f8b', SATIN),
  ballItem('b13', 80, 'soccer', '#f8f8f4', '#1a1b20', '#c9ced6', GLOSS),
  ballItem('b6', 90, 'checker', '#fbfaf4', '#17181c', '#ffc83d', SATIN),
  ballItem('b34', 95, 'argyle', '#1f3f7a', '#e8c14a', '#f4f1ea', SATIN),
  ballItem('b14', 100, 'basket', '#e0702a', '#1c1512', '#f08a45', MATT),
  ballItem('b35', 105, 'camo', '#7d8a4a', '#3f4a2a', '#c4b27a', MATT),
  ballItem('b15', 110, 'tennis', '#d4ee3a', '#fbfbf2', '#a9c71f', MATT),
  ballItem('b7', 120, 'melon', '#5fbf4a', '#1f6b2a', '#ff4f5f', GLOSS),
  ballItem('b40', 125, 'orange', '#ff8f1f', '#ffb45a', '#3f8f2f', [0.45, 0, 0.6]),
  ballItem('b16', 130, 'baseball', '#faf6ea', '#d4222a', '#e2dac4', SOFT),
  ballItem('b37', 135, 'beach', '#ffffff', '#ff4a3c', '#2f9fe0', GLOSS),
  ballItem('b36', 140, 'splat', '#fbfaf4', '#ff3f6a', '#22b8e0', SATIN),
  ballItem('b38', 145, 'volley', '#ffd83a', '#2a5fc4', '#ffffff', SOFT),
  ballItem('b8', 150, 'eight', '#101114', '#ffffff', '#101114', [0.06, 0, 1]),
  ballItem('b17', 150, 'cookie', '#c98a4a', '#3a2014', '#a86a32', MATT),
  ballItem('b41', 160, 'strawberry', '#e8263a', '#ffd97a', '#3f9a3a', GLOSS),
  ballItem('b39', 165, 'marble', '#2f9aa4', '#ff7a1f', '#ff3f6a', [0.04, 0, 1]),
  ballItem('b18', 170, 'pizza', '#f4b93a', '#c22a1f', '#3f8f34', SOFT),
  ballItem('b42', 175, 'sushi', '#f8f4ea', '#16241c', '#ff7a4a', SOFT),
  ballItem('b19', 190, 'snow', '#f8fcff', '#cfe6fa', '#4f9fe8', MATT),
  ballItem('b45', 195, 'wool', '#e8574a', '#f28a7a', '#b8362c', MATT),
  ballItem('b9', 200, 'lava', '#231614', '#ff6a1f', '#ffd24a', [0.8, 0, 0], { glow: 1.5, pulse: 1 }),
  ballItem('b46', 205, 'timber', '#c08a50', '#7a4a22', '#e0b47a', SOFT),
  ballItem('b43', 210, 'burger', '#d98a3a', '#6b3a1f', '#5fae3a', SOFT),
  ballItem('b20', 220, 'eye', '#fbf8f4', '#2f8fd8', '#0c0d12', [0.05, 0, 1]),
  ballItem('b44', 230, 'jawbreaker', '#ffffff', '#ff5fa8', '#3fc4f0', GLOSS),
  ballItem('b49', 235, 'tiger', '#ff9a2b', '#1c1410', '#fff6e8', SOFT),
  ballItem('b21', 240, 'bowling', '#22348f', '#7a9cff', '#0b1130', [0.05, 0, 1]),
  ballItem('b50', 245, 'panda', '#fbfaf6', '#17181c', '#ff9ab0', SOFT),
  ballItem('b51', 255, 'frog', '#5fc83f', '#eaf5c0', '#12180f', GLOSS),
  ballItem('b10', 260, 'rainbow', '#ffffff', '#ff5a4a', '#3fb8f0', GLOSS),
  ballItem('b52', 270, 'penguin', '#1f2a3f', '#ffffff', '#ffa51f', GLOSS),
  ballItem('b22', 280, 'moon', '#c4c4c8', '#8c8c94', '#ececf0', MATT),
  ballItem('b53', 300, 'pumpkin', '#f0761f', '#b84a10', '#ffd23e', SOFT, { glow: 1.4 }),
  ballItem('b23', 320, 'planet', '#e4bd88', '#b86a3a', '#c23f22', SOFT),
  ballItem('b54', 330, 'zombie', '#9ac46a', '#4a6b34', '#ff4a4a', SOFT),
  ballItem('b11', 340, 'galaxy', '#12143a', '#8a5fe8', '#fff3c4', [0.1, 0, 1], { glow: 0.9 }),
  ballItem('b24', 360, 'earth', '#1f6fc4', '#4a9a3f', '#ffffff', [0.35, 0, 0.6]),
  ballItem('b55', 370, 'alien', '#8cf04a', '#17131f', '#c8ff9a', GLOSS, { glow: 0.18 }),
  ballItem('b47', 380, 'mars', '#c4552a', '#7a2f1a', '#f0d8c0', MATT),
  ballItem('b25', 400, 'donut', '#d99a50', '#ff7fbf', '#ffffff', [0.18, 0, 1]),
  ballItem('b56', 410, 'patchwork', '#ffeccb', '#d63a30', '#1f86c4', MATT),
  ballItem('b48', 430, 'geode', '#5a4a52', '#a05fff', '#e8c8ff', [0.3, 0, 0.8], { glow: 0.5 }),
  ballItem('b12', 450, 'gold', '#f0b92f', '#fff0b8', '#b87f1c', METAL),
  ballItem('b26', 450, 'disco', '#d4dbe4', '#ffffff', '#ff8fe0', [0.08, 1, 0]),
  ballItem('b27', 520, 'neon', '#0e0c1f', '#ff3fc8', '#3ff0ff', GLOSS, { glow: 1.8, pulse: 1 }),
  ballItem('b57', 560, 'circuit', '#0c3a2a', '#ffcf4a', '#4affb0', SATIN, { glow: 1.2, pulse: 1 }),
  ballItem('b28', 600, 'holo', '#e4dcff', '#8fe8ff', '#ffa8e8', [0.14, 0.75, 1], { glow: 0.15, pulse: 1 }),
  ballItem('b58', 640, 'kintsugi', '#17324a', '#f0c24a', '#0d2030', GLOSS),
  ballItem('b29', 680, 'sun', '#ffa01f', '#fff0a0', '#e84a0f', MATT, { glow: 1.3, pulse: 1 }),
  ballItem('b30', 760, 'chrome', '#e8edf2', '#aab3bf', '#ffc83d', [0.04, 1, 0]),
  ballItem('b31', 850, 'smile', '#ffd21f', '#17130f', '#ff7a5a', GLOSS, { glow: 0.12, pulse: 1 }),
  ballItem('b59', 900, 'dragonegg', '#1c5f52', '#3fe0a8', '#0c2a26', [0.25, 0.35, 1], { glow: 0.25, pulse: 1 }),
  ballItem('b32', 1000, 'diamond', '#dff6ff', '#ffffff', '#b8a8ff', [0.03, 0.12, 1], { glow: 0.34, pulse: 1 }),
  ballItem('g24', 1200, 'clockwork', '#14161b', '#f0bd3c', '#ff2f4a', [0.26, 0.75, 1], { glow: 0.9, pulse: 1 }),
  ballItem('b60', 1400, 'phoenix', '#8a1410', '#ff8a1f', '#ffe27a', [0.3, 0.2, 1], { glow: 1.1, pulse: 1 }),
  ballItem('g16', 1600, 'royal', '#5b2bb0', '#f0c24a', '#ff4a5e', [0.2, 0.3, 1], { glow: 0.8, pulse: 1 }),
];

/* ---- the kit: a workshop for one club ----
   The frame is the putter's: the face is the plane z = 0 and looks down +z at the ball, the sole stands on y = 0, the
   player is behind it at -z looking down, and the heel is at +x. A head stays inside HEAD_W across, HEAD_D back
   and 0.1 up, so it never reaches the ball, a wall or the ground. Parts are gathered by material and come out as one
   mesh each, so the most elaborate club costs a handful of draw calls. */
const HOSEL = [0.0612, 0.042, -0.026], Q90 = Math.PI / 2;
const gearTex = {};
/* a tiling square drawn once for good: brushed steel, carbon weave, leather, turned wood, scales */
function gearCanvas(key, n, draw, data) {
  if (gearTex[key]) return gearTex[key];
  const t = canvasTex(n, n, x => draw(x, rng32(11), n)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  if (data) t.colorSpace = THREE.NoColorSpace;
  t.userData.keep = true; return gearTex[key] = t;
}
const GEAR_TEX = {
  brushed: () => gearCanvas('brushed', 128, (x, r, n) => { x.fillStyle = '#808080'; x.fillRect(0, 0, n, n); for (let i = 0; i < 500; i++) { const v = 70 + r() * 120 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(0, r() * n, n, 0.5 + r()); } }, true),
  carbon: () => gearCanvas('carbon', 64, (x, r, n) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const up = (i + j) % 4 < 2, g = up ? x.createLinearGradient(i * 8, 0, i * 8 + 8, 0) : x.createLinearGradient(0, j * 8, 0, j * 8 + 8); g.addColorStop(0, '#16181c'); g.addColorStop(0.5, up ? '#4a4f59' : '#30343c'); g.addColorStop(1, '#16181c'); x.fillStyle = g; x.fillRect(i * 8, j * 8, 8, 8); } }),
  wood: () => gearCanvas('wood', 256, (x, r, n) => { x.fillStyle = '#b98652'; x.fillRect(0, 0, n, n); for (let i = 0; i < 90; i++) { x.strokeStyle = r() < 0.6 ? `rgba(84,46,18,${0.12 + r() * 0.3})` : `rgba(255,220,170,${0.1 + r() * 0.2})`; x.lineWidth = 0.6 + r() * 2.4; const y = r() * n, a = 2 + r() * 6, p = r() * 6; x.beginPath(); for (let u = 0; u <= n; u += 8) x.lineTo(u, y + Math.sin(u / n * Math.PI * 2 + p) * a); x.stroke(); } }),
  damascus: () => gearCanvas('damascus', 256, (x, r, n) => { x.fillStyle = '#c4cad2'; x.fillRect(0, 0, n, n); for (let i = 0; i < 46; i++) { x.strokeStyle = i % 2 ? '#5f6874' : '#8a939f'; x.lineWidth = 2.2; x.beginPath(); for (let u = 0; u <= n; u += 4) x.lineTo(u, i * 6 - 6 + Math.sin(u / n * Math.PI * 4 + Math.sin(i * 0.32) * 2.4) * 9 + Math.sin(u / n * Math.PI * 10 + i * 0.5) * 3); x.stroke(); } }),
  scales: () => gearCanvas('scales', 128, (x, r, n) => { x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, n, n); for (let j = 8; j >= -1; j--) for (let i = -1; i < 9; i++) { const cx = i * 16 + (j % 2 ? 8 : 0), cy = j * 16, g = x.createRadialGradient(cx, cy + 2, 1, cx, cy + 4, 13); g.addColorStop(0, '#ffffff'); g.addColorStop(0.8, '#bdbdbd'); g.addColorStop(1, '#5a5a5a'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 11.5, 0, Math.PI * 2); x.fill(); } }),
  candy: () => gearCanvas('candy', 128, (x, r, n) => { x.fillStyle = '#fffaf2'; x.fillRect(0, 0, n, n); for (let i = -2; i < 4; i++) { x.fillStyle = '#e0202e'; x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 26, 0); x.lineTo(i * 64 + 90, n); x.lineTo(i * 64 + 64, n); x.fill(); x.fillStyle = '#e0202e'; x.beginPath(); x.moveTo(i * 64 + 34, 0); x.lineTo(i * 64 + 39, 0); x.lineTo(i * 64 + 103, n); x.lineTo(i * 64 + 98, n); x.fill(); } }),
  lava: () => gearCanvas('lava', 256, (x, r, n) => { x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.lineCap = 'round'; const go = (w, c) => { const q = rng32(5); x.strokeStyle = c; x.lineWidth = w; for (let i = 0; i < 16; i++) { let a = q() * n, b = q() * n; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 6; k++) { a += (q() - 0.5) * 70; b += (q() - 0.5) * 70; x.lineTo(a, b); } x.stroke(); } }; go(13, '#5a1200'); go(7, '#ff4a0a'); go(2.6, '#ffe07a'); }),
  stone: () => gearCanvas('stone', 128, (x, r, n) => { x.fillStyle = '#b0aba0'; x.fillRect(0, 0, n, n); for (let i = 0; i < 900; i++) { const v = 130 + r() * 90 | 0; x.fillStyle = `rgba(${v},${v - 4},${v - 14},.5)`; x.fillRect(r() * n, r() * n, 2.4, 2.4); } x.strokeStyle = '#6f6a60'; x.lineWidth = 2.4; for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(0, j * 32 + 1); x.lineTo(n, j * 32 + 1); for (let i = 0; i < 3; i++) { const u = i * 48 + (j % 2) * 24; x.moveTo(u, j * 32); x.lineTo(u, j * 32 + 32); } x.stroke(); } }),
  pearl: () => gearCanvas('pearl', 128, (x, r, n) => { const c = ['#fff4f0', '#e4f4ff', '#ffe4f4', '#eafff4', '#fff8dc']; for (let i = 0; i < 90; i++) { const a = r() * n, b = r() * n, s = 14 + r() * 30, g = x.createRadialGradient(a, b, 0, a, b, s); g.addColorStop(0, c[i % 5]); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = i ? g : '#f4f0f4'; x.fillRect(0, 0, n, n); } }),
};
/* materials by name, made fresh for each club (a club is thrown away whole) */
const metalOf = (c, r = 0.26, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, metalness: 1, roughness: r }, o));
const satinOf = (c, o) => metalOf(c, 0.62, Object.assign({ roughnessMap: GEAR_TEX.brushed() }, o));
const paintOf = (c, r = 0.3, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: r, clearcoat: r < 0.5 ? 1 : 0, clearcoatRoughness: 0.08 }, o));
const litOf = (c, k = 1.6, pulse = true) => { const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, emissive: new THREE.Color(c), emissiveIntensity: k }); if (pulse) m.userData.pulse = k; return m; };
const texturedOf = (t, c = '#ffffff', r = 0.55, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, map: t, roughness: r }, o));

function gearKit() {
  const bins = new Map(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), N = new THREE.Matrix3(), v = new THREE.Vector3();
  const k = {
    /* a part: material, shape, where, turned how, stretched how */
    add(m, geo, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
      Q.setFromEuler(E.set(rot[0], rot[1], rot[2])); M.compose(P.fromArray(pos), Q, typeof scl === 'number' ? S.setScalar(scl) : S.fromArray(scl));
      return k.put(m, geo, M);
    },
    put(m, geo, mx) {
      if (!bins.has(m)) bins.set(m, { p: [], n: [], u: [] });
      const b = bins.get(m), g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, flip = mx.determinant() < 0;
      N.getNormalMatrix(mx);
      for (let i = 0; i < p.count; i++) {
        const j = flip ? i - i % 3 + (2 - i % 3) : i;
        v.fromBufferAttribute(p, j).applyMatrix4(mx); b.p.push(v.x, Math.max(0, v.y), v.z);   /* flat where it stands */
        v.fromBufferAttribute(n, j).applyMatrix3(N).normalize(); b.n.push(v.x, v.y, v.z);
        b.u.push(u ? u.getX(j) : 0, u ? u.getY(j) : 0);
      }
      if (g !== geo) g.dispose(); geo.dispose(); return k;
    },
    /* both sides of the middle: f(-1), f(1) */
    twin(f) { f(-1); f(1); return k; },
    box: (m, w, h, d, r, pos, rot) => k.add(m, gearBox(w, h, d, r), pos, rot),
    ball: (m, r, pos, scl, w = r < 0.003 ? 12 : 22) => k.add(m, new THREE.SphereGeometry(r, w, Math.round(w * 0.7)), pos, undefined, scl),
    /* a rod along x, y or z */
    rod: (m, r0, r1, len, pos, ax = 'x', seg = 24) => k.add(m, new THREE.CylinderGeometry(r1, r0, len, seg), pos, ax === 'x' ? [0, 0, -Q90] : ax === 'z' ? [Q90, 0, 0] : undefined),
    pill: (m, r, len, pos, rot = [0, 0, Q90], scl) => k.add(m, new THREE.CapsuleGeometry(r, len, 8, 22), pos, rot, scl),
    ringed: (m, R, r, pos, rot, scl, arc) => k.add(m, new THREE.TorusGeometry(R, r, r < 0.0015 ? 6 : 10, R < 0.012 ? 24 : 36, arc || Math.PI * 2), pos, rot, scl),
    cone: (m, r, h, pos, rot, seg = 18, scl) => k.add(m, new THREE.ConeGeometry(r, h, seg), pos, rot, scl),
    limb(m, a, b, r, r2 = r) {
      const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), L = d.length();
      M.compose(p.addScaledVector(d, 0.5), Q.setFromUnitVectors(v.set(0, 1, 0), d.normalize()), S.setScalar(1));
      /* a wire needs fewer sides than a leg */
      return k.put(m, r2 === r ? r < 0.0012 ? new THREE.CapsuleGeometry(r, L, 2, 6) : r < 0.003 ? new THREE.CapsuleGeometry(r, L, 3, 8) : new THREE.CapsuleGeometry(r, L, 6, 14) : new THREE.CylinderGeometry(r2, r, L, 14), M);
    },
    tube: (m, pts, r, seg = 40, closed = false) => k.add(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), seg, r, 12, closed)),
    /* an outline seen from above, [x, z] with z counted back from the face, raised from y0 to y1 with soft edges */
    plan(m, pts, y0, y1, r = 0.0016, holes = [], round = 0) {
      const g = gearPlan(pts, y1 - y0, r, holes, round); return k.add(m, g, [0, y0, 0]);
    },
    /* the same, seen by the player from behind: [x, y] pushed forward from z0 to z1 */
    side(m, pts, z0, z1, r = 0.0014, holes = [], round = 0) {
      const g = gearPlan(pts, z1 - z0, r, holes, round, true); return k.add(m, g, [0, 0, z0]);
    },
    spin: (m, prof, pos, rot, scl, seg = 40) => k.add(m, new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), seg), pos, rot, scl),
    done(name) {
      const g = new THREE.Group(); g.name = name || '';
      for (const [m, b] of bins) {
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
        const o = new THREE.Mesh(gearWeld(geo), m); o.castShadow = true; if (m.transparent) o.renderOrder = 1; g.add(o);
      }
      return g;
    },
  };
  return k;
}
/* shared corners back to one vertex each: a third of the size for the app's files */
function gearWeld(geo) {
  const at = ['position', 'normal', 'uv'].map(n => geo.attributes[n]), seen = new Map(), idx = [], out = [[], [], []];
  for (let i = 0; i < at[0].count; i++) {
    const key = at.map((a, j) => { let s = ''; for (let c = 0; c < a.itemSize; c++) s += Math.round(a.getComponent(i, c) * (j ? 500 : 2e5)) + ','; return s; }).join('|');
    let q = seen.get(key);
    if (q === undefined) { q = seen.size; seen.set(key, q); at.forEach((a, j) => { for (let c = 0; c < a.itemSize; c++) out[j].push(a.getComponent(i, c)); }); }
    idx.push(q);
  }
  const g = new THREE.BufferGeometry(); ['position', 'normal', 'uv'].forEach((n, j) => g.setAttribute(n, new THREE.Float32BufferAttribute(out[j], j === 2 ? 2 : 3))); g.setIndex(idx); geo.dispose(); return g;
}
/* a block with rounded edges, from its middle */
function gearBox(w, h, d, r = 0.002) {
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const a = w / 2 - r, b = h / 2 - r, s = new THREE.Shape(), q = r * 0.5;
  s.absarc(a, b, q, 0, Q90); s.absarc(-a, b, q, Q90, Math.PI); s.absarc(-a, -b, q, Math.PI, Math.PI * 1.5); s.absarc(a, -b, q, Math.PI * 1.5, Math.PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - r, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 3, curveSegments: 4 }); g.translate(0, 0, -(d - r) / 2); return gearUV(gearSmooth(g), 1 / 0.05);
}
/* an outline with its corners rounded by `round`, extruded; lying flat (z back from the face) or standing */
function gearPlan(pts, tall, r, holes, round, standing) {
  const path = (list, cls) => {
    const s = new cls(), n = list.length;
    if (!round) list.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
    else for (let i = 0; i < n; i++) {
      const a = list[(i + n - 1) % n], b = list[i], c = list[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(b[2] === undefined ? round : b[2], la * 0.48, lc * 0.48);
      const p0 = [b[0] + (a[0] - b[0]) / la * q, b[1] + (a[1] - b[1]) / la * q], p1 = [b[0] + (c[0] - b[0]) / lc * q, b[1] + (c[1] - b[1]) / lc * q];
      if (i) s.lineTo(...p0); else s.moveTo(...p0); s.quadraticCurveTo(b[0], b[1], ...p1);
    }
    s.closePath(); return s;
  };
  const s = path(pts, THREE.Shape); for (const h of holes) s.holes.push(path(h, THREE.Path));
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-4, tall - r * 2), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 3, curveSegments: 7 });
  gearUV(g, 1 / 0.05); g.translate(0, 0, r); gearSmooth(g);
  /* outline y is distance back: (x, y, depth) -> (x, depth, -y) */
  if (!standing) g.rotateX(-Q90); return g;
}
/* extrusions come faceted: faces that meet at less than `max` share their light, sharper corners stay corners */
function gearSmooth(g, max = 0.62) {
  const p = g.attributes.position, n = g.attributes.normal, at = new Map(), lim = Math.cos(max), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), F = [], key = [];
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); F.push(b.clone().cross(c)); }
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 2e5) + ',' + Math.round(p.getY(i) * 2e5) + ',' + Math.round(p.getZ(i) * 2e5); key.push(k); if (!at.has(k)) at.set(k, []); at.get(k).push(i / 3 | 0); }
  const U = F.map(v => v.clone().normalize());
  for (let i = 0; i < p.count; i++) { const f = i / 3 | 0; a.set(0, 0, 0); for (const q of at.get(key[i])) if (U[q].dot(U[f]) > lim) a.add(F[q]); a.normalize(); n.setXYZ(i, a.x, a.y, a.z); }
  return g;
}
/* extrusions carry metres for uvs: one tile of a texture is 5 cm */
function gearUV(g, k) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k); return g; }
const ngon = (n, r, cx = 0, cy = 0, a = 0, sy = 1) => Array.from({ length: n }, (_, i) => [cx + Math.cos(a + i / n * Math.PI * 2) * r, cy + Math.sin(a + i / n * Math.PI * 2) * r * sy]);
const starPts = (R, r, cx = 0, cy = 0, n = 5, a = Q90) => Array.from({ length: n * 2 }, (_, i) => { const d = i % 2 ? r : R, q = a + i * Math.PI / n; return [cx + Math.cos(q) * d, cy + Math.sin(q) * d]; });
/* two eyes that look back at the player, up a little */
function gearEyes(k, r, at, gap, { white = '#ffffff', ink = '#0f0d0c', lid = null, up = 0.5, wide = 0.55 } = {}) {
  const w = paintOf(white, 0.1), d = paintOf(ink, 0.05), g = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), c = Math.cos(up), s = Math.sin(up);
  for (const q of gap ? [-1, 1] : [0]) {
    const x = at[0] + q * gap; k.ball(w, r, [x, at[1], at[2]]); k.ball(d, r * wide, [x, at[1] + s * r * 0.62, at[2] - c * r * 0.62], [1, 1, 1]);
    k.ball(g, r * 0.16, [x + r * 0.16, at[1] + s * r * 0.62 + (s + 0.3) * r * 0.42, at[2] - c * r * 0.62 - c * r * 0.42], 1, 10);
    if (lid) k.add(lid, new THREE.SphereGeometry(r * 1.1, 20, 10, 0, Math.PI * 2, 0, Q90 * 0.8), [x, at[1], at[2]], [0.35, 0, q * 0.3]);
  }
}

/* ---- the shafts and the grip ----
   Every shaft starts at the hosel and leans to the hands the same way, so the swing looks alike in every hand. */
const SHAFT_LEN = 0.62;
const SHAFTS = {
  steel: k => stepped(k, metalOf('#d5dbe3', 0.16), metalOf('#eef2f6', 0.08)),
  black: k => stepped(k, metalOf('#2a2c32', 0.3), metalOf('#6a6f7a', 0.2)),
  gold: k => stepped(k, metalOf('#e8b63a', 0.18), metalOf('#ffe08a', 0.1)),
  rose: k => stepped(k, metalOf('#e8a890', 0.18), metalOf('#ffd8c8', 0.1)),
  blue: k => stepped(k, paintOf('#2f8fd8', 0.2), metalOf('#eef2f6', 0.1)),
  teal: k => stepped(k, metalOf('#2fa89a', 0.24), metalOf('#f0c24a', 0.14)),
  yellow: k => stepped(k, paintOf('#ffc61f', 0.2), paintOf('#e23b2e', 0.2)),
  carbon: k => { const m = texturedOf(GEAR_TEX.carbon(), '#ffffff', 0.3, { clearcoat: 1 }), g = new THREE.CylinderGeometry(0.0062, 0.0052, SHAFT_LEN, 20); gearRepeat(g, 2, 26); k.add(m, g, [0, SHAFT_LEN / 2, 0]); for (const y of [0.06, 0.09]) k.rod(metalOf('#e8414b', 0.2), 0.0064, 0.0064, 0.004, [0, y, 0], 'y'); },
  hickory: k => { const m = texturedOf(GEAR_TEX.wood(), '#c98f5a', 0.4, { clearcoat: 0.7 }), g = new THREE.CylinderGeometry(0.0074, 0.0056, SHAFT_LEN, 20); gearRepeat(g, 0.5, 0.4, true); k.add(m, g, [0, SHAFT_LEN / 2, 0]); for (let i = 0; i < 7; i++) k.ringed(paintOf('#2a1a10', 0.6), 0.0062, 0.0011, [0, 0.02 + i * 0.0026, 0], [Q90, 0, 0]); },
  branch: k => { const m = texturedOf(GEAR_TEX.wood(), '#8f6238', 0.85), r = rng32(3), pts = []; for (let i = 0; i <= 8; i++) pts.push([(r() - 0.5) * 0.005 * (i ? 1 : 0), i / 8 * SHAFT_LEN, (r() - 0.5) * 0.005 * (i ? 1 : 0)]); k.tube(m, pts, 0.0066, 48); for (const [y, a] of [[0.13, 0.4], [0.24, 2.6], [0.33, 1.2]]) { const c = [Math.cos(a), Math.sin(a)]; k.limb(m, [0, y, 0], [c[0] * 0.018, y + 0.016, c[1] * 0.018], 0.003); k.add(paintOf('#5fae3f', 0.5), new THREE.SphereGeometry(0.01, 12, 8), [c[0] * 0.025, y + 0.023, c[1] * 0.025], [0, -a, 0.7], [1, 0.22, 0.55]); } },
  bamboo: k => { const m = paintOf('#9ac24a', 0.35), d = paintOf('#6b8f2a', 0.5); for (let i = 0; i < 7; i++) { const y = i * SHAFT_LEN / 7, h = SHAFT_LEN / 7; k.spin(m, [[0.0062, 0], [0.0054, h * 0.3], [0.0054, h * 0.7], [0.0064, h]], [0, y, 0], undefined, undefined, 18); k.ringed(d, 0.006, 0.0012, [0, y + 0.001, 0], [Q90, 0, 0]); } },
  candy: k => { const m = texturedOf(GEAR_TEX.candy(), '#ffffff', 0.12, { clearcoat: 1 }), g = new THREE.CylinderGeometry(0.0072, 0.0068, SHAFT_LEN, 20); gearRepeat(g, 1, 11); k.add(m, g, [0, SHAFT_LEN / 2, 0]); },
  bone: k => { const m = paintOf('#f0e7d2', 0.55); k.rod(m, 0.0045, 0.005, SHAFT_LEN, [0, SHAFT_LEN / 2, 0], 'y'); for (let i = 0; i < 21; i++) { const y = 0.022 + i * 0.0215; k.add(m, new THREE.SphereGeometry(0.0088, 14, 10), [0, y, 0], undefined, [1, 0.62, 1]); k.cone(m, 0.0034, 0.012, [0, y, -0.009], [-Q90 - 0.5, 0, 0], 8); } },
  ice: k => stepped(k, new THREE.MeshPhysicalMaterial({ color: '#bfeaff', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.72, clearcoat: 1 }), metalOf('#eaf8ff', 0.1)),
};
function gearRepeat(g, u, v, turn) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setXY(i, (turn ? y : x) * u * (turn ? 6 : 1), (turn ? x : y) * v); } return g; }
/* drawn steel: it steps up in width on its way to the hands */
function stepped(k, m, ring) {
  const n = 9, prof = [[0.0001, 0]]; for (let i = 0; i < n; i++) { const r = 0.0048 + i * 0.00022, y = i / n * SHAFT_LEN; prof.push([r, y + 0.0008], [r, (i + 1) / n * SHAFT_LEN - 0.0008]); }
  k.spin(m, prof, undefined, undefined, undefined, 20); for (let i = 1; i < 6; i++) k.ringed(ring, 0.0049 + i * 0.00022, 0.0006, [0, i / n * SHAFT_LEN, 0], [Q90, 0, 0]);
}
/* a pistol grip: flat at the front, fuller at the top, ribbed, with a coloured cap and a band */
function gripOf(k, c) {
  const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.82 }), light = new THREE.Color(c).getHSL({}).l > 0.6, trim = paintOf(light ? '#26282d' : '#f7f3e8', 0.35), L = 0.21, y0 = 0.455, prof = [[0.0001, 0], [0.0078, 0]];
  for (let i = 0; i <= 42; i++) { const u = i / 42, r = 0.0088 + u * 0.0042 + Math.sin(u * Math.PI) * 0.0012; prof.push([r - (i % 2 && u > 0.08 && u < 0.9 ? 0.0009 : 0), 0.002 + u * (L - 0.008)]); }
  prof.push([0.0128, L - 0.003], [0.011, L], [0.0001, L]);
  k.spin(m, prof, [0, y0, 0], undefined, [1, 1, 0.9], 24); k.ringed(trim, 0.0084, 0.0012, [0, y0 + 0.002, 0], [Q90, 0, 0]); k.rod(trim, 0.0142, 0.0142, 0.006, [0, y0 + L * 0.93, 0], 'y'); k.ball(metalOf('#e8b63a', 0.2), 0.0075, [0, y0 + L, 0], [1, 0.32, 1]);
}
/* head, hosel, shaft and grip. The groups are named so the game and the exporter can tell the head from the rest */
function buildClub(look) {
  const g = new THREE.Group(), hk = gearKit(), o = HEADS[look.style](hk, look) || {}, foot = o.hosel || HOSEL;
  const head = hk.done('head'); head.userData.style = look.style; g.add(head);
  const sk = gearKit(); SHAFTS[look.shaft](sk); gripOf(sk, look.grip);
  /* the ferrule, where the shaft goes into the head */
  sk.spin(paintOf('#141518', 0.3), [[0.0001, -0.002], [0.0076, -0.002], [0.0076, 0.004], [0.0056, 0.02], [0.0001, 0.02]], undefined, undefined, undefined, 20); sk.ringed(metalOf(o.trim || '#e8edf2', 0.12), 0.0075, 0.0009, [0, 0.0045, 0], [Q90, 0, 0]);
  const shaft = sk.done('shaft'); shaft.position.fromArray(foot); shaft.rotation.set(0.12, 0, -0.2);
  g.add(shaft); return g;
}
/* necks: from the head up to the shaft's foot. plumber: down the heel with a step back; post: straight up */
function neckOf(k, m, kind = 'post', x = HOSEL[0], y0 = 0.02) {
  const [, hy, hz] = HOSEL;
  if (kind === 'plumber') { k.box(m, 0.013, 0.03, 0.012, 0.003, [x, y0 + 0.012, -0.012]); k.box(m, 0.013, 0.012, 0.026, 0.003, [x, hy - 0.012, -0.02]); k.rod(m, 0.0072, 0.0072, 0.022, [x, hy - 0.006, hz], 'y'); }
  else k.spin(m, [[0.0001, 0], [0.0105, 0], [0.0082, 0.006], [0.0074, 0.012], [0.0074, hy - y0 + 0.002], [0.0001, hy - y0 + 0.002]], [x, y0, hz], undefined, undefined, 24);
}
/* a machined face: a plate let into the front with fine grooves */
function faceOf(k, m, line, w, h, y, x = 0) { k.box(m, w, h, 0.003, 0.0009, [x, y, -0.0016]); for (let i = 1; i < 7; i++) k.box(line, w * 0.94, 0.0007, 0.0006, 0.0002, [x, y - h / 2 + i * h / 7, -0.0003]); }

/* ---- the heads ---- */
const white = () => paintOf('#fbfaf4', 0.35), blackish = () => paintOf('#17181c', 0.35), steelM = () => satinOf('#c9ced6'), goldM = () => metalOf('#f0bd3c', 0.2);
/* a kept texture tiled its own way: a copy that shares the picture */
const gearRepeatOf = (t, u, v) => { const c = t.clone(); c.repeat.set(u, v); return c; };
const HEADS = {
  /* the classic blade: a milled bar, a flange, two bumpers, a plumber's neck */
  heelblade(k, L) {
    const m = satinOf(L.head), d = metalOf('#7d848e', 0.4), red = paintOf('#e23b2e', 0.3);
    k.side(m, [[-0.079, 0.001], [-0.081, 0.02], [-0.074, 0.031], [0.064, 0.028], [0.077, 0.022], [0.078, 0.001]], -0.012, 0, 0.0012, [], 0.007);
    k.plan(m, [[-0.076, 0.008], [0.075, 0.008], [0.073, 0.03], [0.058, 0.039], [-0.06, 0.039], [-0.074, 0.03]], 0, 0.009, 0.0014, [], 0.008);
    k.twin(s => { k.plan(m, [[s * 0.075, 0.008], [s * 0.045, 0.008], [s * 0.05, 0.033], [s * 0.07, 0.03]], 0.004, 0.021, 0.002, [], 0.006); k.rod(red, 0.0032, 0.0032, 0.001, [s * 0.061, 0.0211, -0.02], 'y'); });
    k.box(white(), 0.0026, 0.0006, 0.027, 0.0002, [0, 0.0092, -0.024]); faceOf(k, d, m, 0.09, 0.02, 0.0145, -0.004); neckOf(k, m, 'plumber');
  },
  /* wide brass, round at the back, coral in the milling */
  flange(k, L) {
    const m = satinOf(L.head), c = paintOf('#ef6a55', 0.3), arc = r => Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI; return [Math.cos(a) * r, 0.01 + Math.sin(a) * r * 0.66]; });
    k.side(m, [[-0.074, 0.001], [-0.076, 0.026], [0.074, 0.026], [0.076, 0.001]], -0.011, 0, 0.0014, [], 0.006);
    k.plan(m, arc(0.073), 0, 0.012, 0.003); k.plan(c, arc(0.056), 0.011, 0.0126, 0.0004); k.plan(m, arc(0.0535), 0.011, 0.0142, 0.0012);
    for (const x of [-0.012, 0, 0.012]) k.box(c, 0.0022, 0.0006, 0.026, 0.0002, [x, 0.0144, -0.024]); faceOf(k, metalOf('#b98722', 0.4), m, 0.08, 0.018, 0.0135); neckOf(k, m);
  },
  /* copper round a slab of oiled walnut */
  walnut(k, L) {
    const m = metalOf(L.head, 0.24), w = texturedOf(GEAR_TEX.wood(), '#8a5230', 0.38, { clearcoat: 0.8 }), b = metalOf('#e8c07a', 0.2);
    k.plan(m, [[-0.078, 0], [0.078, 0], [0.076, 0.05], [0.062, 0.057], [-0.062, 0.057], [-0.076, 0.05]], 0, 0.02, 0.002, [], 0.008);
    k.plan(w, [[-0.066, 0.011], [0.066, 0.011], [0.064, 0.044], [0.054, 0.05], [-0.054, 0.05], [-0.064, 0.044]], 0.012, 0.025, 0.003, [], 0.007);
    k.twin(s => { k.rod(b, 0.004, 0.004, 0.0014, [s * 0.052, 0.0252, -0.03], 'y'); k.box(m, 0.005, 0.0008, 0.0008, 0.0002, [s * 0.052, 0.0262, -0.03], [0, 0.6, 0]); });
    k.box(b, 0.0026, 0.0008, 0.036, 0.0003, [0, 0.0253, -0.031]); faceOf(k, metalOf('#a5552a', 0.35), m, 0.1, 0.014, 0.01); neckOf(k, m);
  },
  /* the first mallet: half a moon, three lines, a steel sole */
  halfmoon(k, L) {
    const m = paintOf(L.head, 0.24), s = steelM(), arc = (r, q = 0.98, o = 0.004) => Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI; return [Math.cos(a) * r, o + Math.sin(a) * r * q]; });
    k.plan(s, arc(0.068), 0, 0.01, 0.002); k.plan(m, arc(0.067, 0.97), 0.009, 0.029, 0.007); k.box(s, 0.138, 0.026, 0.008, 0.002, [0, 0.013, -0.004]);
    const w = white(); k.box(w, 0.0036, 0.0008, 0.046, 0.0003, [0, 0.0291, -0.031]); k.twin(q => k.box(w, 0.0018, 0.0008, 0.036, 0.0003, [q * 0.0215, 0.0291, -0.027]));
    k.rod(s, 0.0062, 0.0062, 0.002, [0, 0.0285, -0.06], 'y'); k.rod(blackish(), 0.003, 0.003, 0.0026, [0, 0.0286, -0.06], 'y', 6); faceOf(k, metalOf('#8d96a3', 0.35), s, 0.09, 0.018, 0.014); neckOf(k, s);
  },
  /* a hundred years old: a brass bar with a stepped back and a wrapped hickory shaft */
  hickory(k, L) {
    const m = satinOf(L.head, { roughness: 0.8 }), d = paintOf('#4a3414', 0.7), w = texturedOf(GEAR_TEX.wood(), '#a66a3a', 0.5);
    k.box(m, 0.15, 0.024, 0.014, 0.0024, [0, 0.0125, -0.007]); k.box(m, 0.15, 0.013, 0.04, 0.0024, [0, 0.007, -0.034]); k.box(w, 0.126, 0.007, 0.026, 0.002, [0, 0.0155, -0.032]);
    k.twin(s => { k.ball(m, 0.0128, [s * 0.075, 0.0128, -0.007], [0.7, 1, 0.55]); k.rod(m, 0.0035, 0.0035, 0.002, [s * 0.05, 0.0195, -0.032], 'y'); });
    for (let i = -6; i < 7; i++) k.box(d, 0.0012, 0.0008, 0.009, 0.0002, [i * 0.011, 0.0248, -0.007]); k.spin(m, [[0.0001, 0], [0.012, 0], [0.0085, 0.008], [0.0095, 0.022], [0.0001, 0.022]], [HOSEL[0], 0.022, HOSEL[2]]); k.box(m, 0.022, 0.012, 0.034, 0.004, [HOSEL[0], 0.02, -0.02]);
    return { trim: '#e0b04a' };
  },
  /* two prongs and nothing between them */
  fang(k, L) {
    const m = paintOf(L.head, 0.22), s = steelM(), w = white();
    k.plan(m, [[-0.064, 0.006], [0.064, 0.006], [0.07, 0.024], [0.062, 0.068, 0.006], [0.036, 0.072, 0.006], [0.029, 0.036], [0.012, 0.03], [-0.012, 0.03], [-0.029, 0.036], [-0.036, 0.072, 0.006], [-0.062, 0.068, 0.006], [-0.07, 0.024]], 0.003, 0.025, 0.004, [], 0.01);
    k.plan(s, [[-0.066, 0], [0.066, 0], [0.066, 0.01], [-0.066, 0.01]], 0, 0.027, 0.0018, [], 0.004); k.box(s, 0.12, 0.004, 0.03, 0.001, [0, 0.002, -0.02]);
    k.twin(q => { k.box(w, 0.0032, 0.0008, 0.044, 0.0003, [q * 0.0475, 0.0252, -0.04]); k.rod(s, 0.0085, 0.0085, 0.004, [q * 0.049, 0.0245, -0.0625], 'y'); k.rod(blackish(), 0.0036, 0.0036, 0.005, [q * 0.049, 0.0245, -0.0625], 'y', 6); });
    k.box(w, 0.0044, 0.0008, 0.018, 0.0003, [0, 0.0252, -0.02]); faceOf(k, metalOf('#26303a', 0.35), s, 0.09, 0.018, 0.0145); neckOf(k, s);
  },
  /* all edges: a dark blade folded like a stealth jet */
  stealth(k, L) {
    const m = metalOf(L.head, 0.36), e = metalOf('#7d8492', 0.24), c = paintOf('#ff6a4a', 0.25);
    k.plan(m, [[-0.082, 0], [0.078, 0], [0.074, 0.02], [0.03, 0.05], [0.012, 0.044], [-0.012, 0.044], [-0.03, 0.05], [-0.078, 0.02]], 0, 0.013, 0.0016);
    k.side(m, [[-0.083, 0.004], [-0.076, 0.03], [0.06, 0.026], [0.079, 0.02], [0.08, 0.004]], -0.01, 0, 0.0012); k.twin(s => k.plan(e, [[s * 0.07, 0.013], [s * 0.05, 0.013], [s * 0.022, 0.039], [s * 0.031, 0.043]], 0.012, 0.0165, 0.001));
    k.box(c, 0.0034, 0.0008, 0.032, 0.0003, [0, 0.0132, -0.027]); k.twin(s => k.box(c, 0.05, 0.0008, 0.0014, 0.0002, [s * 0.046, 0.0275 - (s > 0 ? 0.0016 : -0.0012), -0.0105], [0, 0, s > 0 ? -0.03 : -0.03])); k.rod(c, 0.0034, 0.0034, 0.0012, [-0.066, 0.0133, -0.016], 'y');
    faceOf(k, metalOf('#3a3d45', 0.5), c, 0.08, 0.017, 0.015); neckOf(k, m, 'plumber');
  },
  /* a frame with the weight out in its four corners */
  spider(k, L) {
    const m = paintOf(L.head, 0.2), b = metalOf('#2a2c33', 0.35), s = metalOf('#dfe5ec', 0.15), w = white();
    const hole = q => [[q * 0.012, 0.019], [q * 0.05, 0.019], [q * 0.054, 0.036], [q * 0.046, 0.058], [q * 0.012, 0.058]];
    k.plan(m, [[-0.066, 0.004], [0.066, 0.004], [0.074, 0.018], [0.068, 0.038], [0.072, 0.06], [0.06, 0.072], [-0.06, 0.072], [-0.072, 0.06], [-0.068, 0.038], [-0.074, 0.018]], 0.006, 0.024, 0.003, [hole(1), hole(-1).reverse()], 0.008);
    k.box(b, 0.138, 0.027, 0.008, 0.002, [0, 0.0135, -0.004]); k.twin(q => { for (const z of [0.0165, 0.061]) { k.rod(b, 0.0115, 0.0115, 0.026, [q * 0.0615, 0.0135, -z], 'y', 28); k.rod(s, 0.0065, 0.0065, 0.0275, [q * 0.0615, 0.0137, -z], 'y'); k.rod(b, 0.003, 0.003, 0.0285, [q * 0.0615, 0.0137, -z], 'y', 6); } });
    k.box(w, 0.004, 0.0008, 0.06, 0.0003, [0, 0.0241, -0.037]); k.twin(q => k.box(blackish(), 0.0018, 0.0008, 0.06, 0.0003, [q * 0.0062, 0.0241, -0.037])); faceOf(k, s, b, 0.09, 0.019, 0.0145); neckOf(k, b);
  },
  /* two white balls in line behind the real one */
  twoball(k, L) {
    const m = metalOf(L.head, 0.4), w = paintOf('#fdfcf8', 0.2), s = metalOf('#dfe5ec', 0.16), c = paintOf('#ff5a3c', 0.3);
    k.plan(m, [[-0.062, 0], [0.062, 0], [0.066, 0.012], [0.05, 0.026], [0.026, 0.034], [0.026, 0.066], [0.014, 0.0735], [-0.014, 0.0735], [-0.026, 0.066], [-0.026, 0.034], [-0.05, 0.026], [-0.066, 0.012]], 0, 0.022, 0.003, [], 0.008);
    for (const z of [0.0195, 0.0535]) { k.ringed(s, 0.0172, 0.0012, [0, 0.0222, -z], [Q90, 0, 0]); k.ball(w, 0.0166, [0, 0.0215, -z], [1, 0.42, 1], 32); for (let i = 0; i < 19; i++) { const a = i * 2.39996, r = Math.sqrt(i / 19) * 0.0142; k.ball(s, 0.0011, [Math.cos(a) * r, 0.0215 + Math.sqrt(1 - (r / 0.0166) ** 2) * 0.007, -z + Math.sin(a) * r], [1, 0.4, 1], 8); } }
    k.twin(q => { k.rod(s, 0.006, 0.006, 0.0014, [q * 0.05, 0.0222, -0.012], 'y'); k.rod(c, 0.0032, 0.0032, 0.002, [q * 0.05, 0.0222, -0.012], 'y'); }); faceOf(k, s, m, 0.09, 0.016, 0.0125); neckOf(k, m);
  },
  /* a bar of brass on a centre shaft, as simple as it gets */
  bullseye(k, L) {
    const m = metalOf(L.head, 0.14), b = blackish(), w = white();
    k.side(m, [[-0.07, 0.002], [-0.077, 0.012], [-0.07, 0.024], [-0.02, 0.026], [0.02, 0.026], [0.07, 0.024], [0.077, 0.012], [0.07, 0.002]], -0.018, 0, 0.002, [], 0.01); k.plan(m, [[-0.066, 0.012], [0.066, 0.012], [0.05, 0.034], [0.02, 0.04], [-0.02, 0.04], [-0.05, 0.034]], 0, 0.008, 0.002, [], 0.012);
    k.spin(m, [[0.0001, 0], [0.018, 0], [0.011, 0.006], [0.0076, 0.014], [0.0076, 0.02], [0.0001, 0.02]], [0, 0.022, -0.009], undefined, [1, 1, 0.5]); k.twin(s => { k.rod(b, 0.0066, 0.0066, 0.0012, [s * 0.048, 0.0128, -0.0181], 'z'); k.rod(w, 0.0044, 0.0044, 0.0016, [s * 0.048, 0.0128, -0.0181], 'z'); k.rod(b, 0.002, 0.002, 0.002, [s * 0.048, 0.0128, -0.0181], 'z'); });
    k.box(b, 0.0026, 0.0006, 0.018, 0.0002, [0, 0.0083, -0.03]); faceOf(k, metalOf('#c48a1c', 0.3), m, 0.09, 0.014, 0.0135); return { hosel: [0, 0.041, -0.009], trim: '#f0c24a' };
  },
  /* woven carbon between two red rails */
  carbon(k, L) {
    const c = texturedOf(GEAR_TEX.carbon(), '#ffffff', 0.28, { clearcoat: 1 }), r = metalOf('#e02a38', 0.24), s = metalOf('#dfe5ec', 0.15), d = metalOf('#30333a', 0.4), w = white();
    k.plan(d, [[-0.064, 0], [0.064, 0], [0.066, 0.06], [0.05, 0.072], [-0.05, 0.072], [-0.066, 0.06]], 0, 0.012, 0.002, [], 0.008); k.plan(c, [[-0.054, 0.007], [0.054, 0.007], [0.054, 0.054], [0.04, 0.067], [-0.04, 0.067], [-0.054, 0.054]], 0.01, 0.024, 0.0022, [], 0.007);
    k.twin(q => { k.box(r, 0.0075, 0.021, 0.06, 0.003, [q * 0.0615, 0.0135, -0.034]); k.rod(s, 0.0052, 0.0052, 0.0022, [q * 0.0615, 0.0238, -0.055], 'y'); k.rod(d, 0.0024, 0.0024, 0.0028, [q * 0.0615, 0.0238, -0.055], 'y', 6); }); k.box(d, 0.128, 0.026, 0.008, 0.0016, [0, 0.013, -0.004]);
    k.box(w, 0.0034, 0.0008, 0.05, 0.0003, [0, 0.0241, -0.035]); k.twin(q => k.plan(r, [[q * 0.012, 0.05], [q * 0.03, 0.05], [q * 0.012, 0.062]], 0.0236, 0.0246, 0.0003)); faceOf(k, s, d, 0.09, 0.018, 0.0135); neckOf(k, d);
  },
  /* a night-blue wing with gold ribs */
  wing(k, L) {
    const m = paintOf(L.head, 0.2), g = goldM(), d = metalOf('#2f3c5c', 0.35);
    k.plan(m, [[-0.07, 0.002], [0.07, 0.002], [0.088, 0.06, 0.004], [0.076, 0.068, 0.004], [0.034, 0.036], [0.016, 0.073, 0.005], [-0.016, 0.073, 0.005], [-0.034, 0.036], [-0.076, 0.068, 0.004], [-0.088, 0.06, 0.004]], 0.004, 0.022, 0.004, [], 0.009);
    k.box(d, 0.142, 0.026, 0.009, 0.002, [0, 0.013, -0.0045]); k.twin(q => { for (const u of [0, 1]) k.limb(g, [q * (0.05 + u * 0.012), 0.0218, -0.014], [q * (0.074 + u * 0.006), 0.0218, -0.056 - u * 0.001], 0.0011); k.rod(g, 0.0042, 0.0042, 0.0014, [q * 0.008, 0.0223, -0.0655], 'y'); });
    k.plan(g, [[-0.0022, 0.012], [0.0022, 0.012], [0.0046, 0.056], [0, 0.0605], [-0.0046, 0.056]], 0.0216, 0.0228, 0.0004); faceOf(k, g, d, 0.09, 0.018, 0.0135); neckOf(k, d); return { trim: '#f0c24a' };
  },
  /* folded steel, a gold bolster, a curve like a kitchen knife's */
  damascus(k, L) {
    const m = texturedOf(GEAR_TEX.damascus(), '#eef2f7', 0.28, { metalness: 0.85 }), g = goldM(), r = paintOf('#8a1f2a', 0.3);
    k.plan(m, [[-0.088, 0.004], [-0.05, 0], [0.074, 0], [0.076, 0.03], [0.05, 0.052], [0.0, 0.058], [-0.05, 0.046], [-0.078, 0.024]], 0, 0.017, 0.0024, [], 0.012); k.side(m, [[-0.086, 0.004], [-0.07, 0.027], [0.03, 0.03], [0.07, 0.026], [0.074, 0.002]], -0.01, 0, 0.0014, [], 0.008);
    k.box(g, 0.012, 0.031, 0.04, 0.003, [0.036, 0.0158, -0.0215]); k.twin(q => k.box(r, 0.0018, 0.032, 0.041, 0.0004, [0.036 + q * 0.003, 0.0158, -0.0215])); k.box(g, 0.0028, 0.0008, 0.034, 0.0003, [-0.012, 0.0172, -0.032]); k.rod(r, 0.004, 0.004, 0.0018, [-0.052, 0.0172, -0.024], 'y'); k.ringed(g, 0.0044, 0.0008, [-0.052, 0.0175, -0.024], [Q90, 0, 0]);
    faceOf(k, metalOf('#8e97a3', 0.4), m, 0.09, 0.018, 0.0145, -0.012); neckOf(k, g); return { trim: '#f0c24a' };
  },
  /* nothing left but the truss */
  skeleton(k, L) {
    const m = metalOf(L.head, 0.3), t = metalOf('#27c4b4', 0.22), w = white(), top = 0.022, lo = 0.006;
    k.box(m, 0.14, 0.026, 0.008, 0.002, [0, 0.013, -0.004]); const P = [[-0.064, 0.012], [-0.05, 0.063], [0, 0.0685], [0.05, 0.063], [0.064, 0.012]], q = (p, y) => [p[0], y, -p[1]];
    for (let i = 0; i < 4; i++) { k.limb(m, q(P[i], top), q(P[i + 1], top), 0.0032); k.limb(m, q(P[i], lo), q(P[i + 1], lo), 0.0032); k.limb(m, q(P[i], top), q(P[i + 1], lo), 0.002); k.limb(m, q(P[i], lo), q(P[i + 1], top), 0.002); }
    for (const p of P) { k.limb(m, q(p, lo), q(p, top), 0.0032); for (const y of [lo, top]) k.ball(t, 0.0052, q(p, y)); } for (const p of [P[1], P[3]]) k.limb(m, q(p, top), [p[0] * 0.2, top, -0.012], 0.0026);
    k.rod(t, 0.0125, 0.0125, 0.02, [0, 0.014, -0.036], 'y', 32); k.rod(metalOf('#dfe5ec', 0.15), 0.0085, 0.0085, 0.0214, [0, 0.014, -0.036], 'y'); k.limb(m, [0, 0.014, -0.006], [0, 0.014, -0.068], 0.0036); k.box(w, 0.003, 0.0008, 0.016, 0.0003, [0, 0.0248, -0.036]);
    faceOf(k, t, m, 0.09, 0.018, 0.0135); neckOf(k, m);
  },
  /* solid gold, struck like a medal */
  goldtour(k, L) {
    const m = metalOf(L.head, 0.14), s = satinOf('#e0a92f'), p = paintOf('#fff8e6', 0.12), arc = (r, y = 0.98) => ngon(48, r, 0, 0.036, 0, y);
    k.plan(s, [[-0.074, 0], [0.074, 0], [0.074, 0.014], [0.05, 0.03], [-0.05, 0.03], [-0.074, 0.014]], 0, 0.021, 0.002, [], 0.006); k.plan(m, arc(0.0375), 0, 0.024, 0.003); k.plan(s, arc(0.032), 0.022, 0.0252, 0.0008); k.plan(m, starPts(0.031, 0.02, 0, 0.036, 12), 0.0236, 0.0268, 0.001); k.plan(p, arc(0.017), 0.025, 0.0286, 0.0012); k.plan(m, starPts(0.0135, 0.0056, 0, 0.036, 5, -Q90), 0.0278, 0.0302, 0.0008);
    k.twin(q => { for (let i = 0; i < 4; i++) k.box(m, 0.002, 0.002, 0.012, 0.0006, [q * (0.05 + i * 0.006), 0.0213, -0.009]); k.ball(p, 0.0034, [q * 0.044, 0.021, -0.019], [1, 0.6, 1]); }); faceOf(k, s, m, 0.1, 0.015, 0.0115); neckOf(k, m); return { trim: '#ffe08a' };
  },
  /* rose gold round a heart of mother-of-pearl */
  pearl(k, L) {
    const m = metalOf(L.head, 0.16), p = texturedOf(GEAR_TEX.pearl(), '#ffffff', 0.12, { clearcoat: 1, metalness: 0.15 }), heart = (s, o = 0) => Array.from({ length: 56 }, (_, i) => { const t = i / 56 * Math.PI * 2, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); return [x / 16 * 0.066 * s, 0.0395 + o + y / 16 * 0.036 * s]; });
    k.plan(m, heart(1), 0, 0.022, 0.003); k.plan(m, heart(0.84), 0.02, 0.0245, 0.0012); k.plan(p, heart(0.75), 0.022, 0.0262, 0.0016); k.box(m, 0.15, 0.024, 0.01, 0.003, [0, 0.012, -0.005]); k.box(m, 0.026, 0.02, 0.03, 0.006, [HOSEL[0], 0.0105, -0.018]);
    k.box(m, 0.0024, 0.0008, 0.034, 0.0003, [0, 0.0264, -0.036]); k.twin(q => k.ball(p, 0.0036, [q * 0.07, 0.0238, -0.005], [1, 0.7, 1])); faceOf(k, metalOf('#c97f68', 0.35), m, 0.09, 0.015, 0.0125); neckOf(k, m); return { trim: '#ffd8c8' };
  },

  /* ---- the wild ones ---- */
  skateboard(k, L) {
    const d = paintOf(L.head, 0.3), ply = paintOf('#e0b06a', 0.5), tape = paintOf('#474c57', 0.95), s = metalOf('#cfd6df', 0.25), wh = paintOf('#28c8cc', 0.3), top = [], bot = [], deck = (y0, y1, m, inset, r) => {
      const f = x => 0.026 + Math.max(0, Math.abs(x) - 0.05) ** 1.5 * 4.4, up = [], dn = []; for (let i = 0; i <= 24; i++) { const x = (-1 + i / 12) * (0.089 - inset); up.push([x, f(x) + y1]); dn.unshift([x, f(x) + y0]); } k.side(m, dn.reverse().concat(up.reverse()), -0.064 + inset, -0.002 - inset, r); };
    deck(0, 0.0034, ply, 0, 0.0008); deck(-0.0022, 0.0002, d, 0.0004, 0.0006); deck(0.0034, 0.0044, tape, 0.0016, 0.0002);
    k.plan(d, starPts(0.019, 0.0085, 0, 0.033, 5, -Q90), 0.0302, 0.0314, 0.0003); for (const x of [-0.047, 0.047]) { k.box(s, 0.02, 0.006, 0.026, 0.002, [x, 0.021, -0.033]); k.rod(s, 0.0026, 0.0026, 0.054, [x, 0.0105, -0.033], 'z'); for (const z of [-0.009, -0.057]) { k.rod(wh, 0.0105, 0.0105, 0.012, [x, 0.0106, z], 'z', 28); k.rod(s, 0.0042, 0.0042, 0.0128, [x, 0.0106, z], 'z'); } k.twin(q => { for (const z of [-0.022, -0.044]) k.rod(s, 0.0014, 0.0014, 0.001, [x + q * 0.006, 0.0306, z], 'y', 8); }); }
    neckOf(k, s, 'post', HOSEL[0], 0.03);
  },
  hotdog(k, L) {
    const bun = paintOf(L.head, 0.55), in_ = paintOf('#f6dfae', 0.8), dog = paintOf('#c2401f', 0.22), must = paintOf('#ffcf1f', 0.2), leaf = paintOf('#6fbf3f', 0.5), pts = [];
    k.twin(q => { k.pill(bun, 0.0165, 0.112, [0, 0.0175, -0.033 + q * 0.0165], [0, 0, Q90], [1, 1, 1]); k.box(in_, 0.118, 0.018, 0.003, 0.001, [0, 0.0235, -0.033 + q * 0.0075], [q * 0.18, 0, 0]); });
    k.pill(dog, 0.0122, 0.136, [0, 0.0305, -0.033]); k.twin(q => k.ball(dog, 0.0036, [q * 0.0815, 0.0305, -0.033])); for (let i = 0; i <= 26; i++) pts.push([-0.062 + i * 0.00477, 0.0432 - Math.abs((i % 4) - 2) * 0.0008, -0.033 + [0, 0.0072, 0, -0.0072][i % 4]]); k.tube(must, pts, 0.0024, 120);
    for (let i = 0; i < 9; i++) k.ball(leaf, 0.0075, [-0.052 + i * 0.013, 0.0312, -0.033 + (i % 2 ? 0.0125 : -0.0135)], [1.1, 0.34, 0.8], 10); const r = rng32(4), seed = paintOf('#fff0c8', 0.5); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 0.11, a = 0.35 + r() * 1.0; k.ball(seed, 0.0021, [x, 0.0175 + Math.sin(a) * 0.0166, -0.0495 - Math.cos(a) * 0.0166], [1.5, 0.6, 0.9], 8); }
    k.rod(bun, 0.009, 0.0075, 0.018, [HOSEL[0], 0.034, HOSEL[2]], 'y');
  },
  brick(k, L) {
    const brick = (c, w, d, x, y, z) => { const m = paintOf(c, 0.18), u = 0.0205, h = 0.0205; k.box(m, w * u - 0.0004, h, d * u - 0.0004, 0.0012, [x, y + h / 2, z]); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { k.rod(m, 0.0063, 0.0063, 0.0042, [x + (i - (w - 1) / 2) * u, y + h + 0.0018, z + (j - (d - 1) / 2) * u], 'y', 20); } };
    brick(L.head, 4, 3, -0.041, 0, -0.0315); brick('#ffc61f', 4, 3, 0.041, 0, -0.0315); brick('#2f7fd0', 4, 2, 0.0, 0.0205, -0.0418); brick('#3fae4a', 2, 1, -0.0615, 0.0205, -0.0418); brick('#fbfaf4', 1, 1, -0.0102, 0.041, -0.052); brick(L.head, 2, 1, HOSEL[0] - 0.0103, 0.0205, -0.0215);
  },
  log(k, L) {
    const bark = texturedOf(GEAR_TEX.wood(), '#6b4326', 0.95), cut = paintOf('#e8c08a', 0.7), ring = paintOf('#a8703a', 0.7), moss = paintOf('#5f9f3a', 0.95), cap = paintOf('#e23b2e', 0.2), w = paintOf('#fff8ea', 0.4), r = rng32(8);
    const prof = [[0.0001, -0.078], [0.021, -0.078], [0.0245, -0.075]]; for (let i = 0; i <= 14; i++) prof.push([0.0245 + Math.sin(i * 2.3) * 0.0012, -0.072 + i * 0.0103]); prof.push([0.021, 0.078], [0.0001, 0.078]); k.spin(bark, prof, [0, 0.0248, -0.034], [0, 0, Q90], [1, 1, 1.12], 30);
    k.twin(q => { k.rod(cut, 0.0212, 0.0212, 0.002, [q * 0.0785, 0.0248, -0.034], 'x', 30); for (const R of [0.006, 0.0115, 0.0165]) k.ringed(ring, R, 0.0008, [q * 0.0796, 0.0248, -0.034], [0, Q90, 0]); }); for (let i = 0; i < 13; i++) { const a = r() * 0.9 - 0.25, x = -0.05 + r() * 0.085; k.ball(moss, 0.008 + r() * 0.006, [x, 0.0248 + Math.cos(a) * 0.024, -0.034 - Math.sin(a) * 0.026], [1.3, 0.4, 1], 10); }
    for (const [x, s] of [[-0.036, 1], [-0.018, 0.66]]) { k.rod(w, 0.0056 * s, 0.0044 * s, 0.016 * s, [x, 0.0545 * (s < 1 ? 0.97 : 1), -0.04], 'y'); k.add(cap, new THREE.SphereGeometry(0.0135 * s, 24, 12, 0, Math.PI * 2, 0, Q90), [x, 0.05 + 0.0115 * s, -0.04], [0, 0, 0], [1, 0.85, 1]); for (let i = 0; i < 6; i++) { const a = i * 1.05, q = i ? 0.0085 : 0; k.ball(w, 0.0022 * s, [x + Math.cos(a) * q * s, 0.05 + 0.0115 * s + (i ? 0.0088 : 0.0114) * s, -0.04 + Math.sin(a) * q * s], [1, 0.6, 1], 8); } }
    k.limb(bark, [HOSEL[0], 0.036, HOSEL[2]], [HOSEL[0], 0.046, HOSEL[2]], 0.0085);
  },
  candy(k, L) {
    const m = texturedOf(GEAR_TEX.candy(), '#ffffff', 0.1, { clearcoat: 1 }), g = paintOf('#2fa84f', 0.3), gd = goldM(), pts = [[0.0752, 0.019, -0.028], [0.03, 0.019, -0.028], [-0.03, 0.019, -0.028], [-0.058, 0.019, -0.03], [-0.074, 0.019, -0.042], [-0.068, 0.019, -0.0545], [-0.052, 0.019, -0.0562]];
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), t = new THREE.TubeGeometry(c, 70, 0.0175, 24); gearRepeat(t, 6, 1); k.add(m, t); k.twin(q => { const e = q > 0 ? pts[0] : pts[6]; k.ball(m, 0.0175, e); });
    k.twin(q => { k.ringed(g, 0.0125, 0.0045, [0.018 + q * 0.0145, 0.042, -0.034], [Q90 - 0.5, q * 0.3, 0], [1, 0.72, 1.3]); k.limb(g, [0.018, 0.0385, -0.036], [0.018 + q * 0.019, 0.028, -0.0565], 0.0042); }); k.ball(gd, 0.0072, [0.018, 0.041, -0.0355]); k.box(blackish(), 0.0006, 0.004, 0.0014, 0.0001, [0.018, 0.04, -0.0425]);
    k.limb(m, [HOSEL[0], 0.03, HOSEL[2]], [HOSEL[0], 0.044, HOSEL[2]], 0.008);
  },
  cactus(k, L) {
    const m = paintOf(L.head, 0.6), pot = paintOf('#c9623a', 0.75), soil = paintOf('#4a2f1f', 1), sp = paintOf('#fff6d8', 0.4), pk = paintOf('#ff6fa8', 0.4), y = 0.026, z = -0.036;
    k.spin(pot, [[0.0001, 0], [0.0195, 0], [0.0235, 0.024], [0.0265, 0.024], [0.0265, 0.034], [0.022, 0.034], [0.0001, 0.032]], [0.082, y + 0.0005, z], [0, 0, Q90], [0.98, 1, 1]); k.rod(soil, 0.021, 0.021, 0.004, [0.049, y, z], 'x');
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.pill(m, 0.0085, 0.086, [-0.018, y + Math.cos(a) * 0.0128, z + Math.sin(a) * 0.0128], [0, 0, Q90]); for (let j = 0; j < 6; j++) if (Math.cos(a) > -0.5) k.cone(sp, 0.0009, 0.006, [-0.055 + j * 0.0165, y + Math.cos(a) * 0.0228, z + Math.sin(a) * 0.0228], [a, 0, 0], 5); } k.pill(m, 0.0165, 0.082, [-0.018, y, z]); k.ball(m, 0.0205, [-0.062, y, z]);
    k.limb(m, [-0.006, y + 0.015, z], [-0.006, y + 0.031, z], 0.0085); k.limb(m, [-0.006, y + 0.031, z], [-0.022, y + 0.031, z], 0.0085); for (let i = 0; i < 6; i++) k.ball(pk, 0.0055, [-0.0265 + Math.cos(i * 1.047) * 0.0062, y + 0.042, z + Math.sin(i * 1.047) * 0.0062], [1, 0.5, 1], 10); k.ball(paintOf('#ffd23e'), 0.004, [-0.0265, y + 0.0435, z], [1, 0.7, 1], 10);
    gearEyes(k, 0.0082, [-0.048, y + 0.012, z - 0.0165], 0.0105); k.ringed(blackish(), 0.0055, 0.0011, [-0.048, y - 0.001, z - 0.0225], [0.3, 0, Math.PI], undefined, Math.PI); k.limb(m, [HOSEL[0], 0.03, HOSEL[2]], [HOSEL[0], 0.044, HOSEL[2]], 0.0085);
  },
  sneaker(k, L) {
    const u = paintOf(L.head, 0.42), w = paintOf('#fbfaf4', 0.45), g = paintOf('#e9e6da', 0.8), n = paintOf('#1f2a44', 0.6), foot = s => [[-0.086, 0.034], [-0.076, 0.012], [-0.045, 0.004], [0, 0.012], [0.05, 0.01], [0.08, 0.018], [0.086, 0.036], [0.08, 0.054], [0.05, 0.062], [0, 0.058], [-0.045, 0.064], [-0.076, 0.056]].map(([x, z]) => [x * s, 0.035 + (z - 0.035) * s]);
    k.plan(g, foot(1), 0, 0.004, 0.0008, [], 0.014); k.plan(w, foot(1), 0.003, 0.0135, 0.0016, [], 0.014); k.plan(u, foot(0.995), 0.0074, 0.009, 0.0002, [], 0.014);
    k.plan(u, foot(0.95), 0.012, 0.028, 0.006, [], 0.016); k.add(w, new THREE.SphereGeometry(0.026, 28, 14, 0, Math.PI * 2, 0, Q90), [-0.056, 0.0125, -0.0345], undefined, [1.0, 0.9, 0.98]); k.plan(u, [[-0.03, 0.013], [0.07, 0.014], [0.078, 0.034], [0.07, 0.056], [-0.03, 0.057], [-0.042, 0.035]], 0.02, 0.041, 0.008, [], 0.014); k.plan(u, [[0.022, 0.016], [0.066, 0.017], [0.074, 0.035], [0.066, 0.054], [0.022, 0.055], [0.012, 0.035]], 0.034, 0.056, 0.004, [[[0.026, 0.024], [0.06, 0.024], [0.066, 0.035], [0.06, 0.046], [0.026, 0.047], [0.02, 0.035]].reverse()], 0.012);
    k.plan(n, [[0.026, 0.024], [0.06, 0.024], [0.066, 0.035], [0.06, 0.046], [0.026, 0.047], [0.02, 0.035]], 0.03, 0.046, 0.001, [], 0.01); k.box(w, 0.05, 0.004, 0.017, 0.002, [-0.012, 0.0405, -0.035], [0, 0, 0.17]); for (let i = 0; i < 4; i++) { const x = -0.03 + i * 0.0115, y = 0.0405 + i * 0.0022; k.limb(w, [x, y, -0.0235], [x + 0.004, y + 0.0008, -0.0465], 0.0018); k.limb(w, [x + 0.004, y, -0.0235], [x, y + 0.0012, -0.0465], 0.0018); }
    k.twin(q => k.ringed(w, 0.0075, 0.0018, [0.012, 0.0515, -0.035 + q * 0.0082], [Q90 - 0.3, 0, 0], [1.2, 0.9, 1])); neckOf(k, n, 'post', HOSEL[0], 0.03);
    const s = gearPlan(starPts(0.0115, 0.0052, 0.034, 0.029), 0.0022, 0.0004, [], 0, true); k.add(w, s, [0, 0, -0.0615]);
  },
  duck(k, L) {
    const m = paintOf(L.head, 0.16), o = paintOf('#ff7a1f', 0.25), wat = new THREE.MeshPhysicalMaterial({ color: '#5fd0f4', roughness: 0.06, transparent: true, opacity: 0.7, clearcoat: 1 }), z = -0.036;
    k.plan(wat, ngon(40, 0.088, 0, 0.036, 0, 0.41), 0, 0.005, 0.002); k.ringed(white(), 0.07, 0.0011, [0, 0.0052, z], [Q90, 0, 0], [1, 0.41, 1]);
    k.ball(m, 1, [0.012, 0.0245, z], [0.056, 0.0235, 0.0275], 34); k.ball(m, 1, [-0.018, 0.027, z], [0.03, 0.0235, 0.026], 28); k.add(m, new THREE.ConeGeometry(0.0145, 0.034, 20), [0.066, 0.041, z], [0, 0, -0.85], [1, 1, 1.15]); k.twin(q => { k.ball(m, 1, [0.018, 0.03, z + q * 0.0245], [0.03, 0.0135, 0.0065], 22); for (let i = 0; i < 3; i++) k.ball(m, 1, [0.042 + i * 0.0035, 0.032 - i * 0.005, z + q * 0.0255], [0.0095, 0.0038, 0.004], 12); });
    k.ball(m, 0.0235, [-0.032, 0.064, z], 1, 30); k.ball(m, 1, [-0.028, 0.044, z], [0.021, 0.014, 0.02]); k.add(m, new THREE.ConeGeometry(0.004, 0.014, 10), [-0.028, 0.09, z], [0, 0, -0.5]); k.ball(o, 1, [-0.0565, 0.0615, z], [0.0125, 0.0036, 0.011]); k.ball(o, 1, [-0.054, 0.0575, z], [0.0098, 0.0028, 0.009]);
    const w = white(), b = blackish(); k.twin(q => { k.ball(b, 0.0046, [-0.0435, 0.071, z + q * 0.0165], [0.8, 1, 0.7]); k.ball(w, 0.0015, [-0.0455, 0.0732, z + q * 0.0192], 1, 8); k.ball(paintOf('#ffab4a', 0.5), 0.0042, [-0.036, 0.059, z + q * 0.021], [1, 0.7, 0.4], 10); });
    k.limb(m, [HOSEL[0], 0.026, HOSEL[2]], [HOSEL[0], 0.044, HOSEL[2]], 0.0085);
  },
  dachshund(k, L) {
    const m = paintOf(L.head, 0.5), d = paintOf('#4a2412', 0.5), t = paintOf('#d99a5a', 0.6), r = paintOf('#e0303a', 0.35), b = paintOf('#17110e', 0.12), z = -0.036;
    k.pill(m, 0.0185, 0.082, [0.014, 0.033, z]); k.ball(t, 1, [0.012, 0.0245, z], [0.052, 0.0125, 0.0165]); k.ball(m, 0.0205, [-0.03, 0.0335, z]); k.ball(m, 0.0205, [0.056, 0.0335, z], [0.95, 1, 1.05]); for (const x of [-0.034, 0.054]) k.twin(q => { k.limb(m, [x, 0.024, z + q * 0.013], [x, 0.01, z + q * 0.0165], 0.0068); k.ball(t, 1, [x - 0.004, 0.0062, z + q * 0.0165], [0.0105, 0.0062, 0.0072], 14); });
    k.limb(m, [-0.036, 0.042, z], [-0.05, 0.058, z], 0.0125); k.ball(m, 1, [-0.056, 0.0665, z], [0.0185, 0.0165, 0.0165], 26); k.limb(m, [-0.062, 0.063, z], [-0.0795, 0.0595, z], 0.0092); k.ball(t, 1, [-0.076, 0.0565, z], [0.0125, 0.0062, 0.0088], 14); k.ball(b, 0.0052, [-0.0885, 0.0625, z], [0.8, 0.85, 1.1], 14);
    k.twin(q => { k.ball(d, 1, [-0.0475, 0.0555, z + q * 0.0178], [0.0098, 0.0185, 0.0046], 18); k.ball(b, 0.0036, [-0.0665, 0.0735, z + q * 0.0115], 1, 12); k.ball(white(), 0.0011, [-0.068, 0.0752, z + q * 0.0136], 1, 8); k.ball(t, 0.0026, [-0.0635, 0.0795, z + q * 0.0095], [1.2, 0.5, 1], 8); });
    k.add(r, new THREE.TorusGeometry(0.0138, 0.0036, 12, 30), [-0.0415, 0.0485, z], [0, Q90, 0.72]); k.ball(goldM(), 0.0052, [-0.053, 0.0405, z - 0.004], [1, 1, 0.5], 14); k.limb(m, [0.072, 0.042, z], [0.086, 0.062, z], 0.004); k.limb(m, [0.086, 0.062, z], [0.084, 0.076, z], 0.0032); k.limb(m, [HOSEL[0], 0.034, HOSEL[2] - 0.004], [HOSEL[0], 0.046, HOSEL[2]], 0.0085);
  },
  banana(k, L) {
    const m = paintOf(L.head, 0.4), c = paintOf('#fff2c4', 0.5), b = paintOf('#5a3a1c', 0.8), y = u => 0.021 + u * u * 5.2, z = -0.036, P = x => [x, y(x), z];
    const body = (mm, a, e, r0, r1, n = 14) => { for (let i = 0; i < n; i++) { const x = a + (e - a) * i / n, x2 = a + (e - a) * (i + 1) / n, q = i / n, r = r0 + (r1 - r0) * q; k.limb(mm, P(x), P(x2), r); } };
    body(m, 0.074, -0.02, 0.0135, 0.0195); body(c, -0.018, -0.07, 0.0165, 0.0105); k.ball(b, 0.0042, [-0.0775, y(-0.0775) + 0.001, z]); k.limb(b, P(0.0762), [0.0852, y(0.0852) + 0.01, z], 0.0062); k.ball(b, 0.0062, [0.0858, y(0.0852) + 0.012, z], [1.1, 0.7, 1.1], 12);
    for (let i = 0; i < 4; i++) { const a = [0.55, 2.0, 4.3, 5.75][i], up = Math.cos(a), sd = Math.sin(a), pts = [[-0.012, y(0) + up * 0.017, z + sd * 0.017], [-0.026, y(0) + up * 0.026 + 0.002, z + sd * 0.0225], [-0.036, Math.max(0.006, y(0) + up * 0.029 - 0.003), z + sd * 0.0265], [-0.046, Math.max(0.0045, y(0) + up * 0.024 - 0.012), z + sd * 0.0285]]; for (const [mm, o, r] of [[m, 0, 0.0068], [c, -0.0016, 0.0062]]) { const cv = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0] + o, p[1] - o, p[2]))), 18, r, 10); k.add(mm, cv, [0, 0, 0]); k.ball(mm, r, [pts[3][0] + o, pts[3][1] - o, pts[3][2]], 1, 10); } }
    for (const x of [0.012, 0.036, 0.055]) k.ball(b, 0.0036, [x, y(x) + 0.0135, z - 0.0115], [1.5, 0.3, 0.8], 8); k.limb(m, [HOSEL[0], 0.034, HOSEL[2] - 0.003], [HOSEL[0], 0.045, HOSEL[2]], 0.0085);
  },
  bone(k, L) {
    const m = paintOf(L.head, 0.5), r = paintOf('#7a55d8', 0.35), g = goldM(), z = -0.034; k.spin(m, [[0.0001, -0.066], [0.016, -0.066], [0.0135, -0.04], [0.0118, 0], [0.0135, 0.04], [0.016, 0.066], [0.0001, 0.066]], [0, 0.022, z], [0, 0, Q90], [1, 1, 1.1]);
    k.twin(q => { for (const e of [-1, 1]) k.ball(m, 0.0195, [q * 0.0705, 0.0215 + (e > 0 ? 0.004 : 0), z + e * 0.0155], [0.95, 1, 1], 26); k.ball(m, 0.017, [q * 0.062, 0.022, z]); }); k.rod(r, 0.0146, 0.0146, 0.011, [0, 0.022, z], 'x', 28); k.twin(q => { k.ringed(r, 0.0105, 0.0042, [q * 0.0125, 0.0425, z - 0.004], [Q90 - 0.6, q * 0.4, 0], [1, 0.75, 1.3]); }); k.ball(r, 0.0062, [0, 0.041, z - 0.004]);
    k.rod(g, 0.0105, 0.0105, 0.0022, [0, 0.0155, z - 0.0205], 'z', 28); const p = gearPlan(starPts(0.0066, 0.003, 0, 0.0155), 0.0014, 0.0003, [], 0, true); k.add(metalOf('#fff0b8', 0.2), p, [0, 0, z - 0.0226]); for (const [x, a] of [[-0.03, 0.4], [0.032, -0.5]]) k.limb(paintOf('#c9b98f', 0.8), [x, 0.0342, z - 0.003], [x + 0.006, 0.0322, z - 0.008 - a * 0.003], 0.0007); k.limb(m, [HOSEL[0], 0.03, HOSEL[2]], [HOSEL[0], 0.045, HOSEL[2]], 0.0088);
  },
  piano(k, L) {
    const b = paintOf(L.head, 0.08), w = paintOf('#fdfbf4', 0.2), g = goldM(), r = paintOf('#b8232f', 0.6);
    k.plan(b, [[-0.084, 0], [0.084, 0], [0.084, 0.042], [-0.084, 0.042]], 0.002, 0.034, 0.002, [], 0.004); k.plan(b, [[-0.084, 0.03], [0.084, 0.03], [0.084, 0.07], [-0.084, 0.07]], 0.002, 0.016, 0.0016, [], 0.003); k.twin(q => k.box(b, 0.008, 0.025, 0.034, 0.002, [q * 0.0795, 0.0145, -0.054])); k.box(r, 0.148, 0.0014, 0.002, 0.0004, [0, 0.0208, -0.0425]);
    for (let i = 0; i < 14; i++) k.box(w, 0.0099, 0.006, 0.0268, 0.0012, [-0.0676 + i * 0.0104, 0.0178, -0.0565]); for (let i = 0; i < 13; i++) if (![2, 6, 9].includes(i)) k.box(b, 0.0058, 0.0066, 0.0165, 0.001, [-0.0624 + i * 0.0104, 0.0228, -0.0512]);
    k.box(b, 0.12, 0.024, 0.0026, 0.0008, [-0.008, 0.045, -0.03], [-0.28, 0, 0]); k.box(w, 0.032, 0.021, 0.0008, 0.0002, [-0.025, 0.0465, -0.0322], [-0.28, 0, 0]); k.box(w, 0.032, 0.021, 0.0008, 0.0002, [0.0085, 0.0465, -0.0322], [-0.28, 0, 0]); for (const x of [-0.025, 0.0085]) for (let j = 0; j < 4; j++) { k.box(b, 0.026, 0.0005, 0.0004, 0.0001, [x, 0.0405 + j * 0.0042, -0.0312 - j * -0.0012 - 0.0016], [-0.28, 0, 0]); k.ball(b, 0.0015, [x - 0.009 + j * 0.0065, 0.0415 + j * 0.0036, -0.0326 + j * 0.001], 1, 8); }
    k.twin(q => k.rod(g, 0.0024, 0.0024, 0.003, [q * 0.079, 0.0282, -0.064], 'y')); neckOf(k, g, 'post', HOSEL[0] + 0.004, 0.032); return { hosel: [HOSEL[0] + 0.004, 0.042, -0.022], trim: '#f0c24a' };
  },
  ice(k, L) {
    const m = new THREE.MeshPhysicalMaterial({ color: L.head, roughness: 0.05, transparent: true, opacity: 0.5, clearcoat: 1, depthWrite: false }), sn = paintOf('#ffffff', 0.9), f = paintOf('#ff7a1f', 0.3), w = white(), b = blackish(), r = rng32(5), z = -0.034;
    k.plan(m, [[-0.08, 0.004], [-0.04, 0], [0.05, 0.001], [0.078, 0.006], [0.084, 0.04], [0.07, 0.066], [0.02, 0.07], [-0.05, 0.068], [-0.083, 0.052]], 0, 0.046, 0.005, [], 0.01);
    for (const [x, y, s, a] of [[-0.03, 0.022, 1, 0.1], [0.02, 0.03, 0.62, -0.25]]) { k.add(f, new THREE.SphereGeometry(1, 24, 16), [x, y, z], [0, 0, a], [0.021 * s, 0.0125 * s, 0.0085 * s]); k.add(f, gearPlan([[0, 0], [0.016, 0.012], [0.012, 0], [0.016, -0.012]], 0.0032, 0.0008, [], 0, true), [x + 0.018 * s, y + a * 0.002, z - 0.0016], [0, 0, a], s); k.add(f, gearPlan([[-0.008, 0], [0.006, 0.0085], [0.008, 0]], 0.003, 0.0006, [], 0, true), [x, y + 0.0105 * s, z - 0.0015], [0, 0, a], s); k.twin(q => { k.ball(w, 0.0036 * s, [x - 0.0125 * s, y + 0.002, z + q * 0.007 * s], 1, 12); k.ball(b, 0.002 * s, [x - 0.0135 * s, y + 0.0022, z + q * 0.0096 * s], 1, 8); }); for (const o of [-0.004, 0.005]) k.box(w, 0.0024 * s, 0.021 * s, 0.0172 * s, 0.001, [x + o * s, y, z], [0, 0, a]); }
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; k.ball(sn, 0.0085 + r() * 0.006, [Math.cos(a) * 0.066 + (r() - 0.5) * 0.01, 0.0465, z + Math.sin(a) * 0.021], [1.25, 0.5, 1], 12); } for (let i = 0; i < 9; i++) k.ball(sn, 0.012, [-0.056 + i * 0.014, 0.0462, z + (r() - 0.5) * 0.02], [1.3, 0.42, 1.2], 12); for (let i = 0; i < 9; i++) k.cone(m, 0.004, 0.01 + r() * 0.012, [-0.066 + i * 0.0165, 0.037, -0.0698], [Math.PI, 0, 0], 8);
    for (let i = 0; i < 12; i++) k.ball(w, 0.0014 + r() * 0.0014, [(r() - 0.5) * 0.13, 0.008 + r() * 0.03, z + (r() - 0.5) * 0.04], 1, 8); k.rod(sn, 0.011, 0.008, 0.008, [HOSEL[0], 0.046, HOSEL[2]], 'y');
    return { hosel: [HOSEL[0], 0.046, HOSEL[2]] };
  },
  racer(k, L) {
    const m = paintOf(L.head, 0.14), y = paintOf('#ffd23e', 0.2), b = paintOf('#15161a', 0.7), c = texturedOf(GEAR_TEX.carbon(), '#ffffff', 0.35, { clearcoat: 1 }), s = metalOf('#dfe5ec', 0.2), w = white(), z = -0.036;
    k.plan(c, [[-0.05, 0.02], [0.05, 0.016], [0.07, 0.024], [0.07, 0.048], [0.05, 0.056], [-0.05, 0.052]], 0.003, 0.007, 0.001, [], 0.006); k.plan(m, [[-0.082, 0.032], [-0.04, 0.028], [-0.01, 0.018], [0.045, 0.018], [0.072, 0.03], [0.072, 0.042], [0.045, 0.054], [-0.01, 0.054], [-0.04, 0.044], [-0.082, 0.04]], 0.006, 0.02, 0.004, [], 0.008); k.plan(m, [[-0.05, 0.031], [0.0, 0.026], [0.05, 0.03], [0.066, 0.034], [0.066, 0.038], [0.05, 0.042], [0.0, 0.046], [-0.05, 0.041]], 0.015, 0.027, 0.004, [], 0.006);
    k.spin(m, [[0.0001, 0], [0.0075, 0], [0.0095, 0.012], [0.004, 0.034], [0.0001, 0.036]], [0.022, 0.029, z], [0, 0, -Q90], [1.2, 1, 0.9]); k.ringed(b, 0.0105, 0.0022, [0.0045, 0.0285, z], [Q90, 0, 0], [1.25, 0.85, 1]); k.ball(y, 0.0095, [0.0055, 0.035, z], 1, 24); k.box(b, 0.008, 0.0052, 0.0165, 0.002, [-0.001, 0.0355, z]);
    const wheel = (x, q, r, d) => { const o = z + q * (0.0355 - d / 2); k.rod(b, r, r, d, [x, r, o], 'z', 30); k.rod(s, r * 0.58, r * 0.58, d + 0.0012, [x, r, o], 'z', 24); k.rod(y, r * 0.22, r * 0.22, d + 0.0024, [x, r, o], 'z', 12); k.ringed(y, r * 0.82, 0.0008, [x, r, o + q * (d / 2)], undefined); }; k.twin(q => { wheel(-0.05, q, 0.0145, 0.013); wheel(0.05, q, 0.0165, 0.016); k.limb(s, [-0.05, 0.0145, z], [-0.05, 0.0145, z + q * 0.026], 0.0014); k.limb(s, [0.05, 0.0165, z], [0.05, 0.0165, z + q * 0.02], 0.002); });
    k.box(m, 0.014, 0.0022, 0.066, 0.0008, [-0.0815, 0.0075, z]); k.twin(q => { k.box(y, 0.016, 0.0095, 0.0018, 0.0006, [-0.0815, 0.0095, z + q * 0.033]); k.box(y, 0.02, 0.018, 0.0018, 0.0006, [0.08, 0.043, z + q * 0.027]); }); k.box(m, 0.015, 0.0022, 0.054, 0.0008, [0.08, 0.05, z], [0, 0, -0.16]); k.box(c, 0.012, 0.0018, 0.054, 0.0006, [0.08, 0.041, z]); k.limb(s, [0.074, 0.02, z], [0.08, 0.041, z], 0.0028); k.box(w, 0.055, 0.0008, 0.004, 0.0002, [-0.044, 0.0235, z], [0, 0, 0.13]);
    k.limb(m, [HOSEL[0] - 0.006, 0.02, HOSEL[2] - 0.004], [HOSEL[0] - 0.006, 0.044, HOSEL[2]], 0.0082); return { hosel: [HOSEL[0] - 0.006, 0.044, HOSEL[2]] };
  },
  hammer(k, L) {
    const m = metalOf(L.head, 0.2), s = satinOf('#99a2ae'), w = texturedOf(GEAR_TEX.wood(), '#c48a50', 0.5, { clearcoat: 0.6 }), r = paintOf('#d8302a', 0.25), z = -0.032, y = 0.026;
    k.spin(m, [[0.0001, 0], [0.0205, 0], [0.0225, 0.0024], [0.0225, 0.014], [0.019, 0.018], [0.0135, 0.022], [0.0135, 0.034], [0.017, 0.04], [0.017, 0.052], [0.0001, 0.052]], [-0.086, y, z], [0, 0, -Q90], [1, 1, 1], 40); k.spin(s, [[0.0001, 0], [0.0195, 0], [0.0195, 0.001], [0.0001, 0.001]], [-0.0862, y, z], [0, 0, -Q90]); k.box(m, 0.036, 0.036, 0.034, 0.005, [-0.018, y, z]);
    k.twin(q => { const pts = [[-0.004, y + 0.004, z + q * 0.0075], [0.022, y + 0.0065, z + q * 0.0095], [0.048, y + 0.001, z + q * 0.0125], [0.07, y - 0.0125, z + q * 0.0155], [0.083, y - 0.0235, z + q * 0.017]]; for (let i = 0; i < 4; i++) k.limb(m, pts[i], pts[i + 1], [0.0105, 0.0088, 0.0066, 0.0042][i], [0.0105, 0.0088, 0.0066, 0.0042, 0.0018][i + 1]); for (let i = 0; i < 4; i++) k.ball(m, [0.0105, 0.0105, 0.0088, 0.0066][i], pts[i], 1, 14); });
    k.box(r, 0.0375, 0.012, 0.0355, 0.003, [-0.018, y, z]); k.add(metalOf('#f0bd3c', 0.2), gearPlan(starPts(0.0062, 0.0028), 0.001, 0.0002, [], 0, true), [-0.018, y, z - 0.0188]); k.box(w, 0.022, 0.012, 0.02, 0.003, [-0.018, 0.049, z]); k.box(m, 0.012, 0.0014, 0.0024, 0.0004, [-0.018, 0.0555, z]); k.twin(q => k.box(s, 0.0022, 0.0372, 0.0352, 0.001, [-0.018 + q * 0.0125, y, z]));
    k.box(w, 0.018, 0.02, 0.018, 0.004, [HOSEL[0] - 0.02, 0.036, HOSEL[2] - 0.004]); return { hosel: [HOSEL[0] - 0.02, 0.046, HOSEL[2] - 0.004] };
  },
  croc(k, L) {
    const m = texturedOf(GEAR_TEX.scales(), '#7fb84a', 0.5), d = paintOf('#4a7a2c', 0.55), b = paintOf('#dfe3a4', 0.6), w = paintOf('#fffdf2', 0.2), z = -0.036;
    k.spin(m, [[0.0001, -0.02], [0.012, -0.018], [0.018, 0], [0.019, 0.03], [0.014, 0.055], [0.008, 0.08], [0.0035, 0.1], [0.0001, 0.104]], [-0.016, 0.0215, z], [0, 0, -Q90 - 0.02], [0.92, 1, 1.24]); k.ball(b, 1, [0.004, 0.0125, z], [0.04, 0.011, 0.019]); k.ball(m, 1, [-0.034, 0.029, z], [0.021, 0.0165, 0.0205], 26);
    k.add(m, gearPlan([[-0.09, 0.027], [-0.084, 0.022], [-0.04, 0.018], [-0.04, 0.054], [-0.084, 0.05], [-0.09, 0.045]], 0.011, 0.004, [], 0.006), [0, 0.025, 0]); k.add(m, gearPlan([[-0.086, 0.028], [-0.08, 0.024], [-0.038, 0.02], [-0.038, 0.052], [-0.08, 0.048], [-0.086, 0.044]], 0.008, 0.003, [], 0.006), [0, 0.0085, 0], [0, 0, -0.06]); k.box(paintOf('#d8483a', 0.5), 0.045, 0.006, 0.024, 0.002, [-0.056, 0.02, z]);
    k.twin(q => { for (let i = 0; i < 7; i++) { const x = -0.083 + i * 0.0066, o = z + q * (0.012 + i * 0.0007); k.cone(w, 0.0021, 0.0075, [x, 0.0225, o], [Math.PI, 0, 0], 8); if (i < 6) k.cone(w, 0.0019, 0.006, [x + 0.0033, 0.0185, o - q * 0.001], undefined, 8); } k.ball(m, 0.0088, [-0.0365, 0.0435, z + q * 0.0105]); k.ball(paintOf('#ffd83a', 0.08), 0.0066, [-0.0385, 0.0455, z + q * 0.0122]); k.ball(blackish(), 0.0036, [-0.0405, 0.0475, z + q * 0.0158], [0.5, 1.1, 0.8], 12); k.ball(d, 0.0032, [-0.0865, 0.0368, z + q * 0.0045], undefined, 10); for (const x of [-0.012, 0.03]) { k.limb(m, [x, 0.016, z + q * 0.017], [x - 0.004, 0.007, z + q * 0.0265], 0.0062); k.ball(m, 1, [x - 0.008, 0.0045, z + q * 0.0285], [0.0092, 0.0045, 0.0068], 12); } });
    for (let i = 0; i < 10; i++) { const x = -0.012 + i * 0.0104, h = 0.0365 - Math.max(0, i - 3) * 0.0022; k.twin(q => k.cone(d, 0.0046 - i * 0.0002, 0.011 - i * 0.0004, [x, h + 0.004, z + q * (0.0052 - i * 0.0004)], undefined, 4, [1, 1, 0.6])); }
    k.limb(m, [HOSEL[0] - 0.012, 0.03, HOSEL[2] - 0.006], [HOSEL[0] - 0.012, 0.045, HOSEL[2] - 0.004], 0.0085); return { hosel: [HOSEL[0] - 0.012, 0.045, HOSEL[2] - 0.004] };
  },
  shark(k, L) {
    const m = paintOf(L.head, 0.28), w = paintOf('#f4f6f4', 0.35), d = paintOf('#3a5a72', 0.4), r = paintOf('#b8232f', 0.5), z = -0.036, y = 0.026;
    k.spin(m, [[0.0001, -0.086], [0.006, -0.082], [0.0145, -0.066], [0.021, -0.036], [0.0225, -0.008], [0.019, 0.026], [0.0115, 0.054], [0.0058, 0.07], [0.0001, 0.074]], [0, y, z], [0, 0, -Q90], [0.98, 1, 1.12], 36); k.add(w, new THREE.SphereGeometry(1, 30, 18), [-0.022, y - 0.0068, z], [0, 0, 0.03], [0.058, 0.0165, 0.0222]);
    k.side(m, [[-0.022, y + 0.017], [0.006, 0.079], [0.013, 0.081], [0.012, 0.058], [0.022, y + 0.017]], z - 0.0028, z + 0.0028, 0.0024, [], 0.006); k.side(m, [[0.06, y - 0.002], [0.084, 0.064], [0.0905, 0.064], [0.081, y + 0.003], [0.0905, 0.004], [0.084, 0.004]], z - 0.0024, z + 0.0024, 0.002, [], 0.004);
    k.twin(q => { k.add(m, gearPlan([[-0.018, 0], [0.012, 0], [0.026, 0.026], [0.018, 0.027]], 0.0044, 0.0018, [], 0.004), [-0.008, y - 0.0085, z + q * 0.012], [q * -0.5, 0, 0], [1, 1, q > 0 ? -0.62 : 0.62]); k.ball(blackish(), 0.0044, [-0.06, y + 0.0068, z + q * 0.0142], [1, 1, 0.7], 14); k.ball(w, 0.0013, [-0.0615, y + 0.0088, z + q * 0.0172], 1, 8); for (let i = 0; i < 3; i++) k.limb(d, [-0.03 + i * 0.005, y + 0.006, z + q * 0.0237], [-0.0275 + i * 0.005, y - 0.0035, z + q * 0.0242], 0.0008); });
    k.ball(r, 1, [-0.0655, y - 0.0078, z], [0.0115, 0.0052, 0.0135], 18); for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375; k.cone(w, 0.0021, 0.0062, [-0.066 - Math.cos(a) * 0.0105, y - 0.0058, z + Math.sin(a) * 0.0128], [Math.PI, 0, 0], 6); }
    k.limb(m, [0.046, 0.03, HOSEL[2] - 0.005], [0.046, 0.046, HOSEL[2]], 0.0082); return { hosel: [0.046, 0.046, HOSEL[2]] };
  },
  guitar(k, L) {
    const m = paintOf(L.head, 0.1), e = paintOf('#2a100a', 0.1), pg = paintOf('#f7f3e6', 0.2), b = blackish(), s = metalOf('#e4eaf0', 0.1), wd = texturedOf(GEAR_TEX.wood(), '#d9a866', 0.4), body = [[0.05, 0.004], [0.06, 0.012], [0.032, 0.021], [0.034, 0.045], [0.066, 0.055], [0.062, 0.066], [0.03, 0.069], [0.0, 0.06], [-0.035, 0.0685], [-0.068, 0.066], [-0.086, 0.05], [-0.086, 0.022], [-0.068, 0.006], [-0.035, 0.0035], [0.0, 0.0115], [0.025, 0.003]];
    k.plan(e, body, 0, 0.02, 0.003, [], 0.016); k.plan(m, body.map(([x, z]) => [-0.012 + (x + 0.012) * 0.93, 0.036 + (z - 0.036) * 0.9]), 0.0185, 0.0212, 0.0009, [], 0.015); k.plan(pg, [[0.03, 0.022], [0.028, 0.014], [0.0, 0.0195], [-0.03, 0.013], [-0.05, 0.018], [-0.034, 0.027], [0.028, 0.0275]], 0.0208, 0.0224, 0.0004, [], 0.006);
    k.box(wd, 0.062, 0.0065, 0.0125, 0.001, [0.056, 0.0225, -0.0345]); for (let i = 0; i < 6; i++) k.box(s, 0.0008, 0.0008, 0.0125, 0.0002, [0.034 + i * 0.0095, 0.0259, -0.0345]); for (const x of [0.008, -0.022]) { k.box(b, 0.0085, 0.0034, 0.019, 0.001, [x, 0.0232, -0.0345]); for (let i = 0; i < 6; i++) k.rod(s, 0.0008, 0.0008, 0.001, [x, 0.0252, -0.0275 - i * 0.0028], 'y', 8); } k.box(s, 0.0095, 0.004, 0.0205, 0.001, [-0.047, 0.0232, -0.0345]);
    for (let i = 0; i < 6; i++) k.limb(s, [-0.047, 0.0264, -0.0275 - i * 0.0028], [0.085, 0.0268, -0.0302 - i * 0.0017], 0.00034); for (const [x, z] of [[-0.052, 0.055], [-0.036, 0.0565], [-0.066, 0.05]]) { k.rod(goldM(), 0.0046, 0.004, 0.0052, [x, 0.0238, -z], 'y'); } k.ball(s, 0.0022, [-0.047, 0.0232, -0.0225], 1, 10); k.limb(s, [-0.047, 0.0236, -0.0225], [-0.026, 0.029, -0.012], 0.001); k.ball(white(), 0.0022, [-0.026, 0.029, -0.012], 1, 10); neckOf(k, s, 'post', HOSEL[0], 0.024);
  },
  monster(k, L) {
    const m = paintOf(L.head, 0.85), d = paintOf('#4a2a94', 0.8), h = paintOf('#f4e3b4', 0.3), g = paintOf('#7fe04a', 0.4), w = paintOf('#fffdf2', 0.2), mo = paintOf('#2a0f2a', 0.5), r = rng32(12), z = -0.036;
    k.ball(m, 1, [0, 0.027, z], [0.074, 0.0265, 0.0325], 34); for (let i = 0; i < 210; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, q = Math.sqrt(1 - u * u), n = [u, Math.abs(Math.cos(a) * q), Math.sin(a) * q]; if (n[2] < -0.62 && Math.abs(u) < 0.62) continue; const p = [n[0] * 0.074, 0.027 + n[1] * 0.0265 * (r() < 0.25 ? -0.5 : 1), z + n[2] * 0.0325]; if (p[1] < 0.004 || p[2] > -0.006) continue; const dir = new THREE.Vector3(n[0] * 0.6 + 0.25, n[1], n[2]).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)); k.cone(i % 5 ? m : d, 0.0036, 0.013, p, [e.x, e.y, e.z], 5); }
    k.twin(q => { const p = [[q * 0.036, 0.048, z], [q * 0.047, 0.066, z], [q * 0.045, 0.083, z], [q * 0.036, 0.092, z]]; for (let i = 0; i < 3; i++) { k.limb(h, p[i], p[i + 1], [0.0078, 0.0056, 0.0032][i], [0.0056, 0.0032, 0.0008][i]); k.ball(h, [0.0078, 0.0056, 0.0032][i], p[i], 1, 12); } k.ball(m, 1, [q * 0.0585, 0.0068, -0.0535], [0.0165, 0.0085, 0.0145], 20); k.limb(m, [q * 0.054, 0.02, -0.044], [q * 0.0585, 0.007, -0.051], 0.0088); for (let i = 0; i < 3; i++) k.cone(h, 0.0028, 0.011, [q * (0.05 + i * 0.0085), 0.0055, -0.066 + i * 0.003], [-Q90 + 0.3, 0, 0], 8); });
    gearEyes(k, 0.0135, [0, 0.052, z - 0.019], 0, { white: '#fbffe8', ink: '#17230a' }); gearEyes(k, 0.0085, [0, 0.0455, z - 0.0215], 0.0245, { white: '#fbffe8', ink: '#17230a' }); k.ball(mo, 1, [0, 0.0225, z - 0.0285], [0.029, 0.0088, 0.0055], 22); for (let i = 0; i < 6; i++) k.cone(w, 0.0034, 0.0088, [-0.0205 + i * 0.0082, 0.0255 + Math.abs(i - 2.5) * 0.0006, z - 0.0335], [Math.PI + 0.1, 0, 0], 8); for (let i = 0; i < 4; i++) k.cone(w, 0.003, 0.006, [-0.0125 + i * 0.0083, 0.0172, z - 0.033], [-0.1, 0, 0], 8); for (const [x, y] of [[-0.052, 0.042], [0.05, 0.038], [-0.058, 0.026]]) k.ball(g, 0.0046, [x, y, z - 0.018], [1, 1, 0.6], 10);
    k.limb(m, [HOSEL[0], 0.03, HOSEL[2]], [HOSEL[0], 0.045, HOSEL[2]], 0.0088);
  },
  train(k, L) {
    const m = paintOf(L.head, 0.2), r = paintOf('#c9302a', 0.25), b = paintOf('#1b1d21', 0.35), g = goldM(), s = metalOf('#cfd6df', 0.2), z = -0.036;
    k.box(b, 0.158, 0.007, 0.046, 0.002, [-0.002, 0.0155, z]); k.rod(m, 0.0165, 0.0165, 0.082, [-0.03, 0.0355, z], 'x', 32); k.rod(b, 0.0172, 0.0172, 0.012, [-0.069, 0.0355, z], 'x', 32); k.ball(b, 1, [-0.0752, 0.0355, z], [0.003, 0.0145, 0.0145]); k.ball(g, 1, [-0.078, 0.0355, z], [0.002, 0.005, 0.005], 14); for (const x of [-0.058, -0.03, -0.004]) k.ringed(g, 0.0167, 0.0013, [x, 0.0355, z], [0, Q90, 0]);
    k.spin(b, [[0.0001, 0], [0.0062, 0], [0.0062, 0.013], [0.011, 0.022], [0.011, 0.025], [0.008, 0.026], [0.0001, 0.024]], [-0.062, 0.05, z]); k.spin(g, [[0.0001, 0], [0.009, 0], [0.0075, 0.006], [0.0052, 0.0105], [0.0001, 0.012]], [-0.036, 0.0505, z]); k.spin(g, [[0.0001, 0], [0.0066, 0], [0.0045, 0.006], [0.0001, 0.008]], [-0.014, 0.0508, z]); const puff = paintOf('#ffffff', 0.95); for (const [x, y, q] of [[-0.062, 0.0785, 0.0066], [-0.0555, 0.0845, 0.0078], [-0.0455, 0.0892, 0.0092]]) k.ball(puff, q, [x, y, z], 1, 14);
    k.box(m, 0.036, 0.034, 0.046, 0.003, [0.034, 0.0355, z]); k.box(r, 0.046, 0.004, 0.054, 0.0018, [0.035, 0.0555, z]); k.twin(q => { k.box(g, 0.019, 0.0155, 0.0012, 0.0006, [0.034, 0.0405, z + q * 0.0232]); k.box(litOf('#ffd98a', 0.7, false), 0.0155, 0.0122, 0.0018, 0.0006, [0.034, 0.0405, z + q * 0.0234]); for (const [x, R] of [[-0.052, 0.0088], [-0.026, 0.0135], [0.007, 0.0135], [0.04, 0.0088], [0.063, 0.0088]]) { k.rod(r, R, R, 0.0055, [x, R, z + q * 0.0255], 'z', 28); k.ringed(s, R * 0.96, 0.0012, [x, R, z + q * 0.0285]); k.rod(g, R * 0.24, R * 0.24, 0.0072, [x, R, z + q * 0.0255], 'z', 12); for (let i = 0; i < 6; i++) k.limb(b, [x, R, z + q * 0.0284], [x + Math.cos(i * 1.047) * R * 0.8, R + Math.sin(i * 1.047) * R * 0.8, z + q * 0.0284], 0.0006); } k.limb(s, [-0.026, 0.0085, z + q * 0.0305], [0.007, 0.0085, z + q * 0.0305], 0.0016); });
    k.box(b, 0.026, 0.02, 0.042, 0.002, [0.069, 0.028, z]); const coal = paintOf('#101114', 0.35), rr = rng32(3); for (let i = 0; i < 14; i++) k.add(coal, new THREE.IcosahedronGeometry(0.0052, 0), [0.062 + rr() * 0.016, 0.039 + rr() * 0.004, z + (rr() - 0.5) * 0.034], [rr() * 3, rr() * 3, 0]); for (let i = -2; i < 3; i++) k.limb(r, [-0.077, 0.013, z + i * 0.004], [-0.0875, 0.003, z + i * 0.0088], 0.0018); k.box(r, 0.004, 0.0085, 0.05, 0.0014, [-0.079, 0.0145, z]); neckOf(k, g, 'post', 0.034, 0.05);
    return { hosel: [0.034, 0.062, HOSEL[2]], trim: '#f0c24a' };
  },
  rocket(k, L) {
    const m = paintOf(L.head, 0.22), r = paintOf('#ef3f34', 0.2), b = metalOf('#8d96a3', 0.3), z = -0.036, y = 0.031, gl = paintOf('#4fb8f0', 0.04), f1 = litOf('#ff7a1f', 1.8), f2 = litOf('#ffe07a', 2.2);
    k.spin(m, [[0.0001, -0.036], [0.0195, -0.036], [0.0228, -0.01], [0.0215, 0.02], [0.0175, 0.044], [0.0001, 0.044]], [0, y, z], [0, 0, Q90], undefined, 40); k.spin(r, [[0.0001, 0.034], [0.0176, 0.044], [0.0125, 0.06], [0.006, 0.073], [0.0016, 0.08], [0.0001, 0.0805]], [0, y, z], [0, 0, Q90], undefined, 40); k.ringed(b, 0.0178, 0.0014, [-0.0435, y, z], [0, Q90, 0]); k.ringed(r, 0.0226, 0.0018, [0.018, y, z], [0, Q90, 0]);
    k.spin(b, [[0.0001, 0], [0.0105, 0], [0.0145, 0.011], [0.0125, 0.0115], [0.0001, 0.005]], [0.034, y, z], [0, 0, -Q90]); for (const [mm, R, len] of [[f1, 0.0105, 0.044], [f2, 0.0062, 0.03]]) k.spin(mm, [[0.0001, 0], [R * 0.8, 0.002], [R, 0.01], [R * 0.55, len * 0.6], [0.0001, len]], [0.043, y, z], [0, 0, -Q90]);
    for (let i = 0; i < 4; i++) { const a = i * Q90 + Math.PI / 4, g = gearPlan([[0.0, 0.016], [0.028, 0.018], [0.048, 0.037], [0.046, 0.042], [0.032, 0.039]], 0.004, 0.0014, [], 0.004, true); g.translate(0, 0, -0.002); k.add(r, g, [0.002, y, z], [a, 0, 0], [1, 0.9, 1]); }
    k.rod(b, 0.0098, 0.0098, 0.005, [-0.01, y + 0.0125, z - 0.0165], 'z', 28); k.add(b, new THREE.TorusGeometry(0.0092, 0.0024, 12, 32), [-0.012, y + 0.0165, z - 0.0155], [-0.82, 0, 0]); k.ball(gl, 0.0082, [-0.012, y + 0.0155, z - 0.0145], [1, 1, 1], 22); k.add(b, new THREE.TorusGeometry(0.0052, 0.0016, 10, 24), [0.0165 - 0.001, y + 0.017, z - 0.0155], [-0.82, 0, 0]); k.ball(gl, 0.0046, [0.0155, y + 0.0162, z - 0.0147]); for (let i = 0; i < 7; i++) k.ball(b, 0.0011, [-0.032 + i * 0.0105, y + 0.0215 - Math.abs(i - 2) * 0.0003, z + 0.0055], 1, 8);
    k.limb(m, [0.03, y + 0.01, HOSEL[2] - 0.005], [0.03, y + 0.026, HOSEL[2] - 0.004], 0.0082); return { hosel: [0.03, 0.056, HOSEL[2] - 0.004] };
  },
  submarine(k, L) {
    const m = paintOf(L.head, 0.18), b = metalOf('#c98a2a', 0.22), gl = litOf('#bff0ff', 0.55, false), r = paintOf('#e8412e', 0.25), d = paintOf('#8a5a12', 0.4), z = -0.036, y = 0.0285;
    k.spin(m, [[0.0001, -0.072], [0.009, -0.07], [0.0185, -0.058], [0.0238, -0.034], [0.0245, 0], [0.0225, 0.03], [0.0145, 0.058], [0.0072, 0.07], [0.0001, 0.071]], [0, y, z], [0, 0, -Q90], undefined, 40); k.ringed(b, 0.0241, 0.0014, [-0.03, y, z], [0, Q90, 0]); k.ringed(b, 0.0236, 0.0014, [0.02, y, z], [0, Q90, 0]);
    k.plan(m, [[-0.028, 0.026], [0.012, 0.026], [0.018, 0.036], [0.012, 0.046], [-0.028, 0.046], [-0.034, 0.036]], 0.044, 0.069, 0.003, [], 0.009); k.plan(r, [[-0.03, 0.0245], [0.013, 0.0245], [0.02, 0.036], [0.013, 0.0475], [-0.03, 0.0475], [-0.036, 0.036]], 0.0665, 0.0705, 0.0014, [], 0.009); k.limb(b, [-0.016, 0.068, z], [-0.016, 0.088, z], 0.003); k.limb(b, [-0.016, 0.0885, z], [-0.0275, 0.0885, z], 0.0036); k.ball(gl, 0.0032, [-0.031, 0.0885, z], 1, 12); k.limb(b, [0.004, 0.068, z], [0.004, 0.081, z], 0.0018);
    for (const x of [-0.04, -0.012, 0.016]) k.twin(q => { k.add(b, new THREE.TorusGeometry(0.0078, 0.002, 12, 30), [x, y + 0.008, z + q * 0.0215], [q * -0.36 * -1, 0, 0]); k.add(gl, new THREE.SphereGeometry(0.0072, 20, 12), [x, y + 0.0078, z + q * 0.0208], [q * 0.36, 0, 0], [1, 1, 0.42]); }); k.twin(q => { k.add(r, gearPlan([[0.036, 0], [0.056, 0], [0.066, 0.017], [0.056, 0.0185]], 0.0034, 0.0012, [], 0.004), [0, y - 0.0017, z + q * 0.007], undefined, [1, 1, q > 0 ? -1 : 1]); k.side(r, q > 0 ? [[0.044, y + 0.009], [0.061, y + 0.006], [0.07, y + 0.026], [0.06, y + 0.027]] : [[0.044, y - 0.009], [0.06, y - 0.024], [0.07, y - 0.023], [0.061, y - 0.006]], z - 0.0018, z + 0.0018, 0.0012, [], 0.004); });
    k.ball(b, 0.0062, [0.074, y, z]); for (let i = 0; i < 4; i++) k.add(b, new THREE.SphereGeometry(1, 14, 10), [0.0785, y + Math.cos(i * Q90 + 0.5) * 0.0105, z + Math.sin(i * Q90 + 0.5) * 0.0105], [i * Q90 + 0.5, 0.5, 0], [0.0016, 0.0105, 0.0052]); k.ball(d, 0.0001, [0, 0.01, z]); neckOf(k, b, 'post', 0.042, 0.044); return { hosel: [0.042, 0.056, HOSEL[2] - 0.006], trim: '#f0c24a' };
  },
  robot(k, L) {
    const m = paintOf(L.head, 0.35, { metalness: 0.4 }), d = metalOf('#39414d', 0.35), y = paintOf('#ffc83d', 0.25), e = litOf('#4ff0ff', 1.8), r = litOf('#ff5a3c', 1.6), s = metalOf('#dfe5ec', 0.2), bk = blackish(), z = -0.036;
    k.twin(q => { k.box(d, 0.03, 0.02, 0.066, 0.008, [q * 0.045, 0.0102, z]); for (let i = 0; i < 9; i++) k.box(bk, 0.0312, 0.0024, 0.003, 0.0006, [q * 0.045, 0.021 - Math.abs(i - 4) * 0.0002, z - 0.028 + i * 0.007]); }); k.box(m, 0.07, 0.03, 0.05, 0.006, [0, 0.029, z]); k.box(d, 0.046, 0.018, 0.003, 0.002, [0, 0.031, z - 0.0252]); k.rod(r, 0.0048, 0.0048, 0.003, [-0.013, 0.031, z - 0.0268], 'z', 20); for (let i = 0; i < 4; i++) k.box(i < 3 ? e : d, 0.0036, 0.004 + i * 0.0022, 0.0022, 0.0006, [0.0 + i * 0.0062, 0.0265 + i * 0.0011, z - 0.0268]);
    k.rod(d, 0.009, 0.009, 0.008, [0, 0.047, z], 'y'); k.box(m, 0.05, 0.031, 0.038, 0.007, [0, 0.065, z]); k.box(bk, 0.041, 0.018, 0.004, 0.004, [0, 0.067, z - 0.0185]); k.twin(q => { k.rod(e, 0.0058, 0.0058, 0.0024, [q * 0.0105, 0.068, z - 0.0208], 'z', 22); k.rod(y, 0.0078, 0.0062, 0.006, [q * 0.0275, 0.066, z], 'x', 20); k.limb(d, [q * 0.036, 0.034, z], [q * 0.056, 0.041, z - 0.006], 0.0042); k.ball(y, 0.0062, [q * 0.057, 0.0415, z - 0.006]); k.limb(d, [q * 0.057, 0.0415, z - 0.006], [q * 0.071, 0.034, z - 0.02], 0.0038); k.ringed(y, 0.0068, 0.0026, [q * 0.0755, 0.0315, z - 0.0245], [Q90 - 0.5, 0, q > 0 ? -2.2 : -1.2], undefined, Math.PI * 1.45); });
    for (let i = 0; i < 5; i++) k.box(e, 0.0024, 0.0022, 0.0016, 0.0004, [-0.0085 + i * 0.0042, 0.0555, z - 0.0192]); k.limb(s, [-0.012, 0.079, z], [-0.012, 0.089, z], 0.0012); k.ball(r, 0.0042, [-0.012, 0.0935, z]); k.limb(m, [HOSEL[0] - 0.024, 0.036, HOSEL[2] + 0.004], [HOSEL[0] - 0.024, 0.05, HOSEL[2] + 0.004], 0.0078); k.limb(m, [HOSEL[0] - 0.024, 0.036, HOSEL[2] + 0.004], [0.02, 0.034, HOSEL[2]], 0.0078); return { hosel: [HOSEL[0] - 0.024, 0.05, HOSEL[2] + 0.004] };
  },
  chest(k, L) {
    const w = texturedOf(GEAR_TEX.wood(), '#9a5a2c', 0.6), g = metalOf('#e8b030', 0.22), c = metalOf('#ffcf3e', 0.16), d = paintOf('#2a1509', 0.9), r = rng32(21), z = -0.04;
    k.box(w, 0.134, 0.034, 0.05, 0.003, [0, 0.0175, z + 0.006]); k.box(d, 0.122, 0.004, 0.04, 0.001, [0, 0.034, z + 0.006]); for (const x of [-0.06, -0.022, 0.022, 0.06]) k.box(g, 0.0085, 0.0355, 0.0525, 0.002, [x, 0.0178, z + 0.006]); k.box(g, 0.137, 0.005, 0.0525, 0.0018, [0, 0.0345, z + 0.006]); k.box(d, 0.12, 0.0062, 0.039, 0.001, [0, 0.0352, z + 0.006]);
    k.add(w, new THREE.CylinderGeometry(0.0255, 0.0255, 0.134, 28, 1, false, Math.PI, Math.PI), [0, 0.042, -0.011], [0, 0, Q90], [1, 1, 0.42]); for (const x of [-0.06, -0.022, 0.022, 0.06]) k.add(g, new THREE.CylinderGeometry(0.0266, 0.0266, 0.0085, 28, 1, false, Math.PI, Math.PI), [x, 0.042, -0.011], [0, 0, Q90], [1, 1, 0.45]);
    for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 0.112, q = (r() - 0.5) * 0.032, h = 0.0365 + (1 - (x / 0.062) ** 2) * 0.014 * (1 - (q / 0.024) ** 2) * (0.55 + r() * 0.5); k.add(c, new THREE.CylinderGeometry(0.0062, 0.0062, 0.0016, 16), [x, h, z + 0.003 + q], [(r() - 0.5) * 1.3, r() * 3, (r() - 0.5) * 1.3]); }
    for (const [col, x, q, h, s] of [['#ff2f4a', -0.032, -0.008, 0.05, 0.0082], ['#2fd07a', 0.012, -0.012, 0.0535, 0.0074], ['#3f9fff', 0.036, -0.006, 0.049, 0.0078], ['#c06bff', -0.008, 0.003, 0.056, 0.006]]) k.add(paintOf(col, 0.04, { flatShading: false }), new THREE.OctahedronGeometry(s), [x, h, z + 0.003 + q], [0.4, 0.5, 0.3], [1, 0.8, 1]); const pr = paintOf('#fff8ee', 0.1); for (let i = 0; i < 13; i++) k.ball(pr, 0.0029, [0.024 + Math.sin(i * 0.4) * 0.006 + i * 0.0014, 0.049 - i * 0.0021 - (i > 6 ? (i - 6) * 0.0012 : 0), z - 0.0145 - Math.min(i, 5) * 0.0011], 1, 12);
    k.rod(g, 0.0088, 0.0088, 0.004, [0, 0.0265, z - 0.021], 'z', 24); k.rod(d, 0.0024, 0.0024, 0.0048, [0, 0.0278, z - 0.0212], 'z', 12); k.box(d, 0.0022, 0.006, 0.0048, 0.0004, [0, 0.0245, z - 0.0212]); k.twin(q => k.ringed(g, 0.0078, 0.0018, [q * 0.0705, 0.019, z + 0.006], [0, Q90, 0])); k.rod(g, 0.0078, 0.0078, 0.024, [HOSEL[0] - 0.02, 0.05, HOSEL[2]], 'y'); neckOf(k, g, 'post', HOSEL[0] - 0.02, 0.04); return { hosel: [HOSEL[0] - 0.02, 0.0605, HOSEL[2]], trim: '#ffe08a' };
  },
  skull(k, L) {
    const m = paintOf(L.head, 0.45), d = paintOf('#1a1416', 0.6), z = -0.038, bone = (a, b, zz) => { k.limb(m, a, b, 0.0068); for (const [p, o] of [[a, b], [b, a]]) { const v = new THREE.Vector3(p[0] - o[0], p[1] - o[1], 0).normalize(); for (const s of [-1, 1]) k.ball(m, 0.0095, [p[0] + v.x * 0.004 - v.y * s * 0.0078, p[1] + v.y * 0.004 + v.x * s * 0.0078, zz], 1, 18); } };
    bone([-0.076, 0.016, -0.018], [0.07, 0.052, -0.018], -0.018); bone([-0.076, 0.052, -0.024], [0.074, 0.016, -0.024], -0.024); k.ball(m, 1, [0, 0.05, z], [0.0385, 0.034, 0.0325], 36); k.box(m, 0.044, 0.022, 0.034, 0.008, [0, 0.0225, z - 0.004]); k.twin(q => k.ball(m, 0.012, [q * 0.0235, 0.036, z - 0.0185], [1, 0.8, 0.8], 18));
    k.twin(q => { k.ball(d, 1, [q * 0.0148, 0.0475, z - 0.0262], [0.0108, 0.0118, 0.0088], 22); k.ball(litOf('#ff7a2f', 1.7), 0.0036, [q * 0.0148, 0.0475, z - 0.0325], 1, 12); }); k.add(d, new THREE.ConeGeometry(0.0055, 0.0098, 3), [0, 0.0335, z - 0.031], [0.1, 0, 0], [1, 1, 0.5]); k.box(d, 0.037, 0.0024, 0.004, 0.0006, [0, 0.0185, z - 0.0205]); for (let i = 0; i < 7; i++) { k.box(m, 0.0052, 0.0082, 0.005, 0.0015, [-0.0168 + i * 0.0056, 0.0232, z - 0.0212]); k.box(m, 0.0052, 0.0076, 0.005, 0.0015, [-0.0168 + i * 0.0056, 0.0135, z - 0.0208]); }
    k.limb(paintOf('#b8a988', 0.8), [0.012, 0.0795, z - 0.012], [0.018, 0.071, z - 0.021], 0.0006); k.limb(paintOf('#b8a988', 0.8), [0.018, 0.071, z - 0.021], [0.0145, 0.066, z - 0.026], 0.0006); k.limb(m, [HOSEL[0] - 0.012, 0.042, -0.02], [HOSEL[0] - 0.012, 0.056, -0.022], 0.0082); return { hosel: [HOSEL[0] - 0.012, 0.056, -0.022] };
  },
  galleon(k, L) {
    const w = texturedOf(GEAR_TEX.wood(), '#8f5528', 0.6), d = texturedOf(GEAR_TEX.wood(), '#5a3216', 0.7), dk = texturedOf(GEAR_TEX.wood(), '#e0b074', 0.6), g = goldM(), sail = paintOf('#f6eeda', 0.85, { side: THREE.DoubleSide }), b = blackish(), z = -0.036, hull = (s, y0, y1, m, r, a = 0) => k.plan(m, [[-0.088 + a, 0.036], [-0.066, 0.036 - 0.022 * s], [-0.02, 0.036 - 0.031 * s], [0.05, 0.036 - 0.028 * s], [0.07, 0.036 - 0.02 * s], [0.07, 0.036 + 0.02 * s], [0.05, 0.036 + 0.028 * s], [-0.02, 0.036 + 0.031 * s], [-0.066, 0.036 + 0.022 * s]], y0, y1, r, [], 0.016);
    hull(0.55, 0, 0.008, d, 0.002, 0.03); hull(0.78, 0.006, 0.016, w, 0.003, 0.014); hull(0.95, 0.014, 0.0265, w, 0.0026, 0.004); hull(0.99, 0.0225, 0.0245, g, 0.0006, 0.002); hull(1, 0.026, 0.0335, d, 0.0016); hull(0.86, 0.03, 0.0342, dk, 0.0004, 0.006); k.box(w, 0.032, 0.018, 0.046, 0.003, [0.053, 0.0405, z]); k.box(g, 0.035, 0.0024, 0.049, 0.0008, [0.053, 0.05, z]); for (let i = 0; i < 3; i++) k.box(litOf('#ffd98a', 0.9, false), 0.0012, 0.0075, 0.0088, 0.0004, [0.0695, 0.041, z + (i - 1) * 0.0135]);
    k.twin(q => { for (let i = 0; i < 4; i++) { const x = -0.036 + i * 0.022, o = z + q * (i === 0 ? 0.0258 : 0.0276); k.box(d, 0.0088, 0.0075, 0.003, 0.0006, [x, 0.0195, o]); k.rod(b, 0.0026, 0.0026, 0.008, [x, 0.0195, o + q * 0.002], 'z', 14); } }); k.limb(dk, [-0.07, 0.034, z], [-0.0905, 0.046, z], 0.0022);
    for (const [x, h, sw] of [[-0.04, 0.084, 0.021], [0.006, 0.093, 0.026]]) { k.rod(dk, 0.0028, 0.002, h - 0.032, [x, 0.032 + (h - 0.032) / 2, z], 'y', 12); for (const [y, sh, q] of [[0.052, 0.021, 1], [0.074, 0.014, 0.74]]) { if (y + sh / 2 > h) continue; const s = new THREE.CylinderGeometry(sh * 0.78, sh * 0.78, sw * 2 * q, 16, 1, true, Math.PI * 1.18, Math.PI * 0.64); k.add(sail, s, [x + sh * 0.62, y + sh * 0.02, z], [Q90, 0, 0]); k.rod(dk, 0.0014, 0.0014, sw * 2.1 * q, [x - 0.001, y + sh * 0.52, z], 'z', 10); } }
    k.box(b, 0.019, 0.0105, 0.0008, 0.0003, [0.0165, 0.0915, z]); k.ball(white(), 0.0028, [0.0165, 0.0922, z - 0.0006], [1, 1, 0.5], 10); k.limb(white(), [0.0125, 0.0885, z - 0.0008], [0.0205, 0.0895, z - 0.0008], 0.0007); neckOf(k, g, 'post', HOSEL[0] - 0.006, 0.05); return { hosel: [HOSEL[0] - 0.006, 0.062, -0.03], trim: '#f0c24a' };
  },
  trident(k, L) {
    const m = metalOf(L.head, 0.18), t = litOf('#2fe0c4', 0.8), p = paintOf('#fff6f0', 0.08), c = paintOf('#ff7f6a', 0.4), sh = paintOf('#ffb8a0', 0.25), z = -0.036, y = 0.02;
    const spear = (x0, x1, dz, r) => { k.limb(m, [x0, y, z + dz], [x1, y, z + dz], r); k.add(m, new THREE.ConeGeometry(0.0088, 0.024, 4), [x1 - 0.013, y, z + dz], [0, 0, Q90], [0.55, 1, 1]); k.twin(q => k.add(m, new THREE.ConeGeometry(0.0036, 0.013, 8), [x1 - 0.0005, y, z + dz + q * 0.0062], [0, q * -0.7, -Q90 + 0.0])); };
    spear(0.05, -0.063, 0, 0.005); k.twin(q => { spear(-0.004, -0.05, q * 0.0252, 0.0044); k.tube(m, [[0.022, y, z], [0.02, y, z + q * 0.012], [0.01, y, z + q * 0.0225], [-0.006, y, z + q * 0.0252]], 0.0048, 24); k.ball(p, 0.0052, [0.0185, y + 0.0058, z + q * 0.0165]); }); k.ball(t, 0.0118, [0.022, y + 0.002, z], [1.1, 0.8, 1.1], 24); k.ringed(m, 0.0128, 0.0025, [0.022, y + 0.002, z], [Q90, 0, 0]);
    k.spin(m, [[0.0001, 0], [0.0088, 0], [0.0062, 0.005], [0.0075, 0.012], [0.006, 0.02], [0.0105, 0.034], [0.0001, 0.036]], [0.034, y, z], [0, 0, -Q90]); for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; k.add(sh, new THREE.SphereGeometry(1, 14, 8), [0.068 + Math.cos(a) * 0.0085, 0.0285 + (1 - Math.abs(a) * 0.3) * 0.0015, z + Math.sin(a) * 0.0165], [0, -a, 0.25], [0.0145, 0.0035, 0.0036]); } k.ball(p, 0.0062, [0.06, 0.034, z]);
    for (const [x, q, h] of [[-0.02, -0.02, 0.013], [-0.012, 0.012, 0.016], [0.044, -0.022, 0.017]]) { k.limb(c, [x, 0.003, z + q], [x + 0.002, h, z + q], 0.0026); k.limb(c, [x, h * 0.55, z + q], [x + 0.008, h * 0.95, z + q - 0.004], 0.002); k.limb(c, [x, h * 0.5, z + q], [x - 0.007, h * 0.8, z + q + 0.003], 0.002); } const bed = paintOf('#e6cd98', 0.9), pr = rng32(8); k.plan(bed, ngon(28, 0.066, 0.004, 0.038, 0, 0.5), 0, 0.0048, 0.0022); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.5 + pr() * 0.4; k.ball(i % 3 ? bed : sh, 0.0026 + pr() * 0.0022, [0.004 + Math.cos(a) * 0.066 * q, 0.0048, -0.038 + Math.sin(a) * 0.033 * q], [1.2, 0.6, 1], 10); } k.box(m, 0.09, 0.0085, 0.014, 0.003, [0.0, 0.0045, -0.0095]); k.box(m, 0.014, 0.018, 0.026, 0.004, [0.03, 0.0125, -0.022]); k.limb(m, [0.05, y, HOSEL[2] - 0.008], [0.05, 0.044, HOSEL[2] - 0.004], 0.0078); return { hosel: [0.05, 0.043, HOSEL[2] - 0.004], trim: '#f0c24a' };
  },
  saucer(k, L) {
    const m = metalOf(L.head, 0.16), d = metalOf('#566072', 0.3), gl = new THREE.MeshPhysicalMaterial({ color: '#a8f0ff', roughness: 0.03, transparent: true, opacity: 0.34, clearcoat: 1, depthWrite: false }), a = paintOf('#8cf04a', 0.3), l1 = litOf('#8cff5a', 1.9), l2 = litOf('#ff5fd0', 1.9), b = paintOf('#101410', 0.05), z = -0.036, sq = 0.415;
    k.spin(m, [[0.0001, 0.006], [0.03, 0.006], [0.062, 0.014], [0.084, 0.0215], [0.0865, 0.0245], [0.084, 0.0275], [0.06, 0.0345], [0.038, 0.0385], [0.0001, 0.0385]], [0, 0, z], undefined, [1, 1, sq], 56); k.spin(d, [[0.0001, 0], [0.026, 0], [0.034, 0.007], [0.0001, 0.007]], [0, 0, z], undefined, [1, 1, sq * 1.4]); k.ringed(d, 0.0385, 0.0026, [0, 0.0385, z], [Q90, 0, 0], [1, 0.62, 1]);
    for (let i = 0; i < 16; i++) { const q = i / 16 * Math.PI * 2 + 0.2; k.ball(i % 2 ? l1 : l2, 0.0044, [Math.cos(q) * 0.0705, 0.0322, z + Math.sin(q) * 0.0705 * sq], [1, 0.7, 0.8], 12); } k.add(gl, new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Q90), [0, 0.0385, z], undefined, [0.0365, 0.037, 0.0225]);
    k.ball(a, 1, [0, 0.0425, z], [0.0135, 0.0085, 0.0085]); k.ball(a, 1, [0, 0.0565, z], [0.0165, 0.0125, 0.0105], 24); k.twin(q => { k.add(b, new THREE.SphereGeometry(1, 18, 12), [q * 0.0068, 0.0572, z - 0.0085], [0, 0, q * 0.5], [0.0052, 0.0068, 0.0035]); k.ball(white(), 0.0012, [q * 0.0068 + 0.0014, 0.0598, z - 0.0116], 1, 8); k.limb(a, [q * 0.0125, 0.0425, z - 0.004], [q * 0.0205, 0.0475, z - 0.008], 0.0022); }); k.limb(m, [HOSEL[0] - 0.012, 0.03, HOSEL[2]], [HOSEL[0] - 0.012, 0.044, HOSEL[2]], 0.0082); return { hosel: [HOSEL[0] - 0.012, 0.044, HOSEL[2]] };
  },
  neon(k, L) {
    const b = paintOf('#100e1c', 0.12), p = litOf('#ff3fc8', 2.2), c = litOf('#3ff0ff', 2.2), y = litOf('#ffd23e', 1.6), out = (s, h) => [[-0.078, 0.008], [0.078, 0.008], [0.07, 0.042], [0.036, 0.066], [-0.036, 0.066], [-0.07, 0.042]].map(([x, z]) => [x * s, h, -(0.037 + (z - 0.037) * s)]);
    k.plan(b, [[-0.084, 0], [0.084, 0], [0.076, 0.045], [0.04, 0.073], [-0.04, 0.073], [-0.076, 0.045]], 0, 0.02, 0.003, [], 0.008); const loop = (m, pts, r) => { for (let i = 0; i < pts.length; i++) { k.limb(m, pts[i], pts[(i + 1) % pts.length], r); } }; loop(p, out(1, 0.021), 0.0024); loop(c, out(0.84, 0.021), 0.0013);
    for (let i = 0; i < 5; i++) k.box(y, 0.034 - i * i * 0.0011, 0.0016, 0.0036 - i * 0.0003, 0.0006, [0, 0.0205, -0.0215 - i * 0.0062]); const bolt = s => [[0.004, 0.018], [-0.006, 0.034], [0.0, 0.034], [-0.005, 0.052], [0.009, 0.031], [0.002, 0.031], [0.0065, 0.018]].map(([x, z]) => [s * 0.044 + x * 1.2, z]); k.twin(s => k.plan(c, bolt(s), 0.0195, 0.022, 0.0005)); k.twin(s => { for (let i = 0; i < 3; i++) k.limb(p, [s * 0.0817, 0.006 + i * 0.004, -0.013], [s * 0.0779, 0.006 + i * 0.004, -0.034], 0.001); });
    neckOf(k, b, 'post', HOSEL[0] - 0.004, 0.018); k.ringed(c, 0.0082, 0.0013, [HOSEL[0] - 0.004, 0.034, HOSEL[2]], [Q90, 0, 0]); k.ringed(p, 0.0082, 0.0013, [HOSEL[0] - 0.004, 0.029, HOSEL[2]], [Q90, 0, 0]); return { hosel: [HOSEL[0] - 0.004, 0.042, HOSEL[2]] };
  },
  crystal(k, L) {
    const m = new THREE.MeshPhysicalMaterial({ color: L.head, roughness: 0.04, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.86, emissive: new THREE.Color('#6a1fe0'), emissiveIntensity: 0.35 }), l = new THREE.MeshPhysicalMaterial({ color: '#e4ccff', roughness: 0.03, clearcoat: 1, emissive: new THREE.Color('#a060ff'), emissiveIntensity: 0.5 }), rock = paintOf('#3a3346', 0.9), r = rng32(31), z = -0.036; l.userData.pulse = 0.5;
    const gem = (mm, x, zz, R, h, ax, az) => { const g = new THREE.CylinderGeometry(R, R * 0.86, h, 6, 1).toNonIndexed(); g.computeVertexNormals(); g.translate(0, h / 2, 0); const t = new THREE.ConeGeometry(R, R * 1.7, 6, 1).toNonIndexed(); t.computeVertexNormals(); t.translate(0, h + R * 0.85, 0); k.add(mm, g, [x, 0.008, zz], [ax, 0, az]); k.add(mm, t, [x, 0.008, zz], [ax, 0, az]); };
    for (let i = 0; i < 26; i++) k.add(rock, new THREE.IcosahedronGeometry(0.0125 + r() * 0.007, 0), [(r() - 0.5) * 0.138, 0.0095 + r() * 0.004, z + (r() - 0.5) * 0.034], [r() * 3, r() * 3, r() * 3], [1.1, 0.66, 1]); k.plan(rock, ngon(18, 0.082, 0, 0.036, 0, 0.42), 0, 0.012, 0.003);
    gem(m, -0.004, z, 0.0125, 0.052, 0, 0.05); gem(m, -0.03, z + 0.002, 0.0102, 0.04, 0.05, 0.42); gem(m, 0.022, z - 0.002, 0.0098, 0.036, -0.08, -0.36); gem(m, -0.05, z - 0.006, 0.0078, 0.026, -0.2, 0.78); gem(l, 0.006, z - 0.0145, 0.0072, 0.026, -0.42, -0.12); gem(l, -0.02, z - 0.0135, 0.0058, 0.022, -0.42, 0.3); gem(m, 0.044, z - 0.009, 0.0066, 0.017, -0.35, -0.6); gem(l, -0.0425, z + 0.01, 0.0052, 0.02, 0.3, 0.5); gem(l, -0.066, z, 0.005, 0.014, -0.1, 0.9);
    k.limb(rock, [HOSEL[0], 0.014, HOSEL[2]], [HOSEL[0], 0.043, HOSEL[2]], 0.0095, 0.0078);
  },
  lava(k, L) {
    const m = new THREE.MeshPhysicalMaterial({ color: L.head, roughness: 0.92, emissive: new THREE.Color('#ffffff'), emissiveMap: GEAR_TEX.lava(), emissiveIntensity: 1.5 }), hot = litOf('#ff6a1a', 2.2), yel = litOf('#ffd45a', 2.4), r = rng32(17), z = -0.036; m.userData.pulse = 1.5;
    for (let i = 0; i < 15; i++) { const x = -0.068 + i % 8 * 0.0194 + (i > 7 ? 0.009 : 0), q = i > 7 ? -0.012 : 0.012, g = new THREE.IcosahedronGeometry(0.0195 - Math.abs(x) * 0.05 + r() * 0.003, 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const n = 1 + Math.sin(p.getX(j) * 700 + i) * 0.07 + Math.sin(p.getZ(j) * 900 + i * 2) * 0.07; p.setXYZ(j, p.getX(j) * n, p.getY(j) * n, p.getZ(j) * n); } g.computeVertexNormals(); const u = g.attributes.uv; for (let j = 0; j < u.count; j++) u.setXY(j, u.getX(j) * 0.5 + i * 0.13, u.getY(j) * 0.5 + i * 0.21); k.add(m, g, [x, 0.0192, z + q], [r() * 0.6, r() * 3, 0], [1, 0.95, 1]); }
    k.spin(m, [[0.0001, 0], [0.034, 0], [0.024, 0.018], [0.0145, 0.036], [0.0125, 0.0385], [0.0085, 0.037], [0.0001, 0.034]], [-0.012, 0.026, z], undefined, [1, 1, 0.86], 18); k.ball(hot, 1, [-0.012, 0.0615, z], [0.0098, 0.0036, 0.0084], 20); for (const [a, l] of [[-1.4, 0.03], [-2.3, 0.022], [-0.5, 0.026]]) { let p = [-0.012 + Math.cos(a) * 0.0105, 0.0625, z + Math.sin(a) * 0.009]; for (let i = 0; i < 5; i++) { const q = i + 1, n = [-0.012 + Math.cos(a) * (0.0105 + q * l * 0.17), 0.0625 - q * 0.0066, z + Math.sin(a) * (0.009 + q * l * 0.15)]; k.limb(hot, p, n, 0.0031 - i * 0.0003); p = n; } k.ball(hot, 0.0034, p, 1, 10); }
    for (const [x, y, q, d] of [[-0.012, 0.0795, 0, 0.0044], [-0.0215, 0.0765, 0.002, 0.0034], [-0.0035, 0.0755, -0.002, 0.0032]]) { k.limb(hot, [-0.012, 0.0625, z], [x, y, z + q], 0.0034, 0.0016); k.ball(yel, d, [x, y, z + q], 1, 12); } k.limb(m, [HOSEL[0], 0.026, HOSEL[2]], [HOSEL[0], 0.044, HOSEL[2]], 0.0088);
  },
  castle(k, L) {
    const m = texturedOf(GEAR_TEX.stone(), '#e6dfcf', 0.9), d = texturedOf(GEAR_TEX.stone(), '#b8b0a0', 0.9), b = paintOf('#2f5fc8', 0.35), w = texturedOf(GEAR_TEX.wood(), '#6b3f1f', 0.7), g = goldM(), r = paintOf('#e0303a', 0.5), gr = paintOf('#5fae3f', 0.95), l = litOf('#ffd27a', 0.9, false), z = -0.036;
    k.plan(gr, [[-0.088, 0.002], [0.088, 0.002], [0.088, 0.07], [-0.088, 0.07]], 0, 0.005, 0.0016, [], 0.012); const wall = (x, zz, wd, dp, h, mm = m) => { k.box(mm, wd, h, dp, 0.0008, [x, 0.004 + h / 2, zz]); const n = Math.max(2, Math.round(wd / 0.008)); for (let i = 0; i < n; i++) if (i % 2 === 0 || n < 3) k.twin(q => k.box(mm, wd / n, 0.0052, 0.003, 0.0004, [x - wd / 2 + (i + 0.5) * wd / n, 0.004 + h + 0.0022, zz + q * (dp / 2 - 0.0015)])); };
    wall(0, z, 0.118, 0.044, 0.027); wall(0, z, 0.05, 0.036, 0.044, d); const tower = (x, zz, R, h, roof) => { const t = new THREE.CylinderGeometry(R, R * 1.06, h, 24); gearRepeat(t, 1.6, h / 0.05); k.add(m, t, [x, 0.004 + h / 2, zz]); k.rod(d, R * 1.18, R * 1.18, 0.0052, [x, 0.004 + h, zz], 'y', 24); k.cone(b, R * 1.36, roof, [x, 0.0065 + h + roof / 2, zz], undefined, 24); k.ball(g, 0.0018, [x, 0.0072 + h + roof, zz], 1, 10); k.box(l, 0.0032, 0.0072, 0.002, 0.0006, [x, 0.004 + h * 0.72, zz - R * 1.0]); };
    k.twin(q => { tower(q * 0.0625, z - 0.021, 0.0105, 0.035, 0.02); tower(q * 0.0625 , z + 0.021, 0.0105, 0.035, 0.02); }); tower(0, z + 0.004, 0.0125, 0.058, 0.021); k.limb(g, [0, 0.082, z + 0.004], [0, 0.0975, z + 0.004], 0.0008); k.plan(r, [[0, 0], [0.013, 0], [0.0095, 0.0032], [0.013, 0.0064], [0, 0.0064]].map(([x, y]) => [-x, y]), 0, 0.0008, 0.0002); k.add(r, gearPlan([[0, 0.0905], [-0.014, 0.0905], [-0.0105, 0.0938], [-0.014, 0.097], [0, 0.097]], 0.001, 0.0002, [], 0, true), [0, 0, z + 0.0035]);
    k.add(w, gearPlan([[-0.0095, 0], [0.0095, 0], ...Array.from({ length: 11 }, (_, i) => [Math.cos(i / 10 * Math.PI) * 0.0095, 0.012 + Math.sin(i / 10 * Math.PI) * 0.0095])], 0.0024, 0.0004, [], 0, true), [0, 0.004, z - 0.0242]); for (const x of [-0.0055, 0, 0.0055]) k.box(g, 0.0009, 0.018, 0.0034, 0.0003, [x, 0.0135, z - 0.0232]); k.box(w, 0.018, 0.0018, 0.014, 0.0006, [0, 0.0058, z - 0.0285]); k.twin(q => k.box(l, 0.0042, 0.0078, 0.0016, 0.0006, [q * 0.0315, 0.0185, z - 0.0222])); neckOf(k, d, 'post', HOSEL[0] - 0.026, 0.028); return { hosel: [HOSEL[0] - 0.026, 0.052, -0.02], trim: '#f0c24a' };
  },
  sword(k, L) {
    const m = metalOf(L.head, 0.1), e = metalOf('#f4f8fc', 0.05), g = metalOf('#f0b82f', 0.16), r = paintOf('#e0142f', 0.04), lea = paintOf('#6b1a24', 0.7), b = litOf('#6fd8ff', 0.9), z = -0.034, y = 0.018, bl = (s, h, mm) => { const G = gearPlan([[0.028, -0.0145 * s], [-0.056, -0.0125 * s], [-0.072, -0.008 * s], [-0.0895, 0], [-0.072, 0.008 * s], [-0.056, 0.0125 * s], [0.028, 0.0145 * s]], h, h * 0.42, [], 0); k.add(mm, G, [0, y - h / 2, z]); };
    bl(1.35, 0.006, e); bl(0.78, 0.0095, m); k.box(b, 0.062, 0.0108, 0.0024, 0.0006, [-0.014, y, z]); for (const x of [-0.034, -0.014, 0.006]) k.add(b, new THREE.OctahedronGeometry(0.0042), [x, y, z], undefined, [1, 1.3, 1]);
    k.tube(g, [[0.026, y, z + 0.0275], [0.033, y + 0.001, z + 0.021], [0.032, y + 0.002, z + 0.012], [0.032, y + 0.002, z - 0.012], [0.033, y + 0.001, z - 0.021], [0.026, y, z - 0.0275]], 0.0058, 36); k.twin(q => k.ball(g, 0.0078, [0.0255, y, z + q * 0.0258], 1, 18)); k.ball(r, 1, [0.032, y + 0.0062, z], [0.0085, 0.0062, 0.0085], 24); k.ringed(g, 0.0088, 0.002, [0.032, y + 0.0052, z], [Q90, 0, 0]);
    k.rod(lea, 0.0082, 0.0082, 0.036, [0.055, y, z], 'x'); for (let i = 0; i < 6; i++) k.ringed(g, 0.0083, 0.001, [0.041 + i * 0.0056, y, z], [0, Q90 + 0.25, 0]); k.ball(g, 0.0105, [0.078, y, z]); k.ball(r, 0.0056, [0.0835, y + 0.004, z]); k.box(m, 0.1, 0.0125, 0.01, 0.003, [-0.012, 0.0072, -0.006]); k.box(g, 0.016, 0.014, 0.034, 0.004, [0.034, 0.0082, -0.02]); neckOf(k, g, 'post', 0.055, 0.022); return { hosel: [0.055, 0.044, HOSEL[2] - 0.004], trim: '#ffe08a' };
  },
  dragon(k, L) {
    const m = texturedOf(GEAR_TEX.scales(), '#2fc47f', 0.32, { clearcoat: 0.6 }), b = metalOf('#f0bd3c', 0.24), d = paintOf('#0f5f42', 0.35), h = paintOf('#fff0c4', 0.25), e = litOf('#ffd23e', 1.8), f = litOf('#ff6a1a', 2), w = paintOf('#c2362a', 0.45), z = -0.037;
    const spine = [[0.086, 0.012, z + 0.018], [0.082, 0.011, z - 0.012], [0.056, 0.013, z - 0.02], [0.03, 0.019, z - 0.004], [0.0, 0.024, z + 0.004], [-0.026, 0.028, z], [-0.042, 0.044, z], [-0.05, 0.062, z]], cv = new THREE.CatmullRomCurve3(spine.map(p => new THREE.Vector3(...p))), R = u => u < 0.55 ? 0.004 + u / 0.55 * 0.0165 : 0.0205 - (u - 0.55) / 0.45 * 0.0095, N = 40; for (let i = 0; i < N; i++) { const a = cv.getPoint(i / N), q = cv.getPoint((i + 1) / N); k.limb(m, a.toArray(), q.toArray(), R(i / N)); if (i > 6 && i < N - 1 && i % 2) k.add(b, new THREE.SphereGeometry(1, 12, 8), [a.x, a.y - R(i / N) * 0.42, a.z - R(i / N) * 0.42], [0.8, 0, 0], [0.0048, R(i / N) * 0.62, R(i / N) * 0.72]); if (i % 3 === 0 && i > 1) k.cone(d, 0.0046, 0.012, [a.x, a.y + R(i / N) + 0.0035, a.z], [0, 0, i > 30 ? 0.9 : -0.25], 4, [1, 1, 0.45]); }
    k.add(d, new THREE.ConeGeometry(0.0085, 0.017, 4), [0.0844, 0.013, z + 0.0245], [Q90, 0, 0], [1, 1, 0.4]); k.ball(m, 1, [-0.056, 0.069, z], [0.0178, 0.0135, 0.0145], 26); k.ball(m, 1, [-0.0735, 0.0665, z], [0.0155, 0.0076, 0.0105], 22); k.add(m, new THREE.SphereGeometry(1, 20, 12), [-0.0685, 0.0565, z], [0, 0, 0.24], [0.0165, 0.0042, 0.0088]); k.ball(f, 1, [-0.075, 0.0605, z], [0.0085, 0.0028, 0.0058], 14);
    k.twin(q => { for (let i = 0; i < 4; i++) k.cone(h, 0.0014, 0.0052, [-0.0855 + i * 0.0058, 0.0605, z + q * (0.0062 + i * 0.0009)], [Math.PI, 0, 0], 6); k.ball(d, 0.0022, [-0.087, 0.0705, z + q * 0.0045], 1, 8); k.ball(e, 0.0042, [-0.064, 0.0745, z + q * 0.0102], 1, 14); k.ball(blackish(), 0.0021, [-0.0665, 0.0755, z + q * 0.0132], [0.6, 1.5, 0.8], 8); const p = [[-0.05, 0.077, z + q * 0.0082], [-0.036, 0.086, z + q * 0.0125], [-0.024, 0.0895, z + q * 0.0135]]; k.limb(h, p[0], p[1], 0.0038, 0.0026); k.limb(h, p[1], p[2], 0.0026, 0.0006); k.ball(h, 0.0026, p[1], 1, 8);
      const wing = gearPlan([[0, 0], [0.012, 0.036], [0.026, 0.026], [0.036, 0.033], [0.043, 0.018], [0.054, 0.02], [0.05, 0.004], [0.02, -0.003]], 0.0022, 0.0006, [], 0, true); k.add(w, wing, [-0.02, 0.037, z + q * 0.012], [q * 0.62, 0, 0]); for (const [x, y] of [[0.012, 0.036], [0.036, 0.033], [0.054, 0.02]]) { const c = Math.cos(q * 0.62), s = Math.sin(q * 0.62); k.limb(m, [-0.02, 0.038, z + q * 0.013], [-0.02 + x, 0.037 + y * c, z + q * 0.0125 + y * s], 0.0024, 0.0011); }
      for (const x of [-0.022, 0.026]) { k.limb(m, [x, 0.02, z + q * 0.013], [x - 0.007, 0.0065, z + q * 0.0235], 0.0062); for (let i = -1; i < 2; i++) k.cone(h, 0.0018, 0.0082, [x - 0.0155, 0.0032, z + q * 0.0235 + i * 0.0042], [0, 0, Q90], 6); k.ball(m, 0.0062, [x - 0.008, 0.0058, z + q * 0.0235], [1.1, 0.8, 1.1], 12); } });
    k.limb(b, [HOSEL[0] - 0.014, 0.018, HOSEL[2] - 0.006], [HOSEL[0] - 0.014, 0.045, HOSEL[2]], 0.0082); return { hosel: [HOSEL[0] - 0.014, 0.045, HOSEL[2]], trim: '#ffe08a' };
  },
  /* the gold market's: a crown, and it is heavy */
  /* the gold market's lamp: rub it and somebody comes out */
  lamp(k, L) {
    const m = metalOf(L.head, 0.15), s = metalOf('#b8791a', 0.34), r = paintOf('#e0142f', 0.04, { emissive: new THREE.Color('#e0142f'), emissiveIntensity: 0.3 }), t = paintOf('#17b8a8', 0.05), z = -0.037, sm = new THREE.MeshPhysicalMaterial({ color: '#3fe8e0', roughness: 0.25, clearcoat: 1, transparent: true, opacity: 0.86, emissive: new THREE.Color('#12a8c8'), emissiveIntensity: 0.75 });
    k.box(m, 0.13, 0.013, 0.01, 0.003, [0, 0.0075, -0.005]); k.spin(m, [[0.0001, 0], [0.03, 0], [0.031, 0.003], [0.022, 0.0065], [0.0125, 0.0095], [0.0125, 0.0125], [0.025, 0.0165], [0.0345, 0.024], [0.0365, 0.031], [0.0335, 0.038], [0.022, 0.043], [0.0001, 0.0445]], [0.006, 0, z], undefined, [1, 1, 0.94], 48);
    k.spin(m, [[0.0235, 0], [0.0215, 0.004], [0.0125, 0.0105], [0.0052, 0.0135], [0.0046, 0.0165], [0.0078, 0.0195], [0.0066, 0.0245], [0.0001, 0.0275]], [0.006, 0.0425, z], undefined, [1, 1, 0.94], 40); k.ball(r, 0.0052, [0.006, 0.0715, z], 1, 18);
    k.ringed(s, 0.0238, 0.0019, [0.006, 0.0428, z], [Q90, 0, 0], [1, 0.94, 1]); k.ringed(s, 0.0366, 0.0015, [0.006, 0.0305, z], [Q90, 0, 0], [1, 0.94, 1]);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.2, x = 0.006 + Math.cos(a) * 0.0362, q = z + Math.sin(a) * 0.034; if (q > -0.006 || Math.cos(a) < -0.86) continue; k.add(i % 2 ? r : t, new THREE.SphereGeometry(1, 16, 10), [x, 0.0305, q], [0, -a, 0], [0.0024, 0.0044, 0.0036]); }
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; k.limb(s, [0.006 + Math.cos(a) * 0.0265, 0.0172, z + Math.sin(a) * 0.025], [0.006 + Math.cos(a) * 0.0345, 0.0246, z + Math.sin(a) * 0.0324], 0.0009); }
    /* spout and handle */
    const sp = [[-0.022, 0.026, z], [-0.042, 0.0275, z], [-0.058, 0.035, z], [-0.07, 0.0455, z], [-0.08, 0.0505, z]]; for (let i = 0; i < 4; i++) { k.limb(m, sp[i], sp[i + 1], [0.0135, 0.0098, 0.0076, 0.0062][i], [0.0098, 0.0076, 0.0062, 0.0074][i]); k.ball(m, [0.0098, 0.0076, 0.0062, 0.0062][i], sp[i + 1], i === 3 ? 0.9 : 1, 16); } k.ringed(s, 0.0072, 0.0017, [-0.0805, 0.0508, z], [0, Q90, 0.5]);
    k.tube(m, [[0.036, 0.0385, z], [0.052, 0.0485, z], [0.07, 0.0455, z], [0.0765, 0.033, z], [0.068, 0.0215, z], [0.053, 0.0205, z], [0.04, 0.0255, z]], 0.0042, 44); k.ball(m, 0.0058, [0.04, 0.025, z], 1, 14); k.ball(t, 0.0044, [0.0765, 0.033, z], 1, 14);
    /* the genie */
    k.tube(sm, [[-0.081, 0.0515, z], [-0.0865, 0.0595, z], [-0.079, 0.066, z - 0.004], [-0.068, 0.0665, z - 0.003], [-0.0605, 0.0705, z], [-0.0615, 0.077, z]], 0.0042, 36); k.ball(sm, 1, [-0.0615, 0.0765, z], [0.0098, 0.0072, 0.0082], 20); k.ball(sm, 0.0098, [-0.0615, 0.0868, z], [1, 0.95, 1], 24); k.twin(q => k.limb(sm, [-0.0615 + q * 0.0085, 0.0775, z], [-0.0615 + q * 0.0142, 0.0725, z - 0.0055], 0.0026));
    k.ringed(m, 0.0092, 0.0024, [-0.0615, 0.0915, z], [Q90, 0, 0]); k.ball(r, 0.0024, [-0.0615, 0.0925, z - 0.0098], 1, 12); k.ball(t, 1, [-0.0615, 0.0935, z], [0.0084, 0.0052, 0.0084], 16); gearEyes(k, 0.0027, [-0.0615, 0.0868, z - 0.0085], 0.0037, { up: 0.25, wide: 0.6 }); k.ringed(blackish(), 0.0026, 0.0005, [-0.0615, 0.0838, z - 0.0093], [0, 0, Math.PI], undefined, Math.PI);
    k.limb(m, [HOSEL[0] - 0.003, 0.047, z + 0.001], [HOSEL[0] - 0.003, 0.056, z + 0.003], 0.0076); return { hosel: [HOSEL[0] - 0.003, 0.055, z + 0.003], trim: '#ffe08a' };
  },
  royal(k, L) {
    const g = metalOf('#f0b82f', 0.14), s = satinOf('#d99a1f'), v = paintOf('#5a22b8', 0.75), p = paintOf('#fff8ee', 0.08), er = paintOf('#fbfaf6', 0.95), b = blackish(), z = -0.0365, sq = 0.4, el = (R, a) => [Math.cos(a) * R, z + Math.sin(a) * R * sq];
    k.plan(er, ngon(44, 0.087, 0, 0.036, 0, sq), 0, 0.011, 0.005); for (let i = 0; i < 18; i++) { const [x, q] = el(0.0865, i / 18 * Math.PI * 2 + 0.1); k.ball(b, 0.0021, [x, 0.0068, q], [0.8, 1.6, 0.8], 8); } k.plan(g, ngon(44, 0.08, 0, 0.036, 0, sq), 0.009, 0.026, 0.0018); k.plan(s, ngon(44, 0.0812, 0, 0.036, 0, sq * 1.02), 0.013, 0.022, 0.0008); k.ball(v, 1, [0, 0.026, z], [0.071, 0.033, 0.0285], 36);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + Math.PI / 12, [x, q] = el(0.0775, a), t = i % 2; k.add(g, new THREE.ConeGeometry(0.0088, t ? 0.024 : 0.018, 4), [x, 0.026 + (t ? 0.011 : 0.008), q], [0, Q90 - a, 0], [1, 1, 0.5]); k.ball(t ? g : p, t ? 0.0042 : 0.0036, [x, 0.0265 + (t ? 0.0255 : 0.0195), q], 1, 14); }
    ['#ff2440', '#2fd07a', '#3f9fff'].forEach((c, j) => { const m = paintOf(c, 0.03, { emissive: new THREE.Color(c), emissiveIntensity: 0.35 }); m.userData.pulse = 0.35; for (let i = 0; i < 12; i++) if (i % 3 === j) { const a = i / 12 * Math.PI * 2 + Math.PI / 12, [x, q] = el(0.0815, a); k.add(m, new THREE.OctahedronGeometry(0.0066), [x, 0.0176, q], [0, Q90 - a, 0], [1, 1, 0.5]); } });
    for (const a of [0.5, Math.PI - 0.5]) k.tube(g, Array.from({ length: 13 }, (_, i) => { const u = i / 12 * Math.PI, R = Math.cos(u) * 0.068; return [Math.cos(a) * R, 0.03 + Math.sin(u) * 0.036, z + Math.sin(a) * R * sq]; }), 0.0032, 40); k.ball(g, 0.0092, [0, 0.073, z], 1, 24); k.ringed(p, 0.0093, 0.0011, [0, 0.073, z], [Q90, 0, 0]); k.box(g, 0.0032, 0.015, 0.0032, 0.0008, [0, 0.088, z]); k.box(g, 0.0105, 0.0032, 0.0032, 0.0008, [0, 0.0895, z]);
    neckOf(k, g, 'post', HOSEL[0] - 0.006, 0.03); return { hosel: [HOSEL[0] - 0.006, 0.052, HOSEL[2]], trim: '#ffe08a' };
  },
};

/* ---- the balls ----
   A skin is a function of a direction (x, y, z) on the ball: +z is its front, +y its top. It answers in `o`: colour r, g, b
   (0..255), h the height of the surface (in ball radii) and e how much of it glows (0..1). Painting on the sphere
   itself keeps every pattern true all the way round, with no pinch at the poles. */
const hexRgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/* value noise in space, -1..1, and its octaves */
const noiseGrid = (() => { const r = rng32(99), a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = r() * 2 - 1; return a; })();
function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), at = (a, b, c) => noiseGrid[((i + a & 15) * 256 + (j + b & 15) * 16 + (k + c & 15))];
  const e = (a, b, t) => a + (b - a) * t; return e(e(e(at(0, 0, 0), at(1, 0, 0), u), e(at(0, 1, 0), at(1, 1, 0), u), v), e(e(at(0, 0, 1), at(1, 0, 1), u), e(at(0, 1, 1), at(1, 1, 1), u), v), w);
}
const fbm3 = (x, y, z, n = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < n; i++) { s += a * noise3(x * f + i * 7.3, y * f + i * 3.1, z * f + i * 5.7); a /= 2; f *= 2.03; } return s; };
/* n points spread evenly over the ball, shaken by `j` */
function ballDots(n, j = 0, seed = 5) { const r = rng32(seed); return Array.from({ length: n }, (_, i) => { const y = 1 - (i + 0.5) * 2 / n, a = i * 2.39996, q = Math.sqrt(1 - y * y), v = [q * Math.cos(a) + (r() - 0.5) * j, y + (r() - 0.5) * j, q * Math.sin(a) + (r() - 0.5) * j], l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l, r()]; }); }
/* the nearest of them and the gap to the next: near.i, near.a (angle to it), near.d (0 on the seam between two) */
const near = { i: 0, a: 0, d: 0 };
function nearest(pts, x, y, z) { let a = -2, b = -2, i = 0; for (let k = 0; k < pts.length; k++) { const p = pts[k], d = p[0] * x + p[1] * y + p[2] * z; if (d > a) { b = a; a = d; i = k; } else if (d > b) b = d; } near.i = i; near.a = Math.acos(Math.min(1, a)); near.d = Math.acos(Math.min(1, b)) - near.a; return near; }
const EDGE = 0.012;                               /* how soft a painted edge is, in radians */
const lay = (o, c, t = 1) => { if (t <= 0) return; o.r += (c[0] - o.r) * t; o.g += (c[1] - o.g) * t; o.b += (c[2] - o.b) * t; };
const inside = (d, e = EDGE) => sstep(e, -e, d);     /* d < 0 is inside */
/* a flat patch on the front, tipped up by `up`: px, py in radians from its middle */
const patch = { x: 0, y: 0, a: 0 };
function onFront(x, y, z, up = 0.22) { const c = Math.cos(up), s = Math.sin(up), Y = y * c - z * s, Z = y * s + z * c, a = Math.acos(clamp(Z, -1, 1)), q = Math.hypot(x, Y) || 1; patch.x = x / q * a; patch.y = Y / q * a; patch.a = a; return patch; }
/* signed distance to an ellipse (near enough), turned by t */
const oval = (px, py, cx, cy, rx, ry = rx, t = 0) => { const a = px - cx, b = py - cy, c = Math.cos(t), s = Math.sin(t), u = (a * c + b * s) / rx, v = (b * c - a * s) / ry, q = Math.hypot(u, v); return (q - 1) * Math.min(rx, ry); };
const stroke = (px, py, ax, ay, bx, by, w) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t) - w; };
/* a star with its point up: R to the points, r to the notches */
const starAt = (px, py, R, r, n = 5) => { const a = Math.atan2(px, py), w = Math.PI / n, q = Math.hypot(px, py), f = Math.abs(((a % (2 * w)) + 3 * w) % (2 * w) - w), ex = r * Math.sin(w), ey = R - r * Math.cos(w); return ((q * Math.cos(f) - R) * ex + q * Math.sin(f) * ey) / Math.hypot(ex, ey); };
/* the seam of a tennis ball: a wave round the ball that halves it. side < 0 or > 0, and how far */
const seamOf = (x, y, z, K = 0.94) => { const F = z - K * 2 * x * y, gx = -2 * K * y, gy = -2 * K * x, r = gx * x + gy * y + z; return F / Math.sqrt(Math.max(0.05, gx * gx + gy * gy + 1 - r * r)); };
const INK = [18, 15, 14], SNOW = [252, 251, 247];
/* eyes with a glint for the ones with faces */
function eyeOn(o, px, py, cx, cy, r, { iris = null, white = SNOW, look = [0, 0], ry = r, pupil = 0.56 } = {}) {
  const d = oval(px, py, cx, cy, r, ry); lay(o, INK, inside(d - 0.016)); lay(o, white, inside(d)); if (d < EDGE) { const ix = cx + look[0] * r, iy = cy + look[1] * r; if (iris) lay(o, iris, inside(oval(px, py, ix, iy, r * 0.74)) * inside(d)); lay(o, INK, inside(oval(px, py, ix, iy, r * pupil)) * inside(d)); lay(o, SNOW, inside(oval(px, py, ix + r * 0.2, iy + r * 0.24, r * 0.17))); }
  o.h += 0.02 * inside(d, 0.05);
}
const golfBall = f => b => { const g = f(b); g.dimples = true; return g; };
const SKINS = {
  tour: golfBall(b => { const w = hexRgb(b.base), g = hexRgb(b.band), r = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); const p = onFront(x, y, z, 0.25); lay(o, g, inside(Math.abs(p.y + 0.3) - 0.032) * inside(Math.abs(p.x) - 0.5)); lay(o, r, inside(starAt(p.x, p.y - 0.05, 0.27, 0.11))); lay(o, r, inside(Math.abs(p.y + 0.385) - 0.012) * inside(Math.abs(p.x) - 0.36)); }; }),
  range: golfBall(b => { const w = hexRgb(b.base), r = hexRgb(b.band), k = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); const t = y * 0.94 + x * 0.34, a = Math.abs(Math.asin(clamp(t, -1, 1))); lay(o, k, inside(a - 0.24)); lay(o, r, inside(Math.abs(a - 0.13) - 0.075)); }; }),
  stripes: golfBall(b => { const w = hexRgb(b.base), g = hexRgb(b.band), d = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); const s = Math.atan2(x, z) / Math.PI * 3 + Math.asin(y) * 1.5, f = ((s % 1) + 1) % 1, c = Math.max(0.2, Math.sqrt(1 - y * y)); lay(o, g, inside((Math.abs(f - 0.36) - 0.2) * c)); lay(o, d, inside((Math.abs(f - 0.76) - 0.045) * c)); }; }),
  dots: golfBall(b => { const w = hexRgb(b.base), c = [hexRgb(b.band), hexRgb(b.mark), hexRgb('#ffc83d')], p = ballDots(30, 0.05); return (x, y, z, o) => { lay(o, w); const q = nearest(p, x, y, z); lay(o, c[q.i % 3], inside(q.a - (q.i % 3 === 0 ? 0.2 : 0.14))); }; }),
  swirl: b => { const w = hexRgb(b.base), r = hexRgb(b.band), g = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); const p = onFront(x, y, z, 0.2), s = Math.sin(p.a), t = (Math.atan2(p.x, p.y) / Math.PI * 4 + p.a * 1.15) % 1, f = (t + 1) % 1; lay(o, r, inside((Math.abs(f - 0.5) - 0.24) * s * 0.78)); lay(o, g, inside((Math.abs(f - 0.0) - 0.05) * s * 0.78) + inside((Math.abs(f - 1.0) - 0.05) * s * 0.78)); lay(o, SNOW, inside(p.a - 0.06)); }; },
  split: golfBall(b => { const c = hexRgb(b.base), w = hexRgb(b.band); return (x, y, z, o) => { const t = Math.asin(clamp(y * 0.82 + x * 0.57, -1, 1)); lay(o, c); lay(o, w, inside(t)); lay(o, INK, inside(Math.abs(t) - 0.028)); lay(o, w, inside(Math.abs(t - 0.24) - 0.03)); lay(o, c, inside(Math.abs(t + 0.24) - 0.03)); }; }),
  checker: golfBall(b => { const w = hexRgb(b.base), k = hexRgb(b.band), g = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); const la = Math.asin(y), lo = Math.atan2(x, z), c = Math.sqrt(1 - y * y), u = Math.sin(lo * 6), v = Math.sin(la * 6 + Math.PI / 2 * 0); lay(o, k, sstep(-0.06, 0.06, u * v * Math.min(1, c * 3))); lay(o, g, inside(Math.abs(la) - 0.055)); lay(o, k, inside(Math.abs(Math.abs(la) - 0.075) - 0.012)); }; }),
  argyle: b => { const a = hexRgb(b.base), g = hexRgb(b.band), w = hexRgb(b.mark), d = hexRgb('#8a1f2e'); return (x, y, z, o) => { const la = Math.asin(y), lo = Math.atan2(x, z), u = lo * 4 / Math.PI, v = la * 2.55 / Math.PI * 2, p = Math.abs(((u % 2) + 3) % 2 - 1), q = Math.abs(((v % 2) + 3) % 2 - 1), t = p + q - 1; lay(o, a); lay(o, Math.floor((u + 9) / 2) % 2 ? d : g, inside(t * 0.4)); const l1 = Math.abs((((u + v) % 2) + 3) % 2 - 1), l2 = Math.abs((((u - v) % 2) + 3) % 2 - 1), dash = Math.sin(v * 24) > -0.2 ? 1 : 0; lay(o, w, Math.max(inside((l1 - 0.035) * 0.35), inside((l2 - 0.035) * 0.35)) * dash); o.h += 0.012 * Math.sin(lo * 60) * Math.sin(la * 60); }; },
  camo: b => { const c = [b.base, b.band, b.mark, '#23281a'].map(hexRgb); return (x, y, z, o) => { lay(o, c[0]); lay(o, c[2], sstep(0.05, 0.075, fbm3(x * 2.3, y * 2.9, z * 2.3))); lay(o, c[1], sstep(0.06, 0.085, fbm3(x * 2.5 + 9, y * 3.1, z * 2.5))); lay(o, c[3], sstep(0.14, 0.165, fbm3(x * 2.7 + 3, y * 3.4 + 8, z * 2.7))); o.h += 0.008 * noise3(x * 60, y * 60, z * 60); }; },
  splat: golfBall(b => { const w = hexRgb(b.base), c = [b.band, b.mark, '#ffc21f', '#4fc84a', '#8a4fe0'].map(hexRgb), p = ballDots(20, 0.3, 9), s = ballDots(160, 0.3, 4); return (x, y, z, o) => { lay(o, w); for (let i = 0; i < p.length; i++) { const q = p[i], a = Math.acos(clamp(q[0] * x + q[1] * y + q[2] * z, -1, 1)); if (a > 0.8) continue; const n = noise3(x * 7 + i * 5, y * 7, z * 7) * 0.13 + noise3(x * 17 + i, y * 17, z * 17) * 0.05; lay(o, c[i % 5], inside(a - 0.25 - q[3] * 0.13 - n)); } const e = nearest(s, x, y, z); if (s[e.i][3] < 0.6) lay(o, c[e.i % 5], inside(e.a - s[e.i][3] * 0.07)); }; }),
  soccer: b => { const w = hexRgb(b.base), k = hexRgb(b.band), s = hexRgb(b.mark), g = 1.618034, V = []; for (const q of [-1, 1]) for (const r of [-g, g]) V.push([0, q, r], [q, r, 0], [r, 0, q]); const P = V.map(v => { const l = Math.hypot(...v); return v.map(c => c / l).concat(1 / 2.3275, 1); }); for (let i = 0; i < 12; i++) for (let j = 0; j < i; j++) for (let m = 0; m < j; m++) { const d = (a, c) => Math.hypot(V[a][0] - V[c][0], V[a][1] - V[c][1], V[a][2] - V[c][2]) < 2.01; if (d(i, j) && d(j, m) && d(i, m)) { const v = [0, 1, 2].map(t => V[i][t] + V[j][t] + V[m][t]), l = Math.hypot(...v); P.push(v.map(c => c / l).concat(1 / 2.2673, 0)); } }
    const c = Math.cos(0.5), n = Math.sin(0.5); return (x, y0, z0, o) => { const y = y0 * c - z0 * n, z = y0 * n + z0 * c; let a = -9, e = -9, f = 0; for (let i = 0; i < 32; i++) { const p = P[i], d = (p[0] * x + p[1] * y + p[2] * z) * p[3]; if (d > a) { e = a; a = d; f = i; } else if (d > e) e = d; } const t = (a - e) * 2.6; lay(o, P[f][4] ? k : w); lay(o, P[f][4] ? INK : s, inside(t - 0.02)); o.h += 0.05 * sstep(0, 0.12, t); }; },
  basket: b => { const w = hexRgb(b.base), k = hexRgb(b.band), l = hexRgb(b.mark), d = ballDots(900); return (x0, y0, z0, o) => { const c = 0.92, s = 0.39, x = x0 * c + y0 * s, y = y0 * c - x0 * s, z = z0; lay(o, w); lay(o, l, 0.35 + 0.35 * noise3(x * 3, y * 3, z * 3)); const e = Math.min(Math.abs(Math.asin(clamp(y, -1, 1))), Math.abs(Math.asin(clamp(x, -1, 1))), Math.abs(Math.acos(Math.min(1, Math.abs(x))) - 0.82)), q = inside(e - 0.034); if (q < 1) o.h += 0.016 * inside(nearest(d, x, y, z).a - 0.024, 0.02); lay(o, k, q); o.h -= 0.05 * inside(e - 0.03, 0.03); }; },
  tennis: b => { const w = hexRgb(b.base), k = hexRgb(b.band), d = hexRgb(b.mark); return (x, y, z, o) => { const f = noise3(x * 70, y * 70, z * 70), g = fbm3(x * 26, y * 26, z * 26, 2); lay(o, w); lay(o, d, clamp(0.35 + f * 0.4 + g * 0.5, 0, 1) * 0.55); o.h += f * 0.02 + g * 0.012; const s = Math.abs(seamOf(z, y, x)); lay(o, k, inside(s - 0.07)); o.h -= 0.045 * inside(s - 0.075, 0.03); }; },
  baseball: b => {
    const w = hexRgb(b.base), r = hexRgb(b.band), l = hexRgb(b.mark), gut = hexRgb('#b8ab8a'), N = 360, at = new Float32Array(N + 1), P = i => { const f = i / N * Math.PI * 2, c = Math.cos(f), s = Math.sin(f), k = 1.88 * s * c, q = k ? Math.sqrt((Math.sqrt(1 + 4 * k * k) - 1) / (2 * k * k)) : 1; return [k * q * q, s * q, c * q]; };
    for (let i = 1; i <= N; i++) { const a = P(i - 1), c = P(i); at[i] = at[i - 1] + Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]); }
    const M = Math.round(at[N] / 0.128);
    return (x, y, z, o) => {
      lay(o, w); lay(o, l, 0.3 + 0.4 * fbm3(x * 5, y * 5, z * 5, 3)); o.h += noise3(x * 34, y * 34, z * 34) * 0.004;
      const a = Math.abs(seamOf(z, y, x)); if (a > 0.3) return; const f = (Math.atan2(y, z) / Math.PI / 2 + 1) % 1 * N, i = Math.min(N - 1, Math.floor(f)), u = (at[i] + (at[i + 1] - at[i]) * (f - i)) / at[N] * M, v = ((u - a * 3.4) % 1 + 1) % 1;
      lay(o, gut, inside(a - 0.011)); o.h -= 0.03 * inside(a - 0.014, 0.02); const t = Math.max(Math.abs(v - 0.5) * 0.128 - 0.019, Math.abs(a - 0.088) - 0.07); lay(o, r, inside(t)); o.h += 0.03 * inside(t, 0.018);
    };
  },
  beach: b => { const c = [b.band, b.base, '#ffc83d', b.base, b.mark, b.base].map(hexRgb), s = hexRgb('#e8ecef'); return (x0, y0, z0, o) => { const q = 0.55, cc = Math.cos(q), n = Math.sin(q), y = y0 * cc + z0 * n * 0.9 + x0 * 0.12, z = z0 * cc - y0 * n, a = (Math.atan2(x0, z) / Math.PI * 3 + 6.5) % 6, i = Math.floor(a), f = a - i, r = Math.hypot(x0, z), d = Math.min(f, 1 - f) * r; lay(o, c[i]); lay(o, s, inside(d - 0.012)); o.h -= 0.03 * inside(d - 0.012, 0.03); const p = Math.acos(clamp(Math.abs(y), 0, 1)); lay(o, SNOW, inside(p - 0.24)); lay(o, s, inside(Math.abs(p - 0.24) - 0.012)); }; },
  volley: b => { const c = [b.base, b.band, b.mark].map(hexRgb); return (x, y, z, o) => { const X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z); let u, v, m; if (X > Y && X > Z) { m = X; u = y; v = z; } else if (Y > Z) { m = Y; u = z; v = x; } else { m = Z; u = x; v = y; } const e = Math.PI / 4, U = Math.atan(u / m) / e, V = Math.atan(v / m) / e, t = (U + 1) * 1.5, i = Math.min(2, Math.floor(t)), f = t - i, d = Math.min(Math.min(f, 1 - f) * 0.52, (1 - Math.abs(V)) * 0.78); lay(o, i === 1 ? c[2] : i === 0 ? c[0] : c[1]); lay(o, INK, inside(d - 0.014) * 0.75); o.h += 0.05 * sstep(0, 0.12, d); }; },
  eight: b => { const k = hexRgb(b.base), w = hexRgb(b.band); return (x, y, z, o) => { lay(o, k); const p = onFront(x, y, z, 0.3); lay(o, w, inside(p.a - 0.56)); const d = Math.min(Math.abs(oval(p.x, p.y, 0, 0.128, 0.105, 0.1)) - 0.04, Math.abs(oval(p.x, p.y, 0, -0.12, 0.135, 0.125)) - 0.044); lay(o, k, inside(d)); }; },
  marble: b => {
    const w = hexRgb(b.base), c = [b.band, b.mark, '#ffe14a'].map(hexRgb), deep = hexRgb('#0f5a6a'), lt = hexRgb('#c8f4f0'), bub = ballDots(60, 0.4, 7);
    return (x, y, z, o) => {
      const s = 0.42, X = x * Math.cos(s) + y * Math.sin(s), Y = y * Math.cos(s) - x * Math.sin(s), n = fbm3(x * 1.3, y * 1.3, z * 1.3, 3); lay(o, w); lay(o, deep, sstep(0.75, 0, Math.abs(Y) + n * 0.3) * 0.85); lay(o, lt, sstep(0.55, 1, Math.abs(Y)) * 0.75);
      const a = Math.atan2(X, z) + Y * 1.9 + n * 0.5, r = Math.sqrt(Math.max(0, 1 - Y * Y)), P = Math.PI * 2; for (let i = 0; i < 3; i++) { const q = Math.abs(((a + i * P / 3) % P + P * 1.5) % P - Math.PI), wd = 0.62 * r ** 1.5; lay(o, c[i], sstep(wd, wd * 0.55, q)); lay(o, SNOW, sstep(0.05, 0, Math.abs(q - wd * 0.72)) * 0.75 * sstep(0.25, 0.6, r)); lay(o, deep, sstep(0.1, 0, q) * 0.35 * r); }
      const e = nearest(bub, x, y, z), R = bub[e.i][3] * 0.028; lay(o, SNOW, inside(Math.abs(e.a - R) - 0.006) * 0.55);
    };
  },
  bowling: b => { const w = hexRgb(b.base), l = hexRgb(b.band), k = hexRgb(b.mark); return (x, y, z, o) => { const n = fbm3(x * 1.8 + 4, y * 1.8, z * 1.8, 5), v = Math.abs(Math.sin((x * 1.4 + y * 2 + n * 4.4) * 2.2)); lay(o, k); lay(o, w, sstep(0.1, 0.9, v)); lay(o, l, sstep(0.9, 1, v) * 0.9); lay(o, hexRgb('#ff5fc8'), sstep(0.28, 0.4, n) * 0.55); const p = onFront(x, y, z, 0.42), d = Math.min(oval(p.x, p.y, -0.12, 0.1, 0.095), oval(p.x, p.y, 0.12, 0.1, 0.095), oval(p.x, p.y, 0.0, -0.17, 0.115)); lay(o, SNOW, inside(d - 0.022) * 0.35); lay(o, [6, 7, 16], inside(d)); o.h -= 0.12 * inside(d, 0.03); }; },

  melon: b => { const g = hexRgb(b.base), d = hexRgb(b.band), r = hexRgb(b.mark), w = hexRgb('#f4ffd8'), s = ballDots(150, 0.12, 6); return (x, y, z, o) => { const a = Math.atan2(x, z), q = Math.sqrt(1 - y * y), n = fbm3(x * 5, y * 5, z * 5, 3); lay(o, g); lay(o, hexRgb('#9fe07a'), 0.35 + n * 0.6); const st = Math.abs((((a + n * 0.28) / Math.PI * 6) % 1 + 1) % 1 - 0.5) * 0.52 * q; lay(o, d, inside(st - 0.075 - n * 0.09, 0.03)); const c = (Math.abs(a - 0.25) - 0.62) * q, t = Math.max(c, Math.abs(Math.asin(y)) - 1.28); lay(o, d, inside(t - 0.07)); lay(o, w, inside(t - 0.045)); lay(o, r, inside(t, 0.05)); o.h -= 0.05 * inside(t - 0.045, 0.03); if (t < -0.12) { const e = nearest(s, x, y, z), m = s[e.i]; lay(o, INK, inside(oval(Math.acos(clamp(m[0] * x + m[1] * y + m[2] * z, -1, 1)), 0, 0, 0, 0.042))); } }; },
  orange: b => { const w = hexRgb(b.base), l = hexRgb(b.band), g = hexRgb(b.mark), d = ballDots(700, 0.03); return (x, y, z, o) => { lay(o, w); lay(o, l, clamp(0.4 + fbm3(x * 2, y * 2, z * 2) * 1.2, 0, 0.8)); lay(o, hexRgb('#e06a0a'), sstep(-0.3, -1, y) * 0.5); o.h -= 0.02 * inside(nearest(d, x, y, z).a - 0.02, 0.025); const p = Math.acos(clamp(y, -1, 1)), a = Math.atan2(x, z); o.h -= 0.1 * sstep(0.3, 0, p); lay(o, g, inside(starAt(Math.sin(a) * p, Math.cos(a) * p, 0.2, 0.1, 5))); lay(o, hexRgb('#6b4a22'), inside(p - 0.055)); const f = onFront(x, y, z, 0.05), s = oval(f.x, f.y, 0.0, -0.02, 0.27, 0.19); lay(o, hexRgb('#1f5fc4'), inside(s)); lay(o, SNOW, inside(Math.abs(s + 0.03) - 0.01)); lay(o, hexRgb('#ffd23e'), inside(starAt(f.x, f.y + 0.02, 0.12, 0.055, 8))); }; },
  cookie: b => { const w = hexRgb(b.base), k = hexRgb(b.band), d = hexRgb(b.mark), p = ballDots(30, 0.28, 8); return (x, y, z, o) => { const n = fbm3(x * 4, y * 4, z * 4), c = Math.abs(fbm3(x * 3 + 20, y * 3, z * 3, 3)); lay(o, w); lay(o, d, clamp(0.45 + n * 1.3, 0, 1)); lay(o, hexRgb('#f0c07a'), sstep(0.12, 0.4, n) * 0.6); lay(o, hexRgb('#7a4a20'), sstep(0.025, 0, c) * 0.7); o.h += n * 0.09 - sstep(0.03, 0, c) * 0.05; for (let i = 0; i < p.length; i++) { const q = p[i], a = Math.acos(clamp(q[0] * x + q[1] * y + q[2] * z, -1, 1)); if (a > 0.3) continue; const t = a - 0.1 - q[3] * 0.09 - noise3(x * 9 + i, y * 9, z * 9) * 0.06; lay(o, k, inside(t)); lay(o, hexRgb('#6b4230'), inside(t + 0.05, 0.03) * 0.5); o.h += 0.055 * inside(t, 0.03); } }; },
  strawberry: b => { const w = hexRgb(b.base), s = hexRgb(b.band), g = hexRgb(b.mark), p = ballDots(130); return (x, y, z, o) => { lay(o, w); lay(o, hexRgb('#ff5a5a'), clamp(0.3 + fbm3(x * 2, y * 2, z * 2), 0, 0.6)); lay(o, hexRgb('#b80f24'), sstep(-0.2, -1, y) * 0.6); const q = nearest(p, x, y, z), m = p[q.i], dy = y - m[1], dx = Math.sqrt(Math.max(0, q.a * q.a - dy * dy)), t = Math.hypot(dx / 0.026, dy / 0.042) - 1; o.h -= 0.05 * sstep(0.11, 0.02, q.a); lay(o, hexRgb('#a80f20'), sstep(0.09, 0.03, q.a) * 0.5); lay(o, s, inside(t * 0.03)); const a = Math.acos(clamp(y, -1, 1)), e = Math.atan2(x, z), l = starAt(Math.sin(e) * a, Math.cos(e) * a, 0.82, 0.32, 7); lay(o, hexRgb('#2a6f28'), inside(l - 0.03)); lay(o, g, inside(l)); lay(o, hexRgb('#8fd06a'), inside(l + 0.02) * sstep(0.96, 1, Math.cos(e * 7)) * 0.7); o.h += 0.05 * inside(l, 0.02); lay(o, hexRgb('#6b8f3a'), inside(a - 0.09)); }; },
  pizza: b => { const w = hexRgb(b.base), r = hexRgb(b.band), g = hexRgb(b.mark), p = ballDots(20, 0.16, 3), t = ballDots(64, 0.3, 12); return (x, y, z, o) => { const n = fbm3(x * 4, y * 4, z * 4); lay(o, w); lay(o, hexRgb('#ffe08a'), clamp(0.35 + n * 1.6, 0, 0.95)); lay(o, hexRgb('#c8641a'), sstep(0.18, 0.4, -n) * 0.8); o.h += n * 0.05; const e = nearest(t, x, y, z), k = t[e.i][3]; if (k < 0.3) { lay(o, g, inside(e.a - 0.075 - noise3(x * 14, y * 14, z * 14) * 0.03)); } else if (k < 0.5) { lay(o, INK, inside(Math.abs(e.a - 0.055) - 0.026)); o.h += 0.03 * inside(Math.abs(e.a - 0.055) - 0.03, 0.02); } const q = nearest(p, x, y, z), d = q.a - 0.25; lay(o, hexRgb('#7a1410'), inside(d)); lay(o, r, inside(d + 0.028)); if (d < 0) { lay(o, hexRgb('#e86a4a'), sstep(0.3, 0.55, noise3(x * 13, y * 13, z * 13)) * 0.75); lay(o, hexRgb('#ff9a6a'), inside(q.a - 0.14, 0.1) * 0.25); } o.h += 0.05 * inside(d, 0.02) - 0.02 * inside(q.a - 0.18, 0.08); }; },
  sushi: b => {
    const w = hexRgb(b.base), k = hexRgb(b.band), s = hexRgb(b.mark), g = ballDots(1100, 0.05, 3), pale = hexRgb('#ffc9ac'), grn = hexRgb('#4f8f2a'), lime = hexRgb('#dcee9a'), egg = hexRgb('#ffd23e');
    return (x, y, z, o) => {
      const p = onFront(x, y, z, 0.3), a = z > 0 || p.a < 1.5 ? p.a : Math.PI - p.a, X = p.x, Y = p.y; lay(o, k); lay(o, hexRgb('#2f5a40'), clamp(noise3(x * 30, y * 8, z * 30), 0, 1) * 0.6); o.h += noise3(x * 34, y * 34, z * 34) * 0.012;
      if (a > 1.02) return; lay(o, w, inside(a - 1)); const e = nearest(g, x, y, z); lay(o, hexRgb('#c9bfa6'), sstep(0.03, 0, e.d) * 0.55); o.h = 0.05 * sstep(0, 0.045, e.d) - 0.02 * inside(-(a - 0.98), 0.02);
      const rim = Math.hypot(X, Y) - 0.6; lay(o, k, inside(Math.abs(rim) - 0.018) * 0); const put = (d, c, h = 0.05) => { if (d > 0.04) return; lay(o, INK, inside(d - 0.014) * 0.35); lay(o, c, inside(d)); o.h = o.h * (1 - inside(d, 0.02)) + h * inside(d, 0.05); };
      const d1 = oval(X, Y, -0.17, 0.02, 0.27, 0.36, 0.15); put(d1, s); lay(o, pale, inside(d1 + 0.01) * sstep(0.45, 0.8, Math.sin((X * 0.5 + Y) * 30 + noise3(X * 5, Y * 5, 1) * 1.6)) * 0.9);
      const d2 = oval(X, Y, 0.25, -0.17, 0.2, 0.22); put(d2, grn); lay(o, lime, inside(d2 + 0.035)); for (let i = 0; i < 6; i++) { const t = i * 1.047; lay(o, hexRgb('#f8f4c0'), inside(oval(X, Y, 0.25 + Math.cos(t) * 0.095, -0.17 + Math.sin(t) * 0.1, 0.034, 0.02, t))); }
      const d3 = Math.max(Math.abs((X - 0.22) * 0.94 + (Y - 0.25) * 0.34) - 0.17, Math.abs((Y - 0.25) * 0.94 - (X - 0.22) * 0.34) - 0.13); put(d3, egg); lay(o, hexRgb('#fff0a0'), inside(Math.abs(d3 + 0.05) - 0.012) * 0.7);
    };
  },
  burger: b => { const w = hexRgb(b.base), m = hexRgb(b.band), g = hexRgb(b.mark), s = ballDots(150, 0.1, 5); return (x, y, z, o) => { const a = Math.atan2(x, z), n = fbm3(x * 5, y * 5, z * 5, 3), L = (lo, hi) => inside(Math.max(lo - y, y - hi)), wv = Math.sin(a * 11) * 0.045 + Math.sin(a * 23) * 0.02; lay(o, w); lay(o, hexRgb('#f0b060'), clamp(0.3 + n, 0, 0.7)); lay(o, hexRgb('#a85a1a'), sstep(0.7, 1, y) * 0.35); if (y > 0.3) { const e = nearest(s, x, y, z); if (y > 0.42) { const t = oval(e.a, 0, 0, 0, 0.046); lay(o, hexRgb('#fff0c8'), inside(t)); o.h += 0.03 * inside(t, 0.03); } } lay(o, hexRgb('#e8302a'), L(0.02, 0.2)); lay(o, hexRgb('#ff7a5a'), L(0.05, 0.17) * 0.4); lay(o, g, L(0.13 + wv, 0.3)); lay(o, hexRgb('#a8e06a'), L(0.17 + wv, 0.24 + wv) * 0.7); lay(o, m, L(-0.36, 0.03)); lay(o, hexRgb('#3a1c0e'), L(-0.36, 0.03) * sstep(0, 0.35, n + 0.05)); const tri = Math.abs(((a / Math.PI * 3.5) % 1 + 1) % 1 - 0.5) * 2; lay(o, hexRgb('#ffc21f'), L(-0.24 * (1 - tri) + 0.02 - 0.03, 0.05)); lay(o, hexRgb('#fbe6c0'), L(-0.43, -0.36)); o.h += (y < -0.36 || y > 0.27 ? 0 : -0.03) + (y < 0.02 && y > -0.36 ? n * 0.06 + 0.02 : 0) + (y > 0.13 + wv && y < 0.3 ? 0.05 : 0); }; },
  jawbreaker: b => { const c = ['#ff5fa8', '#ffd23e', '#3fc4f0', '#ffffff', '#6fd84a', '#ff7a2f', '#a06bff', '#ffffff'].map(hexRgb), w = hexRgb(b.base), s = ballDots(420, 0.12, 2); return (x, y, z, o) => { lay(o, w); const e = nearest(s, x, y, z); lay(o, c[e.i % 7], inside(e.a - 0.05 - s[e.i][3] * 0.025) * 0.9); const p = onFront(x, y, z, 0.24), r = p.a - 0.72 - noise3(p.x * 5, p.y * 5, 2) * 0.05; if (r < 0.04) { lay(o, hexRgb('#d8dce4'), inside(r - 0.02)); const t = Math.max(0, p.a / 0.72 * 7.4), i = Math.min(7, Math.floor(t)), f = t - i; lay(o, c[(i + 1) % 8], inside(r)); lay(o, c[(i + 2) % 8], inside(r) * sstep(0.9, 1, f)); o.h -= 0.09 * inside(r, 0.02) * (0.5 + 0.5 * p.a / 0.72); } }; },
  donut: b => { const d = hexRgb(b.base), i = hexRgb(b.band), s = ballDots(150, 0.16, 7), c = ['#ffffff', '#ffd23e', '#3fc4f0', '#7fdc4a', '#ff4a4a', '#8a5fe8'].map(hexRgb); return (x, y0, z0, o) => { const cc = Math.cos(0.42), n = Math.sin(0.42), y = y0 * cc + z0 * n, z = z0 * cc - y0 * n, a = Math.atan2(x, z), p = Math.acos(clamp(y, -1, 1)), f = fbm3(x * 5, y * 5, z * 5, 3); lay(o, d); lay(o, hexRgb('#f4c98a'), inside(Math.abs(p - 1.72) - 0.1, 0.08) * 0.8); lay(o, hexRgb('#a8642a'), clamp(f * 0.9, 0, 0.6)); o.h += f * 0.02; const edge = 1.34 + Math.sin(a * 5) * 0.1 + Math.sin(a * 9 + 1) * 0.06, t = Math.max(p - edge, 0.3 - p); lay(o, hexRgb('#d85a98'), inside(t - 0.03) * 0.7); lay(o, i, inside(t)); o.h += 0.06 * inside(t, 0.05); lay(o, hexRgb('#8a4a1c'), inside(p - 0.29)); lay(o, hexRgb('#4a240c'), inside(p - 0.2, 0.08)); o.h -= 0.22 * sstep(0.34, 0.1, p); if (t < -0.05) { const e = nearest(s, x, y, z), m = s[e.i]; if (m[3] < 0.86) { const u = m[3] * 40, vx = x - m[0], vy = z - m[2], k = Math.abs(vx * Math.cos(u) + vy * Math.sin(u)), l = Math.sqrt(Math.max(0, e.a * e.a - k * k)); const q = Math.max(k - 0.05, l - 0.018); lay(o, c[e.i % 6], inside(q)); o.h += 0.045 * inside(q, 0.015); } } }; },

  snow: b => { const w = hexRgb(b.base), l = hexRgb(b.band), d = hexRgb(b.mark), p = ballDots(12, 0.12, 4); return (x, y, z, o) => { const n = fbm3(x * 5, y * 5, z * 5); lay(o, w); lay(o, l, clamp(0.15 - n * 1.1, 0, 0.6)); o.h += n * 0.05 + noise3(x * 50, y * 50, z * 50) * 0.01; const e = nearest(p, x, y, z), m = p[e.i]; if (e.a < 0.48) { const ux = [m[2], 0, -m[0]], q = Math.hypot(ux[0], ux[2]) || 1, X = (x * ux[0] + z * ux[2]) / q, Y = y - m[1] * (x * m[0] + y * m[1] + z * m[2]), R = 0.3 + m[3] * 0.14, A = Math.atan2(X, Y), s = Math.PI / 3, k = Math.abs(((A % s) + s * 1.5) % s - s / 2), u = e.a * Math.cos(k), v = e.a * Math.sin(k); let t = Math.max(v - 0.019, u - R); for (const g of [0.42, 0.7]) t = Math.min(t, stroke(u, v, R * g, 0, R * g + 0.075, 0.07, 0.015)); lay(o, d, inside(t)); o.h -= 0.045 * inside(t, 0.02); } }; },
  wool: b => { const w = hexRgb(b.base), l = hexRgb(b.band), d = hexRgb(b.mark), p = ballDots(16, 0.2, 10), ax = ballDots(16, 0.6, 20); return (x, y, z, o) => { const e = nearest(p, x, y, z), a = ax[(e.i * 7) % 16], t = (a[0] * x + a[1] * y + a[2] * z) * 14, f = Math.abs(((t % 1) + 1) % 1 - 0.5) * 2, tw = Math.sin((Math.atan2(x * a[1] - y * a[0], z) * 30) + t * 3); lay(o, w); lay(o, d, sstep(0.4, 1, f)); lay(o, hexRgb('#7a1c1c'), sstep(0.8, 1, f) * 0.7 + sstep(0.06, 0, e.d) * 0.4); lay(o, l, sstep(0.45, 0, f) * (0.6 + 0.4 * tw)); o.h += 0.09 * Math.sqrt(Math.max(0, 1 - f * f)) + tw * 0.008 + noise3(x * 70, y * 70, z * 70) * 0.01; o.h -= 0.05 * sstep(0.05, 0, e.d); }; },
  timber: b => { const w = hexRgb(b.base), d = hexRgb(b.band), l = hexRgb(b.mark); return (x, y, z, o) => { const c = Math.cos(0.35), s = Math.sin(0.35), Y = y * c - z * s, Z = y * s + z * c, r = Math.hypot(x * 1.05, Y) + fbm3(x * 1.5, Y * 1.5, Z * 0.6, 3) * 0.16, g = r * 13, f = ((g % 1) + 1) % 1; lay(o, w); lay(o, l, sstep(0.0, 0.5, f) * 0.6); lay(o, d, sstep(0.72, 0.98, f) * 0.85); lay(o, d, clamp(noise3(x * 40, Y * 40, Z * 5), 0, 1) * 0.35); const k = onFront(x, y, z, 0.35), a = Math.atan2(k.x, k.y); if (Z > 0) lay(o, d, inside(Math.abs(Math.sin(a * 1.5 + 0.4)) * k.a - 0.012 * (1 - k.a), 0.008) * sstep(0.55, 0.1, k.a)); o.h -= sstep(0.8, 0.98, f) * 0.012; }; },
  lava: b => { const w = hexRgb(b.base), h = hexRgb(b.band), y2 = hexRgb(b.mark), p = ballDots(34, 0.32, 6); return (x, y, z, o) => { const q = 0.09, e = nearest(p, x + fbm3(x * 4, y * 4, z * 4, 3) * q * 2, y + fbm3(x * 4 + 9, y * 4, z * 4, 3) * q * 2, z), n = fbm3(x * 7, y * 7, z * 7), d = e.d; lay(o, w); lay(o, hexRgb('#4a3a36'), clamp(n * 1.2 + 0.2, 0, 0.7)); const g = sstep(0.12, 0.02, d); lay(o, h, g); lay(o, y2, sstep(0.05, 0.005, d)); o.e = g; o.h += n * 0.05 + sstep(0.02, 0.14, d) * 0.1; }; },
  moon: b => { const w = hexRgb(b.base), d = hexRgb(b.band), l = hexRgb(b.mark), p = ballDots(70, 0.4, 14); return (x, y, z, o) => { const n = fbm3(x * 3, y * 3, z * 3, 5), m = fbm3(x * 1.3 + 5, y * 1.3, z * 1.3, 3); lay(o, w); lay(o, d, sstep(0.0, 0.25, m) * 0.75); lay(o, l, clamp(n, 0, 0.5)); o.h += n * 0.05; for (let i = 0; i < p.length; i++) { const q = p[i], a = Math.acos(clamp(q[0] * x + q[1] * y + q[2] * z, -1, 1)), R = 0.035 + q[3] ** 3 * 0.26; if (a > R * 1.8) continue; const t = a / R; lay(o, d, sstep(1, 0.75, t) * 0.7); lay(o, l, inside(Math.abs(t - 1.04) - 0.1, 0.12) * 0.7); o.h += R * (t < 1 ? (t * t - 1) * 0.42 + 0.16 * sstep(0.7, 1, t) : 0.16 * sstep(1.7, 1, t)); } }; },
  planet: b => { const c = [b.base, '#fff0d8', b.band, '#d89a5a', '#f8dcb0', '#a8552f', '#ffe8c4', b.band].map(hexRgb), r = hexRgb(b.mark); return (x, y0, z, o) => { const y = y0 * 0.97 + x * 0.24, n = fbm3(x * 3, y * 9, z * 3, 5), t = (Math.asin(clamp(y, -1, 1)) / Math.PI + 0.5) * 11 + n * 0.9, i = Math.floor(t), f = t - i; lay(o, c[i & 7]); lay(o, c[i + 1 & 7], sstep(0.6, 1, f)); lay(o, SNOW, sstep(0.25, 0.5, fbm3(x * 6, y * 22, z * 6, 3)) * 0.35); const p = onFront(x, y, z, -0.28), s = oval(p.x, p.y, 0.12, 0, 0.3, 0.17); lay(o, c[4], inside(s - 0.06, 0.04)); lay(o, r, inside(s, 0.03)); lay(o, hexRgb('#e8785a'), inside(Math.abs(Math.sin(s * 40 + n * 3)) * 0.05 - 0.018) * inside(s + 0.02)); }; },
  earth: b => { const w = hexRgb(b.base), g = hexRgb(b.band), c = hexRgb(b.mark); return (x, y, z, o) => { const n = fbm3(x * 1.5 + 2.4, y * 1.5 + 6, z * 1.5 + 1.3, 6), d = n - 0.03; lay(o, hexRgb('#123f8a')); lay(o, w, sstep(-0.22, -0.01, d)); lay(o, hexRgb('#4fb8e0'), sstep(-0.05, -0.005, d) * 0.8); const L = sstep(-0.004, 0.006, d); lay(o, g, L); lay(o, hexRgb('#c4a862'), L * sstep(0.42, 0.12, Math.abs(y - 0.18) + fbm3(x * 4, y * 4, z * 4) * 0.5)); lay(o, hexRgb('#2f6f34'), L * sstep(0.12, 0.3, d) * 0.7); o.h += L * (0.02 + Math.max(0, d) * 0.14); lay(o, c, sstep(0.8, 0.88, Math.abs(y) + n * 0.12)); const k = fbm3(x * 2.6 + 11, y * 5 + 3, z * 2.6, 5); lay(o, c, sstep(0.1, 0.32, k) * 0.9); }; },
  mars: b => { const w = hexRgb(b.base), d = hexRgb(b.band), l = hexRgb(b.mark), p = ballDots(40, 0.4, 33); return (x, y, z, o) => { const n = fbm3(x * 2.2, y * 2.2, z * 2.2, 6); lay(o, w); lay(o, d, sstep(0.02, 0.3, n)); lay(o, hexRgb('#e89a62'), sstep(0.0, -0.3, n) * 0.8); o.h += n * 0.08; const c = Math.abs(y + 0.04 + fbm3(x * 3, y * 3, z * 3 + 7, 4) * 0.22), k = sstep(0.05, 0.0, c) * sstep(0.1, 0.4, z); lay(o, hexRgb('#4a1a10'), k * 0.85); o.h -= k * 0.09; for (let i = 0; i < 40; i++) { const q = p[i], a = Math.acos(clamp(q[0] * x + q[1] * y + q[2] * z, -1, 1)), R = 0.03 + q[3] ** 3 * 0.15; if (a < R * 1.6) { const t = a / R; o.h += R * (t < 1 ? (t * t - 1) * 0.4 : 0.1 * sstep(1.6, 1, t)); lay(o, d, sstep(1, 0.7, t) * 0.4); } } lay(o, l, sstep(0.84, 0.88, y + n * 0.2)); lay(o, l, sstep(0.93, 0.96, -y + n * 0.1)); }; },
  galaxy: b => { const w = hexRgb(b.base), v = hexRgb(b.band), s = hexRgb(b.mark), p = ballDots(620, 0.12, 3); return (x, y, z, o) => { lay(o, w); const n = fbm3(x * 2, y * 2, z * 2, 5), q = onFront(x, y, z, 0.24), a = Math.atan2(q.x, q.y * 1.5), r = Math.hypot(q.x, q.y * 1.5), arm = 0.5 + 0.5 * Math.cos(a * 2 - Math.log(r + 0.05) * 4.2 + n * 2), g = arm ** 2.2 * sstep(1.35, 0.15, r) * (0.7 + n); lay(o, v, sstep(-0.05, 0.4, n) * 0.55); lay(o, hexRgb('#2f6fe0'), sstep(0.05, 0.35, fbm3(x * 2 + 5, y * 2, z * 2)) * 0.5); lay(o, hexRgb('#ff7fd0'), clamp(g * 0.95, 0, 0.9)); lay(o, s, sstep(0.3, 0, r) + clamp(g - 0.55, 0, 0.5)); const e = nearest(p, x, y, z), k = p[e.i][3], t = inside(e.a - 0.004 - k ** 6 * 0.022, 0.006); lay(o, SNOW, t); o.e = clamp(0.12 + g * 0.7 + sstep(0.35, 0, r) + t, 0, 1); }; },
  geode: b => { const w = hexRgb(b.base), v = hexRgb(b.band), l = hexRgb(b.mark), c = ballDots(260, 0.2, 5); return (x, y, z, o) => { const n = fbm3(x * 5, y * 5, z * 5, 5); lay(o, w); lay(o, hexRgb('#8f7f78'), clamp(0.3 + n * 1.3, 0, 0.9)); o.h += n * 0.12; const p = onFront(x, y, z, 0.24), r = p.a + noise3(p.x * 4 + 3, p.y * 4, 1) * 0.12; if (r < 1) { const bands = ['#f4e8d8', '#b89a8a', '#fff8ff', '#c8a8e8', '#ffffff', '#8a5fd8'].map(hexRgb), t = (0.92 - r) / 0.07; if (t > 0) { const i = Math.floor(t); if (i < 6) { lay(o, bands[i]); o.h = -0.03 - i * 0.012; } else { const e = nearest(c, x, y, z), m = c[e.i], f = m[3]; lay(o, v); lay(o, l, f * 0.75); lay(o, hexRgb('#4a1fa0'), sstep(0.05, 0, e.d) * 0.6 + sstep(0.35, 0.05, r) * 0.45); o.h = -0.16 + 0.12 * sstep(0.0, 0.1, e.d) + ((x * m[2] - z * m[0]) * (f - 0.5)) * 1.4; o.e = 0.25 + f * 0.6; } } else o.h += 0.03; } }; },

  eye: b => { const w = hexRgb(b.base), i = hexRgb(b.band), k = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); const p = onFront(x, y, z, 0.24), v = Math.abs(fbm3(x * 4, y * 4, z * 4, 5)); lay(o, hexRgb('#e0303a'), sstep(0.022, 0.0, v) * sstep(0.75, 1.5, p.a) * 0.85); lay(o, hexRgb('#ffc8c0'), sstep(1.0, 2.4, p.a) * 0.7); const a = Math.atan2(p.x, p.y), f = noise3(Math.sin(a) * 14, Math.cos(a) * 14, p.a * 4), R = 0.56; lay(o, hexRgb('#0f3a66'), inside(p.a - R - 0.035, 0.03)); lay(o, i, inside(p.a - R)); lay(o, hexRgb('#9fe4ff'), inside(p.a - R) * clamp(0.35 + f * 0.8, 0, 1) * sstep(0.55, 0.26, p.a)); lay(o, hexRgb('#ffd87a'), sstep(0.36, 0.24, p.a + f * 0.05) * 0.8); lay(o, k, inside(p.a - 0.245 - f * 0.008)); lay(o, SNOW, inside(oval(p.x, p.y, 0.15, 0.2, 0.095, 0.085))); lay(o, SNOW, inside(oval(p.x, p.y, -0.17, -0.16, 0.04)) * 0.8); o.h += 0.06 * sstep(R + 0.05, 0.1, p.a); }; },
  tiger: b => { const w = hexRgb(b.base), k = hexRgb(b.band), l = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); lay(o, hexRgb('#ffb85a'), clamp(0.3 + fbm3(x * 9, y * 9, z * 9, 2), 0, 0.5)); o.h += noise3(x * 50, y * 50, z * 50) * 0.01; const p = onFront(x, y, z, 0.2), X = Math.abs(p.x), n = noise3(x * 5, y * 5, z * 5) * 0.05, a = Math.asin(clamp(y, -1, 1)); if (p.a > 0.6) { const s = Math.abs((((a * 4.6 + n * 5) % 1) + 1) % 1 - 0.5) * 0.217, q = sstep(0.62, 0.95, p.a) * (0.55 + 0.45 * Math.sin(Math.atan2(x, z) * 3 + Math.floor(a * 4.6) * 2)); lay(o, k, inside(s - 0.052 * q)); } lay(o, l, inside(oval(X, p.y, 0.15, -0.26, 0.2, 0.16))); lay(o, l, inside(oval(X, p.y, 0.23, 0.2, 0.13, 0.12, 0.4))); lay(o, l, inside(oval(p.x, p.y, 0, -0.42, 0.2, 0.13))); for (const [u, v, q, r] of [[0, 0.52, 0, 0.32], [0.13, 0.5, 0.05, 0.4], [0.5, 0.05, 0.34, 0.02], [0.52, -0.12, 0.36, -0.1]]) lay(o, k, inside(stroke(X, p.y, u, v, q, r, 0.028))); eyeOn(o, X, p.y, 0.21, 0.1, 0.1, { iris: hexRgb('#ffd23e'), look: [0, 0], pupil: 0.42 }); const t = Math.max(Math.abs(p.x) * 0.9 + (-0.1 - p.y) * 0.9 - 0.085, p.y + 0.1); lay(o, hexRgb('#ff7f8a'), inside(t)); lay(o, k, Math.max(inside(stroke(p.x, p.y, 0, -0.18, 0, -0.25, 0.012)), inside(Math.max(Math.abs(oval(X, p.y, 0.085, -0.25, 0.085, 0.07)) - 0.012, p.y + 0.25)))); for (const v of [-0.22, -0.28]) for (const u of [0.18, 0.24]) lay(o, k, inside(oval(X, p.y, u, v, 0.012))); }; },
  panda: b => { const w = hexRgb(b.base), k = hexRgb(b.band), c = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); o.h += noise3(x * 50, y * 50, z * 50) * 0.01; const p = onFront(x, y, z, 0.2), X = Math.abs(p.x); lay(o, k, inside(oval(X, p.y, 0.56, 0.62, 0.23, 0.21))); o.h += 0.06 * inside(oval(X, p.y, 0.56, 0.62, 0.23, 0.21), 0.05); lay(o, k, inside(-(p.a - 1.42), 0.03)); lay(o, k, inside(oval(X, p.y, 0.25, 0.06, 0.155, 0.2, -0.5))); eyeOn(o, X, p.y, 0.22, 0.09, 0.075, { pupil: 0.72 }); lay(o, k, inside(oval(p.x, p.y, 0, -0.13, 0.085, 0.055))); lay(o, SNOW, inside(oval(p.x, p.y, 0.02, -0.112, 0.022, 0.012)) * 0.8); lay(o, k, inside(stroke(p.x, p.y, 0, -0.17, 0, -0.22, 0.013))); lay(o, k, inside(Math.max(Math.abs(oval(X, p.y, 0.07, -0.22, 0.07, 0.065)) - 0.013, p.y + 0.22))); lay(o, c, inside(oval(X, p.y, 0.42, -0.16, 0.085, 0.055), 0.05) * 0.8); }; },
  frog: b => { const w = hexRgb(b.base), l = hexRgb(b.band), k = hexRgb(b.mark), s = ballDots(60, 0.3, 4); return (x, y, z, o) => { lay(o, w); const p = onFront(x, y, z, 0.14), X = Math.abs(p.x), e = nearest(s, x, y, z); if (p.a > 0.7 && y > -0.3) lay(o, hexRgb('#3a9a2a'), inside(e.a - 0.05 - s[e.i][3] * 0.06)); lay(o, l, inside(Math.max(y + 0.42 + Math.cos(Math.atan2(x, z)) * 0.0, -1), 0.03)); const t = oval(X, p.y, 0.33, 0.5, 0.25); lay(o, hexRgb('#4aae2e'), inside(t - 0.04)); lay(o, w, inside(t - 0.02)); o.h += 0.12 * inside(t - 0.02, 0.08); eyeOn(o, X, p.y, 0.33, 0.5, 0.185, { iris: hexRgb('#ffd23e'), pupil: 0.42 }); const m = Math.max(Math.abs(oval(p.x, p.y, 0, 0.16, 0.62, 0.42)) - 0.02, p.y + 0.06); lay(o, k, inside(m)); lay(o, k, inside(oval(X, p.y, 0.07, 0.06, 0.018, 0.026))); lay(o, hexRgb('#ff8fa0'), inside(oval(X, p.y, 0.58, 0.04, 0.09, 0.055), 0.04) * 0.75); const g = oval(p.x, p.y, 0.1, -0.34, 0.09, 0.12); lay(o, hexRgb('#ff5f70'), inside(Math.max(g, p.y + 0.265))); }; },
  penguin: b => { const w = hexRgb(b.base), l = hexRgb(b.band), a = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); const p = onFront(x, y, z, 0.12), X = Math.abs(p.x), d = Math.min(oval(X, p.y, 0.2, 0.2, 0.3, 0.32), oval(p.x, p.y, 0, -0.32, 0.62, 0.62)); lay(o, l, inside(d)); eyeOn(o, X, p.y, 0.21, 0.2, 0.09, { pupil: 0.8 }); const k = Math.max(X * 0.8 + Math.abs(p.y - 0.02) * 1.25 - 0.115, -1); lay(o, hexRgb('#c86a08'), inside(k - 0.014)); lay(o, a, inside(k)); lay(o, hexRgb('#c86a08'), inside(Math.max(Math.abs(p.y - 0.02 + X * X * 1.2) - 0.009, k))); o.h += 0.09 * inside(k, 0.05); lay(o, hexRgb('#ff9ab0'), inside(oval(X, p.y, 0.38, 0.03, 0.075, 0.048), 0.04) * 0.8); lay(o, hexRgb('#e0303a'), inside(Math.abs(p.y + 0.36 + p.x * p.x * 0.25) - 0.075) * (z > -0.9 ? 1 : 0)); lay(o, SNOW, inside(Math.abs(p.y + 0.36 + p.x * p.x * 0.25) - 0.075) * (Math.sin(p.x * 26) > 0.35 ? 0.9 : 0)); }; },
  pumpkin: b => { const w = hexRgb(b.base), d = hexRgb(b.band), g = hexRgb(b.mark); return (x, y, z, o) => { const a = Math.atan2(x, z), q = Math.sqrt(1 - y * y), r = Math.abs(Math.cos(a * 5)); lay(o, w); lay(o, d, sstep(0.45, 0, r) * 0.85 * q); lay(o, hexRgb('#ff9a4a'), sstep(0.8, 1, r) * 0.35); o.h += 0.12 * r * q + noise3(x * 8, y * 8, z * 8) * 0.01; const t = Math.acos(clamp(y, -1, 1)), s = starAt(Math.sin(a) * t, Math.cos(a) * t, 0.36, 0.2, 5); lay(o, hexRgb('#3f7a2a'), inside(s)); lay(o, hexRgb('#6b8f3a'), inside(t - 0.1)); o.h += 0.08 * inside(s, 0.03); const p = onFront(x, y, z, 0.12), X = Math.abs(p.x), tri = Math.max((p.y - 0.06) * -1, (X - 0.24) * 0.86 + (p.y - 0.06) * 0.55 - 0.115, -(X - 0.24) * 0.86 + (p.y - 0.06) * 0.55 - 0.13), nose = Math.max(-(p.y + 0.09), X * 0.86 + (p.y + 0.09) * 0.55 - 0.045); const c = p.x * p.x * 0.75, up = -0.19 + c, lo = -0.42 + c * 1.45, tooth = (Math.abs(X - 0.11) < 0.04 ? 0.075 : 0), tl = (X < 0.045 ? 0.07 : 0); const m = Math.max(p.y - up + tooth, lo + tl - p.y, X - 0.46), f = Math.min(tri, nose, m); lay(o, hexRgb('#8a3208'), inside(f - 0.028)); lay(o, g, inside(f)); lay(o, hexRgb('#ff8a1f'), inside(f) * sstep(-0.05, 0, f) * 0.7); o.e = inside(f); o.h -= 0.09 * inside(f, 0.02); }; },
  zombie: b => { const w = hexRgb(b.base), d = hexRgb(b.band), r = hexRgb(b.mark); return (x, y, z, o) => { const n = fbm3(x * 3, y * 3, z * 3); lay(o, w); lay(o, d, sstep(0.05, 0.3, n) * 0.6); o.h += n * 0.04; const p = onFront(x, y, z, 0.2), h = p.y - 0.52 - Math.abs(Math.sin(p.x * 11)) * 0.1; if (p.a < 1.7) lay(o, hexRgb('#2a2a3a'), inside(-h) * sstep(-0.2, 0.2, y)); else lay(o, hexRgb('#2a2a3a'), sstep(0.18, 0.24, y)); lay(o, hexRgb('#5a3a6a'), inside(oval(p.x, p.y, -0.23, 0.12, 0.2, 0.19)) * 0.6); lay(o, hexRgb('#5a3a6a'), inside(oval(p.x, p.y, 0.24, 0.1, 0.16, 0.15)) * 0.6); eyeOn(o, p.x, p.y, -0.23, 0.12, 0.15, { iris: r, white: hexRgb('#ffffd0'), look: [0.2, -0.1], pupil: 0.3 }); eyeOn(o, p.x, p.y, 0.24, 0.1, 0.105, { iris: r, white: hexRgb('#ffffd0'), look: [-0.25, 0.2], pupil: 0.3 }); const m = oval(p.x, p.y, 0.02, -0.27, 0.25, 0.1); lay(o, hexRgb('#3a1420'), inside(m)); for (const [u, v] of [[-0.12, 1], [-0.02, -1], [0.1, 1], [0.17, -1]]) lay(o, hexRgb('#f4ecc0'), inside(Math.max(Math.abs(p.x - u) - 0.028, Math.abs(p.y + 0.27 - v * 0.065) - 0.036, m))); for (const [ax, ay, bx, by] of [[0.42, 0.42, 0.62, 0.0], [-0.62, -0.1, -0.42, -0.42]]) { let s = stroke(p.x, p.y, ax, ay, bx, by, 0.011); for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4, cx = ax + (bx - ax) * u, cy = ay + (by - ay) * u, l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l * 0.055, ny = (bx - ax) / l * 0.055; s = Math.min(s, stroke(p.x, p.y, cx - nx, cy - ny, cx + nx, cy + ny, 0.01)); } lay(o, INK, inside(s)); } }; },
  alien: b => { const w = hexRgb(b.base), k = hexRgb(b.band), l = hexRgb(b.mark), s = ballDots(40, 0.3, 8); return (x, y, z, o) => { lay(o, w); lay(o, l, clamp(y * 0.7, 0, 0.7)); const e = nearest(s, x, y, z), p = onFront(x, y, z, 0.2), X = Math.abs(p.x); if (p.a > 0.75) { const t = inside(e.a - 0.05 - s[e.i][3] * 0.08); lay(o, hexRgb('#3fae2a'), t * 0.8); } const d = oval(X, p.y, 0.27, 0.08, 0.17, 0.27, -0.5); lay(o, k, inside(d)); lay(o, hexRgb('#5a3f8a'), inside(oval(X, p.y, 0.31, -0.04, 0.08, 0.11, -0.5), 0.06) * 0.7); lay(o, SNOW, inside(oval(p.x, p.y, -0.22, 0.2, 0.045, 0.06, 0.5))); lay(o, SNOW, inside(oval(p.x, p.y, 0.33, 0.21, 0.045, 0.06, -0.5))); o.h += 0.04 * inside(d, 0.05); lay(o, k, inside(Math.max(Math.abs(oval(p.x, p.y, 0, -0.25, 0.12, 0.08)) - 0.013, p.y + 0.265))); lay(o, k, inside(oval(X, p.y, 0.028, -0.17, 0.01, 0.016))); o.e = 1; }; },
  smile: b => { const w = hexRgb(b.base), k = hexRgb(b.band), c = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); lay(o, hexRgb('#ffe98a'), clamp(0.2 + y * 0.6, 0, 0.6)); lay(o, hexRgb('#ff9a1f'), sstep(-0.3, -1, y) * 0.6); const p = onFront(x, y, z, 0.22), X = Math.abs(p.x); eyeOn(o, X, p.y, 0.2, 0.17, 0.1, { ry: 0.135, pupil: 0.68 }); const m = Math.max(oval(p.x, p.y, 0, -0.06, 0.4, 0.36), p.y + 0.07); lay(o, k, inside(m - 0.012)); lay(o, hexRgb('#6b1420'), inside(m + 0.012)); lay(o, SNOW, inside(Math.max(m + 0.014, -(p.y + 0.145)))); lay(o, hexRgb('#ff5a6a'), inside(Math.max(oval(p.x, p.y, 0, -0.42, 0.22, 0.14), m + 0.014))); lay(o, c, inside(oval(X, p.y, 0.46, 0.0, 0.1, 0.065), 0.05) * 0.8); o.e = 1; o.h += 0.03 * inside(-m, 0.03); }; },

  rainbow: b => { const c = ['#ff4a4a', '#ff8f2a', '#ffd82e', '#4fc84a', '#3fa0f0', '#8a5fe8'].map(hexRgb), s = hexRgb('#8fd8ff'); return (x, y, z, o) => { lay(o, hexRgb('#c8f0ff')); lay(o, s, clamp(0.4 + y * 0.8, 0, 1)); const p = onFront(x, y, z, 0.12), r = Math.hypot(p.x, p.y + 0.36), t = (0.94 - r) / 0.095; if (t > 0 && t < 6 && p.y > -0.4) { const i = Math.floor(t); lay(o, c[i], inside(Math.max(-t, t - 6) * 0.095)); } const R = [[0.64, -0.38, 0.17], [0.47, -0.42, 0.14], [0.8, -0.44, 0.14], [0.62, -0.26, 0.12]]; let d = 9; for (const [u, v, q] of R) d = Math.min(d, oval(Math.abs(p.x), p.y, u, v, q)); lay(o, SNOW, inside(d)); lay(o, hexRgb('#d4e8f4'), inside(d) * sstep(-0.35, -0.52, p.y) * 0.8); o.h += 0.06 * inside(d, 0.05); const k = fbm3(x * 2.4 + 6, y * 5, z * 2.4); if (z < 0.1) { lay(o, SNOW, sstep(0.1, 0.18, k)); } lay(o, hexRgb('#ffe27a'), inside(starAt(p.x, p.y + 0.3, 0.19, 0.08))); }; },
  patchwork: b => { const c = [b.base, b.band, b.mark, '#ffb81f', '#2f8f5a', '#f0709a', '#23386f', '#f07a2a'].map(hexRgb), p = ballDots(24, 0.22, 13); return (x, y, z, o) => { const e = nearest(p, x, y, z), i = e.i, m = p[i], ux = [m[2], 0, -m[0]], q = Math.hypot(ux[0], ux[2]) || 1, u = (x * ux[0] + z * ux[2]) / q, v = (y - m[1]) / Math.max(0.3, Math.sqrt(1 - m[1] * m[1])), A = c[i * 5 % 8], B = c[(i * 5 + 3) % 8]; lay(o, A); const k = i % 4; if (k === 0) { const a = ((u * 9 % 1) + 1) % 1 - 0.5, d = ((v * 9 % 1) + 1) % 1 - 0.5; lay(o, B, inside((Math.hypot(a, d) - 0.27) / 9)); } else if (k === 1) lay(o, B, inside((Math.abs(((u + v) * 7 % 1 + 1) % 1 - 0.5) - 0.24) / 9)); else if (k === 2) { lay(o, B, inside((Math.abs((u * 7 % 1 + 1) % 1 - 0.5) - 0.2) / 7) * 0.6); lay(o, B, inside((Math.abs((v * 7 % 1 + 1) % 1 - 0.5) - 0.2) / 7) * 0.6); } const s = Math.abs(e.d - 0.075) - 0.01; lay(o, hexRgb('#4a2f1f'), inside(e.d - 0.012) * 0.8); lay(o, SNOW, inside(s) * (Math.sin((u * 1.3 - v) * 58) > -0.1 ? 1 : 0)); o.h += 0.07 * sstep(0, 0.1, e.d) - 0.03 * inside(s, 0.015) + noise3(x * 55, y * 55, z * 55) * 0.008; }; },
  gold: b => { const w = hexRgb(b.base), l = hexRgb(b.band), d = hexRgb(b.mark), p = ballDots(150, 0.1, 6); return (x, y, z, o) => { lay(o, w); const q = onFront(x, y, z, 0.24), s = starAt(q.x, q.y, 0.3, 0.13), r = Math.abs(q.a - 0.44) - 0.028, a = Math.abs(Math.asin(clamp(y * 0.97 - z * 0.24, -1, 1))); const e = nearest(p, x, y, z); if (q.a > 0.47) { o.h -= 0.05 * (1 - (e.a / 0.17) ** 2); lay(o, d, sstep(0.05, 0, e.d) * 0.5); } lay(o, l, inside(s)); o.h += 0.06 * inside(s, 0.02) + 0.05 * inside(r, 0.02); lay(o, l, inside(r)); if (q.a > 1.2) { o.h += 0.04 * inside(a - 0.05, 0.02); lay(o, l, inside(a - 0.05)); } }; },
  disco: b => { const w = hexRgb(b.base), l = hexRgb(b.band), k = hexRgb(b.mark), c = [w, l, w, k, l, hexRgb('#8fd8ff'), w, hexRgb('#fff0a0')]; return (x, y, z, o) => { const la = Math.asin(y) / Math.PI * 17, i = Math.floor(la), m = (i + 0.5) / 17 * Math.PI, n = Math.max(4, Math.round(Math.cos(m) * 34)), lo = (Math.atan2(x, z) / Math.PI / 2 + 0.5) * n, j = Math.floor(lo), u = lo - j - 0.5, v = la - i - 0.5, r = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 39.34 + j * 11.13) * 24634.63) % 1, t = Math.max(Math.abs(u), Math.abs(v)) - 0.44; lay(o, c[Math.floor(r * 8)]); lay(o, [40, 44, 56], inside(-t * 0.18, 0.006)); o.h += (u * (r - 0.5) + v * (r2 - 0.5)) * 0.16 - 0.05 * inside(-t * 0.18, 0.008); }; },
  neon: b => { const w = hexRgb(b.base), p1 = hexRgb(b.band), c1 = hexRgb(b.mark), p = ballDots(42, 0.02, 1); return (x, y, z, o) => { const e = nearest(p, x, y, z), k = p[e.i]; lay(o, w); const f = e.i % 3 === 0 ? c1 : p1, g = sstep(0.13, 0.02, e.d); lay(o, f, g * 0.75); lay(o, SNOW, sstep(0.03, 0.005, e.d) * 0.8); const r = Math.abs(e.a - 0.09) - 0.012; if (k[3] < 0.5) lay(o, c1, inside(r)); o.e = clamp(g * 0.85 + (k[3] < 0.5 ? inside(r, 0.02) : 0), 0, 1); o.h += 0.05 * sstep(0.0, 0.07, e.d); }; },
  circuit: b => { const w = hexRgb(b.base), g = hexRgb(b.band), l = hexRgb(b.mark), h = (a, c, d) => Math.abs(Math.sin(a * 127.1 + c * 311.7 + d * 74.7) * 43758.5453) % 1; return (x, y, z, o) => { const X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z); let f, m, u, v; if (X > Y && X > Z) { f = x > 0 ? 1 : 2; m = X; u = z; v = y; } else if (Y > Z) { f = y > 0 ? 3 : 4; m = Y; u = x; v = z; } else { f = z > 0 ? 5 : 6; m = Z; u = x; v = y; } const N = 9, a = (Math.atan(u / m) / Math.PI * 4 + 1) / 2 * N, c = (Math.atan(v / m) / Math.PI * 4 + 1) / 2 * N, i = Math.floor(a), j = Math.floor(c), p = a - i - 0.5, q = c - j - 0.5, s = 0.17; lay(o, w); lay(o, hexRgb('#0f4a34'), clamp(noise3(x * 9, y * 9, z * 9), 0, 0.6)); const E = h(i + 1, j, f) < 0.56, W = h(i, j, f) < 0.56, Nn = h(j + 21, i, f + 1 + 0) < 0.5, S = h(j + 20, i, f + 1) < 0.5; let d = 9; if (E) d = Math.min(d, stroke(p, q, 0, 0, 0.5, 0, 0.05)); if (W) d = Math.min(d, stroke(p, q, 0, 0, -0.5, 0, 0.05)); if (Nn) d = Math.min(d, stroke(p, q, 0, 0, 0, 0.5, 0.05)); if (S) d = Math.min(d, stroke(p, q, 0, 0, 0, -0.5, 0.05)); const n = E + W + Nn + S, k = h(i * 3, j * 5, f); lay(o, g, inside(d * s)); o.h += 0.02 * inside(d * s, 0.02); if (n === 1 || k > 0.8) { const r = Math.hypot(p, q); lay(o, g, inside((r - 0.2) * s)); lay(o, k > 0.45 ? l : w, inside((r - 0.105) * s)); if (k > 0.45) o.e = inside((r - 0.13) * s, 0.02); } if (f === 5 && Math.max(Math.abs(a - N / 2), Math.abs(c - N / 2 - 0.4)) < 1.55) { const t = Math.max(Math.abs(a - N / 2), Math.abs(c - N / 2 - 0.4)) - 1.4; lay(o, g, inside(-t * s - 0.0) * 1); lay(o, [20, 22, 26], inside(t * s)); lay(o, l, inside(starAt((a - N / 2) * s, (c - N / 2 - 0.4) * s, 0.15, 0.065))); o.e = Math.max(o.e * inside(-t * s), inside(starAt((a - N / 2) * s, (c - N / 2 - 0.4) * s, 0.15, 0.065), 0.02)); o.h += 0.05 * inside(t * s, 0.02); } }; },
  holo: b => { const p = ballDots(90, 0.1, 21), q = ballDots(90, 1.2, 22), hue = t => [0, 1, 2].map(i => 178 + 77 * Math.cos((t + i / 3) * Math.PI * 2)); return (x, y, z, o) => { const e = nearest(p, x, y, z), m = q[e.i]; lay(o, hue(x * 0.5 + y * 0.7 + z * 0.25 + m[3] * 0.34 + (m[0] * x + m[1] * y + m[2] * z) * 0.35)); lay(o, SNOW, sstep(0.022, 0.004, e.d) * 0.85); o.h += (m[0] * (x - p[e.i][0]) + m[1] * (y - p[e.i][1]) + m[2] * (z - p[e.i][2])) * 0.22; o.e = 0.6; }; },
  kintsugi: b => { const w = hexRgb(b.base), g = hexRgb(b.band), d = hexRgb(b.mark), p = ballDots(13, 0.5, 17), f = ballDots(9, 0.3, 30); return (x, y, z, o) => { lay(o, w); lay(o, d, clamp(0.5 - fbm3(x * 2, y * 2, z * 2) * 1.6, 0, 0.9)); lay(o, hexRgb('#3f7fa0'), sstep(0.2, 0.5, fbm3(x * 3 + 4, y * 3, z * 3)) * 0.5); const t = nearest(f, x, y, z), m = f[t.i], ux = [m[2], 0, -m[0]], q = Math.hypot(ux[0], ux[2]) || 1, a = Math.atan2((x * ux[0] + z * ux[2]) / q, y - m[1] * Math.cos(t.a)), R = 0.17 + 0.085 * Math.abs(Math.cos(a * 2.5)); lay(o, hexRgb('#e8f0f4'), inside(t.a - R) * 0.9); lay(o, hexRgb('#7fb0c8'), inside(t.a - R + 0.05) * 0.5); lay(o, g, inside(t.a - 0.045)); const k = 0.11, e = nearest(p, x + fbm3(x * 5, y * 5, z * 5, 3) * k, y + fbm3(x * 5 + 7, y * 5, z * 5, 3) * k, z + fbm3(x * 5, y * 5 + 7, z * 5, 3) * k), s = e.d - 0.035 - noise3(x * 9, y * 9, z * 9) * 0.016; lay(o, g, inside(s)); lay(o, hexRgb('#fff0b0'), inside(s + 0.024) * 0.7); o.h += 0.05 * inside(s, 0.03); }; },
  sun: b => { const w = hexRgb(b.base), l = hexRgb(b.band), d = hexRgb(b.mark), p = ballDots(170, 0.25, 9); return (x, y, z, o) => { const k = 0.14, X = x + fbm3(x * 4, y * 4, z * 4, 3) * k, Y = y + fbm3(x * 4 + 8, y * 4, z * 4, 3) * k, e = nearest(p, X, Y, z), n = fbm3(x * 2.4, y * 2.4, z * 2.4, 5); lay(o, w); lay(o, l, sstep(0.0, 0.09, e.d) * 0.7); lay(o, d, sstep(0.05, 0.3, n) * 0.85); lay(o, SNOW, sstep(0.12, 0.32, -n) * 0.6); const s = sstep(0.25, 0.36, fbm3(x * 2 + 30, y * 2, z * 2, 4)); lay(o, hexRgb('#8a1f04'), s * 0.9); o.e = clamp(0.75 - n * 0.7 - s * 0.6, 0.12, 1); o.h += n * 0.03; }; },
  chrome: b => { const w = hexRgb(b.base), d = hexRgb(b.band), g = hexRgb(b.mark); return (x, y, z, o) => { lay(o, w); const p = onFront(x, y, z, 0.24), a = Math.abs(Math.asin(clamp(y * 0.97 - z * 0.24, -1, 1))), r = Math.abs(p.a - 0.4) - 0.022; if (p.a > 0.44) { const t = Math.abs(a - 0.09) - 0.012; lay(o, d, inside(t)); o.h -= 0.04 * inside(t, 0.015); } lay(o, g, inside(r)); o.h += 0.04 * inside(r, 0.02); const s = starAt(p.x, p.y, 0.27, 0.115); lay(o, g, inside(s)); o.h -= 0.04 * inside(s, 0.015); }; },
  dragonegg: b => { const w = hexRgb(b.base), l = hexRgb(b.band), d = hexRgb(b.mark); return (x, y, z, o) => { const N = 13, T = (Math.asin(clamp(y, -1, 1)) / Math.PI + 0.5) * N; let best = null; for (let i = Math.floor(T) - 1; i <= Math.floor(T) + 1; i++) { const la = ((i + 0.35) / N - 0.5) * Math.PI, c = Math.max(0.1, Math.cos(la)), n = Math.max(3, Math.round(c * 20)), a = Math.atan2(x, z) / Math.PI / 2 * n + (i & 1) * 0.5, j = Math.round(a), u = (a - j) / n * Math.PI * 2 * c, v = Math.asin(clamp(y, -1, 1)) - la, t = Math.hypot(u / 0.165, (v < 0 ? v / 0.19 : v / 0.24)) - 1; if (t < 0 && (!best || i < best.i)) best = { i, t, u, v, j }; } if (!best) { lay(o, d); return; } const { t, v, j, i } = best, r = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1; lay(o, w); lay(o, l, clamp(0.25 + v * 2.2 + r * 0.22, 0, 1)); lay(o, d, sstep(0.0, -0.3, -t - 0.3) * 0); lay(o, hexRgb('#f0c24a'), inside(Math.abs(t + 0.07) * 0.17 - 0.007)); lay(o, d, sstep(-0.35, -0.02, t) * (v > 0 ? 0 : 0.35)); o.h += 0.09 * (1 + clamp(t, -1, 0) * 0.4) - v * 0.42 + (0.05 - Math.abs(best.u) * 0.3) * 0.25; o.e = sstep(0.1, 0.25, v + r * 0.05) * 0.8; }; },
  diamond: b => { const p = ballDots(74, 0.22, 3), c = ['#ffffff', '#9fd4ff', '#eaf8ff', '#4f9fe8', '#c8ecff', '#7fbcf4', '#ffffff', '#2f78cc'].map(hexRgb); return (x, y, z, o) => { let m = -2, k = -2, i = 0; for (let j = 0; j < p.length; j++) { const d = p[j][0] * x + p[j][1] * y + p[j][2] * z; if (d > m) { k = m; m = d; i = j; } else if (d > k) k = d; } const t = (x - p[i][0]) * 1.6 + (y - p[i][1]) * 2.2; lay(o, c[(i * 11) % 8]); lay(o, SNOW, clamp(0.25 + t * 1.4, 0, 0.75)); lay(o, hexRgb('#ff9ae0'), i % 13 === 4 ? 0.5 : 0); lay(o, hexRgb('#ffe48a'), i % 13 === 9 ? 0.5 : 0); lay(o, hexRgb('#8affd8'), i % 17 === 2 ? 0.5 : 0); lay(o, SNOW, inside((m - k) * 3 - 0.02, 0.01)); o.h += (1 / m - 1) * 1.0; o.e = i * 5 % 4 === 0 ? 0.9 : 0.2; }; },
  phoenix: b => { const w = hexRgb(b.base), h = hexRgb(b.band), l = hexRgb(b.mark); return (x, y, z, o) => { const N = 9, T = (Math.asin(clamp(y, -1, 1)) / Math.PI + 0.5) * N; let best = null; for (let i = Math.floor(T) - 2; i <= Math.floor(T) + 1; i++) { const la = ((i + 0.3) / N - 0.5) * Math.PI, c = Math.max(0.12, Math.cos(la)), n = Math.max(3, Math.round(c * 15)), a = (Math.atan2(x, z) + Math.asin(clamp(y, -1, 1)) * 0.35) / Math.PI / 2 * n + (i & 1) * 0.5, j = Math.round(a), u = (a - j) / n * Math.PI * 2 * c, v = Math.asin(clamp(y, -1, 1)) - la, q = v / 0.52, wd = 0.2 * Math.sqrt(clamp(1 - q, 0, 1)) * (0.55 + 0.45 * clamp(q + 1, 0, 1)), t = v > 0.52 || v < -0.3 ? 1 : Math.abs(u) - wd; if (t < 0 && (!best || i < best.i)) best = { i, t, u, v, j }; } if (!best) { lay(o, w); return; } const { u, v, t } = best, q = clamp((v + 0.2) / 0.7, 0, 1), barb = Math.abs(Math.sin((v * 1.0 + Math.abs(u) * 1.3) * 62)); lay(o, w); lay(o, hexRgb('#e0301a'), sstep(0.05, 0.4, q)); lay(o, h, sstep(0.3, 0.68, q)); lay(o, l, sstep(0.6, 0.98, q)); lay(o, w, barb * 0.22); lay(o, l, inside(Math.abs(u) - 0.008)); lay(o, hexRgb('#4a0808'), sstep(-0.03, 0, t) * 0.55); o.e = sstep(0.35, 1, q) * (0.75 + barb * 0.25); o.h += 0.07 - v * 0.2 - Math.abs(u) * 0.16 + barb * 0.008; }; },
  /* the gold market's: a watch with nothing over the works */
  clockwork: b => {
    const w = hexRgb(b.base), ru = hexRgb(b.mark), M = [b.band, '#d8dee6', '#e09a78', '#c88a24'].map(hexRgb), p = ballDots(30, 0.2, 12).map((q, i) => [q[0], q[1], q[2], q[3], i]), f = [0, Math.sin(0.24), Math.cos(0.24), 0.99, 30], T = Math.PI * 2; p.push(f);
    for (const q of p) { q.R = q[4] === 30 ? 0.52 : 0.2 + q[3] * 0.17; q.n = Math.round(q.R * 62); q.m = q[4] === 30 ? M[0] : M[q[4] % 4]; q.lv = q[4] === 30 ? 0.13 : (q[4] % 3) * 0.045; const l = Math.hypot(q[2], q[0]) || 1; q.u = [q[2] / l, 0, -q[0] / l]; q.v = [q[1] * q.u[2], q[2] * q.u[0] - q[0] * q.u[2], -q[1] * q.u[0]]; } p.sort((a, c) => a.lv - c.lv || a[4] - c[4]);
    return (x, y, z, o) => {
      lay(o, w); lay(o, [58, 62, 72], 0.5 + 0.5 * Math.sin((x + z) * 60)); o.h = -0.08;
      for (const q of p) {
        const d = q[0] * x + q[1] * y + q[2] * z; if (d < 0.8) continue; const a = Math.acos(Math.min(1, d)); if (a > q.R + 0.07) continue;
        const A = Math.atan2(x * q.u[0] + z * q.u[2], x * q.v[0] + y * q.v[1] + z * q.v[2]), s = q.R, tooth = clamp(Math.sin(A * q.n) * 2.2, -1, 1) * 0.022, e = a - s - tooth, k = q[4] === 30 ? 6 : 4, sp = Math.abs(((A / T * k) % 1 + 1) % 1 - 0.5) * T / k * a, cut = Math.max(a - s * 0.74, s * 0.34 - a, 0.034 + s * 0.05 - sp), t = inside(e) * (1 - inside(cut));
        lay(o, INK, inside(e - 0.025, 0.03) * 0.5); lay(o, q.m, t); lay(o, SNOW, t * 0.16 * (0.5 + 0.5 * Math.sin(a * 260))); lay(o, INK, t * inside(Math.abs(a - s * 0.9) - 0.006) * 0.5); o.h = o.h * (1 - t) + (q.lv + 0.02) * t;
        const j = s * 0.19; lay(o, M[(q[4] + 1) % 4], inside(a - j - 0.022)); lay(o, ru, inside(a - j)); o.h += 0.03 * inside(a - j - 0.022, 0.02); const J = inside(a - j); o.e = Math.max(o.e * (1 - t), J); lay(o, SNOW, inside(oval(A > 0 ? a : -a, 0, j * 0.4, 0, j * 0.24)) * 0.5 * J);
      }
    };
  },
  /* the gold market's: royal purple under gold lattice and jewels */
  royal: b => { const w = hexRgb(b.base), g = hexRgb(b.band), r = hexRgb(b.mark); return (x, y, z, o) => { const la = Math.asin(clamp(y, -1, 1)), lo = Math.atan2(x, z), c = Math.cos(la); lay(o, w); lay(o, hexRgb('#8a4fe8'), clamp(0.3 + y * 0.5, 0, 0.6)); const u = lo * 6 / Math.PI, v = la * 6.6 / Math.PI, p = Math.abs((((u + v) % 1) + 1) % 1 - 0.5), q = Math.abs((((u - v) % 1) + 1) % 1 - 0.5), m = (0.5 - Math.max(p, q)) * 0.4 * Math.max(0.3, c) - 0.014, a = Math.abs(la); if (a > 0.3) { lay(o, g, inside(m)); o.h += 0.04 * inside(m, 0.02); const s = Math.hypot(0.5 - p, 0.5 - q); lay(o, hexRgb('#fff0b8'), inside((s - 0.12) * 0.36)); } lay(o, g, inside(a - 0.27)); o.h += 0.05 * inside(a - 0.27, 0.02); lay(o, hexRgb('#fff0b8'), inside(Math.abs(a - 0.235) - 0.016)); const k = lo / Math.PI * 5, i = Math.round(k), d = (k - i) * Math.PI / 5, j = ((i % 2) + 2) % 2, t = j ? (Math.abs(d) + a) * 0.72 - 0.115 : Math.hypot(d, a) - 0.06; lay(o, hexRgb('#8a5a10'), inside(t - 0.02)); lay(o, j ? r : SNOW, inside(t)); lay(o, SNOW, inside(oval(d, la, 0.03, 0.04, 0.02)) * (j ? 0.8 : 0)); o.h += 0.06 * inside(t, 0.03); o.e = j ? inside(t) : 0; const f = Math.acos(clamp(Math.abs(y), 0, 1)); lay(o, g, inside(f - 0.2)); lay(o, r, inside(f - 0.09)); }; },
};
/* paints a skin on a W x W/2 wrap: the colours, the relief as a normal map, and what glows. Kept while it is worn or shown */
const skinCache = new Map();
function ballSkin(b, W = 512) { const p = ballPaint(b, W); let r; do r = p.next(); while (!r.done); return r.value; }
/* the same, a few rows at a time, for a skin wanted while something moves */
function* ballPaint(b, W) {
  const key = (b.id || b.pat) + '/' + W; if (skinCache.has(key)) return skinCache.get(key);
  const H = W / 2, f = SKINS[b.pat](b), C = new Uint8ClampedArray(W * H * 4), E = b.glow ? new Uint8ClampedArray(W * H * 4) : null, Z = f.dimples ? null : new Float32Array(W * H), o = { r: 0, g: 0, b: 0, h: 0, e: 0 };
  for (let j = 0; j < H; j++) {
    if (j && j % 8 === 0) yield;
    const v = (j + 0.5) / H * Math.PI, s = Math.sin(v), y = Math.cos(v);
    for (let i = 0; i < W; i++) {
      const u = (i + 0.5) / W * Math.PI * 2, q = (j * W + i) * 4; o.r = o.g = o.b = o.h = o.e = 0; f(-Math.cos(u) * s, y, Math.sin(u) * s, o);
      C[q] = o.r; C[q + 1] = o.g; C[q + 2] = o.b; C[q + 3] = 255; if (Z) Z[j * W + i] = o.h; if (E) { E[q] = o.r * o.e; E[q + 1] = o.g * o.e; E[q + 2] = o.b * o.e; E[q + 3] = 255; }
    }
  }
  yield;
  const tex = (d, plain) => { const t = canvasTex(W, H, x => { const p = x.createImageData(W, H); p.data.set(d); x.putImageData(p, 0, 0); }); if (plain) t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.userData.keep = true; return t; };
  let normal = null;
  if (Z) {
    const n = new Uint8ClampedArray(W * H * 4);
    for (let j = 0; j < H; j++) { const s = Math.max(0.08, Math.sin((j + 0.5) / H * Math.PI)), up = Math.max(0, j - 1) * W, dn = Math.min(H - 1, j + 1) * W; for (let i = 0; i < W; i++) { const a = (Z[j * W + (i + 1) % W] - Z[j * W + (i + W - 1) % W]) / (4 * Math.PI / W * s), c = (Z[up + i] - Z[dn + i]) / (4 * Math.PI / W), l = 127.5 / Math.hypot(a, c, 1), q = (j * W + i) * 4; n[q] = 127.5 - a * l; n[q + 1] = 127.5 - c * l; n[q + 2] = 127.5 + l; n[q + 3] = 255; } }
    normal = tex(n, true);
  }
  const out = { map: tex(C), normal, glow: E ? tex(E) : null, dimples: !!f.dimples, free() { for (const t of [out.map, out.normal, out.glow]) if (t) t.dispose(); skinCache.delete(key); } };
  skinCache.set(key, out); return out;
}
/* puts a ball's skin and finish on a material */
function dressBall(m, b, W = 512) {
  const s = ballSkin(b, W), [rough, metal, coat] = b.finish;
  if (m.userData.skin && m.userData.skin !== s) m.userData.skin.free();
  m.userData.skin = s; m.map = s.map; m.normalMap = s.dimples ? dimpleTex() : s.normal; if (m.normalScale) m.normalScale.setScalar(s.dimples ? 0.9 : 1);
  m.roughness = rough; m.metalness = metal; if (m.isMeshPhysicalMaterial) { m.clearcoat = coat; m.clearcoatRoughness = 0.07; m.clearcoatNormalMap = s.dimples ? m.normalMap : null; }
  m.color.set('#ffffff'); m.emissiveMap = s.glow; m.emissive.set(s.glow ? '#ffffff' : '#000000'); m.emissiveIntensity = b.glow || 1; m.userData.glow = b.glow || 0; m.userData.pulse = b.pulse ? b.glow : 0; m.needsUpdate = true;
}
const dimpleTex = () => { if (!gearTex.dimples) { const d = texOf(dimpleNormalCanvas(), false); d.wrapT = THREE.ClampToEdgeWrapping; d.userData.keep = true; gearTex.dimples = d; } return gearTex.dimples; };

/* ---- the photograph ----
   The same studio light as the cast. Clubs are shot as their owner sees them, from behind and above, head in the
   frame and shaft running out of it; balls from the front. The canvas is clear but for the item and its shadow. */
const GEAR_SHOT = { putter: { eye: [-0.42, 0.62, -1], fov: 9, fill: 0.9 }, ball: { eye: [0, 0.34, 1], fov: 12, fill: 0.86 } };
function gearModel(it, W = 512) {
  if (it.kind === 'putter') return buildClub(it.look);
  const g = new THREE.Group(), o = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 64, 44), new THREE.MeshPhysicalMaterial()); dressBall(o.material, it, W); o.position.y = BALL_R; o.castShadow = true; o.name = 'ball'; g.add(o);
  if (it.pat === 'royal') { const c = goldCrownMesh(); goldCrownPose(c, 0, 0, 0, 0.4); g.add(c); }
  return g;
}
function gearFree(g) { g.traverse(o => { if (!o.geometry) return; o.geometry.dispose(); for (const m of [].concat(o.material)) { if (m.userData.skin) m.userData.skin.free(); m.dispose(); } }); }
/* stands an item on the studio's stage and finds the frame for a w x h picture. big: the ball that lies at the face
   of a club; spin turns it; model: one made before, to use again. -> { cam, P, ox, oy, off() } */
function gearStage(it, w, h, { big = null, spin = 0, model = null, W } = {}) {
  const st = castStudio(), S = GEAR_SHOT[it.kind], club = it.kind === 'putter', g = model || gearModel(it, W), turn = new THREE.Group(), v = new THREE.Vector3(), rest = club ? Math.PI : 0;
  let mate = null; if (big && club) { mate = g.getObjectByName('mate'); if (!mate) { mate = gearModel(big); mate.name = 'mate'; mate.position.set(-0.02, 0, BALL_R / PUTTER_SCALE + 0.012); mate.scale.setScalar(1 / PUTTER_SCALE); g.add(mate); } }
  g.visible = true; if (club) g.position.set(0, 0, 0.036); turn.add(g); turn.scale.setScalar(club ? 7 : 19); st.stage.add(turn);
  /* the frame is measured at rest, so a turning item does not breathe in and out */
  turn.rotation.y = rest; turn.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(club ? g.getObjectByName('head') : g); if (mate) box.expandByObject(mate); turn.rotation.y = rest + spin; turn.updateMatrixWorld(true);
  const c = box.getCenter(new THREE.Vector3()), R = Math.max(box.max.x - box.min.x, 0.1), dir = new THREE.Vector3(...S.eye).normalize(); if (club) dir.set(-dir.x, dir.y, -dir.z);
  const cam = new THREE.PerspectiveCamera(S.fov, w / h, 0.1, 100); cam.position.copy(c).addScaledVector(dir, R * 9); cam.lookAt(c); cam.updateMatrixWorld(true);
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
  /* room above a head for its shaft; a ball sits in the middle */
  const top = club ? 0.3 : 0, z = Math.min(2 * S.fill / (x1 - x0), 2 * (S.fill - top) / (y1 - y0)), P = cam.projectionMatrix.clone().premultiply(new THREE.Matrix4().makeScale(z, z, 1));
  st.floor.visible = st.touch.visible = true; st.touch.scale.set((box.max.x - box.min.x) * (club ? 1.06 : 1), (box.max.z - box.min.z) * (club ? 1.25 : 1), 1); st.touch.position.set(0, 0.002, c.z);
  return { st, cam, P, ox: (x0 + x1) / 2 * z, oy: (y0 + y1) / 2 * z + (club ? top * 0.72 : -0.04), off() { st.stage.remove(turn); turn.remove(g); st.touch.position.set(0, 0.002, 0); if (!model) gearFree(g); } };
}
/* an item's photograph: a canvas of w x h px, clear but for the item and its shadow. n: looks at it */
function gearArt(it, w, h, o = {}) {
  const t = gearStage(typeof it === 'string' ? SHOP_ITEMS[it] : it, w, h, o);
  const canvas = castShoot(w, h, o.n || 8, (k, jx, jy) => { k.position.copy(t.cam.position); k.quaternion.copy(t.cam.quaternion); k.projectionMatrix.copy(t.P); const e = k.projectionMatrix.elements; e[8] += t.ox + jx * 2 / w; e[9] += t.oy + jy * 2 / h; });
  /* a long shadow thins out before the picture ends */
  const x = canvas.getContext('2d'), g = x.createLinearGradient(0, 0, w, 0); for (const [k, a] of [[0, 0], [0.05, 1], [0.92, 1], [1, 0]]) g.addColorStop(k, `rgba(0,0,0,${a})`);
  x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
  t.off(); return canvas;
}
