# Module 08, Networking fundamentals: progress

## Done
- src/kits/net: engine (bytes, sim, host, tcp, services, filter, net, dissect, subnet, pace), Linux commands, Windows/switch/router consoles, machines
- index.js (options documented at the top), atoms.js (conditions), mantext.js, icons.js
- tests/mods/08-harness.mjs: runs a lab in Node, without a browser. `node tests/mods/08-harness.mjs FILE "command" "[sw1] command" "? condition"`

## Next
1. ui.js: Network Lab (netlab), Packet Viewer (packets), Subnet Bench (subnets), Wi-Fi Analyser (air)
2. 16 labs: 01-what-is-a-network, 02-cables-and-wifi, 03-build-a-network, 04-mac-and-switches, 05-layers, 06-ipv4-and-binary, 07-masks-and-cidr, 08-subnetting, 09-arp, 10-routers, 11-icmp, 12-ipv6, 13-vlans, 14-wifi-security, 15-troubleshooting, 16-case-file
3. tests/by-hand/08-networking.mjs, tests/mods/08-networking.test.mjs (plays all labs in Node, fuzzing)

## Decisions
- Labs use `machine: net`. Device names are window ids: "! [sw1] show mac-table"
