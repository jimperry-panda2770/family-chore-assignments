'use strict';
// Offline use, the service worker and installing.
const fs = require('node:fs'), { test, expect, FOLDER, saved, sheet, title, enter, parent, go, tap, card } = require('./site.js'), { PASSWORD, data } = require('../samples.js'), { offlineFiles } = require('../../scripts/project.js');

test('every file is kept on the device, in this app’s own folder', async ({ page, site }) => {
  await site.open(page); await site.ready(page); const state = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready, kept = {}; for (const n of await caches.keys()) kept[n] = (await (await caches.open(n)).keys()).map(q => new URL(q.url).pathname).sort(); return { scope: new URL(r.scope).pathname, kept }; });
  const at = f => `/${FOLDER}/${f === './' ? '' : f}`; expect(state.scope).toBe(at('./')); expect(state.kept).toEqual({ [`chore-jar-${site.app.version}`]: offlineFiles(fs.readFileSync(`${site.root}/sw.js`, 'utf8')).map(at).sort() });
});
test('without a signal it opens, saves, and shows every screen and the privacy page', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); await context.setOffline(true); await page.reload(); await enter(page, 'Fern'); await card(page, 'Wash the dishes').getByRole('button', { name: 'I did it' }).click(); await page.reload(); await enter(page, 'Fern'); await expect(title(page)).toHaveText('1 chore to do today'); await tap(page, 'Done'); await parent(page);
  for (const t of ['Calendar', 'Pay', 'Reports', 'Set up', 'Review']) { await go(page, t); await expect(title(page)).toBeVisible(); } for (const name of ['Appearance', 'What’s new', 'Share this app', 'Put it on your phone', 'Feedback and rating', 'About this app']) { await tap(page, 'More'); await tap(page, name, false); await expect(page.locator('dialog[open] h2').last()).toHaveText(name === 'Feedback and rating' ? 'Feedback' : name); while (await page.locator('dialog[open]').count()) await page.keyboard.press('Escape'); }
  const second = await context.newPage(); await second.goto(`${site.url}?from=home`); await expect(second.locator('main h1')).toHaveText('Who’s here?'); await second.goto(`${site.url}privacy.html`); await expect(second.locator('h1')).toHaveText('Family Chore Assignments privacy');
});
test('a backup can be saved and brought back without a signal', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); await context.setOffline(true); await page.reload(); await parent(page, 'Set up'); await tap(page, /^Backup/, false); await sheet(page).locator('[name=a]').fill(PASSWORD); await sheet(page).locator('[name=b]').fill(PASSWORD); const [file] = await Promise.all([page.waitForEvent('download'), sheet(page).getByRole('button', { name: 'Save a backup' }).click()]), text = fs.readFileSync(await file.path());
  await expect.poll(async () => (await saved(page)).set.backup).toBe('2027-01-06'); await tap(page, /^Backup/, false); await tap(page, 'Bring back a backup'); await sheet(page).locator('[name=f]').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: text }); await sheet(page).locator('[name=p]').fill(PASSWORD); await tap(page, 'Bring it back'); await expect(sheet(page)).toBeHidden(); expect((await saved(page)).items).toEqual(data().items);
});

test('Chromium says the app can be installed', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); const tools = await context.newCDPSession(page), { errors, data: text } = await tools.send('Page.getAppManifest'); expect(errors).toEqual([]); expect(JSON.parse(text).name).toBe('Family Chore Assignments');
  const { installabilityErrors } = await tools.send('Page.getInstallabilityErrors'); expect(installabilityErrors.map(e => e.errorId).filter(id => id !== 'in-incognito')).toEqual([]); // tests always run in a private window
});

test('nothing is loaded from outside the app’s folder', async ({ page, site }) => { const asked = []; page.on('request', r => { if (r.url().startsWith('http')) asked.push(new URL(r.url()).pathname); }); await site.open(page); await site.ready(page); expect(asked.length).toBeGreaterThan(5); expect(asked.filter(p => !p.startsWith(`/${FOLDER}/`))).toEqual([]); });
