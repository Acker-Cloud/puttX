/* perf-check (browser): the page links a manifest and an apple-touch-icon that both resolve,
   the renderer stays inside the iPad budget (pixel ratio <= 2, one 1024 shadow map), and the
   biggest hole stays under the triangle budget. Frame time under SwiftShader is printed only:
   CI has no GPU, so it is not a pass/fail signal. */
'use strict';
const { check, done, open } = require('./lib.cjs');

(async () => {
  const { browser, page, errors } = await open();
  const links = await page.evaluate(async () => {
    const m = document.querySelector('link[rel=manifest]'), a = document.querySelector('link[rel=apple-touch-icon]');
    const ok = async l => !!l && (await fetch(l.href)).ok;
    const f = document.querySelector('link[rel=icon]'), man = m && await (await fetch(m.href)).json();
    return { manifest: await ok(m), icon: await ok(a), favicon: await ok(f) && /favicon/.test(f.href), theme: [document.querySelector('meta[name=theme-color]').content, man.theme_color, man.background_color].join() };
  });
  check('manifest and apple-touch-icon resolve', links.manifest && links.icon, JSON.stringify(links));
  check('the tab wears the favicon, and page and manifest open in club green', links.favicon && links.theme === '#0E2A1F,#0E2A1F,#0E2A1F', JSON.stringify(links));
  const budget = await page.evaluate(() => {
    let maxTris = 0, worst = '';
    for (const w of allCourses()) for (const h of WORLDS[w].holes) {
      startHole(h.key); renderFrame(0.016);
      const t = renderer.info.render.triangles; if (t > maxTris) { maxTris = t; worst = h.key; }
    }
    return { pr: renderer.getPixelRatio(), map: sun.shadow.mapSize.x, maxTris, worst };
  });
  check('pixel ratio <= 2 and one 1024 shadow map', budget.pr <= 2 && budget.map === 1024, JSON.stringify(budget));
  check('every hole renders under 400k triangles (shadow pass included)', budget.maxTris < 400000, JSON.stringify(budget));
  /* the menus' photographs are built in the menus only: a hole opened while they are queued stops them, and coming back resumes */
  const shots = await page.evaluate(async () => {
    const log = [], real = shootStill, nap = ms => new Promise(r => setTimeout(r, ms));
    shootStill = c => { log.push(currentScene + ':' + play.phase); return real(c); };
    showWorlds(); goHole(playable()[0] + '-1'); await nap(3000); const live = log.length;
    showWorlds(); for (let i = 0; i < 200 && !log.length; i++) await nap(100);
    const n = log.length; goHole(playable()[0] + '-1'); await nap(2000);
    return { live, menu: n > 0, after: log.length - n, where: log.join(), hole: play.hole.key, neon: progress.neon };
  });
  check('a still is never built while a hole is live, and is built in the menus', shots.live === 0 && shots.menu && shots.after === 0 && !/hole/.test(shots.where), JSON.stringify(shots));
  /* home turns its hole at half rate; under a fast machine that is 30 a second, never 60 */
  const fps = await page.evaluate(async () => { const real = renderFrame; let n = 0; showTitle(); homeStill = false; homeSlow = 0; renderFrame = dt => { n++; };
    let t = performance.now(); for (let i = 0; i < 240; i++) stepFrame(t += 1000 / 120); renderFrame = real; return n / 2; });
  const slow = await page.evaluate(() => { const real = renderFrame; let n = 0, t = performance.now(); showTitle(); homeStill = false; homeSlow = 0; renderFrame = () => { n++; };
    for (let i = 0; i < 8; i++) stepFrame(t += 150); const slowed = n; for (let i = 0; i < 60; i++) stepFrame(t += 16); renderFrame = real; return { slowed, after: n - slowed, still: homeStill }; });
  check('where the course is too slow to turn, home keeps it as a picture', slow.still && slow.slowed >= 1 && slow.slowed <= 5 && slow.after === 0, JSON.stringify(slow));
  const first = await page.evaluate(() => { const real = renderFrame, out = []; let n = 0, t = performance.now(); homeWait = 0.5; showTitle(); renderFrame = () => { n++; };
    for (let i = 0; i < 8; i++) { stepFrame(t += 100); out.push(n); } renderFrame = real; return out.join(); });
  check('the menu is painted before the first course is drawn behind it', /^0,0,0,0,0,/.test(first) && Number(first.split(',')[7]) > 0, first);
  check('home renders at most 31 frames a second, and does move', fps <= 31 && fps >= 20, String(fps));
  await page.evaluate(w => { window.budgetWorst = w; }, budget.worst);
  const ms = await page.evaluate(() => { startHole(budgetWorst); const t0 = performance.now(); for (let i = 0; i < 30; i++) renderFrame(1 / 60); return (performance.now() - t0) / 30; });
  console.log(`info  ${budget.worst} frame time under SwiftShader: ${ms.toFixed(1)} ms`);
  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
