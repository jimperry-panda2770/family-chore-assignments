'use strict';
// A made-up family for the tests. Never use a real one. The day is Wednesday, January 6, 2027.
const crypto = require('node:crypto');
const NOON = '2027-01-06T12:00:00', { version } = require('../scripts/project.js').readApp(require('node:path').join(__dirname, '..'));
const PIN = '246802', RECOVERY = 'ABCDEFGHJKMNPQRS', CODE = '1357', PASSWORD = 'made-up password';
// The same scrambled check the app keeps. It uses fewer rounds, so the tests don't wait.
const locked = text => { const salt = Buffer.from('made-up salt 16b'); return { salt: salt.toString('base64'), hash: crypto.pbkdf2Sync(text, salt, 1000, 32, 'sha256').toString('base64'), iter: 1000 }; };
const PARENT = { pin: locked(PIN), rec: locked(RECOVERY), tries: 0, until: 0 };

const FLAT = a => ({ u: 'flat', a, h: 1 }), HOUR = { u: 'hour', a: 500, h: 1.5 };
const item = (id, kid, chore, name, date, status, pay, more = {}) => ({ id, kid, chore, name, date, status, pay, h: null, plan: '', note: '', q: '', why: '', done: date, paid: '', steps: [], ...more });
/* Exactly what version 1.5.0 keeps, for a family with two children.
   Fern has work waiting, 2 hours of approved raking worth $10.00, and a goal. Moss has a code, a question to answer and one payment. */
const data = (more = {}) => ({
  v: 1, made: '2026-12-01', parent: PARENT, set: { kind: 'money', sign: '$', keep: 12, sound: false, backup: '2027-01-01', ask: '' },
  kids: [{ id: 'k1', name: 'Fern', color: 0, pic: 0, code: null, tries: 0, until: 0, base: 0, toured: true }, { id: 'k2', name: 'Moss', color: 3, pic: 4, code: locked(CODE), tries: 0, until: 0, base: 0, toured: true }],
  chores: [{ id: 'c1', name: 'Make the bed', pay: FLAT(25), extra: false, steps: ['Pull up the sheet', 'Smooth the blanket'] }, { id: 'c2', name: 'Wash the dishes', pay: FLAT(100), extra: false, steps: [] }, { id: 'c3', name: 'Rake leaves', pay: HOUR, extra: true, steps: [] }],
  plans: [{ id: 'p1', chore: 'c1', kids: ['k1', 'k2'], start: '2027-01-04', every: 1, until: '', skip: ['2027-01-04|k1'] }, { id: 'p2', chore: 'c2', kids: ['k1'], start: '2027-01-06', every: 7, until: '', skip: [] }],
  items: [
    item('i1', 'k1', 'c2', 'Wash the dishes', '2027-01-05', 'wait', FLAT(100), { note: 'All clean' }), item('i2', 'k1', 'c3', 'Rake leaves', '2027-01-04', 'ok', HOUR, { h: 2 }),
    item('i3', 'k2', 'c2', 'Wash the dishes', '2027-01-02', 'paid', FLAT(100), { paid: 'y1' }), item('i4', 'k2', 'c1', 'Make the bed', '2027-01-05', 'ask', FLAT(25), { plan: 'p1', q: 'Is the blanket flat?', steps: [{ text: 'Pull up the sheet', done: true, again: false }, { text: 'Smooth the blanket', done: false, again: true }] })
  ],
  pays: [{ id: 'y1', kid: 'k2', date: '2027-01-03', amount: 100, how: 'Cash', parts: null, note: 'Thank you', seen: true }],
  treats: [], trades: [], goals: [{ id: 'g1', kid: 'k1', name: 'A kite', u: 'money', target: 1500, saved: 400 }], totals: { 'k1|2025-11': { n: 3, c: 300, s: 0 } }, ticks: { 'p1~k1~2027-01-06': ['Pull up the sheet'] }, ...more
});
// The same family with stars: Fern has 12 to trade.
const STARS = data({ set: { ...data().set, kind: 'stars' }, kids: data().kids.map(k => (k.id === 'k1' ? { ...k, base: 12 } : k)), items: [], pays: [], goals: [], treats: [{ id: 't1', name: 'Pick the movie', price: 5 }, { id: 't2', name: 'Stay up late', price: 40 }], chores: data().chores.map(c => ({ ...c, pay: { u: 'stars', a: 2, h: 1 } })) });
// Before 1.1.0 chores had no steps, and before 1.2.0 a payment was never split.
const without = (o, ...keys) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
const FIRST = (() => { const d = data(); return { ...without(d, 'ticks'), chores: d.chores.map(c => without(c, 'steps')), items: d.items.map(i => without(i, 'steps')), pays: d.pays.map(p => without(p, 'parts')) }; })();

// A backup file, made here the way the app makes one, so a test can put anything in it.
const backup = (save, password = PASSWORD, extra = {}) => { const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12), iter = 100000, c = crypto.createCipheriv('aes-256-gcm', crypto.pbkdf2Sync(password, salt, iter, 32, 'sha256'), iv), body = Buffer.concat([c.update(JSON.stringify(save), 'utf8'), c.final(), c.getAuthTag()]); return JSON.stringify({ app: 'chore-jar', kind: 'locked backup', v: 1, made: '2027-01-01', iter, salt: salt.toString('base64'), iv: iv.toString('base64'), data: body.toString('base64'), ...extra }); };
// Opens a backup file with its password, to see what is really inside.
const unlocked = (text, password = PASSWORD) => { const f = JSON.parse(text), b = Buffer.from(f.data, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', crypto.pbkdf2Sync(password, Buffer.from(f.salt, 'base64'), f.iter, 32, 'sha256'), Buffer.from(f.iv, 'base64')); d.setAuthTag(b.subarray(-16)); return JSON.parse(Buffer.concat([d.update(b.subarray(0, -16)), d.final()]).toString('utf8')); };
// What a linked child's phone keeps, with work in every state. d: the family it belongs to. kid: which child.
const linkedOf = (d, kid = 'k1') => { const b = 'abcdef012345', me = x => ({ ...x, kid: b }); return { v: 1, b, k: 'k'.repeat(43), n: 5, out: 3, at: +new Date(NOON), bal: [1000, 12], sent: {}, fam: { ...without(d, 'links'), parent: null, kids: d.kids.filter(k => k.id === kid).map(k => ({ ...k, id: b, code: null })), plans: d.plans.filter(p => p.kids.includes(kid)).map(p => ({ ...p, kids: [b], skip: [] })), items: d.items.filter(i => i.kid === kid && i.status !== 'paid').map(me), pays: [], treats: [], trades: [], goals: [], totals: {}, ticks: {} } }; };
const LOOK = { look: 'meadow', mode: 'light', text: 'normal', contrast: false };
const ideas = () => ({ ok: true, ideas: { limit: 2, week: '2027-01-03', now: [{ id: 'a', idea: 'A louder chime', group: 'Sounds' }, { id: 'b', idea: 'A bigger clock', more: 'For reading across the room.', group: 'Screens' }, { id: 'c', idea: 'More pictures', group: 'Screens' }], planned: [{ id: 'd', idea: 'A weekly look back', version: '9.0.0' }], live: [{ id: 'e', idea: 'A plain comment choice', version: '1.2.0' }] } });

module.exports = { NOON, version, PIN, RECOVERY, CODE, PASSWORD, PARENT, locked, linkedOf, item, FLAT, data, STARS, FIRST, without, backup, unlocked, LOOK, ideas };
