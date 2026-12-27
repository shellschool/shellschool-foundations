// Puts the parts together: everybody imports Proc from here.
import { Proc, wire } from './host.js'; import * as io from './io.js'; import * as ty from './types.js';
wire({ open: io.open, encode: ty.encode, oserr: ty.oserr });
export * from './host.js'; export { io, ty }; void Proc;
