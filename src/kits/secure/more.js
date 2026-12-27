// Tools of single labs, joined into the commands of the kit.
import { pkgTools } from './pkg.js';
import { node } from './nodecmd.js';
import { openssl as full } from '../crypto/openssl.js'; import { commands as web } from '../web/index.js';
const openssl = (c) => (['s_client', 'x509', 'version', undefined].includes(c.args[0]) ? web.openssl(c) : full(c)); // the kit "web" knows connections, the kit "crypto" everything else
export const more = { ...pkgTools, node, openssl };
