// The standard library. Each entry is a function (vm, host) => module, or { py: 'text of the module' }.
import base from './base.js'; import re from './re.js';
export const LIBS = { ...base, re };
