#!/usr/bin/env node
/* export-gear: the pro shop's gear for the iOS app, straight out of the web's own builders
   (src/shop.js buildPutter + dressPutter, shopBallTexture, studioShot), so a putter or a ball looks
   the same on both:

     ios/PuttX/Scene/gear/<putter id>.json   its meshes (in the putter's frame) and materials
     ios/PuttX/Scene/gear/<ball id>.json     its skin (a texture) and finish
     ios/PuttX/Scene/geo, tex                the meshes and textures, content-hashed with the scenery's
     ios/PuttX/Assets.xcassets/Shop/         each item's shop card picture, as the web's studio draws it, on the
                                             card's own dark (Club.card), gold items under a little light
     ios/PuttX/Scene/gear/<gold id>.json     the gold market: its putter, its ball (and crown), its flags, and the
                                             meshes of its shows, each under the named node the app poses
     ios/PuttX/Scene/gear/gold.json          the sprite atlas and the shop's little stage
     ios/PuttXCore/Tests/.../goldfx.json     what the web's effects do at set moments (tests hold Gold*.swift to it)

   Usage: node scripts/export-gear.cjs [--gold] [--out dir]   (CHROMIUM=/path/to/chrome when needed); then pack-scene.
   --gold writes the gold market's things only and leaves the coin gear as it is. */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { build, ROOT } = require('./build.cjs');
const { sceneWriter } = require('./scene-writer.cjs');
const { encode: geoBin } = require('./scene-format.cjs');

const args = process.argv.slice(2), goldOnly = args.includes('--gold'), outArg = args.includes('--out') ? path.resolve(args[args.indexOf('--out') + 1]) : null;
const OUT = outArg || path.join(ROOT, 'ios/PuttX/Scene'), ART = outArg ? path.join(outArg, 'Shop') : path.join(ROOT, 'ios/PuttX/Assets.xcassets/Shop');
for (const d of ['geo', 'tex', 'gear']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const GOLDEN = outArg ? path.join(outArg, 'goldfx.json') : path.join(ROOT, 'ios/PuttXCore/Tests/PuttXCoreTests/Resources/goldfx.json');
const page = `preview/gear-${process.pid}.html`;
fs.mkdirSync(path.join(ROOT, 'preview'), { recursive: true });
fs.writeFileSync(path.join(ROOT, page), build([1]));
const srv = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); fs.createReadStream(p).pipe(res);
});

/* the shop's cards (docs/design/glass/spec.md), and the light that falls on a gold one */
const CARD = '#23262C', LIT = '#343841';

/* runs in the page: a gold item's card, behind whatever the web's studio draws meanwhile */
function onDark(shoot, card, lit) {
  const raw = studioDraw, dark = canvasTex(128, 128, x => { const g = x.createRadialGradient(64, 38, 0, 64, 38, 110); g.addColorStop(0, lit); g.addColorStop(1, card); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  studioDraw = (canvas, scene, ...rest) => { const was = scene.background; scene.background = dark; raw(canvas, scene, ...rest); scene.background = was; };
  try { shoot(); } finally { studioDraw = raw; }
}

/* runs in the page: one item's records and its card picture */
function grabItem([id, card, lit]) {
  const warn = [], W = sceneWriter(warn), it = SHOP_ITEMS[id];
  const out = { id, kind: it.kind };
  if (it.kind === 'putter') {
    const g = dressPutter(buildPutter(it.look), it.look); shine(g);
    /* the game keeps its putter hidden until there is a ball to address; this one is for keeps */
    g.visible = true;
    g.updateMatrixWorld(true);
    out.parts = [];
    /* which parts are the head: the room check and the face's aim live there */
    const head = g.getObjectByName('head');
    g.traverseVisible(o => {
      if (!o.isMesh) return;
      let inHead = false; for (let a = o; a; a = a.parent) if (a === head) inHead = true;
      out.parts.push(Object.assign(W.node(o, g), { head: inHead }));
    });
    /* pulsing glow: its materials breathe (pulseGroup) */
    out.pulse = [];
    g.traverse(o => { if (o.isMesh && o.material && o.material.userData && o.material.userData.pulse) out.pulse.push(W.matOf(o.material)); });
  } else {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.32 });
    dressBall(m, it);
    out.mat = W.matOf(m);
    out.pulse = it.pulse ? it.glow || 0 : 0;
  }
  out.mats = W.mats;
  /* the card picture, at the device's 3x */
  const c = document.createElement('canvas');
  if (it.gold) onDark(() => goldThumb(c, id), card, lit); else studioShot(c, id, THUMB_W[it.kind], THUMB_H, 0, false, card);
  return { out, geos: Object.fromEntries(W.geos), texs: Object.fromEntries(W.texs), thumb: c.toDataURL('image/png'), warn };
}

