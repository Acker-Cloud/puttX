/* save-check (browser): progress persists under puttx.v2; corrupt, foreign or wrongly shaped
   data falls back to a fresh save without a console error. */
'use strict';
const { check, done, open, URL } = require('./lib.cjs');

(async () => {
  const { browser, page, errors } = await open();
  const reload = async () => { await page.goto(URL); await page.waitForFunction(() => window.booted === true); };

  await page.evaluate(() => { localStorage.clear(); progress = freshProgress(); recordHole(progress, playable()[0] + '-1', 2, 2); saveProgress(); });
  await reload();
  const kept = await page.evaluate(() => progress.holes[playable()[0] + '-1']);
  check('progress survives a reload', kept && kept.best === 2 && kept.stars === 2, JSON.stringify(kept));

  for (const [name, raw] of [['not json', '{oops'], ['wrong version', '{"v":7,"holes":{},"worlds":[1]}'], ['no worlds', '{"v":2,"holes":{}}'], ['null holes', '{"v":2,"holes":null,"worlds":[1]}'],
    ['bad hole entries', '{"v":2,"holes":{"1-1":{"best":"x","stars":9},"zz":3},"worlds":[1]}'], ['foreign worlds', '{"v":2,"holes":{},"worlds":[42,"a"]}']]) {
    await page.evaluate(r => localStorage.setItem('puttx.v2', r), raw);
    await reload();
    const p = await page.evaluate(() => ({ worlds: progress.worlds.join(), first: playable()[0], holes: Object.keys(progress.holes).length, sound: progress.sound }));
    check('corrupt save (' + name + ') loads as fresh', p.worlds === String(p.first) && p.holes === 0 && p.sound === true, JSON.stringify(p));
  }
  /* a v1 save (the old 27 holes) is left alone and the new game starts fresh */
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('puttx.v1', '{"v":1,"holes":{"1-1":{"best":1,"stars":3}},"worlds":[1,5],"sound":false}'); });
  await reload();
  const v1 = await page.evaluate(() => ({ holes: Object.keys(progress.holes).length, old: !!localStorage.getItem('puttx.v1') }));
  check('a v1 save starts the v2 game fresh and is not destroyed', v1.holes === 0 && v1.old, JSON.stringify(v1));
  /* three profiles: separate saves, the last one used comes back, erasing takes two taps */
  await page.evaluate(() => { localStorage.clear(); });
  await reload();
  const slots = await page.evaluate(() => {
    useSlot(1); recordHole(progress, playable()[0] + '-1', 2, 2); progress.coins = 40; saveProgress();
    useSlot(2); const fresh2 = Object.keys(progress.holes).length === 0 && progress.coins === 0;
    recordHole(progress, playable()[0] + '-1', 1, 2); recordHole(progress, playable()[0] + '-2', 1, 2); saveProgress();
    useSlot(1); const back1 = progress.holes[playable()[0] + '-1'].best === 2 && !progress.holes[playable()[0] + '-2'] && progress.coins === 40;
    useSlot(2);
    return { fresh2, back1, s1: slotSummary(1), s2: slotSummary(2), s3: slotSummary(3) };
  });
  check('each profile keeps its own save', slots.fresh2 && slots.back1 && slots.s1.stars === 2 && slots.s1.coins === 40 && slots.s2.stars === 6 && slots.s3 === null, JSON.stringify(slots));
  await reload();
  check('the last profile played comes back after a reload', await page.evaluate(() => slot === 2 && Object.keys(progress.holes).length === 2));
  const cont = await page.evaluate(() => {
    showProfiles();
    const gos = profileRow.querySelectorAll('.cont'), f = playable()[0];
    const label = gos[1] && gos[1].querySelector('.go .lab span').textContent;
    gos[0].click();
    return { n: gos.length, label, key: play.key, slot, scene: currentScene, want: f + '-2' };
  });
  check('a profile card carries on with one tap at its next unplayed hole', cont.n === 2 && cont.label === '3' && cont.key === cont.want && cont.slot === 1 && cont.scene === 'hole', JSON.stringify(cont));
  await page.evaluate(() => useSlot(2));
  const bin = await page.evaluate(() => {
    showProfiles();
    const bins = () => profileRow.querySelectorAll('.bin');
    const n0 = bins().length; bins()[0].click(); const armed = bins()[0].classList.contains('armed') && slotUsed(1);
    bins()[0].click();
    return { n0, armed, gone: slotSummary(1) === null, other: slotSummary(2) !== null, n1: bins().length, active: slot };
  });
  check('erasing a profile takes two taps and leaves the others alone', bin.n0 === 2 && bin.armed && bin.gone && bin.other && bin.n1 === 1 && bin.active === 2, JSON.stringify(bin));
  /* a tampered save: a best no round can score is pulled back to double par, huge tallies are capped,
     and fields the game never writes are dropped */
  const tamper = await page.evaluate(() => {
    const k = 'puttx.tamper', h = WORLDS[playable()[0]].holes[0];
    localStorage.setItem(k, JSON.stringify({ v: 2, phys: 4, holes: { [h.key]: { best: 1e21, stars: 3 } }, worlds: [playable()[0]], tally: { birdie: 1e21 }, junk: 'x'.repeat(1000) }));
    const p = loadProgress(k); repairExtras(p); localStorage.removeItem(k);
    return { best: p.holes[h.key].best, cap: capOf(h), birdie: p.tally.birdie, junk: 'junk' in p };
  });
  check('a tampered save is clamped to what play can make, and stray fields go', tamper.best === tamper.cap && tamper.birdie <= 99999 && !tamper.junk, JSON.stringify(tamper));
  /* ghosts are putt inputs: ones recorded before the last change of the resting ball and the obstacles (phys 4) go, bests and stars stay; this version's are kept */
  const ghosts = await page.evaluate(() => {
    const k = 'puttx.ghosts', h = WORLDS[playable()[0]].holes[0], load = phys => {
      localStorage.setItem(k, JSON.stringify({ v: 2, phys, holes: { [h.key]: { best: 2, stars: 2 } }, worlds: [playable()[0]], ghosts: { [h.key]: [[0, 0.5, 0], [0, 0.5, 0]] } }));
      const p = loadProgress(k); repairExtras(p); return { n: Object.keys(p.ghosts).length, best: p.holes[h.key].best, stars: p.holes[h.key].stars };
    };
    const out = { old: load(4), now: load(PHYS_VERSION) }; localStorage.removeItem(k); return out;
  });
  check('a ghost from before the holes were rebuilt goes, its best and stars stay, and a current ghost is kept', ghosts.old.n === 0 && ghosts.old.best === 2 && ghosts.old.stars === 2 && ghosts.now.n === 1, JSON.stringify(ghosts));
  /* how many play: kept with the save, per profile, and anything but 1 to 4 is one player */
  const counts = await page.evaluate(() => {
    const out = {}, k = 'puttx.players', f = playable()[0];
    for (const v of [1, 2, 3, 4, 0, 5, -1, 2.5, '3', null, [2], 1e21]) { localStorage.setItem(k, JSON.stringify({ v: 2, holes: {}, worlds: [f], players: v })); const p = loadProgress(k); repairExtras(p); out[JSON.stringify(v)] = p.players; }
    localStorage.setItem(k, JSON.stringify({ v: 2, holes: {}, worlds: [f] })); const old = loadProgress(k); repairExtras(old); out.old = old.players;
    localStorage.removeItem(k);
    useSlot(1); setPlayers(4); useSlot(2); out.two = progress.players; useSlot(1); out.one = progress.players; setPlayers(1); useSlot(2);
    return out;
  });
  check('the player count is kept per profile and a bad one is repaired to 1', [1, 2, 3, 4].every(n => counts[n] === n) && ['0', '5', '-1', '2.5', '"3"', 'null', '[2]', '1e+21', 'old', 'two'].every(k => counts[k] === 1) && counts.one === 4, JSON.stringify(counts));
  /* home mid-roll abandons the putt: nothing finishes behind the map, nothing is credited */
  const left = await page.evaluate(() => {
    const k = WORLDS[playable()[0]].holes[0].key, before = JSON.stringify(progress);
    goHole(k); play.intro = null; loopPaused = true;
    const [a, pw, t0] = play.hole.sol[0]; play.time = t0; beginPutt(a, pw);
    for (let i = 0; i < 6; i++) advance(1 / 60);
    const rolling = play.phase === 'roll';
    homeBtn.click();
    for (let i = 0; i < 1200; i++) advance(1 / 60);
    return { rolling, scene: currentScene, phase: play.phase, same: JSON.stringify(progress) === before };
  });
  check('leaving a hole mid-roll abandons the putt: no result is written behind the map', left.rolling && left.scene !== 'hole' && left.phase === 'idle' && left.same, JSON.stringify(left));
  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
