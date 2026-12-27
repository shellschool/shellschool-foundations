// Tasks of Networking fundamentals that are done with the mouse. The tools: real clicks on the Network Lab, the Packet Viewer, the Subnet Bench and the Wi-Fi Analyser.
import { report, typeIn } from '../auto.mjs';
const lab = async (u) => { await u.app('netlab'); await u.sleep(200); };
const dev = async (u, n) => { await lab(u); await u.p.locator(`.nl-svg [data-n="${n}"]`).focus(); await u.p.keyboard.press('Enter'); await u.sleep(120); };
const btn = async (u, app, t) => { await u.p.locator(`.app-${app} button:visible`, { hasText: t }).first().click(); await u.sleep(150); };
const tool = async (u, t) => { await lab(u); await u.p.click(`.nl-bar [data-tool=${t}]`); await u.sleep(80); };
const two = async (u, t, a, b) => { await tool(u, t); for (const n of [a, b]) { await u.p.locator(`.nl-svg [data-n="${n}"]`).focus(); await u.p.keyboard.press('Enter'); await u.sleep(80); } await u.p.click('.nl-bar [data-tool=move]'); };
const power = async (u, n) => { await dev(u, n); await u.p.locator('.nl-pb button', { hasText: /^Switch o(n|ff)$/ }).click(); await u.sleep(200); };
const type = async (u, label, v) => { const i = u.p.locator(`.nl-pb [aria-label="${label}"]`); await i.fill(v); await i.press('Enter'); await u.sleep(200); };
const setIp = async (u, n, a, i = 'eth0') => { await dev(u, n); await type(u, `IP address of ${n} ${i}`, a); }; const addD = async (u, t) => { await lab(u); await u.p.click(`.nl-pal [data-t=${t}]`); await u.sleep(200); }; const twoR = async (u, a, b, port) => { await tool(u, 'cable'); for (const n of [a, b]) { await u.p.locator(`.nl-svg [data-n="${n}"]`).focus(); await u.p.keyboard.press('Enter'); await u.sleep(100); } await u.p.locator('.ctx button', { hasText: port }).click(); await u.sleep(150); await u.p.click('.nl-bar [data-tool=move]'); };
const js = (u, f, x) => u.p.evaluate(f, x);
const api = (u, app, f, ...a) => u.p.evaluate(([app, f, a]) => { const w = __lab.desk.wm.wins.find((x) => x.app === app) ?? __lab.desk.open(app); return w.inst.api[f](...a); }, [app, f, a]);
const cab = async (u, a, b) => { await lab(u); await u.p.evaluate(([a, b]) => { const n = __lab.machine.netsim; __lab.desk.wm.wins.find((w) => w.app === 'netlab').inst.api.pick('cab', n.linkOf(a, b)); }, [a, b]); await u.sleep(150); };
const swap = async (u, a, b) => { await cab(u, a, b); await btn(u, 'netlab', 'Replace with a new cable'); };
const del = async (u, a, b) => { await cab(u, a, b); await u.p.click('.nl-bar [data-a=del]'); await u.sleep(150); };
const pkt = async (u, t) => { await u.p.locator('.pk-r', { hasText: t }).first().click(); await u.sleep(120); }; const filt = async (u, t) => { await u.app('packets'); await u.p.fill('.pk-fb .pk-fi', t); await u.p.press('.pk-fb .pk-fi', 'Enter'); await u.sleep(120); };
const drill = async (u, k, n) => { await u.app('subnets'); await u.p.click('.app-subnets [data-tab=drill]'); await u.p.selectOption('.sb-dt select', k); for (let i = 0; i < n; i++) { const a = await u.p.evaluate(() => __lab.desk.wm.wins.find((x) => x.app === 'subnets').inst.api.q().a[0]); if (await u.p.locator('.sb-yn').count()) await u.p.locator('.sb-yn button').nth(a === 'yes' ? 0 : 1).click(); else { await u.p.fill('.sb-f input', a); await u.p.press('.sb-f input', 'Enter'); } await u.p.click('.sb-q [data-a=next]'); await u.sleep(60); } };
const cutB = async (u, ...L) => { for (const i of L) { await u.p.locator('.sb-sp .sb-bk').nth(i).click(); await u.p.click('.sb-sp [data-a=cut]'); await u.sleep(60); } };
const pick = async (u, n, label, v) => { await dev(u, n); await u.p.selectOption(`.nl-pb [aria-label="${label}"]`, v); await u.sleep(200); }; const tick = async (u, n, label) => { await dev(u, n); await u.p.click(`.nl-pb [aria-label="${label}"]`); await u.sleep(200); };
export { pick, tick, cutB, drill, pkt, filt, del, setIp, addD, twoR, lab, cab, swap, dev, btn, tool, two, power, type, js, api };
export default {
  '01-what-is-a-network/look': (u) => dev(u, 'sw1'),
  '01-what-is-a-network/first': (u) => two(u, 'ping', 'pc1', 'pc2'),
  '01-what-is-a-network/inside': async (u, c, p) => { await lab(u); await p.click('.nl-mode [data-m=sim]'); await two(u, 'ping', 'pc1', 'pc2'); for (let k = 0; k < 9; k++) { await p.click('.nl-pc [data-a=step]'); await u.sleep(820); if (await p.locator('.nl-ev tr', { hasText: 'ICMP' }).count()) break; } await p.locator('.nl-ev tr', { hasText: 'ICMP' }).last().click(); await p.click('.nl-mode [data-m=real]'); },
  '01-what-is-a-network/switchoff': (u) => power(u, 'sw1'),
  '01-what-is-a-network/repair': async (u) => { await power(u, 'sw1'); await u.app('terminal'); await u.t('ping -c 1 10.20.4.50'); },
  '02-cables-and-wifi/gigabit': (u) => swap(u, 'pc1', 'sw1'),
  '02-cables-and-wifi/dead': async (u) => { await swap(u, 'pc2', 'sw1'); await u.app('terminal'); await u.t('ping -c 1 pc2'); },
  '02-cables-and-wifi/nas': async (u) => { await swap(u, 'nas1', 'sw1'); await u.app('terminal'); await u.t('iperf3 -c nas1'); },
  '02-cables-and-wifi/gate': async (u, c, p) => { await tool(u, 'cable'); await p.selectOption('.nl-bar [aria-label="Kind of cable"]', 'fibre'); for (const n of ['sw1', 'sw2']) { await p.locator(`.nl-svg [data-n="${n}"]`).focus(); await p.keyboard.press('Enter'); await u.sleep(80); } await p.click('.nl-bar [data-tool=move]'); },
  '02-cables-and-wifi/channel': async (u, c, p) => { await dev(u, 'ap1'); await p.selectOption('.nl-pb [aria-label="Channel of Harbourline"]', '6'); await u.sleep(200); },
  '02-cables-and-wifi/signal': async (u, c, p) => { await lab(u); await u.drag('.nl-svg [data-n="lap1"] .nd-hit', '.nl-svg [data-n="ap1"] .nd-lab'); await u.sleep(300); },
  '03-build-a-network/switch': (u) => addD(u, 'switch'), '03-build-a-network/plug': (u) => two(u, 'cable', 'pc1', 'sw1'),
  '03-build-a-network/second': async (u) => { await addD(u, 'pc'); await two(u, 'cable', 'pc2', 'sw1'); }, '03-build-a-network/addr2': (u) => setIp(u, 'pc2', '10.20.6.22/24'),
  '03-build-a-network/clash': async (u) => { await addD(u, 'pc'); await two(u, 'cable', 'pc3', 'sw1'); await setIp(u, 'pc3', '10.20.6.22/24'); }, '03-build-a-network/fix': (u) => setIp(u, 'pc3', '10.20.6.23/24'),
  '03-build-a-network/printer': async (u) => { await addD(u, 'printer'); await two(u, 'cable', 'printer1', 'sw1'); await setIp(u, 'printer1', '10.20.6.50/24'); await u.app('terminal'); await u.t('ping -c 1 10.20.6.50'); },
  '03-build-a-network/loop': async (u) => { await addD(u, 'switch'); await two(u, 'cable', 'sw1', 'sw2'); await two(u, 'cable', 'sw1', 'sw2'); },
  '03-build-a-network/router': (u) => two(u, 'cable', 'sw1', 'r1'),
  '04-mac-and-switches/direct': async (u) => { await del(u, 'kiosk1', 'hub1'); await two(u, 'cable', 'kiosk1', 'sw1'); },
  '04-mac-and-switches/alarm': async (u, c, p) => { await del(u, 'kiosk1', 'sw1'); await two(u, 'cable', 'kiosk1', 'hub1'); for (const d of ['guest1', 'kiosk1']) await typeIn(p, d, 'ping -c 1 -W 1 web01'); },
  '05-layers/start': async (u, c, p) => { await u.app('packets'); await p.dblclick('.pk-ifs [data-if="pc1:eth0"]'); },
  '05-layers/first': async (u, c, p) => { await u.app('terminal'); await u.t('ping -c 1 web01'); await u.app('packets'); await u.sleep(300); await pkt(u, 'ICMP'); },
  '05-layers/ttl': async (u, c, p) => { await u.app('packets'); await p.locator('.pk-n[data-f=ip] .pk-x').click(); await p.locator('.pk-n[data-f="ip.ttl"]').click(); },
  '05-layers/filter': async (u, c, p) => { await filt(u, 'icmp'); },
  '05-layers/http': async (u, c, p) => { await filt(u, ''); await u.app('terminal'); await u.t('curl http://web01/'); await u.app('packets'); await u.sleep(300); await pkt(u, 'GET'); },
  '05-layers/stats': async (u, c, p) => { await u.app('packets'); await p.click('.pk-m button:has-text("Statistics")'); await p.click('.ctx button:has-text("Protocol Hierarchy")'); await p.keyboard.press('Escape'); },
  '05-layers/save': async (u, c, p) => { await u.app('packets'); await p.click('.pk-tb [data-a=save]'); await u.sleep(150); await p.click('.dlg [type=submit]'); await u.sleep(200); },
  '06-ipv4-and-binary/bits': async (u, c, p) => { await u.app('subnets'); for (const k of [0, 1, 4, 6]) await p.locator('.sb-b').nth(k).click(); },
  '06-ipv4-and-binary/todec': (u) => drill(u, 'dec', 3), '06-ipv4-and-binary/tobin': (u) => drill(u, 'bin', 3),
  '07-masks-and-cidr/same': async (u, c, p) => { await u.app('subnets'); await p.click('.app-subnets [data-tab=calc]'); await p.fill('.app-subnets [aria-label="IP address"]', '10.20.4.21'); await p.fill('.app-subnets [aria-label="Mask"]', '25'); await p.press('.app-subnets [aria-label="Mask"]', 'Tab'); await p.fill('.app-subnets [aria-label="Another address"]', '10.20.4.140'); },
  '07-masks-and-cidr/drill1': async (u) => { await drill(u, 'mask', 3); await drill(u, 'len', 3); },
  '08-subnetting/four': async (u, c, p) => { await u.app('subnets'); await p.click('.app-subnets [data-tab=split]'); await cutB(u, 0, 0, 2); }, '08-subnetting/uneven': async (u, c, p) => { await u.app('subnets'); await p.click('.app-subnets [data-tab=split]'); await p.locator('.sb-acts button', { hasText: 'Start again' }).click(); await cutB(u, 0, 1, 2); },
  '08-subnetting/netaddr': (u) => drill(u, 'net', 3), '08-subnetting/bc': (u) => drill(u, 'bcast', 2), '08-subnetting/large': (u) => drill(u, 'need', 3), '08-subnetting/streak': (u) => drill(u, '', 5),
  '08-subnetting/plan': async (u, c, p) => { await u.app('subnets'); await p.click('.app-subnets [data-tab=plan]'); for (const [k, v] of Object.entries({ office: '10.20.8.0/25', ware: '10.20.8.128/26', gate: '10.20.8.192/28', line: '10.20.8.208/30' })) await p.fill(`.sb-pr [data-id=${k}]`, v); },
  '09-arp/ask': async (u, c, p) => { await u.app('packets'); await p.dblclick('.pk-ifs [data-if="pc1:eth0"]'); await u.app('terminal'); await u.t('ping -c 1 web01'); await u.app('packets'); await u.sleep(300); await pkt(u, 'Who has'); },
  '09-arp/middle': async (u, c, p) => { await u.app('terminal'); await u.t('ping -c 1 www.example'); await p.waitForFunction(() => __lab.state.test('arp(pc1, 10.20.4.1, guest1)')); await u.t('curl http://www.example/'); await lab(u); await p.click('.nl-tabs [data-tab=story]'); },
  '11-icmp/echo': async (u, c, p) => { await u.app('packets'); await p.dblclick('.pk-ifs [data-if="pc1:eth0"]'); await u.app('terminal'); await u.t('ping -c 1 www.example'); await u.app('packets'); await u.sleep(300); await pkt(u, 'Echo (ping) request'); },
  '14-wifi-security/pass': async (u) => { await dev(u, 'ap1'); await type(u, 'Password of Harbourline-Staff', 'violet-tractor-seven-moons'); },
  '14-wifi-security/wpa3': (u) => pick(u, 'ap1', 'Security of Harbourline-Staff', 'wpa2/wpa3'),
  '14-wifi-security/wps': (u) => tick(u, 'ap1', 'WPS of Harbourline-Staff'),
  '14-wifi-security/join': async (u) => { await u.app('terminal'); await u.t('nmcli dev wifi connect Harbourline-Staff password violet-tractor-seven-moons'); await u.t('curl http://web01/'); },
  '14-wifi-security/marcus': (u, c, p) => typeIn(p, 'lap3', 'nmcli dev wifi connect Harbourline-Staff password violet-tractor-seven-moons'),
  '14-wifi-security/wep': async (u) => { await pick(u, 'ap2', 'Security of HL-Scanner', 'wpa2'); await type(u, 'Password of HL-Scanner', 'copper-lantern-42-owls'); },
  '14-wifi-security/vlan': async (u) => { await dev(u, 'ap1'); await type(u, 'VLAN of Harbourline-Guest', '30'); await u.sleep(1500); },
  '14-wifi-security/isolate': (u) => tick(u, 'ap1', 'Client isolation of Harbourline-Guest'),
  '14-wifi-security/owe': (u) => pick(u, 'ap1', 'Security of Harbourline-Guest', 'owe'),
  '16-case-file/rep': (u) => report(u, [['At what time did the device appear?', '23:40'], ['Which MAC address does it have?', '0a:5e:07:c4:11:e7'], ['Where is it plugged in?', 'Pilot room'], ['Which file did it take?', '/plans/berths.csv'], ['To which address did it send the data?', '203.0.113.77'], ['What happens to the device now?', 'It stays as it is, cut off from the network, until the responsible people take it'], ['What would have prevented it?', 'Unused sockets switched off, and a password for the berth plan']]),
};
void report;
