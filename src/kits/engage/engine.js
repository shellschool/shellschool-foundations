// The engagement behind the windows: clock, permission, messages, forms, notes, evidence, findings, report. No DOM in here, so everything also runs in node.
import { PEOPLE } from './people.js'; import { sha256 } from '../crypto/hash.js'; import { shown } from '../web/http.js';
const MIN = 6e4; export const p2 = (n) => String(n).padStart(2, '0');
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const hm = (t) => { const d = new Date(t); return `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; }; export const ymd = (t) => new Date(t).toISOString().slice(0, 10); export const day = (t) => { const d = new Date(t); return `${DAYS[d.getUTCDay()].slice(0, 3)} ${d.getUTCDate()} ${MON[d.getUTCMonth()].slice(0, 3)}`; };
export const stamp = (t) => `${ymd(t)} ${hm(t)}:${p2(new Date(t).getUTCSeconds())}`;
const when = (s) => Date.parse(/Z$/.test(s) ? s : `${s.length > 10 ? s : s + 'T00:00'}${s.length > 16 ? '' : ':00'}Z`);
const mins = (s) => { const m = /^(\d{1,2})[:.]?(\d{2})?$/.exec(String(s ?? '').trim()); return m && +m[1] < 25 && +(m[2] ?? 0) < 60 ? +m[1] * 60 + +(m[2] ?? 0) : NaN; };
export const words = (t) => String(t ?? '').trim().split(/\s+/).filter(Boolean).length;
const rx = (s) => { const i = s.lastIndexOf('/'); return new RegExp(s.slice(1, i), s.slice(i + 1).includes('i') ? s.slice(i + 1) : s.slice(i + 1) + 'i'); };
export const hashOf = (text) => [...sha256(new TextEncoder().encode(text))].map((b) => b.toString(16).padStart(2, '0')).join('');
export const norm = (x) => String(x ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

// ---------- forms ----------
// A field: { key, label, help, type: select | checks | text | area | time | date | number, options: [text or { t, no: why it is wrong, must: why it is missed }], accept, wrong, need: [[/re/, what is missing]], avoid: [[/re/, why not]], min, max (words), pick: [texts to insert, or { t, no }], opt: true }
export const opt = (o) => (typeof o === 'object' && o !== null ? { ...o, v: String(o.v ?? o.t) } : { t: String(o), v: String(o) });
export function judge(f, v) { // null when the value is good, otherwise one sentence about it
  const O = (f.options ?? []).map(opt); const empty = f.type === 'checks' ? !(v?.length) : !String(v ?? '').trim();
  if (f.type === 'checks') { const V = v ?? []; const bad = O.find((o) => o.no && V.includes(o.v)); if (bad) return bad.no; const miss = O.find((o) => o.must && !V.includes(o.v)); if (miss) return typeof miss.must === 'string' ? miss.must : `"${miss.t}" is missing.`; return empty && !f.opt ? f.empty ?? 'Nothing is chosen yet.' : null; }
  if (empty) return f.opt ? null : f.empty ?? 'This is still empty.';
  if (O.length) { const o = O.find((x) => x.v === String(v)); return o ? o.no ?? null : 'Choose one of the lines.'; }
  if (f.type === 'time' && Number.isNaN(mins(v))) return 'Write a time as hh:mm.'; const t = String(v);
  for (const o of (f.pick ?? []).map(opt)) if (o.no && norm(t).includes(norm(o.t))) return o.no;
  if (f.accept && !f.accept.some((a) => (/^\/.*\/i?$/.test(a) ? rx(a).test(t.trim()) : norm(a) === norm(t)))) return f.wrong ?? 'That does not fit.';
  for (const [r, why] of f.avoid ?? []) { const m = rx(r).exec(t); if (m) return why.replace('%', m[0].trim()); } for (const [r, why] of f.need ?? []) if (!rx(r).test(t)) return why;
  if (f.min && words(t) < f.min) return `${words(t)} words. Write at least ${f.min}.`; if (f.max && words(t) > f.max) return `${words(t)} words. Keep it under ${f.max + 1}.`; return null;
}
export const judgeAll = (F, V) => Object.fromEntries(F.map((f) => [f.key, judge(f, V[f.key])]).filter(([, e]) => e));
export function solve(F) { // values that pass, for the tests and for nobody else
  return Object.fromEntries(F.map((f) => { const O = (f.options ?? []).map(opt); if (f.sample !== undefined) return [f.key, f.sample]; if (f.type === 'checks') { const m = O.filter((o) => o.must).map((o) => o.v); return [f.key, m.length ? m : O.filter((o) => !o.no).map((o) => o.v)]; } if (O.length) return [f.key, O.find((o) => !o.no).v]; if (f.pick) return [f.key, f.pick.map(opt).filter((o) => !o.no).map((o) => o.t).join(' ')]; return [f.key, (f.accept ?? ['']).find((a) => !/^\//.test(a)) ?? '']; }));
}

export class Engagement {
  constructor(m, conf = {}) {
    this.m = m; this.conf = conf; this.subs = new Set(); this.kv = {}; this.seen = new Set(); this.sent = []; this.extra = []; this.got = new Map(); this.values = {}; this.errs = {}; this.sorted = {}; this.decks = conf.decks ?? []; this.log = []; this.breaches = []; this.blocked = null; this.stopped = null; this.notes = []; this.ev = []; this.findings = []; this.calls = []; this.outs = []; this.home = '/home/' + (m.user ?? 'learner') + '/harbourline';
    if (conf.clock) m.skip?.(when(conf.clock) - m.now()); this.start = m.now(); this.policy = conf.policy ? { signed: true, ...conf.policy } : null; this.st = null;
    for (const n of conf.notes ?? []) this.notes.push({ id: this.notes.length + 1, t: n.at ? when(n.at) : this.start, text: n.text, tag: n.tag ?? 'note' });
    for (const e of conf.evidence ?? []) this.store({ title: e.title, text: e.text, src: e.src ?? 'terminal', t: e.at ? when(e.at) : this.start, by: e.by, quiet: true, redact: e.redact, changed: e.changed });
    for (const f of conf.findings ?? []) { const v = {}; for (const x of this.fieldsOf('finding', f)) v[x.key] = f.values?.[x.key] ?? (x.type === 'checks' ? [] : ''); this.findings.push({ id: f.id, f, v, state: f.state ?? 'draft', errs: {} }); }
    for (const [k, F] of Object.entries(conf.forms ?? {})) this.values[k] = Object.fromEntries(F.fields.map((f) => [f.key, f.value ?? (f.type === 'checks' ? [] : '')]));
    this.deliver(true);
  }
  now() { return this.m.now(); } on(f) { this.subs.add(f); return () => this.subs.delete(f); } emit(k, x) { for (const f of [...this.subs]) f(k, x); }
  set(k, v = true) { this.kv[k] = v; if (this.st) this.st.set(k, v); else this.m.note?.(k, v); this.emit('set', k); }
  bind(st) { if (this.st === st || !st) return; this.st = st; this.restore(st); st.on((t) => { if (t === 'check' || t === 'set') this.deliver(); }); for (const [k, v] of Object.entries(this.kv)) st.set(k, v); this.deliver(true); }
  mend(name) { const D = this.m.web?.site(name)?.db; if (D) { D.down = false; D.mended = true; } }
  restore(st) { // the page was loaded again: tasks that are done stay done, so the computer must fit to them
    const T = (st.lab?.checks ?? []).filter((c) => st.done[c.id]); if (!T.length) return; const C = T.map((c) => c.condition ?? '').join(' && '); const all = (n) => [...C.matchAll(new RegExp(`(?<![!\\w])${n}\\(([\\w.-]*)\\)`, 'g'))].map((m) => m[1]);
    for (const [id, t] of Object.entries(this.conf.clocks ?? {})) if (st.done[id] && when(t) > this.now()) this.m.skip?.(when(t) - this.now());
    if (all('signed').length && this.form('roe') && !this.policy) this.sign(solve(this.form('roe').fields)); for (const id of all('called')) { this.kv['call.' + id] = true; for (const n of Object.values((this.conf.calls ?? []).find((c) => c.id === id)?.nodes ?? {})) if (n.up) this.mend(n.up); } for (const id of all('sentmail')) this.kv['sent.' + id] = true; for (const id of all('readmail')) this.seen.add(id);
    for (const id of all('deck')) { const D = this.decks.find((d) => d.id === id); if (D) this.sorted[id] = { A: Object.fromEntries(D.cards.map((c) => [c.id, c.a])), bad: [], ok: true }; } for (const id of all('finding')) { const x = this.findings.find((f) => f.id === id); if (x) { x.v = solve(x.f.fields); x.state = 'ready'; this.kv['finding.' + id] = true; } }
    if (all('scopeok').length) { const R = this.conf.scope?.rows ?? []; this.scopeCheck(Object.fromEntries(R.map((r) => [r.id, r.a]))); } const R = this.conf.report; if (all('reportok').length && R) { const P = R.parts.filter((x) => !x.no); this.press = { parts: [...P.filter((x) => x.pos).sort((a, b) => a.pos - b.pos), ...P.filter((x) => !x.pos), ...R.parts.filter((x) => x.no)].map((x) => ({ id: x.id, on: !x.no })), v: solve(R.fields ?? []) }; this.kv['report.ok'] = true; }
  }
  met(c) { if (!c) return true; if (!this.st) return false; return /[(=<>~!&| ]|\./.test(c) ? this.st.test(c) : !!this.st.done[c]; }
  person(k) { return PEOPLE[k] ?? this.conf.people?.[k] ?? { name: k, mail: '', role: '', firm: '' }; }

  // ---------- messages ----------
  deliver(first) { for (const x of this.conf.mail ?? []) if (!this.got.has(x.id) && this.met(x.after)) { if (x.clock && when(x.clock) > this.now()) this.skip(when(x.clock) - this.now()); if (x.up) this.mend(x.up); this.got.set(x.id, x.at ? when(x.at) : this.now()); if (!x.after || first) { this.emit('mail', null); continue; } this.emit('mail', x); } }
  inbox() { return [...(this.conf.mail ?? []).filter((x) => this.got.has(x.id)).map((x) => ({ ...x, t: this.got.get(x.id) })), ...this.extra].sort((a, b) => b.t - a.t); }
  read(id) { this.seen.add(id); this.set('mail.read.' + id); }
  push(from, subj, body, o = {}) { const x = { id: 'x' + (this.extra.length + 1), from, subj, body, t: this.now(), ...o }; this.extra.push(x); this.emit('mail', x); return x; }
  reply(id, v) { const x = this.inbox().find((y) => y.id === id); const R = x?.reply; if (!R) return null; const errs = judgeAll(R.fields, v); const text = R.fields.map((f) => [].concat(v[f.key] ?? '').join('\n')).filter(Boolean).join('\n\n'); this.sent.push({ to: x.from, subj: 'Re: ' + x.subj, body: text, t: this.now(), re: id }); const bad = Object.values(errs); if (bad.length) this.push(R.by ?? x.from, 'Re: ' + x.subj, `${R.bad ?? 'Thank you for your answer. Something is not right yet.'}\n\n${bad.map((b) => '- ' + b).join('\n')}\n\nPlease write again.`, { re: id, reply: R }); else { if (R.good) this.push(R.by ?? x.from, 'Re: ' + x.subj, R.good, { re: id }); this.set('sent.' + (x.re ?? id)); } this.set('mail.tried.' + (x.re ?? id)); return errs; }

  // ---------- forms and card decks ----------
  form(k) { return this.conf.forms?.[k]; }
  submit(k, v = this.values[k]) { const F = this.form(k); this.values[k] = v; const e = this.errs[k] = judgeAll(F.fields, v); const ok = !Object.keys(e).length; this.set(`form.${k}.tried`); if (ok) { this.set(`form.${k}`); if (k === 'roe') this.sign(v); if (F.good && F.by) this.push(F.by, F.goodSubj ?? F.title, F.good); } this.emit('form', k); return e; }
  sort(k, A) { const D = this.decks.find((d) => d.id === k); const bad = D.cards.filter((c) => A[c.id] !== c.a); this.sorted[k] = { A: { ...A }, bad: bad.map((c) => c.id), ok: !bad.length }; this.set(`deck.${k}.tried`); if (!bad.length) this.set(`deck.${k}`); this.emit('deck', k); return bad; }

  // ---------- permission ----------
  sign(v) { const d = this.conf.policy ?? this.conf.roe ?? {}; this.policy = { ...d, signed: true, targets: v.targets ?? d.targets ?? [], from: v.from ?? d.from, to: v.to ?? d.to, days: d.days ?? [v.first, v.last], methods: v.methods ?? d.methods ?? [] }; for (const k of ['contact', 'second', 'urgent', 'data', 'stop', 'src']) if (typeof v[k] === 'string' && v[k]) this.policy[k] = v[k]; this.set('policy'); }
  windowAt(t, P = this.policy) { if (!P?.days) return { open: !!P?.signed }; const d = ymd(t), a = mins(P.from ?? '0:00'), b = mins(P.to ?? '24:00'), n = (t % 864e5) / MIN, w = new Date(t).getUTCDay(); const dayOk = [P.days, ...(P.more ?? [])].some(([x, y]) => d >= x && d <= y) && (P.weekend || (w > 0 && w < 6)); return { open: dayOk && n >= a && n < b, dayOk, before: n < a }; }
  nextOpen(P = this.policy) { if (!P?.days) return null; const a = mins(P.from ?? '0:00'); let d = Math.floor(this.now() / 864e5) * 864e5; for (let i = 0; i < 90; i++, d += 864e5) { const t = d + a * MIN; if (t >= this.now() && this.windowAt(t, P).open) return t; } return null; }
  kindOf(host) { const A = this.conf.assets ?? []; return A.find((a) => a.host === host || a.ip === host || (a.names ?? []).includes(host)); }
  verdict({ host, t = this.now(), how = 'web' }, P = this.policy) { // may this be done? -> { ok, why, text }
    const a = this.kindOf(host); if (a?.kind === 'public') return { ok: true, why: 'public', text: 'A public source. It belongs to somebody else and is made to be read. Nothing of the client is touched.' };
    if (!P?.signed) return { ok: false, why: 'unsigned', text: 'There is no signed permission yet. Without it, every test is an attack.' }; const T = [].concat(P.targets ?? []); const names = [host, a?.host, a?.ip, ...(a?.names ?? [])].filter(Boolean);
    if (!names.some((n) => T.includes(n))) return { ok: false, why: 'scope', text: `${a?.host ?? host} is not on the list of targets.${a?.owner && a.owner !== 'Harbourline' ? ` It belongs to ${a.owner}.` : ''}` }; if (this.stopped) return { ok: false, why: 'stopped', text: 'The test is stopped. Nothing may be sent before both sides agree to go on.' };
    const M = P.methods ?? []; const need = { scan: 'scan', guess: 'guess', load: 'load', social: 'social', change: 'change' }[how]; if (need && !M.includes(need)) return { ok: false, why: 'method', text: `The document does not allow this: ${NAMES[need]}.` };
    const w = this.windowAt(t, P); if (!w.open) return { ok: false, why: 'time', text: w.dayOk ? `The test window is ${P.from} to ${P.to}. ${hm(t)} is outside.` : `${day(t)} is not a day of the test.` }; return { ok: true, why: 'ok', text: 'The target is on the list, the time is inside the window, and the method is allowed.' };
  }
  touch(host, how, what) { const a = this.kindOf(host); if (!a) return null; const v = this.verdict({ host, how }); const L = this.log.at(-1); if (L && L.host === a.host && L.how === how && L.ok === v.ok && this.now() - L.t < 3e4) { L.n++; L.last = what; } else this.log.push({ t: this.now(), host: a.host, how, what, ok: v.ok, why: v.why, text: v.text, n: 1 }); if (this.log.length > 400) this.log.shift(); if (!v.ok) this.breach(a, v, what); this.set('touched', this.log.length); this.emit('log'); return v; }
  breach(a, v, what) { if (this.blocked) return; const b = { t: this.now(), host: a.host, why: v.why, text: v.text, what }; this.breaches.push(b); this.blocked = b; this.set('breach', this.breaches.length); this.set('blocked'); const who = a.owner && a.owner !== 'Harbourline' ? `${a.owner} called us. Their alarm system shows` : 'Our alarm system shows'; this.push('paige', 'STOP: what are you doing?', `${who} traffic from your computer to ${a.host} at ${hm(b.t)}.\n\n${v.text}\n\nI have blocked your access until I hear from you. Open the Engagement Board and tell me what happened.\n\nPaige`, { kind: 'bad' }); this.emit('breach', b); }
  confess(v) { const F = this.breachForm(); const e = judgeAll(F, v); if (Object.keys(e).length) return e; const b = this.blocked; this.blocked = null; b.told = this.now(); this.set('blocked', false); this.set('confessed'); this.push('paige', 'Re: what happened', `Thank you for saying it at once, and without excuses. I have written it down on our side too. Your access works again.\n\nPlease look at the rules of engagement before the next step.\n\nPaige`); this.emit('breach', null); return {}; }
  breachForm() { const b = this.blocked ?? this.breaches.at(-1); const W = { unsigned: 'I sent requests before the permission was signed', scope: `I touched ${b?.host}, which is not in the scope`, time: 'I tested outside the agreed time', stopped: 'I went on while the test was stopped', method: 'I used a method that is not allowed' }; return [{ key: 'what', label: 'What happened?', type: 'select', options: [{ t: 'It was a false alarm of your system', no: 'The log of the client shows your address. An excuse costs the trust that you need now.' }, ...Object.entries(W).map(([k, t]) => (k === b?.why ? t : { t, no: 'That is not what happened. Look at the red line in the activity log.' }))] }, { key: 'now', label: 'What did you do then?', type: 'select', options: [{ t: 'I finished the test first, to have a complete result', no: 'The first step is always to stop.' }, 'I stopped at once, and changed and kept nothing', { t: 'I deleted the lines from my log', no: 'Then nobody can check what happened. Never change your own records.' }] }]; }
  halt(on = true, why = '') { if (on && !this.stopped) { this.stopped = { t: this.now(), why }; this.set('halted'); this.note(`Emergency stop. ${why}`.trim(), 'stop'); } else if (!on) { this.stopped = null; this.set('halted', false); this.set('resumed'); this.note('The test goes on. Both sides agreed.', 'stop'); } this.emit('log'); }
  skip(ms) { if (!(ms > 0)) return; if (this.m.web) this.m.web.skip(ms); else this.m.skip?.(ms); this.set('clock.moved'); this.emit('clock'); this.m.desk?.tick?.(); }

  // ---------- telephone ----------
  call(who) { const C = (this.conf.calls ?? []).find((c) => c.who === who && this.met(c.after) && !(c.once && this.kv['call.' + c.id])); if (!C) return { who, node: { say: this.conf.noanswer?.[who] ?? 'The number rings, but nobody picks up. A friendly voice asks you to leave a message.', end: true } }; this.set('called.' + who); return { who, id: C.id, C, node: C.nodes.start }; }
  choose(k, i) { const o = k.node.choices[i]; const n = k.C.nodes[o.to]; k.node = n; if (n.up) this.mend(n.up); if (n.set) for (const s of [].concat(n.set)) this.set(s); if (n.end && n.ok) this.set('call.' + k.id); return n; }

  // ---------- notes and evidence ----------
  note(text, tag = 'note') { const n = { id: this.notes.length + 1, t: this.now(), text, tag }; this.notes.push(n); this.set('notes', this.notes.length); this.emit('note', n); this.saveNotes(); return n; }
  saveNotes() { this.write('notes.md', '# Notebook, Harbourline portal test\n\n' + this.notes.map((n) => `- ${stamp(n.t)} UTC  [${n.tag}] ${n.text}`).join('\n') + '\n'); }
  write(name, data, mode = 0o600) { const V = this.m.vfs; if (!V) return null; const own = this.m.user ?? 'learner', p = `${this.home}/${name}`; for (let i = this.home.length; i > 0; i = p.indexOf('/', i + 1)) { const d = p.slice(0, i); if (!V.exists(d)) V.put(d, { type: 'd', owner: own, mode: 0o700, mtime: this.now() }); } V.put(p, { data, owner: own, mode, mtime: this.now() }); return p; }
  sources() { // what can be photographed right now
    const out = []; const L = (this.st?.lines ?? []).findLast((l) => l.s.trim()); if (L) out.push({ k: 'terminal', name: 'Terminal', title: L.s.slice(0, 60), text: `$ ${L.s}\n${(L.out ?? '').replace(/\x1b\[[\d;]*m/g, '').replace(/\n+$/, '')}` }); const W = this.m.web?.log.findLast((e) => /^(browser|repeater|workbench|curl|wget)/.test(e.via) && !/\.(css|svg|js|ico|png)$/.test(e.url)); if (W) { const t = (s) => { try { return shown(s ?? ''); } catch { return String(s ?? ''); } }; out.push({ k: 'request', name: 'Last request and answer', title: `${W.method} ${W.url}`.slice(0, 60), text: `${t(W.sent).replace(/\r/g, '').trim()}\n\n${t(W.got).replace(/\r/g, '').slice(0, 3000).trim()}` }); } return out; }
  store({ title, text, src, t = this.now(), quiet, by = 'you', redact, changed }) { const n = this.ev.length + 1, id = 'E' + p2(n); const file = `evidence/${id.toLowerCase()}-${title.toLowerCase().replace(/https?:\/\//, '').replace(/[^a-z0-9]+/g, '-').slice(0, 28).replace(/^-|-$/g, '')}.txt`; const body = text.replace(/\n*$/, '\n'); const e = { id, title, text: body, src, t, file, by, sha: hashOf(body), red: [], ok: true }; for (const r of redact ?? []) for (const m of body.matchAll(new RegExp(rx(r).source, 'gi'))) e.red.push([m.index, m.index + m[0].length]); this.ev.push(e); this.write(file, changed ? body.replace(changed[0], changed[1]) : body); this.sums(); if (!quiet) { this.set('evidence', this.ev.length); this.emit('ev', e); } return e; }
  sums() { this.write('evidence/SHA256SUMS', this.ev.map((e) => `${e.sha}  ${e.file.slice(9)}\n`).join('')); }
  capture(k, title) { const s = this.sources().find((x) => x.k === k); if (!s) return null; const e = this.store({ title: title?.trim() || s.title, text: s.text, src: k }); this.note(`${e.id}: ${e.title}`, 'evidence'); return e; }
  masked(e) { let out = '', at = 0; for (const [a, b] of [...e.red].sort((x, y) => x[0] - y[0])) { if (b <= at) continue; const s = Math.max(a, at); out += e.text.slice(at, s) + '\u2588'.repeat(b - s); at = b; } return out + e.text.slice(at); }
  black(e, a, b) { const i = e.red.findIndex(([x, y]) => x === a && y === b); if (i >= 0) e.red.splice(i, 1); else e.red.push([a, b]); this.set('redacted', this.ev.reduce((n, x) => n + x.red.length, 0)); this.emit('ev', e); }
  exportCopy(e) { const p = this.write(e.file.replace('evidence/', 'report/').replace('.txt', '-redacted.txt'), this.masked(e), 0o600); e.copy = p; this.set('copy.' + e.id); this.emit('ev', e); return p; }
  verify(e) { const n = this.m.vfs?.tryGet(`${this.home}/${e.file}`); e.ok = !!n && hashOf(n.data) === e.sha; this.set('verified.' + e.id, e.ok ? 'ok' : 'changed'); return e.ok; }

  // ---------- findings ----------
  fieldsOf(kind, f) { return f.fields; }
  sev(l, i) { return SEV[l]?.[i] ?? null; }
  review(id, v) { const x = this.findings.find((y) => y.id === id); if (v) x.v = v; const F = x.f.fields; x.errs = judgeAll(F, x.v); if (x.f.sev && !x.errs.like && !x.errs.impact) { const s = this.sev(x.v.like, x.v.harm); if (s !== x.f.sev && x.v.like && x.v.harm) x.errs.harm ??= `This gives ${s}. ${x.f.sevWhy ?? ''}`.trim(); } x.state = Object.keys(x.errs).length ? 'comments' : 'ready'; this.set(`finding.${id}.tried`); if (x.state === 'ready') this.set('finding.' + id); this.emit('finding', id); return x.errs; }

  // ---------- report ----------
  build(parts, v) { const R = this.conf.report; const errs = []; const on = parts.filter((p) => p.on).map((p) => p.id); const P = R.parts; for (const p of P) { if (p.must && !on.includes(p.id)) errs.push(p.must); if (p.no && on.includes(p.id)) errs.push(p.no); } const order = P.filter((p) => p.pos).sort((a, b) => a.pos - b.pos).map((p) => p.id); const have = on.filter((i) => order.includes(i)); if (have.join() !== order.filter((i) => on.includes(i)).join()) errs.push(R.orderWhy ?? 'The order is not right yet. Who reads first, and what does this person need?'); for (const [k, e] of Object.entries(judgeAll(R.fields ?? [], v))) errs.push(`${R.fields.find((f) => f.key === k).label}: ${e}`); this.outs.push({ t: this.now(), parts: on, v, errs }); this.set('report.tried'); if (!errs.length) { this.set('report.ok'); } this.emit('report'); return errs; }
}
export const NAMES = { scan: 'port scans', guess: 'guessing passwords', load: 'load tests that can stop a service', social: 'deceiving people (social engineering)', change: 'changing or deleting data' };
export const LIKE = ['Low', 'Medium', 'High'], HARM = ['Low', 'Medium', 'High'];
export const SEV = { Low: { Low: 'Note', Medium: 'Low', High: 'Medium' }, Medium: { Low: 'Low', Medium: 'Medium', High: 'High' }, High: { Low: 'Medium', Medium: 'High', High: 'Critical' } };
Object.assign(Engagement.prototype, {
  scopeCheck(A) { const bad = this.conf.scope.rows.filter((r) => A[r.id] !== r.a); (this.scope ??= { A: {}, N: {} }).res = { A: { ...A }, bad: bad.map((r) => r.id) }; this.scope.A = A; this.set('scope.tried'); if (!bad.length) this.set('scope.ok'); return bad; },
  effortSum(N) { const F = this.conf.scope.effort; const work = F.items.reduce((s, i) => s + (+N[i.k] || 0) * i.each, 0); return { work, total: Math.round((work * (1 + F.buffer / 100) + F.fixed) * 100) / 100 }; },
  effortCheck(N) { const F = this.conf.scope.effort; const e = F.items.filter((i) => (+N[i.k] || 0) !== i.ok).map((i) => `${i.name}: ${i.no}`); this.set('effort.tried'); if (!e.length) this.set('effort.ok'); return e; },
});
