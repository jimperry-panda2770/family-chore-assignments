# Changelog

What changed in each version, for developers. People using the app see the notes in `version.js` instead.
The newest version is first, and must match `version` in `version.js`. The checks fail if it doesn't.

Use these headings when they apply: Added, Changed, Fixed, Removed, Security, **Saved data** (any change to what is stored, and how it is upgraded).

Versions up to 1.5.0 were copied from `version.js` when this file was started.

## [1.8.1] - 2027-01-01

### Added
- `npm run check:standards`, with this app's answers in `scripts/standards-here.json`. It only warns. The workflow and skills use it.

### Changed
- Shared kit **2.3.1**. The walkthroughs for parents, children and linked phones use `Kit.walk()`, in place of the app's own code.
- The kit keeps short messages above the buttons at the bottom, so the app's own style for that is gone.

### Saved data
- No change.

## [1.8.0] - 2027-01-01

### Added
- **Linked phones.** A parent can link a child's own phone, with `link.js`. The phones pass codes to each other, as QR codes or messages, and nothing goes online.
- **Show my parent** on the child's phone, and **Show their chores** and **Paste a code** on the parent's.
- `qrcode.js`, by Kazuhiko Arase (MIT License), draws the codes.

### Saved data
- `links` is new in `chore-jar.data`: one record for each linked child. It is left out when there is none, so a family without linked phones is saved exactly as before.
- `chore-jar.linked` is new, and only on a child's linked phone. `chore-jar.parts` holds pieces of a long code until all of them are scanned.
- Work that arrives for a chore that was changed or deleted has an `id` that starts with the link's number.

### Security
- Every code except the first is scrambled with a secret that only the two phones have. A child's phone never gets anything about another child.

## [1.7.1] - 2026-12-31

### Fixed
- Short messages and "Press back again to leave" sit above the buttons at the bottom. `kit.css` and `back.css` load after `styles.css`, so their own place won.

### Changed
- The shared kit is now 2.2.3. Short messages close with a tap or Escape, and can be read aloud.

### Saved data
- No change.

## [1.7.0] - 2026-12-31

### Added
- **Paste a list**, in the editor in `steps.js`. `Steps.split()` turns lines, numbers, tick boxes, sentences, semicolons or commas into steps, on the device. They go into the editor to check, and are saved with the form. The same file is in the other chore app.
- Saving while words are still in the paste box asks to make steps or not add them first.

### Saved data
- Nothing changed. Steps are kept as before.

## [1.6.1] - 2026-12-31

### Fixed
- The warning about damaged data stays after leaving the app and coming back. Before, it turned into an empty Who's here.

### Changed
- That screen has the usual top row, with Feedback and Help. An update can be installed while it shows, because it may be the fix.

### Saved data
- Nothing changed.

## [1.6.0] - 2026-12-31

### Added
- The phone's Back button, with `back.js`. It closes what's open, asks before something typed is lost, goes back a screen, and needs a second press to leave from Who's here.
- Feedback on every screen, also for children and during setup. It opens on top of what's there, and can send another.
- An optional picture of the screen in feedback, with `snapshot.js`. It is covered except for the fixed words in `FIXED`.
- The screen and look in feedback, which can be unticked.
- Help topics about feedback and the Back button.

### Changed
- Moved to the shared kit 2.2.2. `olderKit` is gone from `scripts/app-facts.js`.
- Light or dark says System in place of Match my phone.
- Locking the parent area also closes an open feedback form.

### Security
- Children can send feedback, as Jim decided on December 30, 2026. Voting, sharing and links still need the parent. `privacy.html`, Help and README say so.
- Feedback still has no number for the phone (`lastingNumber: false`).

### Saved data
- No change to what is stored.

## [1.5.1] - 2026-12-31

### Fixed
- When only the parent's PIN record was damaged, the app showed the first setup, and finishing it replaced the family. Now it asks for the recovery code. If that is damaged too, a new PIN can be chosen. Nothing else changes.
- Buttons in a sheet that need more than one line grow with their words.
- With the largest words, themes are two in a row, and Calendar fits the row at the bottom.
- At 320 pixels wide, the payment surprise and the text sizes fit.
- Headings that open, a child's colors and the button that chooses a backup file are at least 44 pixels tall.

### Saved data
- No change to what is stored.

## [1.5.0] - 2026-12-30

### Changed
- Vote on ideas, under More in the parent area: give a thumbs up or a thumbs down to ideas for the app. You have only a few thumbs up, so pick the ones you want most.
- The same screen shows what’s planned and what’s already here. The list can change every Sunday.
- Votes send your thumbs and a random number that’s used only for voting, so each phone counts once. Feedback still has no number.
- For developers: rules, automatic checks and tests. No file that people download changed for this.

## [1.4.0] - 2026-12-29

### Changed
- Under Feedback, choose Comment when it isn’t an idea, a problem or a question.

## [1.3.0] - 2026-12-26

### Changed
- Changing a PIN, backups and feedback show a message until they’re finished.
- A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.

## [1.2.0] - 2026-12-26

### Changed
- When you mark a child paid, choose More than one way and enter each amount. The app checks that they add up.
- It stays one payment. Past payments, reports and your child’s surprise show each part.

## [1.1.0] - 2026-12-26

### Changed
- Give each chore its own steps. Open Set up, then Chores, and pick one.
- Suggest steps fills in a starter list for common chores. Change anything you like.
- Children check off steps as they go, and their checks are saved.
- Review shows which steps were done. Ask can send back just the steps to do again.
- A chore can still be marked done if some steps aren’t checked.

## [1.0.3] - 2026-12-26

### Changed
- More of our apps is now its own choice under More, in the parent area. It opens the list of all our apps.
- Credits is now called About this app. It still shows who made it.

## [1.0.2] - 2026-12-26

### Changed
- A house takes the place of the jar. Its windows light up as chores are approved.
- The app has a new icon to match.
- The app has a new web address. If it was already on your Home Screen, install it again from the new address.
- The update message no longer covers the buttons at the top.

## [1.0.1] - 2026-12-26

### Changed
- Chore Jar is now called Family Chore Assignments, because another app already uses the old name.
- Nothing else changed. Everything you saved is still here.

## [1.0.0] - 2026-12-26

### Changed
- Children tap their own picture and mark chores done. A parent approves them behind a PIN.
- Rewards can be money, stars or neither.
- A calendar, payments, treats to trade stars for, saving goals and reports to print.
- Everything stays on this device. There is no sign-up, no ads and no tracking.
- Backups are locked with a password you choose.
- Six themes, four text sizes, high contrast and read aloud.
