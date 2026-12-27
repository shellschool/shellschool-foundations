// The sites that a lab can switch on with "web: { sites: [...] }". Each entry is a function (options, net) => definition or list of definitions, see ../server.js.
// Another kit can add its own: import { SITES } from '../web/sites/index.js'; SITES.bank = (o, net) => ({ ... });
import { CSS } from './look.js'; import shop from './shop.js'; import echo, { api, www } from './echo.js'; import { desk, port, drop, track, depot, wall, oldwall, badcerts, quote, prizes, gateway } from './more.js';
// A shared cache in front of the shop: edge.harbourline.lab passes requests on to shop.harbourline.lab
const edge = (o = {}) => gateway({ name: 'edge', title: 'The shop, through the CDN', hosts: ['edge.harbourline.lab'], ip: '10.20.4.45', tls: { cn: 'edge.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, server: 'edge-cache/2.1', rtt: 6, cache: true, pool: [{ host: 'shop.harbourline.lab', port: 443, tls: true }], rewriteHost: 'shop.harbourline.lab', id: 'edge01', ...o });
const styled = (f) => (o, net) => { const d = f(o, net); for (const x of [d].flat()) x.files = { '/style.css': { body: CSS, cache: 'public, max-age=3600' }, ...x.files }; return d; }; // the shared style sheet
export const SITES = { shop, api, www, edge, ...Object.fromEntries(Object.entries({ echo, desk, port, drop, track, depot, wall, oldwall, badcerts, quote, prizes }).map(([k, f]) => [k, styled(f)])) };
