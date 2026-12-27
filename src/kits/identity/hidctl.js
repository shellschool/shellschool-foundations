// hidctl: the administration of Harbour ID on its server, like the command line tools of real sign-in services. It exists only in this lab.
import { Usage } from '../../core/shell.js'; import { spki, pem } from '../crypto/asn1.js'; import { CURVES, unpoint } from '../crypto/ec.js'; import { hex, rand } from '../crypto/bytes.js'; import { iso } from '../cookies/store.js';
const HELP = `hidctl: administration of Harbour ID

Usage: sudo hidctl COMMAND [name] [value]

  users                 all accounts: role, state, second proof, last sign-in
  names [on|off]        only the names, one on each line, sorted. For scripts
  show NAME             everything about one account
  sessions [NAME]       who is signed in, with which proof, from where
  keys NAME             the passkeys that are stored for this account
  end NAME [ADDRESS]    end the sessions of this account (only those from ADDRESS)
  new-password NAME     the old password does not work any more. The person must set a new one
  off NAME | on NAME    switch an account off or on. "off" also ends its sessions
  apps [NAME]           the applications that may use an account, with their scopes
  drop-app NAME CLIENT  take the access of an application back
  drop-method NAME totp|push|sms|codes|passkeys     remove a second proof
  allow NAME totp|push|sms       switch a second proof on
  role NAME staff|admin          change the role
  add NAME "First Last"           a new account with the role staff. The person makes the password with a link
  lend NAME admin MINUTES "why"   the role admin for a short time. It ends by itself
`;
export function hidctl(c) {
  const S = c.sh.vfs.idp; if (!S) { c.err('hidctl: Harbour ID is not on this computer\n'); return 1; } const [cmd, name, v] = c.args; if (!cmd || /^(-h|--help|help)$/.test(cmd)) { c.out(HELP); return cmd ? 0 : 1; } if (c.who.uid !== 0) { c.err('hidctl: this needs root. Try: sudo hidctl ' + c.args.join(' ') + '\n'); return 1; } if (S.up && !S.up()) { c.err('hidctl: harbour-id.service is not running\n'); return 1; }
  S.tick?.(); const U = S.db.users, L = [...S.sessions.values()].filter((s) => s.stage === 'full'); const M = (u) => [...(u.keys.length ? ['passkey'] : []), ...(u.totp?.on ? ['totp'] : []), ...(u.push ? ['push'] : []), ...(u.sms ? ['sms'] : [])].join(',') || '-'; const table = (R) => { const w = R[0].map((_, i) => Math.max(...R.map((r) => String(r[i]).length))); c.out(R.map((r) => r.map((x, i) => (i === r.length - 1 ? x : String(x).padEnd(w[i]))).join('  ')).join('\n') + '\n'); }; const t = (n) => iso(n * 1000).slice(0, 16).replace('T', ' ');
  if (cmd === 'names') { c.out(Object.keys(U).filter((k) => (name === 'on' ? !U[k].off : name === 'off' ? U[k].off : true)).sort().join('\n') + '\n'); return 0; }
  if (cmd === 'add') { if (!/^[a-z][a-z0-9.-]{1,30}$/.test(name ?? '') || !v) { c.err('hidctl: add needs a name in small letters, and the full name in quotes\n'); return 1; } if (Object.hasOwn(U, name)) { c.err(`hidctl: the account '${name}' exists already\n`); return 1; } U[name] = { pass: null, must: true, name: v, role: 'staff', email: `${name}@harbourline.lab`, sub: hex(rand(4)), keys: [] }; S.api.note('INFO', 'account-added', { ip: '127.0.0.1' }, { user: name, by: 'hidctl' }); c.out(`${name} was added, role staff. ${v} gets a password with "Forgotten your password?".\n`); return 0; }
  if (cmd === 'users') { const last = (k) => { const e = S.db.events.filter((x) => x.user === k && x.event === 'login').at(-1); return e ? iso(e.t).slice(0, 16).replace('T', ' ') : U[k].last ?? '-'; }; table([['NAME', 'PERSON', 'ROLE', 'STATE', 'SECOND PROOF', 'LAST SIGN-IN'], ...Object.entries(U).map(([k, u]) => [k, u.name, u.lent ? `${u.role} until ${iso(u.lent.until).slice(11, 16)}` : u.role, u.off ? 'off' : u.must ? 'new password' : 'on', M(u), last(k)])]); return 0; }
  if (cmd === 'sessions') { const R = L.filter((s) => !name || s.user === name); if (!R.length) { c.out('No sessions.\n'); return 0; } table([['NAME', 'SINCE', 'PROOF', 'ADDRESS', 'PROGRAM'], ...R.map((s) => [s.user, t(s.at), s.amr.join('+'), s.ip, String(s.agent).slice(0, 60)])]); return 0; }
  if (cmd === 'apps') { const R = Object.values(S.db.consents).filter((x) => !name || x.user === name); if (!R.length) { c.out('No applications.\n'); return 0; } table([['NAME', 'CLIENT', 'APPLICATION', 'SINCE', 'SCOPES'], ...R.map((x) => [x.user, x.client, S.db.clients[x.client]?.name ?? '-', t(x.t / 1000), x.L.join(' ')])]); return 0; }
  if (!['show', 'keys', 'end', 'new-password', 'off', 'on', 'drop-method', 'allow', 'role', 'lend', 'drop-app'].includes(cmd)) throw new Usage(`hidctl: unknown command '${cmd}'. Try: hidctl --help\n`, 1); if (!name) { c.err(`hidctl: ${cmd} needs a name\n`); return 1; } if (!Object.hasOwn(U, name)) { c.err(`hidctl: there is no account '${name}'\n`); return 1; } const u = U[name]; const log = (event, more = {}) => S.api.note('INFO', event, { ip: '127.0.0.1' }, { user: name, by: 'hidctl', ...more }); const end = (ip) => { let n = 0; for (const [k, s] of [...S.sessions]) if (s.user === name && (!ip || s.ip === ip)) { S.sessions.delete(k); n++; } return n; };
  switch (cmd) {
    case 'show': table([['name', name], ['person', u.name], ['number', u.sub ?? '-'], ['role', u.role], ['department', u.dept ?? '-'], ['email', u.email], ['phone', u.phone ?? '-'], ['state', u.off ? 'off' : u.must ? 'must set a new password' : 'on'], ['second proof', M(u)], ['recovery codes', u.codes?.length ?? 0], ['sessions', L.filter((s) => s.user === name).length]].map(([a, b]) => [a + ':', b])); return 0;
    case 'keys': if (!u.keys.length) c.out(`${name} has no passkeys.\n`); for (const k of u.keys) c.out(`# ${k.label}, made ${iso(k.t).slice(0, 10)}, id ${k.id}\n${pem('PUBLIC KEY', spki({ type: 'ec', curve: CURVES['P-256'], Q: unpoint(CURVES['P-256'], k.pub) }))}`); return 0;
    case 'end': { const n = end(v); log('sessions-ended', { count: n }); c.out(`${n} session${n === 1 ? '' : 's'} ended.\n`); return 0; }
    case 'new-password': u.must = true; u.pass = null; log('password-cancelled'); c.out(`The password of ${name} does not work any more. ${u.name} gets a new one with "Forgotten your password?".\n`); return 0;
    case 'off': u.off = true; { const n = end(); log('account-off', { sessions: n }); c.out(`${name} is off. ${n} session${n === 1 ? '' : 's'} ended.\n`); } return 0; case 'on': u.off = false; log('account-on'); c.out(`${name} is on.\n`); return 0;
    case 'drop-app': { if (!S.db.consents[`${name} ${v}`]) { c.err(`hidctl: ${name} has no application '${v ?? ''}'\n`); return 1; } S.db.dropApp(name, v); log('consent-removed', { client: v }); c.out(`${v} has no access to ${name} any more. Its tokens are ended.\n`); return 0; }
    case 'drop-method': if (!['totp', 'push', 'sms', 'codes', 'passkeys'].includes(v)) { c.err('hidctl: choose totp, push, sms, codes or passkeys\n'); return 1; } if (v === 'totp') u.totp = null; else if (v === 'codes') u.codes = null; else if (v === 'passkeys') u.keys = []; else u[v] = false; log('method-removed', { method: v }); c.out(`${v} was removed from ${name}.\n`); return 0;
    case 'allow': if (!['push', 'sms', 'totp'].includes(v)) { c.err('hidctl: choose push or sms\n'); return 1; } if (v === 'totp') { c.err('hidctl: the person must connect the app on the page Security\n'); return 1; } u[v] = true; log('method-added', { method: v }); c.out(`${v} is on for ${name}.\n`); return 0;
    case 'lend': { const n = +c.args[3], why = c.args.slice(4).join(' '); if (v !== 'admin') { c.err('hidctl: only the role admin can be lent\n'); return 1; } if (!(n >= 5 && n <= 240)) { c.err('hidctl: lend it for 5 to 240 minutes\n'); return 1; } if (why.length < 5) { c.err('hidctl: write why, in quotes. It goes into the log\n'); return 1; } if (u.role === 'admin') { c.err(`hidctl: ${name} is an admin already\n`); return 1; } u.lent = { was: u.role, until: S.net.now() + n * 6e4 }; u.role = 'admin'; log('role-lent', { role: v, minutes: n, why }); c.out(`${name} is admin until ${iso(u.lent.until).slice(11, 16)}. After that, the role goes back by itself.\n`); return 0; }
    default: if (!['staff', 'admin'].includes(v)) { c.err('hidctl: the roles are staff and admin\n'); return 1; } u.role = v; u.lent = null; log('role-changed', { role: v }); c.out(`${name} has the role ${v}.\n`); return 0;
  }
}
