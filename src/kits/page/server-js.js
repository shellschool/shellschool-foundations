// The learner's JavaScript on the "server" of a site: small functions in a file of the lab computer.
// It never runs in the lab page. Every request gets a new worker inside a locked frame of its own origin (no network, no storage, no access to the page). There, our own machine (run.js) runs the text, without eval.
// Text goes in, text comes out: the lab page only reads JSON, so nothing that the program changes, not even a built-in object, can reach the site.
//   const S = await readServer(machine, path, [['check', order], ['total', order]]);      S.error: the file does not run      S.get(0): the value of the first call, or it throws what the call has thrown
import { PARSER } from './parse.js'; import { RUNNER } from './run.js';
// what runs in the worker. One function without anything from outside
export function SERVE(self, P, RUN) {
  const send = self.postMessage.bind(self), J = JSON, str = J.stringify, read = J.parse; const line = (t, at) => t.slice(0, at ?? 0).split('\n').length; const say = (e) => (e && typeof e === 'object' && 'message' in e ? `${e.name ?? 'Error'}: ${e.message}` : String(e)); const pack = (v) => (typeof v === 'number' && !Number.isFinite(v) ? { n: String(v) } : v === undefined || typeof v === 'function' || typeof v === 'symbol' ? { u: 1 } : { v });
  self.onmessage = (ev) => {
    const { code, name, calls } = read(ev.data); const src = code.replace(/^(\s*)export\s+(?=(async\s+)?(function|const|let|class)\b)/gm, '$1'); const out = []; let bad = null; const at = (w) => ` (${name}, line ${line(src, w?.at)})`;
    try {
      const G = { undefined, NaN, Infinity, Number, String, Boolean, Array, Math, JSON, Date, Set, Map, RegExp, Error, TypeError, RangeError, SyntaxError, ReferenceError, EvalError, Object, Symbol, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, URL: self.URL, structuredClone: self.structuredClone, console: { log() {}, error() {}, warn() {}, info() {} } };
      const M = RUN(P, { closed: true, limit: 400, global: G, error: (e, w) => { bad ??= say(e) + at(w); }, paused() {} }); M.on = false; M.run({ id: name, url: name, text: src, strict: true }, src);
      if (!bad) for (const [f, ...a] of calls) { const F = M.peek(f); if (typeof F !== 'function') { out.push({ e: `${name} has no function ${f}` }); continue; } try { out.push(pack(F(...read(str(a))))); } catch (e) { out.push({ e: say(e) + at(M.place(e)) }); } }
    } catch (e) { bad = say(e); }
    let t; try { t = str({ bad, out }); } catch (e) { t = str({ bad: say(e), out: [] }); } send(typeof t === 'string' && t.length < 2e6 ? t : '{"bad":"The answer is too large","out":[]}');
  };
}
const TEXT = () => `(${SERVE.toString()})(self, (${PARSER.toString()})(), ${RUNNER.toString()});`; const LIMIT = 8000;
const POLICY = "default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:";
export const FRAME = () => `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${POLICY}"><script>
var src = URL.createObjectURL(new Blob([${JSON.stringify(TEXT()).replace(/</g, '\\u003c')}], { type: 'text/javascript' }));
onmessage = function (e) { if (e.source !== parent || typeof e.data !== 'string') return; var id = JSON.parse(e.data).id, w = new Worker(src), t; var end = function (x) { clearTimeout(t); w.terminate(); parent.postMessage(JSON.stringify({ server: id, text: x }), '*'); }; w.onmessage = function (m) { end(typeof m.data === 'string' ? m.data : ''); }; w.onerror = function () { end(''); }; t = setTimeout(function () { end('{"bad":"The program ran for too long","out":[]}'); }, ${LIMIT}); w.postMessage(e.data); };
parent.postMessage('{"serverReady":1}', '*');
</script>`;
let box = null, seq = 0; const open = new Map();
function frame() { // one hidden frame for all requests
  if (box?.el.isConnected) return box; const el = document.createElement('iframe'); el.setAttribute('sandbox', 'allow-scripts'); el.title = 'Sandbox'; el.style.display = 'none'; el.srcdoc = FRAME(); let ok; box = { el, ready: new Promise((r) => { ok = r; }) }; const mine = box;
  addEventListener('message', (e) => { if (e.source !== el.contentWindow || typeof e.data !== 'string') return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.serverReady) { ok(); return; } const f = open.get(m.server); open.delete(m.server); f?.(String(m.text ?? '')); }); document.body.append(el); return mine;
}
// SERVER.run(text of a question) gives the text of the answer. The tests in node put their own in, with a context of node in place of the worker
export const SERVER = { run: async (q) => { const b = frame(); await b.ready; const id = ++seq; return new Promise((ok) => { open.set(id, ok); b.el.contentWindow.postMessage(q.replace('{', `{"id":${id},`), '*'); setTimeout(() => { if (open.delete(id)) ok('{"bad":"The program did not answer","out":[]}'); }, LIMIT + 4000); }); } };
export async function server(code, name, calls = []) {
  let A; try { A = JSON.parse(await SERVER.run(JSON.stringify({ code, name, calls }))); } catch { A = null; } const L = Array.isArray(A?.out) ? A.out : []; const bad = !A ? `${name} did not answer` : A.bad ? String(A.bad) : null;
  return { error: bad, get: (i) => { if (bad) throw new Error(bad); const x = L[i]; if (!x || typeof x !== 'object') throw new Error(`${name} did not answer`); if (x.e !== undefined) throw new Error(String(x.e)); return x.u ? undefined : x.n !== undefined ? Number(x.n) : x.v; } };
}
export const readServer = async (m, path, calls) => { const n = m?.vfs?.tryGet(path); if (n?.t !== 'f') return { error: `${path} is missing`, get() { throw new Error(`${path} is missing`); } }; return server(String(n.data), path.split('/').pop(), calls); };
