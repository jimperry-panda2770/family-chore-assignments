'use strict';
/* Linked phones: a child's own phone and the parent's phone pass codes to each other. Nothing goes online.
   A code is a link, drawn as a QR code or sent as a message. Its details sit after the #, which browsers never send to a website.
   link:   parent to child, once. The nickname, picture and the secret the two phones share. The only one that isn't scrambled.
   chores: parent to child. That child's chores, what was decided, questions and the balance. Never anything about another child.
   done:   child to parent. What was finished or taken back since the last chores code that confirmed it.
   Older or repeated codes change nothing, and the parent's phone always decides what work is worth. */
{
const KEY = 'chore-jar.linked', PARTS = 'chore-jar.parts', WEEK = 7, PART = 800; // a code with more letters than this is hard to scan, so it's drawn as several
const { today, plus, gap, kidOf, choreOf, rate } = Data, enc = new TextEncoder();
const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const S = (x, n) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : '', L = x => Array.isArray(x) ? x : [], I = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi ? x : null;
const okB = x => typeof x === 'string' && /^[0-9a-f]{12}$/.test(x), okK = x => typeof x === 'string' && /^[A-Za-z0-9_-]{43}$/.test(x), okKey = x => typeof x === 'string' && /^[A-Za-z0-9-]{1,45}$/.test(x);
// A short mark for some words, the same on every phone
const mark = t => { let h = 2166136261; for (const b of enc.encode(t)) h = Math.imul(h ^ b, 16777619) >>> 0; return h.toString(36); };
const number = last => Math.max(last + 1, Math.floor(Date.now() / 1000)); // by the clock, so codes still count up after a backup is brought back

/* ---------- Scrambling ---------- */
async function pipe(bytes, by, max = Infinity) { const r = new Blob([bytes]).stream().pipeThrough(by).getReader(), all = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel().catch(() => {}); throw new Error('big'); } all.push(value); } const out = new Uint8Array(n); let at = 0; for (const a of all) { out.set(a, at); at += a.length; } return out; }
const keyOf = k => crypto.subtle.importKey('raw', un64(k), 'AES-GCM', false, ['encrypt', 'decrypt']);
async function seal(what, l, o) {
  let body = enc.encode(JSON.stringify(o)), small = 0; try { body = await pipe(body, new CompressionStream('deflate-raw')); small = 1; } catch { /* an older browser sends it longer */ }
  const plain = new Uint8Array(body.length + 1), iv = crypto.getRandomValues(new Uint8Array(12)); plain[0] = small; plain.set(body, 1);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(`${what} ${l.b}`) }, await keyOf(l.k), plain)), all = new Uint8Array(12 + c.length); all.set(iv); all.set(c, 12);
  return `${APP.url}#${what}=${l.b}.${b64(all)}`;
}
async function unseal(what, l, body) { // gives what the other phone said, or throws
  const all = un64(body), p = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.subarray(0, 12), additionalData: enc.encode(`${what} ${l.b}`) }, await keyOf(l.k), all.subarray(12)));
  const o = JSON.parse(new TextDecoder().decode(p[0] ? await pipe(p.subarray(1), new DecompressionStream('deflate-raw'), 1e6) : p.subarray(1))); if (o?.v !== 1) throw new Error('new'); return o;
}

