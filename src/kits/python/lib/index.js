// The standard library. Each entry is a function (vm, host) => module, or { py: 'text of the module' }.
import base from './base.js'; import re from './re.js'; import data from './data.js'; import PY from './py.js'; import PY2 from './py2.js'; import osys from './osys.js'; import net from './net.js';
export const LIBS = { ...base, ...data, ...osys, ...net, re }; for (const [k, v] of Object.entries({ ...PY, ...PY2 })) LIBS[k] = { py: v };
