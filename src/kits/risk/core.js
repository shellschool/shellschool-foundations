// The office of Harbourline without any window: mail, inventory, risk register, control board, rights, policy, incident, cases, doors.
// Every action goes through one Biz object. It keeps plain key/value notes, and the conditions in lab.yaml read them:
//   mail.<id> == reported        asset.<row>.<column> == High        risk.<id>.score >= 15        board.loss < 50000        inc.t <= 60 ...
// Windows call the actions and redraw when something changed, so all of this can be tested without a browser.
import { strftime } from '../../core/commands.js';
export const RANK = { none: 0, read: 1, write: 2, admin: 3 };
export const LEVELS = ['none', 'read', 'write', 'admin'];
export const money = (n) => '£' + Math.round(n).toLocaleString('en-GB');
export const band = (s) => (!s ? '' : s >= 17 ? 'critical' : s >= 10 ? 'high' : s >= 5 ? 'medium' : 'low');
const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

export class Biz {
  constructor(m, d) { this.m = m; this.d = d ?? {}; this.kv = {}; this.subs = new Set(); for (const k of ['mail', 'sheet', 'register', 'board', 'access', 'gate', 'incident', 'dossier', 'surface', 'ops']) if (this.d[k]) this['init_' + k](this.d[k]); }
  attach(state, desk) { this.state = state; this.desk = desk; Object.assign(state.kv, this.kv); state.on((t) => { if (t === 'idle') this.tick(); }); state.poke(); }
  set(k, v = true) { if (this.kv[k] === v) return; this.kv[k] = v; this.state?.set(k, v); this.changed(); }
  get(k) { return this.kv[k]; }
  on(f) { this.subs.add(f); return () => this.subs.delete(f); }
  changed() { if (this.wait) return; this.wait = true; queueMicrotask(() => { this.wait = false; for (const f of [...this.subs]) f(); }); }
  tell(title, body, icon = 'mailbox', kind = '') { this.desk?.notify(title, body, { icon, kind, ms: 9000 }); }
  when(c) { try { return !c || !!this.state?.test(c); } catch { return false; } }
  tick() { if (this.ops) this.opsTick(); if (this.mail) this.release(); if (this.surface) this.surfaceTick(); }
  file(path, data, o = {}) { this.m.vfs?.put(path, { data, owner: 'learner', mtime: this.m.now(), ...o }); }

  // ---------- mail ----------
  init_mail(D) {
    this.mail = (D.messages ?? []).map((x) => ({ folder: 'inbox', to: D.me ?? 'learner@harbourline.lab', ...x, unread: x.unread ?? (x.folder ?? 'inbox') === 'inbox' })); this.home = D.home ?? '/home/learner/mail';
    for (const x of this.mail) { x.shown = !x.after; this.kv['mail.' + x.id] = x.folder; if (D.export && x.shown && x.folder === 'inbox') this.eml(x); }
  }
  msg(id) { return this.mail.find((x) => x.id === id); }
  eml(x) { this.file(`${this.home}/${x.id}.eml`, source(x), { mtime: Date.parse(x.date.replace(/^\w+,? /, '') + ' UTC') || this.m.now() }); }
  release() { for (const x of this.mail) if (!x.shown && this.when(x.after)) { x.shown = true; x.unread = true; if (this.d.mail.export) this.eml(x); play2(this, x); this.changed(); } }
  readMail(id) { const x = this.msg(id); if (x.unread) { x.unread = false; this.changed(); } this.set(`mail.${id}.read`); }
  moveMail(id, folder) { const x = this.msg(id); x.folder = folder; this.set('mail.' + id, folder); this.changed(); }
  reportMail(id) { // the button "Report": the security team answers at once
    const x = this.msg(id); this.moveMail(id, x.bad ? 'reported' : 'inbox'); this.set(`mail.${id}.report`, x.bad ? 'right' : 'wrong'); const n = this.mail.filter((y) => this.kv[`mail.${y.id}.report`] === 'wrong').length; this.set('mail.false', n); this.set('mail.caught', this.mail.filter((y) => this.kv[`mail.${y.id}.report`] === 'right').length);
    return { good: !!x.bad, text: x.why ?? (x.bad ? 'Thank you. This mail was dangerous.' : 'Thank you for asking. This mail is genuine.') };
  }
  sourceMail(id) { this.set(`mail.${id}.source`); return source(this.msg(id)); }
  replyMail(id, i) { const x = this.msg(id), r = x.replies[i]; x.sent = r; this.set(`mail.${id}.reply`, r.id); return r; }
  followLink(url) { this.set('link:' + url, 'opened'); this.set('link.last', url); return (this.d.mail.sites ?? {})[url] ?? null; }
  giveAway(url) { this.set('gave', url); const n = (this.kv['gave.n'] ?? 0) + 1; this.set('gave.n', n); }

