// Serenity dashboard: numbers match the data and every control works.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8787';
const ADMIN = process.env.ADMIN_PASSWORD || 'Admin12345!';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  p.on('pageerror', (e) => errs.push(e.message)); await p.route(/fonts\.(googleapis|gstatic)|cdnjs|jsdelivr/, (r) => r.abort());
  await p.goto(BASE); await p.waitForSelector('#loginUser');
  await p.fill('#loginUser', 'manager'); await p.fill('#loginPass', ADMIN); await p.click('button[type=submit]');
  await p.waitForFunction(() => typeof session !== 'undefined' && !!session);
  await p.evaluate(() => { go('dashboard'); });
  assert.equal(await p.locator('.sv-dash .sv-card').count(), 4); assert.ok(await p.locator('.sv-art svg').count() === 1);
  const shown = await p.evaluate(() => +document.querySelector('.sv-card .sv-num strong').textContent.replace(/,/g, ''));
  assert.equal(shown, await p.evaluate(() => assigned().length)); console.log('ok: merchant count matches the data');
  const openTasks = await p.evaluate(() => DB.tasks.filter((t) => !t.done).length);
  assert.equal(await p.evaluate(() => +[...document.querySelectorAll('.sv-card')][3].querySelector('.sv-num strong').textContent.replace(/,/g, '')), openTasks); console.log('ok: follow-up count matches the data');
  await p.click('.sv-chip >> nth=0'); assert.equal(await p.evaluate(() => [view, stageFilter].join('|')), 'clients|جديد'); console.log('ok: stage chip opens merchants filtered');
  await p.click('.sv-back'); assert.equal(await p.evaluate(() => view), 'dashboard'); console.log('ok: back button returns');
  await p.click('.sv-pager button >> nth=1'); const v2 = await p.evaluate(() => view); assert.notEqual(v2, 'dashboard'); await p.evaluate(() => go('dashboard')); console.log('ok: pager moves to the next section (' + v2 + ')');
  await p.click('.sv-plus'); assert.equal(await p.evaluate(() => modal), 'newClient'); await p.evaluate(() => closeModal()); console.log('ok: + opens new merchant');
  await p.click('.sv-minus'); assert.equal(await p.evaluate(() => view), 'tasks'); await p.evaluate(() => go('dashboard'));
  for (const [i, to] of [[0, 'clients'], [1, 'operations'], [2, 'contracted'], [3, 'tasks']]) { await p.click(`.sv-card >> nth=${i} >> .sv-card-go`); assert.equal(await p.evaluate(() => view), to); await p.evaluate(() => go('dashboard')); }
  console.log('ok: card arrows open their screens');
  const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); assert.equal(ov, false); console.log('ok: no horizontal overflow');
  console.log(errs.length ? 'PAGE ERRORS: ' + JSON.stringify(errs) : 'no page errors');
  await b.close(); if (errs.length) process.exit(1);
})().catch((e) => { console.error('FAIL', e.message || e); process.exit(1); });
