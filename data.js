'use strict';
// Everything the family enters: its shape, its rules, and how it is saved, locked, cleared and backed up. Nothing here uses the internet.
{
const KEY = 'chore-jar.data', DAY = 864e5, two = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, at = s => new Date(s + 'T12:00');
const today = () => iso(new Date()), plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); }, gap = (a, b) => Math.round((at(b) - at(a)) / DAY);
const monthsBack = n => { const d = new Date(), day = d.getDate(); d.setHours(12); d.setDate(1); d.setMonth(d.getMonth() - n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); };
const id = () => crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
const fresh = () => ({ v: 1, made: today(), parent: null, set: { kind: 'money', sign: '$', keep: 12, sound: true, backup: '', ask: '' }, kids: [], chores: [], plans: [], items: [], pays: [], treats: [], trades: [], goals: [], totals: {}, ticks: {} });

/* ---------- Checking: a backup file or damaged data can never bring in anything but these fields ---------- */
const S = (x, n = 60) => typeof x === 'string' ? x.slice(0, n) : '', N = (x, max = 9999999) => Number.isFinite(x) ? Math.min(max, Math.max(0, x)) : 0, I = (x, max) => Math.round(N(x, max));
const okId = x => /^[A-Za-z0-9-]{1,60}$/.test(x) ? x : '', D8 = x => /^\d{4}-\d\d-\d\d$/.test(x) && !isNaN(at(x)) ? x : '', L = x => Array.isArray(x) ? x : [], one = (x, set, or) => set.includes(x) ? x : or;
const pass = x => x && typeof x === 'object' && x.salt && x.hash ? { salt: S(x.salt, 60), hash: S(x.hash, 60), iter: I(x.iter, 2e6) } : null;
const WAYS = ['Cash', 'Deposited', 'Gift card', 'Other'];
const parts = x => { const o = {}; if (x && typeof x === 'object') for (const w of WAYS) if (I(x[w])) o[w] = I(x[w]); return Object.keys(o).length > 1 ? o : null; }; // a payment made in more than one way
const steps = x => { const seen = new Set(); return L(x).map(s => ({ text: S(s?.text, 100), done: s?.done === true, again: s?.again === true && s?.done !== true })).filter(s => s.text && !seen.has(s.text) && seen.add(s.text)).slice(0, 20); };
const pay = x => ({ u: one(x?.u, ['flat', 'hour', 'stars', 'none'], 'none'), a: I(x?.a), h: N(x?.h, 24) });
function clean(d) {
  if (!d || typeof d !== 'object' || d.v !== 1) return null; const o = fresh(); o.made = D8(d.made) || o.made;
  if (d.parent) o.parent = { pin: pass(d.parent.pin), rec: pass(d.parent.rec), tries: I(d.parent.tries, 99), until: N(d.parent.until, 9e15) };
  const s = d.set || {}; o.set = { kind: one(s.kind, ['money', 'stars', 'none'], 'money'), sign: one(s.sign, ['$', '£', '€', '¥', '₹', 'kr', 'R$'], '$'), keep: one(s.keep, [3, 6, 12], 12), sound: s.sound !== false, backup: D8(s.backup), ask: D8(s.ask) };
  o.kids = L(d.kids).map(k => ({ id: okId(k?.id), name: S(k?.name, 24), color: I(k?.color, 7), pic: I(k?.pic, 11), code: pass(k?.code), tries: I(k?.tries, 99), until: N(k?.until, 9e15), base: Number.isFinite(k?.base) ? Math.round(k.base) : 0, toured: !!k?.toured })).filter(k => k.id && k.name);
  const kid = x => o.kids.some(k => k.id === x);
  o.chores = L(d.chores).map(c => ({ id: okId(c?.id), name: S(c?.name, 50), pay: pay(c?.pay), extra: !!c?.extra, steps: Steps.clean(L(c?.steps).map(t => S(t, 100))) })).filter(c => c.id && c.name);
  o.plans = L(d.plans).map(p => ({ id: okId(p?.id), chore: okId(p?.chore), kids: L(p?.kids).filter(kid), start: D8(p?.start), every: one(p?.every, [0, 1, 7, 14], 0), until: D8(p?.until), skip: L(p?.skip).map(x => S(x, 80)) })).filter(p => p.id && p.start && p.kids.length && o.chores.some(c => c.id === p.chore));
  o.items = L(d.items).map(i => ({ id: okId(i?.id), kid: okId(i?.kid), chore: okId(i?.chore), name: S(i?.name, 50), date: D8(i?.date), status: one(i?.status, ['wait', 'ask', 'ok', 'no', 'paid'], 'wait'), pay: pay(i?.pay), h: Number.isFinite(i?.h) ? N(i.h, 24) : null, plan: okId(i?.plan), note: S(i?.note, 300), q: S(i?.q, 300), why: S(i?.why, 300), done: D8(i?.done), paid: okId(i?.paid), steps: steps(i?.steps) })).filter(i => i.id && i.date && kid(i.kid));
  o.pays = L(d.pays).map(p => ({ id: okId(p?.id), kid: okId(p?.kid), date: D8(p?.date), amount: I(p?.amount), how: S(p?.how, 20), parts: parts(p?.parts), note: S(p?.note, 200), seen: !!p?.seen })).filter(p => p.id && p.date && kid(p.kid));
  o.treats = L(d.treats).map(t => ({ id: okId(t?.id), name: S(t?.name, 50), price: I(t?.price, 9999) })).filter(t => t.id && t.name);
  o.trades = L(d.trades).map(t => ({ id: okId(t?.id), kid: okId(t?.kid), name: S(t?.name, 50), price: I(t?.price, 9999), status: one(t?.status, ['wait', 'ok', 'no'], 'wait'), date: D8(t?.date) })).filter(t => t.id && t.date && kid(t.kid));
  o.goals = L(d.goals).map(g => ({ id: okId(g?.id), kid: okId(g?.kid), name: S(g?.name, 50), u: one(g?.u, ['money', 'stars'], 'money'), target: I(g?.target), saved: I(g?.saved) })).filter(g => g.id && g.target && kid(g.kid));
  for (const [k, t] of Object.entries(d.totals || {})) { const [a, m] = k.split('|'); if (kid(a) && /^\d{4}-\d\d$/.test(m)) o.totals[k] = { n: I(t?.n), c: I(t?.c), s: I(t?.s) }; }
  for (const [k, t] of Object.entries(d.ticks || {})) { const [p, a, day] = k.split('~'); if (kid(a) && D8(day) && o.plans.some(x => x.id === p)) { const l = L(t).map(x => S(x, 100)).filter(Boolean).slice(0, 20); if (l.length) o.ticks[k] = l; } }
  // A child's own phone that is linked to this one. See link.js. Left out when there is none
  const seen = new Set(), links = L(d.links).map(l => ({ kid: okId(l?.kid), b: /^[0-9a-f]{12}$/.test(l?.b) ? l.b : '', k: /^[A-Za-z0-9_-]{43}$/.test(l?.k) ? l.k : '', pay: l?.pay === true, n: I(l?.n, 1e11), got: I(l?.got, 1e11), at: D8(l?.at), on: D8(l?.on), said: S(l?.said, 12) })).filter(l => l.b && l.k && kid(l.kid) && !seen.has(l.kid) && seen.add(l.kid)); if (links.length) o.links = links;
  return o;
}
let saver = null; // on a child's linked phone, link.js keeps the family of one under its own name
let D = fresh();
function load() { let raw = null; try { raw = localStorage.getItem(KEY); } catch { /* storage is off */ } if (raw === null) return 'new'; let d = null; try { d = clean(JSON.parse(raw)); } catch { /* damaged */ } if (!d) return 'damaged'; D = d; return 'ok'; }
const save = () => { if (saver) return saver(D); try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch { return false; } };
function eraseAll() { for (const k of Object.keys(localStorage)) if (k.startsWith('chore-jar.') && k !== 'chore-jar.version') localStorage.removeItem(k); D = fresh(); }