/* ---------- Codes ---------- */
const FIND = /#(link|chores|done)=([0-9a-f]{12})?\.?([A-Za-z0-9_-]{20,60000})/, PIECE = /#part=([0-9a-f]{8})\.(\d{1,2})\.(\d{1,2})\.([A-Za-z0-9_=.-]{1,900})/;
function parts(url) { // one link, or several that hold a piece each
  if (url.length <= PART + 90) return [url]; const text = url.split('#')[1], n = Math.ceil(text.length / PART), size = Math.ceil(text.length / n), s = hex(4); return Array.from({ length: n }, (_, i) => `${APP.url}#part=${s}.${i + 1}.${n}.${text.slice(i * size, (i + 1) * size)}`);
}
// Finds a code in any text. Gives { what, b, body }, or { piece, of, missing } while some pieces are still to come, or nothing
function read(text) {
  const p = String(text).match(PIECE);
  if (p) {
    const [, s, i, n, piece] = p, at = +i, of = +n; if (!at || at > of) return null; let w = null; try { w = JSON.parse(localStorage.getItem(PARTS)); } catch { /* start again */ } if (!w || w.s !== s || w.of !== of || !w.l || typeof w.l !== 'object') w = { s, of, l: {} }; w.l[at] = piece;
    const missing = Array.from({ length: of }, (_, x) => x + 1).filter(x => typeof w.l[x] !== 'string'); if (missing.length) { try { localStorage.setItem(PARTS, JSON.stringify(w)); } catch { return null; } return { piece: at, of, missing }; }
    localStorage.removeItem(PARTS); text = '#' + Array.from({ length: of }, (_, x) => w.l[x + 1]).join('');
  }
  const m = String(text).match(FIND); if (!m) return null; const [, what, b, body] = m;
  if (what === 'link') { try { const o = JSON.parse(new TextDecoder().decode(un64(body))); return o.v === 1 && okB(o.b) && okK(o.k) && S(o.n, 24) ? { what, b: o.b, k: o.k, name: S(o.n, 24), pic: I(o.p, 0, 11) ?? 0, color: I(o.c, 0, 7) ?? 0 } : null; } catch { return null; } }
  return b ? { what, b, body } : null;
}

/* ---------- Steps and names, as short as they can be ---------- */
// A step that the app suggests itself travels as its mark. Both phones have the words. These names find every list in steps.js, and a test checks that.
const LISTS = ['Speech session', 'Online class', 'Mowing', 'Shoveling snow', 'Raking leaves', 'Dishwasher', 'Dishes', 'Laundry', 'Trash', 'Bathroom', 'Make the bed', 'Kitchen', 'Vacuuming', 'Mopping', 'Dusting', 'Walking', 'Litter box', 'Pets', 'Set the table', 'Plants', 'Wash the car', 'Tidy the bedroom'];
const KNOWN = new Map(LISTS.flatMap(Steps.startersFor).map(t => [mark(t), t])), known = new Set(KNOWN.values());
const packStep = t => known.has(t) ? '~' + mark(t) : t.startsWith('~') ? ' ' + t : t;
const openStep = t => { if (typeof t !== 'string') return ''; if (t[0] !== '~') return S(t, 100); const w = KNOWN.get(t.slice(1)); if (!w) throw new Error('new'); return w; };
const short = (list, id) => { const s = id.slice(0, 8); return list.filter(x => x.id.startsWith(s)).length > 1 ? id : s; };
const match = (list, s) => list.find(x => x.id === s) || (s.length >= 8 && (l => l.length === 1 ? l[0] : undefined)(list.filter(x => x.id.startsWith(s)))) || undefined;
const PAY = { f: 'flat', h: 'hour', s: 'stars' }, packPay = p => p.u === 'none' ? 0 : [p.u[0], p.a, p.h], openPay = p => Array.isArray(p) && Object.hasOwn(PAY, p[0]) ? { u: PAY[p[0]], a: I(p[1], 0, 9999999) ?? 0, h: Number.isFinite(p[2]) ? Math.min(24, Math.max(0, p[2])) : 1 } : { u: 'none', a: 0, h: 1 };
const STATE = { w: 'wait', q: 'ask', o: 'ok', n: 'no', p: 'paid' }, letter = s => Object.keys(STATE).find(k => STATE[k] === s);
// What both phones call one piece of work: its plan and day, or for other work its own number
const dayKey = (plan, date) => `${plan}-${date.replaceAll('-', '')}`, ownName = i => /^x|-\d{8}$/.test(i.id) ? i.id : 'x' + i.id.slice(0, 8), nameOf = i => i.plan ? dayKey(i.plan, i.date) : ownName(i);

