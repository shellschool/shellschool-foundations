// The other four desks of the kit, without a browser: attack tree, backlog, life cycle, design review.
import { norm } from './model.js';
const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]); const cut = (t, n) => String(t ?? '').slice(0, n);
class Desk { constructor(d, o) { this.d = d; this.o = o; this.subs = new Set(); } on(f) { this.subs.add(f); return () => this.subs.delete(f); } changed() { this.o.changed?.(this); for (const f of [...this.subs]) f(); } note(k, v) { this.o.note?.(k, v); } }

// ---------- attack tree: a goal, and all ways to it. OR: one child is enough. AND: all children are needed. ----------
export class Tree extends Desk {
  constructor(d = {}, o = {}) { super(d, o); this.n = 0; this.bought = new Set(); const mk = (x) => ({ id: 'n' + ++this.n, name: cut(x.name, 90), kind: x.kids?.length ? x.kind ?? 'or' : x.kind ?? 'leaf', cost: x.cost ?? null, key: x.key ?? null, given: true, kids: arr(x.kids).map(mk) }); this.root = mk(d.root ?? { name: d.goal ?? 'The goal', kind: 'or' }); if (this.root.kind === 'leaf') this.root.kind = 'or'; }
  all(n = this.root) { return [n, ...n.kids.flatMap((k) => this.all(k))]; } node(id) { return this.all().find((n) => n.id === id); } parent(id) { return this.all().find((n) => n.kids.some((k) => k.id === id)); }
  find(name) { return this.all().find((n) => norm(n.name) === norm(name)); }
  get parts() { return arr(this.d.parts); } unused() { return this.parts.filter((p) => !this.find(p.t)); }
  add(pid, name) { const p = this.node(pid); if (!p || !name.trim() || this.all().length > 60) return null; const part = this.parts.find((x) => norm(x.t) === norm(name)); if (p.kind === 'leaf') { p.kind = 'or'; p.cost = null; } const n = { id: 'n' + ++this.n, name: cut(part?.t ?? name.trim(), 90), kind: part?.group ? 'or' : 'leaf', cost: null, key: part?.key ?? null, kids: [] }; p.kids.push(n); this.changed(); return n; }
  drop(id) { const p = this.parent(id); if (!p) return; p.kids = p.kids.filter((k) => k.id !== id); this.changed(); }
  move(id, pid) { const n = this.node(id), p = this.node(pid), q = this.parent(id); if (!n || !p || !q || this.all(n).includes(p)) return false; q.kids = q.kids.filter((k) => k !== n); if (p.kind === 'leaf') { p.kind = 'or'; p.cost = null; } p.kids.push(n); this.changed(); return true; }
  set(id, k, v) { const n = this.node(id); if (!n) return; if (k === 'cost') { v = v === '' || v == null ? null : Math.max(0, Math.min(1e7, Math.round(+v))); if (Number.isNaN(v)) v = null; } if (k === 'kind' && !['or', 'and'].includes(v)) return; n[k] = v; this.changed(); }
  buy(id) { this.bought.has(id) ? this.bought.delete(id) : this.bought.add(id); this.changed(); } spent() { return arr(this.d.measures).filter((m) => this.bought.has(m.id)).reduce((a, m) => a + m.price, 0); }
  price(n) { let c = n.cost; for (const m of arr(this.d.measures)) if (this.bought.has(m.id)) { const e = m.on?.[n.key]; if (e === 'stop') return Infinity; if (e != null && c != null) c = Math.max(c, e); } return c; }
  // cost and the leaves of the cheapest way. An OR takes its cheapest child, an AND adds all of them up. null: a number is missing
  best(n = this.root) { if (!n.kids.length) { const c = n.kind === 'leaf' ? this.price(n) : null; return { cost: c, path: c == null ? [] : [n.id] }; } const K = n.kids.map((k) => this.best(k)); if (n.kind === 'and') { if (K.some((k) => k.cost === Infinity)) return { cost: Infinity, path: [] }; if (K.some((k) => k.cost == null)) return { cost: null, path: [] }; return { cost: K.reduce((a, k) => a + k.cost, 0), path: [n.id, ...K.flatMap((k) => k.path)] }; } const V = K.filter((k) => k.cost != null); if (!V.length) return { cost: null, path: [] }; const m = V.reduce((a, b) => (b.cost < a.cost ? b : a)); return { cost: m.cost, path: m.cost === Infinity ? [] : [n.id, ...m.path] }; }
}

