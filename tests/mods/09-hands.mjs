// What the mouse and a second window do in the browser, as calls to the simulator, so that the labs of module 9 can be played in Node. The real clicks are in tests/by-hand/09-tcp-udp.mjs
const S = (o) => (l) => { for (const [k, v] of Object.entries(o)) l.st.kv[k] = v; }; const both = (...F) => async (l) => { for (const f of F) await f(l); }; const run = (c, app) => (l) => l.run(c, app);
// a program that stays connected, like nc in a window
const hold = (n, to, port, o) => (l) => { const h = l.net.node(n); (l.held ??= []).push(h.tcp.connect(l.net.addressOf(to) ?? l.net.hosts().flatMap((x) => [...(x.far ?? [])]).find(([, v]) => v.name === to)?.[0], port, {}, { name: 'nc', ...o })); l.idle(2e5); }; const letgo = (l) => { for (const c of l.held?.splice(0) ?? []) c?.end(); l.idle(2e5); };
const of = (app, cmd, re) => async (l) => { const o = await l.run(cmd, app); const m = re.exec(o); return m ? m[1] : `nothing in: ${o.slice(0, 300)}`; };
// what the Packet Viewer shows for the card of pc1: the first line that fits
import { Capture } from '../../src/kits/net/wire.js'; export const viewer = (l, at = 'pc1:eth0') => { const [n, i] = at.split(':'), C = new Capture({}); for (const f of l.net.frames(n, i)) C.add({ t: f.t, bytes: f.bytes }); return C.L; }; export const see = (l) => (r, at) => { const P = viewer(l, at).findLast((x) => (r instanceof RegExp ? r.test(x.info) : r(x))); if (!P) throw new Error('no packet ' + r); return P; };
export { S, both, run, hold, letgo, of };
export const SEE = {
  '02-sockets/local': of('web01', 'ss -tn', /ESTAB.*10\.20\.4\.20:(\d+)/), '02-sockets/peer': of('web01', 'ss -tn', /ESTAB.* ([\d.]+):\d+$/m), '02-sockets/count': async (l) => String((await l.run('ss -tn', 'web01')).split('ESTAB').length - 1), '02-sockets/wait': of('web01', 'ss -tln', /LISTEN.*:7000 +(\S+)/),
  '03-udp/truth': async (l) => ((await l.run('ss -uln', 'radio1')).includes(':5002') ? 'there is a program' : '5002'),
  '04-handshake/silent': async (l) => { const t = l.net.no; await l.run('nc -zv -w 5 vault1 443'); return String(l.net.frames('pc1', 'eth0').filter((f) => f.no > t && f.dir === 'out' && f.bytes[23] === 6).length); },
  '05-header/size': (l) => String((l.see(/\[SYN\]/).bytes[14 + 20 + 12] >> 4) * 4), '05-header/mss': (l) => /MSS=(\d+)/.exec(l.see(/\[SYN\]/).info)[1], '05-header/first': (l) => String(l.see(/GET/).f.get('tcp.seq')[0]), '05-header/ack': (l) => String(l.see((P) => P.src === '10.20.4.20' && +P.f.get('tcp.len')?.[0]).f.get('tcp.ack')[0]), '05-header/total': (l) => /Ack=(\d+)/.exec(l.see((P) => /FIN/.test(P.info) && P.src === '10.20.4.21').info)[1],
  '02-sockets/program': of('web01', 'sudo ss -tlnp', /:7000 .*\(\("(\w+)"/), '02-sockets/old': of('web01', 'netstat -tn', /:7000 .* (\w+)$/m), '02-sockets/udp': of('web01', 'ss -uln', /^(\w+) .*:123/m),
};
export const NODE = {
  '01-ports/ranges': S({ 'ports.range': 5, 'ports.right': 5 }), '01-ports/train': S({ 'ports.num': 5, 'ports.name': 5 }),
  '02-sockets/open': hold('pc1', 'web01', 7000), '02-sockets/second': hold('pc2', 'web01', 7000), '02-sockets/leave': (l) => { letgo(l); l.st.note('line', 'nc web01 7000', 130); },
  '03-udp/send': S({ 'frame.UDP': true }), '03-udp/compare': S({ 'pk.stats': 'conversations', 'stats.conv': 'tcp' }),
  '04-handshake/syn': S({ 'seg.SYN': true }), '04-handshake/flow': S({ 'pk.stats': 'flow' }), '04-handshake/refused': S({ 'seg.RST': true }), '04-handshake/filter': async (l) => { const C = l.L.checks.find((x) => x.id === 'filter').condition; for (const [f, ok] of [['tcp.flags.syn == 1 && tcp.flags.ack == 0', 1], ['tcp.flags == 0x002', 1], ['tcp.flags == 2', 1], ['tcp.flags.syn && !tcp.flags.ack', 1], ['tcp.flags.ack == 0 && tcp.flags.syn == 1', 1], ['tcp.flags.syn == 1', 0], ['tcp.flags == 0x012', 0], ['tcp', 0]]) { l.st.kv['pk.filter'] = f; if (l.st.test(C) !== !!ok) throw new Error('filter ' + f); } l.st.kv['pk.filter'] = 'tcp.flags.syn == 1 && tcp.flags.ack == 0'; },
  '05-header/raw': S({ 'field.tcp.seq_raw': true }), '05-header/follow': S({ 'pk.follow': 0 }),
};
