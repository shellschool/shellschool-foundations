// Tasks of TCP, UDP and ports that are done with the mouse, or with two windows at once.
import { report, typeIn } from '../auto.mjs'; import { pkt, filt, lab, dev, btn, js, api } from './08-networking.mjs';
const trainer = async (u, kind, n) => { await u.app('ports'); await u.p.click('.app-ports [data-tab=drill]'); await u.p.click(`.app-ports .pz-k [data-k="${kind}"]`); for (let i = 0; i < n; i++) { const a = await u.p.evaluate(() => __lab.desk.wm.wins.find((x) => x.app === 'ports').inst.api.q().a); if (kind === 'range') await u.p.click(`.pz-r [data-r=${a}]`); else { await u.p.fill('.pz-i', a); await u.p.press('.pz-i', 'Enter'); } await u.sleep(60); await u.p.click('.pz-q [data-a=next]'); await u.sleep(40); } };
// a command that stays open in its window, and the end of it
const hold = async (u, app, line) => { await u.app(app); await u.p.waitForSelector(`.app-${app} .t-in`); await u.p.focus(`.app-${app} .t-in`); await u.p.keyboard.type(line); await u.p.keyboard.press('Enter'); await u.sleep(500); }; const stop = async (u, app) => { await u.app(app); await u.p.focus(`.app-${app} .t-in`).catch(() => {}); await u.p.keyboard.press('Control+c'); await u.sleep(300); };
const rec = async (u) => { await u.app('packets'); await u.p.dblclick('.pk-ifs [data-if="pc1:eth0"]'); }; const term = async (u, ...L) => { await u.app('terminal'); for (const x of L) await u.t(x); }; const see = async (u, ...T) => { await u.app('packets'); await u.sleep(300); for (const t of T) await pkt(u, t); }; const stat = async (u, t) => { await u.app('packets'); await u.p.keyboard.press('Escape'); await u.p.click('.pk-m button:has-text("Statistics")'); await u.p.click(`.ctx button:has-text("${t}")`); await u.sleep(250); };
export { hold, stop, trainer, rec, term, see, stat };
void report; void typeIn; void pkt; void filt; void lab; void dev; void btn; void js; void api;
export default {
  '01-ports/ranges': (u) => trainer(u, 'range', 5),
  '01-ports/train': async (u) => { await trainer(u, 'num', 5); await trainer(u, 'name', 5); },
  '02-sockets/open': (u) => hold(u, 'terminal', 'nc web01 7000'), '02-sockets/second': (u) => hold(u, 'pc2', 'nc web01 7000'), '02-sockets/leave': async (u) => { await stop(u, 'pc2'); await stop(u, 'terminal'); },
  '02-sockets/own': async (u) => { await hold(u, 'terminal', 'nc -p 40100 web01 7000'); await stop(u, 'terminal'); },
  '03-udp/send': async (u) => { await rec(u); await term(u, 'echo "pier 4" | nc -u radio1 5000'); await see(u, 'Len=7'); },
  '03-udp/compare': async (u) => { await term(u, 'echo "pier 4" | nc -N radio1 5000'); await stat(u, 'Conversations'); await u.p.click('.pk-seg [data-k=tcp]'); await u.sleep(100); await u.p.keyboard.press('Escape'); },
  '04-handshake/syn': async (u) => { await rec(u); await term(u, 'curl http://web01/'); await see(u, '[SYN]'); }, '04-handshake/flow': async (u) => { await stat(u, 'Flow Graph'); await u.p.click('.pk-seg [data-k=all]'); await u.p.click('.pk-dlg .pk-dh button'); },
  '04-handshake/refused': async (u) => { await term(u, 'nc -zv web01 3306'); await see(u, '[RST, ACK]'); }, '04-handshake/filter': (u) => filt(u, 'tcp.flags.syn == 1 && tcp.flags.ack == 0'),
  '05-header/raw': async (u) => { await rec(u); await term(u, 'curl -O http://web01/plans.txt'); await see(u, '[SYN]'); await api(u, 'packets', 'sel', 'tcp.seq_raw'); }, '05-header/follow': async (u, c, p) => { await u.app('packets'); await p.locator('.pk-r', { hasText: 'GET' }).first().click({ button: 'right' }); await p.click('.ctx button:has-text("Follow")'); await u.sleep(200); },
  '06-closing/fin': async (u) => { await rec(u); await term(u, 'curl http://web01/'); await see(u, '[FIN, ACK]'); }, '06-closing/chat': async (u, c, p) => { await hold(u, 'terminal', 'nc web01 7000'); await typeIn(p, 'web01', 'sudo ss -K dst 10.20.4.21'); await u.app('terminal'); await u.sleep(300); },
};
