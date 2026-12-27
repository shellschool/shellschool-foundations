// The Linux side of Watchroom: wsearch (the search in the terminal), rsyslogd -N1 (check the settings), and the way of a message from this computer to the log store.
import { opts, Usage } from '../../core/shell.js'; import { show, QErr } from './lang.js'; import { mk } from './data.js';
const PRI = ['emerg', 'alert', 'crit', 'err', 'warning', 'notice', 'info', 'debug']; const FAC = ['kern', 'user', 'mail', 'daemon', 'auth', 'syslog', 'lpr', 'news', 'uucp', 'cron', 'authpriv', 'ftp', 'ntp', 'security', 'console', 'clock', 'local0', 'local1', 'local2', 'local3', 'local4', 'local5', 'local6', 'local7']; const ALT = { error: 'err', warn: 'warning', panic: 'emerg' };
export const commands = {
  wsearch: (c) => { // wsearch [-e start] [-l end] [-o table|csv|raw|json] [-n lines] 'search'
    const S = c.vfs.soc; if (!S) { c.err('wsearch: cannot connect to siem01: Connection refused\n'); return 1; } const [o, r] = opts(c, 'e:l:o:n:h', { 'earliest:': 'e', 'latest:': 'l', 'output:': 'o', 'lines:': 'n', help: 'h' }); if (o.h) { c.out("Usage: wsearch [-e START] [-l END] [-o table|csv|raw|json] [-n LINES] 'SEARCH'\nSTART and END: -24h, -7d@d, @d, now, 2026-11-17, \"2026-11-17 08:00\". Without -e, the last 24 hours.\n"); return 0; } if (!r.length) throw new Usage("wsearch: type a search in quotation marks, for example: wsearch 'index=vpn | stats count'"); if (o.n !== undefined && !/^\d+$/.test(o.n)) throw new Usage(`wsearch: "${o.n}" is no number of lines`);
    if (o.o && !['table', 'csv', 'raw', 'json'].includes(o.o)) throw new Usage(`wsearch: unknown output "${o.o}". Use table, csv, raw or json`); let R; try { R = S.search(r.join(' '), o.e ?? '-24h', o.l ?? 'now'); } catch (e) { if (e instanceof QErr) { c.err('wsearch: ' + e.message + '\n'); return 2; } throw e; } for (const n of R.notes) c.err('note: ' + n + '\n'); const lim = +(o.n ?? (o.o === undefined && !R.table ? 100 : 10000));
    if (!R.table) { const L = R.events.slice(0, lim); if (o.o === 'json') c.out(L.map((e) => JSON.stringify(Object.fromEntries(Object.keys(e).filter((k) => k[0] !== '$').map((k) => [k, k === '_time' ? show(e[k], k) : e[k]])))).join('\n') + (L.length ? '\n' : '')); else c.out(L.map((e) => e._raw).join('\n') + (L.length ? '\n' : '')); if (R.events.length > lim) c.err(`note: ${R.events.length} events, the newest ${lim} are shown. Use -n for more, or a pipe in the search.\n`); return R.events.length ? 0 : 1; }
    const { cols, rows } = R.table, B = rows.slice(0, lim).map((x) => cols.map((k) => show(x[k], k).replace(/\n/g, o.o === 'csv' ? '\n' : ', '))); if (o.o === 'json') { c.out(rows.slice(0, lim).map((x) => JSON.stringify(Object.fromEntries(cols.filter((k) => x[k] !== undefined).map((k) => [k, k === '_time' ? show(x[k], k) : x[k]])))).join('\n') + '\n'); return 0; } if (o.o === 'csv') { const q = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v); c.out([cols, ...B].map((l) => l.map(q).join(',')).join('\n') + '\n'); return 0; }
    if (!B.length) return 1; const W = cols.map((k, i) => Math.min(60, Math.max(k.length, ...B.map((l) => l[i].length)))); const num = cols.map((k, i) => B.every((l) => l[i] === '' || /^-?[\d.]+$/.test(l[i])) && !/^(_time|src|dest|EventID|status)$/.test(k)); const line = (l) => l.map((v, i) => (num[i] ? v.padStart(W[i]) : v.padEnd(W[i]))).join('  ').trimEnd(); c.out([cols, W.map((w) => '-'.repeat(w)), ...B].map(line).join('\n') + '\n'); return 0;
  },
  rsyslogd: (c) => { const [o] = opts(c, 'N:f:nvd'); if (o.v) { c.out('rsyslogd  8.2312.0 (aka 2023.12) compiled with:\n\tPLATFORM:\t\t\t\tx86_64-pc-linux-gnu\n'); return 0; } if (o.N === undefined) { c.err('rsyslogd: it runs as a service already. Use: sudo systemctl restart rsyslog\n'); return 1; } c.err('rsyslogd: version 8.2312.0, config validation run (level 1), master config /etc/rsyslog.conf\n'); let bad = 0; for (const f of confs(c.vfs)) for (const x of rules(f)) if (x.err) { bad++; c.err(`rsyslogd: error during parsing file ${f.path}, on or before line ${x.line}: ${x.err} [v8.2312.0 try https://www.rsyslog.com/e/2207 ]\n`); } if (bad) return 1; c.err('rsyslogd: End of config validation run. Bye.\n'); return 0; },
};
// ---- /etc/rsyslog.d/*.conf ----
const confs = (V) => { const L = []; const D = V.tryGet('/etc/rsyslog.d'); for (const k of [...(D?.c?.keys() ?? [])].sort()) if (k.endsWith('.conf')) L.push({ path: '/etc/rsyslog.d/' + k, text: D.c.get(k).data ?? '' }); return L; };
export function rules(f) { const out = []; const one = (sel, how, to, port, line) => { for (const p of sel.split(';')) if (!/^([\w*]+(,[\w*]+)*)\.([=!]?(\w+|\*))$/.test(p) || p.split('.')[0].split(',').some((x) => x !== '*' && !FAC.includes(x)) || !(/\.(=|!)?(\*|none)$/.test(p) || PRI.includes(ALT[p.split('.')[1].replace(/^[=!]+/, '')] ?? p.split('.')[1].replace(/^[=!]+/, '')))) { out.push({ err: `unknown priority or facility name "${p}"`, line }); return; } out.push({ sel, how, to, port: port ? +port : 514, line }); };
  f.text.split('\n').forEach((l0, i) => { const l = l0.replace(/\s+#.*$/, '').trim(); if (!l || /^[#$&]/.test(l) || /^(module|global|input|template|if|then|\}|:)/.test(l)) return; let m; if ((m = /^(\S+)\s+(@@?)(?:\([^)]*\))?\[?([\w.-]+)\]?(?::(\d+))?(?:;\w+)?$/.exec(l))) return one(m[1], m[2] === '@@' ? 'tcp' : 'udp', m[3], m[4], i + 1); if ((m = /^(\S+)\s+action\((.*)\)$/i.exec(l)) && /type="omfwd"/i.test(m[2])) { const g = (k) => new RegExp(k + '="([^"]*)"', 'i').exec(m[2])?.[1]; return one(m[1], (g('protocol') ?? 'udp').toLowerCase(), g('target') ?? '', g('port'), i + 1); } if (/^\S+\s+(-?\/\S+|stop|~|:omusrmsg:\S+)$/.test(l)) return; out.push({ err: 'syntax error on token ' + `'${l.split(/\s+/)[1] ?? l}'`, line: i + 1 }); }); return out; }
const fits = (sel, fac, pri) => { let ok = false; for (const p of sel.split(';')) { const [fs, lv] = p.split('.'); if (!(fs === '*' || fs.split(',').includes(fac))) continue; if (lv === 'none') { ok = false; continue; } if (lv === '*') { ok = true; continue; } const x = /^(!)?(=)?(\w+)$/.exec(lv); const n = PRI.indexOf(ALT[x[3]] ?? x[3]); const hit = x[2] ? pri === n : pri <= n; if (hit) ok = !x[1]; } return ok; };
const CONF = `# /etc/rsyslog.conf configuration file for rsyslog
#
# Default logging rules can be found in /etc/rsyslog.d/50-default.conf

#### MODULES ####
module(load="imuxsock") # provides support for local system logging
#module(load="imudp")
#input(type="imudp" port="514")
#module(load="imtcp")
#input(type="imtcp" port="514")
module(load="imklog" permitnonkernelfacility="on")

#### GLOBAL DIRECTIVES ####
$RepeatedMsgReduction on
$FileOwner syslog
$FileGroup adm
$FileCreateMode 0640
$DirCreateMode 0755
$Umask 0022
$PrivDropToUser syslog
$PrivDropToGroup syslog
$WorkDirectory /var/spool/rsyslog

# Include all config files in /etc/rsyslog.d/
$IncludeConfig /etc/rsyslog.d/*.conf
`;
const facOf = (e) => (/^(sshd|sudo|su|CRON|cron|systemd-logind)$/.test(e.id) ? (/cron/i.test(e.id) ? 'cron' : /logind|sshd/.test(e.id) ? 'auth' : 'authpriv') : e.fac || 'user');
export function syslog(m, S) { // every computer with a system log can send. It reads its settings when the service starts
  const box = [m.net?.self, ...new Set(Object.values(m.net?.remote ?? {}))].filter((R) => R?.sys); const seen = new Set(); for (const R of box) if (!R.vfs.tryGet('/etc/rsyslog.conf')) R.vfs.put('/etc/rsyslog.conf', { data: CONF, mtime: m.now() - 4e9 }); for (const R of box) { const Y = R.sys; if (seen.has(Y)) continue; seen.add(Y); const read = () => { Y.fwd = confs(Y.vfs).flatMap(rules).filter((x) => !x.err); }; read(); const M = (Y.meta['rsyslog.service'] ??= {}), up = M.up; M.up = (y) => { up?.(y); read(); const bad = confs(Y.vfs).flatMap((f) => rules(f).filter((x) => x.err).map((x) => [f, x])); for (const [f, x] of bad) Y.log('rsyslogd', `error during parsing file ${f.path}, on or before line ${x.line}: ${x.err} [v8.2312.0 try https://www.rsyslog.com/e/2207 ]`, { pri: 3 }); for (const x of Y.fwd) if (!there(x) && x.how === 'tcp') Y.log('rsyslogd', name(x) ? `cannot connect to ${x.to}:${x.port}: Connection refused [v8.2312.0 try https://www.rsyslog.com/e/2027 ]` : `cannot resolve hostname '${x.to}' [v8.2312.0 try https://www.rsyslog.com/e/2027 ]`, { pri: 3 }); S.set(`fwd.${Y.host}`, Y.fwd.some(there) ? Y.fwd.find(there).how : ''); };
    const old = Y.onlog; Y.onlog = (e) => { old?.(e); if (e.quiet || !Y.fwd?.length || !Y.isActive('rsyslog.service')) return; const fac = facOf(e); if (!Y.fwd.some((x) => there(x) && fits(x.sel, fac, e.pri))) return; let k; const f = { app: e.id, facility: fac, severity: PRI[e.pri], pri: FAC.indexOf(fac) * 8 + e.pri, $m: `${e.id}${e.pid ? `[${e.pid}]` : ''}: ${e.msg}` }; const auth = ['auth', 'authpriv'].includes(fac); if ((k = /^(Failed|Accepted) (\w+) for (?:invalid user )?(\S+) from (\S+)/.exec(e.msg))) Object.assign(f, { user: k[3], src: k[4], action: k[1] === 'Failed' ? 'failure' : 'success', method: k[2] }); else if ((k = /^\s*(\S+) : .*COMMAND=(.*)$/.exec(e.msg))) Object.assign(f, { user: k[1], action: 'success', command: k[2] }); S.push(mk(auth ? 'linux:auth' : 'linux:syslog', Y.host, Math.floor(e.t / 1000), f, 'syslog')); S.set('arrived.' + Y.host); }; }
}
const name = (x) => /^(siem01(\.harbourline\.lab)?|10\.20\.4\.55)$/.test(x.to); const there = (x) => name(x) && x.port === 514;
export const sending = (V) => confs(V).flatMap(rules).filter((x) => !x.err && there(x));
export const man = String.raw`
#Services and logs
wsearch|search the logs in Watchroom from the terminal|wsearch [option]... 'search'|-e START~begin of the time range: -24h, -7d@d, @d, 2026-11-17. Without it, the last 24 hours;-l END~end of the time range, normally now;-o FORMAT~table, csv, raw or json;-n LINES~show at most so many lines|wsearch 'index=vpn action=failure \| stats count by user'~Failed sign-ins of the last 24 hours;wsearch -e -1d@d -l @d 'index=web status=500'~Errors of yesterday
rsyslogd|check the settings of the system log|rsyslogd -N1|-N1~read all settings, report errors, and stop;-v~show the version|rsyslogd -N1~Check before you restart the service
`;