/* runs in the page: a show's parts by name, in the order its make() adds them. The app poses each node; a
   change on the web that moves them about fails here instead of dressing the wrong mesh */
function goldNodes(style, g) {
  const c = g.children, n = (name, o, up) => ({ name, o, up }), out = [];
  const want = (list, k, what) => { if (list.length !== k) throw new Error(`${style}: ${what} has ${list.length} children, not ${k}: update goldNodes`); };
  if (style === 'splash') { want(c, 5, 'show'); out.push(n('wave0', c[0]), n('wave1', c[1]), n('wave2', c[2]), n('pool', c[3]), n('crown', c[4])); }
  if (style === 'frost') { want(c, 18, 'show'); c.slice(0, 17).forEach((o, i) => out.push(n('spike' + i, o))); out.push(n('rime', c[17])); }
  if (style === 'kintsugi') { want(c, 3, 'show'); out.push(n('net', c[0]), n('rim', c[1]), n('halo', c[2])); }
  if (style === 'ghost') { want(c, 2, 'show'); want(c[0].children, 10, 'body'); out.push(n('body', c[0]), n('wave0', c[1])); }
  if (style === 'treasure') { want(c, 7, 'show'); out.push(n('coins', c[0]), ...[1, 2, 3, 4].map(i => n('gem' + (i - 1), c[i])), n('beam', c[5]), n('wave0', c[6])); }
  if (style === 'ufo') { want(c, 6, 'show'); const s = c[0].children; want(s, 16, 'ship'); out.push(n('ship', c[0]), n('ray', c[1]), n('prize', c[2]), n('wave0', c[3]), n('wave1', c[4]), n('wave2', c[5])); for (let i = 0; i < 12; i++) out.push(n('lamp' + i, s[2 + i], 'ship')); out.push(n('pilot', s[14], 'ship')); }
  if (style === 'volcano') { want(c, 2, 'show'); const m = c[0].children; want(m, 8, 'mount'); out.push(n('mount', c[0]), n('wave0', c[1])); for (let i = 0; i < 6; i++) out.push(n('run' + i, m[i], 'mount')); out.push(n('pool', m[7], 'mount')); }
  if (style === 'dragon') { want(c, 6, 'show'); const h = c[3].children; out.push(n('body', c[0]), n('fins', c[1]), n('belly', c[2]), n('head', c[3]), n('jaw', h[h.length - 1], 'head'), n('wave0', c[4]), n('wave1', c[5])); }
  return out;
}

/* runs in the page: a gold item's meshes under their nodes (a flag's stick and cup, a show's posed parts, the
   royal ball's crown, the shop's stage), its card picture, and its materials */
