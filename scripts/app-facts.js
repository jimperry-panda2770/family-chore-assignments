'use strict';
/* What is different about Family Chore Assignments, so the shared checks fit it. Each line is a decision, with its reason.
   Changing one changes what the checks allow, so say why in the pull request. */
module.exports = {
  // Every outside address the app may contact. It must match the policy in index.html exactly.
  // Feedback and voting both use Apps Script, which answers from a second address. Children can send feedback. Only a parent can vote.
  hosts: ['https://script.google.com', 'https://script.googleusercontent.com'],
  // Where code may come from. Only the app itself.
  scripts: ["'self'"],
  // All the looks are in styles.css, kit.css, working.css, back.css and vote.css. Nothing is allowed inside the page.
  inlineStyles: false,
  pageStyles: false,
  // Everything the app uses is kept offline.
  notOffline: [],
  // Other people's code: it draws the QR codes for linked phones. It is read, but never changed or checked for our style.
  others: ['qrcode.js'],
  // Every note has a main line, from the first version on.
  noMainUpTo: '0.0.0'
};
