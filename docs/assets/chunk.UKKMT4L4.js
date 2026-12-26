// src/core/vfs.js
var FSErr = class _FSErr extends Error {
  constructor(code, path) {
    super(_FSErr.text[code] || code);
    this.code = code;
    this.path = path;
  }
};
FSErr.text = {
  ENOENT: "No such file or directory",
  EACCES: "Permission denied",
  ENOTDIR: "Not a directory",
  EISDIR: "Is a directory",
  EEXIST: "File exists",
  ENOTEMPTY: "Directory not empty",
  EPERM: "Operation not permitted",
  ELOOP: "Too many levels of symbolic links"
};
var enc = new TextEncoder();
var byteLen = (n) => n.bin ? n.data.length : enc.encode(n.data).length;
var toBytes = (n) => n.bin ? Uint8Array.from(n.data, (c) => c.charCodeAt(0) & 255) : enc.encode(n.data);
function normalize(path, cwd = "/") {
  const full = path.startsWith("/") ? path : cwd + "/" + path;
  const out = [];
  for (const p of full.split("/")) {
    if (!p || p === ".") continue;
    if (p === "..") out.pop();
    else out.push(p);
  }
  return "/" + out.join("/");
}
var dirname = (p) => {
  const i = p.lastIndexOf("/");
  return i <= 0 ? "/" : p.slice(0, i);
};
var basename = (p) => p.slice(p.lastIndexOf("/") + 1) || "/";
var VFS = class {
  constructor({ now = () => Date.now() } = {}) {
    this.now = now;
    this.ino = 131072;
    this.umask = 18;
    this.listeners = /* @__PURE__ */ new Set();
    this.root = this.node("d", { mode: 493 });
    this.quiet = false;
  }
  node(t, o = {}) {
    const n = { t, ino: this.ino++, mode: o.mode ?? (t === "d" ? 493 : 420), u: o.u ?? "root", g: o.g ?? o.u ?? "root", m: o.m ?? this.now() };
    if (t === "d") n.c = /* @__PURE__ */ new Map();
    if (t === "f") {
      n.data = o.data ?? "";
      n.bin = !!o.bin;
      n.links = 1;
    }
    if (t === "l") {
      n.target = o.target;
      n.mode = 511;
    }
    return n;
  }
  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  changed(type, path) {
    if (!this.quiet) for (const fn of [...this.listeners]) fn(type, path);
  }
  // ---- lookups ----
  can(n, need2, who) {
    if (!who || who.name === "root") return need2 !== "x" || n.t === "d" || (n.mode & 73) !== 0;
    const bit = { r: 4, w: 2, x: 1 }[need2];
    if (n.acl && n.u !== who.name) {
      if (n.acl.u[who.name] !== void 0) return (n.acl.u[who.name] & bit) !== 0;
      const g = Object.keys(n.acl.g).filter((x) => who.groups.includes(x));
      if (g.some((x) => n.acl.g[x] & bit)) return true;
    }
    const cls = n.u === who.name ? 6 : who.groups.includes(n.g) ? 3 : 0;
    return (n.mode >> cls & bit) !== 0;
  }
  walk(path, { follow = true, who = null, depth = 0 } = {}) {
    if (depth > 20) throw new FSErr("ELOOP", path);
    const parts = path.split("/").filter(Boolean);
    let cur = this.root, at = "";
    for (let i = 0; i < parts.length; i++) {
      if (cur.t !== "d") throw new FSErr("ENOTDIR", path);
      if (!this.can(cur, "x", who)) throw new FSErr("EACCES", path);
      const next = cur.c.get(parts[i]);
      if (!next) throw new FSErr("ENOENT", path);
      if (next.t === "l" && (follow || i < parts.length - 1)) {
        const target = normalize(next.target, at || "/");
        const rest = parts.slice(i + 1).join("/");
        return this.walk(rest ? target + "/" + rest : target, { follow, who, depth: depth + 1 });
      }
      cur = next;
      at += "/" + parts[i];
    }
    return { node: cur, path: at || "/" };
  }
  get(path, o) {
    return this.walk(path, o).node;
  }
  real(path, o) {
    return this.walk(path, o).path;
  }
  tryGet(path, o) {
    try {
      return this.get(path, o);
    } catch {
      return null;
    }
  }
  exists(path) {
    return !!this.tryGet(path);
  }
  list(path, who) {
    const n = this.get(path, { who });
    if (n.t !== "d") throw new FSErr("ENOTDIR", path);
    if (!this.can(n, "r", who)) throw new FSErr("EACCES", path);
    return [...n.c.entries()].sort((a, b) => collate(a[0], b[0]));
  }
  read(path, who) {
    const n = this.get(path, { who });
    if (n.t === "d") throw new FSErr("EISDIR", path);
    if (!this.can(n, "r", who)) throw new FSErr("EACCES", path);
    return n.dyn ? n.dyn() : n.data;
  }
  // ---- changes ----
  parentOf(path, who) {
    const { node, path: p } = this.walk(dirname(path), { who });
    if (node.t !== "d") throw new FSErr("ENOTDIR", path);
    if (!this.can(node, "w", who) || !this.can(node, "x", who)) throw new FSErr("EACCES", path);
    return { dir: node, dirPath: p, name: basename(path) };
  }
  sticky(dir, n, who) {
    if (dir.mode & 512 && who && who.name !== "root" && n.u !== who.name && dir.u !== who.name) throw new FSErr("EPERM");
  }
  write(path, data, who, { append = false, bin = false, mode, m } = {}) {
    let n = null;
    try {
      n = this.get(path, { who });
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    if (n) {
      if (n.t === "d") throw new FSErr("EISDIR", path);
      if (!this.can(n, "w", who)) throw new FSErr("EACCES", path);
      if (!append) delete n.fake;
      n.data = append ? n.data + data : data;
      n.bin = append ? n.bin || /\x00/.test(data) : bin || /\x00/.test(data);
      n.m = m ?? this.now();
      delete n.dyn;
    } else {
      const { dir, name } = this.parentOf(path, who);
      n = this.node("f", { data, bin: bin || /\x00/.test(data), mode: mode ?? 438 & ~this.umask, u: who?.name ?? "root", g: dir.mode & 1024 ? dir.g : who?.group ?? "root", m });
      dir.c.set(name, n);
      dir.m = this.now();
    }
    this.changed("write", path);
    return n;
  }
  mkdir(path, who, { parents = false, mode } = {}) {
    if (path === "/" || this.tryGet(path)) {
      if (parents && this.tryGet(path)?.t === "d") return [];
      throw new FSErr("EEXIST", path);
    }
    const made = [];
    if (parents && !this.exists(dirname(path))) made.push(...this.mkdir(dirname(path), who, { parents }));
    const { dir, name } = this.parentOf(path, who);
    dir.c.set(name, this.node("d", { mode: (mode ?? 511 & ~this.umask) | dir.mode & 1024, u: who?.name ?? "root", g: dir.mode & 1024 ? dir.g : who?.group ?? "root" }));
    dir.m = this.now();
    this.changed("mkdir", path);
    return [...made, path];
  }
  remove(path, who, { recursive = false } = {}) {
    const n = this.get(path, { who, follow: false });
    if (n.t === "d" && !recursive) throw new FSErr("EISDIR", path);
    const { dir, name } = this.parentOf(path, who);
    this.sticky(dir, n, who);
    if (n.t === "d" && n.c.size && !this.can(n, "w", who)) throw new FSErr("EACCES", path);
    dir.c.delete(name);
    dir.m = this.now();
    if (n.links) n.links--;
    this.changed("remove", path);
  }
  rmdir(path, who) {
    const n = this.get(path, { who, follow: false });
    if (n.t !== "d") throw new FSErr("ENOTDIR", path);
    if (n.c.size) throw new FSErr("ENOTEMPTY", path);
    const { dir, name } = this.parentOf(path, who);
    dir.c.delete(name);
    this.changed("remove", path);
  }
  clone(n, who, keep) {
    const o = keep ? { mode: n.mode, u: n.u, g: n.g, m: n.m } : { mode: n.mode & 511 & ~this.umask, u: who?.name ?? n.u, g: who?.group ?? n.g };
    if (n.t === "l") return this.node("l", { ...o, target: n.target });
    if (n.t === "f") {
      if (!this.can(n, "r", who)) throw new FSErr("EACCES");
      return this.node("f", { ...o, data: n.dyn ? n.dyn() : n.data, bin: n.bin });
    }
    const d = this.node("d", o);
    for (const [k, v] of n.c) d.c.set(k, this.clone(v, who, keep));
    return d;
  }
  copy(from, to, who, keep = false) {
    const src = this.get(from, { who });
    const copy = this.clone(src, who, keep);
    const ex = this.tryGet(to, { who });
    if (ex && ex.t === "f" && src.t === "f") {
      if (!this.can(ex, "w", who)) throw new FSErr("EACCES", to);
      ex.data = copy.data;
      ex.bin = copy.bin;
      ex.m = keep ? src.m : this.now();
    } else {
      const { dir, name } = this.parentOf(to, who);
      dir.c.set(name, copy);
      dir.m = this.now();
    }
    this.changed("write", to);
  }
  move(from, to, who) {
    const n = this.get(from, { who, follow: false });
    const a = this.parentOf(from, who), b = this.parentOf(to, who);
    this.sticky(a.dir, n, who);
    a.dir.c.delete(a.name);
    b.dir.c.set(b.name, n);
    a.dir.m = b.dir.m = this.now();
    this.changed("move", to);
  }
  link(target, path, who, { hard = false } = {}) {
    if (this.tryGet(path, { follow: false })) throw new FSErr("EEXIST", path);
    const { dir, name } = this.parentOf(path, who);
    if (hard) {
      const n = this.get(target, { who });
      if (n.t === "d") throw new FSErr("EPERM", target);
      n.links++;
      dir.c.set(name, n);
    } else dir.c.set(name, this.node("l", { target, u: who?.name, g: who?.group }));
    this.changed("write", path);
  }
  chmod(path, mode, who) {
    const n = this.get(path, { who });
    if (who && who.name !== "root" && n.u !== who.name) throw new FSErr("EPERM", path);
    n.mode = mode;
    this.changed("meta", path);
  }
  chown(path, u, g, who) {
    const n = this.get(path, { who });
    if (who && who.name !== "root") {
      if (u && u !== n.u || n.u !== who.name || g && !who.groups.includes(g)) throw new FSErr("EPERM", path);
    }
    if (u) n.u = u;
    if (g) n.g = g;
    this.changed("meta", path);
  }
  // ---- building worlds ----
  put(path, { type = "f", data = "", bin = false, mode, owner = "root", group, mtime, target, dyn } = {}) {
    this.quiet = true;
    const parts = path.split("/").filter(Boolean);
    let cur = this.root;
    parts.slice(0, -1).forEach((p) => {
      let nx = cur.c.get(p);
      if (!nx) {
        nx = this.node("d", { u: cur.u, g: cur.g, mode: 493, m: mtime });
        cur.c.set(p, nx);
      }
      cur = nx;
    });
    const name = parts.at(-1);
    const prev = cur.c.get(name);
    const o = { data, bin, mode, u: owner, g: group ?? owner, m: mtime, target };
    if (type === "d" && prev?.t === "d") {
      if (mode != null) prev.mode = mode;
      prev.u = owner;
      prev.g = group ?? owner;
      if (mtime) prev.m = mtime;
    } else {
      const n = this.node(type, o);
      if (dyn) n.dyn = dyn;
      cur.c.set(name, n);
    }
    this.quiet = false;
    return cur.c.get(name);
  }
  size(n) {
    if (n.t === "d") return 4096;
    if (n.t === "l") return n.target.length;
    return n.fake ?? (n.dyn ? n.dyn().length : byteLen(n));
  }
  *descend(path, who, depth = 0, onErr) {
    const n = this.get(path, { who, follow: false });
    yield { path, node: n, depth };
    if (n.t !== "d") return;
    if (!this.can(n, "r", who) || !this.can(n, "x", who)) {
      onErr?.(path);
      return;
    }
    for (const [name] of this.list(path, who)) yield* this.descend(path === "/" ? "/" + name : path + "/" + name, who, depth + 1, onErr);
  }
};
function collate(a, b) {
  const k = (s) => s.replace(/^\.+/, "").toLowerCase();
  const x = k(a), y = k(b);
  return x < y ? -1 : x > y ? 1 : a < b ? -1 : a > b ? 1 : 0;
}
function modeStr(n) {
  const m = n.mode, c = (r, w, x, s, on) => (r ? "r" : "-") + (w ? "w" : "-") + (s ? x ? on : on.toUpperCase() : x ? "x" : "-");
  return { d: "d", l: "l", f: "-" }[n.t] + c(m & 256, m & 128, m & 64, m & 2048, "s") + c(m & 32, m & 16, m & 8, m & 1024, "s") + c(m & 4, m & 2, m & 1, m & 512, "t");
}
var octal = (n) => n.mode > 511 ? n.mode.toString(8).padStart(4, "0") : n.mode.toString(8).padStart(3, "0");

// src/core/shell.js
var Incomplete = class extends Error {
};
var SyntaxErr = class extends Error {
};
var Interrupt = class extends Error {
};
var ExitSig = class {
  constructor(code) {
    this.code = code;
  }
};
var LoopSig = class {
  constructor(kind) {
    this.kind = kind;
  }
};
var OPS = ["&&", "||", "&>>", "&>", "2>&1", "1>&2", ">&2", "2>>", "2>", "1>>", "1>", "<<<", "<<", ">>", ">|", ";;", "|", "&", ";", "(", ")", "<", ">", "\n"];
var isName = (s) => /^[A-Za-z_]\w*$/.test(s);
function lex(src) {
  const toks = [];
  let i = 0;
  const n = src.length;
  const heredocs = [];
  const readSub = (open, close) => {
    let depth = 1, s = "", q = null;
    while (i < n) {
      const c = src[i];
      if (q) {
        if (c === "\\" && q === '"') {
          s += c + (src[i + 1] ?? "");
          i += 2;
          continue;
        }
        if (c === q) q = null;
      } else if (c === '"' || c === "'") q = c;
      else if (c === open) depth++;
      else if (c === close && --depth === 0) {
        i++;
        return s;
      }
      s += c;
      i++;
    }
    throw new Incomplete();
  };
  const dollar = (q, items) => {
    if (src.startsWith("$((", i)) {
      i += 3;
      const body = readSub("(", ")");
      if (src[i] === ")") i++;
      items.push({ ar: body, q });
      return;
    }
    if (src[i + 1] === "(") {
      i += 2;
      items.push({ cs: readSub("(", ")"), q });
      return;
    }
    if (src[i + 1] === "{") {
      i += 2;
      items.push({ v: readSub("{", "}"), q, br: true });
      return;
    }
    const m = /^\$([A-Za-z_]\w*|[0-9@*#?$!-])/.exec(src.slice(i, i + 80));
    if (m) {
      items.push({ v: m[1], q });
      i += m[0].length;
    } else {
      items.push({ c: "$", q: 1 });
      i++;
    }
  };
  while (i < n) {
    const c = src[i];
    if (c === " " || c === "	") {
      i++;
      continue;
    }
    if (c === "\\" && src[i + 1] === "\n") {
      i += 2;
      continue;
    }
    if (c === "#") {
      while (i < n && src[i] !== "\n") i++;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (op) {
      i += op.length;
      if (op === "\n" && heredocs.length) {
        for (const h of heredocs.splice(0)) {
          let body = "";
          let closed = false;
          while (i < n) {
            let e = src.indexOf("\n", i);
            if (e < 0) e = n;
            const line = src.slice(i, e);
            i = Math.min(n, e + 1);
            if (line === h.tag) {
              closed = true;
              break;
            }
            body += line + "\n";
          }
          if (!closed) throw new Incomplete();
          h.tok.body = body;
        }
      }
      const tok = { t: "op", v: op };
      toks.push(tok);
      if (op === "<<") {
        while (src[i] === " ") i++;
        const m = /^(['"]?)([A-Za-z_]\w*)\1/.exec(src.slice(i));
        if (!m) throw new SyntaxErr("syntax error near unexpected token `newline'");
        i += m[0].length;
        tok.quoted = !!m[1];
        heredocs.push({ tag: m[2], tok });
      }
      continue;
    }
    const items = [];
    const start = i;
    while (i < n) {
      const ch = src[i];
      if (/[\s;|&()<>]/.test(ch)) break;
      if (ch === "\\") {
        if (i + 1 >= n) throw new Incomplete();
        items.push({ c: src[i + 1], q: 1 });
        i += 2;
        continue;
      }
      if (ch === "'") {
        const e = src.indexOf("'", i + 1);
        if (e < 0) throw new Incomplete();
        items.push({ e: 1 });
        for (const x of src.slice(i + 1, e)) items.push({ c: x, q: 1 });
        i = e + 1;
        continue;
      }
      if (ch === '"') {
        i++;
        items.push({ e: 1 });
        while (true) {
          if (i >= n) throw new Incomplete();
          const x = src[i];
          if (x === '"') {
            i++;
            break;
          }
          if (x === "\\" && '"\\$`\n'.includes(src[i + 1])) {
            if (src[i + 1] !== "\n") items.push({ c: src[i + 1], q: 1 });
            i += 2;
            continue;
          }
          if (x === "$") {
            dollar(1, items);
            continue;
          }
          if (x === "`") {
            i++;
            const e = src.indexOf("`", i);
            if (e < 0) throw new Incomplete();
            items.push({ cs: src.slice(i, e), q: 1 });
            i = e + 1;
            continue;
          }
          items.push({ c: x, q: 1 });
          i++;
        }
        continue;
      }
      if (ch === "$") {
        dollar(0, items);
        continue;
      }
      if (ch === "`") {
        i++;
        const e = src.indexOf("`", i);
        if (e < 0) throw new Incomplete();
        items.push({ cs: src.slice(i, e), q: 0 });
        i = e + 1;
        continue;
      }
      items.push({ c: ch, q: 0 });
      i++;
    }
    toks.push({ t: "word", items, raw: src.slice(start, i) });
  }
  if (heredocs.length) throw new Incomplete();
  return toks;
}
var REDIR = /* @__PURE__ */ new Set(["<", ">", ">>", ">|", "2>", "2>>", "1>", "1>>", "&>", "&>>", "2>&1", "1>&2", ">&2", "<<<", "<<"]);
var CLOSERS = /* @__PURE__ */ new Set(["then", "do", "done", "fi", "else", "elif", "}", "esac"]);
function parse(src) {
  const T = lex(src);
  let p = 0;
  const peek = () => T[p];
  const isOp = (v) => peek()?.t === "op" && peek().v === v;
  const kw = () => peek()?.t === "word" ? peek().raw : null;
  const bad = (t) => new SyntaxErr(`syntax error near unexpected token \`${!t || t.v === "\n" ? "newline" : t.v ?? t.raw}'`);
  const need2 = (word) => {
    if (!peek()) throw new Incomplete();
    if (kw() !== word) throw bad(peek());
    p++;
  };
  const nl = () => {
    while (isOp("\n") || isOp(";")) p++;
  };
  const nlOnly = () => {
    while (isOp("\n")) p++;
  };
  function list(stop) {
    const items = [];
    nl();
    while (p < T.length) {
      if (kw() && stop?.has(kw())) break;
      if (isOp(")")) {
        if (stop?.has(")")) break;
        throw bad(peek());
      }
      if (isOp(";;")) {
        if (stop?.has(";;")) break;
        throw bad(peek());
      }
      const node = pipeline();
      let op = ";";
      if (peek()?.t === "op" && ["&&", "||", ";", "&", "\n"].includes(peek().v)) {
        op = peek().v;
        p++;
        if (op === "&&" || op === "||") {
          nlOnly();
          if (p >= T.length) throw new Incomplete();
        }
      } else if (peek() && !(kw() && stop?.has(kw())) && !(stop && isOp(")")) && !isOp(";;")) throw bad(peek());
      items.push({ node, op: op === "\n" ? ";" : op });
      nl();
    }
    if (stop && p >= T.length) throw new Incomplete();
    return { k: "list", items };
  }
  function pipeline() {
    let neg = false;
    if (kw() === "!") {
      neg = true;
      p++;
    }
    const cmds2 = [command()];
    while (isOp("|")) {
      p++;
      nlOnly();
      if (p >= T.length) throw new Incomplete();
      cmds2.push(command());
    }
    return cmds2.length === 1 && !neg ? cmds2[0] : { k: "pipe", cmds: cmds2, neg };
  }
  function redirs(into) {
    while (peek()?.t === "op" && REDIR.has(peek().v)) {
      const o = T[p++];
      if (o.v === "2>&1" || o.v === "1>&2" || o.v === ">&2") {
        into.push({ op: o.v === "2>&1" ? "2>&1" : "1>&2" });
        continue;
      }
      if (o.v === "<<") {
        into.push({ op: "<<", body: o.body, quoted: o.quoted });
        continue;
      }
      if (peek()?.t !== "word") throw bad(peek());
      into.push({ op: o.v, w: T[p++] });
    }
  }
  function command() {
    const k = kw();
    let node;
    if (isOp("(")) {
      p++;
      const body = list(/* @__PURE__ */ new Set([")"]));
      p++;
      node = { k: "group", body, sub: true, redirs: [] };
      redirs(node.redirs);
      return node;
    }
    if (k === "{") {
      p++;
      const body = list(/* @__PURE__ */ new Set(["}"]));
      p++;
      node = { k: "group", body, redirs: [] };
      redirs(node.redirs);
      return node;
    }
    if (k === "for") {
      p++;
      if (!peek()) throw new Incomplete();
      const v = T[p++].raw;
      if (!isName(v)) throw new SyntaxErr(`\`${v}': not a valid identifier`);
      nlOnly();
      let words = null;
      if (kw() === "in") {
        p++;
        words = [];
        while (peek()?.t === "word") words.push(T[p++]);
      }
      nl();
      need2("do");
      const body = list(/* @__PURE__ */ new Set(["done"]));
      p++;
      node = { k: "for", v, words, body, redirs: [] };
      redirs(node.redirs);
      return node;
    }
    if (k === "while" || k === "until") {
      p++;
      const cond = list(/* @__PURE__ */ new Set(["do"]));
      p++;
      const body = list(/* @__PURE__ */ new Set(["done"]));
      p++;
      node = { k: "while", until: k === "until", cond, body, redirs: [] };
      redirs(node.redirs);
      return node;
    }
    if (k === "if") {
      p++;
      const br = [];
      let els = null;
      const c0 = list(/* @__PURE__ */ new Set(["then"]));
      p++;
      br.push([c0, list(/* @__PURE__ */ new Set(["elif", "else", "fi"]))]);
      while (kw() === "elif") {
        p++;
        const c = list(/* @__PURE__ */ new Set(["then"]));
        p++;
        br.push([c, list(/* @__PURE__ */ new Set(["elif", "else", "fi"]))]);
      }
      if (kw() === "else") {
        p++;
        els = list(/* @__PURE__ */ new Set(["fi"]));
      }
      need2("fi");
      node = { k: "if", br, els, redirs: [] };
      redirs(node.redirs);
      return node;
    }
    if (k === "case") {
      p++;
      const w = T[p++];
      if (!w) throw new Incomplete();
      nlOnly();
      need2("in");
      nl();
      const arms = [];
      while (kw() !== "esac") {
        if (!peek()) throw new Incomplete();
        if (isOp("(")) p++;
        const pats = [T[p++]];
        while (isOp("|")) {
          p++;
          pats.push(T[p++]);
        }
        if (!isOp(")")) throw bad(peek());
        p++;
        const body = list(/* @__PURE__ */ new Set([";;", "esac"]));
        if (isOp(";;")) p++;
        nl();
        arms.push([pats, body]);
      }
      p++;
      return { k: "case", w, arms, redirs: [] };
    }
    if (k && CLOSERS.has(k)) throw bad(peek());
    if (peek()?.t === "word" && T[p + 1]?.v === "(" && T[p + 2]?.v === ")" && isName(k)) {
      p += 3;
      nlOnly();
      if (!peek()) throw new Incomplete();
      return { k: "func", name: k, body: command() };
    }
    node = { k: "simple", assigns: [], words: [], redirs: [], line: "" };
    redirs(node.redirs);
    while (peek()?.t === "word") {
      const w = T[p];
      const m = !node.words.length && /^([A-Za-z_]\w*)(\+?)=/.exec(w.raw);
      if (m) {
        node.assigns.push({ name: m[1], add: !!m[2], items: w.items.slice(m[0].length) });
        p++;
      } else {
        node.words.push(w);
        p++;
      }
      redirs(node.redirs);
    }
    if (!node.words.length && !node.assigns.length && !node.redirs.length) {
      if (!peek()) throw new Incomplete();
      throw bad(peek());
    }
    return node;
  }
  const out = list(null);
  if (p < T.length) throw bad(peek());
  return out;
}
function braces(items) {
  let open = -1;
  for (let i = 0; i < items.length; i++) {
    if (items[i].c !== "{" || items[i].q) continue;
    let d = 0, commas = [], close = -1;
    for (let j = i; j < items.length; j++) {
      const it = items[j];
      if (it.q || !it.c) continue;
      if (it.c === "{") d++;
      else if (it.c === "}") {
        if (--d === 0) {
          close = j;
          break;
        }
      } else if (it.c === "," && d === 1) commas.push(j);
    }
    if (close < 0) continue;
    const pre = items.slice(0, i), post = items.slice(close + 1);
    let parts = null;
    if (commas.length) {
      const cut = [i, ...commas, close];
      parts = cut.slice(0, -1).map((a, x) => items.slice(a + 1, cut[x + 1]));
    } else {
      const s = items.slice(i + 1, close).map((x) => x.c ?? "\0").join("");
      let m = /^(-?\d+)\.\.(-?\d+)(?:\.\.(\d+))?$/.exec(s);
      if (m) {
        const a = +m[1], b = +m[2], st = +(m[3] || 1) || 1, w = /^-?0\d/.test(m[1]) || /^-?0\d/.test(m[2]) ? Math.max(m[1].length, m[2].length) : 0;
        parts = [];
        for (let x = a; a <= b ? x <= b : x >= b; x += a <= b ? st : -st) {
          parts.push([...String(x).padStart(w, "0")].map((c) => ({ c, q: 0 })));
          if (parts.length > 5e3) break;
        }
      } else if (m = /^([A-Za-z])\.\.([A-Za-z])$/.exec(s)) {
        const a = m[1].charCodeAt(0), b = m[2].charCodeAt(0);
        parts = [];
        for (let x = a; a <= b ? x <= b : x >= b; x += a <= b ? 1 : -1) parts.push([{ c: String.fromCharCode(x), q: 0 }]);
      }
    }
    if (!parts) {
      open = i;
      continue;
    }
    return parts.flatMap((q) => braces([...pre, ...q, ...post]));
  }
  return [items];
}
function globRe(pat, whole = true) {
  let r = "";
  for (let i = 0; i < pat.length; i++) {
    const { c, q } = pat[i];
    if (q) r += c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    else if (c === "*") r += ".*";
    else if (c === "?") r += ".";
    else if (c === "[") {
      let j = i + 1;
      while (j < pat.length && (pat[j].c !== "]" || j === i + 1)) j++;
      if (j >= pat.length) r += "\\[";
      else {
        let s = pat.slice(i + 1, j).map((x) => x.c).join("");
        if (/^[!^]/.test(s)) s = "^" + s.slice(1);
        r += "[" + posix(s).replace(/\\/g, "\\\\") + "]";
        i = j;
      }
    } else r += c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(whole ? `^${r}$` : r, "s");
}
var globStr = (s) => globRe([...s].map((c) => ({ c, q: 0 })));
var posix = (s) => s.replace(/\[:(\w+):\]/g, (_, n) => ({ digit: "0-9", alpha: "A-Za-z", alnum: "A-Za-z0-9", upper: "A-Z", lower: "a-z", space: "\\s", punct: "!-\\/:-@\\[-`{-~", xdigit: "0-9A-Fa-f", blank: " \\t" })[n] ?? "");
function arith(src, get, set) {
  const T = src.match(/\d+|[A-Za-z_]\w*|\+\+|--|\*\*|<=|>=|==|!=|&&|\|\||[+\-*/%]=|[-+*/%()<>=!?:]|\$\w+/g) || [];
  let i = 0;
  const val = (x) => {
    x = x.replace(/^\$/, "");
    const v = get(x);
    return v === "" || v == null ? 0 : Math.trunc(Number(v)) || 0;
  };
  const L = [["||"], ["&&"], ["==", "!="], ["<", ">", "<=", ">="], ["+", "-"], ["*", "/", "%"], ["**"]];
  const op = { "||": (a, b) => +(a || b ? 1 : 0), "&&": (a, b) => a && b ? 1 : 0, "==": (a, b) => +(a === b), "!=": (a, b) => +(a !== b), "<": (a, b) => +(a < b), ">": (a, b) => +(a > b), "<=": (a, b) => +(a <= b), ">=": (a, b) => +(a >= b), "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => {
    if (!b) throw new SyntaxErr("division by 0");
    return Math.trunc(a / b);
  }, "%": (a, b) => {
    if (!b) throw new SyntaxErr("division by 0");
    return a % b;
  }, "**": (a, b) => a ** b };
  const un = () => {
    const t = T[i++];
    if (t === void 0) throw new SyntaxErr("syntax error: operand expected");
    if (t === "(") {
      const v = tern();
      i++;
      return v;
    }
    if (t === "-") return -un();
    if (t === "+") return un();
    if (t === "!") return +!un();
    if (t === "++" || t === "--") {
      const nm = T[i++];
      const v = val(nm) + (t === "++" ? 1 : -1);
      set(nm, v);
      return v;
    }
    if (/^\d/.test(t)) return /^0\d/.test(t) ? parseInt(t, 8) : +t;
    if (T[i] === "++" || T[i] === "--") {
      const v = val(t);
      set(t, v + (T[i] === "++" ? 1 : -1));
      i++;
      return v;
    }
    if (T[i] === "=") {
      i++;
      const v = tern();
      set(t, v);
      return v;
    }
    if (/^[+\-*/%]=$/.test(T[i] || "")) {
      const o = T[i++][0];
      const v = op[o](val(t), tern());
      set(t, v);
      return v;
    }
    return val(t);
  };
  const lvl = (l) => {
    if (l === L.length) return un();
    let a = lvl(l + 1);
    while (L[l].includes(T[i])) {
      const o = T[i++];
      a = op[o](a, lvl(l + 1));
    }
    return a;
  };
  const tern = () => {
    const c = lvl(0);
    if (T[i] === "?") {
      i++;
      const a = tern();
      i++;
      const b = tern();
      return c ? a : b;
    }
    return c;
  };
  return T.length ? tern() : 0;
}
var Shell = class {
  constructor({ vfs, users, user, host, procs, cmds: cmds2, now, net = {}, note = () => {
  }, missing = [] }) {
    Object.assign(this, { vfs, users, host, procs, cmds: cmds2, now, net, note });
    this.missing = new Set(missing);
    this.frames = [];
    this.funcs = {};
    this.aliases = {};
    this.history = [];
    this.jobs = [];
    this.code = 0;
    this.pos = [];
    this.jobSeq = 0;
    this.dirs = [];
    this.vars = {};
    this.exported = /* @__PURE__ */ new Set();
    this.login(user);
    this.term = null;
    this.job = null;
    this.lastBg = "";
  }
  get who() {
    return this.user;
  }
  login(name) {
    const u = this.users[name];
    this.user = { name, ...u };
    Object.assign(this.vars, { USER: name, LOGNAME: name, HOME: u.home, SHELL: "/bin/bash", PWD: u.home, OLDPWD: this.vars.OLDPWD, LANG: "en_US.UTF-8", TERM: "xterm-256color", PATH: name === "root" ? "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" : "/usr/local/bin:/usr/bin:/bin", EDITOR: "nano", HOSTNAME: this.host });
    ["USER", "LOGNAME", "HOME", "SHELL", "PWD", "LANG", "TERM", "PATH", "EDITOR"].forEach((k) => this.exported.add(k));
    this.cwd = u.home;
  }
  pushFrame(kind, change) {
    this.frames.push({ kind, user: this.user, cwd: this.cwd, vars: { ...this.vars }, host: this.host, vfs: this.vfs, procs: this.procs, exported: new Set(this.exported) });
    change();
  }
  popFrame() {
    const f = this.frames.pop();
    if (!f) return null;
    if (f.net) this.net = f.net;
    if (f.users) this.users = f.users;
    if (f.sudoUntil !== void 0) this.sudoUntil = f.sudoUntil;
    f.undo?.forEach((x) => x());
    Object.assign(this, { user: f.user, cwd: f.cwd, vars: f.vars, host: f.host, vfs: f.vfs, procs: f.procs, exported: f.exported });
    return f;
  }
  prompt() {
    const home = this.user.home;
    const d = this.cwd === home ? "~" : this.cwd.startsWith(home + "/") ? "~" + this.cwd.slice(home.length) : this.cwd;
    return { user: this.user.name, host: this.host, dir: d, sym: this.user.name === "root" ? "#" : "$" };
  }
  abs(path) {
    return normalize(path, this.cwd);
  }
  get(name) {
    if (/^\d+$/.test(name)) return name === "0" ? this.scriptName ?? "bash" : this.pos[name - 1] ?? "";
    switch (name) {
      case "?":
        return String(this.code);
      case "#":
        return String(this.pos.length);
      case "$":
        return "2114";
      case "!":
        return String(this.lastBg);
      case "@":
      case "*":
        return this.pos.join(" ");
      case "-":
        return "himBHs";
      case "RANDOM":
        return String(Math.floor(Math.random() * 32768));
      case "SECONDS":
        return String(Math.floor((this.now() - (this.born ??= this.now())) / 1e3));
      case "PWD":
        return this.cwd;
      case "UID":
      case "EUID":
        return String(this.user.uid);
    }
    return this.vars[name] ?? "";
  }
  set(name, v) {
    this.vars[name] = String(v);
    if (name === "PATH") this.note("path-changed", this.vars.PATH);
  }
  async param(body) {
    let m;
    if (m = /^#([\w@*]+)$/.exec(body)) return m[1] === "@" || m[1] === "*" ? String(this.pos.length) : String([...this.get(m[1])].length);
    if (m = /^([\w@*#?]+)$/.exec(body)) return this.get(m[1]);
    if (m = /^(\w+)(:?[-=+?])([\s\S]*)$/.exec(body)) {
      const v = this.get(m[1]), empty = m[2][0] === ":" ? v === "" : this.vars[m[1]] === void 0 && !/^\d/.test(m[1]);
      const alt = async () => await this.expandStr(m[3]);
      const o = m[2].at(-1);
      if (o === "-") return empty ? alt() : v;
      if (o === "=") {
        if (empty) {
          const a = await alt();
          this.set(m[1], a);
          return a;
        }
        return v;
      }
      if (o === "+") return empty ? "" : alt();
      if (empty) throw new SyntaxErr(`${m[1]}: ${m[3] || "parameter null or not set"}`);
      return v;
    }
    if (m = /^(\w+)(##?|%%?)([\s\S]+)$/.exec(body)) {
      const v = this.get(m[1]), pat = await this.expandStr(m[3]), long = m[2].length === 2, re = globStr(pat);
      const idx = [...Array(v.length + 1).keys()];
      if (m[2][0] === "#") {
        const c2 = (long ? idx.reverse() : idx).find((k) => re.test(v.slice(0, k)));
        return c2 == null ? v : v.slice(c2);
      }
      const c = (long ? idx : idx.reverse()).find((k) => re.test(v.slice(k)));
      return c == null ? v : v.slice(0, c);
    }
    if (m = /^(\w+)(\/\/?)([^/]+)(?:\/([\s\S]*))?$/.exec(body)) {
      const re = globRe([...await this.expandStr(m[3])].map((c) => ({ c, q: 0 })), false);
      return this.get(m[1]).replace(new RegExp(re.source, m[2] === "//" ? "g" : ""), (await this.expandStr(m[4] ?? "")).replace(/\$/g, "$$$$"));
    }
    if (m = /^(\w+):(-?\d+|\s-\d+)(?::(-?\d+))?$/.exec(body)) {
      const v = this.get(m[1]);
      let s = +m[2];
      if (s < 0) s = Math.max(0, v.length + s);
      return m[3] == null ? v.slice(s) : +m[3] < 0 ? v.slice(s, +m[3]) : v.slice(s, s + +m[3]);
    }
    if (m = /^(\w+)(\^\^?|,,?)$/.exec(body)) {
      const v = this.get(m[1]);
      const f = (s) => m[2][0] === "^" ? s.toUpperCase() : s.toLowerCase();
      return m[2].length === 2 ? f(v) : f(v.slice(0, 1)) + v.slice(1);
    }
    throw new SyntaxErr(`\${${body}}: bad substitution`);
  }
  async capture(src) {
    let out = "";
    const saved = { cwd: this.cwd, vars: { ...this.vars } };
    await this.exec(parse(src), { in: null, out: (s) => out += s, err: this.errTop ?? (() => {
    }), tty: false, sub: true });
    this.cwd = saved.cwd;
    this.vars = saved.vars;
    return out.replace(/\n+$/, "");
  }
  async expandStr(s) {
    return (await this.expandItems(lex('"' + s.replace(/"/g, '\\"') + '"')[0]?.items ?? [], { split: false })).join(" ");
  }
  async expandItems(items, { split = true, pattern = false } = {}) {
    const sets = split ? braces(items) : [items];
    const fields = [];
    for (let set of sets) {
      if (set[0]?.c === "~" && !set[0].q) {
        let j = 1;
        while (j < set.length && set[j].c && set[j].c !== "/" && !set[j].q) j++;
        const name = set.slice(1, j).map((x) => x.c).join("");
        const home = name ? this.users[name]?.home : this.vars.HOME;
        if (home) set = [...[...home].map((c) => ({ c, q: 1 })), ...set.slice(j)];
      }
      const out = [];
      let cur = [], has = false;
      const push = () => {
        if (has || cur.length) out.push(cur);
        cur = [];
        has = false;
      };
      for (const it of set) {
        if (it.e) {
          has = true;
          continue;
        }
        if (it.c !== void 0) {
          cur.push(it);
          continue;
        }
        if (it.v === "@" && it.q && split) {
          this.pos.forEach((a, k) => {
            if (k) push();
            has = true;
            for (const c of a) cur.push({ c, q: 1 });
          });
          continue;
        }
        let v;
        if (it.v !== void 0) v = it.br ? await this.param(it.v) : this.get(it.v);
        else if (it.cs !== void 0) v = await this.capture(it.cs);
        else v = String(arith(await this.expandStr(it.ar), (x) => this.get(x), (k, x) => this.set(k, x)));
        if (it.q || !split) {
          if (it.q) has = true;
          for (const c of v) cur.push({ c, q: it.q ? 1 : 0 });
          continue;
        }
        const lead = /^\s/.test(v), trail = /\s$/.test(v), ws = v.split(/\s+/).filter(Boolean);
        if (lead && cur.length) push();
        ws.forEach((w, k) => {
          if (k) push();
          for (const c of w) cur.push({ c, q: 0 });
        });
        if (trail && ws.length) push();
      }
      push();
      fields.push(...out);
    }
    if (pattern) return fields[0] ?? [];
    if (!split) return [fields.map((f) => f.map((x) => x.c).join("")).join(" ")];
    const res = [];
    for (const f of fields) {
      if (f.some((x) => !x.q && "*?[".includes(x.c))) {
        const g = this.glob(f);
        if (g.length) {
          res.push(...g);
          continue;
        }
      }
      res.push(f.map((x) => x.c).join(""));
    }
    return res;
  }
  glob(f) {
    const segs = [[]];
    for (const x of f) {
      if (x.c === "/") segs.push([]);
      else segs.at(-1).push(x);
    }
    const absolute = segs.length > 1 && !segs[0].length;
    let paths = [absolute ? "/" : ""];
    segs.forEach((s, i) => {
      if (!s.length) {
        if (i && i === segs.length - 1) paths = paths.map((p) => p + "/");
        return;
      }
      const wild = s.some((x) => !x.q && "*?[".includes(x.c)), last = i === segs.length - 1;
      const next = [];
      for (const b of paths) {
        const pre = b === "" ? "" : b.endsWith("/") ? b : b + "/";
        if (!wild) {
          const p = pre + s.map((x) => x.c).join("");
          if (this.vfs.tryGet(this.abs(p), { who: this.who, follow: false })) next.push(p);
          continue;
        }
        const re = globRe(s);
        let ents = [];
        try {
          ents = this.vfs.list(this.abs(b || "."), this.who);
        } catch {
        }
        for (const [n, node] of ents) if (re.test(n) && (s[0].c === "." || !n.startsWith("."))) {
          if (last || node.t !== "f") next.push(pre + n);
        }
      }
      paths = next;
    });
    return paths;
  }
  // ---- running ----
  async run(src) {
    const ast = parse(src);
    if (!ast.items.length) return this.code;
    const job = this.newJob(src.trim());
    const io = { in: null, out: (s) => this.term.write(s), err: (s) => this.term.write(s), tty: true, job };
    this.errTop = io.err;
    job.start(async () => {
      try {
        return await this.exec(ast, io);
      } catch (e) {
        return this.trap(e, io);
      }
    });
    return this.foreground(job);
  }
  trap(e, io) {
    if (e instanceof Interrupt) return 130;
    if (e instanceof ExitSig) {
      if (io.tty && !io.sub) {
        this.term?.exitShell?.(e.code);
      }
      return e.code;
    }
    if (e instanceof LoopSig) return 0;
    if (e instanceof SyntaxErr) {
      io.err(`bash: ${e.message}
`);
      return 1;
    }
    if (e instanceof Incomplete) {
      io.err("bash: syntax error: unexpected end of file\n");
      return 2;
    }
    throw e;
  }
  newJob(cmd) {
    const sh = this;
    const j = { cmd, state: "running", waiters: /* @__PURE__ */ new Set(), aborted: false, id: 0 };
    j.start = (fn) => {
      j.done = fn().then((c) => {
        j.state = "done";
        j.code = c;
        if (j.proc) sh.procs.drop(j.proc.pid);
        return { type: "done", code: c };
      });
    };
    j.stopP = () => new Promise((r) => {
      j.onStop = () => r({ type: "stopped" });
    });
    j.interrupt = () => {
      j.aborted = true;
      j.state = "running";
      for (const w of [...j.waiters]) w.reject(new Interrupt());
      j.resume?.();
    };
    j.stop = () => {
      if (j.state !== "running" || !j.waiters.size) return false;
      j.state = "stopped";
      if (j.proc) j.proc.stat = "T";
      j.gate = new Promise((r) => {
        j.resume = r;
      });
      j.onStop?.();
      return true;
    };
    j.cont = () => {
      if (j.state === "stopped") {
        j.state = "running";
        if (j.proc) j.proc.stat = "S";
        j.resume?.();
        j.gate = null;
      }
    };
    j.wait = async (ms) => {
      if (j.aborted) throw new Interrupt();
      await new Promise((resolve, reject) => {
        const w = { reject: (e) => {
          clearTimeout(t);
          j.waiters.delete(w);
          reject(e);
        } };
        const t = setTimeout(() => {
          j.waiters.delete(w);
          resolve();
        }, ms);
        j.waiters.add(w);
      });
      while (j.state === "stopped") {
        await j.gate;
        if (j.aborted) throw new Interrupt();
      }
    };
    return j;
  }
  async foreground(job) {
    this.job = job;
    const r = await Promise.race([job.done, job.stopP()]);
    this.job = null;
    if (r.type === "stopped") {
      if (!job.id) this.track(job);
      this.term.write(`
[${job.id}]+  Stopped                 ${job.cmd}
`);
      this.note("job-stopped");
      this.code = 148;
      return 148;
    }
    this.jobs = this.jobs.filter((j) => j !== job);
    this.code = r.code;
    return r.code;
  }
  track(job) {
    job.id = Math.max(0, ...this.jobs.map((j) => j.id)) + 1;
    this.jobs.push(job);
  }
  reap() {
    let s = "";
    for (const j of this.jobs.filter((x) => x.state === "done")) s += `[${j.id}]+  ${j.killed ? "Terminated" : j.code ? `Exit ${j.code}` : "Done"}`.padEnd(28) + `${j.cmd}
`;
    this.jobs = this.jobs.filter((x) => x.state !== "done");
    return s;
  }
  async exec(node, io) {
    if (io.job?.aborted) throw new Interrupt();
    switch (node.k) {
      case "list": {
        let skip = null, code = this.code;
        for (const { node: n, op } of node.items) {
          if (skip === "&&" ? code !== 0 : skip === "||" ? code === 0 : false) {
            if (op !== "&&" && op !== "||") skip = null;
            else skip = op;
            continue;
          }
          if (op === "&") {
            this.background(n, io);
            code = 0;
          } else code = await this.exec(n, io);
          this.code = code;
          skip = op === "&&" || op === "||" ? op : null;
          if (code !== 0 && !skip && this.flags?.e && io.sub && !io.cond && !n.neg) throw new ExitSig(code);
        }
        return code;
      }
      case "pipe": {
        let input = io.in, code = 0;
        this.note("pipeline", node.cmds.length);
        const frames = this.frames.length, keep = node.cmds.length > 1 ? { vars: { ...this.vars }, cwd: this.cwd } : null;
        for (let i = 0; i < node.cmds.length; i++) {
          const last = i === node.cmds.length - 1;
          let buf = "";
          code = await this.exec(node.cmds[i], last ? { ...io, in: input } : { ...io, in: input, out: (s) => {
            buf += s;
            if (buf.length > 4e6) throw new Interrupt();
          }, tty: false, piped: true });
          input = buf;
          if (keep) {
            this.vars = { ...keep.vars };
            if (this.frames.length === frames) this.cwd = keep.cwd;
          }
        }
        return node.neg ? +!code : code;
      }
      case "group":
        return this.withRedirs(node, io, async (o) => {
          if (!node.sub) return this.exec(node.body, o);
          const s = { cwd: this.cwd, vars: { ...this.vars } };
          try {
            return await this.exec(node.body, { ...o, sub: true });
          } catch (e) {
            if (e instanceof ExitSig) return e.code;
            throw e;
          } finally {
            this.cwd = s.cwd;
            this.vars = s.vars;
          }
        });
      case "func":
        this.funcs[node.name] = node.body;
        return 0;
      case "if":
        return this.withRedirs(node, io, async (o) => {
          for (const [c, b] of node.br) if (await this.exec(c, { ...o, cond: true }) === 0) return this.exec(b, o);
          return node.els ? this.exec(node.els, o) : 0;
        });
      case "for":
        return this.withRedirs(node, io, async (o) => {
          const vals = node.words ? (await Promise.all(node.words.map((w) => this.expandItems(w.items)))).flat() : [...this.pos];
          let code = 0;
          this.note("loop");
          for (const v of vals) {
            this.set(node.v, v);
            try {
              code = await this.exec(node.body, o);
            } catch (e) {
              if (e instanceof LoopSig) {
                if (e.kind === "break") break;
                continue;
              }
              throw e;
            }
          }
          return code;
        });
      case "while":
        return this.withRedirs(node, io, async (o) => {
          let code = 0, spins = 0;
          const src = o.in != null ? { ...o, feed: { s: o.in } } : o;
          const csrc = { ...src, cond: true };
          this.note("loop");
          while (await this.exec(node.cond, csrc) === 0 !== node.until) {
            if (++spins % 200 === 0) await io.job?.wait(0);
            if (spins > 2e5) throw new Interrupt();
            try {
              code = await this.exec(node.body, src);
            } catch (e) {
              if (e instanceof LoopSig) {
                if (e.kind === "break") break;
                continue;
              }
              throw e;
            }
          }
          return code;
        });
      case "case": {
        const v = (await this.expandItems(node.w.items, { split: false }))[0];
        for (const [pats, body] of node.arms) for (const p of pats) if (globRe(await this.expandItems(p.items, { split: false, pattern: true })).test(v)) return this.exec(body, io);
        return 0;
      }
      case "simple":
        return this.simple(node, io);
    }
  }
  background(n, io) {
    const job = this.newJob(render(n));
    const o = { ...io, in: "", job, tty: false, bg: true };
    this.track(job);
    const nm = n.words?.[0]?.raw ?? "bash";
    job.proc = this.procs?.spawn({ cmd: job.cmd, name: nm, user: this.user.name, tty: "pts/0", stat: "S", onKill: () => {
      job.killed = true;
      job.interrupt();
    } });
    this.lastBg = job.proc?.pid ?? 0;
    io.err(`[${job.id}] ${this.lastBg}
`);
    this.note("job-bg");
    job.start(async () => {
      try {
        return await this.exec(n, o);
      } catch (e) {
        return this.trap(e, o);
      }
    });
  }
  async withRedirs(node, io, fn) {
    if (!node.redirs?.length) return fn(io);
    const o = { ...io };
    const files = {};
    const open = async (w, append) => {
      const [name, ...more] = await this.expandItems(w.items);
      if (more.length || name === void 0) throw new SyntaxErr(`${w.raw}: ambiguous redirect`);
      const path = this.abs(name);
      if (path === "/dev/null") return () => {
      };
      if (path === "/dev/stderr") return io.err;
      if (path === "/dev/stdout" || path === "/dev/tty") return io.out;
      if (!files[path]) {
        this.vfs.write(path, append ? "" : "", this.who, { append });
        files[path] = true;
      }
      this.note("redirect", append ? ">>" : ">");
      this.note("wrote", path);
      return (s) => this.vfs.write(path, s, this.who, { append: true });
    };
    try {
      for (const r of node.redirs) {
        if (r.op === "<") {
          const [name] = await this.expandItems(r.w.items);
          if (!name) {
            io.err(`bash: ${r.w.raw}: ambiguous redirect
`);
            return 1;
          }
          const p = this.abs(name);
          o.in = p === "/dev/null" ? "" : this.vfs.read(p, this.who);
          this.note("redirect", "<");
          this.note("read", p);
        } else if (r.op === "<<<") o.in = (await this.expandItems(r.w.items, { split: false }))[0] + "\n";
        else if (r.op === "<<") {
          o.in = r.quoted ? r.body : await this.expandStr(r.body.replace(/\\/g, "\\\\"));
          this.note("redirect", "<<");
        } else if (r.op === "2>&1") {
          o.err = o.out;
          this.note("redirect", "2>&1");
        } else if (r.op === "1>&2") {
          o.out = o.err;
          o.tty = false;
        } else {
          const f = await open(r.w, r.op.includes(">>"));
          if (r.op.startsWith("2")) {
            o.err = f;
            this.note("redirect", "2>");
          } else if (r.op.startsWith("&")) {
            o.out = o.err = f;
            o.tty = false;
          } else {
            o.out = f;
            o.tty = false;
          }
        }
      }
    } catch (e) {
      if (e instanceof FSErr) {
        io.err(`bash: ${e.path ? this.pretty(e.path) + ": " : ""}${e.message}
`);
        return 1;
      }
      throw e;
    }
    return fn(o);
  }
  pretty(p) {
    return p.startsWith(this.cwd + "/") ? p.slice(this.cwd.length + 1) : p;
  }
  async simple(node, io) {
    let words = [];
    let ws = node.words;
    if (ws.length && !io.noalias) {
      const seen = /* @__PURE__ */ new Set();
      while (ws.length && this.aliases[ws[0].raw] !== void 0 && !seen.has(ws[0].raw)) {
        const a = ws[0].raw;
        seen.add(a);
        const t = lex(this.aliases[a]);
        if (t.some((x) => x.t === "op")) {
          const tail = ws.slice(1).map((w) => w.raw).join(" ");
          this.note("alias-used", a);
          return this.exec(parse(this.aliases[a] + " " + tail), { ...io, noalias: true });
        }
        ws = [...t, ...ws.slice(1)];
        if (a !== "ls" && a !== "grep") this.note("alias-used", a);
      }
    }
    for (const w of ws) words.push(...await this.expandItems(w.items));
    const assigns = [];
    for (const a of node.assigns) assigns.push([a, (await this.expandItems(a.items, { split: false }))[0]]);
    if (this.flags?.x) {
      const q = (w) => w === "" || /[\s'"$*?;|&<>()#~]/.test(w) ? `'${w.replace(/'/g, "'\\''")}'` : w;
      io.err(`\x1B[2m+ ${[...assigns.map(([a, v]) => `${a.name}=${q(v ?? "")}`), ...words.map(q)].join(" ")}\x1B[0m
`);
    }
    if (!words.length) {
      for (const [a, v] of assigns) this.set(a.name, a.add ? this.get(a.name) + v : v);
      if (assigns.length) this.note("assign", assigns[0][0].name);
      return this.withRedirs(node, io, async () => 0);
    }
    const saved = assigns.length ? { ...this.vars } : null;
    for (const [a, v] of assigns) this.set(a.name, v);
    try {
      return await this.withRedirs(node, io, (o) => this.invoke(words, o));
    } finally {
      if (saved) this.vars = saved;
    }
  }
  find(name) {
    if (name.includes("/")) return { kind: "path", path: this.abs(name) };
    if (this.funcs[name]) return { kind: "func" };
    if (BUILTINS.has(name)) return { kind: "builtin" };
    for (const d of this.vars.PATH?.split(":") ?? []) {
      const p = normalize(d || ".", this.cwd) + "/" + name;
      const n = this.vfs.tryGet(p);
      if (n && n.t === "f" && this.vfs.can(n, "x", this.who)) return { kind: "path", path: p };
    }
    return null;
  }
  async invoke(words, io) {
    const [name, ...args] = words;
    const c = this.context(name, args, io);
    const hit = this.find(name);
    this.note("invoke", name, args);
    let code;
    try {
      if (!hit) {
        const near = suggest(name, Object.keys(this.cmds));
        this.note("not-found", name);
        if (this.missing.has(name) || PACKAGED[name]) io.err(`Command '${name}' not found, but can be installed with:
sudo apt install ${PACKAGED[name] ?? name}
`);
        else if (near) io.err(`Command '${name}' not found, did you mean:
  command '${near}' from deb ${PKG_OF[near] ?? "coreutils"}
Try: sudo apt install <deb name>
`);
        else io.err(`${name}: command not found
`);
        return 127;
      }
      if (hit.kind === "func") {
        const s = this.pos;
        this.pos = args;
        try {
          code = await this.exec(this.funcs[name], io);
        } catch (e) {
          if (e instanceof LoopSig && e.kind === "return") code = e.code;
          else throw e;
        } finally {
          this.pos = s;
        }
      } else if (hit.kind === "builtin") code = await this.cmds[name](c);
      else {
        const n = this.vfs.tryGet(hit.path, { who: this.who });
        if (!n) {
          this.vfs.get(hit.path, { who: this.who });
        }
        if (n.t === "d") {
          io.err(`bash: ${name}: Is a directory
`);
          return 126;
        }
        if (!this.vfs.can(n, "x", this.who)) {
          io.err(`bash: ${name}: Permission denied
`);
          this.note("exec-denied", hit.path);
          return 126;
        }
        const bn = basename(this.vfs.real(hit.path));
        if (n.bin) {
          if (!this.cmds[bn]) {
            io.err(`bash: ${name}: cannot execute binary file: Exec format error
`);
            return 126;
          }
          code = await this.cmds[bn](c);
        } else code = await this.script(n.data, name, args, io, hit.path);
      }
    } catch (e) {
      if (e instanceof FSErr) {
        io.err(`${hit?.kind === "path" && name.includes("/") ? "bash" : name}: ${hit?.kind === "path" && name.includes("/") ? name + ": " : e.path ? this.pretty(e.path) + ": " : ""}${e.message}
`);
        code = hit?.kind === "path" && name.includes("/") ? 127 : 1;
      } else if (e instanceof Usage) {
        io.err(e.message + "\n");
        code = e.code;
      } else if (!this.strict && [TypeError, RangeError, SyntaxError].some((K) => e instanceof K)) {
        console.debug(name, args, e);
        io.err(`${name}: invalid argument
`);
        code = 2;
      } else throw e;
    }
    this.note("ran", name, args, code ?? 0, io);
    return code ?? 0;
  }
  async script(text, name, args, io, path, flags = {}) {
    const sb = /^#!\s*(\S+)(?:\s+(\S+))?/.exec(text);
    const by = basename(sb?.[1] === "/usr/bin/env" ? sb[2] ?? "" : sb?.[1] ?? "bash");
    if (!["bash", "sh", "dash"].includes(by) && !flags.forced) {
      io.err(`${name}: this lab can run bash scripts, but not ${by} scripts
`);
      return 126;
    }
    const s = { flags: this.flags, pos: this.pos, sn: this.scriptName, vars: { ...this.vars }, cwd: this.cwd, funcs: { ...this.funcs }, aliases: this.aliases };
    this.pos = args;
    this.scriptName = name;
    this.aliases = {};
    this.flags = { ...flags };
    for (const k of Object.keys(this.vars)) if (!this.exported.has(k)) delete this.vars[k];
    this.note("script", path ?? name);
    try {
      return await this.exec(parse(text), { ...io, sub: true });
    } catch (e) {
      if (e instanceof ExitSig) return e.code;
      if (e instanceof SyntaxErr || e instanceof Incomplete) {
        io.err(`${name}: ${e.message || "syntax error: unexpected end of file"}
`);
        return 2;
      }
      throw e;
    } finally {
      this.flags = s.flags;
      this.pos = s.pos;
      this.scriptName = s.sn;
      this.vars = s.vars;
      this.cwd = s.cwd;
      this.funcs = s.funcs;
      this.aliases = s.aliases;
    }
  }
  checkSyntax(text, name, io) {
    try {
      parse(text);
      return 0;
    } catch (e) {
      io.err(`${name}: ${e.message || "syntax error: unexpected end of file"}
`);
      return 2;
    }
  }
  context(name, args, io) {
    const sh = this;
    return {
      name,
      args,
      sh,
      io,
      vfs: this.vfs,
      who: this.who,
      out: io.out,
      err: io.err,
      tty: io.tty,
      term: this.term,
      stdin: io.in,
      abs: (p) => sh.abs(p),
      wait: (ms) => io.job ? io.job.wait(ms) : new Promise((r) => setTimeout(r, ms)),
      input(files, { dash = true } = {}) {
        if (!files.length) {
          return [{ name: "-", text: io.in ?? "" }];
        }
        const res = [];
        let bad = 0;
        for (const f of files) {
          if (f === "-" && dash) {
            res.push({ name: "-", text: io.in ?? "" });
            continue;
          }
          try {
            const p = sh.abs(f);
            res.push({ name: f, text: sh.vfs.read(p, sh.who), path: p });
            sh.note("read", p);
          } catch (e) {
            if (!(e instanceof FSErr)) throw e;
            io.err(`${name}: ${name === "head" || name === "tail" ? `cannot open '${f}' for reading` : f}: ${e.message}
`);
            sh.note("denied", sh.abs(f));
            bad = 1;
          }
        }
        res.bad = bad;
        return res;
      },
      exit: (code) => {
        throw new ExitSig(code);
      },
      loop: (kind, code) => {
        const e = new LoopSig(kind);
        e.code = code;
        throw e;
      },
      sub: (src) => sh.exec(parse(src), io)
    };
  }
};
var Usage = class extends Error {
  constructor(m, code = 1) {
    super(m);
    this.code = code;
  }
};
function opts(c, spec, long = {}, { code = 1, stopAtFirst = false } = {}) {
  const o = {}, rest = [];
  const a = c.args;
  const vals = new Set([...spec.matchAll(/(\w):/g)].map((m) => m[1]));
  const known = new Set(spec.replace(/:/g, ""));
  const tryHelp = `
Try '${c.name} --help' for more information.`;
  for (let i = 0; i < a.length; i++) {
    const s = a[i];
    if (s === "--") {
      rest.push(...a.slice(i + 1));
      break;
    }
    if (s.startsWith("--")) {
      const [k, ...v] = s.slice(2).split("=");
      const hit = Object.keys(long).find((x) => x.replace(":", "") === k);
      if (!hit) throw new Usage(`${c.name}: unrecognized option '${s}'${tryHelp}`, code);
      const key = long[hit];
      if (hit.endsWith(":")) {
        const val = v.length ? v.join("=") : a[++i];
        if (val === void 0) throw new Usage(`${c.name}: option '--${k}' requires an argument${tryHelp}`, code);
        o[key] = val;
      } else o[key] = v.length ? v.join("=") : true;
      continue;
    }
    if (s.length > 1 && s[0] === "-") {
      for (let j = 1; j < s.length; j++) {
        const f = s[j];
        if (!known.has(f)) throw new Usage(`${c.name}: invalid option -- '${f}'${tryHelp}`, code);
        if (vals.has(f)) {
          const v = s.slice(j + 1) || a[++i];
          if (v === void 0) throw new Usage(`${c.name}: option requires an argument -- '${f}'${tryHelp}`, code);
          o[f] = v;
          break;
        }
        o[f] = true;
      }
      continue;
    }
    if (stopAtFirst) {
      rest.push(...a.slice(i));
      break;
    }
    rest.push(s);
  }
  return [o, rest];
}
var BUILTINS = /* @__PURE__ */ new Set(["cd", "echo", "pwd", "export", "unset", "alias", "unalias", "history", "type", "exit", "logout", "jobs", "fg", "bg", "set", "env_", "read", "test", "[", "true", "false", "printf", "source", ".", "umask", "wait", "kill", "break", "continue", "return", "shift", "help", "local", "pushd", "popd", "dirs", "command", "eval", ":"]);
var PACKAGED = { htop: "htop", nmap: "nmap", python: "python3", jq: "jq", cowsay: "cowsay", sl: "sl", ncdu: "ncdu", tmux: "tmux" };
var PKG_OF = { grep: "grep", find: "findutils", ps: "procps", top: "procps", less: "less", nano: "nano", vim: "vim", tar: "tar", curl: "curl", wget: "wget", ssh: "openssh-client", man: "man-db", sed: "sed", awk: "gawk" };
function suggest(name, list) {
  let best = null, bd = 3;
  for (const c of list) {
    if (c.length < 2 || c === "env_") continue;
    const d = dist(name, c);
    if (d < bd && d < Math.max(2, name.length - 0)) {
      bd = d;
      best = c;
    }
  }
  return name.length > 1 && bd <= (name.length <= 3 ? 1 : 2) ? best : null;
}
function dist(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
function render(n) {
  if (n.k === "simple") return [...n.assigns.map((a) => a.name + "=" + a.items.map((x) => x.c ?? "").join("")), ...n.words.map((w) => w.raw), ...n.redirs.map((r) => r.op + (r.w ? " " + r.w.raw : ""))].join(" ");
  if (n.k === "pipe") return n.cmds.map(render).join(" | ");
  if (n.k === "list") return n.items.map((x) => render(x.node)).join("; ");
  if (n.k === "for") return `for ${n.v} in …; do …; done`;
  return n.k;
}
function complete(sh, line) {
  const m = /(?:^|[\s|;&(<>])((?:\\.|[^\s|;&(<>])*)$/.exec(line);
  const word = m ? m[1] : "";
  const before = line.slice(0, line.length - word.length);
  const first = /(^|[|;&(]|\bsudo)\s*$/.test(before);
  if (word.startsWith("$")) {
    const p = word.slice(1);
    return { word, items: [.../* @__PURE__ */ new Set([...Object.keys(sh.vars), "RANDOM", "UID"])].filter((v) => v.startsWith(p)).sort().map((v) => ({ v: "$" + v, label: "$" + v })) };
  }
  if (first && !word.includes("/") && !word.startsWith("~")) {
    const names = /* @__PURE__ */ new Set([...Object.keys(sh.aliases), ...Object.keys(sh.funcs), ...[...BUILTINS].filter((b) => /^[a-z]+$/.test(b))]);
    for (const d2 of sh.vars.PATH.split(":")) {
      try {
        for (const [n] of sh.vfs.list(d2, sh.who)) names.add(n);
      } catch {
      }
    }
    return { word, items: [...names].filter((n) => n.startsWith(word) && !sh.missing.has(n)).sort().map((n) => ({ v: n + " ", label: n })) };
  }
  const raw = word.replace(/\\(.)/g, "$1");
  const cut = raw.lastIndexOf("/") + 1;
  const dir = raw.slice(0, cut), base = raw.slice(cut);
  let list = [];
  const d = dir.startsWith("~/") ? sh.vars.HOME + dir.slice(1) : dir || ".";
  try {
    list = sh.vfs.list(sh.abs(d), sh.who);
  } catch {
    return { word, items: [] };
  }
  const onlyDirs = /\b(cd|rmdir|pushd)\s+$/.test(before);
  return { word, items: list.filter(([n, x]) => n.startsWith(base) && (base.startsWith(".") || !n.startsWith(".")) && (!onlyDirs || (x.t === "l" ? sh.vfs.tryGet(sh.abs(d + "/" + n))?.t : x.t) === "d")).map(([n, x]) => {
    const isDir = (x.t === "l" ? sh.vfs.tryGet(sh.abs(d + "/" + n))?.t : x.t) === "d";
    return { v: dir + n.replace(/([ '"()&;$*?[\]])/g, "\\$1") + (isDir ? "/" : " "), label: n + (isDir ? "/" : "") };
  }) };
}

// src/core/man.js
var CATS = ["Getting around", "Files and folders", "Reading files", "Editing", "Searching", "Text processing", "Permissions and users", "Processes and jobs", "Shell and scripting", "Archives", "Packages", "Network", "Services and logs", "Accounts and access", "Remote access", "Disks", "System info", "Help"];
var D = String.raw`
#Getting around
pwd|print the folder you are in|pwd||pwd~Where am I?
cd|change folder|cd [folder]|..~go up one level;-~go back to the previous folder;~~go to your home folder|cd /var/log~Go to an absolute path;cd ..~Go up one level;cd -~Jump back to where you were;cd~Go home
ls|list folder contents|ls [option]... [file]...|-l~long listing: permissions, owner, size and date;-a~include hidden files (names that start with a dot);-A~like -a, but leave out . and ..;-h~with -l, show sizes like 2.1K and 4M;-t~newest first;-S~largest first;-r~reverse the order;-R~list subfolders too;-d~list the folder itself, not its contents;-1~one name per line;-i~show inode numbers;-F~mark folders with / and programs with *|ls -la~Everything, with details;ls -lhS /var/log~Largest log files first;ls -lt~Most recently changed first;ls -d */~Only the folders here
tree|show a folder as a tree|tree [option]... [folder]|-L N~go only N levels deep;-a~include hidden files;-d~folders only;-p~show permissions|tree -L 2 /etc~Two levels of /etc
pushd|go to a folder and remember this one|pushd folder||pushd /etc~Go to /etc, remember here
popd|return to the folder pushd remembered|popd||popd~Go back
dirs|show the remembered folders|dirs||dirs~List the stack
realpath|print the full path of a file|realpath file...||realpath notes.txt~Full path, with links followed
readlink|show where a symbolic link points|readlink [option] link|-f~follow every link and print the final path|readlink -f /bin/sh~The real file behind a link
basename|strip the folder part from a path|basename path [suffix]||basename /var/log/syslog~Prints syslog;basename report.txt .txt~Prints report
dirname|strip the file name from a path|dirname path||dirname /var/log/syslog~Prints /var/log
clear|clear the screen|clear||clear~Same as pressing Ctrl+L
#Files and folders
touch|create an empty file or update its time|touch [option]... file...|-c~do not create the file;-d DATE~use DATE instead of now|touch notes.txt~Create an empty file;touch a.txt b.txt~Create two at once
mkdir|make folders|mkdir [option]... folder...|-p~create parent folders too, and do not complain if they exist;-v~say what was created;-m MODE~set permissions, like chmod|mkdir reports~Make one folder;mkdir -p case/{logs,images}~Make a whole structure at once
rmdir|remove empty folders|rmdir folder...|-v~say what was removed|rmdir old~Works only if old is empty
cp|copy files and folders|cp [option]... source... destination|-r~copy folders and everything in them;-i~ask before overwriting;-n~never overwrite;-p~keep permissions, owner and time;-a~archive: -r and -p together;-v~say what is being copied|cp a.txt b.txt~Copy a file;cp -r site site.bak~Copy a folder;cp *.log /tmp/~Copy many files into a folder
mv|move or rename files and folders|mv [option]... source... destination|-i~ask before overwriting;-n~never overwrite;-v~say what is being moved|mv draft.txt final.txt~Rename;mv *.png images/~Move many files into a folder
rm|remove files and folders for good|rm [option]... file...|-r~remove folders and everything in them;-i~ask before every removal;-f~never ask, ignore missing files;-v~say what was removed|rm old.txt~Delete a file. There is no recycle bin;rm -r tmp/~Delete a folder;rm -i *.txt~Ask about each one
ln|make links between files|ln [option]... target [link]|-s~make a symbolic link instead of a hard link;-f~replace an existing link|ln -s /var/log logs~A shortcut called logs;ln a.txt b.txt~A second name for the same data
stat|show everything about a file|stat [option]... file...|-c FORMAT~choose the output, for example %a for the octal mode|stat notes.txt~Size, times, owner and inode;stat -c '%a %n' *~Octal permissions for each file
file|work out what kind of file this is|file [option]... file...|-b~leave out the file name|file invoice.pdf~Looks at the contents, not the name
mktemp|make a temporary file with a safe name|mktemp [option]|-d~make a folder instead|tmp=$(mktemp)~Use it in a script
shred|overwrite a file so it is hard to recover|shred [option]... file...|-u~delete it afterwards;-v~show progress;-n N~overwrite N times|shred -u secret.txt~Best on hard disks. SSDs may keep old copies
#Reading files
cat|print files|cat [option]... [file]...|-n~number every line;-b~number lines that are not blank;-A~show tabs, line ends and other hidden characters;-s~squeeze repeated blank lines|cat notes.txt~Print a file;cat a.txt b.txt > both.txt~Join two files
less|read a file one screen at a time|less [option]... [file]|-N~show line numbers|less /var/log/syslog~Space for next page, / to search, q to quit
more|read a file one screen at a time (older tool)|more file||more notes.txt~less can do more than more
head|print the first lines|head [option]... [file]...|-n N~print N lines instead of 10;-c N~print N bytes|head -n 5 users.csv~First five lines;head -3 users.csv~Short form
tail|print the last lines|tail [option]... [file]...|-n N~print N lines instead of 10;-n +N~start at line N;-f~keep watching for new lines|tail -n 20 auth.log~Last twenty lines;tail -f syslog~Follow a log live, Ctrl+C to stop
wc|count lines, words and bytes|wc [option]... [file]...|-l~lines only;-w~words only;-c~bytes only;-m~characters only|wc -l users.csv~How many lines?
nl|number the lines of a file|nl [file]...|-b a~number blank lines too|nl script.sh~Print with line numbers
tac|print a file from the last line to the first|tac [file]...||tac access.log | head~Newest entries first
rev|reverse every line|rev [file]...||echo abc | rev~Prints cba
fold|wrap long lines|fold [option]... [file]...|-w N~wrap at N columns;-s~break at spaces|fold -s -w 60 letter.txt~Wrap to 60 columns
diff|compare two files line by line|diff [option]... file1 file2|-u~unified format, as used by patches and Git;-y~side by side;-q~only say whether they differ;-i~ignore case;-w~ignore spaces|diff -u old.conf new.conf~What changed?
cmp|compare two files byte by byte|cmp file1 file2||cmp a.bin b.bin~Where is the first difference?
comm|compare two sorted files|comm [option]... file1 file2|-12~only lines in both;-23~only lines in the first|comm -12 a.txt b.txt~Lines that appear in both
strings|print the readable text inside any file|strings [option]... file|-n N~only runs of at least N characters|strings program | grep http~Look for addresses in a binary
xxd|show a file as hexadecimal|xxd [option]... [file]|-l N~stop after N bytes;-s N~skip N bytes;-p~plain hex only|xxd -l 16 photo.jpg~The first 16 bytes show the real file type
hexdump|show a file as hexadecimal|hexdump [option]... file|-C~hex and text side by side;-n N~only N bytes|hexdump -C -n 64 photo.jpg~The first 64 bytes
#Editing
nano|a simple text editor|nano [file]|^O~write the file;^X~exit;^K~cut a line;^U~paste it;^W~search;^G~help|nano notes.txt~The keys are listed at the bottom. ^ means Ctrl
vim|a powerful editor with separate modes|vim [file]|i~start typing before the cursor;Esc~back to normal mode;:w~save;:q~quit;:wq~save and quit;:q!~quit and lose changes;dd~delete a line;yy~copy a line;p~paste;u~undo;/text~search;gg and G~first and last line|vim notes.txt~Stuck? Press Esc, then type :q! and Enter
vi|the original vim, on almost every Unix system|vi [file]||vi /etc/hosts~Same keys as vim
#Searching
find|search for files by name, type, size, age or permission|find [folder]... [tests] [action]|-name PATTERN~match the name. Put the pattern in quotes;-iname PATTERN~the same, ignoring case;-type f~files only. d is folders, l is links;-size +10M~bigger than 10 megabytes;-mtime -1~changed in the last day;-perm -4000~has the setuid bit;-user NAME~owned by NAME;-empty~empty files and folders;-maxdepth N~go only N levels deep;! TEST~the opposite of a test;-exec CMD {} \;~run CMD on every match;-delete~delete every match|find . -name '*.conf'~Every .conf file below here;find /home -type f -size +5M~Large files;find / -perm -4000 2>/dev/null~Setuid programs, without the error noise;find . -name '*.tmp' -delete~Look first, then add -delete
locate|find files by name from a prebuilt index|locate [option]... pattern|-i~ignore case;-c~only count;-b~match the file name only|locate sshd_config~Instant, but only as fresh as the last updatedb
grep|print lines that match a pattern|grep [option]... pattern [file]...|-i~ignore case;-r~search folders;-n~show line numbers;-v~lines that do NOT match;-c~count matching lines;-l~only the file names;-w~whole words only;-o~only the part that matched;-E~extended patterns: + ? | ( );-F~plain text, no pattern;-A N~N lines after each match;-B N~N lines before;-C N~N lines around;-q~print nothing, just set the exit code;--include=GLOB~with -r, only these files|grep -i error syslog~Any case;grep -rn password /etc~Search a folder, with line numbers;grep -v '^#' config~Hide comment lines;grep -Eo '[0-9.]{7,15}' log~Pull out things that look like IP addresses
which|show which program a command runs|which command...||which python3~The first match in your PATH
whereis|find a program and its manual|whereis command...||whereis ls~Program and manual page
xargs|turn input into arguments for a command|xargs [option]... [command]|-n N~at most N arguments each time;-I {}~put each line where {} is;-0~read names from find -print0;-t~show each command|find . -name '*.log' | xargs wc -l~Count lines in every match;cat hosts | xargs -I {} ping -c 1 {}~One command for each line
#Text processing
sort|sort lines|sort [option]... [file]...|-n~by number;-r~reverse;-u~remove duplicates;-h~understand sizes like 2K and 1G;-k N~by field N;-t CHAR~fields are separated by CHAR;-V~version and IP address order|sort -n sizes.txt~10 comes after 9;sort -t: -k3 -n /etc/passwd~By user ID;du -h * | sort -h~By size
uniq|collapse repeated neighbouring lines|uniq [option]... [file]|-c~count how many;-d~only repeated lines;-u~only lines that appear once;-i~ignore case|sort names | uniq -c | sort -rn~The classic top list. Always sort first
cut|print parts of each line|cut option... [file]...|-d CHAR~the character between fields;-f LIST~which fields, for example 1,3 or 2-;-c LIST~which characters|cut -d: -f1 /etc/passwd~Every user name;cut -c1-15 syslog~The first 15 characters
tr|swap or delete characters|tr [option]... set1 [set2]|-d~delete the characters in set1;-s~squeeze repeats into one;-c~everything except set1|tr a-z A-Z < notes.txt~To upper case;tr -d '\r' < dos.txt > unix.txt~Fix Windows line ends;tr -s ' '~Squeeze spaces
paste|join files side by side|paste [option]... file...|-d CHAR~use CHAR between columns;-s~one file per line|paste -d, names.txt ages.txt~Build a CSV
tee|write to a file and the screen|tee [option]... file...|-a~add to the file instead of replacing it|make | tee build.log~See it and save it;echo x | sudo tee -a /etc/hosts~Write a protected file
column|line text up in columns|column [option]... [file]|-t~make a table;-s CHAR~fields are separated by CHAR|column -t -s, users.csv~Read a CSV comfortably
sed|edit text as it flows past|sed [option]... 'script' [file]...|s/old/new/~replace the first match on each line;s/old/new/g~replace every match;Nd~delete line N;/text/d~delete matching lines;-n 'Np'~print only line N;-i~change the file itself;-E~extended patterns|sed 's/http/https/g' links.txt~Print with replacements;sed -n '10,20p' app.log~Lines 10 to 20;sed -i 's/8080/80/' app.conf~Change the file
awk|work with columns and totals|awk [option]... 'pattern { action }' [file]...|$1 $2 ... $NF~the first, second and last field;NR~line number;-F CHAR~fields are separated by CHAR;BEGIN END~run before the first or after the last line|awk '{print $1, $3}' data~Two columns;awk -F: '$3 >= 1000 {print $1}' /etc/passwd~Rows that pass a test;awk '{s+=$5} END {print s}' sizes~Add up a column
base64|encode data as plain letters, or decode it|base64 [option]... [file]|-d~decode;-w 0~do not wrap lines|echo hello | base64~Encoding is not encryption;echo aGVsbG8K | base64 -d~Anyone can decode it
md5sum|print an MD5 checksum|md5sum [option]... [file]...|-c FILE~check files against a list|md5sum a.iso~Fine for spotting accidents, broken for security
sha1sum|print a SHA-1 checksum|sha1sum [file]...|-c FILE~check files against a list|sha1sum a.iso~Also broken for security. Prefer SHA-256
sha256sum|print a SHA-256 checksum|sha256sum [option]... [file]...|-c FILE~check files against a list|sha256sum tool.tar.gz~Compare it with the one the publisher lists;sha256sum -c SHA256SUMS~Check a whole list
#Permissions and users
chmod|change permissions|chmod [option]... mode file...|-R~include everything inside a folder;-v~say what changed|chmod 640 report.txt~rw- r-- --- in numbers: r=4 w=2 x=1;chmod +x run.sh~Let everyone run it;chmod go-w shared.txt~Take write away from group and others;chmod u=rwx,go=rx run.sh~Set exactly
chown|change the owner|chown [option]... owner[:group] file...|-R~include everything inside a folder|sudo chown www-data:www-data index.html~Owner and group. Needs root
chgrp|change the group|chgrp [option]... group file...|-R~include everything inside a folder|chgrp analysts report.txt~You must belong to the group
umask|show or set the permissions new files lose|umask [mask]|-S~show it with letters|umask 027~New files: 640. New folders: 750
whoami|print your user name|whoami||whoami~Who is this shell running as?
id|print user and group IDs|id [option]... [user]|-u~user ID only;-n~names instead of numbers;-G~all group IDs|id~The first thing to run on a new machine;id ops~Look at someone else
groups|print the groups a user is in|groups [user]||groups~Your groups
sudo|run a command as another user, normally root|sudo [option]... command|-l~list what you may run;-i~open a root shell;-u USER~run as USER;-k~forget the saved password|sudo cat /etc/shadow~One command as root;sudo -l~What am I allowed to do?;sudo !!~Run the last command again with sudo
su|switch to another user|su [-] [user]|-~start a full login shell|su - ops~Become ops. Asks for the password of ops
passwd|change a password|passwd [user]||passwd~Change your own
who|show who is logged in|who||who~Users and where they came from
w|show who is logged in and what they are doing|w||w~More detail than who
last|show recent logins|last||last~Useful in an investigation
#Processes and jobs
ps|list processes|ps [option]...|aux~every process, with CPU and memory;-ef~every process, with its parent (PPID);-u USER~only one user;-p PID~only this process;-C NAME~only programs with this name;-eo COLUMNS~choose the columns: pid, user, comm, %cpu, rss, stat;--sort=-%cpu~busiest first|ps aux~Everything that is running;ps aux --sort=-%cpu | head -5~The busiest five;ps -ef | grep ssh~Find one by name
pstree|show processes as a tree|pstree [option]|-p~show process IDs|pstree -p~Who started what
top|watch processes live|top|q~quit;M~sort by memory;P~sort by CPU;k~kill a process|top~Press q to leave
kill|send a signal to a process|kill [-signal] pid...|-15~TERM: please stop. This is the default;-9~KILL: stop now, no clean-up;-l~list the signals|kill 4120~Ask politely first;kill -9 4120~Only if that fails;kill %1~Kill background job 1
pkill|kill processes by name|pkill [-signal] [option]... pattern|-f~match the whole command line;-u USER~only that user|pkill -f sync.sh~Match a script name
killall|kill every process with this exact name|killall [-signal] name||killall sleep~All of them
pgrep|find process IDs by name|pgrep [option]... pattern|-a~show the command line;-f~match the whole command line;-u USER~only that user|pgrep -a nginx~IDs and commands
jobs|list the jobs of this shell|jobs [option]|-l~show process IDs|jobs~Running and stopped jobs
fg|bring a job to the front|fg [%job]||fg %1~Job 1 takes over the terminal
bg|let a stopped job continue in the background|bg [%job]||bg~After Ctrl+Z
wait|wait for background jobs to finish|wait||wait~Useful in scripts
nohup|keep a command running after you log out|nohup command||nohup ./long.sh &~Output goes to nohup.out
nice|start a command with lower priority|nice [-n N] command|-n N~from 0 to 19. Higher is nicer to others|nice -n 10 ./backup.sh~Do not slow everyone down
renice|change the priority of a running process|renice -n N -p pid||renice -n 15 -p 4120~Lower it later
sleep|wait|sleep number[smhd]||sleep 5~Five seconds;sleep 300 &~A harmless background job to practise with
time|measure how long a command takes|time command||time find / -name '*.conf'~Real time and CPU time
timeout|stop a command after a time limit|timeout duration command||timeout 5 ping web01~Give up after 5 seconds
watch|run a command again and again|watch [-n N] command|-n N~every N seconds|watch -n 1 date~Ctrl+C to stop
ionice|decide who may use the disk first|ionice [option]... [command]|-c 3~the class idle, only when nobody else needs the disk;-c 2~normal;-p PID~a running program|sudo ionice -c 3 -p 4711~A quiet backup;ionice -c 3 ./copy.sh~Start it politely
strace|show what a program asks the kernel|strace [option]... command|-p PID~a program that is already running;-f~also programs that it starts;-e trace=file~only about files|sudo strace -p 4711~Why does it hang? Stop with Ctrl+C;strace cat notes.txt~Which files does it open?
ulimit|show or set limits of this shell|ulimit [option] [number]|-a~all limits;-n~number of open files|ulimit -a~All of them;ulimit -n 4096~Allow more open files
nproc|print the number of processor cores|nproc||nproc~Compare it with the load average
#Shell and scripting
echo|print text|echo [option]... [text]...|-n~no new line at the end;-e~understand \n and \t|echo "Hello, $USER"~Double quotes expand variables;echo '$USER'~Single quotes do not
printf|print text in an exact format|printf format [value]...|%s~text;%d~whole number;%-10s~pad to 10 columns|printf '%-10s %5d\n' logs 42~Neat columns
export|give a variable to the programs you start|export NAME[=value]||export EDITOR=vim~Child programs can now see it;export PATH="$HOME/bin:$PATH"~Add a folder to the search path
env|print the environment, or run with a changed one|env [NAME=value]... [command]||env | sort~Every exported variable
printenv|print one exported variable|printenv [name]...||printenv HOME~Prints your home folder
set|show every shell variable|set||set | less~A long list
unset|remove a variable|unset name||unset DEBUG~It is gone
alias|make a short name for a command|alias [name='command']||alias ll='ls -la'~Put it in ~/.bashrc to keep it;alias~List them
unalias|remove an alias|unalias name||unalias ll~Remove one
source|run a file in this shell|source file||source ~/.bashrc~Load changes without logging in again
history|show the commands you have typed|history [n]|-c~clear it|history 20~The last twenty;!42~Run number 42 again
type|say what kind of command this is|type name...|-a~show every match|type cd ls ll~Builtin, program or alias?
read|read a line into a variable|read [option]... name|-p TEXT~show TEXT first;-s~do not show what is typed|read -p 'Name: ' name~Ask a question in a script
test|check a condition. Also written as [ ]|test expression|-f FILE~is a file;-d FILE~is a folder;-r -w -x~may I read, write, run it?;-z TEXT~is empty;A = B~the same text;A -gt B~greater number. Also -lt -eq -ne|if [ -f notes.txt ]; then echo yes; fi~Spaces inside [ ] are required
seq|print a range of numbers|seq [first [step]] last|-w~equal width|seq 1 5~1 to 5;for i in $(seq 3); do echo $i; done~Use it in a loop
true|do nothing, successfully|true||true; echo $?~Prints 0
false|do nothing, unsuccessfully|false||false; echo $?~Prints 1
bash|run a script, or start a new shell|bash [option]... [script [argument]...]|-x~print every command before it runs;-e~stop at the first error;-n~only check the syntax;-c~run the text that follows|bash backup.sh~Run a script, even if it is not executable;bash -x backup.sh~Find out where a script goes wrong;bash -c 'echo $HOME'~Run one line
exit|leave the shell or script|exit [code]||exit 1~Tell the caller that something failed
yes|print a word forever|yes [text]||yes | head -3~Stop it with Ctrl+C
#Archives
tar|pack many files into one, or unpack them|tar [option]... [-f archive] [file]...|-c~create;-x~extract;-t~list;-f FILE~the archive file. Must come last in the group;-z~compress with gzip;-v~show each file;-C DIR~work in DIR;--exclude=GLOB~leave files out|tar -czf site.tar.gz site/~Create, zip, file;tar -tzf site.tar.gz~Look before you unpack;tar -xzf site.tar.gz -C /tmp~Extract into /tmp
gzip|compress one file|gzip [option]... file...|-k~keep the original;-d~decompress;-c~write to the screen;-v~show how much was saved|gzip -k app.log~Makes app.log.gz
gunzip|decompress a .gz file|gunzip [option]... file.gz...|-k~keep the original|gunzip app.log.gz~Back to app.log
zcat|print a .gz file without unpacking it|zcat file.gz...||zcat syslog.2.gz | grep error~Search old logs
zip|make a .zip file|zip [option]... archive file...|-r~include folders|zip -r site.zip site/~Easy to share with Windows users
unzip|unpack a .zip file|unzip [option]... archive|-l~only list;-d DIR~unpack into DIR|unzip -l site.zip~Look first
#Packages
apt|install and manage software on Debian and Ubuntu|apt command [package]...|update~refresh the list of packages;search WORD~look for a package;show NAME~details;install NAME~install it;remove NAME~remove it;list --installed~what is installed;upgrade~upgrade everything|sudo apt update~Always first;sudo apt install tree~Then install
dpkg|the lower-level package tool under apt|dpkg option...|-l~list installed packages;-S FILE~which package owns FILE|dpkg -S /usr/bin/tree~Where did this come from?
apt-cache|ask about packages, without changing anything|apt-cache [action] [package]|policy NAME~which versions exist, and from where;depends NAME~what it needs;rdepends NAME~who needs it;search WORD~find packages|apt-cache policy nginx~Installed and newest version
apt-mark|hold packages back from updates|apt-mark [action] [package]|hold NAME~never update it;unhold NAME~update it again;showhold~list them;auto NAME~may be removed when nobody needs it;manual NAME~you want it yourself|sudo apt-mark hold postgresql-16~Keep this version
#Network
ip|show addresses, routes and links|ip object|addr~addresses, short form: ip a;route~routes, short form: ip r;link~network cards;-br~brief output|ip a~What is my address?;ip r~Where is the gateway?
ping|check that a host answers|ping [option]... host|-c N~stop after N packets|ping -c 4 files01~Four packets, then statistics
ss|show sockets and listening ports|ss [option]...|-t~TCP;-u~UDP;-l~listening only;-n~numbers instead of names;-p~which program. Needs root|ss -tuln~Which ports are open?;sudo ss -tulpn~And which program owns them?
curl|send a web request and print the answer|curl [option]... url|-I~headers only;-i~headers and body;-o FILE~save as FILE;-O~save under its own name;-L~follow redirects;-s~quiet;-v~show the whole conversation;-H LINE~add a header;-d DATA~send DATA with POST|curl -I http://intranet.harbourline.lab/~Just the headers
wget|download a file|wget [option]... url|-O FILE~save as FILE;-q~quiet;-P DIR~save in DIR|wget http://intranet.harbourline.lab/tools/checklist.txt~Save it here
dig|look up a name in DNS|dig [option] name|+short~only the answer|dig +short files01.harbourline.lab~Just the address
host|a simple DNS lookup|host name||host files01.harbourline.lab~Name to address
nslookup|DNS lookup, also found on Windows|nslookup name||nslookup files01.harbourline.lab~Name to address
traceroute|show the path to a host|traceroute host||traceroute files01~Each hop on the way
ssh|open a shell on another computer|ssh [option]... [user@]host [command]|-p PORT~another port;-i KEY~use this private key|ssh learner@backup01~Log in. Type exit to come back;ssh learner@backup01 uptime~Run one command
scp|copy files over ssh|scp [option]... source destination|-r~copy folders;-P PORT~another port|scp notes.txt learner@backup01:~To the other computer;scp learner@backup01:notes.txt .~And back
netplan|network settings that survive a restart|netplan [action]|apply~use the files in /etc/netplan;try~use them, and go back if you do not confirm;generate~only check them;get~show the settings|sudo netplan try~The safe way, for servers far away;sudo netplan apply~Use the settings
resolvectl|show and test DNS settings|resolvectl [action]|status~which DNS servers are used;query NAME~ask for an address;flush-caches~forget old answers|resolvectl~Which DNS server do I use?;resolvectl query web01~Test one name
ufw|a simple firewall|ufw [action]|enable~switch it on;disable~switch it off;status verbose~show the rules;status numbered~with numbers, for deleting;allow PORT~let connections in;deny PORT~forbid them;limit PORT~block addresses that try too often;delete RULE~remove a rule|sudo ufw allow ssh~Always first!;sudo ufw enable~Then switch it on;sudo ufw allow from 10.20.4.60 to any port 3306~Only for one address
telnet|connect without encryption|telnet host [port]||telnet web01 80~Is this port open? Never log in with it
#Services and logs
systemctl|start, stop and inspect services|systemctl [option]... command [unit]...|--now~with enable or disable, also start or stop it;--failed~list units that failed;--type=service~only services;--no-pager~print everything at once|systemctl status nginx~Is it running? What did it say last?;systemctl restart nginx~Stop and start;systemctl enable --now nginx~Start now and at every boot;systemctl --failed~What is broken?;systemctl daemon-reload~Read changed unit files again
service|the older way to control a service|service name command||service nginx status~Same as systemctl status nginx
systemd-analyze|check unit files, timers and start-up time|systemd-analyze command [argument]||systemd-analyze verify /etc/systemd/system/app.service~Find mistakes in a unit file;systemd-analyze calendar "Mon 08:00"~When will this timer run?;systemd-analyze blame~What slows down the boot?
journalctl|read the system journal|journalctl [option]...|-u UNIT~only this service;-p LEVEL~only this level and worse, like err or warning;-n N~the newest N lines;-f~follow new lines;-b~since the last boot, -b -1 is the boot before;-k~only the kernel;-g WORD~only lines that match;-o FORMAT~short-iso, json, cat;-r~newest first;-x~add explanations;--since TEXT~from this time;--until TEXT~up to this time;--disk-usage~how big is the journal?;--vacuum-size=SIZE~delete old entries;--list-boots~every start of this computer|journalctl -u ssh -n 20~The last 20 lines from ssh;journalctl -p err --since today~Errors since midnight;journalctl -u nginx -f~Watch it live;journalctl -b -1 -n 30~The last words before the restart
logger|write a line into the log|logger [option]... message|-t TAG~the name in front of the message;-p FACILITY.LEVEL~like user.err or local3.info|logger -t backup "finished"~A script can leave a note
logrotate|move full log files out of the way|logrotate [option] config|-d~only say what would happen;-f~do it now;-v~explain every step|logrotate -d /etc/logrotate.d/nginx~Test a rule safely
dmesg|show messages from the kernel|dmesg [option]|-T~readable times;-l LEVEL~only these levels, like err,warn|sudo dmesg -T~Disks, network cards, memory problems
crontab|edit your scheduled jobs|crontab [option]|-e~edit;-l~list;-r~remove all of them;-u USER~somebody else, as root|crontab -e~Open your schedule in an editor;crontab -l~What have I planned?
run-parts|run every script in a folder|run-parts [option] folder|--test~only list what would run|run-parts --test /etc/cron.daily~Which daily scripts really run?
at|run something once, later|at time|-f FILE~take the commands from a file;-l~list, like atq;-d N~remove, like atrm|echo "sync.sh" | at 22:00~Tonight at ten;at now + 5 minutes~Type the commands, then Ctrl+D
atq|list the jobs waiting in at|atq||atq~What is planned?
atrm|remove a job from at|atrm number||atrm 7~Forget job 7
timedatectl|show and set the time zone and clock|timedatectl [command]||timedatectl~Is the clock synchronised?;sudo timedatectl set-timezone Asia/Kolkata~Change the time zone
hostnamectl|show and set the name of the computer|hostnamectl [command]||hostnamectl~Name, system and kernel
nginx|web server, and a checker for its own configuration|nginx [option]|-t~test the configuration;-v~show the version|sudo nginx -t~Always run this before a reload
auditctl|control the audit rules of the kernel|auditctl [option]...|-l~list the rules;-w PATH~watch a file;-p wa~writing and changes of attributes;-k NAME~a name for searching;-D~delete all rules|sudo auditctl -l~What is watched?;sudo auditctl -w /etc/passwd -p wa -k accounts~Until the next restart
augenrules|load the audit rules from the files|augenrules [option]|--load~read /etc/audit/rules.d|sudo augenrules --load~After you changed a file there
ausearch|search the audit log|ausearch [option]...|-k NAME~by the name of the rule;-f PATH~by file;-i~names instead of numbers|sudo ausearch -k accounts -i~Who changed the accounts?
#Accounts and access
useradd|create an account|useradd [option]... name|-m~create the home folder;-s SHELL~login shell;-G GROUPS~extra groups;-r~a system account for a service;-e DATE~stops working on this day;-c TEXT~full name|useradd -m -s /bin/bash -G analysts mira~A normal account;useradd -r -s /usr/sbin/nologin svc-app~For a service, nobody can log in
adduser|create an account and ask for the details|adduser name [group]||adduser mira~Asks for a password and a name;adduser mira analysts~Add mira to a group
usermod|change an account|usermod [option]... name|-aG GROUPS~add to groups and keep the others;-L~lock the password;-U~unlock it;-s SHELL~change the shell;-e DATE~account ends on this day|usermod -aG sudo mira~The -a matters: without it, all other groups are lost;usermod -L marcus~Lock the password
userdel|delete an account|userdel [option] name|-r~also delete the home folder|userdel -r tempuser~Account and files
groupadd|create a group|groupadd name||groupadd project~A new team
groupdel|delete a group|groupdel name||groupdel project~The files keep the number
gpasswd|add or remove group members|gpasswd option group|-a USER~add;-d USER~remove|gpasswd -d marcus sudo~Take marcus out of sudo
chage|control when passwords and accounts expire|chage [option]... name|-l~show;-E DATE~account ends;-M DAYS~password lasts this long;-d 0~must choose a new password at the next login|chage -l mira~What applies to mira?
chpasswd|set many passwords at once|chpasswd||echo "mira:New-Pass-42" | chpasswd~From a script
getent|look something up in a system list|getent list [name]||getent passwd mira~One account;getent group analysts~Who is in the group?
visudo|edit the sudo rules safely|visudo [option]|-c~check only;-f FILE~another file, like one in /etc/sudoers.d|visudo -f /etc/sudoers.d/mira~Checks the rules before it saves;visudo -c~Are all files correct?
setfacl|give one more person access to a file|setfacl option file|-m u:NAME:rw~add a person;-m g:NAME:r~add a group;-x u:NAME~remove;-b~remove all extras;-R~all files inside|setfacl -m u:priya:r report.txt~priya may read it, nothing else changes
getfacl|show the extra permissions of a file|getfacl file||getfacl report.txt~Look for this when ls shows a +
fail2ban-client|block addresses that guess passwords|fail2ban-client [action]|status~which jails are active;status sshd~who is blocked;set sshd unbanip ADDRESS~let somebody in again;set sshd banip ADDRESS~block an address;reload~read the settings again|sudo fail2ban-client status sshd~The list of blocked addresses
lynis|check how safe a computer is|lynis audit system|--quick~do not wait for a key|sudo lynis audit system~Look for the hardening index at the end
gpg|encrypt and decrypt files|gpg [option]... [file]|-c~encrypt with a passphrase;-d~decrypt;-o FILE~where the result goes|gpg -c backup.tar.gz~Makes backup.tar.gz.gpg;gpg -o backup.tar.gz -d backup.tar.gz.gpg~Open it again
#Remote access
ssh-keygen|make and manage SSH keys|ssh-keygen [option]...|-t TYPE~ed25519 is a good choice;-C TEXT~a comment;-f FILE~where to save it;-p~change the passphrase;-l~show the fingerprint;-R HOST~forget the key of a server|ssh-keygen -t ed25519~A new key pair;ssh-keygen -lf ~/.ssh/id_ed25519.pub~The short fingerprint;ssh-keygen -R web01~After a server was reinstalled
ssh-copy-id|put your public key on a server|ssh-copy-id [-i key] user@host||ssh-copy-id learner@web01~After this, the key opens the door
ssh-agent|keep unlocked keys in memory|ssh-agent||eval "$(ssh-agent)"~Start it in this shell
ssh-add|give a key to the agent|ssh-add [option] [key]|-l~list;-D~forget all|ssh-add~Type the passphrase once
ssh-keyscan|fetch the public key of a server|ssh-keyscan host||ssh-keyscan web01~Compare it with what the admin told you
sshd|the SSH server, and a checker for its configuration|sshd option|-t~test the configuration;-T~print the settings that really apply|sudo sshd -t~Always before a restart;sudo sshd -T | grep password~What is really in force?
rsync|copy only what changed|rsync [option]... source target|-a~keep permissions, times and folders;-v~say what is copied;-z~compress on the way;-n~only show what would happen;--delete~remove files that are gone at the source;--exclude=NAME~skip these;-e "ssh -p 2222"~use other ssh settings|rsync -av --delete /srv/share/ learner@backup01:share/~An exact copy;rsync -avn a/ b/~Test first
#Disks
mount|connect a disk to a folder|mount [option] device folder|-a~everything in /etc/fstab|sudo mount /dev/vdc1 /data~Now it is there;sudo mount -a~Test your fstab before you restart
umount|disconnect a disk|umount folder||sudo umount /data~Leave the folder first
findmnt|show what is mounted where|findmnt [option] [folder]|--verify~check /etc/fstab|findmnt /srv~Which disk is this?;findmnt --verify~Find mistakes in fstab
fdisk|create partitions|fdisk [option] device|-l~only list|sudo fdisk -l~All disks;sudo fdisk /dev/vdc~g, n, Enter, Enter, Enter, w
mkfs.ext4|create a file system. Everything on it is lost|mkfs.ext4 [option] device|-L NAME~a label|sudo mkfs.ext4 -L data /dev/vdc1~Ready to mount
blkid|show the UUID of every file system|blkid [device]||sudo blkid /dev/vdc1~Use the UUID in fstab
truncate|cut a file to a size|truncate -s size file|-s SIZE~the new size, 0 empties it|sudo truncate -s 0 /var/log/debug.log~Empty a log that is still in use
lsof|show open files|lsof [option] [path]|-i :PORT~who uses this port?;+L1~deleted, but still open|sudo lsof -i :80~Who is on port 80?;sudo lsof +L1~Where did my disk space go?
fuser|show which process uses a file|fuser file||fuser /var/log/app.log~Prints the PID
swapon|show swap space|swapon --show||swapon --show~Is there any?
pvcreate|prepare a disk for LVM|pvcreate device||sudo pvcreate /dev/vdc~The first of three steps
pvs|list the disks that LVM uses|pvs||sudo pvs~Disks, their group and free space
vgcreate|make a group of disks|vgcreate name device...||sudo vgcreate data /dev/vdc~One storage pool
vgextend|add a disk to a group|vgextend name device||sudo vgextend data /dev/vdd~More space for the group
vgs|list the groups of LVM|vgs||sudo vgs~VFree is what you can still give away
lvcreate|make a logical volume|lvcreate [option]... group|-n NAME~its name;-L 10G~its size;-l 100%FREE~everything that is left|sudo lvcreate -n photos -L 20G data~A volume of 20 GB
lvextend|make a logical volume larger|lvextend [option]... volume|-L +10G~10 GB more;-l +100%FREE~everything that is left;-r~also make the file system larger|sudo lvextend -r -L +10G /dev/data/photos~While it is in use
lvs|list logical volumes|lvs||sudo lvs~Names and sizes
lvremove|delete a logical volume|lvremove volume||sudo lvremove /dev/data/old~The data is gone
resize2fs|make an ext4 file system as large as its disk|resize2fs device||sudo resize2fs /dev/data/photos~After lvextend without -r
fallocate|make a file of a certain size at once|fallocate -l size file|-l SIZE~for example 2G|sudo fallocate -l 2G /swapfile~Space for swap
mkswap|prepare a file or disk as swap space|mkswap file||sudo mkswap /swapfile~Then swapon
swapoff|stop using swap space|swapoff file|-a~all of it|sudo swapoff /swapfile~Then you can delete the file
fsck|check and repair a file system|fsck [option]... device|-n~only look;-y~repair everything|sudo fsck -n /dev/vdc1~Only when it is not mounted
#System info
uname|show the kernel and system|uname [option]|-a~everything;-r~kernel version|uname -a~Which system is this?
hostname|show the name of this computer|hostname [option]|-I~show its IP addresses|hostname~Which machine am I on?
uptime|show how long the system has been running|uptime||uptime~Also shows the load
date|print the date and time|date [option] [+format]|+%F~2026-11-18;+%T~09:14:02;-u~UTC;-d TEXT~another date|date +%F~A good start for a file name
cal|show a calendar|cal [month] [year]|-y~the whole year|cal~This month;cal 12 2026~December 2026;cal -y~All of this year
df|show free space on every disk|df [option]...|-h~sizes like 12G;-T~file system type|df -h~Is the disk full?
du|show how much space files use|du [option]... [file]...|-s~only the total;-h~sizes like 4.0K;-a~files as well as folders;--max-depth=N~go only N levels|du -sh *~Size of everything here;du -h /var | sort -h | tail~What is filling the disk?
free|show memory use|free [option]|-h~sizes like 3.8Gi|free -h~Look at the available column
lsblk|list disks and partitions|lsblk||lsblk~Disks and where they are mounted
lscpu|describe the processor|lscpu||lscpu~Cores, threads and caches
vmstat|show CPU, memory and disk on one line|vmstat [seconds] [times]||vmstat 1 5~Five lines, one each second. wa means waiting for disks
iostat|show how busy the disks are|iostat [option]|-x~more columns, like %util|iostat -x~Close to 100 in %util means busy
iotop|show which program reads and writes|iotop [option]...|-o~only active programs;-b~as text;-n1~only one time|sudo iotop -bon1~Who writes so much?
sysctl|show and change settings of the kernel|sysctl [option]... [name[=value]]|-a~all of them;-w~change one, until the restart;--system~read all files in /etc/sysctl.d;-p~read /etc/sysctl.conf|sysctl net.ipv4.ip_forward~Show one;sudo sysctl -w net.ipv4.ip_forward=0~Change it now
lsmod|list the loaded kernel modules|lsmod||lsmod | grep usb~Is this driver loaded?
modprobe|load or unload a kernel module|modprobe [option] name|-r~unload it|sudo modprobe -r usb_storage~No more USB sticks
modinfo|describe a kernel module|modinfo name||modinfo usb_storage~What is it, and where is the file?
update-grub|write the boot menu again|update-grub||sudo update-grub~After a change in /etc/default/grub
#Help
man|read the manual|man [option] page|-k WORD~search all the descriptions|man ls~q to quit, / to search;man -k password~Which commands deal with passwords?
apropos|search the manual descriptions|apropos word||apropos copy~Same as man -k
whatis|show one line about a command|whatis command...||whatis grep tar~A quick reminder
help|show help for the shell itself|help||help~Commands built into the shell
updatedb|refresh the index that locate uses|updatedb||sudo updatedb~Then try locate again
`;
function readMan(D2) {
  const MAN2 = {};
  let cat = "";
  for (const raw of D2.trim().split("\n")) {
    if (raw[0] === "#") {
      cat = raw.slice(1);
      continue;
    }
    const parts = raw.split("|");
    const [name, sum, syn] = parts;
    let rest = parts.slice(3).join("|");
    const cut = findCut(rest);
    const o = rest.slice(0, cut), e = rest.slice(cut + 1);
    const pairs = (s) => s ? s.split(new RegExp("(?<=~[^;]*);(?=[^;]*~)")).map((x) => {
      const i = x.startsWith("~~") ? 1 : x.indexOf("~", x[0] === "~" ? 1 : 0);
      return [x.slice(0, i), x.slice(i + 1)];
    }) : [];
    MAN2[name] = { cat, sum, syn, opts: pairs(o), ex: pairs(e), sec: ["apt", "dpkg", "ip", "ss", "ping", "sudo", "updatedb", "traceroute", "logrotate", "dmesg", "run-parts", "useradd", "adduser", "usermod", "userdel", "groupadd", "groupdel", "chpasswd", "visudo", "sshd", "mount", "umount", "findmnt", "fdisk", "mkfs.ext4", "blkid", "lsof", "swapon", "nginx", "service", "netplan", "ufw", "auditctl", "augenrules", "ausearch", "pvcreate", "pvs", "vgcreate", "vgextend", "vgs", "lvcreate", "lvextend", "lvs", "lvremove", "resize2fs", "mkswap", "swapoff", "fsck", "vmstat", "iotop", "sysctl", "lsmod", "modprobe", "modinfo", "update-grub", "lynis", "apt-cache", "apt-mark"].includes(name) ? 8 : 1 };
  }
  return MAN2;
}
function findCut(s) {
  for (let i = 0; i < s.length; i++) if (s[i] === "|" && !(s[i - 1] === " " && s[i + 1] === " ")) return i;
  return s.length;
}
var MAN = readMan(D);

// src/core/commands.js
var PERF = {};
var C = { r: "\x1B[0m", b: "\x1B[1m", dir: "\x1B[1;34m", exe: "\x1B[1;32m", link: "\x1B[1;36m", arc: "\x1B[1;31m", img: "\x1B[1;35m", red: "\x1B[1;31m", grn: "\x1B[32m", cyn: "\x1B[36m", mag: "\x1B[35m", yel: "\x1B[33m", dim: "\x1B[2m", bad: "\x1B[40;31;1m", stk: "\x1B[30;42m", suid: "\x1B[37;41m" };
var cmds = /* @__PURE__ */ Object.create(null);
var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var p2 = (n) => String(n).padStart(2, "0");
var lines = (t) => {
  if (t === "") return [];
  const a = t.split("\n");
  if (a.at(-1) === "") a.pop();
  return a;
};
var human = (n) => {
  if (n < 1024) return String(n);
  const u = "KMGTP";
  let i = -1;
  do {
    n /= 1024;
    i++;
  } while (n >= 1024 && i < 4);
  return (n < 10 ? (Math.ceil(n * 10) / 10).toFixed(1) : String(Math.ceil(n))) + u[i];
};
var uniqErr = (c, op, path, e) => {
  c.err(`${c.name}: ${op} '${path}': ${e.message}
`);
};
function strftime(f, ms) {
  const d = new Date(ms);
  const Y = d.getUTCFullYear(), m = d.getUTCMonth(), D2 = d.getUTCDate(), H = d.getUTCHours(), M = d.getUTCMinutes(), S = d.getUTCSeconds(), w = d.getUTCDay();
  const yday = Math.floor((Date.UTC(Y, m, D2) - Date.UTC(Y, 0, 1)) / 864e5) + 1;
  const FD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], FM = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const map = { Y, m: p2(m + 1), d: p2(D2), e: String(D2).padStart(2), H: p2(H), I: p2(H % 12 || 12), M: p2(M), S: p2(S), y: p2(Y % 100), a: DAY[w], A: FD[w], b: MON[m], h: MON[m], B: FM[m], j: String(yday).padStart(3, "0"), p: H < 12 ? "AM" : "PM", Z: "UTC", z: "+0000", u: w || 7, w, s: Math.floor(ms / 1e3), n: "\n", t: "	", "%": "%", N: String(ms % 1e3).padStart(3, "0") + "000000" };
  return f.replace(/%F/g, "%Y-%m-%d").replace(/%T/g, "%H:%M:%S").replace(/%R/g, "%H:%M").replace(/%D/g, "%m/%d/%y").replace(/%c/g, "%a %b %e %H:%M:%S %Y").replace(/%x/g, "%m/%d/%Y").replace(/%X/g, "%H:%M:%S").replace(/%(.)/g, (_, k) => map[k] ?? "%" + k);
}
var lsTime = (m, now) => now - m > 15778476e3 || m > now + 864e5 ? strftime("%b %e  %Y", m) : strftime("%b %e %H:%M", m);
cmds.pwd = (c) => {
  c.out(c.sh.cwd + "\n");
};
cmds.cd = (c) => {
  const a = c.args.filter((x) => x !== "-P" && x !== "-L");
  if (a.length > 1) {
    c.err("bash: cd: too many arguments\n");
    return 1;
  }
  let to = a[0] ?? c.sh.vars.HOME;
  const back = to === "-";
  if (back) {
    to = c.sh.vars.OLDPWD;
    if (!to) {
      c.err("bash: cd: OLDPWD not set\n");
      return 1;
    }
  }
  const p = c.abs(to || ".");
  try {
    const n = c.vfs.get(p, { who: c.who });
    if (n.t !== "d") throw new FSErr("ENOTDIR");
    if (!c.vfs.can(n, "x", c.who)) throw new FSErr("EACCES");
  } catch (e) {
    c.err(`bash: cd: ${to}: ${e.message}
`);
    c.sh.note("denied", p);
    return 1;
  }
  c.sh.vars.OLDPWD = c.sh.cwd;
  c.sh.cwd = p;
  c.sh.vars.PWD = p;
  if (back) c.out(p + "\n");
  c.sh.note("cwd", p, a[0] ?? "~");
};
cmds.pushd = (c) => {
  const from = c.sh.cwd;
  const r = cmds.cd(c);
  if (r) return r;
  c.sh.dirs.unshift(from);
  cmds.dirs(c);
};
cmds.popd = (c) => {
  const d = c.sh.dirs.shift();
  if (!d) {
    c.err("bash: popd: directory stack empty\n");
    return 1;
  }
  c.sh.vars.OLDPWD = c.sh.cwd;
  c.sh.cwd = d;
  c.sh.note("cwd", d);
  cmds.dirs(c);
};
cmds.dirs = (c) => {
  c.out([c.sh.cwd, ...c.sh.dirs].map((d) => d.startsWith(c.who.home) ? "~" + d.slice(c.who.home.length) : d).join(" ") + "\n");
};
cmds.whoami = (c) => {
  c.out(c.who.name + "\n");
};
cmds.hostname = (c) => {
  c.out((c.args[0] === "-I" ? (c.sh.net.ip ?? "10.20.4.17") + " " : c.sh.host + (c.args[0] === "-f" ? "." + (c.sh.net.domain ?? "harbourline.lab") : "")) + "\n");
};
cmds.id = (c) => {
  const [o, r] = opts(c, "unGg");
  const u = r[0] ?? c.who.name;
  const x = c.sh.users[u];
  if (!x) {
    c.err(`id: '${r[0]}': no such user
`);
    return 1;
  }
  const gid = (g) => c.sh.users._groups?.[g] ?? x.gid;
  if (o.u) c.out((o.n ? u : x.uid) + "\n");
  else if (o.G) c.out(x.groups.map((g) => o.n ? g : gid(g)).join(" ") + "\n");
  else if (o.g) c.out((o.n ? x.group : x.gid) + "\n");
  else c.out(`uid=${x.uid}(${u}) gid=${x.gid}(${x.group}) groups=${x.groups.map((g) => `${gid(g)}(${g})`).join(",")}
`);
};
cmds.groups = (c) => {
  const u = c.args[0];
  const x = c.sh.users[u ?? c.who.name];
  if (!x || u === "_groups") {
    c.err(`groups: '${u}': no such user
`);
    return 1;
  }
  c.out((u ? u + " : " : "") + x.groups.join(" ") + "\n");
};
cmds.uname = (c) => {
  const [o] = opts(c, "asnrmovpi");
  const v = { s: "Linux", n: c.sh.host, r: "6.8.0-49-generic", v: "#49-Ubuntu SMP PREEMPT_DYNAMIC", m: "x86_64", o: "GNU/Linux" };
  c.out((o.a ? Object.values(v) : (Object.keys(o).length ? Object.keys(v).filter((k) => o[k]) : ["s"]).map((k) => v[k])).join(" ") + "\n");
};
cmds.date = (c) => {
  const [o, r] = opts(c, "uId:R", { utc: "u", "date:": "d", "iso-8601": "I" });
  let t = c.sh.now();
  if (o.d) {
    const p = o.d.startsWith("@") ? +o.d.slice(1) * 1e3 : Date.parse(/\d:\d/.test(o.d) ? o.d + " UTC" : o.d);
    const rel = /^(yesterday|tomorrow|now|today)$/.exec(o.d);
    if (rel) t += { yesterday: -864e5, tomorrow: 864e5 }[rel[1]] ?? 0;
    else if (relDate(o.d, t)) t = relDate(o.d, t);
    else if (Number.isNaN(p)) {
      c.err(`date: invalid date '${o.d}'
`);
      return 1;
    } else t = p;
  }
  c.out(strftime(r[0]?.startsWith("+") ? r[0].slice(1) : o.I ? "%F" : "%a %b %e %H:%M:%S %Z %Y", t) + "\n");
};
cmds.cal = (c) => {
  const now = new Date(c.sh.now());
  let y = now.getUTCFullYear(), m = now.getUTCMonth(), all = false;
  const a = c.args.filter((x) => x !== "-1");
  const N = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  const mon = (x) => {
    const k = /^\d+$/.test(x) ? +x - 1 : N.findIndex((n) => x.length > 2 && n.startsWith(x.toLowerCase()));
    if (k < 0 || k > 11) throw new Usage(`cal: ${x} is neither a month number (1..12) nor a name`, 1);
    return k;
  };
  if (a.length > 2) throw new Usage("cal: bad usage\nTry 'cal --help' for more information.", 1);
  if (a.length === 2) {
    m = mon(a[0]);
    y = +a[1];
  } else if (a[0] === "-y") all = true;
  else if (a.length) {
    if (/^\d{3,4}$/.test(a[0])) {
      y = +a[0];
      all = true;
    } else m = mon(a[0]);
  }
  if (!(y >= 1 && y <= 9999)) throw new Usage("cal: year is not in the range 1..9999", 1);
  const one = (mm) => {
    const f = new Date(Date.UTC(y, mm, 1)).getUTCDay(), n = new Date(Date.UTC(y, mm + 1, 0)).getUTCDate();
    const T = `${N[mm][0].toUpperCase()}${N[mm].slice(1)} ${y}`;
    if (y === 1752 && mm === 8) return " ".repeat(3) + T + "\nSu Mo Tu We Th Fr Sa\n       1  2 14 15 16\n17 18 19 20 21 22 23\n24 25 26 27 28 29 30\n";
    let s = " ".repeat(Math.floor((20 - T.length) / 2)) + T + "\nSu Mo Tu We Th Fr Sa\n" + "   ".repeat(f);
    for (let i = 1; i <= n; i++) s += (i === now.getUTCDate() && mm === now.getUTCMonth() && y === now.getUTCFullYear() && c.tty ? `\x1B[7m${String(i).padStart(2)}\x1B[0m` : String(i).padStart(2)) + ((i + f) % 7 === 0 || i === n ? "\n" : " ");
    return s;
  };
  c.out(all ? N.map((_, i) => one(i)).join("\n") : one(m));
};
cmds.uptime = (c) => {
  c.out(` ${strftime("%T", c.sh.now())} up 41 days,  6:12,  2 users,  load average: 0.18, 0.22, 0.19
`);
};
cmds.clear = (c) => {
  c.term.clear();
};
cmds.reset = cmds.clear;
cmds.tty = (c) => {
  c.out("/dev/pts/0\n");
};
function nameColor(n, name, vfs, path) {
  if (n.t === "d") return n.mode & 512 && n.mode & 2 ? C.stk : C.dir;
  if (n.t === "l") return vfs && !vfs.exists(path) ? C.bad : C.link;
  if (n.mode & 2048) return C.suid;
  if (n.mode & 73) return C.exe;
  if (/\.(tar|gz|tgz|zip|bz2|xz|deb|7z)$/.test(name)) return C.arc;
  if (/\.(png|jpe?g|gif|svg|webp)$/.test(name)) return C.img;
  return "";
}
function columns(items, width) {
  if (!items.length) return "";
  const n = items.length;
  for (let cols = Math.min(n, 12); cols > 1; cols--) {
    const rows = Math.ceil(n / cols), ws = [];
    for (let k = 0; k < cols; k++) {
      const col = items.slice(k * rows, (k + 1) * rows);
      if (!col.length) break;
      ws.push(Math.max(...col.map((x) => x.w)));
    }
    if (ws.reduce((a, b) => a + b, 0) + 2 * (ws.length - 1) <= width && ws.length > 1) {
      let s = "";
      for (let r = 0; r < rows; r++) {
        let l = "";
        for (let k = 0; k < ws.length; k++) {
          const it = items[k * rows + r];
          if (it) l += it.s + ((k + 1) * rows + r < n ? " ".repeat(ws[k] - it.w + 2) : "");
        }
        s += l + "\n";
      }
      return s;
    }
  }
  return items.map((i) => i.s + "\n").join("");
}
cmds.ls = (c) => {
  const [o, r] = opts(c, "laA1htSrRdiFsnpcoGgU", { all: "a", "almost-all": "A", "human-readable": "h", reverse: "r", recursive: "R", directory: "d", inode: "i", classify: "F", color: "color", "color:": "color", "time-style:": "ts" }, { code: 2 });
  const col = o.color ? o.color !== "never" && (o.color !== "auto" || c.tty) && (o.color !== true || true) : c.tty;
  let code = 0;
  const now = c.sh.now();
  if (o.n || o.o || o.g) o.l = true;
  const fmt = (name, n, path) => {
    const k = col ? nameColor(n, name, c.vfs, path) : "";
    const q = c.tty && /[\s'"()&;$*?]/.test(name) ? name.includes("'") ? `"${name}"` : `'${name}'` : name;
    const suf = o.F ? n.t === "d" ? "/" : n.t === "l" ? "@" : n.mode & 73 ? "*" : "" : o.p && n.t === "d" ? "/" : "";
    return { s: (o.i ? n.ino + " " : "") + (k ? k + q + C.r : q) + suf, w: (o.i ? String(n.ino).length + 1 : 0) + q.length + suf.length };
  };
  const show = (ents) => {
    const cmp = o.t ? (a, b) => b[1].m - a[1].m : o.S ? (a, b) => c.vfs.size(b[1]) - c.vfs.size(a[1]) : () => 0;
    ents = [...ents].sort(cmp);
    if (o.r) ents.reverse();
    if (!o.l) {
      const it = ents.map(([n, x, p]) => fmt(n, x, p));
      c.out(c.tty && !o["1"] ? columns(it, c.term?.cols ?? 80) : it.map((i) => i.s + "\n").join(""));
      return;
    }
    const rows = ents.map(([n, x, p]) => {
      const sz = c.vfs.size(x);
      return [(o.i ? x.ino + " " : "") + modeStr(x) + (x.acl ? "+" : ""), String(x.t === "d" ? 2 + [...x.c.values()].filter((v) => v.t === "d").length : x.links ?? 1), o.g ? null : o.n ? String(c.sh.users[x.u]?.uid ?? 0) : x.u, o.o ? null : o.n ? String(c.sh.users._groups?.[x.g] ?? 0) : x.g, o.h ? human(sz) : String(sz), lsTime(x.m, now), (o.i ? fmt(n, x, p).s.replace(/^\d+ /, "") : fmt(n, x, p).s) + (x.t === "l" ? " -> " + (col && c.vfs.exists(p) ? nameColor(c.vfs.get(p), basename(x.target)) + x.target + C.r : x.target) : "")];
    });
    const w = [0, 1, 2, 3, 4].map((i) => Math.max(0, ...rows.map((q) => q[i]?.length ?? 0)));
    c.out(rows.map((q) => [q[0], q[1].padStart(w[1]), q[2]?.padEnd(w[2]), q[3]?.padEnd(w[3]), q[4].padStart(w[4]), q[5], q[6]].filter((x) => x != null).join(" ") + "\n").join(""));
  };
  const total = (ents) => {
    const b = ents.reduce((s, [, x]) => s + (x.t === "l" ? 0 : Math.ceil(c.vfs.size(x) / 4096) * 4), 0);
    return o.h ? human(b * 1024) : b;
  };
  const listDir = (path) => {
    let e = c.vfs.list(path, c.who).map(([n, x]) => [n, x, normalize(n, path)]);
    if (!o.a && !o.A) e = e.filter(([n]) => !n.startsWith("."));
    if (o.a) {
      const self = c.vfs.get(path), up = c.vfs.get(dirname(path));
      e = [[".", self, path], ["..", up, dirname(path)], ...e];
    }
    return e;
  };
  const files = [], dirs = [];
  for (const a of r.length ? r : ["."]) {
    const p = c.abs(a);
    try {
      const n = c.vfs.get(p, { who: c.who, follow: !o.l && !o.d });
      const dirLink = n.t === "l" && a.endsWith("/");
      (n.t === "d" || dirLink) && !o.d ? dirs.push([a, p]) : files.push([a, n, p]);
    } catch (e) {
      c.err(`ls: cannot access '${a}': ${e.message}
`);
      code = 2;
    }
  }
  if (files.length) show(files);
  const many = dirs.length > 1 || files.length || r.length > 1 || o.R;
  let first = !files.length;
  const visit = (label, p) => {
    if (!first) c.out("\n");
    first = false;
    if (many) c.out(label + ":\n");
    let e;
    try {
      e = listDir(p);
    } catch (x) {
      c.err(`ls: cannot open directory '${label}': ${x.message}
`);
      c.sh.note("denied", p);
      code = 2;
      return;
    }
    if (o.l) c.out(`total ${total(e)}
`);
    show(e);
    c.sh.note("listed", p);
    if (o.R) {
      for (const [n, x, q] of e) if (x.t === "d" && n !== "." && n !== "..") visit(label.replace(/\/$/, "") + "/" + n, q);
    }
  };
  for (const [a, p] of dirs) visit(a, p);
  return code;
};
cmds.dir = cmds.ls;
cmds.tree = (c) => {
  const [o, r] = opts(c, "adL:fph", {});
  let nd = 0, nf = 0;
  const max = o.L ? +o.L : 99;
  for (const a of r.length ? r : ["."]) {
    const root = c.abs(a);
    if (!c.vfs.exists(root)) {
      c.out(`${a}  [error opening dir]
`);
      continue;
    }
    c.out((c.tty ? C.dir + a + C.r : a) + "\n");
    const go = (p, pre, d) => {
      if (d > max) return;
      let e;
      try {
        e = c.vfs.list(p, c.who);
      } catch {
        return;
      }
      e = e.filter(([n, x]) => (o.a || !n.startsWith(".")) && (!o.d || x.t === "d"));
      e.forEach(([n, x], i) => {
        const last = i === e.length - 1;
        const k = c.tty ? nameColor(x, n, c.vfs, normalize(n, p)) : "";
        c.out(`${pre}${last ? "└── " : "├── "}${o.p ? `[${modeStr(x)}]  ` : ""}${k}${n}${k ? C.r : ""}${x.t === "l" ? " -> " + x.target : ""}
`);
        if (x.t === "d") {
          nd++;
          go(normalize(n, p), pre + (last ? "    " : "│   "), d + 1);
        } else nf++;
      });
    };
    go(root, "", 1);
  }
  c.out(`
${nd} director${nd === 1 ? "y" : "ies"}${o.d ? "" : `, ${nf} file${nf === 1 ? "" : "s"}`}
`);
};
cmds.stat = (c) => {
  const [o, r] = opts(c, "c:L", { "format:": "c" });
  if (!r.length) throw new Usage("stat: missing operand\nTry 'stat --help' for more information.");
  let code = 0;
  for (const a of r) {
    let n;
    try {
      n = c.vfs.get(c.abs(a), { who: c.who, follow: !!o.L });
    } catch (e) {
      c.err(`stat: cannot statx '${a}': ${e.message}
`);
      code = 1;
      continue;
    }
    const s = c.vfs.size(n), kind = { d: "directory", f: s ? "regular file" : "regular empty file", l: "symbolic link" }[n.t], uid = c.sh.users[n.u]?.uid ?? 0, gid = c.sh.users._groups?.[n.g] ?? 0;
    const T = strftime("%F %T.000000000 +0000", n.m);
    if (o.c) {
      c.out(o.c.replace(/%(.)/g, (_, k) => ({ a: octal(n), A: modeStr(n), U: n.u, G: n.g, u: uid, g: gid, s, n: a, F: kind, y: T, Y: Math.floor(n.m / 1e3), i: n.ino, h: n.links ?? 2 })[k] ?? "%" + k) + "\n");
      continue;
    }
    c.out(`  File: ${a}${n.t === "l" ? " -> " + n.target : ""}
  Size: ${String(s).padEnd(10)}	Blocks: ${String(Math.ceil(s / 4096) * 8).padEnd(10)} IO Block: 4096   ${kind}
Device: 252,1	Inode: ${n.ino}      Links: ${n.links ?? 2}
Access: (${n.mode.toString(8).padStart(4, "0")}/${modeStr(n)})  Uid: (${String(uid).padStart(5)}/${n.u.padStart(8)})   Gid: (${String(gid).padStart(5)}/${n.g.padStart(8)})
Access: ${T}
Modify: ${T}
Change: ${T}
 Birth: ${T}
`);
  }
  return code;
};
var SIG = [[/^\x7fELF/, "ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0, stripped"], [/^MZ/, "PE32+ executable (GUI) x86-64, for MS Windows, 6 sections"], [/^\x89PNG/, "PNG image data, 1280 x 720, 8-bit/color RGBA, non-interlaced"], [/^\xff\xd8\xff/, "JPEG image data, JFIF standard 1.01, aspect ratio, density 72x72, segment length 16, baseline, precision 8, 1600x1200, components 3"], [/^GIF8/, "GIF image data, version 89a, 480 x 270"], [/^%PDF-(\d\.\d)/, (m) => `PDF document, version ${m[1]}`], [/^PK\x03\x04/, "Zip archive data, at least v2.0 to extract, compression method=store"], [/^\x1f\x8b/, "gzip compressed data, from Unix"], [/^SQLite format 3/, "SQLite 3.x database"]];
function fileType(n) {
  if (n.t === "d") return n.mode & 512 ? "sticky, directory" : "directory";
  if (n.t === "l") return `symbolic link to ${n.target}`;
  const d = n.dyn ? n.dyn() : n.data;
  if (!d.length) return "empty";
  for (const [re, t] of SIG) {
    const m = re.exec(d);
    if (m) return typeof t === "function" ? t(m) : t;
  }
  if (d.slice(257, 262) === "ustar") return "POSIX tar archive (GNU)";
  if (/^#!\s*\/(usr\/)?bin\/(env )?(ba)?sh/.test(d)) return "Bourne-Again shell script, ASCII text executable";
  if (/^#!.*python/.test(d)) return "Python script, ASCII text executable";
  if (/^<\?php/.test(d)) return "PHP script, ASCII text";
  if (/^\s*<!doctype html|^\s*<html/i.test(d)) return "HTML document, ASCII text";
  if (/^\s*[[{]/.test(d) && /[\]}]\s*$/.test(d)) return "JSON text data";
  if (/^-----BEGIN OPENSSH PRIVATE KEY/.test(d)) return "OpenSSH private key";
  if (n.bin) return "data";
  if (/\.csv$/.test("")) return "CSV text";
  return (/[^\x00-\x7f]/.test(d) ? "Unicode text, UTF-8 text" : "ASCII text") + (d.split("\n").some((l) => l.length > 300) ? ", with very long lines" : "");
}
cmds.file = (c) => {
  const [o, r] = opts(c, "bi", { brief: "b" });
  if (!r.length) throw new Usage("Usage: file [-b] [file ...]");
  const w = Math.max(...r.map((x) => x.length));
  for (const a of r) {
    let t;
    try {
      const n = c.vfs.get(c.abs(a), { who: c.who, follow: false });
      t = n.t === "f" && !c.vfs.can(n, "r", c.who) ? "regular file, no read permission" : fileType(n);
      c.sh.note("filetype", c.abs(a));
    } catch {
      t = `cannot open \`${a}' (No such file or directory)`;
    }
    c.out((o.b ? "" : `${a}:`.padEnd(w + 2)) + t + "\n");
  }
};
var need = (c, r, n = 1) => {
  if (r.length < n) throw new Usage(`${c.name}: missing ${r.length ? `destination file operand after '${r[0]}'` : c.name === "mkdir" || c.name === "rm" || c.name === "rmdir" || n === 1 ? "operand" : "file operand"}
Try '${c.name} --help' for more information.`);
};
var relDate = (s, now) => {
  const m = /^(\d+)\s+(minute|hour|day|week|month|year)s?\s+ago$/.exec(String(s).trim());
  return m ? now - m[1] * { minute: 6e4, hour: 36e5, day: 864e5, week: 6048e5, month: 2592e6, year: 31536e6 }[m[2]] : /^yesterday$/.test(s) ? now - 864e5 : NaN;
};
cmds.touch = (c) => {
  const [o, r] = opts(c, "acmd:t:r:", { "date:": "d" });
  if (!r.length) throw new Usage("touch: missing file operand\nTry 'touch --help' for more information.");
  let code = 0;
  for (const a of r) {
    const p = c.abs(a);
    try {
      const n = c.vfs.tryGet(p, { who: c.who });
      if (n) {
        if (!c.vfs.can(n, "w", c.who)) throw new FSErr("EACCES");
        n.m = o.d ? relDate(o.d, c.sh.now()) || Date.parse(o.d + " UTC") || c.sh.now() : c.sh.now();
        c.vfs.changed("meta", p);
      } else if (!o.c) c.vfs.write(p, "", c.who);
    } catch (e) {
      c.err(`touch: cannot touch '${a}': ${e.message}
`);
      code = 1;
    }
  }
  return code;
};
cmds.mkdir = (c) => {
  const [o, r] = opts(c, "pvm:", { parents: "p", verbose: "v", "mode:": "m" });
  need(c, r);
  let code = 0;
  for (const a of r) try {
    for (const m of c.vfs.mkdir(c.abs(a), c.who, { parents: o.p, mode: o.m ? parseInt(o.m, 8) : void 0 })) if (o.v) c.out(`mkdir: created directory '${c.sh.pretty(m)}'
`);
  } catch (e) {
    uniqErr(c, "cannot create directory", a, e);
    c.err("", code = 1);
  }
  return code;
};
cmds.rmdir = (c) => {
  const [o, r] = opts(c, "pv", { verbose: "v" });
  need(c, r);
  let code = 0;
  for (const a of r) try {
    c.vfs.rmdir(c.abs(a), c.who);
    if (o.v) c.out(`rmdir: removing directory, '${a}'
`);
  } catch (e) {
    c.err(`rmdir: failed to remove '${a}': ${e.message}
`);
    code = 1;
  }
  return code;
};
cmds.rm = async (c) => {
  const [o, r] = opts(c, "rRfivdI", { recursive: "r", force: "f", verbose: "v", interactive: "i", "no-preserve-root": "npr" });
  if (!r.length) {
    if (o.f) return 0;
    need(c, r);
  }
  const rec = o.r || o.R;
  let code = 0;
  for (const a of r) {
    const p = c.abs(a);
    if (p === "/" || a === "/*") {
      c.sh.note("rmroot", !!o.npr);
      if (o.npr && c.who.name === "root") {
        await c.term?.meltdown?.();
        return 0;
      }
      c.err("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe\n");
      return 1;
    }
    if (/(^|\/)\.\.?$/.test(a)) {
      c.err(`rm: refusing to remove '.' or '..' directory: skipping '${a}'
`);
      code = 1;
      continue;
    }
    try {
      const n = c.vfs.get(p, { who: c.who, follow: false });
      if (n.t === "d" && !rec) {
        if (o.d && !n.c.size) c.vfs.rmdir(p, c.who);
        else throw new FSErr("EISDIR");
      }
      if (o.i || !o.f && n.t === "f" && !c.vfs.can(n, "w", c.who) && c.term) {
        const q = o.i ? `rm: remove ${n.t === "d" ? "directory" : c.vfs.size(n) ? "regular file" : "regular empty file"} '${a}'? ` : `rm: remove write-protected regular file '${a}'? `;
        if (!/^y/i.test(await c.term.ask(q))) continue;
      }
      if (o.v) for (const x of [...c.vfs.descend(p, c.who)].reverse()) c.out(`removed ${x.node.t === "d" ? "directory " : ""}'${a + x.path.slice(p.length)}'
`);
      if (c.vfs.tryGet(p, { follow: false })) c.vfs.remove(p, c.who, { recursive: rec });
    } catch (e) {
      if (!(e instanceof FSErr)) throw e;
      if (o.f && e.code === "ENOENT") continue;
      uniqErr(c, "cannot remove", a, e);
      code = 1;
    }
  }
  return code;
};
cmds.unlink = (c) => {
  need(c, c.args);
  c.vfs.remove(c.abs(c.args[0]), c.who);
};
function transfer(c, fn, verb) {
  const mv = c.name === "mv";
  const [o, r0] = opts(c, mv ? "finvut:" : "rRapfinvut:", { recursive: "r", archive: "a", force: "f", interactive: "i", "no-clobber": "n", verbose: "v", preserve: "p", update: "u", "target-directory:": "t" });
  const r = o.t ? [...r0, o.t] : r0;
  need(c, r, 2);
  const to = r.at(-1), src = r.slice(0, -1), tp = c.abs(to);
  const tn = c.vfs.tryGet(tp, { who: c.who });
  let code = 0;
  if (src.length > 1 && tn?.t !== "d") {
    c.err(`${c.name}: target '${to}'${tn ? " is not a directory" : ": No such file or directory"}
`);
    return 1;
  }
  return (async () => {
    for (const a of src) {
      const p = c.abs(a);
      let dest = tp, label = to;
      try {
        const n = c.vfs.get(p, { who: c.who, follow: !mv });
        if (tn?.t === "d") {
          dest = normalize(basename(p), tp);
          label = to.replace(/\/$/, "") + "/" + basename(p);
        } else if (to.endsWith("/")) throw Object.assign(new FSErr("ENOTDIR"), { cr: true });
        if (n.t === "d" && !mv && !(o.r || o.R || o.a)) {
          c.err(`cp: -r not specified; omitting directory '${a}'
`);
          code = 1;
          continue;
        }
        if (p === dest) {
          c.err(`${c.name}: '${a}' and '${label}' are the same file
`);
          code = 1;
          continue;
        }
        if (n.t === "d" && (dest + "/").startsWith(p + "/")) {
          c.err(`${c.name}: cannot ${mv ? "move" : "copy"} ${mv ? `'${a}' to a subdirectory of itself, '${label}'` : `a directory, '${a}', into itself, '${label}'`}
`);
          code = 1;
          continue;
        }
        const ex = c.vfs.tryGet(dest, { who: c.who });
        if (ex) {
          if (o.n) continue;
          if (o.i && !/^y/i.test(await c.term.ask(`${c.name}: overwrite '${label}'? `))) continue;
          if (ex.t === "d" && n.t !== "d") {
            c.err(`${c.name}: cannot overwrite directory '${label}' with non-directory
`);
            code = 1;
            continue;
          }
        }
        if (!mv) c.sh.note("read", p);
        fn(p, dest, o);
        if (o.v) c.out(mv ? `renamed '${a}' -> '${label}'
` : `'${a}' -> '${label}'
`);
      } catch (e) {
        if (!(e instanceof FSErr)) throw e;
        const src404 = !c.vfs.tryGet(p, { who: c.who, follow: false });
        c.err(e.code === "EACCES" && !src404 && !mv && !c.vfs.can(c.vfs.get(p), "r", c.who) ? `cp: cannot open '${a}' for reading: Permission denied
` : src404 ? `${c.name}: cannot stat '${a}': ${e.message}
` : mv ? `mv: cannot move '${a}' to '${label}': ${e.message}
` : `cp: cannot create regular file '${label}': ${e.message}
`);
        code = 1;
      }
    }
    return code;
  })();
}
cmds.cp = (c) => transfer(c, (a, b, o) => c.vfs.copy(a, b, c.who, !!(o.p || o.a)));
cmds.mv = (c) => transfer(c, (a, b) => c.vfs.move(a, b, c.who));
cmds.ln = (c) => {
  const [o, r] = opts(c, "sfv", { symbolic: "s", force: "f" });
  need(c, r);
  const t = r[0];
  let l = r[1] ?? basename(t);
  if (c.vfs.tryGet(c.abs(l), { who: c.who })?.t === "d") l = l.replace(/\/$/, "") + "/" + basename(t);
  try {
    if (o.f && c.vfs.tryGet(c.abs(l), { follow: false })) c.vfs.remove(c.abs(l), c.who);
    c.vfs.link(o.s ? t : c.abs(t), c.abs(l), c.who, { hard: !o.s });
    if (o.v) c.out(`'${l}' ${o.s ? "->" : "=>"} '${t}'
`);
  } catch (e) {
    c.err(e.code === "EPERM" ? `ln: ${t}: hard link not allowed for directory
` : `ln: failed to ${e.code === "ENOENT" ? "access" : "create " + (o.s ? "symbolic" : "hard") + " link"} '${e.code === "ENOENT" ? t : l}': ${e.message}
`);
    return 1;
  }
};
cmds.readlink = (c) => {
  const [o, r] = opts(c, "fn");
  const p = c.abs(r[0] ?? "");
  const n = c.vfs.tryGet(p, { follow: false });
  if (o.f) {
    c.out(c.vfs.real(p) + "\n");
    return 0;
  }
  if (n?.t !== "l") return 1;
  c.out(n.target + "\n");
};
cmds.realpath = (c) => {
  need(c, c.args);
  let code = 0;
  for (const a of c.args) try {
    c.out(c.vfs.real(c.abs(a), { who: c.who }) + "\n");
  } catch (e) {
    c.err(`realpath: ${a}: ${e.message}
`);
    code = 1;
  }
  return code;
};
cmds.basename = (c) => {
  need(c, c.args);
  let b = basename(c.args[0].replace(/\/+$/, "") || "/");
  const s = c.args[1];
  if (s && b.endsWith(s) && b !== s) b = b.slice(0, -s.length);
  c.out(b + "\n");
};
cmds.dirname = (c) => {
  need(c, c.args);
  const p = c.args[0].replace(/\/+$/, "");
  c.out((p.includes("/") ? dirname(p) : ".") + "\n");
};
cmds.mktemp = (c) => {
  const [o] = opts(c, "d");
  const p = "/tmp/tmp." + Array.from({ length: 10 }, () => "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 56)]).join("");
  o.d ? c.vfs.mkdir(p, c.who, { mode: 448 }) : c.vfs.write(p, "", c.who, { mode: 384 });
  c.out(p + "\n");
};
cmds.shred = (c) => {
  const [o, r] = opts(c, "uvzn:");
  need(c, r);
  for (const a of r) {
    const p = c.abs(a), n = c.vfs.get(p, { who: c.who });
    if (o.v) for (let i = 1; i <= +(o.n ?? 3); i++) c.err(`shred: ${a}: pass ${i}/${o.n ?? 3} (random)...
`);
    c.vfs.write(p, Array.from({ length: c.vfs.size(n) }, () => String.fromCharCode(Math.random() * 256)).join(""), c.who, { bin: true });
    if (o.u) c.vfs.remove(p, c.who);
  }
};
function applyMode(spec, n, umask) {
  if (/^[0-7]{1,4}$/.test(spec)) return parseInt(spec, 8);
  let m = n.mode;
  for (const part of spec.split(",")) {
    const x = /^([ugoa]*)((?:[+\-=](?:[rwxXst]*|[ugo]))+)$/.exec(part);
    if (!x) return null;
    const who = x[1] || "a";
    const mask = x[1] ? 511 : 511 & ~umask;
    for (const [, op, perms] of x[2].matchAll(/([+\-=])([rwxXst]*|[ugo])/g)) {
      let bits = 0;
      if (/^[ugo]$/.test(perms)) {
        const v = m >> { u: 6, g: 3, o: 0 }[perms] & 7;
        bits = v | v << 3 | v << 6;
      } else {
        if (perms.includes("r")) bits |= 292;
        if (perms.includes("w")) bits |= 146;
        if (perms.includes("x") || perms.includes("X") && (n.t === "d" || m & 73)) bits |= 73;
      }
      let sel = 0;
      if (/[ua]/.test(who)) sel |= 448;
      if (/[ga]/.test(who)) sel |= 56;
      if (/[oa]/.test(who)) sel |= 7;
      let sp = 0;
      if (perms.includes("s")) {
        if (/[ua]/.test(who)) sp |= 2048;
        if (/[ga]/.test(who)) sp |= 1024;
      }
      if (perms.includes("t")) sp |= 512;
      const b = bits & sel & mask | sp;
      if (op === "+") m |= b;
      else if (op === "-") m &= ~b;
      else m = m & ~sel | b;
    }
  }
  return m;
}
var recur = (c, a, o, fn) => {
  const p = c.abs(a);
  if (!o.R) return fn(p, c.vfs.get(p, { who: c.who }));
  for (const x of c.vfs.descend(p, c.who)) if (x.node.t !== "l") fn(x.path, x.node);
};
cmds.chmod = (c) => {
  const flags = c.args.filter((a) => /^-[Rvcf]+$/.test(a) || a.startsWith("--")).join("");
  const r = c.args.filter((a) => !(/^-[Rvcf]+$/.test(a) || a.startsWith("--")));
  const o = { R: /R|recursive/.test(flags), v: /v/.test(flags.replace("recursive", "")) };
  if (r.length < 2) throw new Usage(`chmod: missing operand${r.length ? ` after '${r[0]}'` : ""}
Try 'chmod --help' for more information.`);
  let code = 0;
  for (const a of r.slice(1)) try {
    recur(c, a, o, (p, n) => {
      const m = applyMode(r[0], n, c.vfs.umask);
      if (m == null) throw new Usage(`chmod: invalid mode: '${r[0]}'
Try 'chmod --help' for more information.`);
      const was = n.mode;
      c.vfs.chmod(p, m, c.who);
      if (o.v) c.out(`mode of '${c.sh.pretty(p)}' ${was === m ? "retained as" : "changed from " + was.toString(8).padStart(4, "0") + " (" + modeStr({ ...n, mode: was }).slice(1) + ") to"} ${m.toString(8).padStart(4, "0")} (${modeStr(n).slice(1)})
`);
    });
  } catch (e) {
    if (!(e instanceof FSErr)) throw e;
    c.err(e.code === "EPERM" ? `chmod: changing permissions of '${a}': ${e.message}
` : `chmod: cannot access '${a}': ${e.message}
`);
    code = 1;
  }
  return code;
};
cmds.chown = (c) => {
  const [o, r] = opts(c, "Rv", { recursive: "R" });
  if (r.length < 2) throw new Usage(`${c.name}: missing operand${r.length ? ` after '${r[0]}'` : ""}
Try '${c.name} --help' for more information.`);
  let [u, g] = c.name === "chgrp" ? ["", r[0]] : r[0].split(/[:.]/);
  const G = c.sh.users._groups ?? {};
  if (u && !c.sh.users[u]) {
    c.err(`chown: invalid user: '${r[0]}'
`);
    return 1;
  }
  if (g && !(g in G)) {
    c.err(`${c.name}: invalid group: '${r[0]}'
`);
    return 1;
  }
  if (g === "" && u) g = c.sh.users[u].group;
  let code = 0;
  for (const a of r.slice(1)) try {
    recur(c, a, o, (p) => c.vfs.chown(p, u, g, c.who));
  } catch (e) {
    if (!(e instanceof FSErr)) throw e;
    c.err(e.code === "EPERM" ? `${c.name}: changing ${u ? "ownership" : "group"} of '${a}': ${e.message}
` : `${c.name}: cannot access '${a}': ${e.message}
`);
    code = 1;
  }
  return code;
};
cmds.chgrp = cmds.chown;
cmds.umask = (c) => {
  const a = c.args[0];
  if (!a) {
    c.out(c.vfs.umask.toString(8).padStart(4, "0") + "\n");
    return 0;
  }
  if (a === "-S") {
    const s = 511 & ~c.vfs.umask;
    c.out(["u", "g", "o"].map((k, i) => `${k}=${["r", "w", "x"].filter((_, j) => s >> (2 - i) * 3 & 4 >> j).join("")}`).join(",") + "\n");
    return 0;
  }
  if (!/^[0-7]{1,4}$/.test(a)) {
    c.err(`bash: umask: ${a}: octal number out of range
`);
    return 1;
  }
  c.vfs.umask = parseInt(a, 8);
};
var esc = (s) => s.replace(/\\(n|t|r|a|b|e|\\|0?[0-7]{1,3}|x[0-9a-fA-F]{1,2})/g, (_, k) => ({ n: "\n", t: "	", r: "\r", a: "", b: "\b", e: "\x1B", "\\": "\\" })[k] ?? String.fromCharCode(k[0] === "x" ? parseInt(k.slice(1), 16) : parseInt(k, 8)));
cmds.echo = (c) => {
  let a = [...c.args], nl = true, e = false;
  while (/^-[neE]+$/.test(a[0] ?? "")) {
    const f = a.shift();
    if (f.includes("n")) nl = false;
    if (f.includes("e")) e = true;
  }
  const s = a.join(" ");
  c.out((e ? esc(s) : s) + (nl ? "\n" : ""));
};
function printf(fmt, args) {
  let out = "", i = 0;
  const f = esc(fmt);
  const once = () => {
    out += f.replace(/%([-+ 0#]*)(\*|\d+)?(?:\.(\d+))?([sdiufxXocbeq%])/g, (_, fl, w, pr, t) => {
      if (t === "%") return "%";
      if (w === "*") w = args[i++];
      const a = args[i++] ?? "";
      let s;
      if (t === "s" || t === "b" || t === "q") {
        s = t === "b" ? esc(a) : a;
        if (pr) s = s.slice(0, +pr);
      } else if (t === "c") s = a[0] ?? "";
      else {
        const v = a.startsWith("'") || a.startsWith('"') ? a.charCodeAt(1) : Number(a) || 0;
        s = t === "f" ? v.toFixed(+(pr ?? 6)) : t === "e" ? v.toExponential(+(pr ?? 6)) : t === "x" ? Math.trunc(v).toString(16) : t === "X" ? Math.trunc(v).toString(16).toUpperCase() : t === "o" ? Math.trunc(v).toString(8) : String(Math.trunc(v));
        if (fl.includes("+") && v >= 0) s = "+" + s;
      }
      w = +(w || 0);
      return fl.includes("-") ? s.padEnd(w) : fl.includes("0") && t !== "s" ? s[0] === "-" ? "-" + s.slice(1).padStart(w - 1, "0") : s.padStart(w, "0") : s.padStart(w);
    });
  };
  do
    once();
  while (i < args.length && i > 0 && /%[^%]/.test(f));
  return out;
}
cmds.printf = (c) => {
  if (!c.args.length) {
    c.err("printf: usage: printf [-v var] format [arguments]\n");
    return 2;
  }
  c.out(printf(c.args[0], c.args.slice(1)));
};
cmds.true = () => 0;
cmds[":"] = () => 0;
cmds.false = () => 1;
cmds.export = (c) => {
  if (!c.args.length || c.args[0] === "-p") {
    c.out([...c.sh.exported].sort().map((k) => `declare -x ${k}="${c.sh.vars[k] ?? ""}"
`).join(""));
    return;
  }
  for (const a of c.args) {
    const i = a.indexOf("=");
    const k = i < 0 ? a : a.slice(0, i);
    if (!/^[A-Za-z_]\w*$/.test(k)) {
      c.err(`bash: export: \`${a}': not a valid identifier
`);
      return 1;
    }
    if (i >= 0) c.sh.set(k, a.slice(i + 1));
    c.sh.exported.add(k);
    c.sh.note("exported", k);
  }
};
cmds.local = (c) => {
  for (const a of c.args) {
    const i = a.indexOf("=");
    if (i > 0) c.sh.set(a.slice(0, i), a.slice(i + 1));
  }
};
cmds.unset = (c) => {
  for (const a of c.args.filter((x) => x !== "-v" && x !== "-f")) {
    delete c.sh.vars[a];
    delete c.sh.funcs[a];
    c.sh.exported.delete(a);
  }
};
cmds.set = (c) => {
  if (!c.args.length) c.out(Object.entries(c.sh.vars).sort().map(([k, v]) => `${k}=${/[\s$"']/.test(v) ? `'${v}'` : v}
`).join(""));
  else if (c.args[0] === "--") c.sh.pos = c.args.slice(1);
  else {
    const F = c.sh.flags ??= {};
    for (let i = 0; i < c.args.length; i++) {
      const a = c.args[i];
      if (!/^[-+]/.test(a)) {
        c.sh.pos = c.args.slice(i);
        break;
      }
      if (/^[-+]o$/.test(a)) {
        i++;
        continue;
      }
      for (const x of a.slice(1)) F[x] = a[0] === "-";
    }
  }
};
cmds.bash = async (c) => {
  const f = { forced: true };
  const a = [...c.args];
  let run = null;
  while (a.length && /^-[a-z]/.test(a[0])) {
    const o = a.shift().slice(1);
    for (const x of o) {
      if (x === "c") run = a.shift() ?? "";
      else if ("xeuvn".includes(x)) f[x] = true;
      else if (!"il".includes(x)) {
        c.err(`bash: -${x}: invalid option
`);
        return 2;
      }
    }
  }
  if (a[0] === "--version") {
    c.out("GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)\n");
    return 0;
  }
  if (run !== null) return c.sh.script(run, a[0] ?? "bash", a.slice(1), c.io, "bash -c", f);
  if (a.length) {
    const p = c.abs(a[0]);
    let n;
    try {
      n = c.vfs.get(p, { who: c.who });
    } catch (e) {
      c.err(`bash: ${a[0]}: ${e.message}
`);
      return 127;
    }
    if (n.t === "d") {
      c.err(`bash: ${a[0]}: Is a directory
`);
      return 126;
    }
    const t = c.vfs.read(p, c.who);
    c.sh.note("read", p);
    if (n.bin) {
      c.err(`${a[0]}: ${a[0]}: cannot execute binary file
`);
      return 126;
    }
    if (f.n) return c.sh.checkSyntax(t, a[0], c.io);
    return c.sh.script(t, a[0], a.slice(1), c.io, p, f);
  }
  if (c.io.in != null && !c.tty) return c.sh.script(c.io.in, "bash", [], c.io, "bash", f);
  if (c.io.in) return c.sh.script(c.io.in, "bash", [], c.io, "bash", f);
  const cwd = c.sh.cwd, ex = Object.fromEntries([...c.sh.exported].map((k) => [k, c.sh.vars[k]])), u = c.sh.user.name;
  c.sh.pushFrame("bash", () => {
    c.sh.login(u);
    c.sh.cwd = cwd;
    Object.assign(c.sh.vars, ex);
    for (const k of Object.keys(ex)) c.sh.exported.add(k);
    c.sh.vars.PWD = cwd;
  });
  return 0;
};
cmds.sh = cmds.dash = cmds.bash;
cmds.env = async (c) => {
  const a = [...c.args];
  const save = { ...c.sh.vars };
  while (/^\w+=/.test(a[0] ?? "")) {
    const s = a.shift();
    c.sh.set(s.split("=")[0], s.slice(s.indexOf("=") + 1));
    c.sh.exported.add(s.split("=")[0]);
  }
  if (a.length) {
    const r = await c.sh.invoke(a, c.io);
    c.sh.vars = save;
    return r;
  }
  c.out([...c.sh.exported].map((k) => `${k}=${c.sh.get(k)}
`).join(""));
  c.sh.vars = save;
};
cmds.printenv = (c) => {
  if (!c.args.length) return cmds.env(c);
  let code = 0;
  for (const k of c.args) if (c.sh.exported.has(k)) c.out(c.sh.get(k) + "\n");
  else code = 1;
  return code;
};
cmds.alias = (c) => {
  const A = c.sh.aliases;
  if (!c.args.length) {
    c.out(Object.entries(A).sort().map(([k, v]) => `alias ${k}='${v}'
`).join(""));
    return;
  }
  let code = 0;
  for (const a of c.args) {
    const i = a.indexOf("=");
    if (i > 0) {
      A[a.slice(0, i)] = a.slice(i + 1);
      c.sh.note("alias-set", a.slice(0, i));
    } else if (A[a] !== void 0) c.out(`alias ${a}='${A[a]}'
`);
    else {
      c.err(`bash: alias: ${a}: not found
`);
      code = 1;
    }
  }
  return code;
};
cmds.unalias = (c) => {
  if (c.args[0] === "-a") {
    c.sh.aliases = {};
    return;
  }
  for (const a of c.args) {
    if (c.sh.aliases[a] === void 0) {
      c.err(`bash: unalias: ${a}: not found
`);
      return 1;
    }
    delete c.sh.aliases[a];
  }
};
cmds.history = (c) => {
  if (c.args[0] === "-c") {
    c.sh.history.length = 0;
    return;
  }
  const n = +c.args[0] || 1e9;
  const h = c.sh.history;
  c.out(h.map((x, i) => `${String(i + 1).padStart(5)}  ${x}
`).slice(-n).join(""));
};
cmds.type = (c) => {
  const [o, r] = opts(c, "at");
  let code = 0;
  for (const a of r) {
    const al = c.sh.aliases[a], h = c.sh.find(a);
    if (al !== void 0) c.out(o.t ? "alias\n" : `${a} is aliased to \`${al}'
`);
    else if (!h || h.kind === "path" && !c.vfs.exists(h.path)) {
      c.err(`bash: type: ${a}: not found
`);
      code = 1;
    } else c.out(o.t ? { builtin: "builtin", func: "function", path: "file" }[h.kind] + "\n" : h.kind === "builtin" ? `${a} is a shell builtin
` : h.kind === "func" ? `${a} is a function
` : `${a} is ${h.path}
`);
  }
  return code;
};
cmds.command = async (c) => {
  const [o, r] = opts(c, "vV", {}, { stopAtFirst: true });
  if (o.v || o.V) {
    const h = c.sh.find(r[0]);
    if (!h) return 1;
    c.out((h.path ?? r[0]) + "\n");
    return 0;
  }
  return c.sh.invoke(r, c.io);
};
cmds.which = (c) => {
  const [, r] = opts(c, "a");
  let code = 0;
  for (const a of r) {
    const p = c.sh.vars.PATH.split(":").map((d) => d + "/" + a).find((x) => {
      const n = c.vfs.tryGet(x);
      return n?.t === "f" && c.vfs.can(n, "x", c.who);
    });
    if (p) c.out(p + "\n");
    else code = 1;
  }
  return code;
};
cmds.whereis = (c) => {
  for (const a of c.args) c.out(`${a}:${["/usr/bin/", "/usr/sbin/", "/usr/local/bin/", "/etc/"].map((d) => d + a).filter((x) => c.vfs.exists(x)).map((x) => " " + x).join("")}${MAN[a] ? ` /usr/share/man/man1/${a}.1.gz` : ""}
`);
};
cmds.exit = (c) => c.exit(+(c.args[0] ?? c.sh.code) || 0);
cmds.logout = cmds.exit;
cmds.return = (c) => c.loop("return", +(c.args[0] ?? c.sh.code));
cmds.break = (c) => c.loop("break");
cmds.continue = (c) => c.loop("continue");
cmds.shift = (c) => {
  c.sh.pos = c.sh.pos.slice(+(c.args[0] ?? 1));
};
cmds.eval = (c) => c.sub(c.args.join(" "));
cmds.source = async (c) => {
  if (!c.args[0]) {
    c.err("bash: source: filename argument required\n");
    return 2;
  }
  const p = c.abs(c.args[0]);
  const t = c.vfs.read(p, c.who);
  c.sh.note("sourced", p);
  return c.sub(t);
};
cmds["."] = cmds.source;
cmds.read = async (c) => {
  const [o, r] = opts(c, "rp:sn:t:");
  let l;
  if (c.io.feed) {
    if (!c.io.feed.s) return 1;
    const i = c.io.feed.s.indexOf("\n");
    l = i < 0 ? c.io.feed.s : c.io.feed.s.slice(0, i);
    c.io.feed.s = i < 0 ? "" : c.io.feed.s.slice(i + 1);
  } else if (c.stdin != null) {
    if (!c.stdin) return 1;
    l = c.stdin.split("\n")[0];
  } else l = await c.term.ask(o.p ?? "", { secret: !!o.s });
  const names = r.length ? r : ["REPLY"];
  const parts = l.trim().split(/\s+/);
  names.forEach((n, i) => c.sh.set(n, i === names.length - 1 ? names.length === 1 ? l.trim() : parts.slice(i).join(" ") : parts[i] ?? ""));
};
function test(a, c) {
  const n = (x) => {
    if (!/^\s*-?\d+\s*$/.test(x)) throw new Usage(`bash: ${c.name}: ${x}: integer expression expected`, 2);
    return +x;
  };
  const or = a.indexOf("-o");
  if (or > 0) return test(a.slice(0, or), c) || test(a.slice(or + 1), c);
  const an = a.indexOf("-a");
  if (an > 0) return test(a.slice(0, an), c) && test(a.slice(an + 1), c);
  if (a[0] === "!") return !test(a.slice(1), c);
  if (!a.length) return false;
  if (a.length === 1) return a[0] !== "";
  if (a.length === 2) {
    const [f, x] = a;
    if (f === "-z") return x === "";
    if (f === "-n") return x !== "";
    const p = c.abs(x), nd = c.vfs.tryGet(p, { who: c.who }), ln = c.vfs.tryGet(p, { follow: false });
    const m = { e: () => !!nd, f: () => nd?.t === "f", d: () => nd?.t === "d", L: () => ln?.t === "l", h: () => ln?.t === "l", r: () => nd && c.vfs.can(nd, "r", c.who), w: () => nd && c.vfs.can(nd, "w", c.who), x: () => nd && c.vfs.can(nd, "x", c.who), s: () => nd && c.vfs.size(nd) > 0, u: () => nd && !!(nd.mode & 2048) }[f[1]];
    if (f.length === 2 && m) return !!m();
    throw new Usage(`bash: ${c.name}: ${f}: unary operator expected`, 2);
  }
  if (a.length === 3) {
    const [x, o, y] = a;
    const m = { "=": () => x === y, "==": () => x === y, "!=": () => x !== y, "-eq": () => n(x) === n(y), "-ne": () => n(x) !== n(y), "-lt": () => n(x) < n(y), "-le": () => n(x) <= n(y), "-gt": () => n(x) > n(y), "-ge": () => n(x) >= n(y), "<": () => x < y, ">": () => x > y, "-nt": () => (c.vfs.tryGet(c.abs(x))?.m ?? 0) > (c.vfs.tryGet(c.abs(y))?.m ?? 0) }[o];
    if (m) return m();
    throw new Usage(`bash: ${c.name}: ${o}: binary operator expected`, 2);
  }
  throw new Usage(`bash: ${c.name}: too many arguments`, 2);
}
cmds.test = (c) => +!test(c.args, c);
cmds["["] = (c) => {
  if (c.args.at(-1) !== "]") {
    c.err("bash: [: missing `]'\n");
    return 2;
  }
  return +!test(c.args.slice(0, -1), c);
};
cmds.help = (c) => {
  if (c.args[0]) return cmds.man(c);
  const b = [...BUILTINS].filter((x) => /^[a-z]/.test(x) && !x.includes("_")).sort();
  c.out(`Shell School bash, a simulated shell. These commands are built in:

${columns(b.map((s) => ({ s: "  " + s, w: s.length + 2 })), c.term?.cols ?? 80)}
Try 'man ls' for a manual page, 'type cd' to see what a command is,
or open the Command Guide app for every command with examples.
`);
};
cmds.sleep = async (c) => {
  if (!c.args.length) throw new Usage("sleep: missing operand\nTry 'sleep --help' for more information.");
  const m = /^(\d*\.?\d+)([smhd]?)$/.exec(c.args[0]);
  if (!m) throw new Usage(`sleep: invalid time interval '${c.args[0]}'
Try 'sleep --help' for more information.`);
  await c.wait(+m[1] * ({ m: 60, h: 3600, d: 86400 }[m[2]] ?? 1) * 1e3);
};
cmds.seq = (c) => {
  const [o, r] = opts({ ...c, args: c.args.map((x) => /^-\d/.test(x) ? "\0" + x : x) }, "s:w", {});
  const v = r.map((x) => Number(x.replace("\0", "")));
  if (!v.length || v.some(Number.isNaN)) throw new Usage(v.length ? `seq: invalid floating point argument: '${r[v.findIndex(Number.isNaN)]}'` : "seq: missing operand");
  const [a, s, b] = v.length === 1 ? [1, 1, v[0]] : v.length === 2 ? [v[0], 1, v[1]] : v;
  const out = [];
  for (let x = a; s > 0 ? x <= b + 1e-9 : x >= b - 1e-9; x += s) {
    out.push(String(+x.toFixed(10)));
    if (out.length > 1e5 || !s) break;
  }
  const w = o.w ? Math.max(...out.map((x) => x.length)) : 0;
  if (out.length) c.out(out.map((x) => x.padStart(w, "0")).join(o.s ?? "\n") + "\n");
};
cmds.yes = async (c) => {
  const s = (c.args.join(" ") || "y") + "\n";
  if (!c.tty) {
    c.out(s.repeat(2e3));
    return;
  }
  for (; ; ) {
    c.out(s.repeat(4));
    await c.wait(30);
  }
};
function manPage(name) {
  const m = MAN[name];
  if (!m) return null;
  const wrap = (t, ind, w = 74) => {
    const out = [];
    let l = "";
    for (const x of t.split(" ")) {
      if ((l + " " + x).length > w - ind) {
        out.push(l);
        l = x;
      } else l = l ? l + " " + x : x;
    }
    out.push(l);
    return out.map((q) => " ".repeat(ind) + q).join("\n");
  };
  const T = name.toUpperCase() + `(${m.sec ?? 1})`;
  const H = (s2) => `${C.b}${s2}${C.r}
`;
  let s = `${T}${"User Commands".padStart(Math.floor((78 + 13) / 2) - T.length)}${T.padStart(78 - Math.floor((78 + 13) / 2))}

${H("NAME")}       ${name} - ${m.sum}

${H("SYNOPSIS")}${m.syn.split("\n").map((x) => "       " + x).join("\n")}

${H("DESCRIPTION")}${wrap(m.desc ?? m.sum[0].toUpperCase() + m.sum.slice(1) + ".", 7)}
`;
  if (m.opts?.length) s += `
${H("OPTIONS")}` + m.opts.map(([f, d]) => `       ${C.b}${f}${C.r}
${wrap(d, 14)}
`).join("\n");
  if (m.ex?.length) s += `
${H("EXAMPLES")}` + m.ex.map(([x, d]) => `       ${C.grn}${x}${C.r}
${wrap(d, 14)}
`).join("\n");
  if (m.see) s += `
${H("SEE ALSO")}       ${m.see}
`;
  return s + `
Shell School${T.padStart(66)}
`;
}
cmds.man = async (c) => {
  const [o, r] = opts(c, "kf");
  if (o.f && r.length) return cmds.whatis({ ...c, args: r });
  if (!r.length) {
    c.out("What manual page do you want?\nFor example, try 'man man'.\n");
    return 1;
  }
  if (o.k) {
    const q = r[0].toLowerCase();
    const hit = Object.entries(MAN).filter(([k, m]) => k.includes(q) || m.sum.toLowerCase().includes(q));
    if (!hit.length) {
      c.out(`${r[0]}: nothing appropriate.
`);
      return 16;
    }
    c.out(hit.map(([k, m]) => `${k} (${m.sec ?? 1})`.padEnd(21) + `- ${m.sum}
`).join(""));
    return 0;
  }
  const name = /^\d$/.test(r[0]) ? r[1] : r[0];
  const p = manPage(name);
  if (!p) {
    c.err(`No manual entry for ${name}
`);
    return 16;
  }
  c.sh.note("man", name);
  if (c.tty) await c.term.pager(p, { title: `Manual page ${name}(${MAN[name].sec ?? 1})`, man: true });
  else c.out(p.replace(/\x1b\[[\d;]*m/g, ""));
};
cmds.apropos = (c) => cmds.man({ ...c, args: ["-k", ...c.args] });
cmds.whatis = (c) => {
  let code = 0;
  for (const a of c.args) if (MAN[a]) c.out(`${a} (${MAN[a].sec ?? 1})`.padEnd(21) + `- ${MAN[a].sum}
`);
  else {
    c.err(`${a}: nothing appropriate.
`);
    code = 16;
  }
  return code;
};
function withHelp() {
  for (const k of Object.keys(cmds)) {
    const fn = cmds[k];
    if (["echo", "printf", "[", "test", "cowsay"].includes(k)) continue;
    cmds[k] = (c) => {
      if (c.args.includes("--help") && MAN[k] && c.args.indexOf("--help") === c.args.length - 1 && (k !== "sudo" && k !== "xargs" || c.args.length === 1)) {
        const m = MAN[k];
        c.out(`Usage: ${m.syn.replace(/\n/g, "\n  or:  ")}
${m.sum[0].toUpperCase() + m.sum.slice(1)}.

` + (m.opts ?? []).map(([f, d]) => (f.length > 21 ? `  ${f}
${" ".repeat(26)}` : `  ${f}`.padEnd(26)) + d + "\n").join(""));
        c.sh.note("help", k);
        return 0;
      }
      if (c.args[0] === "--version") {
        c.out(`${k} (Shell School simulation) 1.0
`);
        return 0;
      }
      return fn(c);
    };
  }
}

export {
  CATS,
  readMan,
  MAN,
  FSErr,
  toBytes,
  normalize,
  dirname,
  basename,
  VFS,
  modeStr,
  octal,
  Incomplete,
  SyntaxErr,
  Interrupt,
  parse,
  globStr,
  posix,
  Shell,
  Usage,
  opts,
  BUILTINS,
  complete,
  PERF,
  C,
  cmds,
  lines,
  human,
  strftime,
  lsTime,
  nameColor,
  columns,
  fileType,
  applyMode,
  printf,
  test,
  manPage,
  withHelp
};
