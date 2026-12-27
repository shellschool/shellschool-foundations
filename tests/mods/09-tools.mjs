// Known answers for the tools of TCP and UDP: what ss, nc, nmap, curl and the capture filters of the real programs say in the same situation.
import { writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { load } from './08-harness.mjs';
const NET = `desktop:
  machine: net
  net:
    me: pc1
    devices:
      pc1: {type: pc, ip: 10.20.4.21/24, gw: 10.20.4.1, hosts: {web01: 10.20.4.20, www.example: 198.51.100.10, fw01: 10.20.4.30, gone: 10.20.4.99}}
      web01: {type: server, ip: 10.20.4.20/24, gw: 10.20.4.1, services: {http: {body: "hello\\n"}, ssh: true, 7000: {echo: true}, 5000/udp: {echo: true}}}
      fw01: {type: server, ip: 10.20.4.30/24, services: {ssh: true, http: true}, input: {policy: deny, rules: [{action: allow, from: any, proto: tcp, port: 22}]}}
      sw1: {type: switch}
      r1: {type: router, ifs: {eth0: {ip: 10.20.4.1/24}, eth1: {ip: 203.0.113.2/30}}, gw: 203.0.113.1, nat: eth1}
      isp: {type: internet, ifs: {eth0: {ip: 203.0.113.1/30}}, hosts: {198.51.100.10: {name: www.example, ms: 100, services: {https: {h3: true, paths: {/: "far\\n", /big: {size: 200000}}}}}}}
    cables: ["pc1 sw1", "web01 sw1", "fw01 sw1", "sw1:8 r1:eth0", ["r1:eth1", "isp:eth0", {cat: fibre, len: 900}]]
checks: []
`;
// [command, what the output must match (or not match, with !), exit code]
const T = [
  ['curl http://web01/', /^hello$/m, 0], ['curl http://web01:81/', /curl: \(7\) Failed to connect to web01 port 81 after \d+ ms: Couldn't connect to server/, 7], ['curl -m 2 http://fw01/', /curl: \(28\) /, 28], ['curl https://web01:22/', /curl: \(35\) .*wrong version number/, 35],
  ['curl https://www.example/', /^far$/m, 0], ["curl -s -o /dev/null -w '%{http_version} %{time_connect} %{time_appconnect}\\n' https://www.example/", /^2 0\.10\d+ 0\.20\d+$/m, 0], ["curl -s -o /dev/null --http3-only -w '%{http_version} %{time_appconnect}\\n' https://www.example/", /^3 0\.10\d+$/m, 0], ['curl -s https://www.example/big | wc -c', /^200000$/m, 0], ['curl -s --http3 https://www.example/big | wc -c', /^200000$/m, 0], ['curl --http3-only https://web01/', /curl: \(7\)/, 7], ['curl -I https://www.example/', /^HTTP\/2 200[\s\S]*^alt-svc: h3=":443"; ma=86400/m, 0],
  ['nc -zv web01 80', /Connection to web01 \(10\.20\.4\.20\) 80 port \[tcp\/http\] succeeded!/, 0], ['nc -zv web01 81', /nc: connect to web01 \(10\.20\.4\.20\) port 81 \(tcp\) failed: Connection refused/, 1], ['nc -zv -w 2 fw01 80', /timed out/, 1], ['nc -zv web01 79-81', /79 \(tcp\) failed[\s\S]*80 port[\s\S]*81 \(tcp\) failed/, null], ['echo hi | nc -N web01 7000', /^hi$/m, 0], ['nc -zv gone 80', /No route to host|timed out/, 1],
  ['nmap -p 22,80,81 web01', /22\/tcp +open +ssh\n80\/tcp +open +http\n81\/tcp +closed +hosts2-ns/, 0], ['nmap -Pn -p 22,80 fw01', /22\/tcp open +ssh\n80\/tcp filtered http/, 0], ['nmap -sS -p 80 web01', /requires root privileges/, 1], ['sudo nmap -sS -p 80 --reason web01', /80\/tcp open +http +syn-ack ttl 64/, 0], ['nmap -p 80 gone', /Host seems down/, 0], ['sudo nmap -sU -p 5000 web01', /5000\/udp open/, 0], ['nmap -p 70000 web01', /must be between 0 and 65535 inclusive/, null],
  ['ss -tln', /State +Recv-Q +Send-Q/, 0, 'web01'], ['ss -tln sport = :80', /LISTEN.*:80 /, 0, 'web01'], ['ss -tln sport = :80', /!:22 /, 0, 'web01'], ['ss -uln', /:5000 /, 0, 'web01'], ['ss -tan state bogus', /ss: |wrong|bogus/i, null], ['netstat -tln', /Proto Recv-Q Send-Q Local Address/, 0, 'web01'], ['sysctl net.ipv4.tcp_syncookies', /^net\.ipv4\.tcp_syncookies = 1$/m, 0], ['cat /proc/sys/net/ipv4/tcp_congestion_control', /^cubic$/m, 0], ['getent services https', /^https +443\/tcp$/m, 0], ['getent services 53/udp', /^domain +53\/udp$/m, 0],
];
export async function tools() {
  let bad = 0; const f = mkdtempSync(tmpdir() + '/m09-') + '/net.yaml'; writeFileSync(f, NET); const l = load(f); l.idle(); const fail = (t) => { bad++; console.log('FAIL tools: ' + t); };
  for (const [cmd, re, code, on] of T) { const out = await l.run(cmd, on); const no = re.source.startsWith('!'); const hit = no ? !new RegExp(re.source.slice(1), re.flags).test(out) : re.test(out); if (!hit) fail(`${on ?? ''} ${cmd} -> ${out.slice(0, 260)}`); const c = l.st.lines.at(-1)?.code; if (code != null && c !== code && !cmd.includes('|')) fail(`${cmd}: exit code ${c}, expected ${code}`); l.idle(2e6); }
  // capture filters about the flags count the same packets as a look at the bytes
  const { filterOf, parts } = await import('../../src/kits/net/commands.js'); const F = l.net.frames('pc1', 'eth0'); const flags = (b) => (b[12] === 8 && b[13] === 0 && b[23] === 6 ? b[14 + (b[14] & 15) * 4 + 13] : -1);
  for (const [x, g] of [['tcp[tcpflags] == tcp-syn', (v) => v === 2], ['tcp[13] == 18', (v) => v === 18], ['tcp[tcpflags] & tcp-rst != 0', (v) => v >= 0 && v & 4], ['tcp[tcpflags] & (tcp-syn|tcp-fin) != 0', (v) => v >= 0 && v & 3], ['tcp', (v) => v >= 0]]) { const h = filterOf(x.split(' ')); const a = F.filter((p) => h(parts(p.bytes))).length, b = F.filter((p) => g(flags(p.bytes))).length; if (a !== b || !b) fail(`filter ${x}: ${a} packets, expected ${b}`); }
  console.log(`tools: ${T.length + 5} known answers, ${bad} wrong`); return bad;
}
