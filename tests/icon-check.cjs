/* icon-check (Node): the iPhone's app icon comes as iOS and the App Store take it: 1024 square, the normal one with
   no see-through part (the store turns an icon with one away), a dark one that is clear behind the X, a tinted one in
   greys. `blender -b -P scripts/render-app-icon.py` draws all three. */
'use strict';
const fs = require('fs');
const path = require('path');
const { check, done } = require('./lib.cjs');

const DIR = path.join(__dirname, '../ios/PuttX/Assets.xcassets/AppIcon.appiconset');
const { images } = JSON.parse(fs.readFileSync(path.join(DIR, 'Contents.json'), 'utf8'));
const KIND = { 0: 'grey', 2: 'colour', 3: 'palette', 4: 'grey, clear', 6: 'colour, clear' };
for (const [look, kind] of [['normal', 'colour'], ['dark', 'colour, clear'], ['tinted', 'grey']]) {
  const it = images.find(i => ((i.appearances || [])[0] || { value: 'normal' }).value === look), file = it && it.filename && path.join(DIR, it.filename);
  if (!file || !fs.existsSync(file)) { check(`the ${look} app icon is there`, false, (it || {}).filename || 'not in Contents.json'); continue; }
  const b = fs.readFileSync(file), got = `${b.readUInt32BE(16)}x${b.readUInt32BE(20)} ${KIND[b[25]]}`;
  check(`the ${look} app icon is 1024 square, ${kind}`, got === `1024x1024 ${kind}`, got);
}
done();
