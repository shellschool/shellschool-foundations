// A web application in Python, run by the interpreter of the kit "python". One object is one running worker.
//   const a = new PyApp({ m, vfs, dir, file: 'app.py', main: false, env, say(line), cmd }); const bad = a.load(); lines of the error, or null
//   await a.ask({ method, path, query, headers, body, ip, scheme, host, files }) gives { status, headers, body, ms }
import { Proc, Stop, excText, toCode, PySyntax } from '../python/proc.js'; import { LIBS } from '../python/lib/index.js'; import { mod, fns } from '../python/lib/kit.js'; import { PyErr, PyDict, PyBuiltin, R, T, sub } from '../python/obj.js'; import { runCode } from '../python/builtins.js'; import { spawner } from '../python/run.js'; import { Shell } from '../../core/shell.js'; import { cmds } from '../../core/commands.js'; import FLASK from './flask.js'; import { psycopg } from './psycopg.js'; import { scrypt } from '../crypto/kdf.js'; import { asData } from '../python/io.js'; import { PyBytes } from '../python/obj.js';
export const PKG = '/usr/local/lib/python3.12/dist-packages/flask/app.py';
const FRAMES = [[1511, 'wsgi_app', 'response = self.full_dispatch_request()'], [919, 'full_dispatch_request', 'rv = self.handle_user_exception(e)'], [917, 'full_dispatch_request', 'rv = self.dispatch_request()'], [902, 'dispatch_request', 'return self.ensure_sync(self.view_functions[rule.endpoint])(**view_args)  # type: ignore[no-any-return]']];
export const STACK = FRAMES.map(([l, f, t]) => `  File "${PKG}", line ${l}, in ${f}\n    ${t}\n${f === 'dispatch_request' ? '           ' + '^'.repeat(73) + '\n' : ''}`).join('');
export function install() { // the packages of the lab, for every Python program of this computer
  if (LIBS.flask) return; for (const [k, v] of Object.entries(FLASK)) LIBS[k] = { py: v }; LIBS.psycopg = psycopg; LIBS['psycopg.rows'] = (vm, host) => { vm.importG && 0; return psycopg.rows(vm, host); };
  const h0 = LIBS.hashlib, memo = new Map(); const raw = (d) => (d instanceof PyBytes ? d.b : Uint8Array.from(asData(d).data, (c) => c.charCodeAt(0)));
  LIBS.hashlib = (vm, host) => { const M = h0(vm, host); for (const [k, v] of Object.entries(fns({ scrypt: ['password * salt n r p maxmem=0 dklen=64', ([pw, salt, n, r, p, , len]) => { const a = raw(pw), b = raw(salt), key = [a.join(), b.join(), n, r, p, len].join('|'); if (!memo.has(key)) { if (memo.size > 200) memo.clear(); memo.set(key, scrypt(a, b, n, r, p, len)); } return new PyBytes(memo.get(key).slice()); }] }))) M.d.set(k, v); return M; };
  LIBS.unicodedata_ = () => mod('unicodedata_', { ...fns({ ascii: ['s', ([s]) => String(s).normalize('NFKD').replace(/[^\x00-\x7f]/g, '')] }) });
  LIBS._wire = (vm, host) => mod('_wire', { ...fns({ serve: ['app host port', ([app, h, port]) => { host.served = { app, host: h, port }; if (!host.live) host.serveHere?.(app, h, port); return null; }] }) });
}
export class PyApp {
  constructor(o) { Object.assign(this, { file: 'app.py', main: false, env: {}, say() {} }, o); this.queue = Promise.resolve(); this.ms = 0; }
  proc() {
    const { m, vfs, dir } = this; const user = m.user ?? 'learner'; const home = m.home ?? '/home/learner'; const who = { name: user, ...m.users[user] }; const p = new Proc({ vfs, users: m.users, who, cwd: dir, env: { PATH: '/usr/bin:/bin', HOME: home, USER: user, LANG: 'C.UTF-8', PYTHONUNBUFFERED: '1', ...this.env }, argv: [this.file], stdin: '', write: (s) => this.print(s), writeErr: (s) => this.print(s), host: m.host, procs: m.procs, lan: m.lan, virtual: true, limit: 400, maxout: 400000, wall: () => m.now(), user });
    const sh = new Shell({ ...m, vfs, user, cmds, note() {} }); sh.cwd = dir; sh.vars.PWD = dir; sh.term = { cols: 80, write() {}, clear() {}, ask: async () => '', pager: async () => {} }; p.spawn = spawner(sh, null, { out: (s) => this.print(s), err: (s) => this.print(s) }); p.live = true; p.machine = m; p.reap = () => {}; this.p = p; p.setPath(dir); if (this.venv) { p.useVenv(dir + '/.venv'); p.vm.path.a.push(`${dir}/.venv/lib/python3.12/site-packages`); }
    const vm = p.vm; vm.th = { f: null, wait: null, pend: null, done: false, val: null, err: null }; R.vm = vm; const t = vm.callSync(new PyBuiltin('time', function* () { return yield* runCode(vm, toCode('import time', '<lab>', { hide: true }), new PyDict([['__builtins__', vm.biMod]]), new PyDict()); }, { max: 0 }), []); void t; const tm = vm.modules.get('time'); tm.d.set('sleep', fns({ sleep: ['s', ([s]) => { p.shift += Math.max(0, Number(s?.v ?? s)) * 1000; return null; }] }).sleep); return p;
  }
  print(s) { this.rest = (this.rest ?? '') + s; const L = this.rest.split('\n'); this.rest = L.pop(); for (const l of L) this.say(l); }
  sync(p, code, G) { const vm = p.vm; const old = R.vm; R.vm = vm; vm.th = { f: null, wait: null, pend: null, done: false, val: null, err: null }; try { return [null, vm.callSync(new PyBuiltin('<app>', function* () { return yield* runCode(vm, code, G, G); }, { max: 0 }), [])]; } catch (e) { if (e instanceof PyErr) return [e]; throw e; } finally { if (old) R.vm = old; } }
  load() { // null, or the lines of the error
    const path = `${this.dir}/${this.file}`; const p = this.proc(); const src = this.vfs.tryGet(path); if (!src) return this.main ? [`/usr/bin/python3: can't open file '${path}': [Errno 2] No such file or directory`] : ['ModuleNotFoundError: No module named \'app\'']; const name = this.file.replace(/\.py$/, '');
    const M = p.main(); M.d.set('__file__', path); if (!this.main) { M.name = name; M.d.set('__name__', name); p.vm.modules.set(name, M); } let e; try { const c = toCode(src.data, path, { warn: p.warn }); [e] = this.sync(p, c, M.d); } catch (x) { if (!(x instanceof PyErr)) { if (x instanceof Stop) return [`${path}: the program does not come to an end`]; throw x; } e = x; }
    if (e && this.main && p.served && sub(e.exc.cls, T.SystemExit)) e = null; p.show(true); if (e) return excText(p.vm, e.exc).replace(/\n$/, '').split('\n'); this.app = this.main ? p.served?.app : M.d.get('app'); if (!this.app) return this.main ? ['(the program ended: app.run() was not called)'] : ["Failed to find attribute 'app' in 'app'."]; this.F = p.vm.modules.get('flask'); this.M = M; if (!this.F?.d.get('_entry')) return ['The variable app is not a Flask application.']; return null;
  }
  ask(w) { const r = this.queue.then(() => this.one(w)); this.queue = r.catch(() => {}); return r; }
  async one(w) {
    const p = this.p, vm = p.vm; p.ticks = 0; p.count = 0; const s0 = p.shift; const old = R.vm; R.vm = vm; const th = vm.thread(this.F.d.get('_entry'), [this.app, JSON.stringify(w)], null, { main: true, name: 'MainThread' }); p.th = th;
    try { await vm.drive(th); } catch (e) { if (!(e instanceof Stop)) throw e; this.say('[CRITICAL] WORKER TIMEOUT'); return { status: 502, headers: [], body: '', timeout: true, ms: 30000 }; } finally { vm.threads = vm.threads.filter((t) => t !== th); if (old) R.vm = old; p.show(true); }
    if (th.err) { this.say(excText(vm, th.err.exc).trimEnd()); return { status: 502, headers: [], body: '', ms: 5 }; } const o = JSON.parse(String(th.val)); o.ms = Math.round(p.shift - s0); return o;
  }
  skip(s) { this.p.shift += s * 1000; }
  // the table of "flask routes"
  table() { const [e, v] = this.syncCall('_table', [this.app]); return e ? null : String(v); }
  syncCall(n, a) { const vm = this.p.vm; const old = R.vm; R.vm = vm; vm.th = { f: null, wait: null, pend: null, done: false, val: null, err: null }; try { return [null, vm.callSync(this.F.d.get(n), a)]; } catch (e) { if (e instanceof PyErr) return [e]; throw e; } finally { if (old) R.vm = old; } }
  // the error text as Flask writes it, with the lines of Flask itself
  static dress(t) { return t.replace('Traceback (most recent call last):\n  File', () => `Traceback (most recent call last):\n${STACK}  File`); }
}
// a small program in the folder of an application, for the test lists: { out, code }
export async function runPy({ m, vfs, dir, code, file = '<test>', env }) { const lines = []; const a = new PyApp({ m, vfs, dir, env: env ?? {}, say: (l) => lines.push(l) }); const p = a.proc(); let c = 1; try { c = code === undefined ? await p.runFile(`${dir}/${file}`, file) : await p.runText(code, file); } catch (e) { if (!(e instanceof Stop)) throw e; lines.push('(the program does not come to an end)'); } p.show(true); if (a.rest) lines.push(a.rest); return { out: lines.join('\n'), code: c }; }
void PySyntax;