// ---------- backlog: stories, abuse stories, security requirements ----------
const VAGUE = ['secure', 'secured', 'securely', 'safe', 'safely', 'strong', 'good', 'better', 'best', 'fast', 'quickly', 'soon', 'user friendly', 'easy', 'appropriate', 'adequate', 'sufficient', 'reasonable', 'normal', 'modern', 'state of the art', 'as possible', 'if possible', 'where necessary', 'and so on', 'etc', 'usually', 'often', 'regularly', 'some', 'many', 'various', 'properly', 'correctly', 'suitable', 'hacker proof', 'unhackable', '100 percent', 'military grade'];
export function lint(text) { // what a careful reader says about the sentence of a requirement
  const t = ' ' + String(text ?? '').toLowerCase().replace(/[^a-z0-9%.,:-]+/g, ' ') + ' ', out = []; if (!t.trim()) return ['Write one sentence.']; if (!/ (must|shall) /.test(t)) out.push('It does not say `must`. Is it a wish or a requirement?'); const V = VAGUE.filter((w) => t.includes(' ' + w + ' ') || t.includes(' ' + w + '. ') || t.includes(' ' + w + ', ')); if (V.length) out.push(`Nobody can test ${V.map((v) => '`' + v + '`').join(', ')}. What exactly does it mean here?`); if ((t.match(/ (must|shall) /g) ?? []).length > 1 || /\. +[a-z]/.test(t.trim())) out.push('This is more than one requirement. Write one sentence for each.'); if (t.trim().split(' ').length < 5) out.push('Too short: who or what must do what?'); return out;
}
export const abuse = (t) => { const x = norm(t), out = []; if (!/^as .{3,}/.test(x)) out.push('Begin with `As a` and who it is.'); if (!/\bi (want|would like)\b|\bi try\b/.test(x)) out.push('What does this person want to do? Write `I want to`.'); if (!/\b(so that|in order to|because)\b/.test(x)) out.push('What does this person get from it? Write `so that`.'); return out; };
export class Backlog extends Desk {
  constructor(d = {}, o = {}) { super(d, o); this.items = arr(d.items).map((x) => ({ kind: 'story', text: '', crit: '', sprint: false, ...x, links: arr(x.links) })); this.n = d.next ?? 100; this.pre = d.prefix ?? 'CH'; }
  item(id) { return this.items.find((x) => x.id === id); }
  add(o) { if (this.items.length > 80) return null; const x = { id: `${this.pre}-${++this.n}`, kind: o.kind ?? 'story', title: cut(o.title, 90), text: cut(o.text, 500), crit: cut(o.crit, 500), links: arr(o.links), mine: true, sprint: false }; this.items.unshift(x); this.changed(); return x; }
  set(id, k, v) { const x = this.item(id); if (!x) return; x[k] = Array.isArray(v) ? v : typeof v === 'string' ? cut(v, 500) : v; if (k !== 'sprint' && k !== 'links') x.edited = true; this.changed(); }
  link(id, to) { const x = this.item(id); if (!x || id === to || !this.item(to)) return; x.links = x.links.includes(to) ? x.links.filter((l) => l !== to) : [...x.links, to]; this.changed(); }
  drop(id) { this.items = this.items.filter((x) => x.id !== id); for (const x of this.items) x.links = x.links.filter((l) => l !== id); this.changed(); }
  notes(x) { return x.kind === 'req' ? [...lint(x.text), ...(x.crit.trim().length < 12 ? ['How do we test it? Write the check into `Acceptance`.'] : [])] : x.kind === 'abuse' ? abuse(x.text) : []; }
  // a clean item of this kind, linked with another one, whose words fit
  good(kind, link, re) { return this.items.some((x) => x.kind === kind && (!link || x.links.includes(link)) && !this.notes(x).length && (!re || re.test(x.text + ' ' + x.crit))); }
}

