// Tasks of TCP, UDP and ports that are done with the mouse, or with two windows at once.
import { report, typeIn } from '../auto.mjs'; import { pkt, filt, lab, dev, btn, js, api } from './08-networking.mjs';
const trainer = async (u, kind, n) => { await u.app('ports'); await u.p.click('.app-ports [data-tab=drill]'); await u.p.click(`.app-ports .pz-k [data-k="${kind}"]`); for (let i = 0; i < n; i++) { const a = await u.p.evaluate(() => __lab.desk.wm.wins.find((x) => x.app === 'ports').inst.api.q().a); if (kind === 'range') await u.p.click(`.pz-r [data-r=${a}]`); else { await u.p.fill('.pz-i', a); await u.p.press('.pz-i', 'Enter'); } await u.sleep(60); await u.p.click('.pz-q [data-a=next]'); await u.sleep(40); } };
void report; void typeIn; void pkt; void filt; void lab; void dev; void btn; void js; void api;
export default {
  '01-ports/ranges': (u) => trainer(u, 'range', 5),
  '01-ports/train': async (u) => { await trainer(u, 'num', 5); await trainer(u, 'name', 5); },
};
