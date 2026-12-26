// src/kits/win/parse.js
var PSIncomplete = class extends Error {
};
var PSSyntax = class extends Error {
  constructor(m, at) {
    super(m);
    this.at = at;
  }
};
var BIN = { and: 0, or: 0, xor: 0, band: 1, bor: 1, bxor: 1, shl: 1, shr: 1 };
var CMP = "eq ne gt ge lt le like notlike match notmatch contains notcontains in notin replace split join is isnot as".split(" ");
for (const c of CMP) {
  BIN[c] = 2;
  if (!/^(is|isnot|as|join)$/.test(c)) {
    BIN["c" + c] = 2;
    BIN["i" + c] = 2;
  }
}
BIN.f = 5;
var ESC = { n: "\n", t: "	", r: "\r", 0: "\0", a: "\x07", b: "\b", f: "\f", v: "\v", e: "\x1B" };
var KW = /^(if|foreach|for|while|do|switch|function|filter|try|return|break|continue|exit|throw|param|begin|process|end|dynamicparam|trap)(?![\w-])/i;
var Parser = class _Parser {
  constructor(s) {
    this.s = s;
    this.i = 0;
  }
  fail(m) {
    throw new PSSyntax(m, this.i);
  }
  more(m) {
    throw new PSIncomplete(m);
  }
  get c() {
    return this.s[this.i];
  }
  has(t) {
    return this.s.startsWith(t, this.i);
  }
  re(r) {
    const y = new RegExp(r.source.replace(/^\^/, ""), r.flags.replace("g", "") + "y");
    y.lastIndex = this.i;
    return y.exec(this.s);
  }
  ws(nl = false) {
    for (; ; ) {
      const c = this.c;
      if (c === " " || c === "	" || c === "\r" || nl && c === "\n") this.i++;
      else if (c === "`" && /^`\r?\n/.test(this.s.slice(this.i, this.i + 3))) this.i += this.s[this.i + 1] === "\r" ? 3 : 2;
      else if (c === "`" && this.i === this.s.length - 1) this.more();
      else if (this.has("<#")) {
        const e = this.s.indexOf("#>", this.i);
        if (e < 0) this.more();
        this.i = e + 2;
      } else if (c === "#") {
        while (this.i < this.s.length && this.c !== "\n") this.i++;
      } else return;
    }
  }
  sep() {
    let n = 0;
    for (; ; ) {
      this.ws(true);
      if (this.c === ";") {
        this.i++;
        n++;
      } else return n;
    }
  }
  need(t, nl = true) {
    this.ws(nl);
    if (!this.has(t)) {
      if (this.i >= this.s.length) this.more(`missing ${t}`);
      this.fail(`Missing '${t}' in the command.`);
    }
    this.i += t.length;
  }
  script() {
    const b = this.block(null);
    if (this.i < this.s.length) this.fail(`Unexpected token '${this.c}' in expression or statement.`);
    return b;
  }
  block(end) {
    const body = [];
    const B = { k: "block", body };
    for (; ; ) {
      this.sep();
      if (this.i >= this.s.length) {
        if (end) this.more(`missing ${end}`);
        return B;
      }
      if (end && this.has(end)) return B;
      if (this.c === ")" || this.c === "}") {
        if (end) this.fail(`Unexpected token '${this.c}' in expression or statement.`);
        this.fail(`Unexpected token '${this.c}' in expression or statement.`);
      }
      const m = this.re(/(param|begin|process|end)(?=\s*[({])/i);
      if (m && (m[1].toLowerCase() === "param" ? /^\s*\(/.test(this.s.slice(this.i + 5)) : /^\s*\{/.test(this.s.slice(this.i + m[1].length)))) {
        this.i += m[0].length;
        const w = m[1].toLowerCase();
        if (w === "param") B.param = this.params();
        else B[w] = this.sb();
        continue;
      }
      if (this.re(/\[CmdletBinding\s*\([^)]*\)\s*\]/i)) {
        this.i += this.re(/\[CmdletBinding\s*\([^)]*\)\s*\]/i)[0].length;
        continue;
      }
      const st = this.stmt();
      body.push(st);
      this.ws();
      if (this.i < this.s.length && !/[;\n]/.test(this.c) && !(end && this.has(end)) && !st.closed) {
        if (this.has("&&") || this.has("||")) this.fail(`The token '${this.s.substr(this.i, 2)}' is not a valid statement separator in this version.`);
        this.fail(`Unexpected token '${this.re(/\S+/)?.[0] ?? this.c}' in expression or statement.`);
      }
    }
  }
  sb() {
    this.need("{");
    const a = this.i;
    const b = this.block("}");
    b.text = this.s.slice(a, this.i);
    this.need("}");
    return b;
  }
  params() {
    this.need("(");
    const L = [];
    for (; ; ) {
      this.ws(true);
      if (this.c === ")") {
        this.i++;
        return L;
      }
      if (this.i >= this.s.length) this.more();
      const p = { type: null, def: null, attr: "" };
      while (this.c === "[") {
        const a = this.i;
        let d = 0;
        do {
          if (this.c === "[") d++;
          if (this.c === "]") d--;
          this.i++;
          if (this.i > this.s.length) this.more();
        } while (d);
        const t = this.s.slice(a + 1, this.i - 1);
        if (/^(Parameter|Validate|Alias|Allow)/i.test(t)) p.attr += t + ";";
        else p.type = t.trim();
        this.ws(true);
      }
      const v = this.re(/\$(\w+)/);
      if (!v) this.fail("Missing variable name in the parameter list.");
      this.i += v[0].length;
      p.name = v[1];
      this.ws(true);
      if (this.c === "=") {
        this.i++;
        this.ws(true);
        p.def = this.expr();
        this.ws(true);
      }
      if (this.c === ",") this.i++;
      L.push(p);
    }
  }
  stmt() {
    this.ws(true);
    const at = this.i;
    const m = this.re(KW);
    const w = m?.[1].toLowerCase();
    const J = (o) => ({ ...o, at, src: this.s.slice(at, this.i), closed: true });
    if (w && !(w === "foreach" && !/^foreach\s*\(/i.test(this.s.slice(this.i)))) {
      this.i += w.length;
      const cond = () => {
        this.need("(");
        this.ws(true);
        const e = this.pipe(true);
        this.need(")");
        return e;
      };
      switch (w) {
        case "if": {
          const L = [[cond(), this.sb()]];
          let other = null;
          for (; ; ) {
            const s = this.i;
            this.ws(true);
            const e = this.re(/else(if)?(?!\w)/i);
            if (!e) {
              this.i = s;
              break;
            }
            this.i += e[0].length;
            if (e[1]) L.push([cond(), this.sb()]);
            else {
              this.ws(true);
              if (this.re(/if\s*\(/i)) {
                this.i += 2;
                L.push([cond(), this.sb()]);
                continue;
              }
              other = this.sb();
              break;
            }
          }
          return J({ k: "if", L, other });
        }
        case "foreach": {
          this.need("(");
          this.ws(true);
          const v = this.re(/\$(\w+)/);
          if (!v) this.fail("Missing variable name after foreach.");
          this.i += v[0].length;
          this.ws(true);
          if (!this.re(/in\s/i)) this.fail("Missing 'in' after variable in foreach loop.");
          this.i += 2;
          this.ws(true);
          const e = this.pipe(true);
          this.need(")");
          return J({ k: "foreach", v: v[1], e, b: this.sb() });
        }
        case "for": {
          this.need("(");
          this.ws(true);
          const a = this.c === ";" ? null : this.pipe(true);
          this.need(";");
          this.ws(true);
          const c = this.c === ";" ? null : this.pipe(true);
          this.need(";");
          this.ws(true);
          const n = this.c === ")" ? null : this.pipe(true);
          this.need(")");
          return J({ k: "for", a, c, n, b: this.sb() });
        }
        case "while":
          return J({ k: "while", c: cond(), b: this.sb() });
        case "do": {
          const b = this.sb();
          this.ws(true);
          const x = this.re(/(while|until)/i);
          if (!x) this.i >= this.s.length ? this.more() : this.fail("Missing while or until keyword in do loop.");
          this.i += 5;
          return J({ k: "do", b, until: x[1].toLowerCase() === "until", c: cond() });
        }
        case "switch": {
          let mode = "";
          for (; ; ) {
            this.ws();
            const o = this.re(/-(\w+)/);
            if (!o) break;
            mode = o[1].toLowerCase();
            this.i += o[0].length;
          }
          const e = cond();
          this.need("{");
          const L = [];
          for (; ; ) {
            this.sep();
            if (this.c === "}") {
              this.i++;
              break;
            }
            if (this.i >= this.s.length) this.more();
            let t;
            const d = this.re(/default(?=\s*\{)/i);
            if (d) {
              this.i += 7;
              t = "default";
            } else if (this.c === "{") t = { k: "sb", b: this.sb() };
            else t = this.word(true);
            L.push([t, this.sb()]);
          }
          return J({ k: "switch", e, L, mode });
        }
        case "function":
        case "filter": {
          this.ws();
          const n = this.re(/[\w:-]+/);
          if (!n) this.fail("Missing name after function keyword.");
          this.i += n[0].length;
          this.ws(true);
          let P = null;
          if (this.c === "(") P = this.params();
          const b = this.sb();
          if (P) b.param = P;
          return J({ k: "func", name: n[0], b, filter: w === "filter" });
        }
        case "try": {
          const b = this.sb();
          const C = [];
          let f = null;
          for (; ; ) {
            const s = this.i;
            this.ws(true);
            const x = this.re(/(catch|finally)(?!\w)/i);
            if (!x) {
              this.i = s;
              break;
            }
            this.i += x[0].length;
            if (x[1].toLowerCase() === "finally") {
              f = this.sb();
              break;
            }
            this.ws(true);
            const T = [];
            while (this.c === "[") {
              const t = this.re(/\[([\w.]+)\]\s*,?\s*/);
              this.i += t[0].length;
              T.push(t[1]);
            }
            C.push([T, this.sb()]);
          }
          if (!C.length && !f) this.i >= this.s.length ? this.more() : this.fail("The Try statement is missing its Catch or Finally block.");
          return J({ k: "try", b, C, f });
        }
        case "break":
        case "continue":
          return { k: w, at };
        case "return":
        case "exit":
        case "throw": {
          this.ws();
          const e = this.i >= this.s.length || /[;\n})]/.test(this.c) ? null : this.pipe(true);
          return { k: w, e, at, src: this.s.slice(at, this.i) };
        }
        default:
          this.fail(`The '${w}' keyword is not supported here.`);
      }
    }
    const p = this.pipe(true);
    p.src = this.s.slice(at, this.i).trim();
    p.at = at;
    return p;
  }
  isExpr() {
    const c = this.c;
    if (c === void 0) return false;
    if (c === "&") return false;
    if (/[$("'[{0-9!+,]/.test(c)) return true;
    if (c === "@") return true;
    if (c === "-") return /^-(not|bnot|split|join)\b|^-[\d$(]|^--\$/i.test(this.s.slice(this.i, this.i + 9));
    return false;
  }
  pipe(assign) {
    this.ws();
    const at = this.i;
    const L = [];
    if (this.isExpr()) {
      const e = this.expr();
      this.ws();
      if (assign) {
        const o = this.re(/([+\-*/%]|\?\?)?=(?!=)/);
        if (o) {
          this.i += o[0].length;
          this.ws(true);
          if (this.i >= this.s.length) this.more();
          const m = this.re(KW);
          const v = m && !/^(return|break|continue|exit)$/i.test(m[1]) ? this.stmt() : this.pipe(true);
          return { k: "set", to: e, op: o[1] ?? "", v, at };
        }
      }
      L.push({ k: "e", e, redir: this.redirs() });
    } else L.push(this.cmd());
    for (; ; ) {
      this.ws();
      if (this.has("||") || this.has("&&")) break;
      if (this.c === "|") {
        this.i++;
        this.ws(true);
        if (this.i >= this.s.length) this.more();
        L.push(this.cmd());
      } else break;
    }
    if (this.c === "&" && !this.has("&&")) {
      this.i++;
      return { k: "pipe", L, bg: true, at };
    }
    return { k: "pipe", L, at };
  }
  redirs() {
    const R = [];
    for (; ; ) {
      this.ws();
      const m = this.re(/(\*|[1-6])?>(>)?(?:&([12]))?/);
      if (!m) return R;
      this.i += m[0].length;
      if (m[3]) {
        R.push({ fd: m[1] ?? "1", to: +m[3] });
        continue;
      }
      this.ws();
      R.push({ fd: m[1] ?? "1", add: !!m[2], f: this.word() });
    }
  }
  cmd() {
    this.ws();
    const at = this.i;
    let call = null;
    if (this.c === "&" && !this.has("&&") || this.c === "." && /[\s$"'({]/.test(this.s[this.i + 1] ?? "")) {
      call = this.c;
      this.i++;
      this.ws();
    }
    if (this.i >= this.s.length || /[|;)}\n]/.test(this.c)) {
      if (this.i >= this.s.length) this.more();
      this.fail("An empty pipe element is not allowed.");
    }
    const name = this.word(false, true);
    const A = [];
    const redir = [];
    for (; ; ) {
      this.ws();
      const c = this.c;
      if (c === void 0 || /[|;)}\n]/.test(c) || c === "&" && !/^&\d/.test(this.s.slice(this.i))) break;
      const m = this.re(/(\*|[1-6])?>(>)?(?:&([12]))?/);
      if (m) {
        redir.push(...this.redirs());
        continue;
      }
      const p = this.re(/-([A-Za-z_?][\w-]*)(:)?(?=[\s:|;)}$"'(@{,\]]|$|[A-Za-z0-9\\/.*])/);
      if (p && (p[2] || /[\s|;)},]|^$/.test(this.s[this.i + p[0].length] ?? "")) && !call?.native) {
        this.i += p[0].length;
        const a = { p: p[1], raw: p[0] };
        if (p[2]) {
          this.ws();
          a.v = this.arg();
        }
        A.push(a);
        continue;
      }
      A.push({ v: this.arg() });
    }
    return { k: "cmd", name, A, call, redir, at, src: this.s.slice(at, this.i).trim() };
  }
  arg() {
    const a = this.word();
    const L = [a];
    for (; ; ) {
      const s = this.i;
      this.ws();
      if (this.c === ",") {
        this.i++;
        this.ws(true);
        L.push(this.word());
      } else {
        this.i = s;
        break;
      }
    }
    return L.length > 1 ? { k: "arr", L } : a;
  }
  word(colonStop, isName) {
    this.ws();
    if (this.c === "{") return { k: "sb", b: this.sb() };
    if (this.c === "@" && /[A-Za-z_]/.test(this.s[this.i + 1] ?? "")) {
      const m = this.re(/@(\w+)/);
      this.i += m[0].length;
      return { k: "splat", n: m[1] };
    }
    if (this.c === "@" || this.c === "(" || this.c === "[" && !isName && /^\[[\w.]+(\[\])?\](::|\(|\$|["'])/.test(this.s.slice(this.i, this.i + 60))) return this.postfix(this.primary());
    const P = [];
    let t = "", bare = false;
    const flush = () => {
      if (t) {
        P.push(t);
        t = "";
      }
    };
    const st = this.i;
    for (; ; ) {
      const c = this.c;
      if (c === void 0 || /[\s|;)}&,]/.test(c) || c === "(" && P.length === 0 && t === "" || colonStop && c === "{" || isName && (c === "(" || c === "{" && t)) break;
      if (c === ">" || c === "<") break;
      if (c === "`") {
        const n = this.s[this.i + 1];
        if (n === void 0) this.more();
        t += ESC[n] ?? n;
        this.i += 2;
        bare = true;
        continue;
      }
      if (c === '"' || c === "'") {
        const q = this.str();
        if (this.i > st && !t && !P.length && /[\s|;)}&,]|^$/.test(this.c ?? "")) return q;
        if (!t && !P.length && /[.[]/.test(this.c)) return this.postfix(q);
        flush();
        P.push(q);
        continue;
      }
      if (c === "$" && /[\w({?$^]/.test(this.s[this.i + 1] ?? "")) {
        flush();
        let v = this.variable();
        if (P.length === 0) v = this.postfix(v);
        P.push(v);
        continue;
      }
      t += c;
      this.i++;
      bare = true;
    }
    flush();
    if (!P.length) {
      if (this.i >= this.s.length) this.more();
      this.fail(`Unexpected token '${this.c}' in expression or statement.`);
    }
    if (P.length === 1) {
      if (typeof P[0] !== "string") return P[0];
      const n = !isName && /^[+-]?(\d+(\.\d+)?|\.\d+)([kmgtp]b)?$|^0x[0-9a-f]+$/i.test(P[0]) && bare;
      return n ? { k: "num", v: num(P[0]), raw: P[0] } : { k: "str", v: P[0], bare: true };
    }
    return { k: "cat", P, bare: true };
  }
  expr(min = 0) {
    this.ws();
    let a = min <= 7 ? this.comma() : this.unary();
    for (; ; ) {
      const s = this.i;
      this.ws();
      let op = null, pr = -1, len = 0;
      const m = this.re(/-([a-z]+)(?![\w-])/i);
      if (m && BIN[m[1].toLowerCase()] !== void 0) {
        op = m[1].toLowerCase();
        pr = BIN[op];
        len = m[0].length;
      } else if (this.has("..")) {
        op = "..";
        pr = 6;
        len = 2;
      } else if (/[+\-]/.test(this.c ?? "") && !/^(\+\+|--|[+-]=)/.test(this.s.substr(this.i, 2))) {
        op = this.c;
        pr = 3;
        len = 1;
      } else if (/[*/%]/.test(this.c ?? "") && this.s[this.i + 1] !== "=") {
        op = this.c;
        pr = 4;
        len = 1;
      }
      if (!op || pr < min) {
        this.i = s;
        return a;
      }
      this.i += len;
      this.ws(true);
      if (this.i >= this.s.length) this.more();
      const b = this.expr(pr + 1);
      a = { k: "bin", op, a, b };
    }
  }
  comma() {
    if (this.c === ",") {
      this.i++;
      this.ws(true);
      return { k: "arr", L: [this.unary()] };
    }
    const a = this.unary();
    const L = [a];
    for (; ; ) {
      const s = this.i;
      this.ws();
      if (this.c === ",") {
        this.i++;
        this.ws(true);
        if (this.i >= this.s.length) this.more();
        L.push(this.unary());
      } else {
        this.i = s;
        break;
      }
    }
    return L.length > 1 ? { k: "arr", L } : a;
  }
  unary() {
    this.ws();
    const m = this.re(/!|-(not|bnot|split|join)(?!\w)|\+\+|--|[+-](?=[\s\d$(.])/i);
    if (m) {
      this.i += m[0].length;
      this.ws();
      return { k: "un", op: m[0].toLowerCase(), a: m[1] && /split|join/i.test(m[1]) ? this.comma() : this.unary() };
    }
    return this.postfix(this.primary());
  }
  postfix(a) {
    for (; ; ) {
      const c = this.c;
      if (c === "." && /[\w$"'(]/.test(this.s[this.i + 1] ?? "") && !this.has("..")) {
        this.i++;
        let n;
        const m = this.re(/\w+/);
        if (m) {
          n = m[0];
          this.i += n.length;
        } else n = this.primary();
        if (this.c === "(") a = { k: "call", o: a, n, A: this.callArgs() };
        else if (this.c === "{") a = { k: "call", o: a, n, A: [{ k: "sb", b: this.sb() }] };
        else a = { k: "prop", o: a, n };
      } else if (this.has("::")) {
        this.i += 2;
        const m = this.re(/\w+/);
        if (!m) this.fail("Missing property name after '::'.");
        this.i += m[0].length;
        a = this.c === "(" ? { k: "call", o: a, n: m[0], A: this.callArgs(), st: true } : { k: "prop", o: a, n: m[0], st: true };
      } else if (c === "[") {
        this.i++;
        this.ws(true);
        const e = this.expr();
        this.need("]");
        a = { k: "idx", o: a, e };
      } else if (this.has("++") || this.has("--")) {
        a = { k: "inc", o: a, d: c === "+" ? 1 : -1 };
        this.i += 2;
      } else return a;
    }
  }
  callArgs() {
    this.need("(");
    const A = [];
    for (; ; ) {
      this.ws(true);
      if (this.c === ")") {
        this.i++;
        return A;
      }
      if (this.i >= this.s.length) this.more();
      A.push(this.expr(8));
      this.ws(true);
      const s = this.i;
      void s;
      for (; ; ) {
        this.ws(true);
        const m = this.re(/-([a-z]+)(?![\w-])|[+*/%-]/i);
        if (!m || m[1] && BIN[m[1].toLowerCase()] === void 0) break;
        this.i += m[0].length;
        this.ws(true);
        A[A.length - 1] = { k: "bin", op: (m[1] ?? m[0]).toLowerCase(), a: A.at(-1), b: this.expr(8) };
      }
      if (this.c === ",") this.i++;
      else if (this.c !== ")") {
        if (this.i >= this.s.length) this.more();
        this.fail("Missing ')' in method call.");
      }
    }
  }
  variable() {
    if (this.has("$(")) {
      this.i += 2;
      const b = this.block(")");
      this.need(")");
      return { k: "sub", b };
    }
    if (this.has("${")) {
      const e = this.s.indexOf("}", this.i);
      if (e < 0) this.more();
      const n = this.s.slice(this.i + 2, e);
      this.i = e + 1;
      return { k: "var", n };
    }
    const m = this.re(/\$((?:(?:global|script|local|private|using|env|function|alias|variable|HKLM|HKCU):)?[\w]+|[?$^])/i);
    if (!m) this.fail("Variable reference is not valid. '$' was not followed by a valid variable name character.");
    this.i += m[0].length;
    return { k: "var", n: m[1] };
  }
  str() {
    const q = this.c;
    if (q === "'") {
      let t = "";
      this.i++;
      for (; ; ) {
        if (this.i >= this.s.length) this.more("string");
        if (this.c === "'") {
          if (this.s[this.i + 1] === "'") {
            t += "'";
            this.i += 2;
            continue;
          }
          this.i++;
          return { k: "str", v: t };
        }
        t += this.c;
        this.i++;
      }
    }
    this.i++;
    return this.interp((p) => {
      if (p.c === '"') {
        if (p.s[p.i + 1] === '"') {
          p.i += 2;
          return '"';
        }
        p.i++;
        return null;
      }
      return void 0;
    });
  }
  interp(stop) {
    const P = [];
    let t = "";
    const flush = () => {
      if (t) {
        P.push(t);
        t = "";
      }
    };
    for (; ; ) {
      if (this.i >= this.s.length) this.more("string");
      const x = stop(this);
      if (x === null) break;
      if (x !== void 0) {
        t += x;
        continue;
      }
      const c = this.c;
      if (c === "`") {
        const n = this.s[this.i + 1];
        if (n === void 0) this.more();
        t += ESC[n] ?? n;
        this.i += 2;
        continue;
      }
      if (c === "$" && /[\w({?$^]/.test(this.s[this.i + 1] ?? "")) {
        flush();
        const v = this.variable();
        P.push(v);
        continue;
      }
      t += c;
      this.i++;
    }
    flush();
    return P.length === 0 ? { k: "str", v: "" } : P.length === 1 && typeof P[0] === "string" ? { k: "str", v: P[0] } : { k: "cat", P };
  }
  primary() {
    this.ws();
    const c = this.c;
    if (c === void 0) this.more();
    if (c === "$") return this.variable();
    if (this.has("@'") || this.has('@"')) {
      const q = this.s[this.i + 1];
      const m = this.re(/@["'][ \t]*\r?\n/);
      if (!m) {
        if (this.i + 2 >= this.s.length) this.more();
        this.fail("No characters are allowed after a here-string header but before the end of the line.");
      }
      const e = this.s.indexOf("\n" + q + "@", this.i + m[0].length - 1);
      if (e < 0) this.more();
      const body = this.s.slice(this.i + m[0].length, Math.max(this.i + m[0].length, e));
      this.i = e + 3;
      if (q === "'") return { k: "str", v: body };
      const P = new _Parser(body);
      return P.interp((p) => p.i >= p.s.length ? null : void 0);
    }
    if (c === '"' || c === "'") return this.str();
    if (this.has("@(")) {
      this.i += 2;
      const b = this.block(")");
      this.need(")");
      return { k: "asub", b };
    }
    if (this.has("@{")) {
      this.i += 2;
      const L = [];
      for (; ; ) {
        this.sep();
        if (this.c === "}") {
          this.i++;
          return { k: "hash", L };
        }
        if (this.i >= this.s.length) this.more();
        let key;
        const m = this.re(/[\w-]+(?=\s*=)/);
        if (m) {
          key = { k: "str", v: m[0] };
          this.i += m[0].length;
        } else key = this.unary();
        this.need("=");
        this.ws(true);
        const kw = this.re(KW);
        L.push([key, kw ? this.stmt() : this.pipe(false)]);
      }
    }
    if (c === "(") {
      this.i++;
      this.ws(true);
      const e = this.pipe(true);
      this.need(")");
      return { k: "par", e };
    }
    if (c === "{") return { k: "sb", b: this.sb() };
    if (c === "[") {
      const m = this.re(/\[\s*([\w.]+(?:\[\])?)\s*\]/);
      if (!m) this.fail("Unable to find type.");
      this.i += m[0].length;
      const t = m[1];
      this.ws();
      if (this.has("::") || this.i >= this.s.length || /[)\],;|\n}]/.test(this.c) || this.re(/-(is|eq|as|and|or|ne)\b/i)) return { k: "type", t };
      return { k: "cast", t, a: this.unary() };
    }
    const n = this.re(/0x[0-9a-f]+|(\d+\.\d+|\d+(?!\.\d)|\.\d+)(e[+-]?\d+)?([kmgtp]b)?(?![\w])/i);
    if (n) {
      this.i += n[0].length;
      return { k: "num", v: num(n[0]) };
    }
    this.fail(`Unexpected token '${this.re(/\S+/)?.[0] ?? c}' in expression or statement.`);
  }
};
var num = (s) => {
  const m = /^(.*?)([kmgtp]b)?$/i.exec(s);
  return Number(m[1]) * (m[2] ? 1024 ** ("kmgtp".indexOf(m[2][0].toLowerCase()) + 1) : 1);
};
var parsePS = (s) => new Parser(s).script();

export {
  PSIncomplete,
  PSSyntax,
  Parser,
  parsePS
};
