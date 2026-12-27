// The protocols of module 11, put together: servers (RUN), commands, manuals, conditions, windows. index.js adds them to the kit
import { build, join, sync } from './machines.js'; import { commands as base, wrap, K } from './commands.js'; import { expand, wire } from './pr-units.js';
import * as ftp from './pr-ftp.js'; import { curlFtp } from './pr-ftp.js'; import * as smb from './pr-smb.js'; import * as ssh from './pr-ssh.js'; import * as tel from './pr-telnet.js'; import * as mail from './pr-mail.js'; import * as tls from './pr-tls.js'; import * as snmp from './pr-snmp.js'; import * as ldap from './pr-ldap.js'; import * as nfs from './pr-nfs.js'; import * as time from './pr-time.js'; import * as desk from './pr-desk.js'; import { remote } from './ui-remote.js'; import { winMore, winOld } from './consoles.js';
const { user: netUser, localgroup: netGroup, ...plain } = desk.win; void netUser; void netGroup;
winMore({ ...plain, help: (c, n, a) => { winOld.help(c, n, a); c.out([['DIR', 'Lists a folder, also on a share.'], ['TYPE', 'Shows a text file of a share.'], ['FIND, FINDSTR', 'Picks lines out of a text, behind a |.'], ['NET', 'VIEW, USE and LOCALGROUP: shares, drive letters, groups.'], ['REG', 'QUERY and ADD: reads and changes the registry.'], ['QUSER', 'Shows who is logged in.'], ['WEVTUTIL', 'Reads the event logs.']].map(([k, t]) => `${k.padEnd(14)}${t}\n`).join('')); }, netsh: (c, n, a) => desk.win.netsh(c, n, a, winOld.netsh), net: (c, n, a) => (/^localgroup$/i.test(a[0] ?? '') ? desk.win.localgroup(c, n, a) : /^users?$/i.test(a[0] ?? '') ? desk.win.user(c, n, a) : smb.winNet(c, n, a)), type: smb.winType, dir: (c, n, a) => smb.winDir(c, n, a, winOld.dir) });
import man from './pr-man.js'; import { atoms } from './pr-atoms.js';
import { opts } from '../../core/shell.js'; import { EXTRA } from './wire.js'; import { learn } from './dfilter.js'; import { payload, datagram, PROTOS2, FIELDS2 } from './pr-wire.js';
EXTRA.tcp = payload; EXTRA.udp = datagram; learn(PROTOS2, FIELDS2);
const all = (m) => { const net = m.netsim; for (const n of net.hosts()) if (n.machine) wire(net, n, n.machine()); sync(net); return m; };
export const machine = (d) => all(build(expand(d))); export const setup = (m, d) => { join(m, expand(d)); all(m); };
const curl0 = K.curl; const URL1 = /^(ftps?):\/\/(([^:@/]*)(?::([^@/]*))?@)?([^:/]+)(?::(\d+))?(\/.*)?$/;
async function curl(c, h) {
  const u = c.args.find((x) => /^(ftps?|sftp|scp|imaps?|pop3s?|smtps?|ldaps?|telnet):\/\//.test(x)); if (!u) return curl0(c, h);
  const [o, r] = opts(c, 'o:OsSvlkT:u:PRY', { silent: 's', 'show-error': 'S', verbose: 'v', insecure: 'k', 'upload-file:': 'T', 'user:': 'u', 'ssl-reqd': 'R', ssl: 'Y', 'ssl-try': 'Y', 'list-only': 'l', 'output:': 'o', 'remote-name': 'O', 'ftp-pasv': 'n', 'ftp-port:': 'P' }); const m = URL1.exec(r[0] ?? ''); if (!m) { c.err(`curl: (1) Protocol "${u.split(':')[0]}" is not part of this simulation\n`); return 1; } return curlFtp(c, h, o, m, (s) => o.v && c.err(s + '\n'));
}
// net.ipv4.ip_forward decides if a Linux computer with two network cards passes packets on
const sysctl = async (c, h) => { const Y = c.vfs.sys; if (!Y) return K.sysctl(c, h); if (!Y.ctl) await K.sysctl({ ...c, args: ['-n', 'vm.swappiness'], out() {}, err() {} }, h); const k = 'net.ipv4.ip_forward'; Y.ctl[k] = h.forward ? '1' : '0'; const r = await K.sysctl(c, h); h.forward = Y.ctl[k] === '1'; h.net.changed('config'); return r; };
const mine = { sysctl, ...ftp.cmds, ...smb.cmds, ...ssh.cmds, ...tel.cmds, ...mail.cmds, ...tls.cmds, ...snmp.cmds, ...ldap.cmds, ...nfs.cmds, ...time.cmds, ...desk.cmds, curl }; for (const k of ['telnet', 'curl']) if (mine[k]) K[k] = mine[k];
export const commands = Object.fromEntries(Object.entries(mine).map(([k, f]) => [k, wrap(k, f)])); Object.assign(base, commands);
export { man, atoms }; export const apps = { remote };
