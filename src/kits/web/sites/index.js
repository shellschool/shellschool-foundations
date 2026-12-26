// The sites that a lab can switch on with "web: { sites: [...] }". Each entry is a function (options, net) => definition, see ../server.js.
// Another kit can add its own: import { SITES } from '../web/sites/index.js'; SITES.bank = (o, net) => ({ ... });
import shop from './shop.js'; import echo, { api, www } from './echo.js';
export const SITES = { shop, echo, api, www };
