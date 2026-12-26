import {
  md5
} from "./chunk.4JNDEQTB.js";
import {
  ALIASES,
  CMDLETS,
  DATE,
  Flow,
  Fmt,
  HTable,
  Interp,
  NATIVE,
  PObj,
  PSErr,
  SB,
  STR,
  Stop,
  TPROP,
  TS,
  TYPES,
  VIEWS,
  arr,
  cmp,
  colOf,
  custom,
  def,
  dfmt,
  err,
  isWild,
  lazy,
  listFmt,
  member,
  one,
  secure,
  str,
  table,
  toDate,
  toNum,
  truthy,
  typeName,
  wild
} from "./chunk.4FRU3LJN.js";
import {
  PSIncomplete,
  PSSyntax,
  Parser
} from "./chunk.AAADCFML.js";
import {
  FSErr,
  VFS,
  basename,
  dirname,
  normalize,
  strftime,
  toBytes
} from "./chunk.2IBW3SJL.js";

// src/kits/win/winfs.js
Object.assign(FSErr.text, {});
var toWin = (p) => {
  const m = /^\/([A-Za-z])(\/.*)?$/.exec(p);
  return m ? `${m[1].toUpperCase()}:${(m[2] ?? "/").replace(/\//g, "\\")}` : p.replace(/\//g, "\\");
};
var R = { F: "rwxdpo", M: "rwxd", RX: "rx", R: "r", W: "w", D: "d", X: "x", AD: "a", WD: "w", GA: "rwxdpo" };
var bits = (r) => r.split(",").map((x) => R[x] ?? "").join("");
var FULL = { admins: "BUILTIN\\Administrators", administrators: "BUILTIN\\Administrators", users: "BUILTIN\\Users", system: "NT AUTHORITY\\SYSTEM", everyone: "Everyone", au: "NT AUTHORITY\\Authenticated Users", "authenticated users": "NT AUTHORITY\\Authenticated Users", guests: "BUILTIN\\Guests", ti: "NT SERVICE\\TrustedInstaller", trustedinstaller: "NT SERVICE\\TrustedInstaller", "creator owner": "CREATOR OWNER", "network service": "NT AUTHORITY\\NETWORK SERVICE", "local service": "NT AUTHORITY\\LOCAL SERVICE", "backup operators": "BUILTIN\\Backup Operators", "remote desktop users": "BUILTIN\\Remote Desktop Users", interactive: "NT AUTHORITY\\INTERACTIVE" };
var ace = (s, host = "WS-12") => {
  const m = /^(-?)(.+?):((?:\([^)]*\))*)([A-Z,]+)$/.exec(s);
  const w = FULL[m[2].toLowerCase()] ?? (m[2].includes("\\") ? m[2] : `${host}\\${m[2]}`);
  return { w, a: !m[1], r: m[4], inh: (m[3] || "(OI)(CI)").replace(/[()]/g, "").replace("NONE", "").replace("IO", ""), io: /\(IO\)/.test(m[3]) };
};
var WinFS = class extends VFS {
  constructor(o) {
    super(o);
    this.host = o.host;
    this.root.acl2 = { o: FULL.system, L: [] };
  }
  kid(n, name) {
    const e = n.c.get(name);
    if (e) return [name, e];
    const l = name.toLowerCase();
    for (const [k, v] of n.c) if (k.toLowerCase() === l) return [k, v];
    return null;
  }
  walk(path, { who = null } = {}) {
    const parts2 = path.split("/").filter(Boolean);
    let cur = this.root, at = "";
    for (const p of parts2) {
      if (cur.t !== "d") throw new FSErr("ENOTDIR", path);
      const k = this.kid(cur, p);
      if (!k) throw new FSErr("ENOENT", path);
      cur = k[1];
      at += "/" + k[0];
      if (cur.t === "l") {
        const w = this.walk(cur.target, { who });
        cur = w.node;
      }
    }
    return { node: cur, path: at || "/" };
  }
  // ---- permissions ----
  inherit(dir, isDir) {
    return { o: null, L: (dir.acl2?.L ?? []).filter((x) => isDir ? /CI/.test(x.inh) || /OI/.test(x.inh) : /OI/.test(x.inh)).map((x) => ({ ...x, i: true, io: isDir ? !/CI/.test(x.inh) : false, inh: isDir ? x.inh : "" })) };
  }
  can(n, need, who) {
    if (!who || who.system) return true;
    if (need === "x" && n.t === "d") return true;
    const A = n.acl2;
    if (!A) return true;
    if (who.priv && "po".includes(need) && need === "o") return true;
    if (need === "p" && who.is(A.o)) return true;
    for (const e of A.L) if (!e.a && !e.io && who.is(e.w) && bits(e.r).includes(need)) return false;
    return A.L.some((e) => e.a && !e.io && who.is(e.w) && (bits(e.r).includes(need) || need === "a" && bits(e.r).includes("w")));
  }
  fresh(n, dir, who) {
    if (!n.acl2) {
      n.acl2 = this.inherit(dir, n.t === "d");
      n.acl2.o = who ? who.admin ? FULL.admins : who.full : FULL.system;
    }
    if (n.t === "d") for (const x of n.c.values()) this.fresh(x, n, who);
    return n;
  }
  push(n) {
    if (n.t !== "d") return;
    for (const x of n.c.values()) {
      if (x.acl2?.off) {
        this.push(x);
        continue;
      }
      const own = (x.acl2?.L ?? []).filter((e) => !e.i);
      x.acl2 = { ...x.acl2 ?? { o: n.acl2.o }, L: [...own, ...this.inherit(n, x.t === "d").L] };
      this.push(x);
    }
  }
  parentOf(path, who, need = "w") {
    const { node, path: p } = this.walk(dirname(path), { who });
    if (node.t !== "d") throw new FSErr("ENOTDIR", path);
    if (!this.can(node, need, who)) throw new FSErr("EACCES", path);
    const k = this.kid(node, basename(path));
    return { dir: node, dirPath: p, name: k ? k[0] : basename(path) };
  }
  write(path, data, who, o = {}) {
    const old = this.tryGet(path);
    if (old) {
      if (old.attr?.includes("R")) throw new FSErr("EACCES", path);
      return super.write(path, data, who, o);
    }
    const { dir, name } = this.parentOf(path, who);
    const n = this.node("f", { data, bin: o.bin || /\x00/.test(data), u: who?.name ?? "SYSTEM", m: o.m });
    n.attr = "A";
    n.cr = this.now();
    dir.c.set(name, n);
    dir.m = this.now();
    this.fresh(n, dir, who);
    this.changed("write", path);
    return n;
  }
  mkdir(path, who, { parents = false } = {}) {
    if (path === "/" || this.tryGet(path)) {
      if (parents && this.tryGet(path)?.t === "d") return [];
      throw new FSErr("EEXIST", path);
    }
    const made = [];
    if (parents && !this.exists(dirname(path))) made.push(...this.mkdir(dirname(path), who, { parents }));
    const { dir, name } = this.parentOf(path, who, "a");
    const n = this.node("d", { u: who?.name ?? "SYSTEM" });
    n.cr = this.now();
    dir.c.set(name, n);
    dir.m = this.now();
    this.fresh(n, dir, who);
    this.changed("mkdir", path);
    return [...made, path];
  }
  remove(path, who, { recursive = false, force = false } = {}) {
    const n = this.get(path, { who });
    if (n.t === "d" && n.c.size && !recursive) throw new FSErr("ENOTEMPTY", path);
    if (!force && n.attr?.includes("R")) throw new FSErr("EACCES", path);
    const { node: dir, path: dp } = this.walk(dirname(path));
    if (!this.can(n, "d", who) && !(who && dir.acl2 && dir.acl2.L.some((e) => e.a && !e.io && who.is(e.w) && e.r.includes("F")))) throw new FSErr("EACCES", path);
    if (n.lock) throw new FSErr("EBUSY", path);
    dir.c.delete(this.kid(dir, basename(path))[0]);
    dir.m = this.now();
    this.changed("remove", normalize(basename(path), dp));
  }
  clone(n) {
    const c = n.t === "d" ? this.node("d", { u: n.u, m: n.m }) : this.node("f", { u: n.u, data: n.dyn ? n.dyn() : n.data, bin: n.bin, m: n.m });
    c.attr = n.attr;
    c.cr = this.now();
    if (n.ads) c.ads = { ...n.ads };
    if (n.pub) c.pub = n.pub;
    if (n.t === "d") for (const [k, v] of n.c) c.c.set(k, this.clone(v));
    return c;
  }
  readable(n, who) {
    return !who || n.t === "d" || this.can(n, "r", who);
  }
  copy(from, to, who) {
    const src = this.get(from, { who });
    if (!this.can(src, "r", who)) throw new FSErr("EACCES", from);
    const { dir, name } = this.parentOf(to, who);
    const ex = this.kid(dir, name)?.[1];
    if (ex && !this.can(ex, "w", who)) throw new FSErr("EACCES", to);
    const c = this.clone(src);
    dir.c.set(name, c);
    dir.m = this.now();
    this.fresh(c, dir, who);
    this.changed("write", to);
    return c;
  }
  move(from, to, who) {
    const n = this.get(from, { who });
    const a = this.walk(dirname(from)).node;
    if (!this.can(n, "d", who) && !this.can(a, "d", who)) throw new FSErr("EACCES", from);
    const b = this.parentOf(to, who);
    a.c.delete(this.kid(a, basename(from))[0]);
    b.dir.c.set(b.name === basename(to) || this.kid(b.dir, b.name) ? basename(to) : b.name, n);
    b.dir.m = this.now();
    this.changed("move", to);
  }
  put(path, o = {}) {
    this.quiet = true;
    const parts2 = path.split("/").filter(Boolean);
    let cur = this.root;
    for (const p of parts2.slice(0, -1)) {
      let k = this.kid(cur, p)?.[1];
      if (!k) {
        k = this.node("d", { u: "SYSTEM", m: o.mtime });
        cur.c.set(p, k);
        this.fresh(k, cur);
      }
      cur = k;
    }
    const name = parts2.at(-1);
    let n = this.kid(cur, name)?.[1];
    if (!(o.type === "d" && n?.t === "d")) {
      n = this.node(o.type ?? "f", { data: o.data ?? "", bin: o.bin, m: o.mtime, u: o.owner ?? "SYSTEM", target: o.target });
      cur.c.set(this.kid(cur, name)?.[0] ?? name, n);
      n.attr = o.type === "d" ? "" : "A";
    } else if (o.mtime) n.m = o.mtime;
    if (o.dyn) n.dyn = o.dyn;
    n.cr = o.ctime ?? n.m;
    if (o.attr !== void 0) n.attr = o.attr;
    if (o.ads) n.ads = o.ads;
    if (o.pub) n.pub = o.pub;
    if (o.size) n.fake = o.size;
    if (!n.acl2) this.fresh(n, cur);
    if (o.acl) {
      const L = o.acl.map((x) => typeof x === "string" ? ace(x, this.host) : x);
      n.acl2 = { o: n.acl2.o, off: !o.keep, L: o.keep ? [...L, ...n.acl2.L.filter((e) => e.i)] : L };
      if (n.t !== "d") {
        for (const e of n.acl2.L) if (!e.i) e.inh = "";
      }
      this.push(n);
    }
    if (o.owner) {
      n.u = o.owner;
      n.acl2.o = FULL[o.owner.toLowerCase()] ?? `${this.host}\\${o.owner}`;
    }
    this.quiet = false;
    return n;
  }
};
var RegErr = class extends Error {
  constructor(code, p) {
    super({ NOKEY: "The system was unable to find the specified registry key or value.", DENIED: "Access is denied." }[code] ?? code);
    this.code = code;
    this.path = p;
  }
};
var key = (name, m) => ({ name, sub: /* @__PURE__ */ new Map(), vals: /* @__PURE__ */ new Map(), m });
var HIVES = { HKLM: "HKEY_LOCAL_MACHINE", HKCU: "HKEY_CURRENT_USER", HKU: "HKEY_USERS", HKCR: "HKEY_CLASSES_ROOT", HKCC: "HKEY_CURRENT_CONFIG" };
var Registry = class {
  constructor({ now, sid }) {
    this.now = now;
    this.sid = sid;
    this.root = new Map(Object.entries(HIVES).map(([k, n]) => [k, key(n, now())]));
    this.fns = /* @__PURE__ */ new Set();
  }
  on(f) {
    this.fns.add(f);
  }
  changed(t, p, v) {
    if (!this.quiet) for (const f of this.fns) f(t, p, v);
  }
  norm(p) {
    p = String(p).replace(/\//g, "\\").replace(/\\+/g, "\\").replace(/\\$/, "");
    p = p.replace(/^(Microsoft\.PowerShell\.Core\\)?Registry::/i, "");
    let [h, ...r] = p.split("\\");
    h = h.replace(/:$/, "").toUpperCase();
    for (const [k, v] of Object.entries(HIVES)) if (h === v) h = k;
    if (h === "HKCR") {
      h = "HKLM";
      r = ["SOFTWARE", "Classes", ...r];
    }
    if (h === "HKU" && r[0]?.toUpperCase() === this.sid.toUpperCase()) {
      h = "HKCU";
      r = r.slice(1);
    }
    return { h, r: r.filter(Boolean) };
  }
  get(p) {
    const { h, r } = this.norm(p);
    let k = this.root.get(h);
    for (const x of r) {
      k = k?.sub.get(x.toLowerCase());
      if (!k) return null;
    }
    return k ?? null;
  }
  real(p) {
    const { h, r } = this.norm(p);
    let k = this.root.get(h), o = [h];
    for (const x of r) {
      k = k?.sub.get(x.toLowerCase());
      if (!k) return null;
      o.push(k.name);
    }
    return o.join("\\");
  }
  may(p, who, w) {
    if (!who || who.system) return true;
    const { h, r } = this.norm(p);
    const t = r.map((x) => x.toUpperCase()).join("\\");
    if (h === "HKLM" && /^(SAM\\SAM|SECURITY)/.test(t)) return false;
    if (!w) return true;
    if (h === "HKCU") return !/^SOFTWARE\\POLICIES/.test(t) || who.admin;
    let k = this.root.get(h);
    for (const x of r) {
      k = k?.sub.get(x.toLowerCase());
      if (k?.open) return true;
    }
    return who.admin;
  }
  make(p, who) {
    if (!this.may(p, who, true)) throw new RegErr("DENIED", p);
    const { h, r } = this.norm(p);
    let k = this.root.get(h);
    if (!k) throw new RegErr("NOKEY", p);
    let made = false;
    for (const x of r) {
      let n = k.sub.get(x.toLowerCase());
      if (!n) {
        n = key(x, this.now());
        k.sub.set(x.toLowerCase(), n);
        made = true;
      }
      k = n;
    }
    if (made) this.changed("key", this.real(p));
    return k;
  }
  set(p, name, d, t, who) {
    if (!this.may(p, who, true)) throw new RegErr("DENIED", p);
    const k = who === void 0 ? this.make(p) : this.get(p);
    if (!k) throw new RegErr("NOKEY", p);
    const l = String(name).toLowerCase();
    const old = k.vals.get(l);
    k.vals.set(l, { n: old?.n ?? name, t: t ?? old?.t ?? (typeof d === "number" ? "DWord" : "String"), d });
    k.m = this.now();
    this.changed("value", this.real(p), name);
  }
  val(p, name) {
    return this.get(p)?.vals.get(String(name).toLowerCase())?.d;
  }
  delVal(p, name, who) {
    if (!this.may(p, who, true)) throw new RegErr("DENIED", p);
    const k = this.get(p);
    if (!k?.vals.delete(String(name).toLowerCase())) return false;
    this.changed("delval", this.real(p), name);
    return true;
  }
  del(p, who) {
    if (!this.may(p, who, true)) throw new RegErr("DENIED", p);
    const { h, r } = this.norm(p);
    const n = r.pop();
    const k = this.get([h, ...r].join("\\"));
    const ok = k?.sub.delete(String(n).toLowerCase());
    if (ok) this.changed("delkey", p);
    return ok;
  }
  *walk(p) {
    const k = this.get(p);
    if (!k) return;
    yield [this.real(p), k];
    for (const s of k.sub.values()) yield* this.walk(p.replace(/\\$/, "") + "\\" + s.name);
  }
};

// src/kits/win/shell.js
var RED = "\x1B[31m";
var OFF = "\x1B[0m";
var CC = { black: 30, darkblue: 34, darkgreen: 32, darkcyan: 36, darkred: 31, darkmagenta: 35, darkyellow: 33, gray: 37, darkgray: 90, blue: 34, green: 32, cyan: 36, red: 31, magenta: 35, yellow: 33, white: 37 };
var PSShell = class extends Interp {
  constructor({ m, admin = false, note, cmdMode = false }) {
    super();
    this.m = m;
    toDate.now = () => m.now();
    this.vfs = m.vfs;
    this.note = note ?? (() => {
    });
    this.admin = admin;
    this.who = m.token(m.user, admin);
    this.user = { name: m.user };
    this.host = m.host;
    this.cwd = admin ? "/C/Windows/System32" : m.startAt ?? m.home;
    this.loc = { prov: "fs", p: this.cwd };
    this.history = m.history ??= [];
    this.code = 0;
    this.mode = cmdMode ? ["cmd"] : ["ps"];
    this.stack = [];
    this.env = { ...m.env, USERNAME: m.user, USERPROFILE: toWin(m.home), HOMEPATH: toWin(m.home).slice(2), APPDATA: toWin(m.home) + "\\AppData\\Roaming", LOCALAPPDATA: toWin(m.home) + "\\AppData\\Local", TEMP: toWin(m.home) + "\\AppData\\Local\\Temp", TMP: toWin(m.home) + "\\AppData\\Local\\Temp" };
    this.job = { interrupt: () => {
      this.stopped = true;
      this.wake?.();
    }, stop: () => false };
    this.aliasesUser = {};
    this.pid = 6200 + Math.floor(Math.random() * 90) * 4;
    this.last_ = null;
    this.policy = null;
  }
  get cols() {
    return this.term?.cols ?? 110;
  }
  get width() {
    return Math.max(60, Math.min(160, this.cols));
  }
  prompt() {
    return this.mode.at(-1) === "cmd" ? { ps: "", dir: toWin(this.loc.prov === "fs" ? this.loc.p : this.cwd), sym: ">" } : { ps: "PS ", dir: this.locStr(), sym: ">" };
  }
  locStr(l = this.loc) {
    return l.prov === "fs" ? toWin(l.p) : l.prov === "reg" ? l.p.replace(/^(\w+)/, "$1:") + (l.p.includes("\\") ? "" : "\\") : { env: "Env:\\", var: "Variable:\\", fn: "Function:\\", alias: "Alias:\\", cert: "Cert:\\" }[l.prov];
  }
  auto(k) {
    switch (k) {
      case "true":
        return true;
      case "false":
        return false;
      case "null":
        return null;
      case "?":
        return this.last;
      case "pwd":
        return new PObj("System.Management.Automation.PathInfo", { Path: this.locStr() }, { str: this.locStr() });
      case "home":
        return toWin(this.m.home);
      case "pid":
        return this.pid;
      case "lastexitcode":
        return this.exitcode;
      case "error":
        return this.errs;
      case "psitem":
        return this.getVar("_");
      case "profile":
        return toWin(this.m.home) + "\\Documents\\WindowsPowerShell\\Microsoft.PowerShell_profile.ps1";
      case "pshome":
        return "C:\\Windows\\System32\\WindowsPowerShell\\v1.0";
      case "psversiontable":
        return new HTable([["PSVersion", "5.1.26100.2161"], ["PSEdition", "Desktop"], ["BuildVersion", "10.0.26100.2161"], ["CLRVersion", "4.0.30319.42000"], ["WSManStackVersion", "3.0"]]);
      case "host":
        return custom({ Name: "ConsoleHost", Version: "5.1.26100.2161" });
      case "psscriptroot":
        return this.scriptDir ?? "";
      case "pscommandpath":
        return this.scriptPath ?? "";
      case "psculture":
        return "en-US";
    }
    return void 0;
  }
  getEnv(n) {
    const e = Object.keys(this.env).find((k) => k.toLowerCase() === n.toLowerCase());
    return e ? this.env[e] : null;
  }
  setEnv(n, v) {
    const e = Object.keys(this.env).find((k) => k.toLowerCase() === n.toLowerCase()) ?? n;
    if (v == null || v === "") delete this.env[e];
    else this.env[e] = str(v);
    this.note("env", e, str(v));
  }
  write(t) {
    this.term?.write(t);
  }
  writeErr(t) {
    this.term?.write(RED + t.replace(/\n$/, "") + OFF + "\n");
  }
  writeC(t, c) {
    this.term?.write(`\x1B[${{ y: 33, r: 31 }[c] ?? CC[String(c).toLowerCase()] ?? 37}m${t}${OFF}`);
  }
  color(fg, bg) {
    const a = CC[String(fg ?? "").toLowerCase()], b = CC[String(bg ?? "").toLowerCase()];
    return (a ? `\x1B[${a}m` : "") + (b ? `\x1B[${b + 10}m` : "");
  }
  // paths
  path(s) {
    s = str(s).replace(/^Microsoft\.PowerShell\.Core\\FileSystem::/i, "");
    let m = /^(HKLM|HKCU|HKCR|HKU|HKCC):?(?:\\|\/|$)(.*)$/i.exec(s);
    if (m && s[m[1].length] === ":") return { prov: "reg", p: (m[1].toUpperCase() + "\\" + regNorm(m[2])).replace(/\\$/, "") };
    m = /^(?:Microsoft\.PowerShell\.Core\\)?Registry::(.*)$/i.exec(s);
    if (m) {
      const n2 = this.m.reg.norm(m[1]);
      return { prov: "reg", p: [n2.h, ...n2.r].join("\\") };
    }
    m = /^(env|variable|function|alias|cert):\\?(.*)$/i.exec(s);
    if (m) return { prov: { env: "env", variable: "var", function: "fn", alias: "alias", cert: "cert" }[m[1].toLowerCase()], p: m[2] };
    if (/^\\\\[^\\]+/.test(s)) return { prov: "fs", p: this.m.unc(s) ?? "/\\" + s, unc: s };
    if (/^~([\\/]|$)/.test(s)) s = toWin(this.m.home) + s.slice(1);
    if (/^[A-Za-z]:/.test(s)) {
      const d = s[0].toUpperCase();
      return { prov: "fs", p: normalize(s.slice(2).replace(/\\/g, "/") || "/", "/" + d).replace(/^\/([A-Za-z])(?=\/|$)|^/, (x, y) => y && y.toUpperCase() === d && s[2] !== "\\" && s[2] !== "/" ? x : "/" + d + (x === "/" ? "" : x)).replace(/\/$/, "") || "/" + d, drive: d };
    }
    if (this.loc.prov === "reg") {
      const parts2 = [.../^[\\/]/.test(s) ? [this.loc.p.split("\\")[0]] : this.loc.p.split("\\"), ...s.split(/[\\/]+/)];
      const o = [];
      for (const x of parts2) {
        if (!x || x === ".") continue;
        if (x === "..") {
          if (o.length > 1) o.pop();
        } else o.push(x);
      }
      return { prov: "reg", p: o.join("\\") };
    }
    if (this.loc.prov !== "fs") return { prov: this.loc.prov, p: s.replace(/^\\/, "") };
    const base = this.loc.p, drive = "/" + base.split("/")[1];
    const n = /^[\\/]/.test(s) ? normalize(drive + "/" + s.replace(/\\/g, "/")) : normalize(s.replace(/\\/g, "/"), base);
    return { prov: "fs", p: n.length < 2 || !n.startsWith(drive) ? drive : n };
  }
  fs(s) {
    const x = this.path(s);
    if (x.prov !== "fs") throw err(`The path '${str(s)}' is not a file path.`, "PathNotFound", "InvalidArgument", s);
    return x.p;
  }
  abs(s) {
    return this.fs(s);
  }
  toFile(f, text, add) {
    if (/^nul$/i.test(f)) return;
    const p = this.fs(f);
    try {
      this.vfs.write(p, text.replace(/\x1b\[[\d;]*m/g, ""), this.who, { append: add });
      this.note("wrote", p);
    } catch (e) {
      throw this.fsErr(e, p, "Out-File");
    }
  }
  fsErr(e, p, cmd) {
    if (e instanceof PSErr) return e;
    const w = toWin(p ?? e.path ?? "");
    const x = e instanceof RegErr ? err(e.code === "DENIED" ? "Requested registry access is not allowed." : `Cannot find path '${regShow(p ?? e.path)}' because it does not exist.`, e.code === "DENIED" ? "System.Security.SecurityException" : "PathNotFound", e.code === "DENIED" ? "PermissionDenied" : "ObjectNotFound", regShow(p ?? e.path), e.code === "DENIED" ? "SecurityException" : "ItemNotFoundException") : !(e instanceof FSErr) ? null : e.code === "EACCES" || e.code === "EPERM" ? err(`Access to the path '${w}' is denied.`, "ItemUnauthorizedAccessError", "PermissionDenied", w, "UnauthorizedAccessException") : e.code === "ENOENT" || e.code === "ENOTDIR" ? err(`Cannot find path '${w}' because it does not exist.`, "PathNotFound", "ObjectNotFound", w, "ItemNotFoundException") : e.code === "EEXIST" ? err(`An item with the specified name ${w} already exists.`, "DirectoryExist", "ResourceExists", w, "IOException") : e.code === "EBUSY" ? err(`The process cannot access the file '${w}' because it is being used by another process.`, "RemoveFileSystemItemIOError", "WriteError", w, "IOException") : err(e.message, e.code, "NotSpecified", w, "IOException");
    if (!x) throw e;
    if (cmd) x.cmd = cmd;
    return x;
  }
  // running a line
  parse(l) {
    if (this.mode.at(-1) === "cmd") return;
    new Parser(l).script();
  }
  isMore(e) {
    return e instanceof PSIncomplete;
  }
  isSyntax(e) {
    return e instanceof PSSyntax;
  }
  syntaxText(l, e) {
    const a = l.slice(0, e.at ?? 0).split("\n");
    return `At line:${a.length} char:${(a.at(-1)?.length ?? 0) + 1}
+ ${l.split("\n")[a.length - 1] ?? ""}
+ ${" ".repeat(a.at(-1)?.length ?? 0)}~
${e.message}
    + CategoryInfo          : ParserError: (:) [], ParentContainsErrorRecordException
    + FullyQualifiedErrorId : UnexpectedToken
 `;
  }
  async run(line) {
    this.stopped = false;
    this.line = line;
    this.scopes.length = 1;
    this.trying = 0;
    this.depth = 0;
    if (this.mode.at(-1) === "cmd") {
      try {
        const r = await runCmd(this, line);
        this.exitcode = r ?? 0;
        return r ?? 0;
      } catch (e) {
        if (e instanceof Stop) return 130;
        throw e;
      }
    }
    const n0 = this.errs.length ? this.errs[0] : null;
    let bad = false;
    try {
      await this.script(new Parser(line).script());
    } catch (e) {
      if (e instanceof Stop) return 130;
      if (e instanceof Flow) {
        if (e.k === "exit") {
          this.leave();
          return 0;
        }
        return 0;
      }
      if (e instanceof PSErr) {
        this.flush();
        this.errs.unshift(e);
        this.writeErr(this.errText(e));
        this.last = false;
        bad = true;
      } else {
        const x = this.wrap(e);
        if (!x) throw e;
        this.flush();
        this.errs.unshift(x);
        this.writeErr(this.errText(x));
        bad = true;
      }
    } finally {
      this.buf = [];
    }
    if (this.errs[0] && this.errs[0] !== n0) this.note("pserror", this.errs[0].id.split(",")[0]);
    return bad || !this.last ? 1 : 0;
  }
  wrap(e) {
    if (e instanceof FSErr || e instanceof RegErr) return this.fsErr(e, e.path);
    return null;
  }
  flush() {
    const B = this.buf ?? [];
    this.buf = [];
    if (B.length) this.write(this.format(B, this.width));
  }
  async script(b) {
    this.buf = [];
    const E = (v) => {
      for (const x of Array.isArray(v) ? v : [v]) {
        if (x === null || x === void 0) continue;
        if (typeof x !== "object") {
          this.flush();
          this.write(str(x) + "\n");
        } else this.buf.push(x);
      }
    };
    if (b.param) {
      await this.func({ name: "", b }, [], [], E);
    } else for (const s of b.body) {
      try {
        await this.stmt(s, E);
      } catch (e) {
        const x = e instanceof PSErr ? e : this.wrap(e);
        if (!x || x.thrown) throw x ?? e;
        x.node ??= s;
        this.last = false;
        this.flush();
        this.problem(x);
        if (x.term) break;
      }
    }
    this.flush();
  }
  leave() {
    if (this.mode.length > 1) {
      this.mode.pop();
      this.note("left", "cmd");
    } else this.write("This is your last shell in this window, so the lab keeps it open.\n");
  }
  popFrame() {
    if (this.mode.length > 1) {
      this.mode.pop();
      return { kind: "cmd" };
    }
    return null;
  }
  reap() {
    return "";
  }
  // programs and scripts
  async external(full, name, st, input, emit) {
    const A = [];
    for (const a of st.A) {
      if (a.p !== void 0) {
        const v2 = a.v ? str(await this.ev(a.v)) : "";
        A.push(a.raw + v2);
        continue;
      }
      if (a.v.k === "arr" && a.v.L.every((x) => x.bare || x.k === "num" || x.k === "str")) {
        A.push((await this.ev(a.v)).map(str).join(","));
        continue;
      }
      if (a.v.k === "num" && a.v.raw) {
        A.push(a.v.raw);
        continue;
      }
      const v = await this.ev(a.v);
      if (Array.isArray(v)) A.push(...v.map(str));
      else if (v !== null) A.push(str(v));
    }
    const k = full.toLowerCase().replace(/^.*[\\/]/, "").replace(/\.(exe|com|msc)$/, "");
    const isPath = /[\\/]/.test(full);
    if (isPath || /\.(ps1|bat|cmd)$/i.test(full)) {
      let p = this.fs(full);
      let n = this.vfs.tryGet(p);
      for (const x of [".ps1", ".exe", ".bat", ".cmd"]) if (!n) {
        n = this.vfs.tryGet(p + x);
        if (n) p += x;
      }
      if (!isPath && n) {
        this.writeErr(this.errText(Object.assign(this.nf(full), { node: st })));
        this.write(`

Suggestion [3,General]: The command ${full} was not found, but does exist in the current location. Windows PowerShell does not load commands from the current location by default. If you trust this command, instead type: ".\\${full}". See "get-help about_Command_Precedence" for more details.
`);
        this.errs.unshift(this.nf(full));
        this.last = false;
        return;
      }
      if (!n) throw this.nf(full);
      if (n.t === "d") throw this.nf(full);
      if (/\.ps1$/i.test(p)) return this.runScript(p, n, A.length ? await this.argv(st.A) : [], input, emit, st.call === ".");
      if (/\.(bat|cmd)$/i.test(p)) {
        this.vfs.read(p, this.who);
        this.exitcode = await runCmd(this, `"${toWin(p)}" ${A.map((x) => /\s/.test(x) ? `"${x}"` : x).join(" ")}`, { emit }) ?? 0;
        this.last = this.exitcode === 0;
        return;
      }
      if (!NATIVE[k] || !/\/system32\//i.test(p)) return this.runExe(p, n, A, emit, st);
    }
    const f = NATIVE[k];
    if (!f) throw this.nf(name);
    this.audit(k, A);
    const r = await this.native(k, A, input ? textLines(this, input) : null, (t) => {
      for (const l of lines(t)) emit(l);
    }, st);
    this.exitcode = r ?? 0;
    this.last = !r;
    this.note("ran", k, A, r ?? 0);
  }
  audit(k, A) {
    this.m.sys.log("Security", 4688, null, { SubjectUserName: this.who.name, NewProcessName: `C:\\Windows\\System32\\${k}.exe`, ParentProcessName: "powershell.exe", CommandLine: this.m.reg.val("HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\Audit", "ProcessCreationIncludeCmdLine_Enabled") === 1 ? [k + ".exe", ...A].join(" ") : "" }, { quiet: true });
  }
  async native(k, args, stdin, out, st) {
    this.flush?.();
    const errOut = (t) => {
      if (st?.redir?.some((r) => r.fd === "2")) {
        st._err.push(Object.assign(new PSErr(t.replace(/\n$/, "")), { plain: true }));
        return;
      }
      this.write(t);
    };
    return NATIVE[k]({ sh: this, m: this.m, vfs: this.vfs, reg: this.m.reg, sys: this.m.sys, who: this.who, args, stdin, out, err: errOut, term: this.term, name: k, wait: (ms) => this.sleep(ms), raw: args.join(" ") }, args);
  }
  nf(n) {
    return err(`The term '${n}' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.`, "CommandNotFoundException", "ObjectNotFound", n, "CommandNotFoundException");
  }
  execPolicy() {
    return this.policy ?? this.m.sys.policy.exec.CurrentUser ?? this.m.sys.policy.exec.LocalMachine ?? "Restricted";
  }
  async runScript(p, n, args, input, emit, dot) {
    const P = this.execPolicy();
    const w = toWin(p);
    const zone = /ZoneId=[34]/.test(n.ads?.["Zone.Identifier"] ?? "");
    if (P === "Restricted" || P === "Undefined") throw err(`File ${w} cannot be loaded because running scripts is disabled on this system. For more information, see about_Execution_Policies at https:/go.microsoft.com/fwlink/?LinkID=135170.`, "UnauthorizedAccess", "SecurityError", "", "PSSecurityException");
    if (P === "AllSigned" || P === "RemoteSigned" && zone) throw err(`File ${w} cannot be loaded. The file ${w} is not digitally signed. You cannot run this script on the current system. For more information about running scripts and setting execution policy, see about_Execution_Policies at https:/go.microsoft.com/fwlink/?LinkID=135170.`, "UnauthorizedAccess", "SecurityError", "", "PSSecurityException");
    const src = this.vfs.read(p, this.who);
    this.note("script", p);
    this.m.sys.scriptBlock?.(src, w, this.who);
    let b;
    try {
      b = new Parser(src).script();
    } catch (e) {
      if (e instanceof PSIncomplete || e instanceof PSSyntax) throw err(`At ${w}:${src.slice(0, e.at ?? src.length).split("\n").length} char:1
${e.message || "Missing closing '}' in statement block or type definition."}`, "ParserError", "ParserError", "", "ParseException");
      throw e;
    }
    const od = [this.scriptDir, this.scriptPath];
    this.scriptDir = toWin(dirname(p));
    this.scriptPath = w;
    try {
      if (dot) for (const s of b.body) await this.stmt(s, emit);
      else await this.func({ name: basename(p), b }, args, input ?? void 0, emit);
    } catch (e) {
      if (e instanceof Flow && e.k === "exit") {
        this.exitcode = Number(e.v) || 0;
        this.last = this.exitcode === 0;
      } else throw e;
    } finally {
      [this.scriptDir, this.scriptPath] = od;
    }
  }
  async runExe(p, n, A, emit, st) {
    if (!this.vfs.can(n, "x", this.who)) throw err(`Program '${basename(p)}' failed to run: Access is denied`, "NativeCommandFailed", "ResourceUnavailable", "", "ApplicationFailedException");
    const r = await this.m.exec?.(p, n, A, this, emit);
    if (r === void 0) {
      const x = this.m.startExe(p, A, this.who);
      this.note("started", p);
      if (x?.say) emit(x.say);
    }
    this.last = true;
    void st;
  }
  // Tab
  complete(v) {
    const m = /(?:^|[\s(|;{=,])((?:"[^"]*|'[^']*|[^\s(|;{=,"'])*)$/.exec(v);
    const word = m ? m[1] : v;
    const before = v.slice(0, v.length - word.length);
    const items = [];
    const first = /(^|[|;({&])\s*$/.test(before);
    if (this.mode.at(-1) !== "cmd") {
      if (/^\$/.test(word)) {
        const q2 = word.slice(1).toLowerCase();
        for (const k of /* @__PURE__ */ new Set([...this.scopes[0].keys(), "env:", "home", "true", "false", "null", "pwd", "error", "psversiontable"])) if (k.startsWith(q2)) items.push({ v: "$" + k, label: "$" + k });
        return { word, items };
      }
      if (/^-/.test(word) && !first) {
        const c = /([\w-]+)[^|;({]*$/.exec(before.replace(/.*[|;({]\s*/, ""));
        const n = c && this.resolve(before.replace(/.*[|;({]\s*/, "").trim().split(/\s+/)[0]);
        const D = CMDLETS[n?.toLowerCase()];
        if (D) {
          for (const p of D.P) if (("-" + p.n).toLowerCase().startsWith(word.toLowerCase())) items.push({ v: "-" + p.n + " ", label: "-" + p.n });
        }
        return { word, items };
      }
      if (first && !/[\\/.]/.test(word)) {
        const q2 = word.toLowerCase();
        if (q2) {
          for (const D of Object.values(CMDLETS)) if (D.name.toLowerCase().startsWith(q2)) items.push({ v: D.name + " ", label: D.name });
        }
        if (items.length) return { word, items: items.sort((a, b) => a.v < b.v ? -1 : 1) };
      }
    }
    const w = word.replace(/^["']/, "");
    const i = Math.max(w.lastIndexOf("\\"), w.lastIndexOf("/"));
    const d = w.slice(0, i + 1), q = w.slice(i + 1).toLowerCase();
    let P;
    try {
      P = this.path(d || ".");
    } catch {
      return { word, items: [] };
    }
    if (P.prov === "reg") {
      const k = this.m.reg.get(P.p);
      for (const s of k?.sub.values() ?? []) if (s.name.toLowerCase().startsWith(q)) {
        const t = d + s.name;
        items.push({ v: /\s/.test(t) ? `'${t}'` : t, label: s.name });
      }
    } else if (P.prov === "fs") {
      let L = [];
      try {
        L = this.vfs.list(P.p, this.who);
      } catch {
      }
      for (const [n, x] of L) if (n.toLowerCase().startsWith(q) && !(x.attr?.includes("H") && !q)) {
        const t = (d || ".\\") + n;
        items.push({ v: /[\s()&]/.test(t) ? this.mode.at(-1) === "cmd" ? `"${t}"` : `'${t}'` : t, label: n });
      }
    }
    return { word, items };
  }
};
var regNorm = (s) => s.replace(/\//g, "\\").split("\\").reduce((o, x) => {
  if (!x || x === ".") return o;
  if (x === "..") o.pop();
  else o.push(x);
  return o;
}, []).join("\\");
var regShow = (p) => String(p).replace(/^(HK\w+)(?=\\|$)/, "$1:");
var lines = (t) => {
  const L = String(t).replace(/\r/g, "").split("\n");
  if (L.at(-1) === "") L.pop();
  return L;
};
var textLines = (sh, input) => {
  const o = [];
  for (const x of input) o.push(...typeof x === "string" ? lines(x) : lines(sh.format([x], 200)));
  return o;
};

// src/kits/win/base.js
var D8 = (t) => new Date(t);
var run1 = async (c, x, it) => x instanceof SB ? one(await c.sh.call(x, [], it)) : member(it, str(x)) ?? null;
def("Where-Object", "FilterScript/Property@0 Value@1 EQ/CEQ? NE? GT? GE? LT? LE? Like? NotLike? Match? NotMatch? Contains? In? NotIn? Not?", async (c) => {
  const f = c.p.FilterScript;
  if (f === void 0) throw err("Cannot validate argument on parameter 'FilterScript'. The argument is null.", "ParameterArgumentValidationErrorNullNotAllowed", "InvalidData", "", "ParameterBindingValidationException");
  if (!(f instanceof SB)) {
    const op = ["EQ", "NE", "GT", "GE", "LT", "LE", "Like", "NotLike", "Match", "NotMatch", "Contains", "In", "NotIn"].find((k) => c.p[k]);
    for (const x of c.input) {
      const v = member(x, str(f)) ?? null;
      if (c.p.Not ? !truthy(v) : op ? truthy(c.sh.bin(op.toLowerCase(), v, c.p.Value)) : truthy(v)) c.emit(x);
    }
    return;
  }
  for (const x of c.input) {
    await c.sh.breathe();
    if (truthy(one(await c.sh.call(f, [], x)))) c.emit(x);
  }
}, { al: "? where", sum: "keep only the objects that pass a test", ex: [["Get-Service | Where-Object Status -eq Running", "Only running services"], ["Get-Process | Where-Object { $_.CPU -gt 10 }", "$_ is the object that is being tested"]] });
def("ForEach-Object", "Process/MemberName[]@0 Begin:sb End:sb ArgumentList[]@1+ RemainingScripts[]", async (c) => {
  let P = c.p.Process ?? [];
  let B = c.p.Begin, E = c.p.End;
  if (P.length > 1 && P.every((x) => x instanceof SB) && !B) {
    [B, ...P] = P;
    if (P.length > 1) E = P.pop();
  }
  if (B) c.emit(await c.sh.call(B));
  for (const x of c.input) {
    await c.sh.breathe();
    for (const p of P) {
      if (p instanceof SB) {
        for (const v of await c.sh.call(p, [], x)) c.emit(v);
      } else {
        const v = member(x, str(p));
        if (v !== void 0) c.emit(v);
        else c.emit(await c.sh.method({ o: { k: "num", v: x }, n: str(p), A: (c.p.ArgumentList ?? []).map((q) => ({ k: "num", v: q })) }));
      }
    }
  }
  if (E) c.emit(await c.sh.call(E));
}, { al: "% foreach", sum: "do something with every object", ex: [["1..5 | ForEach-Object { $_ * 2 }", "Double each number"], ["Get-Process | ForEach-Object Name", "Only one property of each"]] });
var prop = (x) => {
  if (x instanceof HTable) {
    const n = x.get("Name") ?? x.get("n") ?? x.get("Label") ?? x.get("l");
    const e = x.get("Expression") ?? x.get("e");
    return { h: str(n ?? (e instanceof SB ? e.b.text.trim() : e)), e, al: x.get("Align") ?? x.get("Alignment"), fs: x.get("FormatString") ?? x.get("f"), w: x.get("Width") };
  }
  if (x instanceof SB) return { h: x.b.text.trim(), e: x };
  return { h: str(x), e: str(x) };
};
var expandP = (o, L) => L.flatMap((x) => typeof x === "string" && isWild(x) ? (o instanceof PObj ? o.names() : namesOf(o)).filter((n) => wild(x).test(n)).map((n) => ({ h: n, e: n })) : [prop(x)]);
var namesOf = (o) => o instanceof PObj ? o.names() : typeof o === "string" ? ["Length"] : o instanceof Date ? ["Date", "Day", "DayOfWeek", "DayOfYear", "Hour", "Minute", "Month", "Second", "TimeOfDay", "Year"] : o instanceof TS ? ["Days", "Hours", "Minutes", "Seconds", "TotalDays", "TotalHours", "TotalMinutes", "TotalSeconds"] : o instanceof HTable ? ["Count", "Keys", "Values"] : [];
def("Select-Object", "Property[]@0 First:int/Head Last:int/Tail Skip:int Unique? ExpandProperty/Expand ExcludeProperty[] Index[]", async (c) => {
  let L = c.input;
  if (c.p.Skip) L = L.slice(c.p.Skip);
  if (c.p.First !== void 0 && c.p.Last !== void 0) L = [...L.slice(0, c.p.First), ...L.slice(-c.p.Last)];
  else if (c.p.First !== void 0) L = L.slice(0, c.p.First);
  else if (c.p.Last !== void 0) L = c.p.Last ? L.slice(-c.p.Last) : [];
  if (c.p.Index) L = c.p.Index.map((i) => L[i]).filter((x) => x !== void 0);
  const out = [];
  for (const x of L) {
    if (c.p.ExpandProperty) {
      const v = member(x, c.p.ExpandProperty);
      if (v === void 0) {
        c.fail(`Property "${c.p.ExpandProperty}" cannot be found.`, "ExpandPropertyNotFound", "InvalidArgument", x, "PSArgumentException");
        continue;
      }
      out.push(...arr(v));
      continue;
    }
    if (!c.p.Property) {
      out.push(x);
      continue;
    }
    const o = new PObj(["Selected." + typeName(x)], {});
    for (const p of expandP(x, c.p.Property)) if (!c.p.ExcludeProperty?.some((q) => wild(str(q)).test(p.h))) o.set(typeof p.e === "string" && x instanceof PObj ? x.props.get(p.e.toLowerCase())?.[0] ?? p.h : p.h, await run1(c, p.e, x));
    if (typeof c.p.Property[0] === "string" && c.p.Property.length === 1 && isWild(c.p.Property[0])) o.wide = true;
    out.push(o);
  }
  if (c.p.Unique) {
    const S = /* @__PURE__ */ new Set();
    for (const x of out) {
      const k = str(x);
      if (!S.has(k)) {
        S.add(k);
        c.emit(x);
      }
    }
  } else for (const x of out) c.emit(x);
}, { al: "select", sum: "choose properties, or the first and last objects", ex: [["Get-Process | Select-Object Name, Id", "Two properties"], ["Get-Content log.txt | Select-Object -Last 5", "The last five lines"]] });
def("Sort-Object", "Property[]@0 Descending? Unique? CaseSensitive?", async (c) => {
  const P = (c.p.Property ?? [null]).map((x) => x === null ? { e: null } : { ...prop(x), d: x instanceof HTable ? x.get("Descending") : void 0 });
  const K = [];
  for (const x of c.input) {
    const k = [];
    for (const p of P) k.push(p.e === null ? x : await run1(c, p.e, x));
    K.push([k, x]);
  }
  K.sort((a, b) => {
    for (let i = 0; i < P.length; i++) {
      const r = cmp(a[0][i], b[0][i], !c.p.CaseSensitive);
      if (r) return P[i].d ?? c.p.Descending ? -r : r;
    }
    return 0;
  });
  let last;
  for (const [k, x] of K) {
    if (c.p.Unique) {
      const s = k.map(str).join("\0").toLowerCase();
      if (s === last) continue;
      last = s;
    }
    c.emit(x);
  }
}, { al: "sort", sum: "put objects in order", ex: [["Get-Process | Sort-Object WS -Descending | Select-Object -First 5", "The five largest"]] });
def("Group-Object", "Property[]@0 NoElement? AsHashTable?", async (c) => {
  const G = /* @__PURE__ */ new Map();
  for (const x of c.input) {
    const k = [];
    for (const p of c.p.Property ?? [null]) k.push(p === null ? x : await run1(c, prop(p).e, x));
    const n = k.map(str).join(", ");
    if (!G.has(n.toLowerCase())) G.set(n.toLowerCase(), [n, []]);
    G.get(n.toLowerCase())[1].push(x);
  }
  if (c.p.AsHashTable) {
    c.emit(new HTable([...G.values()]));
    return;
  }
  for (const [n, L] of [...G.values()]) c.emit(new PObj("Microsoft.PowerShell.Commands.GroupInfo" + (c.p.NoElement ? "NoElement" : ""), { Count: L.length, Name: n, ...c.p.NoElement ? {} : { Group: L } }));
}, { al: "group", sum: "count objects that have the same value", ex: [["Get-Service | Group-Object Status", "How many run, how many are stopped?"]] });
VIEWS["Microsoft.PowerShell.Commands.GroupInfo"] = { cols: ["Count", "Name", "Group"] };
def("Measure-Object", "Property[]@0 Sum? Average? Maximum? Minimum? Line? Word? Character?", (c) => {
  if (c.p.Line || c.p.Word || c.p.Character) {
    const t = c.input.map(str);
    c.emit(new PObj("Microsoft.PowerShell.Commands.TextMeasureInfo", { Lines: c.p.Line ? t.filter((x) => x.trim()).length : null, Words: c.p.Word ? t.join("\n").split(/\s+/).filter(Boolean).length : null, Characters: c.p.Character ? t.join("").length : null, Property: null }));
    return;
  }
  for (const p of c.p.Property ?? [null]) {
    const V = c.input.map((x) => p === null ? x : member(x, str(p))).filter((v) => v !== void 0 && v !== null);
    const N = c.p.Sum || c.p.Average ? V.map((v) => toNum(v)) : V;
    const mm = (s) => [...V].sort((a, b) => s * cmp(a, b))[0] ?? null;
    c.emit(new PObj("Microsoft.PowerShell.Commands.GenericMeasureInfo", { Count: V.length, Average: c.p.Average ? N.reduce((a, b) => a + b, 0) / (N.length || 1) : null, Sum: c.p.Sum ? N.reduce((a, b) => a + b, 0) : null, Maximum: c.p.Maximum ? mm(-1) : null, Minimum: c.p.Minimum ? mm(1) : null, Property: p === null ? null : str(p) }));
  }
}, { al: "measure", sum: "count, add up, find the largest", ex: [["Get-ChildItem | Measure-Object Length -Sum", "Size of all files together"], ["Get-Content notes.txt | Measure-Object -Line", "Count lines"]] });
VIEWS["Microsoft.PowerShell.Commands.GenericMeasureInfo"] = { list: ["Count", "Average", "Sum", "Maximum", "Minimum", "Property"] };
var psType = (v) => v == null ? "string" : { "System.String": "string", "System.Int32": "int", "System.Int64": "long", "System.Double": "double", "System.Boolean": "bool", "System.DateTime": "datetime", "System.TimeSpan": "timespan", "System.Object[]": "Object[]" }[typeName(v)] ?? typeName(v);
var sig = { split: "string[] Split(Params char[] separator)", substring: "string Substring(int startIndex), string Substring(int startIndex, int length)", replace: "string Replace(string oldValue, string newValue)", toupper: "string ToUpper()", tolower: "string ToLower()", kill: "void Kill()", adddays: "datetime AddDays(double value)" };
var mName = (k) => ({ toupper: "ToUpper", tolower: "ToLower", trimstart: "TrimStart", trimend: "TrimEnd", startswith: "StartsWith", endswith: "EndsWith", indexof: "IndexOf", lastindexof: "LastIndexOf", padleft: "PadLeft", padright: "PadRight", tochararray: "ToCharArray", tostring: "ToString", compareto: "CompareTo", gettype: "GetType", adddays: "AddDays", addhours: "AddHours", addminutes: "AddMinutes", addmonths: "AddMonths", addyears: "AddYears", addseconds: "AddSeconds", touniversaltime: "ToUniversalTime", tolocaltime: "ToLocalTime", toshortdatestring: "ToShortDateString", toshorttimestring: "ToShortTimeString", waitforexit: "WaitForExit", waitforstatus: "WaitForStatus", copyto: "CopyTo", moveto: "MoveTo" })[k] ?? k[0].toUpperCase() + k.slice(1);
def("Get-Member", "Name[]@0 MemberType[] InputObject Force? Static?", (c) => {
  const L = c.p.InputObject !== void 0 ? [c.p.InputObject] : c.input;
  if (!L.length) {
    c.fail("You must specify an object for the Get-Member cmdlet.", "NoObjectInGetMember", "CloseError", "", "InvalidOperationException");
    return;
  }
  const seen = /* @__PURE__ */ new Set();
  let out = "";
  const R2 = [];
  for (const x of L) {
    const t = typeName(x);
    if (seen.has(t)) continue;
    seen.add(t);
    const M = [];
    const add = (n, k, d) => M.push(new PObj("Microsoft.PowerShell.Commands.MemberDefinition", { TypeName: t, Name: n, MemberType: k, Definition: d }));
    if (x instanceof PObj) {
      for (const n of x.names()) {
        const v = x.get(n);
        const note = /Custom|Selected/.test(t);
        add(n, note ? "NoteProperty" : "Property", note ? `${psType(v)} ${n}=${str(v)}` : `${psType(v)} ${n} {get;}`);
      }
      for (const k of [...Object.keys(x.methods ?? {}), "gettype", "tostring"]) add(mName(k), "Method", sig[k] ?? `${k === "gettype" ? "type" : k === "tostring" ? "string" : "void"} ${mName(k)}()`);
    } else {
      for (const n of typeof x === "string" ? ["Length"] : x instanceof Date ? ["Date", "Day", "DayOfWeek", "DayOfYear", "Hour", "Minute", "Month", "Second", "Ticks", "TimeOfDay", "Year"] : x instanceof TS ? Object.keys(TPROP).map(mName) : namesOf(x)) add(n, "Property", `${psType(member(x, n))} ${n} {get;}`);
      for (const k of typeof x === "string" ? Object.keys(STR).filter((q) => q !== "gettype") : x instanceof Date ? Object.keys(DATE) : ["gettype", "tostring", "equals"]) add(mName(k), "Method", sig[k] ?? `${typeof x === "string" ? "string" : "type"} ${mName(k)}()`);
      add("GetType", "Method", "type GetType()");
    }
    const N = c.p.Name?.map((q) => wild(str(q))), K = c.p.MemberType?.map((q) => str(q).toLowerCase());
    const F = M.filter((q) => (!N || N.some((r) => r.test(q.get("Name")))) && (!K || K.some((r) => q.get("MemberType").toLowerCase() === r || r === "properties" && /property/i.test(q.get("MemberType"))))).sort((a, b) => cmp(a.get("MemberType"), b.get("MemberType")) || cmp(a.get("Name"), b.get("Name"))).filter((q, i, A) => !i || q.get("Name") !== A[i - 1].get("Name"));
    R2.push(...F);
    void out;
  }
  for (const x of R2) c.emit(x);
  c.sh.note("gm", [...seen][0]);
}, { al: "gm", sum: "show the properties and methods of an object", ex: [["Get-Process | Get-Member", "What can I ask a process?"]] });
VIEWS["Microsoft.PowerShell.Commands.MemberDefinition"] = { group: (o) => o.get("TypeName"), head: (o) => `   TypeName: ${o.get("TypeName")}`, cols: ["Name", "MemberType", "Definition"] };
var fcol = (c, p, o) => {
  const C = expandP(o, p);
  return C.map((q) => ({ h: q.h, e: q.e, r: q.al ? /right/i.test(q.al) : void 0, fs: q.fs }));
};
var build = async (c, cols, L) => {
  const R2 = [];
  for (const x of L) {
    const r = {};
    for (const [i, q] of cols.entries()) {
      let v = await run1(c, q.e, x);
      if (q.fs) v = c.sh.bin("f", `{0:${q.fs}}`, v);
      r[i] = v;
    }
    R2.push(r);
  }
  return [R2, cols.map((q, i) => ({ h: q.h, f: (r) => r[i], r: q.r }))];
};
def("Format-Table", "Property[]@0 AutoSize? Wrap? HideTableHeaders? GroupBy", async (c) => {
  const L = c.input.filter((x) => x != null);
  if (!L.length) return;
  if (!c.p.Property) {
    if (!(L[0] instanceof PObj)) {
      c.emit(new Fmt(c.sh.format(L, c.sh.width)));
      return;
    }
    const v = VIEWS[L[0].tn[0]];
    const N = v?.cols ?? L[0].names().slice(0, 10);
    if (v?.group) {
      c.emit(new Fmt(c.sh.format(L, c.p.Wrap ? 400 : c.sh.width)));
      return;
    }
    c.emit(new Fmt("\n" + table(L, N.map(colOf), c.p.Wrap ? 400 : c.sh.width, { hide: c.p.HideTableHeaders }) + "\n\n"));
    return;
  }
  const go = async (A) => {
    const [R2, C] = await build(c, fcol(c, c.p.Property, L[0]), A);
    return table(R2, C, c.p.Wrap ? 400 : c.sh.width, { hide: c.p.HideTableHeaders });
  };
  if (c.p.GroupBy) {
    let k, B = [], o = "";
    const fl = async () => {
      if (B.length) o += `

   ${str(c.p.GroupBy)}: ${k}

${await go(B)}`;
      B = [];
    };
    for (const x of L) {
      const v = str(member(x, str(c.p.GroupBy)));
      if (v !== k) {
        await fl();
        k = v;
      }
      B.push(x);
    }
    await fl();
    c.emit(new Fmt(o + "\n\n"));
    return;
  }
  c.emit(new Fmt("\n" + await go(L) + "\n\n"));
}, { al: "ft", sum: "show objects as a table", ex: [["Get-Process | Format-Table Name, Id, CPU -AutoSize", "Choose the columns"]] });
def("Format-List", "Property[]@0 Force? GroupBy", async (c) => {
  const L = c.input.filter((x) => x != null);
  if (!L.length) return;
  if (!(L[0] instanceof PObj) && !c.p.Property) {
    c.emit(new Fmt(c.sh.format(L, c.sh.width)));
    return;
  }
  const out = [];
  for (const x of L) {
    const cols = c.p.Property ? fcol(c, c.p.Property, x) : (VIEWS[x.tn?.[0]]?.fl ?? namesOf(x)).map((n) => ({ h: n, e: n }));
    const [R2, C] = await build(c, cols, [x]);
    out.push(listFmt(R2, () => C, c.sh.width));
  }
  c.emit(new Fmt("\n\n" + out.join("\n") + "\n\n\n"));
}, { al: "fl", sum: "show every property on its own line", ex: [["Get-Service Spooler | Format-List *", "Everything about one service"]] });
def("Format-Wide", "Property@0 Column:int AutoSize?", (c) => {
  const T = c.input.map((x) => str(c.p.Property ? member(x, c.p.Property) : member(x, "Name") ?? x));
  const n = c.p.Column ?? 2, w = Math.floor(c.sh.width / n);
  let o = "\n\n";
  for (let i = 0; i < T.length; i += n) o += T.slice(i, i + n).map((t) => t.slice(0, w - 1).padEnd(w)).join("").trimEnd() + "\n";
  c.emit(new Fmt(o + "\n\n"));
}, { al: "fw", sum: "show only names, in columns" });
def("Out-String", "Stream? Width:int", (c) => {
  const t = c.sh.format(c.input, c.p.Width ?? 120);
  if (c.p.Stream) for (const l of lines(t)) c.emit(l);
  else c.emit(t.replace(/\n$/, ""));
}, { sum: "turn objects into text" });
def("Out-Null", "InputObject", () => {
}, { sum: "throw the output away" });
def("Out-Default", "", (c) => c.input.forEach((x) => c.emit(x)));
def("Out-Host", "Paging?", (c) => c.input.forEach((x) => c.emit(x)), { al: "oh" });
def("Out-File", "FilePath@0! Append? Encoding Force? Width:int NoClobber?", (c) => {
  const p = c.sh.fs(c.p.FilePath);
  if (c.p.NoClobber && c.vfs.exists(p)) {
    c.fail(`The file '${toWin(p)}' already exists.`, "NoClobber", "ResourceExists", toWin(p), "IOException");
    return;
  }
  c.sh.toFile(c.p.FilePath, c.sh.format(c.input, c.p.Width ?? 120), c.p.Append);
}, { sum: "write the output into a file", ex: [["Get-Process | Out-File processes.txt", "Same as >"]] });
def("Tee-Object", "FilePath@0 Variable Append?", (c) => {
  if (c.p.Variable) c.sh.setVar(c.p.Variable, one(c.input));
  else c.sh.toFile(str(c.p.FilePath), c.sh.format(c.input, 120), c.p.Append);
  c.input.forEach((x) => c.emit(x));
}, { al: "tee", sum: "write into a file and pass it on" });
def("Write-Output", "InputObject[]@0+ NoEnumerate?", (c) => {
  for (const x of [...c.p.InputObject ?? [], ...c.input]) c.emit(x);
}, { al: "echo write", sum: "send an object down the pipeline", ex: [['Write-Output "Hello"', 'The same as only "Hello"']] });
def("Write-Host", "Object[]@0+ NoNewline? Separator ForegroundColor/fore BackgroundColor/back", (c) => {
  c.sh.flush?.();
  const t = (c.p.Object ?? c.input).map((x) => x instanceof HTable ? "System.Collections.Hashtable" : str(x)).join(c.p.Separator !== void 0 ? str(c.p.Separator) : " ");
  c.sh.write(c.sh.color(c.p.ForegroundColor, c.p.BackgroundColor) + t + (c.p.ForegroundColor || c.p.BackgroundColor ? "\x1B[0m" : "") + (c.p.NoNewline ? "" : "\n"));
}, { sum: "print text on the screen, not into the pipeline", ex: [['Write-Host "Done" -ForegroundColor Green', "In colour"]] });
def("Write-Error", "Message@0! Category", (c) => {
  const e = new PSErr(str(c.p.Message), { id: "Microsoft.PowerShell.Commands.WriteErrorException", cat: "NotSpecified", ex: "WriteErrorException" });
  e.cmd = c.p.Message ? "Write-Error" : "";
  e.node = c.st;
  c.sh.problem(e, c.st);
}, { sum: "report an error" });
def("Write-Warning", "Message@0!", (c) => {
  c.sh.flush();
  c.sh.writeC(`WARNING: ${str(c.p.Message)}
`, "y");
}, { sum: "print a yellow warning" });
def("Write-Verbose", "Message@0!", (c) => {
  if (/^continue$/i.test(str(c.sh.getVar("VerbosePreference") ?? "")) || c.p.Verbose) {
    c.sh.flush();
    c.sh.writeC(`VERBOSE: ${str(c.p.Message)}
`, "y");
  }
});
def("Write-Progress", "Activity@0 Status@1 PercentComplete:int Completed?", () => {
});
def("Write-Debug", "Message@0", () => {
});
def("Write-Information", "MessageData@0", () => {
});
def("Read-Host", "Prompt@0 AsSecureString?", async (c) => {
  c.sh.flush();
  const v = await c.term.ask(c.p.Prompt !== void 0 ? str(c.p.Prompt) + ": " : "", { secret: c.p.AsSecureString });
  c.emit(c.p.AsSecureString ? secure(v) : v);
}, { sum: "ask the user to type something" });
def("Compare-Object", "ReferenceObject[]@0! DifferenceObject[]@1! Property[] IncludeEqual? ExcludeDifferent?", (c) => {
  const k = (x) => (c.p.Property ? c.p.Property.map((p) => str(member(x, str(p)))).join("\0") : str(x)).toLowerCase();
  const A = [...c.p.ReferenceObject], B = [...c.p.DifferenceObject];
  const mk = (x, s) => {
    const o = custom(c.p.Property ? Object.fromEntries(c.p.Property.map((p) => [str(p), member(x, str(p))])) : { InputObject: x });
    o.set("SideIndicator", s);
    return o;
  };
  const eq = [];
  for (let i = A.length - 1; i >= 0; i--) {
    const j = B.findIndex((y) => k(y) === k(A[i]));
    if (j >= 0) {
      eq.unshift(A[i]);
      A.splice(i, 1);
      B.splice(j, 1);
    }
  }
  if (c.p.IncludeEqual) eq.forEach((x) => c.emit(mk(x, "==")));
  if (!c.p.ExcludeDifferent) {
    B.forEach((x) => c.emit(mk(x, "=>")));
    A.forEach((x) => c.emit(mk(x, "<=")));
  }
  c.sh.note("compared");
}, { al: "compare diff", sum: "find the differences between two lists", ex: [["Compare-Object (Get-Content a.txt) (Get-Content b.txt)", "<= is only in the first, => only in the second"]] });
def("Get-Unique", "AsString?", (c) => {
  let l = null;
  for (const x of c.input) {
    if (str(x) !== l) c.emit(x);
    l = str(x);
  }
}, { al: "gu" });
def("Measure-Command", "Expression:sb@0!", async (c) => {
  const t = performance.now();
  await c.sh.call(c.p.Expression);
  c.emit(new TS(performance.now() - t));
}, { sum: "measure how long something takes" });
def("Get-Date", "Date@0 Format UFormat Year:int Month:int Day:int Hour:int Minute:int DisplayHint", (c) => {
  let d = c.p.Date !== void 0 ? toDate(c.p.Date) : D8(c.m.now());
  if (c.p.Year || c.p.Month || c.p.Day || c.p.Hour !== void 0 || c.p.Minute !== void 0) {
    d = D8(+d);
    if (c.p.Year) d.setUTCFullYear(c.p.Year);
    if (c.p.Month) d.setUTCMonth(c.p.Month - 1);
    if (c.p.Day) d.setUTCDate(c.p.Day);
    if (c.p.Hour !== void 0) d.setUTCHours(c.p.Hour);
    if (c.p.Minute !== void 0) d.setUTCMinutes(c.p.Minute);
  }
  c.emit(c.p.Format ? dfmt(d, str(c.p.Format)) : c.p.UFormat ? strftime(str(c.p.UFormat).replace(/^\+/, ""), +d) : d);
}, { sum: "the date and time", ex: [["Get-Date -Format yyyy-MM-dd", "Good for file names"], ["(Get-Date).AddDays(-7)", "One week ago"]] });
def("New-TimeSpan", "Start@0 End@1 Days:int Hours:int Minutes:int Seconds:int", (c) => {
  if (c.p.Start !== void 0 || c.p.End !== void 0) {
    c.emit(new TS(+(c.p.End !== void 0 ? toDate(c.p.End) : D8(c.m.now())) - +(c.p.Start !== void 0 ? toDate(c.p.Start) : D8(c.m.now()))));
    return;
  }
  c.emit(new TS((((c.p.Days ?? 0) * 24 + (c.p.Hours ?? 0)) * 60 + (c.p.Minutes ?? 0)) * 6e4 + (c.p.Seconds ?? 0) * 1e3));
}, { sum: "the time between two dates" });
def("Start-Sleep", "Seconds:double@0 Milliseconds:int", (c) => c.wait(Math.min(6e4, c.p.Milliseconds ?? (c.p.Seconds ?? 0) * 1e3)), { al: "sleep", sum: "wait for some seconds" });
def("Get-Random", "Maximum:int@0 Minimum:int InputObject[] Count:int", (c) => {
  const L = c.p.InputObject ?? (c.input.length ? c.input : null);
  if (L) {
    const A = [...L];
    for (let i = 0; i < (c.p.Count ?? 1) && A.length; i++) c.emit(A.splice(Math.floor(Math.random() * A.length), 1)[0]);
    return;
  }
  const a = c.p.Minimum ?? 0, b = c.p.Maximum ?? 2147483647;
  c.emit(a + Math.floor(Math.random() * (b - a)));
}, { sum: "a random number, or a random item" });
def("New-Object", "TypeName@0! ArgumentList[]@1 Property", (c) => {
  const t = str(c.p.TypeName).toLowerCase().replace(/^system\./, "");
  if (/^(psobject|management\.automation\.psobject)$/.test(t)) {
    const o = custom({});
    const h = c.p.Property;
    if (h instanceof HTable) for (const k of h.keys()) o.set(k, h.get(k));
    c.emit(o);
    return;
  }
  if (/arraylist|generic\.list/.test(t)) {
    const L = [];
    L.list = true;
    c.sh.pushRaw = L;
    c.emit(new Raw(L));
    return;
  }
  if (/management\.automation\.pscredential/.test(t)) {
    const [u, p] = c.p.ArgumentList;
    c.emit(new PObj("System.Management.Automation.PSCredential", { UserName: u, Password: p }));
    return;
  }
  if (t === "net.webclient") {
    c.emit(new PObj("System.Net.WebClient", {}, { methods: { downloadstring: async (u) => (await c.m.web(str(u), c.sh)).body, downloadfile: async (u, f) => {
      const r = await c.m.web(str(u), c.sh);
      c.sh.toFile(str(f), r.body);
      return void 0;
    } } }));
    return;
  }
  throw err(`Cannot find type [${str(c.p.TypeName)}]: verify that the assembly containing this type is loaded.`, "TypeNotFound", "InvalidType", "", "PSArgumentException");
}, { sum: "make a new object" });
var Raw = class extends PObj {
  constructor(L) {
    super("System.Collections.ArrayList", {});
    return L;
  }
};
def("Add-Member", "NotePropertyName/Name NotePropertyValue/Value MemberType@0 PassThru? InputObject", (c) => {
  for (const x of c.p.InputObject !== void 0 ? [c.p.InputObject] : c.input) {
    if (x instanceof PObj) x.set(str(c.p.NotePropertyName), c.p.NotePropertyValue);
    if (c.p.PassThru) c.emit(x);
  }
});
def("Get-Variable", "Name[]@0 ValueOnly?", (c) => {
  const N = c.p.Name?.map((x) => wild(str(x)));
  for (const [k, v] of [...c.sh.scopes[0]].sort()) if (!N || N.some((r) => r.test(k))) c.emit(c.p.ValueOnly ? v : new PObj("System.Management.Automation.PSVariable", { Name: k, Value: v }));
}, { al: "gv" });
def("Set-Variable", "Name@0! Value@1", (c) => c.sh.setVar(str(c.p.Name), c.p.Value ?? null), { al: "sv set" });
def("Remove-Variable", "Name[]@0!", (c) => c.p.Name.forEach((n) => c.sh.scopes[0].delete(str(n).toLowerCase())), { al: "rv" });
def("Clear-Variable", "Name[]@0!", (c) => c.p.Name.forEach((n) => c.sh.setVar(str(n), null)));
def("Invoke-Expression", "Command@0!", async (c) => {
  const { Parser: Parser2 } = await import("./parse.MJO7SXGX.js");
  const b = new Parser2(str(c.p.Command ?? one(c.input))).script();
  await c.sh.block(b, c.emit);
}, { al: "iex", sum: "run text as a command. Attackers love it" });
def("ConvertTo-SecureString", "String@0! AsPlainText? Force?", (c) => {
  if (!c.p.AsPlainText) throw err("Input string was not in a correct format.", "ImportSecureString_InvalidArgument", "InvalidArgument", "", "FormatException");
  c.emit(secure(str(c.p.String)));
}, { sum: "make a protected password out of text", ex: [['$pw = ConvertTo-SecureString "Quay-Lantern-42" -AsPlainText -Force', "For New-LocalUser"]] });
def("Get-Credential", "UserName/Credential@0 Message", async (c) => {
  c.sh.flush();
  c.sh.write("\ncmdlet Get-Credential at command pipeline position 1\nSupply values for the following parameters:\nCredential\n");
  const u = c.p.UserName !== void 0 ? str(c.p.UserName) : await c.term.ask("User: ");
  const p = await c.term.ask(`Password for user ${u}: `, { secret: true });
  c.emit(new PObj("System.Management.Automation.PSCredential", { UserName: u, Password: secure(p) }));
}, { sum: "ask for a name and a password" });
VIEWS["System.Management.Automation.CommandInfo"] = { cols: ["CommandType", "Name", "Version", "Source"] };
def("Get-Command", "Name[]@0 Verb[] Noun[] CommandType Module Syntax?", (c) => {
  const N = c.p.Name?.map(str);
  const R2 = [];
  const mk = (t, n, d) => new PObj("System.Management.Automation.CommandInfo", { CommandType: t, Name: n, Version: t === "Cmdlet" ? "3.1.0.0" : t === "Application" ? "10.0.26100.1" : "", Source: d ?? "", Definition: d ?? "" });
  const V = c.p.Verb?.map((x) => wild(str(x))), O = c.p.Noun?.map((x) => wild(str(x)));
  const T = c.p.CommandType && str(c.p.CommandType).toLowerCase();
  for (const d of Object.values(CMDLETS)) {
    const [v, n] = d.name.split("-");
    if (V && !V.some((r) => r.test(v)) || O && !O.some((r) => r.test(n ?? ""))) continue;
    if (N && !N.some((q) => wild(q).test(d.name))) continue;
    if (!T || T === "cmdlet") R2.push(mk("Cmdlet", d.name, "Microsoft.PowerShell" + (/Service|Process|Item|Content|Location/.test(d.name) ? ".Management" : ".Utility")));
  }
  if (N && !V && !O) {
    for (const q of N) {
      const r = wild(q);
      for (const [a, t] of Object.entries({ ...ALIASES, ...c.sh.aliases })) if (r.test(a) && (!T || T === "alias")) R2.push(mk("Alias", `${a} -> ${t}`, ""));
      for (const f of c.sh.fns.values()) if (r.test(f.name)) R2.push(mk("Function", f.name, ""));
      for (const x of Object.keys(NATIVE)) if ((r.test(x) || r.test(x + ".exe")) && (!T || T === "application")) R2.push(mk("Application", x + ".exe", `C:\\Windows\\system32\\${x}.exe`));
      if (!isWild(q) && !R2.length) c.fail(`The term '${q}' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.`, "CommandNotFoundException", "ObjectNotFound", q, "CommandNotFoundException");
    }
  }
  R2.sort((a, b) => cmp(a.get("CommandType"), b.get("CommandType")) || cmp(a.get("Name"), b.get("Name"))).forEach((x) => c.emit(x));
}, { al: "gcm", sum: "find commands", ex: [["Get-Command *service*", "Everything about services"], ["Get-Command -Verb Get", "Everything that only reads"]] });
var syntax = (d) => `${d.name} ${d.P.map((p) => {
  const v = p.sw ? "" : ` <${{ int: "int", double: "double", sb: "scriptblock" }[p.t] ?? "string"}${p.arr ? "[]" : ""}>`;
  const n = p.pos !== void 0 ? `[-${p.n}]` : `-${p.n}`;
  return p.must ? n + v : `[${n}${v}]`;
}).join(" ")} [<CommonParameters>]`;
def("Get-Help", "Name@0 Examples? Full? Detailed? Online? Parameter ShowWindow?", (c) => {
  if (c.p.Name === void 0) {
    c.emit(new Fmt("\nTOPIC\n    Windows PowerShell Help System\n\nSHORT DESCRIPTION\n    Displays help about cmdlets and concepts.\n\n    Get-Help Get-Process             how to use one command\n    Get-Help Get-Process -Examples   only the examples\n    Get-Command *user*               search for commands\n\n"));
    return;
  }
  const q = str(c.p.Name);
  const n = c.sh.resolve(q);
  const d = CMDLETS[n.toLowerCase()];
  if (!d) {
    const L = Object.values(CMDLETS).filter((x) => (isWild(q) ? wild(q) : wild(`*${q}*`)).test(x.name) || !isWild(q) && x.sum?.toLowerCase().includes(q.toLowerCase()));
    if (!L.length) {
      c.fail(`Get-Help could not find ${q} in a help file in this session. To download updated help topics type: "Update-Help".`, "HelpNotFound", "ResourceUnavailable", "", "HelpNotFoundException");
      return;
    }
    c.emit(new Fmt("\n" + table(L, [{ h: "Name", f: (x) => x.name }, { h: "Category", f: () => "Cmdlet" }, { h: "Synopsis", f: (x) => x.sum ?? "" }], c.sh.width) + "\n"));
    return;
  }
  const ind = (t2) => "    " + t2.replace(/\n/g, "\n    ");
  const ex = (d.ex ?? []).map(([a, b], i) => `    -------------------------- Example ${i + 1} --------------------------

    PS C:\\> ${a}

    ${b}
`).join("\n");
  const P = d.P.map((p) => `    -${p.n}${p.sw ? " [<SwitchParameter>]" : ` <${p.t ?? "String"}${p.arr ? "[]" : ""}>`}
${c.p.Full || c.p.Parameter ? `        Required?    ${!!p.must}
        Position?    ${p.pos === void 0 ? "named" : p.pos + 1}
${p.al ? `        Aliases      ${p.al.join(", ")}
` : ""}` : ""}`);
  if (c.p.Parameter) {
    c.emit(new Fmt("\n" + P.filter((_, i) => wild(str(c.p.Parameter)).test(d.P[i].n)).join("\n") + "\n"));
    return;
  }
  let t = `
NAME
    ${d.name}

SYNOPSIS
${ind(d.sum ? d.sum[0].toUpperCase() + d.sum.slice(1) + "." : "No description in this simulator.")}

`;
  if (!c.p.Examples) {
    t += `
SYNTAX
${ind(wrap(syntax(d), c.sh.width - 6))}

`;
    if (d.notes) t += `
DESCRIPTION
${ind(wrap(d.notes, c.sh.width - 6))}

`;
    const A = Object.entries(ALIASES).filter(([, v]) => v === d.name).map(([k]) => k);
    if (A.length) t += `
ALIASES
    ${A.join(", ")}

`;
    if (c.p.Full || c.p.Detailed) t += `
PARAMETERS
${P.join("\n")}
`;
  }
  if ((c.p.Examples || c.p.Full || c.p.Detailed) && ex) t += `
${ex}
`;
  if (!c.p.Examples && !c.p.Full) t += `
REMARKS
    To see the examples, type: "get-help ${d.name} -examples".
    For more information, type: "get-help ${d.name} -detailed".
`;
  c.emit(new Fmt(t + "\n"));
  c.sh.note("man", d.name);
  if (c.p.Examples) c.sh.note("help-examples", d.name);
}, { al: "help man", sum: "explain a command", ex: [["Get-Help Get-Process -Examples", "Often all that you need"]] });
var wrap = (t, w) => {
  const o = [];
  let l = "";
  for (const x of t.split(" ")) {
    if ((l + " " + x).length > w && l) {
      o.push(l);
      l = x;
    } else l = l ? l + " " + x : x;
  }
  o.push(l);
  return o.join("\n");
};
def("Update-Help", "Force?", (c) => c.sh.write("Help is already up to date.\n"));
VIEWS["System.Management.Automation.AliasInfo"] = { cols: ["CommandType", { h: "Name", f: (o) => `${o.get("Name")} -> ${o.get("Definition")}` }, "Version", "Source"] };
def("Get-Alias", "Name[]@0 Definition[]", (c) => {
  const A = { ...ALIASES, ...c.sh.aliases };
  for (const [a, t] of Object.entries(A).sort()) {
    if (c.p.Name && !c.p.Name.some((n) => wild(str(n)).test(a))) continue;
    if (c.p.Definition && !c.p.Definition.some((n) => wild(str(n)).test(t))) continue;
    c.emit(new PObj("System.Management.Automation.AliasInfo", { CommandType: "Alias", Name: a, Definition: t, Version: "", Source: "" }));
  }
}, { al: "gal", sum: "show the short names of commands", ex: [["Get-Alias ls", "What does ls really start?"], ["Get-Alias -Definition Get-ChildItem", "All short names of one command"]] });
def("Set-Alias", "Name@0! Value@1! Force?", (c) => {
  c.sh.aliases[str(c.p.Name).toLowerCase()] = str(c.p.Value);
  c.sh.note("alias", str(c.p.Name));
}, { al: "sal", sum: "make a short name for a command" });
def("New-Alias", "Name@0! Value@1! Force?", (c) => {
  c.sh.aliases[str(c.p.Name).toLowerCase()] = str(c.p.Value);
  c.sh.note("alias", str(c.p.Name));
}, { al: "nal" });
VIEWS["Microsoft.PowerShell.Commands.HistoryInfo"] = { cols: ["Id", "CommandLine"] };
def("Get-History", "Count:int", (c) => {
  c.sh.history.slice(-(c.p.Count ?? 100)).forEach((l, i) => c.emit(new PObj("Microsoft.PowerShell.Commands.HistoryInfo", { Id: i + 1, CommandLine: l })));
}, { al: "h history ghy", sum: "the commands you typed" });
def("Clear-Host", "", (c) => {
  c.sh.buf = [];
  c.term.clear();
}, { al: "cls clear", sum: "clear the screen" });
def("Get-Host", "", (c) => c.emit(custom({ Name: "ConsoleHost", Version: "5.1.26100.2161", CurrentCulture: "en-US" })));
def("Get-Module", "Name[]@0 ListAvailable?", (c) => {
  for (const n of ["Microsoft.PowerShell.Management", "Microsoft.PowerShell.Security", "Microsoft.PowerShell.Utility", "PSReadLine"]) c.emit(new PObj("System.Management.Automation.PSModuleInfo", { ModuleType: "Manifest", Version: "3.1.0.0", Name: n }));
}, { al: "gmo" });
def("Import-Module", "Name[]@0! Force?", () => {
}, { al: "ipmo" });
def("Set-StrictMode", "Version Off?", () => {
});
def("Set-PSReadLineOption", "EditMode HistorySaveStyle", () => {
});
var jv = (v, d) => {
  if (v == null || typeof v === "number" || typeof v === "boolean" || typeof v === "string") return v ?? null;
  if (v instanceof Date) return `\\/Date(${+v})\\/`;
  if (Array.isArray(v)) return v.map((x) => jv(x, d - 1));
  if (d < 0) return str(v);
  if (v instanceof HTable) return Object.fromEntries(v.keys().map((k) => [k, jv(v.get(k), d - 1)]));
  if (v instanceof PObj) return Object.fromEntries(v.names().map((k) => [k, jv(v.get(k), d - 1)]));
  return str(v);
};
def("ConvertTo-Json", "InputObject Depth:int Compress?", (c) => {
  const L = c.p.InputObject !== void 0 ? c.p.InputObject : one(c.input);
  c.emit(JSON.stringify(jv(L, c.p.Depth ?? 2), null, c.p.Compress ? 0 : 4));
}, { sum: "turn objects into JSON text", ex: [["Get-Service | Select-Object Name, Status | ConvertTo-Json", "For other programs"]] });
var fromJ = (v) => Array.isArray(v) ? v.map(fromJ) : v && typeof v === "object" ? custom(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fromJ(x)]))) : v;
def("ConvertFrom-Json", "InputObject@0", (c) => {
  const t = c.p.InputObject !== void 0 ? str(c.p.InputObject) : c.input.map(str).join("\n");
  let v;
  try {
    v = JSON.parse(t);
  } catch {
    throw err("Invalid JSON primitive: " + t.trim().split(/\s/)[0] + ".", "System.ArgumentException", "NotSpecified", "", "ArgumentException");
  }
  c.emit(fromJ(v));
}, { sum: "turn JSON text into objects" });
var csvOut = (L, d = ",", noType) => {
  if (!L.length) return [];
  const N = L[0] instanceof HTable ? L[0].keys() : namesOf(L[0]);
  const q = (v) => '"' + str(v).replace(/"/g, '""') + '"';
  return [...noType ? [] : [`#TYPE ${typeName(L[0])}`], N.map(q).join(d), ...L.map((x) => N.map((n) => member(x, n) == null ? "" : q(member(x, n))).join(d))];
};
var csvIn = (T, d = ",", header) => {
  const rows = [];
  for (const l of T) {
    if (!l.trim() || l.startsWith("#TYPE")) continue;
    const r = [];
    let s = "", q = false;
    for (let i = 0; i < l.length; i++) {
      const x = l[i];
      if (q) {
        if (x === '"') {
          if (l[i + 1] === '"') {
            s += '"';
            i++;
          } else q = false;
        } else s += x;
      } else if (x === '"') q = true;
      else if (x === d) {
        r.push(s);
        s = "";
      } else s += x;
    }
    r.push(s);
    rows.push(r);
  }
  const H = header ?? rows.shift() ?? [];
  return rows.map((r) => custom(Object.fromEntries(H.map((h, i) => [str(h).trim(), r[i] ?? null]))));
};
def("ConvertTo-Csv", "NoTypeInformation/nti? Delimiter", (c) => csvOut(c.input, c.p.Delimiter, c.p.NoTypeInformation).forEach((l) => c.emit(l)));
def("Export-Csv", "Path/FilePath@0! NoTypeInformation/nti? Delimiter@1 Append? Encoding Force?", (c) => {
  if (c.input.length && c.input[0] instanceof Fmt) c.sh.writeC("WARNING: Format-Table was used before Export-Csv. The file contains layout, not data.\n", "y");
  c.sh.toFile(str(c.p.Path), csvOut(c.input, c.p.Delimiter, c.p.NoTypeInformation || c.p.Append).slice(c.p.Append ? 1 : 0).join("\n") + "\n", c.p.Append);
  c.sh.note("export-csv", c.sh.fs(c.p.Path));
}, { al: "epcsv", sum: "write objects into a CSV file, for Excel", ex: [["Get-Service | Export-Csv services.csv -NoTypeInformation", "Without the extra first line"]] });
def("ConvertFrom-Csv", "Delimiter Header[]", (c) => csvIn(c.input.flatMap((x) => lines(str(x))), c.p.Delimiter, c.p.Header).forEach((x) => c.emit(x)));
def("Import-Csv", "Path[]@0! Delimiter@1 Header[] Encoding", (c) => {
  for (const f of c.names("Path")) {
    const p = c.sh.fs(f);
    let t;
    try {
      t = c.vfs.read(p, c.who);
    } catch (e) {
      const x = c.sh.fsErr(e, p);
      c.fail(e.code === "ENOENT" ? `Could not find file '${toWin(p)}'.` : x.message, "FileOpenFailure", "OpenError", "", "FileNotFoundException");
      continue;
    }
    c.sh.note("read", p);
    csvIn(lines(t), c.p.Delimiter, c.p.Header).forEach((x) => c.emit(x));
  }
}, { al: "ipcsv", sum: "read a CSV file as objects", ex: [["Import-Csv people.csv | Where-Object Team -eq Ops", "Each line is an object now"]] });
def("ConvertTo-Html", "Property[]@0 Title Fragment?", (c) => {
  const N = c.p.Property?.map(str) ?? namesOf(c.input[0]);
  c.emit(`<html><head><title>${str(c.p.Title ?? "HTML TABLE")}</title></head><body>`);
  c.emit("<table>");
  c.emit("<tr>" + N.map((n) => `<th>${n}</th>`).join("") + "</tr>");
  for (const x of c.input) c.emit("<tr>" + N.map((n) => `<td>${str(member(x, n)).replace(/</g, "&lt;")}</td>`).join("") + "</tr>");
  c.emit("</table>");
  c.emit("</body></html>");
});
VIEWS["Microsoft.PowerShell.Commands.MatchInfo"] = { text: (o) => o.str() + "\n" };
def("Select-String", "Pattern[]@0! Path[]@1 SimpleMatch? CaseSensitive? NotMatch? Quiet? List? Context[] AllMatches? Recurse?", (c) => {
  const R2 = c.p.Pattern.map((p) => {
    const s = str(p);
    try {
      return new RegExp(c.p.SimpleMatch ? s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : s, (c.p.CaseSensitive ? "" : "i") + (c.p.AllMatches ? "g" : ""));
    } catch {
      throw err(`The string ${s} is not a valid regular expression: parsing "${s}" - Invalid pattern.`, "InvalidRegex", "InvalidArgument", "", "ArgumentException");
    }
  });
  let any = false;
  const go = (T, f) => {
    for (let i = 0; i < T.length; i++) {
      const hit = R2.map((r) => {
        r.lastIndex = 0;
        return r.exec(T[i]);
      }).find(Boolean);
      if (!hit === !c.p.NotMatch) continue;
      any = true;
      if (c.p.Quiet) return;
      const M = hit ? c.p.AllMatches ? [...T[i].matchAll(R2[0])] : [hit] : [];
      const [a, b] = (c.p.Context ?? [0]).map(Number);
      const pre = T.slice(Math.max(0, i - a), i), post = T.slice(i + 1, i + 1 + (b ?? a));
      c.emit(new PObj("Microsoft.PowerShell.Commands.MatchInfo", { IgnoreCase: !c.p.CaseSensitive, LineNumber: i + 1, Line: T[i], Filename: f ? basename(f) : "InputStream", Path: f ? toWin(f) : "InputStream", Pattern: str(c.p.Pattern[0]), Matches: M.map((m) => new PObj("System.Text.RegularExpressions.Match", { Success: true, Index: m.index, Length: m[0].length, Value: m[0], Groups: [...m].map((g, q) => new PObj("System.Text.RegularExpressions.Group", { Name: String(q), Value: g ?? "" })) }, { str: m[0] })) }, { str: () => {
        const h = (n, x, s) => `${f ? relp(c, f) + ":" + n + ":" : ""}${x}`;
        return a ? [...pre.map((x, q) => `  ${h(i - pre.length + q + 1, x)}`), `> ${h(i + 1, T[i])}`, ...post.map((x, q) => `  ${h(i + 2 + q, x)}`)].join("\n") : h(i + 1, T[i]);
      } }));
      if (c.p.List) return;
    }
  };
  if (c.p.Path) {
    for (const p of c.p.Path) for (const f of expand(c, str(p))) {
      const n = c.vfs.tryGet(f);
      if (n?.t === "d") continue;
      try {
        go(lines(c.vfs.read(f, c.who)), f);
        c.sh.note("read", f);
      } catch (e) {
        const x = c.sh.fsErr(e, f);
        c.fail(x.message, x.id, x.cat, x.target, x.ex);
      }
    }
  } else {
    const F = c.input.filter((x) => x instanceof PObj && /FileInfo/.test(x.tn[0]));
    if (F.length) {
      for (const x of F) try {
        go(lines(c.vfs.read(x.vp, c.who)), x.vp);
      } catch (e) {
        const y = c.sh.fsErr(e, x.vp);
        c.fail(y.message, y.id, y.cat, y.target, y.ex);
      }
    } else go(textLines(c.sh, c.input));
  }
  if (c.p.Quiet) c.emit(any);
}, { al: "sls", sum: "search text, also in files", ex: [['Select-String -Path *.log -Pattern "error"', "File, line number and line"], ["ipconfig | Select-String IPv4", "Search the output of a program"]] });
var relp = (c, f) => {
  const b = c.sh.loc.prov === "fs" ? c.sh.loc.p : "";
  return f.startsWith(b + "/") ? toWin("/x/" + f.slice(b.length + 1)).slice(3) : toWin(f);
};
function expand(c, s, { hidden = false } = {}) {
  const P = c.sh.path(s);
  if (P.prov !== "fs") return [P.p];
  if (!/[*?]|\[/.test(P.p)) return [P.p];
  const parts2 = P.p.split("/").filter(Boolean);
  let L = [""];
  for (const x of parts2) {
    const N = [];
    for (const b of L) {
      if (!/[*?[]/.test(x)) {
        if (c.vfs.exists(b + "/" + x)) N.push(b + "/" + x);
        continue;
      }
      let E = [];
      try {
        E = c.vfs.list(b || "/", c.who);
      } catch {
        continue;
      }
      const r = wild(x);
      for (const [k, n] of E) if (r.test(k) && (hidden || !n.attr?.includes("H"))) N.push(b + "/" + k);
    }
    L = N;
  }
  return L;
}
var FT = { cols: [{ h: "Mode", f: (o) => o.get("Mode") }, { h: "LastWriteTime", f: (o) => o.get("LastWriteTime") }, { h: "Length", f: (o) => o.has("Length") ? o.get("Length") : null }, { h: "Name", f: (o) => o.get("Name") }] };
var fileText = (L) => {
  let out = "", cur = null;
  for (const o of L) {
    const d = o.get("DirectoryName") ?? toWin(dirname(o.vp));
    if (d !== cur) {
      out += `${cur === null ? "\n\n" : "\n\n"}    Directory: ${d}


Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
`;
      cur = d;
    }
    const t = o.get("LastWriteTime");
    out += `${o.get("Mode")}        ${dfmt(t, "M/d/yyyy").padStart(10)}  ${dfmt(t, "h:mm tt").padStart(8)} ${(o.has("Length") ? String(o.get("Length")) : "").padStart(14)} ${o.get("Name")}
`;
  }
  return out + "\n\n";
};
VIEWS["System.IO.FileInfo"] = VIEWS["System.IO.DirectoryInfo"] = { ...FT, all: fileText, fl: ["Name", "Length", "CreationTime", "LastWriteTime", "LastAccessTime", "Mode", "Attributes"] };
var ATT = { D: "Directory", R: "ReadOnly", H: "Hidden", S: "System", A: "Archive", L: "ReparsePoint", E: "Encrypted" };
function fileObj(c, p, n) {
  const vfs = c.vfs;
  n ??= vfs.get(p);
  const d = n.t === "d", nm = p.split("/").length === 2 ? toWin(p) : basename(p);
  const at = () => (d ? "D" : "") + (n.attr ?? "");
  const time = (k) => D8(n[k] ?? n.m);
  const ext = !d && nm.includes(".") ? nm.slice(nm.lastIndexOf(".")) : "";
  const o = new PObj(d ? "System.IO.DirectoryInfo" : "System.IO.FileInfo", { Mode: lazy(() => (d ? "d" : "-") + (n.attr?.includes("A") && !d ? "a" : "-") + (n.attr?.includes("R") ? "r" : "-") + (n.attr?.includes("H") ? "h" : "-") + (n.attr?.includes("S") ? "s" : "-") + "-"), Name: nm, FullName: toWin(p), ...d ? { Parent: lazy(() => basename(dirname(p))), Exists: true, Root: "C:\\" } : { Length: lazy(() => vfs.size(n)), DirectoryName: toWin(dirname(p)), Extension: ext, IsReadOnly: lazy(() => !!n.attr?.includes("R")) }, BaseName: ext ? nm.slice(0, -ext.length) : nm, CreationTime: lazy(() => time("cr")), LastWriteTime: lazy(() => time("m")), LastAccessTime: lazy(() => time("m")), Attributes: lazy(() => [...at()].map((x) => ATT[x]).filter(Boolean).join(", ") || "Normal"), PSPath: "Microsoft.PowerShell.Core\\FileSystem::" + toWin(p) }, { str: () => c.sh?.fullStr ? toWin(p) : nm, set: { attributes: (v) => {
    n.attr = Object.entries(ATT).filter(([k, x]) => k !== "D" && str(v).toLowerCase().includes(x.toLowerCase())).map(([k]) => k).join("");
    vfs.changed("meta", p);
  }, isreadonly: (v) => {
    n.attr = (n.attr ?? "").replace("R", "") + (truthy(v) ? "R" : "");
    vfs.changed("meta", p);
  }, lastwritetime: (v) => {
    n.m = +toDate(v);
    vfs.changed("meta", p);
  }, creationtime: (v) => {
    n.cr = +toDate(v);
  } }, methods: { delete: () => {
    vfs.remove(p, c.who);
    return void 0;
  }, copyto: (q) => {
    vfs.copy(p, c.sh.fs(q), c.who);
    return void 0;
  }, moveto: (q) => {
    vfs.move(p, c.sh.fs(q), c.who);
    return void 0;
  } } });
  for (const k of ["attributes", "isreadonly", "lastwritetime", "creationtime"]) {
    const f = o.setters[k];
    o.setters[k] = (v) => {
      if (!vfs.can(n, "w", c.who)) throw err(`Exception setting "${k}": "Access to the path is denied."`, "ExceptionWhenSetting", "NotSpecified", "", "SetValueInvocationException");
      f(v);
    };
  }
  const S = o.set.bind(o);
  o.set = (k, v) => {
    const l = String(k).toLowerCase();
    if (o.setters[l]) {
      o.setters[l](v);
      return o;
    }
    return S(k, v);
  };
  o.vp = p;
  return o;
}
var RT = { String: "String", ExpandString: "ExpandString", DWord: "DWord", QWord: "QWord", Binary: "Binary", MultiString: "MultiString" };
var regKeyObj = (c, p) => {
  const k = c.reg.get(p);
  const full = regFull(c.reg.real(p) ?? p);
  const o = new PObj("Microsoft.Win32.RegistryKey", { Name: full, Property: [...k.vals.values()].map((v) => v.n || "(default)"), SubKeyCount: k.sub.size, ValueCount: k.vals.size, PSChildName: k.name, PSPath: "Microsoft.PowerShell.Core\\Registry::" + full, LastWriteTime: D8(k.m) }, { str: full, methods: { getvalue: (n) => k.vals.get(str(n).toLowerCase())?.d ?? null, getvaluenames: () => [...k.vals.values()].map((v) => v.n), getsubkeynames: () => [...k.sub.values()].map((v) => v.name) } });
  o.rp = p;
  return o;
};
var HF = { HKLM: "HKEY_LOCAL_MACHINE", HKCU: "HKEY_CURRENT_USER", HKU: "HKEY_USERS", HKCR: "HKEY_CLASSES_ROOT", HKCC: "HKEY_CURRENT_CONFIG" };
var regFull = (p) => String(p).replace(/^(HK\w+)/, (x) => HF[x] ?? x);
VIEWS["Microsoft.Win32.RegistryKey"] = { cols: [{ h: "Name", f: (o) => o.get("PSChildName") }, { h: "Property", f: (o) => o.get("Property").map((n) => `${n} : ${shortV(o, n)}`).join("; ") }], all: (L, w) => {
  let out = "", cur = null;
  for (const o of L) {
    const par = o.get("Name").replace(/\\[^\\]*$/, "");
    if (par !== cur) {
      out += `

    Hive: ${par}


Name                           Property
----                           --------
`;
      cur = par;
    }
    const P = o.get("Property");
    const m = Math.max(0, ...P.map((x) => x.length));
    out += (o.get("PSChildName").padEnd(30) + " " + (P.length ? P.map((n, i) => (i ? " ".repeat(31) : "") + `${n.padEnd(m)} : ${shortV(o, n)}`.slice(0, Math.max(40, w - 32))).join("\n") : "")).trimEnd() + "\n";
  }
  return out + "\n\n";
} };
var shortV = (o, n) => {
  const v = o.methods.getvalue(n === "(default)" ? "" : n);
  return Array.isArray(v) ? `{${v.slice(0, 4).join(", ")}${v.length > 4 ? "..." : ""}}` : str(v);
};
var regProps = (c, p, only) => {
  const k = c.reg.get(p);
  const o = custom({});
  for (const v of k.vals.values()) {
    const n = v.n || "(default)";
    if (!only || only.some((q) => wild(str(q)).test(n))) o.set(n, v.d);
  }
  const full = regFull(c.reg.real(p));
  if (only && !o.names().length) return null;
  o.set("PSPath", "Microsoft.PowerShell.Core\\Registry::" + full).set("PSParentPath", "Microsoft.PowerShell.Core\\Registry::" + full.replace(/\\[^\\]*$/, "")).set("PSChildName", k.name).set("PSDrive", p.split("\\")[0]).set("PSProvider", "Microsoft.PowerShell.Core\\Registry");
  o.tn = ["System.Management.Automation.PSCustomObject"];
  o.wideList = true;
  return o;
};
var nopath = (c, s) => c.fail(`Cannot find path '${shown(c, s)}' because it does not exist.`, "PathNotFound", "ObjectNotFound", shown(c, s), "ItemNotFoundException");
var shown = (c, s) => {
  const P = c.sh.path(s);
  return P.prov === "fs" ? P.unc ?? toWin(P.p) : P.prov === "reg" ? regShow(P.p).replace(/^(HK\w+:)$/, "$1\\") : str(s);
};
var caught = (c, f, p) => {
  try {
    return f();
  } catch (e) {
    if (e instanceof PSErr || e?.constructor?.name === "Stop") throw e;
    const x = c.sh.fsErr(e, p ?? e.path);
    c.fail(x.message, x.id, x.cat, x.target, x.ex);
    return void 0;
  }
};
var lp = "LiteralPath/PSPath/lp[]";
var pathsOf = (c, d = ["."]) => {
  const L = c.names("Path", "FullName", "PSPath");
  return L.length ? L : c.p.LiteralPath ? c.p.LiteralPath : c.piped ? [] : d;
};
def("Get-Location", "", (c) => c.emit(new PObj("System.Management.Automation.PathInfo", { Path: c.sh.locStr() }, { str: c.sh.locStr() })), { al: "gl pwd", sum: "show where you are" });
VIEWS["System.Management.Automation.PathInfo"] = { cols: ["Path"] };
var setLoc = (sh, P) => {
  sh.prev = sh.loc;
  sh.loc = P;
  if (P.prov === "fs") {
    sh.cwd = P.p;
  }
  sh.note("cwd", P.p);
};
def("Set-Location", "Path/LiteralPath@0 PassThru?", (c) => {
  const s = str(c.p.Path ?? one(c.names("Path")) ?? toWin(c.m.home));
  if (s === "-") {
    if (c.sh.prev) setLoc(c.sh, c.sh.prev);
    return;
  }
  const P = c.sh.path(/^[A-Za-z]:$/.test(s) ? s + "\\" : s);
  if (P.prov === "reg") {
    if (!c.reg.get(P.p)) return nopath(c, s);
    setLoc(c.sh, { prov: "reg", p: c.reg.real(P.p) });
    return;
  }
  if (P.prov !== "fs") {
    setLoc(c.sh, P);
    return;
  }
  const L = isWild(P.p) ? expand(c, s) : [P.p];
  const n = L[0] && c.vfs.tryGet(L[0]);
  if (P.drive && P.p.split("/").length === 2 && !n) {
    c.fail(`Cannot find drive. A drive with the name '${P.drive}' does not exist.`, "DriveNotFound", "ObjectNotFound", P.drive, "DriveNotFoundException");
    return;
  }
  if (!n || n.t !== "d") return nopath(c, s);
  if (!c.vfs.can(n, "r", c.who) && !c.vfs.can(n, "x", c.who)) {
    c.fail(`Access to the path '${toWin(L[0])}' is denied.`, "ItemUnauthorizedAccess", "PermissionDenied", toWin(L[0]), "UnauthorizedAccessException");
    return;
  }
  setLoc(c.sh, { prov: "fs", p: c.vfs.real(L[0]) });
}, { al: "cd chdir sl", sum: "go to another folder", ex: [["Set-Location C:\\Windows", "The long name of cd"], ["cd HKCU:\\Software", "The registry works like a drive"]] });
def("Push-Location", "Path@0", async (c) => {
  c.sh.stack.push(c.sh.loc);
  if (c.p.Path !== void 0) await CMDLETS["set-location"].f({ ...c, names: () => [], p: { Path: c.p.Path } });
}, { al: "pushd" });
def("Pop-Location", "", (c) => {
  const l = c.sh.stack.pop();
  if (l) setLoc(c.sh, l);
}, { al: "popd" });
def("Get-ChildItem", `Path/FullName/PSPath[]@0 ${lp} Filter@1 Include[] Exclude[] Recurse/s? Depth:int Force/f? Name? File/af? Directory/ad? Hidden/ah? ReadOnly/ar? System/as? Attributes`, async (c) => {
  for (const s0 of pathsOf(c)) {
    const s = str(s0);
    const P = c.sh.path(s);
    if (P.prov === "reg") {
      const k = c.reg.get(P.p);
      if (!k) {
        nopath(c, s);
        continue;
      }
      if (!c.reg.may(P.p, c.who)) {
        c.fail("Requested registry access is not allowed.", "System.Security.SecurityException", "PermissionDenied", shown(c, s), "SecurityException");
        continue;
      }
      const go = (p) => {
        for (const x of c.reg.get(p).sub.values()) {
          const q = p + "\\" + x.name;
          if (!c.reg.may(q, c.who)) {
            c.fail("Requested registry access is not allowed.", "System.Security.SecurityException", "PermissionDenied", regFull(q), "SecurityException");
            continue;
          }
          c.emit(c.p.Name ? x.name : regKeyObj(c, q));
          if (c.p.Recurse) go(q);
        }
      };
      go(P.p);
      c.sh.note("listed", P.p);
      continue;
    }
    if (P.prov === "env") {
      for (const [k, v] of Object.entries(c.sh.env).sort()) if (!P.p || wild(P.p).test(k)) c.emit(new PObj("System.Collections.DictionaryEntry", { Name: k, Value: v }));
      continue;
    }
    if (P.prov === "alias") {
      for (const [a, t] of Object.entries(ALIASES)) c.emit(new PObj("System.Management.Automation.AliasInfo", { CommandType: "Alias", Name: a, Definition: t }));
      continue;
    }
    if (P.prov === "var") {
      for (const [k, v] of c.sh.scopes[0]) c.emit(new PObj("System.Management.Automation.PSVariable", { Name: k, Value: v }));
      continue;
    }
    if (P.prov === "cert") {
      c.emit(new PObj("Microsoft.PowerShell.Commands.X509StoreLocation", { Location: "CurrentUser", StoreNames: ["My", "Root", "CA"] }));
      continue;
    }
    if (P.prov !== "fs") continue;
    const F = c.p.Filter !== void 0 && wild(str(c.p.Filter)), I = c.p.Include?.map((x) => wild(str(x))), X = c.p.Exclude?.map((x) => wild(str(x)));
    const A = c.p.Attributes && str(c.p.Attributes).toLowerCase();
    const want = (n2, x) => {
      const at = x.attr ?? "";
      if (at.includes("H") && !c.p.Force && !c.p.Hidden && !/hidden/.test(A ?? "")) return false;
      if (c.p.Hidden && !at.includes("H")) return false;
      if (c.p.ReadOnly && !at.includes("R")) return false;
      if (c.p.System && !at.includes("S")) return false;
      if (A && !A.split(/[,+]/).some((q) => at.includes({ hidden: "H", readonly: "R", system: "S", archive: "A" }[q.trim()] ?? "-") || q.trim() === "directory" && x.t === "d")) return false;
      if (c.p.File && x.t === "d") return false;
      if (c.p.Directory && x.t !== "d") return false;
      if (F && !F.test(n2)) return false;
      if (I && !I.some((r) => r.test(n2))) return false;
      if (X && X.some((r) => r.test(n2))) return false;
      return true;
    };
    const out = (p, x, base2) => c.emit(c.p.Name ? toWin("/x" + p.slice(base2.length)).slice(3) : fileObj(c, p, x));
    const deny = (p) => c.fail(`Access to the path '${toWin(p)}' is denied.`, "DirUnauthorizedAccessError", "PermissionDenied", toWin(p), "UnauthorizedAccessException");
    const walk = async (p, depth, base2) => {
      await c.sh.breathe();
      let L;
      try {
        L = c.vfs.list(p, c.who);
      } catch {
        deny(p);
        return;
      }
      L.sort((a, b) => a[1].t === "d" === (b[1].t === "d") ? cmp(a[0], b[0]) : a[1].t === "d" ? -1 : 1);
      for (const [n2, x] of L) if (want(n2, x)) out(p + "/" + n2, x, base2);
      if (c.p.Recurse || c.p.Depth !== void 0) {
        if (depth < (c.p.Depth ?? Infinity)) {
          for (const [n2, x] of L) if (x.t === "d" && (c.p.Force || !x.attr?.includes("H"))) await walk(p + "/" + n2, depth + 1, base2);
        }
      }
    };
    let base = P.p;
    if (isWild(P.p)) {
      if (c.p.Recurse) {
        const w = basename(P.p);
        const d = dirname(P.p);
        if (!c.vfs.exists(d)) {
          nopath(c, s);
          continue;
        }
        const r = wild(w);
        const go = async (p) => {
          await c.sh.breathe();
          let L;
          try {
            L = c.vfs.list(p, c.who);
          } catch {
            deny(p);
            return;
          }
          for (const [n2, x] of L) if (r.test(n2) && want(n2, x)) out(p + "/" + n2, x, d);
          for (const [n2, x] of L) if (x.t === "d") await go(p + "/" + n2);
        };
        await go(d);
        continue;
      }
      for (const q of expand(c, s, { hidden: c.p.Force || c.p.Hidden })) {
        const x = c.vfs.get(q);
        if (want(basename(q), x)) out(q, x, dirname(q));
      }
      continue;
    }
    let n;
    try {
      n = c.vfs.get(P.p, { who: c.who });
      base = c.vfs.real(P.p);
    } catch {
      if (P.drive && !c.vfs.exists("/" + P.drive)) {
        c.fail(`Cannot find drive. A drive with the name '${P.drive}' does not exist.`, "DriveNotFound", "ObjectNotFound", P.drive, "DriveNotFoundException");
        continue;
      }
      nopath(c, s);
      continue;
    }
    if (n.t !== "d") {
      out(base, n, dirname(base));
      continue;
    }
    if (!c.vfs.can(n, "r", c.who)) {
      deny(P.p);
      continue;
    }
    await walk(base, 0, base);
    c.sh.note("listed", base);
  }
}, { al: "dir gci ls", sum: "list files, folders or registry keys", ex: [["Get-ChildItem -Force", "Hidden files too"], ["Get-ChildItem C:\\Users -Recurse -Filter *.txt", "Search all folders below"], ["Get-ChildItem HKCU:\\Software", "Keys in the registry"]] });
def("Get-Item", `Path/FullName/PSPath[]@0! ${lp} Force? Stream[]`, (c) => {
  for (const s of pathsOf(c, [])) {
    const P = c.sh.path(s);
    if (P.prov === "reg") {
      if (!c.reg.get(P.p)) nopath(c, s);
      else c.emit(regKeyObj(c, P.p));
      continue;
    }
    if (P.prov === "env") {
      const v = c.sh.getEnv(P.p);
      if (v === null) nopath(c, s);
      else c.emit(new PObj("System.Collections.DictionaryEntry", { Name: P.p, Value: v }));
      continue;
    }
    const L = expand(c, str(s), { hidden: c.p.Force }).filter((p) => c.vfs.exists(p));
    if (!L.length && !isWild(str(s))) {
      nopath(c, s);
      continue;
    }
    for (const p of L) {
      const n = c.vfs.get(p);
      if (n.attr?.includes("H") && !c.p.Force) {
        c.fail(`Could not find item ${toWin(p)}.`, "ItemNotFound", "ObjectNotFound", toWin(p), "IOException");
        continue;
      }
      if (c.p.Stream) {
        for (const [k, v] of [[":$DATA", n.data], ...Object.entries(n.ads ?? {})]) if (c.p.Stream.some((q) => wild(str(q)).test(k))) c.emit(new PObj("Microsoft.PowerShell.Commands.AlternateStreamData", { FileName: toWin(p), Stream: k, Length: v.length }));
        c.sh.note("streams", p);
        continue;
      }
      c.emit(fileObj(c, c.vfs.real(p), n));
    }
  }
}, { al: "gi", sum: "get one file, folder or key", ex: [["Get-Item setup.exe -Stream *", "Show hidden streams of a file"]] });
def("Test-Path", `Path/FullName/PSPath[]@0! ${lp} PathType`, (c) => {
  for (const s of pathsOf(c, [])) {
    const P = c.sh.path(s);
    if (P.prov === "reg") {
      c.emit(!!c.reg.get(P.p));
      continue;
    }
    if (P.prov === "env") {
      c.emit(c.sh.getEnv(P.p) !== null);
      continue;
    }
    const L = expand(c, str(s), { hidden: true }).filter((p) => c.vfs.exists(p));
    const t = str(c.p.PathType ?? "Any").toLowerCase();
    c.emit(L.some((p) => t === "any" || t === "container" === (c.vfs.get(p).t === "d")));
  }
}, { sum: "does this path exist?", ex: [["Test-Path C:\\Temp", "True or False"]] });
def("Resolve-Path", "Path/FullName[]@0! Relative?", (c) => {
  for (const s of pathsOf(c, [])) {
    const L = expand(c, str(s)).filter((p) => c.vfs.exists(p));
    if (!L.length) nopath(c, s);
    for (const p of L) c.emit(new PObj("System.Management.Automation.PathInfo", { Path: toWin(c.vfs.real(p)) }, { str: toWin(c.vfs.real(p)) }));
  }
}, { al: "rvpa" });
def("Join-Path", "Path@0! ChildPath@1!", (c) => c.emit(str(c.p.Path).replace(/[\\/]$/, "") + "\\" + str(c.p.ChildPath).replace(/^[\\/]/, "")), { sum: "put two parts of a path together" });
def("Split-Path", "Path@0! Leaf? Parent? Extension? LeafBase? Qualifier? NoQualifier?", (c) => {
  for (const s0 of c.names("Path")) {
    const s = str(s0);
    const i = s.lastIndexOf("\\");
    const l = s.slice(i + 1);
    c.emit(c.p.Leaf ? l : c.p.Extension ? l.includes(".") ? l.slice(l.lastIndexOf(".")) : "" : c.p.LeafBase ? l.replace(/\.[^.]*$/, "") : c.p.Qualifier ? s.slice(0, 2) : i <= 2 ? s.slice(0, 3) : s.slice(0, i));
  }
}, { sum: "take a part of a path" });
def("New-Item", "Path@0 Name@1 ItemType/Type Value Force? Target", (c) => {
  const s = c.p.Name !== void 0 ? str(c.p.Path ?? ".").replace(/\\$/, "") + "\\" + str(c.p.Name) : str(c.p.Path ?? "");
  if (!s) throw err("The path is not of a legal form.", "NewItemIOError", "InvalidArgument", "", "ArgumentException");
  for (const q of Array.isArray(c.p.Path) && c.p.Name === void 0 ? c.p.Path : [s]) {
    const P = c.sh.path(q);
    const t = str(c.p.ItemType ?? "File").toLowerCase();
    if (P.prov === "reg") {
      if (c.reg.get(P.p) && !c.p.Force) {
        c.fail("A key in this path already exists.", "System.IO.IOException", "ResourceExists", "", "IOException");
        continue;
      }
      if (!c.reg.get(P.p.replace(/\\[^\\]*$/, "")) && !c.p.Force) {
        c.fail("The registry key at the specified path does not exist.", "System.ArgumentException", "InvalidArgument", regFull(P.p), "ArgumentException");
        continue;
      }
      if (!c.may(regShow(P.p), "Create Key")) continue;
      caught(c, () => {
        c.reg.make(P.p, c.who);
        if (c.p.Value !== void 0) c.reg.set(P.p, "", c.p.Value, "String", c.who);
        c.emit(regKeyObj(c, P.p));
      }, P.p);
      continue;
    }
    if (P.prov === "env") {
      c.sh.setEnv(P.p, c.p.Value ?? "");
      continue;
    }
    if (!c.may(toWin(P.p), t.startsWith("d") ? "Create Directory" : "Create File")) continue;
    caught(c, () => {
      if (/^(d|dir|directory)$/.test(t)) {
        if (c.vfs.exists(P.p)) {
          if (!c.p.Force) throw new FSErr("EEXIST", P.p);
        } else c.vfs.mkdir(P.p, c.who, { parents: true });
      } else if (/symbolic|junction|hard/.test(t)) {
        c.vfs.put(P.p, { type: "l", target: c.sh.fs(c.p.Target ?? c.p.Value) });
      } else {
        if (c.vfs.exists(P.p) && !c.p.Force) {
          c.fail(`The file '${toWin(P.p)}' already exists.`, "NewItemIOError", "WriteError", toWin(P.p), "IOException");
          return;
        }
        if (!c.vfs.exists(dirname(P.p)) && !c.p.Force) {
          c.fail(`Could not find a part of the path '${toWin(P.p)}'.`, "NewItemIOError", "WriteError", toWin(P.p), "DirectoryNotFoundException");
          return;
        }
        if (c.p.Force && !c.vfs.exists(dirname(P.p))) c.vfs.mkdir(dirname(P.p), c.who, { parents: true });
        c.vfs.write(P.p, c.p.Value !== void 0 ? str(c.p.Value) : "", c.who);
        c.sh.note("wrote", P.p);
      }
      c.emit(fileObj(c, P.p));
    }, P.p);
  }
}, { al: "ni", sum: "make a file, a folder or a registry key", ex: [["New-Item report.txt", "An empty file"], ["New-Item -ItemType Directory backup", "A folder. mkdir does the same"]] });
def("mkdir", "Path[]@0! Name@1 Force?", (c) => {
  for (const s of c.names("Path")) {
    const p = c.sh.fs(s);
    caught(c, () => {
      if (c.vfs.exists(p) && !c.p.Force) throw new FSErr("EEXIST", p);
      c.vfs.mkdir(p, c.who, { parents: true });
      c.emit(fileObj(c, p));
    }, p);
  }
}, { al: "md", sum: "make a folder" });
var dest = (c, src, d) => {
  const p = c.sh.fs(d);
  return c.vfs.tryGet(p)?.t === "d" ? p + "/" + basename(src) : p;
};
def("Copy-Item", `Path/FullName/PSPath[]@0! ${lp} Destination@1 Recurse? Force? PassThru? Filter Container? Exclude[]`, (c) => {
  for (const s of pathsOf(c, [])) {
    const P = c.sh.path(s);
    if (P.prov === "reg") {
      const D = c.sh.path(c.p.Destination).p;
      for (const [q, k] of [...c.reg.walk(P.p)]) {
        const t = D + q.slice(c.reg.real(P.p).length);
        caught(c, () => {
          c.reg.make(t, c.who);
          for (const v of k.vals.values()) c.reg.set(t, v.n, v.d, v.t, c.who);
        }, t);
      }
      continue;
    }
    const L = expand(c, str(s), { hidden: c.p.Force }).filter((p) => c.vfs.exists(p));
    if (!L.length) {
      if (!isWild(str(s))) nopath(c, s);
      continue;
    }
    for (const p of L) {
      if (c.p.Exclude?.some((x) => wild(str(x)).test(basename(p)))) continue;
      const q = dest(c, p, c.p.Destination ?? ".");
      if (!c.may(`Item: ${toWin(p)} Destination: ${toWin(q)}`, "Copy File")) continue;
      caught(c, () => {
        const n = c.vfs.get(p);
        if (n.t === "d") {
          if (c.p.Recurse) c.vfs.copy(p, q, c.who);
          else if (!c.vfs.exists(q)) c.vfs.mkdir(q, c.who);
        } else {
          if (q === p) {
            c.fail(`Cannot overwrite the item ${toWin(p)} with itself.`, "CopyError", "WriteError", toWin(p), "IOException");
            return;
          }
          c.vfs.copy(p, q, c.who);
        }
        c.sh.note("wrote", q);
        if (c.p.PassThru) c.emit(fileObj(c, q));
      }, p);
    }
  }
}, { al: "copy cp cpi", sum: "copy files and folders", ex: [["Copy-Item notes.txt D:\\", "One file"], ["Copy-Item project backup -Recurse", "A folder with everything in it"]] });
def("Move-Item", `Path/FullName/PSPath[]@0! ${lp} Destination@1! Force? PassThru?`, (c) => {
  for (const s of pathsOf(c, [])) {
    const L = expand(c, str(s)).filter((p) => c.vfs.exists(p));
    if (!L.length) {
      nopath(c, s);
      continue;
    }
    for (const p of L) {
      const q = dest(c, p, c.p.Destination);
      if (!c.may(`Item: ${toWin(p)} Destination: ${toWin(q)}`, "Move File")) continue;
      if (c.vfs.exists(q) && !c.p.Force) {
        c.fail("Cannot create a file when that file already exists.", "MoveFileInfoItemIOError", "WriteError", toWin(p), "IOException");
        continue;
      }
      caught(c, () => {
        if (c.vfs.exists(q)) c.vfs.remove(q, c.who, { force: true });
        c.vfs.move(p, q, c.who);
        if (c.p.PassThru) c.emit(fileObj(c, q));
      }, p);
    }
  }
}, { al: "move mv mi", sum: "move files and folders" });
def("Rename-Item", "Path/FullName/PSPath@0! NewName@1! Force? PassThru?", async (c) => {
  for (const s of c.p.Path !== void 0 ? [c.p.Path] : c.input) {
    const P = s instanceof PObj && s.vp ? { prov: "fs", p: s.vp } : c.sh.path(s);
    let nn = c.p.NewName;
    if (nn instanceof SB) nn = one(await c.sh.call(nn, [], s));
    if (P.prov === "reg") {
      const par = P.p.replace(/\\[^\\]*$/, "");
      caught(c, () => {
        const k = c.reg.get(P.p);
        if (!k) throw new FSErr("ENOENT", P.p);
        if (!c.reg.may(P.p, c.who, true)) throw new FSErr("EACCES", P.p);
        const g = c.reg.get(par);
        g.sub.delete(k.name.toLowerCase());
        k.name = str(nn);
        g.sub.set(k.name.toLowerCase(), k);
      }, P.p);
      continue;
    }
    if (!c.vfs.exists(P.p)) {
      nopath(c, s);
      continue;
    }
    const q = dirname(P.p) + "/" + str(nn);
    if (c.vfs.exists(q) && q.toLowerCase() !== P.p.toLowerCase()) {
      c.fail("Cannot create a file when that file already exists.", "RenameItemIOError", "WriteError", toWin(P.p), "IOException");
      continue;
    }
    caught(c, () => {
      c.vfs.move(P.p, q, c.who);
      if (c.p.PassThru) c.emit(fileObj(c, q));
    }, P.p);
  }
}, { al: "ren rni", sum: "give a file another name", ex: [["Rename-Item old.txt new.txt", ""], ['Get-ChildItem *.jpeg | Rename-Item -NewName { $_.Name -replace "jpeg$", "jpg" }', "Many at once"]] });
def("Remove-Item", `Path/FullName/PSPath[]@0! ${lp} Recurse/r? Force/f? Filter Include[] Exclude[] Stream`, async (c) => {
  for (const s of pathsOf(c, [])) {
    const P = c.sh.path(s);
    if (P.prov === "reg") {
      const k = c.reg.get(P.p);
      if (!k) {
        nopath(c, s);
        continue;
      }
      if (!c.may(regShow(P.p), "Remove Key")) continue;
      if (k.sub.size && !c.p.Recurse && !await yes(c, `The item at ${regShow(P.p)} has children and the Recurse parameter was not specified. If you continue,
all children will be removed with the item. Are you sure you want to continue?`)) continue;
      caught(c, () => c.reg.del(P.p, c.who), P.p);
      continue;
    }
    if (P.prov === "env") {
      c.sh.setEnv(P.p, null);
      continue;
    }
    if (P.prov === "var") {
      c.sh.scopes[0].delete(P.p.toLowerCase());
      continue;
    }
    const L = expand(c, str(s), { hidden: c.p.Force }).filter((p) => c.vfs.exists(p));
    if (!L.length) {
      if (!isWild(str(s))) nopath(c, s);
      continue;
    }
    for (const p of L) {
      if (c.p.Exclude?.some((x) => wild(str(x)).test(basename(p)))) continue;
      const n = c.vfs.get(p);
      if (c.p.Stream !== void 0) {
        delete n.ads?.[str(c.p.Stream)];
        c.vfs.changed("meta", p);
        continue;
      }
      if (!c.may(toWin(p), n.t === "d" ? "Remove Directory" : "Remove File")) continue;
      if (/^\/C(\/Windows|\/Windows\/System32)?$/i.test(p)) {
        c.sh.note("egg", "rmwindows");
        c.fail(`Remove-Item : Access to the path '${toWin(p)}' is denied. (Nice try. This simulator keeps its Windows.)`, "RemoveItemUnauthorizedAccessError", "PermissionDenied", toWin(p), "UnauthorizedAccessException");
        continue;
      }
      if (n.t === "d" && n.c.size && !c.p.Recurse && !await yes(c, `The item at ${toWin(p)} has children and the Recurse parameter was not specified. If you continue,
all children will be removed with the item. Are you sure you want to continue?`)) continue;
      if (n.attr?.includes("R") && !c.p.Force) {
        c.fail(`Cannot remove item ${toWin(p)}: You do not have sufficient access rights to perform this operation.`, "RemoveFileSystemItemUnAuthorizedAccess", "PermissionDenied", toWin(p), "IOException");
        continue;
      }
      caught(c, () => c.vfs.remove(p, c.who, { recursive: true, force: c.p.Force }), p);
    }
  }
}, { al: "del erase rd ri rm rmdir", sum: "delete files, folders or keys", ex: [["Remove-Item old.txt", "There is no recycle bin"], ["Remove-Item temp -Recurse -WhatIf", "Only show what would happen"]] });
var yes = async (c, t) => {
  c.sh.flush();
  c.sh.write(`
Confirm
${t}
`);
  const a = await c.term.ask('[Y] Yes  [A] Yes to All  [N] No  [L] No to All  [S] Suspend  [?] Help (default is "Y"): ');
  return !/^[nls]/i.test(a.trim());
};
def("Get-Content", `Path/FullName/PSPath[]@0! ${lp} TotalCount/First/Head:int Tail/Last:int Raw? Wait? Encoding Stream Force? Delimiter`, async (c) => {
  for (const s of pathsOf(c, [])) {
    const L = expand(c, str(s), { hidden: true });
    if (!L.length) {
      nopath(c, s);
      continue;
    }
    for (const p of L) {
      const n = c.vfs.tryGet(p);
      if (!n) {
        nopath(c, s);
        continue;
      }
      if (n.t === "d") {
        c.fail(`Access to the path '${toWin(p)}' is denied.`, "GetContentReaderUnauthorizedAccessError", "PermissionDenied", toWin(p), "UnauthorizedAccessException");
        continue;
      }
      if (c.p.Stream !== void 0) {
        const t2 = n.ads?.[Object.keys(n.ads).find((k) => k.toLowerCase() === str(c.p.Stream).toLowerCase())];
        if (t2 === void 0) {
          c.fail(`Could not open the alternate data stream '${str(c.p.Stream)}' of the file '${toWin(p)}'.`, "GetContentReaderFileNotFoundError", "ObjectNotFound", toWin(p), "FileNotFoundException");
          continue;
        }
        c.sh.note("stream-read", str(c.p.Stream));
        lines(t2).forEach((l) => c.emit(l));
        continue;
      }
      const t = caught(c, () => c.vfs.read(p, c.who), p);
      if (t === void 0) continue;
      c.sh.note("read", c.vfs.real(p));
      if (/^byte$/i.test(str(c.p.Encoding ?? ""))) {
        [...toBytes(n)].slice(0, c.p.TotalCount ?? 4096).forEach((b) => c.emit(b));
        continue;
      }
      if (c.p.Raw) {
        c.emit(t);
        continue;
      }
      let T = lines(t);
      if (c.p.TotalCount !== void 0) T = T.slice(0, c.p.TotalCount);
      if (c.p.Tail !== void 0) T = c.p.Tail ? T.slice(-c.p.Tail) : [];
      T.forEach((l) => c.emit(l));
      if (c.p.Wait) {
        let k = t.length;
        for (; ; ) {
          await c.wait(500);
          const now = c.vfs.read(p, c.who);
          if (now.length > k) {
            lines(now.slice(k)).forEach((l) => c.emit(l));
            k = now.length;
          }
        }
      }
    }
  }
}, { al: "cat gc type", sum: "show the content of a file", ex: [["Get-Content log.txt -Tail 10", "The last ten lines"], ["Get-Content log.txt -Wait", "Follow it. Ctrl+C stops"]] });
var setC = (append) => (c) => {
  const v = c.p.Value !== void 0 ? arr(c.p.Value) : c.input;
  for (const s of arr(c.p.Path)) {
    const p = c.sh.fs(s);
    if (!c.may(toWin(p), append ? "Add Content" : "Set Content")) continue;
    caught(c, () => {
      if (c.p.Stream !== void 0) {
        const n = c.vfs.get(p);
        if (!c.vfs.can(n, "w", c.who)) throw new FSErr("EACCES", p);
        (n.ads ??= {})[str(c.p.Stream)] = v.map(str).join("\n") + "\n";
        c.sh.note("stream-wrote", str(c.p.Stream));
        return;
      }
      let t = v.map(str).join("\n") + (c.p.NoNewline ? "" : "\n");
      const old = append && c.vfs.tryGet(p)?.data;
      if (append && old && !old.endsWith("\n")) t = "\n" + t;
      c.vfs.write(p, t, c.who, { append });
      c.sh.note("wrote", p);
      if (c.p.PassThru) v.forEach((x) => c.emit(x));
    }, p);
  }
};
def("Set-Content", "Path/FullName[]@0! Value[]@1 Force? NoNewline? Encoding Stream PassThru?", setC(false), { al: "sc", sum: "replace the content of a file", ex: [['Set-Content note.txt "Hello"', ""]] });
def("Add-Content", "Path/FullName[]@0! Value[]@1 Force? NoNewline? Encoding Stream PassThru?", setC(true), { al: "ac", sum: "add lines to the end of a file" });
def("Clear-Content", "Path/FullName[]@0! Force?", (c) => c.names("Path").forEach((s) => {
  const p = c.sh.fs(s);
  caught(c, () => {
    if (!c.vfs.exists(p)) throw new FSErr("ENOENT", p);
    c.vfs.write(p, "", c.who);
  }, p);
}), { al: "clc", sum: "empty a file" });
def("Invoke-Item", "Path[]@0!", (c) => c.names("Path").forEach((s) => {
  const p = c.sh.fs(s);
  if (!c.vfs.exists(p)) return nopath(c, s);
  c.m.openPath?.(p);
}), { al: "ii", sum: "open a file with its program" });
def("Get-ItemProperty", `Path/PSPath/FullName[]@0! ${lp} Name[]@1`, (c) => {
  for (const s of pathsOf(c, [])) {
    const P = c.sh.path(s);
    if (P.prov === "fs") {
      for (const p of expand(c, str(s)).filter((q) => c.vfs.exists(q))) c.emit(fileObj(c, p));
      if (!c.vfs.exists(P.p) && !isWild(P.p)) nopath(c, s);
      continue;
    }
    let L = [P.p];
    if (/\*/.test(P.p)) {
      const par = P.p.replace(/\\[^\\]*$/, "");
      const r = wild(P.p.split("\\").at(-1));
      L = [...c.reg.get(par)?.sub.values() ?? []].filter((k) => r.test(k.name)).map((k) => par + "\\" + k.name);
    }
    for (const p of L) {
      if (!c.reg.get(p)) {
        nopath(c, s);
        continue;
      }
      if (!c.reg.may(p, c.who)) {
        c.fail("Requested registry access is not allowed.", "System.Security.SecurityException", "PermissionDenied", regFull(p), "SecurityException");
        continue;
      }
      const o = regProps(c, p, c.p.Name);
      c.sh.note("regread", c.reg.real(p));
      if (!o) {
        if (!/\*/.test(P.p)) c.fail(`Property ${str(c.p.Name[0])} does not exist at path ${regFull(p)}.`, "System.Management.Automation.PSArgumentException", "InvalidArgument", str(c.p.Name[0]), "PSArgumentException");
        continue;
      }
      c.emit(o);
    }
  }
}, { al: "gp", sum: "read the values of a registry key", ex: [["Get-ItemProperty HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run", "Programs that start with you"]] });
def("Get-ItemPropertyValue", "Path@0! Name@1!", (c) => {
  const p = c.sh.path(c.p.Path).p;
  if (!c.reg.get(p)) return nopath(c, c.p.Path);
  const v = c.reg.val(p, str(c.p.Name));
  if (v === void 0) {
    c.fail(`Property ${str(c.p.Name)} does not exist at path ${regFull(p)}.`, "System.Management.Automation.PSArgumentException", "InvalidArgument", str(c.p.Name), "PSArgumentException");
    return;
  }
  c.emit(v);
}, { al: "gpv" });
var regSet = (must) => (c) => {
  const P = c.sh.path(c.p.Path ?? one(c.names("Path")));
  if (P.prov === "fs") {
    const n = c.vfs.tryGet(P.p);
    if (!n) return nopath(c, c.p.Path);
    const o = fileObj(c, P.p, n);
    o.set(str(c.p.Name), c.p.Value);
    return;
  }
  if (!c.reg.get(P.p)) return nopath(c, c.p.Path);
  const has = c.reg.get(P.p).vals.has(str(c.p.Name).toLowerCase());
  if (must && has && !c.p.Force) {
    c.fail("The property already exists.", "System.IO.IOException", "ResourceExists", regFull(P.p), "IOException");
    return;
  }
  const t = Object.keys(RT).find((k) => k.toLowerCase() === str(c.p.PropertyType ?? "").toLowerCase());
  if (!c.may(`Item: ${regFull(P.p)} Property: ${str(c.p.Name)}`, "Set Property")) return;
  let v = c.p.Value ?? (t && /Word/.test(t) ? 0 : "");
  const T = t ?? c.reg.get(P.p).vals.get(str(c.p.Name).toLowerCase())?.t;
  if (T && /Word/.test(T)) v = toNum(v);
  else if (T === "MultiString") v = arr(v).map(str);
  else if (typeof v !== "number" && !Array.isArray(v)) v = str(v);
  caught(c, () => {
    c.reg.set(P.p, str(c.p.Name), v, T, c.who);
    if (must) c.emit(regProps(c, P.p, [str(c.p.Name)]));
  }, P.p);
};
def("Set-ItemProperty", "Path/PSPath/FullName@0! Name@1! Value@2 PropertyType/Type Force?", regSet(false), { al: "sp", sum: "change a value in the registry", ex: [["Set-ItemProperty HKCU:\\Software\\Demo -Name Colour -Value blue", ""]] });
def("New-ItemProperty", "Path/PSPath@0! Name@1! Value@2 PropertyType/Type Force?", regSet(true), { sum: "add a value to a registry key", ex: [["New-ItemProperty HKCU:\\Software\\Demo -Name Count -Value 5 -PropertyType DWord", "DWord is a number"]] });
def("Remove-ItemProperty", "Path/PSPath@0! Name[]@1! Force?", (c) => {
  const P = c.sh.path(c.p.Path);
  if (!c.reg.get(P.p)) return nopath(c, c.p.Path);
  for (const n of c.p.Name) {
    if (!c.may(`Item: ${regFull(P.p)} Property: ${str(n)}`, "Remove Property")) continue;
    const r = caught(c, () => c.reg.delVal(P.p, str(n), c.who), P.p);
    if (r === false) c.fail(`Property ${str(n)} does not exist at path ${regFull(P.p)}.`, "System.Management.Automation.PSArgumentException", "InvalidArgument", str(n), "PSArgumentException");
  }
}, { al: "rp", sum: "delete a value from the registry" });
def("Get-PSDrive", "Name[]@0 PSProvider", (c) => {
  const v = c.m.sys.volumes;
  for (const d of Object.keys(v)) c.emit(new PObj("System.Management.Automation.PSDriveInfo", { Name: d, "Used (GB)": +(v[d].used / 1024 ** 3).toFixed(2), "Free (GB)": +((v[d].size - v[d].used) / 1024 ** 3).toFixed(2), Provider: "FileSystem", Root: d + ":\\" }));
  for (const [n, p, r] of [["Alias", "Alias", ""], ["Cert", "Certificate", "\\"], ["Env", "Environment", ""], ["Function", "Function", ""], ["HKCU", "Registry", "HKEY_CURRENT_USER"], ["HKLM", "Registry", "HKEY_LOCAL_MACHINE"], ["Variable", "Variable", ""]]) c.emit(new PObj("System.Management.Automation.PSDriveInfo", { Name: n, "Used (GB)": null, "Free (GB)": null, Provider: p, Root: r }));
}, { al: "gdr", sum: "list the drives, also those that are not disks" });
VIEWS["System.Management.Automation.PSDriveInfo"] = { cols: ["Name", "Used (GB)", "Free (GB)", "Provider", "Root"] };
var hashes = { SHA256: "SHA-256", SHA1: "SHA-1", SHA512: "SHA-512", SHA384: "SHA-384" };
var hashOf = async (n, a = "SHA256") => {
  const B = toBytes(n);
  if (a === "MD5") return md5(B).toUpperCase();
  return [...new Uint8Array(await crypto.subtle.digest(hashes[a], B))].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
};
def("Get-FileHash", `Path/FullName/PSPath[]@0! ${lp} Algorithm`, async (c) => {
  const a = str(c.p.Algorithm ?? "SHA256").toUpperCase();
  if (a !== "MD5" && !hashes[a]) throw err(`Cannot validate argument on parameter 'Algorithm'. The argument "${a}" does not belong to the set "SHA1,SHA256,SHA384,SHA512,MACTripleDES,MD5,RIPEMD160".`, "ParameterArgumentValidationError", "InvalidData", "", "ParameterBindingValidationException");
  for (const s of pathsOf(c, [])) for (const p of expand(c, str(s))) {
    const n = c.vfs.tryGet(p);
    if (!n) {
      nopath(c, s);
      continue;
    }
    if (n.t === "d") continue;
    if (caught(c, () => c.vfs.read(p, c.who), p) === void 0) continue;
    c.emit(new PObj("Microsoft.Powershell.Utility.FileHash", { Algorithm: a, Hash: await hashOf(n, a), Path: toWin(c.vfs.real(p)) }));
    c.sh.note("hashed", p);
  }
}, { sum: "calculate the fingerprint of a file", ex: [["Get-FileHash setup.exe", "SHA-256"]] });
VIEWS["Microsoft.Powershell.Utility.FileHash"] = { cols: ["Algorithm", "Hash", "Path"] };
def("Unblock-File", "Path/FullName[]@0!", (c) => c.names("Path").forEach((s) => expand(c, str(s)).forEach((p) => caught(c, () => {
  const n = c.vfs.get(p);
  if (n.ads) delete n.ads["Zone.Identifier"];
  c.vfs.changed("meta", p);
  c.sh.note("unblocked", p);
}, p))), { sum: "trust a file from the internet" });
VIEWS["System.Management.Automation.Signature"] = { cols: ["SignerCertificate", "Status", "Path"] };
def("Get-AuthenticodeSignature", "FilePath/Path/FullName[]@0!", (c) => {
  for (const s of c.names("FilePath", "FullName")) for (const p of expand(c, str(s))) {
    const n = c.vfs.tryGet(p);
    if (!n) {
      nopath(c, s);
      continue;
    }
    c.emit(new PObj("System.Management.Automation.Signature", { SignerCertificate: n.pub ? `CN=${n.pub}` : null, Status: n.pub ? n.badsig ? "HashMismatch" : "Valid" : "NotSigned", StatusMessage: n.pub ? "Signature verified." : `The file ${toWin(p)} is not digitally signed.`, Path: basename(p) }));
    c.sh.note("signature", p);
  }
}, { sum: "who made this program, and was it changed?", ex: [["Get-AuthenticodeSignature C:\\Windows\\explorer.exe", ""]] });
def("Compress-Archive", "Path[]@0! DestinationPath@1! Force? Update?", (c) => {
  const d = c.sh.fs(/\.zip$/i.test(str(c.p.DestinationPath)) ? c.p.DestinationPath : str(c.p.DestinationPath) + ".zip");
  if (c.vfs.exists(d) && !c.p.Force) {
    c.fail(`The archive file ${toWin(d)} already exists. Use the -Update parameter to update the existing archive file or use the -Force parameter to overwrite the existing archive file.`, "ArchiveFileExists", "InvalidArgument", toWin(d), "IOException");
    return;
  }
  const E = [];
  for (const s of c.names("Path")) for (const p of expand(c, str(s))) {
    if (!c.vfs.exists(p)) {
      nopath(c, s);
      return;
    }
    for (const x of c.vfs.descend(p, c.who)) if (x.node.t === "f") E.push([basename(p) + x.path.slice(p.length), x.node.data, x.node.bin]);
  }
  caught(c, () => {
    c.vfs.write(d, "PKSIMZIP" + JSON.stringify(E), c.who, { bin: true });
    c.sh.note("zipped", d);
  }, d);
}, { sum: "pack files into a zip" });
def("Expand-Archive", "Path@0! DestinationPath@1 Force?", (c) => {
  const s = c.sh.fs(c.p.Path);
  const n = c.vfs.tryGet(s);
  if (!n) return nopath(c, c.p.Path);
  const d = c.sh.fs(c.p.DestinationPath ?? str(c.p.Path).replace(/\.zip$/i, ""));
  const m = /^PK\x03\x04SIMZIP([\s\S]*)$/.exec(n.data);
  if (!m) {
    c.fail("End of Central Directory record could not be found.", "InvalidDataException", "InvalidData", "", "InvalidDataException");
    return;
  }
  caught(c, () => {
    c.vfs.mkdir(d, c.who, { parents: true });
    for (const [f, t, b] of JSON.parse(m[1])) {
      const q = d + "/" + f;
      c.vfs.mkdir(dirname(q), c.who, { parents: true });
      const x = c.vfs.write(q, t, c.who, { bin: b });
      if (n.ads) x.ads = { ...n.ads };
    }
    c.sh.note("unzipped", d);
  }, d);
}, { sum: "unpack a zip" });
var RN = { F: "FullControl", M: "Modify, Synchronize", RX: "ReadAndExecute, Synchronize", R: "Read, Synchronize", W: "Write, Synchronize" };
var RB = { fullcontrol: "F", modify: "M", readandexecute: "RX", read: "R", write: "W" };
var aceObj = (e) => new PObj("System.Security.AccessControl.FileSystemAccessRule", { FileSystemRights: RN[e.r] ?? e.r, AccessControlType: e.a ? "Allow" : "Deny", IdentityReference: e.w, IsInherited: !!e.i, InheritanceFlags: e.inh ? "ContainerInherit, ObjectInherit" : "None", PropagationFlags: e.io ? "InheritOnly" : "None" }, { raw: e });
VIEWS["System.Security.AccessControl.FileSystemAccessRule"] = { list: ["FileSystemRights", "AccessControlType", "IdentityReference", "IsInherited", "InheritanceFlags", "PropagationFlags"] };
def("Get-Acl", "Path/FullName/PSPath[]@0", (c) => {
  for (const s of pathsOf(c)) {
    const P = c.sh.path(s);
    if (P.prov === "reg") {
      if (!c.reg.get(P.p)) {
        nopath(c, s);
        continue;
      }
      c.emit(new PObj("System.Security.AccessControl.RegistrySecurity", { Path: "Microsoft.PowerShell.Core\\Registry::" + regFull(P.p), Owner: "BUILTIN\\Administrators", AccessToString: "BUILTIN\\Users Allow  ReadKey\nBUILTIN\\Administrators Allow  FullControl\nNT AUTHORITY\\SYSTEM Allow  FullControl" }));
      continue;
    }
    for (const p of expand(c, str(s))) {
      const n = c.vfs.tryGet(p);
      if (!n) {
        nopath(c, s);
        continue;
      }
      const A = n.acl2;
      const L = A.L.map(aceObj);
      const o = new PObj(n.t === "d" ? "System.Security.AccessControl.DirectorySecurity" : "System.Security.AccessControl.FileSecurity", { Path: "Microsoft.PowerShell.Core\\FileSystem::" + toWin(p), Owner: A.o, Access: L, AreAccessRulesProtected: !!A.off, AccessToString: lazy((x) => x.get("Access").map((q) => `${q.get("IdentityReference")} ${q.get("AccessControlType")}  ${q.get("FileSystemRights")}`).join("\n")) }, { methods: { setaccessrule: (r) => {
        const B = o.get("Access").filter((q) => q.get("IdentityReference") !== r.get("IdentityReference") || q.get("IsInherited"));
        o.set("Access", [...B, r]);
        return void 0;
      }, addaccessrule: (r) => {
        o.set("Access", [...o.get("Access"), r]);
        return void 0;
      }, removeaccessrule: (r) => {
        o.set("Access", o.get("Access").filter((q) => q.get("IdentityReference") !== r.get("IdentityReference")));
        return true;
      }, setaccessruleprotection: (a, k) => {
        o.prot = [a, k];
        o.set("AreAccessRulesProtected", a);
        return void 0;
      }, setowner: () => void 0 } });
      o.vp = p;
      c.emit(o);
      c.sh.note("acl-read", c.vfs.real(p));
    }
  }
}, { sum: "show who may do what with a file", ex: [["(Get-Acl C:\\Shares\\Payroll).Access", "One entry for each rule"]] });
VIEWS["System.Security.AccessControl.FileSecurity"] = VIEWS["System.Security.AccessControl.DirectorySecurity"] = { cols: [{ h: "Path", f: (o) => basename(o.vp ?? "") }, "Owner", { h: "Access", f: (o) => o.get("AccessToString").replace(/\n/g, "; ") }], fl: ["Path", "Owner", "AccessToString"] };
def("Set-Acl", "Path/FullName@0! AclObject@1!", (c) => {
  const p = c.sh.fs(c.p.Path ?? one(c.names("Path")));
  const o = c.p.AclObject;
  caught(c, () => {
    const n = c.vfs.get(p);
    if (!c.vfs.can(n, "p", c.who)) throw new FSErr("EACCES", p);
    const L = o.get("Access").map((q) => {
      const r = q.raw ?? {};
      const k = str(q.get("FileSystemRights")).toLowerCase().split(",")[0].trim();
      return { w: r.w ?? c.m.principal(str(q.get("IdentityReference"))), a: /allow/i.test(q.get("AccessControlType")), r: r.r ?? RB[k] ?? "R", inh: r.inh ?? (n.t === "d" ? "OICI" : ""), i: r.i };
    });
    if (o.prot?.[0]) {
      n.acl2.off = true;
      n.acl2.L = (o.prot[1] ? L : L.filter((e) => !e.i)).map((e) => ({ ...e, i: false }));
    } else n.acl2.L = L;
    c.vfs.push(n);
    c.vfs.changed("acl", p);
  }, p);
}, { sum: "change who may do what" });
TYPES["security.accesscontrol.filesystemaccessrule"] = { new: (w, r, ...x) => new PObj("System.Security.AccessControl.FileSystemAccessRule", { FileSystemRights: str(r), AccessControlType: str(x.at(-1)), IdentityReference: str(w), IsInherited: false, InheritanceFlags: x.length > 1 ? str(x[0]) : "None" }) };
def("Get-ExecutionPolicy", "List? Scope", (c) => {
  const E = c.m.sys.policy.exec;
  if (c.p.List) {
    for (const s of ["MachinePolicy", "UserPolicy", "Process", "CurrentUser", "LocalMachine"]) c.emit(new PObj("Microsoft.PowerShell.Commands.ExecPolicy", { Scope: s, ExecutionPolicy: s === "Process" ? c.sh.policy ?? "Undefined" : E[s] ?? "Undefined" }));
    return;
  }
  c.emit(c.sh.execPolicy());
}, { sum: "may scripts run here?" });
def("Set-ExecutionPolicy", "ExecutionPolicy@0! Scope@1 Force?", (c) => {
  const V = ["Restricted", "AllSigned", "RemoteSigned", "Unrestricted", "Bypass", "Undefined"];
  const v = V.find((x) => x.toLowerCase() === str(c.p.ExecutionPolicy).toLowerCase());
  if (!v) throw err(`Cannot bind parameter 'ExecutionPolicy'. Cannot convert value "${str(c.p.ExecutionPolicy)}" to type "Microsoft.PowerShell.ExecutionPolicy". Possible enumeration values are "${V.join(", ")}".`, "CannotConvertArgumentNoMessage", "InvalidArgument", "", "ParameterBindingException");
  const s = ["Process", "CurrentUser", "LocalMachine"].find((x) => x.toLowerCase() === str(c.p.Scope ?? "LocalMachine").toLowerCase()) ?? "LocalMachine";
  if (s === "LocalMachine" && !c.who.admin) throw err(`Access to the registry key 'HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\PowerShell\\1\\ShellIds\\Microsoft.PowerShell' is denied. To change the execution policy for the default (LocalMachine) scope, start Windows PowerShell with the "Run as administrator" option. To change the execution policy for the current user, run "Set-ExecutionPolicy -Scope CurrentUser".`, "System.UnauthorizedAccessException", "PermissionDenied", "", "UnauthorizedAccessException");
  if (s === "Process") c.sh.policy = v;
  else c.m.sys.policy.exec[s] = v === "Undefined" ? void 0 : v;
  c.sh.note("policy", v);
}, { sum: "allow or forbid scripts", ex: [["Set-ExecutionPolicy RemoteSigned -Scope CurrentUser", "Your own scripts may run, downloaded ones need a signature"]] });
TYPES["io.file"] = { readalltext(p) {
  return this.vfs.read(this.fs(p), this.who);
}, readallbytes(p) {
  return [...toBytes(this.vfs.get(this.fs(p)))];
}, exists(p) {
  return this.vfs.tryGet(this.fs(p))?.t === "f";
}, writealltext(p, t) {
  this.toFile(str(p), str(t));
  return void 0;
} };
TYPES["io.path"] = { getextension: (s) => /\.[^.\\]*$/.exec(str(s))?.[0] ?? "", getfilename: (s) => str(s).split("\\").at(-1), combine: (...a) => a.map(str).join("\\").replace(/\\+/g, "\\"), getfilenamewithoutextension: (s) => str(s).split("\\").at(-1).replace(/\.[^.]*$/, "") };

// src/kits/win/cmd.js
var NF = "The system cannot find the file specified.\n";
var NP = "The system cannot find the path specified.\n";
var DEN = "Access is denied.\n";
var comma = (n) => Math.round(n).toLocaleString("en-US");
var words = (s) => {
  const L = [];
  let t = "", q = false, any = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"') {
      q = !q;
      any = true;
      continue;
    }
    if (!q && /\s/.test(c)) {
      if (t || any) L.push(t);
      t = "";
      any = false;
      continue;
    }
    t += c;
  }
  if (t || any) L.push(t);
  return L;
};
var parts = (s) => {
  const L = [];
  let t = "", q = false, op = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "^" && !q) {
      t += s[++i] ?? "";
      continue;
    }
    if (c === '"') q = !q;
    if (!q && (c === "&" || c === "|") && !(c === "&" && s[i - 1] === ">")) {
      const two = s[i + 1] === c;
      L.push([op, t]);
      op = two ? c + c : c;
      if (two) i++;
      t = "";
      continue;
    }
    t += c;
  }
  L.push([op, t]);
  return L;
};
var expandV = (sh, s, args) => s.replace(/%(\d|~\w*\d|\*)|%([^%\s]+?)%/g, (x, n, v) => {
  if (n !== void 0) {
    if (!args) return x;
    if (n === "*") return args.slice(1).join(" ");
    if (/^~/.test(n)) {
      const a = (args[+n.at(-1)] ?? "").replace(/"/g, "");
      return /dp/.test(n) ? a.replace(/[^\\]*$/, "") : a;
    }
    return args[+n] ?? "";
  }
  const k = v.toLowerCase();
  if (k === "cd") return toWin(sh.loc.p);
  if (k === "date") return dfmt(new Date(sh.m.now()), "ddd MM/dd/yyyy");
  if (k === "time") return dfmt(new Date(sh.m.now()), "HH:mm:ss.00");
  if (k === "random") return String(Math.floor(Math.random() * 32768));
  if (k === "errorlevel") return String(sh.exitcode);
  const m = /^([^:]+):(.+)=(.*)$/.exec(v);
  if (m) return (sh.getEnv(m[1]) ?? x).split(m[2]).join(m[3]);
  return sh.getEnv(v) ?? (args ? "" : x);
});
async function runCmd(sh, line, o = {}) {
  const src = expandV(sh, line, o.args);
  let code = 0;
  let pipe = null;
  const P = parts(src);
  for (let i = 0; i < P.length; i++) {
    const [op, raw0] = P[i];
    if (op === "&&" && code) break;
    if (op === "||" && !code) break;
    let raw = raw0.trim();
    if (!raw) continue;
    if (op !== "|") pipe = null;
    const next = P[i + 1]?.[0] === "|";
    const cap = [];
    let file = null, ef = null;
    raw = raw.replace(/(\d)?>(>)?\s*("[^"]+"|[^\s&|<>]+|&\d)/g, (x, fd, add, f) => {
      f = f.replace(/"/g, "");
      if (fd === "2") ef = { f, add };
      else file = { f, add };
      return "";
    });
    const inp = /<\s*("[^"]+"|\S+)/.exec(raw);
    if (inp) {
      raw = raw.replace(inp[0], "");
      try {
        pipe = lines(sh.vfs.read(sh.fs(inp[1].replace(/"/g, "")), sh.who));
      } catch {
        sh.write(NF);
        return 1;
      }
    }
    const out = (t) => {
      if (next || file) cap.push(t);
      else if (o.emit) {
        cap.push(t);
      } else sh.write(t);
    };
    const er = (t) => {
      if (ef?.f === "&1") return out(t);
      if (ef) {
        if (!/^nul$/i.test(ef.f)) sh.toFile(ef.f, t, ef.add);
        return;
      }
      sh.write(t);
    };
    try {
      code = await one2(sh, raw.trim(), pipe, out, er, o) ?? 0;
    } catch (e) {
      if (e instanceof Stop || e.exit) throw e;
      if (e instanceof FSErr) {
        er(e.code === "EACCES" ? DEN : NF);
        code = 1;
      } else throw e;
    }
    sh.exitcode = code;
    if (file && !/^nul$/i.test(file.f)) {
      try {
        sh.toFile(file.f, cap.join(""), file.add);
      } catch {
        sh.write(DEN);
        code = 1;
      }
    } else if (next) pipe = lines(cap.join(""));
    if (!next && !file && o.emit) for (const l of lines(cap.join(""))) o.emit(l);
  }
  return code;
}
async function one2(sh, s, stdin, out, err2, o) {
  s = s.replace(/^@/, "");
  let m = /^("[^"]+"|[^\s"/\\]+(?:[\\/][^\s"]*)*|[^\s"]+)\s*([\s\S]*)$/.exec(s);
  if (!m) return 0;
  let name = m[1].replace(/"/g, ""), rest = m[2];
  m = /^(cd|md|rd|dir|echo|type|cls|del|copy|move)([.\\/:].*)$/i.exec(name);
  if (m) {
    name = m[1];
    rest = m[2] + (rest ? " " + rest : "");
  }
  const A = words(rest);
  const k = name.toLowerCase().replace(/^.*[\\/]/, "").replace(/\.(exe|com|msc)$/, "");
  const fs = (x) => sh.fs(x), V = sh.vfs, who = sh.who;
  const F = A.filter((x) => !/^\/[a-z?-]/i.test(x)), fl = A.filter((x) => /^\/[a-z?-]/i.test(x)).join("").toLowerCase();
  const c = { sh, vfs: V, who, m: sh.m, sys: sh.m.sys };
  const each = (L, h) => L.flatMap((x) => expand(c, x, { hidden: h })).filter((p2) => V.exists(p2));
  const tell = (r) => {
    sh.note("ran", k, A, r ?? 0);
    return r;
  };
  if (!/[\\/]/.test(name) || BI.has(k)) switch (k) {
    case "rem":
    case "::":
      return 0;
    case "echo": {
      if (/^(on|off)$/i.test(rest.trim())) return 0;
      out((rest === "" ? "ECHO is on." : rest.replace(/^[.:]/, "")) + "\n");
      return 0;
    }
    case "cls":
      sh.term?.clear();
      return 0;
    case "exit":
      if (o.args) throw Object.assign(new Error("exit"), { exit: true, code: +(F[0] ?? 0) });
      sh.leave();
      return 0;
    case "ver":
      out("\nMicrosoft Windows [Version 10.0.26100.2161]\n");
      return 0;
    case "title":
    case "color":
    case "setlocal":
    case "endlocal":
    case "prompt":
      return 0;
    case "pause":
      await sh.term.ask("Press any key to continue . . . ");
      return 0;
    case "vol":
      out(" Volume in drive C is Windows\n Volume Serial Number is 7C3A-91D0\n");
      return 0;
    case "date":
      out(`The current date is: ${dfmt(new Date(sh.m.now()), "ddd MM/dd/yyyy")}
`);
      return 0;
    case "time":
      out(`The current time is: ${dfmt(new Date(sh.m.now()), "HH:mm:ss.00")}
`);
      return 0;
    case "cd":
    case "chdir": {
      const x = rest.replace(/^\/d\s*/i, "").replace(/"/g, "").trim();
      if (!x) {
        out(toWin(sh.loc.p) + "\n");
        return 0;
      }
      const p2 = fs(x);
      const n2 = V.tryGet(p2);
      if (!n2 || n2.t !== "d") {
        err2(n2 ? "The directory name is invalid.\n" : NP);
        return 1;
      }
      if (!V.can(n2, "r", who)) {
        err2(DEN);
        return 1;
      }
      sh.prev = sh.loc;
      sh.loc = { prov: "fs", p: V.real(p2) };
      sh.cwd = sh.loc.p;
      sh.note("cwd", sh.cwd);
      return tell(0);
    }
    case "dir": {
      const L = F.length ? F : ["."];
      for (const x of L) {
        let p2 = fs(x), pat = null;
        if (/[*?]/.test(p2)) {
          pat = wild(basename(p2));
          p2 = dirname(p2);
        }
        let n2 = V.tryGet(p2);
        if (!n2) {
          err2("File Not Found\n");
          return 1;
        }
        if (n2.t !== "d") {
          pat = wild(basename(p2));
          p2 = dirname(p2);
          n2 = V.get(p2);
        }
        p2 = V.real(p2);
        const show = (q, hd) => {
          let E;
          try {
            E = V.list(q, who);
          } catch {
            err2("File Not Found\n");
            return [0, 0, 0];
          }
          const hid = /\/a(?!:?-h)/.test(fl), only = /\/a:?h/.test(fl), od = /\/a:?d/.test(fl), of = /\/a:?-d/.test(fl);
          E = E.filter(([nm, z]) => (hid || only || !/[HS]/.test(z.attr ?? "")) && (!only || z.attr?.includes("H")) && (!od || z.t === "d") && (!of || z.t !== "d") && (!pat || pat.test(nm)));
          if (/\/o:?-?d/.test(fl)) E.sort((a, b) => (/-d/.test(fl) ? -1 : 1) * (a[1].m - b[1].m));
          if (/\/o:?-?s/.test(fl)) E.sort((a, b) => (/-s/.test(fl) ? -1 : 1) * (V.size(a[1]) - V.size(b[1])));
          if (/\/b/.test(fl)) {
            E.forEach(([nm]) => out((/\/s/.test(fl) ? toWin(q) + "\\" : "") + nm + "\n"));
          } else if (E.length || hd) {
            out(`
 Directory of ${toWin(q)}

`);
            const row = (t, mid, nm) => `${dfmt(new Date(t), "MM/dd/yyyy  hh:mm tt")}    ${mid} ${nm}
`;
            if (!pat) for (const d of [".", ".."]) out(row(V.get(q).m, "<DIR>         ", d));
            let f = 0, b = 0, g = pat ? 0 : 2;
            for (const [nm, z] of E) {
              if (z.t === "d") {
                g++;
                out(row(z.m, "<DIR>         ", nm));
              } else {
                f++;
                b += V.size(z);
                out(row(z.m, comma(V.size(z)).padStart(14), nm));
                if (/\/r/.test(fl)) for (const [sn, sv] of Object.entries(z.ads ?? {})) out(" ".repeat(24) + comma(sv.length).padStart(14) + ` ${nm}:${sn}:$DATA
`);
              }
            }
            if (/\/r/.test(fl)) sh.note("streams", q);
            out(`${String(f).padStart(16)} File(s) ${comma(b).padStart(14)} bytes
`);
            return [f, b, g];
          }
          return [0, 0, 0];
        };
        if (!/\/b/.test(fl)) out(" Volume in drive C is Windows\n Volume Serial Number is 7C3A-91D0\n");
        if (/\/s/.test(fl)) {
          let f = 0, b = 0;
          for (const z of V.descend(p2, who)) if (z.node.t === "d") {
            const r = show(z.path, false);
            f += r[0];
            b += r[1];
          }
          if (!/\/b/.test(fl)) out(`
     Total Files Listed:
${String(f).padStart(16)} File(s) ${comma(b).padStart(14)} bytes
`);
        } else {
          const r = show(p2, true);
          if (!/\/b/.test(fl)) out(`${String(r[2]).padStart(16)} Dir(s)  ${comma(sh.m.sys.volumes.C.size - sh.m.sys.volumes.C.used)} bytes free
`);
        }
        sh.note("listed", p2);
      }
      return tell(0);
    }
    case "type": {
      let bad = 0;
      for (const x of F) {
        const st = /^(.+?):([^\\:]+)$/.exec(x);
        const L = each([x], true);
        if (!L.length && !(st && x[1] !== ":")) {
          err2(NF);
          bad = 1;
          continue;
        }
        for (const p2 of L) {
          if (V.get(p2).t === "d") {
            err2(DEN);
            bad = 1;
            continue;
          }
          const t = V.read(p2, who);
          out(t.endsWith("\n") || !t ? t : t + "\n");
          sh.note("read", p2);
        }
      }
      if (!F.length) {
        err2("The syntax of the command is incorrect.\n");
        return 1;
      }
      return tell(bad);
    }
    case "more":
      if (stdin?.[0] === void 0 && /<\s*\S+:/.test(s)) return 0;
      break;
    case "md":
    case "mkdir":
      for (const x of F) {
        const p2 = fs(x);
        if (V.exists(p2)) {
          err2(`A subdirectory or file ${x} already exists.
`);
          return 1;
        }
        V.mkdir(p2, who, { parents: true });
      }
      if (!F.length) {
        err2("The syntax of the command is incorrect.\n");
        return 1;
      }
      return tell(0);
    case "rd":
    case "rmdir":
      for (const x of F) {
        const p2 = fs(x);
        const n2 = V.tryGet(p2);
        if (!n2) {
          err2(NF);
          return 2;
        }
        if (n2.t !== "d") {
          err2("The directory name is invalid.\n");
          return 1;
        }
        if (n2.c.size && !/\/s/.test(fl)) {
          err2("The directory is not empty.\n");
          return 145;
        }
        if (/\/s/.test(fl) && !/\/q/.test(fl) && !/^y/i.test(await sh.term.ask(`${x}, Are you sure (Y/N)? `))) return 0;
        if (/^\/C(\/Windows.*)?$/i.test(p2)) {
          sh.note("egg", "rmwindows");
          err2(DEN);
          return 5;
        }
        V.remove(p2, who, { recursive: true, force: true });
      }
      return tell(0);
    case "del":
    case "erase": {
      if (!F.length) {
        err2("The syntax of the command is incorrect.\n");
        return 1;
      }
      for (const x of F) {
        const L = each([x], /\/a|\/f/.test(fl)).filter((p2) => V.get(p2).t !== "d");
        if (!L.length) {
          err2(`Could Not Find ${toWin(fs(x))}
`);
          return 1;
        }
        for (const p2 of L) {
          if (V.get(p2).attr?.includes("R") && !/\/f/.test(fl)) {
            err2(`${toWin(p2)}
Access is denied.
`);
            return 5;
          }
          V.remove(p2, who, { force: true });
        }
      }
      return tell(0);
    }
    case "copy": {
      if (F.length < 1) {
        err2("The syntax of the command is incorrect.\n");
        return 1;
      }
      const d = fs(F[1] ?? ".");
      const L = each([F[0]]).filter((p2) => V.get(p2).t !== "d");
      if (!L.length) {
        err2(NF);
        return 1;
      }
      let n2 = 0;
      for (const p2 of L) {
        const q = V.tryGet(d)?.t === "d" ? d + "/" + basename(p2) : d;
        if (q === p2) {
          err2("The file cannot be copied onto itself.\n");
          return 1;
        }
        if (V.exists(q) && !/\/y/.test(fl) && !/^[ya]/i.test(await sh.term.ask(`Overwrite ${toWin(q)}? (Yes/No/All): `))) continue;
        V.copy(p2, q, who);
        sh.note("wrote", q);
        n2++;
        if (L.length > 1) out(toWin(p2) + "\n");
      }
      out(`        ${n2} file(s) copied.
`);
      return tell(0);
    }
    case "move": {
      const L = each([F[0] ?? ""]);
      if (!L.length) {
        err2(NF);
        return 1;
      }
      const d = fs(F[1] ?? ".");
      for (const p2 of L) {
        const q = V.tryGet(d)?.t === "d" ? d + "/" + basename(p2) : d;
        if (V.exists(q)) V.remove(q, who, { force: true });
        V.move(p2, q, who);
      }
      out(`        ${L.length} file(s) moved.
`);
      return tell(0);
    }
    case "ren":
    case "rename": {
      const L = each([F[0] ?? ""]);
      if (!L.length) {
        err2(NF);
        return 1;
      }
      const t = F[1] ?? "";
      for (const p2 of L) {
        let nn = t;
        if (/\*/.test(t)) {
          const b = basename(p2), i = b.lastIndexOf("."), j = t.lastIndexOf(".");
          nn = (/^\*/.test(t) ? b.slice(0, i) : t.slice(0, j)) + (/\*$/.test(t) ? b.slice(i) : t.slice(j));
        }
        if (V.exists(dirname(p2) + "/" + nn)) {
          err2("A duplicate file name exists, or the file\ncannot be found.\n");
          return 1;
        }
        V.move(p2, dirname(p2) + "/" + nn, who);
      }
      return tell(0);
    }
    case "set": {
      if (!rest) {
        out(Object.entries(sh.env).sort().map(([a, b]) => `${a}=${b}`).join("\n") + "\n");
        return 0;
      }
      if (/^\/a/i.test(rest)) {
        const m22 = /^\/a\s+"?(?:(\w+)\s*=)?\s*([\d+\-*/%() ]+)"?$/i.exec(rest);
        if (!m22) {
          err2("Missing operand.\n");
          return 1;
        }
        const v = Math.trunc(Function(`return (${m22[2].replace(/%%/g, "%")})`)());
        if (m22[1]) sh.setEnv(m22[1], v);
        if (!o.args) out(v + "\n");
        return 0;
      }
      if (/^\/p/i.test(rest)) {
        const m22 = /^\/p\s+"?(\w+)=([^"]*)"?$/i.exec(rest);
        sh.setEnv(m22[1], await sh.term.ask(m22[2]));
        return 0;
      }
      const m2 = /^"?([^=]+)=([^"]*)"?$/.exec(rest);
      if (m2) {
        sh.setEnv(m2[1], m2[2] || null);
        return tell(0);
      }
      const L = Object.entries(sh.env).filter(([a]) => a.toLowerCase().startsWith(rest.toLowerCase()));
      if (!L.length) {
        err2(`Environment variable ${rest} not defined
`);
        return 1;
      }
      out(L.map(([a, b]) => `${a}=${b}`).join("\n") + "\n");
      return 0;
    }
    case "path":
      out("PATH=" + sh.getEnv("Path") + "\n");
      return 0;
    case "start": {
      const x = F.find((y) => y) ?? "";
      if (NATIVE[x.toLowerCase().replace(/\.exe$/, "")]) return one2(sh, x + " " + F.slice(1).join(" "), stdin, out, err2, o);
      if (/^https?:/.test(x)) {
        sh.note("open-link", x);
        return 0;
      }
      return 0;
    }
    case "call":
      return one2(sh, rest, stdin, out, err2, o);
    case "if": {
      const m2 = /^(?:\/i\s+)?(not\s+)?(?:exist\s+("[^"]+"|\S+)|errorlevel\s+(\d+)|("[^"]*"|\S+?)\s*(==|equ|neq|gtr|lss|geq|leq)\s*("[^"]*"|\S+))\s+([\s\S]+)$/i.exec(rest);
      if (!m2) {
        err2("The syntax of the command is incorrect.\n");
        return 1;
      }
      let ok;
      if (m2[2]) ok = each([m2[2].replace(/"/g, "")], true).length > 0;
      else if (m2[3]) ok = sh.exitcode >= +m2[3];
      else {
        const ci = /^\/i/i.test(rest);
        let a = m2[4], b = m2[6];
        if (ci) {
          a = a.toLowerCase();
          b = b.toLowerCase();
        }
        const q = m2[5].toLowerCase();
        ok = q === "==" || q === "equ" ? a === b : q === "neq" ? a !== b : { gtr: +a > +b, lss: +a < +b, geq: +a >= +b, leq: +a <= +b }[q];
      }
      if (m2[1]) ok = !ok;
      const bl = /^\(?([\s\S]*?)\)?(?:\s*else\s*\(?([\s\S]*?)\)?)?$/i.exec(m2[7]);
      const t = ok ? bl[1] : bl[2];
      return t ? runCmd(sh, t.trim().replace(/^\(|\)$/g, ""), { ...o, emit: void 0 }) : 0;
    }
    case "for": {
      const m2 = /^\/l\s+%%?(\w)\s+in\s+\((-?\d+),(-?\d+),(-?\d+)\)\s+do\s+([\s\S]+)$/i.exec(rest) ?? /^()?%%?(\w)\s+in\s+\(([^)]*)\)\s+do\s+([\s\S]+)$/i.exec(rest);
      if (!m2) {
        err2("The syntax of the command is incorrect.\n");
        return 1;
      }
      let L, v, b;
      if (m2.length === 6) {
        v = m2[1];
        b = m2[5];
        L = [];
        for (let i = +m2[2]; +m2[3] > 0 ? i <= +m2[4] : i >= +m2[4]; i += +m2[3]) {
          L.push(i);
          if (L.length > 2e3) break;
        }
      } else {
        v = m2[2];
        b = m2[4];
        L = words(m2[3]).flatMap((x) => /[*?]/.test(x) ? each([x]).map((p2) => basename(p2)) : [x]);
      }
      for (const x of L) {
        await sh.breathe();
        await runCmd(sh, b.replace(new RegExp(`%%?${v}`, "g"), x), o);
      }
      return 0;
    }
    case "help":
      out("For more information on a specific command, type HELP command-name\n\nATTRIB     Displays or changes file attributes.\nCD         Displays the name of or changes the current directory.\nCLS        Clears the screen.\nCOPY       Copies one or more files to another location.\nDEL        Deletes one or more files.\nDIR        Displays a list of files and subdirectories in a directory.\nECHO       Displays messages.\nFINDSTR    Searches for strings in files.\nICACLS     Display, modify, backup, or restore ACLs for files and directories.\nMD         Creates a directory.\nMOVE       Moves one or more files from one directory to another directory.\nREN        Renames a file or files.\nSC         Displays or configures services (background processes).\nSET        Displays, sets, or removes Windows environment variables.\nTASKLIST   Displays all currently running tasks including services.\nTYPE       Displays the contents of a text file.\n");
      return 0;
    case "pushd":
      sh.stack.push(sh.loc);
      return one2(sh, "cd /d " + rest, stdin, out, err2, o);
    case "popd": {
      const l = sh.stack.pop();
      if (l) {
        sh.loc = l;
        sh.cwd = l.p;
      }
      return 0;
    }
    case "goto":
    case "shift":
      return 0;
  }
  const isP = /[\\/]/.test(name);
  let p = isP ? fs(name) : null, n = p && V.tryGet(p);
  if (!NATIVE[k] || isP && !/\/system32\//i.test(p ?? "")) {
    if (!p) p = fs(name);
    n = V.tryGet(p);
    for (const x of [".exe", ".bat", ".cmd"]) if (!n || n.t === "d") {
      n = V.tryGet(p + x);
      if (n) p += x;
    }
    if (n && n.t === "f") {
      if (/\.(bat|cmd)$/i.test(p)) {
        const T = lines(V.read(p, who));
        const args = [toWin(p), ...A];
        sh.note("script", p);
        const lab = Object.fromEntries(T.map((l, i) => [/^\s*:(\w+)/.exec(l)?.[1]?.toLowerCase(), i]).filter((x) => x[0]));
        let e = 0, steps = 0;
        try {
          for (let i = 0; i < T.length; i++) {
            if (++steps > 5e3) break;
            const l = T[i].trim();
            if (!l || /^(:|@?rem\b|@?echo off)/i.test(l)) continue;
            const g = /^@?goto\s+:?(\w+)/i.exec(l);
            if (g) {
              if (g[1].toLowerCase() === "eof") break;
              i = lab[g[1].toLowerCase()] ?? T.length;
              continue;
            }
            e = await runCmd(sh, l, { args, emit: (t) => out(t + "\n") });
          }
        } catch (x) {
          if (!x.exit) throw x;
          e = x.code;
        }
        return tell(e);
      }
      if (/\.(txt|log|csv|md|ini|config)$/i.test(p)) {
        sh.term?.ctx?.desk?.open("editor", { path: p });
        return 0;
      }
      if (!V.can(n, "x", who)) {
        err2(DEN);
        return 5;
      }
      const r = await sh.m.exec?.(p, n, A, sh, (t) => out(t + "\n"));
      if (r === void 0) {
        sh.m.startExe(p, A, who);
        sh.note("started", p);
      }
      return tell(0);
    }
    err2(isP ? NP : `'${name}' is not recognized as an internal or external command,
operable program or batch file.
`);
    return 9009;
  }
  return tell(await NATIVE[k]({ sh, m: sh.m, vfs: V, reg: sh.m.reg, sys: sh.m.sys, who, args: A, stdin, out, err: err2, term: sh.term, name: k, wait: (ms) => sh.sleep(ms) }, A) ?? 0);
}
var BI = new Set("rem echo cls exit ver cd chdir dir type md mkdir rd rmdir del erase copy move ren rename set".split(" "));

export {
  toWin,
  bits,
  FULL,
  ace,
  WinFS,
  Registry,
  runCmd,
  PSShell,
  lines,
  namesOf,
  fromJ,
  csvIn,
  expand,
  fileObj,
  regKeyObj,
  regFull,
  setLoc,
  yes,
  hashOf,
  aceObj
};
