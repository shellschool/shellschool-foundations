// Tools for writing Python modules in JavaScript.
import { T, PyClass, PyDict, PyModule, PyTuple, PyObj, PyBuiltin, PyErr, raise, mkexc } from '../obj.js';
import { bi, sg } from '../vm.js';
export { bi, sg };
export const mod = (name, o = {}, doc = null) => { const m = new PyModule(name); m.d.set('__doc__', doc); fill(m, o); return m; };
export const fill = (m, o) => { for (const [k, v] of Object.entries(o)) { if (v instanceof PyBuiltin && !v.owner && !v.mod) v.mod = m.name; if (v instanceof PyClass && v.mod === 'builtins' && !T[v.name]) v.mod = m.name; m.d.set(k, v); } return m; };
// { name: ['a b=None', ([a, b], vm) => ...] } to functions
export const fns = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? sg(k, v[0], v[1], v[2]) : v]));
export function klass(name, module, { make, m = {}, get = {}, set = {}, base = T.object, free, stat = {} } = {}) { // a class whose objects are made in JavaScript
  const c = new PyClass(name, [base], { native: false, mod: module, alloc: null }); c.kit = true; // its methods count like those of a class of the learner
  if (make) c.make = sg(name, make[0], make[1], make[2]);
  for (const [k, v] of Object.entries(m)) { const f = sg(k, 'self ' + v[0], v[1], v[2]); f.owner = c; c.d.set(k, f); } for (const [k, v] of Object.entries(stat)) { const f = sg(k, v[0], v[1], v[2]); f.stat = true; f.owner = c; c.d.set(k, f); } c.gs = get; c.ss = set; c.free = free; return c;
}
export const inst = (c, o = {}) => { const x = new PyObj(c); if (c.free) x.free = true; return Object.assign(x, o); };
export const exc = (name, module, base = T.Exception) => { const c = new PyClass(name, [base], { native: true, mod: module, alloc: base.alloc }); return c; };
export const dict = (o) => PyDict.of(o);
export const throwE = (c, ...a) => { throw new PyErr(mkexc(c, ...a)); };
// a named tuple of the standard library, like os.stat_result
export function ntuple(name, module, fields, extra = {}) { const c = new PyClass(name, [T.tuple], { native: true, mod: module, alloc: null }); c.gs = { ...Object.fromEntries(fields.map((f, i) => [f, (o) => o.a[i]])), ...extra }; c.d.set('_fields', new PyTuple(fields)); return (a, o = {}) => { const t = new PyTuple(a); t.cls = c; Object.assign(t, o); t.rep = null; Object.defineProperty(t, 'rep', { value: o.rep ?? (() => `${module === 'builtins' ? '' : module + '.'}${name}(${fields.slice(0, o.show ?? 99).map((f, i) => `${f}=${reprOf(a[i])}`).join(', ')})`) }); return t; }; }
let reprOf = String; export const setRepr = (f) => { reprOf = f; };
// lines of the real standard library that a traceback shows above an error: [file, line, function, text, from, to]
export const trail = (e, L) => { e.exc.tb = [...L.map(([f, l, name, text, a, b]) => { const col = a === undefined ? 0 : text.indexOf(a); return { code: { file: f[0] === '<' ? f : '/usr/lib/python3.12/' + f, name, src: text ? Object.assign([], { [l - 1]: '    ' + text }) : null, vars: [], cells: [], first: l }, pos: a === undefined ? [l, 4, l, 4 + (text ?? '').length] : [l, 4 + col, l, 4 + col + (b ?? a).length] }; }), ...(e.exc.tb ?? [])]; return e; };
export { raise, T };
