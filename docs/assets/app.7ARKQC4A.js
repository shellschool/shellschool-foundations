import {
  APPS
} from "./chunk.NLTW3Z5R.js";
import {
  buildWS
} from "./chunk.XWP3SNGL.js";
import {
  BOOKS,
  TITLES,
  anim,
  appIcon,
  bookOf,
  calm,
  clamp,
  clear,
  drag,
  full,
  guideView,
  h,
  line,
  linuxFor,
  play,
  s,
  setSound,
  small,
  soundOn,
  store,
  sudoMay
} from "./chunk.J4QVILYA.js";
import "./chunk.4JNDEQTB.js";
import {
  CATS,
  MAN,
  cmds,
  modeStr,
  readMan,
  strftime
} from "./chunk.2IBW3SJL.js";
import "./chunk.AS3VMXOQ.js";

// src/gen/load.js
var MODULES = { "01-how-computers-work": () => import("./01-how-computers-work.W2WEVCG7.js"), "02-linux-101": () => import("./02-linux-101.RJNX4RJG.js"), "03-linux-administration": () => import("./03-linux-administration.X3KR3LD5.js"), "04-windows-101": () => import("./04-windows-101.5B46ZYQS.js"), "08-networking": () => import("./08-networking.HA5T2ZZU.js") };
var KITS = { "net": () => import("./net.WHJJTKCQ.js"), "win": () => import("./win.RY2KCSCU.js") };

// src/core/kits.js
var on = [];
var undo = [];
var put = (o, add) => {
  for (const [k, v] of Object.entries(add ?? {})) {
    const had = Object.hasOwn(o, k), old = o[k];
    undo.push(() => {
      if (had) o[k] = old;
      else delete o[k];
    });
    o[k] = v;
  }
};
async function useKits(d) {
  const names = [.../* @__PURE__ */ new Set([...KITS[d.machine] ? [d.machine] : [], ...d.kits ?? []])];
  const L = await Promise.all(names.map((n) => KITS[n]()));
  on = names.map((n, i) => ({ name: n, ...L[i] }));
  for (const k of on) {
    put(APPS, k.apps);
    put(cmds, k.commands);
    if (k.man) put(MAN, readMan(k.man));
    if (k.css) {
      const s2 = document.createElement("style");
      s2.textContent = k.css;
      document.head.append(s2);
      undo.push(() => s2.remove());
    }
  }
}
function dropKits() {
  for (const f of undo.reverse()) f();
  undo = [];
  on = [];
}
var kitMachine = (d) => on.find((k) => k.name === d.machine)?.machine?.(d) ?? null;
var kitSetup = (m, d) => {
  for (const k of on) if (k.name !== d.machine) k.setup?.(m, d);
};
var kitAtom = (n) => on.find((k) => k.atoms?.[n])?.atoms[n] ?? null;