/* ---------- The parent's side ---------- */
const all = () => Data.D.links || [], linkOf = kid => all().find(l => l.kid === kid), byCode = b => all().find(l => l.b === b);
function make(kid, pay) { Data.D.links = [...all().filter(l => l.kid !== kid), { kid, b: hex(6), k: b64(crypto.getRandomValues(new Uint8Array(32))), pay, n: 0, got: 0, at: '', on: '', said: '' }]; return linkOf(kid); }
function cut(kid) { Data.D.links = all().filter(l => l.kid !== kid); if (!Data.D.links.length) delete Data.D.links; }
function linkCode(l) { const k = kidOf(l.kid); return `${APP.url}#link=${b64(enc.encode(JSON.stringify({ v: 1, b: l.b, k: l.k, n: k.name, p: k.pic, c: k.color })))}`; }
// Everything the child's phone may know on this day, and nothing about anyone else
function choresFor(l, day = today()) {
  const D = Data.D, k = kidOf(l.kid), from = plus(day, -WEEK), pays = l.pay && D.set.kind !== 'none';
  const first = p => !p.every || p.start >= from ? p.start : plus(p.start, Math.ceil(gap(p.start, from) / p.every) * p.every);
  const plans = D.plans.filter(p => p.kids.includes(k.id) && choreOf(p.chore) && first(p) >= from && (!p.until || p.until >= first(p)));
  const items = D.items.filter(i => i.kid === k.id && (i.date >= from || i.status === 'ask')).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 200);
  const chores = D.chores.filter(c => c.extra || plans.some(p => p.chore === c.id)), worth = c => pays ? packPay(rate(c)) : 0, seen = [];
  const word = i => { const n = chores.findIndex(c => c.id === i.chore); if (n >= 0) return n; if (!seen.includes(i.name)) seen.push(i.name); return -1 - seen.indexOf(i.name); };
  const list = items.map(i => {
    const at = plans.findIndex(p => p.id === i.plan), c = choreOf(i.chore), more = {}, p = pays ? packPay({ ...Data.live(i) }) : 0; if (i.q && i.status !== 'wait') more.q = i.q; if (i.why) more.y = i.why; if (i.status === 'ask' && i.note) more.t = i.note;
    if (i.status === 'ask' && i.steps.length) more.s = i.steps.map(s => [packStep(s.text), s.done ? 1 : s.again ? 2 : 0]); if (JSON.stringify(p) !== JSON.stringify(c ? worth(c) : 0)) more.r = p;
    return [at >= 0 ? at : i.id.startsWith(l.b + '-') ? i.id.slice(13) : 'x' + i.id.slice(0, 8), word(i), gap(day, i.date), letter(i.status), ...(Object.keys(more).length ? [more] : [])];
  });
  // Repeated work that was approved or paid, with nothing else to say, is one number for each plan: a bit for each of the last days
  const plainOne = i => i.length === 4 && typeof i[0] === 'number' && 'op'.includes(i[3]) && i[2] <= 0 && i[2] >= -WEEK && chores[i[1]]?.id === plans[i[0]].chore, packed = {}; for (const i of list.filter(plainOne)) { const n = `${i[0]} ${i[3]}`; packed[n] = (packed[n] || 0) | 1 << -i[2]; }
  return { v: 1, d: day, z: Object.entries(packed).map(([n, bits]) => [+n.split(' ')[0], n.split(' ')[1], bits]), g: [k.name, k.pic, k.color], k: pays ? D.set.kind : 'none', s: D.set.sign, b: l.pay && (pays || Data.owed(k.id)) ? [Data.owed(k.id), Data.starsOf(k.id)] : 0,
    c: chores.map(c => [short(D.chores, c.id), c.name, worth(c), c.extra ? 1 : 0, c.steps.map(packStep)]), w: seen,
    p: plans.map(p => [short(D.plans, p.id), chores.findIndex(c => c.id === p.chore), gap(day, first(p)), p.every, p.until ? gap(day, p.until) : null, p.skip.filter(s => s.slice(11) === k.id && s.slice(0, 10) >= from).map(s => gap(day, s.slice(0, 10)))]), i: list.filter(i => !plainOne(i)) };
}
// Work that only waits isn't news: the child's phone told us about it
const sum = (l, day) => { const o = choresFor(l, day); return mark(JSON.stringify({ ...o, w: 0, i: o.i.filter(i => i[3] !== 'w').map(i => i[1] < 0 ? [i[0], -1, ...i.slice(2)] : i) })); };
const behind = l => !l.on || l.said !== sum(l, l.on); // has anything changed since the last code was shown?
async function choresCode(l) { const o = choresFor(l); l.n = number(l.n); l.on = o.d; l.said = sum(l, o.d); return seal('chores', l, { ...o, n: l.n, a: l.got }); }

