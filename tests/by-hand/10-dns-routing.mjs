// Tasks of "DNS, DHCP, NAT and routing" that are done with the mouse.
import { pkt, filt, dev, power, lab } from './08-networking.mjs';
const open = async (u, p) => { await u.p.evaluate((p) => __lab.desk.open('packets', { path: p }), p); await u.sleep(500); };
export default {
  '02-following-a-lookup/packets': async (u) => { await open(u, '/srv/captures/lookup.pcap'); await pkt(u, 'DNS'); },
};
void open; void filt; void dev; void power; void lab;