  // ---------- inventory, data map: a table whose rows can be edited ----------
  init_sheet(D) {
    this.sheet = { cols: D.columns, rows: (D.rows ?? []).map((r) => ({ ...r })) }; this.key = D.key ?? 'asset';
    for (const r of this.sheet.rows) for (const c of D.columns) if (r[c.id] != null) this.kv[`${this.key}.${r.id}.${c.id}`] = r[c.id]; this.sheetFile();
  }
  setCell(id, col, v) { const r = this.sheet.rows.find((x) => x.id === id); r[col] = v; this.set(`${this.key}.${id}.${col}`, v); this.sheetFile(); return this.judge(r, col); }
  judge(r, col) { const w = r.want?.[col]; const v = r[col]; if (w == null || v == null || v === '') return null; const ok = arr(w).map(String).includes(String(v)); return { ok, text: ok ? r.yes?.[col] ?? '' : r.no?.[col] ?? this.d.sheet.no ?? 'That does not fit what is known about it. Read the notes once more.' }; }
  addRow(o) { const id = slug(o.name || 'new'); let k = id, i = 2; while (this.sheet.rows.some((r) => r.id === k)) k = `${id}-${i++}`; const r = { id: k, added: true, ...o }; this.sheet.rows.push(r); this.set(`${this.key}.added`, this.sheet.rows.filter((x) => x.added).map((x) => this.sheet.cols.map((c) => x[c.id] ?? '').join('|')).join('\n')); for (const c of this.sheet.cols) if (o[c.id]) this.set(`${this.key}.${k}.${c.id}`, o[c.id]); this.sheetFile(); this.changed(); return r; }
  dropRow(id) { this.sheet.rows = this.sheet.rows.filter((r) => r.id !== id); this.set(`${this.key}.${id}`, 'removed'); this.set(`${this.key}.added`, this.sheet.rows.filter((x) => x.added).map((x) => this.sheet.cols.map((c) => x[c.id] ?? '').join('|')).join('\n')); this.sheetFile(); this.changed(); }
  sheetFile() { const D = this.d.sheet; if (!D.file) return; const q = (t) => (/[",\n]/.test(t) ? `"${String(t).replace(/"/g, '""')}"` : t); this.file(D.file, [this.sheet.cols.map((c) => c.id), ...this.sheet.rows.map((r) => this.sheet.cols.map((c) => q(r[c.id] ?? '')))].map((x) => x.join(',')).join('\n') + '\n'); }

  // ---------- risk register ----------
  init_register(D) { this.risks = (D.risks ?? []).map((r) => ({ l: 0, i: 0, treat: '', opt: '', owner: '', review: '', ...r })); for (const r of this.risks) this.riskKeys(r, true); this.kv['risk.count'] = this.risks.length; this.cut = {}; }
  risk(id) { return this.risks.find((r) => r.id === id); }
  residual(r) { const o = (r.options ?? []).find((x) => x.id === r.opt); if (!r.l || !r.i) return null; if (!r.treat || (!o && r.treat !== 'accept')) return null; const l = o?.l ?? r.l, i = o?.i ?? r.i; return { l, i, s: l * i }; }
  riskKeys(r, quiet) { const put = (k, v) => { if (quiet) this.kv[`risk.${r.id}.${k}`] = v; else this.set(`risk.${r.id}.${k}`, v); }; const w = this.residual(r); for (const k of ['l', 'i', 'treat', 'opt', 'owner', 'review']) put(k, r[k]); put('score', r.l * r.i); put('band', band(r.l * r.i)); put('left', w ? w.s : ''); }
  setRisk(id, k, v) { const r = this.risk(id); r[k] = v; if (k === 'treat' && !(r.options ?? []).some((o) => o.id === r.opt && o.treat === v)) r.opt = ''; this.riskKeys(r); this.changed(); return this.judgeRisk(r, k); }
  judgeRisk(r, k) { const w = r.want?.[k]; if (w == null || !r[k]) return null; const ok = arr(w).map(String).includes(String(r[k])); return { ok, text: ok ? r.yes?.[k] ?? '' : r.no?.[k] ?? 'That does not fit the facts. Read them once more.' }; }
  compose(p) { // four parts make one sentence about a risk
    const C = this.d.register.compose; const v = C.valid.find((x) => ['asset', 'threat', 'weak', 'harm'].every((k) => x[k] === p[k])); if (v) { this.set(`made.${v.id}`); if (v.risk && !this.risks.some((r) => r.id === v.risk.id)) { const r = { l: 0, i: 0, treat: '', opt: '', owner: '', review: '', ...v.risk }; this.risks.push(r); this.riskKeys(r); this.set('risk.count', this.risks.length); this.changed(); } return { ok: true, id: v.id, text: v.say ?? 'This is a complete risk. It is in the register now.' }; }
    let best = null, n = -1; for (const x of C.valid) { const k = ['asset', 'threat', 'weak', 'harm'].filter((q) => x[q] === p[q]).length; if (k > n) { n = k; best = x; } } const wrong = ['asset', 'threat', 'weak', 'harm'].find((q) => best[q] !== p[q]); return { ok: false, n, text: `${n} of 4 parts belong together. ${{ asset: 'Look at the asset: what is it that this weakness belongs to?', threat: 'Look at the threat: who or what would use this weakness?', weak: 'Look at the vulnerability: which weakness lets this threat in?', harm: 'Look at the damage: what does the company lose if this happens?' }[wrong]}` };
  }
  toggleCut(id, part) { const c = (this.cut[id] ??= {}); c[part] = !c[part]; this.set(`cut.${id}.${part}`, c[part]); const off = ['threat', 'weak', 'asset'].filter((k) => c[k]); this.set(`cut.${id}`, off.join('+')); this.changed(); return off; }

  // ---------- control board: spend a budget, then the year happens ----------
  init_board(D) { this.on2 = new Set((D.controls ?? []).filter((c) => c.have).map((c) => c.id)); this.runs = 0; this.kv['board.spent'] = this.spent(); this.kv['board.ran'] = 0; }
  ctl(id) { return this.d.board.controls.find((c) => c.id === id); }
  spent() { return [...this.on2].reduce((a, id) => a + (this.ctl(id).have ? 0 : this.ctl(id).cost), 0); }
  buy(id) { const c = this.ctl(id); if (c.have) return 'You have this one already.'; if (this.on2.has(id)) this.on2.delete(id); else { if (this.spent() + c.cost > this.d.board.budget) return `This costs ${money(c.cost)}, and only ${money(this.d.board.budget - this.spent())} is left. Give something back first.`; this.on2.add(id); } this.set('board.' + id, this.on2.has(id) ? 'on' : 'off'); this.set('board.spent', this.spent()); this.set('board.loss', 1e9); this.last = null; this.changed(); return null; }
  sortCtl(id, k, v) { const c = this.ctl(id); this.set(`ctl.${id}.${k}`, v); (c.set ??= {})[k] = v; const ok = arr(c[k]).includes(v); const all = this.d.board.controls.filter((x) => x[k] && arr(x[k]).includes(x.set?.[k])).length; this.set(`sorted.${k}`, all); this.changed(); return ok; }
  incident1(x, on = this.on2) {
    const n = x.steps.length; let at = n, by = null; for (const [c, k] of Object.entries(x.stop ?? {})) if (on.has(c) && k < at) { at = k; by = c; } if (by !== null) return { id: x.id, end: 'stopped', at, by, loss: 0, stops: Object.keys(x.stop ?? {}).filter((c) => on.has(c)) };
    let f = 1, seen = null, fixed = null; for (const [c, k] of Object.entries(x.see ?? {})) if (on.has(c) && k < f) { f = k; seen = c; } let g = 1; for (const [c, k] of Object.entries(x.fix ?? {})) if (on.has(c) && k < g) { g = k; fixed = c; } return { id: x.id, end: f * g < 1 ? 'reduced' : 'hit', at: n, seen, fixed, loss: Math.round((x.loss * f * g) / 100) * 100 };
  }
  year() { const R = this.d.board.incidents.map((x) => this.incident1(x)); this.last = R; this.runs++; const loss = R.reduce((a, r) => a + r.loss, 0); for (const r of R) this.set('year.' + r.id, r.end); this.set('board.loss', loss); this.set('board.best', Math.min(this.kv['board.best'] ?? Infinity, loss)); this.set('board.total', loss + this.spent()); this.set('board.ran', this.runs); this.set('board.stopped', R.filter((r) => r.end === 'stopped').length);  this.set('board.double', R.filter((r) => (r.stops?.length ?? 0) > 1).length); this.changed(); return R; }

  // ---------- who may do what ----------
  init_access(D) { this.rights = {}; for (const p of D.people) for (const s of D.systems) this.rights[p.id + '.' + s.id] = D.have?.[p.id]?.[s.id] ?? 'none'; this.accessKeys(true); }
  accessKeys(quiet) { const put = (k, v) => { if (quiet) this.kv[k] = v; else this.set(k, v); }; const D = this.d.access; let extra = 0; for (const p of D.people) for (const s of D.systems) { const h = RANK[this.rights[p.id + '.' + s.id]], n = RANK[D.need?.[p.id]?.[s.id] ?? 'none']; if (h > n) extra++; put(`right.${p.id}.${s.id}`, this.rights[p.id + '.' + s.id]); } put('right.extra', extra); put('right.conflicts', this.conflicts().length); }
  setRight(p, s, v) { this.rights[p + '.' + s] = v; this.set('right.day', ''); this.accessKeys(); this.changed(); }
  conflicts() { const D = this.d.access, out = []; for (const c of D.conflict ?? []) for (const p of D.people) if (RANK[this.rights[p.id + '.' + c.a[0]]] >= RANK[c.a[1]] && RANK[this.rights[p.id + '.' + c.b[0]]] >= RANK[c.b[1]]) out.push({ ...c, p }); return out; }
  workday() { const D = this.d.access, out = []; for (const p of D.people) for (const s of D.systems) { const n = D.need?.[p.id]?.[s.id] ?? 'none', h = this.rights[p.id + '.' + s.id]; if (RANK[h] < RANK[n]) out.push({ p, s, need: n, have: h, text: `${p.name.split(' ')[0]}: "I cannot ${n === 'read' ? 'open' : n === 'write' ? 'change anything in' : 'manage'} ${s.name} any more, and I need it for my work."` }); } this.set('right.day', out.length ? 'trouble' : 'ok'); this.set('right.blocked', out.length); return out; }
  steal(id) { const D = this.d.access; const L = D.systems.filter((s) => this.rights[id + '.' + s.id] !== 'none').map((s) => ({ s, level: this.rights[id + '.' + s.id], text: s.harm?.[this.rights[id + '.' + s.id]] ?? s.harm?.read ?? '' })); this.set(`stolen.${id}`, L.length); this.set('stolen.last', id); return L; }

  // ---------- policy desk: rules decide about requests ----------
  init_gate(D) { this.rules = Object.fromEntries(D.rules.map((r) => [r.id, r.value])); for (const [k, v] of Object.entries(this.rules)) this.kv['gate.' + k] = v; }
  setRule(k, v) { this.rules[k] = v; this.set('gate.' + k, v); this.set('gate.wrong', ''); this.verdicts = null; this.changed(); }
  decide(q, R = this.rules) { // q: {net, device, second, may, known}
    if (q.known === false && R.net !== 'trust') return ['deny', 'There is no such account.'];
    if (R.net === 'trust' && q.net === 'office') return ['allow', 'It comes from the office network, so nothing else was checked.'];
    if (q.known === false) return ['deny', 'There is no such account.'];
    if (R.device === 'managed' && q.device !== 'managed') return ['deny', 'The device is not one of ours, or it is not healthy.'];
    if ((R.mfa === 'always' || (R.mfa === 'outside' && q.net !== 'office')) && !q.second) return ['deny', 'The second proof is missing.'];
    if (R.role === 'on' && q.may === false) return ['deny', 'The role of this person does not need this system.'];
    if (q.may == null) return [R.default === 'deny' ? 'deny' : 'allow', R.default === 'deny' ? 'No rule allows this, so the answer is no.' : 'No rule speaks about this system, so it was let through.'];
    return ['allow', q.net === 'office' || R.mfa === 'never' ? 'All checks that are switched on have passed.' : 'Person, device and right were checked.'];
  }
  replay() { this.verdicts = this.d.gate.requests.map((q) => { const [v, why] = this.decide(q); return { q, v, why, ok: v === q.want }; }); const bad = this.verdicts.filter((x) => !x.ok); this.set('gate.wrong', bad.length); this.set('gate.let', bad.filter((x) => x.v === 'allow').length); this.set('gate.block', bad.filter((x) => x.v === 'deny').length); this.set('gate.runs', (this.kv['gate.runs'] ?? 0) + 1); this.changed(); return this.verdicts; }

  // ---------- an incident that goes on while you think ----------
  init_incident(D) { this.incReset(true); }
  incReset(quiet) { const D = this.d.incident; for (const k of Object.keys(this.kv)) if (k.startsWith('inc.')) { delete this.kv[k]; if (this.state) delete this.state.kv[k]; } this.inc = { t: 0, done: [], log: [], hosts: Object.fromEntries(D.hosts.map((h) => [h.id, h.state ?? 'ok'])), ev: Object.fromEntries((D.evidence ?? []).map((e) => [e.id, 'there'])), happened: new Set(), over: false }; this.incLog(D.first ?? 'The alarm comes in.', 'bad'); this.incKeys(); if (!quiet) { this.set('inc.resets', 1 + (this.resets = (this.resets ?? 0) + 1)); this.changed(); } }
  incLog(text, kind = '') { this.inc.log.push({ t: this.inc.t, text, kind }); }
  incTime(t = this.inc.t) { return strftime('%H:%M', Date.parse(this.d.incident.start.replace(' ', 'T') + ':00Z') + t * 6e4); }
  incKeys() { const I = this.inc; const put = (k, v) => (this.state ? this.set(k, v) : (this.kv[k] = v)); put('inc.t', I.t); for (const [k, v] of Object.entries(I.hosts)) put('inc.host.' + k, v); put('inc.bad', Object.values(I.hosts).filter((v) => ['infected', 'encrypted'].includes(v)).length); for (const [k, v] of Object.entries(I.ev)) put('inc.ev.' + k, v); I.done.forEach((a, i) => put('inc.' + a, i + 1)); }
  incCan(a) { const I = this.inc; if (I.over) return 'The incident is closed. Start again if you want to try another way.'; if (I.done.includes(a.id) && !a.again) return 'Done already.'; const miss = arr(a.needs).find((n) => !I.done.includes(n)); if (miss) return a.not ?? `First: ${this.d.incident.actions.find((x) => x.id === miss)?.label}.`; for (const [h, st] of Object.entries(a.state ?? {})) if (!arr(st).includes(I.hosts[h])) return a.not ?? 'That is not possible now.'; return null; }
  incDo(id) { const D = this.d.incident, I = this.inc, a = D.actions.find((x) => x.id === id); const no = this.incCan(a); if (no) return { ok: false, text: no }; const from = I.t; I.t += a.mins; I.done.push(id); // the clock runs while you work, and the attacker works too
    const E = (D.events ?? []).filter((e) => !I.happened.has(e.id) && e.at > from && e.at <= I.t && !arr(e.unless).some((u) => I.done.includes(u))).sort((x, y) => x.at - y.at); for (const e of E) { I.happened.add(e.id); const keep = I.t; I.t = e.at; if (e.set) Object.assign(I.hosts, e.set); this.incLog(e.say, 'bad'); I.t = keep; this.set('inc.event.' + e.id); }
    if (a.set) Object.assign(I.hosts, a.set); for (const f of arr(a.files)) this.file(f.path, f.content); for (const e of arr(a.kills)) if (I.ev[e] === 'there') { I.ev[e] = 'lost'; this.incLog((D.evidence.find((x) => x.id === e)?.lost) ?? 'Evidence is lost.', 'bad'); } for (const e of arr(a.saves)) if (I.ev[e] === 'there') I.ev[e] = 'saved'; const text = typeof a.say === 'string' ? a.say : (a.say ?? []).find((s) => this.when(s.when))?.text ?? ''; this.incLog(`${a.label}. ${text}`, a.bad ? 'bad' : 'you'); this.incKeys(); if (a.end) { I.over = true; this.set('inc.over'); this.set('inc.total', I.t); } this.changed(); return { ok: true, text, events: E }; }

  // ---------- case files: evidence on one side, your judgement on the other ----------
  init_dossier(D) { this.cases = D.items; }
  assess(id, k, v) { const x = this.cases.find((c) => c.id === id); (x.set ??= {})[k] = v; this.set(`case.${id}.${k}`, v); const ok = (a) => arr(a.want).includes(x.set[a.id]); const n = x.ask.filter(ok).length; this.set('case.' + id, n === x.ask.length ? 'ok' : 'open'); this.set('case.solved', this.cases.filter((c) => c.ask.every((a) => arr(a.want).includes(c.set?.[a.id]))).length); this.changed(); return this.judgeCase(x, k); }
  judgeCase(x, k) { const a = x.ask.find((y) => y.id === k), v = x.set?.[k]; if (!v) return null; const ok = arr(a.want).includes(v); return { ok, text: ok ? a.yes ?? '' : a.no?.[v] ?? a.no?.any ?? (typeof a.no === 'string' ? a.no : 'The evidence says something else.') }; }

  // ---------- the doors of the company ----------
  init_surface(D) { this.surface = D.doors.map((x) => ({ ...x, choice: x.choice ?? '' })); this.surfaceTick(true); }
  doorOpen(x) { if (x.open === true || x.open === false) { const w = (x.ways ?? []).find((y) => y.id === x.choice); return w ? !w.shut && !w.guard : x.open; } return x.open ? this.when(x.open) : true; }
  doorState(x) { const w = (x.ways ?? []).find((y) => y.id === x.choice); const o = this.doorOpen(x); return o ? 'open' : w?.guard || (x.guard && this.when(x.guard)) ? 'guarded' : 'closed'; }
  door(id, way) { const x = this.surface.find((y) => y.id === id); x.choice = way; this.surfaceTick(); this.changed(); return x.ways.find((y) => y.id === way); }
  surfaceTick(quiet) { let n = 0, broken = 0; for (const x of this.surface) { const s = this.state || typeof x.open !== 'string' ? this.doorState(x) : 'open'; if (s === 'open') n++; if (x.need && s === 'closed') broken++; if (quiet) this.kv['door.' + x.id] = s; else this.set('door.' + x.id, s); } if (quiet) { this.kv['door.open'] = n; this.kv['door.broken'] = broken; } else { this.set('door.open', n); this.set('door.broken', broken); } }

  // ---------- operations board: the damage, live ----------
  init_ops(D) { this.ops = D.tiles.map((x) => ({ ...x, st: null })); this.feed = []; }
  opsTick() { let ch = false, red = 0, cost = 0; for (const x of this.ops) { const ok = this.when(x.when); const st = ok ? 'good' : 'bad'; if (!ok) { red++; cost += x.cost ?? 0; } if (x.st !== st) { if (x.st !== null) this.feed.unshift({ t: this.m.now(), text: `${x.title}: ${ok ? x.back ?? x.good : x.fall ?? x.bad}`, kind: st }); x.st = st; ch = true; this.set('ops.' + x.id, st); } } if (this.feed.length > 40) this.feed.length = 40; this.set('ops.red', red); this.set('ops.cost', cost); if (ch) this.changed(); }
  label(id, v) { const x = this.ops.find((y) => y.id === id); x.goal = v; this.set(`goal.${id}`, v); this.changed(); return { ok: v === x.cia, text: v === x.cia ? x.right ?? '' : x.wrong ?? 'Ask yourself: did somebody read it, change it, or was it not there?' }; }
}
function play2(b, x) { b.tell(x.name ?? x.addr, x.subject); }

// ---------- the raw text of a mail, as a server stores it ----------
export function links(body) { return [...String(body).matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ text: m[1], url: m[2] })); }
export function source(x) {
  const dom = (a) => String(a).split('@')[1] ?? ''; const from = x.addr, env = x.env ?? from, A = { spf: 'pass', dkim: 'pass', dmarc: 'pass', ...x.auth }; const h = x.host ?? 'mail.' + dom(env), ip = x.ip ?? '10.20.4.9'; const d = x.date.replace(/^(\w+),? /, '$1, ') + ' +0000'; let seed = 7; for (const c of x.id + x.subject) seed = (seed * 31 + c.charCodeAt(0)) >>> 0; const id = seed.toString(36);
  const txt = String(x.body).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>'); const H = [`Return-Path: <${env}>`, `Received: from ${h} (${h} [${ip}])`, `        by mx.harbourline.lab with ESMTPS id ${id}`, `        for <${x.to}>; ${d}`, 'Authentication-Results: mx.harbourline.lab;', `        spf=${A.spf} smtp.mailfrom=${dom(env)};`, `        dkim=${A.dkim}${A.dkim === 'none' ? '' : ` header.d=${x.dkimd ?? dom(from)}`};`, `        dmarc=${A.dmarc} header.from=${dom(from)}`, `From: ${x.name ? `"${x.name}" ` : ''}<${from}>`, ...(x.replyTo ? [`Reply-To: <${x.replyTo}>`] : []), `To: <${x.to}>`, `Subject: ${x.subject}`, `Date: ${d}`, `Message-ID: <${id}@${h}>`, 'MIME-Version: 1.0'];
  const at = arrs(x.attach); if (!at.length) return [...H, `Content-Type: text/html; charset=utf-8`, '', txt.trim(), ''].join('\n'); const b = 'part-' + id; return [...H, `Content-Type: multipart/mixed; boundary="${b}"`, '', '--' + b, 'Content-Type: text/html; charset=utf-8', '', txt.trim(), '', ...at.flatMap((f) => ['--' + b, `Content-Type: ${f.type ?? 'application/octet-stream'}; name="${f.name}"`, `Content-Disposition: attachment; filename="${f.name}"`, 'Content-Transfer-Encoding: base64', '', `(${f.size ?? '40 KB'}, not shown)`, '']), `--${b}--`, ''].join('\n');
}
const arrs = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
