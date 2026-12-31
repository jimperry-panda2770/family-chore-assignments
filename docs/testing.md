# Testing

## The commands

| Command | What it checks | Time |
| --- | --- | --- |
| `npm run check:syntax` | Every JavaScript and JSON file can be read | Seconds |
| `npm run lint` | Common code mistakes and unsafe habits (ESLint) | Seconds |
| `npm run check:pwa` | Manifest, icons, offline list, links, version, security policy | Seconds |
| `npm run check:kit` | The shared kit wasn't changed inside this app | Seconds |
| `npm run check:production` | Secrets, leftovers and size | Seconds |
| `npm run test:unit` | The rules for money and stars, and that the checks themselves work | Seconds |
| `npm run checks` | All of the above | About ten seconds |
| `npm run test:browser` | Browser tests in Chromium, at computer and phone sizes | About 20 minutes |
| `npm test` | Everything | About 20 minutes |

Run one file with `npx playwright test data`. Watch it happen with `npx playwright test data --headed --project=chromium`. After a failure, `npx playwright show-report` shows pictures and steps if you ran it with `--reporter=html`.

There is no build, so "production build" means: serve the real files in a folder the way GitHub Pages does, open the app, then open it again without a signal. Every browser test runs that way, at an address like `/family-chore-assignments/`. Nothing is served at the top address, so an app that only works there fails.

## What the browser tests cover

| File | Covers |
| --- | --- |
| `app.spec.js` | Setting up, chores and steps, approving, pay, stars, planning, reports, clearing old details, deleting a child, PINs and codes, locking, and what children can't reach |
| `data.spec.js` | Saved families, damage, locked backups, full storage, erasing, a second window |
| `feedback.spec.js` | Feedback, with a pretend answer, and exactly what is sent |
| `vote.spec.js` | Voting on ideas, with a pretend list |
| `injection.spec.js` | Harmful code in everything a family can type, in backups and in messages. Also that the security policy blocks code that gets through |
| `offline.spec.js` | Offline files, using the app without a signal, whether it can be installed |
| `update.spec.js` | Updates that wait, fail, or meet other apps' files |
| `layout.spec.js` | Five screen sizes, the largest words, accessibility in each theme, light and dark, button size |

`tests/unit/data.test.js` checks the rules for money, stars, clearing and PINs.

The tests never reach the real feedback or voting script. The family in `tests/samples.js` is made up: Fern and Moss. The clock is set to noon on Wednesday, January 6, 2027. Their PIN is scrambled with fewer rounds than a real one, so the tests don't wait.

`tests/browser/site.js` helps: `site.open()` starts the app with something saved, `parent()` and `enter()` go past the first screen, `site.publish('99.1.0')` releases a pretend update, and `site.broken.add('app.js')` makes a download fail.

A new screen that shows words from people, files or a service belongs in `injection.spec.js`. Nothing adds it by itself.

## Known and not fixed yet

The tests name these. All are in `layout.spec.js`.

- **With the largest words on a phone,** a button in a sheet whose words need two lines is cut off at the bottom, such as "Use my recovery code". Theme names run past their tiles, and Calendar runs a little past its place in the bottom row. On the smallest phones with wide letters, Approved also runs past the edge of the calendar's list.
- **On the smallest phones,** 320 by 568, with the largest words, the payment surprise is wider than the screen. With wide letters, Standard also runs past its button in Appearance, with any text size.
- **Some things to tap are small.** Headings that open are 43 pixels tall, the colors for a child are 39 across, and the button that chooses a backup file is 24 tall. Our rule is 44.

One more was found by reading the code, and no test names it yet: **if only the parent's PIN record is damaged,** the app shows the first setup, and finishing it replaces the family that is still saved. The app never saves one like that by itself. `start()` in `app.js` decides this.

## Which browser

The tests run in **Chromium**, the engine inside Chrome and Edge. It is the only engine our apps support. Each test runs twice: at a computer's size (`chromium`) and at a phone's size with touch (`phone`).

Firefox and Safari aren't tested, so they may break without anyone noticing. That includes every iPhone and iPad. If someone in the family uses an app there, try it by hand before a release.

## What automatic tests can't show

Try these on a real phone after changing `sw.js`, the manifest or icons:

- [ ] Android, Chrome: install it, and open it from its icon in airplane mode
- [ ] Computer, Chrome or Edge: install it, and open it from its icon
- [ ] Optional, if anyone uses an iPhone (not supported): Safari, **Add to Home Screen**, and open it from its icon in airplane mode
- [ ] The icon isn't cut off, and the name fits under it
- [ ] Publish a small update: the message shows, **Later** and **Update now** both work, and saved information is still there
- [ ] Save a backup file, and bring it back on another phone
- [ ] Printing a report, and saving it as a PDF
- [ ] The parent area locks when you leave the app for another one
- [ ] Read aloud, with TalkBack turned on as well
- [ ] The phone's own largest text size

A phone-sized window on a computer isn't a phone. Never write that installing was tested on Android or iPhone unless someone did it.

## Good habits

- Fixing a bug? First write a test that fails because of it.
- After writing a test, break the app on purpose and see it fail.
- Never loosen a test just to make it pass. If it is wrong, say why in the pull request.
- Write down what wasn't tested.
