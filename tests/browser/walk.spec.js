'use strict';
// Show me around, for a parent, a child and a linked phone: the title and buttons on one line, and Back and Next that stay put.
const { test, expect, sheet, feed, title, enter, parent, tap } = require('./site.js'), { data, linkedOf, LOOK } = require('../samples.js');
const head = page => sheet(page).locator('.step h3'), spots = page => sheet(page).locator('.foot').evaluate(f => [...f.children].map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width].map(Math.round); }));
const around = async page => { await page.locator('header.top [data-do=help]').click(); await tap(page, 'Show me around'); };
const voice = page => page.addInitScript(() => { self.speechSynthesis.getVoices = () => [{ localService: true, lang: 'en-US', name: 'Made up' }]; }); // as on a phone with its own voice

for (const [who, steps] of [['parent', 7], ['child', 5], ['linked phone', 4]]) test(`every step for a ${who}, with Back and Next staying put`, async ({ page, site }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  if (who === 'linked phone') await site.open(page, null, { more: { 'chore-jar.linked': JSON.stringify(linkedOf(data(), 'k1')) } }); else { await site.open(page); if (who === 'parent') await parent(page); else await enter(page, 'Fern'); }
  if (await sheet(page).isVisible()) await page.keyboard.press('Escape'); await around(page); const was = await spots(page);
  for (let i = 1; i < steps; i++) { expect(await spots(page), `step ${i}`).toEqual(was); await expect(sheet(page).locator('.foot p')).toHaveText(`${i} of ${steps}`); await sheet(page).getByRole('button', { name: 'Next' }).click(); }
  await expect(sheet(page).locator('.foot p')).toHaveText(`${steps} of ${steps}`); await sheet(page).getByRole('button', { name: 'Back', exact: true }).click(); expect(await spots(page)).toEqual(was); await tap(page, 'Next'); await tap(page, 'Finish'); await expect(sheet(page)).toBeHidden();
});
test('the X and the phone’s Back button close it, and the parent is still in', async ({ page, site }) => {
  await site.open(page); await parent(page); await around(page); await tap(page, 'Close'); await expect(sheet(page)).toBeHidden(); await around(page); await page.goBack({ waitUntil: 'commit' }).catch(() => {}); await expect(sheet(page)).toBeHidden(); await expect(page.locator('header.top b')).toHaveText('Parent');
});
test('Feedback opens over a step, and the step is still there after', async ({ page, site }) => {
  await site.open(page); await parent(page); await around(page); await tap(page, 'Next'); const was = await head(page).textContent(); await sheet(page).getByRole('button', { name: 'Feedback' }).click(); await expect(feed(page)).toBeVisible(); await feed(page).getByRole('button', { name: 'Cancel' }).click(); await expect(head(page)).toHaveText(was);
});
test('it closes when the parent area locks, and leaves nothing behind', async ({ page, site }) => {
  await site.open(page); await parent(page); await around(page); await page.clock.runFor(130_000); await expect(title(page)).toHaveText('Who’s here?'); await expect(sheet(page)).toBeHidden(); await page.evaluate(() => { const b = document.createElement('button'); b.dataset.id = '3'; Kit.ACTIONS.walkstep(b); Kit.ACTIONS.walkall(b); }); await expect(sheet(page)).toBeHidden();
});
for (const width of [320, 360, 390]) for (const text of ['normal', 'large', 'xl', 'xxl']) test(`the title and top buttons are on one line, ${width} wide, ${text} words`, async ({ page, site }) => {
  await voice(page); await page.setViewportSize({ width, height: 700 }); await site.open(page, data(), { more: { 'chore-jar.look': JSON.stringify({ ...LOOK, text }) } }); await parent(page); await around(page);
  const bar = await sheet(page).locator('.bar').evaluate(b => { const t = b.querySelector('h2'), words = document.createRange(); words.selectNodeContents(t); const r = [...b.querySelectorAll('button')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect()); return { lines: words.getClientRects().length, cut: t.scrollWidth > t.clientWidth, buttons: r.length, rows: new Set(r.map(x => Math.round(x.top))).size, small: r.some(x => x.width < 44 || x.height < 44), inside: r.every(x => x.right <= innerWidth) }; });
  expect(bar).toEqual({ lines: 1, cut: false, buttons: 4, rows: 1, small: false, inside: true }); await expect(head(page)).toBeInViewport({ ratio: 1 }); await expect(sheet(page).getByRole('button', { name: 'Next' })).toBeInViewport({ ratio: 1 });
});
