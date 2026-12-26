import terminal from './terminal.js'; import files from './files.js'; import editor from './editor.js'; import guide from './guide.js'; import perms from './perms.js'; import report from './report.js';
import builder from './builder.js'; import bits from './bits.js'; import hex from './hex.js'; import cpu from './cpu.js'; import cache from './cache.js'; import memory from './memory.js'; import sched from './sched.js'; import taskmgr from './taskmgr.js'; import trace, { weather, freeram } from './trace.js'; import disk from './disk.js';
import planner from './planner.js'; import logview from './logview.js';
// Kits add their own windows here while a lab uses them (core/kits.js)
export const APPS = { planner, logview, terminal, files, editor, guide, perms, report, builder, bits, hex, cpu, cache, memory, sched, taskmgr, trace, weather, freeram, disk };
