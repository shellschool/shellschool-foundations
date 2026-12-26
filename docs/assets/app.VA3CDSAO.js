import {
  BUILTINS,
  C,
  CATS,
  FSErr,
  Incomplete,
  Interrupt,
  MAN,
  PERF,
  Shell,
  SyntaxErr,
  Usage,
  VFS,
  basename,
  cmds,
  columns,
  complete,
  dirname,
  fileType,
  globStr,
  human,
  lines,
  lsTime,
  modeStr,
  normalize,
  octal,
  opts,
  parse,
  posix,
  readMan,
  strftime,
  toBytes,
  withHelp
} from "./chunk.UKKMT4L4.js";

// src/ui/dom.js
var NS = "http://www.w3.org/2000/svg";
function h(tag, props, ...kids) {
  const [name, ...cls2] = tag.split(".");
  const el = document.createElement(name || "div");
  if (cls2.length) el.className = cls2.join(" ");
  return fill(el, props, kids);
}
function s(tag, props, ...kids) {
  return fill(document.createElementNS(NS, tag), props, kids);
}
function fill(el, props, kids) {
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "style" && typeof v === "object") for (const [a, b] of Object.entries(v)) a.startsWith("--") ? el.style.setProperty(a, b) : el.style[a] = b;
    else if (k === "html") el.innerHTML = v;
    else if (k === "class") el.setAttribute("class", [el.getAttribute("class"), v].filter(Boolean).join(" "));
    else if (k in el && !(el instanceof SVGElement) && !["list", "form"].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  add(el, kids);
  return el;
}
function add(el, kids) {
  for (const k of [kids].flat(Infinity)) if (k != null && k !== false) el.append(k instanceof Node ? k : String(k));
  return el;
}
var clear = (el) => {
  el.replaceChildren();
  return el;
};
var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
var calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
var EASE = "cubic-bezier(.2,.85,.25,1)";
function anim(el, frames, o) {
  if (!el.animate) return Promise.resolve();
  const a = el.animate(frames, { duration: calm() ? 1 : o.duration ?? 200, easing: o.easing ?? EASE, fill: o.fill ?? "none", delay: calm() ? 0 : o.delay ?? 0 });
  return a.finished.catch(() => {
  });
}
var small = () => innerWidth < 900;
function drag(ev, { move, end, start, threshold = 3, cursor }) {
  if (ev.button) return;
  const x0 = ev.clientX, y0 = ev.clientY;
  let on3 = false;
  const id = ev.pointerId;
  const shield = h("div.shield", { style: { cursor: cursor ?? "grabbing" } });
  const mv = (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!on3) {
      if (Math.hypot(dx, dy) < threshold) return;
      on3 = true;
      document.body.append(shield);
      start?.(e);
    }
    e.preventDefault();
    move(dx, dy, e);
  };
  const up = (e) => {
    if (e.pointerId !== id) return;
    removeEventListener("pointermove", mv);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    shield.remove();
    end?.(e, on3);
  };
  addEventListener("pointermove", mv, { passive: false });
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
}

// src/gen/kits.js
var ICONS = {};
var BOOKS = {};
var TITLES = {};

// src/ui/icons.js
var L = {
  key: '<circle cx="8" cy="15.5" r="4"/><path d="M11 12.5L19.5 4M16 7.5l3 3M13.5 10l2 2"/>',
  expand: '<path d="M4 9.5V4h5.5M20 9.5V4h-5.5M4 14.5V20h5.5M20 14.5V20h-5.5M4.5 4.5l5 5M19.5 4.5l-5 5M4.5 19.5l5-5M19.5 19.5l-5-5"/>',
  shrink: '<path d="M10 4.5V10H4.5M14 4.5V10h5.5M10 19.5V14H4.5M14 19.5V14h5.5M9.5 9.5L4 4M14.5 9.5L20 4M9.5 14.5L4 20M14.5 14.5l5.5 5.5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  min: '<path d="M6 12h12"/>',
  max: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
  restore: '<rect x="5" y="8.5" width="10.5" height="10.5" rx="1.5"/><path d="M9 5.5h8.5A1.5 1.5 0 0 1 19 7v8.5"/>',
  back: '<path d="M14.5 6l-6 6 6 6"/>',
  fwd: '<path d="M9.5 6l6 6-6 6"/>',
  up: '<path d="M12 18V7M7 11.5L12 6.5l5 5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  chev: '<path d="M7 10l5 5 5-5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  bulb: '<path d="M9 17.5h6M10 20.5h4M8 13.6a5.5 5.5 0 1 1 8 0c-.7.7-1 1.4-1 2.4H9c0-1-.3-1.7-1-2.4z"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4.5v4h4"/>',
  sound: '<path d="M5 9.5v5h3l4 3.5V6L8 9.5H5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M5 9.5v5h3l4 3.5V6L8 9.5H5zM16 10l4.5 4.5M20.5 10L16 14.5"/>',
  full: '<path d="M5 9.5V5h4.5M19 9.5V5h-4.5M5 14.5V19h4.5M19 14.5V19h-4.5"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  moon: '<path d="M20 13.5A8 8 0 1 1 10.5 4a6.3 6.3 0 0 0 9.5 9.5z"/>',
  book: '<path d="M4.5 5.5c2.5-1 5-.8 7.5.8 2.5-1.6 5-1.8 7.5-.8v13c-2.5-1-5-.8-7.5.8-2.5-1.6-5-1.8-7.5-.8zM12 6.5v12.5"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
  quiz: '<path d="M9 9.2a3 3 0 1 1 4.3 2.7c-.9.5-1.3 1-1.3 2M12 17.2v.1"/><circle cx="12" cy="12" r="8.5"/>',
  panel: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M10 5v14"/>',
  flag: '<path d="M6 20.5V4.5M6 5c4-2 7 2 12 0v8c-5 2-8-2-12 0"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  pause: '<path d="M8.5 6v12M15.5 6v12"/>',
  step: '<path d="M6 5.5v13L15 12zM18 5.5v13"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="1"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  trash: '<path d="M5.5 7.5h13M10 7V5h4v2M7.5 7.5l.8 11.5h7.4l.8-11.5M10.5 11v5M13.5 11v5"/>',
  wifi: '<path d="M4 10a12 12 0 0 1 16 0M7 13.3a7.5 7.5 0 0 1 10 0M10 16.5a3 3 0 0 1 4 0"/>',
  lock: '<rect x="6" y="11" width="12" height="8.5" rx="1.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  out: '<path d="M10 5H5.5v13.5H19V14M13.5 5H19v5.5M19 5l-8 8"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  power: '<path d="M12 4v8M7.5 6.7a7 7 0 1 0 9 0"/>',
  grid: '<rect x="5" y="5" width="5.5" height="5.5" rx="1"/><rect x="13.5" y="5" width="5.5" height="5.5" rx="1"/><rect x="5" y="13.5" width="5.5" height="5.5" rx="1"/><rect x="13.5" y="13.5" width="5.5" height="5.5" rx="1"/>',
  dl: '<path d="M12 4.5v10M7.5 10.5l4.5 4.5 4.5-4.5M5 19h14"/>',
  ul: '<path d="M12 15V5M7.5 9L12 4.5 16.5 9M5 19h14"/>',
  rabbit: '<path d="M9 10C7.5 7 7.3 3.5 8.8 3.3c1.5-.2 2.2 3 2.4 5.7M13 9c.3-3 1.3-5.9 2.7-5.5 1.4.4.8 4-.8 6.6M6.5 15.2c0-3.3 2.4-6 5.6-6s5.4 2.7 5.4 6-2.3 5.3-5.4 5.3-5.6-2-5.6-5.3zM10 14.2v.1M14 14.2v.1M11.2 16.8l.9.7.8-.7"/>'
};
var line = (n, size3 = 18) => h("span.i", { html: `<svg viewBox="0 0 24 24" width="${size3}" height="${size3}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${L[n] ?? ""}</svg>` });
var W = "#fff";
var A = {
  terminal: ["#1b2421", "#0c1210", `<path d="M13 16l8 8-8 8" fill="none" stroke="#34e27a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 33h10" stroke="#4fc3f7" stroke-width="4" stroke-linecap="round"/>`],
  files: ["#ffd36b", "#f0a92e", `<path d="M10 16a2 2 0 0 1 2-2h8l3 4h13a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z" fill="#fff6dc"/><path d="M10 22h28v11a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z" fill="#fff"/>`],
  editor: ["#7db7ff", "#3b78d8", `<rect x="13" y="10" width="22" height="28" rx="2.5" fill="${W}"/><path d="M17 17h14M17 22h14M17 27h9" stroke="#3b78d8" stroke-width="2.2" stroke-linecap="round"/><path d="M36 21l3 3-9 9-4 1 1-4z" fill="#ffc14d"/>`],
  taskmgr: ["#4bc6b9", "#1f8a83", `<rect x="10" y="13" width="28" height="22" rx="2.5" fill="${W}"/><path d="M13 27l5-1 3-7 4 11 3-6 2 3h5" fill="none" stroke="#1f8a83" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`],
  hex: ["#b79bff", "#6f4fd0", `<path d="M24 9l12 7v15l-12 7-12-7V16z" fill="${W}"/><text x="24" y="28.5" font-family="JetBrains Mono,monospace" font-weight="700" font-size="11" text-anchor="middle" fill="#6f4fd0">0x</text>`],
  bits: ["#ff9f8a", "#dc5a48", `<rect x="10" y="18" width="13" height="13" rx="6.5" fill="${W}"/><rect x="25" y="18" width="13" height="13" rx="6.5" fill="#7d2218"/><circle cx="16.5" cy="24.5" r="3.5" fill="#dc5a48"/><circle cx="31.5" cy="24.5" r="3.5" fill="${W}"/>`],
  builder: ["#8fd694", "#3a9a5a", `<rect x="12" y="12" width="24" height="24" rx="2.5" fill="#1d5a36"/><rect x="18" y="18" width="12" height="12" rx="1.5" fill="${W}"/><path d="M15 15h1M15 33h1M32 15h1M32 33h1M21 14v2M27 14v2M21 32v2M27 32v2M14 21h2M14 27h2M32 21h2M32 27h2" stroke="#ffd36b" stroke-width="2" stroke-linecap="round"/>`],
  cpu: ["#6f8cff", "#3247b8", `<rect x="14" y="14" width="20" height="20" rx="3" fill="${W}"/><rect x="19" y="19" width="10" height="10" rx="1.5" fill="#3247b8"/><path d="M19 9v4M24 9v4M29 9v4M19 35v4M24 35v4M29 35v4M9 19h4M9 24h4M9 29h4M35 19h4M35 24h4M35 29h4" stroke="${W}" stroke-width="2.2" stroke-linecap="round"/>`],
  cache: ["#ffb35c", "#d9731a", `<rect x="20" y="10" width="8" height="6" rx="1.5" fill="${W}"/><rect x="16" y="18" width="16" height="6" rx="1.5" fill="#fff" opacity=".9"/><rect x="12" y="26" width="24" height="6" rx="1.5" fill="#fff" opacity=".75"/><rect x="8" y="34" width="32" height="5" rx="1.5" fill="#fff" opacity=".5"/>`],
  memory: ["#ff86b0", "#c93a72", `<rect x="9" y="16" width="30" height="15" rx="2" fill="${W}"/><path d="M14 20v7M20 20v7M26 20v7M32 20v7" stroke="#c93a72" stroke-width="3.5"/><path d="M12 31v4M17 31v4M22 31v4M27 31v4M32 31v4M36 31v4" stroke="${W}" stroke-width="2"/>`],
  sched: ["#59d0e8", "#1b87ab", `<circle cx="24" cy="24" r="14" fill="${W}"/><path d="M24 24V10a14 14 0 0 1 12.1 21z" fill="#ffc14d"/><path d="M24 24l12.1 7A14 14 0 0 1 12 31z" fill="#1b87ab"/>`],
  planner: ["#ff9d6c", "#d9532c", `<rect x="10" y="12" width="28" height="27" rx="4" fill="${W}"/><path d="M10 16a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v4H10z" fill="#7a2410"/><path d="M17 9v6M31 9v6" stroke="${W}" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="29.5" r="6.4" fill="none" stroke="#d9532c" stroke-width="2.4"/><path d="M24 26v3.7l2.6 1.8" fill="none" stroke="#d9532c" stroke-width="2.2" stroke-linecap="round"/>`],
  logview: ["#7fa8ff", "#3557c9", `<rect x="9" y="11" width="30" height="26" rx="4" fill="${W}"/><path d="M14 30v-4M19 30v-9M24 30v-5M29 30V17M34 30v-7" stroke="#3557c9" stroke-width="3" stroke-linecap="round"/><path d="M29 22v-5" stroke="#ff5d5d" stroke-width="3" stroke-linecap="round"/>`],
  trace: ["#a4d65e", "#5b9622", `<path d="M10 16h28M10 24h28M10 32h28" stroke="${W}" stroke-width="2.6" stroke-linecap="round"/><circle cx="17" cy="16" r="3.6" fill="#24430a"/><circle cx="30" cy="24" r="3.6" fill="#24430a"/><circle cx="22" cy="32" r="3.6" fill="#ffd36b"/>`],
  disk: ["#aab8c5", "#5e7387", `<rect x="11" y="10" width="26" height="28" rx="3" fill="${W}"/><circle cx="24" cy="21.5" r="8" fill="#5e7387"/><circle cx="24" cy="21.5" r="2.5" fill="${W}"/><path d="M15 33.5h8" stroke="#5e7387" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="33.5" r="1.6" fill="#34c26a"/>`],
  perms: ["#ffd36b", "#d08a10", `<path d="M24 9l12 4v9c0 8-5 13-12 16-7-3-12-8-12-16v-9z" fill="${W}"/><path d="M19 24l4 4 7-8" fill="none" stroke="#d08a10" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`],
  guide: ["#5fe39a", "#1aa35d", `<path d="M10 13c5-2 10-1.5 14 1.5 4-3 9-3.5 14-1.5v21c-5-2-10-1.5-14 1.5-4-3-9-3.5-14-1.5z" fill="${W}"/><path d="M24 14.5V35" stroke="#1aa35d" stroke-width="2"/><path d="M14 19l3 2.5-3 2.5M28.5 20h6M28.5 25h6" fill="none" stroke="#1aa35d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`],
  report: ["#ff8f6b", "#d2502a", `<rect x="13" y="11" width="22" height="27" rx="2.5" fill="${W}"/><rect x="18.5" y="8.5" width="11" height="6" rx="2" fill="#7a2a12"/><path d="M17.5 21l2 2 3-3.5M17.5 29l2 2 3-3.5M26 22h5.5M26 30h5.5" fill="none" stroke="#d2502a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`],
  weather: ["#7cc8ff", "#2f7fd6", `<circle cx="19" cy="19" r="6.5" fill="#ffd34d"/><path d="M17 34a6 6 0 0 1 .5-12 8.5 8.5 0 0 1 16 2.5A5 5 0 0 1 33 34z" fill="${W}"/>`],
  ram: ["#ff5d8f", "#7d3cff", `<path d="M27 8L13 26h9l-3 14 16-20h-9z" fill="#ffe14d" stroke="${W}" stroke-width="1.5" stroke-linejoin="round"/>`],
  bin: ["#dfe6e3", "#a9b6b1", `<path d="M14 16h20l-2 21a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2z" fill="${W}"/><path d="M12 15h24M20 15v-3h8v3M21 21v12M27 21v12" fill="none" stroke="#6b7a75" stroke-width="2.2" stroke-linecap="round"/>`],
  exe: ["#e8edf0", "#b6c1c8", `<rect x="11" y="12" width="26" height="24" rx="2.5" fill="${W}"/><path d="M11 18h26" stroke="#8b99a3" stroke-width="2"/><path d="M19 23l4 3.5-4 3.5M26 31h5" fill="none" stroke="#5a6972" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`]
};
var F = { d: ["#f4b43c", '<path d="M4 9a2 2 0 0 1 2-2h7l3 3.5h10a2 2 0 0 1 2 2V24a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#eaa22a"/><path d="M4 13h24v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#ffcf66"/>'] };
var page = (c, t) => `<path d="M7 4h12l7 7v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#fff" stroke="#b9c4c9" stroke-width="1"/><path d="M19 4v7h7" fill="#e7edf0" stroke="#b9c4c9" stroke-width="1"/><rect x="3" y="17" width="19" height="8" rx="1.8" fill="${c}"/><text x="12.5" y="23" font-family="Inter,sans-serif" font-size="6" font-weight="700" text-anchor="middle" fill="#fff">${t}</text>`;
function appIcon(n, size3 = 48) {
  const [a, b, g] = A[n] ?? ICONS[n] ?? A.exe;
  const id = "g" + n;
  return h("span.app-i", { html: `<svg viewBox="0 0 48 48" width="${size3}" height="${size3}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="11" fill="url(#${id})"/>${g}</svg>` });
}
function fileIcon(name, node2, size3 = 32) {
  const e = (/\.([a-z0-9]+)$/i.exec(name)?.[1] ?? "").toLowerCase();
  let g;
  if (node2.t === "d") g = F.d[1];
  else {
    const m = { txt: ["#5e7387", "TXT"], md: ["#5e7387", "MD"], log: ["#7a8a94", "LOG"], csv: ["#2e9e5b", "CSV"], pdf: ["#d23b2f", "PDF"], jpg: ["#8a55d7", "JPG"], png: ["#8a55d7", "PNG"], zip: ["#c98a12", "ZIP"], gz: ["#c98a12", "GZ"], tgz: ["#c98a12", "TGZ"], sh: ["#1aa35d", "SH"], exe: ["#3b78d8", "EXE"], dll: ["#5a6972", "DLL"], conf: ["#5a6972", "CONF"], html: ["#d2702a", "HTML"], css: ["#2f7fd6", "CSS"], php: ["#6f4fd0", "PHP"], db: ["#1b87ab", "DB"], url: ["#1b87ab", "URL"], docx: ["#2f63c4", "DOC"], xlsx: ["#2e9e5b", "XLS"], bak: ["#7a8a94", "BAK"], svg: ["#d2702a", "SVG"] }[e];
    g = page(...m ?? [node2.mode & 73 ? "#1aa35d" : "#9aa7ae", node2.mode & 73 ? "BIN" : e.slice(0, 4).toUpperCase() || "···"]);
  }
  return h("span.file-i", { html: `<svg viewBox="0 0 32 32" width="${size3}" height="${size3}" aria-hidden="true">${g}</svg>` });
}

// src/core/store.js
var KEY = "ss-foundations-v1";
var blank = () => ({ v: 1, labs: {}, eggs: {}, cmds: {}, started: Date.now(), days: {} });
var data = blank();
var ok = true;
try {
  const t = localStorage.getItem(KEY);
  if (t) data = { ...blank(), ...JSON.parse(t) };
} catch {
  ok = false;
}
var subs = /* @__PURE__ */ new Set();
var timer = 0;
var store = {
  get data() {
    return data;
  },
  persistent: () => ok,
  save() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch {
        ok = false;
      }
    }, 60);
    for (const f of subs) f();
  },
  on(f) {
    subs.add(f);
    return () => subs.delete(f);
  },
  lab(id) {
    return data.labs[id] ??= { done: {}, hints: 0 };
  },
  peek(id) {
    return data.labs[id];
  },
  egg(id) {
    if (data.eggs[id]) return false;
    data.eggs[id] = Date.now();
    this.save();
    return true;
  },
  cmd(n) {
    if (data.cmds[n]) {
      data.cmds[n]++;
      return;
    }
    data.cmds[n] = 1;
    this.save();
  },
  export() {
    return JSON.stringify(data, null, 1);
  },
  import(t) {
    const d = JSON.parse(t);
    if (!d || d.v !== 1 || typeof d.labs !== "object") throw new Error("not a progress file");
    data = { ...blank(), ...d };
    this.save();
  },
  wipe() {
    data = blank();
    this.save();
  }
};
addEventListener("pagehide", () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
  }
});

// src/core/sys.js
var DAY = 864e5;
var MIN = 6e4;
var ago = (ms) => {
  let s2 = Math.max(0, Math.round(ms / 1e3));
  if (s2 < 60) return s2 + "s ago";
  const m = Math.floor(s2 / 60);
  if (m < 60) return `${m}min${s2 % 60 && m < 10 ? ` ${s2 % 60}s` : ""} ago`;
  const h2 = Math.floor(m / 60);
  if (h2 < 24) return `${h2}h${m % 60 ? ` ${m % 60}min` : ""} ago`;
  const d = Math.floor(h2 / 24);
  if (d < 7) return `${d} day${d > 1 ? "s" : ""} ago`;
  if (d < 31) return `${Math.floor(d / 7)} week${d >= 14 ? "s" : ""} ${d % 7} days ago`;
  return `${Math.floor(d / 30)} month${d >= 60 ? "s" : ""} ${d % 30} days ago`;
};
var PRI = ["emerg", "alert", "crit", "err", "warning", "notice", "info", "debug"];
var MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
var DOW = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
var NICK = { "@hourly": "0 * * * *", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@weekly": "0 0 * * 0", "@monthly": "0 0 1 * *", "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *" };
var FIELD = [["minute", 0, 59], ["hour", 0, 23], ["day-of-month", 1, 31], ["month", 1, 12, MON, 1], ["day-of-week", 0, 7, DOW, 0]];
function cronParse(expr) {
  const w2 = (NICK[expr.trim()] ?? expr).trim().split(/\s+/);
  if (w2.length !== 5) return { error: "bad number of fields", field: Math.min(w2.length, 5) };
  const f = [], star = [];
  for (let i = 0; i < 5; i++) {
    const [nm, lo, hi, names, base] = FIELD[i];
    const S3 = /* @__PURE__ */ new Set();
    const num = (x) => {
      const k = names?.indexOf(x.toLowerCase()) ?? -1;
      return k >= 0 ? k + base : /^\d+$/.test(x) ? +x : NaN;
    };
    for (const part of w2[i].split(",")) {
      const m = /^(\*|[a-z\d]+(?:-[a-z\d]+)?)(?:\/(\d+))?$/i.exec(part);
      if (!m) return { error: "bad " + nm, field: i };
      let a = lo, b = hi;
      if (m[1] !== "*") {
        const [x, y] = m[1].split("-");
        a = num(x);
        b = y !== void 0 ? num(y) : m[2] ? hi : a;
      }
      const st2 = m[2] ? +m[2] : 1;
      if (!(a >= lo && b <= hi && a <= b && st2 > 0)) return { error: "bad " + nm, field: i };
      for (let v = a; v <= b; v += st2) S3.add(i === 4 ? v % 7 : v);
    }
    f.push(S3);
    star.push(w2[i][0] === "*");
  }
  return { f, star };
}
function cronDue(p, t) {
  const d = new Date(t);
  if (!p.f[0].has(d.getUTCMinutes()) || !p.f[1].has(d.getUTCHours()) || !p.f[3].has(d.getUTCMonth() + 1)) return false;
  const a = p.f[2].has(d.getUTCDate()), b = p.f[4].has(d.getUTCDay());
  return p.star[2] || p.star[4] ? a && b : a || b;
}
function cronNext(expr, from, n = 1) {
  const p = typeof expr === "string" ? cronParse(expr) : expr;
  if (p.error) return [];
  const out = [];
  let t = Math.floor(from / MIN) * MIN + MIN;
  const end = t + 366 * 5 * DAY;
  while (out.length < n && t < end) {
    const d = new Date(t);
    if (!p.f[3].has(d.getUTCMonth() + 1)) {
      t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
      continue;
    }
    const a = p.f[2].has(d.getUTCDate()), b = p.f[4].has(d.getUTCDay());
    if (!(p.star[2] || p.star[4] ? a && b : a || b)) {
      t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
      continue;
    }
    if (!p.f[1].has(d.getUTCHours())) {
      t = Math.floor(t / 36e5) * 36e5 + 36e5;
      continue;
    }
    if (p.f[0].has(d.getUTCMinutes())) out.push(t);
    t += MIN;
  }
  return out;
}
function cronTab(text, { system = false } = {}) {
  const jobs = [], vars = {}, errors = [];
  text.split("\n").forEach((raw, i) => {
    const s2 = raw.trim();
    if (!s2 || s2[0] === "#") return;
    let m;
    if (m = /^([A-Za-z_]\w*)\s*=\s*(.*)$/.exec(s2)) {
      vars[m[1]] = m[2].replace(/^["']|["']$/g, "");
      return;
    }
    const w2 = s2.split(/\s+/);
    const nick = s2[0] === "@";
    const k = nick ? 1 : 5;
    const expr = w2.slice(0, k).join(" ");
    if (nick && w2[0] !== "@reboot" && !NICK[w2[0]]) {
      errors.push([i + 1, "bad time specifier"]);
      return;
    }
    if (!nick || NICK[w2[0]]) {
      const p = cronParse(w2.length < k ? expr + " x" : expr);
      if (p.error) {
        errors.push([i + 1, p.error === "bad number of fields" ? "bad command" : p.error]);
        return;
      }
    }
    const rest = s2.replace(new RegExp(`^(?:\\S+\\s+){${k - 1}}\\S+\\s*`), "");
    let user = null, cmd = rest;
    if (system) {
      const q = /^(\S+)\s+(.*)$/.exec(rest);
      if (!q) {
        errors.push([i + 1, "bad username"]);
        return;
      }
      user = q[1];
      cmd = q[2];
    }
    if (!cmd) {
      errors.push([i + 1, "bad command"]);
      return;
    }
    jobs.push({ expr, user, cmd, line: i + 1, vars: { ...vars } });
  });
  return { jobs, vars, errors };
}
function calendar(s2) {
  const N3 = { minutely: "* * * * *", hourly: "0 * * * *", daily: "0 0 * * *", weekly: "0 0 * * 1", monthly: "0 0 1 * *", yearly: "0 0 1 1 *" };
  if (N3[s2]) return N3[s2];
  const m = /^(?:([A-Za-z]{3}(?:(?:\.\.|,|-)[A-Za-z]{3})*)\s+)?(?:(\*|\d{4})-(\*|\d{1,2})-(\*|\d{1,2})\s*)?(?:(\*|[\d,/*.]+):(\*|[\d,/*.]+)(?::(\d+))?)?$/.exec(s2.trim());
  if (!m || !s2.trim()) return null;
  const c = (x, lo) => x == null ? null : x.replace(/\.\./g, "-").replace(/^0+(?=\d)/, "").replace(/^(\d+)\/(\d+)$/, (_, a, b) => +a === lo ? `*/${b}` : `${a}/${b}`);
  const e = [c(m[6], 0) ?? "0", c(m[5], 0) ?? "0", c(m[4], 1) ?? "*", c(m[3], 1) ?? "*", (m[1] ?? "*").replace(/\.\./g, "-")].join(" ");
  return cronParse(e).error ? null : e;
}
function ini(text) {
  const o = {};
  let s2 = null, prev = "";
  for (const raw of text.split("\n")) {
    let l = prev + raw;
    if (/\\$/.test(l) && !/^\s*[#;]/.test(l)) {
      prev = l.slice(0, -1) + " ";
      continue;
    }
    prev = "";
    l = l.trim();
    if (!l || /^[#;]/.test(l)) continue;
    let m;
    if (m = /^\[(.+)\]$/.exec(l)) {
      s2 = o[m[1]] ??= {};
      continue;
    }
    if (!s2 || !(m = /^([^=]+?)\s*=\s*(.*)$/.exec(l))) {
      (o._bad ??= []).push(l);
      continue;
    }
    if (m[2] === "") s2[m[1]] = [];
    else (s2[m[1]] ??= []).push(m[2]);
  }
  return o;
}
var DIRS = ["/etc/systemd/system", "/run/systemd/system", "/usr/lib/systemd/system"];
var full = (n) => /\.(service|timer|target|socket|mount|slice|scope)$/.test(n) ? n : n + ".service";
var memMax = (s2) => {
  const m = /^(\d+)([KMG])$/.exec(s2 ?? "");
  return m ? m[1] * { K: 1, M: 1024, G: 1048576 }[m[2]] : Infinity;
};
var UNITOF = { sshd: "ssh.service", CRON: "cron.service", cron: "cron.service", systemd: "init.scope", "systemd-logind": "systemd-logind.service", rsyslogd: "rsyslog.service" };
var Sys = class {
  constructor(w2, { boot }) {
    Object.assign(this, { w: w2, vfs: w2.vfs, users: w2.users, procs: w2.procs, net: w2.net, now: w2.now, host: w2.host, boot });
    this.journal = [];
    this.state = {};
    this.loaded = {};
    this.meta = {};
    this.note = () => {
    };
    this.at = [];
    this.open = [];
    this.gone = [];
    this.last = w2.now();
    this.mail = true;
    this.rules = [];
    this.busy = false;
    this.ran = {};
    this.procs.on((t, p) => {
      if (t === "exit") this.died(p);
    });
    this.vfs.on((t, p) => {
      if (t !== "remove") return;
      for (const o of this.open) if (!o.dead && (o.path === p || o.path.startsWith(p + "/"))) {
        o.dead = true;
        this.gone.push(o);
      }
    });
  }
  // ----- journal -----
  log(id, msg, { pri = 6, pid: pid2 = null, unit, t = this.now(), boot = 0, fac = "daemon", quiet } = {}) {
    const e = { t, id, msg, pri, pid: pid2, unit: unit ?? UNITOF[id] ?? (this.state[id + ".service"] ? id + ".service" : id === "kernel" ? null : "init.scope"), boot, fac };
    this.journal.push(e);
    if (quiet) return e;
    if (this.isActive("rsyslog.service")) {
      const line2 = `${strftime("%b %e %H:%M:%S", t)} ${this.host} ${id}${pid2 ? `[${pid2}]` : ""}: ${msg}
`;
      const add2 = (p, own = "syslog") => {
        const n = this.vfs.tryGet(p);
        if (n) {
          n.data += line2;
          n.m = t;
        } else if (this.vfs.exists(p.replace(/\/[^/]+$/, ""))) this.vfs.put(p, { data: line2, owner: own, group: "adm", mode: 416, mtime: t });
      };
      let stop = false;
      for (const [f, p, path] of this.rules) if ((f === "*" || f === fac) && (p === "*" || pri <= PRI.indexOf(p))) {
        if (path === "stop" || path === "~") {
          stop = true;
          break;
        }
        add2(path);
      }
      if (!stop) add2(fac.startsWith("auth") ? "/var/log/auth.log" : fac === "kern" ? "/var/log/kern.log" : "/var/log/syslog");
    }
    this.onlog?.(e);
    return e;
  }
  seed(text, year = 2026) {
    for (const l of text.split("\n")) {
      const m = /^(\w{3} [ \d]\d \d\d:\d\d:\d\d) \S+ ([^\s:[]+)(?:\[(\d+)\])?: (.*)$/.exec(l);
      if (!m) continue;
      const pri = /\bERROR\b|\[error\]|error:/.test(m[4]) ? 3 : /\bWARN|Failed password|Invalid user|BLOCK/.test(m[4]) ? 4 : 6;
      this.log(m[2], m[4], { t: Date.parse(`${m[1]} ${year} UTC`), pid: m[3] ? +m[3] : null, pri, quiet: true, fac: m[2] === "kernel" ? "kern" : "daemon" });
    }
    this.sort();
  }
  sort() {
    this.journal.sort((a, b) => a.boot - b.boot || a.t - b.t);
  }
  loadRules() {
    this.rules = [];
    const d = this.vfs.tryGet("/etc/rsyslog.d");
    for (const k of [...d?.c.keys() ?? []].sort()) {
      if (!k.endsWith(".conf")) continue;
      for (const l of d.c.get(k).data?.split("\n") ?? []) {
        const m = /^\s*([\w*]+)\.(\w+|\*)\s+(?:-?(\/\S+)|(stop|~))\s*$/.exec(l);
        if (m && !/^(\*|kern|auth|mail|authpriv|daemon)$/.test(m[1])) this.rules.push([m[1], m[2], m[3] ?? m[4]]);
        else if (/^\s*&\s*(stop|~)/.test(l) && this.rules.length) this.rules.push([...this.rules.at(-1).slice(0, 2), "stop"]);
      }
    }
  }
  // ----- units -----
  file(n) {
    for (const d of DIRS) {
      const p = `${d}/${n}`;
      const x = this.vfs.tryGet(p, { follow: false });
      if (x) return { path: p, masked: x.t === "l" && x.target === "/dev/null", node: x.t === "l" ? this.vfs.tryGet(p) : x };
    }
    return null;
  }
  drops(n) {
    const d = this.vfs.tryGet(`/etc/systemd/system/${n}.d`);
    return [...d?.c?.entries() ?? []].filter(([k]) => k.endsWith(".conf")).sort().map(([k, v]) => [`/etc/systemd/system/${n}.d/${k}`, v.data]);
  }
  disk(n) {
    const f = this.file(n);
    if (!f || !f.masked && !f.node) return null;
    return [f.masked ? "" : f.node.data, ...this.drops(n).map((x) => x[1])].join("\n");
  }
  unit(n) {
    let u = this.loaded[n];
    if (!u) {
      const f = this.file(n);
      if (!f || !f.masked && !f.node) return null;
      const text = this.disk(n);
      u = this.loaded[n] = { name: n, path: f.path, masked: f.masked, text, cfg: ini(text), drops: this.drops(n).map((x) => x[0]) };
    }
    return u;
  }
  stale(n) {
    return this.loaded[n] && this.disk(n) !== this.loaded[n].text;
  }
  reload() {
    this.loaded = {};
  }
  val(u, s2, k, d = "") {
    return u?.cfg[s2]?.[k]?.at(-1) ?? d;
  }
  names() {
    const S3 = /* @__PURE__ */ new Set();
    for (const d of DIRS) for (const k of this.vfs.tryGet(d)?.c.keys() ?? []) if (/\.(service|timer|target)$/.test(k)) S3.add(k);
    return [...S3].sort();
  }
  isActive(n) {
    return this.state[n]?.active === "active";
  }
  wants(u) {
    return [...u?.cfg.Install?.WantedBy ?? []].flatMap((x) => x.split(/\s+/));
  }
  enabled(n) {
    const f = this.file(n);
    if (!f) return null;
    if (f.masked) return "masked";
    const u = this.unit(n);
    const I = u.cfg.Install;
    if (!I || !(I.WantedBy ?? I.RequiredBy ?? I.Also ?? I.Alias)) return "static";
    return this.wants(u).some((w2) => this.vfs.tryGet(`/etc/systemd/system/${w2}.wants/${n}`, { follow: false })) ? "enabled" : "disabled";
  }
  st(n) {
    return this.state[n] ??= { active: "inactive", sub: "dead", pid: null, since: null, n: 0 };
  }
  desc(n) {
    return this.val(this.unit(n), "Unit", "Description", n);
  }
  set(n, active, sub, extra = {}) {
    Object.assign(this.st(n), { active, sub, since: this.now(), ...extra });
    this.note("sys", `${n}:${active}`);
  }
  listen(n, on3) {
    const P2 = this.meta[n]?.ports ?? [];
    const L2 = this.net.listen;
    this.net.listen = L2.filter((x) => x.unit !== n);
    if (on3) for (const p of typeof P2 === "function" ? P2(this) : P2) this.net.listen.push({ proto: "tcp", addr: "0.0.0.0", name: this.st(n).name ?? n.replace(".service", ""), pid: this.st(n).pid, unit: n, ...p });
  }
  // what a daemon says when it starts: null when fine, or { lines, code }
  probe(n, u, cmd) {
    const V = this.vfs, S3 = u.cfg.Service ?? {};
    const user = this.val(u, "Service", "User", "root"), wd = this.val(u, "Service", "WorkingDirectory"), ex = cmd.replace(/^[-@+!:]+/, "").split(/\s+/)[0];
    const self = n;
    if (user !== "root" && !this.users[user]) return { step: "USER", code: 217, sys: [`${self}: Failed to determine user credentials: No such process`, `${self}: Failed at step USER spawning ${ex}: No such process`] };
    const who2 = { name: user, ...this.users[user] };
    const env = this.val(u, "Service", "EnvironmentFile");
    if (env && env[0] !== "-" && !V.exists(env)) return { step: "resources", code: null, result: "resources", sys: [`${self}: Failed to load environment files: No such file or directory`, `${self}: Failed to run 'start' task: No such file or directory`] };
    if (wd && V.tryGet(wd)?.t !== "d") return { step: "CHDIR", code: 200, sys: [`${self}: Changing to the requested working directory failed: No such file or directory`, `${self}: Failed at step CHDIR spawning ${ex}: No such file or directory`] };
    if (ex[0] !== "/") return { step: "EXEC", code: 203, sys: [`${self}: Failed to locate executable ${ex}: No such file or directory`, `${self}: Failed at step EXEC spawning ${ex}: No such file or directory`] };
    let node2;
    try {
      node2 = V.get(ex, { who: who2 });
    } catch (e) {
      return { step: "EXEC", code: 203, sys: [`${self}: Unable to locate executable '${ex}': ${e.message}`, `${self}: Failed at step EXEC spawning ${ex}: ${e.message}`] };
    }
    if (!V.can(node2, "x", who2)) return { step: "EXEC", code: 203, sys: [`${self}: Unable to locate executable '${ex}': Permission denied`, `${self}: Failed at step EXEC spawning ${ex}: Permission denied`] };
    for (const x of this.meta[n]?.needs ?? []) {
      const f = x.file && V.tryGet(x.file);
      const bad = x.file ? !f || x.read && !V.can(f, "r", who2) || x.match && !new RegExp(x.match, "m").test(f.data) || x.not && new RegExp(x.not, "m").test(f.data) : x.write ? !V.can(V.tryGet(x.write) ?? { mode: 0, u: "", g: "" }, "w", who2) : x.port ? this.net.listen.some((l) => l.port === x.port && l.unit !== n) : x.space ? this.free(x.space) < 1024 : x.active ? !this.isActive(full(x.active)) : false;
      if (bad) return { code: x.code ?? 1, lines: [].concat(x.say) };
    }
    const own = this.meta[n]?.check?.(this);
    if (own) return { code: 1, lines: own };
    if (!node2.bin && /^#!/.test(node2.data)) return { script: true, node: node2, ex, stay: /\b(while|until)\b|sleep infinity|\bexec\b/.test(node2.data) };
    void S3;
    return null;
  }
  async start(n, { by = "systemctl", depth = 0 } = {}) {
    const u = this.unit(n);
    if (!u) return `Failed to ${by === "restart" ? "restart" : "start"} ${n}: Unit ${n} not found.`;
    if (u.masked) return `Failed to ${by === "restart" ? "restart" : "start"} ${n}: Unit ${n} is masked.`;
    const s2 = this.st(n);
    if (s2.active === "active") return null;
    const D = this.desc(n);
    if (n.endsWith(".timer")) {
      this.set(n, "active", "waiting");
      this.log("systemd", `Started ${n} - ${D}.`, { pid: 1, unit: n });
      return null;
    }
    if (n.endsWith(".target")) {
      this.set(n, "active", "active");
      return null;
    }
    const cmd = this.val(u, "Service", "ExecStart");
    if (!cmd) return `Failed to start ${n}: Unit ${n} has a bad unit file setting.
See system logs and 'systemctl status ${n}' for details.`;
    if (depth < 4) {
      for (const k of ["Requires", "Wants", "BindsTo"]) for (const d of (u.cfg.Unit?.[k] ?? []).flatMap((x) => x.split(/\s+/))) if (/\.service$/.test(d) && !this.isActive(d)) {
        const e = await this.start(d, { depth: depth + 1 });
        if (k !== "Wants" && (e || !this.isActive(d))) {
          this.log("systemd", `Dependency failed for ${n} - ${D}.`, { pid: 1, unit: n, pri: 4 });
          return `A dependency job for ${n} failed. See 'journalctl -xe' for details.`;
        }
      }
    }
    const type = this.val(u, "Service", "Type", "simple"), waits = ["oneshot", "forking", "notify", "exec"].includes(type), rs = this.val(u, "Service", "Restart", "no");
    const L2 = (m, pri = 6) => this.log("systemd", m, { pid: 1, unit: n, pri });
    s2.inv = (s2.inv ?? 0) + 1;
    L2(waits ? `Starting ${n} - ${D}...` : `Started ${n} - ${D}.`);
    const r = this.probe(n, u, cmd);
    const nm = this.meta[n]?.id ?? basename(cmd.split(/\s+/)[0]);
    const failOnce = async (x) => {
      const pid2 = this.procs.next++;
      for (const m of x.sys ?? []) this.log(m.includes("Failed at step") ? "systemd" : `(${nm.slice(0, 8)})`, m, { pid: m.includes("Failed at step") ? 1 : pid2, unit: n, pri: 3 });
      for (const m of x.lines ?? []) this.log(nm, m, { pid: pid2, unit: n, pri: x.quiet ? 6 : 3 });
      if (x.code != null) L2(`${n}: Main process exited, code=exited, status=${x.code}/${x.code === 1 ? "FAILURE" : x.step ?? "n/a"}`, 5);
      L2(`${n}: Failed with result '${x.result ?? "exit-code"}'.`, 4);
      return pid2;
    };
    if (r && !r.script) {
      let pid2 = await failOnce(r);
      if (["always", "on-failure"].includes(rs) && type !== "oneshot") {
        for (let i = 1; i <= 5; i++) {
          L2(`${n}: Scheduled restart job, restart counter is at ${i}.`);
          if (i === 5) break;
          pid2 = await failOnce(r);
        }
        L2(`${n}: Start request repeated too quickly.`, 4);
        L2(`${n}: Failed with result '${r.result ?? "exit-code"}'.`, 4);
        L2(`Failed to start ${n} - ${D}.`, 3);
      } else if (waits) L2(`Failed to start ${n} - ${D}.`, 3);
      this.listen(n, false);
      this.set(n, "failed", "failed", { pid: null, result: r.result ?? "exit-code", exit: r.code, exname: r.step ?? "FAILURE", lastPid: pid2, cmd });
      return waits ? (r.result === "resources" ? `Job for ${n} failed because of unavailable resources or another system error.` : `Job for ${n} failed because the control process exited with error code.`) + `
See "systemctl status ${n}" and "journalctl -xeu ${n}" for details.` : null;
    }
    if (r?.script && !r.stay) {
      const pid2 = this.procs.next++;
      this.set(n, "activating", "start", { pid: pid2 });
      const x = await this.runAs(this.val(u, "Service", "User", "root"), cmd, { env: this.env(u), cwd: this.val(u, "Service", "WorkingDirectory", "/") });
      for (const m of x.text.split("\n").filter(Boolean)) this.log(nm, m, { pid: pid2, unit: n });
      this.ran[n] = (this.ran[n] ?? 0) + 1;
      this.note("unit-ran", n);
      if (x.code) {
        L2(`${n}: Main process exited, code=exited, status=${x.code}/${x.code === 1 ? "FAILURE" : "n/a"}`, 5);
        L2(`${n}: Failed with result 'exit-code'.`, 4);
        if (waits) L2(`Failed to start ${n} - ${D}.`, 3);
        this.set(n, "failed", "failed", { pid: null, result: "exit-code", exit: x.code, exname: "FAILURE", lastPid: pid2, cmd });
        return waits ? `Job for ${n} failed because the control process exited with error code.
See "systemctl status ${n}" and "journalctl -xeu ${n}" for details.` : null;
      }
      L2(`${n}: Deactivated successfully.`);
      if (waits) L2(`Finished ${n} - ${D}.`);
      if (this.val(u, "Service", "RemainAfterExit") === "yes") this.set(n, "active", "exited", { pid: null, lastPid: pid2, cmd });
      else this.set(n, "inactive", "dead", { pid: null, lastPid: pid2, exit: 0, cmd });
      return null;
    }
    this.run(n, u, cmd, nm);
    if (waits) L2(`Started ${n} - ${D}.`);
    if (n === "rsyslog.service") this.loadRules();
    this.meta[n]?.up?.(this);
    return null;
  }
  env(u) {
    const o = {};
    for (const e of u?.cfg.Service?.Environment ?? []) for (const m of e.matchAll(/"?(\w+)=([^"]*?)"?(?=\s+"?\w+=|$)/g)) o[m[1]] = m[2];
    const f = this.val(u, "Service", "EnvironmentFile").replace(/^-/, "");
    for (const l of f && this.vfs.tryGet(f)?.data?.split("\n") || []) {
      const m = /^(\w+)=["']?(.*?)["']?$/.exec(l.trim());
      if (m) o[m[1]] = m[2];
    }
    return o;
  }
  run(n, u, cmd, nm) {
    const M = this.meta[n] ?? {};
    const p = this.procs.spawn({ user: this.val(u, "Service", "User", M.user ?? "root"), cmd: M.cmd ?? cmd, name: M.name ?? nm, stat: "Ss", rss: Math.min(M.rss ?? 9200, memMax(this.val(u, "Service", "MemoryMax"))), mem: +(Math.min(M.rss ?? 9200, memMax(this.val(u, "Service", "MemoryMax"))) / 40012.8).toFixed(1), vsz: Math.max(17e3, Math.round(Math.min(M.rss ?? 9200, memMax(this.val(u, "Service", "MemoryMax"))) * 1.3)), cpu: M.cpu ?? 0, unit: n, wr: M.wr, dev: M.dev, trace: M.stuck && !this.vfs.exists(M.stuck) ? void 0 : M.trace });
    this.set(n, "active", "running", { pid: p.pid, name: p.name, cmd, exit: null, result: null });
    for (let i = 0; i < (M.workers ?? 0); i++) this.procs.spawn({ ppid: p.pid, user: M.wuser ?? "www-data", cmd: M.wcmd, name: p.name, rss: 5376, mem: 0.1, unit: n });
    this.listen(n, true);
    for (const m of M.hello ?? []) this.log(nm, m, { pid: p.pid, unit: n });
    this.gone = this.gone.filter((o) => full(o.unit ?? "") !== n);
    for (const o of this.open) if (full(o.unit ?? "") === n) {
      o.dead = false;
      o.pid = p.pid;
      o.node = this.vfs.tryGet(o.path) ?? this.vfs.put(o.path, { data: "", owner: M.user ?? "root" });
    }
  }
  stop(n, { quiet } = {}) {
    const s2 = this.st(n);
    if (n.endsWith(".timer") || n.endsWith(".target")) {
      if (s2.active === "active") {
        this.set(n, "inactive", "dead");
        this.log("systemd", `${n}: Deactivated successfully.`, { pid: 1, unit: n });
      }
      return;
    }
    if (s2.active === "failed") {
      return;
    }
    if (s2.active !== "active") return;
    const D = this.desc(n);
    const L2 = (m) => this.log("systemd", m, { pid: 1, unit: n });
    if (!quiet) L2(`Stopping ${n} - ${D}...`);
    s2.stopping = true;
    const pid2 = s2.pid;
    for (const k of pid2 ? [...this.procs.kids(pid2)] : []) if (k.unit === n || n !== "ssh.service") this.procs.drop(k.pid);
    if (pid2) this.procs.drop(pid2);
    s2.stopping = false;
    this.listen(n, false);
    this.set(n, "inactive", "dead", { pid: null, lastPid: pid2, exit: 0 });
    L2(`${n}: Deactivated successfully.`);
    L2(`Stopped ${n} - ${D}.`);
    if (n === "rsyslog.service") this.rules = [];
  }
  died(p) {
    const n = Object.keys(this.state).find((k) => this.state[k].pid === p.pid);
    if (!n) return;
    const s2 = this.state[n];
    if (s2.stopping || s2.active !== "active") return;
    const u = this.unit(n), rs = this.val(u, "Service", "Restart", "no");
    const L2 = (m, pri = 6) => this.log("systemd", m, { pid: 1, unit: n, pri });
    const kill = p.sig !== 15 && p.sig !== 2 && p.sig !== 1;
    for (const k of [...this.procs.kids(p.pid)]) if (k.unit === n) this.procs.drop(k.pid);
    this.listen(n, false);
    if (kill) {
      L2(`${n}: Main process exited, code=killed, status=9/KILL`, 5);
      L2(`${n}: Failed with result 'signal'.`, 4);
      this.set(n, "failed", "failed", { pid: null, lastPid: p.pid, result: "signal", exit: 9, exname: "KILL" });
    } else {
      L2(`${n}: Deactivated successfully.`);
      this.set(n, "inactive", "dead", { pid: null, lastPid: p.pid, exit: 0 });
    }
    if (rs === "always" || rs === "on-failure" && kill) {
      s2.n++;
      setTimeout(async () => {
        if (this.isActive(n)) return;
        L2(`${n}: Scheduled restart job, restart counter is at ${s2.n}.`);
        await this.start(n);
        this.note("revived", n);
      }, 100);
    }
  }
  // ----- running things without a terminal: cron, timers, services -----
  async runAs(user, line2, { env = {}, cwd, stdin = "", path = "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" } = {}) {
    const U2 = this.users[user];
    if (!U2) return { code: 217, text: "", out: "", err: "" };
    const sh = new Shell({ vfs: this.vfs, users: this.users, user, host: this.host, procs: this.procs, cmds, now: this.now, net: this.net });
    sh.vars = { HOME: U2.home, LOGNAME: user, USER: user, SHELL: "/bin/sh", PATH: path, PWD: cwd ?? U2.home, ...env };
    sh.exported = new Set(Object.keys(sh.vars));
    sh.cwd = this.vfs.tryGet(cwd ?? U2.home)?.t === "d" ? cwd ?? U2.home : "/";
    sh.term = { cols: 80, write() {
    }, clear() {
    }, ask: async () => "", pager: async () => {
    } };
    let text = "", out = "", err = "";
    let code = 0;
    const t0 = Date.now();
    try {
      const job2 = sh.newJob ? sh.newJob(line2) : null;
      const io = { in: stdin, out: (s2) => {
        text += s2;
        out += s2;
      }, err: (s2) => {
        s2 = s2.replace(/^(\S+): command not found\n$/, "/bin/sh: 1: $1: not found\n").replace(/^Command '(\S+)' not found[\s\S]*$/, "/bin/sh: 1: $1: not found\n");
        text += s2;
        err += s2;
      }, tty: false, job: job2 };
      const stop = setTimeout(() => job2?.interrupt(), 4e3);
      code = await sh.exec(parse(line2), io);
      clearTimeout(stop);
    } catch (e) {
      if (e instanceof Interrupt) code = 143;
      else if (e.code !== void 0 && !e.message) code = e.code;
      else {
        text += `/bin/sh: 1: ${e.message || "Syntax error"}
`;
        code = 2;
      }
    }
    void t0;
    return { code: code ?? 0, text, out, err };
  }
  // ----- cron -----
  jobs() {
    const J2 = [];
    const d = this.vfs.tryGet("/var/spool/cron/crontabs");
    for (const [u, n] of d?.c ?? []) if (this.users[u]) for (const j of cronTab(n.data).jobs) J2.push({ ...j, user: u, from: "user", path: "/var/spool/cron/crontabs/" + u });
    const S3 = [["/etc/crontab", this.vfs.tryGet("/etc/crontab")], ...[...this.vfs.tryGet("/etc/cron.d")?.c ?? []].filter(([k]) => /^[\w-]+$/.test(k)).map(([k, n]) => ["/etc/cron.d/" + k, n])];
    for (const [path, n] of S3) if (n?.t === "f" && n.u === "root" && !(n.mode & 18)) for (const j of cronTab(n.data, { system: true }).jobs) J2.push({ ...j, from: "system", path });
    return J2;
  }
  async runJob(j) {
    let cmd = j.cmd, stdin = "";
    const k = /(^|[^\\])%/.exec(cmd);
    if (k) {
      const i = k.index + k[1].length;
      stdin = cmd.slice(i + 1).replace(/([^\\])%/g, "$1\n").replace(/\\%/g, "%") + "\n";
      cmd = cmd.slice(0, i);
    }
    cmd = cmd.replace(/\\%/g, "%");
    if (!this.users[j.user]) {
      this.log("cron", `(${j.user}) ORPHAN (no passwd entry)`, { pid: 701 });
      return;
    }
    const pid2 = this.procs.next++;
    this.log("CRON", `(${j.user}) CMD (${j.cmd})`, { pid: pid2, unit: "cron.service", t: Math.floor(this.now() / MIN) * MIN + 1e3 });
    const { MAILTO, ...env } = j.vars;
    const r = await this.runAs(j.user, cmd, { path: "/usr/bin:/bin", env, stdin });
    const to = MAILTO ?? j.user;
    if (r.text && to && this.mail) {
      const box = "/var/mail/" + (this.users[to] ? to : "root");
      const m = `From root@${this.host}  ${strftime("%a %b %e %H:%M:%S %Y", this.now())}
From: root@${this.host} (Cron Daemon)
To: ${to}@${this.host}
Subject: Cron <${j.user}@${this.host}> ${j.cmd}
Content-Type: text/plain; charset=UTF-8
X-Cron-Env: <SHELL=/bin/sh>
X-Cron-Env: <PATH=${env.PATH ?? "/usr/bin:/bin"}>
X-Cron-Env: <LOGNAME=${j.user}>

${r.text}
`;
      const n = this.vfs.tryGet(box);
      if (n) {
        n.data += m;
        n.m = this.now();
      } else this.vfs.put(box, { data: m, owner: this.users[to] ? to : "root", group: "mail", mode: 432, mtime: this.now() });
    }
    this.ran[j.cmd] = (this.ran[j.cmd] ?? 0) + 1;
    this.note("cron-ran", j.cmd);
    this.note("cron-code", r.code);
    return r;
  }
  async tick() {
    if (this.busy) return;
    const now = this.now();
    const a = Math.floor(this.last / MIN), b = Math.floor(now / MIN);
    if (a === b) return;
    this.busy = true;
    this.last = now;
    try {
      const span = Math.min(b - a, 60 * 24 * 40);
      const due = (expr) => {
        const p = cronParse(expr);
        if (p.error) return [];
        const T4 = [];
        for (let m = b - span + 1; m <= b; m++) if (cronDue(p, m * MIN)) T4.push(m * MIN);
        return T4;
      };
      if (this.isActive("cron.service")) for (const j of this.jobs()) {
        if (j.expr === "@reboot") continue;
        const T4 = due(j.expr);
        if (!T4.length) continue;
        for (const t of T4.slice(-13, -1)) this.log("CRON", `(${j.user}) CMD (${j.cmd})`, { pid: this.procs.next++, unit: "cron.service", t });
        await this.runJob(j);
      }
      for (const n of this.names().filter((x) => x.endsWith(".timer") && this.isActive(x))) {
        const u = this.unit(n);
        const e = calendar(this.val(u, "Timer", "OnCalendar"));
        const every = this.every(u);
        const T4 = e ? due(e) : every && now - (this.st(n).ran ?? this.boot) >= every ? [now] : [];
        if (T4.length) {
          this.st(n).ran = T4.at(-1);
          await this.start(this.val(u, "Timer", "Unit", n.replace(".timer", ".service")));
        }
      }
      if (this.isActive("atd.service") || !this.file("atd.service")) for (const q of this.at.filter((x) => x.t <= now)) {
        this.at = this.at.filter((x) => x !== q);
        const r = await this.runAs(q.user, q.cmd, { cwd: q.cwd, path: "/usr/local/bin:/usr/bin:/bin" });
        this.note("at-ran", q.id);
        if (r.text) {
          const box = "/var/mail/" + q.user;
          const n = this.vfs.tryGet(box);
          const m = `From ${q.user}@${this.host}
Subject: Output from your job ${q.id}

${r.text}
`;
          if (n) n.data += m;
          else this.vfs.put(box, { data: m, owner: q.user, group: "mail", mode: 432 });
        }
      }
    } finally {
      this.busy = false;
    }
    this.sort();
    this.note("ticked");
  }
  every(u) {
    const s2 = this.val(u, "Timer", "OnUnitActiveSec");
    const m = /^(\d+)\s*(s|sec|m|min|h|hour|d|day)?/.exec(s2);
    return m ? +m[1] * { s: 1e3, sec: 1e3, m: MIN, min: MIN, h: 36e5, hour: 36e5, d: DAY, day: DAY }[m[2] ?? "s"] : 0;
  }
  nextTimer(n) {
    const u = this.unit(n);
    const e = calendar(this.val(u, "Timer", "OnCalendar"));
    if (e) return cronNext(e, this.now())[0];
    const v = this.every(u);
    return v ? Math.max(this.now() + 1e3, (this.st(n).ran ?? this.boot) + v) : null;
  }
  async skip(ms) {
    this.w.skip(ms);
    await this.tick();
  }
  async boot2(c) {
    if (!this.emergency) {
      c.out("This server is already running normally.\n");
      return 0;
    }
    let bad = "";
    const code = await cmds.mount({ ...c, name: "mount", args: ["-a"], err: (s2) => {
      bad += s2;
    } });
    if (code) {
      c.err(`${bad}A dependency job for local-fs.target failed.
You are still in emergency mode. Read the log with "journalctl -xb", or "systemctl default" to try again.
`);
      this.note("boot-again", "failed");
      return 1;
    }
    this.emergency = false;
    for (const n of this.names()) {
      const s2 = this.st(n);
      if (/\.mount$/.test(n) || s2.active === "active") continue;
      if (this.enabled(n) === "enabled" && n.endsWith(".service")) await this.start(n);
    }
    this.log("systemd", "Reached target multi-user.target - Multi-User System.", { pid: 1 });
    c.out("Reached target local-fs.target. Starting all services ...\nReached target multi-user.target.\n");
    this.note("boot-again", "ok");
    return 0;
  }
  free(at) {
    const m = this.mounts.find((x) => x.at === at);
    const p = this.disks.flatMap((d) => [d, ...d.parts]).find((x) => x.name === m?.dev);
    return p ? p.kb - (p.used ?? 0) - this.usage(at) : 0;
  }
  // ----- disks -----
  usage(mnt2) {
    let s2 = 0;
    const go2 = (n) => {
      if (n.t === "f") s2 += n.fake ?? 0;
      else if (n.t === "d") for (const x of n.c.values()) go2(x);
    };
    const skip = (this.mounts ?? []).map((m) => m.at).filter((x) => x !== "/" && x !== mnt2);
    const root5 = this.vfs.tryGet(mnt2);
    if (!root5) return 0;
    const walk = (n, p) => {
      if (skip.includes(p)) return;
      if (n.t === "f") {
        s2 += n.fake ?? 0;
      } else if (n.t === "d") for (const [k, x] of n.c) walk(x, (p === "/" ? "" : p) + "/" + k);
    };
    walk(root5, mnt2);
    if (mnt2 === "/") for (const o of this.gone) s2 += o.node?.fake ?? 0;
    return Math.round(s2 / 1024);
  }
};

// src/core/commands-admin.js
var pad = (s2, n) => String(s2).padStart(n);
var padr = (s2, n) => String(s2).padEnd(n);
var root = (c) => c.who.name === "root";
var stamp = (t) => strftime("%a %F %T UTC", t);
var S = (c) => {
  if (!c.vfs.sys) throw new Usage(`${c.name}: this computer does not run systemd`);
  return c.vfs.sys;
};
var page2 = async (c, t) => {
  if (c.tty && c.term?.pager && t.split("\n").length > 46) await c.term.pager(t, c);
  else c.out(t);
};
cmds.systemctl = async (c) => {
  const Y2 = S(c);
  const long = { all: "a", now: "N", "no-pager": "P", "type:": "t", "state:": "S", failed: "F", full: "l", force: "f", "property:": "p", value: "V", quiet: "q", "lines:": "n", user: "U", "no-legend": "L", stdin: "I", system: "Y" };
  const [o, r] = opts(c, "at:lp:qn:f", long);
  let [act, ...N3] = r;
  if (!act) act = "list-units";
  const list2 = (f) => Y2.names().filter(f);
  const need2 = (verb, n) => {
    if (root(c)) return false;
    c.err(`Failed to ${verb} ${n}: Interactive authentication required.
See system logs and 'systemctl status ${n}' for details.
`);
    return true;
  };
  const units = N3.flatMap((n) => n.includes("*") ? list2((x) => new RegExp("^" + full(n).replace(/\./g, "\\.").replace(/\*/g, ".*") + "$").test(x)) : [full(n)]);
  let code = 0;
  const dirty = (n) => {
    if (Y2.stale(n)) c.err(`Warning: The unit file, source configuration file or drop-ins of ${n} changed on disk. Run 'systemctl daemon-reload' to reload units.
`);
  };
  const dot = (s2) => s2 === "active" ? `${C.grn}●${C.r}` : s2 === "failed" ? `${C.red}×${C.r}` : "○";
  const tty = (s2) => c.tty ? s2 : s2.replace(/\x1b\[[\d;]*m/g, "");
  if (["start", "stop", "restart", "reload", "try-restart", "reload-or-restart", "kill"].includes(act)) {
    if (!units.length) {
      c.err("Too few arguments.\n");
      return 1;
    }
    for (const n of units) {
      if (need2(act, n)) {
        code = 1;
        continue;
      }
      const u = Y2.unit(n);
      if (!u) {
        c.err(`Failed to ${act} ${n}: Unit ${n} not ${act === "stop" ? "loaded" : "found"}.
`);
        code = 5;
        continue;
      }
      dirty(n);
      let e = null;
      if (act === "stop" || act === "kill") {
        Y2.stop(n);
        const tm = n.replace(".service", ".timer");
        if (tm !== n && Y2.isActive(tm)) c.err(`Warning: Stopping ${n}, but it can still be activated by:
  ${tm}
`);
      } else if (act === "reload" || act === "reload-or-restart") {
        if (!Y2.isActive(n)) {
          if (act === "reload") {
            c.err(`${n} is not active, cannot reload.
`);
            code = 1;
            continue;
          }
          e = await Y2.start(n);
        } else if (!u.cfg.Service?.ExecReload) {
          if (act === "reload") {
            c.err(`Failed to reload ${n}: Job type reload is not applicable for unit ${n}.
`);
            code = 1;
            continue;
          }
          Y2.stop(n);
          e = await Y2.start(n);
        } else {
          const bad = Y2.meta[n]?.check?.(Y2);
          const id = Y2.meta[n]?.id ?? n.replace(".service", "");
          Y2.log("systemd", `Reloading ${n} - ${Y2.desc(n)}...`, { pid: 1, unit: n });
          if (bad) {
            for (const m of bad) Y2.log(id, m, { pid: Y2.st(n).pid, unit: n, pri: 3 });
            e = `Job for ${n} failed.
See "systemctl status ${n}" and "journalctl -xeu ${n}" for details.`;
          } else {
            Y2.log("systemd", `Reloaded ${n} - ${Y2.desc(n)}.`, { pid: 1, unit: n });
            Y2.meta[n]?.up?.(Y2);
            c.sh.note("unit-reloaded", n);
          }
        }
      } else {
        if (act === "try-restart" && !Y2.isActive(n)) continue;
        if (act !== "start") {
          if (Y2.st(n).active === "failed") Y2.st(n).active = "inactive";
          Y2.stop(n);
        } else if (Y2.st(n).active === "failed") Y2.st(n).active = "inactive";
        if (c.tty) await c.wait(120);
        e = await Y2.start(n, { by: act });
        if (!e) c.sh.note(act === "start" ? "unit-started" : "unit-restarted", n);
      }
      if (e) {
        c.err(e + "\n");
        code = /not found/.test(e) ? 5 : 1;
      }
    }
    return code;
  }
  if (act === "daemon-reload" || act === "daemon-reexec") {
    if (!root(c)) {
      c.err("Failed to reload daemon: Interactive authentication required.\n");
      return 1;
    }
    Y2.reload();
    Y2.log("systemd", "Reloading requested from client PID " + Y2.procs.next + "...", { pid: 1 });
    c.sh.note("daemon-reload");
    return 0;
  }
  if (act === "enable" || act === "disable" || act === "reenable") {
    for (const n of units) {
      if (need2(act, "unit")) return 1;
      const f = Y2.file(n);
      if (!f) {
        c.err(`Failed to ${act} unit: Unit file ${n} does not exist.
`);
        code = 1;
        continue;
      }
      if (f.masked) {
        c.err(`Failed to ${act} unit: Unit file ${f.path} is masked.
`);
        code = 1;
        continue;
      }
      if (Y2.stale(n)) delete Y2.loaded[n];
      const u = Y2.unit(n), W3 = Y2.wants(u);
      if (!W3.length) {
        c.err(`The unit files have no installation config (WantedBy=, RequiredBy=, UpheldBy=,
Also=, or Alias= settings in the [Install] section, and DefaultInstance= for
template units). This means they are not meant to be enabled or disabled using systemctl.
 
Possible reasons for having these kinds of units are:
• A unit may be statically enabled by being symlinked from another unit's
  .wants/, .requires/, or .upholds/ directory.
• A unit's purpose may be to act as a helper for some other unit which has
  a requirement dependency on it.
• A unit may be started when needed via activation (socket, path, timer,
  D-Bus, udev, scripted systemctl call, ...).
`);
        continue;
      }
      for (const w2 of W3) {
        const p = `/etc/systemd/system/${w2}.wants/${n}`;
        const has2 = c.vfs.tryGet(p, { follow: false });
        if (act === "disable") {
          if (has2) {
            c.vfs.remove(p, null);
            c.err(`Removed "${p}".
`);
          }
        } else if (!has2) {
          c.vfs.put(p, { type: "l", target: f.path, mtime: c.sh.now() });
          c.err(`Created symlink ${p} → ${f.path}.
`);
        }
      }
      if (o.N) {
        if (act === "disable") Y2.stop(n);
        else {
          const e = await Y2.start(n);
          if (e) {
            c.err(e + "\n");
            code = 1;
          }
        }
      }
      c.sh.note("unit-" + act + "d", n);
    }
    return code;
  }
  if (act === "mask" || act === "unmask") {
    for (const n of units) {
      if (need2(act, "unit")) return 1;
      const p = "/etc/systemd/system/" + n;
      const f = Y2.file(n);
      if (act === "mask") {
        if (f && f.path === p && !f.masked) {
          c.err(`Failed to mask unit: File ${p} already exists.
`);
          code = 1;
          continue;
        }
        if (!f) c.err(`Unit ${n} does not exist, proceeding anyway.
`);
        if (!f?.masked) {
          c.vfs.put(p, { type: "l", target: "/dev/null", mtime: c.sh.now() });
          c.err(`Created symlink ${p} → /dev/null.
`);
        }
        if (o.N) Y2.stop(n);
      } else if (f?.masked) {
        c.vfs.remove(p, null);
        c.err(`Removed "${p}".
`);
      }
      delete Y2.loaded[n];
      c.sh.note("unit-" + act + "ed", n);
    }
    return code;
  }
  if (act === "is-active" || act === "is-failed" || act === "is-enabled") {
    let good = false;
    for (const n of units) {
      const v = act === "is-enabled" ? Y2.enabled(n) ?? "not-found" : Y2.state[n]?.active ?? "inactive";
      if (!o.q) c.out(v + "\n");
      if (act === "is-active" ? v === "active" : act === "is-failed" ? v === "failed" : ["enabled", "static"].includes(v)) good = true;
    }
    c.sh.note(act, units[0]);
    return good ? 0 : act === "is-active" ? 3 : 1;
  }
  if (act === "cat") {
    for (const n of units) {
      const f = Y2.file(n);
      if (!f) {
        c.err(`No files found for ${n}.
`);
        return 1;
      }
      c.out(tty(`${C.cyn}# ${f.path}${C.r}
`) + (f.masked ? "# Unit " + n + " is masked.\n" : f.node.data) + Y2.drops(n).map(([p, t]) => tty(`
${C.cyn}# ${p}${C.r}
`) + t).join(""));
      c.sh.note("read", f.path);
      dirty(n);
    }
    return 0;
  }
  if (act === "edit") {
    const n = units[0];
    if (!n) {
      c.err("Too few arguments.\n");
      return 1;
    }
    if (need2("edit", n)) return 1;
    const f = Y2.file(n);
    if (!f && !o.f) {
      c.err(`No files found for ${n}.
Run 'systemctl edit --force --full ${n}' to create a new unit.
`);
      return 1;
    }
    const p = o.l ? "/etc/systemd/system/" + n : `/etc/systemd/system/${n}.d/override.conf`;
    const tmp = dirname(p) + "/.#" + basename(p) + "tmp";
    const fresh = !c.vfs.exists(p);
    if (!c.vfs.exists(dirname(p))) c.vfs.mkdir(dirname(p), null, { parents: true });
    c.vfs.put(tmp, { data: fresh ? o.l ? f?.node.data ?? "[Unit]\nDescription=\n\n[Service]\nExecStart=\n\n[Install]\nWantedBy=multi-user.target\n" : `### Editing ${p}
### Anything between here and the comment below will become the contents of the drop-in file



### Edits below this comment will be discarded


### ${f.path}
${f.node.data.trim().split("\n").map((l) => "# " + l).join("\n")}
` : c.vfs.get(p).data });
    await c.term.nano(tmp, tmp, c);
    const t = c.vfs.tryGet(tmp)?.data ?? "";
    c.vfs.remove(tmp, null);
    const body = o.l ? t : t.split("### Edits below this comment")[0].split("\n").filter((l) => !l.startsWith("###")).join("\n").trim();
    if (!body.trim()) {
      c.err(`Editing "${p}" canceled: temporary file is empty.
`);
      if (fresh && !o.l && !c.vfs.get(dirname(p)).c.size) c.vfs.rmdir(dirname(p), null);
      return 1;
    }
    c.vfs.put(p, { data: body.trimEnd() + "\n", mtime: c.sh.now() });
    c.err(`Successfully installed edited file '${p}'.
`);
    Y2.reload();
    c.sh.note("wrote", p);
    c.sh.note("unit-edited", n);
    return 0;
  }
  if (act === "show") {
    const n = units[0] ?? "";
    const u = Y2.unit(n), s2 = Y2.st(n);
    const V = { Id: n, Description: Y2.desc(n), LoadState: u ? u.masked ? "masked" : "loaded" : "not-found", ActiveState: s2.active, SubState: s2.sub, MainPID: s2.pid ?? 0, UnitFileState: Y2.enabled(n) ?? "", FragmentPath: u?.path ?? "", ExecMainStatus: s2.exit ?? 0, Result: s2.result ?? "success", NRestarts: s2.n, Restart: Y2.val(u, "Service", "Restart", "no"), Type: Y2.val(u, "Service", "Type", "simple"), LimitNOFILE: Y2.val(u, "Service", "LimitNOFILE", "1024"), MemoryMax: Y2.val(u, "Service", "MemoryMax", "infinity"), User: Y2.val(u, "Service", "User"), Requires: [...u?.cfg.Unit?.Requires ?? [], "system.slice sysinit.target"].join(" "), After: [...u?.cfg.Unit?.After ?? [], "basic.target sysinit.target"].join(" ") };
    const K2 = o.p ? o.p.split(",") : Object.keys(V);
    for (const k of K2) if (k in V) c.out((o.V ? "" : k + "=") + V[k] + "\n");
    return 0;
  }
  if (act === "list-timers") {
    const T4 = list2((x) => x.endsWith(".timer") && (o.a || Y2.isActive(x))).map((n) => {
      const nx = Y2.isActive(n) ? Y2.nextTimer(n) : null, la = Y2.st(n).ran ?? Y2.meta[n]?.last;
      return { n, nx, la, s: Y2.val(Y2.unit(n), "Timer", "Unit", n.replace(".timer", ".service")) };
    }).sort((a, b) => (a.nx ?? 9e15) - (b.nx ?? 9e15));
    const f = (t) => t ? stamp(t) : "-";
    const inn = (t) => t ? ago(t - c.sh.now()).replace(" ago", "") : "-";
    const R4 = [["NEXT", "LEFT", "LAST", "PASSED", "UNIT", "ACTIVATES"], ...T4.map((t) => [f(t.nx), inn(t.nx), f(t.la), t.la ? ago(c.sh.now() - t.la) : "-", t.n, t.s])];
    const w2 = R4[0].map((_, i) => Math.max(...R4.map((x) => x[i].length)));
    c.out(R4.map((x) => x.map((v, i) => i === 5 ? v : padr(v, w2[i])).join(" ") + "\n").join("") + `
${T4.length} timers listed.
${o.a ? "" : "Pass --all to see loaded but inactive timers, too.\n"}`);
    c.sh.note("list-timers");
    return 0;
  }
  if (act === "list-unit-files") {
    const L2 = list2((x) => !o.t || x.endsWith("." + o.t)).filter((n) => !o.S || Y2.enabled(n) === o.S).filter((n) => !N3.length || units.includes(n));
    const w2 = Math.max(...L2.map((x) => x.length), 10);
    await page2(c, `${padr("UNIT FILE", w2)} STATE    PRESET
${L2.map((n) => {
      const e = Y2.enabled(n);
      return `${padr(n, w2)} ${tty((e === "enabled" ? C.grn : e === "masked" ? C.red : "") + padr(e, 8) + C.r)} ${e === "static" ? "-" : "enabled"}
`;
    }).join("")}
${L2.length} unit files listed.
`);
    c.sh.note("list-unit-files", o.S ?? "");
    return 0;
  }
  if (act === "list-dependencies") {
    const n = units[0] ?? "multi-user.target";
    const w2 = c.vfs.tryGet(`/etc/systemd/system/${n}.wants`);
    const u = Y2.unit(n);
    const D = w2 ? [...w2.c.keys()].sort() : ["Requires", "Wants", "After"].flatMap((k) => (u?.cfg.Unit?.[k] ?? []).flatMap((x) => x.split(" ")));
    c.out(n + "\n" + [.../* @__PURE__ */ new Set([...D, "system.slice", "sysinit.target"])].map((d, i, A2) => tty(`${dot(Y2.isActive(d) || !d.endsWith(".service") ? "active" : Y2.st(d).active)} ${i === A2.length - 1 ? "└─" : "├─"}${d}
`)).join(""));
    return 0;
  }
  if (act === "list-units" || act === "--failed") {
    const st2 = o.F ? "failed" : o.S;
    let L2 = list2((n) => !Y2.file(n)?.masked || Y2.st(n).active !== "inactive").filter((n) => (o.a || st2 || Y2.st(n).active !== "inactive") && (!o.t || n.endsWith("." + o.t)) && (!st2 || Y2.st(n).active === st2 || Y2.st(n).sub === st2));
    if (N3.length) L2 = L2.filter((n) => units.includes(n));
    if (!L2.length) {
      c.out("  UNIT LOAD ACTIVE SUB DESCRIPTION\n\n0 loaded units listed.\n");
      c.sh.note("list-units", st2 ?? "");
      return 0;
    }
    const w2 = Math.max(...L2.map((x) => x.length), 4);
    await page2(c, `  ${padr("UNIT", w2)} LOAD   ACTIVE   SUB     DESCRIPTION
${L2.map((n) => {
      const s2 = Y2.st(n);
      return tty(`${s2.active === "failed" ? C.red + "●" + C.r : " "} ${padr(n, w2)} loaded ${s2.active === "failed" ? C.red : ""}${padr(s2.active, 8)} ${padr(s2.sub, 7)}${C.r} ${Y2.desc(n)}
`);
    }).join("")}
LOAD   = Reflects whether the unit definition was properly loaded.
ACTIVE = The high-level unit activation state, i.e. generalization of SUB.
SUB    = The low-level unit activation state, values depend on unit type.

${L2.length} loaded units listed.${o.a ? "" : " Pass --all to see loaded but inactive units, too."}
To show all installed unit files use 'systemctl list-unit-files'.
`);
    c.sh.note("list-units", st2 ?? "");
    return 0;
  }
  if (act === "reset-failed") {
    if (need2("reset failed state of unit", units[0] ?? "")) return 1;
    for (const n of units.length ? units : Object.keys(Y2.state)) if (Y2.st(n).active === "failed") Object.assign(Y2.st(n), { active: "inactive", sub: "dead", result: null });
    c.sh.note("sys");
    return 0;
  }
  if (act === "get-default") {
    c.out((Y2.deflt ?? "multi-user.target") + "\n");
    c.sh.note("get-default");
    return 0;
  }
  if (act === "is-system-running") {
    const bad = Object.values(Y2.state).some((s2) => s2.active === "failed");
    c.out(bad ? "degraded\n" : "running\n");
    return +bad;
  }
  if (act === "reboot" && Y2.emergency) return Y2.boot2(c);
  if (["reboot", "poweroff", "halt"].includes(act)) return cmds[act]({ ...c, name: act });
  if (act === "default") return Y2.boot2(c);
  if (act === "set-default") {
    if (need2("set default target", units[0] ?? "")) return 1;
    Y2.deflt = N3[0];
    c.err(`Created symlink /etc/systemd/system/default.target → /usr/lib/systemd/system/${N3[0]}.
`);
    c.sh.note("set-default", N3[0]);
    return 0;
  }
  if (["isolate", "rescue", "emergency"].includes(act)) {
    c.err(`${act}: not on this server, other people are working on it.
`);
    return 1;
  }
  if (act === "status") {
    if (!units.length) {
      const f = Object.values(Y2.state).filter((s2) => s2.active === "failed").length;
      c.out(tty(`${f ? C.red : C.grn}●${C.r} ${c.sh.host}
    State: ${f ? C.red + "degraded" : C.grn + "running"}${C.r}
    Units: ${Y2.names().length + 212} loaded (incl. loaded aliases)
     Jobs: 0 queued
   Failed: ${f} units
    Since: ${stamp(Y2.boot)}; ${ago(c.sh.now() - Y2.boot)}
  systemd: 255.4-1ubuntu8.4
`));
      return 0;
    }
    let t = "";
    for (const n of units) {
      const u = Y2.unit(n), s2 = Y2.st(n), f = Y2.file(n);
      if (!f) {
        c.err(`Unit ${n} could not be found.
`);
        code = 4;
        continue;
      }
      dirty(n);
      const e = Y2.enabled(n);
      const act2 = s2.active === "active" ? `${C.grn}active (${s2.sub})${C.r} since ${stamp(s2.since ?? Y2.boot)}; ${ago(c.sh.now() - (s2.since ?? Y2.boot))}` : s2.active === "failed" ? `${C.red}failed${C.r} (Result: ${s2.result}) since ${stamp(s2.since)}; ${ago(c.sh.now() - s2.since)}` : `inactive (dead)${s2.since ? ` since ${stamp(s2.since)}; ${ago(c.sh.now() - s2.since)}` : ""}`;
      if (t) t += "\n";
      t += `${dot(s2.active)} ${n} - ${Y2.desc(n)}
     Loaded: ${u.masked ? `masked (Reason: Unit ${n} is masked.)` : `loaded (${u.path}; ${e}${e === "static" ? "" : "; preset: enabled"})`}
`;
      if (u.drops.length) t += `    Drop-In: ${dirname(u.drops[0])}
             └─${u.drops.map(basename).join(", ")}
`;
      t += `     Active: ${act2}
`;
      if (n.endsWith(".timer")) {
        const nx = s2.active === "active" && Y2.nextTimer(n);
        t += `    Trigger: ${nx ? `${stamp(nx)}; ${ago(nx - c.sh.now()).replace(" ago", "")} left` : "n/a"}
   Triggers: ● ${Y2.val(u, "Timer", "Unit", n.replace(".timer", ".service"))}
`;
      }
      const tm = n.replace(".service", ".timer");
      if (n.endsWith(".service") && Y2.file(tm)) t += `TriggeredBy: ${dot(Y2.st(tm).active)} ${tm}
`;
      const doc = Y2.val(u, "Unit", "Documentation");
      if (doc) t += `       Docs: ${doc}
`;
      if (s2.cmd && !s2.pid && s2.exit != null) t += `    Process: ${s2.lastPid} ExecStart=${s2.cmd} (code=${s2.exname === "KILL" ? "killed, signal=KILL" : `exited, status=${s2.exit}/${s2.exit ? s2.exname : "SUCCESS"}`})
`;
      if (s2.pid) {
        const K2 = Y2.procs.kids(s2.pid).filter((p) => p.unit === n || p.user !== "root");
        const P2 = Y2.procs.get(s2.pid);
        const all = [P2, ...K2].filter(Boolean);
        const mem = all.reduce((a, p) => a + p.rss, 0) / 1024;
        t += `   Main PID: ${s2.pid} (${P2?.name ?? s2.name})
      Tasks: ${all.length} (limit: 4558)
     Memory: ${mem.toFixed(1)}M (peak: ${(mem * 1.1).toFixed(1)}M)
        CPU: ${P2?.time && P2.time !== "0:00" ? P2.time.replace(":", "min ") + "s" : "41ms"}
     CGroup: /system.slice/${n}
` + all.map((p, i) => `             ${i === all.length - 1 ? "└─" : "├─"}${p.pid} ${p.cmd}
`).join("");
      } else if (s2.lastPid && s2.exit != null) t += `   Main PID: ${s2.lastPid} (code=${s2.exname === "KILL" ? "killed, signal=KILL" : `exited, status=${s2.exit}/${s2.exit ? s2.exname : "SUCCESS"}`})
`;
      const J2 = canRead(c) ? Y2.journal.filter((x) => x.unit === n && !x.boot).slice(-(o.n ?? 10)) : [];
      if (J2.length) t += "\n" + J2.map((x) => short(x, Y2.host) + "\n").join("");
      if (s2.active !== "active") code = Math.max(code, 3);
      c.sh.note("unit-status", n);
    }
    await page2(c, tty(t));
    return code;
  }
  c.err(`Unknown command verb '${act}'${{ star: ", did you mean 'start'", stat: ", did you mean 'status'", enabled: ", did you mean 'enable'" }[act] ?? ""}.
`);
  return 1;
};
cmds.service = async (c) => {
  const [n, a] = c.args;
  if (n === "--status-all") {
    const Y2 = S(c);
    c.out(Y2.names().filter((x) => x.endsWith(".service")).map((x) => ` [ ${Y2.isActive(x) ? "+" : "-"} ]  ${x.replace(".service", "")}
`).join(""));
    return 0;
  }
  if (!a) throw new Usage("Usage: service < option > | --status-all | [ service_name [ command | --full-restart ] ]");
  return cmds.systemctl({ ...c, name: "systemctl", args: [a, n] });
};
cmds["systemd-analyze"] = (c) => {
  const Y2 = S(c);
  const [a, ...r] = c.args;
  if (!a || a === "time") {
    c.out("Startup finished in 2.104s (kernel) + 9.412s (userspace) = 11.516s\nmulti-user.target reached after 9.388s in userspace.\n");
    return 0;
  }
  if (a === "blame") {
    c.out("4.812s harbour-sync.service\n2.031s systemd-networkd-wait-online.service\n1.204s nginx.service\n 812ms ssh.service\n 640ms systemd-journald.service\n 377ms rsyslog.service\n  92ms cron.service\n");
    return 0;
  }
  if (a === "verify") {
    const f = r[0];
    const n = f?.includes("/") ? c.abs(f) : Y2.file(full(f ?? ""))?.path;
    const t = n && c.vfs.tryGet(n)?.data;
    if (t == null) {
      c.err(`Failed to prepare filename ${f}: No such file or directory
`);
      return 1;
    }
    let bad = 0;
    const sec = /^\[(Unit|Service|Install|Timer|Socket)\]$/;
    t.split("\n").forEach((l, i) => {
      l = l.trim();
      if (/^\[/.test(l) && !sec.test(l)) {
        bad++;
        c.err(`${n}:${i + 1}: Unknown section '${l.slice(1, -1)}'. Ignoring.
`);
      } else if (l && !/^[#;[]/.test(l) && !l.includes("=")) {
        bad++;
        c.err(`${n}:${i + 1}: Missing '=', ignoring line.
`);
      } else {
        const k = /^(\w+)=/.exec(l)?.[1];
        if (k && !KEYS.has(k)) {
          bad++;
          c.err(`${n}:${i + 1}: Unknown key name '${k}' in section, ignoring.
`);
        }
      }
    });
    const ex = /^ExecStart=[-@+!:]*(\S+)/m.exec(t)?.[1];
    if (n.endsWith(".service") && !ex) {
      bad++;
      c.err(`${basename(n)}: Service has no ExecStart=, ExecStop=, or SuccessAction=. Refusing.
`);
    } else if (ex && !c.vfs.exists(ex)) {
      bad++;
      c.err(`${basename(n)}: Command ${ex} is not executable: No such file or directory
`);
    }
    c.sh.note("unit-verified", basename(n));
    return +!!bad;
  }
  if (a === "calendar") {
    const e = r.filter((x) => !x.startsWith("-")).join(" ");
    const p = calendar(e);
    if (!p) {
      c.err(`Failed to parse calendar specification '${e}': Invalid argument
Invalid calendar expression.
`);
      return 1;
    }
    const k = +(/--iterations=(\d+)/.exec(c.args.join(" "))?.[1] ?? 1);
    const T4 = cronNext(p, c.sh.now(), k);
    c.out(`  Original form: ${e}
    Next elapse: ${stamp(T4[0])}
       From now: ${ago(T4[0] - c.sh.now()).replace(" ago", "")} left
${T4.slice(1).map((t, i) => `   Iteration #${i + 2}: ${stamp(t)}
`).join("")}`);
    c.sh.note("calendar", e);
    return 0;
  }
  c.err(`Unknown command verb ${a}.
`);
  return 1;
};
var KEYS = new Set("Description Documentation After Before Requires Wants BindsTo PartOf Conflicts ConditionPathExists StartLimitIntervalSec StartLimitBurst Type ExecStart ExecStartPre ExecStartPost ExecStop ExecReload Restart RestartSec User Group WorkingDirectory Environment EnvironmentFile RemainAfterExit PIDFile KillMode TimeoutStartSec TimeoutStopSec StandardOutput StandardError SyslogIdentifier NoNewPrivileges ProtectSystem ProtectHome PrivateTmp ReadWritePaths CapabilityBoundingSet AmbientCapabilities DynamicUser MemoryMax CPUQuota Nice LimitNOFILE RuntimeDirectory StateDirectory WantedBy RequiredBy Also Alias OnCalendar OnBootSec OnUnitActiveSec OnActiveSec OnUnitInactiveSec Persistent RandomizedDelaySec AccuracySec Unit ListenStream Accept".split(" "));
var canRead = (c) => root(c) || c.who.groups.some((g) => ["adm", "systemd-journal", "sudo"].includes(g));
var short = (e, host, f = "%b %d %H:%M:%S") => {
  const s2 = `${strftime(f, e.t)} ${host} ${e.id}${e.pid ? `[${e.pid}]` : ""}: ${e.msg}`;
  return e.pri <= 3 ? C.red + s2 + C.r : e.pri <= 5 && e.pri === 4 ? C.b + s2 + C.r : s2;
};
function when(s2, now) {
  s2 = s2.trim();
  let m;
  const D = 864e5, day = Math.floor(now / D) * D;
  if (s2 === "now") return now;
  if (s2 === "today") return day;
  if (s2 === "yesterday") return day - D;
  if ((m = /^-?(\d+)\s*(s|sec|second|m|min|minute|h|hour|d|day|w|week)s?(\s+ago)?$/.exec(s2)) && (m[3] || s2[0] === "-")) return now - m[1] * { s: 1e3, m: 6e4, h: 36e5, d: D, w: 7 * D }[m[2][0]];
  if ((m = /^(?:(\d{4}-\d\d-\d\d)|(yesterday|today))?[ T]?(?:(\d\d?):(\d\d)(?::(\d\d))?)?$/.exec(s2)) && s2) return (m[1] ? Date.parse(m[1] + "T00:00:00Z") : m[2] === "yesterday" ? day - D : day) + ((+m[3] || 0) * 3600 + (+m[4] || 0) * 60 + (+m[5] || 0)) * 1e3;
  return NaN;
}
cmds.journalctl = async (c) => {
  const Y2 = S(c);
  const a = c.args.map((x) => /^-b-?\d+$/.test(x) ? "--boot=" + x.slice(2) : x);
  const B = a.findIndex((x) => x === "-b" || x === "--boot");
  if (B >= 0) {
    if (/^-?\d+$/.test(a[B + 1] ?? "")) a.splice(B, 2, "--boot=" + a[B + 1]);
    else a[B] = "--boot=0";
  }
  const U2 = [];
  const rest = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] === "-u" || a[i] === "--unit") U2.push(a[++i] ?? "");
    else if (/^--unit=/.test(a[i])) U2.push(a[i].slice(7));
    else if (/^-u./.test(a[i])) U2.push(a[i].slice(2));
    else if (/^-[a-z]*u$/.test(a[i]) && a[i] !== "-u") {
      rest.push(a[i].slice(0, -1));
      U2.push(a[++i] ?? "");
    } else rest.push(a[i]);
  }
  const [o, r] = opts({ ...c, args: rest }, "n:frp:S:U:kxeo:t:g:ql", { "lines:": "n", follow: "f", reverse: "r", "priority:": "p", "since:": "S", "until:": "U", dmesg: "k", catalog: "x", "pager-end": "e", "output:": "o", "identifier:": "t", "grep:": "g", "no-pager": "P", "boot:": "b", "list-boots": "B", "disk-usage": "D", "vacuum-size:": "V", "vacuum-time:": "W", rotate: "R", utc: "z", quiet: "q", "no-hostname": "H", verify: "y" });
  if (o.D) {
    c.out(`Archived and active journals take up ${Y2.jsize ?? "312.0M"} in the file system.
`);
    c.sh.note("journal-usage");
    return 0;
  }
  if (o.V || o.W || o.R) {
    if (!root(c)) {
      c.err("Failed to vacuum: you need to be root.\n");
      return 1;
    }
    if (o.V || o.W) {
      const was = Y2.jsize ?? "312.0M";
      Y2.jsize = o.V ? o.V.replace(/(\d+)([MG]).*/, (_, n2, u) => u === "G" ? was : `${Math.min(parseFloat(was), +n2).toFixed(1)}M`) : "48.0M";
      for (let i = 0; i < 3; i++) c.err(`Deleted archived journal /var/log/journal/7c1f0e/system@0006${i}.journal (${was === Y2.jsize ? "0B" : "64.0M"}).
`);
      c.err(`Vacuuming done, freed ${was === Y2.jsize ? "0B" : `${(parseFloat(was) - parseFloat(Y2.jsize)).toFixed(1)}M`} of archived journals from /var/log/journal/7c1f0e.
`);
      c.sh.note("journal-vacuum");
    }
    return 0;
  }
  if (o.B) {
    const bs = [...new Set(Y2.journal.map((e) => e.boot))].sort((x, y) => x - y);
    c.out("IDX BOOT ID                          FIRST ENTRY                 LAST ENTRY\n" + bs.map((b) => {
      const E2 = Y2.journal.filter((e) => e.boot === b);
      return `${pad(b, 3)} ${(b ? "4be1" : "9c07") + "d2a86f3e4b0c9a51e7d8c2b6f0a3"} ${stamp(b ? E2[0].t : Y2.boot)} ${stamp(E2.at(-1).t)}
`;
    }).join(""));
    c.sh.note("list-boots");
    return 0;
  }
  if (!canRead(c)) {
    c.err("Hint: You are currently not seeing messages from other users and the system.\n      Users in groups 'adm', 'systemd-journal' can see all messages.\n      Pass -q to turn off this notice.\nNo journal files were opened due to insufficient permissions.\n");
    return 1;
  }
  const now = c.sh.now();
  let lo = 0, hi = Infinity;
  for (const [k, set] of [["S", (v) => lo = v], ["U", (v) => hi = v]]) if (o[k]) {
    const v = when(o[k], now);
    if (Number.isNaN(v)) {
      c.err(`Failed to parse timestamp: ${o[k]}
`);
      return 1;
    }
    set(v);
  }
  let pr = [0, 7];
  if (o.p) {
    const q = (x2) => {
      const i = /^\d$/.test(x2) ? +x2 : PRI.indexOf({ error: "err", warn: "warning", critical: "crit", emergency: "emerg" }[x2] ?? x2);
      if (i < 0 || i > 7) throw new Usage(`Unknown log level ${x2}`);
      return i;
    };
    const [x, y] = o.p.split("..");
    pr = y ? [Math.min(q(x), q(y)), Math.max(q(x), q(y))] : [0, q(x)];
  }
  let gre = null;
  if (o.g) try {
    gre = new RegExp(o.g, /[A-Z]/.test(o.g) ? "" : "i");
  } catch {
    c.err("Bad pattern\n");
    return 1;
  }
  for (const x of U2) if (!Y2.file(full(x)) && !Y2.journal.some((e) => e.unit === full(x))) {
  }
  const units = U2.map(full);
  const pid2 = r.map((x) => /^_PID=(\d+)$/.exec(x)?.[1]).find(Boolean);
  const fit = (e) => (o.b === void 0 && !o.k ? true : e.boot === +(o.b ?? 0)) && e.t >= lo && e.t <= hi && e.pri >= pr[0] && e.pri <= pr[1] && (!units.length || units.includes(e.unit)) && (!o.k || e.id === "kernel") && (!o.t || e.id === o.t) && (!gre || gre.test(e.msg)) && (!pid2 || +pid2 === e.pid);
  const F3 = { short: "%b %d %H:%M:%S", "short-iso": "%FT%T+00:00", "short-full": "%a %F %T UTC", "short-precise": "%b %d %H:%M:%S.000000" };
  const out = o.o ?? "short";
  if (!F3[out] && !["cat", "json", "json-pretty", "verbose", "short-unix"].includes(out)) {
    c.err(`Unknown output format '${out}'.
`);
    return 1;
  }
  const fmt = (e) => out === "cat" ? e.msg : out.startsWith("json") ? JSON.stringify({ __REALTIME_TIMESTAMP: String(e.t * 1e3), PRIORITY: String(e.pri), _HOSTNAME: Y2.host, SYSLOG_IDENTIFIER: e.id, _PID: String(e.pid ?? ""), _SYSTEMD_UNIT: e.unit ?? "", MESSAGE: e.msg }, null, out === "json" ? 0 : 1) : short(e, Y2.host, F3[out] ?? "%b %d %H:%M:%S");
  const col = (s2) => c.tty ? s2 : s2.replace(/\x1b\[[\d;]*m/g, "");
  let E = Y2.journal.filter(fit);
  const n = o.n === "all" ? Infinity : o.n !== void 0 ? parseInt(o.n) : o.f ? 10 : o.e ? 1e3 : Infinity;
  if (E.length > n) E = E.slice(-n);
  if (o.r) E.reverse();
  c.sh.note("journal", c.args.join(" "));
  for (const u of units) c.sh.note("journal-unit", u);
  if (o.p) c.sh.note("journal-pri", pr[1]);
  if (!E.length && !o.f) {
    c.out("-- No entries --\n");
    return 0;
  }
  const text = E.map((e, i) => (o.b === void 0 && i && E[i - 1].boot !== e.boot ? "-- Boot 9c07d2a86f3e4b0c9a51e7d8c2b6f0a3 --\n" : "") + col(fmt(e)) + "\n" + (o.x && /Failed to start|Failed with result/.test(e.msg) ? `░░ Subject: ${/Failed to start/.test(e.msg) ? "A start job for unit " + e.unit + " has failed" : "Unit failed"}
░░ Defined-By: systemd
░░ The unit ${e.unit} has entered the 'failed' state with result 'exit-code'.
` : "")).join("");
  if (o.f) {
    c.out(text);
    c.sh.note("journal-follow");
    const old = Y2.onlog;
    Y2.onlog = (e) => {
      old?.(e);
      if (fit(e)) c.out(col(fmt(e)) + "\n");
    };
    try {
      for (; ; ) await c.wait(500);
    } finally {
      Y2.onlog = old;
    }
  }
  if (c.tty && !o.P && c.term?.pager && E.length > 40) await c.term.pager(text, c, { end: !!o.e });
  else c.out(text);
  return 0;
};
cmds.logger = (c) => {
  const [o, r] = opts(c, "t:p:isf:", { "tag:": "t", "priority:": "p" });
  const Y2 = c.vfs.sys;
  const m = r.join(" ") || (c.stdin ?? "").trim();
  const [f, p] = (o.p ?? "user.notice").includes(".") ? (o.p ?? "user.notice").split(".") : ["user", o.p];
  const pr = PRI.indexOf({ error: "err", warn: "warning" }[p] ?? p);
  if (pr < 0) {
    c.err(`logger: unknown priority name: ${p}
`);
    return 1;
  }
  for (const l of m.split("\n")) Y2.log(o.t ?? c.who.name, l, { pri: pr, fac: f, pid: o.i ? Y2.procs.next++ : null, unit: "session-412.scope" });
  c.sh.note("logged", o.t ?? c.who.name);
};
cmds.dmesg = async (c) => {
  const [o] = opts(c, "THwl:f:x", { ctime: "T", human: "H", follow: "w", "level:": "l" });
  if (!root(c)) {
    c.err("dmesg: read kernel buffer failed: Operation not permitted\n");
    return 1;
  }
  const Y2 = S(c);
  const L2 = o.l?.split(",").map((x) => PRI.indexOf({ warn: "warning" }[x] ?? x));
  const t = Y2.journal.filter((e) => e.id === "kernel" && !e.boot && (!L2 || L2.includes(e.pri))).map((e) => `[${o.T ? strftime("%a %b %e %H:%M:%S %Y", e.t) : pad(((e.t - Y2.boot) / 1e3).toFixed(6), 12)}] ${e.msg}
`).join("");
  c.sh.note("dmesg");
  await page2(c, t);
};
function rotateConf(text) {
  const B = [];
  const g = {};
  let cur = null, post = null;
  for (const raw of text.split("\n")) {
    const l = raw.replace(/#.*/, "").trim();
    if (!l) continue;
    if (post) {
      if (l === "endscript") post = null;
      else cur.post.push(l);
      continue;
    }
    if (/\{$/.test(l)) {
      cur = { globs: l.slice(0, -1).trim().split(/\s+/), post: [], ...g };
      B.push(cur);
      continue;
    }
    if (l === "}") {
      cur = null;
      continue;
    }
    const [k, ...v] = l.split(/\s+/);
    if (k === "postrotate" || k === "prerotate") {
      post = cur ?? {};
      continue;
    }
    (cur ?? g)[k] = v.length ? v.join(" ") : true;
  }
  return B;
}
cmds.logrotate = async (c) => {
  const [o, r] = opts(c, "dfvs:", { debug: "d", force: "f", verbose: "v", "state:": "s" });
  if (!r[0]) throw new Usage("logrotate 3.21.0 - Copyright (C) 1995-2001 Red Hat, Inc.\nUsage: logrotate [-dfv?] [-d|--debug] [-f|--force] [-v|--verbose] <configfile>");
  if (!root(c) && !o.d) {
    c.err("error: error creating output file /var/lib/logrotate/status.tmp: Permission denied\n");
    return 1;
  }
  const p0 = c.abs(r[0]);
  const files = c.vfs.tryGet(p0)?.t === "d" ? [...c.vfs.get(p0).c.keys()].map((k) => p0 + "/" + k) : p0 === "/etc/logrotate.conf" ? [...c.vfs.get("/etc/logrotate.d").c.keys()].map((k) => "/etc/logrotate.d/" + k) : [p0];
  const say = (s2) => {
    if (o.d || o.v) c.err(s2 + "\n");
  };
  if (o.d) say("WARNING: logrotate in debug mode does nothing except printing debug messages!  Consider using verbose mode (-v) instead if this is not what you want.\n");
  let code = 0;
  for (const f of files) {
    say("reading config file " + f);
    const B = rotateConf(c.vfs.read(f, c.who));
    for (const b of B) {
      const keep = b.rotate === void 0 ? 0 : +b.rotate;
      const M = b.globs.flatMap((g) => {
        const d = dirname(g), re = new RegExp("^" + basename(g).replace(/\./g, "\\.").replace(/\*/g, ".*") + "$");
        return [...c.vfs.tryGet(d)?.c?.keys() ?? []].filter((k) => re.test(k)).map((k) => d + "/" + k);
      });
      say(`
rotating pattern: ${b.globs.join(" ")}  ${o.f ? "forced from command line " : b.size ? b.size + " bytes " : Object.keys(b).find((k) => /ly$/.test(k)) ?? "weekly"} (${keep} rotations)`);
      if (!M.length && !b.missingok) {
        c.err(`error: stat of ${b.globs[0]} failed: No such file or directory
`);
        code = 1;
      }
      for (const p of M) {
        const n = c.vfs.get(p);
        say(`considering log ${p}`);
        const sz = c.vfs.size(n);
        if (b.notifempty && !sz) {
          say("  log does not need rotating (log is empty)");
          continue;
        }
        if (!o.f) {
          const lim = b.size && parseFloat(b.size) * { k: 1024, M: 1048576, G: 1073741824 }[/[kMG]/.exec(b.size)?.[0] ?? ""] || null;
          if (lim ? sz < lim : !o.d && c.vfs.exists(p + ".1") && c.sh.now() - c.vfs.get(p + ".1").m < 864e5) {
            say(`  log does not need rotating (${lim ? "log size is below the 'size' threshold" : "log has been rotated at " + strftime("%F %H:%M", c.sh.now()) + ", less than a day ago"})`);
            continue;
          }
        }
        say("  log needs rotating");
        say(`rotating log ${p}, log->rotateCount is ${keep}`);
        if (o.d) continue;
        const V = c.vfs, d = V.get(dirname(p)).c, bn = basename(p);
        const nm = (i) => [`${bn}.${i}.gz`, `${bn}.${i}`].find((k) => d.has(k));
        for (let i = 60; i >= 1; i--) {
          const k = nm(i);
          if (!k) continue;
          const x = d.get(k);
          d.delete(k);
          if (i + 1 <= keep) d.set(k.replace(`.${i}`, `.${i + 1}`), x);
        }
        if (keep) {
          if (b.compress && !b.delaycompress) {
            d.set(`${bn}.1`, V.node("f", { data: n.data, bin: n.bin, u: n.u, g: n.g, mode: n.mode }));
            await cmds.gzip({ ...c, name: "gzip", args: [`${p}.1`], who: { name: "root", groups: ["root"] }, out() {
            }, err() {
            } });
          } else {
            const x = V.node("f", { data: n.data, bin: n.bin, u: n.u, g: n.g, mode: n.mode, m: n.m });
            if (n.fake) x.fake = n.fake;
            d.set(`${bn}.1`, x);
          }
          if (b.compress && b.delaycompress && d.has(`${bn}.2`)) await cmds.gzip({ ...c, name: "gzip", args: [`${p}.2`], out() {
          }, err() {
          } });
        }
        n.data = "";
        delete n.fake;
        n.m = c.sh.now();
        if (typeof b.create === "string") {
          const [mo, u, g] = b.create.split(" ");
          n.mode = parseInt(mo, 8);
          n.u = u ?? n.u;
          n.g = g ?? n.g;
        }
        V.changed("write", p);
        c.sh.note("rotated", p);
      }
      if (b.post.length && M.length && !o.d) {
        say("running postrotate script");
        await c.vfs.sys.runAs("root", b.post.join("\n"));
      }
    }
  }
  return code;
};
var TAB = (u) => "/var/spool/cron/crontabs/" + u;
var HEAD = "# Edit this file to introduce tasks to be run by cron.\n#\n# Each line: minute hour day-of-month month day-of-week command\n# For example, a backup of your home every week at 5 a.m.:\n# 0 5 * * 1 tar -zcf /var/backups/home.tgz /home/\n#\n# m h  dom mon dow   command\n";
cmds.crontab = async (c) => {
  const [o, r] = opts(c, "leru:i");
  const u = o.u ?? c.who.name;
  if (o.u && !root(c) && o.u !== c.who.name) {
    c.err("must be privileged to use -u\n");
    return 1;
  }
  if (!c.sh.users[u] || u === "_groups") {
    c.err(`crontab:  user '${u}' unknown
`);
    return 1;
  }
  const p = TAB(u), n = c.vfs.tryGet(p);
  const save = (t2) => {
    c.vfs.put(p, { data: t2.endsWith("\n") ? t2 : t2 + "\n", owner: u, group: "crontab", mode: 384, mtime: c.sh.now() });
    c.vfs.sys?.log("crontab", `(${c.who.name}) REPLACE (${u})`, { pid: c.sh.procs.next++, unit: "cron.service" });
    c.sh.note("crontab", u);
  };
  if (o.l) {
    if (!n) {
      c.err(`no crontab for ${u}
`);
      return 1;
    }
    c.out(n.data);
    c.sh.note("crontab-list", u);
    return 0;
  }
  if (o.r) {
    if (!n) {
      c.err(`no crontab for ${u}
`);
      return 1;
    }
    if (o.i && !/^y/i.test(await c.term.ask(`crontab: really delete ${u}'s crontab? (y/n) `))) return 0;
    c.vfs.remove(p, null);
    c.sh.note("crontab-removed", u);
    return 0;
  }
  const bad = (t2, f) => {
    const E = cronTab(t2).errors;
    for (const [l, m] of E) c.err(`"${f}":${l}: ${m}
`);
    if (E.length) c.err("errors in crontab file, can't install.\n");
    return E.length > 0;
  };
  if (o.e) {
    if (!n) c.err(`no crontab for ${u} - using an empty one
`);
    const f = "/tmp/crontab." + Math.random().toString(36).slice(2, 8);
    const start = n?.data ?? HEAD;
    c.vfs.put(f, { data: start, owner: c.who.name, mode: 384 });
    try {
      for (; ; ) {
        const ed = c.sh.get("EDITOR") || "nano";
        await (/vi/.test(ed) ? c.term.vim : c.term.nano).call(c.term, f, f, c);
        const t2 = c.vfs.tryGet(f)?.data ?? start;
        if (t2 === start) {
          c.err("No modification made\n");
          return 0;
        }
        if (!bad(t2, f)) {
          c.err("crontab: installing new crontab\n");
          save(t2);
          return 0;
        }
        c.sh.note("crontab-error");
        if (!/^y/i.test(await c.term.ask("Do you want to retry the same edit? (y/n) "))) return 1;
      }
    } finally {
      c.vfs.tryGet(f) && c.vfs.remove(f, null);
    }
  }
  if (!r[0]) {
    if (c.stdin === void 0 || c.stdin === null || c.tty && !c.stdin) throw new Usage("crontab: usage error: file name or - (for stdin) must be specified\nusage:	crontab [-u user] file\n	crontab [ -u user ] [ -i ] { -e | -l | -r }");
  }
  const t = !r[0] || r[0] === "-" ? c.stdin ?? "" : c.vfs.read(c.abs(r[0]), c.who);
  if (bad(t, r[0] ?? "-")) return 1;
  save(t);
};
cmds["run-parts"] = async (c) => {
  const [o, r] = opts(c, "v", { report: "r", test: "t", list: "l", verbose: "v" });
  const d = c.abs(r[0] ?? "");
  if (c.vfs.tryGet(d)?.t !== "d") {
    c.err(`run-parts: failed to open directory ${r[0]}: No such file or directory
`);
    return 1;
  }
  let code = 0;
  for (const [k, n] of c.vfs.list(d, c.who)) {
    if (!/^[\w-]+$/.test(k) || n.t !== "f") continue;
    if (o.l || o.t) {
      if (o.l || c.vfs.can(n, "x", c.who)) c.out(`${r[0].replace(/\/$/, "")}/${k}
`);
      continue;
    }
    if (!c.vfs.can(n, "x", c.who)) continue;
    if (n.bin) continue;
    code = await c.sh.invoke([d + "/" + k], c.io) || code;
  }
  return code;
};
cmds.at = async (c) => {
  const [o, r] = opts(c, "lcd:f:mq:");
  const Y2 = S(c);
  if (o.l) return cmds.atq(c);
  if (o.d) return cmds.atrm({ ...c, args: [o.d, ...r] });
  const s2 = r.join(" ").toLowerCase();
  const now = c.sh.now(), D = 864e5, day = Math.floor(now / D) * D;
  let t = NaN, m;
  const rel = /\+\s*(\d+)\s*(minute|min|hour|day|week)s?$/.exec(s2);
  const base = rel ? s2.slice(0, rel.index).trim() : s2;
  if (!base || base === "now") t = rel ? now : base ? now : NaN;
  else if ((m = /^(\d{1,2})(?::?(\d\d))?\s*(am|pm)?(?:\s+(today|tomorrow))?$/.exec(base)) || (m = /^(noon|midnight|teatime)(?:\s+(today|tomorrow))?$/.exec(base))) {
    let h2 = { noon: 12, midnight: 0, teatime: 16 }[m[1]] ?? +m[1] % (m[3] ? 12 : 24);
    if (m[3] === "pm") h2 += 12;
    const w2 = m[4] ?? (isNaN(+m[1]) ? m[2] : null);
    t = day + (h2 * 60 + (isNaN(+m[1]) ? 0 : +(m[2] ?? 0))) * 6e4;
    if (w2 === "tomorrow") t += D;
    else if (t <= now) t += D;
  }
  if (rel) t += rel[1] * { minute: 6e4, min: 6e4, hour: 36e5, day: D, week: 7 * D }[rel[2]];
  if (Number.isNaN(t)) {
    c.err("syntax error. Last token seen: " + (r.at(-1) ?? "") + "\nGarbled time\n");
    return 1;
  }
  let body = o.f ? c.vfs.read(c.abs(o.f), c.who) : c.stdin;
  if (c.tty && !body && !o.f) {
    c.err("warning: commands will be executed using /bin/sh\n");
    const L2 = [];
    for (; ; ) {
      let l;
      try {
        l = await c.term.ask("at> ");
      } catch (e) {
        if (e instanceof Interrupt) return 1;
        break;
      }
      if (l == null || l === "" || l === "" && L2.length || l === "<EOT>") break;
      if (l) L2.push(l);
    }
    body = L2.join("\n");
    c.out("at> <EOT>\n");
  }
  if (!body?.trim()) {
    c.err("at: refusing to create job without a command\n");
    return 1;
  }
  const id = Y2.atid = (Y2.atid ?? 6) + 1;
  t = Math.floor(t / 6e4) * 6e4;
  Y2.at.push({ id, t, cmd: body.trim(), user: c.who.name, cwd: c.sh.cwd });
  c.err(`job ${id} at ${strftime("%a %b %e %H:%M:00 %Y", t)}
`);
  c.sh.note("at-job", id);
};
cmds.atq = (c) => {
  for (const j of S(c).at.filter((x) => root(c) || x.user === c.who.name)) c.out(`${j.id}	${strftime("%a %b %e %H:%M:00 %Y", j.t)} a ${j.user}
`);
  c.sh.note("atq");
};
cmds.atrm = (c) => {
  const Y2 = S(c);
  let code = 0;
  for (const a of c.args) {
    const j = Y2.at.find((x) => x.id === +a);
    if (!j) {
      c.err(`Cannot find jobid ${a}
`);
      code = 1;
    } else Y2.at = Y2.at.filter((x) => x !== j);
  }
  c.sh.note("sys");
  return code;
};
var setLine = (vfs, p, key, line2) => {
  const n = vfs.tryGet(p);
  if (!n) return;
  const L2 = n.data.split("\n").filter(Boolean);
  const i = L2.findIndex((l) => l.startsWith(key + ":"));
  if (line2 == null) {
    if (i >= 0) L2.splice(i, 1);
  } else if (i >= 0) L2[i] = line2;
  else L2.push(line2);
  n.data = L2.join("\n") + "\n";
  n.m = vfs.now();
};
var days = (t) => Math.floor(t / 864e5);
function saveUser(c, name) {
  const V = c.vfs, was = V.tryGet("/etc/shadow")?.data;
  saveUser0(c, name);
  if (was !== V.tryGet("/etc/shadow")?.data) {
    V.by = c.name;
    V.changed("write", "/etc/shadow");
    V.by = null;
  }
}
function saveUser0(c, name) {
  const V = c.vfs, u = c.sh.users[name];
  if (!u) {
    setLine(V, "/etc/passwd", name, null);
    setLine(V, "/etc/shadow", name, null);
    return;
  }
  setLine(V, "/etc/passwd", name, `${name}:x:${u.uid}:${u.gid}:${u.gecos ?? ""}:${u.home}:${u.shell ?? "/bin/bash"}`);
  const old = V.tryGet("/etc/shadow")?.data.split("\n").find((l) => l.startsWith(name + ":"))?.split(":");
  let h2 = u.password ? "$y$j9T$" + btoa(name + u.password.length + "salt").slice(0, 12) + "$" + btoa(name + "|simulated|" + u.password.length * 7).replace(/=/g, "") : old?.[1]?.replace(/^!+/, "") || "!";
  if (u.locked) h2 = "!" + h2.replace(/^!/, "");
  setLine(V, "/etc/shadow", name, [name, h2, u.last ?? days(c.sh.now()), u.min ?? 0, u.max ?? 99999, u.warn ?? 7, u.inactive ?? "", u.expire ?? "", ""].join(":"));
}
function saveGroup(c, g) {
  const U2 = c.sh.users;
  const id = U2._groups[g];
  if (id === void 0) return setLine(c.vfs, "/etc/group", g, null);
  setLine(c.vfs, "/etc/group", g, `${g}:x:${id}:${Object.keys(U2).filter((k) => k !== "_groups" && U2[k].groups.includes(g) && U2[k].group !== g).join(",")}`);
}
var only = (c, what) => {
  if (root(c)) return false;
  c.err(`${c.name}: Permission denied.
${c.name}: cannot lock ${what}; try again later.
`);
  return true;
};
var freeId = (U2, sys2) => {
  const S22 = /* @__PURE__ */ new Set([...Object.entries(U2).filter(([k]) => k !== "_groups").map(([, u]) => u.uid), ...Object.values(U2._groups)]);
  if (sys2) {
    let i2 = 999;
    while (S22.has(i2)) i2--;
    return i2;
  }
  let i = 1005;
  while (S22.has(i)) i++;
  return i;
};
var addUser = (c, name, o) => {
  const U2 = c.sh.users;
  const uid = o.uid ?? freeId(U2, o.sys);
  let group = name;
  if (o.gid) group = U2._groups[o.gid] !== void 0 ? o.gid : Object.keys(U2._groups).find((k) => U2._groups[k] === +o.gid);
  else U2._groups[name] = uid;
  const home = o.home ?? "/home/" + name;
  U2[name] = { uid, gid: U2._groups[group], group, groups: [group, ...o.groups ?? []], home, password: null, locked: true, gecos: o.gecos ?? "", shell: o.shell ?? "/bin/sh", last: days(c.sh.now()), expire: o.expire };
  saveGroup(c, group);
  for (const g of o.groups ?? []) saveGroup(c, g);
  saveUser(c, name);
  if (o.make) {
    c.vfs.put(home, { type: "d", owner: name, group, mode: 488, mtime: c.sh.now() });
    for (const f of [".bashrc", ".profile", ".bash_logout"]) {
      const s2 = c.vfs.tryGet("/etc/skel/" + f) ?? c.vfs.tryGet("/home/learner/" + f);
      if (s2) c.vfs.put(home + "/" + f, { data: s2.data, owner: name, group, mtime: c.sh.now() });
    }
  }
  c.vfs.sys?.log("useradd", `new user: name=${name}, UID=${uid}, GID=${U2._groups[group]}, home=${home}, shell=${o.shell ?? "/bin/sh"}, from=/dev/pts/0`, { pid: c.sh.procs.next++, fac: "authpriv" });
  c.sh.note("user-added", name);
};
var ISO = (s2) => s2 === "" || s2 === "-1" ? "" : /^\d+$/.test(s2) ? +s2 : days(Date.parse(s2 + "T00:00:00Z"));
cmds.useradd = (c) => {
  const [o, r] = opts(c, "mMs:G:g:c:d:u:re:UND", { "create-home": "m", "shell:": "s", "groups:": "G", "gid:": "g", "comment:": "c", "home-dir:": "d", "uid:": "u", system: "r", "expiredate:": "e" }, { code: 2 });
  if (o.D) {
    c.out("GROUP=100\nHOME=/home\nINACTIVE=-1\nEXPIRE=\nSHELL=/bin/sh\nSKEL=/etc/skel\nCREATE_MAIL_SPOOL=no\n");
    return 0;
  }
  if (!r[0]) throw new Usage("Usage: useradd [options] LOGIN\n       useradd -D\n\nOptions:\n  -c, --comment COMMENT         full name or note\n  -d, --home-dir HOME_DIR       home directory\n  -e, --expiredate YYYY-MM-DD   the account stops working on this day\n  -G, --groups GROUPS           extra groups\n  -m, --create-home             create the home directory\n  -r, --system                  create a system account\n  -s, --shell SHELL             login shell\n  -u, --uid UID                 user ID", 2);
  if (only(c, "/etc/passwd")) return 1;
  const U2 = c.sh.users, n = r[0];
  if (U2[n]) {
    c.err(`useradd: user '${n}' already exists
`);
    return 9;
  }
  if (!/^[a-z_][a-z0-9_-]*$/.test(n)) {
    c.err(`useradd: invalid user name '${n}': use --badname to ignore
`);
    return 3;
  }
  const G2 = o.G?.split(",") ?? [];
  for (const g of G2) if (U2._groups[g] === void 0) {
    c.err(`useradd: group '${g}' does not exist
`);
    return 6;
  }
  if (o.s && !c.vfs.exists(o.s)) c.err(`useradd: Warning: missing or non-executable shell '${o.s}'
`);
  if (o.u && Object.values(U2).some((x) => x.uid === +o.u)) {
    c.err(`useradd: UID ${o.u} is not unique
`);
    return 4;
  }
  addUser(c, n, { uid: o.u && +o.u, sys: o.r, gid: o.g, home: o.d, groups: G2, gecos: o.c, shell: o.s, make: o.m, expire: o.e && ISO(o.e) });
};
cmds.adduser = async (c) => {
  const [o, r] = opts(c, "q", { system: "S", group: "g", "disabled-password": "D", "gecos:": "G", "shell:": "s", "home:": "h", "ingroup:": "i", "no-create-home": "n" });
  if (!root(c)) {
    c.err("fatal: Only root may add a user or group to the system.\n");
    return 1;
  }
  const U2 = c.sh.users;
  const [n, g] = r;
  if (g) {
    if (U2._groups[g] === void 0) {
      c.err(`fatal: The group \`${g}' does not exist.
`);
      return 1;
    }
    if (!U2[n]) {
      c.err(`fatal: The user \`${n}' does not exist.
`);
      return 1;
    }
    c.out(`info: Adding user \`${n}' to group \`${g}' ...
`);
    if (!U2[n].groups.includes(g)) U2[n].groups.push(g);
    saveGroup(c, g);
    c.sh.note("member", n);
    return 0;
  }
  if (!n) throw new Usage("Usage: adduser [--shell SHELL] [--gecos GECOS] [--system] USER\n       adduser USER GROUP");
  if (U2[n]) {
    c.err(`fatal: The user \`${n}' already exists.
`);
    return 1;
  }
  if (!/^[a-z][-a-z0-9_]*$/.test(n)) {
    c.err("fatal: Please enter a username matching the regular expression configured via the NAME_REGEX configuration variable.\n");
    return 1;
  }
  addUser(c, n, { sys: o.S, shell: o.s ?? (o.S ? "/usr/sbin/nologin" : "/bin/bash"), home: o.h ?? (o.S ? "/nonexistent" : void 0), make: !o.S && !o.n, gecos: o.G });
  const u = U2[n];
  c.out(`info: Adding user \`${n}' ...
info: Adding new group \`${n}' (${u.gid}) ...
info: Adding new user \`${n}' (${u.uid}) with group \`${n} (${u.gid})' ...
${o.S ? "" : `info: Creating home directory \`${u.home}' ...
info: Copying files from \`/etc/skel' ...
`}`);
  if (o.S || o.D) return 0;
  await setPass(c, n);
  if (o.G === void 0) {
    c.out(`Changing the user information for ${n}
Enter the new value, or press ENTER for the default
`);
    u.gecos = await c.term.ask("	Full Name []: ");
    for (const q of ["Room Number", "Work Phone", "Home Phone", "Other"]) await c.term.ask(`	${q} []: `);
    await c.term.ask("Is the information correct? [Y/n] ");
    saveUser(c, n);
  }
  c.sh.note("user-added", n);
};
async function setPass(c, n) {
  for (let i = 0; i < 3; i++) {
    const a = await c.term.ask("New password: ", { secret: true });
    if (a.length < 8) {
      c.err("BAD PASSWORD: The password is shorter than 8 characters\n");
      if (!root(c)) continue;
    }
    const b = await c.term.ask("Retype new password: ", { secret: true });
    if (a !== b) {
      c.err("Sorry, passwords do not match.\n");
      continue;
    }
    const u = c.sh.users[n];
    u.password = a;
    u.locked = false;
    u.last = days(c.sh.now());
    saveUser(c, n);
    c.vfs.sys?.log("passwd", `pam_unix(passwd:chauthtok): password changed for ${n}`, { pid: c.sh.procs.next++, fac: "authpriv" });
    c.out("passwd: password updated successfully\n");
    c.sh.note("passwd-set", n);
    return true;
  }
  c.err("passwd: Have exhausted maximum number of retries for service\npasswd: password unchanged\n");
  return false;
}
cmds.passwd = async (c) => {
  const [o, r] = opts(c, "luSden:x:", { lock: "l", unlock: "u", status: "S", delete: "d", expire: "e" });
  const n = r[0] ?? c.who.name, U2 = c.sh.users;
  if (!U2[n] || n === "_groups") {
    c.err(`passwd: user '${n}' does not exist
`);
    return 1;
  }
  if (n !== c.who.name && !root(c)) {
    c.err(`passwd: You may not view or modify password information for ${n}.
`);
    return 1;
  }
  const u = U2[n];
  if (o.S) {
    c.out(`${n} ${u.locked ? "L" : u.password || /^\$/.test(c.vfs.tryGet("/etc/shadow")?.data.split("\n").find((l) => l.startsWith(n + ":"))?.split(":")[1] ?? "") ? "P" : "L"} ${strftime("%F", (u.last ?? 20380) * 864e5)} ${u.min ?? 0} ${u.max ?? 99999} ${u.warn ?? 7} ${u.inactive ?? -1}
`);
    c.sh.note("passwd-status", n);
    return 0;
  }
  if (o.l || o.u || o.d || o.e) {
    if (!root(c)) {
      c.err("passwd: Permission denied.\n");
      return 1;
    }
    if (o.l) u.locked = true;
    if (o.u) {
      u.locked = false;
    }
    if (o.e) u.last = 0;
    if (o.d) {
      u.password = null;
      u.locked = false;
    }
    saveUser(c, n);
    c.out("passwd: password changed.\n");
    c.sh.note(o.l ? "user-locked" : "sys", n);
    return 0;
  }
  if (!root(c)) {
    c.out(`Changing password for ${n}.
`);
    if (await c.term.ask("Current password: ", { secret: true }) !== u.password) {
      c.err("passwd: Authentication token manipulation error\npasswd: password unchanged\n");
      return 10;
    }
  }
  return await setPass(c, n) ? 0 : 10;
};
cmds.chpasswd = (c) => {
  if (only(c, "/etc/passwd")) return 1;
  for (const l of (c.stdin ?? "").trim().split("\n")) {
    const [n, ...p] = l.split(":");
    if (!c.sh.users[n]) {
      c.err(`chpasswd: (line 1, user ${n}) password not changed
`);
      return 1;
    }
    Object.assign(c.sh.users[n], { password: p.join(":"), locked: false });
    saveUser(c, n);
  }
  c.sh.note("passwd-set");
};
cmds.usermod = (c) => {
  const [o, r] = opts(c, "aG:g:s:LUl:d:me:c:u:r", { append: "a", "groups:": "G", "gid:": "g", "shell:": "s", lock: "L", unlock: "U", "login:": "l", "home:": "d", "move-home": "m", "expiredate:": "e", "comment:": "c" }, { code: 2 });
  if (!r[0] || !Object.keys(o).length) throw new Usage("Usage: usermod [options] LOGIN\n\nOptions:\n  -a, --append       add to the groups in -G, and keep the others\n  -G, --groups       extra groups. Without -a this REPLACES the list\n  -L, --lock         lock the password\n  -U, --unlock       unlock the password\n  -s, --shell        login shell\n  -e, --expiredate   the account stops working on this day", 2);
  if (only(c, "/etc/passwd")) return 1;
  const U2 = c.sh.users;
  let n = r[0];
  const u = U2[n];
  if (!u || n === "_groups") {
    c.err(`usermod: user '${n}' does not exist
`);
    return 6;
  }
  if (o.G !== void 0) {
    const G2 = o.G.split(",").filter(Boolean);
    for (const g of G2) if (U2._groups[g] === void 0) {
      c.err(`usermod: group '${g}' does not exist
`);
      return 6;
    }
    const old = u.groups;
    u.groups = o.a ? [.../* @__PURE__ */ new Set([...old, ...G2])] : [u.group, ...G2.filter((g) => g !== u.group)];
    for (const g of /* @__PURE__ */ new Set([...old, ...u.groups])) saveGroup(c, g);
    c.sh.note("member", n);
    if (!o.a) c.sh.note("groups-replaced", n);
  }
  if (o.g) {
    u.group = o.g;
    u.gid = U2._groups[o.g];
    u.groups = [.../* @__PURE__ */ new Set([o.g, ...u.groups])];
  }
  if (o.s) u.shell = o.s;
  if (o.L) u.locked = true;
  if (o.U) u.locked = false;
  if (o.c !== void 0) u.gecos = o.c;
  if (o.e !== void 0) u.expire = ISO(o.e);
  if (o.d) {
    if (o.m && c.vfs.exists(u.home)) c.vfs.move(u.home, o.d, null);
    u.home = o.d;
  }
  if (o.l) {
    U2[o.l] = u;
    delete U2[n];
    saveUser(c, n);
    n = o.l;
  }
  saveUser(c, n);
  c.sh.note("user-changed", n);
};
cmds.userdel = (c) => {
  const [o, r] = opts(c, "rf", { remove: "r", force: "f" });
  if (!r[0]) throw new Usage("Usage: userdel [options] LOGIN\n\nOptions:\n  -r, --remove    remove home directory and mail spool", 2);
  if (only(c, "/etc/passwd")) return 1;
  const U2 = c.sh.users, n = r[0], u = U2[n];
  if (!u || n === "_groups") {
    c.err(`userdel: user '${n}' does not exist
`);
    return 6;
  }
  const p = c.sh.procs.list.find((x) => x.user === n);
  if (p && !o.f) {
    c.err(`userdel: user ${n} is currently used by process ${p.pid}
`);
    return 8;
  }
  const G2 = u.groups;
  delete U2[n];
  if (G2.includes(n) && !Object.keys(U2).some((k) => k !== "_groups" && U2[k].group === n)) delete U2._groups[n];
  saveUser(c, n);
  for (const g of G2) saveGroup(c, g);
  if (o.r) {
    if (c.vfs.exists(u.home)) c.vfs.remove(u.home, null, { recursive: true });
    c.err(`userdel: ${n} mail spool (/var/mail/${n}) not found
`);
  } else for (const x of c.vfs.descend("/home")) if (x.node.u === n) x.node.u = String(u.uid);
  c.sh.note("user-deleted", n);
};
cmds.deluser = (c) => {
  const a = c.args.filter((x) => !x.startsWith("-"));
  if (a[1]) return cmds.gpasswd({ ...c, name: "gpasswd", args: ["-d", a[0], a[1]] });
  return cmds.userdel({ ...c, name: "userdel", args: [...c.args.includes("--remove-home") ? ["-r"] : [], ...a] });
};
cmds.groupadd = (c) => {
  const [o, r] = opts(c, "g:rf", { "gid:": "g", system: "r" });
  if (!r[0]) throw new Usage("Usage: groupadd [options] GROUP", 2);
  if (only(c, "/etc/group")) return 1;
  const G2 = c.sh.users._groups;
  if (G2[r[0]] !== void 0) {
    c.err(`groupadd: group '${r[0]}' already exists
`);
    return 9;
  }
  G2[r[0]] = o.g ? +o.g : freeId(c.sh.users, o.r);
  saveGroup(c, r[0]);
  c.sh.note("group-added", r[0]);
};
cmds.addgroup = cmds.groupadd;
cmds.groupdel = (c) => {
  if (only(c, "/etc/group")) return 1;
  const U2 = c.sh.users, g = c.args[0];
  if (U2._groups[g] === void 0) {
    c.err(`groupdel: group '${g}' does not exist
`);
    return 6;
  }
  const p = Object.keys(U2).find((k) => k !== "_groups" && U2[k].group === g);
  if (p) {
    c.err(`groupdel: cannot remove the primary group of user '${p}'
`);
    return 8;
  }
  for (const k of Object.keys(U2)) if (k !== "_groups") U2[k].groups = U2[k].groups.filter((x) => x !== g);
  delete U2._groups[g];
  saveGroup(c, g);
  c.sh.note("group-deleted", g);
};
cmds.gpasswd = (c) => {
  const [o, r] = opts(c, "a:d:M:", { "add:": "a", "delete:": "d" });
  const g = r[0], n = o.a ?? o.d, U2 = c.sh.users;
  if (!n || !g) throw new Usage("Usage: gpasswd [-a USER | -d USER] GROUP");
  if (!root(c)) {
    c.err("gpasswd: Permission denied.\n");
    return 1;
  }
  if (U2._groups[g] === void 0) {
    c.err(`gpasswd: group '${g}' does not exist in /etc/group
`);
    return 1;
  }
  if (!U2[n]) {
    c.err(`gpasswd: user '${n}' does not exist
`);
    return 3;
  }
  if (o.a) {
    c.out(`Adding user ${n} to group ${g}
`);
    if (!U2[n].groups.includes(g)) U2[n].groups.push(g);
  } else {
    if (!U2[n].groups.includes(g)) {
      c.err(`gpasswd: user '${n}' is not a member of '${g}'
`);
      return 3;
    }
    c.out(`Removing user ${n} from group ${g}
`);
    U2[n].groups = U2[n].groups.filter((x) => x !== g);
  }
  saveGroup(c, g);
  c.sh.note("member", n);
};
cmds.chage = (c) => {
  const [o, r] = opts(c, "lE:M:m:W:d:I:", { list: "l", "expiredate:": "E", "maxdays:": "M", "mindays:": "m", "warndays:": "W", "lastday:": "d", "inactive:": "I" });
  const n = r[0], u = c.sh.users[n];
  if (!n) throw new Usage("Usage: chage [options] LOGIN\n\nOptions:\n  -d, --lastday       set the date of the last password change. 0 forces a new one\n  -E, --expiredate    the account stops working on this day\n  -l, --list          show the settings\n  -M, --maxdays       a password is valid for this many days", 2);
  if (!root(c) && !(o.l && n === c.who.name)) {
    c.err("chage: Permission denied.\n");
    return 1;
  }
  if (!u) {
    c.err(`chage: user '${n}' does not exist in /etc/passwd
`);
    return 1;
  }
  if (o.l) {
    const f = (d) => strftime("%b %d, %Y", d * 864e5);
    const last2 = u.last ?? 20380;
    c.out(`Last password change					: ${last2 === 0 ? "password must be changed" : f(last2)}
Password expires					: ${last2 === 0 ? "password must be changed" : (u.max ?? 99999) >= 99999 ? "never" : f(last2 + u.max)}
Password inactive					: ${last2 === 0 ? "password must be changed" : "never"}
Account expires						: ${u.expire === "" || u.expire == null ? "never" : f(u.expire)}
Minimum number of days between password change		: ${u.min ?? 0}
Maximum number of days between password change		: ${u.max ?? 99999}
Number of days of warning before password expires	: ${u.warn ?? 7}
`);
    c.sh.note("chage-list", n);
    return 0;
  }
  if (o.E !== void 0) {
    const v = ISO(o.E);
    if (Number.isNaN(v)) {
      c.err(`chage: invalid date '${o.E}'
`);
      return 2;
    }
    u.expire = v;
  }
  if (o.M !== void 0) u.max = +o.M;
  if (o.m !== void 0) u.min = +o.m;
  if (o.W !== void 0) u.warn = +o.W;
  if (o.d !== void 0) u.last = ISO(o.d);
  saveUser(c, n);
  c.sh.note("user-changed", n);
};
cmds.getent = (c) => {
  const [db, ...k] = c.args;
  const f = { passwd: "/etc/passwd", group: "/etc/group", shadow: "/etc/shadow", hosts: "/etc/hosts" }[db];
  if (!f) {
    c.err(`Unknown database: ${db ?? ""}
Try \`getent --help' or \`getent --usage' for more information.
`);
    return 1;
  }
  const L2 = c.vfs.read(f, c.who).trim().split("\n");
  if (!k.length) {
    c.out(L2.join("\n") + "\n");
    return 0;
  }
  let code = 0;
  for (const x of k) {
    const m = db === "hosts" ? L2.find((l) => l.split(/\s+/).includes(x)) : L2.find((l) => {
      const w2 = l.split(":");
      return w2[0] === x || w2[2] === x;
    });
    if (m) c.out(m + "\n");
    else code = 2;
  }
  c.sh.note("getent", db);
  return code;
};
function sudoRules(vfs) {
  const R4 = [], errors = [], alias = {};
  const F3 = ["/etc/sudoers", ...[...vfs.tryGet("/etc/sudoers.d")?.c?.keys() ?? []].filter((k) => !/[.~]/.test(k)).sort().map((k) => "/etc/sudoers.d/" + k)];
  for (const f of F3) {
    const n = vfs.tryGet(f);
    if (!n?.data) continue;
    const E = sudoLint(n.data, f);
    errors.push(...E);
    if (E.length) continue;
    for (const raw of n.data.replace(/\\\n/g, " ").split("\n")) {
      const l = raw.replace(/(^|\s)#(?!include).*/, "").trim();
      if (!l || /^(Defaults|@include|#include)/.test(l)) continue;
      let m;
      if (m = /^(User|Cmnd|Runas|Host)_Alias\s+([A-Z_\d]+)\s*=\s*(.*)$/.exec(l)) {
        alias[m[2]] = m[3].split(/\s*,\s*/);
        continue;
      }
      m = /^(\S+)\s+(\S+?)\s*=\s*(?:\(([^)]*)\)\s*)?(.*)$/.exec(l);
      if (!m) continue;
      const who2 = (alias[m[1]] ?? m[1].split(",")).map((x) => x.trim());
      let np = false;
      const C2 = m[4].split(/\s*,\s*/).flatMap((x) => {
        let t;
        while (t = /^(NOPASSWD|PASSWD|NOEXEC|SETENV):\s*/.exec(x)) {
          np = t[1] === "NOPASSWD" ? true : t[1] === "PASSWD" ? false : np;
          x = x.slice(t[0].length);
        }
        return (alias[x] ?? [x]).map((y) => ({ cmd: y, np }));
      });
      R4.push({ who: who2, runas: (m[3] ?? "root").split(":")[0].split(",").map((x) => x.trim()), cmds: C2, file: f, text: l });
    }
  }
  return { rules: R4, errors };
}
function sudoLint(text, f) {
  const E = [];
  const L2 = text.replace(/\\\n/g, " ").split("\n");
  L2.forEach((raw, i) => {
    const l = raw.replace(/(^|\s)#(?!include).*/, "").trim();
    if (!l || /^(Defaults\b|@includedir|@include|#includedir)/.test(l) || /^(User|Cmnd|Runas|Host)_Alias\s+[A-Z][A-Z\d_]*\s*=\s*\S/.test(l)) return;
    const m = /^(\S+)\s+([\w.!-]+|ALL)\s*=\s*(?:\([\w\s:,%*-]*\)\s*)?((?:(?:NOPASSWD|PASSWD|NOEXEC|SETENV):\s*)*)(\S.*)$/.exec(l);
    if (!m) {
      E.push(`${f}:${i + 1}:${Math.max(1, l.length)}: syntax error
${raw}
${" ".repeat(Math.max(0, l.length - 1))}^`);
      return;
    }
    for (const x of m[4].split(/\s*,\s*/)) {
      const y = x.replace(/^((NOPASSWD|PASSWD|NOEXEC|SETENV):\s*)+/, "");
      if (!/^!?(ALL|[A-Z][A-Z_\d]*|\/\S.*|sudoedit\b.*|list)$/.test(y)) E.push(`${f}:${i + 1}:${raw.indexOf(y) + 1}: expected a fully-qualified path name
${raw}
${" ".repeat(Math.max(0, raw.indexOf(y)))}^${"~".repeat(Math.max(0, y.length - 1))}`);
    }
  });
  return E;
}
var glob = (p) => new RegExp("^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$");
function sudoMay(vfs, user, as, path, args2) {
  let hit = null;
  for (const r of sudoRules(vfs).rules) {
    if (!r.who.some((w2) => w2 === "ALL" || w2 === user.name || w2[0] === "%" && user.groups.includes(w2.slice(1)))) continue;
    if (!r.runas.includes("ALL") && !r.runas.includes(as)) continue;
    for (const c of r.cmds) {
      const no = c.cmd[0] === "!", s2 = no ? c.cmd.slice(1) : c.cmd;
      const line2 = [path, ...args2].join(" ");
      const [p, ...a] = s2.split(/\s+/);
      const ok2 = s2 === "ALL" || (p.endsWith("/") ? dirname(path) + "/" === p : glob(p).test(path) && (!a.length || (a.join(" ") === '""' ? !args2.length : glob(s2).test(line2))));
      if (ok2) hit = no ? null : c;
    }
  }
  return hit;
}
function sudoList(vfs, user) {
  const out = [];
  for (const r of sudoRules(vfs).rules) if (r.who.some((w2) => w2 === "ALL" || w2 === user.name || w2[0] === "%" && user.groups.includes(w2.slice(1)))) out.push(`    (${r.runas[0] === "ALL" ? "ALL : ALL" : r.runas.join(", ")}) ${r.cmds.map((c) => (c.np ? "NOPASSWD: " : "") + c.cmd).join(", ")}`);
  return out;
}
cmds.visudo = async (c) => {
  const [o, r] = opts(c, "cf:q", { check: "c", "file:": "f" });
  if (!root(c)) {
    c.err("visudo: /etc/sudoers: Permission denied\n");
    return 1;
  }
  const p = c.abs(o.f ?? r[0] ?? "/etc/sudoers");
  if (o.c) {
    const L2 = o.f || r[0] ? [p] : ["/etc/sudoers", ...[...c.vfs.tryGet("/etc/sudoers.d")?.c?.keys() ?? []].filter((k) => !/[.~]/.test(k)).map((k) => "/etc/sudoers.d/" + k)];
    let bad = 0;
    for (const f of L2) {
      const n = c.vfs.tryGet(f);
      if (!n) {
        c.err(`visudo: unable to open ${f}: No such file or directory
`);
        return 1;
      }
      const E = sudoLint(n.data, f);
      if (E.length) {
        bad = 1;
        c.err(E.join("\n") + "\n");
      } else if (n.mode !== 288 && f !== "/etc/sudoers" && n.mode & 18) {
        bad = 1;
        c.err(`${f}: bad permissions, should be mode 0440
`);
      } else c.out(`${f}: parsed OK
`);
    }
    c.sh.note("visudo-check", bad);
    return bad;
  }
  const t = p + ".tmp";
  c.vfs.put(t, { data: c.vfs.tryGet(p)?.data ?? "", mode: 288 });
  c.vfs.get(t).mode = 416;
  try {
    for (; ; ) {
      await c.term.nano(t, t, c);
      const x = c.vfs.tryGet(t)?.data ?? "";
      const E = sudoLint(x, p);
      if (!E.length) {
        if (x.trim()) {
          c.vfs.put(p, { data: x, mode: 288, mtime: c.sh.now() });
          c.sh.note("wrote", p);
          c.sh.note("visudo", p);
        }
        return 0;
      }
      c.err(E.join("\n") + "\n");
      const a = (await c.term.ask("What now? ")).trim().toLowerCase();
      if (a === "x") return 1;
      if (a === "q") {
        c.vfs.put(p, { data: x, mode: 288 });
        return 0;
      }
    }
  } finally {
    if (c.vfs.tryGet(t)) c.vfs.remove(t, null);
  }
};
cmds.setfacl = (c) => {
  const [o, r] = opts(c, "m:x:bRd", { "modify:": "m", "remove:": "x", "remove-all": "b", recursive: "R" });
  for (const f of r) {
    const p = c.abs(f);
    const L2 = o.R ? [...c.vfs.descend(p, c.who)].map((x) => x.node) : [c.vfs.get(p, { who: c.who })];
    for (const n of L2) {
      if (!root(c) && n.u !== c.who.name) {
        c.err(`setfacl: ${f}: Operation not permitted
`);
        return 1;
      }
      if (o.b) {
        delete n.acl;
        continue;
      }
      n.acl ??= { u: {}, g: {} };
      for (const e of (o.m ?? o.x ?? "").split(",")) {
        const [k, w2, pm] = e.split(":");
        const T4 = /^u/.test(k) ? "u" : /^g/.test(k) ? "g" : null;
        if (!T4 || !w2 || (T4 === "u" ? !c.sh.users[w2] : c.sh.users._groups[w2] === void 0)) {
          c.err(`setfacl: Option -${o.m ? "m" : "x"}: Invalid argument near character 1
`);
          return 2;
        }
        if (o.x) delete n.acl[T4][w2];
        else n.acl[T4][w2] = /^\d$/.test(pm) ? +pm : [...pm ?? ""].reduce((a, x) => a + ({ r: 4, w: 2, x: 1 }[x] ?? 0), 0);
      }
      if (!Object.keys(n.acl.u).length && !Object.keys(n.acl.g).length) delete n.acl;
    }
    c.vfs.changed("meta", p);
    c.sh.note("acl", p);
  }
};
cmds.getfacl = (c) => {
  const b = (v) => (v & 4 ? "r" : "-") + (v & 2 ? "w" : "-") + (v & 1 ? "x" : "-");
  for (const f of c.args.filter((x) => x[0] !== "-")) {
    const n = c.vfs.get(c.abs(f), { who: c.who });
    c.out(`# file: ${f.replace(/^\//, "")}
# owner: ${n.u}
# group: ${n.g}
user::${b(n.mode >> 6)}
${Object.entries(n.acl?.u ?? {}).map(([k, v]) => `user:${k}:${b(v)}
`).join("")}group::${b(n.mode >> 3)}
${Object.entries(n.acl?.g ?? {}).map(([k, v]) => `group:${k}:${b(v)}
`).join("")}${n.acl ? `mask::${b([...Object.values(n.acl.u), ...Object.values(n.acl.g), n.mode >> 3 & 7].reduce((a, x) => a | x, 0))}
` : ""}other::${b(n.mode)}

`);
    c.sh.note("getfacl", c.abs(f));
  }
};
cmds.hostnamectl = (c) => {
  const Y2 = S(c);
  const [a, v] = c.args;
  if (a === "set-hostname" || a === "hostname" && v) {
    if (!root(c)) {
      c.err("Could not set static hostname: Interactive authentication required.\n");
      return 1;
    }
    Y2.host = v;
    c.sh.host = v;
    c.vfs.put("/etc/hostname", { data: v + "\n" });
    c.sh.note("hostname-set", v);
    return 0;
  }
  c.out(` Static hostname: ${c.sh.host}
       Icon name: computer-vm
         Chassis: vm
      Machine ID: 7c1f0e2b9a6d4c03
         Boot ID: 9c07d2a86f3e4b0c
  Virtualization: kvm
Operating System: Ubuntu 24.04.1 LTS
          Kernel: Linux 6.8.0-49-generic
    Architecture: x86-64
`);
};
cmds.timedatectl = (c) => {
  const Y2 = S(c);
  const [a, v] = c.args;
  if (a === "set-timezone") {
    if (!root(c)) {
      c.err("Failed to set time zone: Interactive authentication required.\n");
      return 1;
    }
    if (!/^(Etc\/UTC|UTC|[A-Z][a-z]+\/[A-Z][A-Za-z_]+)$/.test(v ?? "")) {
      c.err(`Failed to set time zone: Invalid or not installed time zone '${v}'
`);
      return 1;
    }
    Y2.tz = v;
    c.vfs.put("/etc/timezone", { data: v + "\n" });
    return 0;
  }
  if (a === "list-timezones") {
    c.out("Africa/Lagos\nAmerica/New_York\nAsia/Kolkata\nAsia/Tokyo\nAustralia/Sydney\nEtc/UTC\nEurope/Berlin\nEurope/London\n");
    return 0;
  }
  c.out(`               Local time: ${strftime("%a %F %T", c.sh.now())} UTC
           Universal time: ${strftime("%a %F %T", c.sh.now())} UTC
                 RTC time: ${strftime("%a %F %T", c.sh.now())}
                Time zone: ${Y2.tz ?? "Etc/UTC"} (UTC, +0000)
System clock synchronized: ${Y2.isActive("systemd-timesyncd.service") ? "yes" : "no"}
              NTP service: ${Y2.isActive("systemd-timesyncd.service") ? "active" : "inactive"}
          RTC in local TZ: no
`);
  c.sh.note("timedatectl");
};
cmds.nginx = (c) => {
  const [o] = opts(c, "tvTs:");
  if (o.v) {
    c.err("nginx version: nginx/1.24.0 (Ubuntu)\n");
    return 0;
  }
  if (!root(c)) {
    c.err('nginx: [warn] the "user" directive makes sense only if the master process runs with super-user privileges, ignored in /etc/nginx/nginx.conf:1\nnginx: [emerg] open() "/run/nginx.pid" failed (13: Permission denied)\nnginx: configuration file /etc/nginx/nginx.conf test failed\n');
    return 1;
  }
  const E = nginxLint(c.vfs);
  if (E.length) {
    c.err(E.join("\n") + "\nnginx: configuration file /etc/nginx/nginx.conf test failed\n");
    c.sh.note("nginx-test", "bad");
    return 1;
  }
  c.err("nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful\n");
  c.sh.note("nginx-test", "ok");
};
function nginxLint(vfs) {
  const E = [];
  const files = ["/etc/nginx/nginx.conf", ...[...vfs.tryGet("/etc/nginx/sites-enabled")?.c?.keys() ?? []].map((k) => "/etc/nginx/sites-enabled/" + k)];
  for (const f of files) {
    const t = vfs.tryGet(f)?.data;
    if (t == null) {
      E.push(`nginx: [emerg] open() "${f}" failed (2: No such file or directory) in /etc/nginx/nginx.conf:14`);
      continue;
    }
    let d = 0;
    const L2 = t.split("\n");
    for (let i = 0; i < L2.length; i++) {
      const l = L2[i].replace(/#.*/, "").trim();
      if (!l) continue;
      d += (l.match(/\{/g) ?? []).length - (l.match(/\}/g) ?? []).length;
      if (!/[;{}]$/.test(l)) {
        const nx = L2.slice(i + 1).findIndex((x) => x.trim()) + i + 2;
        const w2 = L2[nx - 1]?.trim().split(/[\s;{]/)[0];
        E.push(w2 === "}" ? `nginx: [emerg] unexpected "}" in ${f}:${nx}` : `nginx: [emerg] invalid number of arguments in "${l.split(/\s/)[0]}" directive in ${f}:${nx}`);
        break;
      }
      const k = l.split(/[\s;{]/)[0];
      if (k !== "}" && !/^(user|worker_processes|pid|events|worker_connections|http|include|access_log|error_log|server|listen|server_name|root|index|location|try_files|proxy_pass|proxy_set_header|return|gzip|ssl_\w+|client_max_body_size|add_header|sendfile|keepalive_timeout|autoindex)$/.test(k)) {
        E.push(`nginx: [emerg] unknown directive "${k}" in ${f}:${i + 1}`);
        break;
      }
    }
    if (!E.length && d > 0) E.push(`nginx: [emerg] unexpected end of file, expecting "}" in ${f}:${L2.length}`);
  }
  return E;
}

// src/gen/load.js
var MODULES = { "01-how-computers-work": () => import("./01-how-computers-work.DQVPW7CC.js"), "02-linux-101": () => import("./02-linux-101.P73FQCL7.js"), "03-linux-administration": () => import("./03-linux-administration.LFCNE6EW.js") };
var KITS = {};

// src/core/commands-sys.js
var pad2 = (s2, n) => String(s2).padStart(n);
var padr2 = (s2, n) => String(s2).padEnd(n);
var SIGS = { HUP: 1, INT: 2, QUIT: 3, KILL: 9, USR1: 10, SEGV: 11, USR2: 12, TERM: 15, CONT: 18, STOP: 19, TSTP: 20 };
var visible = (c) => {
  const L2 = [...c.sh.procs.list];
  L2.push({ pid: 2114, ppid: 2113, user: c.sh.frames[0]?.user.name ?? c.who.name, cpu: 0, mem: 0.1, vsz: 11236, rss: 5376, tty: "pts/0", stat: "Ss", start: "09:14", time: "0:00", cmd: "-bash", name: "bash" }, { pid: c.sh.procs.next + 3, ppid: 2114, user: c.who.name, cpu: 0, mem: 0, vsz: 12676, rss: 3584, tty: "pts/0", stat: "R+", start: strftime("%H:%M", c.sh.now()), time: "0:00", cmd: [c.name, ...c.args].join(" "), name: c.name });
  return L2.sort((a, b) => a.pid - b.pid);
};
var st = (p, c) => p.start === "now" ? strftime("%H:%M", c.sh.now()) : p.start;
var PSCOL = { pid: ["PID", (p) => p.pid, 1], ppid: ["PPID", (p) => p.ppid, 1], user: ["USER", (p) => p.user], comm: ["COMMAND", (p) => p.name], cmd: ["CMD", (p) => p.cmd], args: ["COMMAND", (p) => p.cmd], cpu: ["%CPU", (p) => p.cpu.toFixed(1), 1], mem: ["%MEM", (p) => p.mem.toFixed(1), 1], rss: ["RSS", (p) => p.rss, 1], vsz: ["VSZ", (p) => p.vsz, 1], ni: ["NI", (p) => p.ni ?? 0, 1], stat: ["STAT", (p) => p.stat], state: ["S", (p) => p.stat[0]], tty: ["TT", (p) => p.tty], time: ["TIME", (p) => p.time], start: ["START", (p, c) => st(p, c)] };
for (const [a, b] of Object.entries({ "%cpu": "cpu", pcpu: "cpu", "%mem": "mem", pmem: "mem", command: "args", ucmd: "comm", nice: "ni", s: "state", lstart: "start", etime: "time", uid: "user" })) PSCOL[a] = PSCOL[b];
cmds.ps = (c) => {
  const O = [];
  let sel = null;
  const rest = [];
  for (let i = 0; i < c.args.length; i++) {
    const x = c.args[i];
    const m2 = /^-?([a-zA-Z]*)o(.*)$/.exec(x);
    if (m2 && !x.startsWith("--") && (x[0] === "-" || /^(ax|a|e)?o$/.test(x))) {
      O.push(...(m2[2] || c.args[++i] || "").split(","));
      if (/[eAx]/.test(m2[1])) rest.push("-e");
    } else if (x === "-C") sel = c.args[++i];
    else rest.push(x);
  }
  if (O.length || sel) {
    let R5 = visible(c);
    const all = rest.some((x) => /^-?[a-z]*[eAx][a-z]*$/.test(x) && !x.startsWith("--"));
    const pi = rest.findIndex((x) => /^-?p$/.test(x));
    const s2 = /--sort[= ](-?)%?(\w+)/.exec(rest.join(" "));
    if (sel) R5 = R5.filter((p) => sel.split(",").includes(p.name));
    else if (pi >= 0) R5 = R5.filter((p) => (rest[pi + 1] ?? "").split(",").includes(String(p.pid)));
    else if (rest.includes("-u")) R5 = R5.filter((p) => p.user === rest[rest.indexOf("-u") + 1]);
    else if (!all) R5 = R5.filter((p) => p.tty === "pts/0");
    if (s2) {
      const k = { pcpu: "cpu", pmem: "mem" }[s2[2]] ?? s2[2];
      R5 = [...R5].sort((a, b) => (s2[1] ? -1 : 1) * (typeof a[k] === "number" ? a[k] - b[k] : String(a[k]).localeCompare(String(b[k]))));
    }
    if (!O.length) {
      c.out("    PID TTY          TIME CMD\n" + R5.map((p) => `${pad2(p.pid, 7)} ${padr2(p.tty, 8)} 00:0${p.time} ${p.name}
`).join(""));
      return R5.length ? 0 : 1;
    }
    const K2 = O.map((x) => {
      const [k, h2] = x.split("=");
      const q = PSCOL[k.toLowerCase()];
      if (!q) throw new Usage(`error: unknown user-defined format specifier "${k}"

Usage:
 ps [options]`);
      return [h2 ?? (x.includes("=") ? "" : q[0]), q[1], q[2]];
    });
    const T4 = [K2.map((k) => k[0]), ...R5.map((p) => K2.map((k) => String(k[1](p, c))))];
    const W3 = K2.map((_, i) => Math.max(...T4.map((r) => r[i].length)));
    if (K2.every((k) => k[0] === "")) T4.shift();
    c.out(T4.map((r) => r.map((v, i) => K2[i][2] ? pad2(v, W3[i]) : i === r.length - 1 ? v : padr2(v, W3[i])).join(" ") + "\n").join(""));
    return R5.length ? 0 : 1;
  }
  const f = c.args.join(" ").replace(/-/g, "");
  const L2 = visible(c);
  const full3 = /\bef|\be\b.*\bf\b|\beF/.test(f);
  const bsd = /aux|ax|au\b/.test(f);
  const m = /--sort[= ](-?)%?(\w+)/.exec(c.args.join(" "));
  let R4 = L2;
  const pid2 = /(?:^|\s)p\s*(\d+(?:,\d+)*)/.exec(f);
  const uM = /-u\s*(\w+)|-U\s*(\w+)/.exec(c.args.join(" "));
  if (uM && !bsd) {
    const u = uM[1] ?? uM[2];
    if (!c.sh.users[u]) {
      c.err(`error: user name does not exist
`);
      return 1;
    }
    R4 = L2.filter((p) => p.user === u);
  }
  if (pid2) R4 = L2.filter((p) => pid2[1].split(",").includes(String(p.pid)));
  if (m) {
    const k = { cpu: "cpu", pcpu: "cpu", mem: "mem", pmem: "mem", rss: "rss", pid: "pid" }[m[2]] ?? "pid";
    R4 = [...R4].sort((a, b) => (m[1] ? -1 : 1) * (a[k] - b[k]));
  }
  const cut = (s2) => c.tty && !/ww/.test(f) ? s2.slice(0, Math.max(20, (c.term?.cols ?? 80) - s2.w)) : s2;
  const w2 = c.tty ? c.term?.cols ?? 80 : 999;
  const line2 = (s2) => (s2.length > w2 ? s2.slice(0, w2) : s2) + "\n";
  const tm = (t) => {
    const [a, b] = t.split(":");
    return `00:${a.padStart(2, "0")}:${b}`;
  };
  if (/f/.test(f) && /forest/.test(c.args.join(" "))) c.args.forest = 1;
  if (bsd) c.out("USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n" + R4.map((p) => line2(`${padr2(p.user.slice(0, 8), 8)} ${pad2(p.pid, 7)} ${pad2(p.cpu.toFixed(1), 4)} ${pad2(p.mem.toFixed(1), 4)} ${pad2(p.vsz, 6)} ${pad2(p.rss, 5)} ${padr2(p.tty, 8)} ${padr2(p.stat, 4)} ${padr2(st(p, c), 7)} ${pad2(p.time, 4)} ${p.cmd}`)).join(""));
  else if (full3 || /\bf\b|ef/.test(f)) c.out("UID          PID    PPID  C STIME TTY          TIME CMD\n" + (full3 ? R4 : R4.filter((p) => p.tty === "pts/0" || pid2)).map((p) => line2(`${padr2(p.user.slice(0, 8), 8)} ${pad2(p.pid, 7)} ${pad2(p.ppid, 7)} ${pad2(Math.round(p.cpu), 2)} ${padr2(st(p, c), 5)} ${padr2(p.tty, 8)} ${tm(p.time)} ${p.cmd}`)).join(""));
  else c.out("    PID TTY          TIME CMD\n" + (/\be\b|\bA\b/.test(f) || uM || pid2 ? R4 : R4.filter((p) => p.tty === "pts/0")).map((p) => line2(`${pad2(p.pid, 7)} ${padr2(p.tty, 8)} ${tm(p.time)} ${p.name}`)).join(""));
};
cmds.pstree = (c) => {
  const [o] = opts(c, "pua");
  const L2 = c.sh.procs.list;
  const go2 = (p, pre, last2, root5) => {
    c.out((root5 ? "" : pre + (last2 ? "└─" : "├─")) + p.name + (o.p ? `(${p.pid})` : "") + "\n");
    const k = L2.filter((x) => x.ppid === p.pid && x !== p);
    k.forEach((x, i) => go2(x, root5 ? "" : pre + (last2 ? "  " : "│ "), i === k.length - 1));
  };
  const r = L2.find((p) => p.pid === 1);
  if (r) go2(r, "", true, true);
};
cmds.top = async (c) => {
  const [o] = opts(c, "bn:d:u:");
  if (c.tty && !o.b && c.term) {
    await c.term.top(c);
    return;
  }
  c.out(topText(c, 200));
};
function topText(c, rows, sort = "cpu") {
  const L2 = [...c.sh.procs.list].sort((a, b) => b[sort] - a[sort] || a.pid - b.pid);
  const cpu = Math.min(99, L2.reduce((s2, p) => s2 + p.cpu, 0) / 4);
  const mem = 3907.5, used = 1100 + L2.reduce((s2, p) => s2 + p.rss / 1024, 0) * 0.4;
  const F3 = c.vfs?.sys?.perf ? PERF.get(c) : null;
  const M = F3?.m, k = (x) => (x / 1024).toFixed(1), io = F3?.wa ?? 0.1, run = Math.min(cpu, 100 - io);
  return `top - ${strftime("%T", c.sh.now())} up 41 days,  6:12,  2 users,  load average: ${F3 ? F3.l.map((x) => x.toFixed(2)).join(", ") : `${(cpu / 25).toFixed(2)}, 0.42, 0.31`}
Tasks: ${pad2(L2.length, 3)} total,   ${L2.filter((p) => p.cpu > 5).length || 1} running, ${pad2(L2.length - 1, 3)} sleeping,   ${L2.filter((p) => p.stat[0] === "T").length} stopped,   ${L2.filter((p) => p.stat[0] === "Z").length} zombie
%Cpu(s): ${pad2((run * 0.8).toFixed(1), 4)} us, ${pad2((run * 0.2).toFixed(1), 4)} sy,  0.0 ni, ${pad2(Math.max(0, 100 - run - io).toFixed(1), 4)} id, ${pad2(io.toFixed(1), 4)} wa,  0.0 hi,  0.0 si,  0.0 st
MiB Mem :   ${mem} total,   ${M ? k(M.free) : (mem - used - 900).toFixed(1)} free,   ${M ? k(M.used) : used.toFixed(1)} used,    ${M ? k(M.cache) : "900.0"} buff/cache
MiB Swap:   2048.0 total,   ${M ? k(2097148 - M.sw) : "2048.0"} free,      ${M ? k(M.sw) : "0.0"} used.   ${M ? k(M.free + M.cache * 0.8) : (mem - used).toFixed(1)} avail Mem

\x1B[7m    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND         \x1B[0m
` + L2.slice(0, rows).map((p) => `${pad2(p.pid, 7)} ${padr2(p.user.slice(0, 8), 8)} ${pad2(20 + p.ni, 3)} ${pad2(p.ni, 3)} ${pad2(p.vsz, 7)} ${pad2(p.rss, 6)} ${pad2(Math.round(p.rss * 0.6), 6)} ${p.cpu > 5 ? "R" : p.stat[0]} ${pad2(p.cpu.toFixed(1), 5)} ${pad2(p.mem.toFixed(1), 5)} ${pad2(p.time + ".00", 9)} ${p.name}
`).join("");
}
var sigNum = (c, s2) => {
  s2 = String(s2).toUpperCase().replace(/^SIG/, "");
  if (/^\d+$/.test(s2)) return +s2;
  if (SIGS[s2]) return SIGS[s2];
  c.err(`bash: kill: ${s2}: invalid signal specification
`);
  return null;
};
cmds.kill = (c) => {
  let a = [...c.args], sig = 15;
  if (a[0] === "-l") {
    c.out(" 1) SIGHUP	 2) SIGINT	 3) SIGQUIT	 9) SIGKILL\n10) SIGUSR1	11) SIGSEGV	12) SIGUSR2	15) SIGTERM\n18) SIGCONT	19) SIGSTOP	20) SIGTSTP\n");
    return 0;
  }
  if (a[0] === "-s") {
    sig = sigNum(c, a[1]);
    a = a.slice(2);
  } else if (/^-./.test(a[0] ?? "")) {
    sig = sigNum(c, a[0].slice(1));
    a = a.slice(1);
  }
  if (sig == null) return 1;
  if (!a.length) {
    c.err("kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]\n");
    return 2;
  }
  let code = 0;
  for (const t of a) {
    let pid2 = t;
    if (t[0] === "%") {
      const j = job(c, t);
      if (!j) {
        c.err(`bash: kill: ${t}: no such job
`);
        code = 1;
        continue;
      }
      if (!j.proc) {
        j.killed = true;
        j.interrupt();
        continue;
      }
      pid2 = j.proc.pid;
      if (sig === 18) j.cont();
    }
    if (!/^\d+$/.test(String(pid2))) {
      c.err(`bash: kill: ${t}: arguments must be process or job IDs
`);
      code = 1;
      continue;
    }
    if (+pid2 === 2114) {
      c.err("bash: kill: (2114) - that is the shell you are typing in\n");
      code = 1;
      continue;
    }
    const r = c.sh.procs.kill(+pid2, sig, c.who);
    if (r !== "ok") {
      c.err(`bash: kill: (${pid2}) - ${r === "ESRCH" ? "No such process" : "Operation not permitted"}
`);
      code = 1;
    } else c.sh.note("killed", +pid2, sig);
  }
  return code;
};
var match = (c, pat, o) => {
  try {
    new RegExp(pat ?? "");
  } catch {
    throw new Usage(`${c.name}: regex error in '${pat}'`, 2);
  }
  return c.sh.procs.list.filter((p) => (o.x ? p.name === pat : new RegExp(pat).test(o.f ? p.cmd : p.name)) && (!o.u || p.user === o.u));
};
cmds.pgrep = (c) => {
  const [o, r] = opts(c, "flaxu:c", { full: "f" });
  if (!r.length && !o.u) throw new Usage("pgrep: no matching criteria specified\nTry `pgrep --help' for more information.", 2);
  const m = match(c, r[0] ?? ".", o);
  if (o.c) c.out(m.length + "\n");
  else c.out(m.map((p) => p.pid + (o.a ? " " + p.cmd : o.l ? " " + p.name : "") + "\n").join(""));
  return +!m.length;
};
cmds.pkill = (c) => {
  let sig = 15;
  const args2 = c.args.filter((a) => {
    if (/^-(\d+|SIG\w+|HUP|KILL|TERM|INT|STOP|CONT)$/.test(a)) {
      sig = sigNum(c, a.slice(1));
      return false;
    }
    return true;
  });
  const [o, r] = opts({ ...c, args: args2 }, "fxu:", { full: "f" });
  const m = match(c, r[0] ?? "^$", o);
  let code = m.length ? 0 : 1;
  for (const p of m) if (c.sh.procs.kill(p.pid, sig, c.who) === "EPERM") {
    c.err(`pkill: killing pid ${p.pid} failed: Operation not permitted
`);
    code = 1;
  } else c.sh.note("killed", p.pid, sig);
  return code;
};
cmds.killall = (c) => {
  let sig = 15;
  const a = c.args.filter((x) => {
    if (/^-/.test(x)) {
      sig = sigNum(c, x.slice(1));
      return false;
    }
    return true;
  });
  const m = c.sh.procs.list.filter((p) => p.name === a[0]);
  if (!m.length) {
    c.err(`${a[0]}: no process found
`);
    return 1;
  }
  let code = 0;
  for (const p of m) if (c.sh.procs.kill(p.pid, sig, c.who) === "EPERM") {
    c.err(`${a[0]}(${p.pid}): Operation not permitted
`);
    code = 1;
  } else c.sh.note("killed", p.pid, sig);
  return code;
};
var job = (c, t) => {
  const J2 = c.sh.jobs.filter((j) => j !== c.io.job);
  if (!t || t === "%%" || t === "%+") return J2.at(-1);
  if (t === "%-") return J2.at(-2);
  const n = String(t).replace("%", "");
  return J2.find((j) => String(j.id) === n || j.cmd.startsWith(n));
};
cmds.jobs = (c) => {
  const [o] = opts(c, "lpr");
  const J2 = c.sh.jobs;
  J2.forEach((j, i) => c.out(o.p ? (j.proc?.pid ?? "") + "\n" : `[${j.id}]${i === J2.length - 1 ? "+" : i === J2.length - 2 ? "-" : " "} ${o.l ? pad2(j.proc?.pid ?? "", 5) + " " : " "}${padr2({ running: "Running", stopped: "Stopped", done: j.killed ? "Terminated" : "Done" }[j.state], 24)}${j.cmd}${j.state === "running" ? " &" : ""}
`));
  c.sh.jobs = J2.filter((j) => j.state !== "done");
};
cmds.bg = (c) => {
  const j = job(c, c.args[0]);
  if (!j) {
    c.err(`bash: bg: ${c.args[0] ?? "current"}: no such job
`);
    return 1;
  }
  if (j.state !== "stopped") {
    c.err(`bash: bg: job ${j.id} already in background
`);
    return 0;
  }
  j.cont();
  c.out(`[${j.id}]+ ${j.cmd} &
`);
};
cmds.fg = async (c) => {
  const j = job(c, c.args[0]);
  if (!j) {
    c.err(`bash: fg: ${c.args[0] ?? "current"}: no such job
`);
    return 1;
  }
  c.out(j.cmd + "\n");
  const me = c.io.job, f = me && { i: me.interrupt, s: me.stop };
  if (me) {
    me.interrupt = () => j.interrupt();
    me.stop = () => j.stop();
  }
  j.cont();
  const r = await Promise.race([j.done, j.stopP()]);
  if (me) {
    me.interrupt = f.i;
    me.stop = f.s;
  }
  if (r.type === "stopped") {
    c.out(`
[${j.id}]+  Stopped                 ${j.cmd}
`);
    return 148;
  }
  c.sh.jobs = c.sh.jobs.filter((x) => x !== j);
  return r.code;
};
cmds.wait = async (c) => {
  for (const j of c.sh.jobs.filter((x) => x.state === "running" && x !== c.io.job)) while (j.state === "running") await c.wait(60);
};
cmds.nice = async (c) => {
  const [o, r] = opts({ ...c, args: c.args.map((a) => /^-\d+$/.test(a) ? "-n" + a.slice(1) : a) }, "n:", { "adjustment:": "n" }, { stopAtFirst: true });
  if (!r.length) {
    c.out("0\n");
    return;
  }
  if (+(o.n ?? 10) < 0 && c.who.name !== "root") c.err("nice: cannot set niceness: Permission denied\n");
  return c.sh.invoke(r, c.io);
};
cmds.renice = (c) => {
  const a = c.args.filter((x) => x !== "-n" && x !== "-p");
  const n = +a[0], p = c.sh.procs.get(a[1]);
  if (!p) {
    c.err(`renice: failed to get priority for ${a[1]} (process ID): No such process
`);
    return 1;
  }
  if (c.who.name !== "root" && (p.user !== c.who.name || n < p.ni)) {
    c.err(`renice: failed to set priority for ${p.pid} (process ID): ${p.user !== c.who.name ? "Operation not permitted" : "Permission denied"}
`);
    return 1;
  }
  c.out(`${p.pid} (process ID) old priority ${p.ni}, new priority ${n}
`);
  p.ni = n;
};
cmds.nohup = async (c) => {
  if (!c.args.length) throw new Usage("nohup: missing operand\nTry 'nohup --help' for more information.", 125);
  c.err("nohup: ignoring input and appending output to 'nohup.out'\n");
  const p = c.abs("nohup.out");
  return c.sh.invoke(c.args, { ...c.io, tty: false, out: (s2) => c.vfs.write(p, s2, c.who, { append: true }) });
};
cmds.time = async (c) => {
  const t = performance.now();
  const r = c.args.length ? await c.sh.invoke(c.args, c.io) : 0;
  const s2 = (performance.now() - t) / 1e3;
  c.err(`
real	0m${s2.toFixed(3)}s
user	0m${(s2 * 0.4).toFixed(3)}s
sys	0m${(s2 * 0.1).toFixed(3)}s
`);
  return r;
};
cmds.timeout = async (c) => {
  const [, r] = opts(c, "s:k:", {}, { stopAtFirst: true });
  const ms = parseFloat(r[0]) * 1e3;
  const j = c.sh.newJob(r.slice(1).join(" "));
  j.start(async () => {
    try {
      return await c.sh.invoke(r.slice(1), { ...c.io, job: j });
    } catch (e) {
      if (e instanceof Interrupt) return 124;
      throw e;
    }
  });
  const t = setTimeout(() => j.interrupt(), ms);
  const x = await j.done;
  clearTimeout(t);
  return x.code;
};
cmds.watch = async (c) => {
  const [o, r] = opts(c, "n:d", {}, { stopAtFirst: true });
  const n = +(o.n ?? 2);
  for (; ; ) {
    let t = "";
    await c.sh.invoke(r, { ...c.io, tty: false, out: (s2) => t += s2, err: (s2) => t += s2 });
    c.term.clear();
    c.out(`Every ${n.toFixed(1)}s: ${r.join(" ")}${pad2(c.sh.host + ": " + strftime("%T", c.sh.now()), 30)}

${t}`);
    await c.wait(n * 1e3);
  }
};
cmds.free = (c) => {
  const [o] = opts(c, "hmgbs:");
  const f = o.h ? (k) => human(k * 1024).replace(/([KMG])$/, "$1i") : o.m ? (k) => Math.round(k / 1024) : o.g ? (k) => Math.round(k / 1048576) : (k) => k;
  c.out(`               total        used        free      shared  buff/cache   available
Mem:    ${[4001280, 1183420, 1914260, 21044, 1139316, 2817860].map((k) => pad2(f(k), 12)).join("")}
Swap:   ${[2097148, 0, 2097148].map((k) => pad2(f(k), 12)).join("")}
`);
};
cmds.du = (c) => {
  const [o, r] = opts(c, "shakcd:mb", { summarize: "s", "human-readable": "h", all: "a", "max-depth:": "d", total: "c" });
  const f = (b) => o.b ? b : o.h ? human(b) : o.m ? Math.ceil(b / 1048576) : Math.ceil(b / 1024);
  const SEEN = /* @__PURE__ */ new Set();
  let tot = 0, code = 0;
  for (const a of r.length ? r : ["."]) {
    const root5 = c.abs(a);
    if (!c.vfs.exists(root5)) {
      c.err(`du: cannot access '${a}': No such file or directory
`);
      code = 1;
      continue;
    }
    const max = o.s ? 0 : o.d != null ? +o.d : Infinity;
    const go2 = (p, lab, d) => {
      const n = c.vfs.get(p, { follow: false });
      let s2 = n.t === "f" && n.links > 1 && (SEEN.has(n) || !SEEN.add(n)) ? 0 : n.t === "f" ? o.b ? c.vfs.size(n) : Math.ceil(c.vfs.size(n) / 4096) * 4096 : n.t === "l" ? 0 : 4096;
      if (n.t === "d") {
        if (c.vfs.can(n, "r", c.who) && c.vfs.can(n, "x", c.who)) for (const [k] of c.vfs.list(p, c.who)) s2 += go2(normalize(k, p), lab.replace(/\/$/, "") + "/" + k, d + 1);
        else {
          c.err(`du: cannot read directory '${lab}': Permission denied
`);
          code = 1;
        }
      }
      if (d <= max && (n.t === "d" || o.a || d === 0)) c.out(`${f(s2)}	${lab}
`);
      return s2;
    };
    tot += go2(root5, a, 0);
  }
  if (o.c) c.out(`${f(tot)}	total
`);
  return code;
};
cmds.lscpu = (c) => c.out("Architecture:             x86_64\n  CPU op-mode(s):         32-bit, 64-bit\n  Address sizes:          46 bits physical, 48 bits virtual\n  Byte Order:             Little Endian\nCPU(s):                   4\n  On-line CPU(s) list:    0-3\n  Thread(s) per core:     2\n  Core(s) per socket:     2\n  Socket(s):              1\nCaches (sum of all):      \n  L1d:                    64 KiB (2 instances)\n  L1i:                    64 KiB (2 instances)\n  L2:                     2 MiB (2 instances)\n  L3:                     32 MiB (1 instance)\n");
cmds.who = (c) => c.out(`${padr2(c.sh.frames[0]?.user.name ?? c.who.name, 8)} pts/0        ${strftime("%F", c.sh.now())} 09:14 (10.20.4.31)
ops      pts/1        ${strftime("%F", c.sh.now() - 864e5)} 17:52 (10.20.4.8)
`);
cmds.w = (c) => {
  cmds.uptime(c);
  c.out(`USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT
${padr2(c.who.name, 8)} pts/0    10.20.4.31       09:14    0.00s  0.04s  0.00s w
ops      pts/1    10.20.4.8        Tue17   15:22m 0.21s  0.18s -bash
`);
};
cmds.last = (c) => c.out(["learner  pts/0        10.20.4.31       Wed Nov 18 09:14   still logged in", "ops      pts/1        10.20.4.8        Tue Nov 17 17:52   still logged in", "ops      pts/0        10.20.4.8        Mon Nov 16 08:40 - 18:03  (09:23)", "reboot   system boot  6.8.0-49-generic Thu Oct  8 03:01   still running"].join("\n") + "\n\nwtmp begins Thu Oct  1 00:00:12 2026\n");
async function auth(c, who2, label) {
  if (who2.name === "root" || c.sh.sudoUntil > Date.now()) return true;
  for (let i = 0; i < 3; i++) {
    const p = await c.term.ask(label, { secret: true });
    if (p === c.sh.users[who2.name]?.password) {
      c.sh.sudoUntil = Date.now() + 9e5;
      return true;
    }
    if (i < 2) c.err("Sorry, try again.\n");
  }
  c.err("sudo: 3 incorrect password attempts\n");
  return false;
}
cmds.sudo = async (c) => {
  const [o, r] = opts(c, "iu:lsknvEHbU:", { login: "i", "user:": "u" }, { stopAtFirst: true });
  if (o.k) {
    c.sh.sudoUntil = 0;
    return 0;
  }
  if (!r.length && !o.i && !o.s && !o.l && !o.v) throw new Usage("usage: sudo -h | -K | -k | -V\nusage: sudo [-u user] command [arg ...]\nusage: sudo -i | -s");
  if (!c.sh.find("sudo")) return 127;
  const as = o.u ?? "root", rules = c.vfs.exists("/etc/sudoers");
  if (rules && c.who.name !== "root") for (const e of sudoRules(c.vfs).errors) c.err(e + "\n");
  const path = r[0] && (r[0].includes("/") ? c.abs(r[0]) : c.sh.find(r[0])?.path ?? "/usr/bin/" + r[0]);
  const hit = c.who.name === "root" ? { np: true } : !rules ? c.who.groups.includes("sudo") ? {} : null : o.i || o.s ? sudoMay(c.vfs, c.who, as, "/bin/bash", []) : r[0] && !o.l ? sudoMay(c.vfs, c.who, as, path, r.slice(1)) : sudoList(c.vfs, c.who).length ? {} : null;
  const listed = c.who.name === "root" || !rules ? !!hit : sudoList(c.vfs, c.who).length > 0;
  const log = (x) => c.vfs.sys?.log("sudo", `${c.who.name.padStart(8)} : ${x}TTY=pts/0 ; PWD=${c.sh.cwd} ; USER=${as} ; COMMAND=${o.i || o.s ? "/bin/bash" : [path, ...r.slice(1)].join(" ")}`, { fac: "authpriv", unit: "session-412.scope", pri: x ? 1 : 5 });
  if (!hit?.np && !await auth(c, c.who, `[sudo] password for ${c.who.name}: `)) return 1;
  if (listed && !hit) {
    log("command not allowed ; ");
    c.err(`Sorry, user ${c.who.name} is not allowed to execute '${[path ?? "/bin/bash", ...r.slice(1)].join(" ")}' as ${as} on ${c.sh.host}.
`);
    c.sh.note("sudo-denied", c.who.name);
    return 1;
  }
  if (!listed) {
    log("user NOT in sudoers ; ");
    c.err(`${c.who.name} is not in the sudoers file.
This incident has been reported to the administrator.
`);
    c.sh.note("egg", "incident");
    return 1;
  }
  if (o.l) {
    c.out(`Matching Defaults entries for ${c.who.name} on ${c.sh.host}:
    env_reset, mail_badpass, secure_path=/usr/local/sbin\\:/usr/local/bin\\:/usr/sbin\\:/usr/bin\\:/sbin\\:/bin

User ${o.U ?? c.who.name} may run the following commands on ${c.sh.host}:
${(c.who.name === "root" || !rules ? ["    (ALL : ALL) ALL"] : sudoList(c.vfs, o.U && c.sh.users[o.U] ? { name: o.U, ...c.sh.users[o.U] } : c.who)).join("\n")}
`);
    c.sh.note("sudo-list", o.U ?? c.who.name);
    return 0;
  }
  const u = o.u ?? "root";
  if (!c.sh.users[u] || u === "_groups") {
    c.err(`sudo: unknown user ${u}
sudo: error initializing audit plugin sudoers_audit
`);
    return 1;
  }
  log("");
  if (o.i || o.s) {
    become(c, u, o.i);
    return 0;
  }
  if (["cd", "export", "alias", "source"].includes(r[0])) {
    c.err(`sudo: ${r[0]}: command not found
${r[0] === "cd" ? 'sudo: "cd" is a shell built-in command, it cannot be run directly.\nsudo: the -s option may be used to run a privileged shell.\nsudo: the -D option may be used to run a command in a specific directory.\n' : ""}`);
    return 1;
  }
  const s2 = c.sh.user, h2 = { ...c.sh.vars };
  c.sh.user = { name: u, ...c.sh.users[u] };
  Object.assign(c.sh.vars, { USER: u, LOGNAME: u, SUDO_USER: s2.name, PATH: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" });
  c.sh.note("sudo", r[0]);
  const F3 = c.sh.frames.length;
  try {
    if (!c.sh.find(r[0])) {
      c.err(`sudo: ${r[0]}: command not found
`);
      return 1;
    }
    return await c.sh.invoke(r, c.io);
  } finally {
    if (c.sh.frames.length === F3) {
      c.sh.user = s2;
      c.sh.vars = { ...h2, OLDPWD: c.sh.vars.OLDPWD };
    }
  }
};
function become(c, u, login = true) {
  const cwd = c.sh.cwd;
  c.sh.pushFrame("su", () => {
    c.sh.login(u);
    if (!login) c.sh.cwd = cwd;
  });
  c.sh.note("became", u);
}
cmds.su = async (c) => {
  const a = c.args.filter((x) => x !== "-" && x !== "-l");
  const u = a[0] ?? "root";
  if (!c.sh.users[u] || u === "_groups") {
    c.err(`su: user ${u} does not exist or the user entry does not contain all the required fields
`);
    return 1;
  }
  if (c.who.name !== "root") {
    const p = await c.term.ask("Password: ", { secret: true });
    if (!c.sh.users[u].password || c.sh.users[u].locked || p !== c.sh.users[u].password) {
      await c.wait(700);
      c.err("su: Authentication failure\n");
      return 1;
    }
  }
  const U2 = c.sh.users[u];
  if (U2.expire !== void 0 && U2.expire !== "" && U2.expire !== null && U2.expire * 864e5 < c.sh.now()) {
    c.err("Your account has expired; please contact your system administrator.\nsu: User account has expired\n");
    return 1;
  }
  if (/nologin|false/.test(U2.shell ?? "")) {
    c.out("This account is currently not available.\n");
    return 1;
  }
  become(c, u, c.args.includes("-") || c.args.includes("-l"));
};
var latin = (u) => {
  let s2 = "";
  for (let i = 0; i < u.length; i += 8192) s2 += String.fromCharCode(...u.subarray(i, i + 8192));
  return s2;
};
var unlatin = (s2) => Uint8Array.from(s2, (x) => x.charCodeAt(0) & 255);
var looksText = (u) => !u.some((b) => b === 0 || b > 127 && b < 160);
var decode = (u) => looksText(u) ? { data: new TextDecoder().decode(u), bin: false } : { data: latin(u), bin: true };
async function pipe(u, S3) {
  const st2 = new Blob([u]).stream().pipeThrough(S3);
  return new Uint8Array(await new Response(st2).arrayBuffer());
}
var gz = (u) => pipe(u, new CompressionStream("gzip"));
var gunz = async (u) => {
  try {
    return await pipe(u, new DecompressionStream("gzip"));
  } catch {
    return null;
  }
};
function tarBytes(ents) {
  const out = [];
  const te = new TextEncoder();
  for (const e of ents) {
    const h2 = new Uint8Array(512);
    const put3 = (s2, o, n2) => h2.set(te.encode(s2).slice(0, n2), o);
    const oct = (v, o, n2) => put3(v.toString(8).padStart(n2 - 1, "0"), o, n2);
    const b = e.node.t === "f" ? toBytes(e.node) : new Uint8Array();
    put3(e.name, 0, 100);
    oct(e.node.mode & 4095, 100, 8);
    oct(1e3, 108, 8);
    oct(1e3, 116, 8);
    oct(b.length, 124, 12);
    oct(Math.floor(e.node.m / 1e3), 136, 12);
    put3("        ", 148, 8);
    put3(e.node.t === "d" ? "5" : e.node.t === "l" ? "2" : "0", 156, 1);
    if (e.node.t === "l") put3(e.node.target, 157, 100);
    put3("ustar\x0000", 257, 8);
    put3(e.node.u, 265, 32);
    put3(e.node.g, 297, 32);
    put3(h2.reduce((a, x) => a + x, 0).toString(8).padStart(6, "0") + "\0 ", 148, 8);
    out.push(h2, b, new Uint8Array((512 - b.length % 512) % 512));
  }
  out.push(new Uint8Array(1024));
  const n = out.reduce((a, x) => a + x.length, 0), r = new Uint8Array(n);
  let p = 0;
  for (const x of out) {
    r.set(x, p);
    p += x.length;
  }
  return r;
}
function untar(u) {
  const td = new TextDecoder(), r = [];
  let p = 0;
  const str = (o, n) => td.decode(u.slice(p + o, p + o + n)).replace(/\0.*$/s, "");
  if (str(257, 5) !== "ustar") return null;
  while (p + 512 <= u.length && u[p]) {
    const size3 = parseInt(str(124, 12), 8) || 0;
    r.push({ name: str(0, 100), mode: parseInt(str(100, 8), 8), m: parseInt(str(136, 12), 8) * 1e3, type: str(156, 1), target: str(157, 100), u: str(265, 32), g: str(297, 32), data: u.slice(p + 512, p + 512 + size3), size: size3 });
    p += 512 + Math.ceil(size3 / 512) * 512;
  }
  return r;
}
var node = (c, f) => {
  const p = c.abs(f);
  c.vfs.read(p, c.who);
  return c.vfs.get(p, { who: c.who });
};
cmds.tar = async (c) => {
  const a = [...c.args];
  if (a[0] && !a[0].startsWith("-")) a[0] = "-" + a[0];
  const [o, r] = opts({ ...c, args: a }, "cxtrzjJvf:C:pk", { create: "c", extract: "x", list: "t", gzip: "z", verbose: "v", "file:": "f", "directory:": "C", "exclude:": "X" }, { code: 2 });
  if (!o.c && !o.x && !o.t) throw new Usage("tar: You must specify one of the '-Acdtrux', '--delete' or '--test-label' options\nTry 'tar --help' or 'tar --usage' for more information.", 2);
  if (!o.f) throw new Usage(o.c ? "tar: Refusing to write archive contents to terminal (missing -f option?)\ntar: Error is not recoverable: exiting now" : "tar: Refusing to read archive contents from terminal (missing -f option?)\ntar: Error is not recoverable: exiting now", 2);
  const base = o.C ? c.abs(o.C) : c.sh.cwd;
  let code = 0;
  if (o.c) {
    if (!r.length) throw new Usage("tar: Cowardly refusing to create an empty archive\nTry 'tar --help' or 'tar --usage' for more information.", 2);
    const E2 = [];
    let warned = false;
    for (const f of r) {
      const root5 = normalize(f, base);
      if (!c.vfs.tryGet(root5, { who: c.who })) {
        c.err(`tar: ${f}: Cannot stat: No such file or directory
`);
        code = 2;
        continue;
      }
      if (f[0] === "/" && !warned) {
        c.err("tar: Removing leading `/' from member names\n");
        warned = true;
      }
      for (const x of c.vfs.descend(root5, c.who)) {
        let nm = (f.replace(/\/+$/, "") + x.path.slice(root5.length)).replace(/^\/+/, "");
        if (x.path === c.abs(o.f)) {
          c.err(`tar: ${nm}: file is the archive; not dumped
`);
          continue;
        }
        if (o.X && basename(x.path).match(new RegExp("^" + o.X.replace(/\./g, "\\.").replace(/\*/g, ".*") + "$"))) continue;
        if (x.node.t === "d") nm += "/";
        if (x.node.t === "f" && !c.vfs.can(x.node, "r", c.who)) {
          c.err(`tar: ${nm}: Cannot open: Permission denied
`);
          code = 2;
          continue;
        }
        E2.push({ name: nm, node: x.node });
        if (o.v) c.out(nm + "\n");
      }
    }
    if (code) c.err("tar: Exiting with failure status due to previous errors\n");
    let b = tarBytes(E2);
    if (o.z || /\.t?gz$/.test(o.f) && o.z) b = await gz(b);
    c.vfs.write(c.abs(o.f), latin(b), c.who, { bin: true });
    c.sh.note("wrote", c.abs(o.f));
    if (!code) c.sh.note("tar-made");
    return code;
  }
  let u;
  try {
    u = toBytes(node(c, o.f));
  } catch (e) {
    if (!(e instanceof FSErr)) throw e;
    c.err(`tar: ${o.f}: Cannot open: ${e.message}
tar: Error is not recoverable: exiting now
`);
    return 2;
  }
  c.sh.note("read", c.abs(o.f));
  if (u[0] === 31 && u[1] === 139) u = await gunz(u);
  else if (o.z) {
    c.err("\ngzip: stdin: not in gzip format\ntar: Child returned status 1\ntar: Error is not recoverable: exiting now\n");
    return 2;
  }
  const E = u && untar(u);
  if (!E) {
    c.err("tar: This does not look like a tar archive\ntar: Exiting with failure status due to previous errors\n");
    return 2;
  }
  const pick2 = r.length ? E.filter((e) => r.some((f) => e.name === f || e.name.startsWith(f.replace(/\/?$/, "/")))) : E;
  for (const f of r) if (!E.some((e) => e.name.replace(/\/$/, "") === f.replace(/\/$/, ""))) {
    c.err(`tar: ${f}: Not found in archive
`);
    code = 2;
  }
  for (const e of pick2) {
    if (o.t) {
      c.out(o.v ? `${modeStr({ t: e.type === "5" ? "d" : e.type === "2" ? "l" : "f", mode: e.mode })} ${e.u}/${e.g} ${pad2(e.size, 9)} ${strftime("%F %H:%M", e.m)} ${e.name}
` : e.name + "\n");
      continue;
    }
    if (o.v) c.out(e.name + "\n");
    const p = normalize(e.name, base);
    try {
      if (e.type === "5") c.vfs.mkdir(p, c.who, { parents: true, mode: e.mode });
      else {
        if (!c.vfs.exists(dirname(p))) c.vfs.mkdir(dirname(p), c.who, { parents: true });
        if (e.type === "2") c.vfs.link(e.target, p, c.who);
        else {
          const d = decode(e.data);
          c.vfs.write(p, d.data, c.who, { bin: d.bin, mode: e.mode, m: e.m });
        }
      }
    } catch (x) {
      if (!(x instanceof FSErr)) throw x;
      c.err(`tar: ${e.name}: Cannot open: ${x.message}
`);
      code = 2;
    }
  }
  if (code && o.x) c.err("tar: Exiting with failure status due to previous errors\n");
  return code;
};
cmds.gzip = async (c) => {
  const [o, r] = opts(c, "dkcvflr123456789", { keep: "k", decompress: "d", stdout: "c", verbose: "v" });
  const un = o.d || c.name === "gunzip" || c.name === "zcat";
  if (!r.length) {
    const u = c.stdin ?? "";
    if (un) {
      const x = await gunz(unlatin(u));
      if (!x) {
        c.err("\ngzip: stdin: not in gzip format\n");
        return 1;
      }
      c.out(decode(x).data);
    } else c.out(latin(await gz(new TextEncoder().encode(u))));
    return;
  }
  let code = 0;
  for (const f of r) {
    let n;
    try {
      n = node(c, f);
    } catch (e) {
      if (!(e instanceof FSErr)) throw e;
      c.err(`gzip: ${f}: ${e.message}
`);
      code = 1;
      continue;
    }
    if (n.t === "d") {
      c.err(`gzip: ${f} is a directory -- ignored
`);
      code = 2;
      continue;
    }
    const b = toBytes(n);
    if (un) {
      const x = await gunz(b);
      if (!x) {
        c.err(`
gzip: ${f}: not in gzip format
`);
        code = 1;
        continue;
      }
      const d = decode(x);
      if (o.c || c.name === "zcat") {
        c.out(d.data);
        continue;
      }
      if (!/\.t?gz$/.test(f)) {
        c.err(`gzip: ${f}: unknown suffix -- ignored
`);
        code = 2;
        continue;
      }
      c.vfs.write(c.abs(f.replace(/\.tgz$/, ".tar").replace(/\.gz$/, "")), d.data, c.who, { bin: d.bin, mode: n.mode });
    } else {
      if (/\.gz$/.test(f)) {
        c.err(`gzip: ${f} already has .gz suffix -- unchanged
`);
        code = 2;
        continue;
      }
      const x = await gz(b);
      if (o.c) {
        c.out(latin(x));
        continue;
      }
      c.vfs.write(c.abs(f + ".gz"), latin(x), c.who, { bin: true, mode: n.mode });
      if (o.v) c.err(`${f}:	${pad2((100 - x.length / Math.max(1, b.length) * 100).toFixed(1), 5)}% -- replaced with ${f}.gz
`);
    }
    if (!o.k) c.vfs.remove(c.abs(f), c.who);
  }
  return code;
};
cmds.gunzip = cmds.gzip;
cmds.zcat = cmds.gzip;
var CRC = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
  return n >>> 0;
});
var crc = (b) => {
  let c = ~0;
  for (const x of b) c = CRC[(c ^ x) & 255] ^ c >>> 8;
  return ~c >>> 0;
};
cmds.zip = (c) => {
  const [o, r] = opts(c, "rq9e", { recurse: "r" });
  if (r.length < 2) {
    c.err("zip error: Nothing to do!\n");
    return 12;
  }
  let z = r[0];
  if (!/\.zip$/.test(z)) z += ".zip";
  const F3 = [];
  for (const f of r.slice(1)) {
    const root5 = c.abs(f);
    if (!c.vfs.exists(root5)) {
      c.out(`	zip warning: name not matched: ${f}
`);
      continue;
    }
    for (const x of c.vfs.descend(root5, c.who)) {
      if (x.depth && !o.r) break;
      const nm = f.replace(/\/$/, "") + x.path.slice(root5.length);
      if (x.node.t === "d") F3.push([nm + "/", new Uint8Array()]);
      else if (x.node.t === "f") {
        c.vfs.read(x.path, c.who);
        F3.push([nm, toBytes(x.node)]);
      }
    }
  }
  if (!F3.length) {
    c.out(`
zip error: Nothing to do! (${z})
`);
    return 12;
  }
  let out = "", cd = "";
  const le = (v, n) => {
    let s2 = "";
    for (let i = 0; i < n; i++) s2 += String.fromCharCode(v >>> 8 * i & 255);
    return s2;
  };
  for (const [nm, b] of F3) {
    const h2 = le(20, 2) + le(0, 2) + le(0, 2) + le(18944, 2) + le(23410, 2) + le(crc(b), 4) + le(b.length, 4) + le(b.length, 4) + le(nm.length, 2) + le(0, 2);
    const off = out.length;
    out += "PK" + h2 + nm + latin(b);
    cd += "PK" + le(20, 2) + h2 + le(0, 2) + le(0, 2) + le(0, 2) + le(0, 4) + le(off, 4) + nm;
    if (!o.q) c.out(`  adding: ${nm} (stored 0%)
`);
  }
  c.vfs.write(c.abs(z), out + cd + "PK" + le(0, 4) + le(F3.length, 2) + le(F3.length, 2) + le(cd.length, 4) + le(out.length, 4) + le(0, 2), c.who, { bin: true });
  c.sh.note("wrote", c.abs(z));
};
cmds.unzip = (c) => {
  const [o, r] = opts(c, "lqod:");
  let f = r[0];
  if (!f) throw new Usage("Usage: unzip [-l] [-d exdir] file[.zip]");
  if (!c.vfs.exists(c.abs(f)) && c.vfs.exists(c.abs(f + ".zip"))) f += ".zip";
  if (!c.vfs.exists(c.abs(f))) {
    c.err(`unzip:  cannot find or open ${f}, ${f}.zip or ${f}.ZIP.
`);
    return 9;
  }
  const s2 = latin(toBytes(node(c, f)));
  let p = 0;
  const L2 = [];
  const g = (o2, n) => {
    let v = 0;
    for (let i = 0; i < n; i++) v += s2.charCodeAt(p + o2 + i) * 256 ** i;
    return v;
  };
  while (s2.startsWith("PK", p)) {
    const n = g(26, 2), sz = g(18, 4), x = g(28, 2);
    L2.push([s2.slice(p + 30, p + 30 + n), s2.slice(p + 30 + n + x, p + 30 + n + x + sz)]);
    p += 30 + n + x + sz;
  }
  if (!L2.length) {
    c.err(`Archive:  ${f}
  End-of-central-directory signature not found.
`);
    return 9;
  }
  c.out(`Archive:  ${f}
`);
  if (o.l) {
    c.out("  Length      Date    Time    Name\n---------  ---------- -----   ----\n" + L2.map(([n, d]) => `${pad2(d.length, 9)}  2026-11-18 09:16   ${n}
`).join("") + `---------                     -------
${pad2(L2.reduce((a, x) => a + x[1].length, 0), 9)}                     ${L2.length} file${L2.length > 1 ? "s" : ""}
`);
    return 0;
  }
  const base = o.d ? c.abs(o.d) : c.sh.cwd;
  for (const [n, d] of L2) {
    const q = normalize(n, base);
    if (n.endsWith("/")) {
      c.vfs.mkdir(q, c.who, { parents: true });
      if (!o.q) c.out(`   creating: ${n}
`);
    } else {
      if (!c.vfs.exists(dirname(q))) c.vfs.mkdir(dirname(q), c.who, { parents: true });
      const x = decode(unlatin(d));
      c.vfs.write(q, x.data, c.who, { bin: x.bin });
      if (!o.q) c.out(` extracting: ${n}
`);
    }
  }
};
var PKGS = { tree: ["2.1.1-2", 48, "displays an indented directory tree, in color"], htop: ["3.3.0-4", 171, "interactive processes viewer"], jq: ["1.7.1-3", 65, "lightweight and flexible command-line JSON processor"], cowsay: ["3.03+dfsg2-8", 19, "configurable talking cow"], sl: ["5.02-1", 13, "correct you if you type `sl' by mistake"], ncdu: ["1.19-0.1", 48, "ncurses disk usage viewer"], tmux: ["3.4-1", 483, "terminal multiplexer"], nmap: ["7.94", 1694, "The Network Mapper"], fortune: ["1.99.1-7.3", 37, "provides fortune cookies on demand"], cmatrix: ["2.0-6", 17, 'simulates the display from "The Matrix"'], zip: ["3.0-13", 176, "Archiver for .zip files"], unzip: ["6.0-28", 175, "De-archiver for .zip files"], curl: ["8.5.0-2", 227, "command line tool for transferring data with URL syntax"], vim: ["9.1.0016-1", 1881, "Vi IMproved - enhanced vi editor"], nano: ["7.2-2", 280, "small, friendly text editor inspired by Pico"] };
cmds.apt = async (c) => {
  const [o, r] = opts(c, "yqs", { yes: "y", installed: "I", upgradable: "U" });
  const [act, ...P2] = r;
  const root5 = c.who.name === "root";
  const inst = (p) => !c.sh.missing.has(p) && c.sh.cmds[p] && c.vfs.exists("/usr/bin/" + p) || c.sh.installed?.has(p);
  if (!act) {
    c.out(`apt 2.7.14 (amd64)
Usage: apt [options] command

Most used commands:
  list - list packages based on package names
  search - search in package descriptions
  show - show package details
  install - install packages
  remove - remove packages
  update - update list of available packages
  upgrade - upgrade the system by installing/upgrading packages
`);
    return 0;
  }
  if (["update", "install", "remove", "upgrade", "purge", "autoremove"].includes(act) && !root5) {
    c.err(act === "update" ? "Reading package lists... Done\nE: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)\nE: Unable to lock directory /var/lib/apt/lists/\n" : "E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?\n");
    return 100;
  }
  const slow = async (ms) => {
    if (c.tty) await c.wait(ms);
  };
  if (act === "update") {
    const M = "http://archive.ubuntu.test/ubuntu noble";
    for (const [i, x] of ["Hit:1 " + M + " InRelease", "Get:2 " + M + "-updates InRelease [126 kB]", "Get:3 " + M + "-security InRelease [126 kB]", "Get:4 " + M + "-updates/main amd64 Packages [1,024 kB]"].entries()) {
      c.out(x + "\n");
      await slow(i ? 260 : 120);
    }
    c.out("Fetched 1,276 kB in 1s (1,204 kB/s)\nReading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\n3 packages can be upgraded. Run 'apt list --upgradable' to see them.\n");
    c.sh.aptFresh = true;
    c.sh.note("apt", "update");
    return 0;
  }
  if (act === "install" || act === "remove" || act === "purge") {
    c.out("Reading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\n");
    for (const p of P2) if (!PKGS[p]) {
      c.err(`E: Unable to locate package ${p}
`);
      return 100;
    }
    if (!P2.length) return 0;
    const rm = act !== "install";
    const todo = P2.filter((p) => rm ? inst(p) : !inst(p));
    for (const p of P2) if (!todo.includes(p)) c.out(rm ? `Package '${p}' is not installed, so not removed
` : `${p} is already the newest version (${PKGS[p][0]}).
`);
    if (!todo.length) {
      c.out("0 upgraded, 0 newly installed, 0 to remove and 3 not upgraded.\n");
      return 0;
    }
    const kb = todo.reduce((s2, p) => s2 + PKGS[p][1], 0);
    c.out(`The following ${rm ? "packages will be REMOVED" : "NEW packages will be installed"}:
  ${todo.join(" ")}
0 upgraded, ${rm ? 0 : todo.length} newly installed, ${rm ? todo.length : 0} to remove and 3 not upgraded.
${rm ? "" : `Need to get ${kb} kB of archives.
`}After this operation, ${kb * 3} kB ${rm ? "disk space will be freed" : "of additional disk space will be used"}.
`);
    if (!o.y && !/^(y|yes|)$/i.test((await c.term.ask("Do you want to continue? [Y/n] ")).trim())) {
      c.out("Abort.\n");
      return 1;
    }
    for (const p of todo) {
      if (rm) {
        c.out(`Removing ${p} (${PKGS[p][0]}) ...
`);
        c.sh.missing.add(p);
        c.sh.installed?.delete(p);
        if (c.vfs.exists("/usr/bin/" + p)) c.vfs.remove("/usr/bin/" + p, null);
        continue;
      }
      c.out(`Get:1 http://archive.ubuntu.test/ubuntu noble/universe amd64 ${p} amd64 ${PKGS[p][0]} [${PKGS[p][1]} kB]
`);
      await slow(380);
      c.out(`Selecting previously unselected package ${p}.
(Reading database ... 118432 files and directories currently installed.)
Preparing to unpack .../${p}_${PKGS[p][0]}_amd64.deb ...
Unpacking ${p} (${PKGS[p][0]}) ...
`);
      await slow(320);
      c.out(`Setting up ${p} (${PKGS[p][0]}) ...
Processing triggers for man-db (2.12.0-4build2) ...
`);
      (c.sh.installed ??= /* @__PURE__ */ new Set()).add(p);
      c.sh.missing.delete(p);
      c.vfs.put("/usr/bin/" + p, { data: ELF, bin: true, mode: 493 });
      c.sh.note("apt", "install", p);
    }
    return 0;
  }
  if (act === "search") {
    const h2 = Object.entries(PKGS).filter(([k, v]) => (k + v[2]).toLowerCase().includes((P2[0] ?? "").toLowerCase()));
    c.out("Sorting... Done\nFull Text Search... Done\n" + h2.map(([k, v]) => `${c.tty ? C.grn + k + C.r : k}/noble ${v[0]} amd64${inst(k) ? " [installed]" : ""}
  ${v[2]}

`).join(""));
    c.sh.note("apt", "search");
    return 0;
  }
  if (act === "show") {
    const v = PKGS[P2[0]];
    if (!v) {
      c.err(`N: Unable to locate package ${P2[0]}
E: No packages found
`);
      return 100;
    }
    c.out(`Package: ${P2[0]}
Version: ${v[0]}
Priority: optional
Section: universe/utils
Installed-Size: ${v[1] * 3} kB
Download-Size: ${v[1]} kB
Description: ${v[2]}

`);
    return 0;
  }
  if (act === "list") {
    c.out("Listing... Done\n" + (o.U && c.vfs.sys?.upg?.length === 0 ? "" : o.U ? "curl/noble-updates 8.5.0-2.6 amd64 [upgradable from: 8.5.0-2.4]\nopenssl/noble-updates 3.0.13-1.5 amd64 [upgradable from: 3.0.13-1.4]\ntzdata/noble-updates 2026c-0 all [upgradable from: 2026a-0]\n" : Object.entries(PKGS).filter(([k]) => !o.I || inst(k)).map(([k, v]) => `${k}/noble ${v[0]} amd64${inst(k) ? " [installed]" : ""}
`).join("")));
    return 0;
  }
  if (act === "upgrade" && c.vfs.sys?.admin) {
    const Y2 = c.vfs.sys;
    const L2 = Y2.upg ?? ["curl", "openssl", "tzdata"];
    c.out(`Reading package lists... Done
Building dependency tree... Done
Calculating upgrade... Done
${L2.length ? `The following packages will be upgraded:
  ${L2.join(" ")}
` : ""}${L2.length} upgraded, 0 newly installed, 0 to remove and 0 not upgraded.
`);
    if (!L2.length) return 0;
    if (!o.y && !/^(y|yes|)$/i.test((await c.term.ask("Do you want to continue? [Y/n] ")).trim())) {
      c.out("Abort.\n");
      return 1;
    }
    for (const p of L2) {
      c.out(`Unpacking ${p} ...
Setting up ${p} ...
`);
      await slow(260);
      const D = c.vfs.tryGet("/var/log/dpkg.log");
      if (D) D.data += `${strftime("%F %T", c.sh.now())} upgrade ${p}:amd64
`;
    }
    Y2.upg = [];
    c.sh.note("apt", "upgrade");
    return 0;
  }
  if (act === "upgrade") {
    c.out("Reading package lists... Done\nCalculating upgrade... Done\nThe following packages will be upgraded:\n  curl openssl tzdata\n3 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.\n");
    return 0;
  }
  c.err(`E: Invalid operation ${act}
`);
  return 100;
};
cmds["apt-get"] = cmds.apt;
cmds.dpkg = (c) => {
  if (c.args[0] === "-l") c.out("Desired=Unknown/Install/Remove/Purge/Hold\n||/ Name       Version          Architecture Description\n+++-==========-================-============-=================================\n" + Object.entries(PKGS).filter(([k]) => c.vfs.exists("/usr/bin/" + k)).map(([k, v]) => `ii  ${padr2(k, 10)} ${padr2(v[0], 16)} amd64        ${v[2]}
`).join(""));
  else if (c.args[0] === "-S") {
    const b = basename(c.args[1] ?? "");
    c.out(`${PKGS[b] ? b : "coreutils"}: /usr/bin/${b}
`);
  } else {
    c.err("dpkg: error: need an action option\n");
    return 2;
  }
};
var ELF = "ELF" + "\0".repeat(9) + "\0>\0\0\0\0" + "\0".repeat(40) + "/lib64/ld-linux-x86-64.so.2\0libc.so.6\0GNU\0";
var res = (c, h2) => /^\d+\.\d+\.\d+\.\d+$/.test(h2) ? h2 : c.sh.net.dns?.[h2] ?? (h2 === "localhost" || h2 === c.sh.host ? "127.0.0.1" : null);
cmds.ip = (c) => {
  const [o, r] = opts(c, "brcs46", { brief: "b" });
  const ip = c.sh.net.ip ?? "10.20.4.17";
  const k = r[0] ?? "";
  if (/^a/.test(k)) c.out(c.args.some((x) => /^-br/.test(x)) ? `lo               UNKNOWN        127.0.0.1/8 ::1/128 
eth0             UP             ${ip}/24 fe80::5054:ff:fe3a:91c4/64 
` : `1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether 52:54:00:3a:91:c4 brd ff:ff:ff:ff:ff:ff
    inet ${ip}/24 brd ${ip.replace(/\d+$/, "255")} scope global eth0
       valid_lft forever preferred_lft forever
`);
  else if (/^r/.test(k)) c.out(`default via ${ip.replace(/\d+$/, "1")} dev eth0 proto static 
${ip.replace(/\d+$/, "0")}/24 dev eth0 proto kernel scope link src ${ip} 
`);
  else if (/^l/.test(k)) c.out("1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP\n");
  else if (/^n/.test(k)) c.out(`${ip.replace(/\d+$/, "1")} dev eth0 lladdr 52:54:00:12:35:02 REACHABLE
`);
  else {
    c.err("Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\nwhere  OBJECT := { address | link | route | neigh }\n");
    return 255;
  }
};
cmds.ping = async (c) => {
  const [o, r] = opts(c, "c:i:W:q4");
  if (!r[0]) throw new Usage("ping: usage error: Destination address required", 1);
  const ip = res(c, r[0]);
  if (!ip) {
    c.err(`ping: ${r[0]}: Name or service not known
`);
    return 2;
  }
  const up = c.sh.net.up?.includes(ip) || ip.startsWith("127.") || Object.values(c.sh.net.dns ?? {}).includes(ip);
  c.out(`PING ${r[0]} (${ip}) 56(84) bytes of data.
`);
  const T4 = [];
  let n = 0;
  const max = o.c ? +o.c : Infinity;
  try {
    while (n < max) {
      n++;
      if (up) {
        const t = ip.startsWith("127") ? 0.03 : 0.3 + Math.random() * 0.5;
        T4.push(t);
        c.out(`64 bytes from ${r[0] === ip ? "" : r[0] + " ("}${ip}${r[0] === ip ? "" : ")"}: icmp_seq=${n} ttl=64 time=${t.toFixed(3)} ms
`);
      }
      if (n < max) await c.wait(+(o.i ?? 1) * 1e3);
    }
  } catch (e) {
    if (!(e instanceof Interrupt)) throw e;
  }
  c.out(`
--- ${r[0]} ping statistics ---
${n} packets transmitted, ${T4.length} received, ${Math.round((1 - T4.length / n) * 100)}% packet loss, time ${(n - 1) * 1e3}ms
` + (T4.length ? `rtt min/avg/max/mdev = ${Math.min(...T4).toFixed(3)}/${(T4.reduce((a, b) => a + b, 0) / T4.length).toFixed(3)}/${Math.max(...T4).toFixed(3)}/0.112 ms
` : ""));
  c.sh.note("ping", r[0]);
  return T4.length ? 0 : 1;
};
cmds.host = (c) => {
  const ip = res(c, c.args[0] ?? "");
  if (!ip) {
    c.out(`Host ${c.args[0]} not found: 3(NXDOMAIN)
`);
    return 1;
  }
  c.out(`${c.args[0]} has address ${ip}
`);
};
cmds.nslookup = (c) => {
  const ip = res(c, c.args[0] ?? "");
  c.out(`Server:		127.0.0.53
Address:	127.0.0.53#53

${ip ? `Non-authoritative answer:
Name:	${c.args[0]}
Address: ${ip}

` : `** server can't find ${c.args[0]}: NXDOMAIN

`}`);
  return ip ? 0 : 1;
};
cmds.dig = (c) => {
  const s2 = c.args.includes("+short"), h2 = c.args.find((x) => !/^[+@-]/.test(x) && !/^(A|MX|TXT|NS)$/.test(x)) ?? "";
  const ip = res(c, h2);
  if (s2) {
    if (ip) c.out(ip + "\n");
    return;
  }
  c.out(`
; <<>> DiG 9.18.28 <<>> ${h2}
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: ${ip ? "NOERROR" : "NXDOMAIN"}, id: 41822

;; QUESTION SECTION:
;${h2}.			IN	A
${ip ? `
;; ANSWER SECTION:
${h2}.		300	IN	A	${ip}
` : ""}
;; Query time: 2 msec
;; SERVER: 127.0.0.53#53(127.0.0.53) (UDP)

`);
};
cmds.ss = (c) => {
  const f = c.args.join("").replace(/-/g, "");
  const L2 = c.sh.net.listen ?? [];
  const p = f.includes("p") && c.who.name === "root";
  const nid = f.includes("u") === f.includes("t");
  if (f.includes("l")) c.out((nid ? padr2("Netid", 6) : "") + padr2("State", 9) + "Recv-Q Send-Q Local Address:Port  Peer Address:Port " + (f.includes("p") ? "Process" : "") + "\n" + L2.filter((x) => f.includes("u") && x.proto === "udp" || f.includes("t") && x.proto === "tcp" || !/[tu]/.test(f)).map((x) => `${nid ? padr2(x.proto, 6) : ""}${padr2(x.proto === "udp" ? "UNCONN" : "LISTEN", 9)}0      ${padr2(x.proto === "udp" ? 0 : 128, 6)} ${pad2(`${x.addr}:${x.port}`, 18)}  ${pad2(x.addr.includes("::") ? "[::]:*" : "0.0.0.0:*", 17)} ${p ? `users:(("${x.name}",pid=${x.pid},fd=3))` : ""}
`).join(""));
  else {
    const me = c.sh.net.ip ?? "10.20.4.17";
    const E = [{ local: `${me}:22`, peer: "10.20.4.31:51544", name: "sshd", pid: 2412 }, ...(c.sh.net.conns ?? []).filter((x) => c.sh.procs.get(x.pid))];
    c.out(padr2("State", 7) + "Recv-Q Send-Q " + pad2("Local Address:Port", 22) + " " + pad2("Peer Address:Port", 22) + (f.includes("p") ? " Process" : "") + "\n" + E.map((x) => `ESTAB  0      0      ${pad2(x.local, 22)} ${pad2(x.peer, 22)}${p ? ` users:(("${x.name}",pid=${x.pid},fd=5))` : ""}
`).join(""));
  }
};
cmds.traceroute = async (c) => {
  const h2 = c.args.at(-1) ?? "", ip = res(c, h2);
  if (!ip) {
    c.err(`${h2}: Name or service not known
`);
    return 2;
  }
  c.out(`traceroute to ${h2} (${ip}), 30 hops max, 60 byte packets
`);
  const me = c.sh.net.ip ?? "10.20.4.17", gw = me.replace(/\d+$/, "1");
  const H2 = ip.replace(/\d+$/, "1") === gw ? [[h2, ip]] : [["_gateway", gw], [h2, ip]];
  for (let i = 0; i < H2.length; i++) {
    await c.wait(200);
    c.out(` ${i + 1}  ${H2[i][0]} (${H2[i][1]})  ${(0.3 + i * 0.4).toFixed(3)} ms  ${(0.31 + i * 0.4).toFixed(3)} ms  ${(0.29 + i * 0.4).toFixed(3)} ms
`);
  }
};
var fetchUrl = (c, u) => {
  if (!/^\w+:\/\//.test(u)) u = "http://" + u;
  const m = /^(\w+):\/\/([^/:?]+)(?::(\d+))?([^#]*)/.exec(u);
  if (!m) return { e: 3 };
  const [, proto, h2, , path] = m;
  const ip = res(c, h2);
  if (!ip) return { e: 6, h: h2 };
  const port = +(m[3] ?? (proto === "https" ? 443 : 80));
  const fw = ip === "127.0.0.1" && c.sh.net.fwd?.[port];
  const N3 = fw ? fw.R.net ?? {} : c.sh.net, H2 = fw ? fw.host : h2, Pt = fw ? fw.port : port;
  const mine = fw || ip === "127.0.0.1" || ip === c.sh.net.ip;
  if (mine && !(N3.listen ?? []).some((x) => x.port === Pt && x.proto !== "udp")) return { e: 7, h: h2, port };
  const k = `${proto}://${H2}${Pt === 80 || Pt === 443 ? "" : ":" + Pt}${path || "/"}`;
  const hit = N3.http?.[k] ?? (mine ? N3.http?.[k.replace(H2, "localhost")] : void 0);
  const site = Object.keys(N3.http ?? {}).some((x) => x.startsWith(k.slice(0, k.indexOf("/", 8) + 1)) || mine && x.startsWith(k.replace(H2, "localhost").slice(0, k.replace(H2, "localhost").indexOf("/", 8) + 1)));
  if (!hit && !site) return { e: 7, h: h2, port: m[3] ?? (proto === "https" ? 443 : 80) };
  return { h: h2, path: path || "/", proto, status: hit?.status ?? (hit ? 200 : 404), headers: { Server: "nginx/1.24.0 (Ubuntu)", Date: strftime("%a, %d %b %Y %H:%M:%S GMT", c.sh.now()), "Content-Type": hit?.type ?? "text/html", "Content-Length": (hit ? hit.body : N404).length, Connection: "keep-alive", ...hit?.headers }, body: hit ? hit.body : N404, bin: hit?.bin };
};
var N404 = "<html>\n<head><title>404 Not Found</title></head>\n<body>\n<center><h1>404 Not Found</h1></center>\n<hr><center>nginx/1.24.0 (Ubuntu)</center>\n</body>\n</html>\n";
var REASON = { 200: "OK", 301: "Moved Permanently", 302: "Found", 403: "Forbidden", 404: "Not Found", 418: "I'm a teapot", 500: "Internal Server Error" };
cmds.curl = async (c) => {
  const [o, r] = opts(c, "o:OIsSLivX:d:H:fkA:u:w:", { head: "I", silent: "s", location: "L", include: "i", verbose: "v", "output:": "o", "request:": "X", "data:": "d", "header:": "H", fail: "f", "user-agent:": "A" }, { code: 2 });
  if (!r.length) throw new Usage("curl: try 'curl --help' or 'curl --manual' for more information", 2);
  let u = r[0], a = fetchUrl(c, u);
  for (let i = 0; o.L && a.headers?.Location && i < 5; i++) a = fetchUrl(c, a.headers.Location);
  if (a.e) {
    if (!o.s || o.S) c.err(a.e === 6 ? `curl: (6) Could not resolve host: ${a.h}
` : a.e === 7 ? `curl: (7) Failed to connect to ${a.h} port ${a.port} after 3 ms: Couldn't connect to server
` : "curl: (3) URL rejected: Malformed input to a URL function\n");
    return a.e;
  }
  c.sh.note("http", u, a.status);
  const H2 = `HTTP/1.1 ${a.status} ${REASON[a.status] ?? ""}
` + Object.entries(a.headers).map(([k, v]) => `${k}: ${v}
`).join("") + "\n";
  if (o.v) c.err(`*   Trying ${res(c, a.h)}:80...
* Connected to ${a.h} (${res(c, a.h)}) port 80
> ${o.X ?? (o.I ? "HEAD" : o.d ? "POST" : "GET")} ${a.path} HTTP/1.1
> Host: ${a.h}
> User-Agent: ${o.A ?? "curl/8.5.0"}
> Accept: */*
>
` + H2.split("\n").filter(Boolean).map((l) => "< " + l + "\n").join("") + "<\n");
  if (o.f && a.status >= 400) {
    c.err(`curl: (22) The requested URL returned error: ${a.status}
`);
    return 22;
  }
  const file = o.O ? basename(a.path.split("?")[0]) : o.o;
  const body = o.I ? H2 : (o.i ? H2 : "") + a.body;
  if (o.O && !file) {
    c.err("curl: Remote file name has no length!\n");
    return 23;
  }
  if (file) {
    c.vfs.write(c.abs(file), body, c.who, { bin: !!a.bin });
    c.sh.note("wrote", c.abs(file));
    if (!o.s) c.err(`  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100 ${pad2(a.body.length, 5)}  100 ${pad2(a.body.length, 5)}    0     0  48210      0 --:--:-- --:--:-- --:--:-- 48321
`);
  } else if (a.bin && c.tty) {
    c.err('Warning: Binary output can mess up your terminal. Use "--output -" to tell curl to output it to your terminal anyway, or consider "--output <FILE>" to save to a file.\n');
    return 23;
  } else c.out(body);
  if (o.w) c.out(o.w.replace(/%\{http_code\}/g, a.status).replace(/\\n/g, "\n"));
};
cmds.wget = async (c) => {
  const [o, r] = opts(c, "O:qcP:", { quiet: "q", "output-document:": "O" });
  if (!r.length) throw new Usage("wget: missing URL\nUsage: wget [OPTION]... [URL]...\n\nTry `wget --help' for more options.");
  const u = /^\w+:/.test(r[0]) ? r[0] : "http://" + r[0];
  const a = fetchUrl(c, u);
  const say = (s2) => {
    if (!o.q) c.err(s2);
  };
  say(`--${strftime("%F %T", c.sh.now())}--  ${u}
`);
  if (a.e) {
    say(a.e === 6 ? `Resolving ${a.h} (${a.h})... failed: Name or service not known.
wget: unable to resolve host address '${a.h}'
` : `Connecting to ${a.h}... failed: Connection refused.
`);
    return 4;
  }
  c.sh.note("http", u, a.status);
  say(`Resolving ${a.h} (${a.h})... ${res(c, a.h)}
Connecting to ${a.h} (${a.h})|${res(c, a.h)}|:80... connected.
HTTP request sent, awaiting response... ${a.status} ${REASON[a.status]}
`);
  if (a.status >= 400) {
    say(`${strftime("%F %T", c.sh.now())} ERROR ${a.status}: ${REASON[a.status]}.
`);
    return 8;
  }
  let f = o.O ?? (basename(a.path.split("?")[0]) || "index.html");
  if (f === "/") f = "index.html";
  if (!o.O) {
    const b = f;
    for (let i = 1; c.vfs.exists(c.abs(f)); i++) f = `${b}.${i}`;
  }
  if (o.P) f = o.P + "/" + f;
  say(`Length: ${a.body.length} (${human(a.body.length)}) [${a.headers["Content-Type"]}]
Saving to: '${f}'

`);
  if (c.tty && !o.q) await c.wait(250);
  c.vfs.write(c.abs(f), a.body, c.who, { bin: !!a.bin });
  c.sh.note("wrote", c.abs(f));
  say(`${padr2(f.slice(0, 20), 20)}100%[===================>] ${pad2(human(a.body.length), 7)}  --.-KB/s    in 0s

${strftime("%F %T", c.sh.now())} (42.1 MB/s) - '${f}' saved [${a.body.length}/${a.body.length}]

`);
};
cmds.nano = async (c) => {
  const f = c.args.filter((a) => !/^[-+]/.test(a))[0];
  if (!c.term?.nano) return 1;
  const p = f && c.abs(f);
  if (p && c.vfs.tryGet(p, { who: c.who })?.t === "d") {
    c.err(`"${f}" is a directory
`);
    return 1;
  }
  await c.term.nano(p, f, c);
};
cmds.vim = async (c) => {
  const f = c.args.filter((a) => !/^[-+]/.test(a))[0];
  if (!c.term?.vim) return 1;
  await c.term.vim(f && c.abs(f), f, c);
};
cmds.vi = cmds.vim;
cmds.sl = async (c) => {
  c.sh.note("egg", "sl");
  await c.term.train?.();
};
cmds.cowsay = (c) => {
  const m = (c.args.join(" ") || c.stdin?.trim() || "Moo?").match(/.{1,38}(\s|$)|.{1,38}/g).map((x) => x.trim());
  const w2 = Math.max(...m.map((x) => x.length));
  c.out(` ${"_".repeat(w2 + 2)}
${m.map((x, i) => m.length === 1 ? `< ${x.padEnd(w2)} >` : `${i === 0 ? "/" : i === m.length - 1 ? "\\" : "|"} ${x.padEnd(w2)} ${i === 0 ? "\\" : i === m.length - 1 ? "/" : "|"}`).join("\n")}
 ${"-".repeat(w2 + 2)}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||
`);
  c.sh.note("egg", "cowsay");
};
var F2 = ["There is no cloud. It is just someone else's computer.", "To understand recursion, first understand recursion.", "It is not DNS.\nThere is no way it is DNS.\nIt was DNS.", "A backup you have never restored is a rumour.", "The S in IoT stands for security.", "Works on my machine. Ship the machine.", "Passwords are like underwear: change them, do not share them, and keep them off your desk.", "chmod 777 fixes everything, including your weekend plans."];
var fi = 0;
cmds.fortune = (c) => {
  c.out(F2[fi++ % F2.length] + "\n");
  c.sh.note("egg", "fortune");
};
cmds.cmatrix = async (c) => {
  c.sh.note("egg", "cmatrix");
  await c.term.matrix?.();
};
cmds.make = (c) => {
  if (c.args.join(" ") === "me a sandwich") {
    if (c.who.name === "root") {
      c.out("Okay.\n");
      c.sh.note("egg", "sandwich");
    } else c.out("What? Make it yourself.\n");
    return 0;
  }
  c.err(c.args[0] ? `make: *** No rule to make target '${c.args[0]}'.  Stop.
` : "make: *** No targets specified and no makefile found.  Stop.\n");
  return 2;
};
cmds["xdg-open"] = (c) => {
  const f = c.args[0];
  if (!f) throw new Usage("xdg-open: no file or URL given");
  const t = /^https?:/.test(f) ? f : c.vfs.read(c.abs(f), c.who);
  const m = /https?:\/\/\S+/.exec(t);
  if (!m) {
    c.err("xdg-open: no application knows how to open this\n");
    return 4;
  }
  c.sh.note("open-link", m[0]);
};
cmds.ed = (c) => {
  c.out("?\n");
  c.err("(ed: this is all it ever says. Try nano or vim.)\n");
  return 1;
};
for (const n of ["reboot", "shutdown", "poweroff", "halt"]) cmds[n] = (c) => {
  if (c.who.name !== "root") {
    c.err(`${n}: Only root can do that. Try: sudo ${n}
`);
    return 1;
  }
  c.out("The system is going down now!\n...\nJust kidding. Other people are working on this server.\nTo start this lab again, use Reset at the top.\n");
  return 0;
};
cmds.emacs = (c) => {
  c.out("emacs is a great operating system. It just lacks a decent editor.\nTry nano or vim.\n");
  c.sh.note("egg", "emacs");
};
function installBinaries(vfs, missing = [], builtins) {
  const skip = /* @__PURE__ */ new Set([...missing, ".", "[", ":"]);
  for (const k of Object.keys(cmds)) {
    if (skip.has(k) || builtins.has(k) && !["echo", "pwd", "test", "true", "false", "printf", "kill"].includes(k)) continue;
    vfs.put("/usr/bin/" + k, { data: ELF + k, bin: true, mode: k === "sudo" || k === "su" || k === "passwd" ? 2541 : 493, mtime: Date.UTC(2026, 3, 8) });
  }
}

// src/core/md5.js
var K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0);
var R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
function md5(bytes) {
  const n = bytes.length, len = (n + 72 >> 6) * 64 || 64, b = new Uint8Array(len);
  b.set(bytes);
  b[n] = 128;
  const dv = new DataView(b.buffer);
  dv.setUint32(len - 8, n * 8 >>> 0, true);
  dv.setUint32(len - 4, Math.floor(n / 2 ** 29), true);
  let a0 = 1732584193, b0 = 4023233417 | 0, c0 = 2562383102 | 0, d0 = 271733878;
  for (let o = 0; o < len; o += 64) {
    let A2 = a0, B = b0, C2 = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      const q = i >> 4;
      let F3, g;
      if (q === 0) {
        F3 = B & C2 | ~B & D;
        g = i;
      } else if (q === 1) {
        F3 = D & B | ~D & C2;
        g = (5 * i + 1) % 16;
      } else if (q === 2) {
        F3 = B ^ C2 ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F3 = C2 ^ (B | ~D);
        g = 7 * i % 16;
      }
      F3 = F3 + A2 + K[i] + dv.getInt32(o + g * 4, true) | 0;
      A2 = D;
      D = C2;
      C2 = B;
      const r = R[q * 4 + i % 4];
      B = B + (F3 << r | F3 >>> 32 - r) | 0;
    }
    a0 = a0 + A2 | 0;
    b0 = b0 + B | 0;
    c0 = c0 + C2 | 0;
    d0 = d0 + D | 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((v, i) => out.setInt32(i * 4, v, true));
  return [...new Uint8Array(out.buffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// src/core/commands-text.js
var bytesOf = (s2) => new TextEncoder().encode(s2).length;
function rx(src, { ext = false, fixed = false, i = false, flags = "" } = {}) {
  if (fixed) src = src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  else {
    let o = "", k = 0;
    while (k < src.length) {
      const c = src[k];
      if (c === "[") {
        let j = k + 1;
        if (src[j] === "^") j++;
        if (src[j] === "]") j++;
        while (j < src.length && src[j] !== "]") {
          if (src[j] === "[" && src[j + 1] === ":") j = src.indexOf(":]", j) + 1;
          j++;
        }
        if (j >= src.length) throw new Usage("grep: Unmatched [, [^, [:, [., or [=", 2);
        o += "[" + posix(src.slice(k + 1, j)).replace(/\\(?![sdw\][-])/g, "\\\\").replace(/^(\^?)\]/, "$1\\]") + "]";
        k = j + 1;
        continue;
      }
      if (c === "\\") {
        const d = src[k + 1] ?? "";
        k += 2;
        if (!ext && "(){}|+?".includes(d) && d) o += d;
        else if (d === "<" || d === ">") o += "\\b";
        else o += "\\" + d;
        continue;
      }
      if (!ext && "(){}|+?".includes(c)) o += "\\" + c;
      else if (!ext && c === "*" && (o === "" || o === "^")) o += "\\*";
      else o += c;
      k++;
    }
    src = o;
  }
  try {
    return new RegExp(src, flags + (i ? "i" : ""));
  } catch {
    throw new Usage("Invalid regular expression", 2);
  }
}
cmds.cat = (c) => {
  const [o, r] = opts(c, "nbsAETv", { number: "n", "number-nonblank": "b", "squeeze-blank": "s", "show-all": "A" });
  const src = c.input(r);
  if (o.A) o.E = o.T = true;
  let n = 0, blank2 = false;
  for (const { text } of src) {
    if (!(o.n || o.b || o.s || o.E || o.T)) {
      c.out(text);
      continue;
    }
    for (let l of lines(text)) {
      if (o.s && l === "" && blank2) continue;
      blank2 = l === "";
      if (o.T) l = l.replace(/\t/g, "^I").replace(/\r/g, "^M");
      c.out(((o.b ? l !== "" : o.n) ? String(++n).padStart(6) + "	" : "") + l + (o.E ? "$" : "") + "\n");
    }
  }
  return src.bad;
};
cmds.tac = (c) => {
  const s2 = c.input(c.args);
  for (const { text } of s2) c.out(lines(text).reverse().map((l) => l + "\n").join(""));
  return s2.bad;
};
cmds.rev = (c) => {
  const s2 = c.input(c.args);
  for (const { text } of s2) c.out(lines(text).map((l) => [...l].reverse().join("") + "\n").join(""));
  return s2.bad;
};
var headTail = (tail) => async (c) => {
  const args2 = c.args.map((a, i) => /^-\d+$/.test(a) && !/^-[nc]$/.test(c.args[i - 1] ?? "") ? "-n" + a.slice(1) : a);
  const [o, r] = opts({ ...c, args: args2 }, "n:c:qvfF", { "lines:": "n", "bytes:": "c", follow: "f" });
  const raw = String(o.n ?? "10"), N3 = parseInt(raw.replace("+", ""), 10);
  if (Number.isNaN(N3)) throw new Usage(`${c.name}: invalid number of lines: '${o.n}'`);
  const s2 = c.input(r);
  let first = true;
  for (const { name, text, path } of s2) {
    if ((s2.length > 1 || o.v) && !o.q) c.out(`${first ? "" : "\n"}==> ${name === "-" ? "standard input" : name} <==
`);
    first = false;
    if (o.c) {
      const k = +o.c;
      c.out(tail ? text.slice(-k) : text.slice(0, k));
      continue;
    }
    const L2 = lines(text);
    const pick2 = tail ? raw[0] === "+" ? L2.slice(N3 - 1) : N3 ? L2.slice(-N3) : [] : N3 < 0 ? L2.slice(0, N3) : L2.slice(0, N3);
    c.out(pick2.map((l) => l + "\n").join(""));
    if (tail && (o.f || o.F) && path) {
      let seen = text.length;
      for (; ; ) {
        await c.wait(400);
        const now = c.vfs.read(path, c.who);
        if (now.length > seen) c.out(now.slice(seen));
        seen = now.length;
      }
    }
  }
  return s2.bad;
};
cmds.head = headTail(false);
cmds.tail = headTail(true);
cmds.less = async (c) => {
  const [, r] = opts(c, "NSRiFX");
  if (!r.length && c.stdin == null) {
    c.err('Missing filename ("less --help" for help)\n');
    return 1;
  }
  const s2 = c.input(r);
  if (!s2.length) return 1;
  const t = s2.map((x) => x.text).join("");
  if (c.tty && c.term) await c.term.pager(t, { title: r[0] ?? "(standard input)", numbers: c.args.includes("-N") });
  else c.out(t);
  return s2.bad;
};
cmds.more = cmds.less;
cmds.wc = (c) => {
  const [o, r] = opts(c, "lwcmL", { lines: "l", words: "w", bytes: "c", chars: "m" });
  const all = !(o.l || o.w || o.c || o.m || o.L);
  const s2 = c.input(r);
  const rows = s2.map(({ name, text }) => ({ name, l: (text.match(/\n/g) || []).length, w: (text.match(/\S+/g) || []).length, c: bytesOf(text), m: [...text].length, L: Math.max(0, ...lines(text).map((x) => x.length)) }));
  if (rows.length > 1) rows.push(rows.reduce((a, b) => ({ name: "total", l: a.l + b.l, w: a.w + b.w, c: a.c + b.c, m: a.m + b.m, L: Math.max(a.L, b.L) })));
  const keys = ["l", "w", "m", "c", "L"].filter((k) => o[k] || all && k !== "m" && k !== "L");
  const single = keys.length === 1 && rows.length === 1;
  const w2 = r.length || single ? Math.max(1, ...rows.flatMap((x) => keys.map((k) => String(x[k]).length))) : 7;
  c.out(rows.map((x) => keys.map((k) => String(x[k]).padStart(single ? 0 : w2)).join(" ") + (x.name === "-" ? "" : " " + x.name) + "\n").join(""));
  return s2.bad;
};
cmds.nl = (c) => {
  const [o, r] = opts(c, "b:w:");
  const s2 = c.input(r);
  let n = 0;
  for (const { text } of s2) c.out(lines(text).map((l) => (l || o.b === "a" ? String(++n).padStart(+(o.w ?? 6)) + "	" + l : " ".repeat(+(o.w ?? 6) + 1) + l) + "\n").join(""));
  return s2.bad;
};
cmds.fold = (c) => {
  const [o, r] = opts(c, "w:s");
  const w2 = +(o.w ?? 80), s2 = c.input(r);
  for (const { text } of s2) for (let l of lines(text)) {
    while (l.length > w2) {
      let k = w2;
      if (o.s) {
        const sp = l.lastIndexOf(" ", w2 - 1);
        if (sp > 0) k = sp + 1;
      }
      c.out(l.slice(0, k) + "\n");
      l = l.slice(k);
    }
    c.out(l + "\n");
  }
  return s2.bad;
};
cmds.grep = (c) => {
  const a0 = c.args;
  const args2 = a0.map((a) => /^-\d+$/.test(a) ? "-C" + a.slice(1) : a);
  const [o, r] = opts({ ...c, args: args2 }, "ivnclLrRwxqohHsEFGPaA:B:C:m:e:f:I", { "ignore-case": "i", "invert-match": "v", "line-number": "n", count: "c", "files-with-matches": "l", recursive: "r", "word-regexp": "w", "only-matching": "o", quiet: "q", color: "color", "color:": "color", "include:": "inc", "exclude:": "exc", "exclude-dir:": "exd", "extended-regexp": "E", "fixed-strings": "F", "max-count:": "m", "no-filename": "h", "context:": "C", "after-context:": "A", "before-context:": "B" }, { code: 2 });
  let pats = o.e !== void 0 ? [o.e] : o.f ? lines(c.vfs.read(c.abs(o.f), c.who)) : null;
  if (!pats) {
    if (!r.length) throw new Usage("Usage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information.", 2);
    pats = r.shift().split("\n");
  }
  const ext = o.E || o.P || c.name === "egrep";
  const res2 = pats.map((p) => {
    let re = rx(p, { ext, fixed: o.F || c.name === "fgrep", i: o.i, flags: "g" });
    if (o.w) re = new RegExp(`(?<!\\w)(?:${re.source})(?!\\w)`, re.flags);
    if (o.x) re = new RegExp(`^(?:${re.source})$`, re.flags);
    return re;
  });
  const rec = o.r || o.R;
  const col = c.tty && o.color !== "never" || o.color === "always";
  let code = 1, bad = 0;
  const src = [];
  c.sh.note("grep", pats.join("|"));
  if (rec) {
    for (const f of r.length ? r : ["."]) {
      const root5 = c.abs(f);
      if (!c.vfs.exists(root5)) {
        c.err(`grep: ${f}: No such file or directory
`);
        bad = 2;
        continue;
      }
      const lab = (p) => f === "." && !r.length ? p.slice(root5.length + 1) : f.replace(/\/$/, "") + p.slice(root5.length);
      for (const x of c.vfs.descend(root5, c.who, 0, (p) => {
        if (!o.s) c.err(`grep: ${lab(p)}: Permission denied
`);
        bad = 2;
      })) {
        if (x.node.t !== "f") continue;
        const bn = basename(x.path);
        if (o.inc && !globStr(o.inc).test(bn)) continue;
        if (o.exc && globStr(o.exc).test(bn)) continue;
        if (o.exd && x.path.slice(root5.length).split("/").some((d) => globStr(o.exd).test(d))) continue;
        try {
          src.push({ name: lab(x.path), text: c.vfs.read(x.path, c.who), bin: x.node.bin, path: x.path });
        } catch (e) {
          if (!o.s) c.err(`grep: ${lab(x.path)}: ${e.message}
`);
          bad = 2;
        }
      }
    }
  } else {
    for (const f of r) {
      const n = c.vfs.tryGet(c.abs(f), { who: c.who });
      if (n?.t === "d") {
        c.err(`grep: ${f}: Is a directory
`);
        bad = 2;
      }
    }
    const s2 = c.input(r.filter((f) => c.vfs.tryGet(c.abs(f), { who: c.who })?.t !== "d").length || !r.length ? r.filter((f) => c.vfs.tryGet(c.abs(f), { who: c.who })?.t !== "d") : ["/dev/null_"]);
    if (s2.bad) bad = 2;
    src.push(...r.length && !s2.length ? [] : s2);
  }
  const label = !o.h && (o.H || rec || r.length > 1);
  const A2 = +(o.A ?? o.C ?? 0), B = +(o.B ?? o.C ?? 0);
  let any = false;
  for (const { name, text, bin } of src) {
    const L2 = lines(text);
    const hits = [];
    for (let i = 0; i < L2.length; i++) {
      const m = res2.some((re) => {
        re.lastIndex = 0;
        return re.test(L2[i]);
      });
      if (m !== !!o.v) {
        hits.push(i);
        if (o.m && hits.length >= +o.m) break;
      }
    }
    if (hits.length) {
      code = 0;
    }
    if (o.q) continue;
    const nm = name === "-" ? "(standard input)" : name;
    const pre = (i, ch) => (label ? col ? C.mag + nm + C.r + C.cyn + ch + C.r : nm + ch : "") + (o.n ? col ? C.grn + (i + 1) + C.r + C.cyn + ch + C.r : i + 1 + ch : "");
    if (o.l) {
      if (hits.length) c.out(nm + "\n");
      continue;
    }
    if (o.L) {
      if (!hits.length) c.out(nm + "\n");
      continue;
    }
    if (o.c) {
      c.out((label ? nm + ":" : "") + hits.length + "\n");
      continue;
    }
    if (bin && hits.length && !o.a) {
      c.out(`grep: ${nm}: binary file matches
`);
      continue;
    }
    if (o.o) {
      for (const i of hits) for (const re of res2) for (const m of L2[i].matchAll(new RegExp(re.source, re.flags))) if (m[0]) c.out(pre(i, ":") + (col ? C.red + m[0] + C.r : m[0]) + "\n");
      continue;
    }
    const H2 = new Set(hits);
    let lastP = -1;
    const paint = (s2) => {
      if (!col || o.v) return s2;
      for (const re of res2) s2 = s2.replace(re, (m) => m ? C.red + m + C.r : m);
      return s2;
    };
    if (!A2 && !B) c.out(hits.map((i) => pre(i, ":") + paint(L2[i]) + "\n").join(""));
    else for (const i of hits) {
      for (let k = Math.max(0, i - B); k <= Math.min(L2.length - 1, i + A2); k++) {
        if (k <= lastP) continue;
        if (lastP >= 0 && k > lastP + 1 || lastP < 0 && any) c.out((col ? C.cyn : "") + "--" + (col ? C.r : "") + "\n");
        c.out(H2.has(k) ? pre(k, ":") + paint(L2[k]) + "\n" : pre(k, "-") + L2[k] + "\n");
        lastP = k;
        any = true;
      }
    }
  }
  return code === 0 ? 0 : bad || code;
};
cmds.egrep = cmds.grep;
cmds.fgrep = cmds.grep;
var numv = (s2) => {
  const m = /^\s*(-?\d*\.?\d+)/.exec(s2);
  return m ? +m[1] : 0;
};
var humv = (s2) => {
  const m = /^\s*(-?\d*\.?\d+)([KMGTP]?)/i.exec(s2);
  return m ? +m[1] * 1024 ** ("KMGTP".indexOf((m[2] || "").toUpperCase()) + 1 || 0) : 0;
};
cmds.sort = (c) => {
  const [o, r] = opts(c, "nrufhVbk:t:o:cM", { "numeric-sort": "n", reverse: "r", unique: "u", "ignore-case": "f", "human-numeric-sort": "h", "key:": "k", "field-separator:": "t", "output:": "o", "version-sort": "V" }, { code: 2 });
  const s2 = c.input(r);
  let L2 = s2.flatMap((x) => lines(x.text));
  const k = o.k && /^(\d+)(?:\.\d+)?([a-zA-Z]*)(?:,(\d+)([a-zA-Z]*))?$/.exec(o.k);
  if (o.k && !k) throw new Usage(`sort: invalid number at field start: invalid count at start of '${o.k}'`, 2);
  const mods = k ? k[2] + (k[4] ?? "") : "";
  const num = o.n || /n/.test(mods), hum = o.h || /h/.test(mods), rev = o.r || /r/.test(mods);
  const key = (l) => {
    if (!k) return l;
    const f = o.t ? l.split(o.t === "\\t" ? "	" : o.t) : l.trim().split(/\s+/);
    return f.slice(+k[1] - 1, k[3] ? +k[3] : void 0).join(o.t ?? " ");
  };
  const norm = (x) => x.toLowerCase().replace(/[^a-z0-9]/gi, "");
  const txt = (a, b) => {
    const x = norm(a), y = norm(b);
    return x < y ? -1 : x > y ? 1 : a < b ? 1 : a > b ? -1 : 0;
  };
  const ipv = (x) => x.split(/(\d+)/).map((t2) => /^\d+$/.test(t2) ? t2.padStart(12, "0") : t2).join("");
  const cmp = (a, b) => {
    const x = key(a), y = key(b);
    return num ? numv(x) - numv(y) : hum ? humv(x) - humv(y) : o.V ? ipv(x) < ipv(y) ? -1 : ipv(x) > ipv(y) ? 1 : 0 : o.f ? txt(x.toLowerCase(), y.toLowerCase()) : txt(x, y);
  };
  if (o.c) {
    for (let i = 1; i < L2.length; i++) if (cmp(L2[i - 1], L2[i]) > 0) {
      c.err(`sort: ${r[0] ?? "-"}:${i + 1}: disorder: ${L2[i]}
`);
      return 1;
    }
    return 0;
  }
  L2.sort((a, b) => (rev ? -1 : 1) * (cmp(a, b) || 0) || (k || num || hum ? (rev ? -1 : 1) * txt(a, b) : 0));
  if (o.u) L2 = L2.filter((l, i) => !i || cmp(L2[i - 1], l) !== 0);
  const t = L2.map((l) => l + "\n").join("");
  if (o.o) c.vfs.write(c.abs(o.o), t, c.who);
  else c.out(t);
  return s2.bad ? 2 : 0;
};
cmds.uniq = (c) => {
  const [o, r] = opts(c, "cduif:", { count: "c", repeated: "d", unique: "u", "ignore-case": "i" });
  const s2 = c.input(r.slice(0, 1));
  const g = [];
  const K2 = (l) => {
    if (o.f) l = l.trim().split(/\s+/).slice(+o.f).join(" ");
    return o.i ? l.toLowerCase() : l;
  };
  for (const l of lines(s2[0]?.text ?? "")) if (g.length && K2(g.at(-1)[0]) === K2(l)) g.at(-1)[1]++;
  else g.push([l, 1]);
  c.out(g.filter(([, n]) => (!o.d || n > 1) && (!o.u || n === 1)).map(([l, n]) => (o.c ? String(n).padStart(7) + " " : "") + l + "\n").join(""));
  return s2.bad;
};
var ranges = (c, spec) => {
  const R4 = spec.split(",").map((p) => {
    const m = /^(\d*)(-?)(\d*)$/.exec(p);
    if (!m || !m[1] && !m[3]) throw new Usage(`cut: invalid field range
Try 'cut --help' for more information.`);
    return m[2] ? [+(m[1] || 1), +(m[3] || Infinity)] : [+m[1], +m[1]];
  });
  if (R4.some(([a]) => a === 0)) throw new Usage("cut: fields are numbered from 1\nTry 'cut --help' for more information.");
  return (i) => R4.some(([a, b]) => i >= a && i <= b);
};
cmds.cut = (c) => {
  const [o, r] = opts(c, "d:f:c:b:s", { "delimiter:": "d", "fields:": "f", "characters:": "c", "output-delimiter:": "od", complement: "comp", "only-delimited": "s" });
  const spec = o.f ?? o.c ?? o.b;
  if (!spec) throw new Usage("cut: you must specify a list of bytes, characters, or fields\nTry 'cut --help' for more information.");
  if (o.d && o.d.length > 1) throw new Usage("cut: the delimiter must be a single character\nTry 'cut --help' for more information.");
  const on0 = ranges(c, spec), on3 = o.comp ? (i) => !on0(i) : on0, d = o.d ?? "	";
  const s2 = c.input(r);
  for (const { text } of s2) c.out(lines(text).filter((l) => !(o.f && o.s && !l.includes(d))).map((l) => (o.f ? l.includes(d) ? l.split(d).filter((_, i) => on3(i + 1)).join(o.od ?? d) : l : [...l].filter((_, i) => on3(i + 1)).join("")) + "\n").join(""));
  return s2.bad;
};
cmds.paste = (c) => {
  const [o, r] = opts(c, "d:s");
  const s2 = c.input(r), d = o.d ?? "	";
  const cols = s2.map((x) => lines(x.text));
  if (o.s) c.out(cols.map((x) => x.join(d) + "\n").join(""));
  else c.out(Array.from({ length: Math.max(0, ...cols.map((x) => x.length)) }, (_, i) => cols.map((x) => x[i] ?? "").join(d) + "\n").join(""));
  return s2.bad;
};
cmds.tr = (c) => {
  const [o, r] = opts(c, "dscC", { delete: "d", "squeeze-repeats": "s", complement: "c" });
  if (!r.length) throw new Usage("tr: missing operand\nTry 'tr --help' for more information.");
  if (r.length < 2 && !o.d && !o.s) throw new Usage(`tr: missing operand after '${r[0]}'
Two strings must be given when translating.
Try 'tr --help' for more information.`);
  const set = (s2) => {
    s2 = s2.replace(/\[:(\w+):\]/g, (_, n) => ({ lower: "a-z", upper: "A-Z", digit: "0-9", alpha: "A-Za-z", alnum: "A-Za-z0-9", space: " 	\n\r\f\v", blank: " 	", punct: "!-/:-@[-`{-~" })[n] ?? "").replace(/\\n/g, "\n").replace(/\\t/g, "	").replace(/\\r/g, "\r").replace(/\\\\/g, "\\");
    const a = [...s2], out2 = [];
    for (let i = 0; i < a.length; i++) if (a[i + 1] === "-" && a[i + 2]) {
      for (let k = a[i].charCodeAt(0); k <= a[i + 2].charCodeAt(0); k++) out2.push(String.fromCharCode(k));
      i += 2;
    } else out2.push(a[i]);
    return out2;
  };
  const A2 = set(r[0]), B = r[1] ? set(r[1]) : [], In = new Set(A2), comp = o.c || o.C, inA = (x) => In.has(x) !== !!comp;
  const map = /* @__PURE__ */ new Map();
  if (B.length && !comp) A2.forEach((x, i) => {
    if (!map.has(x)) map.set(x, B[Math.min(i, B.length - 1)]);
  });
  let out = "", prev = null;
  const sq = o.s ? B.length && !o.d ? new Set(B) : B.length ? new Set(B) : null : null;
  for (const ch of c.stdin ?? "") {
    let x = ch;
    if (o.d) {
      if (inA(ch)) continue;
    } else if (B.length && inA(ch)) x = comp ? B.at(-1) : map.get(ch);
    if (o.s && x === prev && (sq ? sq.has(x) : inA(x))) continue;
    out += x;
    prev = x;
  }
  c.out(out);
};
cmds.tee = (c) => {
  const [o, r] = opts(c, "a", { append: "a" });
  const t = c.stdin ?? "";
  let code = 0;
  for (const f of r) try {
    c.vfs.write(c.abs(f), t, c.who, { append: !!o.a });
    c.sh.note("wrote", c.abs(f));
  } catch (e) {
    c.err(`tee: ${f}: ${e.message}
`);
    code = 1;
  }
  c.out(t);
  return code;
};
cmds.column = (c) => {
  const [o, r] = opts(c, "ts:", { table: "t" });
  const s2 = c.input(r);
  const rows = s2.flatMap((x) => lines(x.text)).filter(Boolean).map((l) => o.s ? l.split(o.s) : l.trim().split(/\s+/));
  if (!o.t) {
    c.out(rows.map((x) => x.join(" ") + "\n").join(""));
    return;
  }
  const w2 = [];
  rows.forEach((x) => x.forEach((v, i) => {
    w2[i] = Math.max(w2[i] ?? 0, v.length);
  }));
  c.out(rows.map((x) => x.map((v, i) => i === x.length - 1 ? v : v.padEnd(w2[i] + 2)).join("") + "\n").join(""));
};
cmds.comm = (c) => {
  const [o, r] = opts(c, "123");
  const [a, b] = c.input(r).map((x) => lines(x.text));
  if (!b) return 1;
  let i = 0, j = 0;
  const p1 = o[1] ? "" : "	", p22 = p1 + (o[2] ? "" : "	");
  while (i < a.length || j < b.length) {
    if (j >= b.length || i < a.length && a[i] < b[j]) {
      if (!o[1]) c.out(a[i] + "\n");
      i++;
    } else if (i >= a.length || b[j] < a[i]) {
      if (!o[2]) c.out(p1 + b[j] + "\n");
      j++;
    } else {
      if (!o[3]) c.out(p22 + a[i] + "\n");
      i++;
      j++;
    }
  }
};
function lcs(a, b) {
  const m = a.length, n = b.length;
  const T4 = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i2 = m - 1; i2 >= 0; i2--) for (let j2 = n - 1; j2 >= 0; j2--) T4[i2][j2] = a[i2] === b[j2] ? T4[i2 + 1][j2 + 1] + 1 : Math.max(T4[i2 + 1][j2], T4[i2][j2 + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < m || j < n) {
    if (i < m && j < n && a[i] === b[j]) ops.push([" ", i++, j++]);
    else if (i < m && (j >= n || T4[i + 1][j] >= T4[i][j + 1])) ops.push(["-", i++, j]);
    else ops.push(["+", i, j++]);
  }
  return ops;
}
cmds.diff = (c) => {
  const [o, r] = opts(c, "uyqrisw", { unified: "u", brief: "q", recursive: "r", color: "color", "color:": "color" }, { code: 2 });
  if (r.length < 2) throw new Usage(`diff: missing operand after '${r[0] ?? "diff"}'
diff: Try 'diff --help' for more information.`, 2);
  const dirs = r.slice(0, 2).map((x) => c.vfs.tryGet(c.abs(x)));
  if (dirs[0]?.t === "d" && dirs[1]?.t === "d") {
    let code = 0;
    const go2 = (p, q) => {
      const A2 = new Map(c.vfs.list(c.abs(p), c.who)), B = new Map(c.vfs.list(c.abs(q), c.who));
      for (const k2 of [.../* @__PURE__ */ new Set([...A2.keys(), ...B.keys()])].sort()) {
        const x = A2.get(k2), y = B.get(k2), P2 = p.replace(/\/$/, "") + "/" + k2, Q = q.replace(/\/$/, "") + "/" + k2;
        if (!x || !y) {
          c.out(`Only in ${(x ? p : q).replace(/\/$/, "")}: ${k2}
`);
          code = 1;
          continue;
        }
        if (x.t === "d" && y.t === "d") {
          if (o.r) go2(P2, Q);
          else c.out(`Common subdirectories: ${P2} and ${Q}
`);
          continue;
        }
        if (x.data === y.data) continue;
        code = 1;
        if (o.q || x.bin || y.bin) c.out(`${x.bin || y.bin ? "Binary files" : "Files"} ${P2} and ${Q} differ
`);
        else {
          c.out(`diff ${o.r ? "-r " : ""}${P2} ${Q}
`);
          cmds.diff({ ...c, args: [P2, Q], tty: c.tty });
        }
      }
    };
    try {
      go2(r[0], r[1]);
    } catch (e) {
      c.err(`diff: ${e.message}
`);
      return 2;
    }
    return code;
  }
  const s2 = c.input(r);
  if (s2.bad || s2.length < 2) return 2;
  const [a, b] = s2.map((x) => lines(x.text));
  const K2 = (x) => o.i ? x.toLowerCase() : o.w ? x.replace(/\s+/g, "") : x;
  if (a.map(K2).join("\n") === b.map(K2).join("\n")) {
    if (o.s) c.out(`Files ${r[0]} and ${r[1]} are identical
`);
    return 0;
  }
  if (o.q) {
    c.out(`Files ${r[0]} and ${r[1]} differ
`);
    return 1;
  }
  const ops = lcs(a.map(K2), b.map(K2));
  const col = c.tty;
  const red = (x) => col ? "\x1B[31m" + x + C.r : x, grn = (x) => col ? C.grn + x + C.r : x, cy = (x) => col ? C.cyn + x + C.r : x;
  if (o.y) {
    c.out(ops.map(([k2, i, j]) => (k2 === "+" ? "".padEnd(34) + "> " + b[j] : a[i].slice(0, 32).padEnd(34) + (k2 === "-" ? "<" : "  " + b[j])) + "\n").join(""));
    return 1;
  }
  if (o.u) {
    c.out(`--- ${r[0]}	${strftime("%F %T", c.vfs.tryGet(c.abs(r[0]))?.m ?? 0)}
+++ ${r[1]}	${strftime("%F %T", c.vfs.tryGet(c.abs(r[1]))?.m ?? 0)}
`);
    let k2 = 0;
    while (k2 < ops.length) {
      while (k2 < ops.length && ops[k2][0] === " ") k2++;
      if (k2 >= ops.length) break;
      const st2 = Math.max(0, k2 - 3);
      let e = k2, gap = 0;
      while (e < ops.length && gap <= 6) {
        gap = ops[e][0] === " " ? gap + 1 : 0;
        e++;
      }
      e = Math.min(ops.length, e - Math.max(0, gap - 3));
      const h2 = ops.slice(st2, e);
      c.out(cy(`@@ -${h2[0][1] + 1},${h2.filter((x) => x[0] !== "+").length} +${h2[0][2] + 1},${h2.filter((x) => x[0] !== "-").length} @@`) + "\n" + h2.map(([q, i, j]) => (q === "-" ? red("-" + a[i]) : q === "+" ? grn("+" + b[j]) : " " + a[i]) + "\n").join(""));
      k2 = e;
    }
    return 1;
  }
  let k = 0;
  const rg = (x, n) => n > 1 ? `${x},${x + n - 1}` : `${x}`;
  while (k < ops.length) {
    if (ops[k][0] === " ") {
      k++;
      continue;
    }
    let e = k;
    while (e < ops.length && ops[e][0] !== " ") e++;
    const h2 = ops.slice(k, e), d = h2.filter((x) => x[0] === "-"), ad = h2.filter((x) => x[0] === "+");
    const i = h2[0][1], j = h2[0][2];
    c.out(cy(d.length && ad.length ? `${rg(i + 1, d.length)}c${rg(ad[0][2] + 1, ad.length)}` : d.length ? `${rg(i + 1, d.length)}d${j}` : `${i}a${rg(j + 1, ad.length)}`) + "\n" + d.map((x) => red("< " + a[x[1]]) + "\n").join("") + (d.length && ad.length ? "---\n" : "") + ad.map((x) => grn("> " + b[x[2]]) + "\n").join(""));
    k = e;
  }
  return 1;
};
cmds.cmp = (c) => {
  const s2 = c.input(c.args.filter((x) => x[0] !== "-"));
  if (s2.length < 2) return 2;
  const [a, b] = s2.map((x) => x.text);
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) {
    if (i >= a.length || i >= b.length) c.err(`cmp: EOF on ${i >= a.length ? s2[0].name : s2[1].name} after byte ${i}
`);
    else c.out(`${s2[0].name} ${s2[1].name} differ: byte ${i + 1}, line ${a.slice(0, i).split("\n").length}
`);
    return 1;
  }
};
cmds.find = async (c) => {
  const a = [...c.args];
  const roots = [];
  while (a.length && !/^[-(!]/.test(a[0])) roots.push(a.shift());
  if (!roots.length) roots.push(".");
  let maxd = Infinity, mind = 0, code = 0, action = false;
  const plus = [];
  const num = (s2, v) => s2[0] === "+" ? v > +s2.slice(1) : s2[0] === "-" ? v < +s2.slice(1) : v === +s2;
  const now = c.sh.now();
  let i = 0;
  const arg = (k) => {
    if (i >= a.length) throw new Usage(`find: missing argument to \`${k}'`);
    return a[i++];
  };
  const P2 = {
    "-name": (k) => {
      const re = globStr(arg(k));
      return (x) => re.test(x.name);
    },
    "-iname": (k) => {
      const re = new RegExp(globStr(arg(k)).source, "is");
      return (x) => re.test(x.name);
    },
    "-path": (k) => {
      const re = globStr(arg(k));
      return (x) => re.test(x.label);
    },
    "-regex": (k) => {
      const re = new RegExp("^(?:" + rx(arg(k)).source + ")$");
      return (x) => re.test(x.label);
    },
    "-type": (k) => {
      const t = arg(k);
      if (!/^[fdl]$/.test(t)) throw new Usage(`find: Unknown argument to -type: ${t}`);
      return (x) => x.node.t === t;
    },
    "-size": (k) => {
      const s2 = arg(k), m = /^([+-]?)(\d+)([cwbkMG]?)$/.exec(s2);
      if (!m) throw new Usage(`find: Invalid argument \`${s2}' to -size`);
      const u = { c: 1, w: 2, b: 512, "": 512, k: 1024, M: 1048576, G: 1073741824 }[m[3]];
      return (x) => num(m[1] + m[2], Math.ceil(c.vfs.size(x.node) / u));
    },
    "-mtime": (k) => {
      const s2 = arg(k);
      return (x) => num(s2, Math.floor((now - x.node.m) / 864e5));
    },
    "-mmin": (k) => {
      const s2 = arg(k);
      return (x) => num(s2, Math.floor((now - x.node.m) / 6e4));
    },
    "-newer": (k) => {
      const m = c.vfs.get(c.abs(arg(k))).m;
      return (x) => x.node.m > m;
    },
    "-user": (k) => {
      const u = arg(k);
      if (!c.sh.users[u]) throw new Usage(`find: '${u}' is not the name of a known user`);
      return (x) => x.node.u === u;
    },
    "-group": (k) => {
      const g = arg(k);
      return (x) => x.node.g === g;
    },
    "-perm": (k) => {
      const s2 = arg(k), m = /^([-/]?)([0-7]{1,4})$/.exec(s2);
      let v, t;
      if (m) {
        v = parseInt(m[2], 8);
        t = m[1];
      } else {
        const q = /^([-/]?)(.+)$/.exec(s2);
        t = q[1];
        v = /u[+=]s/.test(q[2]) ? 2048 : /g[+=]s/.test(q[2]) ? 1024 : /o[+=]w/.test(q[2]) ? 2 : NaN;
        if (Number.isNaN(v)) throw new Usage(`find: invalid mode '${s2}'`);
      }
      return (x) => x.node.t !== "l" && (t === "-" ? (x.node.mode & v) === v : t === "/" ? !v || (x.node.mode & v) !== 0 : x.node.mode === v);
    },
    "-empty": () => (x) => x.node.t === "d" ? !x.node.c.size : x.node.t === "f" && !c.vfs.size(x.node),
    "-readable": () => (x) => c.vfs.can(x.node, "r", c.who),
    "-writable": () => (x) => c.vfs.can(x.node, "w", c.who),
    "-executable": () => (x) => c.vfs.can(x.node, "x", c.who),
    "-maxdepth": (k) => {
      maxd = +arg(k);
      return () => true;
    },
    "-mindepth": (k) => {
      mind = +arg(k);
      return () => true;
    },
    "-print": () => {
      action = true;
      return (x) => {
        c.out(x.label + "\n");
        return true;
      };
    },
    "-print0": () => {
      action = true;
      return (x) => {
        c.out(x.label + "\0");
        return true;
      };
    },
    "-ls": () => {
      action = true;
      return (x) => {
        c.out(`${String(x.node.ino).padStart(9)} ${String(Math.ceil(c.vfs.size(x.node) / 4096) * 4).padStart(6)} ${modeStr(x.node)} ${String(x.node.links ?? 2).padStart(3)} ${x.node.u.padEnd(8)} ${x.node.g.padEnd(8)} ${String(c.vfs.size(x.node)).padStart(8)} ${lsTime(x.node.m, now)} ${x.label}
`);
        return true;
      };
    },
    "-delete": () => {
      action = true;
      return (x) => {
        x.del = true;
        return true;
      };
    },
    "-prune": () => (x) => {
      x.prune = true;
      return true;
    },
    "-printf": (k) => {
      action = true;
      const f = arg(k);
      return (x) => {
        c.out(f.replace(/\\n/g, "\n").replace(/\\t/g, "	").replace(/%(.)/g, (_, q) => ({ p: x.label, f: x.name, s: c.vfs.size(x.node), u: x.node.u, g: x.node.g, m: octal(x.node), M: modeStr(x.node) })[q] ?? "%" + q));
        return true;
      };
    }
  };
  const exec = (ok2) => (k) => {
    action = true;
    const w2 = [];
    while (i < a.length && a[i] !== ";" && a[i] !== "+") w2.push(a[i++]);
    if (i >= a.length) throw new Usage(`find: missing argument to \`${k}'`);
    const t = a[i++];
    if (t === "+") {
      const L2 = [];
      plus.push([w2, L2]);
      return (x) => {
        L2.push(x.label);
        return true;
      };
    }
    return async (x) => {
      const v = w2.map((y) => y.replaceAll("{}", x.label));
      if (ok2 && !/^y/i.test(await c.term.ask(`< ${v[0]} ... ${x.label} > ? `))) return false;
      return await c.sh.invoke(v, { ...c.io, in: c.io.in ?? "" }) === 0;
    };
  };
  P2["-exec"] = exec(false);
  P2["-ok"] = exec(true);
  const orE = () => {
    let l = andE();
    while (a[i] === "-o" || a[i] === "-or") {
      i++;
      const r = andE(), L2 = l;
      l = async (x) => await L2(x) || await r(x);
    }
    return l;
  };
  const andE = () => {
    let l = null;
    while (i < a.length && a[i] !== "-o" && a[i] !== "-or" && a[i] !== ")") {
      if (a[i] === "-a" || a[i] === "-and") {
        i++;
        continue;
      }
      const r = notE(), L2 = l;
      l = L2 ? async (x) => await L2(x) && await r(x) : r;
    }
    return l ?? (() => true);
  };
  const notE = () => {
    if (a[i] === "!" || a[i] === "-not") {
      i++;
      const r = notE();
      return async (x) => !await r(x);
    }
    if (a[i] === "(") {
      i++;
      const r = orE();
      if (a[i] !== ")") throw new Usage("find: invalid expression; expected to find a ')' but didn't see one.");
      i++;
      return r;
    }
    const k = a[i++];
    if (!P2[k]) throw new Usage(k[0] === "-" ? `find: unknown predicate \`${k}'` : `find: paths must precede expression: \`${k}'
find: possible unquoted pattern after predicate \`-name'?`);
    return P2[k](k);
  };
  const expr = a.length ? orE() : () => true;
  c.sh.note("find", c.args);
  for (const root5 of roots) {
    const rp = c.abs(root5);
    if (!c.vfs.tryGet(rp, { who: c.who, follow: false })) {
      c.err(`find: '${root5}': No such file or directory
`);
      code = 1;
      continue;
    }
    const lab = (p) => p === rp ? root5 : root5.replace(/\/$/, "") + "/" + p.slice(rp === "/" ? 1 : rp.length + 1);
    const dels = [];
    const skip = [];
    const all = [...c.vfs.descend(rp, c.who, 0, (p) => {
      if (!skip.some((s2) => p.startsWith(s2)) && p.split("/").length - rp.split("/").length <= maxd) {
        c.err(`find: '${lab(p)}': Permission denied
`);
        code = 1;
      }
    })];
    let n = 0;
    for (const x of all) {
      if (++n % 400 === 0) await c.wait(0);
      if (x.depth > maxd || skip.some((s2) => x.path.startsWith(s2 + "/"))) continue;
      x.label = lab(x.path);
      x.name = x.path === rp ? basename(root5.replace(/\/+$/, "") || "/") : basename(x.path);
      if (x.depth < mind) continue;
      const ok2 = await expr(x);
      if (x.prune) skip.push(x.path);
      if (ok2 && !action) c.out(x.label + "\n");
      if (x.del) dels.push(x);
    }
    for (const x of dels.reverse()) try {
      x.node.t === "d" ? c.vfs.rmdir(x.path, c.who) : c.vfs.remove(x.path, c.who);
    } catch (e) {
      c.err(`find: cannot delete '${x.label}': ${e.message}
`);
      code = 1;
    }
  }
  for (const [w2, L2] of plus) if (L2.length) await c.sh.invoke(w2.flatMap((y) => y === "{}" ? L2 : [y]), { ...c.io, in: c.io.in ?? "" });
  return code;
};
cmds.locate = (c) => {
  const [o, r] = opts(c, "icl:b");
  if (!r.length) return 1;
  const re = /[*?[]/.test(r[0]) ? globStr(r[0]) : null;
  const hit = [];
  for (const x of c.vfs.descend("/", null)) {
    const s2 = o.b ? basename(x.path) : x.path;
    if (/^\/(tmp|proc)\//.test(x.path)) continue;
    if (re ? re.test(s2) : o.i ? s2.toLowerCase().includes(r[0].toLowerCase()) : s2.includes(r[0])) hit.push(x.path);
  }
  if (o.c) c.out(hit.length + "\n");
  else c.out(hit.slice(0, o.l ? +o.l : void 0).map((p) => p + "\n").join(""));
  return +!hit.length;
};
cmds.updatedb = (c) => {
  if (c.who.name !== "root") {
    c.err("updatedb: can not open a temporary file for `/var/lib/plocate/plocate.db'\n");
    return 1;
  }
};
cmds.xargs = async (c) => {
  const [o, r] = opts(c, "n:I:0tr", { null: "0" }, { stopAtFirst: true });
  const words = o["0"] ? (c.stdin ?? "").split("\0").filter(Boolean) : o.I ? lines(c.stdin ?? "").map((x) => x.trim()).filter(Boolean) : (c.stdin ?? "").match(/"[^"]*"|'[^']*'|\S+/g)?.map((w2) => w2.replace(/^(["'])(.*)\1$/, "$2")) ?? [];
  const cmd = r.length ? r : ["echo"];
  if (!words.length && o.r) return 0;
  let code = 0;
  const go2 = async (v) => {
    if (o.t) c.err(v.join(" ") + "\n");
    if (await c.sh.invoke(v, { ...c.io, in: "" })) code = 123;
  };
  if (o.I) for (const w2 of words) await go2(cmd.map((x) => x.replaceAll(o.I, w2)));
  else {
    const n = o.n ? +o.n : Infinity;
    for (let i = 0; i < Math.max(1, words.length); i += n) {
      await go2([...cmd, ...words.slice(i, i + n)]);
      if (n === Infinity) break;
    }
  }
  return code;
};
cmds.strings = (c) => {
  const [o, r] = opts(c, "n:a");
  const n = +(o.n ?? 4), s2 = c.input(r);
  for (const { text } of s2) c.out((text.match(new RegExp(`[\\x20-\\x7e\\t]{${n},}`, "g")) ?? []).map((x) => x + "\n").join(""));
  return s2.bad;
};
function hexdump(b, { cols = 16, group = 2, start = 0 } = {}) {
  let s2 = "";
  for (let i = 0; i < b.length; i += cols) {
    const row2 = b.slice(i, i + cols);
    let h2 = "";
    for (let k = 0; k < cols; k++) {
      h2 += k < row2.length ? row2[k].toString(16).padStart(2, "0") : "  ";
      if (k % group === group - 1) h2 += " ";
    }
    s2 += `${(start + i).toString(16).padStart(8, "0")}: ${h2} ${[...row2].map((x) => x > 31 && x < 127 ? String.fromCharCode(x) : ".").join("")}
`;
  }
  return s2;
}
var bytesIn = (c, r) => {
  if (!r.length) return new TextEncoder().encode(c.stdin ?? "");
  const n = c.vfs.get(c.abs(r[0]), { who: c.who });
  c.vfs.read(c.abs(r[0]), c.who);
  c.sh.note("read", c.abs(r[0]));
  return toBytes(n.dyn ? { data: n.dyn() } : n);
};
cmds.xxd = (c) => {
  const [o, r] = opts(c, "l:s:pc:g:");
  let b = bytesIn(c, r);
  const st2 = +(o.s ?? 0);
  b = b.slice(st2, o.l ? st2 + +o.l : void 0);
  if (o.p) c.out([...b].map((x) => x.toString(16).padStart(2, "0")).join("").replace(/.{60}/g, "$&\n") + "\n");
  else c.out(hexdump(b, { cols: +(o.c ?? 16), group: +(o.g ?? 2), start: st2 }));
};
cmds.hexdump = (c) => {
  const [o, r] = opts(c, "Cn:");
  let b = bytesIn(c, r);
  if (o.n) b = b.slice(0, +o.n);
  let s2 = "";
  for (let i = 0; i < b.length; i += 16) {
    const w2 = [...b.slice(i, i + 16)], h2 = w2.map((x) => x.toString(16).padStart(2, "0"));
    s2 += i.toString(16).padStart(8, "0") + "  " + h2.slice(0, 8).join(" ").padEnd(23) + "  " + h2.slice(8).join(" ").padEnd(23) + `  |${w2.map((x) => x > 31 && x < 127 ? String.fromCharCode(x) : ".").join("")}|
`;
  }
  c.out(s2 + b.length.toString(16).padStart(8, "0") + "\n");
};
cmds.base64 = (c) => {
  const [o, r] = opts(c, "dw:", { decode: "d" });
  if (o.d) {
    try {
      const t = atob((r.length ? c.vfs.read(c.abs(r[0]), c.who) : c.stdin ?? "").replace(/\s/g, ""));
      c.out(new TextDecoder().decode(Uint8Array.from(t, (x) => x.charCodeAt(0))));
    } catch {
      c.err("base64: invalid input\n");
      return 1;
    }
  } else {
    const b = bytesIn(c, r);
    let s2 = "";
    for (const x of b) s2 += String.fromCharCode(x);
    const w2 = +(o.w ?? 76);
    s2 = btoa(s2);
    c.out((w2 ? s2.replace(new RegExp(`.{${w2}}(?!$)`, "g"), "$&\n") : s2) + "\n");
  }
};
var hex = (u) => [...u].map((x) => x.toString(16).padStart(2, "0")).join("");
var hasher = (fn) => async (c) => {
  const [o, r] = opts(c, "cb", { check: "c" });
  if (o.c) {
    let bad = 0;
    for (const l of lines(c.input(r)[0]?.text ?? "")) {
      const m = /^([0-9a-f]+)\s+\*?(.+)$/.exec(l);
      if (!m) continue;
      let ok2 = false;
      try {
        ok2 = await fn(bytesIn(c, [m[2]])) === m[1];
      } catch {
        c.err(`${c.name}: ${m[2]}: No such file or directory
`);
      }
      c.out(`${m[2]}: ${ok2 ? "OK" : "FAILED"}
`);
      if (!ok2) bad++;
    }
    if (bad) {
      c.err(`${c.name}: WARNING: ${bad} computed checksum did NOT match
`);
      return 1;
    }
    return 0;
  }
  let code = 0;
  for (const f of r.length ? r : ["-"]) try {
    c.out(`${await fn(bytesIn(c, f === "-" ? [] : [f]))}  ${f}
`);
  } catch (e) {
    if (!(e instanceof FSErr)) throw e;
    c.err(`${c.name}: ${f}: ${e.message}
`);
    code = 1;
  }
  return code;
};
cmds.md5sum = hasher(async (b) => md5(b));
cmds.sha256sum = hasher(async (b) => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", b))));
cmds.sha1sum = hasher(async (b) => hex(new Uint8Array(await crypto.subtle.digest("SHA-1", b))));
function sed(prog2, L2, { ext, quiet, name = "sed" } = {}) {
  const bad = (m) => new Usage(`sed: -e expression #1, char ${Math.min(p + 1, prog2.length)}: ${m}`);
  let p = 0;
  const cmdsL = [];
  const addr = () => {
    let m;
    const s2 = prog2.slice(p);
    if (m = /^\d+/.exec(s2)) {
      p += m[0].length;
      return { n: +m[0] };
    }
    if (s2[0] === "$") {
      p++;
      return { last: true };
    }
    if (s2[0] === "/") {
      let e = 1;
      while (e < s2.length && s2[e] !== "/") {
        if (s2[e] === "\\") e++;
        e++;
      }
      if (e >= s2.length) throw bad("unterminated address regex");
      p += e + 1;
      let i = false;
      if (prog2[p] === "I") {
        i = true;
        p++;
      }
      return { re: rx(s2.slice(1, e), { ext, i }) };
    }
    return null;
  };
  while (p < prog2.length) {
    while (/[\s;]/.test(prog2[p] ?? "")) p++;
    if (p >= prog2.length) break;
    if (prog2[p] === "}") {
      p++;
      const g = cmdsL.findLast((x) => x.k === "{" && x.end === void 0);
      if (!g) throw bad("unexpected `}'");
      g.end = cmdsL.length;
      continue;
    }
    const c = { a: addr() };
    if (c.a && prog2[p] === ",") {
      p++;
      c.b = addr();
      if (!c.b) throw bad("unexpected `,'");
    }
    while (prog2[p] === " ") p++;
    if (prog2[p] === "!") {
      c.not = true;
      p++;
    }
    c.k = prog2[p++];
    if (!c.k) throw bad("missing command");
    if (c.k === "s" || c.k === "y") {
      const d = prog2[p++];
      const part = () => {
        let s2 = "";
        while (p < prog2.length && prog2[p] !== d) {
          if (prog2[p] === "\\") {
            if (prog2[p + 1] === d) {
              s2 += d;
              p += 2;
              continue;
            }
            s2 += prog2[p++];
          }
          s2 += prog2[p++];
        }
        if (p >= prog2.length) throw bad(`unterminated \`${c.k}' command`);
        p++;
        return s2;
      };
      const from = part(), to = part();
      if (c.k === "y") {
        c.map = Object.fromEntries([...from].map((x, i) => [x, to[i]]));
      } else {
        const f = /^[gpiI0-9]*/.exec(prog2.slice(p))[0];
        p += f.length;
        if (prog2[p] && !/[\s;}]/.test(prog2[p])) throw bad("unknown option to `s'");
        c.re = rx(from, { ext, i: /i/i.test(f), flags: "g" });
        c.g = f.includes("g");
        c.nth = +(/\d+/.exec(f)?.[0] ?? 1);
        c.p = f.includes("p");
        c.to = to;
      }
    } else if ("aic".includes(c.k)) {
      let e = prog2.indexOf("\n", p);
      if (e < 0) e = prog2.length;
      c.t = prog2.slice(p, e).replace(/^\\?\s*/, "");
      p = e;
    } else if (!"dpq={".includes(c.k)) throw bad(`unknown command: \`${c.k}'`);
    cmdsL.push(c);
  }
  const sub = (t, m) => {
    let o = "", up = "";
    for (let i = 0; i < t.length; i++) {
      let x = t[i];
      if (x === "&") x = m[0];
      else if (x === "\\") {
        const n = t[++i];
        if (/\d/.test(n)) x = m[+n] ?? "";
        else if (n === "n") x = "\n";
        else if (n === "t") x = "	";
        else if ("ULE".includes(n)) {
          up = n === "E" ? "" : n;
          continue;
        } else x = n ?? "";
      }
      o += up === "U" ? x.toUpperCase() : up === "L" ? x.toLowerCase() : x;
    }
    return o;
  };
  let out = "";
  const on3 = /* @__PURE__ */ new Map();
  const hit = (a, n, l) => a.n ? a.n === n : a.last ? n === L2.length : a.re.test(l);
  outer: for (let n = 1; n <= L2.length; n++) {
    let l = L2[n - 1], after = "";
    for (let i = 0; i < cmdsL.length; i++) {
      const c = cmdsL[i];
      let act = true;
      if (c.b) {
        if (on3.get(c)) {
          if (hit(c.b, n, l) || c.b.n && n >= c.b.n) on3.set(c, false);
        } else {
          act = hit(c.a, n, l);
          if (act && !(c.b.n && c.b.n <= n)) on3.set(c, true);
        }
      } else if (c.a) act = hit(c.a, n, l);
      if (act === !!c.not) {
        if (c.k === "{") i = (c.end ?? cmdsL.length) - 1;
        continue;
      }
      if (c.k === "s") {
        let k = 0, did = false;
        l = l.replace(c.re, (...m) => {
          k++;
          if (c.g ? k >= c.nth : k === c.nth) {
            did = true;
            return sub(c.to, m);
          }
          return m[0];
        });
        if (did && c.p) out += l + "\n";
      } else if (c.k === "y") l = [...l].map((x) => c.map[x] ?? x).join("");
      else if (c.k === "d") continue outer;
      else if (c.k === "p") out += l + "\n";
      else if (c.k === "=") out += n + "\n";
      else if (c.k === "i") out += c.t + "\n";
      else if (c.k === "a") after += c.t + "\n";
      else if (c.k === "c") {
        out += c.t + "\n";
        continue outer;
      } else if (c.k === "q") {
        if (!quiet) out += l + "\n";
        return out + after;
      }
    }
    if (!quiet) out += l + "\n";
    out += after;
  }
  return out;
}
cmds.sed = (c) => {
  const [o, r] = opts(c, "nEre:i", { quiet: "n", "regexp-extended": "E", "in-place": "i", "expression:": "e" });
  const e = c.args.flatMap((a, i) => a === "-e" ? [c.args[i + 1]] : []);
  const prog2 = o.e !== void 0 ? e.length ? e.join("\n") : o.e : r.shift();
  if (prog2 === void 0) throw new Usage("Usage: sed [OPTION]... {script-only-if-no-other-script} [input-file]...");
  const O = { ext: o.E || o.r, quiet: o.n };
  const s2 = c.input(r);
  if (o.i) {
    for (const x of s2) if (x.path) c.vfs.write(x.path, sed(prog2, lines(x.text), O), c.who);
  } else c.out(sed(prog2, s2.flatMap((x) => lines(x.text)), O));
  return s2.bad ? 2 : 0;
};
function awkParse(src) {
  const T4 = [];
  let i = 0;
  const re = /\s*(?:(#[^\n]*)|(\n|;)|("(?:\\.|[^"\\])*")|(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|([A-Za-z_]\w*)|(\+\+|--|\+=|-=|\*=|\/=|%=|==|!=|<=|>=|&&|\|\||!~|>>|[-+*/%^<>=!~?:,(){}[\]$|]))/y;
  const err = (m = "syntax error") => new Usage(`awk: cmd. line:1: ${src}
awk: cmd. line:1: ${" ".repeat(Math.min(i, 60))}^ ${m}`, 2);
  const canDiv = () => {
    const l = T4.at(-1);
    return l && (l.t === "num" || l.t === "name" || l.t === "str" || l.v === ")" || l.v === "]" || l.v === "$");
  };
  while (i < src.length) {
    const ws = /\s*/y;
    ws.lastIndex = i;
    const w2 = ws.exec(src)[0];
    const nl2 = w2.includes("\n");
    if (nl2) T4.push({ t: "nl", v: ";" });
    i += w2.length;
    if (i >= src.length) break;
    if (src[i] === "/" && !canDiv()) {
      let e = i + 1;
      while (e < src.length && src[e] !== "/") {
        if (src[e] === "\\") e++;
        e++;
      }
      if (e >= src.length) throw err("unterminated regexp");
      T4.push({ t: "re", v: rx(src.slice(i + 1, e), { ext: true }) });
      i = e + 1;
      continue;
    }
    re.lastIndex = i;
    const m = re.exec(src);
    if (!m) throw err();
    i = re.lastIndex;
    if (m[1]) continue;
    if (m[2]) T4.push({ t: "nl", v: ";" });
    else if (m[3]) T4.push({ t: "str", v: m[3].slice(1, -1).replace(/\\(.)/g, (_, k) => ({ n: "\n", t: "	", '"': '"', "\\": "\\", "/": "/" })[k] ?? "\\" + k) });
    else if (m[4]) T4.push({ t: "num", v: +m[4] });
    else if (m[5]) T4.push({ t: "name", v: m[5] });
    else T4.push({ t: "op", v: m[6] });
  }
  let p = 0;
  const is = (v) => T4[p] && T4[p].t !== "str" && T4[p].v === v;
  const eat = (v) => {
    if (!is(v)) throw err();
    p++;
  };
  const semi = () => {
    while (T4[p]?.t === "nl") p++;
  };
  const prim = () => {
    const t = T4[p++];
    if (!t) throw err("unexpected end");
    if (t.t === "num") return ["n", t.v];
    if (t.t === "str") return ["s", t.v];
    if (t.t === "re") return ["re", t.v];
    if (t.v === "(") {
      const e = expr();
      if (is(",")) {
        const L2 = [e];
        while (is(",")) {
          p++;
          L2.push(expr());
        }
        eat(")");
        return ["grp", L2];
      }
      eat(")");
      return ["par", e];
    }
    if (t.v === "$") return ["$", is("++") || is("-") ? unary() : prim()];
    if (t.v === "-") return ["neg", unary()];
    if (t.v === "!") return ["not", unary()];
    if (t.v === "+") return ["par", unary()];
    if (t.v === "++" || t.v === "--") return ["pre", t.v, prim()];
    if (t.t === "name") {
      if (is("(") && FN.has(t.v)) {
        p++;
        const a = [];
        while (!is(")")) {
          a.push(expr());
          if (is(",")) p++;
        }
        p++;
        return ["fn", t.v, a];
      }
      if (t.v === "length") return ["fn", "length", []];
      if (is("[")) {
        p++;
        const k = [expr()];
        while (is(",")) {
          p++;
          k.push(expr());
        }
        eat("]");
        return ["ix", t.v, k];
      }
      return ["v", t.v];
    }
    throw err();
  };
  const post = () => {
    const e = prim();
    if (is("++") || is("--")) return ["post", T4[p++].v, e];
    return e;
  };
  const pow = () => {
    const a = post();
    return is("^") ? (p++, ["b", "^", a, unary()]) : a;
  };
  const unary = () => pow();
  const bin = (next, ops) => () => {
    let a = next();
    while (T4[p]?.t === "op" && ops.includes(T4[p].v)) {
      const o = T4[p++].v;
      a = ["b", o, a, next()];
    }
    return a;
  };
  const mul = bin(unary, ["*", "/", "%"]), add2 = bin(mul, ["+", "-"]);
  const cat = () => {
    let a = add2();
    while (T4[p] && (T4[p].t === "str" || T4[p].t === "num" || T4[p].t === "name" && T4[p].v !== "in" || ["$", "(", "!"].includes(T4[p].t === "op" ? T4[p].v : ""))) a = ["cat", a, add2()];
    return a;
  };
  let noGt = false;
  const cmp = () => {
    let a = cat();
    while (T4[p]?.t === "op" && ["<", ">", "<=", ">=", "==", "!=", "~", "!~"].includes(T4[p].v) && !(noGt && T4[p].v === ">")) {
      const o = T4[p++].v;
      a = ["b", o, a, cat()];
    }
    if (is("in") && T4[p].t === "name") {
      p++;
      a = ["in", a, T4[p++].v];
    }
    return a;
  };
  const and = bin(cmp, ["&&"]), or = bin(and, ["||"]);
  const tern = () => {
    const a = or();
    if (is("?")) {
      p++;
      const b = expr();
      eat(":");
      return ["?", a, b, expr()];
    }
    return a;
  };
  const expr = () => {
    const a = tern();
    if (T4[p]?.t === "op" && ["=", "+=", "-=", "*=", "/=", "%="].includes(T4[p].v)) {
      const o = T4[p++].v;
      return ["set", o, a, expr()];
    }
    return a;
  };
  const stmt = () => {
    semi();
    if (is("{")) return block();
    const t = T4[p];
    if (t?.t === "name") {
      if (t.v === "print" || t.v === "printf") {
        p++;
        const a = [];
        noGt = true;
        while (T4[p] && T4[p].t !== "nl" && !is("}") && !is(">") && !is(">>") && !is("|")) {
          a.push(expr());
          if (is(",")) p++;
        }
        noGt = false;
        let to = null;
        if (is(">") || is(">>")) {
          const o = T4[p++].v;
          to = [o, cat()];
        }
        return [t.v, a.length === 1 && a[0][0] === "grp" ? a[0][1] : a, to];
      }
      if (t.v === "if") {
        p++;
        eat("(");
        const c = expr();
        eat(")");
        const y = stmt();
        const sv = p;
        semi();
        if (is("else")) {
          p++;
          return ["if", c, y, stmt()];
        }
        p = sv;
        return ["if", c, y];
      }
      if (t.v === "while") {
        p++;
        eat("(");
        const c = expr();
        eat(")");
        return ["for", null, c, null, stmt()];
      }
      if (t.v === "for") {
        p++;
        eat("(");
        if (T4[p]?.t === "name" && T4[p + 1]?.v === "in") {
          const k = T4[p].v, a2 = T4[p + 2].v;
          p += 3;
          eat(")");
          return ["forin", k, a2, stmt()];
        }
        const a = T4[p].t === "nl" ? null : expr();
        p++;
        const b = T4[p].t === "nl" ? null : expr();
        p++;
        const c = is(")") ? null : expr();
        eat(")");
        return ["for", a, b, c, stmt()];
      }
      if (t.v === "next" || t.v === "exit" || t.v === "break" || t.v === "continue") {
        p++;
        return [t.v];
      }
      if (t.v === "delete") {
        p++;
        const e = prim();
        return ["del", e];
      }
    }
    return ["e", expr()];
  };
  const block = () => {
    eat("{");
    const b = [];
    semi();
    while (!is("}")) {
      if (p >= T4.length) throw err("unexpected end of program");
      b.push(stmt());
      semi();
    }
    p++;
    return ["blk", b];
  };
  const rules = [];
  semi();
  while (p < T4.length) {
    let pat = null;
    if (is("BEGIN") || is("END")) pat = [T4[p++].v];
    else if (!is("{")) {
      pat = expr();
      if (is(",")) {
        p++;
        pat = ["rng", pat, expr(), { on: false }];
      }
    }
    const body = is("{") ? block() : null;
    rules.push([pat, body]);
    semi();
  }
  return rules;
}
var FN = /* @__PURE__ */ new Set(["length", "substr", "index", "split", "sub", "gsub", "match", "toupper", "tolower", "sprintf", "int", "sqrt", "rand", "srand", "log", "exp", "strftime", "systime"]);
function awk(prog2, files, { fs = " ", vars = {}, printf, out, now }) {
  const rules = awkParse(prog2);
  const V = { FS: fs, OFS: " ", ORS: "\n", NR: 0, NF: 0, FNR: 0, RS: "\n", FILENAME: "", ...vars }, A2 = {};
  let F3 = [""], steps = 0;
  const N3 = (x) => typeof x === "number" ? x : numv(String(x ?? "")), S3 = (x) => typeof x === "number" ? Number.isInteger(x) ? String(x) : String(+x.toPrecision(6)) : x ?? "";
  const looks = (x) => typeof x === "number" || x instanceof Str && /^\s*[-+]?\d*\.?\d+\s*$/.test(x.s);
  class Str {
    constructor(s2) {
      this.s = s2;
    }
    toString() {
      return this.s;
    }
  }
  const U2 = (x) => x instanceof Str ? x.s : x;
  const B = (x) => x instanceof Str ? looks(x) ? N3(x.s) !== 0 : x.s !== "" : typeof x === "number" ? x !== 0 : !!x;
  const setRec = (l) => {
    const f = V.FS;
    const w2 = f === " " ? l.trim().split(/\s+/).filter(Boolean) : l === "" ? [] : f.length === 1 ? l.split(f) : l.split(new RegExp(f));
    F3 = [l, ...w2];
    V.NF = w2.length;
  };
  const join = () => {
    F3[0] = F3.slice(1, V.NF + 1).map((x) => x ?? "").join(V.OFS);
  };
  const assign = (t, v) => {
    if (t[0] === "v") {
      V[t[1]] = v;
      if (t[1] === "NF") {
        F3.length = v + 1;
        join();
      }
    } else if (t[0] === "ix") (A2[t[1]] ??= /* @__PURE__ */ new Map()).set(t[2].map((k) => S3(U2(ev(k)))).join(""), v);
    else if (t[0] === "$") {
      const k = N3(U2(ev(t[1])));
      if (k === 0) setRec(S3(U2(v)));
      else {
        while (F3.length <= k) F3.push("");
        F3[k] = S3(U2(v));
        V.NF = Math.max(V.NF, k);
        join();
      }
    } else throw new Usage("awk: cmd. line:1: invalid assignment", 2);
    return v;
  };
  const ar = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => {
    if (!b) throw new Usage("awk: cmd. line:1: fatal: division by zero attempted", 2);
    return a / b;
  }, "%": (a, b) => a % b, "^": (a, b) => a ** b };
  const mre = (e) => e[0] === "re" ? e[1] : rx(S3(U2(ev(e))), { ext: true });
  const ev = (e) => {
    switch (e[0]) {
      case "n":
      case "s":
        return e[1];
      case "par":
        return ev(e[1]);
      case "re":
        return +e[1].test(F3[0]);
      case "v":
        return V[e[1]] ?? "";
      case "$": {
        const k = N3(U2(ev(e[1])));
        return new Str(F3[k] ?? "");
      }
      case "ix": {
        const m = A2[e[1]] ??= /* @__PURE__ */ new Map(), k = e[2].map((x) => S3(U2(ev(x)))).join("");
        if (!m.has(k)) m.set(k, "");
        return m.get(k);
      }
      case "neg":
        return -N3(U2(ev(e[1])));
      case "not":
        return +!B(ev(e[1]));
      case "cat":
        return S3(U2(ev(e[1]))) + S3(U2(ev(e[2])));
      case "?":
        return B(ev(e[1])) ? ev(e[2]) : ev(e[3]);
      case "in":
        return +!!A2[e[2]]?.has(S3(U2(ev(e[1]))));
      case "pre":
        return assign(e[2], N3(U2(ev(e[2]))) + (e[1] === "++" ? 1 : -1));
      case "post": {
        const v = N3(U2(ev(e[2])));
        assign(e[2], v + (e[1] === "++" ? 1 : -1));
        return v;
      }
      case "set":
        return assign(e[2], e[1] === "=" ? ev(e[3]) : ar[e[1][0]](N3(U2(ev(e[2]))), N3(U2(ev(e[3])))));
      case "b": {
        const o = e[1];
        if (o === "&&") return +(B(ev(e[2])) && B(ev(e[3])));
        if (o === "||") return +(B(ev(e[2])) || B(ev(e[3])));
        if (o === "~") return +mre(e[3]).test(S3(U2(ev(e[2]))));
        if (o === "!~") return +!mre(e[3]).test(S3(U2(ev(e[2]))));
        const a = ev(e[2]), b = ev(e[3]);
        if (ar[o]) return ar[o](N3(U2(a)), N3(U2(b)));
        const nu = (looks(a) || a === "") && (looks(b) || b === "") && (typeof a === "number" || typeof b === "number" || looks(a) && looks(b));
        const x = nu ? N3(U2(a)) : S3(U2(a)), y = nu ? N3(U2(b)) : S3(U2(b));
        return +{ "<": x < y, ">": x > y, "<=": x <= y, ">=": x >= y, "==": x === y, "!=": x !== y }[o];
      }
      case "grp":
        return e[1].map((x) => S3(U2(ev(x)))).join("");
      case "fn": {
        const a = e[2], s2 = (i) => S3(U2(ev(a[i]))), n = (i) => N3(U2(ev(a[i])));
        switch (e[1]) {
          case "length":
            return !a.length ? F3[0].length : a[0][0] === "v" && A2[a[0][1]] ? A2[a[0][1]].size : s2(0).length;
          case "substr": {
            const st2 = n(1);
            const t = s2(0);
            return a[2] ? t.slice(Math.max(0, st2 - 1), Math.max(0, st2 - 1 + n(2))) : t.slice(Math.max(0, st2 - 1));
          }
          case "index":
            return s2(0).indexOf(s2(1)) + 1;
          case "toupper":
            return s2(0).toUpperCase();
          case "tolower":
            return s2(0).toLowerCase();
          case "int":
            return Math.trunc(n(0));
          case "sqrt":
            return Math.sqrt(n(0));
          case "log":
            return Math.log(n(0));
          case "exp":
            return Math.exp(n(0));
          case "rand":
            return Math.random();
          case "srand":
            return 0;
          case "systime":
            return Math.floor(now() / 1e3);
          case "strftime":
            return strftime(a.length ? s2(0) : "%c", a[1] ? n(1) * 1e3 : now());
          case "sprintf":
            return printf(s2(0), a.slice(1).map((x) => S3(U2(ev(x)))));
          case "split": {
            const t = s2(0), sep = a[2] ? s2(2) : V.FS;
            const w2 = sep === " " ? t.trim().split(/\s+/).filter(Boolean) : t.split(sep.length === 1 ? sep : new RegExp(sep));
            A2[a[1][1]] = new Map(w2.map((x, i) => [String(i + 1), new Str(x)]));
            return w2.length;
          }
          case "match": {
            const m = mre(a[1]).exec(s2(0));
            V.RSTART = m ? m.index + 1 : 0;
            V.RLENGTH = m ? m[0].length : -1;
            return V.RSTART;
          }
          case "sub":
          case "gsub": {
            const tgt = a[2] ?? ["$", ["n", 0]];
            let k = 0;
            const r0 = mre(a[0]);
            const t = S3(U2(ev(tgt))).replace(new RegExp(r0.source, e[1] === "gsub" ? "g" : ""), (m) => {
              k++;
              return s2(1).replace(/\\&/g, "\0").replace(/&/g, m).replace(/\0/g, "&");
            });
            if (k) assign(tgt, t);
            return k;
          }
        }
      }
    }
    throw new Usage("awk: cmd. line:1: syntax error", 2);
  };
  const sig = (k) => {
    const e = new Error(k);
    e.awk = k;
    return e;
  };
  const files2 = {};
  const run = (s2) => {
    if (++steps > 2e6) throw new Usage("awk: program ran too long", 2);
    switch (s2[0]) {
      case "blk":
        s2[1].forEach(run);
        break;
      case "print":
      case "printf": {
        const t = s2[0] === "print" ? (s2[1].length ? s2[1].map((e) => S3(U2(ev(e)))).join(V.OFS) : F3[0]) + V.ORS : printf(S3(U2(ev(s2[1][0]))), s2[1].slice(1).map((e) => S3(U2(ev(e)))));
        if (s2[2]) {
          const f = S3(U2(ev(s2[2][1])));
          out(t, f, s2[2][0] === ">>" || files2[f]);
          files2[f] = 1;
        } else out(t);
        break;
      }
      case "e":
        ev(s2[1]);
        break;
      case "if":
        B(ev(s2[1])) ? run(s2[2]) : s2[3] && run(s2[3]);
        break;
      case "for":
        if (s2[1]) ev(s2[1]);
        while (!s2[2] || B(ev(s2[2]))) {
          try {
            run(s2[4]);
          } catch (x) {
            if (x.awk === "break") break;
            if (x.awk !== "continue") throw x;
          }
          if (s2[3]) ev(s2[3]);
          if (++steps > 2e6) throw new Usage("awk: program ran too long", 2);
        }
        break;
      case "forin":
        for (const k of [...A2[s2[2]]?.keys() ?? []]) {
          V[s2[1]] = new Str(k);
          try {
            run(s2[3]);
          } catch (x) {
            if (x.awk === "break") break;
            if (x.awk !== "continue") throw x;
          }
        }
        break;
      case "del":
        if (s2[1][0] === "ix") A2[s2[1][1]]?.delete(s2[1][2].map((k) => S3(U2(ev(k)))).join(""));
        else delete A2[s2[1][1]];
        break;
      default:
        throw sig(s2[0]);
    }
  };
  const phase = (k) => {
    for (const [p, b] of rules) if (p?.[0] === k && p.length === 1) run(b);
  };
  const sp = (p) => p?.length === 1 && (p[0] === "BEGIN" || p[0] === "END");
  try {
    phase("BEGIN");
    if (rules.some(([p]) => p?.[0] !== "BEGIN" || p.length > 1)) for (const f of files) {
      V.FNR = 0;
      V.FILENAME = f.name;
      for (const l of lines(f.text)) {
        V.NR++;
        V.FNR++;
        setRec(l);
        try {
          for (const [p, b] of rules) {
            if (sp(p)) continue;
            let ok2;
            if (!p) ok2 = true;
            else if (p[0] === "rng") {
              ok2 = p[3].on;
              if (!ok2 && B(ev(p[1]))) ok2 = p[3].on = true;
              if (ok2 && B(ev(p[2]))) p[3].on = false;
            } else ok2 = B(ev(p));
            if (ok2) run(b ?? ["print", []]);
          }
        } catch (x) {
          if (x.awk !== "next") throw x;
        }
      }
    }
  } catch (x) {
    if (x.awk !== "exit") throw x;
  }
  try {
    phase("END");
  } catch (x) {
    if (x.awk !== "exit") throw x;
  }
}
cmds.awk = async (c) => {
  const { printf } = await import("./commands.SK6LNV4Z.js");
  const [o, r] = opts(c, "F:v:f:", {}, { stopAtFirst: true, code: 2 });
  const vars = {};
  c.args.forEach((a, i) => {
    const m = /^(\w+)=([\s\S]*)$/.exec(a === "-v" ? c.args[i + 1] ?? "" : /^-v./.test(a) ? a.slice(2) : "");
    if (m) vars[m[1]] = /^-?\d+(\.\d+)?$/.test(m[2]) ? +m[2] : m[2];
  });
  const prog2 = o.f ? c.vfs.read(c.abs(o.f), c.who) : r.shift();
  if (prog2 === void 0) throw new Usage("Usage: awk [POSIX or GNU style options] [--] 'program' file ...", 2);
  const s2 = c.input(r);
  awk(prog2, s2, { fs: o.F === "\\t" ? "	" : o.F ?? " ", vars, printf, now: () => c.sh.now(), out: (t, f, app) => {
    if (f && f !== "/dev/stderr") c.vfs.write(c.abs(f), t, c.who, { append: !!app });
    else c.out(t);
  } });
  return s2.bad ? 2 : 0;
};
cmds.gawk = cmds.awk;

// src/ui/sound.js
var ac = null;
var on = true;
try {
  on = localStorage.getItem("ss-sound") !== "off";
} catch {
}
var soundOn = () => on;
function setSound(v) {
  on = v;
  try {
    localStorage.setItem("ss-sound", v ? "on" : "off");
  } catch {
  }
  if (v) play("tick");
}
var tone = (f, t, d, type = "sine", g = 0.05, to) => {
  const o = ac.createOscillator(), a = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(g, t + 6e-3);
  a.gain.exponentialRampToValueAtTime(1e-4, t + d);
  o.connect(a).connect(ac.destination);
  o.start(t);
  o.stop(t + d + 0.02);
};
var hiss = (t, d, f, g) => {
  const n = ac.createBufferSource(), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
  n.buffer = b;
  const q = ac.createBiquadFilter();
  q.type = "bandpass";
  q.frequency.value = f;
  const a = ac.createGain();
  a.gain.value = g;
  n.connect(q).connect(a).connect(ac.destination);
  n.start(t);
};
var S2 = {
  tick: (t) => tone(1400, t, 0.03, "triangle", 0.02),
  open: (t) => tone(320, t, 0.12, "sine", 0.03, 620),
  close: (t) => tone(520, t, 0.1, "sine", 0.025, 260),
  snap: (t) => {
    hiss(t, 0.05, 2600, 0.16);
    tone(180, t, 0.07, "triangle", 0.08, 90);
  },
  bad: (t) => {
    tone(200, t, 0.12, "square", 0.02);
    tone(160, t + 0.1, 0.16, "square", 0.02);
  },
  good: (t) => {
    tone(660, t, 0.16, "sine", 0.05);
    tone(990, t + 0.08, 0.24, "sine", 0.05);
  },
  win: (t) => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.085, 0.42, "triangle", 0.05)),
  beep: (t) => tone(1e3, t, 0.16, "square", 0.03),
  beep3: (t) => [0, 0.3, 0.6].forEach((d) => tone(1e3, t + d, 0.18, "square", 0.03)),
  rabbit: (t) => [392, 523, 494, 740, 698, 988].forEach((f, i) => tone(f, t + i * 0.07, 0.16, "triangle", 0.045)),
  fan: (t) => hiss(t, 1.4, 420, 0.05)
};
function play(n) {
  if (!on) return;
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    S2[n]?.(ac.currentTime + 5e-3);
  } catch {
  }
}

// src/apps/terminal.js
withHelp();
var COL = { 30: "k", 31: "r", 32: "g", 33: "y", 34: "b", 35: "m", 36: "c", 37: "w", 90: "K" };
function ansi(text, st2 = {}) {
  const out = document.createDocumentFragment();
  const re = /\x1b\[([\d;]*)m/g;
  let i = 0, m;
  const put3 = (t) => {
    if (!t) return;
    const c = [st2.b && "tb", st2.d && "td", st2.v && "tv", st2.f && "t" + st2.f, st2.g && "tg" + st2.g].filter(Boolean).join(" ");
    out.append(c ? h("span", { class: c }, t) : t);
  };
  while (m = re.exec(text)) {
    put3(text.slice(i, m.index));
    i = re.lastIndex;
    for (const c of (m[1] || "0").split(";").map(Number)) {
      if (!c) {
        st2.b = st2.d = st2.v = st2.f = st2.g = null;
      } else if (c === 1) st2.b = 1;
      else if (c === 2) st2.d = 1;
      else if (c === 7) st2.v = 1;
      else if (COL[c]) st2.f = COL[c];
      else if (COL[c - 10]) st2.g = COL[c - 10];
    }
  }
  put3(text.slice(i));
  return out;
}
var BASH = {
  parse,
  complete,
  more: (e) => e instanceof Incomplete,
  syntax: (e, l, t) => {
    if (!(e instanceof SyntaxErr)) return false;
    t.write(`bash: ${e.message}
`);
    t.sh.code = 2;
    return true;
  },
  crash: (e) => `bash: something went wrong in the simulation: ${e.message}
`,
  hist: true,
  cont: () => ["> "],
  keys: ["|", "/", "-", "~", ">"],
  prompt: (p) => [h("b.p-u", { class: p.user === "root" ? "root" : "" }, `${p.user}@${p.host}`), ":", h("b.p-d", {}, p.dir), p.sym + " "],
  start: (t, note) => {
    const m = t.m;
    const sh = new Shell({ ...m, user: m.user, cmds, missing: [...m.missing ?? []], note });
    sh.term = t;
    m.sh = sh;
    sh.history = m.history ??= [];
    Object.assign(sh.aliases, { ls: "ls --color=auto", grep: "grep --color=auto", ll: "ls -alF", la: "ls -A", l: "ls -CF" });
    if (m.start) sh.cwd = m.start;
    sh.vars.PWD = sh.cwd;
    return sh;
  },
  hello: (t) => {
    if (typeof t.m.banner === "string") t.write(t.m.banner + "\n");
    else if (t.m.banner !== false) t.write(`Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-49-generic x86_64)

  This is a simulated computer. Nothing here can harm yours.
  \x1B[32mman ls\x1B[0m opens the manual. \x1B[32mCtrl+C\x1B[0m stops a command.

Last login: Tue Nov 17 17:41:09 2026 from 10.20.4.31
`);
  }
};
var Term = class {
  constructor(el, ctx, lang = BASH) {
    this.lang = lang;
    this.ctx = ctx;
    this.m = ctx.machine;
    this.st = {};
    this.queue = [];
    this.hi = null;
    this.busy = false;
    this.cols = 80;
    this.out = h("pre.t-out", { ariaLive: "off" });
    this.prompt = h("span.t-prompt");
    this.mirror = h("span.t-mirror");
    this.line = h("div.t-line", {}, this.prompt, this.mirror);
    this.ta = h("textarea.t-in", { rows: 1, spellcheck: false, autocapitalize: "off", autocomplete: "off", ariaLabel: "Terminal input", "data-focus": "" });
    this.ta.setAttribute("autocorrect", "off");
    this.ta.dataset.focus = "";
    this.scroll = h("div.t-scroll", {}, this.out, this.line);
    this.keys = h("div.t-keys", {}, [["Tab", "Tab"], ["Ctrl+C", "c"], ["↑", "ArrowUp"], ["↓", "ArrowDown"], ...lang.keys.map((k) => [k, k]), ["Esc", "Escape"]].map(([l, k]) => h("button", { type: "button", onPointerdown: (e) => {
      e.preventDefault();
      if (k.length === 1 && l !== "Ctrl+C") {
        if (this.mode) this.mode.key({ key: k, preventDefault() {
        } });
        else {
          this.insert(k);
        }
      } else this.key({ key: k, ctrlKey: l === "Ctrl+C", preventDefault() {
      }, fake: true });
      this.ta.focus();
    } }, l)));
    this.el = h("div.term", { onMousedown: (e) => {
      this.md = [e.clientX, e.clientY];
    }, onMouseup: (e) => {
      if (!String(getSelection()) && !e.target.closest(".t-full textarea,.t-full button,.t-keys")) this.ta.focus({ preventScroll: true });
    } }, this.scroll, this.ta, this.keys);
    el.append(this.el);
    this.ta.addEventListener("input", () => {
      if (this.mode) {
        if (this.mode.text) this.mode.text(this.ta.value);
        this.ta.value = "";
        return;
      }
      this.draw();
    });
    this.ta.addEventListener("keydown", (e) => this.key(e));
    this.ta.addEventListener("paste", (e) => this.paste(e));
    for (const ev of ["focus", "blur"]) this.ta.addEventListener(ev, () => {
      this.el.classList.toggle("foc", ev === "focus");
      this.draw();
    });
    document.addEventListener("selectionchange", this.sel = () => {
      if (document.activeElement === this.ta) this.draw();
    });
    this.ro = new ResizeObserver(() => this.measure());
    this.ro.observe(this.el);
    this.sh = lang.start(this, (t, ...a) => this.note(t, ...a));
    lang.hello(this);
    this.showPrompt();
    requestAnimationFrame(() => this.measure());
  }
  note(t, ...a) {
    const S3 = this.ctx.state;
    if (t === "invoke") return;
    if (t === "ran") {
      if (a[2] === 0 && a[0] !== "[") store.cmd(a[0]);
      S3?.note("ran", a[0], a[1], a[2]);
      return;
    }
    if (t === "rmroot") {
      S3?.note("egg", "rmroot");
      return;
    }
    S3?.note(t, ...a);
  }
  measure() {
    const p = h("span", { style: { visibility: "hidden", position: "absolute" } }, "M".repeat(40));
    this.out.append(p);
    const w2 = p.getBoundingClientRect().width / 40;
    p.remove();
    if (w2) {
      this.cw = w2;
      this.cols = Math.max(24, Math.floor((this.scroll.clientWidth - 24) / w2));
      this.rows = Math.max(6, Math.floor((this.scroll.clientHeight - 16) / (this.lh = parseFloat(getComputedStyle(this.out).lineHeight) || 19)));
    }
    this.mode?.resize?.();
  }
  write(s2) {
    if (!s2) return;
    if (s2.includes("\b")) s2 = s2.replace(/[^\n]\x08/g, "");
    if (this.out.lastChild?.nodeType === 3 && this.out.childNodes.length > 6e3) while (this.out.childNodes.length > 4e3) this.out.firstChild.remove();
    this.out.append(ansi(s2, this.st));
    this.pin();
  }
  pin() {
    if (this.pinning) return;
    this.pinning = true;
    requestAnimationFrame(() => {
      this.pinning = false;
      this.scroll.scrollTop = this.scroll.scrollHeight;
    });
  }
  clear() {
    clear(this.out);
    this.st = {};
  }
  promptNodes() {
    if (this.asking) return [this.asking.prompt];
    if (this.more) return this.lang.cont(this);
    return this.lang.prompt(this.sh.prompt(), this);
  }
  showPrompt() {
    clear(this.prompt).append(...this.promptNodes());
    this.line.hidden = false;
    this.draw();
    this.pin();
  }
  draw() {
    if (this.mode) return;
    const v = this.ta.value, a = this.ta.selectionStart ?? v.length, b = this.ta.selectionEnd ?? a;
    const hide = this.asking?.secret;
    clear(this.mirror);
    if (hide) {
      this.mirror.append(h("i.caret", {}, " "));
      return;
    }
    this.mirror.append(v.slice(0, a));
    if (a !== b) this.mirror.append(h("mark", {}, v.slice(a, b)), v.slice(b));
    else this.mirror.append(h("i.caret", {}, v[a] && v[a] !== "\n" ? v[a] : " "), v.slice(a + 1));
  }
  insert(t) {
    const a = this.ta.selectionStart, b = this.ta.selectionEnd;
    this.ta.setRangeText(t, a, b, "end");
    this.draw();
  }
  setLine(t) {
    this.ta.value = t;
    this.ta.setSelectionRange(t.length, t.length);
    this.draw();
    this.pin();
  }
  type(t) {
    if (this.mode || this.busy) return;
    this.setLine(t);
    this.ta.focus();
  }
  paste(e) {
    const t = e.clipboardData?.getData("text") ?? "";
    if (this.mode?.paste) {
      e.preventDefault();
      this.mode.paste(t);
      return;
    }
    if (!t.includes("\n")) return;
    e.preventDefault();
    const L2 = t.replace(/\r/g, "").split("\n");
    this.insert(L2.shift());
    const last2 = L2.pop();
    this.queue.push(...L2, { rest: last2 });
    this.enter();
  }
  key(e) {
    if (this.mode) {
      if (this.mode.key(e) !== false) e.preventDefault();
      return;
    }
    const k = e.key, ta = this.ta;
    const c = e.ctrlKey && !e.metaKey && !e.altKey;
    const v = ta.value, p = ta.selectionStart;
    const stop = () => e.preventDefault();
    if (c && k.toLowerCase() === "c") {
      if (String(getSelection()) && !e.fake && !this.busy) return;
      stop();
      if (this.busy && !this.asking) {
        this.write("^C\n");
        this.sh.job?.interrupt();
        this.ctx.state?.set("ctrlc");
      } else {
        this.commit("^C");
        this.more = "";
        if (this.asking) {
          const a = this.asking;
          this.asking = null;
          a.reject(new Interrupt());
        } else {
          this.sh.code = 130;
          this.showPrompt();
        }
        this.ctx.state?.set("ctrlc");
      }
      this.queue = [];
      return;
    }
    if (c && k.toLowerCase() === "z" && this.busy) {
      stop();
      this.write("^Z");
      if (!this.sh.job?.stop()) this.write("\n");
      this.ctx.state?.set("ctrlz");
      return;
    }
    if (this.rs) {
      if (this.rsKey(e)) {
        stop();
        return;
      }
    }
    if (k === "Enter") {
      stop();
      this.enter();
      return;
    }
    if (this.busy && !this.asking) {
      if (c && k.toLowerCase() === "l") {
        stop();
        this.clear();
      }
      if (k === "Tab") stop();
      return;
    }
    if (c) switch (k.toLowerCase()) {
      case "l":
        stop();
        this.clear();
        this.ctx.state?.set("ctrll");
        return;
      case "d":
        if (!v) {
          stop();
          if (!this.asking) this.exitShell(0, true);
          else if (/^at> /.test(this.asking.prompt.textContent)) {
            const a = this.asking;
            this.asking = null;
            this.line.hidden = true;
            a.resolve("<EOT>");
          }
        } else {
          stop();
          ta.setRangeText("", p, p + 1, "end");
          this.draw();
        }
        return;
      case "a":
        stop();
        ta.setSelectionRange(0, 0);
        this.draw();
        this.ctx.state?.set("ctrla");
        return;
      case "e":
        stop();
        ta.setSelectionRange(v.length, v.length);
        this.draw();
        return;
      case "u":
        stop();
        this.kill = v.slice(0, p);
        ta.value = v.slice(p);
        ta.setSelectionRange(0, 0);
        this.draw();
        this.ctx.state?.set("ctrlu");
        return;
      case "k":
        stop();
        this.kill = v.slice(p);
        ta.value = v.slice(0, p);
        this.draw();
        return;
      case "y":
        stop();
        this.insert(this.kill ?? "");
        return;
      case "w": {
        stop();
        const m = /\S*\s*$/.exec(v.slice(0, p));
        const s2 = p - m[0].length;
        this.kill = m[0];
        ta.value = v.slice(0, s2) + v.slice(p);
        ta.setSelectionRange(s2, s2);
        this.draw();
        return;
      }
      case "p":
        stop();
        this.hist(-1);
        return;
      case "n":
        stop();
        this.hist(1);
        return;
      case "r":
        stop();
        if (!this.asking) {
          this.rs = { q: "", i: this.sh.history.length, hit: "" };
          this.rsDraw();
        }
        return;
    }
    if (k === "Tab") {
      stop();
      if (!this.asking) this.tab();
      return;
    }
    this.tabs = 0;
    if (k === "ArrowUp") {
      stop();
      if (!this.asking) this.hist(-1);
      return;
    }
    if (k === "ArrowDown") {
      stop();
      if (!this.asking) this.hist(1);
      return;
    }
    if (k === "PageUp" || k === "PageDown") {
      stop();
      this.scroll.scrollBy(0, (k === "PageUp" ? -1 : 1) * this.scroll.clientHeight * 0.8);
      return;
    }
    if (k === "Escape") {
      e.stopPropagation?.();
      return;
    }
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(k)) requestAnimationFrame(() => this.draw());
  }
  hist(d) {
    const H2 = this.sh.history;
    if (!H2.length) return;
    if (this.hi == null) {
      if (d > 0) return;
      this.save = this.ta.value;
      this.hi = H2.length;
    }
    this.hi = Math.max(0, Math.min(H2.length, this.hi + d));
    this.setLine(this.hi === H2.length ? this.save ?? "" : H2[this.hi]);
    if (this.hi === H2.length) this.hi = null;
    this.ctx.state?.set("history-arrow");
  }
  rsDraw() {
    clear(this.prompt).append(`(${this.rs.bad ? "failed " : ""}reverse-i-search)\`${this.rs.q}': `);
    this.ta.value = this.rs.hit;
    this.draw();
  }
  rsKey(e) {
    const r = this.rs, k = e.key;
    const find2 = (from) => {
      for (let i = from; i >= 0; i--) if (this.sh.history[i]?.includes(r.q)) {
        r.i = i;
        r.hit = this.sh.history[i];
        r.bad = false;
        return;
      }
      r.bad = true;
    };
    if (e.ctrlKey && k.toLowerCase() === "r") {
      find2(r.i - 1);
      this.rsDraw();
      return true;
    }
    if (k === "Backspace") {
      r.q = r.q.slice(0, -1);
      find2(this.sh.history.length - 1);
      this.rsDraw();
      return true;
    }
    if (k.length === 1 && !e.ctrlKey && !e.metaKey) {
      r.q += k;
      find2(Math.min(r.i, this.sh.history.length - 1));
      this.rsDraw();
      return true;
    }
    if (["Shift", "Control", "Alt", "Meta"].includes(k)) return true;
    this.rs = null;
    this.showPrompt();
    this.setLine(r.hit);
    if (r.hit) this.ctx.state?.set("ctrlr");
    return k === "Escape" || e.ctrlKey && k === "g";
  }
  tab() {
    const v = this.ta.value.slice(0, this.ta.selectionStart), rest = this.ta.value.slice(this.ta.selectionStart);
    const { word, items } = this.lang.complete(this.sh, v);
    if (!items.length) {
      play("tick");
      return;
    }
    const pre = v.slice(0, v.length - word.length);
    const set = (w2) => {
      this.ta.value = pre + w2 + rest;
      const p = (pre + w2).length;
      this.ta.setSelectionRange(p, p);
      this.draw();
    };
    if (items.length === 1) {
      set(items[0].v);
      this.tabs = 0;
      this.ctx.state?.set("tab");
      return;
    }
    let c = items[0].v;
    for (const { v: x } of items) while (!x.startsWith(c)) c = c.slice(0, -1);
    c = c.trimEnd();
    if (c.length > word.length) {
      set(c);
      this.ctx.state?.set("tab");
      return;
    }
    this.tabs = (this.tabs ?? 0) + 1;
    if (this.tabs > 1) {
      this.commit("");
      if (items.length > 120) this.write(`Display all ${items.length} possibilities? Too many to list here. Type another letter first.
`);
      else this.write(columns(items.map((i) => ({ s: i.label, w: i.label.length })), this.cols));
      this.ctx.state?.set("tabtab");
      this.showPrompt();
    }
  }
  commit(suffix = "") {
    const secret = this.asking?.secret;
    const f = document.createDocumentFragment();
    f.append(...[...this.prompt.childNodes].map((n) => n.cloneNode(true)), secret ? "" : this.ta.value, suffix, "\n");
    this.st = {};
    this.out.append(f);
  }
  async enter() {
    const v = this.ta.value;
    if (this.busy && !this.asking) {
      this.write("\n");
      this.ta.value = "";
      return;
    }
    this.commit();
    this.ta.value = "";
    this.hi = null;
    if (this.asking) {
      const a = this.asking;
      this.asking = null;
      this.line.hidden = true;
      a.resolve(v);
      return;
    }
    if (this.rs) this.rs = null;
    let line2 = this.more ? this.more + "\n" + v : v;
    if (!line2.trim()) {
      this.write(this.sh.reap?.() ?? "");
      this.showPrompt();
      return this.next();
    }
    if (!this.more && this.lang.hist) {
      const x = this.expandHist(line2);
      if (x === null) {
        this.showPrompt();
        return this.next();
      }
      if (x !== line2) {
        this.write(x + "\n");
        line2 = x;
      }
    }
    if (this.lang.hist && /^\s*:\s*\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/.test(line2)) {
      this.sh.history.push(line2);
      this.ctx.state?.note("egg", "forkbomb");
      this.write("bash: fork: retry: Resource temporarily unavailable\nbash: fork: retry: Resource temporarily unavailable\nbash: fork: nice try. This shell can count.\n");
      this.showPrompt();
      return this.next();
    }
    try {
      this.lang.parse(line2, this);
      this.more = "";
    } catch (e) {
      if (this.lang.more(e)) {
        this.more = line2;
        this.showPrompt();
        return this.next();
      }
      this.more = "";
      if (this.lang.syntax(e, line2, this)) {
        this.push(line2);
        this.ctx.state?.note("line", line2, 2);
        this.showPrompt();
        return this.next();
      }
      throw e;
    }
    this.push(line2);
    this.busy = true;
    this.line.hidden = true;
    try {
      const code = await this.sh.run(line2);
      this.ctx.state?.note("line", line2, code);
    } catch (e) {
      console.error(e);
      this.write(this.lang.crash(e));
    }
    this.busy = false;
    if (this.dead) return;
    if (this.out.lastChild && !/\n$/.test(this.out.textContent.slice(-1))) this.write("\n");
    this.write(this.sh.reap?.() ?? "");
    this.showPrompt();
    this.next();
  }
  push(l) {
    const H2 = this.sh.history;
    if (H2.at(-1) !== l) H2.push(l);
  }
  next() {
    const n = this.queue.shift();
    if (n === void 0) return;
    if (typeof n === "object") {
      this.insert(n.rest);
      return;
    }
    this.ta.value = n;
    this.enter();
  }
  expandHist(l) {
    const H2 = this.sh.history;
    let bad = null;
    if (!/!/.test(l)) return l;
    const r = l.replace(/'[^']*'|!(!|\$|-?\d+|[A-Za-z][\w-]*)/g, (m, k) => {
      if (!k) return m;
      let x;
      if (k === "!") x = H2.at(-1);
      else if (k === "$") x = H2.at(-1)?.split(/\s+/).at(-1);
      else if (/^-?\d+$/.test(k)) x = +k < 0 ? H2.at(+k) : H2[+k - 1];
      else x = H2.findLast((y) => y.startsWith(k));
      if (x === void 0) {
        bad = m;
        return m;
      }
      return x;
    });
    if (bad) {
      this.write(`bash: ${bad}: event not found
`);
      return null;
    }
    if (r !== l) this.ctx.state?.set("bang");
    return r;
  }
  ask(prompt, { secret = false } = {}) {
    return new Promise((resolve, reject) => {
      this.asking = { prompt: h("span", {}, prompt), secret, resolve, reject };
      const tail = this.out.lastChild;
      if (tail && !/\n$/.test(this.out.textContent.slice(-1)) && this.out.textContent) this.write("\n");
      this.showPrompt();
      this.ta.focus();
      if (this.queue.length && typeof this.queue[0] === "string") this.next();
    });
  }
  exitShell(code, viaD) {
    const f = this.sh.popFrame();
    if (viaD) {
      this.commit();
      this.write(f ? "logout\n" : "");
    }
    if (f) {
      if (f.users) this.sh.users = f.users;
      if (f.kind === "ssh") this.write(`Connection to ${f.label} closed.
`);
      this.ctx.state?.note("left", f.kind);
    } else this.write("logout\nThis is your last shell, so the lab keeps it open.\n");
    if (viaD) this.showPrompt();
  }
  // ---- full-screen modes ----
  full(build) {
    return new Promise((res2) => {
      const el = h("div.t-full");
      const prev = this.mode;
      const done = (v) => {
        el.remove();
        this.mode = prev;
        this.el.classList.toggle("is-full", !!prev);
        this.ta.value = "";
        this.ta.focus();
        res2(v);
      };
      this.el.append(el);
      this.el.classList.add("is-full");
      this.ta.value = "";
      this.mode = build(el, done);
      this.ta.focus();
      this.mode.resize?.();
    });
  }
  pager(text, { title = "", numbers = false, man = false } = {}) {
    return this.full((el, done) => {
      const plain = text.replace(/\n$/, "").split("\n");
      const view = h("pre.pg"), bar = h("div.pg-bar");
      el.append(view, bar);
      let top = 0, cmd = null, pat = null, msg = "", num = numbers;
      const wrapN = () => Math.max(1, Math.floor(view.clientHeight / (this.lh || 19)));
      const st2 = this.ctx.state;
      const max = () => Math.max(0, plain.length - wrapN());
      const draw = () => {
        const R4 = wrapN();
        top = Math.max(0, Math.min(max(), top));
        clear(view);
        const L2 = plain.slice(top, top + R4);
        L2.forEach((l, i) => {
          const row2 = h("div.pg-l");
          if (num) row2.append(h("span.td", {}, String(top + i + 1).padStart(6) + " "));
          if (pat && pat.test(l.replace(/\x1b\[[\d;]*m/g, ""))) {
            let x = l.replace(/\x1b\[[\d;]*m/g, ""), m;
            const g = new RegExp(pat.source, "gi");
            let k = 0;
            while ((m = g.exec(x)) && m[0]) {
              row2.append(x.slice(k, m.index), h("mark", {}, m[0]));
              k = g.lastIndex;
            }
            row2.append(x.slice(k));
          } else row2.append(ansi(l || " "));
          view.append(row2);
        });
        for (let i = L2.length; i < R4; i++) view.append(h("div.pg-l.tK", {}, "~"));
        const end = top >= max();
        clear(bar).append(cmd != null ? cmd + "▏" : msg ? h("span.tv", {}, msg) : h("span.tv", {}, man ? ` ${title} line ${top + 1}${end ? " (END)" : ""} (q to quit, / to search) ` : end ? "(END)" : top === 0 ? title : `${title} ${Math.round((top + R4) / plain.length * 100)}%`));
        if (cmd == null && !msg && !man && !end) bar.append(h("span.td", {}, "  space next page   / search   q quit"));
        msg = "";
      };
      const find2 = (from, d) => {
        for (let i = from; i >= 0 && i < plain.length; i += d) if (pat.test(plain[i].replace(/\x1b\[[\d;]*m/g, ""))) {
          top = i;
          draw();
          return;
        }
        msg = "Pattern not found  (press RETURN)";
        draw();
      };
      el.addEventListener("wheel", (e) => {
        top += Math.sign(e.deltaY) * 3;
        draw();
      }, { passive: true });
      return { resize: draw, key: (e) => {
        const k = e.key;
        if (k.length > 1 && /^(Shift|Control|Alt|Meta|CapsLock)$/.test(k)) return false;
        if (e.metaKey) return false;
        if (cmd != null) {
          if (k === "Enter") {
            const q = cmd.slice(1), sl = cmd[0];
            cmd = null;
            if (sl === "/" && q) {
              try {
                pat = new RegExp(q, "i");
              } catch {
                pat = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
              }
              st2?.set("pager-search");
              find2(top + (pat.test(plain[top] ?? "") ? 1 : 0), 1);
              return;
            }
            if (sl === ":" && q === "q") return done();
            draw();
          } else if (k === "Escape") {
            cmd = null;
            draw();
          } else if (k === "Backspace") {
            cmd = cmd.length > 1 ? cmd.slice(0, -1) : null;
            draw();
          } else if (k.length === 1 && !e.ctrlKey) {
            cmd += k;
            draw();
          }
          return;
        }
        const R4 = wrapN();
        if (k === "q" || k === "Q" || e.ctrlKey && k === "c") {
          st2?.set("pager-quit");
          return done();
        }
        if (k === " " || k === "f" || k === "PageDown") {
          top += R4 - 1;
          st2?.set("pager-page");
        } else if (k === "b" || k === "PageUp") top -= R4 - 1;
        else if (k === "d") top += R4 >> 1;
        else if (k === "u") top -= R4 >> 1;
        else if (k === "j" || k === "ArrowDown" || k === "Enter") top++;
        else if (k === "k" || k === "ArrowUp") top--;
        else if (k === "g" || k === "Home") top = 0;
        else if (k === "G" || k === "End") {
          top = max();
          st2?.set("pager-end");
        } else if (k === "/") cmd = "/";
        else if (k === ":") cmd = ":";
        else if (k === "n" && pat) return find2(top + 1, 1);
        else if (k === "N" && pat) return find2(top - 1, -1);
        else if (k === "h") msg = "space/b: page  j/k: line  g/G: top/end  /word: search  n/N: next/previous  q: quit";
        else return false;
        draw();
      } };
    });
  }
  nano(path, label, c) {
    const vfs = c.vfs, who2 = c.who;
    let base = "", isNew = true, deny = "";
    if (path) {
      try {
        base = vfs.read(path, who2);
        isNew = false;
        this.sh.note("read", path);
      } catch (e) {
        if (e.code !== "ENOENT") deny = e.message;
      }
    }
    return this.full((el, done) => {
      let name = label ?? "", cut = "", ask = null;
      const head = h("div.na-h"), ed = h("textarea.na-e", { spellcheck: false, value: base, ariaLabel: "nano editor" }), msg = h("div.na-m"), ab = h("div.na-a", { hidden: true }), foot2 = h("div.na-f");
      ed.setAttribute("autocorrect", "off");
      ed.setAttribute("autocapitalize", "off");
      el.classList.add("nano");
      el.append(head, ed, msg, ab, foot2);
      let saved = base;
      const dirty = () => ed.value !== saved;
      const say = (t) => {
        clear(msg);
        if (t) msg.append(h("span.tv", {}, `[ ${t} ]`));
      };
      const H2 = () => {
        clear(head).append(h("span", {}, "  GNU nano 7.2"), h("span", {}, name || "New Buffer"), h("span", {}, dirty() ? "Modified  " : ""));
      };
      const keyOf = (l) => l.replace("^", "").toLowerCase();
      const F3 = (L2) => {
        clear(foot2).append(...L2.map(([k, t]) => h("button", { type: "button", tabIndex: -1, onPointerdown: (e) => {
          e.preventDefault();
          act(keyOf(k));
        } }, h("b", {}, k), " " + t)));
      };
      const main = [["^G", "Help"], ["^O", "Write Out"], ["^W", "Where Is"], ["^K", "Cut"], ["^X", "Exit"], ["^R", "Read File"], ["^\\", "Replace"], ["^U", "Paste"], ["^C", "Location"], ["^/", "Go To Line"]];
      F3(main);
      const prompt = (q, val, keys, cb) => {
        ask = { cb, keys };
        ab.hidden = false;
        clear(ab).append(h("span", {}, q));
        let i = null;
        if (val != null) {
          i = h("input", { value: val, spellcheck: false, ariaLabel: q });
          ab.append(i);
          i.focus();
          i.select();
          i.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
              e.preventDefault();
              const v = i.value;
              end();
              cb(v);
            } else if (e.key === "Escape" || e.ctrlKey && e.key.toLowerCase() === "c") {
              e.preventDefault();
              end();
              say("Cancelled");
            }
          });
        }
        F3(keys);
      };
      const end = () => {
        ask = null;
        ab.hidden = true;
        F3(main);
        ed.focus();
      };
      const write = (then) => prompt("File Name to Write: ", name, [["^C", "Cancel"]], (n) => {
        if (!n) return say("Cancelled");
        const p = this.sh.abs(n);
        try {
          let t = ed.value;
          if (t && !t.endsWith("\n")) t += "\n";
          vfs.write(p, t, who2);
          saved = ed.value = t;
          name = n;
          this.sh.note("wrote", p);
          this.ctx.state?.set("nano-saved");
          say(`Wrote ${t.split("\n").length - 1} lines`);
          H2();
          then?.();
        } catch (e) {
          say(`Error writing ${n}: ${e.message}`);
          play("bad");
        }
      });
      const lineAt = () => {
        const p = ed.selectionStart, v = ed.value;
        const a = v.lastIndexOf("\n", p - 1) + 1;
        let b = v.indexOf("\n", p);
        if (b < 0) b = v.length;
        else b++;
        return [a, b];
      };
      let lastCut = -1;
      const act = (k) => {
        if (ask) {
          if (k === "c") {
            end();
            say("Cancelled");
          } else if (ask.yn) {
            const f = ask.yn;
            if (k === "y") {
              end();
              f(true);
            } else if (k === "n") {
              end();
              f(false);
            }
          }
          return;
        }
        if (k === "x") {
          if (!dirty()) return done();
          prompt("Save modified buffer? ", null, [["Y", "Yes"], ["N", "No"], ["^C", "Cancel"]], null);
          ask.yn = (y) => y ? write(done) : done();
          return;
        }
        if (k === "o") return write();
        if (k === "k") {
          const [a, b] = lineAt();
          const t = ed.value.slice(a, b);
          cut = lastCut === a ? cut + t : t;
          lastCut = a;
          ed.setRangeText("", a, b, "start");
          H2();
          return;
        }
        if (k === "u") {
          ed.setRangeText(cut, ed.selectionStart, ed.selectionEnd, "end");
          H2();
          return;
        }
        if (k === "w") return prompt("Search: ", this.lastS ?? "", [["^C", "Cancel"]], (q) => {
          this.lastS = q;
          const v = ed.value.toLowerCase();
          let i = v.indexOf(q.toLowerCase(), ed.selectionEnd);
          if (i < 0) i = v.indexOf(q.toLowerCase());
          if (i < 0) return say(`"${q}" not found`);
          ed.setSelectionRange(i, i + q.length);
          const ln = v.slice(0, i).split("\n").length;
          ed.scrollTop = Math.max(0, (ln - 5) * (this.lh ?? 19));
          this.ctx.state?.set("nano-search");
        });
        if (k === "\\") return prompt("Search (to replace): ", "", [["^C", "Cancel"]], (q) => q && prompt(`Replace "${q}" with: `, "", [["^C", "Cancel"]], (r) => {
          const n = ed.value.split(q).length - 1;
          ed.value = ed.value.split(q).join(r);
          say(`Replaced ${n} occurrence${n === 1 ? "" : "s"}`);
          H2();
        }));
        if (k === "/" || k === "_") return prompt("Enter line number: ", "", [["^C", "Cancel"]], (q) => {
          const L2 = ed.value.split("\n"), n = Math.max(1, Math.min(L2.length, +q || 1));
          const p = L2.slice(0, n - 1).join("\n").length + (n > 1 ? 1 : 0);
          ed.setSelectionRange(p, p);
        });
        if (k === "c") {
          const v = ed.value.slice(0, ed.selectionStart).split("\n");
          return say(`line ${v.length}/${ed.value.split("\n").length}, col ${v.at(-1).length + 1}`);
        }
        if (k === "g") return say("Type to edit. ^O saves, ^X exits. ^ means the Ctrl key");
        if (k === "r") return say("Read File is not part of this simulation");
      };
      ed.addEventListener("keydown", (e) => {
        e.stopPropagation();
        const k = e.key.toLowerCase();
        const fk = { f1: "g", f2: "x", f3: "o", f6: "w", f9: "k", f10: "u" }[k];
        if (ask?.yn) {
          e.preventDefault();
          act(e.ctrlKey ? k : k);
          return;
        }
        if (e.ctrlKey && !e.metaKey && !e.altKey && /^[xokuwgcr\\/_]$/.test(k) || fk) {
          e.preventDefault();
          act(fk ?? k);
          return;
        }
        if (e.key === "Tab") {
          e.preventDefault();
          ed.setRangeText("	", ed.selectionStart, ed.selectionEnd, "end");
        }
        lastCut = k === "k" ? lastCut : -1;
      });
      ed.addEventListener("input", () => {
        H2();
        say("");
      });
      H2();
      say(deny ? `Error reading ${label}: ${deny}` : isNew ? path ? "New File" : "Welcome to nano. For basic help, type Ctrl+G." : `Read ${base.split("\n").length - 1} lines${vfs.can(vfs.get(path), "w", who2) ? "" : " (Warning: no write permission)"}`);
      setTimeout(() => {
        ed.focus();
        ed.setSelectionRange(0, 0);
      }, 0);
      this.editing = dirty;
      return { key: () => false };
    }).finally(() => {
      this.editing = null;
    });
  }
  vim(path, label, c) {
    const vfs = c.vfs, who2 = c.who;
    let base = "", isNew = true;
    if (path) {
      try {
        base = vfs.read(path, who2);
        isNew = false;
        this.sh.note("read", path);
      } catch (e) {
        if (e.code !== "ENOENT") {
          this.write(`"${label}" ${e.message}
`);
          return Promise.resolve();
        }
      }
    }
    return this.full((el, done) => {
      let L2 = base.replace(/\n$/, "").split("\n"), x = 0, y = 0, top = 0, mode = "n", cmd = "", pend = "", msg = path ? `"${label}" ${isNew ? "[New]" : `${L2.length}L, ${base.length}B`}` : "", reg = { t: [], line: true }, undo2 = [], redo = [], pat = null, nu = false, dirty = false, name = label, vs = 0;
      const S3 = this.ctx.state;
      S3?.set("vim-open");
      const view = h("pre.vi"), bar = h("div.vi-b");
      el.append(view, bar);
      if (!path) L2 = [""];
      const snap = () => {
        undo2.push([L2.slice(), x, y]);
        redo = [];
        dirty = true;
      };
      const cur = () => L2[y] ?? "";
      const fix = () => {
        y = Math.max(0, Math.min(L2.length - 1, y));
        x = Math.max(0, Math.min(cur().length - (mode === "i" ? 0 : 1), x));
        if (x < 0) x = 0;
      };
      const draw = () => {
        fix();
        const R4 = Math.max(3, Math.floor(view.clientHeight / (this.lh || 19)));
        if (y < top) top = y;
        if (y >= top + R4) top = y - R4 + 1;
        clear(view);
        for (let i = 0; i < R4; i++) {
          const n = top + i;
          const r = h("div.pg-l");
          if (n >= L2.length) {
            r.append(h("span.tb.tfb", { class: "tb tblue" }, "~"));
            view.append(r);
            continue;
          }
          if (nu) r.append(h("span.ty", {}, String(n + 1).padStart(3) + " "));
          const t = L2[n];
          const sel = mode === "v" && n >= Math.min(vs, y) && n <= Math.max(vs, y);
          if (n === y) {
            r.append(t.slice(0, x), h("i.caret", { class: mode === "i" ? "thin" : "" }, t[x] ?? " "), t.slice(x + 1));
          } else if (pat && pat.test(t)) {
            let k = 0, m;
            const g = new RegExp(pat.source, "g");
            while ((m = g.exec(t)) && m[0]) {
              r.append(t.slice(k, m.index), h("mark", {}, m[0]));
              k = g.lastIndex;
            }
            r.append(t.slice(k));
          } else r.append(t || " ");
          if (sel) r.classList.add("tv");
          view.append(r);
        }
        clear(bar).append(h("span", {}, mode === ":" ? cmd + "▏" : mode === "i" ? h("b", {}, "-- INSERT --") : mode === "v" ? h("b", {}, "-- VISUAL LINE --") : msg), h("span", {}, `${pend}   ${y + 1},${x + 1}   ${L2.length <= R4 ? "All" : top === 0 ? "Top" : top + R4 >= L2.length ? "Bot" : Math.round(top / (L2.length - R4) * 100) + "%"}`));
      };
      const save = (n) => {
        const p = n ? this.sh.abs(n) : path && name === label ? path : name ? this.sh.abs(name) : null;
        if (!p) {
          msg = "E32: No file name";
          return false;
        }
        try {
          const t = L2.join("\n") + "\n";
          vfs.write(p, t, who2);
          this.sh.note("wrote", p);
          if (n && !name) name = n;
          dirty = false;
          msg = `"${n ?? name}" ${L2.length}L, ${t.length}B written`;
          S3?.set("vim-saved");
          return true;
        } catch (e) {
          msg = `"${n ?? name}" E212: Can't open file for writing`;
          return false;
        }
      };
      const search = (d) => {
        if (!pat) return;
        for (let k = 1; k <= L2.length + 1; k++) {
          const n = (y + d * k + L2.length * 4) % L2.length;
          const m = pat.exec(L2[n]);
          if (m) {
            if (d > 0 && n <= y || d < 0 && n >= y) msg = `search hit ${d > 0 ? "BOTTOM, continuing at TOP" : "TOP, continuing at BOTTOM"}`;
            y = n;
            x = m.index;
            S3?.set("vim-search");
            return;
          }
        }
        msg = `E486: Pattern not found: ${pat.source}`;
      };
      const run = () => {
        const q = cmd.slice(1);
        const sl = cmd[0];
        mode = "n";
        cmd = "";
        if (sl === "/" || sl === "?") {
          if (q) {
            try {
              pat = new RegExp(q);
            } catch {
              pat = null;
              msg = "E486: Pattern not found: " + q;
              return;
            }
            const m2 = pat.exec(cur().slice(x + 1));
            if (m2 && sl === "/") {
              x += m2.index + 1;
              S3?.set("vim-search");
            } else search(sl === "/" ? 1 : -1);
          }
          return;
        }
        let m;
        if (/^\d+$/.test(q)) {
          y = +q - 1;
          x = 0;
          return;
        }
        if (q === "$") {
          y = L2.length - 1;
          return;
        }
        if (m = /^w(?:rite)?(!)?(?:\s+(\S+))?$/.exec(q)) {
          save(m[2]);
          return;
        }
        if (/^(wq|x|wq!|x!)$/.test(q)) {
          if (q[0] === "w" || dirty ? save() : true) {
            S3?.set("vim-quit");
            return done();
          }
          return;
        }
        if (q === "q" || q === "qa") {
          if (dirty) {
            msg = "E37: No write since last change (add ! to override)";
            play("tick");
            return;
          }
          S3?.set("vim-quit");
          return done();
        }
        if (q === "q!" || q === "qa!") {
          S3?.set("vim-quit");
          S3?.set("vim-force");
          return done();
        }
        if (/^(set )?nu(mber)?$|^set nu$/.test(q)) {
          nu = true;
          return;
        }
        if (/^set no(nu|number)$/.test(q)) {
          nu = false;
          return;
        }
        if (/^noh/.test(q)) {
          pat = null;
          return;
        }
        if (m = /^(%|\d+,\d+|\d+,\$)?s\/((?:\\.|[^/])*)\/((?:\\.|[^/])*)(?:\/([gi]*))?$/.exec(q)) {
          let a = y, b = y;
          if (m[1] === "%") {
            a = 0;
            b = L2.length - 1;
          } else if (m[1]) {
            const [p, r] = m[1].split(",");
            a = p - 1;
            b = r === "$" ? L2.length - 1 : r - 1;
          }
          let re;
          try {
            re = new RegExp(m[2], "g" + (m[4]?.includes("i") ? "i" : ""));
          } catch {
            msg = "E486: bad pattern";
            return;
          }
          snap();
          let n = 0, ls = 0;
          for (let i = a; i <= b && i < L2.length; i++) {
            let hit = 0;
            L2[i] = L2[i].replace(re, (z) => {
              if (hit && !m[4]?.includes("g")) return z;
              hit++;
              return m[3].replace(/\\(.)/g, "$1").replace(/&/g, z);
            });
            if (hit) {
              n += hit;
              ls++;
              y = i;
            }
          }
          msg = n ? `${n} substitution${n > 1 ? "s" : ""} on ${ls} line${ls > 1 ? "s" : ""}` : `E486: Pattern not found: ${m[2]}`;
          if (n) S3?.set("vim-sub");
          return;
        }
        if (q === "help" || q === "h") {
          msg = "i insert  Esc normal  :w save  :q quit  :wq both  :q! discard";
          return;
        }
        if (q) msg = `E492: Not an editor command: ${q}`;
      };
      const word = (d) => {
        if (d > 0) {
          const m = /^(\w+|[^\w\s]+)?\s*/.exec(cur().slice(x));
          if (x + m[0].length >= cur().length && y < L2.length - 1) {
            y++;
            x = /^\s*/.exec(cur())[0].length;
          } else x += m[0].length || 1;
        } else {
          if (x === 0 && y > 0) {
            y--;
            x = cur().length;
          }
          const m = /(\w+|[^\w\s]+)\s*$/.exec(cur().slice(0, x));
          x = m ? m.index : 0;
        }
      };
      const normal = (k, ctrl) => {
        msg = "";
        if (ctrl && k === "r") {
          const r = redo.pop();
          if (r) {
            undo2.push([L2.slice(), x, y]);
            [L2, x, y] = r;
          } else msg = "Already at newest change";
          return;
        }
        if (ctrl && (k === "d" || k === "f")) {
          y += 12;
          return;
        }
        if (ctrl && (k === "u" || k === "b")) {
          y -= 12;
          return;
        }
        if (ctrl && k === "c") {
          pend = "";
          msg = "Type  :q!  and press <Enter> to abandon all changes and exit Vim";
          return;
        }
        if (ctrl) return;
        if (/[1-9]/.test(k) || k === "0" && /\d$/.test(pend)) {
          pend += k;
          return;
        }
        const cm = /^(\d*)(.*)$/.exec(pend), n = +(cm[1] || 1), op = cm[2];
        const ins = () => {
          mode = "i";
          S3?.set("vim-insert");
        };
        pend = "";
        if (op) {
          if (op === "g") {
            if (k === "g") {
              y = cm[1] ? n - 1 : 0;
              x = 0;
            }
            return;
          }
          if (op === "r") {
            if (k.length === 1) {
              snap();
              L2[y] = cur().slice(0, x) + k + cur().slice(x + 1);
            }
            return;
          }
          if (op === "Z") {
            if (k === "Z") {
              if (dirty) save();
              return done();
            }
            if (k === "Q") return done();
            return;
          }
          const cutTo = (a, b) => {
            snap();
            const s2 = cur();
            reg = { t: [s2.slice(a, b)], line: false };
            if (op !== "y") {
              L2[y] = s2.slice(0, a) + s2.slice(b);
              x = a;
            }
            if (op === "c") {
              ins();
            }
            S3?.set("vim-" + op);
          };
          if (k === op) {
            snap();
            reg = { t: L2.slice(y, y + n), line: true };
            if (op === "d") {
              L2.splice(y, n);
              if (!L2.length) L2 = [""];
              if (n > 2) msg = `${n} fewer lines`;
            }
            if (op === "c") {
              L2.splice(y, n, "");
              x = 0;
              ins();
            }
            if (op === "y" && n > 2) msg = `${n} lines yanked`;
            S3?.set("vim-" + op + op);
            return;
          }
          if (k === "w" || k === "e") {
            const m = (k === "w" && op !== "c" ? /^(\w+|[^\w\s]+)?\s*/ : /^\s*(\w+|[^\w\s]+)?/).exec(cur().slice(x));
            cutTo(x, x + (m[0].length || 1));
            return;
          }
          if (k === "$") return cutTo(x, cur().length);
          if (k === "0") return cutTo(0, x);
          if (k === "G" && op === "d") {
            snap();
            reg = { t: L2.splice(y), line: true };
            if (!L2.length) L2 = [""];
            return;
          }
          return;
        }
        switch (k) {
          case "h":
          case "ArrowLeft":
          case "Backspace":
            x -= n;
            break;
          case "l":
          case "ArrowRight":
          case " ":
            x += n;
            break;
          case "j":
          case "ArrowDown":
          case "Enter":
            y += n;
            break;
          case "k":
          case "ArrowUp":
            y -= n;
            break;
          case "w":
            for (let i = 0; i < n; i++) word(1);
            break;
          case "b":
            for (let i = 0; i < n; i++) word(-1);
            break;
          case "e": {
            const m = /^.\s*(\w+|[^\w\s]+)/.exec(cur().slice(x));
            if (m) x += m[0].length - 1;
            break;
          }
          case "0":
          case "Home":
            x = 0;
            break;
          case "^":
            x = /^\s*/.exec(cur())[0].length;
            break;
          case "$":
          case "End":
            x = cur().length;
            break;
          case "G":
            y = cm[1] ? n - 1 : L2.length - 1;
            break;
          case "g":
          case "d":
          case "y":
          case "c":
          case "r":
          case "Z":
            pend = (cm[1] || "") + k;
            break;
          case "i":
            ins();
            if (!undo2.length || true) snap();
            break;
          case "a":
            snap();
            mode = "i";
            x = Math.min(cur().length, x + 1);
            ins();
            break;
          case "I":
            snap();
            x = /^\s*/.exec(cur())[0].length;
            ins();
            break;
          case "A":
            snap();
            ins();
            x = cur().length;
            break;
          case "o":
            snap();
            L2.splice(y + 1, 0, "");
            y++;
            x = 0;
            ins();
            break;
          case "O":
            snap();
            L2.splice(y, 0, "");
            x = 0;
            ins();
            break;
          case "x":
          case "Delete":
            snap();
            reg = { t: [cur().slice(x, x + n)], line: false };
            L2[y] = cur().slice(0, x) + cur().slice(x + n);
            S3?.set("vim-x");
            break;
          case "D":
            snap();
            reg = { t: [cur().slice(x)], line: false };
            L2[y] = cur().slice(0, x);
            break;
          case "C":
            snap();
            L2[y] = cur().slice(0, x);
            ins();
            break;
          case "J":
            if (y < L2.length - 1) {
              snap();
              L2[y] = cur() + " " + L2.splice(y + 1, 1)[0].trim();
            }
            break;
          case "p":
          case "P":
            if (reg.t.length) {
              snap();
              for (let i = 0; i < n; i++) {
                if (reg.line) {
                  L2.splice(k === "p" ? y + 1 : y, 0, ...reg.t);
                  if (k === "p") y++;
                  x = 0;
                } else {
                  const a = k === "p" ? x + 1 : x;
                  L2[y] = cur().slice(0, a) + reg.t[0] + cur().slice(a);
                  x = a + reg.t[0].length - 1;
                }
              }
              S3?.set("vim-p");
            }
            break;
          case "u": {
            const u = undo2.pop();
            if (u) {
              redo.push([L2.slice(), x, y]);
              [L2, x, y] = u;
              msg = "1 change; before #1";
              S3?.set("vim-u");
            } else msg = "Already at oldest change";
            break;
          }
          case ":":
          case "/":
          case "?":
            mode = ":";
            cmd = k;
            break;
          case "n":
            search(1);
            break;
          case "N":
            search(-1);
            break;
          case "V":
          case "v":
            mode = "v";
            vs = y;
            break;
          case "Escape":
            pat = null;
            break;
        }
      };
      const type = (t) => {
        for (const ch of t) {
          if (ch === "\n") {
            const s2 = cur();
            L2[y] = s2.slice(0, x);
            L2.splice(y + 1, 0, s2.slice(x));
            y++;
            x = 0;
          } else {
            L2[y] = cur().slice(0, x) + ch + cur().slice(x);
            x++;
          }
        }
        dirty = true;
      };
      el.addEventListener("wheel", (e) => {
        y += Math.sign(e.deltaY) * 3;
        draw();
      }, { passive: true });
      this.editing = () => dirty;
      return { resize: draw, paste: (t) => {
        if (mode === "i") {
          type(t.replace(/\r/g, ""));
          draw();
        }
      }, text: (t) => {
        if (mode === "i") {
          type(t);
          draw();
        }
      }, key: (e) => {
        const k = e.key;
        if (/^(Shift|Control|Alt|Meta|CapsLock|Dead|Process|Unidentified)$/.test(k) || e.metaKey || e.isComposing) return false;
        const ctrl = e.ctrlKey;
        if (mode === "i") {
          if (k === "Escape" || ctrl && (k === "[" || k === "c")) {
            mode = "n";
            x--;
            S3?.set("vim-esc");
          } else if (k === "Enter") type("\n");
          else if (k === "Backspace") {
            if (x > 0) {
              L2[y] = cur().slice(0, x - 1) + cur().slice(x);
              x--;
            } else if (y > 0) {
              const s2 = L2.splice(y, 1)[0];
              y--;
              x = cur().length;
              L2[y] += s2;
            }
            dirty = true;
          } else if (k === "Delete") {
            L2[y] = cur().slice(0, x) + cur().slice(x + 1);
          } else if (k === "Tab") type("    ");
          else if (k === "ArrowLeft") x--;
          else if (k === "ArrowRight") x++;
          else if (k === "ArrowUp") y--;
          else if (k === "ArrowDown") y++;
          else if (k === "Home") x = 0;
          else if (k === "End") x = cur().length;
          else if (k.length === 1 && !ctrl) type(k);
          else return false;
        } else if (mode === ":") {
          if (k === "Enter") {
            if (run() === void 0 && !el.isConnected) return;
          } else if (k === "Escape") {
            mode = "n";
            cmd = "";
          } else if (k === "Backspace") {
            cmd = cmd.slice(0, -1);
            if (!cmd) mode = "n";
          } else if (k.length === 1 && !ctrl) cmd += k;
          else return false;
        } else if (mode === "v") {
          if (k === "Escape" || k === "V" || k === "v") mode = "n";
          else if (k === "j" || k === "ArrowDown") y++;
          else if (k === "k" || k === "ArrowUp") y--;
          else if (k === "G") y = L2.length - 1;
          else if ("dyx".includes(k)) {
            const a = Math.min(vs, y), b = Math.max(vs, y);
            snap();
            reg = { t: L2.slice(a, b + 1), line: true };
            if (k !== "y") {
              L2.splice(a, b - a + 1);
              if (!L2.length) L2 = [""];
            }
            msg = `${b - a + 1} lines ${k === "y" ? "yanked" : "deleted"}`;
            y = a;
            mode = "n";
          } else return false;
        } else {
          normal(k, ctrl);
        }
        if (el.isConnected) draw();
      } };
    }).finally(() => {
      this.editing = null;
    });
  }
  top(c) {
    return this.full((el, done) => {
      const v = h("pre.pg.top");
      el.append(v);
      let sort = "cpu", ask = null, msg = "";
      const draw = () => {
        if (!el.isConnected) return;
        this.sh.procs.tick();
        const R4 = Math.max(4, Math.floor(v.clientHeight / (this.lh || 19)) - 8);
        clear(v).append(ansi(topText(c, R4, sort).replace(/\n\n/, `
${ask != null ? "PID to signal/kill [default pid = 1184] " + ask + "▏" : msg}
`)));
      };
      const end = () => {
        clearInterval(t);
        done();
      };
      const t = setInterval(draw, 1400);
      this.ctx.state?.set("top");
      return { resize: draw, key: (e) => {
        const k = e.key;
        if (ask != null) {
          if (k === "Enter") {
            const r = this.sh.procs.kill(+ask, 15, c.who);
            msg = r === "ok" ? "" : r === "EPERM" ? " Failed signal pid " + ask + ": Operation not permitted" : " Invalid PID";
            if (r === "ok") this.sh.note("killed", +ask, 15);
            ask = null;
          } else if (k === "Backspace") ask = ask.slice(0, -1);
          else if (k === "Escape") ask = null;
          else if (/\d/.test(k)) ask += k;
          draw();
          return;
        }
        if (k === "q" || e.ctrlKey && k === "c") return end();
        if (k === "M") {
          sort = "mem";
          this.ctx.state?.set("top-mem");
        } else if (k === "P") sort = "cpu";
        else if (k === "k") ask = "";
        else if (k === "h") msg = " q quit   M sort by memory   P sort by CPU   k kill";
        else return false;
        draw();
      } };
    });
  }
  train() {
    return this.full((el, done) => {
      const T4 = ["      ====        ________                ___________ ", "  _D _|  |_______/        \\__I_I_____===__|_________| ", "   |(_)---  |   H\\________/ |   |        =|___ ___|   ", "   /     |  |   H  |  |     |   |         ||_| |_||   ", "  |      |  |   H  |__--------------------| [___] |   ", "  | ________|___H__/__|_____/[][]~\\_______|       |   ", "  |/ |   |-----------I_____I [][] []  D   |=======|__ ", "__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__ ", " |/-=|___|=    ||    ||    ||    |_____/~\\___/        ", "  \\_/      \\O=====O=====O=====O/      \\_/            "];
      const v = h("pre.pg.train");
      el.append(v);
      let x = this.cols, n = 0;
      const t = setInterval(() => {
        x -= 2;
        n++;
        const sm = ["   (@@) (  ) (@)  ( )  @@    ()    @", "  (   )   (@@@@)   (    )    (@@@)"][(n >> 3) % 2];
        v.textContent = "\n\n" + [sm, ...T4].map((l) => (x >= 0 ? " ".repeat(x) + l : l.slice(-x)).slice(0, this.cols)).join("\n");
        if (x < -56) {
          clearInterval(t);
          done();
        }
      }, calm() ? 12 : 45);
      return { key: () => {
      } };
    });
  }
  matrix() {
    return this.full((el, done) => {
      const v = h("canvas.mx");
      el.append(v);
      const g = v.getContext("2d");
      let W3, H2, D;
      const size3 = () => {
        W3 = v.width = el.clientWidth;
        H2 = v.height = el.clientHeight;
        D = Array.from({ length: Math.ceil(W3 / 14) }, () => Math.random() * -40);
      };
      size3();
      const t = setInterval(() => {
        g.fillStyle = "rgba(8,13,11,.16)";
        g.fillRect(0, 0, W3, H2);
        g.font = "14px JetBrains Mono,monospace";
        D.forEach((y, i) => {
          const ch = String.fromCharCode(33 + Math.random() * 90);
          g.fillStyle = Math.random() < 0.05 ? "#eafff2" : "#34e27a";
          g.fillText(ch, i * 14, y * 16);
          D[i] = y * 16 > H2 && Math.random() > 0.95 ? 0 : y + 1;
        });
      }, 55);
      return { resize: size3, key: (e) => {
        if (e.key === "q" || e.key === "Escape" || e.ctrlKey) {
          clearInterval(t);
          done();
        }
      } };
    });
  }
  meltdown() {
    return this.full((el, done) => {
      el.classList.add("melt");
      const v = h("pre.pg");
      el.append(v);
      const L2 = ["removed '/boot/vmlinuz-6.8.0-49-generic'", "removed '/etc/passwd'", "removed '/home/learner/every photo you ever took'", "removed '/usr/bin/ls'", "removed '/usr/bin/rm'", "", "Kernel panic - not syncing: someone typed the thing", "", "...", "", "Just kidding. This computer is simulated, so everything is still here.", "On a real server, that was the whole server.", "", "Rule: read every rm command twice, and check where / and * are.", "", "Press any key to get your shell back."];
      let i = 0;
      const t = setInterval(() => {
        v.append(L2[i++] + "\n");
        if (i >= L2.length) clearInterval(t);
      }, 170);
      this.ctx.state?.note("egg", "rmroot");
      return { key: () => {
        if (i >= L2.length) done();
      } };
    });
  }
  close() {
    this.dead = true;
    this.ro.disconnect();
    document.removeEventListener("selectionchange", this.sel);
    this.sh.job?.interrupt();
  }
};
var terminal_default = {
  title: "Terminal",
  w: 860,
  h: 520,
  min: [340, 200],
  desc: "command line shell bash",
  create: termApp()
};
function termApp(lang, title) {
  return (el, ctx) => {
    const t = new Term(el, ctx, typeof lang === "function" ? lang(ctx) : lang);
    const m = ctx.machine;
    m.term = t;
    t.ta.addEventListener("focus", () => {
      m.term = t;
      if (lang) m.sh = t.sh;
    });
    return { term: t, open: (a) => a?.type && t.type(a.type), mounted: () => t.ta.focus(), canClose: () => !(t.editing?.() && !confirm("There are unsaved changes in the editor. Close the terminal anyway?")), close: () => {
      t.close();
      if (m.term === t) m.term = null;
    }, title: title ? title(m) : `${m.user}@${m.host}` };
  };
}

// src/apps/files.js
var BIN = "/C/$Recycle.Bin";
var winPath = (p) => p === "/C" ? "C:\\" : p.replace(/^\/C/, "C:").replace(/\//g, "\\");
var showPath = (m, p) => m.skin === "ws" ? winPath(p) : p;
var KIND = { exe: "Application", txt: "Text file", md: "Markdown file", log: "Log file", csv: "CSV file", pdf: "PDF document", jpg: "JPEG image", png: "PNG image", zip: "Zip archive", gz: "Gzip archive", sh: "Shell script", docx: "Document", xlsx: "Spreadsheet", conf: "Config file", url: "Internet shortcut", html: "Web page", dll: "System library", db: "Database", php: "PHP script", lnk: "Shortcut" };
var kind = (n, x) => x.t === "d" ? "Folder" : x.t === "l" ? "Link" : KIND[(/\.(\w+)$/.exec(n)?.[1] ?? "").toLowerCase()] ?? (x.mode & 73 ? "Program" : "File");
var clip = null;
var files_default = {
  title: "Files",
  w: 820,
  h: 500,
  min: [340, 240],
  single: false,
  desc: "folders explorer",
  create(el, ctx) {
    const m = ctx.machine, vfs = m.vfs, ws = m.skin === "ws";
    const who2 = () => ({ name: m.user, ...m.users[m.user] });
    let cwd = ctx.args?.path ?? m.home, sel = null, back = [], fwd = [], view = "list", sort = ["name", 1], hidden = false;
    const S3 = ctx.state;
    const crumbs = h("div.f-crumbs"), list2 = h("div.f-list", { tabIndex: 0, "data-focus": "", role: "grid", ariaLabel: "Files" }), side = h("nav.f-side"), foot2 = h("div.f-foot");
    list2.dataset.focus = "";
    const nav2 = (n, l, f) => h("button.ib", { type: "button", ariaLabel: l, title: l, onClick: f }, line(n));
    const bB = nav2("back", "Back", () => {
      if (back.length) {
        fwd.push(cwd);
        cwd = back.pop();
        draw();
      }
    }), bF = nav2("fwd", "Forward", () => {
      if (fwd.length) {
        back.push(cwd);
        cwd = fwd.pop();
        draw();
      }
    }), bU = nav2("up", "Up one folder", () => go2(dirname(cwd)));
    el.append(h("div.f-top", {}, bB, bF, bU, crumbs, nav2("grid", "Switch view", () => {
      view = view === "list" ? "grid" : "list";
      draw();
    }), !ws && h("button.ib", { type: "button", title: "Show hidden files", ariaLabel: "Show hidden files", onClick: (e) => {
      hidden = !hidden;
      e.currentTarget.classList.toggle("on", hidden);
      S3?.set("files.hidden");
      draw();
    } }, ".*")), h("div.f-main", {}, side, list2), foot2);
    const fail = (e, what) => {
      play("bad");
      ctx.desk.notify(what, e instanceof FSErr ? e.message + "." : String(e), { icon: "files", kind: "bad" });
    };
    const go2 = (p) => {
      try {
        vfs.list(p, who2());
      } catch (e) {
        return fail(e, `Cannot open ${basename(p)}`);
      }
      if (p === cwd) return;
      back.push(cwd);
      fwd = [];
      cwd = p;
      sel = null;
      S3?.note("listed", p);
      draw(true);
    };
    const open = (name) => {
      const p = normalize(name, cwd);
      const n = vfs.tryGet(p);
      if (!n) return;
      if (n.t === "d") return go2(p);
      if (cwd === BIN) return ctx.desk.notify("This file is in the recycle bin", "Restore it first. Right-click the file and choose Restore.", { icon: "bin" });
      if (/\.url$/.test(name)) {
        const u = /https?:\/\/\S+/.exec(n.data)?.[0];
        S3?.note("open-link", u);
        return;
      }
      const app = Object.entries(m.assoc ?? {}).find(([k]) => p.toLowerCase().endsWith(k));
      if (app) return ctx.desk.open(app[1], { path: p });
      if (n.bin) {
        if (/\.(jpe?g|png)$/i.test(name)) return ctx.desk.notify(name, "Pictures are not drawn in this lab. You can still look at the raw bytes.", { icon: "files", action: ctx.desk.apps.includes("hex") && { label: "Open in Hex Viewer", run: () => ctx.desk.open("hex", { path: p }) } });
        return ctx.desk.notify(`Cannot open ${name}`, "No app here can show this file as text.", { icon: "files", action: ctx.desk.apps.includes("hex") && { label: "Open in Hex Viewer", run: () => ctx.desk.open("hex", { path: p }) } });
      }
      try {
        vfs.read(p, who2());
        ctx.desk.open("editor", { path: p });
      } catch (e) {
        fail(e, `Cannot open ${name}`);
      }
    };
    const act = { rename: (n) => {
      const row2 = [...list2.querySelectorAll("[data-n]")].find((r) => r.dataset.n === n), s2 = row2?.querySelector(".f-n");
      if (!s2) return;
      const i = h("input.f-ren", { value: n, ariaLabel: "New name", onKeydown: (e) => {
        e.stopPropagation();
        if (e.key === "Enter") i.blur();
        if (e.key === "Escape") {
          i.value = n;
          i.blur();
        }
      }, onBlur: () => {
        const v = i.value.trim();
        if (v && v !== n && !v.includes("/")) {
          try {
            if (vfs.exists(normalize(v, cwd))) throw new FSErr("EEXIST");
            vfs.move(normalize(n, cwd), normalize(v, cwd), who2());
            sel = v;
          } catch (e) {
            fail(e, `Cannot rename ${n}`);
          }
        }
        draw();
      } });
      s2.replaceWith(i);
      i.focus();
      const d = n.lastIndexOf(".");
      i.setSelectionRange(0, d > 0 ? d : n.length);
    }, del: (n) => {
      const p = normalize(n, cwd);
      try {
        if (ws && cwd !== BIN) {
          vfs.move(p, BIN + "/" + n, who2());
          (m.binFrom ??= {})[n] = p;
          S3?.note("file-binned", p);
        } else {
          vfs.remove(p, who2(), { recursive: true });
          S3?.note("file-deleted", p);
        }
        sel = null;
      } catch (e) {
        fail(e, `Cannot delete ${n}`);
      }
    }, restore: (n) => {
      try {
        vfs.move(BIN + "/" + n, m.binFrom?.[n] ?? m.home + "/" + n, who2());
      } catch (e) {
        fail(e, `Cannot restore ${n}`);
      }
    }, paste: () => {
      if (!clip) return;
      const n = basename(clip.path);
      let t = normalize(n, cwd);
      if (vfs.exists(t)) t = normalize(n.replace(/(\.[^.]+)?$/, " (copy)$1"), cwd);
      try {
        clip.cut ? vfs.move(clip.path, t, who2()) : vfs.copy(clip.path, t, who2());
        if (clip.cut) clip = null;
      } catch (e) {
        fail(e, "Cannot paste");
      }
    }, mk: (dir) => {
      let n = dir ? "New folder" : "New file.txt", i = 2;
      while (vfs.exists(normalize(n, cwd))) n = dir ? `New folder ${i++}` : `New file ${i++}.txt`;
      try {
        dir ? vfs.mkdir(normalize(n, cwd), who2()) : vfs.write(normalize(n, cwd), "", who2());
        draw();
        act.rename(n);
      } catch (e) {
        fail(e, "Cannot create it here");
      }
    } };
    const props = (n) => {
      const p = normalize(n, cwd), x = vfs.tryGet(p, { follow: false });
      if (!x) return;
      S3?.note("props", p);
      S3?.set("props:" + p);
      const sz = vfs.size(x);
      const rows = [["Type", kind(n, x)], ["Detected as", x.t === "f" ? fileType(x).split(",")[0] : "-"], ["Location", showPath(m, cwd)], ["Size", `${human(sz)} (${sz.toLocaleString("en")} bytes)`], ["Modified", strftime("%e %b %Y, %H:%M", x.m)], ...ws ? [["Owner", x.u], ["Publisher", x.pub ?? (/\.exe$/i.test(n) ? "Unknown (not signed)" : "-")]] : [["Owner", `${x.u} : ${x.g}`], ["Permissions", `${modeStr(x)}  (${octal(x)})`], ["Inode", x.ino]]];
      const d = h("div.f-props", { role: "dialog", ariaLabel: "Properties" }, h("div.f-ph", {}, fileIcon(n, x, 40), h("b", {}, n), h("button.ib", { type: "button", ariaLabel: "Close", onClick: () => d.remove() }, line("close", 16))), h("dl", {}, rows.map(([a, b]) => [h("dt", {}, a), h("dd", {}, b)])));
      el.querySelector(".f-props")?.remove();
      el.append(d);
      anim(d, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 150 });
      d.querySelector("button").focus();
    };
    const menu = (e, n) => {
      e.preventDefault();
      e.stopPropagation();
      if (n) {
        pick2(n);
        const p = normalize(n, cwd);
        const x = vfs.tryGet(p, { follow: false });
        ctx.desk.menu(e, cwd === BIN ? [{ label: "Restore", run: () => act.restore(n) }, { label: "Delete for good", danger: true, run: () => act.del(n) }, null, { label: "Properties", run: () => props(n) }] : [{ label: "Open", run: () => open(n) }, x.t === "f" && ctx.desk.apps.includes("hex") ? { label: "Open in Hex Viewer", run: () => ctx.desk.open("hex", { path: p }) } : null, null, { label: "Cut", run: () => {
          clip = { path: p, cut: true };
        } }, { label: "Copy", run: () => {
          clip = { path: p };
        } }, { label: "Rename", run: () => act.rename(n) }, { label: "Delete", danger: true, run: () => act.del(n) }, null, { label: "Properties", run: () => props(n) }].filter((a, i, z) => a || z[i - 1]));
      } else ctx.desk.menu(e, cwd === BIN ? [{ label: "Empty recycle bin", danger: true, off: !vfs.list(BIN).length, run: () => {
        for (const [k] of vfs.list(BIN)) {
          S3?.note("file-deleted", m.binFrom?.[k] ?? k);
          vfs.remove(BIN + "/" + k, null, { recursive: true });
        }
        S3?.set("bin-emptied");
        play("close");
      } }] : [{ label: "New folder", run: () => act.mk(true) }, { label: "New text file", run: () => act.mk(false) }, { label: "Paste", off: !clip, run: act.paste }, null, { label: "Refresh", run: () => draw() }]);
    };
    const pick2 = (n) => {
      sel = n;
      for (const r of list2.querySelectorAll("[data-n]")) {
        const on3 = r.dataset.n === n;
        r.classList.toggle("sel", on3);
        r.setAttribute("aria-selected", on3);
      }
      status();
    };
    const status = () => {
      let c = 0;
      try {
        c = vfs.list(cwd, who2()).filter(([n]) => hidden || !n.startsWith(".")).length;
      } catch {
      }
      const x = sel && vfs.tryGet(normalize(sel, cwd));
      clear(foot2).append(h("span", {}, `${c} item${c === 1 ? "" : "s"}`), x ? h("span", {}, `${sel}${x.t === "f" ? "  " + human(vfs.size(x)) + (vfs.size(x) < 1024 ? " B" : "") : ""}`) : "", cwd === BIN && c ? h("button.btn.sm", { type: "button", onClick: () => {
        for (const [k] of vfs.list(BIN)) {
          S3?.note("file-deleted", m.binFrom?.[k] ?? k);
          vfs.remove(BIN + "/" + k, null, { recursive: true });
        }
        S3?.set("bin-emptied");
        play("close");
      } }, "Empty recycle bin") : "");
    };
    const grab = (n, row2, e) => {
      if (small()) return;
      let g = null, target = null;
      drag(e, { threshold: 7, start: () => {
        g = h("div.f-ghost", {}, fileIcon(n, vfs.get(normalize(n, cwd)), 28), n);
        document.body.append(g);
        row2.classList.add("ghosted");
      }, move: (_, __, ev) => {
        g.style.transform = `translate(${ev.clientX + 10}px,${ev.clientY + 8}px)`;
        document.querySelector(".shield").style.pointerEvents = "none";
        const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-drop]");
        document.querySelector(".shield").style.pointerEvents = "";
        if (t !== target) {
          target?.classList.remove("drop");
          target = t && t.dataset.drop !== normalize(n, cwd) && t.dataset.drop !== cwd ? t : null;
          target?.classList.add("drop");
        }
      }, end: (_, moved) => {
        row2.classList.remove("ghosted");
        g?.remove();
        target?.classList.remove("drop");
        if (moved && target) {
          const to = target.dataset.drop;
          try {
            if (to === BIN) return act.del(n);
            const d = normalize(n, to);
            if (vfs.exists(d)) throw new FSErr("EEXIST");
            vfs.move(normalize(n, cwd), d, who2());
            play("snap");
            S3?.note("dragged-file", d);
            S3?.set("files.dragged");
          } catch (er) {
            fail(er, `Cannot move ${n}`);
          }
        }
      } });
    };
    const draw = (slide) => {
      if (!vfs.exists(cwd)) cwd = m.home;
      bB.disabled = !back.length;
      bF.disabled = !fwd.length;
      bU.disabled = cwd === "/" || ws && cwd === "/C";
      clear(crumbs);
      const parts4 = cwd.split("/").filter(Boolean);
      const cr = (t, p) => h("button.crumb", { type: "button", "data-drop": p, onClick: () => go2(p) }, t);
      if (!ws) crumbs.append(cr("/", "/"));
      let acc = "";
      parts4.forEach((x, i) => {
        acc += "/" + x;
        if (i || !ws) crumbs.append(i ? h("span.sep", {}, line("fwd", 12)) : "");
        crumbs.append(cr(ws && !i ? "C:" : cwd === BIN && i ? "Recycle Bin" : x, acc));
      });
      crumbs.scrollLeft = 1e4;
      clear(side).append(...(m.places ?? []).filter(([, p]) => p === BIN || vfs.exists(p)).map(([t, p]) => h("button.f-pl", { type: "button", class: p === cwd ? "on" : "", "data-drop": p, onClick: () => go2(p) }, fileIcon("x", { t: "d", mode: 0 }, 18), t)));
      let L2 = [];
      let denied = null;
      try {
        L2 = vfs.list(cwd, who2());
      } catch (e) {
        denied = e;
      }
      if (!hidden) L2 = L2.filter(([n]) => !n.startsWith("."));
      const val = { name: ([n, x]) => (x.t === "d" ? "0" : "1") + n.toLowerCase(), date: ([, x]) => x.m, type: ([n, x]) => kind(n, x), size: ([, x]) => x.t === "d" ? -1 : vfs.size(x) }[sort[0]];
      L2.sort((a, b) => (val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : 0) * sort[1]);
      clear(list2);
      list2.className = "f-list " + view;
      if (view === "list") list2.append(h("div.f-head", {}, [["name", "Name"], ["date", "Modified"], ["type", "Type"], ["size", "Size"]].map(([k, t]) => h("button", { type: "button", onClick: () => {
        sort = [k, sort[0] === k ? -sort[1] : 1];
        draw();
      } }, t, sort[0] === k ? sort[1] > 0 ? " ▲" : " ▼" : ""))));
      if (denied) list2.append(h("p.f-empty", {}, denied.message));
      else if (!L2.length) list2.append(h("p.f-empty", {}, cwd === BIN ? "The recycle bin is empty" : "This folder is empty"));
      for (const [n, x] of L2) {
        const p = normalize(n, cwd);
        const r = h("div.f-row", { role: "row", class: n === sel ? "sel" : "", "data-n": n, "data-drop": x.t === "d" ? p : null, onPointerdown: (e) => {
          if (e.target.closest("input")) return;
          pick2(n);
          grab(n, r, e);
        }, onDblclick: () => open(n), onClick: (e) => {
          if (e.pointerType === "touch") open(n);
        }, onContextmenu: (e) => menu(e, n) }, h("span.f-ic", {}, fileIcon(n, x, view === "grid" ? 44 : 22), x.t === "l" ? h("i.lnk", {}, "↗") : ""), h("span.f-n", {}, n));
        if (view === "list") r.append(h("span.f-d", {}, strftime("%d/%m/%Y %H:%M", x.m)), h("span.f-t", {}, kind(n, x)), h("span.f-s", {}, x.t === "d" ? "" : human(vfs.size(x)) + (vfs.size(x) < 1024 ? " B" : "")));
        list2.append(r);
      }
      if (slide) anim(list2, [{ opacity: 0.3, transform: "translateX(10px)" }, { opacity: 1, transform: "none" }], { duration: 160 });
      status();
      ctx.setTitle?.(cwd === BIN ? "Recycle Bin" : (parts4.at(-1) === "C" ? "C:" : parts4.at(-1)) ?? "Files");
    };
    list2.addEventListener("contextmenu", (e) => {
      if (!e.target.closest("[data-n]")) menu(e, null);
    });
    list2.addEventListener("pointerdown", (e) => {
      if (!e.target.closest("[data-n],.f-head")) pick2(null);
    });
    list2.addEventListener("keydown", (e) => {
      if (e.target !== list2) return;
      const N3 = [...list2.querySelectorAll("[data-n]")].map((r) => r.dataset.n), i = N3.indexOf(sel);
      const K2 = { ArrowDown: () => pick2(N3[Math.min(N3.length - 1, i + 1)]), ArrowUp: () => pick2(N3[Math.max(0, i - 1)]), Enter: () => sel && open(sel), Delete: () => sel && act.del(sel), F2: () => sel && act.rename(sel), Backspace: () => !bU.disabled && go2(dirname(cwd)) }[e.key];
      if (K2 && N3.length) {
        K2();
        e.preventDefault();
        list2.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
      }
    });
    let q = 0;
    const off = vfs.on(() => {
      cancelAnimationFrame(q);
      q = requestAnimationFrame(() => {
        if (!list2.querySelector(".f-ren")) draw();
      });
    });
    draw();
    S3?.note("listed", cwd);
    return { close: off, open: (a) => a.path && go2(a.path) };
  }
};

// src/apps/editor.js
var editor_default = {
  title: "Text Editor",
  w: 680,
  h: 460,
  min: [320, 220],
  single: false,
  desc: "notes write",
  create(el, ctx) {
    const m = ctx.machine, who2 = { name: m.user, ...m.users[m.user] };
    let path = ctx.args?.path ?? null, saved = "";
    const ta = h("textarea.ed-t", { spellcheck: false, ariaLabel: "Text", wrap: "off" }), nums = h("div.ed-n"), st2 = h("div.ed-s");
    ta.dataset.focus = "";
    const load2 = (p) => {
      path = p;
      try {
        saved = m.vfs.read(p, who2);
        ctx.state?.note("read", p);
      } catch {
        saved = "";
      }
      ta.value = saved;
      upd();
    };
    const dirty = () => ta.value !== saved;
    const save = () => {
      if (!path) {
        ctx.desk.ask({ title: "Save as", body: `The file goes in ${showPath(m, m.home)}`, value: "untitled.txt", ok: "Save", icon: "editor", run: (n) => {
          if (!n) return;
          path = n.startsWith("/") ? n : m.home + "/" + n;
          save();
        } });
        return false;
      }
      try {
        m.vfs.write(path, ta.value, who2);
        saved = ta.value;
        ctx.state?.note("wrote", path);
        play("good");
        upd();
        return true;
      } catch (e) {
        play("bad");
        ctx.desk.notify(`Could not save ${basename(path)}`, e.message + ".", { icon: "editor", kind: "bad" });
        return false;
      }
    };
    const upd = () => {
      const n = ta.value.split("\n").length;
      if (nums.childElementCount !== n) clear(nums).append(...Array.from({ length: n }, (_, i) => h("i", {}, i + 1)));
      ctx.setTitle?.(`${dirty() ? "● " : ""}${path ? basename(path) : "Untitled"}`);
      pos();
    };
    const pos = () => {
      const b = ta.value.slice(0, ta.selectionStart).split("\n");
      clear(st2).append(h("span", {}, path ? showPath(m, path) : "Not saved yet"), h("span", {}, `Line ${b.length}, column ${b.at(-1).length + 1}`));
    };
    ta.addEventListener("input", upd);
    ta.addEventListener("keyup", pos);
    ta.addEventListener("click", pos);
    ta.addEventListener("scroll", () => {
      nums.style.transform = `translateY(${-ta.scrollTop}px)`;
    });
    ta.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
      if (e.key === "Tab") {
        e.preventDefault();
        ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end");
        upd();
      }
    });
    el.append(h("div.ed-b", {}, h("button.btn.sm", { type: "button", onClick: save }, "Save"), h("span.dim", {}, "Ctrl+S or ⌘S")), h("div.ed-m", {}, h("div.ed-g", {}, nums), ta), st2);
    if (path) load2(path);
    else upd();
    return { open: (a) => load2(a.path), canClose: () => {
      if (!dirty()) return true;
      ctx.desk.ask({ title: `Close ${path ? basename(path) : "this file"} without saving?`, body: "Your changes will be lost.", ok: "Close without saving", danger: true, icon: "editor", run: () => {
        saved = ta.value;
        ctx.close();
      } });
      return false;
    }, title: path ? basename(path) : "Untitled", mounted: () => {
      ta.focus();
      ta.setSelectionRange(0, 0);
      upd();
    } };
  }
};

// src/apps/guide.js
var KEYS2 = [["Tab", "Complete a command or file name. Press twice to list the choices"], ["↑ and ↓", "Go through commands you typed before"], ["Ctrl+C", "Stop the running command, or clear the line"], ["Ctrl+Z", "Pause the running command. Use fg or bg to continue it"], ["Ctrl+D", "End input, or log out when the line is empty"], ["Ctrl+L", "Clear the screen"], ["Ctrl+A / Ctrl+E", "Jump to the start or end of the line"], ["Ctrl+U / Ctrl+K", "Cut everything before or after the cursor"], ["Ctrl+W", "Cut one word. In a browser on Windows or Linux this may close the tab"], ["Ctrl+Y", "Paste what you cut"], ["Ctrl+R", "Search your command history"], ["!!", "The last command. sudo !! is the famous one"], ["!$", "The last word of the last command"]];
var SYMS = [["|", "Send the output of one command into the next", "ls /etc | wc -l"], [">", "Write output to a file, replacing it", "date > now.txt"], [">>", "Add output to the end of a file", "date >> log.txt"], ["<", "Read input from a file", "sort < names.txt"], ["2>", "Send only error messages to a file", "find / -name x 2> /dev/null"], ["2>&1", "Send errors to the same place as normal output", "ls /nope > all.txt 2>&1"], ["&&", "Run the next command only if this one worked", "mkdir a && cd a"], ["||", "Run the next command only if this one failed", "grep -q x f || echo none"], [";", "Run the next command either way", "date; uptime"], ["&", "Run in the background", "sleep 60 &"], ["$( )", "Use the output of a command inside another", 'echo "I am $(whoami)"'], ["*", "Match any characters in a file name", "ls *.txt"], ["?", "Match exactly one character", "ls file?.log"], ["[ ]", "Match one character from a set", "ls file[1-3].log"], ["{ }", "Make several words from one", "mkdir -p app/{src,test}"], ["~", "Your home folder", "cd ~"], [". and ..", "This folder and the one above", "cp ../a.txt ."], ["' '", "Keep every character exactly as typed", "echo '$HOME'"], ['" "', "Keep spaces, but still expand variables", 'echo "$HOME"'], ["\\", "Take away the special meaning of the next character", "cat my\\ file.txt"]];
var LINUX = { title: "Linux", MAN, CATS, KEYS: KEYS2, SYMS, first: "ls" };
var bookOf = (x) => {
  const M = readMan(x.default);
  return { MAN: M, CATS: [...new Set(Object.values(M).map((m) => m.cat))], KEYS: x.KEYS, SYMS: x.SYMS, title: x.title, first: x.first ?? Object.keys(M)[0] };
};
function guideView(tryIt, book = LINUX) {
  const { MAN: MAN2, CATS: CATS2, KEYS: KEYS3, SYMS: SYMS2 } = book;
  const q = h("input.g-q", { type: "search", placeholder: `Search ${Object.keys(MAN2).length} commands`, ariaLabel: "Search commands" });
  const side = h("div.g-side"), page3 = h("div.g-page");
  let cur = null;
  const code = (c) => h("button.g-code", { type: "button", title: tryIt ? "Type this into the terminal" : "Copy", onClick: () => tryIt ? tryIt(c) : navigator.clipboard?.writeText(c) }, h("code", {}, c), h("span", {}, tryIt ? "Try it" : "Copy"));
  const show = (n) => {
    cur = n;
    const m = MAN2[n];
    clear(page3);
    page3.scrollTop = 0;
    if (n === "#keys") page3.append(h("h2", {}, "Keyboard shortcuts"), h("table.g-t", {}, KEYS3.map(([k, d]) => h("tr", {}, h("td", {}, h("kbd", {}, k)), h("td", {}, d)))));
    else if (n === "#syms") page3.append(h("h2", {}, "Symbols the shell understands"), h("table.g-t", {}, SYMS2.map(([k, d, e]) => h("tr", {}, h("td", {}, h("code", {}, k)), h("td", {}, d, code(e))))));
    else if (m) add(page3, [h("div.g-h", {}, h("h2", {}, n), h("span.tag", {}, m.cat), store.data.cmds[n] ? h("span.tag.ok", {}, `Used ${store.data.cmds[n]} time${store.data.cmds[n] > 1 ? "s" : ""}`) : h("span.tag", {}, "Not used yet")), h("p.g-sum", {}, m.sum[0].toUpperCase() + m.sum.slice(1) + "."), h("pre.g-syn", {}, m.syn), m.opts.length ? [h("h3", {}, "Options"), h("table.g-t", {}, m.opts.map(([o, d]) => h("tr", {}, h("td", {}, h("code", {}, o)), h("td", {}, d[0].toUpperCase() + d.slice(1)))))] : "", h("h3", {}, "Examples"), m.ex.map(([e, d]) => h("div.g-ex", {}, code(e), h("p", {}, d)))]);
    draw();
  };
  const draw = () => {
    const t = q.value.trim().toLowerCase();
    clear(side);
    if (!t) side.append(...[SYMS2 && ["#syms", book.symsTitle ?? "Symbols: | > & *"], KEYS3 && ["#keys", "Keyboard shortcuts"]].filter(Boolean).map(([k, l]) => h("button.g-i", { type: "button", class: cur === k ? "on" : "", onClick: () => show(k) }, l)));
    let n = 0;
    for (const c of CATS2) {
      const L2 = Object.entries(MAN2).filter(([k, m]) => m.cat === c && (!t || k.includes(t) || m.sum.toLowerCase().includes(t)));
      if (!L2.length) continue;
      n += L2.length;
      side.append(h("div.g-c", {}, c));
      for (const [k, m] of L2) side.append(h("button.g-i", { type: "button", class: cur === k ? "on" : "", title: m.sum, onClick: () => show(k) }, h("b", {}, k), h("span", {}, m.sum), store.data.cmds[k] ? h("i.done", { ariaLabel: "used" }, line("check", 13)) : ""));
    }
    if (!n && t) side.append(h("p.dim", {}, "No command matches that. Try a simpler word."));
  };
  q.addEventListener("input", draw);
  q.addEventListener("keydown", (e) => {
    if (e.key === "Enter") side.querySelector(".g-i")?.click();
  });
  show(book.first);
  return { el: h("div.guide", {}, h("div.g-l", {}, q, side), page3), show, draw };
}
var guide_default = { title: "Command Guide", w: 840, h: 520, min: [360, 260], desc: "help manual reference commands", create(el, ctx) {
  const term = ctx.lab?.desktop?.term ?? "terminal";
  const g = guideView((c) => {
    const d = ctx.desk;
    const w2 = d.open(term);
    setTimeout(() => (w2?.inst?.term ?? ctx.machine.term)?.type(c.replace(/^(\$|#) /, "")), 60);
  }, ctx.machine.book);
  el.append(g.el);
  if (ctx.args?.cmd) g.show(ctx.args.cmd);
  return { open: (a) => a.cmd && g.show(a.cmd) };
} };

// src/apps/perms.js
var perms_default = {
  title: "Permission Calculator",
  w: 620,
  h: 470,
  min: [340, 300],
  desc: "chmod mode octal",
  create(el, ctx) {
    let mode = 420, dir = false;
    const S3 = ctx.state;
    const who2 = ["Owner", "Group", "Everyone else"], bits = [["r", "Read", 4], ["w", "Write", 2], ["x", "Execute", 1]];
    const grid = h("div.pc-g"), out = h("div.pc-o"), words = h("ul.pc-w");
    const inp = h("input.pc-i", { value: "644", maxLength: 4, inputMode: "numeric", ariaLabel: "Octal mode", onInput: () => {
      if (/^[0-7]{3,4}$/.test(inp.value)) {
        mode = parseInt(inp.value, 8);
        draw(true);
      }
    } });
    const say = (v, i) => {
      const n = ["The owner", "The group", "Everyone else"][i];
      const f = dir ? { 4: "list the names inside", 2: "add and delete files inside", 1: "enter it" } : { 4: "read it", 2: "change it", 1: "run it" };
      const a = [4, 2, 1].filter((b) => v & b).map((b) => f[b]);
      return `${n} ${a.length ? "can " + a.join(", ").replace(/, ([^,]*)$/, " and $1") : "has no access"}.`;
    };
    const draw = (typed) => {
      clear(grid).append(h("span"), ...bits.map((b) => h("b", {}, b[1])), h("b", {}, "Number"));
      who2.forEach((w2, i) => {
        const sh = (2 - i) * 3, v = mode >> sh & 7;
        grid.append(h("b.l", {}, w2), ...bits.map(([l, n, b]) => h("button.pc-b", { type: "button", class: v & b ? "on" : "", ariaPressed: String(!!(v & b)), ariaLabel: `${w2}: ${n}`, onClick: () => {
          mode ^= b << sh;
          play("tick");
          draw();
        } }, v & b ? l : "-", h("small", {}, b))), h("span.pc-n", {}, v));
      });
      if (!typed) inp.value = mode.toString(8).padStart(3, "0");
      const m = modeStr({ t: dir ? "d" : "f", mode });
      clear(out).append(h("div", {}, h("small", {}, "As ls -l shows it"), h("code", {}, m)), h("div", {}, h("small", {}, "In numbers"), inp), h("div", {}, h("small", {}, "Command"), h("code", {}, `chmod ${mode.toString(8).padStart(3, "0")} ${dir ? "folder" : "file"}`)));
      clear(words).append(...[6, 3, 0].map((s2, i) => h("li", {}, say(mode >> s2 & 7, i))), mode & 2 ? h("li.warn", {}, dir ? "Anyone on this computer can change what is inside. That is rarely what you want." : "Anyone on this computer can change this file. That is rarely what you want.") : "");
      S3?.set("perm.mode", mode.toString(8).padStart(3, "0"));
    };
    const sp = [[2048, "setuid", "runs as the file owner"], [1024, "setgid", "new files keep the folder group"], [512, "sticky", "only owners may delete"]].map(([b, n, d]) => h("label.pc-s", {}, h("input", { type: "checkbox", onChange: () => {
      mode ^= b;
      draw();
    } }), h("b", {}, n), " " + d));
    el.append(h("div.pc", {}, h("div.seg", {}, ["File", "Folder"].map((t, i) => h("button", { type: "button", class: !!i === dir ? "on" : "", onClick: (e) => {
      dir = !!i;
      for (const b of e.currentTarget.parentNode.children) b.classList.toggle("on", b === e.currentTarget);
      draw();
    } }, t))), grid, out, words, h("details", {}, h("summary", {}, "Special bits"), sp)));
    draw();
  }
};

// src/apps/report.js
var report_default = {
  title: "Incident Report",
  w: 560,
  h: 560,
  min: [340, 320],
  desc: "findings form",
  create(el, ctx) {
    const R4 = ctx.lab.report;
    const S3 = ctx.state;
    const F3 = R4.fields.map((f) => {
      const i = f.options ? h("select", { ariaLabel: f.label }, h("option", { value: "" }, "Choose…"), f.options.map((o) => h("option", { value: o }, o))) : h("input", { type: "text", spellcheck: false, placeholder: f.placeholder ?? "", ariaLabel: f.label });
      const fb = h("small.r-f");
      return { f, i, fb, row: h("label.r-r", {}, h("b", {}, f.label), f.help && h("span.dim", {}, f.help), i, fb) };
    });
    const res2 = h("div.r-res", { role: "status" });
    const norm = (x) => x.trim().toLowerCase().replace(/\s+/g, " ");
    const submit = (e) => {
      e.preventDefault();
      let ok2 = 0;
      for (const { f, i, fb } of F3) {
        const v = norm(i.value);
        const good = f.accept.some((a) => /^\/.*\/$/.test(a) ? new RegExp(a.slice(1, -1), "i").test(v) : norm(a) === v);
        i.classList.toggle("good", good);
        i.classList.toggle("bad", !good);
        clear(fb).append(good ? "" : v ? f.wrong ?? "That does not match the evidence." : "Still empty.");
        if (good) ok2++;
      }
      clear(res2);
      if (ok2 === F3.length) {
        play("good");
        res2.append(h("div.r-ok", {}, line("check", 22), h("div", {}, h("b", {}, "Report accepted"), h("p", {}, R4.success), R4.flag && h("code.flag", {}, R4.flag))));
        anim(res2, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 220 });
        S3?.set("report.ok");
      } else {
        play("bad");
        res2.append(h("p.r-no", {}, `${ok2} of ${F3.length} correct. Check the fields marked below against the evidence.`));
        el.querySelector(".bad")?.focus();
      }
    };
    el.append(h("form.report", { onSubmit: submit }, h("h2", {}, R4.title), h("p.dim", {}, R4.intro), res2, F3.map((x) => x.row), h("button.btn.pri", { type: "submit" }, "Submit report")));
  }
};

// src/apps/builder.js
var pins = (x, y, w2, hh, gap, c, r = 1) => {
  const g = s("g", { fill: c });
  for (let i = x; i < x + w2; i += gap) for (let j = y; j < y + hh; j += gap) g.append(s("rect", { x: i, y: j, width: r * 2, height: r * 2, rx: 0.4 }));
  return g;
};
var R2 = (x, y, w2, hh, fill3, o = {}) => s("rect", { x, y, width: w2, height: hh, fill: fill3, ...o });
var T = (x, y, t, o = {}) => s("text", { x, y, "font-family": "Inter,sans-serif", "font-size": 11, fill: "#cfe0d6", ...o }, t);
var PARTS = {
  cpu: { name: "Processor (CPU)", spec: "8 cores, 4.7 GHz", job: "Runs instructions. Everything else exists to feed it.", w: 96, h: 96, draw: () => [R2(0, 0, 96, 96, "#1f6a45", { rx: 4 }), pins(6, 6, 86, 5, 6, "#e6c66a", 0.9), pins(6, 86, 86, 5, 6, "#e6c66a", 0.9), R2(12, 12, 72, 72, "#c9d0d3", { rx: 6 }), R2(17, 17, 62, 62, "#dfe4e6", { rx: 4 }), T(48, 46, "TIDE 8", { "text-anchor": "middle", fill: "#5b666c", "font-weight": 700, "font-size": 13 }), T(48, 61, "4.7 GHz", { "text-anchor": "middle", fill: "#7b868c", "font-size": 9 }), s("path", { d: "M5 91l7-7v7z", fill: "#e6c66a" })] },
  cooler: { name: "CPU cooler", spec: "Heatsink and fan", job: "Moves heat away. Without it the CPU shuts itself down within seconds.", w: 150, h: 150, draw: () => [R2(0, 0, 150, 150, "#2b3135", { rx: 10 }), ...Array.from({ length: 13 }, (_, i) => R2(8 + i * 10.6, 4, 5, 142, "#454e54", { rx: 1 })), s("circle", { cx: 75, cy: 75, r: 62, fill: "#14181a" }), s("g", { class: "fan" }, ...Array.from({ length: 7 }, (_, i) => s("path", { d: "M75 75C68 50 78 24 96 20C104 34 98 58 75 75Z", fill: "#59636a", transform: `rotate(${i * 51.4} 75 75)` })), s("circle", { cx: 75, cy: 75, r: 17, fill: "#2b3135" })), T(75, 78, "SWELL", { "text-anchor": "middle", "font-size": 8, fill: "#9fb0ad" })] },
  ram1: { name: "Memory (RAM)", spec: "16 GB, DDR5", job: "Holds what the computer is working on right now. Forgets it all at power-off.", w: 18, h: 220, draw: () => ram() },
  ram2: { name: "Memory (RAM)", spec: "16 GB, DDR5", job: "A matching second stick. In the right slots, two sticks work side by side.", w: 18, h: 220, draw: () => ram() },
  ssd: { name: "NVMe SSD", spec: "1 TB storage", job: "Keeps files and the operating system when the power is off.", w: 150, h: 40, draw: () => [R2(0, 0, 150, 40, "#183a63", { rx: 3 }), R2(16, 7, 40, 26, "#10161b", { rx: 2 }), R2(64, 7, 32, 26, "#10161b", { rx: 2 }), R2(102, 11, 22, 18, "#10161b", { rx: 2 }), pins(2, 4, 6, 32, 5, "#e6c66a", 1), s("circle", { cx: 144, cy: 20, r: 5, fill: "#0a1420" }), T(36, 23, "NAND", { "text-anchor": "middle", "font-size": 8 })] },
  gpu: { name: "Graphics card (GPU)", spec: "12 GB, PCIe x16", job: "Draws the screen. Thousands of small cores doing the same sum at once.", w: 380, h: 92, draw: () => [R2(0, 0, 14, 92, "#a9b3b8"), R2(10, 4, 370, 74, "#262c31", { rx: 8 }), R2(10, 4, 370, 8, "#34e27a", { rx: 4, opacity: 0.8 }), ...[95, 205, 315].map((x) => s("g", {}, s("circle", { cx: x, cy: 44, r: 28, fill: "#12161a" }), s("g", { class: "fan sm", style: `transform-origin:${x}px 44px` }, ...Array.from({ length: 9 }, (_, i) => s("path", { d: `M${x} 44C${x - 3} 32 ${x + 2} 20 ${x + 10} 18C${x + 12} 27 ${x + 9} 37 ${x} 44Z`, fill: "#566169", transform: `rotate(${i * 40} ${x} 44)` })), s("circle", { cx: x, cy: 44, r: 8, fill: "#262c31" })))), pins(60, 80, 220, 5, 7, "#e6c66a", 1.2), R2(58, 78, 224, 3, "#1f6a45")] },
  psu: { name: "24-pin power cable", spec: "From the power supply", job: "Turns wall power into the steady low voltages every part needs.", w: 34, h: 150, draw: () => [R2(0, 0, 34, 150, "#15191c", { rx: 4 }), pins(6, 8, 24, 136, 11.6, "#3a4349", 3), ...Array.from({ length: 6 }, (_, i) => s("path", { d: `M34 ${14 + i * 24}c40 0 50 -10 90 -6`, stroke: ["#d9b23a", "#c4452f", "#2b2b2b", "#dd7d28", "#2b2b2b", "#5b8dd6"][i], "stroke-width": 7, fill: "none", "stroke-linecap": "round" }))] }
};
function ram() {
  return [R2(0, 0, 18, 220, "#1d6b52", { rx: 2 }), R2(2, 6, 14, 208, "#1d2b3f", { rx: 2 }), ...Array.from({ length: 8 }, (_, i) => R2(4.5, 14 + i * 25, 9, 18, "#0d141f", { rx: 1 })), R2(0, 0, 18, 5, "#4fc3f7", { rx: 2 })];
}
var SOCK = { cpu: { x: 292, y: 112, w: 96, h: 96, name: "CPU socket", ok: ["cpu"] }, cooler: { x: 265, y: 85, w: 150, h: 150, name: "cooler mount", ok: ["cooler"] }, A1: { x: 478, y: 60, w: 18, h: 220, name: "memory slot A1", ok: ["ram1", "ram2"] }, A2: { x: 508, y: 60, w: 18, h: 220, name: "memory slot A2", ok: ["ram1", "ram2"] }, B1: { x: 538, y: 60, w: 18, h: 220, name: "memory slot B1", ok: ["ram1", "ram2"] }, B2: { x: 568, y: 60, w: 18, h: 220, name: "memory slot B2", ok: ["ram1", "ram2"] }, m2: { x: 262, y: 300, w: 150, h: 40, name: "M.2 slot", ok: ["ssd"] }, pcie: { x: 90, y: 382, w: 380, h: 92, name: "PCIe x16 slot", ok: ["gpu"] }, atx: { x: 636, y: 90, w: 34, h: 150, name: "24-pin power socket", ok: ["psu"] } };
var WHY = { cpu: "The CPU only fits the square socket with the lever.", cooler: "The cooler goes on top of the CPU.", ram1: "Memory sticks fit the tall narrow slots beside the CPU.", ram2: "Memory sticks fit the tall narrow slots beside the CPU.", ssd: "This drive slides into the short M.2 slot.", gpu: "The graphics card needs the long PCIe x16 slot near the bottom.", psu: "The wide 24-pin cable plugs into the right edge of the board." };
var builder_default = {
  title: "PC Workbench",
  w: 940,
  h: 620,
  min: [520, 400],
  max: false,
  desc: "build computer hardware",
  create(el, ctx) {
    const S3 = ctx.state;
    const inst = {};
    let held = null, mode = "bench", timers = [], fw = { order: ["usb", "nvme", "net"], secure: false };
    const wait = (ms, f) => timers.push(setTimeout(f, calm() ? Math.min(ms, 200) : ms));
    const stopAll = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const tray = h("div.pb-tray"), svg2 = s("svg", { viewBox: "0 0 720 540", class: "pb-board", role: "img", "aria-label": "Motherboard" }), info = h("div.pb-info", { role: "status" }), screen = h("div.pb-screen", { hidden: true });
    const pw = h("button.btn.pri", { type: "button", onClick: () => power() }, line("power", 16), " Power on");
    el.append(h("div.pb", {}, tray, h("div.pb-stage", {}, svg2, screen), h("div.pb-foot", {}, info, pw)));
    const say = (t, bad) => {
      clear(info).append(t);
      info.classList.toggle("bad", !!bad);
    };
    const base = s("g");
    svg2.append(base);
    base.append(R2(20, 20, 670, 500, "#14312a", { rx: 14 }), R2(20, 20, 670, 500, "none", { rx: 14, stroke: "#2a5a4c", "stroke-width": 2 }));
    svg2.prepend(s("defs", {}, s("clipPath", { id: "pcb" }, R2(22, 22, 666, 496, "#000", { rx: 12 }))));
    const tr = s("g", { "clip-path": "url(#pcb)" });
    base.append(tr);
    for (let i = 0; i < 46; i++) {
      const y = 40 + i * 53 % 460, x = 40 + i * 131 % 560;
      tr.append(s("path", { d: `M${x} ${y}h${30 + i % 5 * 26}l12 12v${10 + i % 4 * 18}`, fill: "none", stroke: "#1d4438", "stroke-width": 1.4 }));
    }
    for (const [x, y] of [[36, 36], [674, 36], [36, 504], [674, 504], [360, 504]]) base.append(s("circle", { cx: x, cy: y, r: 7, fill: "#0b1a16", stroke: "#c9a94f", "stroke-width": 3 }));
    base.append(R2(32, 60, 52, 190, "#8f9aa0", { rx: 4 }), ...[70, 108, 146, 184, 220].map((y) => R2(38, y, 40, 26, "#3c464c", { rx: 2 })), R2(120, 70, 100, 46, "#2f3a40", { rx: 5 }), R2(120, 124, 46, 110, "#2f3a40", { rx: 5 }), R2(540, 390, 100, 84, "#2f3a40", { rx: 6 }), T(590, 436, "CHIPSET", { "text-anchor": "middle", "font-size": 10, fill: "#90a5a0" }), s("circle", { cx: 200, cy: 280, r: 18, fill: "#d3d9db", stroke: "#8f9aa0", "stroke-width": 2 }), T(200, 284, "CR2032", { "text-anchor": "middle", "font-size": 7, fill: "#59646a" }), T(590, 506, "HARBOUR X8", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#5d8a7c" }));
    const leds = {};
    const ledG = s("g");
    ["CPU", "DRAM", "VGA", "BOOT"].forEach((n, i) => {
      leds[n] = s("circle", { cx: 640, cy: 282 + i * 18, r: 4.5, fill: "#223a33" });
      ledG.append(leds[n], T(628, 286 + i * 18, n, { "text-anchor": "end", "font-size": 9 }));
    });
    const sg = {}, layer = s("g");
    for (const [id, k] of Object.entries(SOCK)) {
      const vis = { cpu: () => [R2(0, 0, 96, 96, "#0c1512", { rx: 4, stroke: "#87969b", "stroke-width": 4 }), pins(10, 10, 78, 78, 7, "#c9a94f", 0.8)], cooler: () => [[4, 4], [146, 4], [4, 146], [146, 146]].map(([a, b]) => s("circle", { cx: a, cy: b, r: 5, fill: "#0b1a16", stroke: "#a9b3b8", "stroke-width": 2 })), m2: () => [R2(0, 0, 150, 40, "#0f231d", { rx: 3, stroke: "#3b6a5b", "stroke-dasharray": "4 3" }), R2(-8, 3, 10, 34, "#0a0d0c", { rx: 1 }), T(75, 24, "M.2", { "text-anchor": "middle", fill: "#6f9c8c" })], pcie: () => [R2(48, 72, 240, 14, "#0a0d0c", { rx: 2, stroke: "#a9b3b8", "stroke-width": 1 }), T(168, 64, "PCIe x16", { "text-anchor": "middle", fill: "#6f9c8c" })], atx: () => [R2(0, 0, 34, 150, "#e8ece9", { rx: 3 }), pins(6, 8, 24, 136, 11.6, "#7d8a86", 3)] }[id] ?? (() => [R2(0, 0, 18, 220, id[1] === "2" ? "#0f1c2b" : "#22292d", { rx: 2, stroke: "#7e8b90", "stroke-width": 1.4 }), s("path", { d: "M9 12v196", stroke: "#c9a94f", "stroke-width": 2, "stroke-dasharray": "2 3" }), T(9, 236, id, { "text-anchor": "middle", "font-size": 9 })]);
      const g = s("g", { class: "pb-sock", transform: `translate(${k.x} ${k.y})`, "data-s": id, tabindex: 0, role: "button", "aria-label": k.name, onClick: () => clickSock(id), onKeydown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          clickSock(id);
        }
      } }, ...vis(), R2(-6, -6, k.w + 12, k.h + 12, "transparent", { class: "pb-hit", rx: 6 }));
      sg[id] = g;
    }
    for (const id of ["cooler", "cpu", "A1", "A2", "B1", "B2", "m2", "pcie", "atx"]) svg2.append(sg[id]);
    svg2.append(ledG, layer);
    const where = (p) => Object.keys(inst).find((k) => inst[k] === p);
    const pic = (p, scale = 1) => {
      const d = PARTS[p];
      const extra = p === "psu" ? 60 : 0;
      return s("svg", { viewBox: `0 0 ${d.w + extra} ${d.h}`, width: (d.w + extra) * scale, height: d.h * scale }, ...d.draw());
    };
    const drawTray = () => {
      clear(tray).append(h("h3", {}, "Parts"));
      const left = Object.keys(PARTS).filter((p) => !where(p));
      for (const p of left) {
        const d = PARTS[p];
        const k = Math.min(64 / (d.w + (p === "psu" ? 60 : 0)), 52 / d.h);
        const c = h("button.pb-part", { type: "button", class: held === p ? "held" : "", "data-part": p, onPointerdown: (e) => grab(p, e), onClick: () => {
          held = held === p ? null : p;
          drawTray();
          mark();
          say(held ? `${d.name} picked up. Click the place on the board where it goes, or drag it there.` : "Put down.");
        } }, h("span.pb-pic", {}, pic(p, k)), h("span", {}, h("b", {}, d.name), h("small", {}, d.spec)));
        tray.append(c);
      }
      if (!left.length) tray.append(h("p.dim", {}, "Every part is fitted. Try the power button."));
    };
    const mark = (p = held) => {
      for (const [id, g] of Object.entries(sg)) g.classList.toggle("fits", !!p && SOCK[id].ok.includes(p) && !inst[id]);
    };
    const grab = (p, e) => {
      if (mode !== "bench") return;
      let g = null, over = null;
      const k = svg2.getScreenCTM().a;
      drag(e, { threshold: 5, start: () => {
        g = h("div.pb-ghost", {}, pic(p, k));
        document.body.append(g);
        mark(p);
        say(PARTS[p].job);
      }, move: (_, __, ev) => {
        const d = PARTS[p];
        g.style.transform = `translate(${ev.clientX - d.w * k / 2}px,${ev.clientY - d.h * k / 2}px) rotate(-2deg)`;
        const n = near(ev.clientX, ev.clientY, p);
        if (n !== over) {
          sg[over]?.classList.remove("over");
          over = n;
          sg[over]?.classList.add("over");
        }
      }, end: (ev, moved) => {
        g?.remove();
        sg[over]?.classList.remove("over");
        mark(null);
        if (!moved) return;
        held = null;
        if (over) fit(p, over);
        else {
          say("Dropped outside the board. It went back to the tray.");
          drawTray();
        }
      } });
    };
    const near = (cx2, cy, p) => {
      const M = svg2.getScreenCTM(), x = (cx2 - M.e) / M.a, y = (cy - M.f) / M.d;
      let best = null, bd = 1e9;
      for (const [id, q] of Object.entries(SOCK)) {
        if (id === "cooler" && p !== "cooler") continue;
        if (id === "cpu" && p === "cooler") continue;
        const mx = Math.max(q.x - x, 0, x - q.x - q.w), my = Math.max(q.y - y, 0, y - q.y - q.h), d = Math.hypot(mx, my) + (SOCK[id].ok.includes(p) ? 0 : 6) + Math.abs(x - q.x - q.w / 2) * 0.05;
        if (Math.hypot(mx, my) < 26 && d < bd) {
          bd = d;
          best = id;
        }
      }
      return best;
    };
    const clickSock = (id) => {
      if (mode !== "bench") return;
      if (held) {
        const p = held;
        held = null;
        if (p === "cooler" && id === "cpu") id = "cooler";
        fit(p, id);
        mark(null);
        drawTray();
        return;
      }
      if (inst[id]) remove(id);
      else say(`This is the ${SOCK[id].name}. Pick up a part first.`);
    };
    const fit = (p, id) => {
      if (!SOCK[id].ok.includes(p)) {
        play("bad");
        say(`That does not fit the ${SOCK[id].name}. ${WHY[p]}`, true);
        shake(sg[id]);
        drawTray();
        return;
      }
      if (inst[id]) {
        play("bad");
        say(`The ${SOCK[id].name} is already in use.`, true);
        drawTray();
        return;
      }
      if (p === "cpu" && inst.cooler) {
        play("bad");
        say("Take the cooler off first.", true);
        drawTray();
        return;
      }
      if (p === "cooler" && !inst.cpu) {
        play("bad");
        say("There is no CPU under it yet. Fit the CPU first, then the cooler.", true);
        S3?.set("pc.cooler-early");
        drawTray();
        return;
      }
      inst[id] = p;
      play("snap");
      const extra = { A1: " It works, but the board manual says to fill A2 and B2 first.", B1: " It works, but the board manual says to fill A2 and B2 first." }[id] ?? "";
      say(`${PARTS[p].name} fitted. ${PARTS[p].job}${extra}`);
      draw(id);
      drawTray();
      sync();
    };
    const remove = (id) => {
      if (id === "cpu" && inst.cooler) id = "cooler";
      const p = inst[id];
      delete inst[id];
      play("close");
      say(`${PARTS[p].name} removed.`);
      draw();
      drawTray();
      sync();
    };
    const shake = (n) => anim(n, [{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "-3px" }, { translate: "0" }], { duration: 260 });
    const draw = (fresh) => {
      clear(layer);
      for (const id of ["cpu", "cooler", "A1", "A2", "B1", "B2", "m2", "pcie", "atx"]) {
        const p = inst[id];
        if (!p) continue;
        const k = SOCK[id];
        const g = s("g", { class: "pb-inst", "data-in": id, style: "cursor:pointer", onClick: () => clickSock(id) }, s("title", {}, `${PARTS[p].name}. Click to remove.`), ...PARTS[p].draw());
        layer.append(s("g", { transform: `translate(${k.x} ${k.y})` }, g));
        if (id === fresh) {
          g.style.transformOrigin = `${k.w / 2}px ${k.h / 2}px`;
          anim(g, [{ transform: "translateY(-26px) scale(1.12)", opacity: 0.5 }, { transform: "none", opacity: 1 }], { duration: 260 });
        }
      }
    };
    const sync = () => {
      const v = Object.values(inst);
      S3?.set("pc.cpu", v.includes("cpu"));
      S3?.set("pc.cooler", v.includes("cooler"));
      S3?.set("pc.dual", !!inst.A2 && !!inst.B2);
      S3?.set("pc.ramwrong", !!inst.A1 || !!inst.B1);
      S3?.set("pc.rest", !!inst.m2 && !!inst.pcie && !!inst.atx);
    };
    const led = (n, c) => {
      leds[n].setAttribute("fill", c ?? "#223a33");
      leds[n].style.filter = c ? `drop-shadow(0 0 5px ${c})` : "";
    };
    const off = () => {
      stopAll();
      for (const n of Object.keys(leds)) led(n);
      svg2.classList.remove("on");
      mode = "bench";
      clear(pw).append(line("power", 16), " Power on");
      screen.hidden = true;
    };
    const fail = (n, t, snd) => {
      led(n, "#ff5a4a");
      if (snd) play(snd);
      say(t, true);
      S3?.set("pc.fault", n);
    };
    function power() {
      if (mode !== "bench") {
        off();
        say("Powered off.");
        return;
      }
      if (!inst.atx) {
        play("tick");
        say("Nothing happens. No lights, no fans. The board has no power, so check the 24-pin cable.", true);
        S3?.set("pc.nopower");
        return;
      }
      mode = "on";
      clear(pw).append(line("power", 16), " Power off");
      svg2.classList.add("on");
      play("fan");
      say("Power good. The firmware starts and tests each part in turn. This is POST, the power-on self-test.");
      led("CPU", "#ffc14d");
      wait(700, () => {
        if (!inst.cpu) return fail("CPU", "The CPU light stays red. No processor, so nothing can run, not even the self-test.", "beep");
        led("CPU", "#34e27a");
        if (!inst.cooler) {
          wait(900, () => {
            play("bad");
            say("91 °C... 104 °C... The CPU has no cooler, so it switched itself off to avoid damage.", true);
            S3?.set("pc.overheat");
            wait(1200, off);
          });
          return;
        }
        led("DRAM", "#ffc14d");
        wait(700, () => {
          const n = ["A1", "A2", "B1", "B2"].filter((x) => inst[x]).length;
          if (!n) return fail("DRAM", "Three beeps and a red DRAM light. The board cannot find any memory.", "beep3");
          led("DRAM", "#34e27a");
          led("VGA", "#ffc14d");
          wait(600, () => {
            if (!inst.pcie) return fail("VGA", "The VGA light is red. The computer may be running, but it has no graphics card to draw a picture.", "beep");
            led("VGA", "#34e27a");
            led("BOOT", "#ffc14d");
            wait(500, () => {
              play("beep");
              S3?.set("pc.post");
              splash();
            });
          });
        });
      });
    }
    const show = (cls2, ...k) => {
      screen.hidden = false;
      screen.className = "pb-screen " + cls2;
      clear(screen).append(...k);
    };
    function splash() {
      let go2 = true;
      const b = h("button.btn.sm", { type: "button", onClick: () => {
        go2 = false;
        stopAll();
        setup2();
      } }, "Enter setup");
      show("fw", h("div.fw-logo", {}, "HARBOUR X8"), h("p", {}, `Memory: ${32 / (inst.A2 && inst.B2 ? 1 : ["A1", "A2", "B1", "B2"].filter((x) => inst[x]).length === 2 ? 1 : 2)} GB${inst.A2 && inst.B2 ? ", dual channel" : ", single channel (slower)"}`), h("p.dim", {}, "Press Del or F2 to enter firmware setup"), b);
      b.focus();
      const k = (e) => {
        if ((e.key === "Delete" || e.key === "F2") && go2) {
          e.preventDefault();
          go2 = false;
          stopAll();
          setup2();
        }
      };
      screen.onkeydown = k;
      screen.tabIndex = -1;
      wait(5200, () => go2 && boot());
    }
    function setup2() {
      S3?.set("pc.setup");
      const NM = { usb: "USB: FOUND-IN-CAR-PARK", nvme: "NVMe: TIDE SSD 1TB", net: "Network boot (PXE)" };
      const L2 = h("ol.fw-order");
      const dl = () => {
        clear(L2).append(...fw.order.map((id, i) => {
          const mv = (d) => {
            const j = i + d;
            if (j < 0 || j > 2) return;
            [fw.order[i], fw.order[j]] = [fw.order[j], fw.order[i]];
            play("tick");
            dl();
            L2.children[j].querySelector("button")?.focus();
          };
          const li = h("li", { onPointerdown: (e) => {
            if (e.target.closest("button")) return;
            const H2 = li.offsetHeight + 6;
            let to = i;
            drag(e, { start: () => li.classList.add("dragging"), move: (_, dy) => {
              li.style.transform = `translateY(${dy}px)`;
              to = Math.max(0, Math.min(2, Math.round(i + dy / H2)));
            }, end: (_, m) => {
              li.classList.remove("dragging");
              li.style.transform = "";
              if (m && to !== i) {
                fw.order.splice(to, 0, fw.order.splice(i, 1)[0]);
                play("snap");
                dl();
              }
            } });
          } }, h("span.grip", { ariaHidden: "true" }, line("grid", 14)), h("b", {}, i + 1), h("span", {}, NM[id]), h("button.ib", { type: "button", ariaLabel: `Move ${NM[id]} up`, disabled: !i, onClick: () => mv(-1) }, line("up", 14)));
          return li;
        }));
      };
      dl();
      const sw = h("button.sw", { type: "button", role: "switch", ariaChecked: String(fw.secure), class: fw.secure ? "on" : "", onClick: () => {
        fw.secure = !fw.secure;
        sw.classList.toggle("on", fw.secure);
        sw.setAttribute("aria-checked", fw.secure);
        play("tick");
      } }, h("i"));
      show("fw setup", h("h3", {}, "Firmware setup (UEFI)"), h("div.fw-cols", {}, h("div", {}, h("h4", {}, "Boot order"), h("p.dim", {}, "The firmware tries these from the top. Drag to change the order."), L2), h("div", {}, h("h4", {}, "Secure Boot"), h("div.fw-sb", {}, sw, h("p.dim", {}, "When on, the firmware only starts boot loaders with a trusted signature.")), h("h4", {}, "This computer"), h("p.dim", {}, `CPU TIDE 8, 32 GB RAM, ${inst.m2 ? "1 TB NVMe" : "no drive found"}`))), h("div.fw-foot", {}, h("button.btn.pri", { type: "button", onClick: () => {
        S3?.set("pc.secure", fw.secure);
        S3?.set("pc.first", fw.order[0]);
        boot();
      } }, "Save and exit")));
    }
    function boot() {
      const src = fw.order.find((x) => x === "usb" ? true : x === "nvme" ? inst.m2 : false);
      if (src === "usb") {
        if (fw.secure) {
          play("bad");
          show("fw", h("div.fw-logo", {}, "Secure Boot violation"), h("p", {}, "The boot loader on the USB stick is not signed by anyone this computer trusts, so the firmware refused to run it."), h("button.btn.sm", { type: "button", onClick: setup2 }, "Back to setup"));
          S3?.set("pc.blocked");
          led("BOOT", "#ff5a4a");
          return;
        }
        play("rabbit");
        led("BOOT", "#ff5a4a");
        show("usb", h("pre", {}, `  Hello, human who plugs in USB sticks from the car park.

  I am the first thing on your boot list, so your computer
  ran me before your operating system, your antivirus
  and your password screen.

  Today I am only a lesson. Next time I might not be.

  Hint: firmware setup, boot order, Secure Boot.`), h("button.btn.sm", { type: "button", onClick: setup2 }, "Restart into setup"));
        S3?.set("pc.usbboot");
        return;
      }
      if (!inst.m2) {
        show("fw", h("div.fw-logo", {}, "No bootable device"), h("p", {}, "The firmware found no drive with an operating system. Is the SSD fitted?"));
        led("BOOT", "#ff5a4a");
        say("The BOOT light is red. There is nowhere to load an operating system from.", true);
        return;
      }
      led("BOOT", "#34e27a");
      const ST = [["Firmware", "UEFI finds the EFI partition on the SSD and checks the boot loader signature."], ["Boot loader", "A small program that knows how to find the operating system and load its kernel into RAM."], ["Kernel", "The core of the operating system. It takes control of the CPU, memory and devices."], ["Drivers and services", "The kernel starts the first process, which starts everything else: network, sound, updates."], ["Login", "A process draws the login screen and waits for you."]];
      const li = ST.map(([a, b]) => h("li", {}, h("i"), h("div", {}, h("b", {}, a), h("p", {}, b))));
      const out = h("div");
      show("boot", h("h3", {}, fw.secure ? "Starting. Secure Boot is on." : "Starting. Secure Boot is off."), h("ol.boot-l", {}, li), out);
      li.forEach((x, i) => {
        wait(500 + i * 1250, () => {
          x.classList.add("now");
          li[i - 1]?.classList.replace("now", "ok");
          play("tick");
        });
      });
      wait(500 + ST.length * 1250, () => {
        li.at(-1).classList.replace("now", "ok");
        play("good");
        const good = fw.secure && fw.order[0] === "nvme";
        out.append(h("div.boot-ok", {}, h("span.avatar", {}, "M"), h("b", {}, "Welcome, Mira"), good ? h("p", {}, "Built, configured and booted by you.") : h("p", {}, fw.secure ? "" : "It boots, but Secure Boot is still off. Power off, and go back into setup.")));
        S3?.set("pc.booted", good);
      });
    }
    drawTray();
    say("Drag a part from the left onto the board. You can also click a part, then click where it goes. Click a fitted part to take it out.");
    return { close: stopAll };
  }
};

// src/apps/bits.js
var CTL = ["NUL", "SOH", "STX", "ETX", "EOT", "ENQ", "ACK", "BEL", "BS", "TAB", "LF (new line)", "VT", "FF", "CR (return)"];
var bits_default = {
  title: "Byte Workbench",
  w: 620,
  h: 470,
  min: [340, 320],
  desc: "binary hex ascii bits convert",
  create(el, ctx) {
    let v = 0;
    const S3 = ctx.state;
    const row2 = h("div.bw-r"), eq = h("div.bw-eq"), out = h("div.bw-o"), word = h("div.bw-word");
    let text = [];
    const set = (n, from) => {
      v = n & 255;
      draw(from);
      S3?.set("bits.value", v);
    };
    const field = (l, k, fmt, parse2, max) => {
      const i = h("input", { value: "", maxLength: max, spellcheck: false, ariaLabel: l, onInput: () => {
        const n = parse2(i.value);
        if (n != null && n >= 0 && n < 256) set(n, k);
      } });
      i.dataset.k = k;
      return h("label", {}, h("small", {}, l), i);
    };
    const F3 = [field("Decimal", "dec", null, (t) => /^\d+$/.test(t) ? +t : null, 3), field("Hexadecimal", "hex", null, (t) => /^[0-9a-f]{1,2}$/i.test(t) ? parseInt(t, 16) : null, 2), field("Letter (ASCII)", "chr", null, (t) => t.length ? t.charCodeAt(t.length - 1) : null, 2)];
    const sg = h("div.bw-s");
    out.append(...F3, sg);
    const draw = (from) => {
      clear(row2).append(...[7, 6, 5, 4, 3, 2, 1, 0].map((b) => h("button.bw-b", { type: "button", class: v >> b & 1 ? "on" : "", role: "switch", ariaChecked: String(!!(v >> b & 1)), ariaLabel: `Bit worth ${2 ** b}`, onClick: (e) => {
        play("tick");
        S3?.inc("bits.flips");
        set(v ^ 1 << b);
        row2.children[7 - b].focus();
      } }, h("small", {}, 2 ** b), h("i", {}, v >> b & 1))));
      const on3 = [7, 6, 5, 4, 3, 2, 1, 0].filter((b) => v >> b & 1).map((b) => 2 ** b);
      clear(eq).append(on3.length ? `${on3.join(" + ")} = ${v}` : "All bits off = 0");
      const hx3 = v.toString(16).toUpperCase().padStart(2, "0");
      const val = { dec: String(v), hex: hx3, chr: v > 32 && v < 127 ? String.fromCharCode(v) : "" };
      for (const l of F3) {
        const i = l.querySelector("input");
        if (i.dataset.k !== from) i.value = val[i.dataset.k];
        i.placeholder = i.dataset.k === "chr" ? v === 32 ? "space" : CTL[v] ?? (v > 126 ? "none" : "control") : "";
      }
      clear(sg).append(h("span", {}, h("small", {}, "Binary"), h("code", {}, v.toString(2).padStart(8, "0").replace(/(....)/, "$1 "))), h("span", {}, h("small", {}, "As two hex digits"), h("code", {}, `${v.toString(2).padStart(8, "0").slice(0, 4)}=${hx3[0]}  ${v.toString(2).padStart(8, "0").slice(4)}=${hx3[1]}`)), h("span", {}, h("small", {}, "If the first bit means minus"), h("code", {}, v > 127 ? v - 256 : v)));
    };
    const add2 = () => {
      if (v > 31 && v < 127) {
        text.push(v);
        drawW();
        play("snap");
      }
    };
    const drawW = () => {
      clear(word).append(h("span.dim", {}, "Your text:"), text.length ? text.map((b, i) => h("button.bw-c", { type: "button", title: "Remove", onClick: () => {
        text.splice(i, 1);
        drawW();
      } }, h("b", {}, String.fromCharCode(b)), h("small", {}, b.toString(16).toUpperCase()))) : h("span.dim", {}, "empty"));
      S3?.set("bits.text", String.fromCharCode(...text));
    };
    el.append(h("div.bw", {}, h("p.dim", {}, "One byte is eight switches. Click them, or type in any box."), row2, eq, out, h("div.bw-add", {}, h("button.btn.sm", { type: "button", onClick: add2 }, "Add this letter"), word)));
    set(0);
    drawW();
  }
};

// src/apps/hex.js
var MAGIC = [["4D 5A", "MZ", "Windows program (.exe, .dll)"], ["7F 45 4C 46", ".ELF", "Linux program"], ["25 50 44 46", "%PDF", "PDF document"], ["FF D8 FF", "...", "JPEG picture"], ["89 50 4E 47", ".PNG", "PNG picture"], ["47 49 46 38", "GIF8", "GIF picture"], ["50 4B 03 04", "PK..", "ZIP archive. Also .docx and .xlsx"], ["1F 8B", "..", "gzip archive"]];
var hx = (n, w2 = 2) => n.toString(16).toUpperCase().padStart(w2, "0");
var hex_default = {
  title: "Hex Viewer",
  w: 900,
  h: 540,
  min: [420, 280],
  desc: "bytes binary magic signature",
  create(el, ctx) {
    const m = ctx.machine, S3 = ctx.state, who2 = { name: m.user, ...m.users[m.user] };
    let b = new Uint8Array(), path = null, a = 0, z = 0, top = 0;
    const COLS = 16, RH = 22;
    const flagged = m.flagged ??= /* @__PURE__ */ new Set();
    const list2 = h("div.hx-files"), pane = h("div.hx-pane", { tabIndex: 0, role: "grid", ariaLabel: "Bytes" }), rows = h("div.hx-rows"), sp = h("div"), insp = h("div.hx-insp"), bar = h("div.hx-bar");
    pane.dataset.focus = "";
    pane.append(sp, rows);
    const q = h("input.hx-q", { placeholder: "Find text, or hex like 4D 5A", spellcheck: false, ariaLabel: "Find", onKeydown: (e) => {
      e.stopPropagation();
      if (e.key === "Enter") find2();
    } }), go2 = h("input.hx-go", { placeholder: "Go to offset, like 1A0", spellcheck: false, ariaLabel: "Go to offset", onKeydown: (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        const n = parseInt(go2.value.replace(/^0x/i, ""), 16);
        if (n >= 0 && n < b.length) {
          sel(n, n);
          reveal(n);
          S3?.set("hex.goto");
        } else play("bad");
      }
    } });
    const sigs = h("details.hx-sig", {}, h("summary", {}, "File signature table"), h("table", {}, MAGIC.map(([x, t, d]) => h("tr", {}, h("td", {}, h("code", {}, x)), h("td", {}, h("code", {}, t)), h("td", {}, d)))));
    el.append(h("div.hx", {}, h("div.hx-l", {}, list2, sigs), h("div.hx-c", {}, h("div.hx-tools", {}, q, go2), h("div.hx-head", {}, h("span", {}, "Offset"), h("span", {}, [...Array(16).keys()].map((i) => hx(i)).join(" ")), h("span", {}, "Text")), pane, bar), insp));
    const files = () => {
      clear(list2).append(h("h3", {}, basename(m.hexDir ?? m.home)));
      try {
        for (const [n, x] of m.vfs.list(m.hexDir ?? m.home, who2)) if (x.t === "f") {
          const p = (m.hexDir ?? m.home) + "/" + n;
          list2.append(h("button.f-pl", { type: "button", class: p === path ? "on" : "", onClick: () => load2(p) }, fileIcon(n, x, 20), h("span", {}, n), flagged.has(p) ? h("i.hx-fl", { title: "Marked as suspicious" }, "!") : ""));
        }
      } catch {
      }
    };
    const load2 = (p) => {
      try {
        const n = m.vfs.get(p, { who: who2 });
        m.vfs.read(p, who2);
        b = toBytes(n);
        path = p;
        a = z = 0;
        pane.scrollTop = 0;
        S3?.note("read", p);
        S3?.set("hex.open", basename(p));
        sp.style.height = Math.ceil(b.length / COLS) * RH + "px";
        ctx.setTitle?.(`${basename(p)} - Hex Viewer`);
        files();
        draw();
      } catch (e) {
        ctx.desk.notify("Cannot open the file", e.message, { icon: "hex", kind: "bad" });
      }
    };
    const sel = (x, y) => {
      a = x;
      z = y;
      draw();
      const l = Math.min(a, z), n = Math.abs(z - a) + 1;
      S3?.set("hex.sel", `${basename(path)}:${l}+${n}`);
      if (l === 0 && n >= 2) S3?.set("hex.head:" + basename(path));
    };
    const reveal = (o) => {
      const y = Math.floor(o / COLS) * RH;
      if (y < pane.scrollTop || y > pane.scrollTop + pane.clientHeight - RH * 2) pane.scrollTop = Math.max(0, y - RH * 3);
      draw();
    };
    const find2 = () => {
      const t = q.value.trim();
      if (!t) return;
      const pat = /^([0-9a-f]{2}\s?)+$/i.test(t) && !/^[a-z]+$/i.test(t) ? t.replace(/\s/g, "").match(/../g).map((x) => parseInt(x, 16)) : [...new TextEncoder().encode(t)];
      const low = (c) => c > 64 && c < 91 ? c + 32 : c;
      const st2 = Math.max(a, z) + 1;
      for (let k = 0; k < b.length; k++) {
        const i = (st2 + k) % b.length;
        if (pat.every((c, j) => low(b[i + j]) === low(c))) {
          sel(i, i + pat.length - 1);
          reveal(i);
          S3?.set("hex.found", t.toLowerCase());
          return;
        }
      }
      play("bad");
      clear(bar).append(`"${t}" is not in this file`);
    };
    const draw = () => {
      const n = Math.ceil(pane.clientHeight / RH) + 2, first = Math.floor(pane.scrollTop / RH), lo = Math.min(a, z), hi = Math.max(a, z);
      rows.style.transform = `translateY(${first * RH}px)`;
      clear(rows);
      for (let r = first; r < Math.min(first + n, Math.ceil(b.length / COLS)); r++) {
        const H2 = h("span.hx-h"), T4 = h("span.hx-t");
        for (let i = 0; i < COLS; i++) {
          const o = r * COLS + i;
          if (o >= b.length) {
            H2.append(h("i", {}, "  "));
            continue;
          }
          const c = b[o];
          const k = (o >= lo && o <= hi ? "s " : "") + (c === 0 ? "zero" : c > 31 && c < 127 ? "asc" : "");
          H2.append(h("i", { class: k, "data-o": o }, hx(c)));
          T4.append(h("i", { class: k, "data-o": o }, c > 31 && c < 127 ? String.fromCharCode(c) : "·"));
        }
        rows.append(h("div.hx-row", {}, h("span.hx-o", {}, hx(r * COLS, 8)), H2, T4));
      }
      inspect(lo, hi);
    };
    const inspect = (o, hi) => {
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), n = b.length - o;
      const rowsI = path ? [["Offset", `0x${hx(o, 4)}  (${o})`], ["Selected", `${hi - o + 1} byte${hi > o ? "s" : ""}`], ["Binary", b[o].toString(2).padStart(8, "0")], ["Number, 1 byte", b[o]], ["2 bytes, little-endian", n > 1 ? dv.getUint16(o, true) : "-"], ["4 bytes, little-endian", n > 3 ? dv.getUint32(o, true).toLocaleString("en") : "-"], ["4 bytes, big-endian", n > 3 ? dv.getUint32(o).toLocaleString("en") : "-"], ["As text", String.fromCharCode(...b.slice(o, Math.min(hi + 1, o + 64))).replace(/[^\x20-\x7e]/g, "·")]] : [];
      const mk = path && flagged.has(path);
      clear(insp).append(h("h3", {}, "Data inspector"), h("dl", {}, rowsI.map(([k, v]) => [h("dt", {}, k), h("dd", {}, String(v))])), path ? h("button.btn.sm", { type: "button", class: mk ? "" : "warnb", onClick: () => {
        mk ? flagged.delete(path) : flagged.add(path);
        play(mk ? "tick" : "snap");
        S3?.set("hex.flagged", [...flagged].map(basename).sort().join(","));
        files();
        draw();
      } }, mk ? "Remove the mark" : "Mark as suspicious") : "");
      clear(bar).append(path ? `${showPath(m, path)}    ${b.length.toLocaleString("en")} bytes` : "Choose a file on the left");
    };
    pane.addEventListener("scroll", () => draw(), { passive: true });
    let down = false;
    pane.addEventListener("pointerdown", (e) => {
      const o = e.target.dataset.o;
      if (o === void 0) return;
      down = true;
      if (e.shiftKey) sel(a, +o);
      else sel(+o, +o);
      pane.focus();
      e.preventDefault();
    });
    pane.addEventListener("pointermove", (e) => {
      if (!down) return;
      const t = document.elementFromPoint(e.clientX, e.clientY);
      if (t?.dataset?.o !== void 0 && +t.dataset.o !== z) sel(a, +t.dataset.o);
    });
    const up = () => {
      down = false;
    };
    addEventListener("pointerup", up);
    pane.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -16, ArrowDown: 16, PageDown: 256, PageUp: -256 }[e.key];
      if (d) {
        e.preventDefault();
        const t = Math.max(0, Math.min(b.length - 1, z + d));
        e.shiftKey ? sel(a, t) : sel(t, t);
        reveal(t);
      }
      if (e.key === "Home") {
        e.preventDefault();
        sel(0, 0);
        reveal(0);
      }
    });
    const ro = new ResizeObserver(() => path && draw());
    ro.observe(pane);
    files();
    if (ctx.args?.path) load2(ctx.args.path);
    else inspect(0, 0);
    const off = m.vfs.on(files);
    return { open: (x) => load2(x.path), close: () => {
      off();
      ro.disconnect();
      removeEventListener("pointerup", up);
    } };
  }
};

// src/apps/cpu.js
var PROGS = {
  "sum.asm": `; Adds 5 + 4 + 3 + 2 + 1
        MOV A, 0      ; A holds the total
        MOV B, 5      ; B counts down
loop:   ADD A, B
        SUB B, 1
        JNZ loop      ; not zero yet? go again
        OUT A
        HLT
`,
  "checkout.asm": `; Should show 42: the price (40) plus delivery (2)
; Something is wrong with it.
        LOAD A, [price]
        LOAD B, [post]
        SUB A, B
        OUT A
        HLT
price:  DB 40
post:   DB 2
`,
  "wallet.asm": `; A wallet kept in one byte.
; It holds 200 coins and receives 50 more.
        MOV A, 200
        ADD A, 50
        OUT A
        HLT
`,
  "my-own.asm": `; Write your own. Instructions are listed under the editor.
        MOV A, 1
        OUT A
        HLT
`
};
var REG = ["A", "B", "C", "D"];
function assemble(src) {
  const L2 = src.split("\n").map((t, n) => ({ n, t: t.replace(/;.*/, "").trim() })).filter((x) => x.t);
  const lab = {};
  let pc = 0;
  const its = [];
  const err = (n, m) => {
    const e = new Error(m);
    e.line = n;
    throw e;
  };
  for (const x of L2) {
    let t = x.t;
    const m = /^(\w+):\s*(.*)$/.exec(t);
    if (m) {
      if (lab[m[1].toLowerCase()] !== void 0) err(x.n, `The label "${m[1]}" is used twice`);
      lab[m[1].toLowerCase()] = pc;
      t = m[2];
    }
    if (!t) continue;
    const [op, ...r] = t.split(/\s+/);
    const a = r.join(" ").split(",").map((y) => y.trim()).filter(Boolean);
    its.push({ n: x.n, op: op.toUpperCase(), a, at: pc });
    pc += op.toUpperCase() === "DB" ? a.length : 2;
  }
  if (pc > 64) err(0, "The program is too long. This computer has 64 bytes of memory");
  const mem = new Uint8Array(64), map = {};
  const num = (n, v, max = 255) => {
    let k;
    if (/^0x[0-9a-f]+$/i.test(v)) k = parseInt(v, 16);
    else if (/^\d+$/.test(v)) k = +v;
    else if (/^'.'$/.test(v)) k = v.charCodeAt(1);
    else if (lab[v?.toLowerCase()] !== void 0) k = lab[v.toLowerCase()];
    else err(n, `"${v}" is not a number or a label`);
    if (k > max) err(n, `${v} does not fit. One byte holds 0 to 255`);
    return k;
  };
  const reg = (n, v) => {
    const i = REG.indexOf((v ?? "").toUpperCase());
    if (i < 0) err(n, `"${v ?? ""}" is not a register. Use A, B, C or D`);
    return i;
  };
  const isR = (v) => REG.includes((v ?? "").toUpperCase());
  const ad = (n, v) => {
    const m = /^\[(\w+)\]$/.exec(v ?? "");
    if (!m) err(n, "Memory addresses go in square brackets, like [price]");
    return num(n, m[1], 63);
  };
  for (const { n, op, a, at } of its) {
    let o = 0, r = 0, x = 0;
    const need2 = (k) => {
      if (a.length !== k) err(n, `${op} needs ${k} value${k === 1 ? "" : "s"}, separated by a comma`);
    };
    switch (op) {
      case "DB":
        a.forEach((v, i) => {
          mem[at + i] = num(n, v);
        });
        continue;
      case "HLT":
        need2(0);
        break;
      case "MOV":
        need2(2);
        r = reg(n, a[0]);
        isR(a[1]) ? (o = 2, x = reg(n, a[1])) : (o = 1, x = num(n, a[1]));
        break;
      case "ADD":
        need2(2);
        r = reg(n, a[0]);
        isR(a[1]) ? (o = 4, x = reg(n, a[1])) : (o = 3, x = num(n, a[1]));
        break;
      case "SUB":
        need2(2);
        r = reg(n, a[0]);
        isR(a[1]) ? (o = 6, x = reg(n, a[1])) : (o = 5, x = num(n, a[1]));
        break;
      case "CMP":
        need2(2);
        r = reg(n, a[0]);
        isR(a[1]) ? (o = 15, x = reg(n, a[1])) : (o = 7, x = num(n, a[1]));
        break;
      case "JMP":
      case "JZ":
      case "JNZ":
      case "JC":
        need2(1);
        o = { JMP: 8, JZ: 9, JNZ: 10, JC: 14 }[op];
        x = num(n, a[0], 63);
        break;
      case "LOAD":
        need2(2);
        o = 11;
        r = reg(n, a[0]);
        x = ad(n, a[1]);
        break;
      case "STORE":
        need2(2);
        o = 12;
        x = ad(n, a[0]);
        r = reg(n, a[1]);
        break;
      case "OUT":
        need2(1);
        o = 13;
        r = reg(n, a[0]);
        break;
      default:
        err(n, `"${op}" is not an instruction this CPU knows`);
    }
    mem[at] = o << 4 | r;
    mem[at + 1] = x;
    map[at] = n;
  }
  return { mem, map, size: pc };
}
var dis = (b, x) => {
  const o = b >> 4, r = REG[b & 3];
  return { 0: "HLT", 1: `MOV ${r}, ${x}`, 2: `MOV ${r}, ${REG[x & 3]}`, 3: `ADD ${r}, ${x}`, 4: `ADD ${r}, ${REG[x & 3]}`, 5: `SUB ${r}, ${x}`, 6: `SUB ${r}, ${REG[x & 3]}`, 7: `CMP ${r}, ${x}`, 8: `JMP ${x}`, 9: `JZ ${x}`, 10: `JNZ ${x}`, 11: `LOAD ${r}, [${x}]`, 12: `STORE [${x}], ${r}`, 13: `OUT ${r}`, 14: `JC ${x}`, 15: `CMP ${r}, ${REG[x & 3]}` }[o];
};
var cpu_default = {
  title: "CPU Lab",
  w: 1e3,
  h: 600,
  min: [520, 380],
  desc: "processor assembly registers",
  create(el, ctx) {
    const S3 = ctx.state;
    const src = { ...PROGS };
    let cur = "sum.asm", M = null, phase = 0, timer2 = 0, speed = 4, hand = 0, busy = false;
    const ta = h("textarea.cp-ta", { spellcheck: false, ariaLabel: "Program", wrap: "off" }), gut = h("div.cp-gut"), tabs = h("div.cp-tabs", { role: "tablist" }), msg = h("div.cp-msg", { role: "status" }), out = h("div.cp-out"), ram2 = h("div.cp-ram"), regs = h("div.cp-regs"), ph = h("div.cp-ph");
    ta.dataset.focus = "";
    const dia = s("svg", { viewBox: "0 0 420 250", class: "cp-dia", role: "img", "aria-label": "CPU diagram" });
    const box = (x, y, w2, hh, t) => {
      const v = s("text", { x: x + w2 / 2, y: y + hh - 9, "text-anchor": "middle", class: "v" });
      const g = s("g", { class: "bx" }, s("rect", { x, y, width: w2, height: hh, rx: 7 }), s("text", { x: x + w2 / 2, y: y + 14, "text-anchor": "middle", class: "l" }, t), v);
      g.val = v;
      return g;
    };
    const paths = { fetchA: "M110 46H372V92", fetchD: "M372 128V152H232V122", dec: "M178 98H120V170", exR: "M232 122V206", exA: "M290 206H316", mem: "M232 206V228H372V128" };
    const bus = {};
    for (const [k, d] of Object.entries(paths)) {
      bus[k] = s("path", { d, class: "bus" });
      dia.append(bus[k]);
    }
    const B = { pc: box(2, 24, 108, 44, "Program counter"), ir: box(178, 76, 108, 46, "Instruction"), cu: box(66, 170, 108, 46, "Control unit"), rg: box(190, 184, 100, 44, "Registers"), alu: box(316, 184, 88, 44, "ALU"), ram: box(330, 92, 84, 36, "Memory") };
    dia.append(...Object.values(B));
    const dot = s("circle", { r: 5, class: "dot", opacity: 0 });
    dia.append(dot);
    const pulse = (keys, boxes) => {
      for (const b of Object.values(B)) b.classList.remove("hot");
      for (const b of Object.values(bus)) b.classList.remove("hot");
      boxes.forEach((b) => B[b].classList.add("hot"));
      keys.forEach((k) => bus[k].classList.add("hot"));
      if (calm() || speed > 8 || !keys.length) return;
      const p = bus[keys[0]], L2 = p.getTotalLength(), t0 = performance.now(), D = 260;
      const f = (t) => {
        const q = Math.min(1, (t - t0) / D), z = p.getPointAtLength(L2 * q);
        dot.setAttribute("cx", z.x);
        dot.setAttribute("cy", z.y);
        dot.setAttribute("opacity", q < 1 ? 1 : 0);
        if (q < 1) requestAnimationFrame(f);
        else if (keys[1]) pulse(keys.slice(1), boxes);
      };
      requestAnimationFrame(f);
    };
    const reset = () => {
      stop();
      phase = 0;
      hand = 0;
      try {
        const a = assemble(ta.value);
        M = { ...a, r: [0, 0, 0, 0], pc: 0, ir: null, z: false, c: false, halt: false, out: [], n: 0, hit: null };
        src[cur] = ta.value;
        say("Ready. Press Step to do one part of the cycle, or Run.");
      } catch (e) {
        M = null;
        say(`Line ${e.line + 1}: ${e.message}.`, true);
        gut.children[e.line]?.classList.add("err");
      }
      draw();
      return !!M;
    };
    const say = (t, bad) => {
      clear(msg).append(t);
      msg.classList.toggle("bad", !!bad);
    };
    const step = (manual) => {
      if (!M && !reset()) return false;
      if (M.halt) {
        say("The CPU has halted. Press Reset to start again.");
        return false;
      }
      M.hit = null;
      if (phase === 0) {
        if (M.pc > 62) {
          M.halt = true;
          say("The program ran off the end of memory. Is there an HLT?", true);
          play("bad");
          return false;
        }
        M.ir = [M.mem[M.pc], M.mem[M.pc + 1]];
        M.last = M.pc;
        say(`Fetch. Read the two bytes at address ${M.pc}: ${M.ir.map((x) => x.toString(16).toUpperCase().padStart(2, "0")).join(" ")}. The program counter moves on to ${M.pc + 2}.`);
        M.hitR = [M.pc, M.pc + 1];
        M.pc += 2;
        pulse(["fetchA", "fetchD"], ["pc", "ram", "ir"]);
      } else if (phase === 1) {
        M.hitR = [];
        say(`Decode. The control unit reads ${M.ir[0].toString(16).toUpperCase().padStart(2, "0")} ${M.ir[1].toString(16).toUpperCase().padStart(2, "0")} as: ${dis(...M.ir)}.`);
        pulse(["dec"], ["ir", "cu"]);
      } else exec();
      if (manual) {
        hand++;
        if (hand >= 3 && phase === 2) S3?.set("cpu.stepped");
      }
      phase = (phase + 1) % 3;
      draw();
      return !M.halt;
    };
    const exec = () => {
      const [b, x] = M.ir, o = b >> 4, r = b & 3;
      const alu = (v, keep = true) => {
        M.c = v > 255 || v < 0;
        const w2 = v & 255;
        M.z = w2 === 0;
        if (keep) {
          M.r[r] = w2;
          M.hit = r;
        }
        if (M.c) {
          S3?.set("cpu.carry");
          if (cur === "wallet.asm" && o < 5) S3?.set("cpu.wrapped");
        }
        return w2;
      };
      const J2 = (go2) => {
        if (go2) M.pc = x;
        say(go2 ? `Execute. The condition holds, so the program counter jumps to ${x}.` : "Execute. The condition does not hold, so carry on with the next instruction.");
        pulse([], ["cu", "pc"]);
      };
      M.n++;
      if (M.n === 300) S3?.set("cpu.forever");
      const old = M.r[r];
      switch (o) {
        case 0:
          M.halt = true;
          say(`Execute. Halt. The program ran ${M.n} instructions.`);
          play("tick");
          S3?.set("cpu.halted", cur);
          if (timer2) stop();
          break;
        case 1:
          M.r[r] = x;
          M.hit = r;
          say(`Execute. Put ${x} in register ${REG[r]}.`);
          pulse(["exR"], ["ir", "rg"]);
          break;
        case 2:
          M.r[r] = M.r[x & 3];
          M.hit = r;
          say(`Execute. Copy ${REG[x & 3]} into ${REG[r]}.`);
          pulse(["exR"], ["rg"]);
          break;
        case 3:
        case 4: {
          const y = o === 3 ? x : M.r[x & 3];
          const w2 = alu(old + y);
          say(`Execute. The ALU adds ${old} + ${y} = ${old + y}.${M.c ? ` That needs nine bits. Only eight fit, so ${REG[r]} becomes ${w2} and the carry flag turns on.` : ""}`, M.c);
          pulse(["exA"], ["rg", "alu"]);
          break;
        }
        case 5:
        case 6: {
          const y = o === 5 ? x : M.r[x & 3];
          const w2 = alu(old - y);
          say(`Execute. The ALU subtracts ${old} - ${y} = ${old - y}.${M.c ? ` Below zero does not fit in a byte, so it wraps round to ${w2}.` : ""}${M.z ? " The result is zero, so the zero flag turns on." : ""}`, M.c);
          pulse(["exA"], ["rg", "alu"]);
          break;
        }
        case 7:
        case 15: {
          const y = o === 7 ? x : M.r[x & 3];
          alu(old - y, false);
          say(`Execute. Compare ${old} with ${y}. ${M.z ? "They are equal: zero flag on." : "They differ: zero flag off."}`);
          pulse(["exA"], ["rg", "alu"]);
          break;
        }
        case 8:
          J2(true);
          break;
        case 9:
          J2(M.z);
          break;
        case 10:
          J2(!M.z);
          break;
        case 14:
          J2(M.c);
          break;
        case 11:
          M.r[r] = M.mem[x];
          M.hit = r;
          M.hitR = [x];
          say(`Execute. Load the byte at address ${x} (${M.mem[x]}) into ${REG[r]}.`);
          pulse(["mem"], ["ram", "rg"]);
          break;
        case 12:
          M.mem[x] = M.r[r];
          M.hitR = [x];
          say(`Execute. Store ${REG[r]} (${M.r[r]}) at address ${x}.`);
          pulse(["mem"], ["rg", "ram"]);
          break;
        case 13:
          M.out.push(M.r[r]);
          play("tick");
          say(`Execute. Send ${M.r[r]} to the display.`);
          pulse([], ["rg"]);
          S3?.set("cpu.out:" + cur, M.r[r]);
          if (cur === "checkout.asm" && M.r[r] === 42 && /LOAD\s+A\s*,\s*\[price\]/i.test(ta.value) && /price:\s*DB\s+40/i.test(ta.value)) S3?.set("cpu.fixed");
          break;
        default:
      }
      if (M.n > 4e3 && timer2) {
        stop();
        say("Stopped after 4,000 instructions. This looks like an endless loop.", true);
      }
    };
    const run = () => {
      if (timer2) return stop();
      if (!M || M.halt) {
        if (!reset()) return;
      }
      clear(rb).append(line("pause", 16), " Pause");
      const tick = () => {
        let k = speed > 30 ? 6 : 1;
        while (k--) if (!step(false)) {
          stop();
          return;
        }
        timer2 = setTimeout(tick, 1e3 / Math.min(speed, 60));
      };
      timer2 = setTimeout(tick, 0);
    };
    const stop = () => {
      clearTimeout(timer2);
      timer2 = 0;
      clear(rb).append(line("play", 16), " Run");
    };
    const rb = h("button.btn.sm.pri", { type: "button", onClick: run });
    const draw = () => {
      const n = ta.value.split("\n").length;
      if (gut.childElementCount !== n) clear(gut).append(...Array.from({ length: n }, (_, i) => h("i", {}, i + 1)));
      if (M) [...gut.children].forEach((x, i) => {
        x.className = M.map[phase === 0 ? M.pc : M.last] === i && !M.halt ? "now" : "";
      });
      clear(ph).append(...["Fetch", "Decode", "Execute"].map((t, i) => h("span", { class: M && !M.halt && phase === i ? "next" : "" }, t)));
      const f = M ?? { r: [0, 0, 0, 0], pc: 0, z: false, c: false, out: [], mem: new Uint8Array(64) };
      B.pc.val.textContent = f.pc;
      B.ir.val.textContent = M?.ir ? dis(...M.ir) : "-";
      B.cu.val.textContent = M?.halt ? "halted" : ["fetch", "decode", "execute"][phase];
      B.rg.val.textContent = "A B C D";
      B.alu.val.textContent = "+ - =";
      B.ram.val.textContent = "";
      clear(regs).append(...REG.map((x, i) => h("span.cp-reg", { class: M?.hit === i ? "hot" : "" }, h("small", {}, x), h("b", {}, f.r[i]), h("code", {}, f.r[i].toString(2).padStart(8, "0")))), h("span.cp-fl", { class: f.z ? "on" : "" }, "Zero"), h("span.cp-fl", { class: f.c ? "on bad" : "" }, "Carry"));
      clear(out).append(h("small", {}, "Display"), h("b", {}, f.out.length ? f.out.slice(-6).join("  ") : "-"));
      clear(ram2).append(...[...f.mem].map((v, i) => h("i", { title: `Address ${i}: ${v}`, class: `${M && i < M.size ? "used" : ""} ${M && i === M.pc && !M.halt ? "pc" : ""} ${M?.hitR?.includes(i) ? "hot" : ""}` }, v.toString(16).toUpperCase().padStart(2, "0"))));
    };
    const pick2 = (n) => {
      src[cur] = ta.value || src[cur];
      cur = n;
      ta.value = src[n];
      clear(tabs).append(...Object.keys(src).map((k) => h("button", { type: "button", role: "tab", ariaSelected: String(k === cur), class: k === cur ? "on" : "", onClick: () => pick2(k) }, k)));
      M = null;
      reset();
    };
    ta.addEventListener("input", () => {
      stop();
      M = null;
      phase = 0;
      clear(out);
      draw();
      say("Changed. Press Step or Run to load it.");
    });
    ta.addEventListener("scroll", () => {
      gut.style.transform = `translateY(${-ta.scrollTop}px)`;
    });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        ta.setRangeText("        ", ta.selectionStart, ta.selectionEnd, "end");
      }
    });
    const ref = h("details.cp-ref", {}, h("summary", {}, "Instructions"), h("table", {}, [["MOV A, 5", "Put a number, or another register, in A"], ["ADD A, B", "Add to A. SUB subtracts"], ["CMP A, 5", "Compare. Sets the zero flag if equal"], ["JMP loop", "Jump. JZ if zero, JNZ if not zero, JC if carry"], ["LOAD A, [x]", "Read memory into A"], ["STORE [x], A", "Write A to memory"], ["OUT A", "Show A on the display"], ["x: DB 40", "Keep the byte 40 at the label x"], ["HLT", "Stop"]].map(([a, b]) => h("tr", {}, h("td", {}, h("code", {}, a)), h("td", {}, b)))));
    el.append(h("div.cp", {}, h("div.cp-l", {}, tabs, h("div.cp-ed", {}, h("div.cp-gw", {}, gut), ta), ref), h("div.cp-r", {}, h("div.cp-ctl", {}, h("button.btn.sm", { type: "button", onClick: () => {
      stop();
      step(true);
      play("tick");
    } }, line("step", 16), " Step"), rb, h("button.btn.sm", { type: "button", onClick: reset }, line("reset", 16), " Reset"), h("label.cp-sp", {}, "Speed", h("input", { type: "range", min: 1, max: 60, value: 4, ariaLabel: "Speed", onInput: (e) => {
      speed = +e.target.value;
    } }))), ph, dia, msg, h("div.cp-row", {}, regs, out), h("div.cp-rh", {}, "Memory, 64 bytes"), ram2)));
    ta.value = src[cur];
    pick2(cur);
    stop();
    return { close: stop };
  }
};

// src/apps/cache.js
var T2 = [["CPU register", "0.3 ns", "1 second", "inside the core"], ["L1 cache", "1 ns", "3 seconds", "64 KB per core"], ["L2 cache", "4 ns", "13 seconds", "1 MB per core"], ["L3 cache", "15 ns", "50 seconds", "32 MB, shared by the cores"], ["RAM", "80 ns", "over 4 minutes", "16 GB or more"], ["NVMe SSD", "80 µs", "3 days", "1 TB"], ["Hard disk", "8 ms", "10 months", "4 TB"], ["Server on another continent", "150 ms", "16 years", "the internet"]];
var START = [4, 1, 6, 0, 7, 3, 5, 2];
var cache_default = {
  title: "Speed Ladder",
  w: 860,
  h: 580,
  min: [420, 360],
  desc: "cache memory speed latency",
  create(el, ctx) {
    const S3 = ctx.state;
    let ord = [...START], solved2 = false, timer2 = 0;
    const L2 = h("ol.sl-l"), note = h("p.sl-n", { role: "status" }, "Drag the rows so the fastest is at the top. Then check your order.");
    const pane = h("div.sl-p");
    const dl = () => {
      clear(L2).append(...ord.map((id, i) => {
        const [n, t, w2, sz] = T2[id];
        const mv = (d) => {
          const j = i + d;
          if (j < 0 || j > 7) return;
          [ord[i], ord[j]] = [ord[j], ord[i]];
          play("tick");
          dl();
          L2.children[j].focus();
        };
        const li = h("li", { tabIndex: 0, class: solved2 ? "ok" : "", ariaLabel: `${n}, position ${i + 1}. Use the arrow keys to move it.`, onKeydown: (e) => {
          if (solved2) return;
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            mv(e.key === "ArrowUp" ? -1 : 1);
          }
        }, onPointerdown: (e) => {
          if (solved2) return;
          const H2 = li.offsetHeight + 6;
          let to = i;
          drag(e, { start: () => li.classList.add("dragging"), move: (_, dy) => {
            li.style.transform = `translateY(${dy}px)`;
            to = Math.max(0, Math.min(7, Math.round(i + dy / H2)));
            [...L2.children].forEach((x, k) => {
              if (x === li) return;
              x.style.transform = k > i && k <= to ? `translateY(${-H2}px)` : k < i && k >= to ? `translateY(${H2}px)` : "";
            });
          }, end: (_, m) => {
            if (m) {
              ord.splice(to, 0, ord.splice(i, 1)[0]);
              play("snap");
            }
            dl();
          } });
        } }, line("grid", 14), h("b", {}, n), h("span.dim", {}, sz), solved2 && h("span.sl-t", {}, t), solved2 && h("span.sl-w", {}, w2));
        return li;
      }));
    };
    const check = () => {
      const bad = ord.findIndex((x, i) => x !== i);
      if (bad < 0) {
        solved2 = true;
        play("good");
        note.textContent = "Right. The last column stretches time: if one CPU step took one second, this is how long the CPU would wait.";
        S3?.set("cache.sorted");
        dl();
        cb.hidden = true;
      } else {
        play("bad");
        if (ord.every((x, i) => x === 7 - i)) S3?.set("cache.reversed");
        const good = ord.filter((x, i) => x === i).length;
        note.textContent = `${good} of 8 are in the right place. Rule of thumb: the closer to the CPU and the smaller, the faster.`;
        anim(L2, [{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "0" }], { duration: 200 });
      }
    };
    const cb = h("button.btn.pri", { type: "button", onClick: check }, "Check the order");
    const N3 = 16, CL = 4, LINES = 8;
    const grid = h("div.cs-g"), lines2 = h("div.cs-c"), stat = h("div.cs-s"), log = h("p.sl-n", { role: "status" }, "Pick a way to walk through the data and run it.");
    const cells = Array.from({ length: N3 * N3 }, () => h("i"));
    grid.append(...cells);
    let mode = "row";
    const W3 = { row: ["Row by row", () => Array.from({ length: 256 }, (_, i) => i)], col: ["Column by column", () => Array.from({ length: 256 }, (_, i) => i % 16 * 16 + (i >> 4))], rnd: ["At random", () => {
      let a = 7;
      return Array.from({ length: 256 }, () => {
        a = a * 1103515245 + 12345 & 2147483647;
        return (a >> 8) % 256;
      });
    }], small: ["A small area, 8 times over", () => Array.from({ length: 256 }, (_, i) => i % 32)] };
    const run = () => {
      clearTimeout(timer2);
      const seq = W3[mode][1]();
      for (const c of cells) c.className = "";
      const cache = [];
      let hit = 0, i = 0;
      const paint = () => {
        clear(lines2).append(...Array.from({ length: LINES }, (_, k) => {
          const t = cache[k];
          return h("span", { class: t == null ? "" : "full" }, t == null ? "empty" : `cells ${t * CL} to ${t * CL + 3}`);
        }));
        const ns = hit * 1 + (i - hit) * 80;
        clear(stat).append(h("span", {}, h("small", {}, "Hits"), h("b.okc", {}, hit)), h("span", {}, h("small", {}, "Misses"), h("b.badc", {}, i - hit)), h("span", {}, h("small", {}, "Hit rate"), h("b", {}, i ? Math.round(hit / i * 100) + "%" : "-")), h("span", {}, h("small", {}, "Time spent waiting"), h("b", {}, ns.toLocaleString("en") + " ns")));
      };
      const go2 = () => {
        for (let k = 0; k < (calm() ? 64 : 3) && i < 256; k++, i++) {
          const t = Math.floor(seq[i] / CL), at = cache.indexOf(t);
          const ok2 = at >= 0;
          if (ok2) {
            hit++;
            cache.splice(at, 1);
          }
          cache.unshift(t);
          if (cache.length > LINES) cache.pop();
          const c = cells[seq[i]];
          c.className = "";
          c.offsetWidth;
          c.className = ok2 ? "hit" : "miss";
        }
        paint();
        if (i < 256) timer2 = setTimeout(go2, 22);
        else {
          const r = Math.round(hit / 256 * 100);
          S3?.set("cache." + mode, r);
          play(r > 70 ? "good" : "tick");
          log.textContent = { row: "Neighbours are fetched together in lines of four, so after each miss the next three reads are hits.", col: "Each step lands in a different line. By the time you come back, the line has been thrown out. Same data, same amount of work, about four times slower.", rnd: "Random jumps give the cache nothing to predict, so almost every read goes all the way to RAM.", small: "All of it fits in the cache. After the first pass, everything is already there." }[mode];
        }
      };
      go2();
    };
    const seg = h("div.seg.wrap", {}, Object.entries(W3).map(([k, [t]]) => h("button", { type: "button", class: k === mode ? "on" : "", onClick: (e) => {
      mode = k;
      for (const b of e.currentTarget.parentNode.children) b.classList.toggle("on", b === e.currentTarget);
      run();
    } }, t)));
    const V = { ladder: h("div.sl", {}, h("h2", {}, "How far away is the data?"), note, L2, cb), cache: h("div.cs", {}, h("h2", {}, "Watch a cache work"), h("p.dim", {}, "The program reads 256 numbers from RAM. The cache holds only 8 lines of 4. Green was already in the cache. Orange had to come from RAM."), seg, h("div.cs-m", {}, grid, h("div", {}, h("small.dim", {}, "In the cache, newest first"), lines2)), stat, log) };
    const tb = h("div.apptabs", { role: "tablist" }, [["ladder", "Speed ladder"], ["cache", "Cache simulator"]].map(([k, t], i) => h("button", { type: "button", role: "tab", class: i ? "" : "on", onClick: (e) => {
      for (const b of tb.children) b.classList.toggle("on", b === e.currentTarget);
      clear(pane).append(V[k]);
    } }, t)));
    el.append(tb, pane);
    pane.append(V.ladder);
    dl();
    clear(stat);
    return { close: () => clearTimeout(timer2) };
  }
};

// src/apps/memory.js
var hx2 = (n, w2 = 2) => n.toString(16).toUpperCase().padStart(w2, "0");
var memory_default = {
  title: "Memory Inspector",
  w: 900,
  h: 580,
  min: [440, 340],
  desc: "ram stack pages overflow address",
  create(el, ctx) {
    const S3 = ctx.state;
    const pane = h("div.mi-p");
    const base = 2147357184;
    const raw = [77, 105, 114, 97, 0, 0, 0, 0, 57, 5, 0, 0, 1, 0, 0, 0, 52, 18, 64, 0, 0, 0, 0, 0, 255, 255, 255, 255, 42, 0, 0, 0];
    const vars = [["name", 0, 8, "text"], ["score", 8, 4, "int"], ["level", 12, 1, "byte"], ["next", 16, 8, "pointer"], ["balance", 24, 4, "signed"], ["answer", 28, 4, "int"]];
    let v = 0;
    const g1 = h("div.mi-g"), info = h("div.mi-i");
    const d1 = () => {
      const [n, o, l, t] = vars[v];
      clear(g1).append(...[0, 8, 16, 24].map((r) => h("div.mi-r", {}, h("code.a", {}, "0x" + hx2(base + r, 8)), raw.slice(r, r + 8).map((b, i) => {
        const at = r + i, own = vars.findIndex((x) => at >= x[1] && at < x[1] + x[2]);
        return h("button", { type: "button", class: own === v ? "on" : own < 0 ? "free" : "", title: own < 0 ? "unused" : vars[own][0], onClick: () => {
          if (own >= 0) {
            v = own;
            d1();
          }
        } }, hx2(b));
      }), h("code.t", {}, raw.slice(r, r + 8).map((b) => b > 31 && b < 127 ? String.fromCharCode(b) : "·").join("")))));
      const B = raw.slice(o, o + l);
      const val = { text: '"' + String.fromCharCode(...B.filter(Boolean)) + '"', int: "?", byte: B[0], pointer: "0x" + hx2(B.reduceRight((a, b) => a * 256 + b, 0), 8), signed: "-1" }[t];
      clear(info).append(h("h3", {}, n), h("p", {}, h("code", {}, B.map((x) => hx2(x)).join(" "))), h("p.dim", {}, { text: "Text is one byte per letter. A zero byte marks the end.", int: "A whole number in 4 bytes. This CPU stores the smallest byte first. That is called little-endian, so read the bytes from right to left.", byte: "One byte is enough for a small number.", pointer: "A pointer is a number that says where something else is in memory.", signed: "All ones. For a signed number that means -1." }[t]), h("p", {}, "Value: ", h("b", {}, val === "?" ? n === "score" ? "work it out" : 42 : val)));
      S3?.set("mem.var", n);
    };
    const V1 = h("div", {}, h("h2", {}, "Thirty-two bytes of a running game"), h("p.dim", {}, "Click a byte to see which variable it belongs to."), h("div.mi-2", {}, g1, info));
    const VA = 4209168;
    const pt = [[1024, 179, "r-x", "program code"], [1025, 180, "r-x", "program code"], [1026, 287, "r--", "constants"], [1027, 498, "rw-", "global data"], [1028, null, "rw-", "swapped out to disk"], [2047, 92, "rw-", "stack"]];
    let pick2 = null;
    const tb = h("table.mi-t"), res2 = h("div.mi-res", { role: "status" });
    const inp = h("input", { placeholder: "0x........", spellcheck: false, ariaLabel: "Physical address", onKeydown: (e) => {
      if (e.key === "Enter") chk();
    } });
    const chk = () => {
      const n = parseInt(inp.value.replace(/^0x/i, ""), 16);
      if (n === 2042384) {
        play("good");
        clear(res2).append("Right. The frame number changes, the offset stays the same.");
        S3?.set("mem.translated");
      } else {
        play("bad");
        clear(res2).append(Number.isNaN(n) ? "Type a hex address, like 0x00123ABC." : "Not quite. Swap the page number 403 for its frame number, and keep the last three digits.");
      }
    };
    const d2 = () => {
      clear(tb).append(h("tr", {}, ["Page", "Frame in RAM", "Rights", "Holds"].map((t) => h("th", {}, t))), ...pt.map(([p, f, r, w2], i) => h("tr", { tabIndex: 0, class: pick2 === i ? "on" : "", onClick: () => sel(i), onKeydown: (e) => e.key === "Enter" && sel(i) }, h("td", {}, h("code", {}, hx2(p, 5))), h("td", {}, h("code", {}, f == null ? "not in RAM" : hx2(f, 5))), h("td", {}, h("code", {}, r)), h("td", {}, w2))));
    };
    const sel = (i) => {
      pick2 = i;
      d2();
      const [p, f] = pt[i];
      clear(res2).append(p === 1027 ? "That is the row. Page 00403 lives in frame 001F2." : f == null ? "This page is on disk. Touching it causes a page fault: the kernel pauses the program, loads the page, then lets it carry on." : `Page ${hx2(p, 5)} is a different page. Look for the page number of the address above.`);
      if (p === 1027) S3?.set("mem.row");
      if (f == null) S3?.set("mem.fault");
    };
    const V2 = h("div", {}, h("h2", {}, "Where is it really?"), h("p.dim", {}, "Programs use virtual addresses. The CPU looks each page up in a table to find the real place in RAM. Pages are 4 KB, so the last three hex digits are the offset inside the page."), h("div.mi-va", {}, h("span", {}, h("small", {}, "Virtual address"), h("code", {}, "0x", h("b.p", {}, "00403"), h("b.o", {}, "A10"))), h("span", {}, h("small", {}, "Page"), h("code", {}, h("b.p", {}, "00403"))), h("span", {}, h("small", {}, "Offset"), h("code", {}, h("b.o", {}, "A10")))), tb, h("div.mi-ans", {}, h("label", {}, "Physical address ", inp), h("button.btn.sm.pri", { type: "button", onClick: chk }, "Check")), res2);
    let safe = false;
    const st2 = h("div.mi-st"), verdict = h("div.mi-v", { role: "status" }), code = h("pre.mi-c");
    const nm = h("input.mi-in", { placeholder: "Type a name", spellcheck: false, maxLength: 28, ariaLabel: "Name", onInput: () => d3() });
    nm.dataset.focus = "";
    const d3 = (login) => {
      const t = [...new TextEncoder().encode(nm.value)];
      const cut = safe ? t.slice(0, 15) : t;
      const m = new Uint8Array(32);
      m.set([104, 17, 64, 0], 20);
      m[24] = 0;
      [...cut, 0].slice(0, 32).forEach((b, i) => {
        m[i] = b;
      });
      if (cut.length < 20) m.set([104, 17, 64, 0], 20);
      const adm = m[16] | m[17] | m[18] | m[19];
      const ret = m[20] !== 104 || m[21] !== 17 || m[22] !== 64;
      const Z = [["name[16]", 0, 16, "room for 15 letters and an end mark"], ["is_admin", 16, 4, adm ? `now ${new DataView(m.buffer).getInt32(16, true).toLocaleString("en")}: anything but 0 means yes` : "0 means no"], ["return address", 20, 4, ret ? "overwritten: the program would crash" : "where to go back to"]];
      clear(st2).append(...Z.map(([n, o, l, d], k) => h("div.mi-z", { class: k === 1 && adm || k === 2 && ret ? "hit" : "" }, h("div.mi-zl", {}, h("b", {}, n), h("small", {}, d)), h("div.mi-zb", {}, [...m.slice(o, o + l)].map((b, i) => h("i", { class: o + i < cut.length ? k ? "over" : "in" : "" }, h("b", {}, b > 31 && b < 127 && o + i < cut.length ? String.fromCharCode(b) : "·"), hx2(b)))))));
      clear(code).append(...safe ? ["char name[16];\nint  is_admin = 0;\n\n", h("mark.g", {}, "fgets(name, sizeof name, stdin);"), "   // stops at 15\nif (is_admin) open_admin_panel();"] : ["char name[16];\nint  is_admin = 0;\n\n", h("mark", {}, "gets(name);"), "                        // never checks the length\nif (is_admin) open_admin_panel();"]);
      if (login) {
        S3?.set("mem.name", nm.value);
        clear(verdict);
        if (ret && !safe) {
          play("bad");
          verdict.className = "mi-v bad";
          verdict.append(h("b", {}, "Program crashed"), " The return address was overwritten, so the CPU jumped to nonsense. Attackers replace it with an address they choose.");
          S3?.set("mem.crash");
        } else if (adm) {
          play("rabbit");
          verdict.className = "mi-v bad";
          verdict.append(h("b", {}, "Welcome to the admin panel"), " You never typed a password. The letters after the sixteenth landed in is_admin.");
          S3?.set("mem.overflow");
        } else {
          play("tick");
          verdict.className = "mi-v";
          verdict.append(h("b", {}, `Hello, ${nm.value.slice(0, 15) || "stranger"}`), " You are signed in as a normal user.");
          if (safe && t.length > 16) S3?.set("mem.fixed");
        }
      }
    };
    const sw = h("button.sw", { type: "button", role: "switch", ariaChecked: "false", ariaLabel: "Use the safe version", onClick: () => {
      safe = !safe;
      sw.classList.toggle("on", safe);
      sw.setAttribute("aria-checked", safe);
      play("tick");
      clear(verdict);
      verdict.className = "mi-v";
      d3();
    } }, h("i"));
    const V3 = h("div", {}, h("h2", {}, "One missing length check"), h("div.mi-2", {}, h("div", {}, code, h("div.mi-ans", {}, nm, h("button.btn.sm.pri", { type: "button", onClick: () => d3(true) }, "Sign in")), h("label.mi-sw", {}, sw, " Use the safe version"), verdict), h("div", {}, h("small.dim", {}, "The stack, low addresses first"), st2)));
    nm.addEventListener("keydown", (e) => e.key === "Enter" && d3(true));
    const tabs = h("div.apptabs", { role: "tablist" }, [["Read memory", V1], ["Address translation", V2], ["Buffer overflow", V3]].map(([t, w2], i) => h("button", { type: "button", role: "tab", class: i ? "" : "on", onClick: (e) => {
      for (const b of tabs.children) b.classList.toggle("on", b === e.currentTarget);
      clear(pane).append(w2);
    } }, t)));
    el.append(tabs, pane);
    pane.append(V1);
    d1();
    d2();
    d3();
  }
};

// src/apps/sched.js
var J = [["backup", 0, 20, "#5e7387"], ["music", 1, 4, "#8a55d7"], ["mouse click", 2, 1, "#dc5a48"], ["browser", 3, 6, "#2f7fd6"], ["spell check", 5, 3, "#2e9e5b"]];
function schedule(alg, q) {
  const P2 = J.map(([n, a, b], i) => ({ i, n, a, b, left: b, first: null, end: 0 }));
  const G2 = [];
  let t = 0, Q = [], sw = 0, last2 = -1;
  const arr = /* @__PURE__ */ new Set();
  const add2 = (T4) => {
    for (const p of P2) if (!arr.has(p.i) && p.a <= T4) {
      arr.add(p.i);
      Q.push(p);
    }
  };
  add2(0);
  while (P2.some((p) => p.left)) {
    if (!Q.length) {
      t++;
      add2(t);
      continue;
    }
    if (alg === "sjf") Q.sort((x, y) => x.left - y.left || x.a - y.a);
    const p = Q.shift();
    const run = alg === "rr" ? Math.min(q, p.left) : p.left;
    if (last2 >= 0 && last2 !== p.i) sw++;
    last2 = p.i;
    p.first ??= t;
    G2.push({ i: p.i, s: t, e: t + run });
    for (let k = 1; k <= run; k++) add2(t + k);
    t += run;
    p.left -= run;
    if (p.left) Q.push(p);
    else p.end = t;
  }
  return { G: G2, total: t, sw, resp: P2.map((p) => p.first - p.a), wait: P2.map((p) => p.end - p.a - p.b) };
}
var sched_default = {
  title: "Scheduler Lab",
  w: 900,
  h: 580,
  min: [440, 340],
  desc: "threads cores scheduling race lock",
  create(el, ctx) {
    const S3 = ctx.state, pane = h("div.sc-p");
    let alg = "fcfs", q = 2, timer2 = 0;
    const gantt = h("div.sc-g"), tab = h("table.mi-t"), note = h("p.sl-n", { role: "status" }, "Choose a rule, then press Run.");
    const run = () => {
      clearTimeout(timer2);
      const R4 = schedule(alg, q);
      clear(gantt);
      const rows = J.map(([n, a, , c], i) => {
        const r = h("div.sc-r", {}, h("span.sc-n", {}, n), h("div.sc-t", {}, h("i.sc-a", { style: { left: a / R4.total * 100 + "%" }, title: `Arrives at ${a} ms` })));
        gantt.append(r);
        return r.lastChild;
      });
      gantt.append(h("div.sc-x", {}, h("span"), h("div", {}, [0, 0.25, 0.5, 0.75, 1].map((f) => h("small", { style: { left: f * 100 + "%" } }, Math.round(R4.total * f) + " ms")))));
      let k = 0;
      const go2 = () => {
        const g = R4.G[k++];
        if (!g) return done(R4);
        const b = h("b", { style: { left: g.s / R4.total * 100 + "%", width: (g.e - g.s) / R4.total * 100 + "%", background: J[g.i][3] }, title: `${g.s} to ${g.e} ms` });
        rows[g.i].append(b);
        if (!calm()) b.animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 40 + (g.e - g.s) * 18 });
        timer2 = setTimeout(go2, calm() ? 0 : 40 + (g.e - g.s) * 18);
      };
      go2();
    };
    const done = (R4) => {
      play("tick");
      clear(tab).append(h("tr", {}, ["Process", "Arrives", "Needs", "First runs after", "Total wait"].map((t) => h("th", {}, t))), ...J.map(([n, a, b], i) => h("tr", { class: i === 2 ? "on" : "" }, h("td", {}, n), h("td", {}, a + " ms"), h("td", {}, b + " ms"), h("td", {}, h("b", {}, R4.resp[i] + " ms")), h("td", {}, R4.wait[i] + " ms"))));
      note.textContent = `${R4.sw} context switches. ${{ fcfs: `The mouse click waited ${R4.resp[2]} ms behind the backup. On a real desktop that feels frozen.`, sjf: "Short jobs jump the queue. Great on average, but the CPU has to guess how long each job is, and long jobs can starve.", rr: `Everyone gets ${q} ms, then goes to the back of the queue. The mouse click started after ${R4.resp[2]} ms.` }[alg]}`;
      S3?.set("sched." + alg);
      if (alg === "rr") {
        S3?.set("sched.quantum", q);
        if (R4.resp[2] <= 4) S3?.set("sched.snappy");
        if (q === 1) S3?.set("sched.switches", R4.sw);
      }
    };
    const ql = h("label.sc-q", { hidden: true }, "Time slice ", h("input", { type: "range", min: 1, max: 10, value: 2, ariaLabel: "Time slice", onInput: (e) => {
      q = +e.target.value;
      ql.lastChild.textContent = q + " ms";
    }, onChange: run }), h("b", {}, "2 ms"));
    const seg = h("div.seg.wrap", {}, [["fcfs", "First come, first served"], ["sjf", "Shortest job first"], ["rr", "Round robin"]].map(([k, t], i) => h("button", { type: "button", class: i ? "" : "on", onClick: (e) => {
      alg = k;
      ql.hidden = k !== "rr";
      for (const b of seg.children) b.classList.toggle("on", b === e.currentTarget);
      run();
    } }, t)));
    const V1 = h("div", {}, h("h2", {}, "Five processes, one core"), h("p.dim", {}, "The scheduler is the part of the kernel that decides who runs next. The small mark shows when each process arrives."), h("div.sc-c", {}, seg, ql, h("button.btn.sm.pri", { type: "button", onClick: run }, "Run")), gantt, note, tab);
    const TH = [["video encode", 80], ["page layout", 50], ["network", 30], ["physics", 60], ["audio", 20], ["search index", 40], ["spell check", 40]];
    const at = TH.map(() => 0);
    const cores = h("div.co-g"), cn = h("p.sl-n", { role: "status" });
    let held = null;
    const dc = () => {
      clear(cores).append(...[0, 1, 2, 3].map((c) => {
        const L2 = TH.map((t, i) => [t, i]).filter(([, i]) => at[i] === c);
        const sum = L2.reduce((a, [t]) => a + t[1], 0);
        return h("div.co", { class: sum > 100 ? "hot" : "", "data-core": c, onClick: () => {
          if (held != null) {
            at[held] = c;
            held = null;
            play("snap");
            dc();
          }
        } }, h("div.co-h", {}, h("b", {}, `Core ${c}`), h("span", {}, sum + "%")), h("div.co-m", {}, h("i", { style: { width: Math.min(100, sum) + "%" } })), L2.map(([t, i]) => {
          const b = h("button.co-t", { type: "button", class: held === i ? "held" : "", onClick: (e) => {
            e.stopPropagation();
            held = held === i ? null : i;
            dc();
          }, onPointerdown: (e) => {
            let g = null, over = null;
            drag(e, { threshold: 5, start: () => {
              g = b.cloneNode(true);
              g.classList.add("co-ghost");
              g.style.width = b.offsetWidth + "px";
              document.body.append(g);
              b.classList.add("ghosted");
            }, move: (_, __, ev) => {
              g.style.transform = `translate(${ev.clientX - 40}px,${ev.clientY - 14}px)`;
              const sh = document.querySelector(".shield");
              sh.style.pointerEvents = "none";
              const n = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-core]");
              sh.style.pointerEvents = "";
              if (n !== over) {
                over?.classList.remove("drop");
                over = n;
                over?.classList.add("drop");
              }
            }, end: (_, m) => {
              g?.remove();
              if (m && over) {
                at[i] = +over.dataset.core;
                play("snap");
              }
              if (m) dc();
            } });
          } }, t[0], h("small", {}, t[1] + "%"));
          return b;
        }));
      }));
      const mx = Math.max(...[0, 1, 2, 3].map((c) => TH.reduce((a, t, i) => a + (at[i] === c ? t[1] : 0), 0)));
      cn.textContent = mx > 100 ? `The busiest core is asked for ${mx}%. A core cannot give more than 100%, so those threads run slowly.` : "Every thread fits. A program only gets faster on more cores if its work is split into threads.";
      if (mx <= 100) S3?.set("sched.balanced");
    };
    const V2 = h("div", {}, h("h2", {}, "Seven threads, four cores"), h("p.dim", {}, "Everything is stuck on core 0. Drag threads to other cores until none is above 100%."), cores, cn);
    let lock = false;
    const rs = h("div.ra-o", { role: "status" }), rt = h("table.mi-t");
    const race = () => {
      const N3 = 1e3;
      let bal = 0, lost = 0;
      const tr = [];
      const A2 = { n: N3, st: 0, v: 0, name: "Thread 1" }, B = { n: N3, st: 0, v: 0, name: "Thread 2" };
      let holder = null, sd = Date.now() & 65535;
      const rnd2 = () => (sd = (sd * 75 + 74) % 65537) / 65537;
      while (A2.n || B.n) {
        let T4 = rnd2() < 0.5 ? A2 : B;
        if (!T4.n) T4 = T4 === A2 ? B : A2;
        if (lock && holder && holder !== T4) T4 = holder;
        if (T4.st === 0) {
          if (lock) holder = T4;
          T4.v = bal;
          T4.st = 1;
          if (tr.length < 9) tr.push([T4.name, `reads ${bal}`, bal]);
        } else if (T4.st === 1) {
          T4.v++;
          T4.st = 2;
          if (tr.length < 9) tr.push([T4.name, `adds 1, has ${T4.v}`, bal]);
        } else {
          if (T4.v <= bal && T4.v !== bal + 1) lost++;
          bal = T4.v;
          T4.st = 0;
          T4.n--;
          holder = null;
          if (tr.length < 9) tr.push([T4.name, `writes ${T4.v}`, bal]);
        }
      }
      clear(rs).append(h("span", {}, h("small", {}, "Expected"), h("b", {}, "2,000")), h("span", {}, h("small", {}, "Got"), h("b", { class: bal === 2e3 ? "okc" : "badc" }, bal.toLocaleString("en"))), h("span", {}, h("small", {}, "Deposits lost"), h("b", {}, (2e3 - bal).toLocaleString("en"))));
      clear(rt).append(h("tr", {}, ["Who", "Does what", "Balance in memory"].map((t) => h("th", {}, t))), ...tr.map((r) => h("tr", { class: r[0] === "Thread 2" ? "alt" : "" }, r.map((x) => h("td", {}, x)))));
      if (bal < 2e3) {
        S3?.set("race.lost");
        play("bad");
      } else if (lock) {
        S3?.set("race.locked");
        play("good");
      }
    };
    const sw = h("button.sw", { type: "button", role: "switch", ariaChecked: "false", ariaLabel: "Use a lock", onClick: () => {
      lock = !lock;
      sw.classList.toggle("on", lock);
      sw.setAttribute("aria-checked", lock);
      play("tick");
    } }, h("i"));
    const V3 = h("div", {}, h("h2", {}, "Two threads, one bank balance"), h("p.dim", {}, "Each thread deposits 1 coin, 1,000 times. A deposit is three steps: read the balance, add 1, write it back. The scheduler can switch threads between any two steps."), h("div.sc-c", {}, h("button.btn.sm.pri", { type: "button", onClick: race }, "Run both threads"), h("label.mi-sw", {}, sw, " Use a lock")), rs, h("p.dim", {}, "The first nine steps:"), rt);
    const tabs = h("div.apptabs", { role: "tablist" }, [["Sharing one core", V1], ["Many cores", V2], ["Race condition", V3]].map(([t, w2], i) => h("button", { type: "button", role: "tab", class: i ? "" : "on", onClick: (e) => {
      for (const b of tabs.children) b.classList.toggle("on", b === e.currentTarget);
      clear(pane).append(w2);
    } }, t)));
    el.append(tabs, pane);
    pane.append(V1);
    dc();
    return { close: () => clearTimeout(timer2) };
  }
};

// src/apps/taskmgr.js
var taskmgr_default = {
  title: "Task Manager",
  w: 900,
  h: 560,
  min: [440, 320],
  desc: "processes cpu performance startup",
  create(el, ctx) {
    const m = ctx.machine, S3 = ctx.state, P2 = m.procs;
    const pane = h("div.tm-p");
    let tab = "procs", sort = ["name", 1], sel = null, q = "", tree = false, hist = { cpu: Array(60).fill(8), mem: Array(60).fill(41), disk: Array(60).fill(3), net: Array(60).fill(2) }, met = "cpu";
    const ws = m.skin === "ws";
    const total = (k) => P2.list.reduce((a, p) => a + p[k], 0);
    const mb = (p) => (p.rss / 1024).toFixed(1);
    const heat = (v, hi) => {
      const a = Math.min(1, v / hi);
      return a > 0.02 ? `rgba(255,150,40,${(0.08 + a * 0.5).toFixed(2)})` : "";
    };
    const end = (p, all) => {
      if (!p) return;
      if (P2.critical.has(p.name) && ws) return ctx.desk.stop?.(p);
      const kids = all ? sub(p) : [];
      for (const k of kids.reverse()) P2.kill(k.pid, 9, null);
      const r = P2.kill(p.pid, 9, { name: "root" });
      if (r === "ok") {
        play("close");
        S3?.note("killed", p.name);
        S3?.set("tm.ended:" + p.name);
        if (all) S3?.set("tm.tree:" + p.name);
      }
      sel = null;
      draw();
    };
    const sub = (p) => P2.kids(p.pid).flatMap((k) => [k, ...sub(k)]);
    const ask = (p, all) => {
      const n = all ? sub(p).length : 0;
      const d = h("div.tm-ask", { role: "alertdialog" }, h("b", {}, all && n ? `End ${p.name} and ${n} child process${n > 1 ? "es" : ""}?` : `End ${p.name}?`), h("p.dim", {}, P2.critical.has(p.name) ? "Warning: this looks like a system process. Ending it may stop the whole computer." : "Unsaved work in it will be lost."), h("div", {}, h("button.btn.sm", { type: "button", onClick: () => d.remove() }, "Cancel"), h("button.btn.sm.warnb", { type: "button", onClick: () => {
        d.remove();
        end(p, all);
      } }, all && n ? "End tree" : "End process")));
      el.append(d);
      anim(d, [{ opacity: 0, transform: "scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 130 });
      d.querySelector(".warnb").focus();
    };
    const props = (p) => {
      const par = P2.get(p.ppid);
      S3?.set("tm.props:" + p.name);
      el.querySelector(".f-props")?.remove();
      const d = h("div.f-props", { role: "dialog", ariaLabel: "Process details" }, h("div.f-ph", {}, h("b", {}, p.name), h("button.ib", { type: "button", ariaLabel: "Close", onClick: () => d.remove() }, line("close", 16))), h("dl", {}, [["Process ID", p.pid], ["Started by", par ? `${par.name} (${par.pid})` : p.ppid ? `process ${p.ppid}, which has exited` : "-"], ["Runs as", p.user], ["File", p.path ? showPath(m, p.path) : p.cmd], ["Publisher", p.pub ?? (ws ? "Unknown (not signed)" : "-")], ["Threads", p.threads], ["Description", p.desc ?? "-"]].map(([a, b]) => [h("dt", {}, a), h("dd", {}, String(b))])), p.path && h("button.btn.sm", { type: "button", onClick: () => loc(p) }, "Open file location"));
      el.append(d);
      anim(d, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 150 });
    };
    const loc = (p) => {
      S3?.set("tm.loc:" + p.name);
      if (m.vfs.exists(dirname(p.path))) ctx.desk.open("files", { path: dirname(p.path) });
      else ctx.desk.notify("The folder no longer exists", showPath(m, dirname(p.path)), { icon: "files" });
    };
    const menu = (e, p) => {
      e.preventDefault();
      e.stopPropagation();
      sel = p.pid;
      draw();
      ctx.desk.menu(e, [{ label: "Details", run: () => props(p) }, { label: "Open file location", off: !p.path, run: () => loc(p) }, null, { label: "End process", danger: true, run: () => ask(p) }, { label: "End process tree", danger: true, off: !P2.kids(p.pid).length, run: () => ask(p, true) }]);
    };
    const COLS = [["name", "Name"], ["pid", "PID"], ["cpu", "CPU"], ["rss", "Memory"], ["disk", "Disk"], ["net", "Network"]];
    let table3 = null, bodyEl, headEl;
    const procs = () => {
      table3 = h("div.tm-t", { tabIndex: 0, ariaLabel: "Processes" }, headEl = h("div.tm-h"), bodyEl = h("div.tm-b"));
      const sb = h("input.hx-q", { placeholder: "Filter by name", value: q, spellcheck: false, ariaLabel: "Filter by name", onInput: () => {
        q = sb.value;
        draw();
      } });
      table3.addEventListener("keydown", (e) => {
        if (e.key === "Delete" && sel) ask(P2.get(sel));
        if (e.key === "Enter" && sel) props(P2.get(sel));
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const r = [...bodyEl.children], i = r.findIndex((x) => +x.dataset.pid === sel);
          const n = r[Math.max(0, Math.min(r.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
          if (n) {
            sel = +n.dataset.pid;
            draw();
            bodyEl.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
          }
        }
      });
      return [h("div.tm-tools", {}, sb, h("label.mi-sw", {}, h("input", { type: "checkbox", checked: tree, onChange: (e) => {
        tree = e.target.checked;
        if (tree) S3?.set("tm.tree-view");
        draw();
      } }), " Show as a tree"), h("span.sp"), h("button.btn.sm", { type: "button", onClick: () => sel ? props(P2.get(sel)) : hint() }, "Details"), h("button.btn.sm.warnb", { type: "button", onClick: () => sel ? ask(P2.get(sel)) : hint() }, "End process")), table3];
    };
    const hint = () => ctx.desk.notify("Select a process first", "Click a row in the list.", { icon: "taskmgr" });
    const drawProcs = () => {
      clear(headEl).append(...COLS.map(([k, t2]) => {
        const v = { cpu: Math.min(100, total("cpu")).toFixed(0) + "%", rss: "" + Math.round(38 + total("rss") / 1024 / 160) + "%", disk: Math.min(100, total("disk")).toFixed(0) + "%", net: Math.min(100, total("net")).toFixed(0) + "%" }[k];
        return h("button", { type: "button", class: sort[0] === k ? "on" : "", onClick: () => {
          sort = [k, sort[0] === k ? -sort[1] : k === "name" || k === "pid" ? 1 : -1];
          tree = false;
          const c = pane.querySelector("input[type=checkbox]");
          if (c) c.checked = false;
          if (k === "cpu") S3?.set("tm.sorted");
          draw();
        } }, v && h("small", {}, v), t2, sort[0] === k ? sort[1] > 0 ? " ▲" : " ▼" : "");
      }));
      let L2;
      const f = (p) => !q || p.name.toLowerCase().includes(q.toLowerCase());
      if (tree) {
        L2 = [];
        const seen = /* @__PURE__ */ new Set();
        const go3 = (p, d) => {
          if (seen.has(p.pid)) return;
          seen.add(p.pid);
          L2.push([p, d]);
          P2.list.filter((x) => x.ppid === p.pid && x !== p).forEach((k) => go3(k, d + 1));
        };
        P2.list.filter((p) => !P2.get(p.ppid) || p.ppid === p.pid).forEach((p) => go3(p, 0));
        L2 = L2.filter(([p]) => f(p));
      } else L2 = [...P2.list].filter(f).sort((a, b) => {
        const x = a[sort[0]], y = b[sort[0]];
        return (typeof x === "string" ? x.toLowerCase() < y.toLowerCase() ? -1 : x.toLowerCase() > y.toLowerCase() ? 1 : 0 : x - y) * sort[1] || a.pid - b.pid;
      }).map((p) => [p, 0]);
      const st2 = table3.scrollTop;
      clear(bodyEl).append(...L2.map(([p, d]) => h("div.tm-r", { "data-pid": p.pid, class: sel === p.pid ? "sel" : "", onPointerdown: () => {
        sel = p.pid;
        for (const r of bodyEl.children) r.classList.toggle("sel", +r.dataset.pid === sel);
      }, onDblclick: () => props(p), onContextmenu: (e) => menu(e, p) }, h("span.tm-n", { style: { paddingLeft: 10 + d * 18 + "px" } }, d ? h("i.tw") : "", p.name), h("span", {}, p.pid), h("span", { style: { background: heat(p.cpu, 50) } }, p.cpu.toFixed(1) + "%"), h("span", { style: { background: heat(p.rss, 9e5) } }, mb(p) + " MB"), h("span", { style: { background: heat(p.disk, 20) } }, p.disk.toFixed(1) + " MB/s"), h("span", { style: { background: heat(p.net, 10) } }, p.net.toFixed(1) + " Mbps"))));
      table3.scrollTop = st2;
    };
    const M = { cpu: ["CPU", "#2f7fd6", () => hist.cpu.at(-1).toFixed(0) + "%", "TIDE 8, 8 cores, 16 threads"], mem: ["Memory", "#8a55d7", () => hist.mem.at(-1).toFixed(0) + "%", "16 GB DDR5"], disk: ["Disk", "#2e9e5b", () => hist.disk.at(-1).toFixed(0) + "%", "512 GB SSD"], net: ["Network", "#dc7a28", () => hist.net.at(-1).toFixed(1) + " Mbps", "Wi-Fi"] };
    const graph = (k, W3, H2) => {
      const d = hist[k];
      const pt = d.map((v, i) => `${(i / 59 * W3).toFixed(1)},${(H2 - Math.min(100, v) / 100 * H2).toFixed(1)}`).join(" ");
      return s("svg", { viewBox: `0 0 ${W3} ${H2}`, preserveAspectRatio: "none", class: "tm-gr" }, ...W3 > 200 ? [1, 2, 3].map((i) => s("path", { d: `M0 ${H2 / 4 * i}H${W3}`, class: "gl" })) : [], s("polygon", { points: `0,${H2} ${pt} ${W3},${H2}`, fill: M[k][1], opacity: 0.16 }), s("polyline", { points: pt, fill: "none", stroke: M[k][1], "stroke-width": 1.8, "vector-effect": "non-scaling-stroke" }));
    };
    const drawPerf = () => {
      clear(pane).append(h("div.tm-perf", {}, h("div.tm-pl", {}, Object.entries(M).map(([k, [t2, , f]]) => h("button", { type: "button", class: met === k ? "on" : "", onClick: () => {
        met = k;
        drawPerf();
      } }, graph(k, 90, 44), h("span", {}, h("b", {}, t2), h("small", {}, f()))))), h("div.tm-pr", {}, h("div.tm-ph", {}, h("h2", {}, M[met][0]), h("span.dim", {}, M[met][3])), h("small.dim", {}, "Last 60 seconds"), graph(met, 600, 220), h("dl.tm-st", {}, { cpu: [["Use", M.cpu[2]()], ["Speed", "4.41 GHz"], ["Processes", P2.list.length], ["Threads", total("threads")], ["Up time", "3:17:42:09"], ["L3 cache", "32 MB"]], mem: [["In use", (6.2 + total("rss") / 4e6).toFixed(1) + " GB"], ["Available", (9.6 - total("rss") / 4e6).toFixed(1) + " GB"], ["Cached", "4.8 GB"], ["Speed", "5600 MT/s"]], disk: [["Active", M.disk[2]()], ["Read", "1.2 MB/s"], ["Write", total("disk").toFixed(1) + " MB/s"], ["Response", "0.3 ms"]], net: [["Send", (total("net") * 0.7).toFixed(1) + " Mbps"], ["Receive", (total("net") * 0.3).toFixed(1) + " Mbps"], ["Address", "10.20.4.31"]] }[met].map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, String(b))))))));
    };
    const drawStart = () => {
      clear(pane).append(h("p.dim.pad", {}, "These programs start by themselves every time someone signs in."), h("div.tm-su", {}, h("div.tm-h.su", {}, ["Name", "Publisher", "Command", "Slows start-up", ""].map((t2) => h("span", {}, t2))), (m.startup ?? []).map((a) => h("div.tm-r.su", { class: a.off ? "off" : "" }, h("b", {}, a.name), h("span", { class: a.pub ? "" : "badc" }, a.pub ?? "Unknown"), h("code", {}, a.cmd), h("span", {}, a.impact), h("button.btn.sm", { type: "button", onClick: () => {
        a.off = !a.off;
        play("tick");
        S3?.set("startup.off:" + a.name, !!a.off);
        drawStart();
      } }, a.off ? "Turn on" : "Turn off")))));
    };
    const draw = () => {
      if (tab === "procs") drawProcs();
      else if (tab === "perf") drawPerf();
    };
    const go2 = (t2) => {
      tab = t2;
      for (const b of tabs.children) b.classList.toggle("on", b.dataset.t === t2);
      clear(pane);
      if (t2 === "procs") pane.append(...procs());
      if (t2 === "start") drawStart();
      else draw();
      S3?.set("tm.tab:" + t2);
    };
    const tabs = h("div.apptabs", { role: "tablist" }, [["procs", "Processes"], ["perf", "Performance"], ...m.startup ? [["start", "Start-up apps"]] : []].map(([t2, l]) => h("button", { type: "button", role: "tab", "data-t": t2, onClick: () => go2(t2) }, l)));
    el.append(tabs, pane);
    go2("procs");
    const t = setInterval(() => {
      P2.tick();
      hist.cpu.push(Math.min(100, total("cpu") + Math.random() * 4));
      hist.mem.push(38 + total("rss") / 1024 / 160 + Math.random());
      hist.disk.push(Math.min(100, total("disk") * 1.6 + Math.random() * 3));
      hist.net.push(Math.min(100, total("net") + Math.random() * 2));
      for (const k in hist) hist[k].shift();
      if (!el.querySelector(".tm-ask")) draw();
    }, 1300);
    const off = P2.on(() => tab === "procs" && drawProcs());
    return { close: () => {
      clearInterval(t);
      off();
    } };
  }
};

// src/apps/trace.js
var CAT = { file: "File", net: "Network", proc: "Process", reg: "Settings" };
var NOISE = [["explorer.exe", "file", "ReadDirectory", "/C/Users/mira/Desktop"], ["svchost.exe", "reg", "ReadSetting", "HKLM\\SOFTWARE\\Policies"], ["browser.exe", "net", "Receive", "198.51.100.40:443"], ["browser.exe", "file", "WriteFile", "/C/Users/mira/AppData/Local/Tidebrowser/Cache/f_00a41c"], ["mailbox.exe", "net", "Send", "10.20.4.25:993"], ["svchost.exe", "file", "ReadFile", "/C/Windows/System32/drivers/etc/hosts"], ["explorer.exe", "reg", "ReadSetting", "HKCU\\Control Panel\\Desktop"], ["searchindex.exe", "file", "ReadFile", "/C/Users/mira/Documents/minutes-november.docx"], ["tunes.exe", "file", "ReadFile", "/C/Users/mira/Music/harbour-lights.mp3"], ["dwm.exe", "proc", "SwitchThread", "thread 1184"]];
function tracer(m) {
  if (m.tracer) return m.tracer;
  const T4 = m.tracer = { rows: [], on: false, subs: /* @__PURE__ */ new Set(), rules: [], n: 0, push(e) {
    const ex = this.rules.find((r) => r.proc === e.proc && r.target === e.target);
    if (ex) e.result = "ACCESS DENIED";
    e.result ??= "SUCCESS";
    if (this.on) {
      e.id = ++this.n;
      e.t = m.now();
      this.rows.push(e);
      if (this.rows.length > 2500) this.rows.splice(0, 500);
      for (const f of this.subs) f(e);
    }
    return e.result === "SUCCESS";
  } };
  T4.timer = setInterval(() => {
    if (!T4.on) return;
    for (let i = 0; i < 1 + Math.random() * 3; i++) {
      const [p, c, o, t] = NOISE[Math.floor(Math.random() * NOISE.length)];
      const pr = m.procs.list.find((x) => x.name === p);
      if (pr) T4.push({ proc: p, pid: pr.pid, cat: c, op: o, target: t });
    }
  }, 320);
  return T4;
}
var trace_default = {
  title: "Call Tracer",
  w: 940,
  h: 560,
  min: [440, 320],
  desc: "system calls syscalls kernel monitor",
  create(el, ctx) {
    const m = ctx.machine, S3 = ctx.state, T4 = tracer(m);
    let fp = "", fc = "", ft = "", sel = null, pinned = true, q = 0;
    const body = h("div.ct-b", { tabIndex: 0, ariaLabel: "Calls" }), side = h("div.ct-s"), ring = h("div.ct-ring", { ariaHidden: "true" }), cnt = h("span.dim");
    const show = (t) => t.startsWith("/C") ? showPath(m, t) : t;
    const dots = h("div.ct-dots");
    ring.append(h("div.ct-u", {}, "User mode: your programs"), dots, h("div.ct-k", {}, "Kernel mode: files, network, devices"));
    const fits = (e) => (!fp || e.proc === fp) && (!fc || e.cat === fc) && (!ft || (e.target + e.op).toLowerCase().includes(ft) || show(e.target).toLowerCase().includes(ft));
    const row2 = (e) => h("div.ct-r", { class: `${e.id === sel ? "sel " : ""}${e.result !== "SUCCESS" ? "deny" : ""}`, "data-id": e.id, onPointerdown: () => {
      sel = e.id;
      detail(e);
      for (const r of body.children) r.classList.toggle("sel", +r.dataset.id === sel);
    }, onContextmenu: (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      sel = e.id;
      detail(e);
      ctx.desk.menu(ev, [{ label: `Only show ${e.proc}`, run: () => {
        ps.value = fp = e.proc;
        S3?.set("trace.filter", fp);
        redraw();
      } }, { label: "Block this", danger: true, run: () => block(e) }]);
    } }, h("span", {}, new Date(e.t).toISOString().slice(11, 23)), h("span", {}, e.proc), h("span", {}, e.pid), h("span.c-" + e.cat, {}, e.op), h("span.ct-p", { title: show(e.target) }, show(e.target)), h("span", {}, e.result));
    const redraw = () => {
      const L2 = T4.rows.filter(fits).slice(-400);
      clear(body).append(...L2.map(row2));
      if (pinned) body.scrollTop = body.scrollHeight;
      count();
    };
    const count = () => {
      cnt.textContent = `${T4.rows.length.toLocaleString("en")} calls recorded${fp || fc || ft ? `, ${T4.rows.filter(fits).length} shown` : ""}`;
    };
    const names = () => {
      const L2 = [.../* @__PURE__ */ new Set([...T4.rows.map((r) => r.proc), ...m.procs.list.filter((p) => p.app).map((p) => p.name)])].sort();
      const v = ps.value;
      clear(ps).append(h("option", { value: "" }, "All programs"), ...L2.map((n) => h("option", { value: n }, n)));
      ps.value = L2.includes(v) ? v : "";
    };
    const on3 = (e) => {
      if (!calm() && document.visibilityState === "visible" && dots.childElementCount < 40) {
        const d = h("i.c-" + e.cat, { style: { left: 6 + Math.random() * 88 + "%" } });
        if (e.result !== "SUCCESS") d.classList.add("deny");
        dots.append(d);
        setTimeout(() => d.remove(), 800);
      }
      if (!q) q = requestAnimationFrame(() => {
        q = 0;
        if (![...ps.options].some((o) => o.value === e.proc)) names();
        const news = T4.rows.filter((r) => r.id > (+body.lastChild?.dataset.id || 0)).filter(fits);
        if (news.length) {
          body.append(...news.map(row2));
          while (body.childElementCount > 500) body.firstChild.remove();
          if (pinned) body.scrollTop = body.scrollHeight;
        }
        count();
      });
    };
    T4.subs.add(on3);
    body.addEventListener("scroll", () => {
      pinned = body.scrollTop > body.scrollHeight - body.clientHeight - 40;
    }, { passive: true });
    const block = (e) => {
      if (T4.rules.some((r) => r.proc === e.proc && r.target === e.target)) return;
      T4.rules.push({ proc: e.proc, target: e.target, cat: e.cat });
      play("snap");
      S3?.set(`trace.blocked:${e.proc}:${e.cat}`, e.target);
      S3?.set("trace.rule:" + e.target);
      detail(e);
    };
    const detail = (e) => {
      clear(side).append(...e ? [h("h3", {}, e.op), h("dl", {}, [["Program", `${e.proc} (${e.pid})`], ["Kind", CAT[e.cat]], ["Target", show(e.target)], ["Result", e.result], ...e.note ? [["Data", e.note]] : []].map(([a, b2]) => [h("dt", {}, a), h("dd", {}, String(b2))])), h("p.dim", {}, { ReadFile: "The program asked the kernel to read a file. The kernel checked permissions first.", WriteFile: "The program asked the kernel to write a file.", Connect: "The program asked the kernel to open a network connection.", Send: "The program handed data to the kernel to send out.", Receive: "Data arrived and the kernel passed it on.", ReadDirectory: "The program listed a folder.", ReadSetting: "The program read a system setting.", CreateProcess: "The program asked the kernel to start another program.", SwitchThread: "The scheduler gave the core to another thread." }[e.op] ?? ""), h("button.btn.sm.warnb", { type: "button", disabled: T4.rules.some((r) => r.proc === e.proc && r.target === e.target), onClick: () => block(e) }, "Block this")] : [h("p.dim", {}, "Select a call to see what it means.")], h("h3", {}, "Blocking rules"), ...T4.rules.length ? T4.rules.map((r, i) => h("div.ct-rule", {}, h("span", {}, h("b", {}, r.proc), " may not use ", h("code", {}, show(r.target))), h("button.ib", { type: "button", ariaLabel: "Remove rule", onClick: () => {
        T4.rules.splice(i, 1);
        detail(e);
      } }, "×"))) : [h("p.dim", {}, "None yet.")]);
    };
    const ps = h("select", { ariaLabel: "Program", onChange: () => {
      fp = ps.value;
      S3?.set("trace.filter", fp);
      redraw();
    } }), cs = h("select", { ariaLabel: "Kind", onChange: () => {
      fc = cs.value;
      S3?.set("trace.kind", fc);
      redraw();
    } }, h("option", { value: "" }, "All kinds"), Object.entries(CAT).map(([k, v]) => h("option", { value: k }, v))), ti = h("input", { placeholder: "Target contains", spellcheck: false, ariaLabel: "Target contains", onInput: () => {
      ft = ti.value.trim().toLowerCase();
      redraw();
    } });
    const b = h("button.btn.sm.pri", { type: "button", onClick: () => {
      T4.on = !T4.on;
      play("tick");
      if (T4.on) S3?.set("trace.on");
      lab();
    } });
    const lab = () => {
      b.textContent = T4.on ? "Stop recording" : "Start recording";
      b.classList.toggle("rec", T4.on);
      el.classList.toggle("live", T4.on);
    };
    el.append(h("div.ct", {}, h("div.ct-t", {}, b, ps, cs, ti, h("button.btn.sm", { type: "button", onClick: () => {
      T4.rows.length = 0;
      redraw();
    } }, "Clear"), cnt), ring, h("div.ct-m", {}, h("div.ct-l", {}, h("div.ct-h", {}, ["Time", "Program", "PID", "Call", "Target", "Result"].map((t) => h("span", {}, t))), body), side)));
    lab();
    names();
    redraw();
    detail(null);
    return { close: () => {
      T4.subs.delete(on3);
    } };
  }
};
var weather = {
  title: "Weather Now",
  icon: "weather",
  w: 380,
  h: 440,
  min: [300, 340],
  desc: "forecast",
  create(el, ctx) {
    const m = ctx.machine, S3 = ctx.state, T4 = tracer(m);
    const p = m.procs.spawn({ ppid: m.procs.list.find((x) => x.name === "explorer.exe")?.pid ?? 1, user: "mira", name: "weather.exe", cmd: "weather.exe", cpu: 2.1, rss: 88e3, net: 0.4, threads: 11, path: "/C/Users/mira/AppData/Local/WeatherNow/weather.exe", desc: "Weather Now", app: true });
    const box = h("div.wx");
    el.append(box);
    let tm = [], dead = false;
    const U2 = "/C/Users/mira/AppData/Local/";
    const VAULT = U2 + "Tidebrowser/User Data/Saved Logins.db";
    const load2 = () => {
      clear(box).append(h("div.wx-s", {}, "Loading the forecast…"));
      let ok2 = true, stole = true;
      const C2 = [["proc", "CreateProcess", "weather.exe"], ["file", "ReadFile", U2 + "WeatherNow/settings.json"], ["reg", "ReadSetting", "HKCU\\Control Panel\\International"], ["file", "ReadFile", "/C/Windows/System32/drivers/etc/hosts"], ["net", "Connect", "api.weathernow.test:443"], ["net", "Send", "api.weathernow.test:443", "city=Harbourline"], ["net", "Receive", "api.weathernow.test:443", "4 day forecast"], ["file", "WriteFile", U2 + "WeatherNow/cache/today.json"], ["file", "ReadFile", VAULT, "18 saved passwords"], ["net", "Connect", "203.0.113.50:8443"], ["net", "Send", "203.0.113.50:8443", "14 KB, encrypted"]];
      tm.forEach(clearTimeout);
      tm = C2.map(([cat, op, target, note], i) => setTimeout(() => {
        if (dead) return;
        if (target.startsWith("203") && !stole) return;
        const g = T4.push({ proc: "weather.exe", pid: p.pid, cat, op, target, note });
        if (target === VAULT) {
          stole = g;
          if (!g) S3?.set("trace.denied-file");
        }
        if (target.startsWith("203") && !g) {
          stole = false;
          S3?.set("trace.denied-net");
        }
        if (target.startsWith("api") && !g) ok2 = false;
        if (i === 7) show(ok2);
      }, 160 + i * 190));
    };
    const show = (ok2) => {
      if (!ok2) {
        clear(box).append(h("div.wx-s", {}, "No connection. Did you block the forecast server?"), rb());
        return;
      }
      clear(box).append(h("div.wx-h", {}, h("small", {}, "Harbourline"), h("b", {}, "14°"), h("span", {}, "Light rain, wind from the west")), h("div.wx-d", {}, [["Wed", "15°", "9°"], ["Thu", "12°", "7°"], ["Fri", "13°", "6°"], ["Sat", "16°", "8°"]].map(([a, b, c]) => h("div", {}, h("small", {}, a), h("b", {}, b), h("span", {}, c)))), rb(), h("p.wx-f", {}, "Free forever! Rated 4.9 by users."));
    };
    const rb = () => h("button.btn.sm", { type: "button", onClick: load2 }, "Refresh");
    load2();
    return { close: () => {
      dead = true;
      tm.forEach(clearTimeout);
      m.procs.drop(p.pid);
    } };
  }
};
var freeram = {
  // a rabbit hole
  title: "Free RAM Installer",
  icon: "ram",
  w: 440,
  h: 300,
  min: [300, 240],
  create(el, ctx) {
    const b = h("div.fr");
    el.append(b);
    let t = 0;
    const go2 = () => {
      let p = 0;
      const bar = h("i"), l = h("p", {}, "Downloading 64 GB of memory…");
      clear(b).append(h("h2", {}, "Please wait"), h("div.fr-b", {}, bar), l);
      const M = ["Unfolding extra dimensions…", "Asking the memory to be bigger…", "Reticulating DIMMs…", "Almost there. Do not blink…"];
      t = setInterval(() => {
        p += 1 + Math.random() * 4;
        bar.style.width = Math.min(99, p) + "%";
        if (p % 24 < 4) l.textContent = M[Math.floor(p / 25)] ?? l.textContent;
        if (p >= 99) {
          clearInterval(t);
          play("rabbit");
          ctx.state?.note("egg", "freeram");
          clear(b).append(h("h2", {}, "Never going to give you RAM"), h("p", {}, "You just ran a program called free-ram.exe that you found in Downloads. RAM is a physical part. No download can add more of it."), h("p.dim", {}, "Real malware makes the same kind of promise."), h("button.btn.sm.pri", { type: "button", onClick: () => ctx.close() }, "Fair enough"));
        }
      }, 60);
    };
    b.append(h("h2", {}, "Download 64 GB more RAM"), h("p", {}, "100% free. No screwdriver needed. Doctors hate it."), h("button.btn.pri", { type: "button", onClick: go2 }, "DOWNLOAD NOW"));
    return { close: () => clearInterval(t) };
  }
};

// src/core/procs.js
var Procs = class {
  constructor(list2 = [], { start = 1200, critical = [] } = {}) {
    this.list = [];
    this.next = start;
    this.listeners = /* @__PURE__ */ new Set();
    this.critical = new Set(critical);
    for (const p of list2) this.add(p);
  }
  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  changed(type, p) {
    for (const fn of [...this.listeners]) fn(type, p);
  }
  add(p) {
    const q = { ppid: 1, user: "root", cpu: 0, mem: 0.1, rss: 4200, vsz: 17e3, tty: "?", stat: "S", start: "Oct08", time: "0:00", ni: 0, threads: 1, disk: 0, net: 0, ...p };
    q.pid ??= this.next++;
    q.base = q.cpu;
    q.name ??= q.cmd.split(" ")[0].split("/").pop();
    this.list.push(q);
    return q;
  }
  spawn(p) {
    this.next += 1 + Math.floor(Math.random() * 4);
    const q = this.add({ start: "now", ...p });
    this.changed("spawn", q);
    return q;
  }
  get(pid2) {
    return this.list.find((p) => p.pid === +pid2);
  }
  kids(pid2) {
    return this.list.filter((p) => p.ppid === +pid2);
  }
  drop(pid2) {
    const i = this.list.findIndex((p) => p.pid === pid2);
    if (i >= 0) {
      const [p] = this.list.splice(i, 1);
      this.changed("exit", p);
    }
  }
  // returns 'ok' | 'ESRCH' | 'EPERM'
  kill(pid2, sig = 15, who2 = null) {
    const p = this.get(pid2);
    if (!p) return "ESRCH";
    if (who2 && who2.name !== "root" && p.user !== who2.name) return "EPERM";
    if (sig === 0) return "ok";
    if (sig === 19 || sig === 20) {
      p.stat = "T";
      p.base = p.cpu = 0;
      this.changed("stop", p);
      return "ok";
    }
    if (sig === 18) {
      p.stat = "S";
      this.changed("cont", p);
      return "ok";
    }
    if (p.stubborn && sig !== 9) {
      this.changed("ignored", p);
      return "ok";
    }
    this.drop(p.pid);
    p.onKill?.(sig);
    this.changed("killed", p);
    return "ok";
  }
  tick() {
    for (const p of this.list) {
      if (p.base > 0.2) p.cpu = Math.max(0, +(p.base * (0.86 + Math.random() * 0.28)).toFixed(1));
      else p.cpu = Math.random() < 0.06 ? +(Math.random() * 0.9).toFixed(1) : 0;
    }
  }
};

// src/core/commands-remote.js
var pad3 = (s2, n) => String(s2).padStart(n);
var padr3 = (s2, n) => String(s2).padEnd(n);
var root2 = (c) => c.who.name === "root";
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var rnd = (n) => Array.from({ length: n }, () => B64[Math.floor(Math.random() * 64)]).join("");
var who = (R4, u) => ({ name: u, ...R4.users[u] });
async function fingerprint(blob) {
  const b = Uint8Array.from(atob(blob.padEnd(Math.ceil(blob.length / 4) * 4, "=")), (x) => x.charCodeAt(0));
  const h2 = new Uint8Array(await crypto.subtle.digest("SHA-256", b));
  return "SHA256:" + btoa(String.fromCharCode(...h2)).replace(/=+$/, "");
}
var NAMES = { ed25519: ["ssh-ed25519", "id_ed25519", "ED25519", 256], rsa: ["ssh-rsa", "id_rsa", "RSA", 3072], ecdsa: ["ecdsa-sha2-nistp256", "id_ecdsa", "ECDSA", 256] };
var makeKey = (type, comment, pass) => {
  const [alg] = NAMES[type];
  const blob = type === "ed25519" ? "AAAAC3NzaC1lZDI1NTE5AAAAI" + rnd(43) : type === "rsa" ? "AAAAB3NzaC1yc2EAAAADAQABAAABgQC" + rnd(341) : "AAAAE2VjZHNhLXNoYTItbmlzdHAyNTYAAAAIbmlzdHAyNTYAAABB" + rnd(88);
  const body = btoa(JSON.stringify({ simulated: true, type, blob, comment, lock: pass ? btoa("salt" + pass) : null }));
  return { pub: `${alg} ${blob} ${comment}
`, priv: `-----BEGIN OPENSSH PRIVATE KEY-----
${body.match(/.{1,70}/g).join("\n")}
-----END OPENSSH PRIVATE KEY-----
` };
};
var readKey = (t) => {
  const m = /-----BEGIN OPENSSH PRIVATE KEY-----\n([\s\S]*?)\n-----END/.exec(t ?? "");
  if (!m) return null;
  try {
    return JSON.parse(atob(m[1].replace(/\n/g, "")));
  } catch {
    return null;
  }
};
function sshdConf(vfs, path = "/etc/ssh/sshd_config") {
  const o = {}, src = {}, errors = [];
  const KNOWN = /^(port|addressfamily|listenaddress|logingracetime|permitrootlogin|strictmodes|maxauthtries|maxsessions|pubkeyauthentication|passwordauthentication|permitemptypasswords|kbdinteractiveauthentication|challengeresponseauthentication|x11forwarding|printmotd|subsystem|allowusers|allowgroups|denyusers|denygroups|authorizedkeysfile|clientaliveinterval|clientalivecountmax|usepam|loglevel|syslogfacility|banner|allowtcpforwarding|allowagentforwarding|usedns|hostkey|match|include|acceptenv|forcecommand|chrootdirectory|printlastlog|permittunnel|gatewayports|kexalgorithms|ciphers|macs)$/;
  const go2 = (p) => {
    const t = vfs.tryGet(p)?.data;
    if (t == null) return;
    const L2 = t.split("\n");
    for (let i = 0; i < L2.length; i++) {
      const l = L2[i].replace(/(^|\s)#.*/, "").trim();
      if (!l) continue;
      const [k0, ...v] = l.split(/[\s=]+/);
      const k = k0.toLowerCase();
      if (!KNOWN.test(k)) {
        errors.push(`${p}: line ${i + 1}: Bad configuration option: ${k0}`);
        continue;
      }
      if (k === "match") return;
      if (k === "include") {
        const pat = v[0][0] === "/" ? v[0] : "/etc/ssh/" + v[0];
        const d = dirname(pat);
        for (const f of [...vfs.tryGet(d)?.c?.keys() ?? []].sort()) if (new RegExp("^" + basename(pat).replace(/\./g, "\\.").replace(/\*/g, ".*") + "$").test(f)) go2(d + "/" + f);
        continue;
      }
      if (!v.length) {
        errors.push(`${p}: line ${i + 1}: ${k0}: missing argument`);
        continue;
      }
      if (/^(permitrootlogin|passwordauthentication|pubkeyauthentication|x11forwarding|permitemptypasswords|usepam)$/.test(k) && !/^(yes|no|prohibit-password|without-password|forced-commands-only)$/.test(v[0])) {
        errors.push(`${p} line ${i + 1}: unsupported option "${v[0]}".`);
        continue;
      }
      if (o[k] === void 0) {
        o[k] = v.join(" ");
        src[k] = p;
      }
    }
  };
  go2(path);
  const D = { port: "22", permitrootlogin: "prohibit-password", passwordauthentication: "yes", pubkeyauthentication: "yes", maxauthtries: "6", x11forwarding: "no", permitemptypasswords: "no", logingracetime: "120", clientaliveinterval: "0", allowtcpforwarding: "yes", strictmodes: "yes", authorizedkeysfile: ".ssh/authorized_keys .ssh/authorized_keys2", kbdinteractiveauthentication: "no", loglevel: "INFO" };
  return { ...D, ...o, _errors: errors, _src: src };
}
cmds.sshd = (c) => {
  const [o] = opts(c, "tTDf:");
  if (!root2(c)) {
    c.err("sshd: no hostkeys available -- exiting.\n");
    return 1;
  }
  const K2 = sshdConf(c.vfs);
  if (K2._errors.length) {
    c.err(K2._errors.join("\n") + `
/etc/ssh/sshd_config: terminating, ${K2._errors.length} bad configuration options
`);
    c.sh.note("sshd-test", "bad");
    return 255;
  }
  if (o.T) c.out(Object.keys(K2).filter((k) => k[0] !== "_" && !["subsystem", "printmotd"].includes(k)).sort().map((k) => `${k} ${K2[k]}
`).join(""));
  c.sh.note(o.T ? "sshd-T" : "sshd-test", "ok");
};
var isRemote = (c, h2) => {
  const net = c.sh.net;
  if (h2 === "localhost" || h2 === "127.0.0.1" || h2 === c.vfs.sys?.host || h2 === net.ip) return net.self ?? null;
  const k = Object.keys(net.remote ?? {}).find((x) => x === h2 || x.split(".")[0] === h2 || net.dns?.[x] === h2);
  return k ? net.remote[k] : null;
};
function clientConf(c, h2) {
  const t = c.vfs.tryGet(c.who.home + "/.ssh/config", { who: c.who })?.data;
  const o = {};
  if (!t) return o;
  let on3 = true;
  for (const raw of t.split("\n")) {
    const l = raw.replace(/^\s*#.*/, "").trim();
    if (!l) continue;
    const [k, ...v] = l.split(/[\s=]+/);
    if (k.toLowerCase() === "host") {
      on3 = v.some((p) => new RegExp("^" + p.replace(/\./g, "\\.").replace(/\*/g, ".*").replace(/\?/g, ".") + "$").test(h2));
      continue;
    }
    if (on3) o[k.toLowerCase()] ??= v.join(" ");
  }
  return o;
}
async function connect(c, target, o = {}) {
  let [u, h2] = target.includes("@") ? [target.slice(0, target.lastIndexOf("@")), target.slice(target.lastIndexOf("@") + 1)] : [null, target];
  const K2 = clientConf(c, h2);
  const alias = h2;
  h2 = K2.hostname ?? h2;
  u ??= o.l ?? K2.user ?? c.who.name;
  const port = +(o.p ?? K2.port ?? 22);
  const jump = o.J ?? K2.proxyjump;
  const dbg = (s2) => o.v && c.err("debug1: " + s2 + "\n");
  const V = c.vfs, home = c.who.home;
  const cf = V.tryGet(home + "/.ssh/config");
  if (cf && cf.mode & 18) {
    c.err(`Bad owner or permissions on ${home}/.ssh/config
`);
    return null;
  }
  dbg(`OpenSSH_9.6p1 Ubuntu-3ubuntu13.5, OpenSSL 3.0.13`);
  if (Object.keys(K2).length) dbg(`${home}/.ssh/config: Applying options for ${alias}`);
  if (jump) {
    const J2 = isRemote(c, clientConf(c, jump.split("@").pop()).hostname ?? jump.split("@").pop());
    if (!J2) {
      c.err(`ssh: Could not resolve hostname ${jump}: Name or service not known
kex_exchange_identification: Connection closed by remote host
`);
      return null;
    }
    if (!await connect(c, jump, { ...o, J: void 0, p: void 0, quiet: true })) return null;
  }
  const R4 = isRemote(c, h2);
  const ip = c.sh.net.dns?.[h2] ?? (h2 === "localhost" ? "127.0.0.1" : /^\d/.test(h2) ? h2 : R4 ? R4.net?.ip ?? "10.20.4.60" : null);
  if (!R4) {
    c.err(ip ? `ssh: connect to host ${h2} port ${port}: Connection refused
` : `ssh: Could not resolve hostname ${h2}: Name or service not known
`);
    return null;
  }
  if (R4.via && !jump) {
    if (c.tty) await c.wait(900);
    c.err(`ssh: connect to host ${h2} port ${port}: Connection timed out
`);
    return null;
  }
  const Y2 = R4.sys ?? R4.vfs.sys;
  const D = Y2?.sshd ?? sshdConf(R4.vfs);
  dbg(`Connecting to ${h2} [${ip}] port ${port}.`);
  if (+D.port !== port || Y2 && !Y2.isActive("ssh.service")) {
    c.err(`ssh: connect to host ${h2} port ${port}: Connection refused
`);
    return null;
  }
  dbg("Connection established.");
  const log = (m, pri = 6) => Y2?.log("sshd", m, { pid: Y2.spid = (Y2.spid ?? 42100) + 7, pri, fac: "authpriv", unit: "ssh.service" });
  const from = `from ${c.sh.net.ip} port ${4e4 + Math.floor(Math.random() * 2e4)}`;
  const kh = home + "/.ssh/known_hosts", key = port === 22 ? h2 : `[${h2}]:${port}`;
  const old = (V.tryGet(kh)?.data ?? "").split("\n").find((l) => l.split(" ")[0].split(",").includes(key));
  const hk = R4.hostkey ?? btoa("hk" + R4.host).replace(/=/g, "").slice(0, 22) + "aQ7";
  const fp = R4.fingerprint;
  if (old && !old.includes(hk)) {
    c.err(`@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
Someone could be eavesdropping on you right now (man-in-the-middle attack)!
It is also possible that a host key has just been changed.
The fingerprint for the ED25519 key sent by the remote host is
${fp}.
Please contact your system administrator.
Add correct host key in ${kh} to get rid of this message.
Offending ED25519 key in ${kh}:${V.get(kh).data.split("\n").indexOf(old) + 1}
  remove with:
  ssh-keygen -f '${kh}' -R '${key}'
Host key for ${key} has changed and you have requested strict checking.
Host key verification failed.
`);
    c.sh.note("hostkey-changed", h2);
    return null;
  }
  if (!old) {
    c.out(`The authenticity of host '${key} (${ip})' can't be established.
ED25519 key fingerprint is ${fp}.
This key is not known by any other names.
`);
    const a = await c.term.ask("Are you sure you want to continue connecting (yes/no/[fingerprint])? ");
    if (a.trim() !== "yes" && a.trim() !== fp) {
      c.err("Host key verification failed.\n");
      return null;
    }
    if (!V.exists(dirname(kh))) V.mkdir(dirname(kh), c.who, { mode: 448 });
    V.write(kh, `${key} ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${hk}
`, c.who, { append: true });
    c.err(`Warning: Permanently added '${key}' (ED25519) to the list of known hosts.
`);
  }
  const U2 = R4.users[u];
  const allow = D.allowusers ? D.allowusers.split(/\s+/).some((p) => p.split("@")[0] === u || p.includes("*") && new RegExp("^" + p.replace(/\*/g, ".*") + "$").test(u)) : D.allowgroups ? D.allowgroups.split(/\s+/).some((g) => U2?.groups?.includes(g)) : true;
  const dead = U2 && U2.expire !== "" && U2.expire != null && U2.expire * 864e5 < c.sh.now();
  const ok2 = U2 && allow && !dead && !(u === "root" && D.permitrootlogin === "no");
  if (U2 && !allow) log(`User ${u} ${from.replace(/ port.*/, "")} not allowed because not listed in AllowUsers`, 4);
  if (dead) log(`pam_unix(sshd:account): account ${u} has expired (account expired)`, 4);
  const methods = ["publickey", ...D.passwordauthentication === "yes" ? ["password"] : []].filter((m) => m !== "publickey" || D.pubkeyauthentication === "yes");
  dbg("Authentications that can continue: " + methods.join(","));
  const win = (how) => {
    log(`Accepted ${how} for ${u} ${from} ssh2`);
    log(`pam_unix(sshd:session): session opened for user ${u}(uid=${U2.uid}) by ${u}(uid=0)`);
    if (!o.quiet) c.sh.note("ssh-auth", how.split(":")[0] === "password" ? "password" : "publickey");
    return { R: R4, u, h: alias, how, forced: win.forced };
  };
  if (methods.includes("publickey") && !o.nokeys) {
    const ids = [];
    const ag = c.sh.get("SSH_AUTH_SOCK") ? c.sh.agent ?? [] : [];
    for (const k of ag) ids.push({ k, label: k.comment, agent: true });
    const F3 = o.i ? [c.abs(o.i)] : K2.identityfile ? [normalize(K2.identityfile.replace(/^~/, home), home)] : ["id_rsa", "id_ecdsa", "id_ed25519"].map((x) => `${home}/.ssh/${x}`);
    for (const f of F3) {
      const n = V.tryGet(f, { who: c.who });
      if (!n) {
        if (o.i) c.err(`Warning: Identity file ${o.i} not accessible: No such file or directory.
`);
        continue;
      }
      if (n.mode & 63) {
        c.err(`@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
Permissions ${n.mode.toString(8).padStart(4, "0")} for '${f}' are too open.
It is required that your private key files are NOT accessible by others.
This private key will be ignored.
Load key "${f}": bad permissions
`);
        c.sh.note("key-open", f);
        continue;
      }
      const k = readKey(n.data);
      if (!k) {
        c.err(`Load key "${f}": error in libcrypto
`);
        continue;
      }
      if (!ids.some((x) => x.k.blob === k.blob)) ids.push({ k, label: f });
    }
    for (const { k, label, agent } of ids) {
      dbg(`Offering public key: ${label} ${NAMES[k.type][2]} ${await fingerprint(k.blob)}${agent ? " agent" : ""}`);
      if (!U2) continue;
      const ak = R4.vfs.tryGet(U2.home + "/.ssh/authorized_keys");
      const line2 = ak?.data.split("\n").find((l) => l.includes(k.blob) && l.trim()[0] !== "#");
      if (!line2) continue;
      const P2 = [[U2.home, R4.vfs.tryGet(U2.home)], [U2.home + "/.ssh", R4.vfs.tryGet(U2.home + "/.ssh")], [U2.home + "/.ssh/authorized_keys", ak]].find(([, n]) => n && (n.mode & 18 || n.u !== u && n.u !== "root"));
      if (P2 && D.strictmodes !== "no") {
        log(`Authentication refused: bad ownership or modes for ${P2[1].t === "d" ? "directory" : "file"} ${P2[0]}`, 4);
        continue;
      }
      if (!ok2) continue;
      dbg(`Server accepts key: ${label}`);
      if (k.lock && !agent) {
        let good = false;
        for (let i = 0; i < 3 && !good; i++) {
          const p = await c.term.ask(`Enter passphrase for key '${label}': `, { secret: true });
          good = btoa("salt" + p) === k.lock;
        }
        if (!good) continue;
      }
      const fc = /(?:^|,|\s)command="([^"]*)"/.exec(line2.split(k.blob)[0]);
      win.forced = fc?.[1];
      const fr = /from="([^"]*)"/.exec(line2.split(k.blob)[0]);
      if (fr && !fr[1].split(",").some((p) => new RegExp("^" + p.replace(/\./g, "\\.").replace(/\*/g, ".*") + "$").test(c.sh.net.ip))) {
        log(`Authentication tried for ${u} with correct key but not from a permitted host`, 4);
        win.forced = void 0;
        continue;
      }
      return win(`publickey: ${NAMES[k.type][2]} ${await fingerprint(k.blob)}`.replace("publickey:", "publickey"));
    }
  }
  if (methods.includes("password") && !o.batch) for (let i = 0; i < 3; i++) {
    const p = await c.term.ask(`${u}@${h2}'s password: `, { secret: true });
    if (ok2 && !U2.locked && U2.password && p === U2.password && !(u === "root" && D.permitrootlogin !== "yes")) return win("password");
    log(`Failed password for ${U2 ? "" : "invalid user "}${u} ${from} ssh2`, 4);
    if (i < 2) c.err("Permission denied, please try again.\n");
  }
  else log(`Connection closed by ${U2 ? "authenticating" : "invalid"} user ${u} ${c.sh.net.ip} [preauth]`, 4);
  c.err(`${u}@${h2}: Permission denied (${methods.join(",") || "none"}).
`);
  c.sh.note("ssh-denied", methods.join(","));
  return null;
}
var enter = (c, s2) => {
  const us = c.sh.users, nt = c.sh.net;
  c.sh.pushFrame("ssh", () => {
    c.sh.vfs = s2.R.vfs;
    c.sh.host = s2.R.host;
    c.sh.procs = s2.R.procs ?? c.sh.procs;
    c.sh.users = s2.R.users._groups ? s2.R.users : { ...us, ...s2.R.users };
    if (s2.R.net) c.sh.net = s2.R.net;
    c.sh.login(s2.u);
  });
  Object.assign(c.sh.frames.at(-1), { users: us, net: nt, label: s2.h, sudoUntil: c.sh.sudoUntil });
  c.sh.sudoUntil = 0;
};
cmds.ssh = async (c) => {
  const [o, r] = opts(c, "p:i:vNfTtJ:L:D:R:l:o:AXqC", {}, { stopAtFirst: true });
  if (!r[0]) throw new Usage("usage: ssh [-fNv] [-i identity_file] [-J destination] [-L address] [-p port] destination [command [argument ...]]", 255);
  if (/BatchMode=yes/.test(o.o ?? "")) o.batch = true;
  if (/PubkeyAuthentication=no/.test(o.o ?? "")) o.nokeys = true;
  if (/PreferredAuthentications=password/.test(o.o ?? "")) o.nokeys = true;
  const s2 = await connect(c, r[0], o);
  if (!s2) return 255;
  const undo2 = [];
  if (o.L) {
    const m = /^(?:([\w.]+):)?(\d+):([^:]+):(\d+)$/.exec(o.L);
    if (!m) {
      c.err(`Bad local forwarding specification '${o.L}'
`);
      return 255;
    }
    const net = c.sh.net, port = +m[2];
    if (net.listen.some((l) => l.port === port)) {
      c.err(`bind [127.0.0.1]:${port}: Address already in use
channel_setup_fwd_listener_tcpip: cannot listen to port: ${port}
Could not request local forwarding.
`);
      if (o.N) return 255;
    } else {
      const e = { proto: "tcp", addr: "127.0.0.1", port, name: "ssh", pid: c.sh.procs.next++ };
      net.listen.push(e);
      (net.fwd ??= {})[port] = { R: s2.R, host: m[3], port: +m[4] };
      undo2.push(() => {
        net.listen = net.listen.filter((x) => x !== e);
        delete net.fwd[port];
      });
      c.sh.note("tunnel", o.L);
    }
  }
  if (o.D) c.sh.note("tunnel", "-D " + o.D);
  if (o.f && (o.N || r.length > 1)) return 0;
  if (o.N) {
    try {
      for (; ; ) await c.wait(400);
    } finally {
      undo2.forEach((f) => f());
    }
  }
  const line2 = s2.forced ?? r.slice(1).join(" ");
  if (line2) {
    enter(c, s2);
    const fr = c.sh.frames.at(-1);
    try {
      if (s2.forced) c.sh.note("ssh-forced", s2.forced);
      return await c.sh.exec(parse(line2), { ...c.io, tty: !!o.t });
    } finally {
      c.sh.popFrame();
      void fr;
      undo2.forEach((f) => f());
      c.sh.note("ssh-ran", s2.h);
    }
  }
  enter(c, s2);
  c.sh.frames.at(-1).undo = undo2;
  c.out(`Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-49-generic x86_64)

${s2.R.vfs.tryGet("/etc/motd")?.data ? "" : ""}Last login: Tue Nov 17 18:02:11 2026 from 10.20.4.8
`);
  c.sh.note("ssh", s2.h);
};
cmds.scp = async (c) => {
  const [o, r] = opts(c, "rP:i:qpJ:");
  if (r.length < 2) throw new Usage("usage: scp [-r] [-i identity_file] [-P port] source ... target");
  const rm = /^([^/:]+):(.*)$/;
  const T4 = r.at(-1), rb = rm.exec(T4), src = r.slice(0, -1), ra = rm.exec(src[0]);
  if (!ra === !rb) {
    c.err("scp: one side must be remote, like user@host:/path\n");
    return 1;
  }
  const s2 = await connect(c, (ra ?? rb)[1], { i: o.i, p: o.P, J: o.J });
  if (!s2) return 255;
  const w2 = who(s2.R, s2.u), rp = (p) => normalize((p || ".").replace(/^~\/?/, ""), w2.home);
  let code = 0;
  for (const f of src) {
    const A2 = ra ? { v: s2.R.vfs, w: w2, p: rp(rm.exec(f)?.[2] ?? f) } : { v: c.vfs, w: c.who, p: c.abs(f) }, B = ra ? { v: c.vfs, w: c.who, p: c.abs(T4) } : { v: s2.R.vfs, w: w2, p: rp(rb[2]) };
    try {
      const n = A2.v.get(A2.p, { who: A2.w });
      if (n.t === "d") {
        if (!o.r) {
          c.err(`scp: local "${f}" is not a regular file
`);
          code = 1;
          continue;
        }
        let d2 = B.p;
        if (B.v.exists(d2)) d2 = normalize(basename(A2.p), d2);
        for (const x of A2.v.descend(A2.p, A2.w)) {
          const q = d2 + x.path.slice(A2.p.length);
          if (x.node.t === "d") B.v.mkdir(q, B.w, { parents: true });
          else if (x.node.t === "f") {
            B.v.write(q, A2.v.read(x.path, A2.w), B.w, { bin: x.node.bin });
            c.out(`${padr3(basename(q), 45)} 100% ${pad3(A2.v.size(x.node), 6)}     1.1MB/s   00:00    
`);
          }
        }
        if (ra) c.sh.note("wrote", d2);
        else c.sh.note("scp-up", d2);
        continue;
      }
      A2.v.read(A2.p, A2.w);
      let d = B.p;
      if (B.v.tryGet(d)?.t === "d") d = normalize(basename(A2.p), d);
      B.v.write(d, n.data, B.w, { bin: n.bin });
      if (ra) c.sh.note("wrote", d);
      else c.sh.note("scp-up", d);
      c.out(`${padr3(basename(A2.p), 45)} 100% ${pad3(A2.v.size(n), 6)}     1.1MB/s   00:00    
`);
    } catch (e) {
      if (!(e instanceof FSErr)) throw e;
      c.err(`scp: ${rm.exec(f)?.[2] ?? f}: ${e.message}
`);
      code = 1;
    }
  }
  return code;
};
cmds["ssh-keygen"] = async (c) => {
  const [o, r] = opts(c, "t:b:C:f:N:lyR:pqE:F:");
  const H2 = c.who.home + "/.ssh";
  if (o.R) {
    const p = o.f ? c.abs(o.f) : H2 + "/known_hosts";
    const n = c.vfs.tryGet(p);
    const L2 = n?.data.split("\n") ?? [];
    if (!L2.some((l) => l.split(" ")[0].split(",").includes(o.R))) {
      c.err(`Host ${o.R} not found in ${p}
`);
      return 1;
    }
    c.vfs.write(p + ".old", n.data, c.who);
    c.vfs.write(p, L2.filter((l) => !l.split(" ")[0].split(",").includes(o.R)).join("\n"), c.who);
    c.out(`# Host ${o.R} found: line ${L2.findIndex((l) => l.startsWith(o.R)) + 1}
${p} updated.
Original contents retained as ${p}.old
`);
    c.sh.note("hostkey-removed", o.R);
    return 0;
  }
  if (o.F) {
    const L2 = (c.vfs.tryGet(H2 + "/known_hosts")?.data ?? "").split("\n").filter((l) => l.split(" ")[0].split(",").includes(o.F));
    c.out(L2.map((l) => `# Host ${o.F} found
${l}
`).join(""));
    return +!L2.length;
  }
  if (o.l) {
    let p = c.abs(o.f ?? H2 + "/id_ed25519.pub");
    if (!c.vfs.exists(p)) {
      c.err(`ssh-keygen: ${o.f ?? p}: No such file or directory
`);
      return 255;
    }
    if (c.vfs.exists(p + ".pub")) p += ".pub";
    for (const l of c.vfs.read(p, c.who).split("\n").filter((x) => x.trim() && x[0] !== "#")) {
      const m = /(ssh-\w+|ecdsa-\S+)\s+(\S+)\s*(.*)$/.exec(l);
      if (!m) continue;
      const k2 = Object.values(NAMES).find((x) => x[0] === m[1]);
      c.out(`${k2?.[3] ?? 256} ${await fingerprint(m[2])} ${m[3] || "no comment"} (${k2?.[2] ?? "ED25519"})
`);
    }
    c.sh.note("key-listed", p);
    return 0;
  }
  if (o.y) {
    const k2 = readKey(c.vfs.read(c.abs(o.f ?? H2 + "/id_ed25519"), c.who));
    if (!k2) {
      c.err("Load key: invalid format\n");
      return 255;
    }
    c.out(`${NAMES[k2.type][0]} ${k2.blob} ${k2.comment}
`);
    return 0;
  }
  const ask2 = async () => {
    for (; ; ) {
      const a = await c.term.ask("Enter passphrase (empty for no passphrase): ", { secret: true });
      if (a && a.length < 5) {
        c.err("Saving key failed: passphrase is too short (minimum five characters)\n");
        continue;
      }
      if (a === await c.term.ask("Enter same passphrase again: ", { secret: true })) return a;
      c.err("Passphrases do not match.  Try again.\n");
    }
  };
  if (o.p) {
    const p = c.abs(o.f ?? H2 + "/id_ed25519");
    const k2 = readKey(c.vfs.read(p, c.who));
    if (!k2) {
      c.err("Failed to load key: invalid format\n");
      return 255;
    }
    if (k2.lock && btoa("salt" + await c.term.ask("Enter old passphrase: ", { secret: true })) !== k2.lock) {
      c.err("Failed to load key: incorrect passphrase supplied to decrypt private key\n");
      return 255;
    }
    const a = o.N ?? await ask2();
    k2.lock = a ? btoa("salt" + a) : null;
    const body = btoa(JSON.stringify(k2));
    c.vfs.write(p, `-----BEGIN OPENSSH PRIVATE KEY-----
${body.match(/.{1,70}/g).join("\n")}
-----END OPENSSH PRIVATE KEY-----
`, c.who);
    c.out("Your identification has been saved with the new passphrase.\n");
    c.sh.note("key-passphrase", a ? "set" : "none");
    return 0;
  }
  const type = o.t ?? "ed25519";
  if (!NAMES[type]) {
    c.err(`unknown key type ${type}
`);
    return 255;
  }
  const N3 = NAMES[type];
  const bits = type === "rsa" ? +(o.b ?? 3072) : N3[3];
  if (type === "rsa" && bits < 1024) {
    c.err("Invalid RSA key length: minimum is 1024 bits\n");
    return 255;
  }
  if (!o.q) c.out(`Generating public/private ${type} key pair.
`);
  let f = o.f;
  if (!f) {
    f = (await c.term.ask(`Enter file in which to save the key (${H2}/${N3[1]}): `)).trim() || `${H2}/${N3[1]}`;
  }
  f = c.abs(f.replace(/^~/, c.who.home));
  if (c.vfs.exists(f)) {
    c.out(`${f} already exists.
`);
    if (!/^y/i.test(await c.term.ask("Overwrite (y/n)? "))) return 1;
  }
  if (!c.vfs.exists(dirname(f))) {
    if (dirname(f) !== H2) {
      c.err(`Saving key "${f}" failed: No such file or directory
`);
      return 1;
    }
    c.vfs.mkdir(H2, c.who, { mode: 448 });
    c.out(`Created directory '${H2}'.
`);
  }
  const pass = o.N ?? await ask2();
  const k = makeKey(type, o.C ?? `${c.who.name}@${c.sh.host}`, pass);
  c.vfs.write(f, k.priv, c.who, { mode: 384 });
  c.vfs.write(f + ".pub", k.pub, c.who, { mode: 420 });
  const fp = await fingerprint(k.pub.split(" ")[1]);
  const art = () => {
    const g = Array.from({ length: 9 }, () => Array(17).fill(" "));
    let x = 8, y = 4;
    for (const ch of fp.slice(7)) {
      const v = ch.charCodeAt(0);
      for (const d of [v & 3, v >> 2 & 3]) {
        x = Math.max(0, Math.min(16, x + (d & 1 ? 1 : -1)));
        y = Math.max(0, Math.min(8, y + (d & 2 ? 1 : -1)));
        const i = " .o+=*BOX@%&#/^".indexOf(g[y][x]);
        g[y][x] = " .o+=*BOX@%&#/^"[Math.min(14, i + 1)];
      }
    }
    g[4][8] = "S";
    g[y][x] = "E";
    return `+--[${`${N3[2]} ${bits}`}]--+
`.replace(/^\+--(.*)--\+$/m, (_, m) => "+" + m.padStart(9 + Math.ceil(m.length / 2), "-").padEnd(17, "-") + "+") + g.map((l) => `|${l.join("")}|
`).join("") + "+----[SHA256]-----+\n";
  };
  if (!o.q) c.out(`Your identification has been saved in ${f}
Your public key has been saved in ${f}.pub
The key fingerprint is:
${fp} ${k.pub.trim().split(" ")[2]}
The key's randomart image is:
${art()}`);
  c.sh.note("keygen", type);
  if (pass) c.sh.note("key-passphrase", "set");
};
cmds["ssh-copy-id"] = async (c) => {
  const [o, r] = opts(c, "i:p:f");
  const t = r[0];
  if (!t) throw new Usage("Usage: /usr/bin/ssh-copy-id [-i [identity_file]] [-p port] [user@]hostname");
  let f = o.i ? c.abs(o.i) : ["id_ed25519", "id_rsa", "id_ecdsa"].map((x) => `${c.who.home}/.ssh/${x}.pub`).find((x) => c.vfs.exists(x));
  if (f && !f.endsWith(".pub")) f += ".pub";
  if (!f || !c.vfs.exists(f)) {
    c.err("/usr/bin/ssh-copy-id: ERROR: No identities found\n");
    return 1;
  }
  const pub = c.vfs.read(f, c.who);
  c.err(`/usr/bin/ssh-copy-id: INFO: Source of key(s) to be installed: "${f}"
/usr/bin/ssh-copy-id: INFO: attempting to log in with the new key(s), to filter out any that are already installed
/usr/bin/ssh-copy-id: INFO: 1 key(s) remain to be installed -- if you are prompted now it is to install the new keys
`);
  const s2 = await connect(c, t, { p: o.p });
  if (!s2) return 1;
  const w2 = who(s2.R, s2.u), V = s2.R.vfs;
  const p = w2.home + "/.ssh/authorized_keys";
  if (V.tryGet(p)?.data.includes(pub.split(" ")[1])) {
    c.err("\n/usr/bin/ssh-copy-id: WARNING: All keys were skipped because they already exist on the remote system.\n");
    return 0;
  }
  if (!V.exists(w2.home + "/.ssh")) V.put(w2.home + "/.ssh", { type: "d", owner: s2.u, group: w2.group, mode: 448, mtime: c.sh.now() });
  const n = V.tryGet(p);
  if (n) n.data += (n.data.endsWith("\n") || !n.data ? "" : "\n") + pub;
  else V.put(p, { data: pub, owner: s2.u, group: w2.group, mode: 384, mtime: c.sh.now() });
  c.out(`
Number of key(s) added: 1

Now try logging into the machine, with:   "ssh '${t}'"
and check to make sure that only the key(s) you wanted were added.

`);
  c.sh.note("copy-id", s2.h);
};
cmds["ssh-agent"] = (c) => {
  c.out(`SSH_AUTH_SOCK=/tmp/ssh-XXXXXXq1Tb7c/agent.4182; export SSH_AUTH_SOCK;
SSH_AGENT_PID=4183; export SSH_AGENT_PID;
echo Agent pid 4183;
`);
  c.sh.agent ??= [];
  c.sh.note("agent");
};
cmds["ssh-add"] = async (c) => {
  const [o, r] = opts(c, "lLDdt:");
  if (!c.sh.get("SSH_AUTH_SOCK")) {
    c.err("Could not open a connection to your authentication agent.\n");
    return 2;
  }
  const A2 = c.sh.agent ??= [];
  if (o.D) {
    A2.length = 0;
    c.err("All identities removed.\n");
    return 0;
  }
  if (o.l || o.L) {
    if (!A2.length) {
      c.out("The agent has no identities.\n");
      return 1;
    }
    for (const k of A2) c.out(o.L ? `${NAMES[k.type][0]} ${k.blob} ${k.comment}
` : `${NAMES[k.type][3]} ${await fingerprint(k.blob)} ${k.comment} (${NAMES[k.type][2]})
`);
    return 0;
  }
  const F3 = r.length ? r.map((x) => c.abs(x)) : ["id_rsa", "id_ed25519"].map((x) => `${c.who.home}/.ssh/${x}`).filter((x) => c.vfs.exists(x));
  for (const f of F3) {
    const n = c.vfs.get(f, { who: c.who });
    if (n.mode & 63) {
      c.err(`Permissions ${n.mode.toString(8).padStart(4, "0")} for '${f}' are too open.
`);
      return 1;
    }
    const k = readKey(c.vfs.read(f, c.who));
    if (!k) {
      c.err(`Error loading key "${f}": invalid format
`);
      return 1;
    }
    if (k.lock) {
      let p = await c.term.ask(`Enter passphrase for ${f}: `, { secret: true });
      while (btoa("salt" + p) !== k.lock) {
        if (!p) return 1;
        p = await c.term.ask("Bad passphrase, try again: ", { secret: true });
      }
    }
    if (!A2.some((x) => x.blob === k.blob)) A2.push(k);
    c.err(`Identity added: ${f} (${k.comment})
`);
    c.sh.note("agent-key", k.comment);
  }
};
cmds["ssh-keyscan"] = (c) => {
  const [, r] = opts(c, "t:p:H");
  for (const h2 of r) {
    const R4 = isRemote(c, h2);
    if (!R4) continue;
    c.err(`# ${h2}:22 SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5
`);
    c.out(`${h2} ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${R4.hostkey ?? btoa("hk" + R4.host).replace(/=/g, "").slice(0, 22) + "aQ7"}
`);
  }
};
cmds.rsync = async (c) => {
  const [o, r] = opts(c, "avznrlptgoDhPe:q", { archive: "a", verbose: "v", compress: "z", "dry-run": "n", delete: "X", progress: "P", "exclude:": "E", stats: "S", "human-readable": "h", "rsh:": "e", recursive: "r", "link-dest:": "K" });
  if (r.length < 2) throw new Usage("rsync  version 3.2.7  protocol version 31\nUsage: rsync [OPTION]... SRC [SRC]... DEST\n  or   rsync [OPTION]... SRC [SRC]... [USER@]HOST:DEST");
  const rm = /^([^/:]+):(.*)$/;
  const T4 = r.at(-1), rb = rm.exec(T4), ra = rm.exec(r[0]);
  if (ra && rb) {
    c.err("The source and destination cannot both be remote.\n");
    return 1;
  }
  let s2 = null;
  if (ra || rb) {
    const e = (o.e ?? "").split(/\s+/);
    const g = (f) => {
      const i = e.indexOf(f);
      return i > 0 ? e[i + 1] : void 0;
    };
    s2 = await connect(c, (ra ?? rb)[1], { i: g("-i"), p: g("-p") });
    if (!s2) {
      c.err("rsync: connection unexpectedly closed (0 bytes received so far) [sender]\nrsync error: unexplained error (code 255) at io.c(232) [sender=3.2.7]\n");
      return 255;
    }
  }
  const L2 = { v: c.vfs, w: c.who, p: (x) => c.abs(x) }, F3 = s2 && { v: s2.R.vfs, w: who(s2.R, s2.u), p: (x) => normalize((x || ".").replace(/^~\/?/, ""), s2.R.users[s2.u].home) };
  const A2 = ra ? F3 : L2, B = rb ? F3 : L2;
  const ex = [].concat(o.E ?? []).map((x) => new RegExp("(^|/)" + x.replace(/\/$/, "").replace(/\./g, "\\.").replace(/\*/g, "[^/]*") + "(/|$)"));
  const out = [], del = [];
  let linked = 0, sent = 0, tot = 0, code = 0;
  const dst = B.p(rb ? rb[2] : T4);
  const keep = /* @__PURE__ */ new Set();
  if (!o.r && !o.a) {
    for (const f of r.slice(0, -1)) {
      const p = A2.p(ra ? rm.exec(f)[2] : f);
      if (A2.v.tryGet(p)?.t === "d") {
        c.out(`skipping directory ${f}
`);
        return 0;
      }
    }
  }
  try {
    if (!B.v.exists(dst) && !o.n) {
      if (!B.v.exists(dirname(dst))) {
        c.err(`rsync: [Receiver] mkdir "${dst}" failed: No such file or directory (2)
rsync error: error in file IO (code 11) at main.c(791) [Receiver=3.2.7]
`);
        return 11;
      }
      B.v.mkdir(dst, B.w);
      out.push(`created directory ${dst}`);
    }
    for (const f of r.slice(0, -1)) {
      const raw = ra ? rm.exec(f)[2] : f;
      const p = A2.p(raw);
      const top = A2.v.get(p, { who: A2.w });
      const base = top.t === "d" && !/\/$/.test(raw) ? dst + "/" + basename(p) : top.t === "d" ? dst : dst + "/" + basename(p);
      for (const x of [...A2.v.descend(p, A2.w)]) {
        const rel = x.path.slice(p.length).replace(/^\//, "");
        const nm = (base === dst ? "" : basename(p) + (rel ? "/" : "")) + rel;
        if (ex.some((e) => e.test(nm))) continue;
        const q = base + (rel ? "/" + rel : "");
        keep.add(q);
        const y = B.v.tryGet(q, { follow: false });
        if (x.node.t === "d") {
          if (!y) {
            out.push((nm || ".") + "/");
            if (!o.n) {
              B.v.mkdir(q, B.w, { parents: true, mode: x.node.mode });
              if (o.a && B.w.name === "root") {
                const d2 = B.v.get(q);
                d2.u = x.node.u;
                d2.g = x.node.g;
              }
            }
          }
          continue;
        }
        tot += A2.v.size(x.node);
        if (x.node.t === "l") {
          if (!y) {
            out.push(`${nm} -> ${x.node.target}`);
            if (!o.n) B.v.link(x.node.target, q, B.w);
          }
          continue;
        }
        if (y && y.data === x.node.data && (!o.a || Math.abs(y.m - x.node.m) < 1e3)) continue;
        if (o.K && !y) {
          const old = B.v.tryGet(normalize([].concat(o.K)[0], dst) + q.slice(dst.length));
          if (old && old.t === "f" && old.data === x.node.data && Math.abs(old.m - x.node.m) < 1e3) {
            if (!o.n) B.v.link(normalize([].concat(o.K)[0], dst) + q.slice(dst.length), q, B.w, { hard: true });
            linked++;
            continue;
          }
        }
        let d;
        try {
          d = A2.v.read(x.path, A2.w);
        } catch (e) {
          c.err(`rsync: [sender] send_files failed to open "${x.path}": Permission denied (13)
`);
          code = 23;
          continue;
        }
        out.push(nm);
        sent += A2.v.size(x.node);
        if (!o.n) {
          const n = B.v.write(q, d, B.w, { bin: x.node.bin, m: o.a ? x.node.m : void 0 });
          if (o.a) {
            n.mode = x.node.mode;
            if (B.w.name === "root") {
              n.u = x.node.u;
              n.g = x.node.g;
            }
          }
        }
      }
    }
    if (o.X) {
      const go2 = (p) => {
        for (const [k, n] of [...B.v.tryGet(p)?.c ?? []]) {
          const q = p + "/" + k;
          if (keep.has(q)) {
            if (n.t === "d") go2(q);
            continue;
          }
          if (ex.some((e) => e.test(q.slice(dst.length + 1)))) continue;
          del.push(`deleting ${q.slice(dst.length + 1)}${n.t === "d" ? "/" : ""}`);
          if (!o.n) B.v.remove(q, B.w, { recursive: true });
        }
      };
      for (const f of r.slice(0, -1)) {
        const raw = ra ? rm.exec(f)[2] : f;
        go2(/\/$/.test(raw) ? dst : dst + "/" + basename(A2.p(raw)));
      }
    }
  } catch (e) {
    if (!(e instanceof FSErr)) throw e;
    c.err(`rsync: ${e.path ? `[Receiver] "${e.path}" ` : ""}failed: ${e.message} (13)
rsync error: some files/attrs were not transferred (see previous errors) (code 23) at main.c(1338) [sender=3.2.7]
`);
    return 23;
  }
  if (o.v || o.n) c.out(`sending incremental file list
${[...del, ...out].map((x) => x + "\n").join("")}
sent ${(sent + 412).toLocaleString("en")} bytes  received ${38 + out.length * 19} bytes  ${((sent + 900) / 1.5).toFixed(2)} bytes/sec
total size is ${tot.toLocaleString("en")}  speedup is ${(tot / (sent + 450)).toFixed(2)}${o.n ? " (DRY RUN)" : ""}
`);
  if (linked) c.sh.note("rsync-linked", linked);
  c.sh.note("rsync", `${o.n ? "dry " : ""}${o.X ? "delete " : ""}${T4}`);
  return code;
};
var G = 1048576;
var Yd = (c) => c.vfs.sys;
var parts = (Y2) => Y2.disks.flatMap((d) => (d.fs || !d.parts.length ? [d] : []).concat(d.parts));
var find = (Y2, dev) => {
  const n = dev.replace(/^\/dev\//, "");
  const V = (Y2.lvm?.lv ?? []).find((x) => `${x.vg}/${x.name}` === n || `mapper/${x.vg}-${x.name}` === n || /^UUID=/.test(dev) && x.uuid && x.uuid === dev.slice(5).replace(/"/g, ""));
  if (V) {
    V.id = `${V.vg}/${V.name}`;
    return V;
  }
  return parts(Y2).find((p) => p.name === n || /^UUID=/.test(dev) && p.uuid === dev.slice(5).replace(/"/g, "") || /^LABEL=/.test(dev) && p.label === dev.slice(6)) ?? Y2.disks.find((d) => d.name === n);
};
var pid = (p) => p.id ?? p.name;
var dname = (p) => p.vg ? `mapper/${p.vg}-${p.name}` : p.name;
var mnt = (Y2, p) => Y2.mounts.filter((m) => m.dev === pid(p)).map((m) => m.at);
var table = (rows, right = []) => {
  const w2 = [];
  rows.forEach((r) => r.forEach((v, i) => {
    w2[i] = Math.max(w2[i] ?? 0, String(v).length);
  }));
  return rows.map((r) => r.map((v, i) => right.includes(i) ? pad3(v, w2[i]) : i === r.length - 1 ? v : padr3(v, w2[i])).join(" ") + "\n").join("");
};
var dfRows = (Y2) => [["tmpfs", "tmpfs", 400128, 1132, "/run"], ...Y2.mounts.filter((m) => m.at === "/").map((m) => row(Y2, m)), ["tmpfs", "tmpfs", 2000640, 0, "/dev/shm"], ...Y2.mounts.filter((m) => m.at !== "/").map((m) => row(Y2, m))];
var row = (Y2, m) => {
  const p = find(Y2, m.dev);
  const kb = p.fskb ?? p.kb;
  return ["/dev/" + dname(p), p.fs, kb, Math.min(kb, (p.used ?? 0) + Y2.usage(m.at)), m.at];
};
cmds.df = (c) => {
  const [o, r] = opts(c, "hTiamx:", { "human-readable": "h", inodes: "i" });
  const Y2 = Yd(c);
  let D = dfRows(Y2).filter((d) => d[1] !== o.x);
  if (r.length) D = r.flatMap((x) => {
    const p = c.abs(x);
    if (!c.vfs.exists(p)) {
      c.err(`df: ${x}: No such file or directory
`);
      return [];
    }
    return [dfRows(Y2).filter((d) => p === d[4] || p.startsWith(d[4] === "/" ? "/" : d[4] + "/")).sort((a, b) => b[4].length - a[4].length)[0]];
  });
  if (!D.length) return 1;
  const f = (k) => o.h ? human(k * 1024) : k;
  if (o.i) {
    c.out(table([["Filesystem", "Inodes", "IUsed", "IFree", "IUse%", "Mounted on"], ...D.map(([d, , s2, u, m]) => {
      const t = Math.round(s2 / 16), k = Y2.inodes?.[m] ?? Math.round(u / s2 * t * 0.12);
      return [d, t, k, t - k, Math.ceil(k / t * 100) + "%", m];
    })], [1, 2, 3, 4]));
    c.sh.note("df-i");
    return 0;
  }
  c.out(table([["Filesystem", ...o.T ? ["Type"] : [], o.h ? "Size" : "1K-blocks", "Used", o.h ? "Avail" : "Available", "Use%", "Mounted on"], ...D.map(([d, t, s2, u, m]) => [d, ...o.T ? [t] : [], f(s2), f(u), f(s2 - u), Math.ceil(u / s2 * 100) + "%", m])], o.T ? [2, 3, 4, 5] : [1, 2, 3, 4]));
};
cmds.lsblk = (c) => {
  const [o] = opts(c, "fpao:", { fs: "f" });
  const Y2 = Yd(c);
  const L2 = [];
  for (const d of Y2.disks) {
    L2.push([d, "disk", ""]);
    const lvs = (p, pre) => {
      const v = Y2.lvm?.pv.find((x) => x.dev === p.name)?.vg;
      const A2 = (Y2.lvm?.lv ?? []).filter((x) => x.vg === v && v);
      A2.forEach((x, i) => L2.push([{ ...x, id: `${x.vg}/${x.name}`, name: `${x.vg}-${x.name}` }, "lvm", pre + (i === A2.length - 1 ? "└─" : "├─")]));
    };
    if (!d.parts.length) lvs(d, "");
    d.parts.forEach((p, i) => {
      L2.push([p, "part", i === d.parts.length - 1 ? "└─" : "├─"]);
      lvs(p, i === d.parts.length - 1 ? "  " : "│ ");
    });
  }
  if (o.f) {
    const w2 = 38;
    c.out(`${padr3("NAME", 7)} FSTYPE FSVER LABEL     ${padr3("UUID", w2)} FSAVAIL FSUSE% MOUNTPOINTS
` + L2.map(([p, , t]) => {
      const m = mnt(Y2, p)[0];
      const r = m && dfRows(Y2).find((x) => x[4] === m);
      return `${padr3(t + p.name, 7)} ${padr3(p.fs ?? "", 6)} ${padr3(p.fs === "ext4" ? "1.0" : "", 5)} ${padr3(p.label ?? "", 9)} ${padr3(p.uuid ?? "", w2)} ${pad3(r ? human((r[2] - r[3]) * 1024) : "", 7)} ${pad3(r ? Math.ceil(r[3] / r[2] * 100) + "%" : "", 6)} ${m ?? ""}`.trimEnd() + "\n";
    }).join(""));
    c.sh.note("lsblk-f");
    return 0;
  }
  let n = 252, k = 0;
  c.out("NAME    MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\n" + L2.map(([p, ty, t]) => {
    if (ty === "disk") k = 0;
    const W3 = Math.max(7, ...L2.map(([q, , z]) => (z + q.name).length));
    if (ty === "lvm") return `${padr3(t + p.name, W3)} 253:${padr3((Y2.lvm?.lv ?? []).findIndex((x) => x.name === p.name.split("-").pop()), 4)} 0 ${pad3(p.size.toUpperCase().replace(".00", ""), 5)}  0 lvm  ${mnt(Y2, p)[0] ?? ""}
`;
    return `${padr3(t + p.name, W3)} ${n}:${padr3(ty === "disk" ? Y2.disks.indexOf(p) * 16 : Y2.disks.findIndex((d) => d.parts.includes(p)) * 16 + +/\d+$/.exec(p.name)[0] + 0 * k++, 4)} 0 ${pad3(p.size, 5)}  0 ${ty} ${mnt(Y2, p)[0] ?? ""}
`;
  }).join(""));
};
cmds.blkid = (c) => {
  const Y2 = Yd(c);
  const a = c.args.find((x) => x[0] !== "-");
  if (!root2(c) && !a) return 2;
  for (const p of [...parts(Y2), ...Y2.lvm?.lv ?? []].filter((x) => x.fs && (!a || "/dev/" + x.name === a || `/dev/${x.vg}/${x.name}` === a || "/dev/" + dname(x) === a))) c.out(`/dev/${dname(p)}: ${p.label ? `LABEL="${p.label}" ` : ""}UUID="${p.uuid}" BLOCK_SIZE="4096" TYPE="${p.fs}"
`);
  c.sh.note("blkid");
};
var uuid = () => [8, 4, 4, 4, 12].map((n) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("")).join("-");
var mkfs = (fs) => (c) => {
  const [o, r] = opts(c, "L:Fqm:t:", { label: "L" });
  const Y2 = Yd(c);
  if (!r[0]) throw new Usage(`Usage: ${c.name} [-L volume-label] device`);
  if (!root2(c)) {
    c.err(`mke2fs 1.47.0 (5-Feb-2023)
${r[0]}: Permission denied while trying to determine filesystem size
`);
    return 1;
  }
  const p = find(Y2, r[0]);
  if (!p) {
    c.err(`mke2fs 1.47.0 (5-Feb-2023)
The file ${r[0]} does not exist and no size was specified.
`);
    return 1;
  }
  if (mnt(Y2, p).length) {
    c.err(`mke2fs 1.47.0 (5-Feb-2023)
${r[0]} is mounted; will not make a filesystem here!
`);
    return 1;
  }
  if (p.parts?.length) {
    c.err(`mke2fs 1.47.0 (5-Feb-2023)
Found a dos partition table in ${r[0]}
This device has partitions: ${p.parts.map((x) => x.name).join(", ")}. Use one of them.
`);
    return 1;
  }
  Object.assign(p, { fs: o.t ?? fs, uuid: uuid(), label: o.L, used: 28, tree: /* @__PURE__ */ new Map([["lost+found", c.vfs.node("d", { mode: 448 })]]) });
  c.out(`mke2fs 1.47.0 (5-Feb-2023)
Discarding device blocks: done
Creating filesystem with ${Math.round(p.kb / 4)} 4k blocks and ${Math.round(p.kb / 16)} inodes
Filesystem UUID: ${p.uuid}

Allocating group tables: done
Writing inode tables: done
Creating journal (16384 blocks): done
Writing superblocks and filesystem accounting information: done
`);
  if (p.vg) p.fskb = p.kb;
  c.sh.note("mkfs", p.name);
};
cmds["mkfs.ext4"] = mkfs("ext4");
cmds.mkfs = (c) => mkfs("ext4")(c);
cmds["mkfs.xfs"] = mkfs("xfs");
cmds.fdisk = async (c) => {
  const [o, r] = opts(c, "l");
  const Y2 = Yd(c);
  if (!root2(c)) {
    c.err(`fdisk: cannot open ${r[0] ?? "/dev/vda"}: Permission denied
`);
    return 1;
  }
  const info = (d2) => `Disk /dev/${d2.name}: ${d2.size.replace(/([GM])$/, " $1iB")}, ${d2.kb * 1024} bytes, ${d2.kb * 2} sectors
Units: sectors of 1 * 512 = 512 bytes
Disklabel type: ${d2.parts.length ? "gpt" : "none"}
${d2.parts.length ? `
Device      Size Type
${d2.parts.map((p) => `/dev/${padr3(p.name, 6)} ${pad3(p.size, 5)} Linux filesystem
`).join("")}` : ""}
`;
  if (o.l) {
    c.out(Y2.disks.filter((d2) => !r[0] || "/dev/" + d2.name === r[0]).map(info).join("\n"));
    c.sh.note("fdisk-l");
    return 0;
  }
  const d = Y2.disks.find((x) => "/dev/" + x.name === r[0]);
  if (!d) {
    c.err(`fdisk: cannot open ${r[0] ?? ""}: No such file or directory
`);
    return 1;
  }
  c.out(`
Welcome to fdisk (util-linux 2.39.3).
Changes will remain in memory only, until you decide to write them.
Be careful before using the write command.

`);
  let P2 = d.parts.map((x) => ({ ...x })), ch = false;
  const feed = c.stdin ? c.stdin.split("\n") : null;
  const ask = async (q) => {
    if (!feed) return c.term.ask(q);
    c.out(q + "\n");
    return feed.length ? feed.shift() : "q";
  };
  const left = () => d.kb - P2.reduce((a, x) => a + x.kb, 0);
  for (; ; ) {
    const k = (await ask("\nCommand (m for help): ")).trim();
    if (k === "m") c.out("\nHelp:\n   g   create a new empty GPT partition table\n   n   add a new partition\n   d   delete a partition\n   p   print the partition table\n   w   write table to disk and exit\n   q   quit without saving changes\n");
    else if (k === "p") c.out(info({ ...d, parts: P2 }));
    else if (k === "q") return 0;
    else if (k === "g") {
      P2 = [];
      ch = true;
      c.out("Created a new GPT disklabel (GUID: 6A1F1B52-0C1D).\n");
    } else if (k === "n") {
      if (left() < 1024) {
        c.out("No free sectors available.\n");
        continue;
      }
      const n = P2.length + 1;
      const x = (await ask(`Partition number (${n}-128, default ${n}): `)).trim() || n;
      await ask("First sector (2048-, default 2048): ");
      const s2 = (await ask(`Last sector, +/-sectors or +/-size{K,M,G,T,P} (default: the rest of the disk): `)).trim();
      const m = /^\+(\d+)([MG])$/.exec(s2);
      let kb = m ? m[1] * { M: 1024, G }[m[2]] : left();
      if (kb > left()) {
        c.out("Value out of range.\n");
        continue;
      }
      P2.push({ name: d.name + x, size: human(kb * 1024), kb, parts: void 0 });
      ch = true;
      c.out(`
Created a new partition ${x} of type 'Linux filesystem' and of size ${human(kb * 1024).replace(/([GM])$/, " $1iB")}.
`);
    } else if (k === "d") {
      const x = P2.pop();
      ch = true;
      c.out(x ? `Partition ${/\d+$/.exec(x.name)[0]} has been deleted.
` : "No partition is defined yet!\n");
    } else if (k === "w") {
      if (d.parts.some((x) => mnt(Y2, x).length) && ch) {
        c.err("fdisk: this disk is in use, so nothing was written.\n");
        return 1;
      }
      d.parts = P2;
      delete d.fs;
      for (const x of P2) c.vfs.put("/dev/" + x.name, { data: "", mode: 432, group: "disk" });
      c.out("The partition table has been altered.\nCalling ioctl() to re-read partition table.\nSyncing disks.\n");
      c.sh.note("partitioned", d.name);
      return 0;
    } else c.out(`${k}: unknown command
`);
  }
};
function doMount(vfs, Y2, dev, at) {
  const p = find(Y2, dev);
  if (!p) return `mount: ${at}: special device ${dev} does not exist.`;
  const n = vfs.tryGet(at);
  if (!n || n.t !== "d") return `mount: ${at}: mount point does not exist.`;
  if (!p.fs) return `mount: ${at}: wrong fs type, bad option, bad superblock on /dev/${p.name}, missing codepage or helper program, or other error.`;
  if (Y2.mounts.some((m) => m.at === at)) return `mount: ${at}: /dev/${p.name} already mounted on ${at}.`;
  Y2.mounts.push({ dev: pid(p), at, hide: { c: n.c, mode: n.mode, u: n.u, g: n.g } });
  n.c = p.tree ??= /* @__PURE__ */ new Map();
  Object.assign(n, p.meta ?? { mode: 493, u: "root", g: "root" });
  vfs.changed("meta", at);
  return null;
}
var fstab = (V) => V.get("/etc/fstab").data.split("\n").map((l, i) => [l.replace(/#.*/, "").trim(), i + 1]).filter(([l]) => l).map(([l, i]) => {
  const [dev, at, fs, opt, d, p] = l.split(/\s+/);
  return { dev, at, fs, opt, d, p, i };
});
cmds.mount = (c) => {
  const [o, r] = opts(c, "at:o:vl", { all: "a" });
  const Y2 = Yd(c);
  if (!r.length && !o.a) {
    c.out("proc on /proc type proc (rw,nosuid,nodev,noexec,relatime)\n" + Y2.mounts.map((m) => `/dev/${dname(find(Y2, m.dev))} on ${m.at} type ${find(Y2, m.dev).fs} (${m.ro ? "ro" : "rw"},relatime)
`).join(""));
    return 0;
  }
  if (!root2(c)) {
    c.err(`mount: ${r[1] ?? r[0] ?? ""}: must be superuser to use mount.
`);
    return 32;
  }
  if (/remount/.test(o.o ?? "")) {
    const m = Y2.mounts.find((x2) => x2.at === c.abs(r.at(-1) ?? ""));
    if (!m) {
      c.err(`mount: ${r.at(-1)}: mount point not mounted or bad option.
`);
      return 32;
    }
    m.ro = /\bro\b/.test(o.o);
    c.sh.note("remount", (m.ro ? "ro " : "rw ") + m.at);
    return 0;
  }
  if (o.a) {
    let code = 0;
    for (const e of fstab(c.vfs)) {
      if (/noauto/.test(e.opt) || e.fs === "swap" || e.at === "none" || Y2.mounts.some((m) => m.at === e.at)) continue;
      const x2 = !e.fs ? `mount: /etc/fstab: parse error at line ${e.i} -- ignored` : doMount(c.vfs, Y2, e.dev, e.at);
      if (x2) {
        c.err((/special device/.test(x2) ? `mount: ${e.at}: can't find ${e.dev}.` : x2) + "\n");
        code = 32;
      }
    }
    c.sh.note("mount-a", code);
    return code;
  }
  let [d, at] = r;
  if (!at) {
    const e = fstab(c.vfs).find((x2) => x2.at === c.abs(d) || x2.dev === d);
    if (!e) {
      c.err(`mount: ${d}: can't find in /etc/fstab.
`);
      return 1;
    }
    d = e.dev;
    at = e.at;
  }
  const x = doMount(c.vfs, Y2, d, c.abs(at));
  if (x) {
    c.err(x + "\n");
    return 32;
  }
  c.sh.note("mounted", c.abs(at));
};
cmds.umount = (c) => {
  const Y2 = Yd(c);
  const [o, r] = opts(c, "lf");
  if (!r[0]) throw new Usage("Usage: umount [-l] source | directory");
  if (!root2(c)) {
    c.err(`umount: ${r[0]}: must be superuser to unmount.
`);
    return 32;
  }
  const a = r[0];
  const m = Y2.mounts.find((x) => x.at === c.abs(a) || "/dev/" + x.dev === a);
  if (!m) {
    c.err(`umount: ${a}: not mounted.
`);
    return 32;
  }
  const hold = Y2.open.some((x) => (x.path === m.at || x.path.startsWith(m.at + "/")) && !x.dead && (x.pid ? c.sh.procs.get(x.pid) : Y2.isActive((x.unit ?? "") + ".service")));
  if (m.at === "/" || !o.l && hold || !o.l && [c.sh.cwd, ...c.sh.frames.map((f) => f.cwd)].some((p3) => p3 === m.at || p3.startsWith(m.at + "/"))) {
    c.err(`umount: ${m.at}: target is busy.
`);
    return 32;
  }
  const n = c.vfs.get(m.at);
  const p = find(Y2, m.dev);
  p.tree = n.c;
  p.meta = { mode: n.mode, u: n.u, g: n.g };
  Object.assign(n, m.hide ?? { c: /* @__PURE__ */ new Map() });
  Y2.mounts = Y2.mounts.filter((x) => x !== m);
  c.sh.note("unmounted", m.at);
};
cmds.findmnt = (c) => {
  const Y2 = Yd(c);
  if (c.args.includes("--verify")) {
    let bad = 0;
    for (const e of fstab(c.vfs)) {
      const E = [];
      if (!e.fs) E.push("[E] parse error: not enough fields");
      else {
        if (!find(Y2, e.dev) && !/^(tmpfs|none|proc|\/swap)/.test(e.dev)) E.push(`[E] unreachable on boot required source: ${e.dev}`);
        if (e.at !== "none" && !c.vfs.exists(e.at)) E.push("[E] unreachable on boot required target: No such file or directory");
      }
      if (E.length) {
        bad += E.length;
        c.out(`${e.at ?? e.dev}
   ${E.join("\n   ")}
`);
      }
    }
    c.out(bad ? `
0 parse errors, ${bad} error${bad > 1 ? "s" : ""}, 0 warnings
` : "Success, no errors or warnings detected\n");
    c.sh.note("fstab-checked", bad);
    return +!!bad;
  }
  const a = c.args.find((x) => x[0] !== "-");
  const L2 = Y2.mounts.filter((m) => !a || m.at === c.abs(a) || "/dev/" + m.dev === a);
  if (!L2.length) return 1;
  c.out(table([["TARGET", "SOURCE", "FSTYPE", "OPTIONS"], ...L2.map((m) => [m.at, "/dev/" + m.dev, find(Y2, m.dev).fs, "rw,relatime"])]));
};
cmds.swapon = (c) => {
  if (c.args.includes("--show") || !c.args.length) c.out("NAME      TYPE SIZE USED PRIO\n/swap.img file   2G   0B   -2\n");
};
cmds.truncate = (c) => {
  const [o, r] = opts(c, "s:c", { "size:": "s" });
  if (o.s === void 0) throw new Usage("truncate: you must specify either '--size' or '--reference'\nTry 'truncate --help' for more information.");
  const m = /^(\d+)([KMG]?)$/.exec(o.s);
  if (!m) {
    c.err(`truncate: Invalid number: '${o.s}'
`);
    return 1;
  }
  const b = m[1] * { "": 1, K: 1024, M: 1048576, G: 1073741824 }[m[2]];
  for (const f of r) {
    const p = c.abs(f);
    if (!c.vfs.tryGet(p, { who: c.who })) c.vfs.write(p, "", c.who);
    const n = c.vfs.get(p, { who: c.who });
    if (!c.vfs.can(n, "w", c.who)) throw new FSErr("EACCES", p);
    if (b < 4e6) {
      n.data = n.data.slice(0, b).padEnd(b, "\0");
      delete n.fake;
    } else n.fake = b;
    n.m = c.sh.now();
    c.vfs.changed("write", p);
    c.sh.note("truncated", p);
  }
};
cmds.lsof = (c) => {
  const Y2 = Yd(c);
  const a = c.args.join(" ");
  const L2 = [];
  const add2 = (cmd, pid2, user, fd, type, size3, node2, name) => L2.push([cmd.slice(0, 9), pid2, user, fd, type, size3, node2, name]);
  if (/-i/.test(a)) {
    const port = +/:(\d+)/.exec(a)?.[1];
    for (const x of c.sh.net.listen) if (!port || x.port === port) add2(x.name, x.pid ?? 1, c.sh.procs.get(x.pid)?.user ?? "root", "6u", "IPv4", "0t0", x.proto.toUpperCase(), `${x.addr === "0.0.0.0" ? "*" : x.addr}:${x.port} (LISTEN)`);
    if (!root2(c)) L2.splice(0, 99, ...L2.filter((x) => x[2] === c.who.name));
  } else {
    const only2 = c.args.find((x) => x[0] === "/");
    for (const o of Y2.open) {
      const s2 = Y2.state[(o.unit ?? "").replace(/(\.service)?$/, ".service")];
      if (!s2?.pid && !o.pid) continue;
      if (/\+L1/.test(a) && !o.dead) continue;
      if (only2 && !o.path.startsWith(only2)) continue;
      if (o.pid && !c.sh.procs.get(o.pid)) continue;
      add2(s2?.name ?? c.sh.procs.get(o.pid)?.name ?? o.unit, s2?.pid ?? o.pid, c.sh.procs.get(s2?.pid ?? o.pid)?.user ?? "root", "3w", "REG", String(o.node?.fake ?? 4096), "131" + o.path.length * 97, o.path + (o.dead ? " (deleted)" : ""));
    }
    if (!root2(c)) L2.splice(0, 99);
  }
  if (!L2.length) {
    c.sh.note("lsof", a);
    return 1;
  }
  c.out(table([["COMMAND", "PID", "USER", "FD", "TYPE", "SIZE/OFF", "NODE", "NAME"], ...L2], [1, 3, 5]));
  c.sh.note("lsof", a);
};
cmds.fuser = (c) => {
  const Y2 = Yd(c);
  const p = c.args.find((x) => x[0] === "/");
  const mm = c.args.some((x) => /^-\w*m/.test(x));
  const H2 = Y2.open.filter((o) => (o.path === p || mm && o.path.startsWith(p + "/")) && (!o.pid || c.sh.procs.get(o.pid)));
  if (!H2.length) return 1;
  c.out(`${p}: ${H2.map((o) => Y2.st((o.unit ?? "") + ".service").pid ?? o.pid).join(" ")}
`);
};

// src/core/commands-ops.js
var pad4 = (s2, n) => String(s2).padStart(n);
var padr4 = (s2, n) => String(s2).padEnd(n);
var root3 = (c) => c.who.name === "root";
var Y = (c) => c.vfs.sys;
var table2 = (rows, right = []) => {
  const w2 = [];
  rows.forEach((r) => r.forEach((v, i) => {
    w2[i] = Math.max(w2[i] ?? 0, String(v).length);
  }));
  return rows.map((r) => r.map((v, i) => right.includes(i) ? pad4(v, w2[i]) : i === r.length - 1 ? v : padr4(v, w2[i])).join(" ") + "\n").join("");
};
var DB = (c) => Y(c)?.pkgs;
var oldApt = cmds.apt;
var oldDpkg = cmds.dpkg;
var LOCK = "E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?\n";
var sources = (V) => {
  const L2 = [];
  const rd = (p) => {
    const t = V.tryGet(p)?.data;
    if (t == null) return;
    t.split("\n").forEach((l, i) => {
      const m = /^deb\s+(?:\[([^\]]*)\]\s+)?(\S+)\s+(\S+)\s*(.*)$/.exec(l.trim());
      if (m) L2.push({ file: p, line: i + 1, opt: m[1] ?? "", url: m[2], suite: m[3] });
    });
  };
  rd("/etc/apt/sources.list");
  for (const k of [...V.tryGet("/etc/apt/sources.list.d")?.c?.keys() ?? []].sort()) if (k.endsWith(".list")) rd("/etc/apt/sources.list.d/" + k);
  return L2;
};
var need = (D, p, S3 = /* @__PURE__ */ new Set()) => {
  for (const d of D[p]?.deps ?? []) if (!S3.has(d)) {
    S3.add(d);
    need(D, d, S3);
  }
  return S3;
};
var has = (D, p) => D[p]?.st === "ii";
var upg = (D) => Object.keys(D).filter((p) => has(D, p) && D[p].cand && D[p].cand !== D[p].ver);
var orphans = (D) => {
  const keep = /* @__PURE__ */ new Set();
  for (const p of Object.keys(D)) if (has(D, p) && !D[p].auto) {
    keep.add(p);
    need(D, p, keep);
  }
  return Object.keys(D).filter((p) => has(D, p) && D[p].auto && !keep.has(p));
};
var put = (c, D, p, ver) => {
  const x = D[p];
  x.st = "ii";
  x.ver = ver ?? x.cand ?? x.ver;
  for (const f of x.files ?? []) {
    const n = c.vfs.tryGet(f);
    if (!n || x.bad === f) c.vfs.put(f, { data: "ELF" + p, bin: true, mode: 493 });
  }
  if (x.bad) delete x.bad;
  for (const [f, t] of Object.entries(x.conf ?? {})) if (!c.vfs.exists(f)) c.vfs.put(f, { data: t });
  c.sh.missing.delete(p);
  (c.sh.installed ??= /* @__PURE__ */ new Set()).add(p);
  const l = c.vfs.tryGet("/var/log/dpkg.log");
  if (l) l.data += `${strftime("%F %T", c.sh.now())} status installed ${p}:amd64 ${x.ver}
`;
};
var drop = (c, D, p, purge) => {
  const x = D[p];
  x.st = purge || !Object.keys(x.conf ?? {}).length ? "un" : "rc";
  for (const f of x.files ?? []) if (c.vfs.exists(f)) c.vfs.remove(f, null);
  if (purge) {
    for (const f of Object.keys(x.conf ?? {})) if (c.vfs.exists(f)) c.vfs.remove(f, null);
  }
  if (x.unit) {
    Y(c).stop(x.unit);
  }
};
cmds.apt = async (c) => {
  const D = DB(c);
  if (!D) return oldApt(c);
  const [o, r] = opts(c, "yqsVf", { yes: "y", installed: "I", upgradable: "U", reinstall: "R", purge: "P", "dry-run": "s", simulate: "s", "only-upgrade": "O", "fix-broken": "f" });
  let [act, ...N3] = r;
  const slow = async (ms) => {
    if (c.tty) await c.wait(ms);
  };
  if (!act) return oldApt(c);
  if (["install", "remove", "purge", "upgrade", "full-upgrade", "dist-upgrade", "autoremove", "clean", "autoclean"].includes(act) && !root3(c) && !o.s) {
    c.err(LOCK);
    return 100;
  }
  const HEAD2 = "Reading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\n";
  const sure = async () => o.y || /^(y|yes|)$/i.test((await c.term.ask("Do you want to continue? [Y/n] ")).trim());
  if (act === "update") {
    if (!root3(c)) {
      c.err("Reading package lists... Done\nE: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)\nE: Unable to lock directory /var/lib/apt/lists/\n");
      return 100;
    }
    let bad = 0, i = 0;
    const E = [];
    for (const s2 of sources(c.vfs)) {
      i++;
      const dead = !/ubuntu\.test|harbourline\.lab/.test(s2.url);
      const key = /signed-by=(\S+)/.exec(s2.opt)?.[1];
      const nokey = /harbourline\.lab/.test(s2.url) && !(key && c.vfs.exists(key));
      c.out(`${dead ? "Err" : nokey ? "Err" : "Hit"}:${i} ${s2.url} ${s2.suite} ${dead ? "Release\n  404  Not Found" : nokey ? "InRelease\n  The following signatures could not be verified because the public key is not available: NO_PUBKEY 7F0CEB10" : "InRelease"}
`);
      await slow(180);
      if (dead) E.push(`E: The repository '${s2.url} ${s2.suite} Release' no longer has a Release file.
N: Updating from such a repository can't be done securely, and is therefore disabled by default.
`);
      if (nokey) E.push(`E: The repository '${s2.url} ${s2.suite} InRelease' is not signed.
`);
      if (dead || nokey) bad++;
    }
    c.out("Reading package lists... Done\n");
    if (bad) {
      c.err(E.join(""));
      c.sh.note("apt", "update-failed");
      return 100;
    }
    for (const p of Object.values(D)) if (p.later) {
      Object.assign(p, p.later);
      delete p.later;
    }
    const n = upg(D).length;
    c.out(`Building dependency tree... Done
Reading state information... Done
${n ? `${n} packages can be upgraded. Run 'apt list --upgradable' to see them.` : "All packages are up to date."}
`);
    Y(c).fresh = true;
    c.sh.note("apt", "update");
    return 0;
  }
  if (act === "list") {
    const L2 = Object.keys(D).sort().filter((p) => (o.U ? upg(D).includes(p) : o.I ? has(D, p) : true) && (!N3.length || N3.some((g) => new RegExp("^" + g.replace(/\*/g, ".*") + "$").test(p))));
    c.out("Listing... Done\n" + L2.map((p) => {
      const x = D[p];
      const u = upg(D).includes(p);
      return `${c.tty ? C.grn + p + C.r : p}/${x.from ?? "noble"}${u ? "" : has(D, p) ? ",now" : ""} ${x.cand ?? x.ver} amd64${u ? ` [upgradable from: ${x.ver}]` : has(D, p) ? ` [installed${x.auto ? ",automatic" : ""}]` : ""}
`;
    }).join(""));
    c.sh.note("apt", "list");
    return 0;
  }
  if (act === "show") {
    const x = D[N3[0]];
    if (!x) {
      c.err(`N: Unable to locate package ${N3[0]}
E: No packages found
`);
      return 100;
    }
    c.out(`Package: ${N3[0]}
Version: ${x.cand ?? x.ver}
Priority: optional
Section: ${x.from ?? "noble"}/main
Installed-Size: ${(x.kb ?? 200) * 3} kB
${x.deps?.length ? `Depends: ${x.deps.join(", ")}
` : ""}Homepage: https://example.com/${N3[0]}
Download-Size: ${x.kb ?? 200} kB
APT-Sources: http://archive.ubuntu.test/ubuntu ${x.from ?? "noble"}/main amd64 Packages
Description: ${x.d}

`);
    return 0;
  }
  if (act === "policy") return cmds["apt-cache"]({ ...c, args: ["policy", ...N3] });
  if (act === "search") {
    c.out("Sorting... Done\nFull Text Search... Done\n" + Object.entries(D).filter(([k, x]) => (k + x.d).toLowerCase().includes((N3[0] ?? "").toLowerCase())).map(([k, x]) => `${k}/${x.from ?? "noble"} ${x.cand ?? x.ver} amd64${has(D, k) ? " [installed]" : ""}
  ${x.d}

`).join(""));
    c.sh.note("apt", "search");
    return 0;
  }
  if (act === "clean" || act === "autoclean") {
    c.sh.note("apt", "clean");
    return 0;
  }
  if (/upgrade$/.test(act)) {
    const all = upg(D), held = all.filter((p) => D[p].hold), L2 = all.filter((p) => !D[p].hold);
    c.out(`Reading package lists... Done
Building dependency tree... Done
Calculating upgrade... Done
${held.length ? `The following packages have been kept back:
  ${held.join(" ")}
` : ""}${L2.length ? `The following packages will be upgraded:
  ${L2.join(" ")}
` : ""}${L2.length} upgraded, 0 newly installed, 0 to remove and ${held.length} not upgraded.
`);
    if (!L2.length || o.s) return 0;
    if (!await sure()) {
      c.out("Abort.\n");
      return 1;
    }
    for (const p of L2) {
      c.out(`Preparing to unpack .../${p}_${D[p].cand}_amd64.deb ...
Unpacking ${p} (${D[p].cand}) over (${D[p].ver}) ...
Setting up ${p} (${D[p].cand}) ...
`);
      await slow(200);
      const b = D[p].bad;
      put(c, D, p);
      D[p].bad = b;
      if (/^linux-image|^libc6/.test(p)) {
        c.vfs.put("/var/run/reboot-required", { data: "*** System restart required ***\n" });
        const f = c.vfs.tryGet("/var/run/reboot-required.pkgs");
        c.vfs.put("/var/run/reboot-required.pkgs", { data: (f?.data ?? "") + p + "\n" });
      }
    }
    c.sh.note("apt", "upgrade");
    return 0;
  }
  if (act === "install") {
    c.out(HEAD2);
    const want = [];
    for (const x of N3) {
      const [p] = x.split("=");
      if (!D[p]) {
        c.err(`E: Unable to locate package ${p}
`);
        return 100;
      }
      if (D[p].hold && has(D, p)) {
        c.err("E: Held packages were changed and -y was used without --allow-change-held-packages.\n");
        return 100;
      }
      if (has(D, p) && !o.R && !(D[p].cand && D[p].cand !== D[p].ver)) {
        c.out(`${p} is already the newest version (${D[p].ver}).
`);
        D[p].auto = false;
        continue;
      }
      want.push(p);
    }
    const extra = [...new Set(want.flatMap((p) => [...need(D, p)]))].filter((p) => !has(D, p) && !want.includes(p));
    if (!want.length) {
      c.out("0 upgraded, 0 newly installed, 0 to remove.\n");
      return 0;
    }
    const fresh = [...want.filter((p) => !has(D, p)), ...extra];
    if (extra.length) c.out(`The following additional packages will be installed:
  ${extra.join(" ")}
`);
    if (fresh.length) c.out(`The following NEW packages will be installed:
  ${fresh.join(" ")}
`);
    c.out(`${want.length - want.filter((p) => !has(D, p)).length} ${o.R ? "reinstalled" : "upgraded"}, ${fresh.length} newly installed, 0 to remove.
`);
    if (o.s) return 0;
    if (extra.length && !await sure()) {
      c.out("Abort.\n");
      return 1;
    }
    for (const p of [...extra, ...want]) {
      c.out(`Unpacking ${p} (${D[p].cand ?? D[p].ver}) ...
Setting up ${p} (${D[p].cand ?? D[p].ver}) ...
`);
      await slow(240);
      put(c, D, p);
      D[p].auto = extra.includes(p);
      c.sh.note("pkg-installed", p);
    }
    c.sh.note("apt", "install");
    return 0;
  }
  if (act === "remove" || act === "purge" || act === "autoremove") {
    c.out(HEAD2);
    const pg = act === "purge" || o.P;
    const L2 = act === "autoremove" ? orphans(D) : N3.filter((p) => {
      if (!D[p]) {
        c.err(`E: Unable to locate package ${p}
`);
        return false;
      }
      if (has(D, p) || pg && D[p].st === "rc") return true;
      c.out(`Package '${p}' is not installed, so not removed
`);
      return false;
    });
    const rdep = act === "autoremove" ? [] : Object.keys(D).filter((p) => has(D, p) && !L2.includes(p) && (D[p].deps ?? []).some((x) => L2.includes(x)));
    const all = [...L2, ...rdep];
    if (all.length) c.out(`The following packages will be REMOVED:
  ${all.map((p) => p + (pg ? "*" : "")).join(" ")}
`);
    c.out(`0 upgraded, 0 newly installed, ${all.length} to remove.
`);
    if (!all.length || o.s) return 0;
    if (!await sure()) {
      c.out("Abort.\n");
      return 1;
    }
    for (const p of all) {
      c.out(`Removing ${p} (${D[p].ver}) ...
${pg ? `Purging configuration files for ${p} (${D[p].ver}) ...
` : ""}`);
      await slow(160);
      drop(c, D, p, pg);
      c.sh.note("pkg-removed", p);
    }
    const O = orphans(D);
    if (O.length && act !== "autoremove") c.out(`The following packages were automatically installed and are no longer required:
  ${O.join(" ")}
Use 'sudo apt autoremove' to remove them.
`);
    c.sh.note("apt", act);
    return 0;
  }
  c.err(`E: Invalid operation ${act}
`);
  return 100;
};
cmds["apt-get"] = cmds.apt;
cmds["apt-cache"] = (c) => {
  const D = DB(c) ?? {};
  const [a, ...N3] = c.args;
  if (a === "policy") {
    for (const p of N3) {
      const x = D[p];
      if (!x) continue;
      c.out(`${p}:
  Installed: ${has(D, p) ? x.ver : "(none)"}
  Candidate: ${x.hold ? x.ver : x.cand ?? x.ver}
  Version table:
     ${x.cand ?? x.ver} 500
        500 http://archive.ubuntu.test/ubuntu ${x.from ?? "noble"}/main amd64 Packages
${has(D, p) ? ` *** ${x.ver} 100
        100 /var/lib/dpkg/status
` : ""}`);
    }
    c.sh.note("apt-policy", N3[0] ?? "");
    return 0;
  }
  if (a === "depends" || a === "rdepends") {
    const p = N3[0];
    c.out(p + "\n" + (a === "depends" ? D[p]?.deps ?? [] : Object.keys(D).filter((k) => D[k].deps?.includes(p))).map((x) => `  ${a === "depends" ? "Depends: " : ""}${x}
`).join(""));
    return 0;
  }
  if (a === "search" || a === "show") return cmds.apt({ ...c, args: [a, ...N3] });
  throw new Usage("Usage: apt-cache [options] command\n\n  policy - show versions and where they come from\n  depends - what a package needs\n  rdepends - what needs this package", 100);
};
cmds["apt-mark"] = (c) => {
  const D = DB(c) ?? {};
  const [a, ...N3] = c.args;
  if (a === "showhold") {
    c.out(Object.keys(D).filter((p) => D[p].hold).map((p) => p + "\n").join(""));
    return 0;
  }
  if (a === "showauto" || a === "showmanual") {
    c.out(Object.keys(D).filter((p) => has(D, p) && !!D[p].auto === (a === "showauto")).sort().map((p) => p + "\n").join(""));
    return 0;
  }
  if (!root3(c)) {
    c.err(LOCK);
    return 100;
  }
  for (const p of N3) {
    if (!D[p]) {
      c.err(`E: Unable to locate package ${p}
`);
      return 100;
    }
    if (a === "hold") {
      D[p].hold = true;
      c.out(`${p} set on hold.
`);
    } else if (a === "unhold") {
      D[p].hold = false;
      c.out(`Canceled hold on ${p}.
`);
    } else if (a === "auto" || a === "manual") {
      D[p].auto = a === "auto";
      c.out(`${p} set to ${a === "auto" ? "automatically" : "manually"} installed.
`);
    }
  }
  c.sh.note("apt-mark", a);
};
cmds.dpkg = (c) => {
  const D = DB(c);
  if (!D) return oldDpkg(c);
  const [o, r] = opts(c, "lLSVsi", { list: "l", listfiles: "L", search: "S", verify: "V", status: "s", install: "i" }, { code: 2 });
  if (o.l) {
    const L2 = Object.keys(D).sort().filter((p) => ["ii", "rc"].includes(D[p].st) && (!r.length || r.some((g) => new RegExp("^" + g.replace(/\*/g, ".*") + "$").test(p))));
    if (!L2.length) {
      c.err(`dpkg-query: no packages found matching ${r[0]}
`);
      return 1;
    }
    c.out("Desired=Unknown/Install/Remove/Purge/Hold\n| Status=Not/Inst/Conf-files/Unpacked/halF-conf/Half-inst/trig-aWait/Trig-pend\n|/ Err?=(none)/Reinst-required (Status,Err: uppercase=bad)\n" + table2([["||/ Name", "Version", "Architecture", "Description"], ["+++-=================", "==================", "============", "================================"], ...L2.map((p) => [`${D[p].hold ? "hi" : D[p].st}  ${p}`, D[p].ver, "amd64", D[p].d])]));
    c.sh.note("dpkg-l");
    return 0;
  }
  if (o.L) {
    for (const p of r) {
      if (!D[p] || !has(D, p)) {
        c.err(`dpkg-query: package '${p}' is not installed
`);
        return 1;
      }
      c.out(["/.", ...D[p].files ?? [], `/usr/share/doc/${p}`, ...Object.keys(D[p].conf ?? {})].join("\n") + "\n");
    }
    return 0;
  }
  if (o.S) {
    let code = 0;
    for (const f of r) {
      const n = basename(f);
      const H2 = Object.keys(D).flatMap((p) => (D[p].files ?? []).filter((x) => x === f || x.replace(/^\/usr/, "") === f || !f.includes("/") && x.includes(n)).map((x) => `${p}: ${x}`));
      if (H2.length) c.out(H2.join("\n") + "\n");
      else {
        c.err(`dpkg-query: no path found matching pattern ${f}
`);
        code = 1;
      }
    }
    c.sh.note("dpkg-S");
    return code;
  }
  if (o.V) {
    let bad = 0;
    for (const p of r.length ? r : Object.keys(D)) if (has(D, p) && D[p].bad) {
      c.out(`??5??????   ${D[p].bad}
`);
      bad = 1;
    }
    c.sh.note("dpkg-V");
    return bad;
  }
  if (o.s) {
    const p = r[0];
    if (!D[p]) {
      c.err(`dpkg-query: package '${p}' is not installed and no information is available
`);
      return 1;
    }
    c.out(`Package: ${p}
Status: ${D[p].hold ? "hold" : "install"} ok ${has(D, p) ? "installed" : "config-files"}
Architecture: amd64
Version: ${D[p].ver}
Description: ${D[p].d}
`);
    return 0;
  }
  c.err("dpkg: error: need an action option\n\nType dpkg --help for help about installing and deinstalling packages [*];\nUse 'apt' or 'aptitude' for user-friendly package management;\n");
  return 2;
};
var parts2 = (y) => y.disks.flatMap((d) => (d.lvm ? [] : [d]).concat(d.parts));
var GB = 1048576;
var lv = (y) => y.lvm ??= { pv: [], vg: {}, lv: [] };
var size = (s2) => {
  const m = /^\+?([\d.]+)([kKmMgGtT]?)$/.exec(s2 ?? "");
  return m ? Math.round(m[1] * { k: 1, m: 1024, g: GB, t: GB * 1024, "": 1024 }[m[2].toLowerCase()]) : NaN;
};
var g2 = (kb) => kb >= GB ? (kb / GB).toFixed(2).replace(/\.00$/, ".00") + "g" : (kb / 1024).toFixed(2) + "m";
var vgOf = (y, v) => {
  const L2 = lv(y);
  const tot = L2.pv.filter((p) => p.vg === v).reduce((a, p) => a + p.kb, 0);
  const used = L2.lv.filter((x) => x.vg === v).reduce((a, x) => a + x.kb, 0);
  return { tot, free: tot - used };
};
var lvm = (f) => (c) => {
  if (!root3(c)) {
    c.err("  WARNING: Running as a non-root user. Functionality may be unavailable.\n  /run/lock/lvm/P_global:aux: open failed: Permission denied\n");
    return 5;
  }
  return f(c, Y(c), lv(Y(c)));
};
var findDev = (y, dev) => {
  const n = dev.replace(/^\/dev\//, "");
  return lv(y).lv.find((x) => `${x.vg}/${x.name}` === n || `mapper/${x.vg}-${x.name}` === n || /^UUID=/.test(dev) && x.uuid === dev.slice(5)) ?? null;
};
cmds.pvcreate = lvm((c, y, L2) => {
  let code = 0;
  for (const d of c.args.filter((x) => x[0] === "/")) {
    const p = parts2(y).find((x) => "/dev/" + x.name === d);
    if (!p) {
      c.err(`  No device found for ${d}.
`);
      code = 5;
      continue;
    }
    if (p.parts?.length || y.mounts.some((m) => m.dev === p.name) || L2.pv.some((x) => x.dev === p.name)) {
      c.err(`  Cannot use ${d}: ${L2.pv.some((x) => x.dev === p.name) ? "it is already a physical volume" : p.parts?.length ? "device is partitioned" : "device is in use"}
`);
      code = 5;
      continue;
    }
    L2.pv.push({ dev: p.name, kb: p.kb - 4096, vg: null });
    p.fs = "LVM2_member";
    c.out(`  Physical volume "${d}" successfully created.
`);
    c.sh.note("pvcreate", p.name);
  }
  return code;
});
cmds.vgcreate = lvm((c, y, L2) => {
  const [v, ...D] = c.args;
  if (L2.vg[v]) {
    c.err(`  A volume group called ${v} already exists.
`);
    return 5;
  }
  if (!D.length) {
    c.err("  No command with matching syntax recognised.  Run 'vgcreate --help' for more information.\n");
    return 3;
  }
  L2.vg[v] = {};
  return cmds.vgextend({ ...c, args: [v, ...D], _new: true });
});
cmds.vgextend = lvm((c, y, L2) => {
  const [v, ...D] = c.args;
  if (!L2.vg[v]) {
    c.err(`  Volume group "${v}" not found
  Cannot process volume group ${v}
`);
    return 5;
  }
  for (const d of D) {
    let p = L2.pv.find((x) => "/dev/" + x.dev === d);
    if (!p) {
      const r = cmds.pvcreate({ ...c, name: "pvcreate", args: [d] });
      if (r) return r;
      p = L2.pv.find((x) => "/dev/" + x.dev === d);
    }
    if (!p) {
      c.err(`  Device ${d} not found.
`);
      return 5;
    }
    if (p.vg) {
      c.err(`  Physical volume '${d}' is already in volume group '${p.vg}'
`);
      return 5;
    }
    p.vg = v;
  }
  c.out(`  Volume group "${v}" successfully ${c._new ? "created" : "extended"}
`);
  c.sh.note("vg", v);
});
cmds.lvcreate = lvm((c, y, L2) => {
  const [o, r] = opts(c, "L:l:n:", { "size:": "L", "extents:": "l", "name:": "n" });
  const v = r[0];
  if (!L2.vg[v]) {
    c.err(`  Volume group "${v ?? ""}" not found
`);
    return 5;
  }
  const f = vgOf(y, v).free;
  const kb = o.l ? /^(\d+)%(FREE|VG)$/.test(o.l) ? Math.floor(f * parseInt(o.l) / 100) : +o.l * 4096 : size(o.L);
  if (!(kb > 0)) {
    c.err("  Please specify either size or extents.\n");
    return 3;
  }
  if (kb > f) {
    c.err(`  Volume group "${v}" has insufficient free space (${Math.floor(f / 4096)} extents): ${Math.ceil(kb / 4096)} required.
`);
    return 5;
  }
  const n = o.n ?? "lvol" + L2.lv.length;
  if (L2.lv.some((x2) => x2.vg === v && x2.name === n)) {
    c.err(`  Logical Volume "${n}" already exists in volume group "${v}"
`);
    return 5;
  }
  const x = { name: n, vg: v, kb, size: g2(kb) };
  L2.lv.push(x);
  c.vfs.put(`/dev/${v}/${n}`, { data: "", mode: 432, group: "disk" });
  c.out(`  Logical volume "${n}" created.
`);
  c.sh.note("lvcreate", n);
});
var grow = (c, x) => {
  if (!x.fs) {
    c.err(`resize2fs: Bad magic number in super-block while trying to open /dev/${x.vg}/${x.name}
`);
    return 1;
  }
  x.fskb = x.kb;
  c.out(`resize2fs 1.47.0 (5-Feb-2023)
Filesystem at /dev/mapper/${x.vg}-${x.name} is mounted; on-line resizing required
The filesystem on /dev/mapper/${x.vg}-${x.name} is now ${Math.round(x.kb / 4)} (4k) blocks long.

`);
  c.sh.note("resize2fs", x.name);
  return 0;
};
cmds.lvextend = lvm((c, y, L2) => {
  const [o, r] = opts(c, "L:l:r", { "size:": "L", "extents:": "l", resizefs: "r" });
  const x = findDev(y, r[0] ?? "") ?? L2.lv.find((z) => `${z.vg}/${z.name}` === r[0]);
  if (!x) {
    c.err(`  Failed to find logical volume "${(r[0] ?? "").replace("/dev/", "")}"
`);
    return 5;
  }
  const f = vgOf(y, x.vg).free;
  const m = /^(\+?)(\d+)%(FREE|VG)$/.exec(o.l ?? "");
  const add2 = m ? Math.floor(f * m[2] / 100) : o.L ? o.L[0] === "+" ? size(o.L) : size(o.L) - x.kb : NaN;
  if (!(add2 > 0)) {
    c.err(Number.isNaN(add2) ? "  Please specify a size.\n" : "  New size given is not larger than existing size\n");
    return 3;
  }
  if (add2 > f) {
    c.err(`  Insufficient free space: ${Math.ceil(add2 / 4096)} extents needed, but only ${Math.floor(f / 4096)} available
`);
    return 5;
  }
  const was = x.kb;
  x.kb += add2;
  x.size = g2(x.kb);
  x.fskb ??= was;
  c.out(`  Size of logical volume ${x.vg}/${x.name} changed from ${g2(was)} to ${g2(x.kb)}.
  Logical volume ${x.vg}/${x.name} successfully resized.
`);
  c.sh.note("lvextend", x.name);
  if (o.r) return grow(c, x);
});
cmds.resize2fs = (c) => {
  if (!root3(c)) {
    c.err("open: Permission denied while opening device\n");
    return 1;
  }
  const x = findDev(Y(c), c.args[0] ?? "");
  if (!x) {
    c.err(`open: No such file or directory while opening ${c.args[0] ?? ""}
`);
    return 1;
  }
  if (x.fskb === x.kb) {
    c.out("resize2fs 1.47.0 (5-Feb-2023)\nThe filesystem is already that big.  Nothing to do!\n");
    return 0;
  }
  return grow(c, x);
};
cmds.lvremove = lvm(async (c, y, L2) => {
  const [o, r] = opts(c, "fy");
  const x = findDev(y, r[0] ?? "");
  if (!x) {
    c.err("  Failed to find logical volume\n");
    return 5;
  }
  if (y.mounts.some((m) => m.dev === `${x.vg}/${x.name}`)) {
    c.err(`  Logical volume ${x.vg}/${x.name} contains a filesystem in use.
`);
    return 5;
  }
  if (!o.f && !o.y && !/^y/i.test(await c.term.ask(`Do you really want to remove active logical volume ${x.vg}/${x.name}? [y/n]: `))) return 5;
  L2.lv = L2.lv.filter((z) => z !== x);
  c.out(`  Logical volume "${x.name}" successfully removed.
`);
});
cmds.pvs = lvm((c, y, L2) => {
  c.out(table2([["  PV", "VG", "Fmt", "Attr", "PSize", "PFree"], ...L2.pv.map((p) => {
    const mine = L2.pv.filter((x) => x.vg === p.vg);
    const f = p.vg ? vgOf(y, p.vg).free : p.kb;
    const last2 = mine.at(-1) === p;
    return ["  /dev/" + p.dev, p.vg ?? "", "lvm2", "a--", g2(p.kb), g2(p.vg ? last2 ? Math.min(p.kb, f) : Math.max(0, f - mine.slice(mine.indexOf(p) + 1).reduce((a, x) => a + x.kb, 0)) : p.kb)];
  })], [4, 5]));
  c.sh.note("lvm-look");
});
cmds.pvdisplay = cmds.pvs;
cmds.vgs = lvm((c, y, L2) => {
  c.out(table2([["  VG", "#PV", "#LV", "#SN", "Attr", "VSize", "VFree"], ...Object.keys(L2.vg).map((v) => ["  " + v, L2.pv.filter((p) => p.vg === v).length, L2.lv.filter((x) => x.vg === v).length, 0, "wz--n-", g2(vgOf(y, v).tot), g2(vgOf(y, v).free)])], [1, 2, 3, 5, 6]));
  c.sh.note("lvm-look");
});
cmds.vgdisplay = cmds.vgs;
cmds.lvs = lvm((c, y, L2) => {
  c.out(table2([["  LV", "VG", "Attr", "LSize"], ...L2.lv.map((x) => ["  " + x.name, x.vg, "-wi-ao----", g2(x.kb)])], [3]));
  c.sh.note("lvm-look");
});
cmds.lvdisplay = cmds.lvs;
cmds.fallocate = (c) => {
  const [o, r] = opts(c, "l:", { "length:": "l" });
  const kb = size(o.l);
  if (!r[0] || !(kb > 0)) throw new Usage("Usage: fallocate -l length file");
  const p = c.abs(r[0]);
  c.vfs.write(p, "", c.who);
  c.vfs.get(p).fake = kb * 1024;
  c.sh.note("fallocate", p);
};
cmds.mkswap = (c) => {
  const p = c.abs(c.args.at(-1) ?? "");
  const n = c.vfs.tryGet(p);
  if (!root3(c)) {
    c.err(`mkswap: cannot open ${p}: Permission denied
`);
    return 1;
  }
  if (!n) {
    c.err(`mkswap: cannot open ${p}: No such file or directory
`);
    return 1;
  }
  if (n.mode & 63) c.err(`mkswap: ${p}: insecure permissions ${n.mode.toString(8).padStart(4, "0")}, fix with: chmod 0600 ${p}
`);
  if (!n.fake) {
    c.err("mkswap: error: swap area needs to be at least 40 KiB\n");
    return 1;
  }
  n.swap = true;
  c.out(`Setting up swapspace version 1, size = ${human(n.fake)} (${n.fake - 4096} bytes)
no label, UUID=0a6d2c1e-55b1-4a0c-9d5e-7f3b1c2a9e10
`);
  c.sh.note("mkswap", p);
};
cmds.swapon = (c) => {
  const y = Y(c);
  const S3 = y.swap ??= [{ name: "/swap.img", kb: 2 * GB }];
  const a = c.args.find((x) => x[0] !== "-");
  if (c.args.includes("--show") || !c.args.length) {
    if (S3.length) c.out(table2([["NAME", "TYPE", "SIZE", "USED", "PRIO"], ...S3.map((s2, i) => [s2.name, "file", human(s2.kb * 1024), "0B", String(-2 - i)])], [2, 3, 4]));
    return 0;
  }
  if (!root3(c)) {
    c.err(`swapon: ${a}: swapon failed: Operation not permitted
`);
    return 255;
  }
  if (c.args.includes("-a")) return 0;
  if (!a) throw new Usage("Usage: swapon [options] [file]");
  const p = c.abs(a), n = c.vfs.tryGet(p);
  if (!n) {
    c.err(`swapon: cannot open ${p}: No such file or directory
`);
    return 255;
  }
  if (!n.swap) {
    c.err(`swapon: ${p}: read swap header failed
`);
    return 255;
  }
  if (n.mode & 63) c.err(`swapon: ${p}: insecure permissions ${n.mode.toString(8).padStart(4, "0")}, 0600 suggested.
`);
  S3.push({ name: p, kb: n.fake / 1024 });
  c.sh.note("swapon", p);
};
cmds.swapoff = (c) => {
  const y = Y(c);
  y.swap = (y.swap ?? [{ name: "/swap.img", kb: 2 * GB }]).filter((s2) => s2.name !== c.abs(c.args[0] ?? ""));
};
cmds["fsck.ext4"] = (c) => {
  const d = c.args.find((x) => x[0] === "/");
  const y = Y(c);
  const n = (d ?? "").replace("/dev/", "");
  if (y.mounts.some((m) => m.dev === n) && !c.args.includes("-n")) {
    c.err(`e2fsck 1.47.0 (5-Feb-2023)
${d} is mounted.
e2fsck: Cannot continue, aborting.
`);
    return 8;
  }
  c.out(`e2fsck 1.47.0 (5-Feb-2023)
${d}: clean, 11812/6553600 files, 512004/26214400 blocks
`);
  c.sh.note("fsck", n);
};
cmds.fsck = cmds["fsck.ext4"];
function netplan(V) {
  const o = {};
  const d = V.tryGet("/etc/netplan");
  let err = null;
  for (const k of [...d?.c?.keys() ?? []].sort()) {
    if (!/\.yaml$/.test(k)) continue;
    const st2 = [];
    let list2 = null;
    for (const [i, raw] of d.c.get(k).data.split("\n").entries()) {
      if (/\t/.test(raw)) {
        err = `/etc/netplan/${k}:${i + 1}:1: Invalid YAML: tabs are not allowed for indent:
${raw}
^`;
        break;
      }
      const l = raw.replace(/#.*/, "");
      if (!l.trim()) continue;
      const ind = l.search(/\S/);
      while (st2.length && st2.at(-1)[0] >= ind && !(l.trim()[0] === "-" && st2.at(-1)[0] === ind)) st2.pop();
      const m = /^\s*(-\s+)?([\w.-]+):\s*(.*)$/.exec(l), li = /^\s*-\s+(\S.*)$/.exec(l);
      const path = st2.map((x) => x[1]).join(".");
      if (li && !m) {
        (o[path] ??= []).push(li[1].trim().replace(/["']/g, ""));
        continue;
      }
      if (!m) {
        err = `/etc/netplan/${k}:${i + 1}:${ind + 1}: Invalid YAML: did not find expected key:
${raw}
${" ".repeat(ind)}^`;
        break;
      }
      if (m[3] === "") st2.push([ind + (m[1]?.length ?? 0), m[2]]);
      else {
        const v = m[3].trim().replace(/^["']|["']$/g, "");
        const full3 = [...st2.map((x) => x[1]), m[2]].join(".");
        o[full3] = /^\[.*\]$/.test(v) ? v.slice(1, -1).split(",").map((x) => x.trim().replace(/["']/g, "")) : v;
        if (m[1] && !st2.some((x) => x[0] > ind)) st2.push([ind + 1, ""]);
      }
    }
    void list2;
  }
  const I = {};
  for (const [k, v] of Object.entries(o)) {
    const m = /^network\.ethernets\.([\w]+)\.(.*)$/.exec(k);
    if (!m) continue;
    const x = I[m[1]] ??= {};
    if (m[2] === "addresses") x.addr = [].concat(v);
    else if (m[2] === "nameservers.addresses") x.dns = [].concat(v);
    else if (m[2] === "dhcp4") x.dhcp = v === "true" || v === "yes";
    else if (/routes.*via$/.test(m[2])) x.gw = v;
    else if (/routes.*to$/.test(m[2])) x.to = v;
    else if (m[2] === "gateway4") x.gw = v;
  }
  return { I, err };
}
var nl = (y) => y.nics;
var applyNet = (c, y) => {
  const { I, err } = netplan(c.vfs);
  if (err) return err;
  for (const [n, x] of Object.entries(I)) {
    for (const a of x.addr ?? []) if (!/^\d+\.\d+\.\d+\.\d+\/\d+$/.test(a)) return `/etc/netplan: address '${a}' is missing /prefixlength`;
    const N3 = nl(y).find((z) => z.name === n);
    if (N3) {
      N3.addr = x.dhcp ? N3.dhcp ?? N3.addr : x.addr ?? [];
      N3.up = true;
    }
    if (x.gw) y.gw = x.gw;
    if (x.dns) y.dns = x.dns;
  }
  return null;
};
var reach = (y) => !y.gw || y.gw === y.goodgw;
var oldIp = cmds.ip;
var oldPing = cmds.ping;
cmds.netplan = async (c) => {
  const y = Y(c);
  const [a] = c.args;
  if (!y.nics) throw new Usage("netplan: this server is not managed by netplan");
  if (a === "get") {
    for (const k of [...c.vfs.get("/etc/netplan").c.keys()]) c.out(c.vfs.read("/etc/netplan/" + k, c.who));
    return 0;
  }
  if (!["apply", "try", "generate", "status"].includes(a)) throw new Usage("usage: /usr/sbin/netplan  [-h] [--debug]  ...\n\nNetwork configuration in YAML\n\n  apply     use the new settings now\n  try       use them, and go back by itself if you do not confirm\n  generate  only check the files\n  get       show them");
  if (!root3(c)) {
    c.err("Permission denied: you must be root.\n");
    return 1;
  }
  const { err } = netplan(c.vfs);
  if (err) {
    c.err(err + "\n");
    c.sh.note("netplan-error");
    return 78;
  }
  if (a === "generate") {
    c.sh.note("netplan", "generate");
    return 0;
  }
  const was = { nics: structuredClone(y.nics), gw: y.gw, dns: y.dns };
  const e = applyNet(c, y);
  if (e) {
    Object.assign(y, was);
    c.err(e + "\n");
    return 78;
  }
  if (a === "try") {
    const k = await c.term.ask("Do you want to keep these settings?\n\nPress ENTER before the timeout to accept the new configuration\n\nChanges will revert in 120 seconds ");
    if (k) Object.assign(y, was);
    else c.out("Configuration accepted.\n");
  }
  c.sh.note("netplan", a);
};
cmds.ip = (c) => {
  const y = Y(c);
  if (!y?.nics) return oldIp(c);
  const a = c.args.filter((x) => x[0] !== "-"), br = c.args.some((x) => /^-br/.test(x));
  const [ob, act] = a;
  const N3 = [{ name: "lo", addr: ["127.0.0.1/8"], up: true, mac: "00:00:00:00:00:00" }, ...y.nics];
  const bcast = (x) => x.replace(/\d+\/\d+$/, "255");
  if (/^a/.test(ob ?? "")) {
    if (["add", "del"].includes(act)) {
      if (!root3(c)) {
        c.err("RTNETLINK answers: Operation not permitted\n");
        return 2;
      }
      const n = y.nics.find((z) => z.name === a[a.indexOf("dev") + 1]);
      if (!n) {
        c.err(`Cannot find device "${a[a.indexOf("dev") + 1] ?? ""}"
`);
        return 1;
      }
      if (act === "add") n.addr = [...n.addr ?? [], a[2]];
      else n.addr = n.addr.filter((x) => x !== a[2]);
      c.sh.note("ip-" + act, a[2]);
      return 0;
    }
    const only2 = a.find((x) => N3.some((n) => n.name === x));
    c.out(N3.filter((n) => !only2 || n.name === only2).map((n, i) => br ? `${padr4(n.name, 16)} ${padr4(n.name === "lo" ? "UNKNOWN" : n.up ? "UP" : "DOWN", 14)} ${(n.addr ?? []).join(" ")} 
` : `${N3.indexOf(n) + 1}: ${n.name}: <${n.name === "lo" ? "LOOPBACK,UP,LOWER_UP" : n.up ? "BROADCAST,MULTICAST,UP,LOWER_UP" : "BROADCAST,MULTICAST"}> mtu ${n.name === "lo" ? 65536 : 1500} qdisc ${n.up ? "fq_codel" : "noop"} state ${n.name === "lo" ? "UNKNOWN" : n.up ? "UP" : "DOWN"} group default qlen 1000
    link/${n.name === "lo" ? "loopback" : "ether"} ${n.mac} brd ff:ff:ff:ff:ff:ff
${(n.addr ?? []).map((x) => `    inet ${x}${n.name === "lo" ? "" : " brd " + bcast(x)} scope ${n.name === "lo" ? "host" : "global"} ${n.name}
       valid_lft forever preferred_lft forever
`).join("")}`).join(""));
    c.sh.note("ip-a");
    return 0;
  }
  if (/^r/.test(ob ?? "")) {
    if (act === "add" || act === "replace" || act === "del") {
      if (!root3(c)) {
        c.err("RTNETLINK answers: Operation not permitted\n");
        return 2;
      }
      const v = a[a.indexOf("via") + 1];
      if (a[2] === "default") {
        y.gw = act === "del" ? null : v;
      }
      c.sh.note("ip-route", y.gw ?? "");
      return 0;
    }
    c.out((y.gw ? `default via ${y.gw} dev eth0 proto static 
` : "") + y.nics.filter((n) => n.up).flatMap((n) => (n.addr ?? []).map((x) => `${x.replace(/\d+\/(\d+)$/, "0/$1")} dev ${n.name} proto kernel scope link src ${x.split("/")[0]} 
`)).join(""));
    c.sh.note("ip-r");
    return 0;
  }
  if (/^l/.test(ob ?? "") && act === "set") {
    if (!root3(c)) {
      c.err("RTNETLINK answers: Operation not permitted\n");
      return 2;
    }
    const n = y.nics.find((z) => a.includes(z.name));
    if (n) n.up = a.includes("up");
    return 0;
  }
  return oldIp(c);
};
var nameOk = (c) => {
  const y = Y(c);
  return !y?.dns || y.dns.includes(y.gooddns);
};
for (const k of ["dig", "host", "nslookup", "curl", "wget", "ssh"]) {
  const old = cmds[k];
  cmds[k] = (c) => {
    if (nameOk(c)) return old(c);
    const h2 = c.args.find((x) => /[a-z]/i.test(x) && x[0] !== "-" && x[0] !== "+") ?? "";
    const n = h2.replace(/^\w+:\/\//, "").replace(/^.*@/, "").split(/[/:]/)[0];
    const inHosts = (c.vfs.tryGet("/etc/hosts")?.data ?? "").split("\n").some((l) => l.replace(/#.*/, "").split(/\s+/).slice(1).includes(n));
    if (/^[\d.]+$/.test(n) || inHosts && !["dig", "host", "nslookup"].includes(k) || n === "localhost") return old(c);
    if (k === "dig") {
      c.out(`;; communications error to ${Y(c).dns[0]}#53: timed out

; <<>> DiG 9.18.28 <<>> ${n}
;; no servers could be reached
`);
      return 9;
    }
    c.err({ curl: `curl: (6) Could not resolve host: ${n}
`, wget: `wget: unable to resolve host address '${n}'
`, host: ";; connection timed out; no servers could be reached\n", nslookup: ";; connection timed out; no servers could be reached\n", ssh: `ssh: Could not resolve hostname ${n}: Temporary failure in name resolution
` }[k]);
    c.sh.note("dns-failed", n);
    return 1;
  };
}
cmds.ping = async (c) => {
  const y = Y(c);
  if (!y?.nics) return oldPing(c);
  const h2 = c.args.filter((x) => x[0] !== "-").find((x) => /[.a-z]/.test(x)) ?? "";
  const byIp = /^[\d.]+$/.test(h2);
  const hosts = (c.vfs.tryGet("/etc/hosts")?.data ?? "").split("\n").map((l) => l.replace(/#.*/, "").trim().split(/\s+/)).find((w2) => w2.slice(1).includes(h2));
  if (!byIp && !hosts && !nameOk(c)) {
    c.err(`ping: ${h2}: Temporary failure in name resolution
`);
    c.sh.note("dns-failed", h2);
    return 2;
  }
  const ip = byIp ? h2 : hosts?.[0] ?? c.sh.net.dns?.[h2];
  const local = ip && (ip.startsWith("127.") || y.nics.some((n) => n.up && (n.addr ?? []).some((a) => a.split(".").slice(0, 3).join(".") === ip.split(".").slice(0, 3).join("."))));
  if (ip && !local && !reach(y)) {
    c.out(`PING ${h2} (${ip}) 56(84) bytes of data.
`);
    await c.wait(300);
    c.out(`From ${y.nics[0].addr[0].split("/")[0]} icmp_seq=1 Destination Host Unreachable

--- ${h2} ping statistics ---
1 packets transmitted, 0 received, +1 errors, 100% packet loss, time 0ms
`);
    return 1;
  }
  if (hosts && c.sh.net.dns) c.sh.net.dns[h2] ??= ip;
  return oldPing(c);
};
cmds.resolvectl = (c) => {
  const y = Y(c);
  const [a, h2] = c.args;
  if (a === "query") {
    if (!nameOk(c)) {
      c.err(`${h2}: resolve call failed: All attempts to contact name servers or networks failed
`);
      return 1;
    }
    const ip = c.sh.net.dns?.[h2];
    if (!ip) {
      c.err(`${h2}: resolve call failed: Name '${h2}' not found
`);
      return 1;
    }
    c.out(`${h2}: ${ip}  -- link: eth0
`);
    return 0;
  }
  c.out(`Global
         Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported
  resolv.conf mode: stub

Link 2 (eth0)
    Current Scopes: DNS
Current DNS Server: ${y?.dns?.[0] ?? "10.20.4.2"}
       DNS Servers: ${(y?.dns ?? ["10.20.4.2"]).join(" ")}
        DNS Domain: harbourline.lab
`);
  c.sh.note("resolvectl");
};
var SVC = { ssh: 22, openssh: 22, http: 80, https: 443, "nginx http": 80, smtp: 25, "nginx full": "80,443" };
cmds.ufw = async (c) => {
  const y = Y(c);
  const F3 = y.fw ??= { on: false, inn: "deny", out: "allow", rules: [] };
  const a = c.args.join(" ").replace(/^--force\s+/, "").trim();
  if (!root3(c)) {
    c.err("ERROR: You need to be root to run this script\n");
    return 1;
  }
  let m;
  const fmt = (r) => [r.to, r.act + (r.v6 ? "" : ""), r.from];
  if (/^status/.test(a)) {
    if (!F3.on) {
      c.out("Status: inactive\n");
      return 0;
    }
    c.out(`Status: active
${/verbose/.test(a) ? `Logging: on (low)
Default: ${F3.inn} (incoming), ${F3.out} (outgoing), disabled (routed)
New profiles: skip
` : ""}
` + (F3.rules.length ? table2([.../numbered/.test(a) ? [["     To", "Action", "From"], ["     --", "------", "----"]] : [["To", "Action", "From"], ["--", "------", "----"]], ...F3.rules.map((r, i) => {
      const x = fmt(r);
      return [(/numbered/.test(a) ? `[${pad4(i + 1, 2)}] ` : "") + padr4(x[0], 26), padr4(x[1], 11), x[2]];
    })]) : ""));
    c.sh.note("ufw-status");
    return 0;
  }
  if (a === "enable") {
    const ssh = F3.rules.some((r) => /^22(\/tcp)?$/.test(r.to) && /ALLOW|LIMIT/.test(r.act));
    if (c.sh.frames.length || c.tty) {
      const k = /--force/.test(c.args.join(" ")) ? "y" : await c.term.ask("Command may disrupt existing ssh connections. Proceed with operation (y|n)? ");
      if (!/^y/i.test(k)) {
        c.out("Aborted\n");
        return 0;
      }
    }
    F3.on = true;
    c.out("Firewall is active and enabled on system startup\n");
    c.sh.note("ufw-on", ssh ? "safe" : "locked");
    return 0;
  }
  if (a === "disable") {
    F3.on = false;
    c.out("Firewall stopped and disabled on system startup\n");
    return 0;
  }
  if (a === "reset") {
    y.fw = null;
    c.out("Resetting all rules to installed defaults.\n");
    return 0;
  }
  if (m = /^default (allow|deny|reject)(?: (incoming|outgoing))?$/.exec(a)) {
    F3[m[2] === "outgoing" ? "out" : "inn"] = m[1];
    c.out(`Default ${m[2] ?? "incoming"} policy changed to '${m[1]}'
(be sure to update your rules accordingly)
`);
    return 0;
  }
  if (m = /^delete (\d+)$/.exec(a)) {
    const r = F3.rules[m[1] - 1];
    if (!r) {
      c.err("ERROR: Could not find rule '" + m[1] + "'\n");
      return 1;
    }
    if (!/^y/i.test(await c.term.ask(`Deleting:
 ${r.act.toLowerCase().replace(" in", "")} ${r.to}
Proceed with operation (y|n)? `))) return 0;
    F3.rules.splice(m[1] - 1, 1);
    c.out("Rule deleted\n");
    c.sh.note("ufw-rule");
    return 0;
  }
  const del = /^delete /.test(a);
  const s2 = a.replace(/^delete /, "");
  if (m = /^(allow|deny|reject|limit)(?: in)?\s+(?:from (\S+)(?: to any)?(?: port (\d+))?(?: proto (\w+))?|"?([\w ]+?|\d+(?:\/\w+)?)"?)$/i.exec(s2)) {
    let to = m[2] ? m[3] ? m[3] + (m[4] ? "/" + m[4] : "") : "Anywhere" : m[5];
    const k = String(to).toLowerCase();
    if (SVC[k]) to = SVC[k] + "/tcp";
    else if (!/^\d+(\/(tcp|udp))?$|^Anywhere$/.test(to)) {
      c.err("ERROR: Could not find a profile matching '" + to + "'\n");
      return 1;
    }
    const r = { to: String(to), act: m[1].toUpperCase() + " IN", from: m[2] && m[2] !== "any" ? m[2] : "Anywhere" };
    if (del) {
      const i = F3.rules.findIndex((x) => x.to.replace("/tcp", "") === r.to.replace("/tcp", "") && x.act === r.act && x.from === r.from);
      if (i < 0) {
        c.out("Could not delete non-existent rule\n");
        return 1;
      }
      F3.rules.splice(i, 1);
      c.out("Rule deleted\n");
    } else if (F3.rules.some((x) => x.to === r.to && x.act === r.act && x.from === r.from)) c.out("Skipping adding existing rule\n");
    else {
      F3.rules.push(r);
      c.out(F3.on ? "Rule added\n" : "Rules updated\n");
    }
    c.sh.note("ufw-rule");
    return 0;
  }
  c.err("ERROR: Invalid syntax\n\nUsage: ufw COMMAND\n\n enable, disable, status [verbose|numbered], allow PORT, deny PORT, limit PORT,\n allow from ADDRESS to any port PORT, delete RULE|NUMBER, default deny incoming\n");
  return 1;
};
var SYSCTL = { "kernel.hostname": "", "kernel.kptr_restrict": "1", "kernel.dmesg_restrict": "1", "kernel.randomize_va_space": "2", "net.ipv4.ip_forward": "0", "net.ipv4.conf.all.accept_redirects": "1", "net.ipv4.conf.all.rp_filter": "2", "net.ipv4.tcp_syncookies": "1", "net.ipv4.icmp_echo_ignore_broadcasts": "1", "vm.swappiness": "60", "vm.overcommit_memory": "0", "fs.file-max": "9223372036854775807", "fs.protected_symlinks": "1", "fs.suid_dumpable": "2" };
cmds.sysctl = (c) => {
  const y = Y(c);
  const K2 = y.ctl ??= { ...SYSCTL, "kernel.hostname": c.sh.host };
  const [o, r] = opts(c, "awnp", { all: "a", write: "w", system: "S", load: "p" });
  const set = (k, v) => {
    if (!(k in K2)) {
      c.err(`sysctl: cannot stat /proc/sys/${k.replace(/\./g, "/")}: No such file or directory
`);
      return 1;
    }
    K2[k] = v;
    c.out(`${k} = ${v}
`);
    return 0;
  };
  if (o.a) {
    c.out(Object.keys(K2).sort().map((k) => `${k} = ${K2[k]}
`).join(""));
    c.sh.note("sysctl", "a");
    return 0;
  }
  if (o.S || o.p) {
    if (!root3(c)) {
      c.err("sysctl: permission denied\n");
      return 1;
    }
    const F3 = o.S ? [...[...c.vfs.tryGet("/etc/sysctl.d")?.c?.keys() ?? []].sort().map((x) => "/etc/sysctl.d/" + x), "/etc/sysctl.conf"] : [c.abs(r[0] ?? "/etc/sysctl.conf")];
    for (const f of F3) {
      const t = c.vfs.tryGet(f)?.data;
      if (t == null) continue;
      if (o.S) c.out(`* Applying ${f} ...
`);
      for (const l of t.split("\n")) {
        const m = /^\s*([\w.]+)\s*=\s*(\S+)/.exec(l);
        if (m && l.trim()[0] !== "#") set(m[1], m[2]);
      }
    }
    c.sh.note("sysctl", "load");
    return 0;
  }
  let code = 0;
  for (const x of r) {
    const m = /^([\w.]+)=(.*)$/.exec(x);
    if (m) {
      if (!root3(c)) {
        c.err(`sysctl: permission denied on key "${m[1]}"
`);
        code = 1;
        continue;
      }
      code = set(m[1], m[2]) || code;
      c.sh.note("sysctl", "w");
    } else if (x in K2) c.out(o.n ? K2[x] + "\n" : `${x} = ${K2[x]}
`);
    else {
      c.err(`sysctl: cannot stat /proc/sys/${x.replace(/\./g, "/")}: No such file or directory
`);
      code = 1;
    }
  }
  return code;
};
var MODS = { ext4: [1138688, 2], jbd2: [208896, 1, "ext4"], virtio_net: [118784, 0], virtio_blk: [40960, 3], nf_tables: [385024, 120], usb_storage: [90112, 0], floppy: [131072, 0], pcspkr: [12288, 0] };
cmds.lsmod = (c) => {
  const M = Y(c).mods ??= { ...MODS };
  c.out("Module                  Size  Used by\n" + Object.entries(M).map(([k, [s2, u, b]]) => `${padr4(k, 20)} ${pad4(s2, 8)}  ${u}${b ? " " + b : ""}
`).join(""));
  c.sh.note("lsmod");
};
cmds.modprobe = (c) => {
  const M = Y(c).mods ??= { ...MODS };
  const [o, r] = opts(c, "rv");
  if (!root3(c)) {
    c.err(`modprobe: ERROR: could not ${o.r ? "remove" : "insert"} '${r[0]}': Operation not permitted
`);
    return 1;
  }
  const n = r[0];
  if (o.r) {
    if (!M[n]) {
      c.err(`modprobe: FATAL: Module ${n} is not loaded.
`);
      return 1;
    }
    if (M[n][1]) {
      c.err(`modprobe: FATAL: Module ${n} is in use.
`);
      return 1;
    }
    delete M[n];
    c.sh.note("mod-out", n);
    return 0;
  }
  if (M[n]) return 0;
  const bl = [...c.vfs.tryGet("/etc/modprobe.d")?.c?.values() ?? []].some((f) => new RegExp(`^install ${n} /bin/(false|true)`, "m").test(f.data));
  if (bl) {
    c.err(`modprobe: ERROR: ../libkmod/libkmod-module.c:1047 command_do() Error running install command '/bin/false' for module ${n}: retcode 1
modprobe: ERROR: could not insert '${n}': Invalid argument
`);
    c.sh.note("mod-blocked", n);
    return 1;
  }
  if (!{ ...MODS, dccp: 1, sctp: 1, cramfs: 1, wireguard: 1 }[n]) {
    c.err(`modprobe: FATAL: Module ${n} not found in directory /lib/modules/6.8.0-49-generic
`);
    return 1;
  }
  M[n] = [94208, 0];
  c.sh.note("mod-in", n);
};
cmds.rmmod = (c) => cmds.modprobe({ ...c, args: ["-r", ...c.args] });
cmds.modinfo = (c) => {
  const n = c.args[0];
  c.out(`filename:       /lib/modules/6.8.0-49-generic/kernel/${n}.ko.zst
license:        GPL
description:    ${{ usb_storage: "USB Mass Storage driver for Linux", ext4: "Fourth Extended Filesystem", floppy: "Floppy disk driver", wireguard: "WireGuard secure network tunnel" }[n] ?? n}
name:           ${n}
vermagic:       6.8.0-49-generic SMP preempt mod_unload
`);
};
cmds["update-grub"] = (c) => {
  if (!root3(c)) {
    c.err("grub-mkconfig: You must run this as root\n");
    return 1;
  }
  const g = c.vfs.tryGet("/etc/default/grub")?.data ?? "";
  const v = (k) => new RegExp(`^${k}=["']?([^"'\\n]*)`, "m").exec(g)?.[1] ?? "";
  const L2 = `Sourcing file \`/etc/default/grub'
Generating grub configuration file ...
Found linux image: /boot/vmlinuz-6.8.0-49-generic
Found initrd image: /boot/initrd.img-6.8.0-49-generic
Found linux image: /boot/vmlinuz-6.8.0-48-generic
Found initrd image: /boot/initrd.img-6.8.0-48-generic
done
`;
  c.err(L2);
  c.vfs.put("/boot/grub/grub.cfg", { data: `# DO NOT EDIT THIS FILE. It is made by update-grub from /etc/default/grub
set timeout=${v("GRUB_TIMEOUT")}
menuentry 'Ubuntu' {
	linux /boot/vmlinuz-6.8.0-49-generic root=UUID=3f0c8a52-91d7-4c1e-8b5a-6e2f1d0a7c44 ro ${v("GRUB_CMDLINE_LINUX_DEFAULT")}
	initrd /boot/initrd.img-6.8.0-49-generic
}
menuentry 'Ubuntu, with Linux 6.8.0-48-generic' {
	linux /boot/vmlinuz-6.8.0-48-generic root=UUID=3f0c8a52-91d7-4c1e-8b5a-6e2f1d0a7c44 ro
}
`, mode: 292 });
  c.sh.note("update-grub");
};
var load = (c) => {
  const y = Y(c);
  const L2 = c.sh.procs.list;
  const cpu = L2.reduce((s2, p) => s2 + p.cpu, 0) / 100;
  const io = L2.filter((p) => p.stat[0] === "D").length;
  const a = cpu + io + 0.08;
  return [a, y?.load5 ?? a * 0.96, y?.load15 ?? a * 0.9];
};
var oldUp = cmds.uptime;
cmds.uptime = (c) => {
  if (!Y(c)?.perf) return oldUp(c);
  c.out(` ${strftime("%T", c.sh.now())} up 41 days,  6:12,  2 users,  load average: ${load(c).map((x) => x.toFixed(2)).join(", ")}
`);
};
var memo = (c) => {
  const L2 = c.sh.procs.list;
  const used = 38e4 + L2.reduce((s2, p) => s2 + p.rss, 0);
  const tot = 4001280;
  const cache = Math.max(12e4, Math.min(1139316, tot - used - 9e4));
  return { tot, used: Math.min(used, tot - 6e4), cache, free: Math.max(41e3, tot - used - cache), sw: Y(c).swused ?? 0 };
};
var oldFree = cmds.free;
cmds.free = (c) => {
  if (!Y(c)?.perf) return oldFree(c);
  const [o] = opts(c, "hmgbs:");
  const f = o.h ? (k) => human(k * 1024).replace(/([KMG])$/, "$1i") : o.m ? (k) => Math.round(k / 1024) : o.g ? (k) => Math.round(k / 1048576) : (k) => k;
  const m = memo(c);
  c.out(`               total        used        free      shared  buff/cache   available
Mem:    ${[m.tot, m.used, m.free, 21044, m.cache, m.free + Math.round(m.cache * 0.8)].map((k) => pad4(f(k), 12)).join("")}
Swap:   ${[2097148, m.sw, 2097148 - m.sw].map((k) => pad4(f(k), 12)).join("")}
`);
};
PERF.get = (c) => {
  const b = c.sh.procs.list.filter((p) => p.stat[0] === "D").length;
  return { l: load(c), m: memo(c), wa: b ? Math.min(60, 22 * b + 14) : 0.1 };
};
var jit = (x, k = 0.08) => Math.max(0, x * (1 + (Math.random() - 0.5) * k));
cmds.vmstat = async (c) => {
  const [n = "1", t = n === "1" && !c.args.length ? "1" : "5"] = c.args.filter((x) => /^\d+$/.test(x));
  const cnt = c.args.length ? +t : 1;
  c.out("procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------\n r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu\n");
  for (let i = 0; i < cnt; i++) {
    const L2 = c.sh.procs.list, m = memo(c);
    const cpu = Math.min(100, L2.reduce((s2, p) => s2 + p.cpu, 0) / 4), b = L2.filter((p) => p.stat[0] === "D").length;
    const io = L2.reduce((s2, p) => s2 + (p.wr ?? 0), 0);
    const wa = b ? Math.min(60, 22 * b + 14) : 0;
    const us = Math.round(Math.min(cpu * 0.85, 100 - wa));
    const sy = Math.round(Math.min(cpu * 0.15 + 1, 100 - wa - us));
    c.out(` ${pad4(Math.max(1, Math.round(cpu / 25)), 1)}  ${b} ${pad4(m.sw, 6)} ${pad4(m.free, 6)} ${pad4(18204, 6)} ${pad4(m.cache, 6)} ${pad4(m.sw ? 180 : 0, 4)} ${pad4(m.sw ? 412 : 0, 4)} ${pad4(Math.round(jit(io * 0.1 + 4)), 5)} ${pad4(Math.round(jit(io + 20)), 5)} ${pad4(Math.round(jit(900)), 4)} ${pad4(Math.round(jit(1800)), 4)} ${pad4(us, 2)} ${pad4(sy, 2)} ${pad4(Math.max(0, 100 - us - sy - wa), 2)} ${pad4(wa, 2)}  0  0
`);
    if (i < cnt - 1) await c.wait(+n * 1e3);
  }
  c.sh.note("vmstat");
};
cmds.iostat = (c) => {
  const L2 = c.sh.procs.list;
  const P2 = {};
  for (const p of L2) if (p.wr) P2[p.disk ? p.dev ?? "vdb" : p.dev ?? "vdb"] = (P2[p.dev ?? "vdb"] ?? 0) + p.wr;
  const b = L2.filter((p) => p.stat[0] === "D").length;
  c.out(`Linux 6.8.0-49-generic (${c.sh.host}) 	${strftime("%m/%d/%Y", c.sh.now())} 	_x86_64_	(4 CPU)

avg-cpu:  %user   %nice %system %iowait  %steal   %idle
          ${pad4((b ? 6.1 : 3.2).toFixed(2), 5)}    0.00    1.84   ${pad4((b ? 38.4 : 0.3).toFixed(2), 5)}    0.00   ${pad4((b ? 53.66 : 94.66).toFixed(2), 5)}

` + table2([["Device", "r/s", "rkB/s", "w/s", "wkB/s", "w_await", "%util"], ...(Y(c)?.disks ?? []).map((d) => {
    const w2 = P2[d.name] ?? 14;
    return [d.name, w2 > 1e3 ? "3.10" : "0.42", "18.20", (w2 / 118).toFixed(2), jit(w2).toFixed(2), w2 > 1e3 ? "91.40" : "0.88", w2 > 1e3 ? "98.70" : "0.60"];
  })], [1, 2, 3, 4, 5, 6]) + "\n");
  c.sh.note("iostat");
};
cmds.iotop = (c) => {
  if (!root3(c)) {
    c.err("Netlink error: Operation not permitted (os error 1)\n\nThe Linux Taskstats interface needs root. Try: sudo iotop -bon1\n");
    return 1;
  }
  const L2 = c.sh.procs.list.filter((p) => p.wr).sort((a, b) => b.wr - a.wr);
  c.out(`Total DISK READ:         0.00 B/s | Total DISK WRITE:  ${human(L2.reduce((s2, p) => s2 + p.wr, 0) * 1024)}/s
    TID  PRIO  USER     DISK READ  DISK WRITE  COMMAND
${L2.map((p) => `${pad4(p.pid, 7)} be/4 ${padr4(p.user.slice(0, 8), 8)}  0.00 B/s ${pad4(human(p.wr * 1024) + "/s", 11)}  ${p.cmd}
`).join("")}`);
  c.sh.note("iotop");
};
cmds.nproc = (c) => {
  c.out("4\n");
  c.sh.note("nproc");
};
cmds.renice = (c) => {
  const a = c.args.filter((x) => !["-n", "-p", "--priority"].includes(x));
  const n = +a[0];
  let code = 0;
  const L2 = a[1] === "-u" ? c.sh.procs.list.filter((p) => p.user === a[2]).map((p) => p.pid) : a.slice(1);
  if (Number.isNaN(n) || !L2.length) throw new Usage("Usage: renice [-n] priority [-p] pid...   or   renice [-n] priority -u user");
  for (const x of L2) {
    const p = c.sh.procs.get(x);
    if (!p) {
      c.err(`renice: failed to get priority for ${x} (process ID): No such process
`);
      code = 1;
      continue;
    }
    if (!root3(c) && (p.user !== c.who.name || n < p.ni)) {
      c.err(`renice: failed to set priority for ${p.pid} (process ID): ${p.user !== c.who.name ? "Operation not permitted" : "Permission denied"}
`);
      code = 1;
      continue;
    }
    c.out(`${p.pid} (process ID) old priority ${p.ni}, new priority ${n}
`);
    p.ni = n;
  }
  return code;
};
cmds.ionice = async (c) => {
  const [o, r] = opts(c, "c:n:p:", { "class:": "c", "pid:": "p" }, { stopAtFirst: true });
  if (!o.p && !r.length) {
    c.out("none: prio 4\n");
    return 0;
  }
  if (!o.p) return c.sh.invoke(r, c.io);
  const p = c.sh.procs.get(o.p);
  if (!p) {
    c.err(`ionice: ioprio_get failed: No such process
`);
    return 1;
  }
  if (o.c === void 0 && o.n === void 0) {
    c.out(p.idle ? "idle\n" : "none: prio 4\n");
    return 0;
  }
  if (!root3(c) && p.user !== c.who.name) {
    c.err("ionice: ioprio_set failed: Operation not permitted\n");
    return 1;
  }
  if (o.c === "3" || o.c === "idle") {
    p.idle = true;
    p.wr = Math.round((p.wr ?? 0) * 0.08);
    p.stat = "S";
  }
  c.sh.note("ionice", p.name);
};
cmds.strace = async (c) => {
  const [o, r] = opts(c, "p:fe:tTc");
  if (!o.p && !r.length) throw new Usage("strace: must have PROG [ARGS] or -p PID\nTry 'strace -h' for more information.");
  if (o.p) {
    const p = c.sh.procs.get(o.p);
    if (!p) {
      c.err(`strace: attach: ptrace(PTRACE_SEIZE, ${o.p}): No such process
`);
      return 1;
    }
    if (!root3(c) && p.user !== c.who.name) {
      c.err(`strace: attach: ptrace(PTRACE_SEIZE, ${o.p}): Operation not permitted
`);
      return 1;
    }
    c.err(`strace: Process ${o.p} attached
`);
    c.sh.note("strace", p.name);
    const L2 = p.trace ?? ["epoll_wait(8, [], 512, 5000) = 0"];
    try {
      for (let i = 0; i < 400; i++) {
        c.err(L2[i % L2.length] + "\n");
        await c.wait(p.trace ? 450 : 900);
      }
    } finally {
      c.err(`strace: Process ${o.p} detached
`);
    }
    return 0;
  }
  c.err(`execve("/usr/bin/${r[0]}", ["${r.join('", "')}"], 0x7ffd /* 24 vars */) = 0
openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3
openat(AT_FDCWD, "/lib/x86_64-linux-gnu/libc.so.6", O_RDONLY|O_CLOEXEC) = 3
`);
  for (const a of r.slice(1)) if (a[0] !== "-") c.err(`openat(AT_FDCWD, "${a}", O_RDONLY) = ${c.vfs.exists(c.abs(a)) ? 3 : "-1 ENOENT (No such file or directory)"}
`);
  c.sh.note("strace", r[0]);
  const x = await c.sh.invoke(r, c.io);
  c.err(`exit_group(${x}) = ?
+++ exited with ${x} +++
`);
  return x;
};
cmds.ulimit = (c) => {
  const a = c.args.join(" ");
  const U2 = c.sh.ul ??= { n: 1024 };
  const m = /-n (\d+)/.exec(a);
  if (m) {
    U2.n = +m[1];
    return 0;
  }
  if (/-n/.test(a)) c.out(U2.n + "\n");
  else if (/-a/.test(a)) c.out(`core file size              (blocks, -c) 0
open files                          (-n) ${U2.n}
max user processes                  (-u) 15489
stack size                  (kbytes, -s) 8192
virtual memory              (kbytes, -v) unlimited
`);
  else c.out("unlimited\n");
};
cmds.auditctl = (c) => {
  const y = Y(c);
  const [o] = opts(c, "w:p:k:lDW:");
  if (!root3(c)) {
    c.err("You must be root to run this program.\n");
    return 4;
  }
  const A2 = y.audit ??= [];
  if (o.l) {
    c.out(A2.length ? A2.map((r) => `-w ${r.path} -p ${r.p} -k ${r.k}
`).join("") : "No rules\n");
    return 0;
  }
  if (o.D) {
    y.audit = [];
    c.out("No rules\n");
    return 0;
  }
  if (o.w) {
    A2.push({ path: o.w, p: o.p ?? "rwxa", k: o.k ?? "(null)" });
    c.sh.note("audit-rule", o.w);
    return 0;
  }
  throw new Usage("usage: auditctl [options]\n    -w path      watch a file\n    -p [r|w|x|a] which kinds of access\n    -k key       a name to search for later\n    -l           list the rules");
};
cmds.augenrules = (c) => {
  const y = Y(c);
  if (!root3(c)) {
    c.err("You must be root.\n");
    return 1;
  }
  y.audit = [];
  for (const [k, n] of [...c.vfs.tryGet("/etc/audit/rules.d")?.c ?? []].sort()) if (k.endsWith(".rules")) for (const l of n.data.split("\n")) {
    const m = /^\s*-w\s+(\S+)(?:\s+-p\s+(\w+))?(?:\s+-k\s+(\S+))?/.exec(l);
    if (m) y.audit.push({ path: m[1], p: m[2] ?? "rwxa", k: m[3] ?? "(null)" });
  }
  c.out(`enabled 1
failure 1
pid 688
rate_limit 0
backlog_limit 8192
lost 0
`);
  c.sh.note("augenrules", y.audit.length);
};
cmds.ausearch = (c) => {
  const y = Y(c);
  const [o] = opts(c, "k:if:m:", { "key:": "k", "file:": "f", "message:": "m", interpret: "i" }, { code: 1 });
  if (!root3(c)) {
    c.err("Error opening config file (Permission denied)\n");
    return 1;
  }
  const E = (y.auditlog ?? []).filter((e) => (!o.k || e.k === o.k) && (!o.f || e.path.includes(o.f)));
  if (!E.length) {
    c.out("<no matches>\n");
    return 1;
  }
  c.out(E.map((e) => `----
time->${strftime("%a %b %e %H:%M:%S %Y", e.t)}
type=PATH msg=audit(${Math.floor(e.t / 1e3)}.214:${e.n}): item=0 name="${e.path}" nametype=NORMAL
type=SYSCALL msg=audit(${Math.floor(e.t / 1e3)}.214:${e.n}): arch=x86_64 syscall=openat success=yes comm="${e.comm}" exe="${e.exe}" uid=${o.i ? e.user : e.uid} auid=${o.i ? e.auid : e.auidn} key="${e.k}"
`).join(""));
  c.sh.note("ausearch", o.k ?? "");
};
function auditHook(vfs) {
  vfs.on((t, p) => {
    const y = vfs.sys;
    for (const r of y?.audit ?? []) if (p === r.path || p.startsWith(r.path + "/")) {
      const L2 = y.auditlog ??= [];
      if (L2.at(-1)?.path === p && L2.at(-1).t > y.now() - 400) continue;
      const u = y.w.sh?.user?.name ?? "root";
      L2.push({ t: y.now(), path: p, k: r.k, n: 880 + L2.length, comm: vfs.by ?? { write: "tee", meta: "chmod", remove: "rm", move: "mv" }[t] ?? "bash", exe: vfs.by ? "/usr/sbin/" + vfs.by : "/usr/bin/bash", user: u, uid: y.users[u]?.uid ?? 0, auid: y.w.sh?.frames?.[0]?.user?.name ?? "learner", auidn: 1e3 });
    }
  });
}
cmds["fail2ban-client"] = (c) => {
  const y = Y(c);
  if (!root3(c)) {
    c.err(" ERROR  Permission denied to socket: /var/run/fail2ban/fail2ban.sock, (you must be root)\n");
    return 255;
  }
  if (!y.isActive("fail2ban.service")) {
    c.err(" ERROR  Failed to access socket path: /var/run/fail2ban/fail2ban.sock. Is fail2ban running?\n");
    return 255;
  }
  const J2 = y.jails ??= {};
  const conf = (c.vfs.tryGet("/etc/fail2ban/jail.local")?.data ?? "") + "\n" + [...c.vfs.tryGet("/etc/fail2ban/jail.d")?.c?.values() ?? []].map((n) => n.data).join("\n");
  const on3 = /\[sshd\][^[]*enabled\s*=\s*true/.test(conf);
  const max = +(/maxretry\s*=\s*(\d+)/.exec(conf)?.[1] ?? 5);
  if (on3 && !J2.sshd) {
    const N3 = {};
    for (const e of y.journal) {
      const m = /Failed password .* from (\S+)/.exec(e.msg);
      if (m) N3[m[1]] = (N3[m[1]] ?? 0) + 1;
    }
    J2.sshd = { fail: Object.values(N3).reduce((a2, x) => a2 + x, 0), ban: Object.keys(N3).filter((k2) => N3[k2] >= max) };
  }
  if (!on3) delete J2.sshd;
  const [a, j, k, ip] = c.args;
  if (a === "status" && !j) {
    c.out(`Status
|- Number of jail:	${Object.keys(J2).length}
\`- Jail list:	${Object.keys(J2).join(", ")}
`);
    return 0;
  }
  if (a === "status") {
    if (!J2[j]) {
      c.err(`Sorry but the jail '${j}' does not exist
`);
      return 255;
    }
    c.out(`Status for the jail: ${j}
|- Filter
|  |- Currently failed:	2
|  |- Total failed:	${J2[j].fail}
|  \`- Journal matches:	_SYSTEMD_UNIT=sshd.service + _COMM=sshd
\`- Actions
   |- Currently banned:	${J2[j].ban.length}
   |- Total banned:	${J2[j].ban.length}
   \`- Banned IP list:	${J2[j].ban.join(" ")}
`);
    c.sh.note("jail", j);
    return 0;
  }
  if (a === "set" && (k === "unbanip" || k === "banip")) {
    const L2 = J2[j]?.ban ?? [];
    if (k === "banip") {
      if (!L2.includes(ip)) L2.push(ip);
    } else J2[j].ban = L2.filter((x) => x !== ip);
    c.out("1\n");
    c.sh.note(k, ip);
    return 0;
  }
  if (a === "reload") {
    delete J2.sshd;
    c.out("OK\n");
    return 0;
  }
  c.err("Usage: fail2ban-client status [JAIL] | set JAIL unbanip IP | reload\n");
  return 255;
};
cmds.telnet = (c) => {
  const [h2, p = "23"] = c.args.filter((x) => x[0] !== "-");
  if (!h2) throw new Usage("Usage: telnet HOST [PORT]");
  const here = ["localhost", "127.0.0.1", c.sh.host].includes(h2);
  const ip = here ? "127.0.0.1" : c.sh.net.dns?.[h2] ?? h2;
  c.out(`Trying ${ip}...
`);
  const N3 = here ? c.sh.net : c.sh.net.remote?.[h2]?.net;
  if (!N3?.listen?.some((l) => l.port === +p)) {
    c.err("telnet: Unable to connect to remote host: Connection refused\n");
    return 1;
  }
  c.out(`Connected to ${h2}.
Escape character is '^]'.
`);
  if (+p === 23) c.out(`Ubuntu 24.04.1 LTS

${c.sh.host} login: 
[simulation] From here on, everybody on the network could read your name and your password.
`);
  else if (+p === 22) c.out("SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5\n");
  c.out("Connection closed by foreign host.\n");
  c.sh.note("telnet", p);
};
var AUDIT = [
  ["Services", "Login services without encryption", "An old login service without encryption is running (telnet)", (y) => y.isActive("telnetd.service")],
  ["Services", "Services that a server does not need", "The printing service runs on a server", (y) => y.isActive("cups.service")],
  ["File permissions", "Programs with the SUID bit", "Unknown program with the SUID bit in /usr/local or /opt", (y, V) => ["/usr/local", "/opt"].some((d) => [...V.descend(d, null)].some((x) => x.node.t === "f" && x.node.mode & 2048))],
  ["File permissions", "Files that everybody can change", "A file in /etc, /opt or /usr/local can be changed by everybody", (y, V) => ["/etc", "/opt", "/usr/local"].some((d) => [...V.descend(d, null)].some((x) => x.node.t === "f" && x.node.mode & 2))],
  ["SSH", "Login as root", "root may log in (PermitRootLogin)", (y) => String(y.sshd?.permitrootlogin ?? "yes") !== "no"],
  ["Banners", "Legal notice before the login", "No legal notice before the login (Banner)", (y) => !y.sshd?.banner || y.sshd.banner === "none"],
  ["Accounts", "Length of new passwords", "Short passwords are allowed (pwquality minlen)", (y, V) => !(+(/^\s*minlen\s*=\s*(\d+)/m.exec(V.tryGet("/etc/security/pwquality.conf")?.data ?? "")?.[1] ?? 8) >= 12)],
  ["Logging", "Watching important files", "Nobody watches the important files (auditd rules)", (y) => !y.audit?.length],
  ["Logging", "Protection against guessing", "Nothing blocks people who guess passwords (fail2ban)", (y, V) => !y.isActive("fail2ban.service") || !/\[sshd\][^[]*enabled\s*=\s*true/.test([V.tryGet("/etc/fail2ban/jail.local")?.data, ...[...V.tryGet("/etc/fail2ban/jail.d")?.c?.values() ?? []].map((n) => n.data)].join("\n"))]
];
cmds.lynis = async (c) => {
  const y = Y(c);
  if (c.args[0] !== "audit" || c.args[1] !== "system") {
    c.out("Usage: lynis audit system [--quick]\n\nLooks at the whole computer and says what could be safer. It changes nothing.\n");
    return c.args.length ? 1 : 0;
  }
  if (!root3(c)) {
    c.err("This program needs root to see everything: sudo lynis audit system\n");
    return 1;
  }
  const res2 = AUDIT.map(([g3, l, s2, f]) => [g3, s2, f(y, c.vfs), l]);
  c.out("[+] Checking this computer\n");
  let g = "";
  for (const [G2, , bad, l] of res2) {
    if (G2 !== g) {
      c.out(`
[+] ${G2}
------------------------------------
`);
      g = G2;
    }
    c.out(`  - ${l.padEnd(46)} [ ${bad ? C.red + "WARNING" + C.r : C.grn + "OK" + C.r} ]
`);
    await c.wait(120);
  }
  const W3 = res2.filter((r) => r[2]);
  const score = 94 - W3.length * 6;
  c.out(`
================================================================================

  Warnings (${W3.length}):
  ----------------------------
${W3.map(([, s2]) => `  ! ${s2}
`).join("") || "  Great, no warnings\n"}
  Hardening index : ${score} [${"#".repeat(Math.round(score / 5)).padEnd(20)}]
  Tests performed : ${AUDIT.length}
`);
  c.sh.note("lynis", score);
};
cmds.gpg = async (c) => {
  const [o, r] = opts(c, "cdo:r:eab", { symmetric: "c", decrypt: "d", "output:": "o", batch: "B", "passphrase:": "P", yes: "Y", "cipher-algo:": "A", version: "V" });
  if (o.V) {
    c.out("gpg (GnuPG) 2.4.4\n");
    return 0;
  }
  const f = r[0];
  if (!f || r.length > 1) {
    c.err(`gpg: ${f ? "too many arguments" : "no file given"}
Usage: gpg -c FILE, or gpg -o NEWFILE -d FILE.gpg
`);
    return 2;
  }
  const bytes = (n2) => n2.bin ? n2.data : unescape(encodeURIComponent(n2.data));
  if (o.c) {
    const n2 = c.vfs.get(c.abs(f), { who: c.who });
    c.vfs.read(c.abs(f), c.who);
    let p3 = o.P;
    if (!p3) {
      p3 = await c.term.ask("Enter passphrase: ", { secret: true });
      if (p3 !== await c.term.ask("Repeat passphrase: ", { secret: true })) {
        c.err("gpg: passphrases do not match\n");
        return 2;
      }
    }
    if (!p3) {
      c.err("gpg: no passphrase given\n");
      return 2;
    }
    const key2 = [...p3].reduce((a, x) => a * 31 + x.charCodeAt(0) >>> 0, 7);
    const b2 = bytes(n2);
    let s3 = "SIM-GPG1" + String.fromCharCode(key2 & 255, key2 >> 8 & 255);
    for (let i = 0, k = key2; i < b2.length; i++) {
      k = k * 1103515245 + 12345 >>> 0;
      s3 += String.fromCharCode(b2.charCodeAt(i) ^ k >> 16 & 255);
    }
    const out = c.abs(o.o ?? f + ".gpg");
    c.vfs.write(out, s3 + "\0", c.who, { bin: true, mode: 384 });
    c.sh.note("gpg", "locked");
    c.sh.note("wrote", out);
    return 0;
  }
  const n = c.vfs.get(c.abs(f), { who: c.who });
  if (!n.data.startsWith("SIM-GPG1")) {
    c.err("gpg: no valid OpenPGP data found.\ngpg: decrypt_message failed: Unknown system error\n");
    return 2;
  }
  const p = o.P ?? await c.term.ask("Enter passphrase: ", { secret: true });
  const key = [...p].reduce((a, x) => a * 31 + x.charCodeAt(0) >>> 0, 7);
  if (n.data.charCodeAt(8) !== (key & 255) || n.data.charCodeAt(9) !== (key >> 8 & 255)) {
    c.err("gpg: AES256.CFB encrypted data\ngpg: decryption failed: Bad session key\n");
    return 2;
  }
  let s2 = "";
  const b = n.data.slice(10, -1);
  for (let i = 0, k = key; i < b.length; i++) {
    k = k * 1103515245 + 12345 >>> 0;
    s2 += String.fromCharCode(b.charCodeAt(i) ^ k >> 16 & 255);
  }
  c.err("gpg: AES256.CFB encrypted data\ngpg: encrypted with 1 passphrase\n");
  const text = !/[\x00-\x08\x0e-\x1f]/.test(s2);
  const data2 = text ? decodeURIComponent(escape(s2)) : s2;
  if (o.o) {
    c.vfs.write(c.abs(o.o), data2, c.who, { bin: !text });
    c.sh.note("wrote", c.abs(o.o));
  } else c.out(data2);
  c.sh.note("gpg", "opened");
};

// src/core/services.js
var U = (d, unit, service, install = "multi-user.target", docs) => `[Unit]
Description=${d}
${docs ? `Documentation=${docs}
` : ""}${unit ? unit + "\n" : ""}
[Service]
${service}
${install ? `
[Install]
WantedBy=${install}
` : ""}`;
var T3 = (d, body) => `[Unit]
Description=${d}

[Timer]
${body}

[Install]
WantedBy=timers.target
`;
var BASE = {
  "ssh.service": [U("OpenBSD Secure Shell server", "After=network.target auditd.service", "EnvironmentFile=-/etc/default/ssh\nExecStartPre=/usr/sbin/sshd -t\nExecStart=/usr/sbin/sshd -D $SSHD_OPTS\nExecReload=/usr/sbin/sshd -t\nExecReload=/bin/kill -HUP $MAINPID\nKillMode=process\nRestart=on-failure\nType=notify", "multi-user.target", "man:sshd(8) man:sshd_config(5)"), 802, { id: "sshd", name: "sshd", cmd: "sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups", check: (Y2) => {
    const E = sshdConf(Y2.vfs)._errors;
    return E.length ? [...E, `/etc/ssh/sshd_config: terminating, ${E.length} bad configuration options`] : null;
  }, up: (Y2) => {
    Y2.sshd = sshdConf(Y2.vfs);
    Y2.listen("ssh.service", true);
    Y2.log("sshd", `Server listening on 0.0.0.0 port ${Y2.sshd.port}.`, { pid: Y2.st("ssh.service").pid, unit: "ssh.service" });
  }, ports: (Y2) => [{ port: +(Y2.sshd ?? sshdConf(Y2.vfs)).port }] }],
  "nginx.service": [U("A high performance web server and a reverse proxy server", "After=network-online.target nss-lookup.target", "Type=forking\nPIDFile=/run/nginx.pid\nExecStartPre=/usr/sbin/nginx -t -q\nExecStart=/usr/sbin/nginx -g 'daemon on; master_process on;'\nExecReload=/usr/sbin/nginx -g 'daemon on; master_process on;' -s reload\nTimeoutStopSec=5\nKillMode=mixed", "multi-user.target", "man:nginx(8)"), 934, { name: "nginx", cmd: "nginx: master process /usr/sbin/nginx -g daemon on; master_process on;", workers: 2, wcmd: "nginx: worker process", ports: [{ port: 80 }], check: (Y2) => {
    const E = nginxLint(Y2.vfs);
    if (E.length) return [...E, "nginx: configuration file /etc/nginx/nginx.conf test failed"];
    const x = Y2.net.listen.find((l) => l.port === 80 && l.unit !== "nginx.service" && l.name !== "nginx");
    return x ? ["nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)", "nginx: [emerg] still could not bind()"] : null;
  } }],
  "cron.service": [U("Regular background program processing daemon", "After=remote-fs.target nss-user-lookup.target", "EnvironmentFile=-/etc/default/cron\nExecStart=/usr/sbin/cron -f -P $EXTRA_OPTS\nIgnoreSIGPIPE=false\nKillMode=process\nRestart=on-failure", "multi-user.target", "man:cron(8)"), 701, { name: "cron", cmd: "/usr/sbin/cron -f -P", hello: ["(CRON) INFO (pidfile fd = 3)", "(CRON) INFO (Skipping @reboot jobs -- not system startup)"] }],
  "rsyslog.service": [U("System Logging Service", "", "Type=notify\nExecStart=/usr/sbin/rsyslogd -n -iNONE\nStandardOutput=null\nRestart=on-failure", "multi-user.target", "man:rsyslogd(8)"), 718, { id: "rsyslogd", name: "rsyslogd", user: "syslog", cmd: "/usr/sbin/rsyslogd -n -iNONE" }],
  "harbour-sync.service": [U("Pulls shipping manifests from the depots", "After=network-online.target", "ExecStart=/usr/bin/python3 /opt/harbour-sync/agent.py --config /etc/harbour-sync/sync.conf\nRestart=always\nRestartSec=5"), 1184, { name: "harbour-sync", ports: [{ port: 8712, addr: "127.0.0.1" }] }],
  "systemd-journald.service": [U("Journal Service", "", "ExecStart=/usr/lib/systemd/systemd-journald\nRestart=always", ""), 391],
  "systemd-networkd.service": [U("Network Configuration", "", "ExecStart=/usr/lib/systemd/systemd-networkd"), 588],
  "systemd-resolved.service": [U("Network Name Resolution", "", "ExecStart=/usr/lib/systemd/systemd-resolved"), 612, { ports: [{ port: 53, addr: "127.0.0.53", proto: "udp" }] }],
  "systemd-logind.service": [U("User Login Management", "", "ExecStart=/usr/lib/systemd/systemd-logind", ""), 733],
  "dbus.service": [U("D-Bus System Message Bus", "", "ExecStart=/usr/bin/dbus-daemon --system", ""), 706],
  "systemd-timesyncd.service": [U("Network Time Synchronization", "", "ExecStart=/usr/lib/systemd/systemd-timesyncd\nRestart=always"), 655],
  "logrotate.service": [U("Rotate log files", "", "Type=oneshot\nExecStart=/usr/sbin/logrotate /etc/logrotate.conf", ""), 0],
  "logrotate.timer": [T3("Daily rotation of log files", "OnCalendar=daily\nAccuracySec=1h\nPersistent=true"), 0, { last: "day" }],
  "man-db.service": [U("Daily man-db regeneration", "", "Type=oneshot\nExecStart=/usr/bin/true", ""), 0],
  "man-db.timer": [T3("Daily man-db regeneration", "OnCalendar=daily\nPersistent=true"), 0, { last: "day" }],
  "fstrim.service": [U("Discard unused blocks", "", "Type=oneshot\nExecStart=/usr/bin/true", ""), 0],
  "fstrim.timer": [T3("Discard unused filesystem blocks once a week", "OnCalendar=weekly\nPersistent=true"), 0, { last: "week" }],
  "apt-daily.service": [U("Daily apt download activities", "", "Type=oneshot\nExecStart=/usr/bin/true", ""), 0],
  "apt-daily.timer": [T3("Daily apt download activities", "OnCalendar=*-*-* 6,18:00\nPersistent=true"), 0, { last: "morning" }],
  "multi-user.target": ["[Unit]\nDescription=Multi-User System\n", 0],
  "timers.target": ["[Unit]\nDescription=Timer Units\n", 0],
  "rescue.target": ["[Unit]\nDescription=Rescue Mode\n", 0]
};
var STATIC = /journald|logind|dbus/;
function disks() {
  return [{ name: "vda", size: "40G", kb: 41943040, parts: [{ name: "vda1", size: "39.9G", kb: 40470732, used: 31162464, fs: "ext4", label: "root", uuid: "3f0c8a52-91d7-4c1e-8b5a-6e2f1d0a7c44" }, { name: "vda14", size: "4M", kb: 4096 }, { name: "vda15", size: "106M", kb: 106832, used: 6186, fs: "vfat", uuid: "8C2A-41F0" }] }, { name: "vdb", size: "100G", kb: 104857600, parts: [{ name: "vdb1", size: "100G", kb: 102626232, used: 18473720, fs: "ext4", label: "srv", uuid: "b71e4d0f-2c86-49a3-9d15-0f8e6a3b5c21" }] }];
}
function attach(w2, { admin = false } = {}) {
  const V = w2.vfs, now = w2.now();
  const Y2 = new Sys(w2, { boot: Date.UTC(2026, 9, 8, 3, 2, 6) });
  V.sys = w2.sys = Y2;
  Y2.admin = admin;
  Y2.disks = disks();
  Y2.mounts = [{ dev: "vda1", at: "/" }, { dev: "vda15", at: "/boot/efi" }, { dev: "vdb1", at: "/srv" }];
  for (const d of ["vda", "vda1", "vda14", "vda15", "vdb", "vdb1"]) if (admin) V.put("/dev/" + d, { data: "", mode: 432, group: "disk" });
  if (admin) V.put("/boot/efi", { type: "d", mode: 448 });
  if (!admin) return Y2;
  const P2 = (p, data2, o = {}) => V.put(p, { data: data2, mtime: now - 40 * 864e5, ...o });
  for (const b of ["cron", "rsyslogd", "logrotate"]) P2("/usr/sbin/" + b, ELF + b, { bin: true, mode: 493 });
  for (const b of ["systemd-journald", "systemd-networkd", "systemd-resolved", "systemd-logind", "systemd-timesyncd"]) P2("/usr/lib/systemd/" + b, ELF, { bin: true, mode: 493 });
  P2("/opt/harbour-sync/agent.py", "#!/usr/bin/env python3\n# Harbour sync agent. Reads its settings from /etc/harbour-sync/sync.conf\n", { mode: 493 });
  P2("/usr/sbin/nologin", ELF + "nologin", { bin: true, mode: 493 });
  P2("/usr/bin/zsh", ELF + "zsh", { bin: true, mode: 493 });
  P2("/etc/logrotate.conf", '# see "man logrotate" for details\nweekly\nrotate 4\ncreate\ninclude /etc/logrotate.d\n');
  P2("/etc/rsyslog.d/50-default.conf", "# Default rules for rsyslog. First match on the left, file on the right.\nauth,authpriv.*			/var/log/auth.log\n*.*;auth,authpriv.none		-/var/log/syslog\nkern.*				-/var/log/kern.log\n");
  for (const f of [".bashrc", ".profile", ".bash_logout"]) P2("/etc/skel/" + f, V.tryGet("/home/learner/" + f)?.data ?? "");
  V.put("/etc/sudoers.d", { type: "d", mode: 488 });
  P2("/etc/sudoers.d/README", "# Files in this folder are read by sudo. File names with a dot or a ~ are skipped.\n# Edit them with: visudo -f /etc/sudoers.d/NAME\n", { mode: 288 });
  V.get("/etc/sudoers").data += "\n@includedir /etc/sudoers.d\n";
  V.put("/var/spool/cron/crontabs", { type: "d", mode: 984, group: "crontab" });
  V.put("/var/mail", { type: "d", mode: 1533, group: "mail" });
  V.put("/var/log/journal", { type: "d", group: "systemd-journal", mode: 1517 });
  P2("/etc/default/ssh", "# Default settings for the ssh service\nSSHD_OPTS=\n");
  P2("/etc/ssh/ssh_host_ed25519_key.pub", `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${btoa("hk" + w2.host).replace(/=/g, "").slice(0, 22)}aQ7 root@${w2.host}
`);
  w2.users._groups.crontab = 105;
  w2.users._groups.mail = 8;
  w2.users._groups.disk = 6;
  w2.users._groups["systemd-journal"] = 999;
  for (const [n, u] of Object.entries(w2.users)) if (n !== "_groups" && ["www-data", "syslog", "nobody"].includes(n)) u.shell = "/usr/sbin/nologin";
  w2.users.marcus.shell = "/bin/zsh";
  w2.procs.add({ pid: 655, user: "systemd+", cmd: "/usr/lib/systemd/systemd-timesyncd", name: "systemd-timesyn", stat: "Ssl" });
  for (const [n, [text, pid2, meta = {}]] of Object.entries(BASE)) {
    P2("/usr/lib/systemd/system/" + n, text, { mtime: Date.UTC(2026, 3, 8) });
    const D = 864e5, day = Math.floor(now / D) * D;
    Y2.meta[n] = { ...meta, last: { day, week: day - 2 * D, morning: day + 6 * 36e5 }[meta.last] };
    const on3 = pid2 || n.endsWith(".timer") || n.endsWith(".target") && n !== "rescue.target";
    const u = Y2.unit(n);
    Y2.state[n] = { active: on3 ? "active" : "inactive", sub: on3 ? n.endsWith(".timer") ? "waiting" : n.endsWith(".target") ? "active" : "running" : "dead", pid: pid2 || null, name: w2.procs.get(pid2)?.name, since: on3 ? Y2.boot + 4e3 + pid2 % 90 * 100 : null, n: 0, cmd: u.cfg.Service?.ExecStart?.at(-1) };
    if (pid2) w2.procs.get(pid2).unit = n;
    if (pid2 && !STATIC.test(n) || n.endsWith(".timer")) for (const t of Y2.wants(u)) V.put(`/etc/systemd/system/${t}.wants/${n}`, { type: "l", target: "/usr/lib/systemd/system/" + n, mtime: Y2.boot - 9e8 });
  }
  for (const p of w2.procs.list) if (p.name === "nginx") p.unit = "nginx.service";
  const own = { 22: "ssh.service", 80: "nginx.service", 8712: "harbour-sync.service", 53: "systemd-resolved.service" };
  for (const l of w2.net.listen) l.unit = own[l.port];
  Y2.sshd = sshdConf(V);
  Y2.sshd.port = String(Y2.sshd.port);
  const s2 = V.tryGet("/var/log/syslog")?.data ?? "", a = V.tryGet("/var/log/auth.log")?.data ?? "";
  Y2.seed(a);
  Y2.seed(s2);
  const K2 = (at, m, pri = 6) => Y2.log("kernel", m, { t: Y2.boot + at, pri, quiet: true, fac: "kern" });
  K2(-6e3, "Linux version 6.8.0-49-generic (buildd@lcy02) (gcc 13.2.0) #49-Ubuntu SMP PREEMPT_DYNAMIC");
  K2(-5900, "Command line: BOOT_IMAGE=/boot/vmlinuz-6.8.0-49-generic root=UUID=3f0c8a52-91d7-4c1e-8b5a-6e2f1d0a7c44 ro quiet");
  K2(-5e3, "Memory: 4001280K/4193784K available");
  K2(-4200, "virtio_blk virtio2: [vda] 83886080 512-byte logical blocks (42.9 GB/40.0 GiB)");
  K2(-4100, "virtio_blk virtio3: [vdb] 209715200 512-byte logical blocks (107 GB/100 GiB)");
  K2(-3e3, "EXT4-fs (vda1): mounted filesystem 3f0c8a52 ro with ordered data mode");
  K2(-900, "EXT4-fs (vdb1): mounted filesystem b71e4d0f r/w with ordered data mode");
  K2(-200, "virtio_net virtio0 eth0: renamed from ens3");
  for (const n of ["systemd-journald", "rsyslog", "cron", "ssh", "nginx", "harbour-sync"]) Y2.log("systemd", `Started ${n}.service - ${Y2.desc(n + ".service")}.`, { t: Y2.boot + 4e3, pid: 1, unit: n + ".service", quiet: true });
  Y2.log("sshd", "Server listening on 0.0.0.0 port 22.", { t: Y2.boot + 4100, pid: 802, quiet: true });
  Y2.sort();
  return Y2;
}
var DUR = (s2) => {
  const m = /^(\d+(?:\.\d+)?)\s*(s|m|h|d)$/.exec(String(s2 ?? "0s"));
  return m ? m[1] * { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[m[2]] : 0;
};
var SIZE = (s2) => {
  const m = /^([\d.]+)([KMG])$/.exec(s2);
  return Math.round(m[1] * { K: 1024, M: 1048576, G: 1073741824 }[m[2]]);
};
var dirname2 = (p) => p.replace(/\/[^/]*$/, "");
function setup(w2, d) {
  const Y2 = w2.sys, V = w2.vfs;
  const c = { vfs: V, sh: { users: w2.users, now: w2.now } };
  for (const [g, id] of Object.entries(d.groups ?? {})) {
    w2.users._groups[g] = id;
    saveGroup(c, g);
  }
  for (const [n, u] of Object.entries(d.users ?? {})) {
    if (u === null) {
      const G2 = w2.users[n]?.groups ?? [];
      delete w2.users[n];
      saveUser(c, n);
      G2.forEach((g) => saveGroup(c, g));
      continue;
    }
    const old = w2.users[n];
    if (old) Object.assign(old, u, { groups: [.../* @__PURE__ */ new Set([old.group, ...u.groups ?? old.groups.slice(1)])] });
    else {
      w2.users._groups[n] ??= u.uid;
      w2.users[n] = { gid: u.uid, group: n, home: "/home/" + n, shell: "/bin/bash", gecos: "", password: null, last: 20380, ...u, groups: [n, ...u.groups ?? []] };
      if (u.home !== "/nonexistent" && !u.nohome) V.put(w2.users[n].home, { type: "d", owner: n, mode: 488, mtime: w2.now() - 9e8 });
    }
    saveGroup(c, n);
    for (const g of w2.users[n].groups) saveGroup(c, g);
    saveUser(c, n);
  }
  for (const f of d.files ?? []) if (f.size) V.get(f.path).fake = SIZE(f.size);
  if (!Y2.admin) return;
  Y2.reload();
  w2.sys.rules = [];
  Y2.loadRules();
  Y2.sshd = sshdConf(V);
  for (const x of d.disks ?? []) {
    Y2.disks.push({ parts: [], ...x });
    V.put("/dev/" + x.name, { data: "", mode: 432, group: "disk" });
  }
  if (d.used) Y2.disks[0].parts[0].used = d.used;
  if (d.inodes) Y2.inodes = d.inodes;
  for (const [u, t] of Object.entries(d.crontabs ?? {})) V.put("/var/spool/cron/crontabs/" + u, { data: t, owner: u, group: "crontab", mode: 384, mtime: w2.now() - 9e8 });
  for (const e of d.journal ?? []) Y2.log(e.id, e.msg, { t: e.at ? Date.parse(e.at + "Z") : w2.now() - DUR(e.ago), pri: e.pri ?? 6, pid: e.pid, unit: e.unit && full(e.unit), boot: e.boot ?? 0, quiet: true });
  const jobs = [];
  for (const s2 of d.services ?? []) {
    const n = full(s2.unit);
    Y2.meta[n] = { ...Y2.meta[n] ?? {}, ...s2 };
    const u = Y2.unit(n);
    if (s2.http) Object.assign(w2.net.http, Object.fromEntries(Object.entries(s2.http).map(([k, v]) => [k, typeof v === "string" ? { body: v, type: "text/plain" } : v])));
    if (s2.enabled) for (const t of Y2.wants(u)) V.put(`/etc/systemd/system/${t}.wants/${n}`, { type: "l", target: Y2.file(n).path, mtime: w2.now() - 8e8 });
    if (s2.enabled === false) for (const t of Y2.wants(u)) {
      const p = `/etc/systemd/system/${t}.wants/${n}`;
      if (V.tryGet(p, { follow: false })) V.remove(p, null);
    }
    const cmd = Y2.val(u, "Service", "ExecStart");
    if (s2.state === "inactive" && Y2.isActive(n)) {
      const L2 = Y2.journal.length;
      Y2.stop(n);
      Y2.journal.length = L2;
      Y2.st(n).since = w2.now() - DUR(s2.since ?? "2h");
    }
    if (s2.state === "active" && !Y2.isActive(n)) {
      if (n.endsWith(".timer")) Y2.set(n, "active", "waiting");
      else Y2.run(n, u, cmd, s2.id ?? cmd.split(/\s+/)[0].split("/").pop());
      Y2.st(n).since = w2.now() - DUR(s2.since ?? "3d");
      Y2.log("systemd", `Started ${n} - ${Y2.desc(n)}.`, { t: Y2.st(n).since, pid: 1, unit: n, quiet: true });
    }
    if (s2.state === "failed") {
      if (Y2.isActive(n)) {
        const L3 = Y2.journal.length;
        Y2.stop(n);
        Y2.journal.length = L3;
      }
      const L2 = new Set(Y2.journal);
      const rs = V.tryGet("/var/log/syslog");
      const keep = rs?.data;
      jobs.push(Y2.start(n).then(() => {
        const sh = DUR(s2.since ?? "2h");
        if (rs) rs.data = keep;
        for (const e of Y2.journal) if (!L2.has(e)) e.t -= sh;
        Y2.st(n).since -= sh;
        Y2.st(n).n = 0;
        Y2.sort();
      }));
    }
  }
  for (const x of d.copies ?? []) {
    const N3 = /* @__PURE__ */ new Map();
    for (const to of x.to) for (const e of V.descend(x.from, null)) {
      const rel = e.path.slice(x.from.length);
      if ((x.skip ?? []).some((s2) => rel.startsWith(s2))) continue;
      const q = to + rel;
      if (e.node.t === "d") {
        V.put(q, { type: "d", owner: e.node.u, group: e.node.g, mode: e.node.mode, mtime: e.node.m });
        continue;
      }
      if (N3.has(rel)) {
        const n = N3.get(rel);
        n.links++;
        V.get(dirname2(q)).c.set(q.split("/").pop(), n);
      } else N3.set(rel, V.put(q, { data: e.node.data, bin: e.node.bin, owner: e.node.u, group: e.node.g, mode: e.node.mode, mtime: e.node.m }));
    }
  }
  for (const p of d.removed ?? []) {
    const n = V.get(p);
    if (n.links > 1) n.links--;
    V.get(dirname2(p)).c.delete(p.split("/").pop());
  }
  if (d.pkgs) {
    Y2.pkgs = {};
    for (const [p, x] of Object.entries(d.pkgs)) {
      Y2.pkgs[p] = { st: "ii", ver: "1.0", d: p, ...x };
      if (Y2.pkgs[p].st !== "ii") w2.missing2 = [...w2.missing2 ?? [], p];
      for (const [f, t] of Object.entries(x.conf ?? {})) if (Y2.pkgs[p].st !== "un" && !V.tryGet(f)) V.put(f, { data: t });
      for (const f of x.files ?? []) if (Y2.pkgs[p].st === "ii" && !V.tryGet(f)) V.put(f, { data: ELF + p, bin: true, mode: 493 });
      else if (Y2.pkgs[p].st !== "ii" && V.tryGet(f)) V.remove(f, null);
    }
  }
  if (d.net) {
    w2.net.up.push(...d.net.up ?? []);
    Object.assign(Y2, structuredClone(d.net));
    for (const n of Y2.nics) n.up ??= true;
  }
  if (d.lvm) Y2.lvm = structuredClone(d.lvm);
  for (const x of Y2.lvm?.lv ?? []) {
    x.uuid ??= "5c3e1a72-0b4d-4f6e-9a18-" + (x.name + "cafe0123456").replace(/[^0-9a-f]/g, "0").slice(0, 12).padEnd(12, "0");
    V.put(`/dev/${x.vg}/${x.name}`, { data: "", mode: 432, group: "disk" });
  }
  for (const [dev, at] of Object.entries(d.mounts ?? {})) {
    if (!V.exists(at)) V.put(at, { type: "d" });
    const n = V.get(at), keep = n.c;
    const e = doMount(V, Y2, dev, at);
    if (!e) for (const [k, v] of keep) n.c.set(k, v);
  }
  if (d.perf) {
    Y2.perf = true;
    Object.assign(Y2, d.perf);
  }
  if (d.auditlog) auditHook(V);
  if (d.emergency) {
    Y2.emergency = true;
    for (const n of Object.keys(Y2.state)) if (Y2.isActive(n) && n.endsWith(".service") && !/journald|networkd|resolved|logind|dbus|timesyncd/.test(n)) {
      const L2 = Y2.journal.length;
      Y2.stop(n);
      Y2.journal.length = L2;
      Object.assign(Y2.st(n), { since: null, exit: null, lastPid: null, cmd: void 0 });
    }
  }
  for (const o of d.holds ?? []) {
    const node2 = V.tryGet(o.path);
    Y2.open.push({ unit: o.unit, pid: o.pid, path: o.path, node: node2 });
  }
  Y2.sort();
  w2.ready = Promise.all(jobs);
}

// src/core/world-linux.js
var NOW = Date.UTC(2026, 10, 18, 9, 14, 6);
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var pick = (r, a) => a[Math.floor(r() * a.length)];
var wpick = (r, a) => {
  let x = r() * a.reduce((s2, y) => s2 + y[1], 0);
  for (const [v, w2] of a) if ((x -= w2) <= 0) return v;
  return a[0][0];
};
var sys = (t) => strftime("%b %e %H:%M:%S", t);
function authLog(host, { compromised = false } = {}) {
  const r = rng(77), out = [];
  let t = NOW - 3 * 864e5 - 5e6, pid2 = 38110;
  const bad = [["203.0.113.77", 46], ["198.51.100.23", 17], ["203.0.113.142", 11], ["198.51.100.201", 7], ["192.0.2.45", 4], ["198.51.100.9", 2]];
  const names = ["root", "root", "root", "admin", "admin", "test", "oracle", "ubuntu", "postgres", "git", "deploy", "user", "ftpuser", "pi"];
  for (let i = 0; i < 412; i++) {
    t += 6e4 * (0.4 + r() * 20) * (r() < 0.7 ? 0.25 : 2.2);
    if (t > NOW - 9e5) break;
    pid2 += 1 + Math.floor(r() * 5);
    const L2 = (p, m) => out.push(`${sys(t)} ${host} ${p} ${m}`);
    const k = r();
    if (k < 0.66) {
      const ip = wpick(r, bad), u = pick(r, names), port = 32768 + Math.floor(r() * 28e3);
      const real = ["root", "deploy"].includes(u);
      if (!real) L2(`sshd[${pid2}]:`, `Invalid user ${u} from ${ip} port ${port}`);
      L2(`sshd[${pid2}]:`, `Failed password for ${real ? "" : "invalid user "}${u} from ${ip} port ${port} ssh2`);
      if (r() < 0.4) L2(`sshd[${pid2}]:`, `Connection closed by ${real ? "authenticating" : "invalid"} user ${u} ${ip} port ${port} [preauth]`);
    } else if (k < 0.84) {
      L2(`CRON[${pid2}]:`, "pam_unix(cron:session): session opened for user root(uid=0) by root(uid=0)");
      L2(`CRON[${pid2}]:`, "pam_unix(cron:session): session closed for user root");
    } else if (k < 0.93) {
      const u = pick(r, ["ops", "ops", "priya", "marcus"]);
      const ip = { ops: "10.20.4.8", priya: "10.20.4.52", marcus: "10.20.4.66" }[u];
      L2(`sshd[${pid2}]:`, `Accepted publickey for ${u} from ${ip} port ${4e4 + Math.floor(r() * 9e3)} ssh2: ED25519 SHA256:9fV2mQ0s1Hk7tWcXbR4uYpLzNaE8dJgT3oKiMwSvCqA`);
      L2(`sshd[${pid2}]:`, `pam_unix(sshd:session): session opened for user ${u}(uid=${{ ops: 1001, priya: 1002, marcus: 1003 }[u]}) by ${u}(uid=0)`);
    } else L2("sudo:", `     ops : TTY=pts/1 ; PWD=/home/ops ; USER=root ; COMMAND=${pick(r, ["/usr/bin/systemctl restart nginx", "/usr/bin/apt update", "/usr/bin/tail /var/log/syslog", "/usr/bin/du -sh /srv"])}`);
  }
  if (compromised) {
    const at = Date.UTC(2026, 10, 18, 2, 0, 0);
    const tail = out.filter((l) => Date.parse(l.slice(0, 15) + " 2026 UTC") >= at), head = out.slice(0, out.length - tail.length);
    const x = [];
    let q = at;
    for (let i = 0; i < 38; i++) {
      q += 2e3 + Math.floor(r() * 4e3);
      x.push(`${sys(q)} ${host} sshd[${40100 + i}]: Failed password for deploy from 198.51.100.201 port ${50100 + i * 7} ssh2`);
    }
    q += 3e3;
    x.push(`${sys(q)} ${host} sshd[40140]: Accepted password for deploy from 198.51.100.201 port 50522 ssh2`, `${sys(q)} ${host} sshd[40140]: pam_unix(sshd:session): session opened for user deploy(uid=1004) by deploy(uid=0)`, `${sys(q + 156e4)} ${host} sshd[40140]: pam_unix(sshd:session): session closed for user deploy`);
    return [...head, ...x, ...tail].join("\n") + "\n";
  }
  return out.join("\n") + "\n";
}
function sysLog(host, days2 = 1, n = 340, seed = 5) {
  const r = rng(seed), out = [];
  let t = NOW - days2 * 864e5;
  const step = (days2 * 864e5 - 6e5) / n;
  const M = [["systemd[1]:", () => `Started ${pick(r, ["Daily apt download activities", "Session 412 of User ops", "Cleanup of Temporary Directories", "Rotate log files"])}.`, 16], ["CRON[41000]:", () => `(root) CMD (${pick(r, ["cd / && run-parts --report /etc/cron.hourly", "/opt/harbour-sync/bin/sync.sh", "test -x /usr/sbin/anacron || run-parts /etc/cron.daily"])})`, 20], ["harbour-sync[1184]:", () => pick(r, ["INFO pulled 14 manifests", "INFO nothing to do", "WARN depot-north responded slowly (2114 ms)", "ERROR upload failed: connection timed out", "INFO queue length 3", "ERROR manifest 88214 has a bad checksum"]), 30], ["kernel:", () => pick(r, ["[UFW BLOCK] IN=eth0 OUT= SRC=203.0.113.77 DST=10.20.4.17 PROTO=TCP DPT=23", "[UFW BLOCK] IN=eth0 OUT= SRC=198.51.100.23 DST=10.20.4.17 PROTO=TCP DPT=445", 'audit: type=1400 apparmor="ALLOWED"']), 12], ["systemd-resolved[612]:", () => "Clock change detected. Flushing caches.", 3], ["nginx[934]:", () => pick(r, ["reload requested", "worker process 936 exited with code 0"]), 4], ["systemd-networkd[588]:", () => "eth0: DHCPv4 address 10.20.4.17/24 renewed", 4]];
  for (let i = 0; i < n; i++) {
    t += step * (0.3 + r() * 1.4);
    const m = wpick(r, M.map((x) => [x, x[2]]));
    out.push(`${sys(Math.min(t, NOW - 4e3))} ${host} ${m[0].replace("41000", 41e3 + i)} ${m[1]()}`);
  }
  return out.join("\n") + "\n";
}
function accessLog({ compromised = false, n = 640 } = {}) {
  const r = rng(21), out = [];
  let t = NOW - 864e5;
  const pages = [["/", 200, 5120], ["/", 200, 5120], ["/schedule", 200, 8841], ["/static/app.css", 200, 14210], ["/static/app.js", 200, 48211], ["/static/logo.svg", 304, 0], ["/api/status", 200, 96], ["/api/status", 200, 96], ["/manifests?depot=north", 200, 15310], ["/login", 200, 2210], ["/favicon.ico", 404, 162], ["/reports/weekly.pdf", 200, 220114]];
  const scan = ["/wp-login.php", "/.env", "/phpmyadmin/", "/admin", "/.git/config", "/backup.zip", "/cgi-bin/test"];
  const UA = ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15", "Mozilla/5.0 (X11; Linux x86_64; rv:132.0) Gecko/20100101 Firefox/132.0"];
  const line2 = (ip, q, s2, b, ua) => out.push([t, `${ip} - - [${strftime("%d/%b/%Y:%H:%M:%S %z", t)}] "${q} HTTP/1.1" ${s2} ${b} "-" "${ua}"`]);
  for (let i = 0; i < n; i++) {
    t += 864e5 / n * (0.2 + r() * 1.6);
    if (t > NOW - 6e4) break;
    if (r() < 0.12) line2(pick(r, ["203.0.113.77", "198.51.100.23", "203.0.113.142"]), "GET " + pick(r, scan), 404, 162, pick(r, ["python-requests/2.31.0", "curl/7.88.1", "Mozilla/5.0 zgrab/0.x"]));
    else {
      const p = pick(r, pages);
      const e = r() < 0.025;
      line2("10.20." + pick(r, [4, 4, 6, 9]) + "." + (20 + Math.floor(r() * 60)), (p[0] === "/login" && r() < 0.5 ? "POST " : "GET ") + p[0], e ? 500 : p[1], e ? 580 : p[2], pick(r, UA));
    }
  }
  if (compromised) {
    const S3 = [[2, 11, 40, "GET /uploads/", 200, 1402], [2, 12, 5, "POST /upload.php", 200, 88], [2, 12, 31, "GET /uploads/.thumbs.php", 200, 12], [2, 13, 2, "POST /uploads/.thumbs.php", 200, 431], [2, 14, 47, "POST /uploads/.thumbs.php", 200, 2210], [2, 19, 12, "POST /uploads/.thumbs.php", 200, 88120], [2, 26, 55, "GET /uploads/export.tar.gz", 200, 4811032]];
    for (const [h2, m, s2, q, c, b] of S3) {
      t = Date.UTC(2026, 10, 18, h2, m, s2);
      line2("198.51.100.201", q, c, b, "Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/115.0");
    }
    out.sort((a, b) => a[0] - b[0]);
  }
  return out.map((x) => x[1]).join("\n") + "\n";
}
var png = () => "PNG\r\n\n\0\0\0\rIHDR\0\0\0\0\0Ð\b\0\0\0" + noise(900, 3) + "\0\0\0\0IEND®B`";
var jpg = (n = 1200, s2 = 4) => "ÿØÿà\0JFIF\0\0\0H\0H\0\0" + noise(n, s2) + "ÿÙ";
var pdf = (t = "Harbourline Logistics") => `%PDF-1.7
%âãÏÓ
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
4 0 obj
<< /Title (${t}) /Producer (DocWriter 11) >>
endobj
` + noise(700, 9) + "\nstartxref\n1184\n%%EOF\n";
var noise = (n, seed) => {
  const r = rng(seed);
  let s2 = "";
  for (let i = 0; i < n; i++) s2 += String.fromCharCode(Math.floor(r() * 256));
  return s2;
};
function linuxUsers() {
  const u = (uid, group, home, extra = [], password = null, gecos = "") => ({ uid, gid: uid, group, groups: [group, ...extra], home, password, gecos });
  return { root: u(0, "root", "/root", [], null, "root"), learner: u(1e3, "learner", "/home/learner", ["adm", "sudo", "analysts"], "shellschool", "Learner"), ops: u(1001, "ops", "/home/ops", ["adm", "sudo"], "Tide&Timber-88", "Operations"), priya: u(1002, "priya", "/home/priya", ["analysts"], null, "Priya Raman"), marcus: u(1003, "marcus", "/home/marcus", ["analysts"], null, "Marcus Oduya"), deploy: u(1004, "deploy", "/home/deploy", ["www-data"], null, "Deployment"), "www-data": u(33, "www-data", "/var/www", [], null, "www-data"), syslog: u(104, "syslog", "/nonexistent", ["adm"], null, ""), nobody: u(65534, "nogroup", "/nonexistent"), _groups: { root: 0, adm: 4, sudo: 27, "www-data": 33, shadow: 42, analysts: 1500, learner: 1e3, ops: 1001, priya: 1002, marcus: 1003, deploy: 1004, syslog: 104, nogroup: 65534 } };
}
var BASHRC = `# ~/.bashrc: executed by bash for non-login shells.

# If not running interactively, don't do anything
case $- in
    *i*) ;;
      *) return;;
esac

HISTSIZE=1000
HISTFILESIZE=2000

# colours
alias ls='ls --color=auto'
alias grep='grep --color=auto'

# some more ls aliases
alias ll='ls -alF'
alias la='ls -A'
alias l='ls -CF'
`;
function buildLinux({ host = "files01", ip = "10.20.4.17", missing = [], compromised = false, admin = false, clock, remotes } = {}) {
  const t0 = performance.now();
  const off = clock ?? { t: 0, t0 };
  const now = () => NOW + (performance.now() - off.t0) + off.t;
  const vfs = new VFS({ now });
  const users = linuxUsers();
  const day = (d, h2 = 10, m = 12) => Math.min(NOW - 54e4, NOW - d * 864e5 + (h2 - 9) * 36e5 + (m - 14) * 6e4);
  const P2 = (path, data2, o = {}) => vfs.put(path, { data: data2, mtime: o.mtime ?? day(o.d ?? 40), ...o });
  const dir = (path, o = {}) => vfs.put(path, { type: "d", mtime: day(o.d ?? 60), ...o });
  for (const d of ["/usr", "/usr/bin", "/usr/sbin", "/usr/lib", "/usr/local", "/usr/local/bin", "/usr/share", "/usr/share/doc", "/usr/share/man", "/etc", "/home", "/opt", "/srv", "/mnt", "/media", "/boot", "/dev", "/proc", "/sys", "/run", "/var", "/var/log", "/var/lib", "/var/cache", "/var/spool", "/var/spool/cron", "/var/backups", "/var/www"]) dir(d);
  dir("/tmp", { mode: 1023, d: 0 });
  dir("/var/tmp", { mode: 1023 });
  dir("/root", { mode: 448 });
  vfs.put("/bin", { type: "l", target: "usr/bin", mtime: day(60) });
  vfs.put("/sbin", { type: "l", target: "usr/sbin", mtime: day(60) });
  vfs.put("/lib", { type: "l", target: "usr/lib", mtime: day(60) });
  installBinaries(vfs, missing, BUILTINS);
  P2("/usr/bin/bash", ELF + "bash", { bin: true, mode: 493 });
  vfs.put("/usr/bin/sh", { type: "l", target: "dash", mtime: day(60) });
  P2("/usr/bin/dash", ELF + "dash", { bin: true, mode: 493 });
  P2("/usr/bin/python3", ELF + "python3", { bin: true, mode: 493 });
  P2("/usr/sbin/sshd", ELF, { bin: true, mode: 493 });
  P2("/usr/sbin/nginx", ELF, { bin: true, mode: 493 });
  P2("/dev/null", "", { mode: 438 });
  P2("/proc/version", "Linux version 6.8.0-49-generic (buildd@lcy02) (gcc 13.2.0) #49-Ubuntu SMP PREEMPT_DYNAMIC\n");
  P2("/proc/cpuinfo", [0, 1, 2, 3].map((i) => `processor	: ${i}
model name	: Virtual CPU @ 2.60GHz
cpu MHz		: 2593.906
cache size	: 32768 KB
cpu cores	: 2

`).join(""));
  P2("/proc/meminfo", "MemTotal:        4001280 kB\nMemFree:         1914260 kB\nMemAvailable:    2817860 kB\nBuffers:          118204 kB\nCached:          1021112 kB\nSwapTotal:       2097148 kB\nSwapFree:        2097148 kB\n");
  P2("/proc/uptime", "3564720.11 13892110.42\n");
  const U2 = ["root", "daemon", "bin", "sys", "www-data", "nobody", "syslog", "sshd", "ops", "learner", "priya", "marcus", "deploy"];
  P2("/etc/passwd", `root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
bin:x:2:2:bin:/bin:/usr/sbin/nologin
sys:x:3:3:sys:/dev:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
syslog:x:104:104::/nonexistent:/usr/sbin/nologin
sshd:x:110:65534::/run/sshd:/usr/sbin/nologin
learner:x:1000:1000:Learner,,,:/home/learner:/bin/bash
ops:x:1001:1001:Operations,,,:/home/ops:/bin/bash
priya:x:1002:1002:Priya Raman,,,:/home/priya:/bin/bash
marcus:x:1003:1003:Marcus Oduya,,,:/home/marcus:/bin/zsh
deploy:x:1004:1004:Deployment:/home/deploy:/bin/bash
`);
  P2("/etc/group", "root:x:0:\nadm:x:4:syslog,learner,ops\nsudo:x:27:learner,ops\nwww-data:x:33:deploy\nshadow:x:42:\nlearner:x:1000:\nops:x:1001:\npriya:x:1002:\nmarcus:x:1003:\ndeploy:x:1004:\nanalysts:x:1500:learner,priya,marcus\n");
  P2("/etc/shadow", U2.map((u) => `${u}:${["root", "learner", "ops", "priya", "marcus", "deploy"].includes(u) ? "$y$j9T$simulatedhash$" + btoa(u + "x").replace(/=/g, "") + "notarealhash" : "*"}:20380:0:99999:7:::`).join("\n") + "\n", { mode: 416, group: "shadow" });
  P2("/etc/sudoers", "Defaults	env_reset\nDefaults	mail_badpass\nroot	ALL=(ALL:ALL) ALL\n%sudo	ALL=(ALL:ALL) ALL\n", { mode: 288 });
  P2("/etc/hostname", host + "\n");
  P2("/etc/hosts", `127.0.0.1 localhost
127.0.1.1 ${host}.harbourline.lab ${host}
10.20.4.17 files01.harbourline.lab files01
10.20.4.20 web01.harbourline.lab web01
10.20.4.60 backup01.harbourline.lab backup01
`);
  P2("/etc/os-release", 'PRETTY_NAME="Ubuntu 24.04.1 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nVERSION="24.04.1 LTS (Noble Numbat)"\nID=ubuntu\nID_LIKE=debian\n');
  P2("/etc/resolv.conf", "nameserver 127.0.0.53\nsearch harbourline.lab\n");
  P2("/etc/fstab", "# <file system> <mount point> <type> <options> <dump> <pass>\n/dev/vda1  /          ext4  defaults  0 1\n/dev/vda15 /boot/efi  vfat  umask=0077 0 1\n/dev/vdb1  /srv       ext4  defaults  0 2\n");
  P2("/etc/timezone", "Etc/UTC\n");
  P2("/etc/shells", "/bin/sh\n/bin/bash\n/usr/bin/bash\n/bin/zsh\n");
  P2("/etc/motd", "\n  Harbourline Logistics. Authorised users only. Activity is logged.\n\n");
  P2("/etc/crontab", "# m h dom mon dow user  command\n17 *  * * *  root  cd / && run-parts --report /etc/cron.hourly\n25 6  * * *  root  run-parts --report /etc/cron.daily\n*/10 * * * * root  /opt/harbour-sync/bin/sync.sh\n");
  P2("/etc/profile", '# system-wide .profile\nPATH="/usr/local/bin:/usr/bin:/bin"\nexport PATH\n');
  P2("/etc/bash.bashrc", "# system-wide .bashrc\n");
  P2("/etc/ssh/sshd_config", "# This is the sshd server system-wide configuration file.\nInclude /etc/ssh/sshd_config.d/*.conf\n\nPort 22\n#AddressFamily any\n#ListenAddress 0.0.0.0\n\n# Authentication:\nLoginGraceTime 2m\nPermitRootLogin no\n#StrictModes yes\nMaxAuthTries 6\n\nPubkeyAuthentication yes\nPasswordAuthentication yes\nPermitEmptyPasswords no\n\nX11Forwarding yes\nPrintMotd no\nSubsystem sftp /usr/lib/openssh/sftp-server\n");
  P2("/etc/nginx/nginx.conf", "user www-data;\nworker_processes auto;\npid /run/nginx.pid;\n\nevents {\n    worker_connections 768;\n}\n\nhttp {\n    include /etc/nginx/mime.types;\n    access_log /var/log/nginx/access.log;\n    error_log /var/log/nginx/error.log;\n    include /etc/nginx/sites-enabled/*;\n}\n");
  P2("/etc/nginx/sites-available/intranet", "server {\n    listen 80;\n    server_name intranet.harbourline.lab;\n    root /srv/www/intranet;\n    index index.html;\n}\n");
  vfs.put("/etc/nginx/sites-enabled/intranet", { type: "l", target: "../sites-available/intranet", mtime: day(33) });
  P2("/etc/apt/sources.list", "deb http://archive.ubuntu.test/ubuntu noble main universe\ndeb http://archive.ubuntu.test/ubuntu noble-updates main universe\n");
  P2("/etc/logrotate.d/nginx", "/var/log/nginx/*.log {\n    daily\n    rotate 14\n    compress\n}\n");
  for (const d of ["cron.d", "cron.daily", "cron.hourly", "cron.weekly", "ssh/sshd_config.d", "default", "network", "ssl/certs", "ssl/private"]) dir("/etc/" + d);
  vfs.get("/etc/ssl/private").mode = 456;
  P2("/var/log/auth.log", authLog(host, { compromised }), { owner: "syslog", group: "adm", mode: 416, d: 0, mtime: NOW - 9e5 });
  P2("/var/log/syslog", sysLog(host), { owner: "syslog", group: "adm", mode: 416, mtime: NOW - 4e3 });
  P2("/var/log/syslog.1", sysLog(host, 2, 220, 6), { owner: "syslog", group: "adm", mode: 416, d: 1 });
  P2("/var/log/nginx/access.log", accessLog({ compromised }), { owner: "www-data", group: "adm", mode: 416, mtime: NOW - 6e4 });
  P2("/var/log/nginx/error.log", '2026/11/18 03:12:09 [error] 936#936: *8812 open() "/srv/www/intranet/favicon.ico" failed (2: No such file or directory), client: 10.20.4.31\n2026/11/18 07:41:55 [error] 936#936: *9034 upstream timed out (110: Connection timed out) while reading response header from upstream, client: 10.20.6.44\n', { owner: "www-data", group: "adm", mode: 416, d: 0 });
  P2("/var/log/dpkg.log", "2026-11-02 06:12:41 upgrade curl:amd64 8.5.0-2.3 8.5.0-2.4\n2026-11-02 06:12:42 status installed curl:amd64 8.5.0-2.4\n", { d: 16 });
  P2("/var/log/wtmp", noise(384, 8), { bin: true, d: 0, group: "adm", mode: 436 });
  P2("/var/log/btmp", noise(768, 12), { bin: true, d: 0, mode: 432, group: "adm" });
  P2("/opt/harbour-sync/README.md", "# harbour-sync\n\nPulls shipping manifests from the depots every ten minutes.\n\nOwner: ops@harbourline.lab\nConfig: /etc/harbour-sync/sync.conf\n", { d: 120 });
  P2("/opt/harbour-sync/bin/sync.sh", '#!/bin/bash\n# Pull manifests from every depot listed in the config.\nsource /etc/harbour-sync/sync.conf\nfor depot in north south east; do\n    echo "syncing $depot"\ndone\n', { mode: 493, d: 44 });
  P2("/opt/harbour-sync/VERSION", "2.8.1\n", { d: 44 });
  P2("/etc/harbour-sync/sync.conf", '# harbour-sync configuration\nDEPOTS="north south east"\nINTERVAL=600\nLOG_LEVEL=info\nAPI_URL=http://api.harbourline.lab/v2\nAPI_USER=svc-sync\nAPI_PASSWORD=Cr4ne-Lantern-19\n', { d: 44 });
  P2("/srv/www/intranet/index.html", "<!doctype html>\n<html>\n<head><title>Harbourline intranet</title></head>\n<body>\n<h1>Good morning, Harbourline</h1>\n<p>Next sailing: 14:20, berth 4.</p>\n</body>\n</html>\n", { owner: "deploy", group: "www-data", d: 12 });
  P2("/srv/www/intranet/static/app.css", "body { font-family: sans-serif; margin: 2rem; }\n", { owner: "deploy", group: "www-data", d: 30 });
  P2("/srv/www/intranet/static/logo.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 8h10L8 10H2z"/></svg>\n', { owner: "deploy", group: "www-data", d: 90 });
  dir("/srv/share", { group: "analysts", mode: 1533 });
  P2("/srv/share/README.txt", "Shared folder for the analysts group.\nPut finished work here. Do not store passwords.\n", { owner: "priya", group: "analysts", d: 21 });
  P2("/srv/share/shipments.csv", "id,depot,container,weight_kg,status,date\n" + (() => {
    const r = rng(9);
    let s2 = "";
    for (let i = 0; i < 60; i++) s2 += `${8800 + i},${pick(r, ["north", "south", "east", "north"])},HLXU${1e5 + Math.floor(r() * 899999)},${900 + Math.floor(r() * 21e3)},${pick(r, ["delivered", "delivered", "delivered", "in-transit", "held"])},2026-11-${String(1 + Math.floor(i / 4)).padStart(2, "0")}
`;
    return s2;
  })(), { owner: "priya", group: "analysts", mode: 436, d: 3 });
  P2("/var/backups/passwd.bak", vfs.get("/etc/passwd").data, { mode: 384, d: 1 });
  P2("/usr/share/dict/words", "abacus able about absent access account actor adapt address admin alarm album alert alias allow alpha anchor angle apple apply april arch archive array arrow audit author backup badge balance banner barrel basic batch beacon berth binary block board bolt border bottle bounce bridge brief browser buffer bundle cable cache canal captain cargo carrier castle chain channel chart check chief cipher circle claim client cloud coast code column command compass console container copy core course crane create credit crew crypto cursor cycle daemon data deck decode default delay delta depot detail device digit direct dock domain double draft drive driver echo edge editor effect email empty engine enter entry error escape event exact exit export extra fabric factor fetch field file filter final find finger firewall flag fleet flood floor focus folder follow force format forward frame freight front garden gate gauge ghost global grant graph green grid group guard guest habit hammer handle harbour hash header height hidden history host hotel hour".split(" ").join("\n") + "\n", { d: 300 });
  const L2 = { owner: "learner" };
  dir("/home/learner", { ...L2, mode: 488, d: 0 });
  P2("/home/learner/.bashrc", BASHRC, { ...L2, d: 40 });
  P2("/home/learner/.profile", '# ~/.profile: executed by the command interpreter for login shells.\nif [ -f "$HOME/.bashrc" ]; then\n    . "$HOME/.bashrc"\nfi\n', { ...L2, d: 40 });
  P2("/home/learner/.bash_logout", "# ~/.bash_logout\n", { ...L2, d: 40 });
  P2("/home/learner/welcome.txt", `Welcome to ${host}, a server at Harbourline Logistics.

This is your account for the Linux 101 labs. Nothing here is real,
so you cannot break anything that matters. Try things.

Your password for sudo is: shellschool

Lost? Type "man" and a command name, or open the Command Guide.
`, { ...L2, d: 2 });
  P2("/home/learner/notes.txt", "things to remember\n------------------\n- tab completes names\n- up arrow brings back the last command\n- ctrl+c stops whatever is running\n- q leaves the manual\n", { ...L2, d: 2 });
  for (const d of ["Documents", "Downloads", "Pictures"]) dir("/home/learner/" + d, { ...L2, d: 3 });
  P2("/home/learner/Documents/onboarding.txt", "Day 1: get a laptop, meet the team.\nDay 2: Linux 101.\nDay 3: find out where the good coffee is.\n", { ...L2, d: 5 });
  P2("/home/learner/Documents/server-list.txt", "files01  10.20.4.17  file shares and sync\nweb01    10.20.4.20  public website\nbackup01 10.20.4.60  nightly backups\n", { ...L2, d: 5 });
  P2("/home/learner/Downloads/definitely-not-a-prank.url", "[InternetShortcut]\nURL=https://www.youtube.com/watch?v=dQw4w9WgXcQ\n", { ...L2, d: 1 });
  for (const [u, m] of [["ops", 488], ["priya", 493], ["marcus", 448], ["deploy", 488]]) {
    dir("/home/" + u, { owner: u, mode: m, d: 6 });
    P2(`/home/${u}/.bashrc`, BASHRC, { owner: u });
  }
  P2("/home/priya/todo.txt", "- check the held containers\n- ask ops to clean up /srv/share\n- book leave\n", { owner: "priya", d: 2 });
  P2("/home/priya/.bash_history", "ls\ncd /srv/share\nvim shipments.csv\nexit\n", { owner: "priya", mode: 384, d: 1 });
  P2("/home/ops/restart-notes.txt", "nginx: sudo systemctl restart nginx\n", { owner: "ops", d: 9 });
  P2("/root/.bashrc", BASHRC);
  P2("/root/README", "You are root. Read twice, type once.\n", { d: 100 });
  const procs = new Procs([
    { pid: 1, ppid: 0, cmd: "/sbin/init", name: "systemd", mem: 0.3, rss: 13312, vsz: 167648, stat: "Ss", time: "0:41" },
    { pid: 2, ppid: 0, cmd: "[kthreadd]", name: "kthreadd", mem: 0, rss: 0, vsz: 0 },
    { pid: 17, ppid: 2, cmd: "[rcu_preempt]", name: "rcu_preempt", mem: 0, rss: 0, vsz: 0, stat: "I", time: "1:02" },
    { pid: 18, ppid: 2, cmd: "[migration/0]", name: "migration/0", mem: 0, rss: 0, vsz: 0 },
    { pid: 84, ppid: 2, cmd: "[kswapd0]", name: "kswapd0", mem: 0, rss: 0, vsz: 0 },
    { pid: 391, cmd: "/usr/lib/systemd/systemd-journald", name: "systemd-journal", mem: 0.6, rss: 24320, vsz: 66828, stat: "Ss", time: "0:22" },
    { pid: 588, user: "systemd+", cmd: "/usr/lib/systemd/systemd-networkd", name: "systemd-network", mem: 0.2, rss: 9344, vsz: 19004, stat: "Ss" },
    { pid: 612, user: "systemd+", cmd: "/usr/lib/systemd/systemd-resolved", name: "systemd-resolve", mem: 0.3, rss: 12928, vsz: 21588, stat: "Ss", time: "0:09" },
    { pid: 701, cmd: "/usr/sbin/cron -f -P", name: "cron", mem: 0, rss: 2816, vsz: 6824, stat: "Ss" },
    { pid: 706, user: "message+", cmd: "@dbus-daemon --system --address=systemd: --nofork", name: "dbus-daemon", rss: 5120, vsz: 9640, stat: "Ss" },
    { pid: 718, user: "syslog", cmd: "/usr/sbin/rsyslogd -n -iNONE", name: "rsyslogd", rss: 6272, vsz: 222508, stat: "Ssl", time: "0:18" },
    { pid: 733, cmd: "/usr/lib/systemd/systemd-logind", name: "systemd-logind", rss: 8832, vsz: 18152, stat: "Ss" },
    { pid: 802, cmd: "sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups", name: "sshd", rss: 8064, vsz: 12020, stat: "Ss", time: "0:33" },
    { pid: 934, cmd: "nginx: master process /usr/sbin/nginx -g daemon on; master_process on;", name: "nginx", rss: 2304, vsz: 11156, stat: "Ss" },
    { pid: 936, ppid: 934, user: "www-data", cmd: "nginx: worker process", name: "nginx", mem: 0.1, rss: 5376, vsz: 12880, time: "0:51" },
    { pid: 937, ppid: 934, user: "www-data", cmd: "nginx: worker process", name: "nginx", mem: 0.1, rss: 5376, vsz: 12880, time: "0:49" },
    { pid: 1184, user: "root", cmd: "/usr/bin/python3 /opt/harbour-sync/agent.py --config /etc/harbour-sync/sync.conf", name: "harbour-sync", cpu: 1.2, mem: 1.4, rss: 57344, vsz: 214820, stat: "Ssl", time: "12:40" },
    { pid: 1990, user: "ops", cmd: "/usr/lib/systemd/systemd --user", name: "systemd", rss: 11264, vsz: 20060, stat: "Ss", start: "Nov17" },
    { pid: 2031, ppid: 802, cmd: "sshd: ops [priv]", name: "sshd", rss: 10240, vsz: 14724, stat: "Ss", start: "Nov17" },
    { pid: 2044, ppid: 2031, user: "ops", cmd: "sshd: ops@pts/1", name: "sshd", rss: 7040, vsz: 14984, start: "Nov17" },
    { pid: 2045, ppid: 2044, user: "ops", cmd: "-bash", name: "bash", tty: "pts/1", rss: 5248, vsz: 8736, stat: "Ss+", start: "Nov17" },
    { pid: 2101, ppid: 802, cmd: "sshd: learner [priv]", name: "sshd", rss: 10368, vsz: 14724, stat: "Ss", start: "09:14" },
    { pid: 2113, ppid: 2101, user: "learner", cmd: "sshd: learner@pts/0", name: "sshd", rss: 7168, vsz: 14984, start: "09:14" }
  ], { start: 4100 });
  const http = { "http://intranet.harbourline.lab/": { body: vfs.get("/srv/www/intranet/index.html").data }, "http://intranet.harbourline.lab/tools/checklist.txt": { type: "text/plain", body: "New server checklist\n--------------------\n[ ] Who am I, and what may I do?   whoami; id; sudo -l\n[ ] What is this machine?          hostname; uname -a; cat /etc/os-release\n[ ] What is running?               ps aux; ss -tuln\n[ ] Who else is here?              who; last\n[ ] Is there space?                df -h; free -h\n" }, "http://intranet.harbourline.lab/old": { status: 301, headers: { Location: "http://intranet.harbourline.lab/" }, body: "" }, "http://coffee.harbourline.lab/": { status: 418, type: "text/plain", body: "I'm a teapot, short and stout.\nTry the kitchen on floor 2.\n" }, "http://api.harbourline.lab/v2/status": { type: "application/json", body: '{"status":"ok","depots":{"north":"up","south":"up","east":"degraded"},"queue":3}\n' } };
  const net = { ip, domain: "harbourline.lab", http, dns: { "intranet.harbourline.lab": "10.20.4.17", "api.harbourline.lab": "10.20.4.25", "coffee.harbourline.lab": "10.20.4.25", coffee: "10.20.4.25", "files01.harbourline.lab": "10.20.4.17", files01: "10.20.4.17", "web01.harbourline.lab": "10.20.4.20", web01: "10.20.4.20", "backup01.harbourline.lab": "10.20.4.60", backup01: "10.20.4.60" }, up: ["10.20.4.1", "10.20.4.17", "10.20.4.20", "10.20.4.60", "10.20.4.8"], listen: [{ proto: "udp", addr: "127.0.0.53", port: 53, name: "systemd-resolve", pid: 612 }, { proto: "tcp", addr: "0.0.0.0", port: 22, name: "sshd", pid: 802 }, { proto: "tcp", addr: "0.0.0.0", port: 80, name: "nginx", pid: 934 }, { proto: "tcp", addr: "127.0.0.1", port: 8712, name: "harbour-sync", pid: 1184 }], remote: {} };
  if (host !== "backup01") {
    const v2 = new VFS({ now });
    for (const d of ["/usr", "/etc", "/home", "/tmp", "/var", "/backups"]) v2.put(d, { type: "d", mtime: day(90) });
    installBinaries(v2, [], BUILTINS);
    v2.put("/home/learner", { type: "d", owner: "learner", mode: 488, mtime: day(3) });
    v2.put("/home/learner/readme.txt", { data: "backup01 keeps nightly copies of every server.\nThis week's set is in /backups.\n", owner: "learner", mtime: day(3) });
    v2.put("/etc/hostname", { data: "backup01\n" });
    v2.put("/etc/passwd", { data: vfs.get("/etc/passwd").data });
    for (let i = 1; i <= 5; i++) v2.put(`/backups/files01-2026-11-${12 + i}.tar.gz`, { data: "\b\0" + noise(2e3 + i * 77, 40 + i), bin: true, mtime: day(6 - i, 3, 0) });
    v2.put("/backups/SHA256SUMS", { data: "see the weekly report\n", mtime: day(1, 3, 5) });
    net.remote = { "backup01.harbourline.lab": { host: "backup01", vfs: v2, users: { learner: users.learner }, fingerprint: "SHA256:Qm8rT1vYwH3kLzXcN5bJfUe7dPaSgR2iOoV9tMnWlEs" }, backup01: { host: "backup01", vfs: v2, users: { learner: users.learner }, fingerprint: "SHA256:Qm8rT1vYwH3kLzXcN5bJfUe7dPaSgR2iOoV9tMnWlEs" } };
  }
  const w2 = { vfs, users, procs, net, now, host, skip: (ms) => {
    off.t += ms;
  } };
  attach(w2, { admin });
  const fp = (h2) => "SHA256:" + btoa(h2 + "harbourline-host-key-0123456789").replace(/[=+/]/g, "x").slice(0, 43);
  net.self = { host, vfs, users, procs, net, sys: w2.sys, fingerprint: fp(host) };
  for (const [h2, d] of Object.entries(remotes ?? {})) {
    const r = linuxFor({ ...d, world: { admin: true, ...d.world, host: h2, ip: d.ip, clock: off } });
    const R4 = { host: h2, vfs: r.vfs, users: r.users, procs: r.procs, net: r.net, sys: r.sys, via: d.via, fingerprint: fp(h2), hostkey: d.hostkey, ready: r.ready };
    r.net.self = R4;
    net.remote[h2] = R4;
    net.remote[h2 + ".harbourline.lab"] = R4;
    net.dns[h2] = net.dns[h2 + ".harbourline.lab"] = d.ip;
    net.up.push(d.ip);
  }
  return w2;
}
function linuxFor(d) {
  const w2 = buildLinux({ ...d.world ?? {}, remotes: d.remotes });
  const user = d.user ?? "learner";
  for (const [n, u] of Object.entries(d.users ?? {})) if (u && !w2.users[n]) w2.users[n] = { ...u, groups: [n], group: n, home: u.home ?? "/home/" + n };
  for (const f of d.files ?? []) if (f.link) w2.vfs.put(f.path, { type: "l", target: f.link, owner: f.owner ?? user });
  else w2.vfs.put(f.path, { type: f.dir ? "d" : "f", bin: f.binary || void 0, data: f.b64 ? atob(f.b64) : f.binary ? f.content.replace(/%NOISE(\d*)%/g, (_, n) => noise(300, +n || 1)) : f.content ?? "", owner: f.owner ?? user, group: f.group, mode: f.mode ? parseInt(f.mode, 8) : void 0, mtime: w2.now() - (f.age ?? 1) * 864e5 });
  for (const p of d.procs ?? []) w2.procs.add(p);
  if (d.conns) w2.net.conns = d.conns;
  for (const n of Object.keys(d.users ?? {})) if (d.users[n] && !d.users[n].keep) {
    const g = w2.users[n];
    if (g && g.uid === d.users[n].uid && !w2.users._groups[n]) delete w2.users[n];
  }
  setup(w2, d);
  w2.missing = w2.missing2;
  return w2;
}

// src/apps/disk.js
var N = 264;
var FILES = [["ntoskrnl.exe", 26, "#5e7387"], ["pagefile.sys", 34, "#7a8a94"], ["harbour-lights.mp3", 18, "#8a55d7"], ["holiday-video.mp4", 44, "#dc7a28"], ["quarterly-report.xlsx", 7, "#2e9e5b"], ["contract-draft.docx", 5, "#2f63c4"], ["payroll-notes.txt", 3, "#d23b2f"], ["photo-berth4.jpg", 11, "#1b87ab"]];
var TXT = ["Payroll notes, November. Do not share. Mira approved the bonus list on Monday. The archive password was changed to: SHELLSCH", "OOL{deleted_is_not_gone}. Tell finance in person, not by mail. The old laptop goes back to IT on Friday, so remember to clear", " this file from it first. Emptying the recycle bin should be enough, right? (No. That is why you are in this lab.)  END OF FILE"];
var disk_default = {
  title: "Disk Explorer",
  w: 940,
  h: 580,
  min: [460, 360],
  desc: "partitions blocks recover deleted files",
  create(el, ctx) {
    const S3 = ctx.state, m = ctx.machine;
    const D = m.disk ??= build();
    let sel = null, pick2 = [], part = null;
    const grid = h("div.dk-g", { ariaLabel: "Disk blocks" }), side = h("div.dk-s"), files = h("div.dk-f"), bar = h("div.dk-p"), pinfo = h("div.dk-pi");
    function build() {
      const r = rng(12), b = Array(N).fill(null);
      const L2 = FILES.map(([name, n, c]) => ({ name, n, c, blocks: [], state: "ok" }));
      const put3 = (f, i, k) => {
        b[i] = { f, k };
        f.blocks[k] = i;
      };
      const pay = L2.find((f) => f.name === "payroll-notes.txt");
      [141, 38, 207].forEach((i, k) => put3(pay, i, k));
      let at = 4;
      for (const f of L2) {
        if (f === pay) continue;
        for (let k = 0; k < f.n; k++) {
          while (b[at]) at++;
          put3(f, at, k);
          at++;
          if (r() < 0.16) at += Math.floor(r() * 9);
          if (at >= N) at = b.indexOf(null);
        }
      }
      return { b, L: L2, wiped: false, bin: [] };
    }
    const data2 = (i) => {
      const x = D.b[i];
      if (!x) return D.wiped ? "\0".repeat(48) : "\0".repeat(48);
      if (x.zero) return "\0".repeat(48);
      if (x.f.name === "payroll-notes.txt") return TXT[x.k];
      const r = rng(i * 31);
      return Array.from({ length: 96 }, () => String.fromCharCode(33 + Math.floor(r() * 200))).join("");
    };
    const PT = [["EFI system", "100 MB", "FAT32", 0.07, "#dc7a28", "Holds the boot loader. The firmware can read this simple file system, so this is where starting up begins."], ["Reserved", "16 MB", "none", 0.05, "#7a8a94", "A small gap the operating system keeps for itself."], ["C: Harbour laptop", "930 GB", "NTFS", 0.76, "#2f7fd6", "The operating system, programs and your files. The blocks below are part of this partition."], ["Recovery", "1 GB", "NTFS", 0.12, "#8a55d7", "A spare copy of the start-up tools, for when C: is broken."]];
    bar.append(...PT.map(([n, sz, fs, w2, c, d]) => h("button", { type: "button", style: { flexGrow: w2 * 100, "--c": c }, onClick: (e) => {
      for (const x of bar.children) x.classList.toggle("on", x === e.currentTarget);
      clear(pinfo).append(h("b", {}, n), ` ${sz}, ${fs}. ${d}`);
      S3?.set("disk.part:" + n.split(" ")[0]);
    } }, h("b", {}, n), h("small", {}, sz))));
    pinfo.append("Disk 0: hard disk, 1 TB, GPT partition table. Click a partition.");
    const cells = Array.from({ length: N }, (_, i) => h("button", { type: "button", "data-i": i, ariaLabel: `Block ${i}`, onClick: () => {
      sel = i;
      S3?.set("disk.block");
      draw();
    } }));
    grid.append(...cells);
    const draw = () => {
      cells.forEach((c, i) => {
        const x = D.b[i];
        c.className = x ? x.zero ? "free" : x.f.state === "ok" ? "used" : "ghost" : "free";
        c.style.setProperty("--c", x && !x.zero ? x.f.c : "transparent");
        if (sel === i) c.classList.add("sel");
        if (pick2.includes(i)) {
          c.classList.add("pick");
          c.textContent = pick2.indexOf(i) + 1;
        } else c.textContent = "";
        c.title = `Block ${i}: ${x && !x.zero ? x.f.state === "ok" ? x.f.name : "free, but old data is still here" : "free"}`;
      });
      clear(files).append(h("h3", {}, "Files on C:"), ...D.L.filter((f) => f.state === "ok").map((f) => h("div.dk-fr", { onPointerenter: () => hl(f, true), onPointerleave: () => hl(f, false) }, h("i", { style: { background: f.c } }), h("span", {}, f.name), h("small", {}, `${f.n} blocks`), h("button.ib", { type: "button", title: "Move to recycle bin", ariaLabel: `Delete ${f.name}`, onClick: () => {
        if (f.name === "ntoskrnl.exe" || f.name === "pagefile.sys") {
          play("bad");
          S3?.set("disk.kernel");
          ctx.desk.notify(`${f.name} is in use`, "The operating system needs this file, so it will not let you delete it.", { icon: "disk", kind: "bad" });
          return;
        }
        f.state = "bin";
        S3?.set("disk.binned:" + f.name);
        play("close");
        draw();
      } }, "×"))), h("h3", {}, `Recycle bin (${D.L.filter((f) => f.state === "bin").length})`), ...D.L.filter((f) => f.state === "bin").map((f) => h("div.dk-fr", {}, h("i", { style: { background: f.c } }), h("span", {}, f.name), h("button.btn.sm", { type: "button", onClick: () => {
        f.state = "ok";
        draw();
      } }, "Restore"))), D.L.some((f) => f.state === "bin") ? h("button.btn.sm.warnb", { type: "button", onClick: () => {
        for (const f of D.L) if (f.state === "bin") {
          f.state = "gone";
          S3?.set("disk.deleted:" + f.name);
        }
        play("close");
        draw();
        ctx.desk.notify("Recycle bin emptied", "The names are gone from the list. Look at the blocks.", { icon: "disk" });
      } }, "Empty recycle bin") : h("p.dim", {}, "Empty"), h("h3", {}, "Free space"), h("button.btn.sm", { type: "button", onClick: wipe }, "Overwrite free space"));
      detail();
    };
    const hl = (f, on3) => f.blocks.forEach((i) => cells[i].classList.toggle("hl", on3));
    const detail = () => {
      clear(side);
      if (sel != null) {
        const x = D.b[sel], t = data2(sel), txt = t.replace(/[^\x20-\x7e]/g, "·");
        const z = /^\0+$/.test(t);
        side.append(h("h3", {}, `Block ${sel}`), h("p.dim", {}, x && !x.zero ? x.f.state === "ok" ? `Belongs to ${x.f.name}, part ${x.k + 1}` : "Marked as free. The old contents have not been overwritten." : "Free. Nothing but zeros."), h("pre.dk-d", {}, z ? "00 ".repeat(48) : txt), h("button.btn.sm", { type: "button", disabled: pick2.includes(sel) || pick2.length > 5, onClick: () => {
          pick2.push(sel);
          play("snap");
          draw();
        } }, "Add to recovery"));
      } else side.append(h("h3", {}, "Block"), h("p.dim", {}, "Click any square to read what is stored there. Hatched squares are free, but still hold old data."));
      const ol = h("ol.dk-o", {}, pick2.map((i, k) => {
        const li = h("li", { onPointerdown: (e) => {
          if (e.target.closest("button")) return;
          const H2 = li.offsetHeight + 4;
          let to = k;
          drag(e, { start: () => li.classList.add("dragging"), move: (_, dy) => {
            li.style.transform = `translateY(${dy}px)`;
            to = Math.max(0, Math.min(pick2.length - 1, Math.round(k + dy / H2)));
          }, end: (_, mv) => {
            if (mv) {
              pick2.splice(to, 0, pick2.splice(k, 1)[0]);
              play("snap");
            }
            draw();
          } });
        } }, h("b", {}, k + 1), h("span", {}, `Block ${i}`), h("small", {}, data2(i).replace(/[^\x20-\x7e]/g, "·").slice(0, 16)), h("button.ib", { type: "button", ariaLabel: "Move up", disabled: !k, onClick: () => {
          [pick2[k - 1], pick2[k]] = [pick2[k], pick2[k - 1]];
          draw();
        } }, "↑"), h("button.ib", { type: "button", ariaLabel: "Remove", onClick: () => {
          pick2.splice(k, 1);
          draw();
        } }, "×"));
        return li;
      }));
      const res2 = h("div.dk-r", { role: "status" });
      side.append(h("h3", {}, "Recovery"), pick2.length ? ol : h("p.dim", {}, "No blocks added yet. Put them in reading order, then rebuild."), pick2.length ? h("button.btn.sm.pri", { type: "button", onClick: () => {
        const t = pick2.map(data2).join("");
        if (/^\0+$/.test(t)) {
          play("bad");
          res2.append("Nothing to recover. These blocks were overwritten with zeros.");
          S3?.set("disk.norecover");
          return;
        }
        const ok2 = pick2.length === 3 && pick2.every((i, k) => D.b[i]?.f.name === "payroll-notes.txt" && D.b[i].k === k);
        clear(res2);
        if (ok2) {
          play("good");
          res2.append(h("b", {}, "File rebuilt"), h("pre.dk-d", {}, t));
          S3?.set("disk.recovered");
        } else {
          if (pick2.length === 3 && pick2.every((i) => D.b[i]?.f.name === "payroll-notes.txt")) S3?.set("disk.wrongorder");
          play("bad");
          res2.append(h("b", {}, "The pieces do not fit together"), h("pre.dk-d", {}, t.replace(/[^\x20-\x7e]/g, "·").slice(0, 260)));
        }
      } }, "Rebuild file") : "", res2);
    };
    const wipe = () => {
      const L2 = D.b.map((x, i) => [x, i]).filter(([x]) => x && !x.zero && x.f.state === "gone");
      if (!L2.length) {
        S3?.set("disk.cleanagain");
        ctx.desk.notify("Free space is already clean", "There is no leftover data to overwrite.", { icon: "disk" });
        return;
      }
      let k = 0;
      const go2 = () => {
        const n = L2[k++];
        if (!n) {
          D.wiped = true;
          play("good");
          draw();
          S3?.set("disk.wiped");
          ctx.desk.notify("Free space overwritten", "Every free block now holds zeros.", { icon: "disk" });
          return;
        }
        n[0].zero = true;
        cells[n[1]].className = "wipe";
        setTimeout(go2, calm() ? 0 : 70);
      };
      go2();
    };
    el.append(h("div.dk", {}, bar, pinfo, h("div.dk-m", {}, files, h("div.dk-c", {}, h("div.dk-lg", {}, h("span", {}, h("i.used"), "In use"), h("span", {}, h("i.ghost"), "Free, old data left"), h("span", {}, h("i.free"), "Free, empty")), grid), side)));
    draw();
  }
};

// src/apps/planner.js
var DN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var p2 = (n) => String(n).padStart(2, "0");
var LO = [0, 0, 1, 1, 0];
var N2 = [60, 24, 31, 12, 7];
var list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1);
var canon = (e) => {
  const p = cronParse(e);
  return p.error ? "" : p.f.map((s2, i) => s2.size === N2[i] ? "*" : [...s2].sort((a, b) => a - b).join()).join("|");
};
function english(expr) {
  const p = cronParse(expr);
  if (p.error) return null;
  const [M, H2, D, O, W3] = p.f.map((s2) => [...s2].sort((a, b) => a - b));
  const step = (a, n) => {
    const d2 = a[1] - a[0];
    return a.length > 2 && a[0] === 0 && a.every((x, i) => x === i * d2) && a.at(-1) + d2 >= n ? d2 : 0;
  };
  const ms = step(M, 60), hs = step(H2, 24);
  let t;
  if (H2.length === 24) t = M.length === 60 ? "Every minute" : ms ? `Every ${ms} minutes` : M.length === 1 ? M[0] ? `Every hour, at ${M[0]} minute${M[0] > 1 ? "s" : ""} past` : "Every hour, on the hour" : `Every hour, at minutes ${list(M)}`;
  else if (M.length === 1 && hs) t = `Every ${hs} hours, at ${M[0] ? M[0] + " minutes past" : "the full hour"}`;
  else if (M.length * H2.length <= 6) t = "At " + list(H2.flatMap((x) => M.map((y) => `${p2(x)}:${p2(y)}`)));
  else {
    const run = H2.length > 2 && H2.every((x, i) => x === H2[0] + i);
    t = `${M.length === 60 ? "Every minute" : ms ? `Every ${ms} minutes` : "At minutes " + list(M)}, ${run ? `from ${p2(H2[0])}:00 to ${p2(H2.at(-1))}:59` : "in the hours " + list(H2)}`;
  }
  const wd = W3.join();
  const w2 = wd === "1,2,3,4,5" ? "from Monday to Friday" : wd === "0,6" ? "on weekends" : "on " + list(W3.map((x) => DN[x]));
  const d = `on day ${list(D)} of the month`;
  const parts4 = [];
  if (D.length < 31 && W3.length < 7 && !p.star[2] && !p.star[4]) parts4.push(`${d}, and also ${w2}`);
  else {
    if (D.length < 31) parts4.push(d);
    if (W3.length < 7) parts4.push(w2);
  }
  if (!parts4.length && O.length === 12) t += H2.length < 24 ? ", every day" : "";
  if (O.length < 12) parts4.push("in " + list(O.map((x) => MN[x - 1])));
  return `${t}${parts4.length ? ", " + parts4.join(", ") : ""}.`;
}
var toField = (S3, i) => {
  const a = [...S3].sort((x, y) => x - y);
  if (!a.length || a.length === N2[i]) return "*";
  const d = a[1] - a[0];
  if (a.length > 2 && a[0] === LO[i] && a.every((x, k) => x === LO[i] + k * d) && d > 1 && a.at(-1) + d > LO[i] + N2[i] - 1) return `*/${d}`;
  const o = [];
  for (let k = 0; k < a.length; k++) {
    let j = k;
    while (a[j + 1] === a[j] + 1) j++;
    o.push(j - k >= 2 ? `${a[k]}-${a[j]}` : j > k ? `${a[k]},${a[j]}` : a[k]);
    k = j;
  }
  return o.join();
};
var planner_default = {
  title: "Schedule Planner",
  w: 900,
  h: 620,
  min: [360, 380],
  desc: "cron schedule planner clock time jobs",
  create(el, ctx) {
    const S3 = ctx.state, m = ctx.machine, Y2 = m.sys;
    let F3 = ["0", "9", "*", "*", "*"], view = null;
    const now = () => m.now();
    const inp = ["Minute", "Hour", "Day", "Month", "Weekday"].map((t, i) => h("label.pl-f", {}, h("span", {}, t), h("input", { spellcheck: false, ariaLabel: t, value: F3[i], onInput: (e) => {
      F3[i] = e.target.value.trim();
      draw(i);
    } })));
    const say = h("p.pl-say", { role: "status" }), min = h("div.pl-row.min"), hr = h("div.pl-row.hrs"), wd = h("div.pl-row.wds"), cal = h("div.pl-cal"), next = h("ol.pl-next"), clock = h("b.pl-now"), busy = h("small", { role: "status" });
    const toggle = (i, v) => {
      const p = cronParse(F3.join(" "));
      if (p.error) return;
      const s2 = p.f[i];
      if (s2.size === N2[i]) {
        s2.clear();
        s2.add(v);
      } else if (s2.has(v)) s2.delete(v);
      else s2.add(v);
      F3[i] = toField(s2, i);
      play("tick");
      draw();
    };
    const chip = (i, v, t) => h("button", { type: "button", "data-v": v, onClick: () => toggle(i, v) }, t);
    min.append(...Array.from({ length: 12 }, (_, k) => chip(0, k * 5, p2(k * 5))));
    hr.append(...Array.from({ length: 24 }, (_, k) => chip(1, k, p2(k))));
    wd.append(...[1, 2, 3, 4, 5, 6, 0].map((k) => chip(4, k, DN[k].slice(0, 3))));
    const month = () => {
      const t = view ?? now();
      const d = new Date(t), y = d.getUTCFullYear(), mo = d.getUTCMonth();
      const p = cronParse(F3.join(" "));
      const n = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), first = (new Date(Date.UTC(y, mo, 1)).getUTCDay() + 6) % 7;
      const on3 = (k) => !p.error && [...p.f[1]].some((H2) => [...p.f[0]].some((M) => cronDue(p, Date.UTC(y, mo, k, H2, M))));
      const today = Math.floor(now() / 864e5) * 864e5;
      clear(cal).append(h("div.pl-ch", {}, h("button.ib", { type: "button", ariaLabel: "Previous month", onClick: () => {
        view = Date.UTC(y, mo - 1, 1);
        month();
      } }, line("back", 16)), h("b", {}, `${MN[mo]} ${y}`), h("button.ib", { type: "button", ariaLabel: "Next month", onClick: () => {
        view = Date.UTC(y, mo + 1, 1);
        month();
      } }, line("fwd", 16))), h("div.pl-cg", {}, ["M", "T", "W", "T", "F", "S", "S"].map((x) => h("small", {}, x)), Array.from({ length: first }, () => h("span")), Array.from({ length: n }, (_, k) => h("span", { class: `${on3(k + 1) ? "on" : ""} ${Date.UTC(y, mo, k + 1) === today ? "now" : ""}` }, k + 1))));
    };
    const draw = (typed) => {
      const x = F3.join(" ");
      const p = cronParse(x);
      inp.forEach((l, i) => {
        const e = l.lastChild;
        if (typed !== i) e.value = F3[i];
        l.classList.toggle("bad", !!p.error && p.field === i);
      });
      for (const [row2, i] of [[min, 0], [hr, 1], [wd, 4]]) for (const b of row2.children) b.classList.toggle("on", !p.error && p.f[i].size < N2[i] && p.f[i].has(+b.dataset.v));
      min.classList.toggle("all", F3[0] === "*");
      hr.classList.toggle("all", F3[1] === "*");
      wd.classList.toggle("all", F3[4] === "*");
      say.textContent = p.error ? `This field does not work: ${p.error.replace("bad ", "")}. Try *, a number, 1-5, 1,15 or */10.` : english(x);
      say.classList.toggle("bad", !!p.error);
      const T4 = p.error ? [] : cronNext(p, now(), 5);
      clear(next).append(...T4.length ? T4.map((t) => h("li", {}, h("b", {}, strftime("%H:%M", t)), strftime(" %a %e %b", t))) : [h("li", {}, p.error ? "Fix the line first" : "Never in the next five years")]);
      month();
      if (!p.error) {
        S3?.set("plan.expr", x);
        S3?.set("plan.key", canon(x));
      }
    };
    const tick = () => {
      clock.textContent = strftime("%a %e %b, %H:%M:%S", now());
    };
    const jump = async (to, t) => {
      if (go2.busy) return;
      go2.busy = true;
      busy.textContent = "Moving the clock…";
      await Y2.skip(Math.max(0, to - now()));
      go2.busy = false;
      tick();
      draw();
      play("open");
      busy.textContent = t;
      anim(clock, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 260 });
      S3?.set("clock.moved", Math.round(to / 6e4));
      ctx.desk.tick?.();
    };
    const go2 = {};
    const ceil = (u) => Math.floor(now() / u) * u + u + 1500;
    const jobs = () => {
      const T4 = [...Y2.jobs().filter((j) => j.expr !== "@reboot" && j.from === "user").map((j) => cronNext(j.expr, now())[0]), ...Y2.at.map((a) => a.t)].filter(Boolean);
      if (!T4.length) {
        busy.textContent = "You have no jobs yet. Add one with crontab -e.";
        return;
      }
      const t = Math.min(...T4);
      jump(t + 1500, `Moved to ${strftime("%a %H:%M", t)}. Due jobs have run.`);
    };
    el.append(h("div.pl-w", {}, h("div.pl-top", {}, h("div.pl-fs", {}, inp), say, h("button.btn.sm.pri", { type: "button", onClick: () => {
      const x = F3.join(" ");
      ctx.desk.open("terminal");
      setTimeout(() => m.term?.type(x + " "), 60);
    } }, "Type this line in the terminal")), h("div.pl-mid", {}, h("div", {}, h("h3", {}, "Minutes"), min, h("h3", {}, "Hours"), hr, h("h3", {}, "Weekdays"), wd, h("div.pl-pre", {}, [["Every 10 minutes", "*/10 * * * *"], ["Nightly", "0 3 * * *"], ["Weekdays", "30 8 * * 1-5"], ["First of the month", "0 6 1 * *"]].map(([t, x]) => h("button.btn.sm", { type: "button", onClick: () => {
      F3 = x.split(" ");
      view = null;
      play("tick");
      draw();
    } }, t)))), h("div", {}, cal, h("h3", {}, "Next runs"), next)), h("div.pl-clk", {}, h("div", {}, h("small", {}, "Lab clock"), clock), h("div.pl-b", {}, h("button.btn.sm.pri", { type: "button", onClick: jobs }, "To the next job"), h("button.btn.sm", { type: "button", onClick: () => jump(ceil(6e5), "Moved to the next 10 minutes.") }, "+10 min"), h("button.btn.sm", { type: "button", onClick: () => jump(ceil(36e5), "Moved to the next hour.") }, "+1 hour"), h("button.btn.sm", { type: "button", onClick: () => jump(ceil(864e5), "It is a new day.") }, "Midnight")), busy)));
    draw();
    tick();
    const iv = setInterval(tick, 1e3);
    void NICK;
    return { close: () => clearInterval(iv), dispose: () => clearInterval(iv) };
  }
};

// src/apps/logview.js
var cls = (p) => p <= 3 ? "e" : p === 4 ? "w" : "i";
var logview_default = {
  title: "Log Viewer",
  w: 980,
  h: 600,
  min: [360, 340],
  desc: "log viewer journal events errors",
  create(el, ctx) {
    const S3 = ctx.state, Y2 = ctx.machine.sys;
    let unit = "", pri = 7, q = "", range = null, sel = null, raf2 = 0;
    const chart = h("div.lv-c", { ariaLabel: "Events over time. Drag to zoom in" }), brush = h("i.lv-b", { hidden: true }), list2 = h("div.lv-l", { tabIndex: 0, ariaLabel: "Events" }), side = h("div.lv-s"), cnt = h("span.lv-n"), ax = h("div.lv-x");
    const all = () => Y2.journal.filter((e) => !e.boot);
    const span = () => {
      const J2 = all();
      return range ?? [J2.find((e) => e.t > ctx.machine.now() - 4 * 864e5)?.t ?? 0, ctx.machine.now()];
    };
    const fit = (e) => (!unit || e.unit === unit) && e.pri <= pri && (!q || (e.id + " " + e.msg).toLowerCase().includes(q));
    const us = h("select", { ariaLabel: "Service", onChange: () => {
      unit = us.value;
      S3?.set("lv.unit", unit);
      draw();
    } }), ps = h("div.seg", { role: "group", ariaLabel: "Level" }, [["Everything", 7], ["Warnings", 4], ["Errors", 3]].map(([t, v]) => h("button", { type: "button", class: v === 7 ? "on" : "", onClick: (e) => {
      pri = v;
      for (const b of ps.children) b.classList.toggle("on", b === e.currentTarget);
      S3?.set("lv.pri", v);
      play("tick");
      draw();
    } }, t))), sb = h("input.hx-q", { placeholder: "Find words", spellcheck: false, ariaLabel: "Find words", onInput: () => {
      q = sb.value.trim().toLowerCase();
      S3?.set("lv.q", q);
      draw();
    } }), out = h("button.btn.sm", { type: "button", hidden: true, onClick: () => {
      range = null;
      draw();
    } }, "Show all days");
    const detail = (e) => {
      sel = e;
      clear(side).append(h("h3", {}, e.id), h("p.lv-m", {}, e.msg), h("dl", {}, [["Time", strftime("%a %F %T", e.t)], ["Service", e.unit ?? "kernel"], ["Level", `${e.pri} (${PRI[e.pri]})`], ["Process", e.pid ?? "-"]].map(([a, b]) => [h("dt", {}, a), h("dd", {}, String(b))])), e.unit?.endsWith(".service") && h("button.btn.sm", { type: "button", onClick: () => {
        ctx.desk.open("terminal");
        setTimeout(() => ctx.machine.term?.type(`journalctl -u ${e.unit.replace(".service", "")} -n 20`), 60);
      } }, "Open in the terminal"));
      S3?.set("lv.event", e.msg);
      for (const r of list2.children) r.classList.toggle("sel", r._e === e);
    };
    const draw = () => {
      const J2 = all();
      const names = [...new Set(J2.map((e) => e.unit).filter((x) => x && /\.service$/.test(x)))].sort();
      if (us.options.length !== names.length + 1) {
        clear(us).append(h("option", { value: "" }, "All services"), ...names.map((n2) => h("option", { value: n2, selected: n2 === unit }, n2.replace(".service", ""))));
      }
      const [a, b] = span();
      const E = J2.filter((e) => e.t >= a && e.t <= b && fit(e));
      const n = 60, w2 = (b - a) / n;
      const B = Array.from({ length: n }, () => ({ e: 0, w: 0, i: 0 }));
      for (const x of E) B[Math.min(n - 1, Math.floor((x.t - a) / w2))][cls(x.pri)]++;
      const mx = Math.max(1, ...B.map((x) => x.e + x.w + x.i));
      clear(chart).append(...B.map((x, i) => h("div.lv-k", { title: `${strftime("%a %H:%M", a + i * w2)}: ${x.e + x.w + x.i} events${x.e ? `, ${x.e} errors` : ""}` }, ["i", "w", "e"].map((k) => x[k] ? h("i." + k, { style: { height: Math.max(2, x[k] / mx * 100) + "%" } }) : null))), brush);
      clear(ax).append(...[0, 0.25, 0.5, 0.75, 1].map((k) => h("span", {}, strftime(b - a > 864e5 ? "%a %H:%M" : "%H:%M", a + (b - a) * k))));
      out.hidden = !range;
      const show = E.slice(-400).reverse();
      clear(list2).append(...show.map((e) => {
        const r = h("div.lv-r", { class: cls(e.pri) + (e === sel ? " sel" : ""), onClick: () => detail(e) }, h("time", {}, strftime("%b %e %H:%M:%S", e.t)), h("b", {}, e.id), h("span", {}, e.msg));
        r._e = e;
        return r;
      }));
      if (!show.length) list2.append(h("p.lv-0", {}, "Nothing matches. Loosen a filter."));
      cnt.textContent = `${E.length} event${E.length === 1 ? "" : "s"}${E.length > 400 ? ", newest 400 shown" : ""}`;
      S3?.set("lv.count", E.length);
    };
    chart.addEventListener("pointerdown", (e) => {
      const r = chart.getBoundingClientRect();
      const x0 = e.clientX - r.left;
      let x1 = x0;
      const [a, b] = span();
      drag(e, { threshold: 4, cursor: "col-resize", move: (dx) => {
        x1 = Math.max(0, Math.min(r.width, x0 + dx));
        brush.hidden = false;
        brush.style.left = Math.min(x0, x1) + "px";
        brush.style.width = Math.abs(x1 - x0) + "px";
      }, end: () => {
        brush.hidden = true;
        if (Math.abs(x1 - x0) < 6) return;
        const f = (x) => a + x / r.width * (b - a);
        range = [f(Math.min(x0, x1)), f(Math.max(x0, x1))];
        play("snap");
        S3?.set("lv.range", range.map((t) => Math.round(t / 1e3)).join());
        S3?.set("lv.zoomed");
        draw();
      } });
    });
    const old = Y2.onlog;
    const mine = (e) => {
      old?.(e);
      if (!raf2) raf2 = requestAnimationFrame(() => {
        raf2 = 0;
        if (el.isConnected) draw();
      });
    };
    Y2.onlog = mine;
    el.append(h("div.logv", {}, h("div.lv-t", {}, us, ps, sb, out, cnt), chart, ax, h("div.lv-g", {}, list2, side)));
    side.append(h("p.dim", {}, "Click an event to read it in full. Drag across the bars to zoom into a time."));
    draw();
    const off = () => {
      if (Y2.onlog === mine) Y2.onlog = old;
    };
    return { close: off, dispose: off };
  }
};

// src/apps/index.js
var APPS = { planner: planner_default, logview: logview_default, terminal: terminal_default, files: files_default, editor: editor_default, guide: guide_default, perms: perms_default, report: report_default, builder: builder_default, bits: bits_default, hex: hex_default, cpu: cpu_default, cache: cache_default, memory: memory_default, sched: sched_default, taskmgr: taskmgr_default, trace: trace_default, weather, freeram, disk: disk_default };

// src/core/kits.js
var on2 = [];
var undo = [];
var put2 = (o, add2) => {
  for (const [k, v] of Object.entries(add2 ?? {})) {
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
  const L2 = await Promise.all(names.map((n) => KITS[n]()));
  on2 = names.map((n, i) => ({ name: n, ...L2[i] }));
  for (const k of on2) {
    put2(APPS, k.apps);
    put2(cmds, k.commands);
    if (k.man) put2(MAN, readMan(k.man));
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
  on2 = [];
}
var kitMachine = (d) => on2.find((k) => k.name === d.machine)?.machine?.(d) ?? null;
var kitSetup = (m, d) => {
  for (const k of on2) if (k.name !== d.machine) k.setup?.(m, d);
};
var kitAtom = (n) => on2.find((k) => k.atoms?.[n])?.atoms[n] ?? null;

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
    const S3 = this.sets;
    if (type === "line") {
      this.lines.push({ s: a[0], code: a[1] });
      this.fresh = this.lines.at(-1);
      if (this.lines.length > 500) this.lines.shift();
    } else if (type === "ran") {
      if (a[2] === 0) S3.ran.add(a[0]);
      this.emit("command", a[0], a[2]);
    } else if (type === "read" || type === "wrote" || type === "listed" || type === "app" || type === "man" || type === "sudo") S3[type].add(a[0]);
    else if (type === "cwd") S3.cwd.add(a[0]);
    else if (type === "killed") {
      S3.killed.add(String(a[0]));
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
      let ok2 = false;
      try {
        ok2 = this.test(r.when);
      } catch (e) {
        console.warn("rabbit", r.id, e);
      }
      if (ok2) {
        this.sets.egg.add(r.id);
        this.emit("egg", r.id, true);
      }
    }
    let ch = false;
    for (const c of this.lab.checks) {
      if (this.done[c.id] || c.type === "answer_submitted" || c.type === "flag_submitted") continue;
      if (c.after && !this.done[c.after]) continue;
      let ok2 = false;
      try {
        ok2 = this.test(c.condition);
      } catch (e) {
        console.warn("check", c.id, e);
      }
      if (ok2) {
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
    const N3 = c.near ?? [];
    const s2 = line2?.s.trim();
    if (s2) {
      for (const n of N3) if (n.k === "cmd" && new RegExp(n.re, n.fl).test(s2)) return n.html;
    }
    for (const n of N3) if (n.k === "if") {
      let ok2 = false;
      try {
        ok2 = this.test(n.cond);
      } catch (e) {
        console.warn("tip", c.id, e);
      }
      if (ok2) return n.html;
    }
    if (s2 && !["answer_submitted", "flag_submitted"].includes(c.type)) {
      for (const n of N3) if (n.k === "prog" && new RegExp(`(^|[|;&]\\s*|sudo )${n.name}\\b`).test(s2)) return line2.code ? `<code>${n.name}</code> is the right command, but it reported a problem. Read the last line it printed.` : `<code>${n.name}</code> is the right command. Compare the options and the path with the task once more.`;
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
    let ok2;
    if (c.type === "flag_submitted") {
      const f = this.lab.flags.find((x) => x.id === c.flag_id);
      ok2 = text.trim() === f.value;
    } else {
      const v = norm(text);
      ok2 = c.accept.some((a) => /^\/.*\/[a-z]*$/.test(a) ? new RegExp(a.slice(1, a.lastIndexOf("/")), "i").test(v) : norm(a) === v);
    }
    if (ok2) this.finish(c);
    else {
      const nt = norm(text);
      this.lastTip = (c.near ?? []).find((n) => n.k === "ans" && norm(n.v) === nt)?.html ?? null;
    }
    return ok2;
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
          const Y2 = V.sys ?? {};
          if (p === "gw") return Y2.gw === q;
          if (p === "dns") return !!Y2.dns?.includes(q);
          return !!Y2.nics?.find((x) => x.name === p)?.addr?.includes(q);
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
          const F3 = V.sys?.fw;
          const [to, act, from] = m[2].split(/,\s*/);
          return !!F3?.rules.some((r) => r.to.replace("/tcp", "") === to && r.act.startsWith(act) && (!from || r.from === from));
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
          const U2 = this.machine.users[u];
          return !!U2 && !!sudoMay(V, { name: u, ...U2 }, "root", path, ar);
        }
        case "usage":
          return V.sys.usage(p) < +q * 1048576;
        case "on": {
          const R4 = this.machine.net.remote?.[p];
          if (!R4) return false;
          const old = this.machine;
          this.machine = R4;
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
      const K2 = kitAtom(f);
      if (K2) return !!K2(this.machine, m[2], this);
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
  let d = 0, st2 = 0, inRe = false;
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
      out.push(e.slice(st2, i));
      i += op.length - 1;
      st2 = i + 1;
    }
  }
  out.push(e.slice(st2));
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
    const A2 = this.area();
    w2 = Math.min(w2, A2.w - 16);
    hh = Math.min(hh, A2.h - 16);
    const k = this.cas++ % 6;
    const gut = A2.w - w2 > 116 && !small() ? 100 : 0;
    x ??= A2.x + gut + clamp((A2.w - gut - w2) / 2 + (k - 2) * 26, 8, Math.max(8, A2.w - gut - w2 - 8));
    y ??= A2.y + clamp((A2.h - hh) / 2 + (k - 2) * 22, 8, Math.max(8, A2.h - hh - 8));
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
    const A2 = this.area();
    if (state === "max") return { x: A2.x, y: A2.y, w: A2.w, h: A2.h };
    const hw = Math.floor(A2.w / 2), hh = Math.floor(A2.h / 2);
    const L2 = { left: [0, 0, hw, A2.h], right: [hw, 0, A2.w - hw, A2.h], tl: [0, 0, hw, hh], tr: [hw, 0, A2.w - hw, hh], bl: [0, hh, hw, A2.h - hh], br: [hw, hh, A2.w - hw, A2.h - hh] }[state];
    return { x: A2.x + L2[0], y: A2.y + L2[1], w: L2[2], h: L2[3] };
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
    const A2 = this.area();
    const w2 = Math.min(r.w, A2.w), hh = Math.min(r.h, A2.h);
    return { w: w2, h: hh, x: clamp(r.x, A2.x, A2.x + Math.max(0, A2.w - w2)), y: clamp(r.y, A2.y, A2.y + Math.max(0, A2.h - hh)) };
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
    const A2 = this.area();
    let x0 = w2.x, y0 = w2.y, zone = null;
    const gx = e.clientX - A2.ox;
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
      w2.x = clamp(x0 + dx, A2.x - w2.w + 90, A2.x + A2.w - 90);
      w2.y = clamp(y0 + dy, A2.y, A2.y + A2.h - 36);
      w2.el.style.left = w2.x + "px";
      w2.el.style.top = w2.y + "px";
      const px = ev.clientX - A2.ox - A2.x, py = ev.clientY - A2.oy - A2.y;
      const l = px < 18, r = px > A2.w - 18, t = py < 8, c = 90;
      const z = l ? py < c ? "tl" : py > A2.h - c ? "bl" : "left" : r ? py < c ? "tr" : py > A2.h - c ? "br" : "right" : t ? "max" : null;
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
    const A2 = this.area();
    const o = { x: w2.x, y: w2.y, w: w2.w, h: w2.h }, [mw, mh] = w2.min;
    drag(e, { threshold: 1, cursor: getComputedStyle(e.target).cursor, start: () => {
      w2.el.classList.add("dragging");
      w2.state = "normal";
      w2.el.dataset.state = "normal";
    }, move: (dx, dy) => {
      let { x, y, w: ww, h: hh } = o;
      if (d.includes("e")) ww = clamp(o.w + dx, mw, A2.x + A2.w - o.x);
      if (d.includes("s")) hh = clamp(o.h + dy, mh, A2.y + A2.h - o.y);
      if (d.includes("w")) {
        ww = clamp(o.w - dx, mw, o.x + o.w - A2.x);
        x = o.x + o.w - ww;
      }
      if (d.includes("n")) {
        hh = clamp(o.h - dy, mh, o.y + o.h - A2.y);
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
  const W3 = 1600, H2 = 900;
  const dark = skin === "linux";
  const g = dark ? [["#0d1a1c", "#12302f"], ["#123230", "#0f2a2c"], ["#134240", "#0e2c2f"], ["#0f3438", "#0b2126"], ["#0c262c", "#091a1f"], ["#08181c", "#061114"]] : [["#cfe6ea", "#a9d2dc"], ["#9bcad6", "#7ab6c8"], ["#6daebf", "#4f96ad"], ["#4289a1", "#2f7490"], ["#2a6781", "#1d5470"], ["#1a4a64", "#123a52"]];
  const svg2 = s("svg", { viewBox: `0 0 ${W3} ${H2}`, preserveAspectRatio: "xMidYMid slice", class: "wall", "aria-hidden": "true" });
  const defs = s("defs");
  svg2.append(defs);
  const grad = (id, a, b) => defs.append(s("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": a }), s("stop", { offset: 1, "stop-color": b })));
  grad("w0", ...dark ? ["#0a1417", "#103033"] : ["#eaf4f2", "#c9e2e6"]);
  svg2.append(s("rect", { width: W3, height: H2, fill: "url(#w0)" }));
  svg2.append(s("circle", { cx: 1180, cy: 230, r: 86, fill: dark ? "#e9f7ef" : "#fff7dd", opacity: dark ? 0.1 : 0.95 }));
  g.forEach(([a, b], i) => {
    grad("r" + i, a, b);
    const y = 330 + i * 88;
    let d = `M0 ${H2}V${y}`;
    for (let x = 0; x <= W3; x += 40) d += `L${x} ${(y + Math.sin(x / (230 - i * 14) + i * 1.9) * (34 - i * 2) + Math.sin(x / 97 + i * 2.7) * 9).toFixed(1)}`;
    svg2.append(s("path", { d: d + `V${H2}Z`, fill: `url(#r${i})` }));
  });
  return svg2;
}
var Desktop = class {
  constructor(root5, { skin, apps, machine, onReset }) {
    Object.assign(this, { root: root5, skin, apps, machine, onReset });
    this.dead = false;
    root5.className = "desk " + skin;
    clear(root5);
    this.layer = h("div.wins");
    this.icons = h("div.desk-icons");
    this.notes = h("div.notes", { role: "status", ariaLive: "polite" });
    this.bar = h("div.bar", { role: "toolbar", ariaLabel: skin === "linux" ? "Dock" : "Taskbar" });
    this.launcher = null;
    root5.append(wallpaper(skin), this.icons, this.layer, this.bar, this.notes);
    if (skin === "linux") {
      this.top = h("div.topbar", {}, h("button.top-b", { type: "button", onClick: (e) => this.toggleLauncher(e) }, "Applications"), this.clock = h("span.top-clock"), this.tray());
      root5.append(this.top);
    }
    this.wm = new WM(this.layer, { insets: () => skin === "linux" ? { t: 30, r: 0, b: small() ? 58 : 0, l: 0 } : { t: 0, r: 0, b: 48, l: 0 }, onChange: () => this.sync(), menu: (e, m) => this.menu(e, m) });
    this.wm.slot = (id) => this.slots?.[id];
    root5.addEventListener("pointerdown", this.down = (e) => {
      if (this.pop && !this.pop.contains(e.target)) this.closeMenu();
      if (this.launcher && !this.launcher.contains(e.target) && !e.target.closest(".start,.top-b")) this.toggleLauncher();
      if (e.target.closest(".wall,.desk-icons,.wins") && !e.target.closest(".win,.dicon")) {
        this.wm.focus(null);
        this.select(null);
      }
    });
    root5.addEventListener("contextmenu", this.ctx = (e) => {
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
    const list2 = h("div.l-grid");
    const show = (q) => {
      clear(list2).append(...this.apps.filter((a) => (APPS[a].title + (APPS[a].desc ?? "")).toLowerCase().includes(q)).map((id) => {
        const b = h("button.l-app", { type: "button", onClick: () => {
          this.toggleLauncher();
          this.open(id, null, b);
        } }, appIcon(APPS[id].icon ?? id, 40), h("span", {}, APPS[id].title));
        return b;
      }));
      if (!list2.children.length) list2.append(h("p.dim", {}, "Nothing found"));
    };
    const inp = h("input.l-search", { type: "search", placeholder: "Search apps", ariaLabel: "Search apps", onInput: () => show(inp.value.trim().toLowerCase()), onKeydown: (ev) => {
      if (ev.key === "Enter") list2.querySelector("button")?.click();
      if (ev.key === "Escape") this.toggleLauncher();
    } });
    show("");
    this.launcher = h("div.launcher", { role: "menu" }, inp, h("div.l-h", {}, "Apps in this lab"), list2, h("div.l-foot", {}, h("span.avatar", {}, (this.machine.userLabel ?? "L")[0].toUpperCase()), h("span", {}, this.machine.userLabel ?? "learner"), h("button.l-pow", { type: "button", title: "Reset this lab", ariaLabel: "Reset this lab", onClick: () => {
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
  notify(title, body, { action, icon, ms = 6500, kind: kind2 = "", tag } = {}) {
    if (this.dead) return;
    const n = h("div.note", { class: kind2 }, icon ? appIcon(icon, 30) : line(kind2 === "bad" ? "stop" : kind2 === "rabbit" ? "rabbit" : "bulb", 24), h("div", {}, tag && h("small.note-t", {}, tag), h("b", {}, title), body && h("p", {}, body), action && h("button.note-a", { type: "button", onClick: () => {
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
  ask({ title, body, value, ok: ok2 = "OK", cancel = "Cancel", danger, icon, run, no }) {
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
    } }, h("div.dlg-m", {}, icon && appIcon(icon, 38), h("div", {}, h("b", {}, title), body && h("div.dlg-t", {}, body), i)), h("div.dlg-f", {}, cancel && h("button.btn.sm", { type: "button", onClick: () => out(no) }, cancel), h("button.btn.sm", { type: "submit", class: danger ? "warnb" : "pri" }, ok2)));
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
var COL2 = ["#34e27a", "#4fc3f7", "#ffc14d", "#ff86b0", "#b79bff", "#ffffff"];
var GLYPH = [">_", "{ }", "$", "#", "01", "&&", "|", "~"];
var cv = null;
var cx = null;
var P = [];
var raf = 0;
var last = 0;
var W2 = 0;
var H = 0;
var R3 = (a, b) => a + Math.random() * (b - a);
function burst(x, y, n, dir, spread, pow) {
  for (let i = 0; i < n; i++) {
    const a = dir + R3(-spread, spread), v = pow * R3(0.45, 1);
    const k = Math.random();
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R3(0, 6.28), vr: R3(-9, 9), s: R3(6, 12), c: COL2[Math.floor(Math.random() * COL2.length)], k: k < 0.6 ? 0 : k < 0.8 ? 1 : 2, g: GLYPH[Math.floor(Math.random() * GLYPH.length)], t: 0, life: R3(1.5, 2.6) });
  }
}
function size2() {
  const d = Math.min(2, devicePixelRatio || 1);
  W2 = innerWidth;
  H = innerHeight;
  cv.width = W2 * d;
  cv.height = H * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
}
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1e3 || 0.016);
  last = now;
  cx.clearRect(0, 0, W2, H);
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
    removeEventListener("resize", size2);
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
      size2();
      addEventListener("resize", size2);
    }
    const f = Math.max(0.75, Math.min(1.35, Math.hypot(innerWidth, innerHeight) / 1300));
    const go2 = (n) => {
      if (!cv) return;
      burst(-10, H * 0.92, n, -1.05, 0.38, 1500 * f);
      burst(W2 + 10, H * 0.92, n, -2.09, 0.38, 1500 * f);
      burst(W2 / 2, H * 0.42, n * 0.6, -1.57, 3.14, 620 * f);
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
        size2();
        addEventListener("resize", size2);
      }
      go2(70);
    }, t));
  }
  document.querySelector(".cheer")?.remove();
  const m = h("div.cheer", { class: big ? "big" : "", ariaHidden: "true" }, h("b", {}, big ? "Lab complete!" : WORDS[w++ % WORDS.length]), sub && h("span", {}, sub));
  document.body.append(m);
  const T4 = big ? 2600 : 1150;
  anim(m, [{ opacity: 0, transform: "translate(-50%,-50%) scale(.5)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1.08)", offset: 0.16 }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.26 }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.8 }, { opacity: 0, transform: "translate(-50%,-62%) scale(.96)" }], { duration: T4, easing: "ease-out" }).then(() => calm() ? setTimeout(() => m.remove(), 900) : m.remove());
}

// src/core/world-ws.js
var exe = (n, seed, extra = "") => "MZ\0\0\0\0\0\0\0ÿÿ\0\0¸\0\0\0\0\0\0\0@\0" + "\0".repeat(34) + "\0\0\0º\0´	Í!¸LÍ!This program cannot be run in DOS mode.\r\r\n$\0\0\0\0\0\0\0PE\0\0d\0" + noise(n, seed) + extra + noise(Math.floor(n / 2), seed + 1);
var zip = () => "PK\0\0\0\b\0" + noise(700, 31);
function buildWS({ infected = false } = {}) {
  const t0 = performance.now(), now = () => NOW + (performance.now() - t0), vfs = new VFS({ now });
  const day = (d) => NOW - d * 864e5;
  const D = (p, o = {}) => vfs.put(p, { type: "d", owner: "mira", mtime: day(o.d ?? 90), ...o }), F3 = (p, data2, o = {}) => {
    const n = vfs.put(p, { data: data2, owner: "mira", mtime: day(o.d ?? 12), bin: /[\0\x80-\x9f]/.test(data2), ...o });
    if (o.pub) n.pub = o.pub;
    return n;
  };
  const H2 = "/C/Users/mira";
  for (const d of ["/C", "/C/Windows", "/C/Windows/System32", "/C/Windows/System32/drivers/etc", "/C/Program Files", "/C/Users", "/C/Users/Public", H2, H2 + "/Desktop", H2 + "/Documents", H2 + "/Downloads", H2 + "/Pictures", H2 + "/Music", H2 + "/AppData", H2 + "/AppData/Local", H2 + "/AppData/Roaming", "/C/$Recycle.Bin"]) D(d);
  const OS = "Operating system";
  for (const [n, s2] of [["svchost.exe", 5], ["lsass.exe", 6], ["csrss.exe", 7], ["services.exe", 8], ["winlogon.exe", 9], ["smss.exe", 10], ["wininit.exe", 11], ["dwm.exe", 12], ["cmd.exe", 13], ["kernel32.dll", 14], ["ntdll.dll", 15]]) F3("/C/Windows/System32/" + n, exe(900, s2), { owner: "SYSTEM", d: 60, pub: OS });
  F3("/C/Windows/explorer.exe", exe(900, 16), { owner: "SYSTEM", d: 60, pub: OS });
  F3("/C/Windows/System32/drivers/etc/hosts", "# hosts\n127.0.0.1 localhost\n", { owner: "SYSTEM", d: 200 });
  for (const [dir, n, p, s2] of [["Tidebrowser", "browser.exe", "Tide Software", 20], ["DocWriter", "docwriter.exe", "DocWriter Ltd", 21], ["Mailbox", "mailbox.exe", "Tide Software", 22], ["Tunes", "tunes.exe", "Lantern Audio", 23]]) F3(`/C/Program Files/${dir}/${n}`, exe(1100, s2), { d: 80, pub: p });
  F3(H2 + "/Documents/minutes-november.docx", zip(), { d: 6 });
  F3(H2 + "/Documents/quarterly-report.xlsx", zip(), { d: 9 });
  F3(H2 + "/Documents/to-do.txt", "Ring the depot about container 88214\nBook the dentist\nAsk IT why this laptop is so slow\n", { d: 1 });
  F3(H2 + "/Pictures/berth4.jpg", jpg(1500, 4), { d: 40 });
  F3(H2 + "/Pictures/team.png", png(), { d: 70 });
  F3(H2 + "/Music/harbour-lights.mp3", "ID3\0\0" + noise(900, 17), { d: 100 });
  F3(H2 + "/Downloads/manual-berth-crane.pdf", pdf("Berth crane manual"), { d: 20 });
  F3(H2 + "/Downloads/photo-0417.jpg", jpg(1200, 6), { d: 8 });
  F3(H2 + "/Downloads/price-list.zip", zip(), { d: 14 });
  F3(H2 + "/Downloads/readme-first.txt", "Hi Mira, the invoice you asked about is attached.\nOpen it today please, the payment is late!\n", { d: 0 });
  F3(H2 + "/Downloads/invoice-4471.pdf", exe(330, 25, "\0\0\0\0open_document_decoy\0http://203.0.113.50/gate\0SHELLSCHOOL{names_lie_bytes_dont}\0\0\0"), { d: 0 });
  F3(H2 + "/Downloads/free-ram.exe", exe(400, 26), { d: 3 });
  F3(H2 + "/Desktop/DO NOT OPEN.url", "[InternetShortcut]\nURL=https://www.youtube.com/watch?v=dQw4w9WgXcQ\n", { d: 2 });
  F3(H2 + "/AppData/Local/WeatherNow/weather.exe", exe(700, 27), { d: 5 });
  F3(H2 + "/AppData/Local/WeatherNow/settings.json", '{"city":"Harbourline","units":"c"}\n', { d: 5 });
  F3(H2 + "/AppData/Local/Tidebrowser/User Data/Saved Logins.db", "SQLite format 3\0" + noise(900, 28), { d: 0 });
  const svc = (pid2, g, o = {}) => ({ pid: pid2, ppid: 740, name: "svchost.exe", cmd: `svchost.exe -k ${g}`, user: "SYSTEM", path: "/C/Windows/System32/svchost.exe", pub: OS, desc: `Host for system services (${g})`, rss: 9e3 + pid2 * 37 % 3e4, threads: 6 + pid2 % 14, ...o });
  const sys2 = (pid2, ppid, name, desc, o = {}) => ({ pid: pid2, ppid, name, cmd: name, user: "SYSTEM", path: "/C/Windows/System32/" + name, pub: OS, desc, rss: 6e3 + pid2 * 53 % 22e3, threads: 4 + pid2 % 12, ...o });
  const app = (pid2, ppid, name, dir, pub, desc, o = {}) => ({ pid: pid2, ppid, name, cmd: name, user: "mira", path: dir + "/" + name, pub, desc, rss: 9e4, threads: 24, ...o });
  const TB = "/C/Program Files/Tidebrowser";
  const L2 = [{ pid: 4, ppid: 0, name: "System", cmd: "System", user: "SYSTEM", rss: 140, threads: 212, cpu: 0.4, pub: OS, desc: "The kernel itself" }, sys2(412, 4, "smss.exe", "Starts user sessions"), sys2(596, 412, "csrss.exe", "Core part of the desktop system"), sys2(668, 412, "wininit.exe", "Starts the background system"), sys2(700, 412, "winlogon.exe", "Handles signing in"), sys2(740, 668, "services.exe", "Starts and stops every service"), sys2(764, 668, "lsass.exe", "Checks passwords and permissions", { rss: 19800, threads: 11 }), svc(872, "DcomLaunch"), svc(960, "RPCSS", { user: "NETWORK" }), svc(1064, "netsvcs", { rss: 58e3, threads: 61, cpu: 0.6 }), svc(1120, "LocalService", { user: "LOCAL" }), svc(1236, "NetworkService", { user: "NETWORK" }), svc(1388, "LocalSystemNetworkRestricted"), svc(1572, "WbioSvcGroup"), svc(1844, "print"), sys2(1184, 700, "dwm.exe", "Draws every window on the screen", { rss: 74e3, cpu: 1.4, user: "DWM" }), { pid: 2210, ppid: 740, name: "searchindex.exe", cmd: "searchindex.exe", user: "SYSTEM", path: "/C/Windows/System32/searchindex.exe", pub: OS, desc: "Builds the search index", rss: 41e3, threads: 18, disk: 0.4, cpu: 0.5 }, { pid: 2388, ppid: 740, name: "harbourguard.exe", cmd: "harbourguard.exe", user: "SYSTEM", path: "/C/Program Files/HarbourGuard/harbourguard.exe", pub: "Lantern Security", desc: "Antivirus. Last updated 214 days ago", rss: 121e3, threads: 32, cpu: 0.8 }, { pid: 3020, ppid: 2980, name: "explorer.exe", cmd: "explorer.exe", user: "mira", path: "/C/Windows/explorer.exe", pub: OS, desc: "The desktop, taskbar and file windows", rss: 98e3, threads: 58, cpu: 0.7 }, app(4112, 3020, "browser.exe", TB, "Tide Software", "Tidebrowser", { rss: 312e3, threads: 38, cpu: 2.2, net: 1.2 }), app(4180, 4112, "browser.exe", TB, "Tide Software", "Tidebrowser: graphics", { rss: 14e4, cpu: 0.8 }), app(4236, 4112, "browser.exe", TB, "Tide Software", 'Tidebrowser: tab "Depot rota"', { rss: 204e3, cpu: 1.1 }), app(4304, 4112, "browser.exe", TB, "Tide Software", 'Tidebrowser: tab "Lunch menu"', { rss: 166e3 }), app(4520, 3020, "mailbox.exe", "/C/Program Files/Mailbox", "Tide Software", "Mailbox", { rss: 188e3, net: 0.1, threads: 31 }), app(4688, 3020, "docwriter.exe", "/C/Program Files/DocWriter", "DocWriter Ltd", "DocWriter: minutes-november.docx", { rss: 154e3 }), app(4932, 3020, "tunes.exe", "/C/Program Files/Tunes", "Lantern Audio", "Tunes", { rss: 76e3, cpu: 0.9 })];
  const procs = new Procs(L2.map((p) => ({ cpu: 0, ...p })), { start: 5200, critical: ["System", "smss.exe", "csrss.exe", "wininit.exe", "winlogon.exe", "services.exe", "lsass.exe"] });
  const startup = [{ name: "Mailbox", pub: "Tide Software", cmd: "C:\\Program Files\\Mailbox\\mailbox.exe", impact: "Low" }, { name: "Tunes helper", pub: "Lantern Audio", cmd: "C:\\Program Files\\Tunes\\tunes.exe /tray", impact: "Medium" }, { name: "HarbourGuard", pub: "Lantern Security", cmd: "C:\\Program Files\\HarbourGuard\\harbourguard.exe", impact: "High" }];
  if (infected) {
    const bad = H2 + "/AppData/Roaming/Updater";
    F3(bad + "/svch0st.exe", exe(800, 41, "\0\0pool=203.0.113.50:3333\0user=wallet-77\0threads=6\0SHELLSCHOOL{one_zero_too_many}\0\0"), { d: 0 });
    F3(bad + "/config.ini", "[pool]\nhost=203.0.113.50\nport=3333\nmax_cpu=80\n", { d: 0 });
    startup.splice(1, 0, { name: "System Updater", pub: null, cmd: "C:\\Users\\mira\\AppData\\Roaming\\Updater\\svch0st.exe", impact: "High" });
    const par = procs.add({ pid: 5012, ppid: 4688, name: "powershell.exe", cmd: "powershell.exe -WindowStyle Hidden", user: "mira", path: "/C/Windows/System32/powershell.exe", pub: OS, desc: "Command shell, running with no window", rss: 61e3, threads: 14, cpu: 0.6 });
    const mk = () => procs.add({ pid: procs.next += 14, ppid: par.pid, name: "svch0st.exe", cmd: "svch0st.exe", user: "mira", path: bad + "/svch0st.exe", desc: "", rss: 402e3, threads: 6, cpu: 78, net: 1.8, onKill: () => {
      if (procs.get(par.pid)) setTimeout(() => {
        if (procs.get(par.pid)) {
          mk();
          m.onRespawn?.();
        }
      }, 3500);
    } });
    const first = mk();
    first.pid = 5044;
  }
  const m = { skin: "ws", vfs, procs, startup, now, user: "mira", userLabel: "Mira", host: "WS-07", home: H2, users: { mira: { uid: 1e3, gid: 1e3, group: "mira", groups: ["mira"], home: H2 }, root: { uid: 0, gid: 0, group: "root", groups: ["root"], home: "/C" } }, places: [["Home", H2], ["Desktop", H2 + "/Desktop"], ["Documents", H2 + "/Documents"], ["Downloads", H2 + "/Downloads"], ["Pictures", H2 + "/Pictures"], ["C:", "/C"], ["Recycle Bin", "/C/$Recycle.Bin"]], assoc: { "weather.exe": "weather", "free-ram.exe": "freeram" } };
  return m;
}

// src/gen/index.json
var gen_default = [{ id: "01-how-computers-work", number: 1, title: "How computers work", tagline: "Build a PC, step through its processor, and see exactly what happens when a program runs.", summary: "Every attack and every defence happens somewhere in this machine. This module takes it apart until nothing inside is a mystery.", rabbits: [{ id: "rick" }, { id: "freeram" }], labs: [{ id: "01-build-and-boot", title: "Build and boot a PC", summary: "Fit every part by hand, then follow the machine from the power button to the login screen.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "cpu" }, { id: "ram" }, { id: "rest" }, { id: "post" }, { id: "usb" }, { id: "fw" }, { id: "boot" }], desktop: { apps: ["builder"] }, rabbits: [{ id: "overheat" }, { id: "carpark" }] }, { id: "02-bits-and-bytes", title: "Read raw bytes", summary: "Flip bits, read hex, and catch a program pretending to be a PDF.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "s" }, { id: "max" }, { id: "hexq" }, { id: "pdf" }, { id: "fake" }, { id: "flag" }, { id: "le" }], desktop: { apps: ["bits", "hex", "files", "editor"] }, rabbits: [{ id: "fortytwo" }, { id: "bell" }] }, { id: "03-inside-the-cpu", title: "Step through a CPU", summary: "Run a program one tick at a time, fix a bug in it, then make a number overflow.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "cycle" }, { id: "sum" }, { id: "bytes" }, { id: "fix" }, { id: "wrap" }, { id: "left" }], desktop: { apps: ["cpu"] }, rabbits: [{ id: "killscreen" }, { id: "hcf" }] }, { id: "04-memory-speed", title: "The race to feed the CPU", summary: "Sort storage by speed, then watch a cache turn slow code into fast code.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 15, checks: [{ id: "sort" }, { id: "row" }, { id: "rowq" }, { id: "col" }, { id: "best" }, { id: "why" }], desktop: { apps: ["cache"] }, rabbits: [{ id: "nanosecond" }, { id: "eons" }] }, { id: "05-memory-and-addresses", title: "Memory, addresses and a famous bug", summary: "Read raw memory, translate an address by hand, and become admin by typing too much.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 25, checks: [{ id: "name" }, { id: "score" }, { id: "page" }, { id: "phys" }, { id: "over" }, { id: "crash" }, { id: "safe" }], desktop: { apps: ["memory", "bits"] }, rabbits: [{ id: "morris" }, { id: "bobby" }] }, { id: "06-processes", title: "Processes and the task manager", summary: "Read a live process list like an analyst, follow who started what, and learn which ones never to touch.", module: "01-how-computers-work", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "count" }, { id: "loc" }, { id: "tree" }, { id: "parent" }, { id: "end" }, { id: "start" }, { id: "guard" }], desktop: { apps: ["taskmgr", "files"] }, rabbits: [{ id: "stop" }, { id: "desktop" }] }, { id: "07-threads-and-scheduling", title: "Threads, scheduling and races", summary: "Be the scheduler, spread work over cores, and lose money to a race condition.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 20, checks: [{ id: "fcfs" }, { id: "wait" }, { id: "rr" }, { id: "q1" }, { id: "bal" }, { id: "lost" }, { id: "lock" }], desktop: { apps: ["sched"] }, rabbits: [{ id: "therac" }, { id: "mars" }, { id: "starved" }] }, { id: "08-system-calls", title: "Watch a program talk to the kernel", summary: "Trace a free weather app, catch it reading saved passwords, and block it.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 20, checks: [{ id: "on" }, { id: "run" }, { id: "filter" }, { id: "file" }, { id: "ip" }, { id: "block" }], desktop: { apps: ["trace", "weather", "files"] }, rabbits: [{ id: "buddy" }, { id: "hosts" }] }, { id: "09-disks-and-files", title: "Deleted is not gone", summary: "Look under the file system, bring back a deleted file block by block, then destroy it properly.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 20, checks: [{ id: "efi" }, { id: "del" }, { id: "rec" }, { id: "flag" }, { id: "wipe" }, { id: "no" }], desktop: { apps: ["disk"] }, rabbits: [{ id: "system32" }, { id: "thirtyfive" }] }, { id: "10-the-slow-laptop", title: "Case file: the slow laptop", summary: "Mira's laptop is hot, loud and slow. Use everything you have learned to find out why.", module: "01-how-computers-work", difficulty: "intermediate", estimated_minutes: 35, checks: [{ id: "sort" }, { id: "name" }, { id: "hexd" }, { id: "flag1" }, { id: "stop" }, { id: "su" }, { id: "rm" }, { id: "rep" }], desktop: { apps: ["taskmgr", "files", "hex", "trace"] }, rabbits: [{ id: "pizza" }, { id: "initials" }] }] }, { id: "02-linux-101", number: 2, title: "Linux 101", tagline: "From your first command to finding an intruder in the logs.", summary: "Most of the internet runs on Linux, and most security tools do too. These labs cover the commands you will use every day, and end with a break-in to investigate.", rabbits: [{ id: "sl" }, { id: "cowsay" }, { id: "fortune" }, { id: "cmatrix" }, { id: "sandwich" }, { id: "forkbomb" }, { id: "rmroot" }], labs: [{ id: "01-meet-the-shell", title: "Meet the shell", summary: "Your first commands, how to get help for any command, and the keys that make you fast.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "who" }, { id: "host" }, { id: "up" }, { id: "cal" }, { id: "echo" }, { id: "man" }, { id: "apr" }, { id: "tab" }, { id: "hist" }, { id: "stop" }, { id: "list" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "elevendays" }, { id: "eliza" }] }, { id: "02-finding-your-way", title: "Finding your way around", summary: "One big tree of folders. Learn to move through it, list it properly and spot what is hidden.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "pwd" }, { id: "root" }, { id: "abs" }, { id: "big" }, { id: "rel" }, { id: "dash" }, { id: "home" }, { id: "hid" }, { id: "tree" }, { id: "stack" }, { id: "hier" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "drives" }, { id: "devnull" }] }, { id: "03-files-and-folders", title: "Make, move and remove", summary: "Turn a messy inbox into a tidy case folder, and handle the file names that trip everyone up.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "mk" }, { id: "touch" }, { id: "cp" }, { id: "mv" }, { id: "sp" }, { id: "what" }, { id: "rmd" }, { id: "dash" }, { id: "ln" }, { id: "hard" }, { id: "bak" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "toystory" }, { id: "grass" }] }, { id: "04-reading-files", title: "Read anything", summary: "Peek at huge logs without drowning in them, compare two versions, and read what is hidden in a program.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "cat" }, { id: "head" }, { id: "tail" }, { id: "wc" }, { id: "less" }, { id: "follow" }, { id: "diff" }, { id: "hexd" }, { id: "str" }, { id: "tac" }], desktop: { apps: ["terminal", "files", "editor", "guide"] }, rabbits: [{ id: "uselesscat" }, { id: "lessmore" }] }, { id: "05-nano-and-vim", title: "Edit files with nano and vim", summary: "One editor you can use right away, and one that is on every server. Learn to leave both.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "n1" }, { id: "n2" }, { id: "v1" }, { id: "v2" }, { id: "v3" }, { id: "v4" }, { id: "v5" }, { id: "v6" }, { id: "v7" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "vimexit" }, { id: "emacs" }, { id: "edstd" }] }, { id: "06-find-and-grep", title: "Find anything", summary: "Search a whole server by name, size, age and owner, then search inside files with grep.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 25, checks: [{ id: "name" }, { id: "conf" }, { id: "size" }, { id: "new" }, { id: "own" }, { id: "exec" }, { id: "which" }, { id: "g1" }, { id: "g2" }, { id: "g3" }, { id: "g4" }, { id: "flag" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "waldo" }, { id: "grepname" }] }, { id: "07-pipes-and-redirection", title: "Pipes and redirection", summary: "Join small commands into tools nobody has written yet, and decide where every byte goes.", module: "02-linux-101", difficulty: "beginner", estimated_minutes: 20, checks: [{ id: "out" }, { id: "app" }, { id: "in" }, { id: "err" }, { id: "both" }, { id: "pipe" }, { id: "uniq" }, { id: "tee" }, { id: "and" }, { id: "sub" }, { id: "xargs" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "gardenhose" }, { id: "yesman" }] }, { id: "08-text-tools", title: "Cut, sort, sed and awk", summary: "Turn raw logs and spreadsheets into answers, without opening a spreadsheet.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "cut" }, { id: "awk1" }, { id: "awk2" }, { id: "ip" }, { id: "http" }, { id: "tr" }, { id: "sed1" }, { id: "sed2" }, { id: "col" }, { id: "b64" }, { id: "sum" }], desktop: { apps: ["terminal", "files", "editor", "guide"] }, rabbits: [{ id: "caesar" }, { id: "shattered" }] }, { id: "09-permissions", title: "Users and permissions", summary: "Decide who may read, change and run. Fix five real mistakes, and use root without fear.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "id" }, { id: "calc" }, { id: "x" }, { id: "key" }, { id: "ww" }, { id: "fix" }, { id: "own" }, { id: "shadow" }, { id: "suid" }, { id: "umask" }, { id: "root" }], desktop: { apps: ["terminal", "perms", "files", "guide"] }, rabbits: [{ id: "staple" }, { id: "incident" }, { id: "beast" }] }, { id: "10-processes-and-jobs", title: "Processes, jobs and system health", summary: "See what is running and how full the machine is, stop what should not be, and keep long jobs alive after you leave.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "ps" }, { id: "tree" }, { id: "top" }, { id: "who" }, { id: "kill9" }, { id: "pkill" }, { id: "bg" }, { id: "stop" }, { id: "fg" }, { id: "nohup" }, { id: "nice" }, { id: "df" }, { id: "du" }], desktop: { apps: ["terminal", "taskmgr", "guide"] }, rabbits: [{ id: "firstborn" }, { id: "offandon" }] }, { id: "11-shell-and-scripts", title: "Your shell and your first scripts", summary: "Shape the shell to fit you, then write three small programs that do real work.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 35, checks: [{ id: "var" }, { id: "env" }, { id: "exp" }, { id: "code" }, { id: "al" }, { id: "s1" }, { id: "s2" }, { id: "s3" }, { id: "safe" }, { id: "path" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "steam" }, { id: "fizz" }] }, { id: "12-archives-packages-network", title: "Archives, packages and the network", summary: "Pack and unpack anything, install software safely, and move data between machines.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 30, checks: [{ id: "tar" }, { id: "list" }, { id: "untar" }, { id: "gz" }, { id: "apt" }, { id: "ip" }, { id: "ss" }, { id: "dns" }, { id: "curl" }, { id: "wget" }, { id: "ssh" }, { id: "scp" }], desktop: { apps: ["terminal", "files", "guide"] }, rabbits: [{ id: "tar" }, { id: "teapot" }] }, { id: "13-the-break-in", title: "Case file: the break-in on web01", summary: "Somebody got into the web server last night. Follow the trail, throw them out and write the report.", module: "02-linux-101", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "ev" }, { id: "in" }, { id: "web" }, { id: "proc" }, { id: "flag" }, { id: "kill" }, { id: "shell" }, { id: "keys" }, { id: "pw" }, { id: "rep" }], desktop: { apps: ["terminal", "report", "files", "editor"] }, rabbits: [{ id: "cuckoo" }, { id: "hackback" }] }] }, { id: "03-linux-administration", number: 3, title: "Linux administration", tagline: "Keep a server running, find out why it stopped, and decide who gets in.", summary: "Defending a server starts with running one. You keep services alive, read what the machine tells you, manage people, disks and networks, harden the system, and then survive a very bad Monday.", rabbits: [{ id: "hollywood" }, { id: "bofh" }, { id: "wall" }], labs: [{ id: "01-services", title: "Services that stay up", summary: "Find out what runs on a server, repair what does not, and write a service of your own.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 40, checks: [{ id: "st" }, { id: "failed" }, { id: "boot" }, { id: "why" }, { id: "fix" }, { id: "test" }, { id: "enable" }, { id: "stop" }, { id: "mask" }, { id: "unit" }, { id: "run" }, { id: "kill" }, { id: "drop" }], desktop: { apps: ["terminal", "editor", "files", "taskmgr"] }, rabbits: [{ id: "initwar" }, { id: "daemon" }, { id: "chaosmonkey" }] }, { id: "02-schedules", title: "Jobs on a schedule", summary: "Plan work for the middle of the night, move the clock to test it, and find out why a job that works by hand fails in cron.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 40, checks: [{ id: "read" }, { id: "plan1" }, { id: "plan2" }, { id: "add" }, { id: "mail" }, { id: "path" }, { id: "log" }, { id: "sys" }, { id: "dot" }, { id: "name" }, { id: "once" }, { id: "timer" }, { id: "when" }], desktop: { apps: ["planner", "terminal", "editor", "files"] }, rabbits: [{ id: "friday13" }, { id: "y2038" }, { id: "midnightrush" }, { id: "teatime" }] }, { id: "03-logs", title: "Read what the server tells you", summary: "Follow events across services, find out why the server once restarted, and keep the logs from filling the disk.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 40, checks: [{ id: "unit" }, { id: "err" }, { id: "start" }, { id: "boot" }, { id: "kern" }, { id: "follow" }, { id: "auth" }, { id: "tag" }, { id: "route" }, { id: "rot" }, { id: "force" }, { id: "size" }], desktop: { apps: ["terminal", "logview", "editor", "files"] }, rabbits: [{ id: "moth" }, { id: "knots" }, { id: "log4shell" }] }, { id: "04-accounts", title: "People and privileges", summary: "A new colleague starts, another one has left, and somebody has far too many rights. Put it in order.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "add" }, { id: "pw" }, { id: "grp" }, { id: "join" }, { id: "zero" }, { id: "lock" }, { id: "hand" }, { id: "del" }, { id: "svc" }, { id: "who" }, { id: "rule" }, { id: "safe" }, { id: "skip" }, { id: "dir" }, { id: "acl" }], desktop: { apps: ["terminal", "perms", "editor", "files"] }, rabbits: [{ id: "nobodyhome" }, { id: "chess" }, { id: "sixdigits" }] }, { id: "05-ssh", title: "SSH, keys and locked doors", summary: "Replace passwords with keys, reach servers that are hidden behind others, and close the doors that attackers try first.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "key" }, { id: "copy" }, { id: "agent" }, { id: "mitm" }, { id: "conf" }, { id: "jump" }, { id: "tun" }, { id: "perm" }, { id: "eff" }, { id: "nopw" }, { id: "root" }, { id: "prove" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "port22" }, { id: "bishop" }, { id: "halfsecond" }] }, { id: "06-packages", title: "Packages, updates and trust", summary: "Repair a broken package source, update a server without surprises, and find a program that somebody has secretly replaced.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "bad" }, { id: "upd" }, { id: "count" }, { id: "sec" }, { id: "hold" }, { id: "up" }, { id: "boot" }, { id: "own" }, { id: "ver" }, { id: "inst" }, { id: "dbg" }, { id: "fix" }, { id: "purge" }, { id: "auto" }, { id: "daily" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "leftpad" }, { id: "supercow" }, { id: "debian" }] }, { id: "07-disks", title: "Disks that grow", summary: "Make a full file system larger while people are using it, add new ones, and learn what LVM, inodes and swap are for.", module: "03-linux-administration", difficulty: "advanced", estimated_minutes: 45, checks: [{ id: "full" }, { id: "vg" }, { id: "new" }, { id: "pv" }, { id: "ext" }, { id: "grow" }, { id: "cam" }, { id: "mount" }, { id: "tab" }, { id: "ino" }, { id: "tiny" }, { id: "swap" }, { id: "busy" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "fiveMB" }, { id: "lostfound" }, { id: "swapstory" }] }, { id: "08-network", title: "Network settings and a firewall", summary: "A server has moved to another room, and now nothing finds it. Repair its network, then decide which doors stay open.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 45, checks: [{ id: "addr" }, { id: "name" }, { id: "gw" }, { id: "plan" }, { id: "test" }, { id: "eth1" }, { id: "hosts" }, { id: "open" }, { id: "ssh" }, { id: "web" }, { id: "on" }, { id: "only" }, { id: "limit" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "haiku" }, { id: "lockedout" }, { id: "sonar" }] }, { id: "09-boot", title: "Boot, kernel and recovery", summary: "A server does not come up after a restart. Bring it back from emergency mode, then learn to control what the kernel does.", module: "03-linux-administration", difficulty: "advanced", estimated_minutes: 45, checks: [{ id: "log" }, { id: "dev" }, { id: "fix" }, { id: "go" }, { id: "nofail" }, { id: "tgt" }, { id: "blame" }, { id: "kern" }, { id: "old" }, { id: "grub" }, { id: "ctl" }, { id: "usb" }, { id: "proof" }], desktop: { apps: ["terminal", "editor", "files", "guide"] }, rabbits: [{ id: "elephants" }, { id: "hobby" }, { id: "tux" }] }, { id: "10-performance", title: "Why is this server so slow?", summary: "Everybody complains, and nobody knows why. Find out whether it is the processor, the memory or the disk, and help without switching anything off.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 50, checks: [{ id: "cores" }, { id: "trend" }, { id: "cpu" }, { id: "nice" }, { id: "wait" }, { id: "disk" }, { id: "io" }, { id: "idle" }, { id: "mem" }, { id: "oom" }, { id: "limit" }, { id: "hang" }, { id: "free" }, { id: "files" }], desktop: { apps: ["terminal", "logview", "editor", "files"] }, rabbits: [{ id: "shouting" }, { id: "turbo" }, { id: "fivehundred" }] }, { id: "11-hardening", title: "Harden a server", summary: "An auditor gives this server a terrible score. Close what nobody needs, watch what matters, and raise the score above 85.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 55, checks: [{ id: "score" }, { id: "clear" }, { id: "telnet" }, { id: "cups" }, { id: "suid" }, { id: "nosuid" }, { id: "ww" }, { id: "fixww" }, { id: "ssh" }, { id: "banner" }, { id: "pw" }, { id: "audit" }, { id: "caught" }, { id: "f2b" }, { id: "unban" }, { id: "final" }], desktop: { apps: ["terminal", "logview", "editor", "files"] }, rabbits: [{ id: "hunter2" }, { id: "fishtank" }, { id: "mirai" }] }, { id: "12-backups", title: "Backups that really work", summary: "A contract has disappeared, and only the backup can help. Bring it back, then build a backup with history, encryption and a copy outside the house.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 60, checks: [{ id: "when" }, { id: "back" }, { id: "links" }, { id: "snap" }, { id: "keep" }, { id: "script" }, { id: "cron" }, { id: "pack" }, { id: "list" }, { id: "sum" }, { id: "test" }, { id: "gpg" }, { id: "away" }, { id: "open" }], desktop: { apps: ["terminal", "planner", "editor", "files"] }, rabbits: [{ id: "moontapes" }, { id: "arctic" }, { id: "myspace" }] }, { id: "13-bad-monday", title: "Case file: a very bad Monday", summary: "The website is down, the disk is full, and nobody has seen a backup since August. Repair it, and make sure that it never happens again.", module: "03-linux-administration", difficulty: "intermediate", estimated_minutes: 60, checks: [{ id: "web" }, { id: "full" }, { id: "big" }, { id: "hold" }, { id: "free" }, { id: "cause" }, { id: "up" }, { id: "rot" }, { id: "part" }, { id: "fs" }, { id: "tab" }, { id: "copy" }, { id: "night" }, { id: "test" }, { id: "patch" }, { id: "rep" }], desktop: { apps: ["terminal", "report", "logview", "planner"] }, rabbits: [{ id: "gitlab" }, { id: "spirit" }, { id: "backupday" }] }] }];

// src/data/eggs.js
var EGGS = {};
var fill2 = (m) => {
  for (const e of m.rabbits) EGGS[e.id] = { ...e, m: m.id };
  for (const l of m.labs) for (const e of l.rabbits) EGGS[e.id] = { ...e, m: m.id, lab: l.id };
};
for (const m of gen_default) fill2(m);
var learnEggs = fill2;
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
var parts3 = (l, r) => {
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
function labView(root5, mod, lab, go2) {
  const key = labKey(lab);
  const P2 = () => store.lab(key);
  const rec = P2();
  let tab = "mission", desk = null, state = null, machine = null, open = null, dead = false, timers = [], openG = null, tipHtml = null, tipFor = null, rabOpen = false, beat = 0;
  const panel = h("section.mission", { ariaLabel: "Mission" }), body = h("div.m-body"), stage = h("div.stage"), host = h("div");
  const n = mod.labs.indexOf(lab);
  const tabs = h("div.m-tabs", { role: "tablist" }, [["lesson", "Lesson"], ["mission", "Mission"], ["quiz", "Quiz"]].map(([k, t], i) => h("button", { type: "button", role: "tab", "data-k": k, onClick: () => show(k) }, h("i.tk", { "data-n": i + 1 }), t)), h("span.m-pct", { role: "status", title: "Lesson, mission and quiz together" }));
  const state3 = () => parts3(lab, P2());
  const marks = () => {
    const s2 = state3();
    for (const b of tabs.querySelectorAll("button")) {
      const ok2 = { lesson: s2.read, mission: s2.mission === 1, quiz: s2.quiz }[b.dataset.k];
      b.classList.toggle("ok", ok2);
      const i = b.querySelector(".tk");
      i.replaceChildren(ok2 ? line("check", 13) : i.dataset.n);
      b.setAttribute("aria-label", { lesson: "Lesson", mission: "Mission", quiz: "Quiz" }[b.dataset.k] + (ok2 ? ", done" : ""));
    }
    tabs.querySelector(".m-pct").textContent = s2.pct + "%";
  };
  const nextPart = () => {
    const s2 = state3();
    return !s2.read ? "lesson" : s2.mission < 1 ? "mission" : !s2.quiz ? "quiz" : null;
  };
  const full3 = h("button.btn.sm.ghost.full", { type: "button", hidden: !document.fullscreenEnabled, onClick: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen() });
  const fsDraw = () => {
    const on3 = !!document.fullscreenElement;
    full3.title = on3 ? "Leave full screen" : "Full screen";
    full3.setAttribute("aria-label", full3.title);
    full3.replaceChildren(line(on3 ? "shrink" : "expand", 18), h("span", {}, on3 ? "Exit full screen" : "Full screen"));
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
  clear(root5).append(view);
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
      const S3 = state;
      machine.sys.note = (x, ...a) => S3.note(x, ...a);
      for (const R4 of Object.values(machine.net.remote)) if (R4.sys) R4.sys.note = () => S3.poke();
      clearInterval(beat);
      const Y2 = machine.sys;
      beat = setInterval(() => !dead && Y2.tick(), 1e3);
    }
    if (machine.kind) {
      const S3 = state;
      machine.note = (x, ...a) => S3.note(x, ...a);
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
      const N3 = lab.desktop.notify;
      if (N3 && !quiet) later(1600, () => desk.notify(N3.title, N3.body, { icon: N3.icon ?? "report", ms: 15e3 }));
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
    const L2 = holesOf(mod.id, e.lab), c = L2.filter((x) => store.data.eggs[x.id]).length;
    desk.notify(e.title, e.story, { kind: "rabbit", ms: 14e3, tag: fresh ? `Rabbit hole ${c} of ${L2.length} ${e.lab ? "in this lab" : "that work anywhere in this module"}` : null, action: e.link && { label: e.link[0] + " (new tab)", run: () => window.open(e.link[1], "_blank", "noopener,noreferrer") } });
    body.querySelector(".rab")?.replaceWith(holes());
  }
  function holes() {
    const part = (t, L2) => {
      const n2 = L2.filter((e) => store.data.eggs[e.id]).length;
      return [h("h3", {}, t, h("span", {}, `${n2} of ${L2.length} found`)), h("ul", {}, L2.map((e) => store.data.eggs[e.id] ? h("li.got", {}, line("rabbit", 18), h("div", {}, h("b", {}, e.title), h("p", {}, e.story), e.link && h("a", { href: e.link[1], target: "_blank", rel: "noopener noreferrer" }, e.link[0]))) : h("li", {}, line("search", 18), h("div", { html: e.clueHtml }))))];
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
      const on3 = tipHtml && e.dataset.tip === tipFor;
      if (!on3) {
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
      const L2 = g.checks.map((id) => lab.checks.find((c) => c.id === id)), dn = L2.filter((c) => D[c.id]).length, all = dn === L2.length, shown = gi === cg;
      const first = no;
      no += L2.length;
      const items = h("ol.objs", { hidden: !shown }, L2.map((c, i) => {
        const ok2 = !!D[c.id], on3 = c === cur && !ok2;
        const li = h("li", { class: `${ok2 ? "ok" : ""} ${on3 ? "on" : ""}`, "data-c": c.id }, h("button.o-h", { type: "button", ariaExpanded: String(on3), onClick: () => {
          if (ok2) return;
          open = c.id;
          openG = gi;
          tipHtml = null;
          mission();
          drawStrip();
        } }, h("span.o-n", {}, ok2 ? line("check", 15) : first + i + 1), h("span.o-t", { html: c.titleHtml })), on3 && card(c));
        if (c.id === flash) anim(li.firstChild.firstChild, [{ transform: "scale(.3)" }, { transform: "scale(1.25)" }, { transform: "none" }], { duration: 380 });
        return li;
      }));
      return h("section.grp", { class: `${shown ? "open" : ""} ${all ? "done" : ""}`, "data-g": gi }, h("button.g-hd", { type: "button", ariaExpanded: String(shown), onClick: () => {
        openG = shown ? -1 : gi;
        mission();
      } }, h("b", {}, g.title), h("span.g-n", {}, all ? line("check", 16) : `${dn} of ${L2.length}`), line("chev", 16)), items);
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
      const A2 = c.answer;
      const typeIt = (t, w2) => {
        pane("d");
        sheetOpen(false);
        const x = desk.open(w2);
        later(80, () => x?.inst?.type ? x.inst.type(t) : (x?.inst?.term ?? machine.term)?.type(t));
      };
      const T4 = lab.desktop.term ?? "terminal", cut = (t) => {
        const x = /^\[([\w-]+)\] ([\s\S]*)$/.exec(t);
        return x ? [x[2], x[1]] : [t, T4];
      };
      const mixed = A2.cmds?.some((t) => cut(t)[1] !== T4);
      return h("div.hint.answer", {}, h("b", {}, "The answer"), A2.v !== void 0 ? h("div.an-v", {}, h("code", {}, A2.v), h("button.btn.sm", { type: "button", onClick: (e) => {
        const f = e.target.closest("form").querySelector("input");
        f.value = A2.v;
        f.focus();
      } }, "Fill it in")) : A2.cmds ? [h("p", {}, A2.cmds.length > 1 ? "Run these, one after another:" : "Run this:"), A2.cmds.map((t) => cut(t)).map(([t, w2]) => h("div.an-c", {}, h("code", {}, t), mixed && h("small.an-w2", {}, desk.nameOf(w2)), h("button.btn.sm", { type: "button", onClick: () => typeIt(t, w2) }, "Type it")))] : h("ol", {}, A2.steps.map((s2) => h("li", { html: s2 }))), h("p.an-w", {}, "Before you go on, read the hints again and make sure you see why it works."));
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
    const all = mod.labs.every((l) => parts3(l, store.peek(labKey(l))).full);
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
    const L2 = h("div.md", { html: lab.lessonHtml });
    for (const t2 of L2.querySelectorAll("table")) for (const c of t2.querySelectorAll("tbody td:first-child")) c.classList.add("k");
    const S3 = Object.entries(lab.standards ?? {}).flatMap(([, v]) => v);
    clear(body).append(h("div.m-in", {}, h("h1", {}, lab.title), L2, S3.length ? h("div.std", {}, h("b", {}, "Maps to "), S3.join(", ")) : "", lessonEnd()));
    body.scrollTop = 0;
    const t = at && L2.querySelector("#" + at);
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
    const res2 = h("div.q-r", { role: "status" });
    bx.append(h(main ? "h1" : "h2", {}, title), h("p.m-sum", {}, `${Q.length} questions. Answer all of them to finish this part. You can try again as often as you like.${state3().mission < 1 ? " It is easier after the mission." : ""}`), ...Q.map((q, i) => {
      const f = h("fieldset.q", {}, h("legend", {}, h("span", { html: `${i + 1}. ${q.promptHtml}` })));
      const ex = h("p.q-x");
      q.optionsHtml.forEach((o, k) => {
        const b = h("button.q-o", { type: "button", onClick: () => {
          if (pickd[i] !== void 0) return;
          pickd[i] = k;
          const ok2 = k === q.correct;
          play(ok2 ? "good" : "bad");
          [...f.querySelectorAll(".q-o")].forEach((x, j) => {
            x.disabled = true;
            if (j === q.correct) x.classList.add("good");
            else if (j === k) x.classList.add("bad");
          });
          ex.innerHTML = `<b>${ok2 ? "Right." : "Not quite."}</b> ${q.explHtml}`;
          if (Object.keys(pickd).length === Q.length) {
            const s2 = Q.filter((z, j) => pickd[j] === z.correct).length;
            const r = P2();
            if (!r.quiz || s2 > r.quiz[0]) r.quiz = [s2, Q.length];
            store.save();
            finish();
            tabs.querySelector("[data-k=quiz]").classList.remove("new");
            const nx = nextLab(mod, lab);
            res2.append(h("b", {}, `${s2} of ${Q.length} right`), h("button.btn.sm", { type: "button", onClick: () => bx.replaceWith(quizBox(title, main)) }, "Try again"), nextPart() ? h("button.btn.sm.pri", { type: "button", onClick: () => show(nextPart()) }, WANT[nextPart()][0]) : nx ? h("a.btn.sm.pri", { href: `#/m/${nx.module}/${nx.id}` }, "Next lab") : "");
          }
        } }, h("i", {}, "ABCD"[k]), h("span", { html: o }));
        f.append(b);
      });
      f.append(ex);
      return f;
    }), res2);
    return bx;
  }
  function show(k, at) {
    tab = k;
    for (const b of tabs.querySelectorAll("button")) {
      const on3 = b.dataset.k === k;
      b.classList.toggle("on", on3);
      b.setAttribute("aria-selected", on3);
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
    const S3 = [[at(".m-tabs"), "Three steps in every lab", "Read the lesson, do the mission, then answer the quiz. A lab counts as 100% when all three are done."], [sm ? at(".strip") : at("li.on"), "Your task", sm ? "This is what to do next. Tap it to see an explanation, and to type an answer." : "One task at a time, with a short explanation. It ticks itself off when you have done it."], [at(".stage .desk"), "Your computer", "It is simulated, so you cannot break anything. Try things, click everything. Reset at the top puts it back."], [sm ? at(".pane-sw") : at(".hint-b"), sm ? "Learn and computer" : "Stuck? Switch on the light", sm ? "Switch here. The Learn side has the lesson, all tasks and the quiz. Each task has a light: tap it for a hint." : "Every task has its own hints. The first one is free, and each one tells you a little more."]].filter((x) => x[0]);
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
      const el = S3[i][0]();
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
      const [, t, x] = S3[i];
      if (sm) pane(i === 0 ? "m" : "d");
      clear(box).append(h("b", {}, t), h("p", {}, x), h("div", {}, h("span", {}, `${i + 1} of ${S3.length}`), i < S3.length - 1 && h("button.btn.sm.ghost", { type: "button", onClick: end }, "Skip"), h("button.btn.sm.pri", { type: "button", onClick: () => {
        play("tick");
        if (++i < S3.length) step();
        else end();
      } }, i < S3.length - 1 ? "Next" : "Start")));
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
var prog = (l) => parts3(l, store.peek(labKey(l)));
var solved = (l) => prog(l).full;
var begun = (l) => Object.keys(store.peek(labKey(l))?.done ?? {}).length;
var nav = (cur) => h("header.top", {}, h("div.wrap", {}, brand(), h("nav", {}, h("a", { href: "#/", class: cur === "home" ? "on" : "" }, "Foundations"), h("a", { href: "#/commands", class: cur === "cmds" ? "on" : "" }, "Commands"), h("a.hide-s", { href: "https://discord.gg/6eKJEcJVRJ", target: "_blank", rel: "noopener" }, "Discord"), h("a.hide-s", { href: "https://github.com/shellschool/shellschool-foundations", target: "_blank", rel: "noopener" }, "GitHub"), themeButton())));
var foot = () => h("footer.foot", {}, h("div.wrap", {}, h("p", {}, "All computers, companies, people and data in these labs are fictional and simulated. Authorised testing only."), h("p", {}, h("a", { href: "https://shellschool.net/" }, "shellschool.net"), h("a", { href: "https://shellschool.net/terms.html" }, "Terms"), h("a", { href: "https://shellschool.net/privacy.html" }, "Privacy"), h("a", { href: "https://shellschool.net/disclaimer.html" }, "Disclaimer"), h("a", { href: "mailto:hello@shellschool.net" }, "hello@shellschool.net"))));
function homeView(root5, go2, at) {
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
    const L2 = [...m2.labs.flatMap((l, k) => holesOf(m2.id, l.id).map((e) => [e, `${k + 1}. ${l.title}`])), ...holesOf(m2.id).map((e) => [e, "Anywhere in this module"])];
    const box = h("ul");
    const fillIn = async () => {
      if (box.firstChild) return;
      try {
        await loadModule(m2.id);
      } catch {
        box.replaceChildren(h("li", {}, "These clues could not be loaded. Open this part again to retry."));
        return;
      }
      const L3 = [...m2.labs.flatMap((l, k) => holesOf(m2.id, l.id).map((e) => [e, `${k + 1}. ${l.title}`])), ...holesOf(m2.id).map((e) => [e, "Anywhere in this module"])];
      box.replaceChildren(...L3.map(([e, where]) => h("li", { class: got(e) ? "got" : "" }, line(got(e) ? "rabbit" : "search", 20), h("div", {}, h("small.hw", {}, where), got(e) ? h("b", {}, e.title) : h("span", { html: e.clueHtml }), got(e) && e.link && h("a", { href: e.link[1], target: "_blank", rel: "noopener noreferrer" }, e.link[0])))));
    };
    return h("details", { onToggle: (e) => {
      if (e.currentTarget.open) {
        if (box.textContent.startsWith("These clues")) box.replaceChildren();
        fillIn();
      }
    } }, h("summary", {}, h("b", {}, m2.title), h("span", {}, `${L2.filter(([e]) => got(e)).length} of ${L2.length} found`), line("chev", 18)), box);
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
    const L2 = Object.entries(MAN).filter(([, m2]) => m2.cat === c), u = L2.filter(([k]) => store.data.cmds[k]).length;
    return h("li", {}, h("span", {}, c), h("div.bar-p", {}, h("i", { style: { width: u / L2.length * 100 + "%" } })), h("small", {}, `${u} / ${L2.length}`));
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
  clear(root5).append(nav("home"), h("main", {}, hero, h("div.wrap", {}, mods, eggs, you, plan)), foot());
  const m = machineFor({ machine: "linux", banner: false });
  const st2 = new LabState({ checks: [], flags: [] }, m);
  desk = new Desktop(stage, { skin: "linux", apps: ["terminal", "files", "guide"], machine: m, onReset: () => go2("#/", true) });
  desk.ctx0 = { state: st2, lab: { checks: [] } };
  st2.on((t, a) => {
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
        const A2 = desk.wm.area();
        Object.assign(f, { x: A2.x + A2.w * 0.34, y: A2.y + 22, w: Math.min(430, A2.w * 0.62), h: Math.min(290, A2.h * 0.62) });
        desk.wm.place(f);
      }
    }
    const t = desk.open("terminal");
    if (t && !small()) {
      const A2 = desk.wm.area();
      const H2 = Math.min(270, A2.h * 0.6);
      Object.assign(t, { x: A2.x + 22, y: A2.y + A2.h - H2 - 78, w: Math.min(500, A2.w * 0.72), h: H2 });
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
    const S3 = m.sh?.term;
    if (!S3 || !ta) return;
    const k = () => {
      if (!S3.el.isConnected || document.activeElement === ta || desk.dead) return;
      if (i < cmd.length) {
        S3.setLine(cmd.slice(0, ++i));
        setTimeout(k, 90);
      } else setTimeout(() => {
        if (document.activeElement !== ta && S3.el.isConnected) S3.enter();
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
var root4 = document.getElementById("app");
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
      const wait = setTimeout(() => clear(root4).append(h("p.loading", { role: "status" }, "Starting the computer...")), 250);
      try {
        const M = await loadModule(b), L2 = M.labs.find((l) => l.id === c);
        if (now !== turn) return;
        await useKits(L2.desktop);
        if (now !== turn) return;
        leave = labView(root4, M, L2, go);
      } catch (e) {
        if (now !== turn) return;
        console.error(e);
        clear(root4).append(h("div.loading", { role: "alert" }, h("p", {}, "This lab could not be loaded. Check your internet connection and try again."), h("button.btn.pri", { type: "button", onClick: () => location.reload() }, "Try again")));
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
    clear(root4).append(nav("cmds"), h("main.wrap.ref", {}, h("h1", {}, `${name} command reference`), h("p.lead", {}, `${Object.keys(book?.MAN ?? MAN).length} commands with their options and examples. All of them work in the labs.`), tabs, g.el), foot());
    scrollTo(0, 0);
    return;
  }
  document.title = "Foundations | Shell School";
  leave = homeView(root4, go, a === "m" ? b : null);
}
addEventListener("hashchange", route);
route();
