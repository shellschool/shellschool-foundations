// The real computers of these labs: what is installed on them. A lab only writes  remotes: {web01: {ip: 10.20.4.20}}  and gets all of this.
const U = 'ubuntu0.24.04'; const PH = (n) => `4.2.3-0${U}.${n}`;
const base = () => ({
  curl: { ver: '8.5.0-2ubuntu10.5', later: { cand: '8.5.0-2ubuntu10.6', from: 'noble-updates' }, d: 'command line tool for transferring data with URL syntax', files: ['/usr/bin/curl'], kb: 227, changes: { '8.5.0-2ubuntu10.6': '* Fix a wrong message when a proxy does not answer.' } },
  tzdata: { ver: '2026a-0ubuntu0.24.04', later: { cand: '2026c-0ubuntu0.24.04', from: 'noble-updates' }, d: 'time zone and daylight-saving time data', kb: 274, changes: { '2026c-0ubuntu0.24.04': '* New upstream version with new clock changes of two countries.' } },
  'linux-image-generic': { ver: '6.8.0-49.49', later: { cand: '6.8.0-50.51', from: 'noble-updates' }, d: 'Generic Linux kernel image', kb: 14320, changes: { '6.8.0-50.51': '* New kernel. It is used after the next restart.' } },
  'openssh-server': { ver: '9.6p1-3ubuntu13.5', unit: 'ssh', d: 'secure shell server', files: ['/usr/sbin/sshd'], kb: 509 }, needrestart: { ver: '3.6-7ubuntu4.3', d: 'check which daemons need to be restarted after library upgrades', files: ['/usr/sbin/needrestart'], kb: 62 }, 'unattended-upgrades': { ver: '2.9.1+nmu4ubuntu1', d: 'automatic installation of security upgrades', files: ['/usr/bin/unattended-upgrade'], kb: 52 },
});
const portal = () => ({ ...base(),
  pierhead: { ver: PH(2), old: [PH(1)], dates: { [PH(1)]: '2026-07-06', [PH(2)]: '2026-08-20', [PH(3)]: '2026-11-04' }, later: { cand: PH(3), from: 'noble-security' }, unit: 'pierhead', breaks: PH(3), d: 'customer portal for ports and shipping companies', files: ['/usr/bin/pierhead'], deps: ['liblogrib2'], kb: 4120, changes: { [PH(1)]: '* First version for noble.', [PH(2)]: '* SECURITY UPDATE: script in the search box\n  - debian/patches/clean-search-words.patch: taken from upstream 4.2.5.\n  - LAB-2026-0390', [PH(3)]: '* SECURITY UPDATE: visitors can read files outside the web folder\n  - debian/patches/check-file-names.patch: taken from upstream 4.2.7.\n  - LAB-2026-0417\n* NOTE: downloads now need the setting "download_root" in\n  /etc/pierhead/portal.conf: the folder with the files, normally\n  /srv/portal/files. Without it they answer with error 500.' } },
  liblogrib2: { ver: '2.16.0-1', old: ['2.15.2-1'], dates: { '2.15.2-1': '2025-09-15', '2.16.0-1': '2025-12-03', [`2.17.1-0${U}.1`]: '2026-10-28' }, later: { cand: `2.17.1-0${U}.1`, from: 'noble-security' }, uses: ['pierhead'], d: 'library that writes log files', files: ['/usr/lib/x86_64-linux-gnu/liblogrib.so.2'], kb: 310, changes: { '2.16.0-1': '* New upstream version. Long lines are cut (LAB-2025-2210).', [`2.17.1-0${U}.1`]: '* SECURITY UPDATE: a logged text can run a program\n  - new upstream version 2.17.1\n  - LAB-2026-0533' } },
});
const PRICES = 'Harbourline price list 2026\n20 ft container, one week: 310\n40 ft container, one week: 540\n';
const CONF = '# Settings of the customer portal. After a change: sudo systemctl restart pierhead\nname = Harbourline customer portal\nport = 80\nlog = /var/log/pierhead/portal.log\ndownloads = on\n';
// the night of the last lab. hdr = length of the longest header in letters
const NIGHT = `2026-11-20T21:58:12Z portal 203.0.113.41 "GET /login" hdr=640 status=200
2026-11-20T21:58:31Z auth   203.0.113.41 sign-in ok user=martin mfa=ok
2026-11-20T22:41:07Z portal 198.51.100.31 "GET /login" hdr=702 status=200
2026-11-20T22:41:29Z auth   198.51.100.31 sign-in ok user=mary mfa=ok
2026-11-20T23:02:44Z auth   203.0.113.142 sign-in failed user=admin
2026-11-20T23:02:47Z auth   203.0.113.142 sign-in failed user=admin
2026-11-20T23:02:51Z auth   203.0.113.142 sign-in failed user=root
2026-11-21T00:14:20Z auth   203.0.113.41 session closed user=martin
2026-11-21T02:57:03Z portal 203.0.113.77 "GET /" hdr=388 status=200
2026-11-21T03:11:52Z portal 198.51.100.201 "GET /login" hdr=512 status=200
2026-11-21T03:12:08Z portal 198.51.100.201 "GET /login" hdr=9216 status=500
2026-11-21T03:12:08Z system worker 2 crashed, restarted
2026-11-21T03:12:41Z portal 198.51.100.201 "GET /login" hdr=9216 status=200
2026-11-21T03:12:41Z auth   198.51.100.201 session opened user=system without sign-in
2026-11-21T03:14:19Z admin  user support2 created, role=admin, by=system
2026-11-21T03:15:02Z auth   198.51.100.201 sign-in ok user=support2 mfa=none
2026-11-21T03:16:37Z admin  configuration exported by=support2 bytes=48210
2026-11-21T03:17:20Z auth   198.51.100.201 session closed user=support2
2026-11-21T06:40:15Z portal 198.51.100.31 "GET /login" hdr=702 status=200
2026-11-21T06:40:33Z auth   198.51.100.31 sign-in ok user=mary mfa=ok
2026-11-21T07:21:09Z portal 203.0.113.18 "GET /login" hdr=655 status=200
`;
const gate = () => ({ ...base(), 'moorline-gateway': { ver: '9.1.6-1', old: ['9.1.4-1'], dates: { '9.1.4-1': '2026-09-14', '9.1.6-1': '2026-11-14', '9.1.7-1': '2026-11-22' }, unit: 'moorline', d: 'VPN gateway with web portal', files: ['/usr/sbin/moorline'], kb: 18400, changes: { '9.1.4-1': '* Small corrections.', '9.1.6-1': '* SECURITY UPDATE: commands without an account (LAB-2026-0480)', '9.1.7-1': '* SECURITY UPDATE: memory error in the web portal (LAB-2026-1190)\n  - headers longer than 4096 letters are refused' } } });
export const HOSTS = {
  vpn01: { pkgs: gate, unit: ['moorline', 'Moorline Gateway', 443, { '/etc/moorline/gateway.conf': '# Moorline Gateway. After a change: sudo systemctl restart moorline\nname = vpn01\nvpn_port = 1194\nweb_portal = on\n', '/etc/moorline/users.conf': '# name:role:state:created     A restart ends all sessions and reads this list again.\nowen:admin:active:2024-03-02\nmartin:user:active:2024-03-02\nmary:user:active:2024-03-11\npaige:user:active:2024-05-27\nsupport2:admin:active:2026-11-21\n', '/var/log/moorline/portal.log': NIGHT }, '/usr/sbin/moorline'] },
  web01: { pkgs: portal, unit: ['pierhead', 'Pierhead customer portal', 80, { '/etc/pierhead/portal.conf': CONF, '/srv/portal/files/price-list.txt': PRICES, '/srv/portal/VERSION': 'Pierhead 4.2.3\n' }] }, stage01: { pkgs: portal, unit: ['pierhead', 'Pierhead customer portal (copy for tests)', 80, { '/etc/pierhead/portal.conf': CONF.replace('customer portal\n', 'customer portal, TEST\n'), '/srv/portal/files/price-list.txt': PRICES, '/srv/portal/VERSION': 'Pierhead 4.2.3\n' }] },
  db01: { pkgs: base, unit: ['postgresql', 'PostgreSQL database server', 5432, { '/etc/postgresql/16/main/postgresql.conf': "listen_addresses = '*'\nport = 5432\nmax_connections = 100\n" }, '/usr/lib/postgresql/16/bin/postgres'] },
  fin01: { pkgs: base, unit: ['tallybook', 'Tallybook invoices', 80, { '/opt/tallybook/VERSION': '7.4.0\n', '/opt/tallybook/lib/logrib-2.14.1.jar': '\x50\x4b\x03\x04simulated', '/opt/tallybook/lib/ledger-core-7.4.0.jar': '\x50\x4b\x03\x04simulated', '/opt/tallybook/logrib.properties': 'level=info\nfile=/var/log/tallybook/app.log\nobjects=on\n' }] },
};
export function furnish(R, name) { // puts packages, a service and its files on a computer that exists already
  const H = HOSTS[name], Y = R.sys ?? R.vfs?.sys, V = R.vfs; if (!H || !Y) return; const now = Y.now(), at = now - 60 * 864e5; if (!Y.pkgs) Y.pkgs = Object.fromEntries(Object.entries(H.pkgs()).sort(([a], [b]) => (a < b ? -1 : 1)).map(([p, x]) => [p, { st: 'ii', d: p, ...x }])); const src = V.tryGet('/etc/apt/sources.list'); if (src && !/-security/.test(src.data)) src.data += 'deb http://security.ubuntu.test/ubuntu noble-security main universe\n'; for (const [p, x] of Object.entries(Y.pkgs)) for (const f of x.files ?? []) if (!V.tryGet(f)) V.put(f, { data: '\x7fELF' + p, bin: true, mode: 0o755, mtime: at }); const [u, desc, port, files, exe] = H.unit; const n = u + '.service';
  for (const [f, t] of Object.entries(files)) if (!V.tryGet(f)) V.put(f, { data: t, bin: /\x03/.test(t) || undefined, mtime: at }); const ex = exe ?? (u === 'tallybook' ? '/opt/tallybook/bin/tallybook' : '/usr/bin/' + u); if (!V.tryGet(ex)) V.put(ex, { data: '\x7fELF' + u, bin: true, mode: 0o755, mtime: at }); if (Y.file(n)) return; V.put('/usr/lib/systemd/system/' + n, { data: `[Unit]\nDescription=${desc}\nAfter=network.target\n\n[Service]\nExecStart=${ex}\nRestart=on-failure\n\n[Install]\nWantedBy=multi-user.target\n`, mtime: at }); V.put(`/etc/systemd/system/multi-user.target.wants/${n}`, { type: 'l', target: '/usr/lib/systemd/system/' + n, mtime: at }); for (const l of R.net?.listen ?? []) if (l.port === 80 && l.unit === 'nginx.service') { const k = Y.journal.length; Y.stop('nginx.service', { quiet: true }); Y.journal.length = k; const w = '/etc/systemd/system/multi-user.target.wants/nginx.service'; if (V.tryGet(w, { follow: false })) V.remove(w, null); break; } Y.reload(); Y.meta[n] = { ports: [{ port }], id: u, hello: [`${desc} is ready on port ${port}`] };
  const p = Y.procs?.spawn?.({ user: 'root', cmd: ex, name: u, stat: 'Ssl', rss: 88000, mem: 2.2, vsz: 412000 }) ?? null; const pid = p?.pid ?? p ?? 2210; Y.state[n] = { active: 'active', sub: 'running', pid, name: u, since: Y.boot + 6000, n: 0, cmd: ex }; if (p && typeof p === 'object') p.unit = n; Y.listen(n, true);
}