/* ---------- PINs, codes and passwords: only a scrambled check is ever kept ---------- */
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), rnd = n => crypto.getRandomValues(new Uint8Array(n)), enc = new TextEncoder();
const base = t => crypto.subtle.importKey('raw', enc.encode(t), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
async function lock(text, iter = 310000) { const salt = rnd(16); return { salt: b64(salt), iter, hash: b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, await base(text), 256)) }; }
async function fits(rec, text) { if (!rec) return false; const h = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(rec.salt), iterations: rec.iter }, await base(text), 256)), w = un64(rec.hash); let bad = h.length ^ w.length; for (let i = 0; i < h.length; i++) bad |= h[i] ^ w[i]; return !bad; }
const WAIT = [1, 1, 5, 5, 15, 15, 60]; // minutes, after the 5th wrong try and each one after it
const waitLeft = who => Math.max(0, Math.ceil((who.until - Date.now()) / 6e4));
// who: the parent record or a child, which holds the count of wrong tries
async function tryIt(who, rec, text) {
  if (waitLeft(who)) return 'wait'; who.tries++; if (who.tries >= 5) who.until = Date.now() + WAIT[Math.min(who.tries - 5, WAIT.length - 1)] * 6e4; save(); // counted first, so a reload can't undo it
  if (await fits(rec, text)) { who.tries = 0; who.until = 0; save(); return 'yes'; } return waitLeft(who) ? 'wait' : 'no';
}
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', newRecovery = () => { let s = ''; while (s.length < 16) for (const b of rnd(24)) if (b < 248 && s.length < 16) s += LETTERS[b % 31]; return s; };
const plainCode = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');

