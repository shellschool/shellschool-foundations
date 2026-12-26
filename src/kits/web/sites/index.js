// The sites that a lab can switch on with "web: { sites: [...] }". Each entry is a function (options, net) => definition or list of definitions, see ../server.js.
// Another kit can add its own: import { SITES } from '../web/sites/index.js'; SITES.bank = (o, net) => ({ ... });
import shop from './shop.js'; import echo, { api, www } from './echo.js'; import { desk, port, drop, track, depot, wall, oldwall, badcerts, quote, prizes, gateway } from './more.js';
// A shared cache in front of the shop: edge.harbourline.lab passes requests on to shop.harbourline.lab
const edge = (o = {}) => gateway({ name: 'edge', title: 'The shop, through the CDN', hosts: ['edge.harbourline.lab'], ip: '10.20.4.45', tls: { cn: 'edge.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, server: 'edge-cache/2.1', rtt: 6, cache: true, pool: [{ host: 'shop.harbourline.lab', port: 443, tls: true }], rewriteHost: 'shop.harbourline.lab', id: 'edge01', ...o });
export const SITES = { shop, echo, api, www, desk, port, drop, track, depot, wall, oldwall, badcerts, quote, prizes, edge };
