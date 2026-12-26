// Tracks what the learner has done and decides when each objective is met.
// Conditions are written in lab.yaml, for example:  typed(/^ls .*-\w*a/) && at(/var/log)
import { modeStr } from './vfs.js';

export class LabState {
  constructor(lab, machine, done = {}) { this.lab = lab; this.machine = machine; this.kv = {}; this.lines = []; this.sets = { ran: new Set(), read: new Set(), wrote: new Set(), listed: new Set(), cwd: new Set(), app: new Set(), killed: new Set(), man: new Set(), egg: new Set(), sudo: new Set() }; this.done = { ...done }; this.listeners = new Set(); this.queued = false; this.stopped = false; }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(t, ...a) { for (const f of [...this.listeners]) f(t, ...a); }
  set(k, v = true) { if (this.kv[k] === v) return; this.kv[k] = v; this.emit('set', k, v); this.poke(); }
  inc(k, n = 1) { this.kv[k] = (this.kv[k] ?? 0) + n; this.poke(); }
  note(type, ...a) { // events from the shell and apps
    const S = this.sets;
    if (type === 'line') { this.lines.push({ s: a[0], code: a[1] }); this.fresh = this.lines.at(-1); if (this.lines.length > 500) this.lines.shift(); }
    else if (type === 'ran') { if (a[2] === 0) S.ran.add(a[0]); this.emit('command', a[0], a[2]); }
    else if (type === 'read' || type === 'wrote' || type === 'listed' || type === 'app' || type === 'man' || type === 'sudo') S[type].add(a[0]);
    else if (type === 'cwd') S.cwd.add(a[0]); else if (type === 'killed') { S.killed.add(String(a[0])); }
    else if (type === 'egg' || type === 'open-link') { this.emit(type, ...a); return; } else { this.kv[type] = a[0] ?? true; this.emit('set', type, this.kv[type]); }
    this.poke();
  }
  poke() { if (this.queued || this.stopped) return; this.queued = true; queueMicrotask(() => { this.queued = false; if (!this.stopped) this.evaluate(); }); }
  evaluate() { for (const r of [...(this.lab.rabbits ?? []), ...(this.lab.anywhere ?? [])]) { if (!r.when || this.sets.egg.has(r.id)) continue; let ok = false; try { ok = this.test(r.when); } catch (e) { console.warn('rabbit', r.id, e); } if (ok) { this.sets.egg.add(r.id); this.emit('egg', r.id, true); } } let ch = false; for (const c of this.lab.checks) { if (this.done[c.id] || c.type === 'answer_submitted' || c.type === 'flag_submitted') continue; if (c.after && !this.done[c.after]) continue; let ok = false; try { ok = this.test(c.condition); } catch (e) { console.warn('check', c.id, e); } if (ok) { this.finish(c, false); ch = true; } } if (ch) this.poke(); else { this.emit('idle', this.fresh); this.fresh = null; } }
  tip(c, line) { // what to say when the learner is close but not there: the newest command first, then the state of the machine
    if (!c || this.done[c.id]) return null; const N = c.near ?? []; const s = line?.s.trim();
    if (s) for (const n of N) if (n.k === 'cmd' && new RegExp(n.re, n.fl).test(s)) return n.html;
    for (const n of N) if (n.k === 'if') { let ok = false; try { ok = this.test(n.cond); } catch (e) { console.warn('tip', c.id, e); } if (ok) return n.html; }
    if (s && !['answer_submitted', 'flag_submitted'].includes(c.type)) for (const n of N) if (n.k === 'prog' && new RegExp(`(^|[|;&]\\s*|sudo )${n.name}\\b`).test(s)) return line.code ? `<code>${n.name}</code> is the right command, but it reported a problem. Read the last line it printed.` : `<code>${n.name}</code> is the right command. Compare the options and the path with the task once more.`;
    return null;
  }
  finish(c, poke = true) { if (this.done[c.id]) return; this.done[c.id] = Date.now(); this.emit('check', c); if (this.lab.checks.every((x) => this.done[x.id] || x.required === false)) this.emit('solved'); if (poke) this.poke(); }
  answer(c, text) { // returns true when right
    const norm = (x) => (c.exact_case ? String(x).trim() : String(x).trim().toLowerCase()).replace(/\s+/g, ' ').replace(/^["'`]|["'`.]$/g, ''); let ok;
    if (c.type === 'flag_submitted') { const f = this.lab.flags.find((x) => x.id === c.flag_id); ok = text.trim() === f.value; }
    else { const v = norm(text); ok = c.accept.some((a) => (/^\/.*\/[a-z]*$/.test(a) ? new RegExp(a.slice(1, a.lastIndexOf('/')), 'i').test(v) : norm(a) === v)); }
    if (ok) this.finish(c); else { const nt = norm(text); this.lastTip = (c.near ?? []).find((n) => n.k === 'ans' && norm(n.v) === nt)?.html ?? null; } return ok;
  }
  test(expr) { return split(expr, ' || ').some((o) => split(o, ' && ').every((a) => this.atom(a.trim()))); }
  atom(a) {
    if (a[0] === '!') return !this.atom(a.slice(1).trim()); if (a[0] === '(' && a.at(-1) === ')') return this.test(a.slice(1, -1)); const V = this.machine?.vfs; const m = /^(\w+)\((.*)\)$/s.exec(a);
    if (m) { const f = m[1]; const [p, q] = args(m[2]); const n = () => V.tryGet(p); const re = (x) => { const i = x.lastIndexOf('/'); return new RegExp(x.slice(1, i), x.slice(i + 1)); };
      switch (f) {
        case 'typed': return this.lines.some((l) => l.code === 0 && re(m[2]).test(l.s)); case 'tried': return this.lines.some((l) => re(m[2]).test(l.s)); case 'ran': case 'read': case 'wrote': case 'listed': case 'app': case 'killed': case 'man': case 'cwd': case 'sudo': return this.sets[f].has(p); case 'at': return this.machine.sh?.cwd === p; case 'exists': return !!n(); case 'gone': return !V.tryGet(p, { follow: false }); case 'isdir': return n()?.t === 'd'; case 'islink': return V.tryGet(p, { follow: false })?.t === 'l'; case 'mode': return !!n() && n().mode === parseInt(q, 8); case 'perm': return !!n() && modeStr(n()).slice(1) === q; case 'owner': return !!n() && (q.includes(':') ? `${n().u}:${n().g}` === q : n().u === q); case 'has': return !!n() && n().t === 'f' && re(m[2].slice(m[2].indexOf(',') + 1).trim()).test(n().data); case 'same': return !!n() && n().data === V.tryGet(q)?.data; case 'proc': return this.machine.procs.list.some((x) => x.name === p); case 'noproc': return !this.machine.procs.list.some((x) => x.name === p); case 'user': return this.machine.sh?.user.name === p; case 'host': return this.machine.sh?.host === p; case 'var': return this.machine.sh?.vars[p] === q; case 'alias': return this.machine.sh?.aliases[p] !== undefined;
      } throw new Error('unknown test ' + f); }
    const c = /^([\w.\-/: ]+?)\s*(==|!=|>=|<=|>|<|~)\s*(.+)$/.exec(a); if (!c) return !!this.kv[a]; const v = this.kv[c[1]]; let w = c[3]; if (c[2] === '~') { const i = w.lastIndexOf('/'); return new RegExp(w.slice(1, i), w.slice(i + 1)).test(v ?? ''); } try { w = JSON.parse(w); } catch { /* bare word */ } switch (c[2]) { case '==': return String(v) === String(w); case '!=': return String(v) !== String(w); case '>=': return v >= w; case '<=': return v <= w; case '>': return v > w; default: return v < w; }
  }
}
function split(e, op) { const out = []; let d = 0, st = 0, inRe = false; for (let i = 0; i < e.length; i++) { const c = e[i]; if (c === '\\') { i++; continue; } if (inRe) { if (c === '/' && /[)a-z,\s]/.test(e[i + 1] ?? ')') && /^[a-z]*\s*[),]/.test(e.slice(i + 1))) inRe = false; continue; } if (c === '/' && /(typed|tried)\($/.test(e.slice(0, i)) || (c === '/' && /has\([^)]*,\s*$/.test(e.slice(0, i)))) { inRe = true; continue; } if (c === '(') d++; else if (c === ')') d--; else if (!d && e.startsWith(op, i)) { out.push(e.slice(st, i)); i += op.length - 1; st = i + 1; } } out.push(e.slice(st)); return out; }
const args = (t) => t.split(/,\s*/);
