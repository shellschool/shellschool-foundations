// What the mouse and a second window do in the browser, as calls to the simulator, so that the labs of module 9 can be played in Node. The real clicks are in tests/by-hand/09-tcp-udp.mjs
const S = (o) => (l) => { for (const [k, v] of Object.entries(o)) l.st.kv[k] = v; }; const both = (...F) => async (l) => { for (const f of F) await f(l); }; const run = (c, app) => (l) => l.run(c, app);
export { S, both, run };
export const SEE = {};
export const NODE = {
  '01-ports/ranges': S({ 'ports.range': 5, 'ports.right': 5 }), '01-ports/train': S({ 'ports.num': 5, 'ports.name': 5 }),
};
