// The parts of the kit besides netfilter. Each may have: any(h, cfg, m) for every device, host(h, cfg, m) for Linux, files(h, m, cfg), net(net, m, d), clone(from, to), cloned(net, copy), commands, atoms, apps, css, man
import { part as firewalld } from './firewalld.js'; import { part as logs } from './logs.js';
import { part as sea } from './sea-net.js';
import { part as wg } from './wg.js';
import { part as squid } from './squid.js';
import { part as haproxy } from './haproxy.js';
import { part as ids } from './ids.js';
import { part as ipsec } from './ipsec.js';
import { part as gate } from './gate.js';
export const PARTS = [firewalld, logs, sea, wg, squid, haproxy, ids, ipsec, gate];
