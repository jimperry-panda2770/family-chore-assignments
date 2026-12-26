// The ONE file to change for every update: raise "version" and add a note at the TOP of the list.
// "main" is the one line people see when an update is ready. "items" is the full list, shown under What's new.
self.APP = {
  // The id is never shown. It names the saved data, so changing it would lose what families have saved.
  id: 'chore-jar',
  name: 'Family Chore Assignments',
  version: '1.0.1',
  url: 'https://jimperry-panda2770.github.io/chore-jar/',
  // The address that receives feedback. Only the parent area can send any. It can only add feedback, never show it.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  careful: 'Please leave out children\u2019s names.',
  invite: 'Family Chore Assignments keeps track of chores and rewards on one shared phone. No sign-up, no ads.',
  thanks: 'Read aloud icon by Microsoft, from Fluent System Icons.',
  notes: [
    { version: '1.0.1', date: 'December 26, 2026', main: 'A new name: Family Chore Assignments.', items: [
      'Chore Jar is now called Family Chore Assignments, because another app already uses the old name.',
      'Nothing else changed. Everything you saved is still here.'
    ] },
    { version: '1.0.0', date: 'December 26, 2026', main: 'The first version.', items: [
      'Children tap their own picture and mark chores done. A parent approves them behind a PIN.',
      'Rewards can be money, stars or neither.',
      'A calendar, payments, treats to trade stars for, saving goals and reports to print.',
      'Everything stays on this device. There is no sign-up, no ads and no tracking.',
      'Backups are locked with a password you choose.',
      'Six themes, four text sizes, high contrast and read aloud.'
    ] }
  ]
};
