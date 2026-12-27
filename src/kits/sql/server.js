// The PostgreSQL server as a part of the simulated Linux computer: configuration files, log file, service, and who may connect.
import { Cluster, VERSION, SETTINGS } from './db.js'; import { SqlError } from './types.js'; import { strftime } from '../../core/commands.js'; import { SETS } from './seed.js'; import { quoteId } from './parse.js'; import { entries, pack } from './dump.js';
export const ETC = '/etc/postgresql/16/main', DATA = '/var/lib/postgresql/16/main', LOG = '/var/log/postgresql/postgresql-16-main.log', SOCK = '/var/run/postgresql';
export const HBA = `# PostgreSQL Client Authentication Configuration File
# ===================================================
#
# The first line that fits the connection type, database, user and address
# decides how a client has to prove who it is. No line fits: access refused.
#
# TYPE  DATABASE        USER            ADDRESS                 METHOD

# Database administrative login by Unix domain socket
local   all             postgres                                peer

# "local" is for Unix domain socket connections only
local   all             all                                     peer
# IPv4 local connections:
host    all             all             127.0.0.1/32            scram-sha-256
# IPv6 local connections:
host    all             all             ::1/128                 scram-sha-256
`;
export const CONF = `# -----------------------------
# PostgreSQL configuration file
# -----------------------------
#
# name = value. Lines that start with # are comments, and show the default.
# After a change: sudo systemctl reload postgresql
# (lines marked "change requires restart" need: sudo systemctl restart postgresql)

#------------------------------------------------------------------------------
# FILE LOCATIONS
#------------------------------------------------------------------------------
data_directory = '/var/lib/postgresql/16/main'		# (change requires restart)
hba_file = '/etc/postgresql/16/main/pg_hba.conf'	# (change requires restart)

#------------------------------------------------------------------------------
# CONNECTIONS AND AUTHENTICATION
#------------------------------------------------------------------------------
#listen_addresses = 'localhost'		# what IP address(es) to listen on;
					# (change requires restart)
port = 5432				# (change requires restart)
max_connections = 100			# (change requires restart)
#password_encryption = scram-sha-256	# scram-sha-256 or md5
ssl = on

#------------------------------------------------------------------------------
# RESOURCE USAGE
#------------------------------------------------------------------------------
shared_buffers = 128MB			# (change requires restart)
#work_mem = 4MB

#------------------------------------------------------------------------------
# REPORTING AND LOGGING
#------------------------------------------------------------------------------
#log_min_duration_statement = -1	# -1 is disabled, 0 logs all statements
					# and their durations, in milliseconds
#log_connections = off
#log_disconnections = off
log_line_prefix = '%m [%p] %q%u@%d '	# special values: %m = time with milliseconds,
					# %p = process ID, %u = user name,
					# %d = database name, %h = remote host
#log_statement = 'none'			# none, ddl, mod, all
log_timezone = 'Etc/UTC'

#------------------------------------------------------------------------------
# CLIENT CONNECTION DEFAULTS
#------------------------------------------------------------------------------
datestyle = 'iso, mdy'
timezone = 'Etc/UTC'
`;
const stamp = (us) => strftime('%Y-%m-%d %H:%M:%S', us / 1000) + '.' + String(Math.floor(us / 1000) % 1000).padStart(3, '0') + ' UTC';
const ip4 = (a) => a.split('.').reduce((n, x) => n * 256 + +x, 0); const inNet = (a, net) => { if (net === 'all') return true; if (net === 'samehost' || net === 'samenet') return a.startsWith('10.20.4.') || a === '127.0.0.1'; const [n, b = '32'] = net.split('/'); if (n.includes(':') !== a.includes(':')) return false; if (n.includes(':')) return n === a || (n === '::' && b === '0'); const k = 2 ** (32 - +b); return Math.floor(ip4(a) / k) === Math.floor(ip4(n) / k); };
export const parseHba = (t) => { const R = [], bad = []; t.split('\n').forEach((l0, i) => { const l = l0.replace(/#.*/, '').trim(); if (!l) return; const f = l.split(/\s+/); const type = f[0]; if (!['local', 'host', 'hostssl', 'hostnossl'].includes(type)) { bad.push([i + 1, `invalid connection type "${type}"`]); return; } const loc = type === 'local'; const n = loc ? 4 : 5; if (f.length < n) { bad.push([i + 1, f.length === 1 ? 'end-of-line before database specification' : f.length === 2 ? 'end-of-line before role specification' : !loc && f.length === 3 ? 'end-of-line before IP address specification' : 'end-of-line before authentication method']); return; } let addr = loc ? null : f[3], m = f[n - 1], k = n; if (!loc && /^\d+\.\d+\.\d+\.\d+$/.test(m)) { addr += '/' + m.split('.').reduce((s, x) => s + (+x).toString(2).replace(/0/g, '').length, 0); m = f[5]; k = 6; } if (!['trust', 'reject', 'scram-sha-256', 'md5', 'password', 'peer', 'ident', 'cert', 'gss', 'ldap'].includes(m)) { bad.push([i + 1, `invalid authentication method "${m ?? ''}"`]); return; } if (m === 'peer' && !loc) { bad.push([i + 1, 'peer authentication is only supported on local sockets']); return; } void k; R.push({ line: i + 1, raw: l0, type, db: f[1], user: f[2], addr, method: m }); }); return [R, bad]; };
export const parseConf = (t) => { const o = {}; for (const l0 of t.split('\n')) { const m = /^\s*([A-Za-z_][\w.]*)\s*(?:=\s*|\s)\s*(?:'((?:[^']|'')*)'|([^\s#]+))/.exec(l0.replace(/^\s*#.*/, '')); if (m) o[m[1].toLowerCase()] = m[2] !== undefined ? m[2].replace(/''/g, "'") : m[3]; } return o; };
export class Server {
  constructor(m, d) {
    const V = (this.vfs = m.vfs), o = d.sql ?? {}; this.m = m; this.o = o; this.results = []; this.feed = []; this.on = new Set(); this.net = m.net; let last = 0; const now = () => { const t = Math.floor(m.now() * 1000); return (last = Math.max(last + 1, t)); }; const C = (this.c = new Cluster({ seed: 18, now, log: (r) => this.write(r) })); C.fs = { read: (p) => { const n = V.tryGet(p); if (!n) throw new SqlError('58P01', `could not open file "${p}" for reading: No such file or directory`, { hint: 'COPY FROM instructs the PostgreSQL server process to read a file. You may want a client-side facility such as psql\'s \\copy.' }); return V.read(p, this.who()); }, write: (p, t) => { try { V.write(p, t, this.who()); } catch (e) { throw new SqlError('42501', `could not open file "${p}" for writing: ${e.message}`, { hint: 'COPY TO instructs the PostgreSQL server process to write a file. You may want a client-side facility such as psql\'s \\copy.' }); } } };
    if (!m.users.postgres) { m.users.postgres = { uid: 114, gid: 120, group: 'postgres', groups: ['postgres', 'ssl-cert'], home: '/var/lib/postgresql', password: null, locked: true, gecos: 'PostgreSQL administrator', shell: '/bin/bash' }; m.users._groups.postgres = 120; const p = V.tryGet('/etc/passwd'); if (p) p.data += 'postgres:x:114:120:PostgreSQL administrator,,,:/var/lib/postgresql:/bin/bash\n'; }
    const age = (n) => m.now() - n * 864e5; const pg = { owner: 'postgres', group: 'postgres' }; const dir = (p, x = {}) => { if (!V.tryGet(p)) V.put(p, { type: 'd', mtime: age(120), ...x }); }; const file = (p, data, x = {}) => { if (!V.tryGet(p)) V.put(p, { data, mtime: age(60), ...x }); };
    for (const p of ['/etc/postgresql', '/etc/postgresql/16', ETC, '/var/lib/postgresql', '/var/lib/postgresql/16', '/var/run/postgresql']) dir(p, pg); dir(DATA, { ...pg, mode: 0o700 }); for (const p of ['base', 'global', 'pg_wal', 'pg_xact']) dir(`${DATA}/${p}`, { ...pg, mode: 0o700 }); file(`${DATA}/PG_VERSION`, '16\n', { ...pg, mode: 0o600 }); dir('/var/log/postgresql', { owner: 'root', group: 'postgres', mode: 0o1775 });
    file(`${ETC}/postgresql.conf`, CONF, { ...pg, mode: 0o644 }); file(`${ETC}/pg_hba.conf`, HBA, { ...pg, mode: 0o640 }); file(LOG, '', { owner: 'postgres', group: 'adm', mode: 0o640, mtime: m.now() }); for (const b of ['postgres', 'initdb', 'pg_ctl']) file(`/usr/lib/postgresql/16/bin/${b}`, '\x7fELF ' + b, { bin: true, mode: 0o755 });
    if (o.hba) V.tryGet(`${ETC}/pg_hba.conf`).data = o.hba; if (o.conf) { const f = V.tryGet(`${ETC}/postgresql.conf`); for (const [k, v] of Object.entries(o.conf)) { const re = new RegExp(`^#?${k} = .*$`, 'm'); const l = `${k} = ${/^[\w.]+$/.test(v) ? v : `'${v}'`}`; f.data = re.test(f.data) ? f.data.replace(re, l) : f.data + l + '\n'; } }
    C.onauto = (F) => V.put(`${DATA}/postgresql.auto.conf`, { data: '# Do not edit this file manually!\n# It will be overwritten by the ALTER SYSTEM command.\n' + Object.entries(F).map(([k, v]) => `${k} = '${v}'\n`).join(''), ...pg, mode: 0o600, mtime: m.now() }); C.hba = () => this.hba; C.onreload = () => this.reload(); this.quietly(() => this.load(true)); this.service(); this.seed(o, d); C.sessions.length = 0; this.ghosts(o.ghosts); C.watch.add((w) => { if (w === 'lock' || w === 'session') this.st?.poke?.(); });
  }
  who() { return { name: 'postgres', ...this.m.users.postgres }; } quietly(f) { const old = this.mute; this.mute = this.c.hush = true; try { return f(); } finally { this.mute = this.c.hush = old; } }
  load(all) { const V = this.vfs; const [R, bad] = parseHba(V.tryGet(`${ETC}/pg_hba.conf`)?.data ?? ''); if (bad.length) { for (const [l, x] of bad) this.c.write('LOG', `${x}`, {}), this.raw(`${this.pre()}CONTEXT:  line ${l} of configuration file "${ETC}/pg_hba.conf"`); this.raw(`${this.pre()}LOG:  ${ETC}/pg_hba.conf was not reloaded`); } else this.hba = R; const O = parseConf(V.tryGet(`${ETC}/postgresql.conf`)?.data ?? ''); const N = {}; for (const [k, v] of Object.entries(O)) { const D = SETTINGS[k]; if (!D) { if (k !== 'log_timezone') this.c.write('LOG', `unrecognized configuration parameter "${k}" in file "${ETC}/postgresql.conf"`, {}); continue; } if (D[3] === 'postmaster' && !all) { if (String(this.c.conf[k] ?? D[0]) !== String(v)) this.c.write('LOG', `parameter "${k}" cannot be changed without restarting the server`, {}); if (this.c.conf[k] !== undefined) N[k] = this.c.conf[k]; continue; } if (D[1] === 'bool') { const b = { on: 'on', true: 'on', yes: 'on', 1: 'on', off: 'off', false: 'off', no: 'off', 0: 'off' }[v.toLowerCase()]; if (!b) { this.c.write('LOG', `parameter "${k}" requires a Boolean value`, {}); continue; } N[k] = b; } else N[k] = k === 'datestyle' ? 'ISO, MDY' : v; } if (all) this.boot = { ...N }; this.c.conf = N; const F = this.c.autoFile ?? {}; this.c.auto = Object.fromEntries(Object.entries(F).filter(([k]) => all || SETTINGS[k][3] !== 'postmaster' || this.c.auto[k] !== undefined)); this.c.version++; }
  reload() { this.c.write('LOG', 'received SIGHUP, reloading configuration files', {}); const was = { ...this.c.conf, ...this.c.auto }; this.load(false); const is = { ...this.c.conf, ...this.c.auto }; for (const k of new Set([...Object.keys(was), ...Object.keys(is)])) if (String(was[k]) !== String(is[k])) this.c.write('LOG', is[k] === undefined ? `parameter "${k}" removed from configuration file, reset to default` : `parameter "${k}" changed to "${is[k]}"`, {}); this.note('pg-reload'); }
  service() { // only on a full server ("world: {admin: true}")
    const Y = this.m.sys; if (!Y?.admin) return; const n = 'postgresql.service', V = this.vfs; if (!V.tryGet('/usr/lib/systemd/system/' + n)) V.put('/usr/lib/systemd/system/' + n, { data: '[Unit]\nDescription=PostgreSQL RDBMS\nAfter=network.target\n\n[Service]\nType=notify\nUser=postgres\nExecStart=/usr/lib/postgresql/16/bin/postgres -D /var/lib/postgresql/16/main -c config_file=/etc/postgresql/16/main/postgresql.conf\nExecReload=/bin/kill -HUP $MAINPID\nKillMode=mixed\nTimeoutSec=infinity\n\n[Install]\nWantedBy=multi-user.target\n', mtime: this.m.now() - 60 * 864e5 }); V.put('/etc/systemd/system/multi-user.target.wants/' + n, { type: 'l', target: '/usr/lib/systemd/system/' + n, mtime: this.m.now() - 60 * 864e5 }); const S = this;
    Y.meta[n] = { ...(Y.meta[n] ?? {}), id: 'postgres', name: 'postgres', user: 'postgres', cmd: '/usr/lib/postgresql/16/bin/postgres -D /var/lib/postgresql/16/main', rss: 28600, unit: n, ports: [5432], up: () => { if (S.re) { S.re = false; S.reload(); return; } S.halted = null; S.load(true); S.c.write('LOG', `starting PostgreSQL ${VERSION} on x86_64-pc-linux-gnu, 64-bit`, {}); S.c.write('LOG', 'database system is ready to accept connections', {}); } }; const p = this.m.procs.add({ pid: 1176, user: 'postgres', cmd: Y.meta[n].cmd + ' -c config_file=/etc/postgresql/16/main/postgresql.conf', name: 'postgres', stat: 'Ss', rss: 28600 }); for (const [i, x] of ['checkpointer', 'background writer', 'walwriter', 'autovacuum launcher', 'logical replication launcher'].entries()) this.m.procs.add({ pid: 1178 + i, ppid: 1176, user: 'postgres', cmd: `postgres: 16/main: ${x} `, name: 'postgres', stat: 'Ss', rss: 7000 }); Y.unit(n); Y.state[n] = { active: 'active', sub: 'running', pid: p?.pid ?? 1176, since: Date.UTC(2026, 9, 8, 3, 2, 14), n: 0 }; Y.net.listen = Y.net.listen.filter((x) => x.unit !== n); Y.net.listen.push({ proto: 'tcp', addr: '127.0.0.1', port: 5432, name: 'postgres', pid: 1176, unit: n }); this.unit = n;
    const old = Y.log.bind(Y); Y.log = (id, msg, x) => { if (id === 'systemd' && x?.unit === n && /^Reloaded /.test(msg)) S.re = true; if (id === 'systemd' && x?.unit === n && /^Stopp(ing|ed) /.test(msg)) S.down(); return old(id, msg, x); };
  }
  down() { if (this.halted) return; this.halted = true; this.c.write('LOG', 'received fast shutdown request', {}); for (const s of [...this.c.sessions]) s.close('terminating connection due to administrator command'); this.c.write('LOG', 'database system is shut down', {}); this.c.pid++; }
  get up() { const Y = this.m.sys; return !this.unit || Y.st(this.unit).active === 'active'; }
  // ---- the log file ----
  pre(r = {}) { const t = r.t ?? this.c.now(); const f = this.c.setting?.('log_line_prefix') ?? '%m [%p] %q%u@%d '; let s = ''; for (let i = 0; i < f.length; i++) { if (f[i] !== '%') { s += f[i]; continue; } const k = f[++i]; if (k === 'q') { if (!r.user) break; continue; } s += { m: stamp(t), t: stamp(t).replace(/\.\d+/, ''), p: String(r.pid ?? 1176), u: r.user ?? '', d: r.db ?? '', h: r.addr ?? '[local]', r: r.addr ?? '[local]', a: r.app ?? '', '%': '%' }[k] ?? ''; } return s; }
  raw(l) { const n = this.vfs.tryGet(LOG); if (!n || this.mute) return; n.data = (n.data.length > 400000 ? n.data.slice(-300000) : n.data) + l + '\n'; n.mtime = this.m.now(); this.vfs.changed?.('write', LOG); }
  write(r) { if (this.mute) return; const p = this.pre(r), ml = (t) => String(t).replace(/\n/g, '\n\t'); this.raw(`${p}${r.level}:  ${ml(r.msg)}`); if (r.level === 'LOG' && r.detail) this.raw(`${p}DETAIL:  ${ml(r.detail)}`); if (['ERROR', 'FATAL'].includes(r.level)) { if (r.detail) this.raw(`${p}DETAIL:  ${ml(r.detail)}`); if (r.hint) this.raw(`${p}HINT:  ${ml(r.hint)}`); if (r.stmt) this.raw(`${p}STATEMENT:  ${ml(r.stmt)}`); } }
  ghosts(L) { for (const g of L ?? []) this.quietly(() => { const at = this.c.nowF, t0 = this.m.now() * 1000 - (g.minutes ?? 10) * 6e7; let k = 0; const from = g.since ? Date.parse(g.since) * 1000 : t0; this.c.nowF = () => from + k++ * 1000; const last = this.c.last; this.c.last = 0; try { const s = this.c.connect({ user: g.user, database: g.db ?? this.o.db ?? 'harbour', addr: g.addr ?? null, app: g.app ?? 'psql' }); if (g.port) s.port = g.port; if (g.pid) { s.pid = g.pid; this.c.pid = Math.max(this.c.pid, g.pid + 40); } s.fake = true; for (const q of [].concat(g.sql ?? [])) s.run(q); } finally { this.c.nowF = at; this.c.last = last; } }); } // other people's sessions that are open when the lab starts: { user, app, addr, minutes, sql: [...] }
  // ---- connecting ----
  local(h) { return !h || h[0] === '/' ? null : ['localhost', '127.0.0.1', '::1'].includes(h) ? '127.0.0.1' : h === this.m.host || h === `${this.m.host}.harbourline.lab` || h === this.net?.ip ? this.net?.ip ?? '10.20.4.30' : false; }
  // open({ user, database, host, osUser, password: async () => text, app }) -> Session. Errors carry .full, the text that the client shows
  async open({ user, database, host, port = 5432, osUser, ask, app = 'psql', password }) {
    const h = this.local(host); const sock = `${host?.[0] === '/' ? host : SOCK}/.s.PGSQL.${port}`; const where = h === null ? `connection to server on socket "${sock}" failed: ` : `connection to server at "${host}"${h ? ` (${h})` : ''}, port ${port} failed: `; const bad = (m, full) => { const e = new SqlError('08001', m); e.severity = 'FATAL'; e.full = full; return e; };
    if (h === false) throw bad('unknown host', `could not translate host name "${host}" to address: Name or service not known\n`); if (!this.up || +port !== +(this.boot?.port ?? 5432)) throw bad('refused', h === null ? `${where}No such file or directory\n\tIs the server running locally and accepting connections on that socket?\n` : `${where}Connection refused\n\tIs the server running on that host and accepting TCP/IP connections?\n`); const la = this.boot?.listen_addresses ?? 'localhost'; if (h && h !== '127.0.0.1' && !la.split(/\s*,\s*/).some((x) => x === '*' || x === '0.0.0.0' || x === h)) throw bad('refused', `${where}Connection refused\n\tIs the server running on that host and accepting TCP/IP connections?\n`);
    const ref = (e) => { const t = `${where}FATAL:  ${e.message}\n`; e.full = t + (h && /password authentication|no pg_hba/.test(e.message) ? t.replace('SSL encryption', 'no encryption') : ''); return e; }; const deny = (m, detail, more) => { const pid = this.c.nextPid(), x = { user, database, pid, addr: h }; if (this.c.setting('log_connections') === 'on') { this.c.write('LOG', `connection received: host=${h ?? '[local]'}${h ? ` port=${40000 + ((pid * 7919) % 20000)}` : ''}`, { ...x, user: '[unknown]', database: '[unknown]' }); if (more) this.c.write('LOG', more, x); } if (more) this.c.write('LOG', `provided user name (${user}) and authenticated user name (${osUser}) do not match`, x); this.c.write('FATAL', m, { ...x, detail }); const e = new SqlError('28000', m); e.severity = 'FATAL'; throw ref(e); };
    const role = this.c.roles.get(user); const G = role ? this.c.rolesOf(user) : new Set(); const fits = (list, v, isDb) => list.split(',').some((x) => (x === 'all' ? true : isDb && x === 'sameuser' ? v === user : x[0] === '+' ? G.has(x.slice(1)) : x.replace(/"/g, '') === v)); const R = this.hba.find((r) => (h === null ? r.type === 'local' : r.type !== 'local' && r.type !== 'hostnossl' && inNet(h, r.addr)) && r.db !== 'replication' && fits(r.db, database, true) && fits(r.user, user));
    if (!R) deny(`no pg_hba.conf entry for host "${h ?? '[local]'}", user "${user}", database "${database}", ${h === null ? 'no encryption' : 'SSL encryption'}`); const auth = { id: R.method === 'peer' ? osUser : user, method: R.method, file: `${ETC}/pg_hba.conf`, line: R.line, text: `Connection matched file "${ETC}/pg_hba.conf" line ${R.line}: "${R.raw}"` }; if (R.method === 'reject') deny(`pg_hba.conf rejects connection for host "${h ?? '[local]'}", user "${user}", database "${database}", ${h === null ? 'no encryption' : 'SSL encryption'}`); if (R.method === 'peer' && osUser !== user) deny(`Peer authentication failed for user "${user}"`, auth.text, `connection authenticated: identity="${osUser}" method=peer (${auth.file}:${R.line})`); if (R.method === 'ident' || R.method === 'cert' || R.method === 'gss' || R.method === 'ldap') deny(`${R.method} authentication failed for user "${user}"`);
    let pw; const needs = ['scram-sha-256', 'md5', 'password'].includes(R.method); if (needs) { pw = password ?? (await ask?.(`Password for user ${user}: `)); if (pw === undefined || pw === '') { const e = bad('no password', `${where}fe_sendauth: no password supplied\n`); throw e; } } try { const s = this.c.connect({ user, database, addr: h, app, password: pw, trust: !needs, auth }); s.osUser = osUser; return s; } catch (e) { throw ref(e); }
  }
  // ---- what the learner did, for the conditions in lab.yaml ----
  note(k, v = true) { this.st?.set?.(k, v); } event(k, x) { if (k === 'result') { this.results.push(x); if (this.results.length > 60) this.results.shift(); } if (k === 'meta') { (this.metas ??= []).push('\\' + x.cmd + (x.args.length ? ' ' + x.args.join(' ') : '')); if (this.metas.length > 300) this.metas.shift(); } if (k === 'result' || k === 'done' || k === 'error') { this.feed.push({ k, ...x }); if (this.feed.length > 400) this.feed.shift(); } for (const f of [...this.on]) f(k, x); this.st?.poke?.(); }
  peek(db = this.o.db ?? 'harbour') { const d = this.c.dbs.get(db); if (!d) return null; const E = (this.eyes ??= new Map()); let s = E.get(db); if (!s || s.db !== d || s.gone) { s = this.quietly(() => { const pid = this.c.pid; const x = this.c.connect({ user: 'postgres', database: db, app: '' }); this.c.sessions.splice(this.c.sessions.indexOf(x), 1); this.c.pid = pid; return x; }); E.set(db, s); } return s; }
  look(sql, db) { return this.quietly(() => { const s = this.peek(db); if (!s) return null; const f = s.cluster.changed; s.cluster.changed = () => {}; try { const r = s.run(sql).at(-1); return { cols: r.cols, rows: s.text(r) }; } catch { try { if (s.tx) s.run('ROLLBACK'); } catch { /* nothing was open */ } return null; } finally { s.role = s.user; s.cluster.changed = f; } }); }
  seed(o) { const C = this.c; this.quietly(() => { const P = C.connect({ user: 'postgres', database: 'postgres' }); const me = this.m.user ?? 'learner'; const db = o.db ?? 'harbour'; for (const x of [].concat(o.roles ?? [])) P.run(x); if (!C.roles.has(me) && o.me !== false) P.run(`CREATE ROLE ${quoteId(me)} LOGIN ${o.me ?? ''}`); const own = o.owner ?? me; if (!C.roles.has(own)) P.run(`CREATE ROLE ${quoteId(own)} NOLOGIN`); if (o.sets || o.run || o.db) { P.run(`CREATE DATABASE ${quoteId(db)} OWNER ${quoteId(own)}`); const S = C.connect({ user: 'postgres', database: db }); S.run(`SET ROLE ${quoteId(own)}`); for (const n of o.sets ?? []) S.run(SETS[n]()); if (o.sets?.length) { S.run('RESET ROLE'); S.run('ANALYZE'); S.run(`SET ROLE ${quoteId(own)}`); } if (o.run) S.run(o.run); S.run('RESET ROLE'); if (o.admin) S.run(o.admin); for (const [n, sql] of Object.entries(o.more ?? {})) { P.run(`CREATE DATABASE ${quoteId(n)} OWNER ${quoteId(own)}`); const T = C.connect({ user: 'postgres', database: n }); T.run(sql); } } }); this.quietly(() => { for (const x of o.dumps ?? []) { const S = C.connect({ user: 'postgres', database: x.db ?? o.db ?? 'harbour' }); const L = entries(S, {}, x.sql); const at = Date.parse(x.at); let t = pack({ db: S.db.name, dbowner: S.db.owner, at, v: VERSION, L }); if (x.cut) t = t.slice(0, Math.floor(t.length * x.cut)); const d = x.path.replace(/\/[^/]*$/, ''); if (!this.vfs.tryGet(d)) this.vfs.put(d, { type: 'd', mode: 0o755 }); this.vfs.put(x.path, { data: t, bin: true, owner: x.owner ?? 'postgres', group: x.group, mode: x.mode ? parseInt(x.mode, 8) : 0o644, mtime: at }); } }); C.started = this.m.now() * 1000 - 41 * 864e8; }
}