function grabGold([id, card, lit]) {
  const warn = [], W = sceneWriter(warn), it = SHOP_ITEMS[id], out = { id, kind: it ? it.kind : 'fx' };
  let roots = [];
  const flat = o => {
    /* a flat-shaded look and vertex colours are not things the app's materials do: bake both into the mesh */
    const m = o.material;
    if (m.vertexColors && o.geometry.attributes.color) {
      const p = o.geometry.parameters, rows = p.points.length, cols = p.segments + 1, C = o.geometry.attributes.color, uv = [], c = new THREE.Color();
      const t = canvasTex(cols, rows, x => { for (let i = 0; i < C.count; i++) { c.setRGB(C.getX(i), C.getY(i), C.getZ(i)); x.fillStyle = c.getStyle(); x.fillRect(Math.floor(i / rows), i % rows, 1, 1); } });
      for (let i = 0; i < C.count; i++) uv.push((Math.floor(i / rows) + 0.5) / cols, 1 - (i % rows + 0.5) / rows);
      o.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.geometry.deleteAttribute('color'); m.map = t; m.vertexColors = false;
    }
    if (m.flatShading) { o.geometry = o.geometry.toNonIndexed(); o.geometry.computeVertexNormals(); }
  };
  if (!it) {
    /* the sprites' atlas, and the stage every effect plays on in the shop */
    const st = goldStageGet(), quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: goldAtlas(), transparent: true }));
    roots = [{ name: 'atlas', o: quad }, { name: 'turf', o: st.scene.children.find(o => o.geometry && o.geometry.type === 'RingGeometry') }, { name: 'lid', o: st.lid }, { name: 'cup', o: st.cup }];
  } else if (it.kind === 'flag') {
    const fg = new THREE.Group(), cup = new THREE.Group(); goldDressFlag(fg, cup, '', it.style);
    roots = [{ name: 'stick', o: fg }, { name: 'cup', o: cup }]; out.flame = fg.userData.flame || 0;
  } else if (it.kind === 'ball') roots = [{ name: 'crown', o: goldCrownMesh() }];
  else if (it.kind === 'sink' || it.kind === 'ace') {
    const g = new THREE.Group(), cam = new THREE.PerspectiveCamera(); (it.kind === 'sink' ? GOLD_SINKS : GOLD_ACES)[it.style].make(goldRig(new THREE.Group(), cam), g, new THREE.Vector3());
    /* the rings and the seams the app draws itself */
    roots = goldNodes(it.style, g).filter(n => !/^(wave\d|net|rim)$/.test(n.name));
  }
  const own = new Map(roots.map((n, i) => [n.o, i]));
  out.nodes = roots.map(n => n.up ? { n: n.name, up: n.up } : { n: n.name });
  out.parts = [];
  roots.forEach((n, i) => {
    n.o.visible = true; n.o.position.set(0, 0, 0); n.o.rotation.set(0, 0, 0); n.o.scale.set(1, 1, 1); n.o.updateMatrixWorld(true);
    (function walk(o) {
      if (o !== n.o && own.has(o)) return;
      if (o.isMesh) {
        flat(o);
        const p = Object.assign(W.node(o, n.o), { head: false, n: i });
        if (o.isInstancedMesh && n.o !== o) { const m = new THREE.Matrix4(); p.inst = Array.from({ length: o.count }, (_, k) => { o.getMatrixAt(k, m); return Array.from(m.elements, v => Math.round(v * 1e6) / 1e6); }); }
        for (const m of [].concat(o.material)) if (m.blending === THREE.AdditiveBlending) W.mats[W.matOf(m)].add = 1;
        if (o.name === 'gold-cloth') p.cloth = o.material.side === THREE.BackSide ? 2 : 1;
        out.parts.push(p);
      }
      o.children.forEach(walk);
    })(n.o);
  });
  if (it && it.kind === 'ball') { const m = new THREE.MeshStandardMaterial({ roughness: 0.32 }); dressBall(m, it); out.mat = W.matOf(m); }
  out.mats = W.mats;
  const c = document.createElement('canvas');
  if (it) onDark(() => goldThumb(c, id), card, lit);
  return { out, geos: Object.fromEntries(W.geos), texs: Object.fromEntries(W.texs), thumb: it ? c.toDataURL('image/png') : null, warn };
}

/* runs in the page: what the web's own effects do, for the Swift port's tests. Each show runs on a sloped green at
   60 frames a second; every 25th frame records its sprites (count, then sums of place, size, alpha, turn, cell and
   colour), and each node's pose, opacity, glow and drawn part */
