// The windows of the network kit and their style.
import netlab from './ui-lab.js'; import packets from './ui-packets.js'; import subnets from './ui-subnets.js'; import air from './ui-air.js'; import ports, { css as c3 } from './ui-ports.js'; import { css as c1 } from './ui-css.js'; import { css as c2 } from './ui-flow.js';
export const css = c1 + c2 + c3;
export const apps = { netlab, packets, subnets, air, ports };
