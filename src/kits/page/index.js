// Kit "page": what happens inside a web page. Needs the kit "web":  kits: [web, page]
//
//   Tidebrowser gets full DevTools: Elements (tree, styles, computed, event listeners), Console, Sources (breakpoints, stepping, scope, call stack, watch, pretty print, source maps),
//   Network and Application. The scripts of every page run in a machine of our own (parse.js, run.js), so that they can really be stopped. They use the real objects of the browser.
//   Window "pad": Script Pad, an editor and a console for real JavaScript in a worker without network, with a time limit.
//
// In lab.yaml:
//   desktop:
//     kits: [web, page]
//     apps: [tide, pad, terminal, editor, files, guide]
//     web: {sites: [{use: mine}, notice, ...], start: https://...}        sites of this kit: sites/index.js
//     page:
//       probes: {name: "expression"}     looked at inside the page after every change. The note probe.name holds the value (true for objects). $() is not there, write document.querySelector. peek('x') gives a let or const of the scripts
//       pad: {files: [{name, id, code, tests: [{t: expression, want: value}, {out: text, later: true}, {throws: expression, want: text}]}]}       all tests right: note pad.<id>
//       uncaught: true                   "Pause on uncaught exceptions" is on at the start
//
// Notes for conditions:
//   el.tab, el.events, el.sel, dev.edited (name of the attribute, text or html), dev.deleted (tag), dev.style (property), dev.picked, dev.search, dev.found
//   console.ran, console.result, con.error, con.open (preview of the value that was unfolded), console.log / warn / error (newest message)
//   src.file (name of the file that is open), src.pretty, dbg.stop ("app.js:12"), dbg.stops (how many), dbg.paused (breakpoint, step, debugger, exception, event, fetch), dbg.was.<reason> (place where it stopped for this reason, stays), dbg.at, dbg.fn, dbg.over, dbg.into, dbg.out, dbg.resume, dbg.set (variable), dbg.watch, dbg.cond, dbg.log, dbg.frame, dbg.fetch, dbg.events, dbg.uncaught
//   rules(pieces|total|clear|encode|notice|all)   the functions in ~/orders/server/rules.js (site "orders") or ~/guests/server/search.js (site "guests") do what they must
//   probe.<name>, pad.<id>, pad.ran, pad.said, pad.error, pad.loop
import { Engine } from './engine.js'; import { PANELS, ready } from './apps/panels.js'; import pad from './apps/pad.js'; import css from './css.js'; import './sites/index.js'; import './sites/notice.js'; import './sites/parcel.js'; import './sites/duty.js'; import './sites/yard.js'; import './sites/signal.js'; import './sites/berths.js'; import './sites/quotes.js'; import './sites/portal/site.js'; import { rules, rulesTest } from './sites/orders.js'; import './sites/fair.js';
export const apps = { pad }; import { openssl, base64 } from './openssl.js'; export const commands = { 'rules-test': rulesTest, openssl, base64 }; export const atoms = { rules };
export const man = `\n#Network\nrules-test|test the server program of this lab|rules-test||rules-test~Calls the functions in ~/orders/server/rules.js or ~/guests/server/search.js with good and bad values, and says what is right\n`; export { css };
export function setup(m, d) { const net = m.web; if (!net) throw new Error('The kit "page" needs the kit "web"'); const E = new Engine(net, d.page ?? {}, (k, v) => net.ui.tide?.S?.set(k, v)); net.engine = E; net.ui.panels = PANELS; net.ui.devtools = (dv) => { dv.T.dock = (on) => dv.T.tab.view.closest('.app').classList.toggle('dockr', !!on); ready(dv); }; }
