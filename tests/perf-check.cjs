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
  check('the tab wears the favicon, and page and manifest open in ink', links.favicon && links.theme === '#0D0E10,#0D0E10,#0D0E10', JSON.stringify(links));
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
  /* home's picture gathers one look per drawn frame, 30 a second at most, then nothing at all is drawn. A stand-in
     for the lens counts them: the budget is the page's, whatever the machine */
  const home = await page.evaluate(() => { const real = heroStart, live = renderFrame; let looks = 0, frames = 0, held = 0;
    heroStart = (c, w, h, o) => { let i = 0; held++; return { step() { looks++; return ++i < o.n; }, draw() {}, end() { held--; } }; }; renderFrame = () => { frames++; };
    const out = {}; let t = performance.now(); const run = (n, ms) => { for (let i = 0; i < n; i++) stepFrame(t += ms); };
    const go = wait => { homeKey = ''; showTitle(); homeWait = wait; looks = frames = 0; };
    go(0); run(120, 1000 / 120); out.fps = looks; run(240, 1000 / 120); const whole = looks; run(600, 1000 / 60); out.whole = whole === HOME_LOOKS && homeRest; out.after = looks - whole; out.held = held;
    go(0); run(8, 150); out.slow = looks; out.stopped = homeRest; run(60, 16); out.slowAfter = looks - out.slow;
    go(0.5); const seen = []; for (let i = 0; i < 8; i++) { run(1, 100); seen.push(looks); } out.first = seen.join(); homeEnd();
    out.live = frames; heroStart = real; renderFrame = live; homeKey = ''; return out; });
  check('home takes at most 31 looks a second, and does come into focus', home.fps <= 31 && home.fps >= 20, JSON.stringify(home));
  check('once whole the picture rests: nothing more is drawn and its memory is free', home.whole && home.after === 0 && home.held === 0 && home.live === 0, JSON.stringify(home));
  check('where the course is too slow to gather, home keeps the picture it has', home.stopped && home.slow >= 1 && home.slow <= 5 && home.slowAfter === 0, JSON.stringify(home));
  check('the menu is painted before the first course is drawn behind it', /^0,0,0,0,0,/.test(home.first) && Number(home.first.split(',')[7]) > 0, home.first);
  const mem = await page.evaluate(() => { const real = heroStart; heroStart = (c, w, h, o) => real(c, w, h, Object.assign({}, o, { n: 3 })); const run = () => { homeKey = ''; showTitle(); homeWait = 0; for (let i = 0; i < 200 && !homeRest; i++) homeFrame(1); return renderer.info.memory.textures; }; run(); const a = run(); run(); const b = run(); heroStart = real; homeKey = ''; return { a, b }; });
  check('taking the picture again and again leaves no textures behind', mem.b <= mem.a, JSON.stringify(mem));
  await page.evaluate(w => { window.budgetWorst = w; }, budget.worst);
  const ms = await page.evaluate(() => { startHole(budgetWorst); const t0 = performance.now(); for (let i = 0; i < 30; i++) renderFrame(1 / 60); return (performance.now() - t0) / 30; });
  console.log(`info  ${budget.worst} frame time under SwiftShader: ${ms.toFixed(1)} ms`);
  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