// src/core/labstate.js
var LabState = class {
  constructor(lab, machine, done = {}) {
    this.lab = lab;
    this.machine = machine;
    this.kv = {};
    this.lines = [];
    this.sets = { ran: /* @__PURE__ */ new Set(), read: /* @__PURE__ */ new Set(), wrote: /* @__PURE__ */ new Set(), listed: /* @__PURE__ */ new Set(), cwd: /* @__PURE__ */ new Set(), app: /* @__PURE__ */ new Set(), killed: /* @__PURE__ */ new Set(), man: /* @__PURE__ */ new Set(), egg: /* @__PURE__ */ new Set(), sudo: /* @__PURE__ */ new Set() };
    this.done = { ...done };
    this.listeners = /* @__PURE__ */ new Set();
    this.queued = false;
    this.stopped = false;
  }
  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit(t, ...a) {
    for (const f of [...this.listeners]) f(t, ...a);
  }
  set(k, v = true) {
    if (this.kv[k] === v) return;
    this.kv[k] = v;
    this.emit("set", k, v);
    this.poke();
  }
  inc(k, n = 1) {
    this.kv[k] = (this.kv[k] ?? 0) + n;
    this.poke();
  }
  note(type, ...a) {
    const S = this.sets;
    if (type === "line") {
      this.lines.push({ s: a[0], code: a[1] });
      this.fresh = this.lines.at(-1);
      if (this.lines.length > 500) this.lines.shift();
    } else if (type === "ran") {
      if (a[2] === 0) S.ran.add(a[0]);
      this.emit("command", a[0], a[2]);
    } else if (type === "read" || type === "wrote" || type === "listed" || type === "app" || type === "man" || type === "sudo") S[type].add(a[0]);
    else if (type === "cwd") S.cwd.add(a[0]);
    else if (type === "killed") {
      S.killed.add(String(a[0]));
    } else if (type === "egg" || type === "open-link") {
      this.emit(type, ...a);
      return;
    } else {
      this.kv[type] = a[0] ?? true;
      this.emit("set", type, this.kv[type]);
    }
    this.poke();
  }
  poke() {
    if (this.queued || this.stopped) return;
    this.queued = true;
    queueMicrotask(() => {
      this.queued = false;
      if (!this.stopped) this.evaluate();
    });
  }
  evaluate() {
    for (const r of [...this.lab.rabbits ?? [], ...this.lab.anywhere ?? []]) {
      if (!r.when || this.sets.egg.has(r.id)) continue;
      let ok = false;
      try {
        ok = this.test(r.when);
      } catch (e) {
        console.warn("rabbit", r.id, e);
      }
      if (ok) {
        this.sets.egg.add(r.id);
        this.emit("egg", r.id, true);
      }
    }
    let ch = false;
    for (const c of this.lab.checks) {
      if (this.done[c.id] || c.type === "answer_submitted" || c.type === "flag_submitted") continue;
      if (c.after && !this.done[c.after]) continue;
      let ok = false;
      try {
        ok = this.test(c.condition);
      } catch (e) {
        console.warn("check", c.id, e);
      }
      if (ok) {
        this.finish(c, false);
        ch = true;
      }
    }
    if (ch) this.poke();
    else {
      this.emit("idle", this.fresh);
      this.fresh = null;
    }
  }
  tip(c, line2) {
    if (!c || this.done[c.id]) return null;
    const N = c.near ?? [];
    const s2 = line2?.s.trim();
    if (s2) {
      for (const n of N) if (n.k === "cmd" && new RegExp(n.re, n.fl).test(s2)) return n.html;
    }
    for (const n of N) if (n.k === "if") {
      let ok = false;
      try {
        ok = this.test(n.cond);
      } catch (e) {
        console.warn("tip", c.id, e);
      }
      if (ok) return n.html;
    }
    if (s2 && !["answer_submitted", "flag_submitted"].includes(c.type)) {
      for (const n of N) if (n.k === "prog" && new RegExp(`(^|[|;&]\\s*|sudo )${n.name}\\b`).test(s2)) return line2.code ? `<code>${n.name}</code> is the right command, but it reported a problem. Read the last line it printed.` : `<code>${n.name}</code> is the right command. Compare the options and the path with the task once more.`;
    }
    return null;
  }
  finish(c, poke = true) {
    if (this.done[c.id]) return;
    this.done[c.id] = Date.now();
    this.emit("check", c);
    if (this.lab.checks.every((x) => this.done[x.id] || x.required === false)) this.emit("solved");
    if (poke) this.poke();
  }
  answer(c, text) {
    const norm = (x) => (c.exact_case ? String(x).trim() : String(x).trim().toLowerCase()).replace(/\s+/g, " ").replace(/^["'`]|["'`.]$/g, "");
    let ok;
    if (c.type === "flag_submitted") {
      const f = this.lab.flags.find((x) => x.id === c.flag_id);
      ok = text.trim() === f.value;
    } else {
      const v = norm(text);
      ok = c.accept.some((a) => /^\/.*\/[a-z]*$/.test(a) ? new RegExp(a.slice(1, a.lastIndexOf("/")), "i").test(v) : norm(a) === v);
    }
    if (ok) this.finish(c);
    else {
      const nt = norm(text);
      this.lastTip = (c.near ?? []).find((n) => n.k === "ans" && norm(n.v) === nt)?.html ?? null;
    }
    return ok;
  }
  test(expr) {
    return split(expr, " || ").some((o) => split(o, " && ").every((a) => this.atom(a.trim())));
  }
  atom(a) {
    if (a[0] === "!") return !this.atom(a.slice(1).trim());
    if (a[0] === "(" && a.at(-1) === ")") return this.test(a.slice(1, -1));
    const V = this.machine?.vfs;
    const m = /^(\w+)\((.*)\)$/s.exec(a);
    if (m) {
      const f = m[1];
      const K = kitAtom(f);
      if (K) return !!K(this.machine, m[2], this);
      const [p, q] = args(m[2]);
      const n = () => V.tryGet(p);
      const re = (x) => {
        const i = x.lastIndexOf("/");
        return new RegExp(x.slice(1, i), x.slice(i + 1));
      };
      switch (f) {
        case "typed":
          return this.lines.some((l) => l.code === 0 && re(m[2]).test(l.s));
        case "tried":
          return this.lines.some((l) => re(m[2]).test(l.s));
        case "ran":
        case "read":
        case "wrote":
        case "listed":
        case "app":
        case "killed":
        case "man":
        case "cwd":
        case "sudo":
          return this.sets[f].has(p);
        case "at":
          return this.machine.sh?.cwd === p;
        case "exists":
          return !!n();
        case "gone":
          return !V.tryGet(p, { follow: false });
        case "isdir":
          return n()?.t === "d";
        case "islink":
          return V.tryGet(p, { follow: false })?.t === "l";
        case "mode":
          return !!n() && n().mode === parseInt(q, 8);
        case "perm":
          return !!n() && modeStr(n()).slice(1) === q;
        case "owner":
          return !!n() && (q.includes(":") ? `${n().u}:${n().g}` === q : n().u === q);
        case "has":
          return !!n() && n().t === "f" && re(m[2].slice(m[2].indexOf(",") + 1).trim()).test(n().data);
        case "same":
          return !!n() && n().data === V.tryGet(q)?.data;
        case "active":
          return !!V.sys?.isActive(full(p));
        case "failed":
          return V.sys?.st(full(p)).active === "failed";
        case "enabled":
          return V.sys?.enabled(full(p)) === "enabled";
        case "masked":
          return V.sys?.enabled(full(p)) === "masked";
        case "mounted":
          return !!V.sys?.mounts.some((x) => x.at === p);
        case "listen":
          return this.machine.net.listen.some((x) => x.port === +p);
        case "account":
          return !!this.machine.users[p];
        case "member":
          return !!this.machine.users[p]?.groups.includes(q);
        case "locked":
          return !!this.machine.users[p]?.locked;
        case "crontab":
          return re(m[2].slice(m[2].indexOf(",") + 1).trim()).test(V.tryGet("/var/spool/cron/crontabs/" + p)?.data.replace(/^\s*#.*$/gm, "") ?? "");
        case "journal":
          return !!V.sys?.journal.some((e) => re(m[2]).test(e.id + ": " + e.msg));
        case "pkg": {
          const x = V.sys?.pkgs?.[p];
          return !!x && ({ hold: !!x.hold, installed: x.st === "ii", gone: x.st === "un", rc: x.st === "rc", clean: x.st === "ii" && !x.bad }[q] ?? false);
        }
        case "pkgver": {
          const x = V.sys?.pkgs?.[p];
          return x?.st === "ii" && x.ver === q;
        }
        case "vgmember":
          return !!V.sys?.lvm?.pv.some((x) => x.dev === p && x.vg === q);
        case "lvkb": {
          const x = V.sys?.lvm?.lv.find((y) => y.name === p);
          return !!x && Math.round(x.kb / 1048576) === +q;
        }
        case "fssize": {
          const d = V.sys?.mounts.find((x2) => x2.at === p)?.dev;
          const x = V.sys?.lvm?.lv.find((y) => `${y.vg}/${y.name}` === d);
          return !!x && (x.fskb ?? x.kb) / 1048576 >= +q;
        }
        case "nice":
          return this.machine.procs.list.filter((x) => x.name === p).every((x) => x.ni >= +q) && this.machine.procs.list.some((x) => x.name === p);
        case "idle":
          return this.machine.procs.list.some((x) => x.name === p && x.idle);
        case "nic": {
          const Y = V.sys ?? {};
          if (p === "gw") return Y.gw === q;
          if (p === "dns") return !!Y.dns?.includes(q);
          return !!Y.nics?.find((x) => x.name === p)?.addr?.includes(q);
        }
        case "fwon":
          return !!V.sys?.fw?.on;
        case "ctl":
          return V.sys?.ctl?.[p] === q;
        case "mod":
          return !!V.sys?.mods?.[p];
        case "nomod":
          return !!V.sys?.mods && !V.sys.mods[p];
        case "audit":
          return !!V.sys?.audit?.some((r) => r.path === p);
        case "fw": {
          const F = V.sys?.fw;
          const [to, act, from] = m[2].split(/,\s*/);
          return !!F?.rules.some((r) => r.to.replace("/tcp", "") === to && r.act.startsWith(act) && (!from || r.from === from));
        }
        case "acl": {
          const [f2, w3, b] = m[2].split(/,\s*/);
          const a2 = V.tryGet(f2)?.acl;
          return !!a2 && (a2.u[w3] ?? a2.g[w3]) === +b;
        }
        case "sshd":
          return String((V.sys?.sshd ?? {})[p]) === q;
        case "maysudo": {
          const [u, ...a2] = m[2].split(/,\s*/);
          const [path, ...ar] = a2.join(", ").split(" ");
          const U = this.machine.users[u];
          return !!U && !!sudoMay(V, { name: u, ...U }, "root", path, ar);
        }
        case "usage":
          return V.sys.usage(p) < +q * 1048576;
        case "on": {
          const R2 = this.machine.net.remote?.[p];
          if (!R2) return false;
          const old = this.machine;
          this.machine = R2;
          try {
            return this.test(m[2].slice(m[2].indexOf(",") + 1).trim());
          } finally {
            this.machine = old;
          }
        }
        case "proc":
          return this.machine.procs.list.some((x) => x.name === p);
        case "noproc":
          return !this.machine.procs.list.some((x) => x.name === p);
        case "user":
          return this.machine.sh?.user.name === p;
        case "host":
          return this.machine.sh?.host === p;
        case "var":
          return this.machine.sh?.vars[p] === q;
        case "alias":
          return this.machine.sh?.aliases[p] !== void 0;
      }
      throw new Error("unknown test " + f);
    }
    const c = /^([\w.\-/: ]+?)\s*(==|!=|>=|<=|>|<|~)\s*(.+)$/.exec(a);
    if (!c) return !!this.kv[a];
    const v = this.kv[c[1]];
    let w2 = c[3];
    if (c[2] === "~") {
      const i = w2.lastIndexOf("/");
      return new RegExp(w2.slice(1, i), w2.slice(i + 1)).test(v ?? "");
    }
    try {
      w2 = JSON.parse(w2);
    } catch {
    }
    switch (c[2]) {
      case "==":
        return String(v) === String(w2);
      case "!=":
        return String(v) !== String(w2);
      case ">=":
        return v >= w2;
      case "<=":
        return v <= w2;
      case ">":
        return v > w2;
      default:
        return v < w2;
    }
  }
};
function split(e, op) {
  const out = [];
  let d = 0, st = 0, inRe = false;
  for (let i = 0; i < e.length; i++) {
    const c = e[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (inRe) {
      if (c === "/" && /[)a-z,\s]/.test(e[i + 1] ?? ")") && /^[a-z]*\s*[),]/.test(e.slice(i + 1))) inRe = false;
      continue;
    }
    if (c === "/" && /(typed|tried|journal|\w+Like)\($/.test(e.slice(0, i)) || c === "/" && /(has|crontab|\w+Like)\([^)]*,\s*$/.test(e.slice(0, i))) {
      inRe = true;
      continue;
    }
    if (c === "(") d++;
    else if (c === ")") d--;
    else if (!d && e.startsWith(op, i)) {
      out.push(e.slice(st, i));
      i += op.length - 1;
      st = i + 1;
    }
  }
  out.push(e.slice(st));
  return out;
}
var args = (t) => t.split(/,\s*/);

// src/ui/wm.js
var EDGES = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
var WM = class {
  constructor(layer, { insets = () => ({ t: 0, r: 0, b: 0, l: 0 }), onChange = () => {
  }, menu } = {}) {
    this.layer = layer;
    this.insets = insets;
    this.onChange = onChange;
    this.menu = menu;
    this.wins = [];
    this.z = 10;
    this.cas = 0;
    this.active = null;
    this.ghost = h("div.snap-ghost");
    layer.append(this.ghost);
    this.ro = new ResizeObserver(() => this.reflow());
    this.ro.observe(layer);
  }
  area() {
    const i = this.insets(), r = this.layer.getBoundingClientRect();
    return { x: i.l, y: i.t, w: r.width - i.l - i.r, h: r.height - i.t - i.b, ox: r.left, oy: r.top };
  }
  open({ id, title, icon, w: w2 = 720, h: hh = 480, min = [320, 200], body, from, max = false, x, y, onClose, resizable = true }) {
    const A = this.area();
    w2 = Math.min(w2, A.w - 16);
    hh = Math.min(hh, A.h - 16);
    const k = this.cas++ % 6;
    const gut = A.w - w2 > 116 && !small() ? 100 : 0;
    x ??= A.x + gut + clamp((A.w - gut - w2) / 2 + (k - 2) * 26, 8, Math.max(8, A.w - gut - w2 - 8));
    y ??= A.y + clamp((A.h - hh) / 2 + (k - 2) * 22, 8, Math.max(8, A.h - hh - 8));
    const win = { id, title, icon, x, y, w: w2, h: hh, min, state: "normal", from, onClose };
    const name = h("span.win-t", {}, title);
    const btn = (n, l, f2) => h("button.win-b." + n, { type: "button", ariaLabel: `${l} ${title}`, title: l, onClick: (e) => {
      e.stopPropagation();
      f2();
    } }, line(n));
    const bar = h("header.win-bar", { onPointerdown: (e) => this.dragWin(win, e), onDblclick: (e) => {
      if (!e.target.closest("button") && resizable) this.toggleMax(win);
    }, onContextmenu: (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.menu?.(e, this.winMenu(win, resizable));
    } }, h("span.win-i", {}, appIcon(icon, 18)), name, h("span.win-bs", {}, btn("min", "Minimise", () => this.minimise(win)), resizable && btn("max", "Maximise", () => this.toggleMax(win)), btn("close", "Close", () => this.close(win))));
    const el = h("section.win", { role: "dialog", ariaLabel: title, tabIndex: -1, onPointerdown: () => this.focus(win, false) }, bar, h("div.win-body", {}, body), resizable && EDGES.map((d) => h("i.rz." + d, { onPointerdown: (e) => this.resize(win, d, e) })));
    Object.assign(win, { el, bar, name, setTitle: (t) => {
      win.title = t;
      name.textContent = t;
      el.setAttribute("aria-label", t);
      this.onChange();
    } });
    this.layer.append(el);
    this.wins.push(win);
    this.place(win);
    if (max || small()) {
      win.back = { x, y, w: w2, h: hh };
      this.setState(win, "max");
    }
    this.focus(win);
    play("open");
    const r = el.getBoundingClientRect();
    const f = from?.getBoundingClientRect?.();
    const ox = f ? f.left + f.width / 2 - r.left : r.width / 2, oy = f ? f.top + f.height / 2 - r.top : r.height / 2;
    el.style.transformOrigin = `${ox}px ${oy}px`;
    anim(el, [{ opacity: 0, transform: `scale(${f ? 0.35 : 0.93})` }, { opacity: 1, offset: 0.55 }, { opacity: 1, transform: "none" }], { duration: f ? 280 : 190 }).then(() => {
      el.style.transformOrigin = "";
    });
    this.onChange();
    return win;
  }
  place(w2) {
    Object.assign(w2.el.style, { left: w2.x + "px", top: w2.y + "px", width: w2.w + "px", height: w2.h + "px" });
  }
  glide(w2, to) {
    const { el } = w2;
    const a = { left: w2.x + "px", top: w2.y + "px", width: w2.w + "px", height: w2.h + "px" };
    Object.assign(w2, to);
    this.place(w2);
    const b = { left: w2.x + "px", top: w2.y + "px", width: w2.w + "px", height: w2.h + "px" };
    el.classList.add("moving");
    return anim(el, [a, b], { duration: 210 }).then(() => {
      el.classList.remove("moving");
      this.onChange();
    });
  }
  rect(state) {
    const A = this.area();
    if (state === "max") return { x: A.x, y: A.y, w: A.w, h: A.h };
    const hw = Math.floor(A.w / 2), hh = Math.floor(A.h / 2);
    const L = { left: [0, 0, hw, A.h], right: [hw, 0, A.w - hw, A.h], tl: [0, 0, hw, hh], tr: [hw, 0, A.w - hw, hh], bl: [0, hh, hw, A.h - hh], br: [hw, hh, A.w - hw, A.h - hh] }[state];
    return { x: A.x + L[0], y: A.y + L[1], w: L[2], h: L[3] };
  }
  setState(w2, state, animate = false) {
    if (w2.state === "normal" && state !== "normal") w2.back = { x: w2.x, y: w2.y, w: w2.w, h: w2.h };
    w2.state = state;
    w2.el.dataset.state = state;
    const b = w2.el.querySelector(".win-b.max");
    if (b) b.replaceChildren(line(state === "max" ? "restore" : "max"));
    const to = state === "normal" ? this.fit(w2.back) : this.rect(state);
    if (animate) return this.glide(w2, to);
    Object.assign(w2, to);
    this.place(w2);
    this.onChange();
    return Promise.resolve();
  }
  fit(r) {
    const A = this.area();
    const w2 = Math.min(r.w, A.w), hh = Math.min(r.h, A.h);
    return { w: w2, h: hh, x: clamp(r.x, A.x, A.x + Math.max(0, A.w - w2)), y: clamp(r.y, A.y, A.y + Math.max(0, A.h - hh)) };
  }
  toggleMax(w2) {
    if (small()) return;
    play("tick");
    this.setState(w2, w2.state === "max" ? "normal" : "max", true);
  }
  snap(w2, state) {
    play("tick");
    this.setState(w2, state, true);
  }
  dragWin(w2, e) {
    if (e.target.closest("button") || small()) return;
    const A = this.area();
    let x0 = w2.x, y0 = w2.y, zone = null;
    const gx = e.clientX - A.ox;
    drag(e, { threshold: 4, cursor: "default", start: () => {
      w2.el.classList.add("dragging");
      if (w2.state !== "normal") {
        const b = w2.back;
        const f = (gx - w2.x) / w2.w;
        x0 = gx - b.w * f;
        y0 = w2.y;
        this.setState(w2, "normal");
        w2.x = x0;
        w2.y = y0;
        this.place(w2);
      }
    }, move: (dx, dy, ev) => {
      w2.x = clamp(x0 + dx, A.x - w2.w + 90, A.x + A.w - 90);
      w2.y = clamp(y0 + dy, A.y, A.y + A.h - 36);
      w2.el.style.left = w2.x + "px";
      w2.el.style.top = w2.y + "px";
      const px = ev.clientX - A.ox - A.x, py = ev.clientY - A.oy - A.y;
      const l = px < 18, r = px > A.w - 18, t = py < 8, c = 90;
      const z = l ? py < c ? "tl" : py > A.h - c ? "bl" : "left" : r ? py < c ? "tr" : py > A.h - c ? "br" : "right" : t ? "max" : null;
      if (z !== zone) {
        zone = z;
        this.showGhost(z, w2);
      }
    }, end: () => {
      w2.el.classList.remove("dragging");
      this.showGhost(null);
      if (zone) this.snap(w2, zone);
      else this.onChange();
    } });
  }
  showGhost(z, w2) {
    const g = this.ghost;
    if (!z) {
      g.classList.remove("on");
      return;
    }
    const r = this.rect(z);
    if (!g.classList.contains("on") && w2) {
      g.style.transition = "none";
      Object.assign(g.style, { left: w2.x + "px", top: w2.y + "px", width: w2.w + "px", height: w2.h + "px" });
      g.offsetWidth;
      g.style.transition = "";
    }
    g.classList.add("on");
    Object.assign(g.style, { left: r.x + 8 + "px", top: r.y + 8 + "px", width: r.w - 16 + "px", height: r.h - 16 + "px", zIndex: this.z });
  }
  resize(w2, d, e) {
    e.stopPropagation();
    if (small()) return;
    this.focus(w2);
    const A = this.area();
    const o = { x: w2.x, y: w2.y, w: w2.w, h: w2.h }, [mw, mh] = w2.min;
    drag(e, { threshold: 1, cursor: getComputedStyle(e.target).cursor, start: () => {
      w2.el.classList.add("dragging");
      w2.state = "normal";
      w2.el.dataset.state = "normal";
    }, move: (dx, dy) => {
      let { x, y, w: ww, h: hh } = o;
      if (d.includes("e")) ww = clamp(o.w + dx, mw, A.x + A.w - o.x);
      if (d.includes("s")) hh = clamp(o.h + dy, mh, A.y + A.h - o.y);
      if (d.includes("w")) {
        ww = clamp(o.w - dx, mw, o.x + o.w - A.x);
        x = o.x + o.w - ww;
      }
      if (d.includes("n")) {
        hh = clamp(o.h - dy, mh, o.y + o.h - A.y);
        y = o.y + o.h - hh;
      }
      Object.assign(w2, { x, y, w: ww, h: hh });
      this.place(w2);
    }, end: () => {
      w2.el.classList.remove("dragging");
      this.onChange();
    } });
  }
  focus(w2, take = true) {
    if (!w2) {
      this.active = null;
      for (const x of this.wins) x.el.classList.remove("on");
      this.onChange();
      return;
    }
    if (this.active !== w2) {
      this.active = w2;
      w2.el.style.zIndex = ++this.z;
      for (const x of this.wins) x.el.classList.toggle("on", x === w2);
      this.onChange();
    }
    if (take && !w2.el.contains(document.activeElement)) {
      const t = w2.el.querySelector("[data-focus]");
      (t ?? w2.el).focus({ preventScroll: true });
    }
  }
  minimise(w2) {
    if (w2.hidden) return;
    w2.hidden = true;
    const t = this.slot?.(w2.id)?.getBoundingClientRect();
    const r = w2.el.getBoundingClientRect();
    play("close");
    const k = t ? `translate(${t.left + t.width / 2 - (r.left + r.width / 2)}px, ${t.top + t.height / 2 - (r.top + r.height / 2)}px) scale(${Math.max(0.05, t.width / r.width)}, 0.06)` : "translateY(60px) scale(.8)";
    anim(w2.el, [{ transform: "none", opacity: 1 }, { transform: k, opacity: 0.1 }], { duration: 260, easing: "cubic-bezier(.5,0,.75,.2)" }).then(() => {
      if (w2.hidden) w2.el.style.display = "none";
    });
    if (this.active === w2) {
      const n = this.wins.filter((x) => !x.hidden).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
      this.active = null;
      this.focus(n ?? null);
    }
    this.onChange();
  }
  restore(w2) {
    if (w2.hidden) {
      w2.hidden = false;
      w2.el.style.display = "";
      const t = this.slot?.(w2.id)?.getBoundingClientRect();
      const r = w2.el.getBoundingClientRect();
      play("open");
      if (t) anim(w2.el, [{ transform: `translate(${t.left + t.width / 2 - (r.left + r.width / 2)}px, ${t.top + t.height / 2 - (r.top + r.height / 2)}px) scale(${Math.max(0.05, t.width / r.width)}, .06)`, opacity: 0.1 }, { transform: "none", opacity: 1 }], { duration: 260 });
    }
    this.focus(w2);
  }
  toggle(w2) {
    if (w2.hidden) this.restore(w2);
    else if (this.active === w2) this.minimise(w2);
    else this.focus(w2);
  }
  close(w2) {
    if (w2.closing) return;
    if (w2.onClose?.() === false) return;
    w2.closing = true;
    play("close");
    this.wins = this.wins.filter((x) => x !== w2);
    if (this.active === w2) {
      this.active = null;
      const n = this.wins.filter((x) => !x.hidden).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
      if (n) this.focus(n);
    }
    this.onChange();
    w2.el.style.pointerEvents = "none";
    anim(w2.el, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.92)" }], { duration: 140, easing: "ease-in" }).then(() => w2.el.remove());
  }
  winMenu(w2, rz) {
    return [{ label: w2.state === "max" ? "Restore" : "Maximise", off: !rz, run: () => this.toggleMax(w2) }, { label: "Minimise", run: () => this.minimise(w2) }, null, { label: "Snap left", off: !rz, run: () => this.snap(w2, "left") }, { label: "Snap right", off: !rz, run: () => this.snap(w2, "right") }, null, { label: "Close", run: () => this.close(w2) }];
  }
  reflow() {
    for (const w2 of this.wins) {
      if (small() && w2.state === "normal") {
        this.setState(w2, "max");
        continue;
      }
      if (w2.state !== "normal") Object.assign(w2, this.rect(w2.state));
      else Object.assign(w2, this.fit(w2));
      this.place(w2);
    }
  }
  destroy() {
    this.ro.disconnect();
    for (const w2 of this.wins) w2.onClose?.(true);
    this.wins = [];
  }
};

// src/ui/desktop.js
function wallpaper(skin) {
  const W2 = 1600, H2 = 900;
  const dark = skin === "linux";
  const g = dark ? [["#0d1a1c", "#12302f"], ["#123230", "#0f2a2c"], ["#134240", "#0e2c2f"], ["#0f3438", "#0b2126"], ["#0c262c", "#091a1f"], ["#08181c", "#061114"]] : [["#cfe6ea", "#a9d2dc"], ["#9bcad6", "#7ab6c8"], ["#6daebf", "#4f96ad"], ["#4289a1", "#2f7490"], ["#2a6781", "#1d5470"], ["#1a4a64", "#123a52"]];
  const svg2 = s("svg", { viewBox: `0 0 ${W2} ${H2}`, preserveAspectRatio: "xMidYMid slice", class: "wall", "aria-hidden": "true" });
  const defs = s("defs");
  svg2.append(defs);
  const grad = (id, a, b) => defs.append(s("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": a }), s("stop", { offset: 1, "stop-color": b })));
  grad("w0", ...dark ? ["#0a1417", "#103033"] : ["#eaf4f2", "#c9e2e6"]);
  svg2.append(s("rect", { width: W2, height: H2, fill: "url(#w0)" }));
  svg2.append(s("circle", { cx: 1180, cy: 230, r: 86, fill: dark ? "#e9f7ef" : "#fff7dd", opacity: dark ? 0.1 : 0.95 }));
  g.forEach(([a, b], i) => {
    grad("r" + i, a, b);
    const y = 330 + i * 88;
    let d = `M0 ${H2}V${y}`;
    for (let x = 0; x <= W2; x += 40) d += `L${x} ${(y + Math.sin(x / (230 - i * 14) + i * 1.9) * (34 - i * 2) + Math.sin(x / 97 + i * 2.7) * 9).toFixed(1)}`;
    svg2.append(s("path", { d: d + `V${H2}Z`, fill: `url(#r${i})` }));
  });
  return svg2;
}
var Desktop = class {
  constructor(root2, { skin, apps, machine, onReset }) {
    Object.assign(this, { root: root2, skin, apps, machine, onReset });
    this.dead = false;
    root2.className = "desk " + skin;
    clear(root2);
    this.layer = h("div.wins");
    this.icons = h("div.desk-icons");
    this.notes = h("div.notes", { role: "status", ariaLive: "polite" });
    this.bar = h("div.bar", { role: "toolbar", ariaLabel: skin === "linux" ? "Dock" : "Taskbar" });
    this.launcher = null;
    root2.append(wallpaper(skin), this.icons, this.layer, this.bar, this.notes);
    if (skin === "linux") {
      this.top = h("div.topbar", {}, h("button.top-b", { type: "button", onClick: (e) => this.toggleLauncher(e) }, "Applications"), this.clock = h("span.top-clock"), this.tray());
      root2.append(this.top);
    }
    this.wm = new WM(this.layer, { insets: () => skin === "linux" ? { t: 30, r: 0, b: small() ? 58 : 0, l: 0 } : { t: 0, r: 0, b: 48, l: 0 }, onChange: () => this.sync(), menu: (e, m) => this.menu(e, m) });
    this.wm.slot = (id) => this.slots?.[id];
    root2.addEventListener("pointerdown", this.down = (e) => {
      if (this.pop && !this.pop.contains(e.target)) this.closeMenu();
      if (this.launcher && !this.launcher.contains(e.target) && !e.target.closest(".start,.top-b")) this.toggleLauncher();
      if (e.target.closest(".wall,.desk-icons,.wins") && !e.target.closest(".win,.dicon")) {
        this.wm.focus(null);
        this.select(null);
      }
    });
    root2.addEventListener("contextmenu", this.ctx = (e) => {
      if (e.target.closest(".win,input,textarea")) return;
      e.preventDefault();
      this.menu(e, [{ label: "Arrange icons", run: () => this.arrange() }, { label: "Minimise all windows", run: () => this.showDesk() }, null, ...this.apps.slice(0, 5).map((a) => ({ label: "Open " + APPS[a].title, run: () => this.open(a) })), null, { label: "Reset this lab", run: () => this.onReset?.() }]);
    });
    this.buildIcons();
    this.buildBar();
    this.tick();
    this.timer = setInterval(() => this.tick(), 1e3);
  }
  // ---- icons ----
  buildIcons() {
    this.iconEls = this.apps.map((id) => {
      const a = APPS[id];
      const el = h("button.dicon", { type: "button", title: a.title, onDblclick: () => this.open(id, null, el), onClick: (e) => {
        if (e.detail === 0 || e.pointerType === "touch" || matchMedia("(pointer: coarse)").matches) this.open(id, null, el);
        else this.select(el);
      }, onPointerdown: (e) => this.dragIcon(el, e) }, appIcon(a.icon ?? id, 46), h("span", {}, a.title));
      this.icons.append(el);
      return el;
    });
    this.arrange(false);
  }
  arrange(go2 = true) {
    const H2 = this.root.clientHeight || 600;
    const rows = Math.max(1, Math.floor((H2 - (this.skin === "linux" ? 130 : 80)) / 92));
    this.iconEls.forEach((el, i) => {
      const x = 14 + Math.floor(i / rows) * 92, y = (this.skin === "linux" ? 44 : 14) + i % rows * 92;
      if (go2) anim(el, [{ left: el.style.left, top: el.style.top }, { left: x + "px", top: y + "px" }], { duration: 240 });
      el.style.left = x + "px";
      el.style.top = y + "px";
    });
  }
  select(el) {
    for (const x of this.iconEls) x.classList.toggle("sel", x === el);
  }
  dragIcon(el, e) {
    this.select(el);
    const x0 = parseFloat(el.style.left), y0 = parseFloat(el.style.top);
    drag(e, { threshold: 6, start: () => el.classList.add("dragging"), move: (dx, dy) => {
      el.style.left = clamp(x0 + dx, 4, this.root.clientWidth - 88) + "px";
      el.style.top = clamp(y0 + dy, 4, this.root.clientHeight - 130) + "px";
    }, end: () => el.classList.remove("dragging") });
  }
  // ---- bar ----
  tray() {
    const snd = h("button.tray-b", { type: "button", ariaLabel: "Sound", title: "Sound", onClick: () => {
      setSound(!soundOn());
      snd.replaceChildren(line(soundOn() ? "sound" : "mute", 16));
      dispatchEvent(new Event("ss-sound"));
    } }, line(soundOn() ? "sound" : "mute", 16));
    return h("span.tray", {}, h("span.tray-i", { title: "Simulated network: connected" }, line("wifi", 16)), snd);
  }
  buildBar() {
    this.slots = {};
    const mk = (id) => {
      const a = APPS[id];
      const b = h("button.task", { type: "button", ariaLabel: a.title, onClick: () => {
        const w2 = this.wm.wins.filter((x) => x.app === id);
        if (!w2.length) this.open(id, null, b);
        else if (w2.length === 1) this.wm.toggle(w2[0]);
        else {
          const i = w2.indexOf(this.wm.active);
          this.wm.restore(w2[(i + 1) % w2.length]);
        }
      }, onContextmenu: (e) => {
        e.preventDefault();
        e.stopPropagation();
        const w2 = this.wm.wins.filter((x) => x.app === id);
        this.menu(e, [{ label: w2.length ? "New window" : "Open", off: a.single && w2.length > 0, run: () => this.open(id, null, b) }, { label: "Close all windows", off: !w2.length, run: () => w2.forEach((x) => this.wm.close(x)) }]);
      } }, appIcon(a.icon ?? id, 32), h("i.dot"), h("span.tip", {}, a.title));
      this.slots[id] = b;
      return b;
    };
    this.tasks = h("div.tasks", {}, this.apps.map(mk));
    if (this.skin === "linux") {
      this.bar.append(this.tasks);
      return;
    }
    this.startB = h("button.start", { type: "button", ariaLabel: "Start menu", onClick: (e) => this.toggleLauncher(e) }, line("grid", 20));
    this.tasks.prepend(this.startB);
    this.clock = h("button.clock", { type: "button", tabIndex: -1 });
    this.bar.append(this.tasks, h("div.right", {}, this.tray(), this.clock, h("button.peek", { type: "button", ariaLabel: "Show desktop", title: "Show desktop", onClick: () => this.showDesk() })));
  }
  showDesk() {
    const vis = this.wm.wins.filter((w2) => !w2.hidden);
    if (vis.length) {
      this.stash = vis;
      vis.forEach((w2) => this.wm.minimise(w2));
    } else (this.stash ?? []).filter((w2) => this.wm.wins.includes(w2)).forEach((w2) => this.wm.restore(w2));
  }
  sync() {
    for (const [id, b] of Object.entries(this.slots ?? {})) {
      const w2 = this.wm.wins.filter((x) => x.app === id);
      b.classList.toggle("run", w2.length > 0);
      b.classList.toggle("on", w2.includes(this.wm.active));
    }
    this.root.classList.toggle("has-max", this.wm.wins.some((w2) => w2.state === "max" && !w2.hidden));
  }
  tick() {
    const t = this.machine.now();
    if (this.skin === "linux") this.clock.textContent = strftime("%a %e %b  %H:%M", t);
    else clear(this.clock).append(h("b", {}, strftime("%H:%M", t)), h("span", {}, strftime("%d/%m/%Y", t)));
  }
  toggleLauncher(e) {
    if (this.launcher) {
      const l = this.launcher;
      this.launcher = null;
      this.startB?.classList.remove("on");
      anim(l, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateY(${this.skin === "linux" ? -10 : 16}px)` }], { duration: 120, easing: "ease-in" }).then(() => l.remove());
      return;
    }
    const list = h("div.l-grid");
    const show = (q) => {
      clear(list).append(...this.apps.filter((a) => (APPS[a].title + (APPS[a].desc ?? "")).toLowerCase().includes(q)).map((id) => {
        const b = h("button.l-app", { type: "button", onClick: () => {
          this.toggleLauncher();
          this.open(id, null, b);
        } }, appIcon(APPS[id].icon ?? id, 40), h("span", {}, APPS[id].title));
        return b;
      }));
      if (!list.children.length) list.append(h("p.dim", {}, "Nothing found"));
    };
    const inp = h("input.l-search", { type: "search", placeholder: "Search apps", ariaLabel: "Search apps", onInput: () => show(inp.value.trim().toLowerCase()), onKeydown: (ev) => {
      if (ev.key === "Enter") list.querySelector("button")?.click();
      if (ev.key === "Escape") this.toggleLauncher();
    } });
    show("");
    this.launcher = h("div.launcher", { role: "menu" }, inp, h("div.l-h", {}, "Apps in this lab"), list, h("div.l-foot", {}, h("span.avatar", {}, (this.machine.userLabel ?? "L")[0].toUpperCase()), h("span", {}, this.machine.userLabel ?? "learner"), h("button.l-pow", { type: "button", title: "Reset this lab", ariaLabel: "Reset this lab", onClick: () => {
      this.toggleLauncher();
      this.onReset?.();
    } }, line("power", 18))));
    this.root.append(this.launcher);
    this.startB?.classList.add("on");
    anim(this.launcher, [{ opacity: 0, transform: `translateY(${this.skin === "linux" ? -14 : 26}px)` }, { opacity: 1, transform: "none" }], { duration: 220 });
    inp.focus({ preventScroll: true });
    play("tick");
  }
  // ---- menus and notifications ----
  menu(e, items) {
    this.closeMenu();
    const m = h("div.ctx", { role: "menu" }, items.map((i) => i ? h("button.ctx-i", { type: "button", role: "menuitem", disabled: !!i.off, class: i.danger ? "danger" : "", onClick: () => {
      this.closeMenu();
      i.run();
    } }, i.label) : h("hr")));
    this.root.append(m);
    const r = this.root.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    m.style.left = Math.min(x, r.width - m.offsetWidth - 6) + "px";
    m.style.top = Math.max(4, Math.min(y, r.height - m.offsetHeight - 6)) + "px";
    anim(m, [{ opacity: 0, transform: "scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 110 });
    this.pop = m;
    m.addEventListener("keydown", (k) => {
      const b = [...m.querySelectorAll("button:not(:disabled)")], i = b.indexOf(document.activeElement);
      if (k.key === "ArrowDown") b[(i + 1) % b.length].focus();
      else if (k.key === "ArrowUp") b[(i - 1 + b.length) % b.length].focus();
      else if (k.key === "Escape") this.closeMenu();
      else return;
      k.preventDefault();
    });
    m.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
  }
  closeMenu() {
    this.pop?.remove();
    this.pop = null;
  }
  notify(title, body, { action, icon, ms = 6500, kind = "", tag } = {}) {
    if (this.dead) return;
    const n = h("div.note", { class: kind }, icon ? appIcon(icon, 30) : line(kind === "bad" ? "stop" : kind === "rabbit" ? "rabbit" : "bulb", 24), h("div", {}, tag && h("small.note-t", {}, tag), h("b", {}, title), body && h("p", {}, body), action && h("button.note-a", { type: "button", onClick: () => {
      action.run();
      out();
    } }, action.label)), h("button.note-x", { type: "button", ariaLabel: "Dismiss", onClick: () => out() }, line("close", 14)));
    let t;
    const out = () => {
      clearTimeout(t);
      anim(n, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(40px)" }], { duration: 160 }).then(() => n.remove());
    };
    this.notes.append(n);
    while (this.notes.children.length > (small() ? 1 : 3)) this.notes.firstChild.remove();
    anim(n, [{ opacity: 0, transform: "translateX(60px)" }, { opacity: 1, transform: "none" }], { duration: 260 });
    t = setTimeout(out, ms);
  }
  // ---- apps ----
  nameOf(id) {
    return APPS[id]?.title ?? id;
  }
  open(id, args2, from) {
    const a = APPS[id];
    if (!a || this.dead) return null;
    if (a.before && !args2?.allowed && a.before(this, () => this.open(id, { ...args2, allowed: true }, from)) === false) return null;
    const ex = a.single !== false && this.wm.wins.find((w2) => w2.app === id);
    if (ex) {
      this.wm.restore(ex);
      if (args2) ex.inst?.open?.(args2);
      return ex;
    }
    let win = null;
    const body = h("div.app.app-" + id);
    const inst = a.create(body, { ...this.ctx0, desk: this, machine: this.machine, args: args2, setTitle: (t) => win?.setTitle(t), close: () => win && this.wm.close(win) }) ?? {};
    win = this.wm.open({ id, title: a.title, icon: a.icon ?? id, w: a.w ?? 760, h: a.h ?? 500, min: a.min, body, from: from ?? this.slots?.[id], max: a.max, onClose: (force) => {
      if (!force && inst.canClose && inst.canClose() === false) return false;
      inst.close?.();
    } });
    win.app = id;
    win.inst = inst;
    if (inst.title) win.setTitle(inst.title);
    inst.mounted?.(win);
    this.sync();
    this.ctx0?.state?.note("app", id);
    return win;
  }
  ask({ title, body, value, ok = "OK", cancel = "Cancel", danger, icon, run, no }) {
    const back = h("div.dlg-b");
    const i = value !== void 0 && h("input.dlg-i", { value, spellcheck: false, ariaLabel: title });
    const out = (f) => {
      if (back.gone) return;
      back.gone = true;
      anim(back, [{ opacity: 1 }, { opacity: 0 }], { duration: 110 }).then(() => back.remove());
      f?.(i ? i.value.trim() : void 0);
    };
    const d = h("form.dlg", { role: "alertdialog", ariaLabel: title, onSubmit: (e) => {
      e.preventDefault();
      out(run);
    }, onKeydown: (e) => {
      e.stopPropagation();
      if (e.key === "Escape") out(no);
    } }, h("div.dlg-m", {}, icon && appIcon(icon, 38), h("div", {}, h("b", {}, title), body && h("div.dlg-t", {}, body), i)), h("div.dlg-f", {}, cancel && h("button.btn.sm", { type: "button", onClick: () => out(no) }, cancel), h("button.btn.sm", { type: "submit", class: danger ? "warnb" : "pri" }, ok)));
    back.append(d);
    this.root.append(back);
    anim(back, [{ opacity: 0 }, { opacity: 1 }], { duration: 110 });
    anim(d, [{ transform: "translateY(10px) scale(.96)" }, { transform: "none" }], { duration: 170 });
    (i || d.querySelector("[type=submit]")).focus();
    i && i.select();
    return back;
  }
  stop(p) {
    play("bad");
    this.ctx0?.state?.note("egg", "stop");
    const n = h("i", {}, "0%");
    const v = h("div.stopscr", { role: "alert" }, h("div", {}, h("b", {}, "This computer has stopped."), h("p", {}, `You ended ${p.name}, and the system cannot run without it.`), h("p", {}, "Every program that was open is gone. This is why Task Manager warns you."), h("p.dim", {}, "Restarting: ", n), h("code", {}, `STOP CRITICAL_PROCESS_DIED  ${p.name}  pid ${p.pid}`)));
    this.root.append(v);
    let k = 0;
    const t = setInterval(() => {
      k = Math.min(100, k + 4 + Math.random() * 9);
      n.textContent = Math.floor(k) + "%";
      if (k >= 100) {
        clearInterval(t);
        setTimeout(() => this.onReboot?.(), 350);
      }
    }, 170);
  }
  destroy() {
    this.dead = true;
    clearInterval(this.timer);
    this.wm.destroy();
    clear(this.root);
    this.root.removeEventListener("pointerdown", this.down);
    this.root.removeEventListener("contextmenu", this.ctx);
  }
};

// src/ui/celebrate.js
var COL = ["#34e27a", "#4fc3f7", "#ffc14d", "#ff86b0", "#b79bff", "#ffffff"];
var GLYPH = [">_", "{ }", "$", "#", "01", "&&", "|", "~"];
var cv = null;
var cx = null;
var P = [];
var raf = 0;
var last = 0;
var W = 0;
var H = 0;
var R = (a, b) => a + Math.random() * (b - a);
function burst(x, y, n, dir, spread, pow) {
  for (let i = 0; i < n; i++) {
    const a = dir + R(-spread, spread), v = pow * R(0.45, 1);
    const k = Math.random();
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(0, 6.28), vr: R(-9, 9), s: R(6, 12), c: COL[Math.floor(Math.random() * COL.length)], k: k < 0.6 ? 0 : k < 0.8 ? 1 : 2, g: GLYPH[Math.floor(Math.random() * GLYPH.length)], t: 0, life: R(1.5, 2.6) });
  }
}
function size() {
  const d = Math.min(2, devicePixelRatio || 1);
  W = innerWidth;
  H = innerHeight;
  cv.width = W * d;
  cv.height = H * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
}
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1e3 || 0.016);
  last = now;
  cx.clearRect(0, 0, W, H);
  for (const p of P) {
    p.t += dt;
    p.vy += 980 * dt;
    const drag2 = 1 - 1.5 * dt;
    p.vx *= drag2;
    p.vy *= drag2;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.r += p.vr * dt;
    const a = Math.min(1, (p.life - p.t) * 2.2);
    if (a <= 0) continue;
    cx.save();
    cx.globalAlpha = a;
    cx.translate(p.x, p.y);
    cx.rotate(p.r);
    cx.fillStyle = p.c;
    if (p.k === 0) cx.fillRect(-p.s / 2, -p.s * 0.3, p.s, p.s * 0.6 * Math.abs(Math.cos(p.t * 7 + p.s)) + 1);
    else if (p.k === 1) {
      cx.beginPath();
      cx.arc(0, 0, p.s * 0.36, 0, 6.3);
      cx.fill();
    } else {
      cx.rotate(-p.r * 0.75);
      cx.font = `700 ${p.s * 1.7}px "JetBrains Mono",monospace`;
      cx.fillText(p.g, -p.s, p.s * 0.5);
    }
    cx.restore();
  }
  P = P.filter((p) => p.t < p.life && p.y < H + 60);
  if (P.length) raf = requestAnimationFrame(frame);
  else {
    raf = 0;
    cv.remove();
    cv = null;
    removeEventListener("resize", size);
  }
}
var WORDS = ["Correct!", "Nice work!", "That is it!", "Got it!", "Well done!", "Exactly!"];
var w = 0;
var late = [];
function calmDown() {
  late.forEach(clearTimeout);
  late = [];
  P = [];
  document.querySelector(".cheer")?.remove();
}
function celebrate(big = false, sub = "") {
  if (!calm()) {
    if (!cv) {
      cv = h("canvas.party", { ariaHidden: "true" });
      document.body.append(cv);
      cx = cv.getContext("2d");
      size();
      addEventListener("resize", size);
    }
    const f = Math.max(0.75, Math.min(1.35, Math.hypot(innerWidth, innerHeight) / 1300));
    const go2 = (n) => {
      if (!cv) return;
      burst(-10, H * 0.92, n, -1.05, 0.38, 1500 * f);
      burst(W + 10, H * 0.92, n, -2.09, 0.38, 1500 * f);
      burst(W / 2, H * 0.42, n * 0.6, -1.57, 3.14, 620 * f);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    go2(big ? 90 : 48);
    if (big) for (const t of [450, 950]) late.push(setTimeout(() => {
      if (!cv) {
        cv = h("canvas.party", { ariaHidden: "true" });
        document.body.append(cv);
        cx = cv.getContext("2d");
        size();
        addEventListener("resize", size);
      }
      go2(70);
    }, t));
  }
  document.querySelector(".cheer")?.remove();
  const m = h("div.cheer", { class: big ? "big" : "", ariaHidden: "true" }, h("b", {}, big ? "Lab complete!" : WORDS[w++ % WORDS.length]), sub && h("span", {}, sub));
  document.body.append(m);
  const T = big ? 2600 : 1150;
  anim(m, [{ opacity: 0, transform: "translate(-50%,-50%) scale(.5)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1.08)", offset: 0.16 }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.26 }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.8 }, { opacity: 0, transform: "translate(-50%,-62%) scale(.96)" }], { duration: T, easing: "ease-out" }).then(() => calm() ? setTimeout(() => m.remove(), 900) : m.remove());
}

// src/gen/index.json
var gen_default = [{ id: "01-how-computers-work", number: 1, title: "How computers work", tagline: "Build a PC, step through its processor, and see exactly what happens when a program runs.", summary: "Every attack and every defence happens somewhere in this machine. This module takes it apart until nothing inside is a mystery.", rabbits: [{ id: "rick" }, { id: "freeram" }], labs: [{ id: "01-build-and-boot", title: "Build and boot a PC", summary: "Fit every part by hand, then follow the machine from the power button to the login screen.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "cpu" }, { id: "ram" }, { id: "rest" }, { id: "post" }, { id: "usb" }, { id: "fw" }, { id: "boot" }], desktop: { apps: ["builder"] }, rabbits: [{ id: "overheat" }, { id: "carpark" }] }, { id: "02-bits-and-bytes", title: "Read raw bytes", summary: "Flip bits, read hex, and catch a program pretending to be a PDF.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "s" }, { id: "max" }, { id: "hexq" }, { id: "pdf" }, { id: "fake" }, { id: "flag" }, { id: "le" }], desktop: { apps: ["bits", "hex", "files", "editor"] }, rabbits: [{ id: "fortytwo" }, { id: "bell" }] }, { id: "03-inside-the-cpu", title: "Step through a CPU", summary: "Run a program one tick at a time, fix a bug in it, then make a number overflow.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "cycle" }, { id: "sum" }, { id: "bytes" }, { id: "fix" }, { id: "wrap" }, { id: "left" }], desktop: { apps: ["cpu"] }, rabbits: [{ id: "killscreen" }, { id: "hcf" }] }, { id: "04-memory-speed", title: "The race to feed the CPU", summary: "Sort storage by speed, then watch a cache turn slow code into fast code.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 15, checks: [{ id: "sort" }, { id: "row" }, { id: "rowq" }, { id: "col" }, { id: "best" }, { id: "why" }], desktop: { apps: ["cache"] }, rabbits: [{ id: "nanosecond" }, { id: "eons" }] }, { id: "05-memory-and-addresses", title: "Memory, addresses and a famous bug", summary: "Read raw memory, translate an address by hand, and become admin by typing too much.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 25, checks: [{ id: "name" }, { id: "score" }, { id: "page" }, { id: "phys" }, { id: "over" }, { id: "crash" }, { id: "safe" }], desktop: { apps: ["memory", "bits"] }, rabbits: [{ id: "morris" }, { id: "bobby" }] }, { id: "06-processes", title: "Processes and the task manager", summary: "Read a live process list like an analyst, follow who started what, and learn which ones never to touch.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "count" }, { id: "loc" }, { id: "tree" }, { id: "parent" }, { id: "end" }, { id: "start" }, { id: "guard" }], desktop: { apps: ["taskmgr", "files"] }, rabbits: [{ id: "stop" }, { id: "desktop" }] }, { id: "07-threads-and-scheduling", title: "Threads, scheduling and races", summary: "Be the scheduler, spread work over cores, and lose money to a race condition.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 20, checks: [{ id: "fcfs" }, { id: "wait" }, { id: "rr" }, { id: "q1" }, { id: "bal" }, { id: "lost" }, { id: "lock" }], desktop: { apps: ["sched"] }, rabbits: [{ id: "therac" }, { id: "mars" }, { id: "starved" }] }, { id: "08-system-calls", title: "Watch a program talk to the kernel", summary: "Trace a free weather app, catch it reading saved passwords, and block it.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 20, checks: [{ id: "on" }, { id: "run" }, { id: "filter" }, { id: "file" }, { id: "ip" }, { id: "block" }], desktop: { apps: ["trace", "weather", "files"] }, rabbits: [{ id: "buddy" }, { id: "hosts" }] }, { id: "09-disks-and-files", title: "Deleted is not gone", summary: "Look under the file system, bring back a deleted file block by block, then destroy it properly.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 20, checks: [{ id: "efi" }, { id: "del" }, { id: "rec" }, { id: "flag" }, { id: "wipe" }, { id: "no" }], desktop: { apps: ["disk"] }, rabbits: [{ id: "system32" }, { id: "thirtyfive" }] }, { id: "10-the-slow-laptop", title: "Case file: the slow laptop", summary: "Mira's laptop is hot, loud and slow. Use everything you have learned to find out why.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 35, checks: [{ id: "sort" }, { id: "name" }, { id: "hexd" }, { id: "flag1" }, { id: "stop" }, { id: "su" }, { id: "rm" }, { id: "rep" }], desktop: { apps: ["taskmgr", "files", "hex", "trace"] }, rabbits: [{ id: "pizza" }, { id: "initials" }] }] }, { id: "02-linux-101", number: 2, title: "Linux 101", tagline: "From your first command to finding an intruder in the logs.", summary: "Most of the internet runs on Linux, and most security tools do too. These labs cover the commands you will use every day, and end with a break-in to investigate.", rabbits: [{ id: "sl" }, { id: "cowsay" }, { id: "fortune" }, { id: "cmatrix" }, { id: "sandwich" }, { id: "forkbomb" }, { id: "rmroot" }], labs: [{ id: "01-meet-the-shell", title: "Meet the shell", summary: "Your first commands, how to get help for any command, and the keys that make you fast.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "who" }, { id: "host" }, { id: "up" }, { id: "cal" }, { id: "echo" }, { id: "man" }, { id: "apr" }, { id: "tab" }, { id: "hist" }, { id: "stop" }, { id: "list" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "elevendays" }, { id: "eliza" }] }, { id: "02-finding-your-way", title: "Finding your way around", summary: "One big tree of folders. Learn to move through it, list it properly and spot what is hidden.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "pwd" }, { id: "root" }, { id: "abs" }, { id: "big" }, { id: "rel" }, { id: "dash" }, { id: "home" }, { id: "hid" }, { id: "tree" }, { id: "stack" }, { id: "hier" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "drives" }, { id: "devnull" }] }, { id: "03-files-and-folders", title: "Make, move and remove", summary: "Turn a messy inbox into a tidy case folder, and handle the file names that trip everyone up.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "mk" }, { id: "touch" }, { id: "cp" }, { id: "mv" }, { id: "sp" }, { id: "what" }, { id: "rmd" }, { id: "dash" }, { id: "ln" }, { id: "hard" }, { id: "bak" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "toystory" }, { id: "grass" }] }, { id: "04-reading-files", title: "Read anything", summary: "Peek at huge logs without drowning in them, compare two versions, and read what is hidden in a program.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "cat" }, { id: "head" }, { id: "tail" }, { id: "wc" }, { id: "less" }, { id: "follow" }, { id: "diff" }, { id: "hexd" }, { id: "str" }, { id: "tac" }], desktop: { apps: ["terminal", "files", "editor", "guide"] }, rabbits: [{ id: "uselesscat" }, { id: "lessmore" }] }, { id: "05-nano-and-vim", title: "Edit files with nano and vim", summary: "One editor you can use right away, and one that is on every server. Learn to leave both.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "n1" }, { id: "n2" }, { id: "v1" }, { id: "v2" }, { id: "v3" }, { id: "v4" }, { id: "v5" }, { id: "v6" }, { id: "v7" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "vimexit" }, { id: "emacs" }, { id: "edstd" }] }, { id: "06-find-and-grep", title: "Find anything", summary: "Search a whole server by name, size, age and owner, then search inside files with grep.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "name" }, { id: "conf" }, { id: "size" }, { id: "new" }, { id: "own" }, { id: "exec" }, { id: "which" }, { id: "g1" }, { id: "g2" }, { id: "g3" }, { id: "g4" }, { id: "flag" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "waldo" }, { id: "grepname" }] }, { id: "07-pipes-and-redirection", title: "Pipes and redirection", summary: "Join small commands into tools nobody has written yet, and decide where every byte goes.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "out" }, { id: "app" }, { id: "in" }, { id: "err" }, { id: "both" }, { id: "pipe" }, { id: "uniq" }, { id: "tee" }, { id: "and" }, { id: "sub" }, { id: "xargs" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "gardenhose" }, { id: "yesman" }] }, { id: "08-text-tools", title: "Cut, sort, sed and awk", summary: "Turn raw logs and spreadsheets into answers, without opening a spreadsheet.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "cut" }, { id: "awk1" }, { id: "awk2" }, { id: "ip" }, { id: "http" }, { id: "tr" }, { id: "sed1" }, { id: "sed2" }, { id: "col" }, { id: "b64" }, { id: "sum" }], desktop: { apps: ["terminal", "files", "editor", "guide"] }, rabbits: [{ id: "caesar" }, { id: "shattered" }] }, { id: "09-permissions", title: "Users and permissions", summary: "Decide who may read, change and run. Fix five real mistakes, and use root without fear.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "id" }, { id: "calc" }, { id: "x" }, { id: "key" }, { id: "ww" }, { id: "fix" }, { id: "own" }, { id: "shadow" }, { id: "suid" }, { id: "umask" }, { id: "root" }], desktop: { apps: ["terminal", "perms", "files", "guide"] }, rabbits: [{ id: "staple" }, { id: "incident" }, { id: "beast" }] }, { id: "10-processes-and-jobs", title: "Processes, jobs and system health", summary: "See what is running and how full the machine is, stop what should not be, and keep long jobs alive after you leave.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "ps" }, { id: "tree" }, { id: "top" }, { id: "who" }, { id: "kill9" }, { id: "pkill" }, { id: "bg" }, { id: "stop" }, { id: "fg" }, { id: "nohup" }, { id: "nice" }, { id: "df" }, { id: "du" }], desktop: { apps: ["terminal", "taskmgr", "guide"] }, rabbits: [{ id: "firstborn" }, { id: "offandon" }] }, { id: "11-shell-and-scripts", title: "Your shell and your first scripts", summary: "Shape the shell to fit you, then write three small programs that do real work.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 35, checks: [{ id: "var" }, { id: "env" }, { id: "exp" }, { id: "code" }, { id: "al" }, { id: "s1" }, { id: "s2" }, { id: "s3" }, { id: "safe" }, { id: "path" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "steam" }, { id: "fizz" }] }, { id: "12-archives-packages-network", title: "Archives, packages and the network", summary: "Pack and unpack anything, install software safely, and move data between machines.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "tar" }, { id: "list" }, { id: "untar" }, { id: "gz" }, { id: "apt" }, { id: "ip" }, { id: "ss" }, { id: "dns" }, { id: "curl" }, { id: "wget" }, { id: "ssh" }, { id: "scp" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "tar" }, { id: "teapot" }] }, { id: "13-the-break-in", title: "Case file: the break-in on web01", summary: "Somebody got into the web server last night. Follow the trail, throw them out and write the report.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "ev" }, { id: "in" }, { id: "web" }, { id: "proc" }, { id: "flag" }, { id: "kill" }, { id: "shell" }, { id: "keys" }, { id: "pw" }, { id: "rep" }], desktop: { apps: ["terminal", "report", "files", "editor"] }, rabbits: [{ id: "cuckoo" }, { id: "hackback" }] }] }, { id: "03-linux-administration", number: 3, title: "Linux administration", tagline: "Keep a server running, find out why it stopped, and decide who gets in.", summary: "Defending a server starts with running one. You keep services alive, read what the machine tells you, manage people, disks and networks, harden the system, and then survive a very bad Monday.", rabbits: [{ id: "hollywood" }, { id: "bofh" }, { id: "wall" }], labs: [{ id: "01-services", title: "Services that stay up", summary: "Find out what runs on a server, repair what does not, and write a service of your own.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 40, checks: [{ id: "st" }, { id: "failed" }, { id: "boot" }, { id: "why" }, { id: "fix" }, { id: "test" }, { id: "enable" }, { id: "stop" }, { id: "mask" }, { id: "unit" }, { id: "run" }, { id: "kill" }, { id: "drop" }], desktop: { apps: ["terminal", "editor", "files", "taskmgr"] }, rabbits: [{ id: "initwar" }, { id: "daemon" }, { id: "chaosmonkey" }] }, { id: "02-schedules", title: "Jobs on a schedule", summary: "Plan work for the middle of the night, move the clock to test it, and find out why a job that works by hand fails in cron.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 40, checks: [{ id: "read" }, { id: "plan1" }, { id: "plan2" }, { id: "add" }, { id: "mail" }, { id: "path" }, { id: "log" }, { id: "sys" }, { id: "dot" }, { id: "name" }, { id: "once" }, { id: "timer" }, { id: "when" }], desktop: { apps: ["planner", "terminal", "editor", "files"] }, rabbits: [{ id: "friday13" }, { id: "y2038" }, { id: "midnightrush" }, { id: "teatime" }] }, { id: "03-logs", title: "Read what the server tells you", summary: "Follow events across services, find out why the server once restarted, and keep the logs from filling the disk.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 40, checks: [{ id: "unit" }, { id: "err" }, { id: "start" }, { id: "boot" }, { id: "kern" }, { id: "follow" }, { id: "auth" }, { id: "tag" }, { id: "route" }, { id: "rot" }, { id: "force" }, { id: "size" }], desktop: { apps: ["terminal", "logview", "editor", "files"] }, rabbits: [{ id: "moth" }, { id: "knots" }, { id: "log4shell" }] }, { id: "04-accounts", title: "People and privileges", summary: "A new colleague starts, another one has left, and somebody has far too many rights. Put it in order.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "add" }, { id: "pw" }, { id: "grp" }, { id: "join" }, { id: "zero" }, { id: "lock" }, { id: "hand" }, { id: "del" }, { id: "svc" }, { id: "who" }, { id: "rule" }, { id: "safe" }, { id: "skip" }, { id: "dir" }, { id: "acl" }], desktop: { apps: ["terminal", "perms", "editor", "files"] }, rabbits: [{ id: "nobodyhome" }, { id: "chess" }, { id: "sixdigits" }] }, { id: "05-ssh", title: "SSH, keys and locked doors", summary: "Replace passwords with keys, reach servers that are hidden behind others, and close the doors that attackers try first.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "key" }, { id: "copy" }, { id: "agent" }, { id: "mitm" }, { id: "conf" }, { id: "jump" }, { id: "tun" }, { id: "perm" }, { id: "eff" }, { id: "nopw" }, { id: "root" }, { id: "prove" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "port22" }, { id: "bishop" }, { id: "halfsecond" }] }, { id: "06-packages", title: "Packages, updates and trust", summary: "Repair a broken package source, update a server without surprises, and find a program that somebody has secretly replaced.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "bad" }, { id: "upd" }, { id: "count" }, { id: "sec" }, { id: "hold" }, { id: "up" }, { id: "boot" }, { id: "own" }, { id: "ver" }, { id: "inst" }, { id: "dbg" }, { id: "fix" }, { id: "purge" }, { id: "auto" }, { id: "daily" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "leftpad" }, { id: "supercow" }, { id: "debian" }] }, { id: "07-disks", title: "Disks that grow", summary: "Make a full file system larger while people are using it, add new ones, and learn what LVM, inodes and swap are for.", module: "03-linux-administration", difficulty: "advanced", estimated_minutes: 45, checks: [{ id: "full" }, { id: "vg" }, { id: "new" }, { id: "pv" }, { id: "ext" }, { id: "grow" }, { id: "cam" }, { id: "mount" }, { id: "tab" }, { id: "ino" }, { id: "tiny" }, { id: "swap" }, { id: "busy" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "fiveMB" }, { id: "lostfound" }, { id: "swapstory" }] }, { id: "08-network", title: "Network settings and a firewall", summary: "A server has moved to another room, and now nothing finds it. Repair its network, then decide which doors stay open.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "addr" }, { id: "name" }, { id: "gw" }, { id: "plan" }, { id: "test" }, { id: "eth1" }, { id: "hosts" }, { id: "open" }, { id: "ssh" }, { id: "web" }, { id: "on" }, { id: "only" }, { id: "limit" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "haiku" }, { id: "lockedout" }, { id: "sonar" }] }, { id: "09-boot", title: "Boot, kernel and recovery", summary: "A server does not come up after a restart. Bring it back from emergency mode, then learn to control what the kernel does.", module: "03-linux-administration", difficulty: "advanced", estimated_minutes: 45, checks: [{ id: "log" }, { id: "dev" }, { id: "fix" }, { id: "go" }, { id: "nofail" }, { id: "tgt" }, { id: "blame" }, { id: "kern" }, { id: "old" }, { id: "grub" }, { id: "ctl" }, { id: "usb" }, { id: "proof" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "elephants" }, { id: "hobby" }, { id: "tux" }] }, { id: "10-performance", title: "Why is this server so slow?", summary: "Everybody complains, and nobody knows why. Find out whether it is the processor, the memory or the disk, and help without switching anything off.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "cores" }, { id: "trend" }, { id: "cpu" }, { id: "nice" }, { id: "wait" }, { id: "disk" }, { id: "io" }, { id: "idle" }, { id: "mem" }, { id: "oom" }, { id: "limit" }, { id: "hang" }, { id: "free" }, { id: "files" }], desktop: { apps: ["terminal", "logview", "editor", "files"] }, rabbits: [{ id: "shouting" }, { id: "turbo" }, { id: "fivehundred" }] }, { id: "11-hardening", title: "Harden a server", summary: "An auditor gives this server a terrible score. Close what nobody needs, watch what matters, and raise the score above 85.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 55, checks: [{ id: "score" }, { id: "clear" }, { id: "telnet" }, { id: "cups" }, { id: "suid" }, { id: "nosuid" }, { id: "ww" }, { id: "fixww" }, { id: "ssh" }, { id: "banner" }, { id: "pw" }, { id: "audit" }, { id: "caught" }, { id: "f2b" }, { id: "unban" }, { id: "final" }], desktop: { apps: ["terminal", "logview", "editor", "files"] }, rabbits: [{ id: "hunter2" }, { id: "fishtank" }, { id: "mirai" }] }, { id: "12-backups", title: "Backups that really work", summary: "A contract has disappeared, and only the backup can help. Bring it back, then build a backup with history, encryption and a copy outside the house.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 60, checks: [{ id: "when" }, { id: "back" }, { id: "links" }, { id: "snap" }, { id: "keep" }, { id: "script" }, { id: "cron" }, { id: "pack" }, { id: "list" }, { id: "sum" }, { id: "test" }, { id: "gpg" }, { id: "away" }, { id: "open" }], desktop: { apps: ["terminal", "planner", "editor", "files"] }, rabbits: [{ id: "moontapes" }, { id: "arctic" }, { id: "myspace" }] }, { id: "13-bad-monday", title: "Case file: a very bad Monday", summary: "The website is down, the disk is full, and nobody has seen a backup since August. Repair it, and make sure that it never happens again.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 60, checks: [{ id: "web" }, { id: "full" }, { id: "big" }, { id: "hold" }, { id: "free" }, { id: "cause" }, { id: "up" }, { id: "rot" }, { id: "part" }, { id: "fs" }, { id: "tab" }, { id: "copy" }, { id: "night" }, { id: "test" }, { id: "patch" }, { id: "rep" }], desktop: { apps: ["terminal", "report", "logview", "planner"] }, rabbits: [{ id: "gitlab" }, { id: "spirit" }, { id: "backupday" }] }] }, { id: "04-windows-101", number: 4, title: "Windows 101", tagline: "Look behind the desktop of the system that most companies run on.", summary: "Most office computers run Windows, so most attacks end there. You learn the system from the inside with PowerShell and the built-in tools, protect a laptop, and find out what happened on it.", rabbits: [{ id: "solitaire" }, { id: "con" }, { id: "clippy" }], labs: [{ id: "01-first-steps", title: "First steps in PowerShell", summary: "Meet the command line of Windows, find commands you have never seen, and let the computer explain them.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 30, checks: [{ id: "who" }, { id: "date" }, { id: "year" }, { id: "tab" }, { id: "ver" }, { id: "find" }, { id: "help" }, { id: "alias" }, { id: "error" }, { id: "var" }, { id: "hist" }, { id: "boot" }], desktop: { apps: ["powershell", "files", "guide"] }, rabbits: [{ id: "monad" }, { id: "midnight95" }, { id: "win9" }] }, { id: "02-files", title: "Files, folders and what they hide", summary: "Move, copy, search and delete with PowerShell, then find out where a download came from and whether it is genuine.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 40, checks: [{ id: "go" }, { id: "hid" }, { id: "mk" }, { id: "cp" }, { id: "ren" }, { id: "tail" }, { id: "find" }, { id: "del" }, { id: "zone" }, { id: "hash" }, { id: "sign" }, { id: "rm" }, { id: "zip" }], desktop: { apps: ["powershell", "files", "editor", "guide"] }, rabbits: [{ id: "iloveyou" }, { id: "easteregg" }, { id: "longpath" }] }, { id: "03-objects", title: "Objects and the pipeline", summary: "Ask precise questions with a few short commands. Filter, sort, count, group and compare anything Windows knows.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 45, checks: [{ id: "gm" }, { id: "fl" }, { id: "sel" }, { id: "where" }, { id: "sort" }, { id: "group" }, { id: "csv" }, { id: "json" }, { id: "exp" }, { id: "each" }, { id: "diff" }, { id: "calc" }], desktop: { apps: ["powershell", "files", "editor", "guide"] }, rabbits: [{ id: "rubegoldberg" }, { id: "gauss" }, { id: "excelgenes" }] }, { id: "04-processes", title: "Processes and impostors", summary: "See what is running, who started it and from where. One program on this laptop pretends to be part of Windows.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 45, checks: [{ id: "top" }, { id: "hung" }, { id: "tree" }, { id: "host" }, { id: "imp" }, { id: "path" }, { id: "par" }, { id: "cmdl" }, { id: "sig" }, { id: "who" }, { id: "kill" }, { id: "what" }], desktop: { apps: ["powershell", "psadmin", "taskmgr", "files"] }, rabbits: [{ id: "bluescreen" }, { id: "idleproc" }, { id: "sandworm" }] }, { id: "05-services", title: "Services, the invisible workers", summary: "Repair a service that does not start, stop what nobody needs, and find the one that was installed for the wrong reasons.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 45, checks: [{ id: "st" }, { id: "denied" }, { id: "rest" }, { id: "broken" }, { id: "why" }, { id: "fix" }, { id: "rec" }, { id: "dep" }, { id: "dis" }, { id: "odd" }, { id: "when" }, { id: "gone" }], desktop: { apps: ["psadmin", "powershell", "services", "eventvwr"] }, rabbits: [{ id: "officespace" }, { id: "printnightmare" }, { id: "stuxnet" }] }, { id: "06-registry", title: "The registry, memory of Windows", summary: "Walk through the database that holds every setting, change one safely, and read the traces that people and programs leave there.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "cd" }, { id: "own" }, { id: "typ" }, { id: "ext" }, { id: "new" }, { id: "no" }, { id: "soft" }, { id: "run" }, { id: "rmrun" }, { id: "mru" }, { id: "rdp" }, { id: "exp" }, { id: "imp" }], desktop: { apps: ["powershell", "psadmin", "regedit", "files"] }, rabbits: [{ id: "regcleaner" }, { id: "killswitch" }, { id: "sixtyfour" }] }, { id: "07-accounts", title: "Users, groups and UAC", summary: "Decide who may use this laptop, and how much each of them may do. Somebody has more rights than they should.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "list" }, { id: "old" }, { id: "rid" }, { id: "adm" }, { id: "tok" }, { id: "priv" }, { id: "new" }, { id: "grp" }, { id: "dis" }, { id: "evil" }, { id: "reset" }, { id: "pol" }, { id: "lock" }], desktop: { apps: ["psadmin", "powershell", "usersapp", "guide"] }, rabbits: [{ id: "solarwinds123" }, { id: "zerocode" }, { id: "wargames" }] }, { id: "08-permissions", title: "NTFS permissions and shares", summary: "Decide who may read, change and share a folder, repair one that nobody can open, and close a hole that would hand over the computer.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "read" }, { id: "who" }, { id: "inh" }, { id: "grp" }, { id: "cut" }, { id: "give" }, { id: "test" }, { id: "deny" }, { id: "own" }, { id: "hidden" }, { id: "eff" }, { id: "share" }, { id: "hole" }, { id: "close" }], desktop: { apps: ["psadmin", "powershell", "files", "usersapp"] }, rabbits: [{ id: "panama" }, { id: "everyonefull" }, { id: "ntldr" }] }, { id: "09-event-logs", title: "Event logs, the black box", summary: "Somebody was busy on this laptop last night. Windows wrote it all down. Learn to ask for the right lines, and switch on the recording that is missing.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "list" }, { id: "new" }, { id: "deny" }, { id: "count" }, { id: "ip" }, { id: "type" }, { id: "gui" }, { id: "in" }, { id: "acc" }, { id: "grp" }, { id: "clr" }, { id: "aud" }, { id: "cmdl" }, { id: "sbl" }], desktop: { apps: ["psadmin", "powershell", "eventvwr", "guide"] }, rabbits: [{ id: "eighteenmin" }, { id: "olympics" }, { id: "sixsixsix" }] }, { id: "10-autostart", title: "Scheduled tasks and other hiding places", summary: "Let Windows work while you sleep. Then search all the places where a program can hide so that it always comes back.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "make" }, { id: "run" }, { id: "res" }, { id: "odd" }, { id: "as" }, { id: "dec" }, { id: "off" }, { id: "folder" }, { id: "runk" }, { id: "clean" }, { id: "shell" }, { id: "fix" }, { id: "base" }], desktop: { apps: ["psadmin", "powershell", "taskschd", "regedit"] }, rabbits: [{ id: "chernobyl" }, { id: "base64joke" }, { id: "groundhog" }] }, { id: "11-network", title: "Network and firewall", summary: "The web does not work, a program is listening that nobody ordered, and the firewall has a hole. Repair all three.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "ip" }, { id: "gw" }, { id: "name" }, { id: "dns" }, { id: "fix" }, { id: "res" }, { id: "web" }, { id: "port" }, { id: "lis" }, { id: "prog" }, { id: "far" }, { id: "end" }, { id: "rule" }, { id: "pub" }], desktop: { apps: ["powershell", "psadmin", "winsec", "taskmgr"] }, rabbits: [{ id: "starwars" }, { id: "eightdns" }, { id: "pingdeath" }] }, { id: "12-security", title: "Harden this laptop", summary: "The protection is off, updates are missing and the disk can be read by anybody. Make this laptop fit for the outside world.", module: "04-windows-101", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "stat" }, { id: "on" }, { id: "exc" }, { id: "rex" }, { id: "sig" }, { id: "scan" }, { id: "upd" }, { id: "smb" }, { id: "bit" }, { id: "pol" }, { id: "rs" }, { id: "unb" }, { id: "lock" }], desktop: { apps: ["psadmin", "powershell", "winsec", "files"] }, rabbits: [{ id: "eicar" }, { id: "bitlockerpizza" }, { id: "mcafeevideo" }] }, { id: "13-command-prompt", title: "The old Command Prompt", summary: "It is older than Windows, and it is still everywhere. Learn enough cmd to work on any Windows, read old scripts and write a small one.", module: "04-windows-101", difficulty: "beginner", estimated_minutes: 45, checks: [{ id: "dir" }, { id: "type" }, { id: "find" }, { id: "ren" }, { id: "red" }, { id: "pipe" }, { id: "var" }, { id: "script" }, { id: "log" }, { id: "who" }, { id: "for" }, { id: "own" }], desktop: { apps: ["cmd", "editor", "files", "guide"] }, rabbits: [{ id: "dosprice" }, { id: "formatc" }, { id: "abortretry" }] }, { id: "14-break-in", title: "Case file: break-in on WS-12", summary: "This morning, Mira opened an invoice. Find out what happened after that click, stop it, clean up, and write the report.", module: "04-windows-101", difficulty: "advanced", estimated_minutes: 60, checks: [{ id: "proc" }, { id: "conn" }, { id: "par" }, { id: "enc" }, { id: "doc" }, { id: "from" }, { id: "acct" }, { id: "out" }, { id: "stop" }, { id: "back" }, { id: "run" }, { id: "user" }, { id: "def" }, { id: "rep" }], desktop: { apps: ["psadmin", "powershell", "eventvwr", "taskmgr"] }, rabbits: [{ id: "melissa" }, { id: "notpetya" }, { id: "elkcloner" }] }] }, { id: "08-networking", number: 8, title: "Networking fundamentals", tagline: "Build networks, watch every packet travel, and find out why one never arrives.", summary: "Every attack and every defence travels through a network. You build small networks by hand, take real packets apart, calculate subnets without fear, separate what must not meet, and solve a case where the network itself is the witness.", rabbits: [{ id: "pigeon" }], labs: [{ id: "01-what-is-a-network", title: "What is a network?", summary: "Look inside a small office. Send your first packets, stop the time while they travel, pull a cable, and follow the way out to the internet.", module: "08-networking", difficulty: "beginner", estimated_minutes: 35, checks: [{ id: "look" }, { id: "count" }, { id: "me" }, { id: "first" }, { id: "inside" }, { id: "word" }, { id: "switchoff" }, { id: "proof" }, { id: "repair" }, { id: "door" }, { id: "far" }, { id: "time" }], desktop: { apps: ["netlab", "terminal", "guide", "pc2"] }, rabbits: [{ id: "shovel" }, { id: "selfping" }, { id: "lo" }] }, { id: "02-cables-and-wifi", title: "Cables, Wi-Fi and hardware", summary: "A slow computer, a dead one, a server that loses packets, and a laptop without signal. Test the cables, lay a glass fibre, and find a free channel in the air.", module: "08-networking", difficulty: "beginner", estimated_minutes: 45, checks: [{ id: "slow" }, { id: "wires" }, { id: "gigabit" }, { id: "dead" }, { id: "loss" }, { id: "errors" }, { id: "nas" }, { id: "gate" }, { id: "camera" }, { id: "air" }, { id: "channel" }, { id: "join" }, { id: "signal" }], desktop: { apps: ["netlab", "terminal", "air", "guide"] }, rabbits: [{ id: "sharks" }, { id: "microwave" }, { id: "wifiname" }] }] }];

// src/data/eggs.js
var EGGS = {};
var fill = (m) => {
  for (const e of m.rabbits) EGGS[e.id] = { ...e, m: m.id };
  for (const l of m.labs) for (const e of l.rabbits) EGGS[e.id] = { ...e, m: m.id, lab: l.id };
};
for (const m of gen_default) fill(m);
var learnEggs = fill;
var holesOf = (m, lab) => Object.values(EGGS).filter((e) => e.m === m && e.lab === lab);

// src/ui/chrome.js
var full2 = {};
var loadModule = (id) => full2[id] ??= MODULES[id]().then((x) => {
  learnEggs(x.default);
  return x.default;
}, (e) => {
  delete full2[id];
  throw e;
});
var labKey = (l) => `${l.module}/${l.id}`;
var findLab = (m, l) => {
  const M = gen_default.find((x) => x.id === m);
  return M && [M, M.labs.find((x) => x.id === l)];
};
var nextLab = (mod, lab) => mod.labs[mod.labs.indexOf(lab) + 1] ?? gen_default[gen_default.findIndex((m) => m.id === mod.id) + 1]?.labs[0] ?? null;
var parts = (l, r) => {
  const n = Object.keys(r?.done ?? {}).filter((k) => l.checks.some((c) => c.id === k)).length;
  const m = r?.solved ? 1 : n / l.checks.length;
  return { read: !!r?.read, n, mission: m, quiz: !!r?.quiz, pct: Math.floor((r?.read ? 20 : 0) + m * 60 + (r?.quiz ? 20 : 0)), full: !!(r?.read && m === 1 && r?.quiz) };
};
var svg = { sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>', moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>' };
function themeButton() {
  const g = () => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${document.documentElement.dataset.theme === "light" ? svg.sun : svg.moon}</svg>`;
  const b = h("button.ib", { type: "button", ariaLabel: "Switch between dark and light", title: "Dark or light", html: g(), onClick: () => {
    const n = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = n;
    try {
      localStorage.setItem("ss-theme", n);
    } catch {
    }
    b.innerHTML = g();
  } });
  return b;
}
function soundButton() {
  const b = h("button.ib", { type: "button", ariaLabel: "Sound", title: "Sound on or off", onClick: () => {
    setSound(!soundOn());
    dispatchEvent(new Event("ss-sound"));
  } });
  const d = () => b.replaceChildren(line(soundOn() ? "sound" : "mute", 18));
  d();
  addEventListener("ss-sound", d);
  return b;
}
var brand = (href = "https://shellschool.net/") => h("a.brand", { href }, h("span.glyph", {}, ">_"), h("span.bt", {}, "Shell", h("span.school", {}, "School")));

// src/ui/labview.js
function machineFor(d) {
  const m = kitMachine(d) ?? baseMachine(d);
  kitSetup(m, d);
  return m;
}
function baseMachine(d) {
  if (d.machine === "ws") {
    const m = buildWS(d.world);
    if (m.vfs.exists(m.home + "/Downloads")) m.hexDir = m.home + "/Downloads";
    if (d.world?.infected) m.hexDir = m.home + "/AppData/Roaming/Updater";
    return m;
  }
  const w2 = linuxFor(d);
  const user = d.user ?? "learner", home = w2.users[user].home;
  return { skin: "linux", ...w2, user, home, userLabel: user, start: d.start, history: [...d.history ?? []], assoc: {}, places: [["Home", home], ["Documents", home + "/Documents"], ["Downloads", home + "/Downloads"], ["Logs", "/var/log"], ["Computer", "/"]], missing: [...d.world?.missing ?? [], ...w2.missing ?? []], banner: d.banner };
}
function labView(root2, mod, lab, go2) {
  const key = labKey(lab);
  const P2 = () => store.lab(key);
  const rec = P2();
  let tab = "mission", desk = null, state = null, machine = null, open = null, dead = false, timers = [], openG = null, tipHtml = null, tipFor = null, rabOpen = false, beat = 0;
  const panel = h("section.mission", { ariaLabel: "Mission" }), body = h("div.m-body"), stage = h("div.stage"), host = h("div");
  const n = mod.labs.indexOf(lab);
  const tabs = h("div.m-tabs", { role: "tablist" }, [["lesson", "Lesson"], ["mission", "Mission"], ["quiz", "Quiz"]].map(([k, t], i) => h("button", { type: "button", role: "tab", "data-k": k, onClick: () => show(k) }, h("i.tk", { "data-n": i + 1 }), t)), h("span.m-pct", { role: "status", title: "Lesson, mission and quiz together" }));
  const state3 = () => parts(lab, P2());
  const marks = () => {
    const s2 = state3();
    for (const b of tabs.querySelectorAll("button")) {
      const ok = { lesson: s2.read, mission: s2.mission === 1, quiz: s2.quiz }[b.dataset.k];
      b.classList.toggle("ok", ok);
      const i = b.querySelector(".tk");
      i.replaceChildren(ok ? line("check", 13) : i.dataset.n);
      b.setAttribute("aria-label", { lesson: "Lesson", mission: "Mission", quiz: "Quiz" }[b.dataset.k] + (ok ? ", done" : ""));
    }
    tabs.querySelector(".m-pct").textContent = s2.pct + "%";
  };
  const nextPart = () => {
    const s2 = state3();
    return !s2.read ? "lesson" : s2.mission < 1 ? "mission" : !s2.quiz ? "quiz" : null;
  };
  const full3 = h("button.btn.sm.ghost.full", { type: "button", hidden: !document.fullscreenEnabled, onClick: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen() });
  const fsDraw = () => {
    const on2 = !!document.fullscreenElement;
    full3.title = on2 ? "Leave full screen" : "Full screen";
    full3.setAttribute("aria-label", full3.title);
    full3.replaceChildren(line(on2 ? "shrink" : "expand", 18), h("span", {}, on2 ? "Exit full screen" : "Full screen"));
  };
  fsDraw();
  document.addEventListener("fullscreenchange", fsDraw);
  const swap = h("div.pane-sw", { role: "group", ariaLabel: "View" }, [["m", "Learn"], ["d", "Computer"]].map(([k, t]) => h("button", { type: "button", "data-p": k, onClick: () => pane(k) }, t)));
  const pane = (k) => {
    view.dataset.pane = k;
    for (const b of swap.children) b.classList.toggle("on", b.dataset.p === k);
    if (k === "d") requestAnimationFrame(() => desk?.arrange(false));
  };
  const split2 = h("div.split", { role: "separator", ariaOrientation: "vertical", ariaLabel: "Resize the mission panel", tabIndex: 0, onKeydown: (e) => {
    const d = { ArrowLeft: -24, ArrowRight: 24 }[e.key];
    if (d) {
      width(panel.offsetWidth + d);
      e.preventDefault();
    }
  }, onPointerdown: (e) => {
    const w2 = panel.offsetWidth;
    e.preventDefault();
    drag(e, { threshold: 1, cursor: "col-resize", move: (dx) => width(w2 + dx) });
  }, onDblclick: () => width(372) });
  const width = (w2) => {
    w2 = clamp(w2, 290, Math.min(620, innerWidth * 0.55));
    panel.style.flexBasis = w2 + "px";
    try {
      localStorage.setItem("ss-panel", w2);
    } catch {
    }
  };
  const reset = () => desk.ask({ title: "Reset this lab?", body: "The computer goes back to how it was, and your tasks in this lab are cleared. Your lesson, your quiz and your best score stay.", ok: "Reset", danger: true, run: () => {
    const r = P2();
    r.done = {};
    r.h = {};
    openG = open = tipHtml = null;
    r.walk = false;
    store.save();
    boot();
    show("mission");
    marks();
    drawStrip();
  } });
  const head = h("header.lab-h", {}, h("a.brand", { href: "#/", title: "All modules" }, h("span.glyph", {}, ">_"), h("span.bt", {}, "Shell", h("span.school", {}, "School"))), h("div.crumb-l", {}, h("a", { href: "#/" }, "Foundations"), h("span", {}, "/"), h("a.cm", { href: `#/m/${mod.id}` }, mod.title), h("span.cm", {}, "/"), h("b", {}, `${n + 1}. ${lab.title}`)), swap, h("div.lab-t", {}, h("button.btn.sm.ghost", { type: "button", onClick: () => reset() }, line("reset", 15), h("span", {}, "Reset")), h("button.ib", { type: "button", title: "Show me around", ariaLabel: "Show me around", onClick: () => tour() }, "?"), soundButton(), themeButton(), full3));
  panel.append(tabs, body);
  const strip = h("div.strip"), sheet = h("div.sheet", { hidden: true });
  stage.append(strip, sheet, host);
  const view = h("div.lab", {}, head, h("div.lab-m", {}, panel, split2, stage));
  clear(root2).append(view);
  try {
    const w2 = +localStorage.getItem("ss-panel");
    if (w2 && !small()) panel.style.flexBasis = clamp(w2, 290, innerWidth * 0.55) + "px";
  } catch {
  }
  pane("m");
  function boot(quiet) {
    timers.forEach(clearTimeout);
    timers = [];
    if (state) state.stopped = true;
    desk?.destroy();
    machine = machineFor(lab.desktop);
    state = new LabState({ ...lab, anywhere: mod.rabbits }, machine, P2().done);
    desk = new Desktop(host, { skin: machine.skin, apps: lab.desktop.apps, machine, onReset: reset });
    desk.ctx0 = { state, lab };
    if (machine.sys?.admin) {
      const S = state;
      machine.sys.note = (x, ...a) => S.note(x, ...a);
      for (const R2 of Object.values(machine.net.remote)) if (R2.sys) R2.sys.note = () => S.poke();
      clearInterval(beat);
      const Y = machine.sys;
      beat = setInterval(() => !dead && Y.tick(), 1e3);
    }
    if (machine.kind) {
      const S = state;
      machine.note = (x, ...a) => S.note(x, ...a);
    }
    machine.started?.({ state, desk, lab });
    desk.onReboot = () => boot(true);
    state.on((t, ...a) => {
      if (dead) return;
      if (t === "check") {
        const r = P2();
        r.done = { ...state.done };
        r.at = Date.now();
        store.save();
        marks();
        play("good");
        if (!lab.checks.every((x) => state.done[x.id])) celebrate();
        open = null;
        openG = null;
        tipHtml = null;
        if (tab === "mission") mission(a[0].id);
        drawStrip(a[0]);
      } else if (t === "idle") tipNow(a[0]);
      else if (t === "solved") solved2();
      else if (t === "egg") {
        if (a[1]) later(500, () => rabbit(a[0], true));
        else rabbit(a[0]);
      } else if (t === "open-link") link(a[0]);
    });
    const start = () => {
      if (dead) return;
      for (const id of lab.desktop.open ?? []) desk.open(id);
      if (small()) desk.wm.focus(desk.wm.wins[0] ?? null, false);
      const N = lab.desktop.notify;
      if (N && !quiet) later(1600, () => desk.notify(N.title, N.body, { icon: N.icon ?? "report", ms: 15e3 }));
      state.poke();
    };
    later(quiet || calm() ? 0 : 260, start);
    if (!quiet) anim(host, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
  }
  const later = (ms, f) => {
    const t = setTimeout(() => !dead && f(), ms);
    timers.push(t);
    return t;
  };
  function rabbit(id, quiet) {
    const e = EGGS[id];
    if (!e || e.m !== mod.id || e.lab && e.lab !== lab.id) return;
    const fresh = store.egg(id);
    if (!fresh && quiet) return;
    play("rabbit");
    const L = holesOf(mod.id, e.lab), c = L.filter((x) => store.data.eggs[x.id]).length;
    desk.notify(e.title, e.story, { kind: "rabbit", ms: 14e3, tag: fresh ? `Rabbit hole ${c} of ${L.length} ${e.lab ? "in this lab" : "that work anywhere in this module"}` : null, action: e.link && { label: e.link[0] + " (new tab)", run: () => window.open(e.link[1], "_blank", "noopener,noreferrer") } });
    body.querySelector(".rab")?.replaceWith(holes());
  }
  function holes() {
    const part = (t, L) => {
      const n2 = L.filter((e) => store.data.eggs[e.id]).length;
      return [h("h3", {}, t, h("span", {}, `${n2} of ${L.length} found`)), h("ul", {}, L.map((e) => store.data.eggs[e.id] ? h("li.got", {}, line("rabbit", 18), h("div", {}, h("b", {}, e.title), h("p", {}, e.story), e.link && h("a", { href: e.link[1], target: "_blank", rel: "noopener noreferrer" }, e.link[0]))) : h("li", {}, line("search", 18), h("div", { html: e.clueHtml }))))];
    };
    const el = h("details.rab", { open: rabOpen, onToggle: () => {
      rabOpen = el.open;
    } }, h("summary", {}, line("rabbit", 19), h("span", {}, "Rabbit holes"), h("small", {}, `${holesOf(mod.id, lab.id).filter((e) => store.data.eggs[e.id]).length} of ${lab.rabbits.length} in this lab`), line("chev", 16)), h("p.rab-i", {}, "Optional detours, just for fun. Here are the clues."), ...part("Only in this lab", holesOf(mod.id, lab.id)), ...part("Anywhere in this module", holesOf(mod.id)));
    return el;
  }
  function link(u) {
    let url;
    try {
      url = new URL(u);
    } catch {
      return;
    }
    if (!/^https?:$/.test(url.protocol)) return;
    const rick = /dQw4w9WgXcQ/.test(u);
    play("open");
    desk.ask({ title: "Open this link?", body: h("div", {}, "It leaves the simulated computer and opens a real page in a new tab. Always read the address first:", h("code.url", {}, url.protocol + "//", h("b", {}, url.host), url.pathname + url.search)), ok: "Open in a new tab", icon: "guide", run: () => {
      window.open(u, "_blank", "noopener,noreferrer");
      if (rick) rabbit("rick");
    }, no: () => rick && rabbit("rick") });
  }
  const price = (c, i) => i === 0 ? 0 : i === c.hints.length - 1 ? 3 : 1;
  const cost = () => {
    const r = P2();
    return Math.min(90, lab.checks.reduce((a, c) => a + c.hints.slice(0, r.h?.[c.id] ?? 0).reduce((s2, _, i) => s2 + price(c, i), 0) + ((r.h?.[c.id] ?? 0) > c.hints.length ? 5 : 0), 0) + (r.walk ? 40 : 0));
  };
  const current = () => {
    const D = P2().done, left = lab.checks.filter((c) => !D[c.id]);
    return left.find((c) => c.id === open) ?? left.find((c) => !c.after || D[c.after]) ?? null;
  };
  const groupOf = (id) => lab.groups.findIndex((g) => g.checks.includes(id));
  const card = (c) => h("div.o-b", {}, h("p.learn", { html: c.learnHtml }), c.detailHtml && h("p.todo", { html: c.detailHtml }), work(c), h("div.near", { role: "status", "data-tip": c.id }), h("button.more", { type: "button", onClick: () => {
    pane("m");
    sheetOpen(false);
    show("lesson", c.see.id);
  } }, `Lesson: ${c.see.t}`));
  function paintTip(pop) {
    for (const e of view.querySelectorAll("[data-tip]")) {
      const on2 = tipHtml && e.dataset.tip === tipFor;
      if (!on2) {
        clear(e);
        continue;
      }
      if (e.dataset.h === tipHtml && e.firstChild) continue;
      e.dataset.h = tipHtml;
      clear(e).append(line("bulb", 16), h("span", { html: tipHtml }));
      if (pop) anim(e, [{ opacity: 0, transform: "translateY(-5px)" }, { opacity: 1, transform: "none" }], { duration: 200 });
    }
    strip.classList.toggle("has-near", !!tipHtml && !!strip.querySelector(".near"));
  }
  function tipNow(ln) {
    const c = current();
    if (!c) return;
    const s2 = state.tip(c, ln);
    if (s2 === null && !ln && tipFor === c.id && tipHtml) {
      if (!c.near.some((n2) => n2.k === "if" && n2.html === tipHtml)) return;
    }
    if (s2 === tipHtml && tipFor === c.id) return;
    tipHtml = s2;
    tipFor = c.id;
    paintTip(true);
    if (s2) play("tick");
  }
  function mission(flash) {
    const r = P2(), D = r.done;
    const left = lab.checks.filter((c) => !D[c.id]);
    const cur = current();
    const fin = !left.length;
    const pct = (lab.checks.length - left.length) / lab.checks.length;
    const cg = openG ?? (cur ? groupOf(cur.id) : -1);
    let no = 0;
    const groups = lab.groups.map((g, gi) => {
      const L = g.checks.map((id) => lab.checks.find((c) => c.id === id)), dn = L.filter((c) => D[c.id]).length, all = dn === L.length, shown = gi === cg;
      const first = no;
      no += L.length;
      const items = h("ol.objs", { hidden: !shown }, L.map((c, i) => {
        const ok = !!D[c.id], on2 = c === cur && !ok;
        const li = h("li", { class: `${ok ? "ok" : ""} ${on2 ? "on" : ""}`, "data-c": c.id }, h("button.o-h", { type: "button", ariaExpanded: String(on2), onClick: () => {
          if (ok) return;
          open = c.id;
          openG = gi;
          tipHtml = null;
          mission();
          drawStrip();
        } }, h("span.o-n", {}, ok ? line("check", 15) : first + i + 1), h("span.o-t", { html: c.titleHtml })), on2 && card(c));
        if (c.id === flash) anim(li.firstChild.firstChild, [{ transform: "scale(.3)" }, { transform: "scale(1.25)" }, { transform: "none" }], { duration: 380 });
        return li;
      }));
      return h("section.grp", { class: `${shown ? "open" : ""} ${all ? "done" : ""}`, "data-g": gi }, h("button.g-hd", { type: "button", ariaExpanded: String(shown), onClick: () => {
        openG = shown ? -1 : gi;
        mission();
      } }, h("b", {}, g.title), h("span.g-n", {}, all ? line("check", 16) : `${dn} of ${L.length}`), line("chev", 16)), items);
    });
    const top = body.scrollTop;
    clear(body).append(h("div.m-in", {}, h("h1", {}, lab.title), h("p.m-sum", {}, lab.summary), h("div.m-meta", {}, h("span", {}, lab.difficulty[0].toUpperCase() + lab.difficulty.slice(1)), h("span", {}, `About ${lab.estimated_minutes} minutes`), h("span", {}, `${lab.checks.length - left.length} of ${lab.checks.length} done`)), h("div.bar-p", { role: "progressbar", ariaValueNow: Math.round(pct * 100), ariaLabel: "Progress" }, h("i", { style: { width: pct * 100 + "%" } })), fin && winCard(), h("div.grps", {}, groups), !fin && walk(), holes(), h("p.sim", {}, "Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.")));
    body.scrollTop = flash || open || openG !== null ? top : 0;
    if (flash) toTask();
    if (open && !small()) body.querySelector("li.on input")?.focus({ preventScroll: true });
    paintTip();
    marks();
    tabs.querySelector("[data-k=quiz]").classList.toggle("new", fin && !r.quiz);
  }
  function toTask() {
    const li = body.querySelector("li.on");
    if (!li) return;
    const go3 = () => {
      const y = li.getBoundingClientRect().top - body.getBoundingClientRect().top;
      body.scrollTo({ top: body.scrollTop + y - 14, behavior: calm() ? "auto" : "smooth" });
    };
    go3();
    later(420, () => {
      if (li.isConnected && Math.abs(li.getBoundingClientRect().top - body.getBoundingClientRect().top - 14) > 40) go3();
    });
    if (!small() && !stage.contains(document.activeElement)) li.querySelector("input")?.focus({ preventScroll: true });
  }
  function sheetOpen(v) {
    const was = !sheet.hidden;
    sheet.hidden = !v;
    strip.querySelector("button")?.setAttribute("aria-expanded", !!v);
    if (v) {
      const c = current();
      if (!c) return;
      clear(sheet).append(h("h2", { html: c.titleHtml }), card(c));
      paintTip();
      if (!was) anim(sheet, [{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }], { duration: 180 });
    } else clear(sheet);
  }
  function drawStrip(done) {
    const c = current(), n2 = lab.checks.length, d = n2 - lab.checks.filter((x) => !P2().done[x.id]).length;
    sheetOpen(false);
    if (done && small()) {
      clear(strip).append(h("div.st-ok", {}, line("check", 18), h("span", { html: done.titleHtml })));
      anim(strip.firstChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
      later(1100, () => drawStrip());
      return;
    }
    clear(strip).append(...[h("button", { type: "button", ariaExpanded: "false", onClick: () => c ? sheetOpen(sheet.hidden) : pane("m") }, h("span.st-n", {}, c ? `${Math.min(n2, d + 1)}/${n2}` : line("check", 16)), h("span.st-t", { html: c ? c.titleHtml : nextPart() ? "Mission complete. Go on with the " + nextPart() : "Lab complete" }), line("chev", 16)), c && h("div.near", { "data-tip": c.id, role: "status" })].filter(Boolean));
    paintTip();
  }
  function work(c) {
    const flag = c.type === "flag_submitted", typed = c.type !== "simulated_state";
    const box = h("div.hint-l", { role: "status" });
    const used = () => P2().h?.[c.id] ?? 0;
    const lamp = h("button.hint-b", { type: "button", onClick: () => {
      const n2 = used();
      if (n2 > c.hints.length) return;
      const r = P2();
      (r.h ??= {})[c.id] = n2 + 1;
      store.save();
      play("tick");
      draw(true);
    } });
    const draw = (fresh) => {
      const n2 = used(), all = c.hints.length, p = n2 < all ? price(c, n2) : 5;
      lamp.classList.toggle("lit", n2 > 0);
      lamp.classList.toggle("key", n2 === all);
      lamp.disabled = n2 > all;
      if (fresh) {
        lamp.classList.remove("flick");
        lamp.offsetWidth;
        lamp.classList.add("flick");
      }
      clear(lamp).append(line(n2 === all ? "key" : "bulb", 19), h("span", {}, !n2 ? "Hint" : n2 > all ? "Answer shown" : n2 === all ? "Show answer" : n2 === all - 1 ? "Show me how" : "Next hint"), h("small", {}, n2 > all ? "" : p ? `-${p} point${p > 1 ? "s" : ""}` : "free"));
      clear(box).append(...c.hints.slice(0, n2).map((t, k) => h("div.hint", {}, h("b", {}, `Hint ${k + 1} of ${all}`), h("p", { html: t }))), ...n2 > all ? [reveal()] : []);
      if (fresh && box.lastChild) {
        anim(box.lastChild, [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 240 });
        box.lastChild.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
      }
    };
    const reveal = () => {
      const A = c.answer;
      const typeIt = (t, w2) => {
        pane("d");
        sheetOpen(false);
        const x = desk.open(w2);
        later(80, () => x?.inst?.type ? x.inst.type(t) : (x?.inst?.term ?? machine.term)?.type(t));
      };
      const T = lab.desktop.term ?? "terminal", cut = (t) => {
        const x = /^\[([\w-]+)\] ([\s\S]*)$/.exec(t);
        return x ? [x[2], x[1]] : [t, T];
      };
      const mixed = A.cmds?.some((t) => cut(t)[1] !== T);
      return h("div.hint.answer", {}, h("b", {}, "The answer"), A.v !== void 0 ? h("div.an-v", {}, h("code", {}, A.v), h("button.btn.sm", { type: "button", onClick: (e) => {
        const f = e.target.closest("form").querySelector("input");
        f.value = A.v;
        f.focus();
      } }, "Fill it in")) : A.cmds ? [h("p", {}, A.cmds.length > 1 ? "Run these, one after another:" : "Run this:"), A.cmds.map((t) => cut(t)).map(([t, w2]) => h("div.an-c", {}, h("code", {}, t), mixed && h("small.an-w2", {}, desk.nameOf(w2)), h("button.btn.sm", { type: "button", onClick: () => typeIt(t, w2) }, "Type it")))] : h("ol", {}, A.steps.map((s2) => h("li", { html: s2 }))), h("p.an-w", {}, "Before you go on, read the hints again and make sure you see why it works."));
    };
    draw();
    if (!typed) return h("div.ans", {}, h("div.acts", {}, lamp), box);
    let miss = 0;
    const i = h("input", { type: "text", spellcheck: false, autocomplete: "off", autocapitalize: "off", placeholder: flag ? "SHELLSCHOOL{...}" : c.prompt ?? "Your answer", ariaLabel: flag ? "Flag" : c.prompt ?? "Your answer" }), fb = h("small.a-f", { role: "status" });
    return h("form.ans", { onSubmit: (e) => {
      e.preventDefault();
      if (!i.value.trim()) return i.focus();
      if (state.answer(c, i.value)) return;
      play("bad");
      miss++;
      if (miss > 1 && used() <= c.hints.length) {
        lamp.classList.remove("flick");
        lamp.offsetWidth;
        lamp.classList.add("flick");
      }
      i.classList.add("bad");
      fb.innerHTML = flag ? "That is not the flag. Copy all of it, with the brackets." : state.lastTip ?? c.wrong ?? "Not that. Look again, or switch on the light for a hint.";
      anim(i, [{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "0" }], { duration: 200 });
      i.select();
    } }, i, fb, h("div.acts", {}, h("button.btn.sm.pri", { type: "submit" }, "Check"), lamp), box);
  }
  function walk() {
    const r = P2();
    const bx = h("div.stuck");
    if (r.walk) bx.append(h("div.walk", {}, h("h3", {}, "Walkthrough"), h("div.md", { html: lab.walk })));
    else bx.append(h("button.more", { type: "button", onClick: () => {
      P2().walk = true;
      store.save();
      mission();
      body.querySelector(".stuck")?.scrollIntoView({ block: "nearest" });
    } }, "Show the full walkthrough of this lab (-40 points)"));
    return bx;
  }
  const WANT = { lesson: ["Read the lesson", "The lesson is still missing. Read it to the end."], mission: ["Go on with the mission", "Some tasks of the mission are still open."], quiz: ["Take the quiz", `Now see what stuck: ${lab.quiz.length} quick questions.`] };
  function winCard() {
    const r = P2(), n2 = nextPart(), nx = nextLab(mod, lab);
    return h("div.win-c", {}, h("b", {}, n2 ? "Mission complete" : "Lab complete: 100%"), h("p", {}, `Score ${r.best ?? 100 - cost()} out of 100.${r.quiz ? ` Quiz ${r.quiz[0]} of ${r.quiz[1]}.` : ""} ${n2 ? WANT[n2][1] : "Lesson read, mission done, quiz answered."}`), h("div", {}, n2 ? h("button.btn.sm.pri", { type: "button", onClick: () => show(n2) }, WANT[n2][0]) : nx && h("a.btn.sm.pri", { href: `#/m/${nx.module}/${nx.id}` }, "Next: " + nx.title), n2 !== "lesson" && h("button.btn.sm", { type: "button", onClick: () => show("lesson") }, "Read the lesson again")));
  }
  function finish() {
    marks();
    const r = P2();
    if (nextPart() || r.full) return false;
    r.full = Date.now();
    store.save();
    later(350, () => play("win"));
    celebrate(true, "Lesson, mission and quiz: 100%");
    const nx = nextLab(mod, lab);
    const all = mod.labs.every((l) => parts(l, store.peek(labKey(l))).full);
    later(500, () => desk.notify(all ? `${mod.title}: 100%` : "Lab complete: 100%", all ? "You finished every lesson, every mission and every quiz of this module." : `You scored ${r.best} out of 100, and ${r.quiz[0]} of ${r.quiz[1]} in the quiz.`, { ms: 9e3, action: nx && { label: "Next lab", run: () => go2(`#/m/${nx.module}/${nx.id}`) } }));
    return true;
  }
  function solved2() {
    const r = P2();
    const s2 = 100 - cost();
    r.best = Math.max(r.best ?? 0, s2);
    r.solved ??= Date.now();
    store.save();
    if (!finish()) {
      later(350, () => play("win"));
      celebrate(true, `Mission complete. You scored ${s2} out of 100`);
    }
    if (tab !== "mission") show("mission");
    else mission();
    body.scrollTop = 0;
    drawStrip();
  }
  function lesson(at) {
    const L = h("div.md", { html: lab.lessonHtml });
    for (const t2 of L.querySelectorAll("table")) for (const c of t2.querySelectorAll("tbody td:first-child")) c.classList.add("k");
    const S = Object.entries(lab.standards ?? {}).flatMap(([, v]) => v);
    clear(body).append(h("div.m-in", {}, h("h1", {}, lab.title), L, S.length ? h("div.std", {}, h("b", {}, "Maps to "), S.join(", ")) : "", lessonEnd()));
    body.scrollTop = 0;
    const t = at && L.querySelector("#" + at);
    if (t) {
      body.scrollTop = t.getBoundingClientRect().top - body.getBoundingClientRect().top - 14;
      t.classList.add("here");
    }
  }
  function lessonEnd() {
    const el = h("div.les-end");
    const read = () => {
      const r = P2();
      if (r.read) return;
      r.read = Date.now();
      store.save();
      marks();
      finish();
      draw();
    };
    const draw = () => {
      const s2 = state3(), n2 = nextPart();
      clear(el).append(h("b", {}, s2.read ? "Lesson read" : "The end of the lesson"), h("p", {}, n2 === "quiz" ? "The mission is done, too. Only the quiz is left." : n2 ? "Now try it yourself on the simulated computer. You can come back here at any time." : "You have finished every part of this lab."), h("button.btn.pri.les-go", { type: "button", onClick: () => {
        read();
        show(nextPart() ?? "mission");
      } }, n2 === "quiz" ? "Take the quiz" : s2.mission === 1 ? "Back to the mission" : s2.n ? "Go on with the mission" : "Start the mission"));
    };
    draw();
    let t = 0;
    const io = new IntersectionObserver((E) => {
      clearTimeout(t);
      if (E[0].isIntersecting) t = later(1200, () => {
        if (el.isConnected) read();
      });
      else if (!el.isConnected) io.disconnect();
    }, { root: body, threshold: 0.6 });
    io.observe(el);
    return el;
  }
  function quiz() {
    clear(body).append(h("div.m-in", {}, quizBox("Quick check", true)));
    body.scrollTop = 0;
  }
  function quizBox(title, main) {
    const Q = lab.quiz;
    const pickd = {};
    const bx = h("div.quiz");
    const res = h("div.q-r", { role: "status" });
    bx.append(h(main ? "h1" : "h2", {}, title), h("p.m-sum", {}, `${Q.length} questions. Answer all of them to finish this part. You can try again as often as you like.${state3().mission < 1 ? " It is easier after the mission." : ""}`), ...Q.map((q, i) => {
      const f = h("fieldset.q", {}, h("legend", {}, h("span", { html: `${i + 1}. ${q.promptHtml}` })));
      const ex = h("p.q-x");
      q.optionsHtml.forEach((o, k) => {
        const b = h("button.q-o", { type: "button", onClick: () => {
          if (pickd[i] !== void 0) return;
          pickd[i] = k;
          const ok = k === q.correct;
          play(ok ? "good" : "bad");
          [...f.querySelectorAll(".q-o")].forEach((x, j) => {
            x.disabled = true;
            if (j === q.correct) x.classList.add("good");
            else if (j === k) x.classList.add("bad");
          });
          ex.innerHTML = `<b>${ok ? "Right." : "Not quite."}</b> ${q.explHtml}`;
          if (Object.keys(pickd).length === Q.length) {
            const s2 = Q.filter((z, j) => pickd[j] === z.correct).length;
            const r = P2();
            if (!r.quiz || s2 > r.quiz[0]) r.quiz = [s2, Q.length];
            store.save();
            finish();
            tabs.querySelector("[data-k=quiz]").classList.remove("new");
            const nx = nextLab(mod, lab);
            res.append(h("b", {}, `${s2} of ${Q.length} right`), h("button.btn.sm", { type: "button", onClick: () => bx.replaceWith(quizBox(title, main)) }, "Try again"), nextPart() ? h("button.btn.sm.pri", { type: "button", onClick: () => show(nextPart()) }, WANT[nextPart()][0]) : nx ? h("a.btn.sm.pri", { href: `#/m/${nx.module}/${nx.id}` }, "Next lab") : "");
          }
        } }, h("i", {}, "ABCD"[k]), h("span", { html: o }));
        f.append(b);
      });
      f.append(ex);
      return f;
    }), res);
    return bx;
  }
  function show(k, at) {
    tab = k;
    for (const b of tabs.querySelectorAll("button")) {
      const on2 = b.dataset.k === k;
      b.classList.toggle("on", on2);
      b.setAttribute("aria-selected", on2);
    }
    if (k === "lesson") lesson(at);
    else ({ mission, quiz })[k]();
  }
  let stopTour = null;
  function tour() {
    stopTour?.();
    const sm = small();
    const at = (s2) => () => view.querySelector(s2);
    if (!sm) show("mission");
    const S = [[at(".m-tabs"), "Three steps in every lab", "Read the lesson, do the mission, then answer the quiz. A lab counts as 100% when all three are done."], [sm ? at(".strip") : at("li.on"), "Your task", sm ? "This is what to do next. Tap it to see an explanation, and to type an answer." : "One task at a time, with a short explanation. It ticks itself off when you have done it."], [at(".stage .desk"), "Your computer", "It is simulated, so you cannot break anything. Try things, click everything. Reset at the top puts it back."], [sm ? at(".pane-sw") : at(".hint-b"), sm ? "Learn and computer" : "Stuck? Switch on the light", sm ? "Switch here. The Learn side has the lesson, all tasks and the quiz. Each task has a light: tap it for a hint." : "Every task has its own hints. The first one is free, and each one tells you a little more."]].filter((x) => x[0]);
    let i = 0;
    if (sm) pane("m");
    const hole = h("div.t-hole"), box = h("div.t-box", { role: "dialog", ariaLabel: "Tour" }), wrap = h("div.tour", {}, hole, box);
    const end = () => {
      stopTour = null;
      removeEventListener("keydown", key2, true);
      removeEventListener("resize", place);
      wrap.remove();
      store.data.tour = 1;
      store.save();
      pane("m");
      show(nextPart() ?? "mission");
    };
    const key2 = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        end();
      }
    };
    const place = () => {
      const el = S[i][0]();
      el?.scrollIntoView?.({ block: "nearest" });
      const r = el?.getBoundingClientRect() ?? { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
      const g = 6;
      Object.assign(hole.style, { left: r.left - g + "px", top: r.top - g + "px", width: r.width + g * 2 + "px", height: r.height + g * 2 + "px" });
      const bw = box.offsetWidth, bh = box.offsetHeight;
      let x = clamp(r.left, 12, innerWidth - bw - 12), y = r.bottom + 16;
      if (y + bh > innerHeight - 12) y = r.top - bh - 16;
      if (y < 12) {
        y = clamp(r.top + r.height / 2 - bh / 2, 12, innerHeight - bh - 12);
        x = clamp(r.left + r.width / 2 - bw / 2, 12, innerWidth - bw - 12);
      }
      box.style.left = x + "px";
      box.style.top = y + "px";
    };
    const step = () => {
      const [, t, x] = S[i];
      if (sm) pane(i === 0 ? "m" : "d");
      clear(box).append(h("b", {}, t), h("p", {}, x), h("div", {}, h("span", {}, `${i + 1} of ${S.length}`), i < S.length - 1 && h("button.btn.sm.ghost", { type: "button", onClick: end }, "Skip"), h("button.btn.sm.pri", { type: "button", onClick: () => {
        play("tick");
        if (++i < S.length) step();
        else end();
      } }, i < S.length - 1 ? "Next" : "Start")));
      place();
      box.querySelector(".pri").focus({ preventScroll: true });
    };
    view.append(wrap);
    addEventListener("keydown", key2, true);
    addEventListener("resize", place);
    stopTour = end;
    step();
    anim(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
  }
  boot();
  show(nextPart() ?? "mission");
  marks();
  drawStrip();
  if (!store.data.tour) setTimeout(() => !dead && tour(), calm() ? 200 : 1100);
  rec.seen ??= Date.now();
  store.data.last = key;
  store.save();
  globalThis.__lab = { get state() {
    return state;
  }, get desk() {
    return desk;
  }, get machine() {
    return machine;
  }, lab, boot };
  return () => {
    dead = true;
    clearInterval(beat);
    calmDown();
    document.removeEventListener("fullscreenchange", fsDraw);
    timers.forEach(clearTimeout);
    state.stopped = true;
    if (machine.tracer) clearInterval(machine.tracer.timer);
    desk.destroy();
  };
}

// src/data/plan.js
var ALL = [[4, "Windows 101", "Registry, services, users and PowerShell"], [5, "Bash and PowerShell scripting", "Let the computer do the boring part"], [6, "Python for security", "Write your own small tools"], [7, "Virtualisation, containers and cloud", "Computers inside computers"], [8, "Networking fundamentals", "OSI, TCP/IP, IP addresses, subnetting and ARP"], [9, "TCP, UDP and ports", "And the three-way handshake"], [10, "DNS, DHCP, NAT and routing", "How a packet finds its way"], [11, "Common protocols", "FTP, SSH, SMTP, SMB, SNMP, LDAP and RDP"], [12, "Packet analysis", "Read traffic like a book"], [13, "Firewalls, VPNs and proxies", "And other network devices"], [14, "HTTP in depth", "Methods, headers and status codes"], [15, "Cookies, sessions and tokens", "With JWT, same-origin policy and CORS"], [16, "HTML, JavaScript and DevTools", "What the browser is doing"], [17, "Web architecture", "Clients, servers, APIs and app servers"], [18, "Databases and SQL", "Ask a database good questions"], [19, "Security concepts", "The CIA triad, threats and risk"], [20, "Cryptography", "Hashing, encryption, TLS and certificates"], [21, "Authentication and access control", "Passwords, MFA, OAuth and IAM"], [22, "OWASP Top 10", "And secure coding"], [23, "Vulnerability management", "CVE, CVSS, patching and scanners"], [24, "Frameworks and careers", "ATT&CK, the kill chain, PTES and NIST"], [25, "Pentest methodology", "Scoping, ethics, law and reporting"], [26, "Git and GitHub", "Version control for security work"], [27, "Text and data wrangling", "grep, sed, awk, jq and regex"], [28, "Active Directory", "And Windows domains"], [29, "Secure SDLC and threat modelling", "STRIDE and data flow diagrams"], [30, "Security operations", "SOC, SIEM, logging and triage"], [31, "Compliance and standards", "ISO 27001, PCI DSS, SOC 2, GDPR and DPDP"], [32, "Toolkit and lab hygiene", "Notes, tools and OPSEC"]];
var PLAN = ALL.filter(([n]) => !gen_default.some((m) => m.number === n));

// src/ui/home.js
var ALL2 = gen_default.flatMap((m) => m.labs);
var prog = (l) => parts(l, store.peek(labKey(l)));
var solved = (l) => prog(l).full;
var begun = (l) => Object.keys(store.peek(labKey(l))?.done ?? {}).length;
var nav = (cur) => h("header.top", {}, h("div.wrap", {}, brand(), h("nav", {}, h("a", { href: "#/", class: cur === "home" ? "on" : "" }, "Foundations"), h("a", { href: "#/commands", class: cur === "cmds" ? "on" : "" }, "Commands"), h("a.hide-s", { href: "https://discord.gg/6eKJEcJVRJ", target: "_blank", rel: "noopener" }, "Discord"), h("a.hide-s", { href: "https://github.com/shellschool/shellschool-foundations", target: "_blank", rel: "noopener" }, "GitHub"), themeButton())));
var foot = () => h("footer.foot", {}, h("div.wrap", {}, h("p", {}, "All computers, companies, people and data in these labs are fictional and simulated. Authorised testing only."), h("p", {}, h("a", { href: "https://shellschool.net/" }, "shellschool.net"), h("a", { href: "https://shellschool.net/terms.html" }, "Terms"), h("a", { href: "https://shellschool.net/privacy.html" }, "Privacy"), h("a", { href: "https://shellschool.net/disclaimer.html" }, "Disclaimer"), h("a", { href: "mailto:hello@shellschool.net" }, "hello@shellschool.net"))));
function homeView(root2, go2, at) {
  const doneN = ALL2.filter(solved).length;
  const last2 = ALL2.find((l) => labKey(l) === store.data.last);
  const nxt = last2 && !solved(last2) ? last2 : ALL2.find((l) => !solved(l)) ?? ALL2[0];
  const fresh = !doneN && !last2;
  let desk = null;
  const stage = h("div"), live = h("div.live", {}, h("div.live-s", {}, stage), h("p", {}, small() ? "This computer works. Tap it and type a command." : "This computer works. Type a command, drag a window to an edge, or right-click the desktop."));
  const hero = h("section.hero", {}, h("div.wrap", {}, h("div.hero-t", {}, h("h1", {}, "Learn how computers work by taking one apart."), h("p", {}, "Foundations is where every Shell School track starts. Each lab gives you a complete simulated computer, with working tools, a working terminal and a problem worth solving. It is free, and there is nothing to install."), h("div.cta", {}, h("a.btn.pri.big", { href: `#/m/${nxt.module}/${nxt.id}` }, fresh ? "Start the first lab" : doneN === ALL2.length ? "Play a lab again" : `Continue: ${nxt.title}`), h("a.btn.big", { href: "#/commands" }, "Command reference")), !fresh && h("p.sofar", {}, `${doneN} of ${ALL2.length} labs complete`)), live));
  const mods = gen_default.map((m2) => {
    const d = m2.labs.filter(solved).length, pct = Math.floor(m2.labs.reduce((a, l) => a + prog(l).pct, 0) / m2.labs.length);
    return h("section.mod", { id: m2.id }, h("div.mod-h", {}, h("div", {}, h("h2", {}, m2.title), h("p", {}, m2.summary)), h("div.mod-s", {}, h("b", {}, `${pct}%`, h("span", {}, `${d} of ${m2.labs.length} labs`)), h("div.bar-p", {}, h("i", { style: { width: pct + "%" } })), h("small", {}, `About ${Math.round(m2.labs.reduce((a, l) => a + l.estimated_minutes, 0) / 60)} hours in total`))), h("ol.labs", {}, m2.labs.map((l, i) => {
      const r = store.peek(labKey(l));
      const n = begun(l);
      return h("li", {}, h("a", { href: `#/m/${m2.id}/${l.id}`, class: solved(l) ? "ok" : prog(l).pct ? "part" : "" }, h("span.ln", {}, solved(l) ? line("check", 18) : i + 1), h("span.lt", {}, h("b", {}, l.title), h("small", {}, l.summary)), h("span.la", { ariaHidden: "true" }, l.desktop.apps.slice(0, 4).map((a) => appIcon(a, 24))), h("span.lm", {}, solved(l) ? `Score ${r.best}` : prog(l).pct ? h("span.l3", { title: "Lesson, mission, quiz" }, h("i", { class: prog(l).read ? "on" : "" }), h("i", { class: prog(l).mission === 1 ? "on" : prog(l).n ? "half" : "" }), h("i", { class: prog(l).quiz ? "on" : "" }), `${prog(l).pct}%`) : `${l.estimated_minutes} min`)));
    })));
  });
  const plan = h("section.plan", { id: "plan" }, h("h2", {}, "Coming next"), h("p.lead", {}, `${PLAN.length} more modules are being built, in this order. Each opens here when every lab in it has been played and tested.`), h("ol", {}, PLAN.map(([n, t, d]) => h("li", { value: n }, h("span", {}, n), h("div", {}, h("b", {}, t), h("small", {}, d))))));
  const E = Object.values(EGGS), got = (e) => !!store.data.eggs[e.id];
  const eggs = h("section.holes", { id: "rabbit-holes" }, h("h2", {}, "Rabbit holes"), h("p.lead", {}, `Every lab hides its own detours: odd files, cursed commands and true stories. You have found ${E.filter(got).length} of ${E.length}.`), gen_default.map((m2) => {
    const L = [...m2.labs.flatMap((l, k) => holesOf(m2.id, l.id).map((e) => [e, `${k + 1}. ${l.title}`])), ...holesOf(m2.id).map((e) => [e, "Anywhere in this module"])];
    const box = h("ul");
    const fillIn = async () => {
      if (box.firstChild) return;
      try {
        await loadModule(m2.id);
      } catch {
        box.replaceChildren(h("li", {}, "These clues could not be loaded. Open this part again to retry."));
        return;
      }
      const L2 = [...m2.labs.flatMap((l, k) => holesOf(m2.id, l.id).map((e) => [e, `${k + 1}. ${l.title}`])), ...holesOf(m2.id).map((e) => [e, "Anywhere in this module"])];
      box.replaceChildren(...L2.map(([e, where]) => h("li", { class: got(e) ? "got" : "" }, line(got(e) ? "rabbit" : "search", 20), h("div", {}, h("small.hw", {}, where), got(e) ? h("b", {}, e.title) : h("span", { html: e.clueHtml }), got(e) && e.link && h("a", { href: e.link[1], target: "_blank", rel: "noopener noreferrer" }, e.link[0])))));
    };
    return h("details", { onToggle: (e) => {
      if (e.currentTarget.open) {
        if (box.textContent.startsWith("These clues")) box.replaceChildren();
        fillIn();
      }
    } }, h("summary", {}, h("b", {}, m2.title), h("span", {}, `${L.filter(([e]) => got(e)).length} of ${L.length} found`), line("chev", 18)), box);
  }));
  const used = Object.keys(MAN).filter((k) => store.data.cmds[k]).length;
  const imp = h("input", { type: "file", accept: ".json,application/json", hidden: true, onChange: async () => {
    try {
      store.import(await imp.files[0].text());
      play("good");
      go2("#/", true);
    } catch {
      msg.textContent = "That file is not a Shell School progress file.";
      play("bad");
    }
  } }), msg = h("small", { role: "status" });
  let sure = false;
  const you = h("section.you", {}, h("div", {}, h("h2", {}, `${used} of ${Object.keys(MAN).length} commands used`), h("p.lead", {}, "Every Linux command you run in a lab counts here."), h("ul.cats", {}, CATS.map((c) => {
    const L = Object.entries(MAN).filter(([, m2]) => m2.cat === c), u = L.filter(([k]) => store.data.cmds[k]).length;
    return h("li", {}, h("span", {}, c), h("div.bar-p", {}, h("i", { style: { width: u / L.length * 100 + "%" } })), h("small", {}, `${u} / ${L.length}`));
  })), h("a.btn.sm", { href: "#/commands" }, "Open the reference")), h("div", {}, h("h2", {}, "Your progress stays with you"), h("p.lead", {}, "No account. Everything is saved in this browser only. To move to another computer, save a file here and load it there."), h("div.cta", {}, h("button.btn.sm", { type: "button", onClick: () => {
    const a = h("a", { href: URL.createObjectURL(new Blob([store.export()], { type: "application/json" })), download: "shellschool-foundations-progress.json" });
    a.click();
    msg.textContent = "Saved to your downloads.";
  } }, "Save to a file"), h("button.btn.sm", { type: "button", onClick: () => imp.click() }, "Load a file"), h("button.btn.sm.warnb", { type: "button", onClick: (e) => {
    if (!sure) {
      sure = true;
      e.currentTarget.textContent = "Click again to erase everything";
      return;
    }
    store.wipe();
    go2("#/", true);
  } }, "Erase")), imp, msg));
  clear(root2).append(nav("home"), h("main", {}, hero, h("div.wrap", {}, mods, eggs, you, plan)), foot());
  const m = machineFor({ machine: "linux", banner: false });
  const st = new LabState({ checks: [], flags: [] }, m);
  desk = new Desktop(stage, { skin: "linux", apps: ["terminal", "files", "guide"], machine: m, onReset: () => go2("#/", true) });
  desk.ctx0 = { state: st, lab: { checks: [] } };
  st.on((t, a) => {
    if (t === "egg" && EGGS[a] && !EGGS[a].lab) {
      store.egg(a);
      play("rabbit");
      desk.notify(EGGS[a].title, EGGS[a].story, { kind: "rabbit" });
    }
    if (t === "open-link") desk.notify("A link", a, { action: { label: "Open in a new tab", run: () => window.open(a, "_blank", "noopener,noreferrer") } });
  });
  const y = scrollY;
  const ready = () => {
    if (!desk || desk.dead) return;
    if (!small()) {
      const f = desk.open("files");
      if (f) {
        const A = desk.wm.area();
        Object.assign(f, { x: A.x + A.w * 0.34, y: A.y + 22, w: Math.min(430, A.w * 0.62), h: Math.min(290, A.h * 0.62) });
        desk.wm.place(f);
      }
    }
    const t = desk.open("terminal");
    if (t && !small()) {
      const A = desk.wm.area();
      const H2 = Math.min(270, A.h * 0.6);
      Object.assign(t, { x: A.x + 22, y: A.y + A.h - H2 - 78, w: Math.min(500, A.w * 0.72), h: H2 });
      desk.wm.place(t);
    }
    document.activeElement?.blur?.();
    scrollTo(0, y);
    demo(t);
  };
  const demo = (t) => {
    let i = 0;
    const cmd = "ls -l";
    const ta = t?.el.querySelector(".t-in");
    const S = m.sh?.term;
    if (!S || !ta) return;
    const k = () => {
      if (!S.el.isConnected || document.activeElement === ta || desk.dead) return;
      if (i < cmd.length) {
        S.setLine(cmd.slice(0, ++i));
        setTimeout(k, 90);
      } else setTimeout(() => {
        if (document.activeElement !== ta && S.el.isConnected) S.enter();
      }, 350);
    };
    setTimeout(k, 900);
  };
  requestAnimationFrame(ready);
  if (at) requestAnimationFrame(() => document.getElementById(at)?.scrollIntoView());
  else scrollTo(0, 0);
  return () => {
    desk.destroy();
    desk = null;
  };
}

// src/main.js
var root = document.getElementById("app");
var leave = null;
var turn = 0;
function go(hash, force) {
  if (location.hash === hash && force) route();
  else location.hash = hash;
}
async function route() {
  leave?.();
  leave = null;
  dropKits();
  const now = ++turn;
  const [, a, b, c] = location.hash.split("/");
  document.body.className = "";
  if (a === "m" && c) {
    const f = findLab(b, c);
    if (f?.[1]) {
      document.title = `${f[1].title} | Shell School`;
      document.body.className = "in-lab";
      scrollTo(0, 0);
      const wait = setTimeout(() => clear(root).append(h("p.loading", { role: "status" }, "Starting the computer...")), 250);
      try {
        const M = await loadModule(b), L = M.labs.find((l) => l.id === c);
        if (now !== turn) return;
        await useKits(L.desktop);
        if (now !== turn) return;
        leave = labView(root, M, L, go);
      } catch (e) {
        if (now !== turn) return;
        console.error(e);
        clear(root).append(h("div.loading", { role: "alert" }, h("p", {}, "This lab could not be loaded. Check your internet connection and try again."), h("button.btn.pri", { type: "button", onClick: () => location.reload() }, "Try again")));
      } finally {
        clearTimeout(wait);
      }
      return;
    }
  }
  if (a === "commands" || a === "reference") {
    let book, id = "linux", at = b;
    if (a === "reference" && BOOKS[b]) {
      id = b;
      at = c;
      try {
        book = bookOf(await BOOKS[b]());
      } catch (e) {
        console.error(e);
        id = "linux";
        at = null;
      }
      if (now !== turn) return;
    }
    const name = book?.title ?? "Linux";
    document.title = `${name} command reference | Shell School`;
    const g = guideView(null, book);
    if (at) g.show(decodeURIComponent(at));
    const tabs = Object.keys(BOOKS).length ? h("nav.books", { ariaLabel: "References" }, [["linux", "Linux", "#/commands"], ...Object.entries(BOOKS).map(([k]) => [k, TITLES[k] ?? k, `#/reference/${k}`])].map(([k, t, u]) => h("a", { href: u, class: k === id ? "on" : "", ariaCurrent: k === id ? "page" : null }, t))) : "";
    clear(root).append(nav("cmds"), h("main.wrap.ref", {}, h("h1", {}, `${name} command reference`), h("p.lead", {}, `${Object.keys(book?.MAN ?? MAN).length} commands with their options and examples. All of them work in the labs.`), tabs, g.el), foot());
    scrollTo(0, 0);
    return;
  }
  document.title = "Foundations | Shell School";
  leave = homeView(root, go, a === "m" ? b : null);
}
addEventListener("hashchange", route);
route();
