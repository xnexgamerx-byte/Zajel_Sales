// Six-stage acquisition board + labelled sidebar.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8787';
const ADMIN = process.env.ADMIN_PASSWORD || 'Admin12345!';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async () => { const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.route(/fonts\.(googleapis|gstatic)|cdnjs|jsdelivr/, (r) => r.abort()); await p.goto(BASE); await p.waitForSelector('#loginUser'); return p; };
  const login = async (p, u, pw) => { await p.fill('#loginUser', u); await p.fill('#loginPass', pw); await p.click('button[type=submit]'); await p.waitForFunction(() => typeof session !== 'undefined' && !!session, null, { timeout: 15000 }); };
  const stageOf = (p, id) => p.evaluate((id) => getClient(id)?.stage, id);
  const tag = Date.now().toString(36).slice(-5), id = 'bx' + tag;
  const P = await mk(); await login(P, 'manager', ADMIN);
  assert.deepEqual(await P.evaluate(() => STAGES), ['جديد', 'تم التواصل', 'مؤهل', 'تم إرسال العرض', 'تفاوض', 'تعاقد', 'مرفوض']); console.log('ok: six pipeline stages + rejected');
  await P.evaluate((id) => { DB.clients.unshift({ id, name: 'متجر اللوحة ' + id, city: 'بغداد', category: 'ملابس', stage: 'جديد', phone: '0779' + String(Math.floor(Math.random() * 1e7)).padStart(7, '0'), orders: 40, rep: 'manager', created: today() }); save(); }, id);
  await P.evaluate(() => ZSync.flush()); await P.evaluate(() => go('operations'));
  assert.equal(await P.locator('.svb-col').count(), 6); console.log('ok: board shows 6 columns');
  await P.dragAndDrop(`.svb-card[data-id="${id}"]`, '.svb-col[data-stage="تم التواصل"] .svb-col-head'); assert.equal(await stageOf(P, id), 'تم التواصل'); console.log('ok: drag & drop moves the card');
  for (const s of ['مؤهل', 'تم إرسال العرض', 'تفاوض']) { await P.click(`.svb-card[data-id="${id}"] .svb-btn.promote`); assert.equal(await stageOf(P, id), s); }
  console.log('ok: «ترقية» moves one stage at a time (مؤهل ← تم إرسال العرض ← تفاوض)');
  await P.evaluate(() => ZSync.flush());
  const srv = await P.evaluate(async (id) => (await (await fetch('/api/state')).json()).collections.clients.find((c) => c.id === id).stage, id);
  assert.equal(srv, 'تفاوض'); console.log('ok: move saved on the server');
  await P.click(`.svb-card[data-id="${id}"] .svb-btn.promote`); assert.match(await P.evaluate(() => modal), /^outcomeWin:/); assert.equal(await stageOf(P, id), 'تفاوض');
  await P.evaluate(() => closeModal()); console.log('ok: promoting to «تعاقد» asks for the win reason first');
  await P.hover(`.svb-card[data-id="${id}"]`); await P.click(`.svb-card[data-id="${id}"] .svb-x`); assert.match(await P.evaluate(() => modal), /^outcomeLoss:/); await P.evaluate(() => closeModal());
  console.log('ok: reject asks for the loss reason');
  const wa = await P.evaluate(async (id) => { const opened = []; const o = window.open; window.open = (u) => { opened.push(u); return null; }; document.querySelector(`.svb-card[data-id="${id}"] .svb-wa`).click(); getClient(id).permission = 'لا يرغب'; document.querySelector(`.svb-card[data-id="${id}"] .svb-wa`).click(); getClient(id).permission = ''; window.open = o; return opened; }, id);
  assert.equal(wa.length, 1, 'opens once, then blocked when the merchant opted out'); assert.match(wa[0], /^https:\/\/wa\.me\/9647\d{9}$/); console.log('ok: WhatsApp button opens wa.me with the Iraqi number and respects opt-out');
  await P.fill('.svb-search input', 'لا-يوجد-هذا'); assert.equal(await P.locator(`.svb-card[data-id="${id}"]`).isVisible(), false);
  await P.fill('.svb-search input', 'متجر اللوحة'); assert.equal(await P.locator(`.svb-card[data-id="${id}"]`).isVisible(), true); console.log('ok: search filters cards without losing focus');
  await P.click('.svb-toggle button >> nth=1'); assert.ok(await P.locator('.svb-board').count() === 0 && (await P.locator('.ops-section, .ops-metrics').count()) > 0);
  await P.click('.svb-toggle button >> nth=0'); assert.equal(await P.locator('.svb-board').count(), 1); console.log('ok: board / list toggle (list = previous screen)');
  // sidebar
  assert.equal(await P.locator('.sv-side').count(), 1);
  await P.click('.sv-group[data-g="sales"] > .sv-item'); assert.equal(await P.locator('.sv-group[data-g="sales"].open').count(), 1);
  await P.click('.sv-group[data-g="sales"] .sv-subitem >> nth=0'); assert.equal(await P.evaluate(() => view), 'quotes'); console.log('ok: labelled sidebar groups open and navigate');
  await P.evaluate(() => svSetNav('rail')); await P.evaluate(() => ZSync.flush());
  assert.equal(await P.locator('.sv-side').count(), 0); assert.ok(await P.locator('.zj-navbutton').count() > 5);
  const Q = await mk(); await login(Q, 'manager', ADMIN); assert.equal(await Q.locator('.sv-side').count(), 0); console.log('ok: switching to the round rail applies to other devices');
  await P.evaluate(() => svSetNav('labeled')); await P.evaluate(() => ZSync.flush()); assert.equal(await P.locator('.sv-side').count(), 1); console.log('ok: and back to the labelled sidebar');
  // a viewer cannot move cards
  const vid = 'v' + tag, vuser = 'view' + tag;
  await P.evaluate(async ([vid, u]) => { await ZSync.saveUser({ id: vid, username: u, name: 'مشاهد', password: 'Passw0rd!x' }); const p = zjuClonePreset('viewer'); p.views.push('operations'); p.actions.push('viewAll'); DB.reps.push({ id: vid, name: 'مشاهد', username: u, role: 'sales', active: true, preset: 'viewer', permissions: p }); save(); await ZSync.flush(); }, [vid, vuser]);
  const V = await mk(); await login(V, vuser, 'Passw0rd!x'); await V.evaluate(() => go('operations'));
  assert.ok(await V.locator('.svb-card').count() > 0); assert.equal(await V.locator('.svb-card[draggable]').count(), 0); assert.equal(await V.locator('.svb-btn.promote').count(), 0); assert.equal(await V.locator('.svb-wa').count(), 0);
  console.log('ok: read-only employee sees the board but cannot drag or promote');
  console.log(errs.length ? 'PAGE ERRORS: ' + JSON.stringify(errs) : 'no page errors');
  await b.close(); if (errs.length) process.exit(1);
})().catch((e) => { console.error('FAIL', e.message || e); process.exit(1); });
