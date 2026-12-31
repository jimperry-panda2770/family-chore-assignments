# How Family Chore Assignments works

General guides, such as branches, versions, publishing and recovery, are in [PWA-Template](https://github.com/jimperry-panda2770/PWA-Template/tree/main/docs). This page covers only what is particular to this app.

## What is saved, and where

Everything is on this device. There are no accounts. **Only a backup file survives clearing the browser's data.**

| Name | Holds |
| --- | --- |
| `chore-jar.data` | The whole family: children, chores, plans, work, payments, stars, goals and settings |
| `chore-jar.look` | The theme, light or dark, the text size and high contrast |
| `chore-jar.version` | The version last opened, to say "Updated to version X" once |
| `chore-jar.home` | That someone answered Not now about the Home Screen |
| `chore-jar.stars`, `.outbox` | The last rating, and feedback waiting to be sent |
| `chore-jar.voter`, `.votes`, `.votes.draft`, `.votes.wait`, `.ideas` | Voting |

**The app was first called Chore Jar, and its names still are.** Never "fix" this. A renamed place looks empty to the app. All our apps share one web address and one storage area, so the beginning of each name keeps them apart.

### The shape

```
{ v: 1, made, parent, set, kids, chores, plans, items, pays, treats, trades, goals, totals, ticks }
```

- `parent` has the scrambled checks of the PIN and the recovery code, and the count of wrong tries.
- `set` has the kind of reward (`money`, `stars` or `none`), the money sign, how many months to keep details, sound, and backup dates.
- `plans` say who does which chore, and when. A planned chore isn't saved by itself: it is worked out from its plan until something happens to it.
- `items` is work that something happened to. `status` is `wait`, `ask`, `ok`, `no` or `paid`. **`pay` is fixed once it is approved.** Money is in cents.
- `pays` are payments. `parts` is there only when one was split.
- `ticks` are steps checked off before the chore is done. The name is the plan, the child and the day.
- `totals` are what is left of older details, by child and month. `base` on a child is the stars from work that was cleared.

### Changing it is high risk

`clean()` checks everything each time: at every opening, and for backups. **It lets in only what it knows, so a new part that isn't added there disappears at the next opening.** Before any change:

1. Add a test that opens a family saved by the published version, and see it fail.
2. Teach `fresh()` and `clean()` the new part. Keep reading the old one.
3. Compare every child's pay and stars afterward.

If the information can't be read at all, it stays where it is, and the person can bring back a backup or start over. If only the PIN record is damaged, the app asks for the recovery code, and keeps the family.

## The PIN

The PIN keeps children out. It isn't strong protection against someone skilled who has the unlocked phone, and Help says so. Only a scrambled check is kept (PBKDF2, 310,000 rounds). After 5 wrong tries there is a wait, counted before the check, so a reload can't undo it. Nobody can reset a forgotten PIN. The recovery code is the way back in, and a backup is the other.

Backups are locked with the parent's own password (AES-GCM, with a key from 600,000 rounds), and never hold the PIN.

## What leaves the device

| To | When | What is sent |
| --- | --- | --- |
| The App Feedback script (Google) | When a parent presses Send | Stars, kind, comment, the version and random numbers that are used once. Nothing about the family |
| The App Feedback script (Google) | When a parent opens or sends Vote on ideas | To open it, only the app's name. To vote, the thumbs and a random number that is used only for votes |

The tests check each of these. A new address needs Jim's approval, and goes in both `hosts` in `scripts/app-facts.js` and the policy in `index.html`. `privacy.html` and Help have to say so too.

## Offline use and updates

`sw.js` keeps a copy of every file under the app's version. A new version downloads in the background and waits for **Update now**. It waits while a sheet is open or a family is setting up. A download that fails is dropped, and the old version keeps working.

Any change to a file people download needs a higher version. Otherwise it never reaches their devices.

## How it differs from the template

- **It still has its older `kit.js` and `kit.css`.** `olderKit` in `scripts/app-facts.js` says so, and `npm run check:kit` allows it. `working.js`, `vote.js` and their styles are already the shared ones, and are compared.
- Its kit was changed so feedback has no number for the phone, and read aloud uses only voices on the device. A move to the shared kit has to keep both.
- Its own saving code, in `data.js`, and no `saves.js`.
- Its `id` isn't the name of its folder.
- `steps.js` is the same file as in Chore Pay.
- `qr.svg` has to be made again if the app's address ever changes.