function goldGolden() {
  const T = n => Math.round(n * 1e6) / 1e6, r11 = rng32(11), out = { rng: Array.from({ length: 8 }, () => r11()), shows: {}, trails: {}, hold: {}, view: {}, cams: GOLD_CAMS };
  const cloud = c => { const s = [c.list.length, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < c.list.length; i++) { for (let k = 0; k < 3; k++) { s[1 + k] += c.pos[i * 3 + k]; s[8 + k] += c.col[i * 3 + k]; } for (let k = 0; k < 4; k++) s[4 + k] += c.look[i * 4 + k]; } return s.map(T); };
  const ground = (x, z) => 0.1 + 0.06 * x - 0.04 * z, m4 = new THREE.Matrix4();
  const rib = r => { const p = r.rib.pts.length, q = r.rib.geo.drawRange.count, s = [p, r.rib.mesh.visible ? q : 0, 0, 0, 0]; for (let i = 0; i < p; i++) { for (const k of [0, 3]) { s[2] += r.rib.pos[i * 6 + k]; s[3] += r.rib.pos[i * 6 + k + 2]; } s[4] += r.rib.col[i * 8 + 3]; } return s.map(T); };
  for (const [kind, set] of [['sink', GOLD_SINKS], ['ace', GOLD_ACES]]) for (const style of Object.keys(set)) {
    const spec = set[style], o = out.shows[style] = { kind, dur: spec.dur, hero: spec.hero };
    for (const calm of [false, true]) {
      const cam = new THREE.PerspectiveCamera(); cam.position.set(0.5, 0.8, 1.2);
      const r = Object.assign(goldRig(new THREE.Scene(), cam), { ground }), at = new THREE.Vector3(0.3, ground(0.3, -0.2), -0.2);
      const s = goldShow(r, spec, at, calm, kind === 'ace' ? 0.3 : 0), nodes = goldNodes(style, s.g), shots = [];
      for (let f = 1; f <= Math.ceil((spec.dur + 0.4) * 60); f++) {
        goldRigStep(r, 1 / 60);
        if (f % 25 || calm && f > 50) continue;
        const live = r.shows.length > 0 && s.up;
        shots.push({ f, live, glow: cloud(r.glow), plain: cloud(r.plain), nodes: live ? Object.fromEntries(nodes.map(n => {
          const q = n.o, m = [].concat(q.material || [])[0], e = { on: q.visible };
          q.updateMatrix(); e.x = Array.from(q.matrix.elements, T);
          if (m && m.transparent) e.a = T(m.opacity);
          if (m && m.emissiveIntensity !== undefined) e.e = T(m.emissiveIntensity);
          if (q.geometry && isFinite(q.geometry.drawRange.count)) e.d = q.geometry.drawRange.count;
          if (m && m.map && n.name === 'ray') e.v = T(m.map.offset.y);
          if (/^(net|rim)$/.test(n.name)) e.c = [m.color.r, m.color.g, m.color.b].map(T);
          if (q.isInstancedMesh) { const sum = new Array(16).fill(0); for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, m4); m4.elements.forEach((v, k) => { sum[k] += v; }); } e.i = sum.map(T); }
          return [n.name, e];
        })) : {} });
      }
      const f = new THREE.Vector3(0, 1, 0).applyQuaternion(s.g.quaternion); o.lean = f.toArray().map(T);
      o[calm ? 'calm' : 'run'] = shots;
    }
    if (kind === 'ace') out.hold[style] = Math.max(0, 0.3 + spec.dur - 1.45);
  }
  for (const style of Object.keys(GOLD_TRAILS)) {
    const T0 = GOLD_TRAILS[style], o = out.trails[style] = { gap: T0.gap, w: T0.w, life: T0.life, bands: T0.bands };
    for (const calm of [false, true]) {
      const r = goldRig(new THREE.Scene(), new THREE.PerspectiveCamera()), shots = [];
      for (let f = 0; f <= 150; f++) {
        const t = f / 60, on = t < 1.6, v = Math.min(t, 1.6) * 2.1; goldTrail(r, style, on, Math.sin(v) * 0.4, 0.02 * v, Math.sin(v * 2) * 0.22, Math.cos(v) * 0.84, Math.cos(v * 2) * 0.92, calm); goldRigStep(r, 1 / 60);
        if (f && f % 30 === 0) shots.push({ f, glow: cloud(r.glow), plain: cloud(r.plain), rib: rib(r) });
      }
      o[calm ? 'calm' : 'run'] = shots;
    }
  }
  { const r = goldRig(new THREE.Scene(), new THREE.PerspectiveCamera()), fg = new THREE.Group(); fg.userData.flame = 0.79; fg.position.set(0.1, 0.2, 0.3); fg.updateMatrixWorld(true);
    for (let f = 0; f < 60; f++) { goldFlameTick(r, fg, 1 / 60); goldRigStep(r, 1 / 60); } out.flame = { glow: cloud(r.glow), plain: cloud(r.plain) }; }
  /* the shop's stage: how the ball moves and when a show starts, and the still ribbon's length */
  out.stage = {};
  for (const it of GOLD.filter(g => g.kind !== 'putter' && g.kind !== 'flag')) {
    const st = goldStageGet(), o = out.stage[it.id] = { run: [] };
    goldStageSet(it.id); st.t = 0; goldStageStep(0, true); o.quads = st.rig.rib.geo.drawRange.count / 6; if (it.kind !== 'trail') o.quads = 0;
    goldStageSet(it.id);
    for (let f = 1; f <= 300; f++) { goldStageStep(1 / 60, false); if (f % 20 === 0) o.run.push([f, T(st.ball.position.x), T(st.ball.position.y), T(st.ball.position.z), st.rig.shows.length, st.shade.visible ? 1 : 0, st.rig.glow.list.length, st.rig.plain.list.length]); }
  }
  { const g = goldCrownMesh(); goldCrownPose(g, 0.1, 0.2, 0.3, 1.7); g.updateMatrix(); out.crown = Array.from(g.matrix.elements, T); }
  { const eq = progress.equipped, fx = play.fx; const view = (e, f) => { progress.equipped = Object.assign({ putter: 'p1', ball: 'b1' }, e); play.fx = f; return goldView(); };
    out.view = { ace: view({ ace: 'g7', sink: 'g2' }, { goldAce: true }), sink: view({ sink: 'g2' }, {}), none: view({}, {}) }; progress.equipped = eq; play.fx = fx; }
  return out;
}

