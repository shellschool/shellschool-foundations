import { WebNet, adoptOld } from './net.js'; import { commands } from './commands.js';
export { commands };
export function setup(m, d) { const net = new WebNet(m, d.web ?? {}); m.web = net; m.net.web = net; adoptOld(net); }
