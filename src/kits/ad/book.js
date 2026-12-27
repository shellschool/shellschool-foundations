// The commands of a domain in the reference window ("guide").
import { CMDLETS, ALIASES } from '../win/lang.js'; import { NAMES } from './cmdlets.js'; import { readMan } from '../../core/man.js';
const CAT = { ActiveDirectory: 'Active Directory', GroupPolicy: 'Group Policy', DnsServer: 'DNS server', LAPS: 'Windows LAPS', ServerManager: 'Server roles', ADSync: 'Entra Connect Sync' }; const cap = (p) => (p.t ? { int: 'number', bool: '$true or $false', datetime: 'time' }[p.t] ?? p.t : 'text');
const OLD = String.raw`
#Classic programs: domain
whoami|who am I?|whoami [/user] [/groups] [/upn] [/fqdn] [/all]|/groups~the groups in your token;/upn~name@domain;/fqdn~the distinguished name|whoami /groups~Your groups in this session
klist|show Kerberos tickets|klist [purge] [get spn]|purge~delete all tickets;get spn~ask for a ticket|klist~The tickets of this session
gpupdate|fetch the policies now|gpupdate [/force] [/target:computer or user]|/force~apply all settings again|gpupdate /force~Do not wait for the next refresh
gpresult|which policies reached me?|gpresult /r [/scope user or computer]|/r~short report;/v~with settings;/h file~as a web page|gpresult /r~Applied and filtered policies
nltest|questions about domain controllers|nltest option|/dsgetdc:name~find a domain controller;/dsgetsite~my site;/sc_query:name~the secure channel;/domain_trusts~the trusts|nltest /dsgetdc:harbourline.lab~Which one do I use?
netdom|lists of the domain|netdom query fsmo or dc or trust||netdom query fsmo~Who has the five roles?
setspn|service principal names|setspn -L account, setspn -Q spn, setspn -X, setspn -S spn account|-L~list;-Q~search, * is allowed;-X~duplicates;-S~add;-D~delete|setspn -L svc-sql~The names of one account
repadmin|replication|repadmin /replsummary, /showrepl, /syncall||repadmin /replsummary~Is anything late?
dcdiag|health check of a domain controller|dcdiag [/test:name] [/q]|/q~only errors|dcdiag /test:services~One test
w32tm|the clock|w32tm /query /source, /resync, /stripchart /computer:name||w32tm /query /source~Where does the time come from?
dsregcmd|is this computer known in Entra ID?|dsregcmd /status||dsregcmd /status~AzureAdJoined, DomainJoined
net|users, groups and drives of the domain|net user name /domain, net group name /domain, net use S: \\server\share||net user lily.bright /domain~One account
nslookup|ask a DNS server|nslookup [-type=srv] name [server]|-type=srv~service records;-type=mx~mail|nslookup -type=srv _ldap._tcp.dc._msdcs.harbourline.lab~Where are the domain controllers?
`;
export function extendBook(b0) { if (!b0) return b0; const b = { ...b0, MAN: { ...b0.MAN } }; for (const [mod, L] of Object.entries(NAMES)) for (const n of L) { const D = CMDLETS[n.toLowerCase()]; if (!D) continue; const P = D.P.filter((p) => !/^(Server|Credential)$/.test(p.n)); b.MAN[n] = { ...(b.MAN['Get-Service'] ?? {}), cat: CAT[mod], name: n, sum: D.sum ?? 'a command for ' + CAT[mod], syn: `${n}${P.slice(0, 7).map((p) => ` ${p.must ? '' : '['}-${p.n}${p.sw ? '' : ` <${cap(p)}${p.arr ? ', ...' : ''}>`}${p.must ? '' : ']'}`).join('')}`, opts: [], ex: D.ex ?? [[`Get-Help ${n}`, 'The help page in the terminal']] }; } void ALIASES; Object.assign(b.MAN, readMan(OLD)); b.CATS = [...new Set(Object.values(b.MAN).map((m) => m.cat))]; return b; }