// Reads a done code. Nothing changes until add() is called with what this gives
async function openDone(c) {
  const l = byCode(c.b); if (!l) throw new Error('gone'); const o = await unseal('done', l, c.body), day = /^\d{4}-\d\d-\d\d$/.test(o.d) ? o.d : today(), m = I(o.m, 1, 1e11), n = L(o.w); if (!m) throw new Error('bad');
  if (m <= l.got) return { l, same: true }; const date = x => { const g = I(x, -400, 2), d = g === null ? '' : plus(day, g); return d && d <= plus(today(), 1) ? d : ''; };
  const list = L(o.x).slice(0, 400).map(x => { const d = date(x?.[2]), w = L(n[x?.[1]]); return okKey(x?.[0]) && d && S(w[1], 50) ? { key: x[0], chore: S(w[0], 45), name: S(w[1], 50), date: d, done: date(x[3]) || d, note: typeof x[4] === 'string' ? x[4].trim().slice(0, 300) : '', ticks: L(x[5]).slice(0, 20).map(t => S(t, 10)) } : null; }).filter(Boolean);
  const back = L(o.u).slice(0, 400).filter(okKey), out = { l, m, heard: I(o.c, 0, 1e11) ?? 0, list, back }; out.news = list.filter(e => { const i = have(l, e); return !i || i.status === 'wait' || i.status === 'ask'; }); out.undone = back.map(key => have(l, { key })).filter(i => i?.status === 'wait'); return out;
}
// The parent's own record of this work, if there is one
function have(l, { key, chore, date }) {
  const D = Data.D, mine = D.items.filter(i => i.kid === l.kid), m = key.match(/^(.+)-(\d{4})(\d\d)(\d\d)$/), own = mine.find(i => i.id === `${l.b}-${key}`) || mine.find(i => ownName(i) === key); if (own || !m) return own;
  const p = match(D.plans, m[1]), on = `${m[2]}-${m[3]}-${m[4]}`, hit = p && mine.find(i => i.plan === p.id && i.date === on); if (hit) return hit;
  if (p && Data.onDay(l.kid, on).some(i => i.plan === p.id)) return undefined; const c = chore && match(D.chores, chore); return c && mine.find(i => i.chore === c.id && i.date === (date || on)); // the plan was changed since
}
function add({ l, m, heard, list, back }) {
  const D = Data.D; let n = 0; const ticked = (steps, e) => Steps.tick(steps, steps.filter(s => e.ticks.includes(mark(s.text))).map(s => s.text));
  for (const e of list) {
    const old = have(l, e); if (old) { if (old.status === 'wait' || old.status === 'ask') { Data.put(old, { status: 'wait', note: e.note, done: e.done, steps: ticked(old.steps, e) }); n++; } continue; } // what the parent decided stays
    const k = e.key.match(/^(.+)-\d{8}$/), p = k && match(D.plans, k[1]), due = p && Data.onDay(l.kid, e.date).find(i => i.plan === p.id && i.status === 'todo'), c = match(D.chores, e.chore); n++;
    if (due) Data.put(due, { status: 'wait', note: e.note, done: e.done, steps: ticked(due.steps, e) });
    else D.items.push({ id: `${l.b}-${e.key}`, kid: l.kid, chore: c?.id || '', name: c?.name || e.name, date: e.date, status: 'wait', pay: c ? rate(c) : { u: 'none', a: 0, h: 1 }, h: null, plan: '', note: e.note, q: '', why: '', done: e.done, paid: '', steps: c ? ticked(Steps.fresh(c.steps), e) : [] });
  }
  for (const key of back) { const i = have(l, { key }); if (i?.status === 'wait') { Data.undo(i); n++; } }
  l.got = m; l.at = today(); if (heard < l.n) l.said = ''; return n;
}

