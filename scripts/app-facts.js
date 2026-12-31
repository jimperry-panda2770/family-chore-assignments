'use strict';
/* What is different about Family Chore Assignments, so the shared checks fit it. Each line is a decision, with its reason.
   Changing one changes what the checks allow, so say why in the pull request. */
module.exports = {
  // Every outside address the app may contact. It must match the policy in index.html exactly.
  // Feedback and voting both use Apps Script, which answers from a second address. Only a parent can reach either.
  hosts: ['https://script.google.com', 'https://script.googleusercontent.com'],
  // Where code may come from. Only the app itself.
  scripts: ["'self'"],
  // All the looks are in styles.css, kit.css, working.css and vote.css. Nothing is allowed inside the page.
  inlineStyles: false,
  pageStyles: false,
  // Everything the app uses is kept offline.
  notOffline: [],
  // Nobody else's code is in the app.
  others: [],
  // Every note has a main line, from the first version on.
  noMainUpTo: '0.0.0',
  // kit.js and kit.css are the older kit, changed here so that feedback carries no number for the phone, and read aloud uses only voices on the device.
  // Take this line out when the app moves to the shared kit. The check fails until then if kit.js is the new one.
  olderKit: true
};
