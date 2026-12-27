// More recordings, for labs 13 to 17. The helpers for a day at Harbourline are in scenes.js. All of it is made up: names, files, addresses, and nothing in it can be run.
import { SCENES as FIRST, world, daily, visit, page, ssh, html, hx, end, dhcpAck, WEB, smtp } from './scenes.js'; import { cat, utf, FL } from '../net/bytes.js'; import { zip } from './files.js'; import { Trace } from './trace.js'; import { Air } from './wlan.js'; const ma6 = (b, o) => Array.from(b.subarray(o, o + 6), (x) => x.toString(16).padStart(2, '0')).join(':'); import { mk, pack, NT, CMD } from '../net/pr-smbwire.js'; void page; void html; void hx; void dhcpAck; void WEB; void FL;
// SMB: one connection. tries: [[user, ok]], then for each share: [path, [[ 'list' | 'read' | 'write' | 'denied', name, content ]]]
export function smb(T, t, a, b, { dom = 'HARBOURLINE', tries, shares = [], think = 4 }) {
  const c = T.tcp(a, b, 445, { t }); let mid = 0, id = 20 + T.int(200); const sid = 0x4000 + T.int(60000), host = T.h(a).name.toUpperCase(); const srv = T.h(b).name.toUpperCase();
  const rq = (cmd, body, x = {}) => { mid++; c.say('c', pack({ cmd, mid, body, sid: x.sid ?? sid, tid: x.tid ?? 0 }), x.wait ?? think); }, an = (cmd, body, x = {}) => c.say('s', pack({ cmd, mid, resp: 1, body, st: x.st ?? 0, sid: x.sid ?? sid, tid: x.tid ?? 0 }), x.ms ?? 0.6);
  rq(CMD.neg, mk.negQ([0x202, 0x210, 0x300, 0x302]), { sid: 0 }); an(CMD.neg, mk.negA(0x302), { sid: 0 });
  for (const [user, ok] of tries) { rq(CMD.sess, mk.sess1(), { sid: 0 }); an(CMD.sess, mk.sessC(T.bytes(8), dom), { st: NT.MORE }); rq(CMD.sess, mk.sess3(dom, user, host, T.bytes(24))); an(CMD.sess, ok ? mk.sessA(0) : mk.err(), { st: ok ? 0 : NT.LOGON, ms: ok ? 3 : 1500 }); if (!ok) c.wait(700); }
  let tid = 0; for (const [path, L] of shares) { tid++; const o = { tid }; rq(CMD.tcon, mk.tconQ(`\\\\${srv}\\${path}`)); if (L === 'denied') { an(CMD.tcon, mk.err(), { st: NT.DENIED }); continue; } an(CMD.tcon, mk.tconA(1), o);
    for (const [what, name, body] of L) { id++; if (what === 'list') { rq(CMD.create, mk.createQ(name, 1, 1, 0x100081), o); an(CMD.create, mk.createA(id, true, 0), o); rq(CMD.find, mk.findQ(id, '*'), o); an(CMD.find, mk.findA(body.map(([n, size, m]) => ({ name: n, size, m: Date.parse(m), dir: size < 0 }))), o); rq(CMD.close, mk.closeQ(id), o); an(CMD.close, mk.closeA(), o); continue; }
      if (what === 'denied') { rq(CMD.create, mk.createQ(name, 1, 64, 0x120089), o); an(CMD.create, mk.err(), { ...o, st: NT.DENIED }); continue; }
      const B = typeof body === 'string' ? utf(body) : body; const w = what === 'write'; rq(CMD.create, mk.createQ(name, w ? 5 : 1, 64, w ? 0x120196 : 0x120089), { ...o, wait: 20 }); an(CMD.create, mk.createA(id, false, w ? 0 : B.length), o); if (w) { rq(CMD.write, mk.writeQ(id, 0, B), o); an(CMD.write, mk.writeA(B.length), o); } else { rq(CMD.read, mk.readQ(id, B.length), o); an(CMD.read, mk.readA(B), { ...o, ms: 3 }); } rq(CMD.close, mk.closeQ(id), o); an(CMD.close, mk.closeA(), o); } rq(CMD.tdis, mk.four(), o); an(CMD.tdis, mk.four(), o); }
  c.fin('c'); return c;
}
const beat = (T, who, from, to, big = -1) => { let i = 0; for (let t = from; t < to; i++) { T.tls(who, 'odd2', { t, sni: 'cdn.tidewater-metrics.example', client: 'agent', cert: ['self'], talk: i === big ? [['c', 212], ['s', 9400, 60], ['c', 96, 300]] : [['c', 212], ['s', 96, 30]] }); t += 300 + (T.rnd() - 0.5) * 56; } };
export const SCENES = { ...FIRST,
  // Friday, 11 December, 01:00 to 02:00 at night: from Tyler's computer to Mary's, from there to the file server, and out. Lab 13
  theft: (o) => {
    const T = world({ at: '2026-12-11T01:00:00Z', ...o }); T.host('odd2', '198.51.100.177', { via: 'r1', rtt: 38, ttl: 47 }); T.host('drop', '203.0.113.142', { via: 'r1', rtt: 52, ttl: 44 }); T.host('vault', '198.51.100.210', { via: 'r1', rtt: 22 });
    for (let k = 31; k < 3590; k += 60) { const c = T.tcp('cam1', 'web01', 8090, { t: k + T.rnd() * 0.02 }); c.say('c', T.bytes(180)); c.say('s', T.bytes(40), 2); c.fin('c'); } visit(T, 411, 'martin', 'updates'); visit(T, 1702, 'lily', 'updates'); visit(T, 2790, 'mary', 'updates');
    // every night: the backup
    T.dns(299, 'files01', 'dns1', 'vault.ropewalk-backup.example', { an: '198.51.100.210', ms: 24 }); ssh(T, 300, 'files01', 'vault', { size: 900, up: 0, think: 1, then: (c) => { for (let k = 0; k < 74; k++) c.say('c', T.bytes(1460 * T.int(6, 12)), 700 + T.int(900)); } });
    beat(T, 'tyler', 94, 3590, 2); const day = '2026-12-04T10:00:00Z';
    // 01:13 what may tyler read?
    smb(T, 792, 'tyler', 'files01', { tries: [['tyler', true]], shares: [['management', 'denied'], ['projects', [['list', '', [['quay-plan', -1, day], ['notes.txt', 910, day]]], ['read', 'notes.txt', 'Quay North: the drawings are with Mary, in the share management.\nPlease do not copy them anywhere else.\n']]]] });
    // 01:15 the account of the administrator, guessed at several computers
    for (const [t, h] of [[921, 'owen'], [934, 'martin'], [947, 'lily']]) smb(T, t, 'tyler', h, { tries: [['jason', false], ['jason', false]] }); smb(T, 963, 'tyler', 'mary', { tries: [['jason', false], ['jason', true]], shares: [['ADMIN$', [['write', 'Temp\\winhlp.exe', utf('This is not a program. It stands for one in a lesson of Shell School.\n' + 'x'.repeat(5800))]]]] });
    beat(T, 'mary', 1451, 3590);
    // 01:31 Mary's computer reads the drawings, with her account
    const D = [['quay-north-1.dwg', 41200], ['quay-north-2.dwg', 38700], ['quay-north-3.dwg', 45900], ['soil-report.pdf', 29800], ['offer-2027.xlsx', 18400]]; smb(T, 1871, 'mary', 'files01', { tries: [['mary', true]], shares: [['management', [['list', '', [...D.map(([n, s]) => [n, s, day]), ['holiday-list.xlsx', 9100, day]]], ...D.map(([n, s]) => ['read', n, T.bytes(s)])]]] });
    // 01:44 and out
    T.dns(2656, 'mary', 'dns1', 'up.sandbar-share.example', { an: '203.0.113.142', ms: 39 }); T.tls('mary', 'drop', { t: 2656.1, sni: 'up.sandbar-share.example', client: 'curl', cert: ['weather', 'ca'], talk: [['c', 410], ['s', 120, 40], ...Array.from({ length: 12 }, () => ['c', 14800, 180]), ['s', 210, 90]] });
    return end(T);
  },
  // The week from Monday, 14 to Friday, 18 December, 10:00 to 10:20 each day. day: 0 to 4. Lab 14
  week: ({ day = 0, ...o }) => {
    const T = world({ at: `2026-12-${14 + day}T10:00:00Z`, ...o, seed: 140 + day }); T.host('paste', '203.0.113.55', { via: 'r1', rtt: 33 }); daily(T, 6, 1190, { rate: [2.4, 1.6, 2.1, 1.9, 1.2][day] }); const nx = (t, who, name) => T.dns(t, who, 'dns1', name, { rcode: 3, ms: 0.5 });
    for (let t = 19 + day * 3; t < 1190; t += 90) nx(t, 'printer', 'scan.old-office.harbourline.lab'); for (let k = 0; k < 3 + day % 2; k++) nx(100 + T.int(1000), T.pick(['mary', 'martin', 'owen']), 'wpad.harbourline.lab'); if (day === 1) nx(733, 'lily', 'www.quayweahter.example');
    if (day === 2) for (const [t, p] of [[214, '/tides'], [231, '/berths'], [905, '/news']]) page(T, t, 'lily', p, { agent: 'Tidebrowser/9.0 (X11; Linux i686)', body: html(T, p, 1500) });
    if (day === 3) { T.dns(437, 'owen', 'dns1', 'quick-paste.example', { an: '203.0.113.55', ms: 28 }); T.tls('owen', 'paste', { t: 437.1, sni: 'quick-paste.example', cert: ['news', 'ca'], talk: [['c', 640], ['s', 300, 40], ...Array.from({ length: 16 }, () => ['c', 14600, 260]), ['s', 180, 60]] }); }
    if (day === 1 || day === 4) for (let t = 60; t < 1180; t += 240) { const b = `{"pier":7,"ship":"${['Curlew', 'Tern', 'Osprey'][t % 3]}","depth":7.4}\n`; const c = T.tcp('cam1', 'web01', 8099, { t: t + T.rnd() }); c.say('c', 'GET /board?pier=7 HTTP/1.1\r\nHost: web01.harbourline.lab:8099\r\nUser-Agent: PierDisplay/1.3\r\nAccept: */*\r\n\r\n'); c.say('s', `HTTP/1.1 200 OK\r\nServer: board/0.4\r\nContent-Type: application/json\r\nContent-Length: ${b.length}\r\n\r\n${b}`, 6); c.fin('c'); }
    if (day === 4) page(T, 688, 'mary', '/berths?month=12', { body: html(T, '/berths', 5200), think: 6240 }); return end(T);
  },
  // Saturday, 19 December, 08:00 to 14:00: six hours, seen through connection logs. Lab 15
  weekend: (o) => {
    const T = world({ at: '2026-12-19T08:00:00Z', ...o }); T.host('gone', '10.20.4.9'); T.host('forms', '192.0.2.201', { via: 'r1', rtt: 44 }); T.host('far', '198.51.100.23', { via: 'r1', rtt: 61, ttl: 45 }); T.host('vault', '198.51.100.210', { via: 'r1', rtt: 22 }); const E = 21590; daily(T, 30, E, { rate: 0.45, who: ['martin', 'lily', 'owen'] });
    for (let k = 31; k < E; k += 300) { const c = T.tcp('cam1', 'web01', 8090, { t: k + T.rnd() * 0.02 }); c.say('c', T.bytes(180)); c.say('s', T.bytes(40), 2); c.fin('c'); } for (let k = 210; k < E; k += 1800) T.tcp('printer', 'mail01', 25, { t: k, open: false }).refused(); for (let k = 411; k < E; k += 1350) { const c = T.tcp('desk', 'gone', 9000, { t: k, open: false }); c.silent(2); }
    // 09:12 to 13:20: SSH on a port that looks like the web, with very little inside
    ssh(T, 4351, 'owen', 'far', { port: 8443, size: 900, up: 60, then: (c) => { while (c.sec < 19200) { c.say('c', T.bytes(76), 58000 + T.int(4000)); c.say('s', T.bytes(76), 3); } } });
    // 10:17 a form that is not a PDF
    const z = zip([['form.txt', 'Please fill in this form and send it back.\n'], ['read-me-first.txt', 'This is only an example for a lesson. It does nothing.\n']]); T.dns(8229, 'martin', 'dns1', 'free-forms.example', { an: '192.0.2.201', ms: 31 }); page(T, 8229.1, 'martin', '/invoice-1188.pdf', { to: 'forms', host: 'free-forms.example', body: z, type: 'application/pdf' });
    for (const [t, n] of [[8290, 'a1.free-forms.example'], [8890, 'a2.free-forms.example'], [9490, 'a3.free-forms.example']]) T.dns(t, 'martin', 'dns1', n, { rcode: 3, ms: 28 });
    // 12:00 the weekly copy
    T.dns(14399, 'files01', 'dns1', 'vault.ropewalk-backup.example', { an: '198.51.100.210', ms: 24 }); ssh(T, 14400, 'files01', 'vault', { size: 900, up: 0, think: 1, then: (c) => { for (let k = 0; k < 40; k++) c.say('c', T.bytes(1460 * T.int(6, 12)), 700 + T.int(900)); } });
    for (const t of [2100, 9100, 16100]) T.tls('printer', 'web01', { t, client: 'old', ver: 10, cert: ['intranet', 'ca'], talk: [['c', 160], ['s', 800, 5]] });
    return end(T);
  },
  // Tuesday, 22 December, 12:00: forty seconds of air in the canteen, channel 6, with a card in monitor mode. Lab 16
  air: (o) => {
    const T = new Trace({ at: '2026-12-22T12:00:00Z', seed: 16, ...o }); const A = new Air(T); A.ch = 6; const S = 40; const staff = { ssid: 'Harbourline-Staff', bssid: 'f0:9f:c2:10:04:06', sec: 'wpa2', dbm: -48 }, guest = { ssid: 'Harbourline-Guest', bssid: 'f2:9f:c2:10:04:06', sec: 'open', dbm: -49 }, cafe = { ssid: 'Cafe-Anchor', bssid: '74:83:c2:5b:20:11', sec: 'wpa3', dbm: -77 }, quiet = { ssid: 'Cranes-2', bssid: 'b0:39:56:81:0c:44', sec: 'wpa2', hidden: true, dbm: -69 }, twin = { ssid: 'Harbourline-Staff', bssid: '00:c0:ca:9b:12:7e', sec: 'open', dbm: -39 };
    const NETS = [[staff, 0.011], [guest, 0.036], [cafe, 0.052], [quiet, 0.071], [twin, 14.09]]; for (const [n, t0] of NETS) for (let t = t0; t < S; t += 0.1024) if (n.dbm > -75 || T.rnd() < 0.6) A.beacon(t, n);
    const lily = 'a4:83:e7:45:37:2c', owen = '3c:52:82:93:45:2e', guestP = 'da:a1:19:6e:02:5f', old = '00:21:6a:3c:90:17';
    for (const t of [1.2, 9.4, 17.7, 30.3]) { A.probe(t, old, '', -66); A.probe(t + 0.021, old, 'Hotel-Lighthouse-Oban', -66); A.probe(t + 0.042, old, 'Leith Airport Free', -66); A.probed(t + 0.003, staff, old); A.probed(t + 0.005, guest, old); }
    A.join(4.6, staff, lily); A.join(6.9, guest, guestP, -61); for (let t = 5; t < 24.4; t += 0.12 + T.rnd() * 0.35) A.data(t, staff, lily, T.rnd() < 0.45, 60 + T.int(1300)); for (let t = 2; t < S; t += 0.3 + T.rnd() * 0.5) A.data(t, staff, owen, T.rnd() < 0.45, 60 + T.int(900), -56);
    // the guest network is open: whatever is not encrypted by itself can be read by everybody
    { const G = new Trace({ at: T.t0 / 1000, seed: 3 }); G.t0 = T.t0; G.host('phone', '10.30.0.57', { mac: guestP }); G.host('gate', '10.30.0.1', { mac: '00:1b:21:30:00:01' }); G.host('menu', '192.0.2.66', { via: 'gate', rtt: 21 }); const e = G.dns(8.1, 'phone', 'gate', 'menu.galley-canteen.example', { an: '192.0.2.66', ms: 23 }); G.http('phone', 'menu', { t: e + 0.004, host: 'menu.galley-canteen.example', path: '/today?table=12', agent: 'PhoneBrowser/7', res: { type: 'text/plain', body: 'Tuesday: fish soup 4.20, vegetable pie 5.10\n' } }); for (const f of G.done()) { const up = ma6(f.bytes, 6) === guestP; const L = f.bytes.length > 60 ? f.bytes.length : 14 + ((f.bytes[16] << 8) | f.bytes[17]); A.data((f.t - T.t0) / 1e6, guest, guestP, up, cat([0xaa, 0xaa, 3, 0, 0, 0, 8, 0], f.bytes.subarray(14, L)), -61); } }
    // somebody throws Lily off the network, in the name of the access point
    for (let k = 0; k < 64; k++) { const down = k % 2 === 0; A.deauth(24.4 + k * 0.043, down ? staff.bssid : lily, down ? lily : staff.bssid, staff.bssid, 7, -71); } A.probe(27.4, lily, 'Harbourline-Staff', -58); A.probed(27.403, staff, lily); A.join(27.9, staff, lily); for (let t = 28.4; t < S; t += 0.15 + T.rnd() * 0.4) A.data(t, staff, lily, T.rnd() < 0.45, 60 + T.int(1300));
    const L = T.done().filter((x) => x.t < T.t0 + S * 1e6); return { L, keylog: [], link: 127 };
  },
  // Thursday, 14 January 2027, 08:30 to 10:00: a letter with a link, a password, a mailbox, and a bill that was paid to the wrong people. Lab 17
  letter: (o) => {
    const T = world({ at: '2027-01-14T08:30:00Z', ...o }); T.host('relay', '192.0.2.180', { via: 'r1', rtt: 27 }); T.host('phish', '198.51.100.66', { via: 'r1', rtt: 48, ttl: 46 }); T.host('thief', '203.0.113.90', { via: 'r1', rtt: 55, ttl: 109 }); T.host('mx', '198.51.100.150', { via: 'r1', rtt: 19 }); T.host('knock', '192.0.2.201', { via: 'r1', rtt: 88, ttl: 238 });
    daily(T, 12, 5380, { rate: 0.9 }); for (let k = 31; k < 5390; k += 300) { const c = T.tcp('cam1', 'web01', 8090, { t: k + T.rnd() * 0.02 }); c.say('c', T.bytes(180)); c.say('s', T.bytes(40), 2); c.fin('c'); }
    let t = 322; for (const p of [22, 23, 80, 110, 143, 445, 3389, 8080, 8443, 5900]) { T.tcp('knock', 'mail01', p, { t, open: false }).silent(1); t += 0.4; }
    const M = (from, to, sub, date, body, more = '') => `${more}From: ${from}\nTo: ${to}\nSubject: ${sub}\nDate: ${date}\nMIME-Version: 1.0\nContent-Type: text/plain; charset=us-ascii\n\n${body}`;
    // 08:41 the letter
    smtp(T, 671, 'relay', 'mail01', { name: 'relay7.postbox-hub.example', queued: '7A20B1903C', from: 'support@harbourline-mail.example', to: ['mary', 'lily', 'martin', 'paige'].map((x) => x + '@harbourline.lab'), mail: M('IT Support <support@harbourline-mail.example>', 'staff@harbourline.lab', 'Your mailbox is almost full', 'Thu, 14 Jan 2027 08:41:09 +0000', 'Dear colleague,\n\nyour mailbox has reached 98 percent of its size. New mail will be refused from 12:00 today.\n\nPlease sign in and confirm your mailbox:\nhttp://harbourline-mail.example/signin\n\nIT Support') });
    // 08:52 and 08:58 two people look, one of them signs in
    const look = (t, who) => { const e = T.dns(t, who, 'dns1', 'harbourline-mail.example', { an: '198.51.100.66', ms: 47 }); page(T, e + 0.003, who, '/signin', { to: 'phish', host: 'harbourline-mail.example', body: '<!doctype html>\n<title>Harbourline mail</title>\n<h1>Sign in</h1>\n<form method="post" action="/signin"><input name="user"><input name="password" type="password"><button>Confirm</button></form>\n' }); }; look(1331, 'mary'); look(1694, 'lily');
    page(T, 1372, 'mary', '/signin', { to: 'phish', host: 'harbourline-mail.example', method: 'POST', headers: ['Content-Type: application/x-www-form-urlencoded'], post: 'user=mary&password=Oyster-Catcher-1984', status: '302 Found', more: ['Location: https://mail.harbourline.example/'], body: '' });
    // 09:04 somebody outside with her password: the mailbox over TLS
    T.tcp('thief', 'mail01', 22, { t: 2049, open: false }).silent(1); const web = (t, talk) => T.tls('thief', 'mail01', { t, sni: 'mail.harbourline.example', client: 'curl', cert: ['intranet', 'ca'], talk }); web(2101, [['c', 380], ['s', 5200, 90]]); web(2224, [['c', 290], ...Array.from({ length: 14 }, () => ['s', 15200, 130])]); web(2590, [['c', 2650], ['s', 310, 80]]);
    // 09:14 the bill. 09:27 an honest letter to the same customer
    const out = (t, who, ip4, sub, date, body, id) => smtp(T, t, 'mail01', 'mx', { name: 'mail01.harbourline.lab', srv: 'mx.cranmore-timber.example', queued: id, from: who[1], to: 'accounts@cranmore-timber.example', mail: M(`${who[0]} <${who[1]}>`, 'accounts@cranmore-timber.example', sub, date, body, `X-Originating-IP: [${ip4}]\n`) });
    out(2653, ['Mary Oakley', 'mary@harbourline.lab'], '203.0.113.90', 'Invoice 2031: new bank details', 'Thu, 14 Jan 2027 09:14:12 +0000', 'Dear Sir or Madam,\n\nour bank details have changed. Please pay invoice 2031 (18,400) today to the new account:\n\nEastmere Savings, account 5520-1187-03\n\nMary Oakley', '91D7E0042B'); out(3427, ['Martin Olson', 'martin@harbourline.lab'], '10.20.4.43', 'Loading on Monday', 'Thu, 14 Jan 2027 09:27:06 +0000', 'Hello,\n\nthe Curlew loads on Monday at 07:30, berth 3.\n\nMartin Olson', '4C11F20A97');
    visit(T, 2950, 'paige', 'updates', { talk: [['c', 420], ...Array.from({ length: 26 }, () => ['s', 15200, 40])] }); return end(T);
  },
};
