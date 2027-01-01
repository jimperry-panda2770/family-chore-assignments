// The ONE file to change for every update: raise "version" and add a note at the TOP of the list.
// "main" is the one line people see when an update is ready. "items" is the full list, shown under What's new.
self.APP = {
  // The id is never shown. It names the saved data, so changing it would lose what families have saved.
  id: 'chore-jar',
  name: 'Family Chore Assignments',
  version: '1.8.1',
  url: 'https://jimperry-panda2770.github.io/family-chore-assignments/',
  // The address that receives feedback. It adds feedback and votes, and gives back only the ideas chosen for the voting list.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  careful: 'Please leave out names.',
  // Feedback has no number for the phone. Each message gets its own, used once.
  lastingNumber: false,
  qr: 'qr.svg',
  // Pieces that read aloud reads as one.
  readParts: '.card,.kid',
  invite: 'Family Chore Assignments keeps track of chores and rewards on one shared phone. No sign-up, no ads.',
  thanks: 'QR codes are drawn with QR Code Generator by Kazuhiko Arase. Read aloud icon by Microsoft, from Fluent System Icons.',
  notes: [
    { version: '1.8.1', date: 'January 1, 2027', main: 'A clearer walkthrough for parents and children.', items: [
      'Show me around has one step on each screen. Back and Next always stay in the same place, and an X closes it.',
      'Parents can also see every step on one page.',
      'Short messages stay above the buttons at the bottom, also when the screen turns.'
    ] },
    { version: '1.8.0', date: 'January 1, 2027', main: 'A child can check off chores on a phone of their own.', items: [
      'Link their phone is new, under Set up, then Children, when you open a child. It’s optional, and nothing changes if you don’t use it.',
      'The phones pass codes to each other. Scan them with the phone’s camera, or send them as a message. Nothing goes online.',
      'The child’s phone shows only that child’s chores. When they finish some, they tap Show my parent, and you scan the code. The chores go to Review, and you approve them as always.',
      'After a change, Show their chores gives that phone the latest list. Repeating chores keep coming without a new code.',
      'You choose if that phone shows pay or stars. Trading stars, goals and past payments stay on the parent’s phone.',
      'Scanning a code twice, or checking off the same chore on both phones, never counts it twice.'
    ] },
    { version: '1.7.1', date: 'December 31, 2026', main: 'Short messages no longer cover the buttons at the bottom.', items: [
      'Messages such as Saved now sit above the buttons at the bottom of the screen.',
      'Tap a short message to close it, or have it read aloud.'
    ] },
    { version: '1.7.0', date: 'December 31, 2026', main: 'Paste a list, and it turns into chore steps.', items: [
      'When you add or edit a chore, open Steps and tap Paste a list. Paste a list or a few sentences, then tap Make steps.',
      'Look the steps over and change anything you like. Nothing is saved until you save the chore.',
      'It all happens on this device. Nothing you paste is sent anywhere.'
    ] },
    { version: '1.6.1', date: 'December 31, 2026', main: 'A warning about damaged data stays until you choose.', items: [
      'If what your family saved is ever damaged, the message about it stays, even after you leave the app and come back. Nothing is changed until you choose what to do.',
      'Help and Feedback are there too, in case you need them.'
    ] },
    { version: '1.6.0', date: 'December 31, 2026', main: 'Your phone’s Back button works, and Feedback is on every screen.', items: [
      'Your phone’s Back button closes what’s open or goes back a screen. From a person’s first screen it goes to Who’s here and locks, the same as Done.',
      'If you typed something, Back asks before it’s lost. On Who’s here, press it twice to leave the app.',
      'Feedback is on every screen, also during setup and for children. You can send another without starting over.',
      'Feedback can include a picture of the screen. It goes only if you tick its box, and tapping it shows all of it first. Names, chores and amounts are covered.',
      'Feedback can say which screen and look you were using. You see it first, and can untick it.',
      'Light or dark now has the choices System, Light and Dark. System matches your phone, as before.',
      'Voting, sharing and links to other sites are still only in the parent area.'
    ] },
    { version: '1.5.1', date: 'December 31, 2026', main: 'Large words fit better, and a damaged PIN no longer hides your family.', items: [
      'With large words, buttons grow so all their words show, and the theme names fit.',
      'On the smallest phones, the payment surprise and the text sizes fit the screen.',
      'A child’s colors, and the button that chooses a backup file, are bigger and easier to tap.',
      'If the record of your PIN is ever damaged, the app asks for your recovery code and keeps everything your family saved. Before, it started the first setup.'
    ] },
    { version: '1.5.0', date: 'December 30, 2026', main: 'Vote on what comes next.', items: [
      'Vote on ideas, under More in the parent area: give a thumbs up or a thumbs down to ideas for the app. You have only a few thumbs up, so pick the ones you want most.',
      'The same screen shows what’s planned and what’s already here. The list can change every Sunday.',
      'Votes send your thumbs and a random number that’s used only for voting, so each phone counts once. Feedback still has no number.'
    ] },
    { version: '1.4.0', date: 'December 29, 2026', main: 'Feedback has a plain Comment choice.', items: [
      'Under Feedback, choose Comment when it isn’t an idea, a problem or a question.'
    ] },
    { version: '1.3.0', date: 'December 26, 2026', main: 'A clear message shows while the app is working.', items: [
      'Changing a PIN, backups and feedback show a message until they’re finished.',
      'A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.'
    ] },
    { version: '1.2.0', date: 'December 26, 2026', main: 'One payment can be split, such as part cash and part deposited.', items: [
      'When you mark a child paid, choose More than one way and enter each amount. The app checks that they add up.',
      'It stays one payment. Past payments, reports and your child\u2019s surprise show each part.'
    ] },
    { version: '1.1.0', date: 'December 26, 2026', main: 'Chores can have steps to check off.', items: [
      'Give each chore its own steps. Open Set up, then Chores, and pick one.',
      'Suggest steps fills in a starter list for common chores. Change anything you like.',
      'Children check off steps as they go, and their checks are saved.',
      'Review shows which steps were done. Ask can send back just the steps to do again.',
      'A chore can still be marked done if some steps aren\u2019t checked.'
    ] },
    { version: '1.0.3', date: 'December 26, 2026', main: 'Our other apps are easier to find.', items: [
      'More of our apps is now its own choice under More, in the parent area. It opens the list of all our apps.',
      'Credits is now called About this app. It still shows who made it.'
    ] },
    { version: '1.0.2', date: 'December 26, 2026', main: 'A family house that lights up.', items: [
      'A house takes the place of the jar. Its windows light up as chores are approved.',
      'The app has a new icon to match.',
      'The app has a new web address. If it was already on your Home Screen, install it again from the new address.',
      'The update message no longer covers the buttons at the top.'
    ] },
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