// ---------- life cycle: activities on phases, then the project runs ----------
export class Life extends Desk {
  constructor(d = {}, o = {}) { super(d, o); this.on2 = {}; for (const a of arr(d.activities)) if (a.at) this.on2[a.id] = a.at; this.runs = 0; this.last = null; }
  get phases() { return this.d.phases; } act(id) { return this.d.activities.find((a) => a.id === id); } days() { return Object.keys(this.on2).reduce((a, k) => a + this.act(k).days, 0); }
  put(id, ph) { const a = this.act(id); if (!a) return null; if (!ph) { delete this.on2[id]; this.last = null; this.changed(); return { ok: true, text: '' }; } if (!arr(a.fits).includes(ph)) { this.note('life.no', id + '@' + ph); return { ok: false, text: a.no?.[ph] ?? a.no?.any ?? 'This does not work in this phase.' }; } const had = this.on2[id]; if (!had && this.days() + a.days > this.d.budget) return { ok: false, text: `This takes ${a.days} days, and only ${this.d.budget - this.days()} are left. Take something back first.` }; this.on2[id] = ph; this.last = null; this.changed(); return { ok: true, text: a.yes ?? '' }; }
  run() { const P = this.phases.map((p) => p.id); const R = this.d.flaws.map((f) => { let best = P.length - 1, by = null; for (const [a, ph] of Object.entries(this.on2)) if (arr(f.by).includes(a) && P.indexOf(ph) >= P.indexOf(f.born) && P.indexOf(ph) < best) { best = P.indexOf(ph); by = a; } const ph = this.phases[best]; return { f, at: ph.id, by, days: ph.fix * (f.x ?? 1) }; }); this.last = { rows: R, fix: R.reduce((a, r) => a + r.days, 0), live: R.filter((r) => r.at === P.at(-1)).length }; this.last.total = this.last.fix + this.days(); this.runs++; this.best = Math.min(this.best ?? Infinity, this.last.total); this.changed(); return this.last; }
}

// ---------- design review: comments on paragraphs of a document ----------
export class Review extends Desk {
  constructor(d = {}, o = {}) { super(d, o); this.set2 = {}; this.sent = null; }
  para(id) { return this.d.doc.find((p) => p.id === id); }
  say(id, k, v) { const c = (this.set2[id] ??= {}); c[k] = v; this.sent = null; this.changed(); return this.judge(id, k); }
  clear(id) { delete this.set2[id]; this.sent = null; this.changed(); }
  judge(id, k) { const p = this.para(id), v = this.set2[id]?.[k]; if (!v) return null; if (!p.bad) return { ok: false, text: p.fine ?? 'Read it once more. What could go wrong here? Perhaps this paragraph is fine.' }; if (k === 'why') return arr(p.bad.why).includes(v) ? { ok: true, text: p.bad.yes ?? '' } : { ok: false, text: p.bad.no?.[v] ?? p.bad.no?.any ?? 'Another principle fits better here.' }; const f = p.bad.fix.find((x) => x.id === v); return { ok: !!f?.ok, text: f?.say ?? '' }; }
  ok(id) { const p = this.para(id), c = this.set2[id]; return !!(p?.bad && c && this.judge(id, 'why')?.ok && this.judge(id, 'fix')?.ok); }
  state() { const B = this.d.doc.filter((p) => p.bad); return { found: B.filter((p) => this.ok(p.id)).length, all: B.length, false: Object.keys(this.set2).filter((k) => !this.para(k).bad).length }; }
  send(verdict) { const s = this.state(); this.sent = { verdict, ...s }; this.changed(); return this.sent; }
}
