/* ui-check (browser): title -> map -> hole -> result -> next -> card, with no words and no tap
   target under 64 px anywhere; ten course tabs, 18 holes per course; locked holes and courses
   boink; a course's last hole opens its card, which totals 18 holes and leads to the next
   course; the speaker toggle persists. Title -> worlds -> world map -> course map -> hole. */
'use strict';
const { check, done, open, fresh, visibleLetters, smallTargets } = require('./lib.cjs');
const tap = (page, id) => page.evaluate(i => document.getElementById(i).click(), id);
const sinkFrom = `(x, z) => { loopPaused = true; play.ball = newBall(play.hole, x, z); beginPutt(Math.atan2(play.hole.cup[0] - x, play.hole.cup[1] - z) * 180 / Math.PI, 0); for (let i = 0; i < 400 && play.phase !== 'done'; i++) advance(1 / 60); }`;
const sinkHere = `(() => { const h = play.hole; (${sinkFrom})(h.cup[0], h.cup[1] - 0.2); })()`;

(async () => {
  const { browser, page, errors } = await open();
  await fresh(page);
  await page.waitForTimeout(300);
  const first = await page.evaluate(() => playable()[0]), count = await page.evaluate(() => playable().length);
  const smallText = (root = 'hole') => page.evaluate(root => {
    const out = [], w = document.createTreeWalker(document.getElementById(root), NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const el = n.parentElement; if (!n.nodeValue.trim() || !el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
      const svg = el.closest('svg'), k = svg ? svg.clientWidth / svg.viewBox.baseVal.width : 1, px = parseFloat(getComputedStyle(el).fontSize) * k; if (px < 20) out.push(n.nodeValue.trim() + '@' + px.toFixed(1)); }
    return out;
  }, root);
  const title = await page.evaluate(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch (e) {} } const r = titleGo.getBoundingClientRect(), o = homeCourses.getBoundingClientRect(); return { scene: currentScene, phase: play.phase, w: r.width, h: r.height, other: o.width * o.height }; });
  check('title: the course of the day with a big GO, the largest thing to press', title.scene === 'title' && title.phase === 'title' && title.w * title.h >= 120 * 120 && title.h >= 64 && title.w >= 240 && title.w * title.h > 1.5 * title.other, JSON.stringify(title));
  check('title: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0);

  /* home: seven buttons, none on top of another, each leading somewhere */
  const HOME = ['titleGo', 'homeCourses', 'homePlayers', 'homeShop', 'homeProfile', 'homeSet', 'dailyBtn'];
  const homeBox = await page.evaluate(ids => { const rs = ids.map(i => document.getElementById(i).getBoundingClientRect()), bad = [];
    rs.forEach((a, i) => { if (Math.min(a.width, a.height) / stageScale < 87.9) bad.push(ids[i] + ' small'); rs.forEach((b, j) => { if (j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(ids[i] + '/' + ids[j]); }); }); return bad; }, HOME);
  check('home: seven buttons of 88 stage px or more, none overlapping', homeBox.length === 0, homeBox.join());
  check('home: no numeral under 20 stage px', (await smallText('title')).length === 0, (await smallText('title')).join());
  const leads = await page.evaluate(ids => ids.slice(1).map(i => { showTitle(); document.getElementById(i).click(); const r = i + ':' + (settings.classList.contains('show') ? 'settings' : currentScene); settings.classList.remove('show'); return r; }), HOME);
  check('home: the rows lead to the worlds, the options, the shop, the profiles and the daily', leads.join() === 'homeCourses:worlds,homePlayers:settings,homeShop:shop,homeProfile:profiles,homeSet:settings,dailyBtn:hole', leads.join());
  /* home is a photograph; every hole opened from it sits where the hand wants it */
  const seat = await page.evaluate(() => { const was = progress.hand, out = {}; for (const hand of ['R', 'L']) { setHand(hand); showTitle(); goHole(playable()[0] + '-1'); out[hand] = camera.view.offsetX; } setHand(was); showTitle(); return out; });
  check('a hole opened from home is framed for the hand', seat.R === 60 && seat.L === -60, JSON.stringify(seat));
  /* home's picture gathers look by look, then rests as a still; settle() takes it to the end */
  await page.evaluate(() => { window.settle = () => { homeWait = 0; for (let i = 0; i < 200 && !homeRest; i++) homeFrame(1); return homeRest; }; });
  /* the options over home: the other hand leaves the picture where it stands, and the next hole sits for that hand */
  const swap = await page.evaluate(() => { const was = progress.hand, out = {};
    for (const [from, to, b] of [['R', 'L', handL], ['L', 'R', handR]]) { setHand(from); showTitle(); settle(); const key = homeKey; homeSet.click(); b.click(); const same = homeRest && homeKey === key && homeView.classList.contains('on'); setClose.click(); goHole(playable()[0] + '-1'); out[to] = [progress.hand, same, camera.view.offsetX].join(); }
    setHand(was); showTitle(); return out; });
  check('changing hand from home leaves its picture alone, and the next hole is framed for the new hand', swap.L === 'L,true,-60' && swap.R === 'R,true,60', JSON.stringify(swap));
  /* neon from there: the picture is taken again by night with the sheet still open, the same hole, and the old one stands until the new one shows;
     under reduced motion too, where only the finished picture is shown */
  const lit = [];
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion });
    lit.push(await page.evaluate(() => { const was = progress.neon; setNeon(false); showTitle(); settle(); homeSet.click();
      const night = () => !!holeGroup.getObjectByName('neonDrift'), at = play.hole.key, seen = [];
      for (let i = 0; i < 2; i++) { neonSet.click(); const held = !homeRest && homeView.classList.contains('on'); settle(); seen.push([held, night(), homeRest, homeView.classList.contains('on'), play.hole.key === at, play.phase, currentScene, settings.classList.contains('show')].join()); }
      setClose.click(); setNeon(was); showTitle(); return seen.join(' '); }));
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  check('neon from home takes the picture again behind the options, which stay open', lit.every(l => l === 'true,true,true,true,true,title,title,true true,false,true,true,true,title,title,true'), JSON.stringify(lit));
  /* it comes into focus and rests: sharp at once, whole after its last look, then nothing is drawn, its memory is freed, and coming back is instant */
  const focus = await page.evaluate(() => { const out = {}, real = heroStart; let looks = 0, drawn = 0, freed = 0, taken = 0;
    heroStart = (...a) => { const s = real(...a); taken++; return { step() { looks++; return s.step(); }, draw() { drawn++; s.draw(); }, end() { freed++; s.end(); } }; };
    const pix = () => { const d = homeView.getContext('2d').getImageData(0, 0, homeView.width, homeView.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4004) seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return seen.size; };
    homeKey = ''; showTitle(); homeWait = 0; homeFrame(1); out.first = [looks, drawn, homeRest].join(); settle(); out.whole = [looks === HOME_LOOKS, drawn === looks, freed, homeShot === null].join(); out.colours = pix();
    const at = looks; for (let i = 0; i < 50; i++) homeFrame(1); out.rests = looks === at;
    showWorlds(); out.left = !homeView.classList.contains('on'); showTitle(); homeFrame(1); out.back = [looks === at, homeView.classList.contains('on'), homeRest].join();
    homeKey = ''; showTitle(); homeWait = 0; homeFrame(1); homeFrame(1); const f = freed; goHole(playable()[0] + '-1'); out.midway = [freed === f + 1, homeShot === null, !stage.classList.contains('unlit'), play.hole.key === play.key].join();
    showTitle(); homeWait = 0; homeFrame(1); homeEnd(); homeFrame(1); out.hole = play.hole.key === carryOn();
    heroStart = real; settle(); return out; });
  check('home comes into focus one look at a time, then rests as a still and frees its memory', focus.first === '1,1,false' && focus.whole === 'true,true,1,true' && focus.colours > 12 && focus.rests, JSON.stringify(focus));
  check('home comes back at once, and leaving it halfway stops the picture and keeps the hole', focus.left && focus.back === 'true,true,true' && focus.midway === 'true,true,true,true' && focus.hole, JSON.stringify(focus));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const calm = await page.evaluate(() => { const real = heroStart; let drawn = 0; heroStart = (...a) => { const s = real(...a), d = s.draw; s.draw = () => { drawn++; d(); }; return s; }; homeKey = ''; showTitle(); settle(); heroStart = real; return drawn; });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  check('with reduced motion home shows only the finished picture', calm === 1, String(calm));
  /* another window size: the old picture stands until the sharper one has its first look, and not after it. Asked as the size changes and
     look by look from there: after a wait in milliseconds it depended on the machine which of the two was up */
  await page.evaluate(() => { window.sized = null; const on = () => homeView.classList.contains('on');
    addEventListener('resize', () => { const out = { held: on() && !homeRest && !homeShot }; homeWait = 0; homeFrame(1); out.handed = !on() && homeN === 1; settle();
      window.sized = Object.assign(out, { fits: homeView.width === view.width && homeView.height === view.height, rest: homeRest && on() }); }, { once: true }); });
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForFunction(() => window.sized);
  const sized = await page.evaluate(() => window.sized);
  await page.setViewportSize({ width: 1024, height: 768 }); await page.waitForTimeout(300);
  check('home takes its picture again for another window size', sized.held && sized.handed && sized.fits && sized.rest, JSON.stringify(sized));
  /* every bar holds what is on it: no segment over another, none past the bar, nothing past its segment, even with a big purse */
  const bars = await page.evaluate(() => { const keep = JSON.stringify(progress), bad = [], r = e => e.getBoundingClientRect();
    const look = (name, bar) => { const segs = [...bar.children].filter(e => e.getClientRects().length), b = r(bar);
      segs.forEach((s, i) => { const a = r(s); if (a.left < b.left - 1 || a.right > b.right + 1) bad.push(name + ' ' + i + ' leaves the bar'); if (i && a.left < r(segs[i - 1]).right - 1) bad.push(name + ' ' + i + ' on ' + (i - 1));
        for (const k of [...s.children].flatMap(c => c.matches('.ft, .sg') ? [...c.children] : [c])) if (k.getClientRects().length && !k.classList.contains('tk') && (r(k).left < a.left + 3 || r(k).right > a.right - 3)) bad.push(name + ' ' + (s.id || i) + ' overflows'); }); };
    progress.coins = 128655; progress.daily = { d: dayStr(), streak: 128 }; progress.players = 4; for (const c of playable()) for (const h of WORLDS[c].holes) { progress.holes[h.key] = { best: 3, stars: 3 }; progress.lost[h.key] = 1; }
    updatePlayers(); showTitle(); look('home', document.querySelector('#title .bar'));
    showMap(playable()[0]); look('map', mapBar); progress.players = 1; updatePlayers(); showMap(playable()[0]); look('map', mapBar); showCard(playable()[0]); look('card', document.querySelector('#card .bar'));
    progress = JSON.parse(keep); saveProgress(); updatePlayers(); showTitle(); return bad; });
  check('no bar is overfull: its segments never overlap and hold what is on them', bars.length === 0, bars.join());
  /* the number and the character stand on the ground under the flag, either side of it; their pictures are taken once, and then nothing at all is drawn */
  await page.evaluate(() => { window.settleCast = () => { let n = 0; for (; n < 60 && (castDue(0) || castDue(1)); n++) { castRest = castSlow = 0; castTake(0); } for (let i = 0; i < 90; i++) castFrame(1 / 30); return n; }; });
  const crew = await page.evaluate(() => { const real = castArt, r = renderer.render, out = {}, box = a => { const s = stage.getBoundingClientRect(), b = a.el.getBoundingClientRect(); return [(b.left - s.left) / stageScale, (b.top - s.top) / stageScale, (b.right - s.left) / stageScale, (b.bottom - s.top) / stageScale]; }; let taken = 0, drawn = 0; castArt = o => { taken++; return real(o); };
    castPics.clear(); showTitle(); settle(); settleCast(); out.first = taken; out.poses = new Set(cast.flatMap(a => a.needs.flat())).size; const [num, who] = cast, a = box(num), b = box(who);
    out.text = num.text + '/' + carryOn().split('-')[1]; out.w = [num.w, who.w, castOf(carryOn().split('-')[0])].join(); out.sides = Math.abs((600 - num.x) - (who.x - 600)) < 1; out.feet = Math.abs(a[3] - b[3]) < 1 && a[3] < 572 - 8 && Math.min(a[1], b[1]) > 112 + 8;
    out.seen = cast.every(a => [...a.el.children].every(c => c.width > 100 && Number(c.style.opacity) > 0.5)); out.ground = Math.abs(num.y - BIG.y) < 1;
    showWorlds(); showTitle(); settleCast(); out.kept = taken === out.first || taken - out.first;
    renderer.render = (...x) => { drawn++; return r.apply(renderer, x); }; let now = performance.now(); for (let i = 0; i < 40; i++) stepFrame(now += 16); renderer.render = r; out.drawn = drawn;
    const me = cast[1], where = currentScene; me.el.click(); out.hop = me.hop === me.t && sfxLog[sfxLog.length - 1] === 'hop' && currentScene === where; castFrame(0.3); out.up = /translateY\(-[1-9]/.test(me.el.lastChild.style.transform); out.big = Math.min(me.wide, me.tall) >= 88;
    const at = taken; goHole(playable()[0] + '-1'); play.intro = null; for (let i = 0; i < 30; i++) stepFrame(now += 16); out.hole = cast.length === 0 && taken === at; castArt = real; showTitle(); return out; });
  check('home: the number and the world\'s character stand on one ground line either side of the flag, clear of the bar and the top row', crew.sides && crew.feet && crew.ground && crew.seen && crew.text.split('/')[0] === crew.text.split('/')[1] && new Set(crew.w.split(',')).size === 1, JSON.stringify(crew));
  check('their pictures are taken once and kept, never on a hole, and at rest nothing is drawn in 3D', crew.first === crew.poses && crew.poses > 2 && crew.kept === true && crew.drawn === 0 && crew.hole, JSON.stringify(crew));
  check('the character hops at a touch, and does nothing else', crew.hop && crew.up && crew.big, JSON.stringify(crew));
  /* with a save, play goes straight on: the next hole for one, the course from its first tee for a party */
  const on = await page.evaluate(() => { const keep = JSON.stringify(progress), f = playable()[0], out = {};
    for (const n of [1, 2, 3]) recordHole(progress, f + '-' + n, 2, 2); saveProgress(); showTitle();
    const stands = () => cast.find(a => a.text && homeCast.contains(a.el)).text; out.shown = stands(); out.behind = play.hole.key === f + '-4'; titleGo.click(); out.solo = play.key + '/' + party.on;
    setPlayers(3); endParty(); showTitle(); out.balls = titleGo.querySelectorAll('.pball').length; out.tee = stands(); titleGo.click(); out.many = play.key + '/' + party.on;
    endParty(); progress = JSON.parse(keep); saveProgress(); updatePlayers(); showTitle(); return out; });
  check('home: play carries on from the next hole, or tees the course off as a party', on.shown === '4' && on.behind && on.solo === first + '-4/false' && on.balls === 3 && on.tee === '1' && on.many === first + '-1/true', JSON.stringify(on));
  await page.evaluate(() => { localStorage.clear(); });
  await fresh(page);
  await tap(page, 'titleGo');
  const prof = await page.evaluate(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch (e) {} } return { scene: currentScene, cards: profileRow.querySelectorAll('.pcard').length, empty: profileRow.querySelectorAll('.pcard.empty').length, bins: profileRow.querySelectorAll('.bin').length }; });
  check('profiles: three save slots, all new on a fresh install', prof.scene === 'profiles' && prof.cards === 3 && prof.empty === 3 && prof.bins === 0, JSON.stringify(prof));
  check('profiles: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  await page.evaluate(() => profileRow.querySelectorAll('.pcard')[0].click());
  const tee = await page.evaluate(() => ({ scene: currentScene, key: play.key, slot, first: playable()[0] + '-1' }));
  check('a new profile tees off on world 1, course 1, hole 1', tee.scene === 'hole' && tee.key === tee.first && tee.slot === 1, JSON.stringify(tee));
  await page.evaluate(() => showWorlds());
  const worlds = await page.evaluate(() => ({ scene: currentScene, cards: worldGrid.children.length, locked: worldGrid.querySelectorAll('.locked').length }));
  check('worlds: ten world cards, only the first open', worlds.scene === 'worlds' && worlds.cards === 10 && worlds.locked === 9, JSON.stringify(worlds));
  check('worlds: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  /* the board is finished before any photograph is: the ten numbers, their characters and the stars are there */
  await page.evaluate(() => { window.settleCast = () => { let n = 0; for (; n < 60 && (castDue(0) || castDue(1)); n++) { castRest = castSlow = 0; castTake(0); } for (let i = 0; i < 90; i++) castFrame(1 / 30); return n; }; });
  const bare = await page.evaluate(() => { stills.clear(); showWorlds();
    const none = courseStill(1) === null; settleCast(); const still = cast.map(a => a.el.lastChild.style.transform).join(); castFrame(0.4);
    return { none, moved: cast.map(a => a.el.lastChild.style.transform).filter((t, i) => t !== still.split(/,(?=scale|translate)/)[i]).length, bad: [...worldGrid.children].filter((b, i) => { const on = cast.filter(a => b.contains(a.el)), [num, who] = on; return on.length !== 2 || num.text !== String(i + 1) || who.w !== i + 1 || num.y !== who.y || !on.every(a => a.up && a.el.lastChild.width > 60) || !b.querySelector('.tally .ic, .tally .star').getClientRects().length || b.querySelector('.still.on'); }).length }; });
  check('worlds look finished with no photograph: ten numbers with their characters, and only the open world\'s breathes', bare.none && bare.bad === 0 && bare.moved === 1, JSON.stringify(bare));
  await page.waitForFunction(() => stills.size > 0, null, { timeout: 60000 });
  const hung = await page.evaluate(() => { const c = [...stills.keys()][0], cv = worldGrid.querySelector(`.still[data-c="${c}"]`), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4004) seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4);
    return { c, on: cv.classList.contains('on'), colours: seen.size, size: [courseStill(c).width, courseStill(c).height].join() }; });
  check('an open world is photographed first, and the picture lands in its window', hung.c === 1 && hung.on && hung.colours > 8 && hung.size === '760,840', JSON.stringify(hung));
  check('worlds: no numeral under 20 stage px', (await smallText('worlds')).length === 0, (await smallText('worlds')).join());
  const rowHit = await page.evaluate(() => { const rs = [...worldGrid.children, ...[...worlds.children].filter(e => e !== worldGrid && e.getClientRects().length)].map(b => b.getBoundingClientRect()), bad = [];
    rs.forEach((a, i) => rs.forEach((b, j) => { if (j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(i + '/' + j); })); return bad; });
  check('nothing on the worlds board overlaps', rowHit.length === 0, rowHit.join());
  await page.evaluate(() => worldGrid.children[9].click());
  check('a locked world boinks and stays put', await page.evaluate(() => currentScene === 'worlds' && sfxLog.slice(-1)[0] === 'boink'));
  await page.evaluate(() => worldGrid.children[0].click());
  const wm = await page.evaluate(() => ({ scene: currentScene, nodes: worldNodes.children.length, want: coursesOf(playable()[0]).length, open: worldNodes.querySelectorAll('.cnode:not(.locked)').length, now: [...worldNodes.children].map(b => b.classList.contains('now') && !!b.querySelector('.play')).join() }));
  check('world map: a card per course, only course 1 open, the way in on it', wm.scene === 'world' && wm.nodes === wm.want && wm.open === 1 && wm.now === 'true,false,false', JSON.stringify(wm));
  check('world map: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  const wOverlap = await page.evaluate(() => {
    const rs = [...worldNodes.children, worldBack, trophyBtn, neonBtn, worldBadge, worldStars].map(b => b.getBoundingClientRect()), bad = [];
    rs.forEach((a, i) => rs.forEach((b, j) => { if (j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(i + '/' + j); }));
    return bad;
  });
  check('world map buttons never overlap', wOverlap.length === 0, wOverlap.join());
  await page.evaluate(() => worldNodes.children[0].click());
  const map = await page.evaluate(() => ({ scene: currentScene, nodes: holePath.querySelectorAll('.node').length, holes: WORLDS[mapWorld].holes.length,
    open: holePath.querySelectorAll('.node:not(.locked)').length }));
  check('course map: a node per hole, only hole 1 open', map.scene === 'map' && map.nodes === map.holes && map.open === 1, JSON.stringify(map));
  check('map: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  const overlap = await page.evaluate(() => {
    const rs = [...holePath.querySelectorAll('.node'), mapBack, mapBadge, mapStars, practiceBtn, mapLost, partyBtn, mapSum, teeBtn].filter(b => b.getClientRects().length).map(b => b.getBoundingClientRect()), bad = [];
    rs.forEach((a, i) => rs.forEach((b, j) => { if (j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(i + '/' + j); }));
    return bad;
  });
  check('map buttons never overlap each other', overlap.length === 0, overlap.join());

  /* the whole cell is the button: its corners hit it (a rounded outer corner may give one away) */
  const cols = await page.evaluate(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch (e) { /* endless */ } }
    return [...holePath.querySelectorAll('.node')].flatMap((n, i) => { const r = n.getBoundingClientRect(), w = r.width / stageScale, t = r.height / stageScale;
      const hit = [[r.left + 3, r.top + 3], [r.right - 3, r.top + 3], [r.left + 3, r.bottom - 3], [r.right - 3, r.bottom - 3]].filter(([x, y]) => n.contains(document.elementFromPoint(x, y))).length;
      return Math.abs(w - 1088 / 9) < 0.1 && Math.round(t) === 210 && hit >= 3 && !!n.querySelector('.lay svg') ? [] : [[i + 1, w, t, hit]]; }); });
  check('every map cell is one button, a ninth of the row by 210, with its layout drawn', cols.length === 0, JSON.stringify(cols));
  check('map: no numeral under 20 stage px', (await smallText('map')).length === 0, (await smallText('map')).join());
  const room = await page.evaluate(() => { const w = mapWorld; showMap(w); const seen = () => { const d = backdrop.getContext('2d').getImageData(0, 0, 600, 350).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4004) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; lo = Math.min(lo, l); hi = Math.max(hi, l); } return { lo, hi }; };
    const out = { shot: !!courseStill(w), of: roomPic, shown: backdrop.getClientRects().length > 0 }; Object.assign(out, seen()); showTitle(); out.home = backdrop.getClientRects().length > 0; showMap(w); return out; });
  check('the map stands in its own course: the photograph, blurred and dark, and none behind home', room.shot && room.of === 'still ' + first && room.shown && !room.home && room.hi > 20 && room.hi < 125 && room.hi > room.lo, JSON.stringify(room));
  await page.evaluate(() => teeBtn.click());
  check('the tee button starts the next hole', await page.evaluate(f => currentScene === 'hole' && play.key === f + '-1', first));
  await page.evaluate(() => showMap(playable()[0]));
  await page.evaluate(() => holePath.querySelectorAll('.node')[4].click());
  const boink = await page.evaluate(() => ({ scene: currentScene, world: mapWorld, log: sfxLog.slice(-1).join() }));
  check('a locked hole boinks and stays put', boink.scene === 'map' && boink.world === first && boink.log === 'boink', JSON.stringify(boink));

  await page.evaluate(() => holePath.querySelectorAll('.node')[0].click());
  check('hole 1 opens the hole scene', await page.evaluate(f => currentScene === 'hole' && play.key === f + '-1', first));
  check('hole scene: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  /* the HUD reads over snow, sand and sky: a scrim behind the top row, a tag that points at the flag, no small numerals */
  const hud = await page.evaluate(() => {
    play.intro = null; holeBanner.classList.remove('show'); loopPaused = true; renderFrame(0);
    const s = getComputedStyle(hole, '::before'), out = { scrim: s.backgroundImage.includes('gradient') && parseFloat(s.height) >= 120 && s.pointerEvents === 'none', tags: [] };
    for (const back of [0.9, 3, 99]) {
      /* from near the cup out to the tee: the flag in the middle of the frame, then past its top edge */
      const h = play.hole, dx = h.tee[0] - h.cup[0], dz = h.tee[1] - h.cup[1], k = Math.min(1, back / Math.hypot(dx, dz));
      play.ball = newBall(h, h.cup[0] + dx * k, h.cup[1] + dz * k); snapCamera(); camera.updateMatrixWorld(); updatePinTag();
      const c = new THREE.Vector3(h.cup[0], groundH(h, ...h.cup) + 0.12, h.cup[1]).project(camera), R = stage.getBoundingClientRect();
      const cy = R.top + (1 - c.y) / 2 * R.height, t = pinTag.getBoundingClientRect(), a = getComputedStyle(pinTag, '::after');
      out.tags.push({ shown: pinTag.classList.contains('show'), arrow: a.content !== 'none' && a.borderStyle !== 'none', over: pinTag.classList.contains('over'), want: cy < t.top });
    }
    return out;
  });
  check('a scrim sits behind the top of the HUD and takes no taps', hud.scrim, JSON.stringify(hud));
  check('the distance tag points at the flag, up or down as it lies', hud.tags.every(t => t.shown && t.arrow && t.over === t.want), JSON.stringify(hud));
  /* golf's units, said out loud on the tag: a flag, feet to the cup, inches up or down; and never under the swing pad */
  const far = await page.evaluate(() => {
    const out = { said: [], hit: [] }, say = () => [...pinTag.querySelectorAll('span, i')].filter(e => e.getClientRects().length && !e.children.length && e.textContent).map(e => e.textContent).join(' '), was = play.hole;
    const flat = makeHole({ tee: [0, 0.5], cup: [0, 7.6], shape: rect(-1.2, 0, 1.2, 9) }), high = makeHole({ tee: [0, 0.5], cup: [0, 7.6], shape: rect(-1.2, 0, 1.2, 9), tiers: [{ poly: rect(-1.2, 6, 1.2, 9), h: 0.41 }] });
    const at = (h, x, z) => { play.hole = h; play.ball = newBall(h, x, z); play.aim = Math.atan2(h.cup[0] - x, h.cup[1] - z) * 180 / Math.PI; snapCamera(); camera.updateMatrixWorld(); updatePinTag(); return pinTag.classList.contains('show'); };
    for (const [h, z] of [[flat, 0.5], [flat, 7.3], [flat, 7.52], [high, 0.5]]) { at(h, 0, z); out.said.push(say()); }
    out.flag = !!pinTag.querySelector(':scope > .ic use[href="#g-flag"]') && getComputedStyle(pinTag.querySelector(':scope > .ic')).display !== 'none'; out.aria = pinTag.getAttribute('aria-label');
    for (const hand of ['R', 'L']) { hole.classList.toggle('lefty', hand === 'L'); for (let a = -60; a <= 60; a += 4) { if (!at(high, 0, 0.5)) continue; play.aim = a; snapCamera(); camera.updateMatrixWorld(); updatePinTag(); if (!pinTag.classList.contains('show')) continue; const t = pinTag.getBoundingClientRect(), p = swingPad.getBoundingClientRect(), s = stage.getBoundingClientRect(); if (t.right > p.left - 7 && t.left < p.right + 7 || t.left < s.left || t.right > s.right) out.hit.push(hand + a); } }
    hole.classList.toggle('lefty', progress.hand === 'L'); play.hole = was; play.ball = newBall(was, ...was.tee); snapCamera(); updatePinTag(); return out;
  });
  check('the distance tag is a flag and feet, with inches up or down beside it on a slope', far.flag && far.said.join('|') === '23 FT|1 FT|1 FT|23 FT 16 IN' && far.aria === '23 feet to the cup, 16 inches up', JSON.stringify(far));
  check('the distance tag keeps clear of the swing pad and on the stage, for either hand', far.hit.length === 0, far.hit.join());
  const hudText = await page.evaluate(() => { mulliganBtn.classList.add('show'); hudMode.classList.add('show'); shotPanel.classList.add('show'); partyChip.classList.add('show'); partyChipBall.innerHTML = partyBall(3, 44); }).then(smallText);
  check('no HUD numeral is under 20 stage px', hudText.length === 0, hudText.join());
  /* everything the HUD can show at once: 88 stage px targets, nothing over anything, the pad on the player's side, the top bar fixed */
  const plates = await page.evaluate(() => {
    const box = e => { const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.width, r.height].map(v => Math.round(v / stageScale)); };
    const out = { small: [], over: [] };
    guideBtn.classList.add('show'); holeBanner.classList.remove('show');
    for (const hand of ['R', 'L']) for (const right of [hudMode, partyChip]) {
      setHand(hand); hudMode.classList.toggle('show', right === hudMode); partyChip.classList.toggle('show', right === partyChip);
      const list = [homeBtn, hudBug, mulliganBtn, right, hudLeft, hudAim, swingPad, shotPanel];
      const b = list.map(box); b.forEach((x, i) => b.forEach((y, j) => { if (j > i && x[0] < y[0] + y[2] && y[0] < x[0] + x[2] && x[1] < y[1] + y[3] && y[1] < x[1] + x[3]) out.over.push(hand + ':' + list[i].id + '/' + list[j].id); }));
      for (const t of [homeBtn, mulliganBtn, guideBtn, readBtn, viewBtn, aimL, aimR]) if (Math.min(...box(t).slice(2)) < 88) out.small.push(t.id);
      out[hand] = { bug: box(hudBug), pad: box(swingPad), left: box(hudLeft), aim: box(hudAim) };
    }
    setHand('R'); guideBtn.classList.remove('show');
    return out;
  });
  check('HUD: 88 px targets, nothing overlaps in either hand', plates.small.length === 0 && plates.over.length === 0, JSON.stringify(plates));
  check('HUD: the pad keeps its size and changes sides with the hand; the top bar stays', plates.R.pad.join() === '1056,316,120,360' && plates.L.pad.join() === '24,316,120,360' && plates.R.bug.join() === '128,24,264,88' && plates.L.bug.join() === plates.R.bug.join() && plates.R.aim[0] === 24 && plates.L.aim[0] === 1000, JSON.stringify(plates));
  const pips = await page.evaluate(() => { const was = play.round.strokes, par = play.hole.par, at = n => { play.round.strokes = n; updateHud(); return [hudPips.children.length, hudPips.querySelectorAll('.on').length, hudOver.querySelectorAll('.on').length, hudShotN.textContent].join('/'); };
    const out = [at(0), at(1), at(par), at(par + 1)]; play.round.strokes = was; updateHud(); return { out, want: [`${par}/0/0/1`, `${par}/1/0/2`, `${par}/${par}/0/${par + 1}`, `${par}/${par}/1/${Math.min(par + 2, par * 2)}`] }; });
  check('a pip per stroke of par fills as you play, and one more is outlined for each past it', pips.out.join() === pips.want.join(), JSON.stringify(pips));
  const intro = await page.evaluate(() => { goHole(play.key); const s = stage.getBoundingClientRect(), r = holeBanner.getBoundingClientRect(), h = play.hole;
    const out = { top: (r.top - s.top) / stageScale, shown: getComputedStyle(holeBanner).visibility, far: holeBannerFar.parentElement.textContent, want: Math.round(Math.hypot(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]) / 0.3048) + 'FT', dark: holeBannerMap.innerHTML.includes(NIGHT.felt), emblem: !!holeBannerCourse.querySelector('.ic use[href="#g-w' + worldOf(Number(play.key.split('-')[0])) + '"]'), pad: getComputedStyle(swingPad).visibility };
    skipIntro(); return out; });
  check('the hole introduces itself in a lower third: number, par, layout, distance, course', intro.shown === 'visible' && intro.top > 470 && intro.far === intro.want && intro.dark && intro.emblem, JSON.stringify(intro));
  await page.evaluate(() => { for (const e of [mulliganBtn, hudMode, shotPanel, partyChip]) e.classList.remove('show'); loopPaused = false; });
  await tap(page, 'homeBtn');
  check('home goes back to the map', await page.evaluate(() => currentScene === 'map'));

  /* finish hole 1 for real, then next */
  await page.evaluate(`goHole(playable()[0] + '-1'); ${sinkHere}`);
  check('result card: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0);
  const seen = ids => page.evaluate(l => l.filter(i => { const e = document.getElementById(i); return e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; }), ids);
  await page.evaluate(() => renderFrame(0));
  check('result card: one home button, not two', (await seen(['homeBtn', 'doneMap'])).join() === 'doneMap');
  const row = await page.evaluate(() => ['doneMap', 'doneRetry', 'doneNext'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left, r.right, Math.round(r.bottom)]; }));
  /* the scene gives way to its course's picture; the strokes stand in it, made of the world */
  const pose = async () => { await page.waitForFunction(() => doneState === 'on', null, { timeout: 60000 });
    return page.evaluate(() => { while (castDue(0)) { castRest = 0; castTake(0); } for (const a of document.getAnimations()) { try { a.finish(); } catch (e) {} } let hops = 0; for (let i = 0; i < 60; i++) { castFrame(1 / 30); hops += /translateY\(-[1-9]/.test(cast[cast.length - 1].el.lastChild.style.transform); }
      const box = e => { const s = stage.getBoundingClientRect(), r = e.getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top].map(v => v / stageScale); }, h = play.hole, d = play.round.score - h.par, [num, ...who] = cast, me = who[who.length - 1], a = box(num.el);
      const free = [doneMap, doneRetry, doneNext].every(b => { const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); });
      return { d, par: h.par, pic: homeView.classList.contains('on') && homeKey === homeOf(h.key.split('-')[0]), num: num.text === String(play.round.score) && num.x < 600, crowd: who.length, right: who.every(a => a.x > 600), mood: me.mood, last: me.el.lastChild.dataset.k.split('|')[1], hops, feet: Math.abs(num.y - me.y) <= 2,
        clear: a[3] + 8 <= box(holeDone.querySelector('.bar'))[1] && a[1] - 8 >= box(holeDone.querySelector('.where'))[3] && (!doneDiff.getClientRects().length || a[0] - 8 >= box(doneDiff)[2]), stars: Math.abs((box(holeDone.querySelector('.stars'))[0] + box(holeDone.querySelector('.stars'))[2]) / 2 - me.x) < 1,
        sheet: getComputedStyle(holeDone).backgroundColor + getComputedStyle(holeDone).boxShadow, hole: [...doneWhere.querySelectorAll('.lab')].map(e => e.textContent).join(), diff: doneDiff.textContent, want: rel(d), chip: doneDiff.getClientRects().length > 0, next: !!doneNext.querySelector('.lay') && doneNext.textContent.trim(), free, paper: !!paper, mute: getComputedStyle(doneFx).pointerEvents }; }); };
  const dock = await pose();
  check('the result stands in the course\'s picture with no sheet: the strokes left of the flag, clear of the bar, the top row and the chip, signed against par, the next hole drawn', dock.sheet === 'rgba(0, 0, 0, 0)none' && dock.pic && dock.num && dock.right && dock.feet && dock.clear && dock.stars && dock.hole === 'HOLE1,PAR' + dock.par && dock.diff === dock.want && dock.next === 'HOLE2', JSON.stringify(dock));
  check('home, again and next stand in one row, next the last', row[0][2] === row[1][2] && row[1][2] === row[2][2] && row[0][1] <= row[1][0] && row[1][1] <= row[2][0], JSON.stringify(row));
  const need = await page.evaluate(() => { const h = play.hole, was = play.round.score, keep = JSON.stringify(progress), out = [];
    for (const s of [h.par - 1, h.par, h.par + 1]) { play.round.score = s; finishHole(true); out.push([...holeDone.querySelectorAll('.star')].map(e => (e.classList.contains('on') ? '*' : e.classList.contains('next') ? e.textContent.trim() : '-')).join('')); }
    const want = ['***', '**' + (h.par - 1), '*' + h.par + '-']; play.round.score = was; progress = JSON.parse(keep); saveProgress(); finishHole(true); progress = JSON.parse(keep); saveProgress(); return { out, want }; });
  /* three leap with confetti under par, one waves at par, one slumps over it; the confetti never comes over a control */
  const moods = []; for (const by of [-1, 0, 1]) { await page.evaluate(by => { const keep = JSON.stringify(progress), was = play.round.score; play.round.score = play.hole.par + by; finishHole(true); progress = JSON.parse(keep); saveProgress(); play.round.was = was; }, by); moods.push(await pose()); }
  await page.evaluate(() => { const keep = JSON.stringify(progress); play.round.score = play.round.was; finishHole(true); progress = JSON.parse(keep); saveProgress(); });
  check('three leap and confetti flies under par, one stands by at par, one slumps over it', moods.map(m => [m.crowd, m.mood, m.last, m.paper, m.hops > 10, m.chip].join()).join(' ') === '3,yay,' + moods[0].last + ',true,true,true 1,idle,' + moods[1].last + ',false,' + (moods[1].hops > 10) + ',true 1,aww,aww,false,' + (moods[2].hops > 10) + ',true' && /yay|hop/.test(moods[0].last) && /idle|blink|wave/.test(moods[1].last) && moods.every(m => m.num && m.clear && m.feet), JSON.stringify(moods));
  check('nothing on the result covers a control', moods.every(m => m.free && m.mute === 'none'));
  check('the next star carries the strokes it takes', need.out.join() === need.want.join(), JSON.stringify(need));
  check('result card: no numeral under 20 stage px', (await smallText()).length === 0, (await smallText()).join());
  await tap(page, 'doneNext');
  check('next goes to hole 2', await page.evaluate(f => play.key === f + '-2' && currentScene === 'hole', first));
  await page.evaluate(() => { loopPaused = false; showMap(playable()[0]); });
  const m2 = await page.evaluate(() => { const n = holePath.querySelectorAll('.node')[0]; return { stars: n.querySelectorAll('.star.on').length, best: n.querySelector('.mk').textContent, open2: !holePath.querySelectorAll('.node')[1].classList.contains('locked'), next: holePath.querySelectorAll('.node')[1].classList.contains('next'), tee: teeBtn.textContent }; });
  check('map shows hole 1 stars and best, hole 2 open', m2.stars >= 2 && m2.best === '1' && m2.open2 && m2.next && m2.tee === 'HOLE2', JSON.stringify(m2));

  /* the card after the course's last hole */
  const card = await page.evaluate(`(() => {
    const w = playable()[0], hs = WORLDS[w].holes;
    for (const h of hs.slice(0, -1)) recordHole(progress, h.key, h.par, h.par);
    startHole(hs[hs.length - 1].key); play.round.strokes = 3; ${sinkHere};
    doneNext.click();
    const pars = hs.reduce((a, h) => a + h.par, 0), total = hs.reduce((a, h) => a + progress.holes[h.key].best, 0);
    return { scene: currentScene, cells: cardRow.querySelectorAll('.sc.me:not(.sub)').length, holes: hs.length, total: cardTotal.textContent, want: String(total), diff: cardDiff.textContent, wantDiff: rel(total - pars),
      next: getComputedStyle(cardNext).display !== 'none', worlds: progress.worlds.join(), second: playable()[1], c2: WORLDS[w + COURSE_STEP] ? w + COURSE_STEP : 0 };
  })()`);
  check('after the last hole the card shows every hole and the total', card.scene === 'card' && card.cells === card.holes && card.total === card.want, JSON.stringify(card));
  check('card shows strokes against par with a sign', card.diff === card.wantDiff, JSON.stringify(card));
  if (count > 1) check('the next course unlocked, the next world still shut; the card offers the course', card.worlds === [first].concat(card.c2 ? [card.c2] : []).join() && card.next, JSON.stringify(card));
  check('card: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0);
  if (count > 1) {
    await tap(page, 'cardNext');
    check('next opens the world map with the next course waiting', await page.evaluate(() => currentScene === 'world' && worldNodes.querySelectorAll('.cnode:not(.locked)').length >= 2));
  }

  await page.evaluate(() => showMap());
  /* one options sheet for home, the worlds and the map: players first, and it closes onto the scene that opened it */
  const opt = await page.evaluate(() => [['title', showTitle, homeSet], ['title', showTitle, homePlayers], ['worlds', showWorlds, setBtn], ['map', () => showMap(playable()[0]), partyBtn]].map(([want, go, b], i) => {
    go(); b.click(); const open = settings.classList.contains('show') && setPanel.getClientRects().length > 0, firstIn = setPanel.querySelectorAll('button:not(#setClose)')[0].id;
    if (i % 2) settings.click(); else setClose.click();
    return open && firstIn === 'partyN1' && !settings.classList.contains('show') && currentScene === want; }));
  check('options open over home, worlds and map, players first, and close back to them', opt.every(Boolean), opt.join());
  await page.evaluate(() => partyBtn.click());
  check('options: no words, no small targets, no numeral under 20 stage px', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0 && (await smallText('settings')).length === 0, JSON.stringify([await smallTargets(page), await smallText('settings')]));
  await tap(page, 'soundBtn');
  check('speaker toggle mutes and persists', await page.evaluate(() => JSON.parse(localStorage.getItem('puttx.v2')).sound === false && soundBtn.classList.contains('off')));

  /* base components: one face for the figures, a press that only shrinks, a focus ring that shows on glass and on the accent, stillness on request */
  await page.evaluate(() => { showWorlds(); document.activeElement.blur(); });
  await page.keyboard.press('Tab');
  const base = await page.evaluate(() => { const s = getComputedStyle(document.activeElement), t = getComputedStyle(stage);
    const press = [...document.styleSheets[0].cssRules].filter(r => /:active/.test(r.selectorText || '')).map(r => r.style.transform).join();
    return { on: document.activeElement.tagName, ring: s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor, gap: s.outlineOffset, dark: s.boxShadow.startsWith('rgb(13, 14, 16) 0px 0px 0px 3px'), face: t.fontFamily.split(',')[0], accent: 'rgb(' + ACCENT.match(/\w\w/g).map(h => parseInt(h, 16)).join(', ') + ')', press }; });
  /* the figures' font is in the page itself, carries every character a screen can show, and columns of numbers line up */
  const face = await page.evaluate(async () => { await document.fonts.load('40px Figures', '0'); const f = [...document.fonts].filter(x => x.family === 'Figures'), rule = [...document.styleSheets[0].cssRules].find(r => r instanceof CSSFontFaceRule).cssText;
    const x = document.createElement('canvas').getContext('2d'), wide = (font, c) => { x.font = '80px ' + font; return x.measureText(c).width; };
    const none = [...'0123456789+\u2212\u221e.,AEFHILNOPRSTUX'].filter(c => wide('Figures, monospace', c) === wide('monospace', c) && wide('Figures, serif', c) === wide('serif', c));
    showCard(playable()[0]); return { loaded: f.length === 1 && f[0].status === 'loaded', inlined: /url\("?data:font\/woff2;base64,/.test(rule), none, tnum: getComputedStyle(cardRow.querySelector('.sc.hd')).fontFeatureSettings, used: getComputedStyle(teeBtn).fontFamily === getComputedStyle(stage).fontFamily }; });
  check('one face for every figure, buttons included, inlined in the page and set in even columns', base.face === 'Figures' && face.loaded && face.inlined && face.none.length === 0 && face.used && /tnum/.test(face.tnum), JSON.stringify([base.face, face]));
  check('the keyboard\'s focus wears a ring of the accent over a dark one', base.on === 'BUTTON' && base.ring === 'solid 3px ' + base.accent && base.gap === '3px' && base.dark, JSON.stringify(base));
  check('a press shrinks a button and never shoves it', base.press.includes('scale(0.96)') && !/translate/.test(base.press), base.press);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const still = await page.evaluate(() => { const bad = []; for (const go of [showTitle, showProfiles, showWorlds, () => showWorld(playable()[0]), () => showMap(playable()[0]), openSettings, openShop, () => goHole(playable()[0] + '-1')]) { go(); for (const a of document.getAnimations()) bad.push(currentScene + ':' + (a.animationName || a.transitionProperty)); } settings.classList.remove('show'); return bad; });
  check('with reduced motion nothing on any screen animates', still.length === 0, still.join());
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  /* the kit: scores against par in golf's own signs, their marks, every glyph in the sprite */
  const kit = await page.evaluate(async () => {
    const box = document.createElement('div'); stage.append(box);
    const cls = (s, p) => { box.innerHTML = mark(s, p); return box.firstChild.className + ':' + box.textContent; };
    const out = { rel: [-3, 0, 2].map(rel).join(), marks: [[3, 3], [2, 3], [3, 5], [4, 3], [6, 3], [1, 2], [1, 5]].map(([s, p]) => cls(s, p)).join(), num: num(1240) + '|' + num(27) };
    const uses = [...new Set([...document.documentElement.innerHTML.matchAll(/href="#(g-[\w]+)"/g)].map(m => m[1]))];
    out.missing = uses.filter(id => !document.getElementById(id));
    out.emblems = playable().concat(BONUS, CLASSIC).filter(w => !document.getElementById('g-w' + w));
    out.empty = [...sprite.querySelectorAll('symbol')].filter(s => !s.children.length || !/^-?[\d.]+ -?[\d.]+ [\d.]+ 26$/.test(s.getAttribute('viewBox'))).map(s => s.id);
    const tall = e => Math.round(e.getBoundingClientRect().height / stageScale);
    /* a glyph's box ends where its ink does: drawn eight times over with room to spare, nothing falls outside and no side is empty */
    out.snug = []; for (const s of sprite.querySelectorAll('symbol')) { const v = s.getAttribute('viewBox').split(' ').map(Number), im = new Image(), c = document.createElement('canvas');
      im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v[0] - 2} ${v[1]} ${v[2] + 4} 26" width="${(v[2] + 4) * 8}" height="208" fill="none" stroke="#000" color="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><style>.s { fill: currentColor; stroke: none; }</style>${s.innerHTML}</svg>`); await im.decode();
      c.width = Math.round((v[2] + 4) * 8); c.height = 208; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, 208).data; let l = c.width, r = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 90) { const q = (i >> 2) % c.width; l = Math.min(l, q); r = Math.max(r, q + 1); }
      if (Math.abs(l / 8 - 2) > 0.4 || Math.abs((c.width - r) / 8 - 2) > 0.4) out.snug.push(s.id + ' ' + l / 8 + ' ' + (c.width - r) / 8); }
    box.innerHTML = I('home', 40); const g = box.firstChild; out.glyph = tall(g) + '/' + g.getAttribute('aria-hidden');
    box.innerHTML = emblem(14, 64); out.emblem = tall(box.firstChild) + box.querySelector('use').getAttribute('href');
    const h = holeAt(playable()[0] + '-1'), plain = holeMapSvg(h, 0), night = holeMapSvg(h, 0, NIGHT), day = holeMapSvg(h, 0, LIT);
    out.maps = night.includes(NIGHT.felt) && day.includes(LIT.felt) && !night.includes(LIT.felt) && night.includes('r="4.5" fill="' + NIGHT.tee + '"') && day.includes('r="4.5" fill="' + LIT.tee + '"') && plain === night && night !== day;
    box.style.cssText = '--ic: 30px'; box.innerHTML = [star(), star(false), coin(), gold(), tok()].join(''); out.drawn = [...box.children].map(tall);
    box.remove();
    return out;
  });
  check('scores against par read E, +2 and a true minus', kit.rel === '\u22123,E,+2', kit.rel);
  check('score marks: plain at par, under, two under, over, two over, and an ace', kit.marks === 'mk:3,mk b:2,mk e:3,mk o:4,mk d:6,mk b a:1,mk e a:1', kit.marks);
  check('thousands part with a comma', kit.num === '1,240|27', kit.num);
  check('every glyph used is in the sprite, with an emblem for every world', kit.missing.length === 0 && kit.emblems.length === 0 && kit.empty.length === 0, JSON.stringify(kit));
  check('a glyph\'s box is its ink across, so centring the box centres the drawing', kit.snug.length === 0, kit.snug.join());
  check('glyphs stand as tall as asked, and a course wears its world\'s emblem', kit.glyph === '40/true' && kit.emblem === '64#g-w4', JSON.stringify(kit));
  check('hole drawings take a palette, for glass and for the accent', kit.maps);
  check('star, coin, gold ball and token stand as tall as their row\'s icons', kit.drawn.every(n => n === 30), kit.drawn.join());

  /* a world's tint colours the X of the wordmark, the chosen card's outline; buttons and stars keep the accent, and under par is the scoreboard's red in every world */
  const tint = await page.evaluate(() => { const keep = JSON.stringify(progress), was = Object.assign({}, WORLD_TINT), T = 'rgb(18, 52, 86)', c = playable()[0], out = {}, bg = e => getComputedStyle(e).backgroundColor;
    for (const k in WORLD_TINT) delete WORLD_TINT[k]; WORLD_TINT[worldOf(c)] = '#123456'; for (const h of WORLDS[c].holes.slice(0, 3)) progress.holes[h.key] = { best: 1, stars: 3 };
    showTitle(); out.x = getComputedStyle(metalLogo.querySelector('b')).color === T && bg(titleGo) !== T;
    showWorld(worldOf(c)); const now = worldNodes.querySelector('.now'); out.ring = getComputedStyle(now).boxShadow.includes(T) && bg(now.querySelector('.play')) !== T && getComputedStyle(now.querySelector('.star')).fill !== T;
    goHole(c + '-1'); doneDiff.className = 'vs big under'; out.chip = getComputedStyle(doneDiff, '::before').backgroundColor === 'rgb(200, 16, 46)';
    for (const k in WORLD_TINT) delete WORLD_TINT[k]; Object.assign(WORLD_TINT, was); progress = JSON.parse(keep); saveProgress(); showMap(c); return out; });
  check('a world tints the wordmark\'s X and the chosen outline, and nothing you press; under par is red in all of them', tint.x && tint.ring && tint.chip, JSON.stringify(tint));

  /* arriving at the last hole without the earlier records (?hole=, or a gapped save) must not dead-end */
  const lastKey = await page.evaluate(() => { const hs = WORLDS[playable()[0]].holes; return hs[hs.length - 1].key; });
  await fresh(page, '?hole=' + lastKey);
  const gap = await page.evaluate(`(() => {
    const errs = []; addEventListener('error', e => errs.push(String(e.message)));
    ${sinkHere};
    try { doneNext.click(); } catch (e) { errs.push(e.message); }
    return { scene: currentScene, errs };
  })()`);
  check('the last hole without earlier records goes to the map instead of a broken card', gap.scene === 'map' && gap.errs.length === 0, JSON.stringify(gap));

  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
