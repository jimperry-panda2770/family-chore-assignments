# Family Chore Assignments

Chores and rewards for a family, on one shared phone or tablet. Children tap their picture and mark chores done. A parent approves them behind a PIN. A child can also have their own chores on their own phone.

It was first published as Chore Jar. `chore-jar` stays inside the saved data and the backups, so nothing saved is lost.

**App:** https://jimperry-panda2770.github.io/family-chore-assignments/

Everything the family enters stays on the device, unless a parent links a child's phone. The two phones then pass codes to each other, by scanning or by message, and nothing goes online. There is no sign-up, no online database, no ads and no tracking.

## Changing the app

`main` is what people use, so nothing goes there directly. Each change gets its own branch and pull request, and merging publishes it. When a file people download changes, raise the version in `version.js` and `CHANGELOG.md`, or phones keep the old copy.

`npm ci`, then `npm run checks` for the quick checks, or `npm test` for everything. [docs/testing.md](docs/testing.md) explains them, and [docs/how-it-works.md](docs/how-it-works.md) says what is saved and what is sent.

## Files

| File | What it is |
| --- | --- |
| `app.js` | The screens |
| `link.js` | Linked phones: what each code holds, scrambling, and taking codes in |
| `qrcode.js` | Other people's code, for drawing QR codes. Never edited |
| `data.js` | What is saved, the rules for chores and pay, the PIN check, backups, deleting and clearing |
| `steps.js` | Steps for chores: the starter lists, the editor and the checklist. The same file is in Chore Pay |
| `art.js` | The family house and the children's pictures |
| `kit.js`, `kit.css` | The shared kit, the same in every app. Never edited here |
| `working.js`, `back.js`, `snapshot.js` and their styles | Also the shared kit: messages while something is being saved, the phone's Back button, and the covered picture for feedback |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. The same in every app that has it |
| `theme.js`, `styles.css` | Colors, text sizes and layout |
| `version.js` | Version number, notes and addresses |
| `privacy.html` | The privacy page |
| `sw.js` | Works without a signal, and updates |
| `CLAUDE.md`, `.claude/`, `.github/`, `docs/`, `scripts/`, `tests/` | Rules, checks, tests and guides. Never downloaded by people |

## Rules to keep

- Nothing the family types may be sent anywhere. The security policy in `index.html` allows only this site and the feedback address.
- Children can send feedback. They can't reach voting, sharing or links to other sites.
- Feedback carries no number for the phone, and its picture covers everything a family typed.
- Never put real names or records in this repository.
- A new version must open data saved by an older one. `clean()` in `data.js` checks everything that is loaded.

The read aloud icon is from Fluent System Icons, copyright (c) Microsoft Corporation, MIT License.
