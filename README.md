# Family Chore Assignments

Chores and rewards for a family, on one shared phone or tablet. Children tap their picture and mark chores done. A parent approves them behind a PIN.

It was first published as Chore Jar. `chore-jar` stays inside the saved data and the backups, so nothing saved is lost.

**App:** https://jimperry-panda2770.github.io/family-chore-assignments/

Everything the family enters stays on the device. There is no sign-up, no online database, no ads and no tracking.

## Publishing an update

1. Open `version.js`. Raise the version number and add a note at the top of the list.
2. Upload every changed file **together with `version.js`** in one commit to **main**. Start the commit title with the version.

If `version.js` is not changed, phones keep the old copy.

## Files

| File | What it is |
| --- | --- |
| `app.js` | The screens |
| `data.js` | What is saved, the rules for chores and pay, the PIN check, backups, deleting and clearing |
| `steps.js` | Steps for chores: the starter lists, the editor and the checklist. The same file is in Chore Pay |
| `art.js` | The family house and the children's pictures |
| `kit.js`, `kit.css` | Parts shared with our other apps, changed here so feedback carries no phone number or ID and read aloud uses only voices on the device |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. The same in every app that has it |
| `theme.js`, `styles.css` | Colors, text sizes and layout |
| `version.js` | Version number, notes and addresses |
| `privacy.html` | The privacy page |
| `sw.js` | Works without a signal, and updates |

## Rules to keep

- Nothing the family types may be sent anywhere. The security policy in `index.html` allows only this site and the feedback address.
- Children can't reach feedback or links to other sites.
- Never put real names or records in this repository.
- A new version must open data saved by an older one. `clean()` in `data.js` checks everything that is loaded.

The read aloud icon is from Fluent System Icons, copyright (c) Microsoft Corporation, MIT License.
