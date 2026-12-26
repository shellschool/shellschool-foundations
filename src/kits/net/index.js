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
//       packets: { src: "pc1:eth0" }   the Packet Viewer starts with a capture on this card
//       bench: { tabs, ip, base, kinds, plan }     settings of the Subnet Bench, see ui-subnets.js
//       attacks: [{ node: guest1, a: 10.20.4.21, b: 10.20.4.1, after: gateway }]   this device tells a and b lies with ARP, from the start or after the task with this id is done
// Device types (TYPES in net.js): pc laptop server printer camera phone  switch hub ap  router firewall internet. Keys for all: type, at, label, info, locked, power
//   with an IP address: ip (one or a list), gw, dns, ip6, gw6, dhcp: true, mac, mtu, max (Mbit/s), force, duplex, up: false, routes: ["10.20.7.0/24 via 10.20.0.2"], arp: { ip: mac }, hosts: { name: ip },
//     ifs: { eth0: { ip, ... }, eth0.20: { ip } } for several cards or VLAN interfaces, os: linux | windows | router | iot, user, ping: false (does not answer), linux: { files, ... } like the desktop of a lab,
//     services: { http: { body } or { paths: { "/": ... } }, ssh: true, dns: true, 5000/udp: { echo: true }, 23: { banner } }, zone: { name: ip } (DNS), dhcpd: { pool: [a, b], gw, dns, lease, fixed: { mac: ip } },
//     wifi: { ssid, pass } (then the card is wlan0), nat: eth1 or { out, fwd: [{ proto, port, to, tport }] }, forward: true, rules + policy (firewall), input: { rules, policy } (own firewall), v6: false
//   switch: ports, vlans: { 10: office }, access: { 1: 10 }, trunk: [[8, [10, 20], 1]], shut: [5], stp: false, dai: { trust: [8] }, snoop: { trust: [8] }, bind: [[ip, mac, port]], portsec: { 1: { max: 1 } }, mirror, desc, age, statics
//   ap: ssids: [{ ssid, sec: open | wep | wpa | wpa2 | wpa3 | wpa2/wpa3 | owe, pass, chan, width, vlan, wps, hidden, isolate }], tx, rogue. Its cable is eth0
//   internet: hosts: { 198.51.100.10: { name, ms, services, zone, ip6 } }, path: [router addresses on the way], ifs
// With "machine: linux" and "kits: [net]" an existing Linux server (world: { admin: true }) takes its place in the network as net.me. systemctl, netplan and ufw then work on the real packets.
//
// Windows: netlab (draw, watch and repair the network), packets (captures, layer by layer), subnets (addresses, masks, splitting, practice), air (Wi-Fi channels), <device name> (command line).
// Notes that the windows send, for conditions in lab.yaml: see the end of each ui-*.js. Conditions about the network: atoms.js, for example reach(pc1, pc2), pinged(pc1, sw1), addr(pc1, 10.20.4.21/24), sent(arp).
// Engine: bytes.js (formats), sim.js (time, cables, switch, hub, access point), host.js (ARP, IP, ICMP, UDP, routing, NAT), tcp.js, services.js (web, DNS, DHCP...), filter.js (firewall), net.js (the whole network, Wi-Fi, internet),
//   dissect.js (frames for people, tcpdump lines), wire.js + dfilter.js (the tree and the display filters of the Packet Viewer), subnet.js (calculations), pace.js (the clock between simulation and learner), commands.js (Linux), cli.js (switch and router: user, privileged and configuration mode), consoles.js (Windows, and a simple one for firewalls), machines.js (computers for the desktop).
import * as cs from './commands.js'; import { build, join, ufw } from './machines.js'; import man from './mantext.js'; import { atoms } from './atoms.js'; import { apps, css } from './ui.js';
export const machine = build, setup = join, commands = { ...cs.commands, ufw }; export { man, atoms, apps, css };
