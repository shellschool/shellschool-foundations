import {
  Parser
} from "./chunk.AAADCFML.js";
import {
  strftime
} from "./chunk.2IBW3SJL.js";

// src/kits/win/lang.js
var Lazy = class {
  constructor(f) {
    this.f = f;
  }
};
var lazy = (f) => new Lazy(f);
var PObj = class {
  constructor(tn, props = {}, o = {}) {
    this.tn = [].concat(tn);
    this.props = /* @__PURE__ */ new Map();
    for (const [k, v] of Object.entries(props)) this.props.set(k.toLowerCase(), [k, v]);
    this.methods = o.methods ?? null;
    this.str = o.str;
    this.raw = o.raw;
    this.setters = o.set ?? null;
  }
  get(k) {
    const e = this.props.get(String(k).toLowerCase());
    if (!e) return void 0;
    return e[1] instanceof Lazy ? e[1].f(this) : e[1];
  }
  has(k) {
    return this.props.has(String(k).toLowerCase());
  }
  set(k, v) {
    const l = String(k).toLowerCase(), e = this.props.get(l);
    if (this.setters?.[l]) this.setters[l](v);
    this.props.set(l, [e?.[0] ?? k, v]);
    return this;
  }
  names() {
    return [...this.props.values()].map((e) => e[0]);
  }
};
var HTable = class {
  constructor(E = []) {
    this.map = /* @__PURE__ */ new Map();
    for (const [k, v] of E) this.set(k, v);
  }
  get(k) {
    return this.map.get(String(k).toLowerCase())?.[1];
  }
  set(k, v) {
    const l = String(k).toLowerCase();
    this.map.set(l, [this.map.get(l)?.[0] ?? k, v]);
  }
  has(k) {
    return this.map.has(String(k).toLowerCase());
  }
  del(k) {
    this.map.delete(String(k).toLowerCase());
  }
  keys() {
    return [...this.map.values()].map((e) => e[0]);
  }
  vals() {
    return [...this.map.values()].map((e) => e[1]);
  }
};
var SB = class {
  constructor(b, scope) {
    this.b = b;
    this.scope = scope;
  }
};
var TS = class {
  constructor(ms) {
    this.ms = ms;
  }
};
var TypeRef = class {
  constructor(n) {
    this.n = n;
  }
};
var Fmt = class {
  constructor(t) {
    this.text = t;
  }
};
var PSErr = class extends Error {
  constructor(msg, o = {}) {
    super(msg);
    this.id = o.id ?? "Exception";
    this.cat = o.cat ?? "NotSpecified";
    this.target = o.target ?? "";
    this.tt = o.tt ?? (typeof this.target === "string" ? "String" : "");
    this.ex = o.ex ?? "Exception";
    this.cmd = o.cmd;
    this.raw = o.raw;
    this.node = o.node;
  }
};
var Flow = class {
  constructor(k, v) {
    this.k = k;
    this.v = v;
  }
};
var Stop = class extends Error {
};
var err = (m, id, cat, target, ex) => new PSErr(m, { id, cat, target, ex });
var arr = (v) => v == null ? [] : Array.isArray(v) ? v : [v];
var one = (L) => L.length === 0 ? null : L.length === 1 ? L[0] : L;
var truthy = (v) => {
  if (v == null || v === false || v === "" || v === 0) return false;
  if (Array.isArray(v)) return v.length === 0 ? false : v.length === 1 ? truthy(v[0]) : true;
  return true;
};
var p2 = (n) => String(n).padStart(2, "0");
var dateStr = (d) => {
  const h = d.getUTCHours();
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}/${d.getUTCFullYear()} ${h % 12 || 12}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())} ${h < 12 ? "AM" : "PM"}`;
};
var tsStr = (t) => {
  let s = Math.abs(t.ms) / 1e3;
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const f = s - Math.floor(s);
  return `${t.ms < 0 ? "-" : ""}${d ? d + "." : ""}${p2(Math.floor(s / 3600))}:${p2(Math.floor(s % 3600 / 60))}:${p2(Math.floor(s % 60))}${f > 1e-4 ? "." + String(Math.round(f * 1e7)).padStart(7, "0") : ""}`;
};
var str = (v) => {
  if (v == null) return "";
  if (v === true) return "True";
  if (v === false) return "False";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(+v.toPrecision(15));
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map(str).join(" ");
  if (v instanceof Date) return dateStr(v);
  if (v instanceof TS) return tsStr(v);
  if (v instanceof HTable) return "System.Collections.Hashtable";
  if (v instanceof SB) return v.b.text;
  if (v instanceof TypeRef) return v.n;
  if (v instanceof PSErr) return v.message;
  if (v instanceof Fmt) return v.text;
  if (v instanceof PObj) return v.str !== void 0 ? typeof v.str === "function" ? v.str(v) : v.str : /Custom|Selected/.test(v.tn[0]) ? "@{" + v.names().map((n) => `${n}=${str(v.get(n))}`).join("; ") + "}" : v.tn[0];
  return String(v);
};
var typeName = (v) => {
  if (v === null || v === void 0) return "Null";
  if (typeof v === "string") return "System.String";
  if (typeof v === "number") return Number.isInteger(v) ? Math.abs(v) > 2147483647 ? "System.Int64" : "System.Int32" : "System.Double";
  if (typeof v === "boolean") return "System.Boolean";
  if (Array.isArray(v)) return "System.Object[]";
  if (v instanceof Date) return "System.DateTime";
  if (v instanceof TS) return "System.TimeSpan";
  if (v instanceof HTable) return "System.Collections.Hashtable";
  if (v instanceof SB) return "System.Management.Automation.ScriptBlock";
  if (v instanceof PSErr) return "System.Management.Automation.ErrorRecord";
  if (v instanceof PObj) return v.tn[0];
  return "System.Object";
};
var wild = (p, ci = true) => new RegExp("^" + String(p).replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*/g, "[\\s\\S]*").replace(/\?/g, "[\\s\\S]") + "$", ci ? "i" : "");
var isWild = (p) => /[*?]|\[.+\]/.test(p);
var custom = (o) => new PObj("System.Management.Automation.PSCustomObject", o);
var dfmt = (d, f) => {
  if (!f) return dateStr(d);
  const S = { d: "M/d/yyyy", D: "dddd, MMMM d, yyyy", t: "h:mm tt", T: "h:mm:ss tt", g: "M/d/yyyy h:mm tt", G: "M/d/yyyy h:mm:ss tt", s: "yyyy-MM-ddTHH:mm:ss", o: "yyyy-MM-ddTHH:mm:ss.fffffffZ", u: "yyyy-MM-dd HH:mm:ssZ", F: "dddd, MMMM d, yyyy h:mm:ss tt" };
  f = S[f] ?? f;
  const h = d.getUTCHours();
  return f.replace(/yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d|HH|H|hh|h|mm|m|ss|s|f+|tt|'[^']*'/g, (x) => {
    switch (x) {
      case "yyyy":
        return d.getUTCFullYear();
      case "yy":
        return p2(d.getUTCFullYear() % 100);
      case "MMMM":
        return strftime("%B", +d);
      case "MMM":
        return strftime("%b", +d);
      case "MM":
        return p2(d.getUTCMonth() + 1);
      case "M":
        return d.getUTCMonth() + 1;
      case "dddd":
        return strftime("%A", +d);
      case "ddd":
        return strftime("%a", +d);
      case "dd":
        return p2(d.getUTCDate());
      case "d":
        return d.getUTCDate();
      case "HH":
        return p2(h);
      case "H":
        return h;
      case "hh":
        return p2(h % 12 || 12);
      case "h":
        return h % 12 || 12;
      case "mm":
        return p2(d.getUTCMinutes());
      case "m":
        return d.getUTCMinutes();
      case "ss":
        return p2(d.getUTCSeconds());
      case "s":
        return d.getUTCSeconds();
      case "tt":
        return h < 12 ? "AM" : "PM";
      default:
        return x[0] === "f" ? String(d.getUTCMilliseconds()).padStart(3, "0").padEnd(x.length, "0").slice(0, x.length) : x.slice(1, -1);
    }
  });
};
var nfmt = (v, f) => {
  const m = /^([a-z])(\d*)$/i.exec(f ?? "");
  if (v instanceof Date) return dfmt(v, f);
  if (typeof v !== "number") return str(v);
  if (!m) {
    const z = /^(0+)(?:\.(0+))?$/.exec(f ?? "");
    if (z) {
      const [a, b] = v.toFixed(z[2]?.length ?? 0).split(".");
      return a.padStart(z[1].length, "0") + (b ? "." + b : "");
    }
    const q = /^#?,?#*0?(?:\.([0#]+))?$/.exec(f ?? "");
    if (f && q) return v.toLocaleString("en-US", { minimumFractionDigits: (q[1]?.match(/0/g) ?? []).length, maximumFractionDigits: q[1]?.length ?? 0, useGrouping: f.includes(",") });
    return str(v);
  }
  const n = m[2] === "" ? void 0 : +m[2];
  switch (m[1].toLowerCase()) {
    case "n":
      return v.toLocaleString("en-US", { minimumFractionDigits: n ?? 2, maximumFractionDigits: n ?? 2 });
    case "f":
      return v.toFixed(n ?? 2);
    case "d":
      return (v < 0 ? "-" : "") + String(Math.abs(Math.trunc(v))).padStart(n ?? 0, "0");
    case "x": {
      const h = Math.trunc(v).toString(16).padStart(n ?? 0, "0");
      return m[1] === "X" ? h.toUpperCase() : h;
    }
    case "p":
      return (v * 100).toLocaleString("en-US", { minimumFractionDigits: n ?? 2, maximumFractionDigits: n ?? 2 }) + " %";
    case "c":
      return "$" + v.toLocaleString("en-US", { minimumFractionDigits: n ?? 2, maximumFractionDigits: n ?? 2 });
    default:
      return str(v);
  }
};
var sformat = (f, A) => String(f).replace(/\{\{|\}\}|\{(\d+)(?:,(-?\d+))?(?::([^}]*))?\}/g, (m, i, w, x) => {
  if (m === "{{") return "{";
  if (m === "}}") return "}";
  if (+i >= A.length) throw err("Error formatting a string: Index (zero based) must be greater than or equal to zero and less than the size of the argument list..", "FormatError", "InvalidOperation", f, "RuntimeException");
  let s = nfmt(A[+i], x);
  if (w) s = +w < 0 ? s.padEnd(-w) : s.padStart(+w);
  return s;
});
var toNum = (v, t = "System.Int32") => {
  if (typeof v === "number") return v;
  if (v == null || v === "") return 0;
  if (typeof v === "boolean") return +v;
  if (v instanceof Date) return +v;
  const s = String(str(v)).trim();
  const n = /^-?0x[0-9a-f]+$/i.test(s) ? parseInt(s, 16) : /^[+-]?(\d+(,\d{3})*(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i.test(s) ? Number(s.replace(/,/g, "")) : NaN;
  if (Number.isNaN(n)) throw err(`Cannot convert value "${s}" to type "${t}". Error: "Input string was not in a correct format."`, "InvalidCastFromStringToInteger", "InvalidArgument", "", "RuntimeException");
  return n;
};
var toDate = (v) => {
  if (v instanceof Date) return v;
  if (typeof v === "number") return new Date(v);
  const s = String(str(v)).trim().replace(/^(\d{1,2})\s*(am|pm)$/i, "$1:00 $2").replace(/(\s)(\d{1,2})\s*(am|pm)$/i, "$1$2:00 $3");
  let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(.*))?$/.exec(s);
  let iso = m ? `${m[3]}-${p2(m[1])}-${p2(m[2])}${m[4] ? " " + m[4] : ""}` : s;
  const h = /^(.*?)\s*(\d{1,2}):(\d\d)(?::(\d\d))?\s*(am|pm)?$/i.exec(iso);
  if (h) {
    let H = +h[2];
    if (h[5]) H = H % 12 + (/pm/i.test(h[5]) ? 12 : 0);
    iso = `${h[1] || strftime("%F", toDate.now?.() ?? Date.now())} ${p2(H)}:${h[3]}:${h[4] ?? "00"}`;
  }
  const t = Date.parse(/T.*(Z|[+-]\d\d:?\d\d)$/.test(iso) ? iso : iso.replace("T", " ") + " UTC");
  if (Number.isNaN(t)) throw err(`Cannot convert value "${s}" to type "System.DateTime". Error: "String was not recognized as a valid DateTime."`, "InvalidCastParseTargetInvocation", "InvalidArgument", "", "RuntimeException");
  return new Date(t);
};
function cast(t, v) {
  const T = t.toLowerCase().replace(/^system\./, "");
  if (T.endsWith("[]")) return arr(v).map((x) => T === "object[]" ? x : cast(T.slice(0, -2), x));
  switch (T) {
    case "int":
    case "int32":
    case "int64":
    case "long":
    case "uint32":
    case "uint64":
    case "int16":
    case "byte": {
      if (typeof v === "string" && v.length === 1 && T === "byte" && !/\d/.test(v)) return v.charCodeAt(0);
      const n = toNum(v, T === "int" || T === "int32" ? "System.Int32" : "System.Int64");
      const r = Math.round(n);
      return Math.abs(n % 1) === 0.5 ? 2 * Math.round(n / 2) : r;
    }
    case "double":
    case "single":
    case "float":
    case "decimal":
      return toNum(v, "System.Double");
    case "string":
      return str(v);
    case "bool":
    case "boolean":
      return truthy(v);
    case "switch":
      return truthy(v);
    case "char":
      return typeof v === "number" ? String.fromCharCode(v) : str(v)[0] ?? "";
    case "datetime":
      return toDate(v);
    case "array":
      return arr(v);
    case "object":
    case "psobject":
      return v;
    case "timespan": {
      if (v instanceof TS) return v;
      const m = /^(?:(\d+)\.)?(\d+):(\d+)(?::(\d+))?$/.exec(str(v));
      return new TS(m ? ((+(m[1] ?? 0) * 24 + +m[2]) * 3600 + +m[3] * 60 + +(m[4] ?? 0)) * 1e3 : toNum(v));
    }
    case "regex":
      return str(v);
    case "version":
      return str(v);
    case "xml":
      return str(v);
    case "void":
      return null;
    case "hashtable":
    case "ordered":
      return v;
    case "scriptblock":
      return v instanceof SB ? v : new SB(new Parser(str(v)).script());
    case "pscustomobject": {
      if (!(v instanceof HTable)) return v;
      const o = custom({});
      for (const k of v.keys()) o.set(k, v.get(k));
      return o;
    }
    case "uri":
      return str(v);
    case "ipaddress":
    case "net.ipaddress":
      if (!/^\d+\.\d+\.\d+\.\d+$|:/.test(str(v))) throw err(`Cannot convert value "${str(v)}" to type "System.Net.IPAddress". Error: "An invalid IP address was specified."`, "InvalidCast", "InvalidArgument");
      return str(v);
    case "guid":
      return str(v);
    case "securestring":
      return v;
    default:
      throw err(`Unable to find type [${t}].`, "TypeNotFound", "InvalidOperation", t + ":TypeName", "RuntimeException");
  }
}
var isType = (v, t) => {
  const n = t.toLowerCase().replace(/^system\./, "");
  const x = typeName(v).toLowerCase().replace(/^system\./, "");
  return x === n || ({ int: "int32", long: "int64", bool: "boolean", array: "object[]", hashtable: "collections.hashtable", pscustomobject: "management.automation.pscustomobject", scriptblock: "management.automation.scriptblock" }[n] ?? "\0") === x || n === "object" || v instanceof PObj && v.tn.some((q) => q.toLowerCase().replace(/^system\./, "") === n);
};
var cmp = (a, b, ci = true) => {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === "number" || a instanceof Date || a instanceof TS || typeof a === "boolean") {
    const n = (v) => v instanceof TS ? v.ms : typeof v === "number" ? v : a instanceof Date ? +toDate(v) : typeof v === "boolean" ? +v : Number(v);
    const x2 = n(a), y2 = n(b);
    if (!Number.isNaN(x2) && !Number.isNaN(y2)) return x2 < y2 ? -1 : x2 > y2 ? 1 : 0;
  }
  const x = ci ? str(a).toLowerCase() : str(a), y = ci ? str(b).toLowerCase() : str(b);
  return x < y ? -1 : x > y ? 1 : 0;
};
var STR = { toupper: (s) => s.toUpperCase(), tolower: (s) => s.toLowerCase(), trim: (s, c) => c ? trimc(s, c, 3) : s.trim(), trimstart: (s, c) => c ? trimc(s, c, 1) : s.trimStart(), trimend: (s, c) => c ? trimc(s, c, 2) : s.trimEnd(), contains: (s, x) => s.includes(str(x)), startswith: (s, x) => s.startsWith(str(x)), endswith: (s, x) => s.endsWith(str(x)), indexof: (s, x) => s.indexOf(str(x)), lastindexof: (s, x) => s.lastIndexOf(str(x)), replace: (s, a, b) => s.split(str(a)).join(str(b)), split: (s, ...d) => {
  const D = d.flat().filter((x) => typeof x === "string");
  return D.length ? s.split(new RegExp("[" + D.join("").replace(/[\\\]^-]/g, "\\$&") + "]")) : s.split(/\s/);
}, substring: (s, a, n) => {
  if (a > s.length || n !== void 0 && a + n > s.length) throw err('Exception calling "Substring" with "2" argument(s): "Index and length must refer to a location within the string."', "ArgumentOutOfRangeException", "NotSpecified", "", "MethodInvocationException");
  return n === void 0 ? s.slice(a) : s.substr(a, n);
}, padleft: (s, n, c = " ") => s.padStart(n, c), padright: (s, n, c = " ") => s.padEnd(n, c), insert: (s, i, x) => s.slice(0, i) + str(x) + s.slice(i), remove: (s, i, n) => s.slice(0, i) + (n === void 0 ? "" : s.slice(i + n)), tochararray: (s) => [...s], equals: (s, x) => s === str(x), tostring: (s) => s, compareto: (s, x) => cmp(s, x), gettype: null, normalize: (s) => s.normalize() };
var trimc = (s, c, w) => {
  const C = str(c);
  let a = 0, b = s.length;
  if (w & 1) while (a < b && C.includes(s[a])) a++;
  if (w & 2) while (b > a && C.includes(s[b - 1])) b--;
  return s.slice(a, b);
};
var add = (d, n, u) => {
  const x = /* @__PURE__ */ new Date(+d);
  if (u === "M") x.setUTCMonth(x.getUTCMonth() + n);
  else if (u === "Y") x.setUTCFullYear(x.getUTCFullYear() + n);
  else return new Date(+d + n * u);
  return x;
};
var DATE = { adddays: (d, n) => add(d, n, 864e5), addhours: (d, n) => add(d, n, 36e5), addminutes: (d, n) => add(d, n, 6e4), addseconds: (d, n) => add(d, n, 1e3), addmonths: (d, n) => add(d, n, "M"), addyears: (d, n) => add(d, n, "Y"), tostring: (d, f) => dfmt(d, f && str(f)), touniversaltime: (d) => d, tolocaltime: (d) => d, toshortdatestring: (d) => dfmt(d, "d"), toshorttimestring: (d) => dfmt(d, "t"), subtract: (d, x) => x instanceof TS ? new Date(+d - x.ms) : new TS(+d - +toDate(x)) };
var DPROP = { year: (d) => d.getUTCFullYear(), month: (d) => d.getUTCMonth() + 1, day: (d) => d.getUTCDate(), hour: (d) => d.getUTCHours(), minute: (d) => d.getUTCMinutes(), second: (d) => d.getUTCSeconds(), millisecond: (d) => d.getUTCMilliseconds(), dayofweek: (d) => strftime("%A", +d), dayofyear: (d) => Math.floor((+d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5) + 1, date: (d) => new Date(Math.floor(+d / 864e5) * 864e5), ticks: (d) => +d * 1e4 + 621355968e9, timeofday: (d) => new TS(+d % 864e5) };
var TPROP = { days: (t) => Math.trunc(t.ms / 864e5), hours: (t) => Math.trunc(t.ms / 36e5) % 24, minutes: (t) => Math.trunc(t.ms / 6e4) % 60, seconds: (t) => Math.trunc(t.ms / 1e3) % 60, milliseconds: (t) => Math.trunc(t.ms) % 1e3, totaldays: (t) => t.ms / 864e5, totalhours: (t) => t.ms / 36e5, totalminutes: (t) => t.ms / 6e4, totalseconds: (t) => t.ms / 1e3, totalmilliseconds: (t) => t.ms, ticks: (t) => t.ms * 1e4 };
var typeObj = (n) => new PObj("System.RuntimeType", { Name: n.replace(/^.*\./, ""), FullName: n, IsPublic: true, BaseType: n === "System.String" ? "System.Object" : "System.ValueType" }, { str: n });
function member(o, n) {
  const k = String(n).toLowerCase();
  if (o == null) return null;
  if (o instanceof PObj) {
    if (o.has(k)) return o.get(k);
    if (k === "count" || k === "length") return 1;
    if (k === "psobject") return new PObj("System.Management.Automation.PSObject", { Properties: o.names().map((x) => new PObj("System.Management.Automation.PSNoteProperty", { Name: x, Value: o.get(x) })), TypeNames: o.tn });
    return void 0;
  }
  if (typeof o === "string") return k === "length" ? o.length : k === "count" ? 1 : void 0;
  if (Array.isArray(o)) {
    if (k === "count" || k === "length" || k === "longlength") return o.length;
    const R = [];
    for (const x of o) {
      const v = member(x, n);
      if (v !== void 0) R.push(...arr(v));
    }
    return R.length ? one(R) : void 0;
  }
  if (o instanceof HTable) {
    if (o.has(k)) return o.get(k);
    if (k === "count") return o.map.size;
    if (k === "keys") return o.keys();
    if (k === "values") return o.vals();
    return void 0;
  }
  if (o instanceof Date) return DPROP[k]?.(o);
  if (o instanceof TS) return TPROP[k]?.(o);
  if (o instanceof PSErr) {
    if (k === "exception") return new PObj("System.Management.Automation." + o.ex, { Message: o.message }, { str: o.message });
    if (k === "fullyqualifiederrorid") return o.id;
    if (k === "categoryinfo") return `${o.cat}: (${str(o.target)}:${o.tt}) [${o.cmd ?? ""}], ${o.ex}`;
    if (k === "targetobject") return o.target;
    if (k === "invocationinfo") return custom({ MyCommand: o.cmd, Line: o.node?.src });
    return void 0;
  }
  if (k === "count" || k === "length") return 1;
  return void 0;
}
var NATIVE = {};
var CMDLETS = {};
var ALIASES = {};
var TYPES = {};
var VIEWS = {};
var HELP = {};
TYPES.math = { pi: Math.PI, e: Math.E, round: (a, n = 0) => {
  const p = 10 ** n, x = toNum(a) * p;
  const r = Math.abs(x % 1 - (x < 0 ? -0.5 : 0.5)) < 1e-9 ? 2 * Math.round(x / 2) : Math.round(x);
  return r / p;
}, floor: (a) => Math.floor(toNum(a)), ceiling: (a) => Math.ceil(toNum(a)), abs: (a) => Math.abs(toNum(a)), sqrt: (a) => Math.sqrt(toNum(a)), pow: (a, b) => toNum(a) ** toNum(b), min: (a, b) => Math.min(toNum(a), toNum(b)), max: (a, b) => Math.max(toNum(a), toNum(b)), truncate: (a) => Math.trunc(toNum(a)), log: (a) => Math.log(toNum(a)), log10: (a) => Math.log10(toNum(a)), log2: (a) => Math.log2(toNum(a)) };
TYPES.string = { empty: "", isnullorempty: (s) => s == null || s === "", isnullorwhitespace: (s) => s == null || !str(s).trim(), join: (d, ...a) => a.flat().map(str).join(str(d)), format: (f, ...a) => sformat(f, a.flat()) };
TYPES.datetime = { parse: toDate, isleapyear: (y) => new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1, daysinmonth: (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate() };
TYPES.guid = { newguid: () => new PObj("System.Guid", { Guid: 0 }, { str: "xxxxxxxx-xxxx-4xxx-axxx-xxxxxxxxxxxx".replace(/x/g, () => (Math.random() * 16 | 0).toString(16)) }) };
TYPES.int = TYPES.int32 = { maxvalue: 2147483647, minvalue: -2147483648, parse: (x) => cast("int", x) };
TYPES.int64 = TYPES.long = { maxvalue: Number.MAX_SAFE_INTEGER };
TYPES.char = { isdigit: (c) => /\d/.test(c), isletter: (c) => new RegExp("\\p{L}", "u").test(c), isupper: (c) => c !== c.toLowerCase() };
var b64 = (B) => {
  let s = "";
  for (const x of B) s += String.fromCharCode(x);
  return btoa(s);
};
TYPES.convert = { tobase64string: (b) => b64(arr(b).flat()), frombase64string: (s) => {
  try {
    return [...atob(str(s).replace(/\s/g, ""))].map((c) => c.charCodeAt(0));
  } catch {
    throw err('Exception calling "FromBase64String" with "1" argument(s): "The input is not a valid Base-64 string as it contains a non-base 64 character, more than two padding characters, or an illegal character among the padding characters. "', "FormatException", "NotSpecified", "", "MethodInvocationException");
  }
}, toint32: (a, b = 10) => parseInt(str(a), b), tostring: (a, b = 10) => toNum(a).toString(b) };
var ENC = { utf8: [(s) => [...new TextEncoder().encode(str(s))], (b) => new TextDecoder().decode(Uint8Array.from(arr(b).flat()))], ascii: [(s) => [...str(s)].map((c) => c.charCodeAt(0) & 127), (b) => arr(b).flat().map((c) => String.fromCharCode(c)).join("")], unicode: [(s) => [...str(s)].flatMap((c) => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8]), (b) => {
  const B = arr(b).flat();
  let s = "";
  for (let i = 0; i < B.length; i += 2) s += String.fromCharCode(B[i] | (B[i + 1] ?? 0) << 8);
  return s;
}] };
var encodings = ENC;
TYPES["text.encoding"] = Object.fromEntries(Object.entries(ENC).map(([k, [g, d]]) => [k, new PObj("System.Text." + k + "Encoding", { EncodingName: k }, { methods: { getbytes: g, getstring: d } })]));
var Interp = class {
  constructor() {
    this.scopes = [/* @__PURE__ */ new Map()];
    this.fns = /* @__PURE__ */ new Map();
    this.aliases = {};
    this.errs = [];
    this.last = true;
    this.exitcode = 0;
    this.stopped = false;
    this.depth = 0;
    this.n = 0;
  }
  // variables
  auto(n) {
    return void 0;
  }
  // overridden
  find(k) {
    for (let i = this.scopes.length - 1; i >= 0; i--) if (this.scopes[i].has(k)) return this.scopes[i];
    return null;
  }
  getVar(name) {
    let k = name.toLowerCase();
    const m = /^(global|script|local|private|using):(.*)$/.exec(k);
    if (m) {
      k = m[2];
      if (m[1] === "global") return this.scopes[0].get(k) ?? null;
    }
    const a = this.auto(k);
    if (a !== void 0) return a;
    return this.find(k)?.get(k) ?? null;
  }
  setVar(name, v) {
    let k = name.toLowerCase();
    const m = /^(global|script|local|private):(.*)$/.exec(k);
    let S = this.scopes.at(-1);
    if (m) {
      k = m[2];
      if (m[1] === "global") S = this.scopes[0];
      else if (m[1] === "script") S = this.scopes[this.script ?? 0];
    }
    if (/^env:/.test(k)) {
      this.setEnv(name.slice(4), v);
      return;
    }
    if (["true", "false", "null"].includes(k)) {
      if (k === "null") return;
      throw err(`Cannot overwrite variable ${k} because it is read-only or constant.`, "VariableNotWritable", "WriteError", k, "SessionStateUnauthorizedAccessException");
    }
    if (["pshome", "host", "pid", "home", "psversiontable"].includes(k)) throw err(`Cannot overwrite variable ${name} because it is read-only or constant.`, "VariableNotWritable", "WriteError", name, "SessionStateUnauthorizedAccessException");
    const T = this.types?.get(k);
    S.set(k, T ? cast(T, v) : v);
  }
  check() {
    if (this.stopped) throw new Stop();
  }
  async breathe() {
    if (++this.n % 200 === 0) {
      await new Promise((r) => setTimeout(r));
      this.check();
    }
  }
  sleep(ms) {
    return new Promise((res, rej) => {
      const t = setTimeout(() => {
        this.wake = null;
        res();
      }, ms);
      this.wake = () => {
        clearTimeout(t);
        this.wake = null;
        rej(new Stop());
      };
    });
  }
  // statements. emit(v) gets every object that leaves the statement
  async block(b, emit) {
    for (const s of b.body) await this.stmt(s, emit);
  }
  async collect(b) {
    const R = [];
    await this.block(b, (v) => {
      R.push(...Array.isArray(v) ? v : [v]);
    });
    return R;
  }
  async stmt(s, emit) {
    this.check();
    await this.breathe();
    switch (s.k) {
      case "pipe":
      case "set":
        return this.pipe(s, emit);
      case "if":
        for (const [c, b] of s.L) if (truthy(await this.val(c))) return this.block(b, emit);
        if (s.other) await this.block(s.other, emit);
        return;
      case "foreach":
        for (const x of arr(await this.val(s.e))) {
          this.setVar(s.v, x);
          if (await this.loop(s.b, emit)) break;
        }
        return;
      case "for":
        if (s.a) await this.pipe(s.a, () => {
        });
        while (!s.c || truthy(await this.val(s.c))) {
          await this.breathe();
          if (await this.loop(s.b, emit)) break;
          if (s.n) await this.pipe(s.n, () => {
          });
        }
        return;
      case "while":
        while (truthy(await this.val(s.c))) {
          await this.breathe();
          if (await this.loop(s.b, emit)) break;
        }
        return;
      case "do":
        do {
          await this.breathe();
          if (await this.loop(s.b, emit)) break;
        } while (truthy(await this.val(s.c)) !== s.until);
        return;
      case "switch": {
        for (const v of arr(await this.val(s.e))) {
          let hit = false;
          this.scopes.at(-1).set("_", v);
          try {
            for (const [t, b] of s.L) {
              if (t === "default") {
                if (!hit) {
                  hit = true;
                  await this.block(b, emit);
                }
                continue;
              }
              let ok;
              if (t.k === "sb") ok = truthy(one(await this.collect(t.b)));
              else {
                const x = await this.ev(t);
                if (s.mode === "regex") {
                  const m = new RegExp(str(x), "i").exec(str(v));
                  ok = !!m;
                  if (m) this.matches(m);
                } else ok = s.mode === "wildcard" ? wild(str(x)).test(str(v)) : cmp(v, x) === 0;
              }
              if (ok) {
                hit = true;
                await this.block(b, emit);
              }
            }
          } catch (e) {
            if (e instanceof Flow && e.k === "break") return;
            if (e instanceof Flow && e.k === "continue") continue;
            throw e;
          }
        }
        return;
      }
      case "func":
        this.fns.set(s.name.toLowerCase(), { name: s.name, b: s.b, filter: s.filter });
        return;
      case "break":
      case "continue":
        throw new Flow(s.k);
      case "return": {
        if (s.e) await this.pipe(s.e, emit);
        throw new Flow("return");
      }
      case "exit":
        throw new Flow("exit", s.e ? await this.val(s.e) : 0);
      case "throw": {
        const v = s.e ? await this.val(s.e) : "ScriptHalted";
        if (v instanceof PSErr) throw v;
        const e = new PSErr(str(v), { id: str(v), cat: "OperationStopped", target: str(v), ex: "RuntimeException" });
        e.node = s;
        e.thrown = true;
        e.term = true;
        throw e;
      }
      case "try": {
        const deep = this.scopes.length;
        try {
          this.trying = (this.trying ?? 0) + 1;
          try {
            await this.block(s.b, emit);
          } finally {
            this.trying--;
          }
        } catch (e) {
          if (!(e instanceof PSErr) || !s.C.length) throw e;
          this.scopes.length = deep;
          this.errs.unshift(e);
          const C = s.C.find(([T]) => !T.length || T.some((t) => t.toLowerCase().replace(/^.*\./, "") === e.ex.toLowerCase()));
          if (!C) throw e;
          const S = this.scopes.at(-1), old = S.get("_");
          S.set("_", e);
          try {
            await this.block(C[1], emit);
          } finally {
            S.set("_", old);
          }
        } finally {
          if (s.f) await this.block(s.f, emit);
        }
        return;
      }
      default:
        throw new Error("unknown statement " + s.k);
    }
  }
  async loop(b, emit) {
    try {
      await this.block(b, emit);
    } catch (e) {
      if (e instanceof Flow && e.k === "break") return true;
      if (e instanceof Flow && e.k === "continue") return false;
      throw e;
    }
    return false;
  }
  async pipe(p, emit) {
    if (p.k !== "pipe" && p.k !== "set") return this.stmt(p, emit);
    if (p.k === "set") {
      let v;
      if (p.v.k === "pipe" || p.v.k === "set") v = await this.val(p.v);
      else {
        const R = [];
        await this.stmt(p.v, (x) => R.push(...Array.isArray(x) ? x : [x]));
        v = one(R);
      }
      await this.assign(p.to, p.op, v);
      if (this.passSet) emit(v);
      this.last = true;
      return;
    }
    let input = null;
    for (let i = 0; i < p.L.length; i++) {
      const st = p.L[i], end = i === p.L.length - 1;
      const out = [];
      const E = (v) => {
        if (v === void 0) return;
        if (Array.isArray(v)) for (const x of v) E2(x);
        else E2(v);
      };
      const E2 = (v) => {
        if (end && !st.redir?.length) emit(v);
        else out.push(v);
      };
      if (st.k === "e") {
        const v = await this.ev(st.e);
        if (!(st.e.k === "inc" || st.e.k === "un" && /\+\+|--/.test(st.e.op))) {
          if (v !== null && v !== void 0) E(v);
          else if (!end) out.push(null);
        }
        this.last = true;
      } else await this.command(st, input, E);
      if (st.redir?.length) await this.redirect(st, out, end ? emit : null);
      input = out;
    }
  }
  async redirect(st, out, emit) {
    for (const r of st.redir) {
      if (r.to) {
        if (r.fd === "2") out.push(...st._err ?? []);
        st._err = [];
        continue;
      }
      const f = await this.ev(r.f);
      if (r.fd === "2") {
        if (f !== null) this.toFile(str(f), (st._err ?? []).map((e) => this.errText(e)).join(""), r.add);
        st._err = [];
        continue;
      }
      if (f !== null) this.toFile(str(f), this.format(out), r.add);
      out.length = 0;
    }
    if (emit) for (const x of out.splice(0)) emit(x);
  }
  async val(p) {
    if (p.k !== "pipe") {
      if (p.k === "set") {
        const R3 = [];
        await this.pipe(p, () => {
        });
        void R3;
        return this.ev(p.to);
      }
      const R2 = [];
      await this.stmt(p, (v) => R2.push(v));
      return one(R2);
    }
    if (p.L.length === 1 && p.L[0].k === "e" && !p.L[0].redir?.length) return this.ev(p.L[0].e);
    const R = [];
    await this.pipe(p, (v) => R.push(v));
    return one(R);
  }
  async assign(t, op, v) {
    if (t.k === "arr") {
      const V = arr(v);
      for (let i = 0; i < t.L.length; i++) await this.assign(t.L[i], "", i === t.L.length - 1 ? one(V.slice(i)) : V[i] ?? null);
      return;
    }
    if (t.k === "cast") {
      (this.types ??= /* @__PURE__ */ new Map()).set(t.a.n?.toLowerCase(), t.t);
      return this.assign(t.a, op, cast(t.t, op ? await this.bin(op, await this.ev(t.a), v) : v));
    }
    if (op === "??") {
      if (await this.ev(t) != null) return;
      op = "";
    }
    if (op) v = await this.bin(op, await this.ev(t), v);
    if (t.k === "var") {
      this.setVar(t.n, v);
      return;
    }
    if (t.k === "prop") {
      const o = await this.ev(t.o);
      const n = typeof t.n === "string" ? t.n : str(await this.ev(t.n));
      if (o instanceof HTable) o.set(n, v);
      else if (o instanceof PObj) {
        if (!o.has(n)) throw err(`The property '${n}' cannot be found on this object. Verify that the property exists and can be set.`, "PropertyNotFound", "InvalidOperation", "", "RuntimeException");
        o.set(n, v);
      } else throw err(`The property '${n}' cannot be found on this object. Verify that the property exists and can be set.`, "PropertyNotFound", "InvalidOperation", "", "RuntimeException");
      return;
    }
    if (t.k === "idx") {
      const o = await this.ev(t.o), i = await this.ev(t.e);
      if (o instanceof HTable) o.set(i, v);
      else if (Array.isArray(o)) {
        const n = i < 0 ? o.length + i : i;
        if (n >= o.length || n < 0) throw err("Index was outside the bounds of the array.", "System.IndexOutOfRangeException", "OperationStopped", "", "IndexOutOfRangeException");
        o[n] = v;
      }
      return;
    }
    throw err("The assignment expression is not valid. The input to an assignment operator must be an object that is able to accept assignments, such as a variable or a property.", "InvalidLeftHandSide", "ParserError", "", "ParentContainsErrorRecordException");
  }
  // expressions
  async ev(e) {
    switch (e.k) {
      case "str":
        return e.v;
      case "num":
        return e.v;
      case "cat": {
        let s = "";
        for (const p of e.P) s += typeof p === "string" ? p : str(await this.ev(p));
        return s;
      }
      case "var":
        if (/^env:/i.test(e.n)) return this.getEnv(e.n.slice(4));
        if (/^(function|alias|variable|hk\w\w):/i.test(e.n)) return null;
        return this.getVar(e.n);
      case "arr": {
        const R = [];
        for (const x of e.L) R.push(await this.ev(x));
        return R;
      }
      case "sub":
        return one(await this.collect(e.b));
      case "asub":
        return this.collect(e.b);
      case "par":
        return this.val(e.e);
      case "sb":
        return new SB(e.b, this.scopes.at(-1));
      case "type":
        return new TypeRef(e.t);
      case "splat":
        return this.getVar(e.n);
      case "hash": {
        const H = new HTable();
        for (const [k, v] of e.L) {
          let x;
          if (v.k === "pipe") x = await this.val(v);
          else {
            const R = [];
            await this.stmt(v, (q) => R.push(q));
            x = one(R);
          }
          H.set(await this.ev(k), x);
        }
        return H;
      }
      case "cast": {
        if (/^ordered$/i.test(e.t)) {
          const h = await this.ev(e.a);
          return h;
        }
        return cast(e.t, await this.ev(e.a));
      }
      case "un":
        return this.unary(e);
      case "bin": {
        if (e.op === "and") return truthy(await this.ev(e.a)) && truthy(await this.ev(e.b));
        if (e.op === "or") return truthy(await this.ev(e.a)) || truthy(await this.ev(e.b));
        const a = await this.ev(e.a);
        return this.bin(e.op, a, await this.ev(e.b));
      }
      case "inc": {
        const v = toNum(await this.ev(e.o));
        await this.assign(e.o, "", v + e.d);
        return v;
      }
      case "idx":
        return this.index(await this.ev(e.o), await this.ev(e.e));
      case "prop": {
        const o = await this.ev(e.o);
        const n = typeof e.n === "string" ? e.n : str(await this.ev(e.n));
        if (o instanceof TypeRef) {
          const v2 = this.static(o)[n.toLowerCase()];
          return typeof v2 === "function" && v2.length === 0 && v2.prop ? v2() : v2 ?? null;
        }
        const v = member(o, n);
        return v === void 0 ? null : v;
      }
      case "call":
        return this.method(e);
      case "pipe":
        return this.val(e);
      default:
        throw new Error("unknown expression " + e.k);
    }
  }
  static(t) {
    const k = t.n.toLowerCase().replace(/^system\./, "");
    const T = TYPES[k];
    if (!T) {
      try {
        cast(t.n, null);
        return {};
      } catch (e) {
        throw e;
      }
    }
    return T;
  }
  index(o, i) {
    if (o == null) throw err("Cannot index into a null array.", "NullArray", "InvalidOperation", "", "RuntimeException");
    if (o instanceof HTable) return Array.isArray(i) ? i.map((x) => o.get(x) ?? null) : o.get(i) ?? null;
    if (Array.isArray(i)) return i.map((x) => this.index(o, x)).filter((x) => x !== null);
    if (typeof o === "string" || Array.isArray(o)) {
      const n = toNum(i);
      return o[n < 0 ? o.length + n : n] ?? null;
    }
    if (o instanceof PObj && typeof i === "string") return o.get(i) ?? null;
    return toNum(i) === 0 || toNum(i) === -1 ? o : null;
  }
  async unary(e) {
    if (e.op === "++" || e.op === "--") {
      const v2 = toNum(await this.ev(e.a)) + (e.op === "++" ? 1 : -1);
      await this.assign(e.a, "", v2);
      return v2;
    }
    const v = await this.ev(e.a);
    switch (e.op) {
      case "!":
      case "-not":
        return !truthy(v);
      case "-":
        return -toNum(v);
      case "+":
        return toNum(v);
      case "-bnot":
        return ~toNum(v);
      case "-join":
        return arr(v).map(str).join("");
      case "-split":
        return arr(v).flatMap((x) => str(x).trim().split(/\s+/));
    }
    return v;
  }
  matches(m) {
    const H = new HTable();
    m.forEach((x, i) => {
      if (x !== void 0) H.set(i, x);
    });
    for (const [k, x] of Object.entries(m.groups ?? {})) if (x !== void 0) H.set(k, x);
    this.scopes.at(-1).set("matches", H);
  }
  bin(op, a, b) {
    let cs = false;
    const M = /^([ci])(eq|ne|gt|ge|lt|le|like|notlike|match|notmatch|contains|notcontains|in|notin|replace|split)$/.exec(op);
    if (M) {
      cs = M[1] === "c";
      op = M[2];
    }
    const ci = !cs;
    const rx = (x, g = "") => {
      let fl = "";
      x = str(x).replace(/^\(\?([ismx]+)\)/, (_, f) => {
        fl = f.replace(/[ix]/g, "");
        return "";
      });
      try {
        return new RegExp(str(x).replace(/\(\?<(\w+)>/g, "(?<$1>").replace(/\(\?i\)/g, ""), (ci ? "i" : "") + fl + g);
      } catch {
        throw err(`parsing "${str(x)}" - Invalid pattern.`, "InvalidRegex", "OperationStopped", "", "ArgumentException");
      }
    };
    const filt = (f) => Array.isArray(a) ? a.filter(f) : f(a);
    switch (op) {
      case "+":
        if (typeof a === "number") return a + toNum(b);
        if (a == null) return b;
        if (Array.isArray(a)) return [...a, ...arr(b === null ? [null] : b)];
        if (a instanceof HTable) {
          const H = new HTable();
          for (const k of a.keys()) H.set(k, a.get(k));
          for (const k of b.keys()) H.set(k, b.get(k));
          return H;
        }
        if (a instanceof Date) return new Date(+a + (b instanceof TS ? b.ms : toNum(b)));
        if (a instanceof TS) return new TS(a.ms + b.ms);
        return str(a) + str(b);
      case "-":
        if (a instanceof Date) return b instanceof TS ? new Date(+a - b.ms) : new TS(+a - +toDate(b));
        if (a instanceof TS) return new TS(a.ms - b.ms);
        return toNum(a) - toNum(b);
      case "*":
        if (typeof a === "string") return a.repeat(Math.max(0, toNum(b)));
        if (Array.isArray(a)) return Array.from({ length: toNum(b) }, () => a).flat();
        return toNum(a) * toNum(b);
      case "/":
        if (toNum(b) === 0) throw err("Attempted to divide by zero.", "RuntimeException", "NotSpecified", "", "RuntimeException");
        return toNum(a) / toNum(b);
      case "%":
        if (toNum(b) === 0) throw err("Attempted to divide by zero.", "RuntimeException", "NotSpecified", "", "RuntimeException");
        return toNum(a) % toNum(b);
      case "..": {
        const x = Math.round(toNum(a)), y = Math.round(toNum(b));
        if (Math.abs(y - x) > 2e5) throw err("The range is too large for this simulator.", "RangeTooLarge", "InvalidArgument");
        return Array.from({ length: Math.abs(y - x) + 1 }, (_, i) => x + (y >= x ? i : -i));
      }
      case "f":
        return sformat(str(a), Array.isArray(b) ? b : [b]);
      case "eq":
        return filt((x) => cmp(x, b, ci) === 0);
      case "ne":
        return filt((x) => cmp(x, b, ci) !== 0);
      case "gt":
        return filt((x) => cmp(x, b, ci) > 0);
      case "ge":
        return filt((x) => cmp(x, b, ci) >= 0);
      case "lt":
        return filt((x) => cmp(x, b, ci) < 0);
      case "le":
        return filt((x) => cmp(x, b, ci) <= 0);
      case "like":
        return filt((x) => wild(str(b), ci).test(str(x)));
      case "notlike":
        return filt((x) => !wild(str(b), ci).test(str(x)));
      case "match": {
        const r = rx(b);
        if (Array.isArray(a)) return a.filter((x) => r.test(str(x)));
        const m = r.exec(str(a));
        if (m) this.matches(m);
        return !!m;
      }
      case "notmatch":
        return filt((x) => !rx(b).test(str(x)));
      case "contains":
        return arr(a).some((x) => cmp(x, b, ci) === 0);
      case "notcontains":
        return !arr(a).some((x) => cmp(x, b, ci) === 0);
      case "in":
        return arr(b).some((x) => cmp(x, a, ci) === 0);
      case "notin":
        return !arr(b).some((x) => cmp(x, a, ci) === 0);
      case "replace": {
        const [p, r = ""] = arr(b);
        const f = (x) => str(x).replace(rx(p, "g"), str(r).replace(/\$\{(\w+)\}/g, "$$<$1>"));
        return Array.isArray(a) ? a.map(f) : f(a);
      }
      case "split": {
        const [p, n] = arr(b);
        const f = (x) => {
          const L = str(x).split(rx(p));
          return n > 0 && L.length > n ? [...L.slice(0, n - 1), str(x).split(rx(p)).slice(n - 1).join(str(p))] : L;
        };
        return arr(a).flatMap(f);
      }
      case "join":
        return arr(a).map(str).join(str(b));
      case "is":
        return isType(a, b instanceof TypeRef ? b.n : str(b));
      case "isnot":
        return !isType(a, b instanceof TypeRef ? b.n : str(b));
      case "as":
        try {
          return cast(b.n, a);
        } catch {
          return null;
        }
      case "xor":
        return truthy(a) !== truthy(b);
      case "band":
        return Number(BigInt(toNum(a)) & BigInt(toNum(b)));
      case "bor":
        return Number(BigInt(toNum(a)) | BigInt(toNum(b)));
      case "bxor":
        return Number(BigInt(toNum(a)) ^ BigInt(toNum(b)));
      case "shl":
        return toNum(a) * 2 ** toNum(b);
      case "shr":
        return Math.floor(toNum(a) / 2 ** toNum(b));
      default:
        throw new Error("unknown operator " + op);
    }
  }
  async method(e) {
    const o = await this.ev(e.o);
    const n = typeof e.n === "string" ? e.n : str(await this.ev(e.n));
    const k = n.toLowerCase();
    const A = [];
    for (const x of e.A) A.push(await this.ev(x));
    const no = (t) => err(`Method invocation failed because [${t}] does not contain a method named '${n}'.`, "MethodNotFound", "InvalidOperation", n + ":String", "RuntimeException");
    if (o instanceof TypeRef) {
      if (k === "new") {
        const c = this.static(o).new;
        if (!c) throw no(o.n);
        return c(...A);
      }
      const f = this.static(o)[k];
      if (typeof f !== "function") throw no(o.n);
      return f.apply(this, A);
    }
    if (o == null) throw err("You cannot call a method on a null-valued expression.", "InvokeMethodOnNull", "InvalidOperation", "", "RuntimeException");
    if (k === "gettype") return typeObj(typeName(o));
    if (typeof o === "string" && STR[k]) return STR[k](o, ...A);
    if (o instanceof Date && DATE[k]) return DATE[k](o, ...A);
    if (o instanceof TS && k === "tostring") return tsStr(o);
    if (o instanceof HTable) {
      if (k === "add") {
        o.set(A[0], A[1]);
        return void 0;
      }
      if (k === "remove") {
        o.del(A[0]);
        return void 0;
      }
      if (/^contains(key)?$/.test(k)) return o.has(A[0]);
      if (k === "containsvalue") return o.vals().some((v) => cmp(v, A[0]) === 0);
      if (k === "clear") {
        o.map.clear();
        return void 0;
      }
      if (k === "getenumerator") return o.keys().map((x) => new PObj("System.Collections.DictionaryEntry", { Name: x, Key: x, Value: o.get(x) }));
    }
    if (Array.isArray(o)) {
      if (k === "contains") return o.some((x) => cmp(x, A[0], false) === 0);
      if (k === "indexof") return o.findIndex((x) => cmp(x, A[0], false) === 0);
      if (k === "add") {
        if (o.list) {
          o.push(A[0]);
          return void 0;
        }
        throw err('Exception calling "Add" with "1" argument(s): "Collection was of a fixed size."', "NotSupportedException", "NotSpecified", "", "MethodInvocationException");
      }
      if (k === "toarray") return [...o];
      if (k === "foreach" || k === "where") {
        const R = [];
        for (const x of o) {
          const v = one(await this.call(A[0], [], x));
          if (k === "where") {
            if (truthy(v)) R.push(x);
          } else R.push(...arr(v));
        }
        return R;
      }
      if (o.length && o[0] !== null) {
        const R = [];
        for (const x of o) R.push(...arr(await this.method({ ...e, o: { k: "num", v: x }, A: A.map((v) => ({ k: "num", v })) })));
        return R;
      }
    }
    if (o instanceof PObj) {
      const f = o.methods?.[k];
      if (f) {
        const r = await f.apply(this, A);
        return r;
      }
      if (k === "tostring") return A[0] !== void 0 && typeof o.raw === "number" ? nfmt(o.raw, str(A[0])) : str(o);
      if (k === "equals") return o === A[0];
    }
    if (k === "tostring") return A[0] !== void 0 ? nfmt(o, str(A[0])) : str(o);
    if (k === "compareto") return cmp(o, A[0]);
    throw no(typeName(o));
  }
  async call(sb, args = [], it, input) {
    const S = this.scopes.at(-1);
    const had = S.has("_"), old = S.get("_");
    if (it !== void 0) S.set("_", it);
    const R = [];
    try {
      if (sb.b.param) {
        await this.func({ name: "", b: sb.b }, args.map((v) => ({ v })), input ?? [], (v) => R.push(v));
        return R;
      }
      const oa = S.get("args");
      if (args.length) S.set("args", args);
      try {
        for (const b of [sb.b.begin, sb.b.process, sb.b.end]) if (b) await this.block(b, (v) => R.push(v));
        await this.block(sb.b, (v) => {
          R.push(...Array.isArray(v) ? v : [v]);
        });
      } finally {
        S.set("args", oa);
      }
    } catch (e) {
      if (!(e instanceof Flow && e.k === "return")) throw e;
    } finally {
      if (it !== void 0) {
        if (had) S.set("_", old);
        else S.delete("_");
      }
    }
    return R;
  }
  async func(f, A, input, emit) {
    if (++this.depth > 120) {
      this.depth = 0;
      throw err("The script failed due to call depth overflow.", "CallDepthOverflow", "InvalidOperation", "", "ScriptCallDepthException");
    }
    const S = /* @__PURE__ */ new Map();
    const P = (f.b.param ?? []).map((p) => ({ n: p.name, t: p.type, sw: /^switch$/i.test(p.type ?? ""), pos: true, def: p.def, must: /mandatory/i.test(p.attr), pipe: /ValueFromPipeline(?!ByProp)/i.test(p.attr), set: /ValidateSet\(([^)]*)\)/i.exec(p.attr)?.[1] }));
    const b = await this.bind(f.name, P, A, true);
    this.scopes.push(S);
    try {
      for (const p of P) {
        if (b.p[p.n] !== void 0) {
          S.set(p.n.toLowerCase(), p.t ? cast(p.t, b.p[p.n]) : b.p[p.n]);
          if (p.set && !p.set.replace(/["'\s]/g, "").toLowerCase().split(",").includes(str(b.p[p.n]).toLowerCase())) throw err(`Cannot validate argument on parameter '${p.n}'. The argument "${str(b.p[p.n])}" does not belong to the set "${p.set.replace(/["'\s]/g, "")}" specified by the ValidateSet attribute. Supply an argument that is in the set and then try the command again.`, "ParameterArgumentValidationError," + f.name, "InvalidData", "", "ParentContainsErrorRecordException");
        } else S.set(p.n.toLowerCase(), p.def ? await this.ev(p.def) : p.sw ? false : p.must && !p.pipe ? await this.supply(f.name, p) : p.t && /^int|^double/i.test(p.t) ? 0 : null);
      }
      S.set("args", b.rest);
      S.set("psboundparameters", new HTable(Object.entries(b.p)));
      S.set("input", input ?? []);
      S.set("myinvocation", custom({ MyCommand: f.name, Line: "" }));
      const go = async (B, it) => {
        if (!B) return;
        if (it !== void 0) {
          S.set("_", it);
          const pp = P.find((p) => p.pipe);
          if (pp) S.set(pp.n.toLowerCase(), it);
        }
        await this.block(B, emit);
      };
      if (f.b.begin) await go(f.b.begin);
      if (f.b.process) {
        if (input) for (const x of input) await go(f.b.process, x);
        else await go(f.b.process);
      }
      if (f.filter) {
        for (const x of input ?? []) await go(f.b, x);
      } else {
        const pp = P.find((p) => p.pipe);
        if (pp && input?.length) S.set(pp.n.toLowerCase(), f.b.process ? S.get(pp.n.toLowerCase()) : input.at(-1));
        await this.block(f.b, emit);
      }
      if (f.b.end) await go(f.b.end);
    } catch (e) {
      if (!(e instanceof Flow && e.k === "return")) throw e;
    } finally {
      this.scopes.pop();
      this.depth--;
    }
  }
  // parameter binding, for cmdlets and functions
  async bind(cmd, P, A, loose) {
    const p = {}, rest = [], pos = [];
    const L = [];
    for (const a of A) if (a.splat) {
      const v = a.splat;
      if (v instanceof HTable) for (const k of v.keys()) L.push({ p: k, v: v.get(k), has: true });
      else for (const x of arr(v)) L.push({ v: x });
    } else L.push(a);
    for (let i = 0; i < L.length; i++) {
      const a = L[i];
      if (a.p === void 0) {
        pos.push(a.v);
        continue;
      }
      const q = a.p.toLowerCase();
      let D = P.find((x) => x.n.toLowerCase() === q || x.al?.includes(q));
      if (!D) {
        const C = P.filter((x) => x.n.toLowerCase().startsWith(q));
        if (C.length === 1) D = C[0];
        else if (C.length > 1) throw new PSErr(`Parameter cannot be processed because the parameter name '${a.p}' is ambiguous. Possible matches include: ${C.map((x) => "-" + x.n).join(" ")}.`, { id: "AmbiguousParameter," + cmd, cat: "InvalidArgument", target: "", ex: "ParameterBindingException", cmd });
      }
      if (!D) {
        if (loose && !P.length) {
          rest.push("-" + a.p);
          if (a.v !== void 0) rest.push(a.v);
          continue;
        }
        throw new PSErr(`A parameter cannot be found that matches parameter name '${a.p}'.`, { id: "NamedParameterNotFound," + cmd, cat: "InvalidArgument", target: "", ex: "ParameterBindingException", cmd });
      }
      if (D.sw) {
        p[D.n] = a.v === void 0 ? true : truthy(a.v);
        continue;
      }
      let v = a.v;
      if (v === void 0 && !a.has) {
        if (i + 1 < L.length && L[i + 1].p === void 0) v = L[++i].v;
        else throw new PSErr(`Missing an argument for parameter '${D.n}'. Specify a parameter of type '${D.t ? "System." + D.t : D.arr ? "System.String[]" : "System.String"}' and try again.`, { id: "MissingArgument," + cmd, cat: "InvalidArgument", target: "", ex: "ParameterBindingException", cmd });
      }
      p[D.n] = v;
    }
    const F = P.filter((x) => x.pos !== void 0 && x.pos !== false && p[x.n] === void 0 && !x.sw).sort((x, y) => (x.pos === true ? 0 : x.pos) - (y.pos === true ? 0 : y.pos));
    for (const v of pos) {
      const D = F.shift();
      if (D) {
        if (D.rem) {
          p[D.n] = [...arr(p[D.n]), v];
          F.unshift(D);
        } else p[D.n] = v;
      } else if (loose) rest.push(v);
      else throw new PSErr(`A positional parameter cannot be found that accepts argument '${str(v)}'.`, { id: "PositionalParameterNotFound," + cmd, cat: "InvalidArgument", target: "", ex: "ParameterBindingException", cmd });
    }
    if (!loose) {
      for (const D of P) if (p[D.n] !== void 0 && D.t && D.t !== "sb") {
        try {
          p[D.n] = D.arr ? arr(p[D.n]).map((v) => cast(D.t, v)) : cast(D.t, p[D.n]);
        } catch (e) {
          throw new PSErr(`Cannot bind parameter '${D.n}'. ${e.message}`, { id: "CannotConvertArgumentNoMessage," + cmd, cat: "InvalidArgument", target: "", ex: "ParameterBindingException", cmd });
        }
      } else if (p[D.n] !== void 0 && D.arr) p[D.n] = arr(p[D.n]);
    }
    return { p, rest };
  }
  async supply(cmd, p) {
    this.write(`
cmdlet ${cmd} at command pipeline position 1
Supply values for the following parameters:
`);
    const v = await this.term.ask(p.n + ": ", { secret: p.t === "securestring" });
    return p.t === "securestring" ? secure(v) : v;
  }
  async argv(A) {
    const L = [];
    for (const a of A) {
      if (a.p !== void 0) {
        L.push({ p: a.p, raw: a.raw, v: a.v ? await this.ev(a.v) : void 0 });
        continue;
      }
      if (a.v.k === "splat") {
        L.push({ splat: this.getVar(a.v.n) });
        continue;
      }
      L.push({ v: await this.ev(a.v), node: a.v });
    }
    return L;
  }
  resolve(name) {
    let n = name, k = n.toLowerCase();
    for (let i = 0; i < 5; i++) {
      const a = this.aliases[k] ?? ALIASES[k];
      if (!a) break;
      n = a;
      k = a.toLowerCase();
    }
    return n;
  }
  async command(st, input, emit) {
    this.check();
    let nm = st.name;
    let name;
    const head = nm.k === "str" ? nm.v : null;
    if (head === null) {
      const v = await this.ev(nm);
      if (v instanceof SB) {
        const A = await this.argv(st.A);
        const run = st.call === "." ? this.call(v, A.map((a) => a.v)) : (async () => {
          const R = [];
          await this.func({ name: "", b: v.b }, A, input ?? [], (x) => R.push(x));
          return R;
        })();
        emit(await run);
        return;
      }
      if (v instanceof PObj && v.has("Name") && /Command|Alias|Cmdlet/.test(v.tn[0])) name = v.get("Name");
      else name = str(v);
    } else name = head;
    if (!name) throw err("The expression after '&' in a pipeline element produced an object that was not valid. It must result in a command name, a script block, or a CommandInfo object.", "BadExpression", "InvalidOperation", "", "RuntimeException");
    const full = this.resolve(name);
    const k = full.toLowerCase();
    st._err = [];
    const hook = (e) => {
      e.cmd ??= full;
      e.node ??= st;
      e.raw ??= null;
    };
    this.curCmd = st;
    const F = this.fns.get(k);
    const D = CMDLETS[k];
    const t0 = this.errs.length;
    try {
      if (F) {
        await this.func(F, await this.argv(st.A), input ?? void 0, emit);
        this.last = true;
      } else if (D) {
        const A = await this.argv(st.A);
        const ok = await this.cmdlet(D, A, input, emit, st);
        this.last = ok !== false && this.errs.length === t0;
        this.note?.("cmdlet", D.name, this.last);
      } else await this.external(full, name, st, input, emit);
    } catch (e) {
      if (e instanceof PSErr) {
        hook(e);
        this.last = false;
        const ea = (st.ea ?? str(this.getVar("ErrorActionPreference") ?? "Continue")).toLowerCase();
        if (e.thrown || this.trying || ea === "stop" && !e.soft) throw e;
        this.problem(e, st);
        return;
      }
      if (e instanceof RangeError && /call stack/.test(e.message)) throw err("The script failed due to call depth overflow.", "CallDepthOverflow", "InvalidOperation");
      throw e;
    }
  }
  problem(e, st) {
    this.errs.unshift(e);
    if (this.errs.length > 60) this.errs.pop();
    const quiet = /^(silentlycontinue|ignore)$/i.test(st?.ea ?? str(this.getVar("ErrorActionPreference") ?? ""));
    if (quiet) return;
    if (st?.redir?.some((r) => r.fd === "2" || r.fd === "*")) {
      st._err.push(e);
      return;
    }
    this.flush?.();
    this.writeErr(this.errText(e));
  }
  errText(e) {
    if (e.plain) return e.message + "\n";
    const s = e.node?.src ?? this.line ?? "";
    const col = (e.node?.at ?? 0) + 1;
    const l1 = s.split("\n")[0];
    const nf = e.id === "CommandNotFoundException";
    const w = nf ? "" : e.cmd;
    return `${e.cmd ? e.cmd + " : " : ""}${e.message}
At line:1 char:${col}
+ ${l1.slice(0, 100)}
+ ${"~".repeat(Math.max(1, Math.min(100, l1.length)))}
    + CategoryInfo          : ${e.cat}: (${str(e.target)}:${e.tt || "Object"}) [${w ?? ""}], ${e.ex}
    + FullyQualifiedErrorId : ${e.id}${w && !e.id.includes(",") && !e.thrown ? ",Microsoft.PowerShell.Commands." + e.cmd.replace("-", "") + "Command" : ""}
 
`;
  }
  async cmdlet(D, A, input, emit, st) {
    const C = COMMON.concat(D.P);
    const { p } = await this.bind(D.name, C, A, false);
    st.ea = p.ErrorAction !== void 0 ? str(p.ErrorAction) : void 0;
    for (const x of D.P) if (x.must && p[x.n] === void 0 && !(input?.length && (x.pipe || x.by))) p[x.n] = await this.supply(D.name, x);
    const out = p.OutVariable ? [] : null;
    const E = (v) => {
      out?.push(...arr(v));
      if (v !== void 0 && v !== null) emit(v);
    };
    const c = { sh: this, p, input: input ?? [], piped: input != null, emit: E, D, st, term: this.term, m: this.m, vfs: this.m?.vfs, who: this.who, reg: this.m?.reg, sys: this.m?.sys, wait: (ms) => this.sleep(ms), fail: (msg, id, cat, target, ex) => {
      const e = err(msg, id, cat, target, ex);
      e.cmd = D.name;
      e.node = st;
      if (/^stop$/i.test(st.ea ?? str(this.getVar("ErrorActionPreference") ?? "")) || this.trying && /^stop$/i.test(st.ea ?? "")) throw e;
      this.problem(e, st);
      if (p.ErrorVariable) this.setVar(str(p.ErrorVariable).replace(/^\+/, ""), e);
    }, verbose: (t) => {
      if (p.Verbose) this.writeC(`VERBOSE: ${t}
`, "y");
    }, may: (target, action) => {
      if (p.WhatIf) {
        this.write(`What if: Performing the operation "${action ?? D.name}" on target "${target}".
`);
        return false;
      }
      return true;
    } };
    c.names = (n, ...props) => {
      const D1 = D.P.find((x) => x.n === n);
      if (p[n] !== void 0) return arr(p[n]);
      const R = [];
      for (const x of c.input) {
        if (x == null) continue;
        if (typeof x === "string" || typeof x === "number") {
          R.push(x);
          continue;
        }
        for (const q of [n, ...D1?.al ?? [], ...props]) {
          const v = member(x, q);
          if (v !== void 0 && v !== null) {
            R.push(v);
            break;
          }
        }
      }
      return R;
    };
    const r = await D.f(c);
    this.note?.("ran", D.name, [], 0);
    if (p.OutVariable) this.setVar(str(p.OutVariable), one(out));
    return r;
  }
  // ---------- showing objects ----------
  format(L, w = this.width ?? 110) {
    return formatAll(L, w);
  }
};
var COMMON = parseP("ErrorAction/ea ErrorVariable/ev OutVariable/ov Verbose/vb? Debug? WarningAction/wa WarningVariable InformationAction WhatIf/wi? Confirm/cf?");
function parseP(s) {
  return (s ?? "").trim().split(/\s+/).filter(Boolean).map((x) => {
    x = x.replace(/^(\w+)(:\w+)((?:\/\w+)+)/, "$1$3$2");
    const m = /^(\w+)((?:\/\w+)*)(\[\])?(?::(\w+))?(\[\])?(?:@(\d))?([?!<>+]*)$/.exec(x);
    if (!m) throw new Error("bad parameter " + x);
    return { n: m[1], al: m[2] ? m[2].slice(1).toLowerCase().split("/") : void 0, arr: !!(m[3] || m[5]), t: m[4], pos: m[6] === void 0 ? void 0 : +m[6], sw: m[7].includes("?"), must: m[7].includes("!"), pipe: m[7].includes("<"), rem: m[7].includes("+") };
  });
}
function def(name, params, f, o = {}) {
  const D = { name, P: parseP(params), f, sum: o.sum, ex: o.ex, notes: o.notes, admin: o.admin };
  CMDLETS[name.toLowerCase()] = D;
  for (const a of (o.al ?? "").split(" ").filter(Boolean)) ALIASES[a] = name;
  return D;
}
var secure = (v) => new PObj("System.Security.SecureString", { Length: str(v).length }, { raw: str(v) });
var cell = (v) => v == null ? "" : Array.isArray(v) ? "{" + v.slice(0, 4).map(str).join(", ") + (v.length > 4 ? "..." : "") + "}" : str(v).replace(/\r?\n/g, " ");
function table(rows, cols, w, { hide } = {}) {
  const T = rows.map((r) => cols.map((c) => {
    const v = c.f(r);
    return { t: cell(v), n: typeof v === "number" };
  }));
  let C = cols.map((c, i) => ({ h: c.h, r: c.r ?? (T.length > 0 && T.every((x) => x[i].n || x[i].t === "") && T.some((x) => x[i].n)), w: Math.max(c.h.length, ...T.map((x) => x[i].t.length)), i, min: c.min ?? Math.max(4, Math.min(c.h.length, 10)) }));
  const sum = () => C.reduce((s, c) => s + c.w + 1, -1);
  while (sum() > w) {
    const b = C.filter((c) => c.w > c.min + 6).sort((x, y) => y.w - x.w)[0];
    if (!b) {
      if (C.length < 2) break;
      C.pop();
      continue;
    }
    b.w = Math.max(b.min + 6, b.w - Math.max(1, Math.min(sum() - w, b.w - (C.filter((c) => c !== b).sort((x, y) => y.w - x.w)[0]?.w ?? 0))));
  }
  const pad = (t, c, last) => {
    if (t.length > c.w) t = c.w > 3 ? t.slice(0, c.w - 3) + "..." : t.slice(0, c.w);
    return c.r ? t.padStart(c.w) : last ? t : t.padEnd(c.w);
  };
  const L = [];
  if (!hide) {
    L.push(C.map((c, i) => pad(c.h, c, i === C.length - 1)).join(" ").trimEnd());
    L.push(C.map((c, i) => pad("-".repeat(c.h.length), c, i === C.length - 1)).join(" ").trimEnd());
  }
  for (const r of T) L.push(C.map((c, i) => pad(r[c.i].t, c, i === C.length - 1)).join(" ").trimEnd());
  return L.join("\n") + "\n";
}
function listFmt(rows, namesOf, w = 110) {
  return rows.map((r) => {
    const N = namesOf(r);
    const m = Math.max(0, ...N.map((n) => n.h.length));
    return N.map((n) => {
      const v = n.f(r);
      const W = Math.max(20, w - m - 3);
      const L = [];
      for (let t of typeof v === "string" ? v.replace(/\t/g, "    ").split(/\r?\n/) : [cell(v)]) {
        while (t.length > W) {
          L.push(t.slice(0, W));
          t = t.slice(W);
        }
        L.push(t);
      }
      return `${n.h.padEnd(m)} : ${L.join("\n" + " ".repeat(m + 3))}`;
    }).join("\n") + "\n";
  }).join("\n");
}
var colOf = (n) => typeof n === "string" ? { h: n, f: (o) => member(o, n) ?? null } : n;
var viewOf = (o) => {
  for (const t of o.tn) {
    const v = VIEWS[t];
    if (v) return v;
  }
  const N = o.names();
  return N.length <= 4 ? { cols: N } : { list: N };
};
function formatAll(L, w) {
  let out = "";
  let i = 0;
  const blankEnd = () => {
    if (out && !out.endsWith("\n\n")) out += "\n";
  };
  while (i < L.length) {
    const o = L[i];
    if (o === null || o === void 0) {
      i++;
      continue;
    }
    if (o instanceof Fmt) {
      out += o.text;
      i++;
      continue;
    }
    if (o instanceof HTable) {
      const R = [];
      for (const k of o.keys()) R.push({ k, v: o.get(k) });
      out += "\n" + table(R, [{ h: "Name", f: (r) => str(r.k).padEnd(30), min: 25 }, { h: "Value", f: (r) => r.v, r: false }], w) + "\n\n";
      i++;
      continue;
    }
    if (o instanceof PSErr) {
      out += o.message + "\n";
      i++;
      continue;
    }
    if (o instanceof Date) {
      out += "\n" + dfmt(o, "F") + "\n\n\n";
      i++;
      continue;
    }
    if (o instanceof TS) {
      const N = "Days Hours Minutes Seconds Milliseconds Ticks TotalDays TotalHours TotalMinutes TotalSeconds TotalMilliseconds".split(" ");
      out += "\n\n" + listFmt([o], () => N.map(colOf), w) + "\n\n\n";
      i++;
      continue;
    }
    if (!(o instanceof PObj)) {
      out += Array.isArray(o) ? formatAll(o, w) : str(o) + "\n";
      i++;
      continue;
    }
    if (o.str !== void 0 && !VIEWS[o.tn[0]] && /Guid|String|Version|Exception|Runtime/.test(o.tn[0])) {
      out += /Runtime/.test(o.tn[0]) ? "\n" + table([o], ["IsPublic", "Name", "BaseType"].map(colOf), w) + "\n\n" : str(o) + "\n";
      i++;
      continue;
    }
    const v = viewOf(o);
    const key = (x) => x instanceof PObj ? viewOf(x) === v || !VIEWS[x.tn[0]] && !VIEWS[o.tn[0]] && x.names().join() === o.names().join() : false;
    const G = [o];
    while (i + G.length < L.length && key(L[i + G.length])) G.push(L[i + G.length]);
    i += G.length;
    out += show(G, v, w);
  }
  return out;
}
function show(G, v, w) {
  if (v.all) return v.all(G, w);
  if (v.text) return G.map((x) => v.text(x, w)).join("");
  if (v.group) {
    let out = "";
    let k = null, B = [];
    const flush = () => {
      if (B.length) out += "\n\n" + v.head(B[0]) + "\n\n\n" + table(B, v.cols.map(colOf), w) + "\n";
      B = [];
    };
    for (const x of G) {
      const n = v.group(x);
      if (n !== k) {
        flush();
        k = n;
      }
      B.push(x);
    }
    flush();
    return out + "\n";
  }
  if (v.cols) return "\n" + table(G, v.cols.map(colOf), w) + "\n\n";
  const N = v.list;
  return "\n\n" + listFmt(G, (o) => (N ?? o.names()).map(colOf), w) + "\n\n\n";
}

export {
  Lazy,
  lazy,
  PObj,
  HTable,
  SB,
  TS,
  TypeRef,
  Fmt,
  PSErr,
  Flow,
  Stop,
  err,
  arr,
  one,
  truthy,
  dateStr,
  tsStr,
  str,
  typeName,
  wild,
  isWild,
  custom,
  dfmt,
  nfmt,
  sformat,
  toNum,
  toDate,
  cast,
  cmp,
  STR,
  DATE,
  DPROP,
  TPROP,
  member,
  NATIVE,
  CMDLETS,
  ALIASES,
  TYPES,
  VIEWS,
  HELP,
  encodings,
  Interp,
  parseP,
  def,
  secure,
  table,
  listFmt,
  colOf,
  formatAll,
  show
};
