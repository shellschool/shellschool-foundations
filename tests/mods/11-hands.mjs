// What the mouse does in the browser, as calls to the simulator, and answers that the simulator can give by itself. For 11-protocols.test.mjs. The real clicks are in tests/by-hand/11-protocols.mjs
import { Capture } from '../../src/kits/net/wire.js'; import { fromPcap, text, unhex } from '../../src/kits/net/bytes.js'; import { compile } from '../../src/kits/net/dfilter.js'; import { Remote } from '../../src/kits/net/pr-desk.js';
export const S = (o) => (l) => { for (const [k, v] of Object.entries(o)) l.st.kv[k] = v; }; export const of = (app, cmd, re) => async (l) => { const o = await l.run(cmd, app); await l.stop(app); const m = re.exec(o); return m ? m[1] : `nothing in: ${o.slice(0, 300)}`; };
// a recording, as the Packet Viewer shows it. file(l, path, filter)
export const file = (l, p, f = '') => { const C = new Capture({}); for (const x of fromPcap(Uint8Array.from(l.m.vfs.get(p).data, (c) => c.charCodeAt(0) & 255))) C.add(x); return C.L.filter(compile(f)); };
export const field = (p, f, name, i = 0) => (l) => { const L = file(l, p, f); return L.at(i)?.f.get(name)?.[0] ?? `nothing with ${f}`; };
export const viewer = (l, f = '', at = 'pc1:eth0') => { const [n, i] = at.split(':'), C = new Capture({}); for (const x of l.net.frames(n, i)) C.add({ t: x.t, bytes: x.bytes }); return C.L.filter(compile(f)); };
// the client of the Remote Viewer
export const remote = async (l, proto, host, o = {}) => { const C = { name: 'x', sh: { net: { node: l.m.netme }, note() {} }, wait: (ms) => new Promise((r) => setTimeout(r, ms)), out() {}, err() {} }; const R = new Remote(C, l.m.netme); await R.open(proto, host, { nonla: o.nonla, user: 'learner' }); const kv = l.st.kv; if (R.stage === 'cert') { kv['rv.cert'] = 'accepted'; await R.next(); } if (R.stage === 'screen') kv['rv.signin'] = R.host; if (o.pass !== undefined && ['login', 'screen'].includes(R.stage)) await R.login(o.user ?? '', o.pass); if (R.stage === 'desktop') { kv['rv.host'] = R.host; kv['rv.on.' + R.host] = true; kv['rv.how'] = R.proto + (R.type === 1 ? ' none' : R.cert ? ' tls' : ''); } if (R.stage === 'error') kv['rv.error'] = R.why; return R; };
// everything that one address has said on TCP, in the order of the packets
export const talk = (l, p, src) => file(l, p, `tcp && ip.src == ${src}`).map((x) => text(unhex(x.f.get('tcp.payload')?.[0] ?? ''))).join('');
// types several lines into one program and returns what the last one says
export const type = (L, re) => async (l) => { let o = ''; for (const x of L) o = await l.run(x); await l.stop(); return re.exec(o)?.[1] ?? o; };
// all lines of the tree of one packet
export const lines = (T) => T.flatMap((n) => [n.t, ...lines(n.kids ?? [])]);
const M = '/srv/captures/morning.pcap', G = '/srv/captures/gate.pcap', H4 = '/srv/captures/ssh.pcap';
export const SEE = {
  '01-ftp/data': (l) => file(l, M, 'ftp-data')[0].proto, '01-ftp/proof': async (l) => { await l.run('ftp files01'); const o = await l.run('anonymous'); await l.stop(); return /^(\d+) Login incorrect/m.exec(o)?.[1] ?? o; },
  '02-safe-file-transfer/refused': async (l) => { await l.run('ftp files01'); const o = await l.run('learner'); await l.stop(); return /must use (\w+)/.exec(o)?.[1] ?? o; },
  '03-telnet/secret': (l) => /\r?\n([^\r\n]+)/.exec(talk(l, G, '10.20.4.22').replace(/^[^\r\n]*/, ''))[1], '03-telnet/echo': (l) => { const L = file(l, G, 'telnet.data == "t"'); return L[1].src; }, '03-telnet/option': (l) => lines(file(l, G, 'telnet')[0].tree).find((x) => /^Do /.test(x)), '03-telnet/crane': async (l) => { await l.run('telnet crane01'); const o = await l.run('status'); await l.run('exit'); await l.stop(); return /hours: (\d+)/.exec(o)?.[1] ?? o; },
  '15-secure-choices/again': async (l) => (await l.run('nmap old01')).match(/\/tcp +open/g)?.length ?? 0,
  '14-ntp-syslog/compare': async (l) => { const t = (o) => { const m = /(\d\d):(\d\d):(\d\d)/.exec(o); return +m[1] * 3600 + +m[2] * 60 + +m[3]; }; const a = t(await l.run('date')), b = t(await l.run('date', 'web01')); return Math.floor((a - b) / 60); }, '14-ntp-syslog/wire': (l) => /Level: (\w+)/.exec(lines(file(l, '/srv/captures/syslog.pcap', 'syslog')[0].tree).join('\n'))[1],
  '13-rdp-vnc/cert': async (l) => (await remote(l, 'rdp', 'pier3')).cert?.cn, '13-rdp-vnc/guest': of('pier3', 'wevtutil qe Security /q:"*[System[(EventID=4625)]]" /f:text', /Address:\s+(\S+)/), '13-rdp-vnc/account': of('pier3', 'wevtutil qe Security /q:"*[System[(EventID=4624)]]" /f:text', /T02:18:31[\s\S]*?Account Name:\s+(\S+)/),
  '10-nfs/become': async (l) => { await l.run('sudo useradd -u 1201 test1201', 'yard1'); return of('yard1', 'sudo -u test1201 cat /mnt/ferry-2027.txt', /landing: (\d+)/)(l); }, '10-nfs/wire': (l) => /^UID: (\d+)/m.exec(lines(file(l, '/srv/captures/nfs.pcap', 'nfs').find((x) => /Call.*READ/.test(x.info)).tree).join('\n'))?.[1],
  '10-nfs/root': async (l) => { for (const x of ['sudo umount /mnt', 'sudo mount nas01:/srv/tools /mnt', 'sudo touch /mnt/test.txt']) await l.run(x, 'yard1'); return of('yard1', 'ls -l /mnt', /1 (\w+) .*test\.txt/)(l); }, '10-nfs/nobody': async (l) => { await l.run('sudo touch /mnt/test2.txt', 'yard1'); return of('yard1', 'ls -l /mnt', /1 (\w+) .*test2\.txt/)(l); },
  '09-smb/wire': (l) => /Create Request File: (\S+)/.exec(file(l, '/srv/captures/smb.pcap', 'smb2').map((x) => x.info).join('\n'))[1],
  '08-imap-pop3/folders': async (l) => /\\Sent\) "\/" (\w+)/.exec(await l.run('a2 LIST "" "*"'))?.[1], '08-imap-pop3/proof': type(['nc mail01 143', 'a1 LOGIN learner shellschool'], /a1 NO \[(\w+)\]/),
  '07-spf-dkim-dmarc/refused': of('outside1', "swaks --server mail01 --to paige@harbourline.lab --from bounce@cheap-host.example --header 'From: billing@ship-supplies.example'", /(\d{3}) 5.7.1 rejected by DMARC/),
  '06-smtp/sealed': (l) => file(l, '/srv/captures/mail-tls.pcap', 'smtp && ip.src == 10.20.4.22').at(-1).info.replace('C: ', ''), '06-smtp/proof': of('outside1', 'swaks --server mail01 --from a@outside.example --to anna@watches.example', /(\d{3}) [\d.]+ .*Relay access denied/),
  '04-ssh/kex': (l) => /kex_algorithms[^:]*: ([^,\s]+)/.exec(lines(file(l, H4, 'ssh && ip.src == 10.20.4.22').find((x) => /Key Exchange Init/.test(x.info)).tree).join('\n'))[1], '04-ssh/last': (l) => { const L = file(l, H4, 'ssh').map((x) => x.info); return /([A-Z][\w ]+)$/.exec(L.filter((x) => !/Encrypted packet/.test(x.replace(/New Keys.*/, 'New Keys'))).at(-1).replace(/New Keys.*/, 'New Keys'))[1].trim().slice(-8); },
};
export const NODE = {
  '01-ftp/open': S({ 'pk.file': M, 'pk.filter': 'ftp' }),
  '16-case-file/rep': S({ 'report.ok': true }),
  '13-rdp-vnc/rdp': (l) => remote(l, 'rdp', 'pier3', { user: 'learner', pass: 'shellschool' }), '13-rdp-vnc/board': (l) => remote(l, 'vnc', 'board1:1', { pass: 'pier4' }), '13-rdp-vnc/tunnel': async (l, run) => { await run('ssh -f -N -L 5901:localhost:5901 board1'); await remote(l, 'vnc', 'localhost:5901', { pass: 'pier4' }); },
  '04-ssh/open': S({ 'pk.file': H4, 'pk.filter': 'ssh' }),
  '03-telnet/follow': S({ 'pk.file': G, 'pk.follow': 0 }),
};