/* ---------- Backups: locked with the parent's password ---------- */
async function seal(password) {
  const salt = rnd(16), iv = rnd(12), iter = 600000, { parent, ...rest } = D; // the PIN is never in a backup
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, await base(password), { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(rest)))); let s = ''; for (let i = 0; i < data.length; i += 8192) s += String.fromCharCode(...data.subarray(i, i + 8192));
  return JSON.stringify({ app: 'chore-jar', kind: 'locked backup', v: 1, made: today(), iter, salt: b64(salt), iv: b64(iv), data: btoa(s) });
}
async function unseal(text, password) { // gives the family's data, or throws 'file' or 'password'
  let f; try { f = JSON.parse(text); } catch { throw new Error('file'); } if (f?.app !== 'chore-jar' || f.v !== 1 || !f.data || !(f.iter >= 1e5 && f.iter <= 2e6)) throw new Error('file');
  let out; try { const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(f.salt), iterations: f.iter }, await base(password), { name: 'AES-GCM', length: 256 }, false, ['decrypt']); out = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(f.iv) }, key, un64(f.data)); } catch { throw new Error('password'); }
  const d = clean(JSON.parse(new TextDecoder().decode(out))); if (!d) throw new Error('file'); d.parent = null; return d;
}

/* ---------- Chores: planned ones are worked out from the plan, and saved only once something happens to them ---------- */
const kidOf = x => D.kids.find(k => k.id === x), choreOf = x => D.chores.find(c => c.id === x);
const rate = c => { const p = c.pay, k = D.set.kind; return (k === 'money' && (p.u === 'flat' || p.u === 'hour')) || (k === 'stars' && p.u === 'stars') ? p : { u: 'none', a: 0, h: p.h }; };
const live = i => (i.status === 'wait' || i.status === 'ask') && choreOf(i.chore) ? (p => ({ ...p, h: i.h ?? p.h }))(rate(choreOf(i.chore))) : { ...i.pay, h: i.h ?? i.pay.h }; // fixed once approved
const cents = i => { if (i.status === 'no') return 0; const p = live(i); return p.u === 'flat' ? p.a : p.u === 'hour' ? Math.round(p.a * p.h) : 0; }, stars = i => { if (i.status === 'no') return 0; const p = live(i); return p.u === 'stars' ? p.a : 0; };
const due = (p, kid, d) => p.kids.includes(kid) && p.start <= d && (!p.until || d <= p.until) && (p.every ? gap(p.start, d) % p.every === 0 : p.start === d) && !p.skip.includes(d + '|' + kid);
function onDay(kid, d) { // every chore of one child on one day
  const real = D.items.filter(i => i.kid === kid && i.date === d), did = new Set(real.map(i => i.plan).filter(Boolean));
  return D.plans.filter(p => !did.has(p.id) && due(p, kid, d)).map(p => { const c = choreOf(p.chore), key = `${p.id}~${kid}~${d}`; return { id: key, steps: Steps.tick(Steps.fresh(c.steps), D.ticks[key] || []), kid, chore: c.id, name: c.name, date: d, status: 'todo', plan: p.id, pay: rate(c), h: null, note: '', q: '', why: '' }; }).concat(real);
}
const find = x => { if (!x.includes('~')) return D.items.find(i => i.id === x); const [, kid, d] = x.split('~'); return onDay(kid, d).find(i => i.id === x); };
function put(i, more) { const n = { ...i, ...more }; if (String(n.id).includes('~')) { delete D.ticks[n.id]; n.id = id(); D.items.push(n); } else Object.assign(D.items.find(x => x.id === n.id), n); return n; }
// Steps checked off before a chore is done are kept by day. Once it's done, they belong to the chore's own record.
function check(i, ticked) { if (String(i.id).includes('~')) { if (ticked.length) D.ticks[i.id] = ticked; else delete D.ticks[i.id]; } else put(i, { steps: Steps.tick(i.steps, ticked) }); }
function undo(i) { D.items = D.items.filter(x => x.id !== i.id); const l = i.steps.filter(s => s.done).map(s => s.text); if (i.plan && l.length) D.ticks[`${i.plan}~${i.kid}~${i.date}`] = l; }
const doneIt = i => put(i, { status: 'wait', done: today() });
const approve = i => put(i, { status: 'ok', pay: live(i), done: i.done || today() });
const owedItems = kid => D.items.filter(i => i.kid === kid && i.status === 'ok' && cents(i) > 0), owed = kid => owedItems(kid).reduce((a, i) => a + cents(i), 0);
const starsOf = kid => (kidOf(kid)?.base || 0) + D.items.filter(i => i.kid === kid && i.status === 'ok').reduce((a, i) => a + stars(i), 0) - D.trades.filter(t => t.kid === kid && t.status !== 'no').reduce((a, t) => a + t.price, 0);
function payAll(kid, how, note, date, parts = null) { const list = owedItems(kid), amount = owed(kid); if (!amount) return null; const p = { id: id(), kid, date, amount, how, parts, note, seen: false }; D.pays.push(p); list.forEach(i => { i.status = 'paid'; i.paid = p.id; }); return p; }
function unpay(x) { D.items.forEach(i => { if (i.paid === x) { i.status = 'ok'; i.paid = ''; } }); D.pays = D.pays.filter(p => p.id !== x); }
const stopPlan = (p, from) => { if (from <= p.start) D.plans = D.plans.filter(x => x !== p); else p.until = plus(from, -1); };
const dropChore = x => { D.plans = D.plans.filter(p => p.chore !== x); D.items.forEach(i => { if (i.chore === x) { if (i.status === 'wait' || i.status === 'ask') i.pay = live(i); i.chore = ''; } }); D.chores = D.chores.filter(c => c.id !== x); };
function dropKid(x) { // leaves no trace of the child in this app
  for (const k of ['items', 'pays', 'trades', 'goals']) D[k] = D[k].filter(i => i.kid !== x);
  D.plans.forEach(p => { p.kids = p.kids.filter(k => k !== x); p.skip = p.skip.filter(s => !s.endsWith('|' + x)); }); D.plans = D.plans.filter(p => p.kids.length);
  for (const k of Object.keys(D.totals)) if (k.startsWith(x + '|')) delete D.totals[k]; for (const k of Object.keys(D.ticks)) if (k.split('~')[1] === x) delete D.ticks[k]; D.kids = D.kids.filter(k => k.id !== x); if (D.links) { D.links = D.links.filter(l => l.kid !== x); if (!D.links.length) delete D.links; }
}