/* ---------- The child's side ---------- */
// { b, k, n: number of the last chores code, out: number of the last done code, at, bal: [money, stars], sent: what the parent was shown, fam: a family of one }
let ME = null;
const write = m => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, ...m })); return true; } catch { return false; } };
function load() {
  ME = null; let raw = null; try { raw = localStorage.getItem(KEY); } catch { /* storage is off */ } if (raw === null) return 'none'; let x = null; try { x = JSON.parse(raw); } catch { /* damaged */ }
  const fam = x?.v === 1 && okB(x.b) && okK(x.k) && Data.clean(x.fam); if (!fam || fam.kids.length !== 1 || fam.kids[0].id !== x.b) return 'damaged'; const sent = {};
  for (const [k, s] of Object.entries(x.sent && typeof x.sent === 'object' ? x.sent : {})) if (okKey(k) && I(s?.m, 0, 1e11) !== null) sent[k] = { m: s.m, h: S(s.h, 12), ok: s.ok === true };
  ME = { b: x.b, k: x.k, n: I(x.n, 0, 1e11) ?? 0, out: I(x.out, 0, 1e11) ?? 0, at: Number.isFinite(x.at) ? x.at : 0, bal: L(x.bal).length === 2 ? x.bal.map(v => I(v, -1e9, 1e9) ?? 0) : null, sent, fam }; return 'ok';
}
const save = D => { ME.fam = D; return write(ME); };
function join(c) { const fam = Data.fresh(); fam.set.kind = 'none'; fam.kids = [{ id: c.b, name: c.name, color: c.color, pic: c.pic, code: null, tries: 0, until: 0, base: 0, toured: false }]; const m = { b: c.b, k: c.k, n: 0, out: 0, at: 0, bal: null, sent: {}, fam }; if (!write(m)) return false; ME = m; return true; }
function leave() { localStorage.removeItem(KEY); localStorage.removeItem(PARTS); ME = null; }
const look = i => mark(JSON.stringify([i.date, i.note, i.steps.map(s => s.done)])); // changes when the child changes something
// Finished work the parent hasn't confirmed yet, and work that was taken back
function waiting() {
  const now = new Map(ME.fam.items.map(i => [nameOf(i), i])), fresh = ME.fam.items.filter(i => i.status === 'wait' && !(s => s?.ok && s.h === look(i))(ME.sent[nameOf(i)]));
  return { fresh, back: Object.keys(ME.sent).filter(k => !now.has(k) && !(ME.sent[k].h === '' && ME.sent[k].ok)) };
}
async function doneCode() {
  const { fresh, back } = waiting(), day = today(), m = number(ME.out), w = [], word = i => { const n = w.findIndex(x => x[0] === i.chore && x[1] === i.name); return n >= 0 ? n : w.push([i.chore, i.name]) - 1; }, sent = { ...ME.sent };
  const x = fresh.map(i => { const k = nameOf(i), h = look(i), t = i.steps.filter(s => s.done).map(s => mark(s.text)), r = [k, word(i), gap(day, i.date), gap(day, i.done || i.date)]; if (sent[k]?.h !== h) sent[k] = { m, h, ok: false }; if (i.note || t.length) r.push(i.note || 0); if (t.length) r.push(t); return r; });
  for (const k of back) if (sent[k].h !== '') sent[k] = { m, h: '', ok: false }; const next = { ...ME, out: m, sent }; if (!write(next)) throw new Error('full'); ME = next; return seal('done', ME, { v: 1, m, c: ME.n, d: day, w, x, u: back });
}
// Takes in a chores code. Gives 'same', 'old' or 'ok', or throws
async function takeChores(c) {
  if (!ME || c.b !== ME.b) throw new Error('gone'); const o = await unseal('chores', ME, c.body), n = I(o.n, 1, 1e11), day = /^\d{4}-\d\d-\d\d$/.test(o.d) ? o.d : ''; if (!n || !day) throw new Error('bad'); if (n <= ME.n) return n === ME.n ? 'same' : 'old';
  const was = ME.fam, from = plus(day, -WEEK), date = x => { const g = I(x, -800, 800); return g === null ? '' : plus(day, g); }, heard = I(o.a, 0, 1e11) ?? 0, sent = {};
  for (const [k, s] of Object.entries(ME.sent)) { const ok = s.m <= heard; // after an older backup comes back, the parent has heard less than before
    if (!(ok && s.h === '')) sent[k] = { ...s, ok }; }
  const chores = L(o.c).slice(0, 300).map(x => ({ id: okKey(x?.[0]) ? x[0] : '', name: S(x?.[1], 50), pay: openPay(x?.[2]), extra: x?.[3] === 1, steps: L(x?.[4]).slice(0, 20).map(openStep) })), plans = L(o.p).slice(0, 600).map(p => ({ id: okKey(p?.[0]) ? p[0] : '', chore: chores[p?.[1]]?.id || '', kids: [ME.b], start: date(p?.[2]), every: [0, 1, 7, 14].includes(p?.[3]) ? p[3] : 0, until: p?.[4] === null ? '' : date(p?.[4]), skip: L(p?.[5]).slice(0, 60).map(d => `${date(d)}|${ME.b}`) }));
  const mine = new Map(was.items.map(i => [nameOf(i), i])), own = i => i.status === 'wait' && !(s => s?.ok && s.h === look(i))(sent[nameOf(i)]), items = [], done = new Set();
  const many = L(o.z).slice(0, 600).flatMap(z => plans[z?.[0]] && I(z[2], 0, 255) ? Array.from({ length: WEEK + 1 }, (_, d) => d).filter(d => z[2] & 1 << d).map(d => [z[0], L(o.p)[z[0]][1], -d, z[1]]) : []);
  for (const e of [...L(o.i).slice(0, 400), ...many]) {
    const plan = plans[e?.[0]], d = date(e?.[2]), key = plan ? dayKey(plan.id, d) : okKey(e?.[0]) ? e[0] : '', status = Object.hasOwn(STATE, e?.[3]) ? STATE[e[3]] : '', c = chores[e?.[1]], name = c ? c.name : S(L(o.w)[-1 - e?.[1]], 50), more = e?.[4] && typeof e[4] === 'object' ? e[4] : {}; if (!key || !d || !status || !name || done.has(key)) continue; done.add(key);
    const old = mine.get(key), q = typeof more.q === 'string' ? more.q.slice(0, 300) : ''; if (!old && sent[key] && status === 'wait') continue; // taken back here, and the parent hasn't heard yet
    if (old && own(old) && (status === 'wait' || status === 'ask' && old.q === q)) { items.push({ ...old, id: plan ? old.id : key, chore: c?.id || '', plan: plan?.id || '' }); continue; }
    const i = { id: plan && old?.id || key, kid: ME.b, chore: c?.id || '', name, date: d, status, pay: 'r' in more ? openPay(more.r) : c?.pay || openPay(0), h: null, plan: plan?.id || '', note: typeof more.t === 'string' ? more.t : old?.note || '', q, why: typeof more.y === 'string' ? more.y : '', done: old?.done || d, paid: '', steps: Array.isArray(more.s) ? more.s.slice(0, 20).map(s => ({ text: openStep(s?.[0]), done: s?.[1] === 1, again: s?.[1] === 2 })) : old?.steps || [] }; items.push(i); if (status === 'wait') sent[key] = { m: sent[key]?.m ?? 0, h: look(i), ok: true }; // the parent knows about it
  }
  for (const [key, i] of mine) if (!done.has(key) && (own(i) || i.date < from && i.date > plus(day, -60) && !['wait', 'ask'].includes(i.status))) items.push(plans.some(p => p.id === i.plan) ? i : { ...i, id: key, plan: '' });
  const now = new Set(items.map(nameOf)); for (const key of mine.keys()) if (!now.has(key)) delete sent[key]; // gone because of the parent, so it wasn't taken back here
  const g = L(o.g), k = was.kids[0], fam = Data.clean({ ...Data.fresh(), made: was.made, set: { ...was.set, kind: o.k, sign: o.s, keep: 3 }, kids: [{ ...k, name: S(g[0], 24) || k.name, pic: I(g[1], 0, 11) ?? k.pic, color: I(g[2], 0, 7) ?? k.color }], chores, plans, items, ticks: was.ticks });
  const next = { ...ME, n, at: Date.now(), bal: L(o.b).length === 2 ? o.b.map(v => I(v, -1e9, 1e9) ?? 0) : null, sent, fam }; if (!write(next)) throw new Error('full'); ME = next; return 'ok';
}

self.Link = { KEY, KNOWN, get me() { return ME; }, all, linkOf, byCode, make, cut, linkCode, choresFor, behind, choresCode, openDone, add, load, save, join, leave, waiting, doneCode, takeChores, read, parts, seal, mark };
}
