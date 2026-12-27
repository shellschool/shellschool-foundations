// Kit "net": a simulated network with real frames. Devices send Ethernet frames made of real bytes, switches learn MAC addresses, hosts keep ARP caches, routers have
// routing tables, and everything can be recorded and saved as a .pcap file.
//
// In lab.yaml, "machine: net" gives the learner one computer of the network (a Linux machine), and "net:" describes the whole network:
//   desktop:
//     machine: net
//     apps: [netlab, packets, subnets, air, terminal, guide, sw1, pc2]   the names of devices are windows, too: their command line. "! [sw1] show mac address-table" works in guide.md
//     net:
//       me: pc1                    the computer that the window "terminal" belongs to. files, users, history, world... of the lab are put on it
//       mode: simulation           the Network Lab opens in Simulation mode, where the time stands still until Play or Capture / Forward. Normally Realtime
//       v6: true                   computers ask for IPv6 routers when they start
//       seed: 7                    the random numbers. The same seed gives the same network
//       devices:
//         pc1: { type: pc, at: [120, 80], ip: 10.20.4.21/24, gw: 10.20.4.1, dns: 10.20.4.2 }
//         sw1: { type: switch, at: [300, 200] }
//       cables: ["pc1 sw1", "pc2:eth0 sw1:p2 cat=5e len=20", [sw1, r1, { fault: pair }]]
//       far: { "sw1 sw2": 300 }    the distance of two devices in metres, for cables that the learner connects. Normally 5
//       lock: true                 the learner cannot add or remove devices or cables. lock: devices: only the devices are fixed, cables may be changed
//       palette: [pc, switch]      what can be added in the Network Lab. Everything without this key
//       notes: [{ at: [40, 40], w: 200, h: 90, text: "Room 2.14" }]   coloured areas behind the devices
//       packets: { src: "pc1:eth0", ports: ["sw1:7"] }   src: the Packet Viewer starts with a capture on this card. ports: switch ports where it may record, too (VLAN tags)
//       bench: { tabs, ip, base, kinds, plan }     settings of the Subnet Bench, see ui-subnets.js
//       captures: [{ path, on, at, run }]          .pcap files that are recorded before the lab begins, from a script. See captures.js and "For later modules"
//       events: [{ after: check-id, on: lap9, off, cut: "a b", connect: ["a b"], fault: { "a b": noisy } }]     something changes in the network after a task is done. Also records: (dnsworld.js) and files: [{ path, content }] on the computer of the learner
//       floods, holds: overload of a server, simulated, started after a task. See events.js
//       attacks: [{ node: guest1, a: 10.20.4.21, b: 10.20.4.1, after: gateway }]   this device tells a and b lies with ARP, from the start or after the task with this id is done
// Device types (TYPES in net.js): pc laptop server printer camera phone  switch hub ap  router firewall internet. Keys for all: type, at, label, info, locked, power: false (off at the start), ghost: true (works, but is not drawn on the map and has no window)
//   with an IP address: ip (one or a list), gw, dns, ip6, gw6, dhcp: true, mac, mtu, max (Mbit/s), force, duplex, up: false, routes: ["10.20.7.0/24 via 10.20.0.2"], arp: { ip: mac }, hosts: { name: ip },
//     ifs: { eth0: { ip, ... }, eth0.20: { ip } } for several cards or VLAN interfaces, os: linux | windows | router | iot, user, ping: false (does not answer), linux: { files, ... } like the desktop of a lab,
//     visits: [{ to, port, every: 15, burst: 6, send: text, hold: 3 }] (uses a service again and again, so that ss has something to show),
//     beacon: { to, every: 60 } (pings an address for ever, every so many seconds), services: { http: { body } or { paths: { "/": ... } }, ssh: true, dns: true, 5000/udp: { echo: true }, 23: { banner } }, zone: { name: ip } (DNS), dhcpd: { pool: [a, b], gw, dns, lease, fixed: { mac: ip } },
//     wifi: { ssid, pass } (then the card is wlan0), nat: eth1 or { out, fwd: [{ proto, port, to, tport }] }, forward: true, rules + policy (firewall), input: { rules, policy } (own firewall), v6: false
//     services: https: { body or paths, h3: true }: TLS 1.3, and QUIC on UDP 443 as well (quic.js). https: true is only an open port. The content is unreadable in a recording, the name of the server is not.
//     linux: { fw: [22/tcp, 443/tcp] }: ufw is switched on from the start and allows only these
//   switch: ports, vlans: { 10: office }, access: { 1: 10 }, trunk: [[8, [10, 20], 1]], shut: [5], stp: false, dai: { trust: [8] }, snoop: { trust: [8] }, raguard: [6], bind: [[ip, mac, port]], portsec: { 1: { max: 1 } }, mirror, desc, age, statics
//   ap: ssids: [{ ssid, sec: open | wep | wpa | wpa2 | wpa3 | wpa2/wpa3 | owe, pass, chan, width, vlan, wps, hidden, isolate }], tx, rogue. Its cable is eth0
//   internet: hosts: { 198.51.100.10: { name, ms, services, zone, ip6 } }, path: [router addresses on the way], ifs
// With "machine: linux" and "kits: [net]" an existing Linux server (world: { admin: true }) takes its place in the network as net.me. systemctl, netplan and ufw then work on the real packets.
//
// Windows: netlab (draw, watch and repair the network), packets (captures, layer by layer), subnets (addresses, masks, splitting, practice), air (Wi-Fi channels), ports (Port Trainer), <device name> (command line).
// Notes that the windows send, for conditions in lab.yaml: see the end of each ui-*.js. Conditions about the network: atoms.js, for example reach(pc1, pc2), pinged(pc1, sw1), addr(pc1, 10.20.4.21/24), sent(arp).
// Engine: bytes.js (formats), sim.js (time, cables, switch, hub, access point), host.js (ARP, IP, ICMP, UDP, routing, NAT), tcp.js, services.js (web, DNS, DHCP...), filter.js (firewall), net.js (the whole network, Wi-Fi, internet),
//   dissect.js (frames for people, tcpdump lines), wire.js + dfilter.js (the tree and the display filters of the Packet Viewer), subnet.js (calculations), pace.js (the clock between simulation and learner), commands.js (Linux), socks.js (ss, netstat, nstat, sysctl, /etc/services), netcat.js, nmap.js, ui-flow.js (Flow Graph, stream graphs, conversations), cli.js (switch and router: user, privileged and configuration mode), consoles.js (Windows, and a simple one for firewalls), machines.js (computers for the desktop).
//
// ---------------------------------------------------------------- For later modules ----------------------------------------------------------------
// Everything below goes into "desktop: { machine: net, net: { me: pc1, devices: {...}, cables: [...] } }". To try something without a browser (all commands, all conditions, 0.2 seconds):
//   node tests/mods/08-harness.mjs labs/09-x/01-y/lab.yaml "curl http://web01/" "[sw1] show vlan brief" "? reach(pc1, web01, 80)"        "[name]" is another device, "? " tests a condition
// tests/mods/08-networking.test.mjs plays whole labs in Node, 08-hands.mjs holds what a mouse would do. Copy both for your module, or import load() from 08-harness.mjs.
// 0. REAL SERVER PROGRAMS (module 11). "run: [...]" at a device starts programs that read their real configuration files, with units, logs and users. It also makes the device a full server (world: admin):
//      files01: { type: server, ip: 10.20.4.30/24, run: [vsftpd, smbd, { slapd: { tree: "dn: ..." } }], linux: { files: [{ path: /etc/vsftpd.conf, content: "..." }] } }
//    Programs: vsftpd telnetd postfix dovecot opendkim opendmarc smbd nfsd snmpd slapd chronyd rsyslogd vncd, and rdpd for "os: windows". Options stand at the top of pr-<name>.js, default files in pr-units.js.
//    Other keys of a device: cert: { cn, san, issuer, self, from, to }, hostkey: "any text" (another SSH key than usual), fqdn, skew: seconds (a wrong clock), smb: { user, pass } (Windows). net: { protocols: true } gives "ssh: true" the full SSH server without any "run".
//    Clients: ftp, curl ftp://, telnet, ssh (-J -L -R -D, ~/.ssh/config), sftp, scp, ssh-keyscan, swaks, openssl s_client, smbclient, mount -t nfs, snmpget..., ldapsearch..., chronyc, logger, and the window "remote" (net: { viewer: { list: [["rdp", "pier3"]] } }).
//    Conditions: pr-atoms.js. Try things: node tests/mods/11-harness.mjs LAB.yaml "command" "[host] command" "? condition" kv "wait 5"
//
//
// 1. HOSTS. The names in "hosts" are its /etc/hosts. A Linux host has a window with a real shell, a Windows host has a Command Prompt, printers, cameras and phones have none.
//      pc1:   { type: pc, at: [100, 80], ip: 10.20.4.21/24, gw: 10.20.4.1, dns: 10.20.4.2, hosts: { web01: 10.20.4.20 } }
//      pc2:   { type: pc, os: windows, user: paige, dhcp: true }                       asks for its address: ipconfig /release, /renew, /all
//      fw:    { type: server, ifs: { eth0: { ip: 10.20.4.9/24, mac: "00:1b:21:00:00:09" }, eth1: { ip: 10.20.5.1/24 } } }      several cards
//    A full server with systemd, journal, logs and packages (sudo password: shellschool). When systemctl stops nginx, the port closes in the network, too:
//      web01: { type: server, ip: 10.20.4.20/24, services: { http: { body: "hello\n" } }, linux: { world: { admin: true }, stopped: [nginx], files: [{ path: /etc/motd, content: "..." }] } }
//
// 2. SERVICES. Key: http https ssh dns dhcp telnet ftp smtp mysql postgres print rdp smb ntp mqtt rtsp, or "PORT" / "PORT/udp" for anything else.
//      services: { http: { paths: { "/": "start\n", "/plans/": "berths.csv\n" } }, ssh: true, 2525: { banner: "220 mail ready\r\n", reply: "250 OK\r\n" }, 5000/udp: { echo: true }, 9000: false }
//    Values: true, or { body | paths (web; a path may be { size: 200000 } for a file of so many bytes), banner (sent at once; %PEER% becomes the address and port of the client), reply (to everything), echo, close: true (after the reply), name (the program in ss -p), addr (listens only on this address), port,
//             backlog (length of the accept queue), max (so many connections are served at once, more wait in the queue: Recv-Q of ss -l), idle: 30 (seconds until a silent connection is closed), slow: 20000 (reads so many bytes per second: the window closes), leak: true (never closes its side: CLOSE-WAIT) }.
//    dialog: { "^EHLO": "250 hello\r\n", "^QUIT": "!221 bye\r\n", "*": "502 what?\r\n" } answers line by line (! hangs up). A mail that is sent like this can be tested with mailLike(mail01, /re/).
//    Kernel settings of a host: ctl: { net.ipv4.tcp_syncookies: 0, net.ipv4.tcp_max_syn_backlog: 64 } (all: CTL in tcp.js, changed by the learner with sysctl). Counters: nstat, netstat -s. On a full server (world: admin) connections write into auth.log, access.log and ufw.log.
//    A file moves with "nc -l 5000 > f" and "nc -N host 5000 < f". Loss, delay and speed of a cable: { loss: 0.02, wan: 20000 (microseconds, one way) }.
//    A protocol with rules of its own belongs into the "setup" of your own kit (kits: [mine]). There the network is m.netsim:
//      const h = m.netsim.node("web01"); h.tcp.listen(21, (k) => { k.write("220 ready\r\n"); k.cb.data = (bytes) => k.write("331 password\r\n"); k.cb.close = () => {}; }, { name: "ftpd" });
//      h.udpOpen(161, (bytes, from, s) => s.send(from.ip, from.port, "answer"), { name: "snmpd" });          text(bytes) and utf(string) are in bytes.js
//    A client, in a command of your kit: c.sh.net.node is the host of this shell. const k = h.tcp.connect(address, port, { open, data, close, error(code) }); then await until(c, h.net, () => done) from pace.js.
//
// 3. NAMES AND ADDRESSES (DNS, DHCP). dig, host, nslookup, resolvectl, dhclient and all other tools use the real packets.
//    A real name server (BIND with zone files, cache, recursion, transfers, DNSSEC, DoT, DoH): services: { dns: { resolver: true, zones: { ... } } }, see named.js. A whole practice internet with root, TLDs and companies: names: true in "net:", see dnsworld.js.
//    pc1 with systemd-resolved: services: { stub: true }. Without it, set /etc/resolv.conf in "files". sleep 300 lets five minutes pass at once. Conditions: atoms-names.js. Mail records: mailcheck.js.
//      dns1:  { type: server, ip: 10.20.4.2/24, zone: { "www.example": { A: 198.51.100.10, AAAA: "2001:db8::10", MX: ["10 mail.example"], TXT: ["v=spf1 -all"], ttl: 60 }, "ftp.example": { CNAME: "www.example" } } }
//      r1:    { ..., dhcpd: { pool: [10.20.4.100, 10.20.4.150], gw: 10.20.4.1, dns: 10.20.4.2, lease: 3600, fixed: { "00:1b:21:00:00:09": 10.20.4.9 } } }        a list of such objects serves several networks
//
// 4. ROUTERS, NAT, FIREWALL. eth0 is GigabitEthernet0/0 on the command line. Subinterfaces for VLANs: eth0.20.
//      r1:    { type: router, ifs: { eth0: { ip: 10.20.4.1/24 }, eth1: { ip: 203.0.113.2/30 } }, gw: 203.0.113.1, routes: ["10.20.7.0/24 via 10.20.0.2"], nat: { out: eth1, fwd: [{ proto: tcp, port: 8080, to: 10.20.4.20, tport: 80 }] } }
//      isp:   { type: internet, ifs: { eth0: { ip: 203.0.113.1/30 } }, hosts: { 198.51.100.10: { name: www.example, ms: 24, services: { http: true } } } }       the rest of the world. It drops private addresses, so NAT is needed
//      fw1:   { type: firewall, ifs: {...}, policy: deny, rules: [{ name: web, action: allow, from: any, to: 10.20.4.20, proto: tcp, port: 80 }, { action: reject, from: 10.20.30.0/24, to: any }] }       stateful, first match wins
//    A firewall on the host itself: input: { policy: deny, rules: [...] }, or ufw on a Linux host. Access lists on a router: ip access-list extended NAME, ip access-group NAME in.
//    OSPF and BGP: dyn: { ... } at a router, roas and events with bgp:, see dynroute.js. Port forwarding, DHCP pools, relay, distance and Null0 on the command line: cli-nat.js, cli-dhcp.js, cli-route.js.
//    Not built yet: VPN tunnels, forward proxies, IPv6 firewall rules, NAT for IPv6.
//
// 5. CAPTURES. A copy of the network runs through a script while the lab loads, with real commands. The file can be opened with the Packet Viewer and tcpdump -r. Limit: some thousand frames.
//      captures:
//        - path: /srv/captures/scan.pcap
//          on: sw1                               everything that enters this switch. Or "r1:eth0" for one card, "sw1:8" for one port
//          at: "2026-11-17T23:38:00Z"            the clock of the recording
//          off: [pc1]                            switched off in the recording. devices: { web01: { ping: false } } changes others
//          run: ["[pc2] curl http://web01/", "wait 30", "[guest1] nc -zv -w 1 10.20.4.20 20-25", "spoof guest1 10.20.4.21 10.20.4.1", "wait 5", "honest guest1"]
//    A verify command for an answer: "tcpdump -n -r /srv/captures/scan.pcap 2>/dev/null | ...". Add 2>/dev/null, or the first line of tcpdump is in the answer.
//    Save by hand: tcpdump -w, or the Packet Viewer. Look at frames in a test: net.frames("sw1", "p8").
//
// 6. CONDITIONS. All are in atoms.js. Prefer those that ask for the state, so every way counts. Those with "reach" try it in a copy of the network, so they are true without the learner having tried.
//      reach(pc1, web01), reach(pc1, web01, 443), noreach(guest1, web01, 22)      would it work now?          pinged(pc1, 10.20.4.20), pingfail(...), pingerr(pc1, web01, frag)      did somebody really do it?
//      sent(udp port 53 and host 10.20.4.2)      a frame that fits this capture filter was on a cable         dropped(fw1, fw)      a device dropped something. Codes: net.drop(...) in host.js and sim.js
//      addr(r1, 10.20.4.1/24)  gw(pc1, 10.20.4.1)  route(r1, 10.20.7.0/24, 10.20.0.2)  dnsis(pc1, 10.20.4.2)  lease(pc2)  nat(r1, eth1)  rule(fw1, allow, any, 10.20.4.20, 80)  policy(fw1, deny)  port(sw1, 5, off)  vlan(sw1, 1, 10)  trunk(sw1, 7, 10, 20)
//      conn(pc1, web01, 80), conn(pc1, web01, 80, TIME-WAIT)  a connection right now    listen(db1, 5432, 127.0.0.1), listen(web01, 80, *), nolisten(web01, 23)    ctl(web01, net.ipv4.tcp_syncookies, 1)
//      fileLike(app01:/etc/x.conf, /re/m)  a file on another Linux computer
//      devLike(r1, /"port":8080/)      a look into the settings of a device as JSON, for everything that has no condition of its own
//      From the windows: pk.file == /srv/captures/scan.pcap, pk.filter == TEXT, frame.DNS (a DNS packet was opened), field.tcp.flags (this field was clicked), lab.tab == story
//    A condition with a comma that does not stand in ( ) needs double quotes. An answer that a learner could guess needs a tip (~ ans).
//
// 7. THINGS THAT COST TIME. An answer task is played by the browser test without its "!" commands, so later tasks must not depend on them: repeat "enable" and "configure terminal". A switch forgets a silent device after 300 simulated seconds, and the simulation runs 3 times as fast as a
//    clock: give a device that must be found a beacon. Linux keeps no route when its last address is removed. A wrong mask, VLAN or gateway needs no special option: write it wrongly in lab.yaml.
import * as cs from './commands.js'; import { ufw } from './machines.js'; import man0 from './mantext.js'; import { atoms as atoms0 } from './atoms.js'; import { apps as apps0, css as css0 } from './ui.js'; import * as pr from './pr.js'; import { css as css1 } from './ui-remote.js';
export const machine = pr.machine, setup = pr.setup, commands = { ...cs.commands, ufw, ...pr.commands }, man = man0 + pr.man, atoms = Object.assign(atoms0, pr.atoms); export const apps = { ...apps0, ...pr.apps }, css = css0 + css1;
