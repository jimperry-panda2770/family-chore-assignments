'use strict';
// A published update: it waits for a yes, keeps people's information, and a bad one does no harm.
const fs = require('node:fs'), path = require('node:path'), { test, expect, saved, everything, sheet } = require('./site.js'), { data } = require('../samples.js');
const NEXT = '99.1.0', look = page => page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()).catch(() => {})), version = page => page.evaluate(() => APP.version), HOME = data(), names = page => page.evaluate(() => caches.keys()), bar = page => page.locator('#update');

test('an update waits, says what it brings, and installs after a yes. Everything saved is still there', async ({ page, site }) => {
  await site.open(page, HOME); await site.ready(page); const before = await everything(page); site.publish(NEXT, 'A calmer Today.'); site.edit('app.js', "titled('Who’s here?')", "titled('Who is here?')"); await look(page); await expect(bar(page)).toContainText(`Update ready: ${site.app.version} to ${NEXT}`); await expect(bar(page)).toContainText('A calmer Today.');
  await page.reload(); expect(await version(page), 'reloading does not install it').toBe(site.app.version); await bar(page).getByRole('button', { name: 'Update now' }).click(); await expect(bar(page)).toContainText(`Updated to version ${NEXT}`); expect(await version(page)).toBe(NEXT); expect(await everything(page)).toEqual({ ...before, 'chore-jar.version': JSON.stringify(NEXT) }); expect((await names(page)).sort()).toEqual([`chore-jar-${NEXT}`]);
  await bar(page).getByRole('button', { name: 'OK' }).click(); await page.reload(); await expect(page.locator('main h1')).toHaveText('Who is here?'); await expect(bar(page)).toBeEmpty();
});

test('Later leaves everything alone', async ({ page, site }) => { await site.open(page, HOME); await site.ready(page); site.publish(NEXT); await look(page); await bar(page).getByRole('button', { name: 'Later' }).click(); await expect(bar(page)).toBeEmpty(); expect(await version(page)).toBe(site.app.version); await page.evaluate(() => Kit.ACTIONS.news()); await expect(sheet(page)).toContainText('Ready to install'); });

test('after the app is fully closed the update may finish, and it says so', async ({ page, context, site }) => {
  await site.open(page, HOME); await site.ready(page); site.publish(NEXT); await look(page); await expect(bar(page)).toContainText('Update ready'); await page.close(); const again = await context.newPage(); await again.clock.install({ time: new Date('2027-01-06T12:00:00') });
  await expect(async () => { await again.goto('about:blank'); await again.goto(site.url); expect(await version(again)).toBe(NEXT); }).toPass(); expect(await saved(again)).toEqual(HOME); expect(await saved(again, 'chore-jar.version')).toBe(NEXT);
});

test('an update that fails to download is dropped, the old version keeps working, and it tries again', async ({ page, context, site, errors }) => {
  await site.open(page, HOME); await site.ready(page); site.publish(NEXT); site.broken.add('app.js'); await look(page); await page.waitForTimeout(800); await expect(bar(page)).toBeEmpty(); await context.setOffline(true); await page.reload(); await expect(page.locator('.kid').first()).toBeVisible(); expect(await version(page)).toBe(site.app.version); await context.setOffline(false);
  site.broken.clear(); await look(page); await expect(bar(page)).toContainText('Update ready'); errors.length = 0; // the browser reports the failed download as an error
});

test('new files are never mixed with old ones, even when the browser has its own copies', async ({ browser, site }) => {
  // Blocking the internet turns off the browser's own file copies, so this test opens a separate window that keeps them.
  const context = await browser.newContext(), page = await context.newPage(); await site.open(page, HOME); await site.ready(page); site.publish(NEXT); fs.appendFileSync(path.join(site.root, 'kit.css'), '\n.kid { letter-spacing: 7px !important; }\n'); expect(await page.evaluate(async () => (await (await fetch('kit.css?x', { cache: 'force-cache' })).text()).includes('7px !important')), 'this version still has the old file').toBe(false);
  await look(page); await bar(page).getByRole('button', { name: 'Update now' }).click(); await expect(bar(page)).toContainText('Updated to version'); await expect(page.locator('.kid').first()).toHaveCSS('letter-spacing', '7px'); await context.close();
});

test('our other apps’ offline copies are never removed', async ({ page, site }) => {
  const others = ['needs-list-1.3.0', 'food-roulette-2.9.1', 'stardust-2048-1.9.0', 'chore-pay-1.0.0', 'family-chore-assignments-1', 'something-else']; await site.open(page, HOME); await site.ready(page); await page.evaluate(async list => { for (const n of [...list, 'chore-jar-0.0.1']) await (await caches.open(n)).put('x', new Response('kept')); }, others); site.publish(NEXT); await look(page); await bar(page).getByRole('button', { name: 'Update now' }).click(); await expect(bar(page)).toContainText('Updated to version'); expect((await names(page)).sort()).toEqual([...others, `chore-jar-${NEXT}`].sort());
});

test('while a sheet is open, an update waits until it is closed', async ({ page, site }) => {
  await site.open(page); await site.ready(page); await page.locator('header.top [data-do=help]').click(); site.publish(NEXT, 'A new color.'); await look(page); await page.waitForTimeout(800); await expect(bar(page)).toBeEmpty(); await page.keyboard.press('Escape'); await expect(bar(page)).toContainText('A new color.');
});
test('while a family is setting up, an update waits', async ({ page, site }) => { await site.open(page, null); await site.ready(page); await page.locator('main [data-do=wgo]').click(); site.publish(NEXT); await look(page); await page.waitForTimeout(800); await expect(bar(page)).toBeEmpty(); expect(await version(page)).toBe(site.app.version); });
