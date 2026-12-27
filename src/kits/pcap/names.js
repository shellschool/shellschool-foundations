// Names in place of numbers: makers of network cards (the first half of a MAC address), hosts, ports.
import { SERVICES } from './bpf.js';
const OUI = { '00:1b:21': 'Intel', '00:26:b9': 'Dell', '3c:52:82': 'HewlettPacka', 'a4:83:e7': 'Apple', '00:80:77': 'Brother', '00:40:8c': 'AxisCommunic', '52:54:00': 'RealtekU', '00:0c:29': 'VMware', '00:50:56': 'VMware', '08:00:27': 'PCSSystemtec', '00:15:5d': 'Microsoft', 'b8:27:eb': 'RaspberryPiF', 'dc:a6:32': 'RaspberryPiT', 'e4:5f:01': 'RaspberryPiT', 'f4:92:bf': 'Ubiquiti', '7c:2e:bd': 'Google', 'da:a1:19': 'Google', 'f0:9f:c2': 'Ubiquiti', '74:83:c2': 'Ubiquiti', 'b0:39:56': 'Netgear', '00:c0:ca': 'Alfa', '00:21:6a': 'Intel' };
export const MAC = /^([\da-f]{2}:){5}[\da-f]{2}$/; export const macName = (m) => { const v = OUI[m.slice(0, 8)]; return v ? `${v}_${m.slice(9)}` : m; };
export const macText = (s) => s.replace(/((?:[\da-f]{2}:){5}[\da-f]{2}) \(\1\)/g, (_, m) => `${macName(m)} (${m})`); export const PORT = Object.fromEntries(Object.entries(SERVICES).map(([k, v]) => [v, k]));
// names from the DNS answers of a recording
export const dnsNames = (C) => { const M = new Map(); for (const P of C.L) if (P.f.has('dns.a')) { const q = P.f.get('dns.qry.name')?.[0]; for (const a of P.f.get('dns.a')) if (q) M.set(a, q); } return M; };
