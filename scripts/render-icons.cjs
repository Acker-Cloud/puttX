#!/usr/bin/env node
/* render-icons: rasterise docs/icons/icon.svg (the X and the ball) and favicon.svg (the 16 to 32 px mark) into
   the PNGs the manifest and <head> link. A one-off asset tool, re-run only when either SVG, or --accent in src/shell.html, changes.
     docs/icons/icon-192.png            manifest, purpose "any" (rounded corners, transparent)
     docs/icons/icon-512.png            manifest, purpose "any"
     docs/icons/icon-512-maskable.png   manifest, purpose "maskable" (full-bleed ink, the X at 80% so the OS can crop it)
     docs/icons/apple-touch-icon.png    180px, full-bleed (iOS rounds its own corners)
     docs/icons/favicon-32.png, -16     the small mark, for anything that cannot read an SVG favicon
   Usage: CHROMIUM=/path/to/chrome node scripts/render-icons.cjs   (else playwright-core's Chromium) */
'use strict';
const fs = require('fs');
const path = require('path');
const pw = require('playwright-core');

const DIR = path.resolve(__dirname, '..', 'docs', 'icons');
/* the mark wears the page's own --accent: write it into both SVGs first */
const accent = fs.readFileSync(path.resolve(__dirname, '..', 'src', 'shell.html'), 'utf8').match(/--accent: (#[0-9A-F]{6});/i)[1];
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');
for (const f of ['icon.svg', 'favicon.svg']) fs.writeFileSync(path.join(DIR, f), read(f).replace(/(id="mark"[^>]* fill=")#[0-9A-F]{6}/i, '$1' + accent));
const exe = process.env.CHROMIUM || pw.chromium.executablePath();
const OUT = [
  { file: 'icon-192.png', svg: 'icon.svg', size: 192 },
  { file: 'icon-512.png', svg: 'icon.svg', size: 512 },
  { file: 'icon-512-maskable.png', svg: 'icon.svg', size: 512, bleed: true, crest: 0.8 },
  { file: 'apple-touch-icon.png', svg: 'icon.svg', size: 180, bleed: true },
  { file: 'favicon-32.png', svg: 'favicon.svg', size: 32 },
  { file: 'favicon-16.png', svg: 'favicon.svg', size: 16 },
];

(async () => {
  const browser = await pw.chromium.launch({ executablePath: exe });
  for (const o of OUT) {
    const page = await browser.newPage({ viewport: { width: o.size, height: o.size }, deviceScaleFactor: 1 });
    const bg = o.bleed ? 'background:#0D0E10' : 'background:transparent';
    await page.setContent(`<!doctype html><html><body style="margin:0;${bg}"><div id="i" style="width:${o.size}px;height:${o.size}px;line-height:0">${read(o.svg)}</div></body></html>`);
    await page.evaluate(({ size, bleed, crest }) => {
      const el = document.querySelector('svg'), field = el.querySelector('#field');
      el.setAttribute('width', size); el.setAttribute('height', size);
      if (bleed) field.setAttribute('rx', 0);
      if (crest) {   /* everything drawn on the field, shrunk about the middle */
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('transform', `translate(512 512) scale(${crest}) translate(-512 -512)`);
        while (field.nextSibling) g.append(field.nextSibling);
        el.append(g);
      }
    }, o);
    const buf = await page.locator('#i').screenshot({ omitBackground: !o.bleed, type: 'png' });
    fs.writeFileSync(path.join(DIR, o.file), buf);
    console.log(`${o.file.padEnd(26)} ${o.size}x${o.size}  ${buf.length} bytes`);
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
