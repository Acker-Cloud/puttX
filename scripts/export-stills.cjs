#!/usr/bin/env node
/* export-stills: the pictures behind the iOS menus, taken of the real holes by the web's own renderer
   (src/game.js buildHoleScene, headless Chromium). Two for each of the 32 courses, always in daylight:

     ios/PuttX/Assets.xcassets/Stills/still-<course>.imageset   1080x630: the windows on the worlds and the
                                                                courses, and (blurred) the rooms behind them
     ios/PuttX/Assets.xcassets/Stills/home-<course>.imageset    2400x1600: the picture behind home, its flag in
                                                                the middle; a phone shows the middle two thirds

   Where the camera stands: HERO_AT and heroStart in src/game.js, the shot the web takes for itself.
   Each picture is 96 looks through the lens, so it wants a real GPU (a Mac's is used). Run it again whenever a course's holes or look change.
   Usage: node scripts/export-stills.cjs [--course 5,12]   (CHROMIUM=/path/to/chrome when needed) */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { build, ROOT } = require('./build.cjs');

const only = (i => i > 0 ? process.argv[i + 1].split(',').map(Number) : null)(process.argv.indexOf('--course'));
const OUT = path.join(ROOT, 'ios/PuttX/Assets.xcassets/Stills'), INFO = { author: 'export-stills', version: 1 };
const SHOTS = [{ name: 'still', w: 1080, h: 630, wide: 0.39 }, { name: 'home', w: 2400, h: 1600, wide: 0.461 }];

/* runs in the page: one course's pictures, as JPEG data */
function shoot([c, SHOTS]) {
  progress.neon = false; renderer.setPixelRatio(1); renderer.setScissorTest(false);
  return SHOTS.map(s => {
    const H = heroStart(c, s.w, s.h, { n: 96, wide: s.wide, shadow: 4096 });
    while (H.step());
    renderer.setSize(s.w, s.h, false); renderer.setViewport(0, 0, s.w, s.h); H.draw();
    const pic = renderer.domElement.toDataURL('image/jpeg', .82).split(',')[1];
    H.end(); return pic;
  });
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
    browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || pw.chromium.executablePath(), args: process.platform === 'darwin' ? ['--use-angle=metal', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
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
      const pics = await tab.evaluate(shoot, [c, SHOTS]);
      SHOTS.forEach((s, i) => {
        const name = `${s.name}-${c}`, dir = path.join(OUT, name + '.imageset'), jpg = Buffer.from(pics[i], 'base64');
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, name + '.jpg'), jpg); bytes += jpg.length;
        fs.writeFileSync(path.join(dir, 'Contents.json'), JSON.stringify({ images: [{ filename: name + '.jpg', idiom: 'universal' }], info: INFO }, null, 2) + '\n');
      });
      console.log(`${String(c).padStart(3)}  ${(Buffer.from(pics[1], 'base64').length / 1e3).toFixed(0)} KB`);
    }
    console.log(`${courses.length * SHOTS.length} pictures, ${(bytes / 1e6).toFixed(1)} MB`);
  } catch (e) { console.error(e); process.exitCode = 1; }
  if (browser) await browser.close();
  srv.close(); fs.rmSync(path.join(ROOT, page), { force: true });
});