/* ---------- Clearing: finished details go after the time the parent chose. Unpaid work and work in review never do ---------- */
function tidy() {
  const cut = monthsBack(D.set.keep), add = (kid, d, n, c, s) => { const t = D.totals[`${kid}|${d.slice(0, 7)}`] ||= { n: 0, c: 0, s: 0 }; t.n += n; t.c += c; t.s += s; }; let gone = 0;
  for (const p of D.pays.filter(p => p.date < cut)) { const mine = D.items.filter(i => i.paid === p.id); add(p.kid, p.date, mine.length, p.amount, 0); D.items = D.items.filter(i => i.paid !== p.id); D.pays = D.pays.filter(x => x !== p); gone++; }
  for (const i of D.items.filter(i => i.date < cut && (i.done || i.date) < cut)) {
    if (i.status === 'no') { D.items = D.items.filter(x => x !== i); gone++; }
    else if (i.status === 'ok' && !cents(i)) { const s = stars(i); add(i.kid, i.date, 1, 0, s); kidOf(i.kid).base += s; D.items = D.items.filter(x => x !== i); gone++; }
  }
  for (const t of D.trades.filter(t => t.date < cut && t.status !== 'wait')) { if (t.status === 'ok') kidOf(t.kid).base -= t.price; D.trades = D.trades.filter(x => x !== t); gone++; }
  const n = D.plans.length; D.plans = D.plans.filter(p => (p.until || (p.every ? '9999' : p.start)) >= cut); D.plans.forEach(p => { p.skip = p.skip.filter(s => s.slice(0, 10) >= cut); }); gone += n - D.plans.length;
  for (const k of Object.keys(D.ticks)) if (k.split('~')[2] < plus(today(), -31) || !find(k)) { delete D.ticks[k]; gone++; }
  if (gone) save(); return gone;
}

self.Data = { WAYS, get D() { return D; }, set D(x) { D = x; }, set saver(f) { saver = f; }, fresh, clean, load, save, eraseAll, lock, fits, tryIt, waitLeft, newRecovery, plainCode, seal, unseal, id, today, plus, gap, iso, at, monthsBack, kidOf, choreOf, rate, live, cents, stars, onDay, find, put, check, undo, doneIt, approve, owed, owedItems, starsOf, payAll, unpay, stopPlan, dropChore, dropKid, tidy };
}