const hash = buf => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 20);
srv.listen(0, '127.0.0.1', async () => {
  const pw = require('playwright-core');
  const browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || pw.chromium.executablePath(), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const tab = await browser.newPage({ viewport: { width: 1200, height: 700 }, deviceScaleFactor: 3 });
  tab.on('pageerror', e => console.error('page: ' + e));
  tab.setDefaultTimeout(600000);
  await tab.goto(`http://127.0.0.1:${srv.address().port}/${page}`);
  await tab.waitForFunction(() => window.booted === true);
  await tab.addScriptTag({ content: sceneWriter.toString() });
  await tab.evaluate(() => renderer.setPixelRatio(3));
  await tab.addScriptTag({ content: goldNodes.toString() + '\n' + onDark.toString() });
  const { coin, gold } = await tab.evaluate(() => ({ coin: Object.keys(SHOP_ITEMS).filter(id => !SHOP_ITEMS[id].gold), gold: GOLD.map(it => it.id) }));
  const ids = (goldOnly ? [] : coin).concat(gold, 'gold');
  if (!goldOnly) fs.rmSync(ART, { recursive: true, force: true });
  fs.mkdirSync(ART, { recursive: true });
  fs.writeFileSync(path.join(ART, 'Contents.json'), JSON.stringify({ info: { author: 'export-gear', version: 1 }, properties: { 'provides-namespace': false } }, null, 2) + '\n');
  let bytes = 0;
  for (const id of ids) {
    const { out, geos, texs, thumb, warn } = await tab.evaluate(id === 'gold' || gold.includes(id) && !(await tab.evaluate(i => SHOP_ITEMS[i].kind === 'putter', id)) ? grabGold : grabItem, [id, CARD, LIT]);
    for (const w of warn) console.warn(`${id}: ${w}`);
    const gmap = {}, tmap = {};
    for (const [k, g] of Object.entries(geos)) { const b = geoBin(g), h = hash(b), f = path.join(OUT, 'geo', h + '.bin'); if (!fs.existsSync(f)) { fs.writeFileSync(f, b); bytes += b.length; } gmap[k] = h; }
    for (const [k, url] of Object.entries(texs)) { const b = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'), h = hash(b), f = path.join(OUT, 'tex', h + '.png'); if (!fs.existsSync(f)) { fs.writeFileSync(f, b); bytes += b.length; } tmap[k] = h; }
    for (const p of out.parts || []) p.g = gmap[p.g];
    for (const m of out.mats) for (const k of Object.keys(m)) if (m[k] && typeof m[k] === 'object' && 't' in m[k]) m[k].t = tmap[m[k].t];
    fs.writeFileSync(path.join(OUT, 'gear', id + '.json'), JSON.stringify(out) + '\n');
    process.stdout.write(id + ' ');
    if (!thumb) continue;
    const name = 'shop-' + id, dir = path.join(ART, name + '.imageset'), png = Buffer.from(thumb.slice(thumb.indexOf(',') + 1), 'base64');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name + '.png'), png);
    fs.writeFileSync(path.join(dir, 'Contents.json'), JSON.stringify({ images: [{ filename: name + '.png', idiom: 'universal', scale: '3x' }], info: { author: 'export-gear', version: 1 } }, null, 2) + '\n');
    bytes += png.length;
  }
  fs.writeFileSync(GOLDEN, JSON.stringify(await tab.evaluate(goldGolden)) + '\n');
  console.log(`\n${ids.length} items, ${(bytes / 1024) | 0} KB written`);
  await browser.close(); srv.close(); fs.rmSync(path.join(ROOT, page), { force: true });
});
