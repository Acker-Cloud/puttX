#!/usr/bin/env node
/* export-stills: the pictures behind the iOS menus, taken of the real holes by the web's own renderer
   (src/game.js buildHoleScene, headless Chromium). Two for each of the 32 courses, always in daylight:

     ios/PuttX/Assets.xcassets/Stills/still-<course>.imageset   1080x630: the windows on the worlds and the
                                                                courses, and (blurred) the rooms behind them
     ios/PuttX/Assets.xcassets/Stills/home-<course>.imageset    1800x1200, its subject right of the rows:
                                                                the picture behind home

   Where the camera stands: docs/design/ui-overhaul/final-spec.md section 3c, with e as half the floor
   box's larger side (holeBounds().ext), as the approved mockup's pictures were taken.
   The same holes always give the same pictures: run it again whenever a course's holes or look change.
   Usage: node scripts/export-stills.cjs [--course 5,12]   (CHROMIUM=/path/to/chrome when needed) */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { build, ROOT } = require('./build.cjs');

const only = (i => i > 0 ? process.argv[i + 1].split(',').map(Number) : null)(process.argv.indexOf('--course'));
const OUT = path.join(ROOT, 'ios/PuttX/Assets.xcassets/Stills'), INFO = { author: 'export-stills', version: 1 };
/* course: [hole, yaw, r, h]. World 2's window is course 12. Any other course: its last hole */
const AT = { 1: ['1-18', .50, .50, .34], 12: ['12-8', .62, .50, .30], 3: ['3-18', .55, .42, .30], 4: ['4-18', .60, .60, .33], 5: ['5-18', .62, .60, .36],
  6: ['6-18', .55, .62, .42], 7: ['7-18', .75, .50, .28], 8: ['8-18', .50, .52, .32], 9: ['9-18', .60, .62, .40], 10: ['10-18', .60, .62, .42], 28: ['28-5', .60, .55, .34] };
const SHOTS = [{ name: 'still', w: 1080, h: 630, shift: 0 }, { name: 'home', w: 1800, h: 1200, shift: 230 / 1200 }];

/* runs in the page: one course's pictures, as JPEG data */
function shoot([c, at, SHOTS]) {
  const [key, yaw, far, up] = at || [c + '-' + WORLDS[c].holes.length, .6, .55, .34], h = holeAt(key), B = holeBounds(h), e = B.ext;
  const line = h.aim0 !== undefined ? h.aim0 * Math.PI / 180 : Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]);
  const d = Math.max(2.6, e * far), a = line + yaw;
  progress.neon = false; play.hole = h;
  buildHoleScene(h);
  const hid = scene.children.filter(o => o.visible && !o.isLight && o !== skyDome && o !== holeGroup);
  for (const o of hid) o.visible = false;
  renderer.setPixelRatio(1); renderer.setScissorTest(false);
  const pics = SHOTS.map(s => {
    const cam = new THREE.PerspectiveCamera(camera.fov, s.w / s.h, .05, 160);
    cam.position.set(B.cx - Math.sin(a) * d, .9 + e * up, B.cz - Math.cos(a) * d); cam.lookAt(B.cx, 0, B.cz);
    if (s.shift) cam.setViewOffset(s.w, s.h, -s.shift * s.w, 0, s.w, s.h);
    cam.updateMatrixWorld(true); skyDome.position.copy(cam.position);
    renderer.setSize(s.w, s.h, false); renderer.setViewport(0, 0, s.w, s.h);
    renderer.render(scene, cam);
    return renderer.domElement.toDataURL('image/jpeg', .8).split(',')[1];
  });
  for (const o of hid) o.visible = true;
  return { key, pics };
}

fs.mkdirSync(path.join(ROOT, 'preview'), { recursive: true });
const page = `preview/stills-${process.pid}.html`;
fs.writeFileSync(path.join(ROOT, page), build());
const srv = http.createServer((req, res) => {
  const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); fs.createReadStream(p).pipe(res);
});
srv.listen(0, '127.0.0.1', async () => {
  let browser;
  try {
    const pw = require('playwright-core');
    browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || pw.chromium.executablePath(), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const tab = await browser.newPage({ viewport: { width: 1200, height: 700 }, reducedMotion: 'reduce' });
    tab.setDefaultTimeout(600000);
    await tab.goto(`http://127.0.0.1:${srv.address().port}/${page}`);
    await tab.waitForFunction(() => window.booted === true);
    /* the game's own loop would draw over the picture between frames */
    await tab.evaluate(() => { window.requestAnimationFrame = () => 0; });
    const all = await tab.evaluate(() => Object.keys(WORLDS).map(Number)), courses = only || all;
    if (!only) fs.rmSync(OUT, { recursive: true, force: true });
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(path.join(OUT, 'Contents.json'), JSON.stringify({ info: INFO, properties: { 'provides-namespace': false } }, null, 2) + '\n');
    let bytes = 0;
    for (const c of courses) {
      const { key, pics } = await tab.evaluate(shoot, [c, AT[c] || null, SHOTS]);
      SHOTS.forEach((s, i) => {
        const name = `${s.name}-${c}`, dir = path.join(OUT, name + '.imageset'), jpg = Buffer.from(pics[i], 'base64');
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, name + '.jpg'), jpg); bytes += jpg.length;
        fs.writeFileSync(path.join(dir, 'Contents.json'), JSON.stringify({ images: [{ filename: name + '.jpg', idiom: 'universal' }], info: INFO }, null, 2) + '\n');
      });
      console.log(`${String(c).padStart(3)}  ${key}`);
    }
    console.log(`${courses.length * SHOTS.length} pictures, ${(bytes / 1e6).toFixed(1)} MB`);
  } catch (e) { console.error(e); process.exitCode = 1; }
  if (browser) await browser.close();
  srv.close(); fs.rmSync(path.join(ROOT, page), { force: true });
});
