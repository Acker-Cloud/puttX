#!/usr/bin/env node
/* export-cast: the 3D numbers and the characters for iOS, taken in the studio of src/cast.js (headless Chromium):

     ios/PuttX/Resources/Cast/n<world>-<1..18>.webp          a number made of the world's stuff, with its shadow
     ios/PuttX/Resources/Cast/b<world>-<mood>.webp           the character: idle, blink, wave, yay, hop, aww
     ios/PuttX/Resources/Cast/s<world>-<idle|yay|aww>.webp   what it throws on the ground, a layer of its own so a hop
                                                             leaves it behind
     ios/PuttX/Resources/Cast/cast.json                      px to one unit (the height of a number), the ground's height
                                                             above the foot, and for each picture its middle and width

   Worlds are 1 to 10, and 98 and 99 for the two extra courses. Three run at once. Run it again whenever src/cast.js changes.
   Usage: node scripts/export-cast.cjs [--world 4,6]   (CHROMIUM=/path/to/chrome when needed) */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { build, ROOT } = require('./build.cjs');

const only = (i => i > 0 ? process.argv[i + 1].split(',').map(Number) : null)(process.argv.indexOf('--world'));
const OUT = path.join(ROOT, 'ios/PuttX/Resources/Cast'), UNIT = 520, LOOKS = 40, LAST = 18;
const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 98, 99], MOODS = ['idle', 'blink', 'wave', 'yay', 'hop', 'aww'], THROWN = ['idle', 'yay', 'aww'];

/* runs in the page */
async function take([job, unit, n]) {
  const a = castArt(Object.assign({ unit, n }, job)), blob = await new Promise(ok => a.canvas.toBlob(ok, 'image/webp', job.part ? 0.7 : 0.88));
  const bytes = new Uint8Array(await blob.arrayBuffer()); let s = '';
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
  return { data: btoa(s), type: blob.type, w: a.canvas.width, h: a.canvas.height, left: a.left, foot: a.foot, wide: a.wide };
}

const html = build(), srv = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html); });
srv.listen(0, '127.0.0.1', async () => {
  let browser;
  try {
    const pw = require('playwright-core');
    browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || pw.chromium.executablePath(), args: process.platform === 'darwin' ? ['--use-angle=metal', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    fs.mkdirSync(OUT, { recursive: true });
    const file = path.join(OUT, 'cast.json'), info = only && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { numbers: {} }, queue = (only || ALL).slice();
    let bytes = 0, count = 0;
    const hand = async () => {
      const tab = await browser.newPage({ viewport: { width: 1200, height: 700 }, reducedMotion: 'reduce' });
      tab.setDefaultTimeout(600000);
      await tab.goto(`http://127.0.0.1:${srv.address().port}/`);
      await tab.waitForFunction(() => window.booted === true);
      await tab.evaluate(() => { window.requestAnimationFrame = () => 0; });
      const keep = async (name, job) => {
        const p = await tab.evaluate(take, [job, UNIT, LOOKS]);
        if (p.type !== 'image/webp') throw new Error('this browser writes no WebP');
        const b = Buffer.from(p.data, 'base64'); fs.writeFileSync(path.join(OUT, name + '.webp'), b); bytes += b.length; count++;
        info.unit = UNIT; info.foot = p.foot; info.height = p.h; return p;
      };
      while (queue.length) {
        const w = queue.shift(), row = [];
        for (let i = 1; i <= LAST; i++) { const p = await keep(`n${w}-${i}`, { w, text: String(i) }); row.push([p.left, p.w, p.wide]); }
        info.numbers[w] = row;
        for (const mood of MOODS) { const p = await keep(`b${w}-${mood}`, { w, mood }); info.buddy = [p.left, p.w]; }
        for (const mood of THROWN) await keep(`s${w}-${mood}`, { w, mood, part: 'shadow' });
      }
      await tab.close();
    };
    await Promise.all([hand(), hand(), hand()]);
    fs.writeFileSync(file, JSON.stringify({ unit: info.unit, foot: info.foot, height: info.height, buddy: info.buddy, numbers: info.numbers }) + '\n');
    console.log(`${count} pictures, ${(bytes / 1e6).toFixed(1)} MB`);
  } catch (e) { console.error(e); process.exitCode = 1; }
  if (browser) await browser.close();
  srv.close();
});
