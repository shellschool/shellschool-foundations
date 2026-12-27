// More modules in Python: argparse, datetime, pathlib, logging, unittest, ipaddress, urllib.parse and others.
const P = {};
P.argparse = String.raw`
import sys as _sys, os as _os, re as _re, textwrap as _tw, shutil as _sh
SUPPRESS = "==SUPPRESS=="; OPTIONAL = "?"; ZERO_OR_MORE = "*"; ONE_OR_MORE = "+"; REMAINDER = "..."; PARSER = "A..."
class ArgumentError(Exception):
    def __init__(self, argument, message): self.argument_name = argument._name() if argument is not None else None; self.message = message
    def __str__(self): return self.message if self.argument_name is None else f"argument {self.argument_name}: {self.message}"
class ArgumentTypeError(Exception): pass
class Namespace:
    def __init__(self, **kw):
        for k, v in kw.items(): setattr(self, k, v)
    def __eq__(self, o): return isinstance(o, Namespace) and vars(self) == vars(o)
    def __contains__(self, k): return k in self.__dict__
    def __repr__(self): return "Namespace(" + ", ".join(f"{k}={v!r}" if k.isidentifier() else f"**{{{k!r}: {v!r}}}" for k, v in self.__dict__.items()) + ")"
class HelpFormatter:
    def __init__(self, prog, indent_increment=2, max_help_position=24, width=None): self.prog = prog; self.w = (width if width is not None else _sh.get_terminal_size().columns - 2); self.mp = min(max_help_position, max(self.w - 20, 4)); self.inc = indent_increment
    def _text(self, t, ind=0): return _tw.fill(" ".join(t.split()), max(self.w - ind, 11), initial_indent=" " * ind, subsequent_indent=" " * ind)
    def _desc(self, t): return self._text(t)
    def _lines(self, t, w): return _tw.wrap(" ".join(t.split()), w)
    def _help(self, a):
        p = {k: v for k, v in vars(a).items() if v is not SUPPRESS}; p["prog"] = self.prog
        for k in list(p):
            if hasattr(p[k], "__name__"): p[k] = p[k].__name__
        if p.get("choices") is not None: p["choices"] = ", ".join(map(str, p["choices"]))
        return self._htext(a) % p
    def _htext(self, a): return a.help
    def _meta(self, a, default): return a.metavar if a.metavar is not None else "{" + ",".join(map(str, a.choices)) + "}" if a.choices is not None else default
    def _args(self, a, default):
        m = self._meta(a, default); f = lambda i: m[i] if isinstance(m, tuple) else m; n = a.nargs
        if n is None: return f(0)
        if n == "?": return f"[{f(0)}]"
        if n == "*": return f"[{f(0)} ...]" if not isinstance(m, tuple) or len(m) == 1 else f"[{m[0]} [{m[1]} ...]]"
        if n == "+": return f"{f(0)} [{f(1) if isinstance(m, tuple) and len(m) > 1 else f(0)} ...]"
        if n == "...": return "..."
        if n == "A...": return f"{f(0)} ..."
        return " ".join(f(i) for i in range(n))
    def _part(self, a):
        if not a.option_strings: return self._args(a, a.dest)
        s = a.format_usage() if hasattr(a, "format_usage") else a.option_strings[0]
        if a.nargs != 0: s += " " + self._args(a, a.dest.upper())
        return s if a.required else f"[{s}]"
    def usage(self, usage, actions, groups, prefix="usage: "):
        if usage is not None: return prefix + usage % {"prog": self.prog} + "\n"
        acts = [a for a in actions if a.help is not SUPPRESS]; opts = [a for a in acts if a.option_strings]; pos = [a for a in acts if not a.option_strings]
        def parts(L):
            out = []; i = 0
            while i < len(L):
                g = next((g for g in groups if g._a and L[i:i + len(g._a)] == [x for x in g._a]), None)
                if g:
                    q = [self._part(x) for x in g._a]; q = [x[1:-1] if x.startswith("[") and x.endswith("]") and y.option_strings else x for x, y in zip(q, g._a)]
                    out.append(("(" if g.required else "[") + " | ".join(q) + (")" if g.required else "]")); i += len(g._a); continue
                out.append(self._part(L[i])); i += 1
            return out
        op, pp = parts(opts), parts(pos); s = " ".join([self.prog] + op + pp)
        if len(prefix) + len(s) > self.w:
            def lines(parts, indent, pre=None):
                L = []; line = []; n = len(pre) - 1 if pre is not None else len(indent) - 1
                for p in parts:
                    if n + 1 + len(p) > self.w and line: L.append(indent + " ".join(line)); line = []; n = len(indent) - 1
                    line.append(p); n += len(p) + 1
                if line: L.append(indent + " ".join(line))
                if pre is not None: L[0] = L[0][len(indent):]
                return L
            if len(prefix) + len(self.prog) <= 0.75 * self.w:
                ind = " " * (len(prefix) + len(self.prog) + 1)
                if op: L = lines([self.prog] + op, ind, prefix); L.extend(lines(pp, ind))
                elif pp: L = lines([self.prog] + pp, ind, prefix)
                else: L = [self.prog]
            else:
                ind = " " * len(prefix); L = lines(op + pp, ind)
                if len(L) > 1: L = lines(op, ind) + lines(pp, ind)
                L = [self.prog] + L
            s = "\n".join(L)
        return prefix + s + "\n"
    def _inv(self, a):
        if not a.option_strings: return self._meta(a, a.dest) if not isinstance(self._meta(a, a.dest), tuple) else " ".join(self._meta(a, a.dest))
        if a.nargs == 0: return ", ".join(a.option_strings)
        m = self._args(a, a.dest.upper()); return ", ".join(f"{o} {m}" for o in a.option_strings)
    def section(self, title, actions, desc, maxl):
        body = ""
        if desc: body += self._desc(desc).replace("\n", "\n  ").join(["  ", "\n"]) + "\n"
        for a in actions:
            if a.help is SUPPRESS: continue
            for a, ind in [(a, 2)] + [(c, 4) for c in getattr(a, "_help_choices", [])]:
                inv = self._inv(a); hp = min(maxl, self.mp); hw = max(self.w - hp, 11); aw = hp - ind - 2
                if not a.help: body += " " * ind + inv + "\n"; continue
                L = self._lines(self._help(a), hw) if a.help.strip() else [""]
                if len(inv) <= aw: body += " " * ind + inv.ljust(aw) + "  " + L[0] + "\n"; L = L[1:]
                else: body += " " * ind + inv + "\n"
                body += "".join(" " * hp + l + "\n" for l in L)
        return f"{title}:\n{body}" if body else ""
    def longest(self, sections): return max([len(self._inv(a)) + i + 2 for t, acts, d in sections for b in acts if b.help is not SUPPRESS for a, i in [(b, 2)] + [(c, 4) for c in getattr(b, "_help_choices", [])]], default=0)
class RawDescriptionHelpFormatter(HelpFormatter):
    def _desc(self, t): return t
class RawTextHelpFormatter(RawDescriptionHelpFormatter):
    def _lines(self, t, w): return t.splitlines()
class ArgumentDefaultsHelpFormatter(HelpFormatter):
    def _htext(self, a): return a.help + " (default: %(default)s)" if "%(default)" not in a.help and a.default is not SUPPRESS and (a.option_strings or a.nargs in ("?", "*")) else a.help
class MetavarTypeHelpFormatter(HelpFormatter): pass
class Action:
    def __init__(self, option_strings, dest, nargs=None, const=None, default=None, type=None, choices=None, required=False, help=None, metavar=None): self.option_strings = option_strings; self.dest = dest; self.nargs = nargs; self.const = const; self.default = default; self.type = type; self.choices = choices; self.required = required; self.help = help; self.metavar = metavar
    def _name(self): return "/".join(self.option_strings) or (self.metavar if self.metavar not in (None, SUPPRESS) and isinstance(self.metavar, str) else self.dest if self.dest not in (None, SUPPRESS) else "{" + ",".join(self.choices) + "}" if self.choices else None)
    def __repr__(self): return f"{self.__class__.__name__}(" + ", ".join(f"{k}={getattr(self, k)!r}" for k in ("option_strings", "dest", "nargs", "const", "default", "type", "choices", "required", "help", "metavar")) + ")"
    def __call__(self, parser, namespace, values, option_string=None): raise NotImplementedError(".__call__() not defined")
class _Store(Action):
    def __init__(self, **k):
        if k.get("nargs") == 0: raise ValueError("nargs for store actions must be != 0; if you have nothing to store, actions such as store true or store const may be more appropriate")
        super().__init__(**k)
    def __call__(self, p, ns, v, o=None): setattr(ns, self.dest, v)
class _Const(Action):
    def __init__(self, option_strings, dest, const=None, default=None, required=False, help=None, metavar=None): super().__init__(option_strings, dest, nargs=0, const=const, default=default, required=required, help=help)
    def __call__(self, p, ns, v, o=None): setattr(ns, self.dest, self.const)
class _True(_Const):
    def __init__(self, option_strings, dest, default=False, required=False, help=None): super().__init__(option_strings, dest, True, default, required, help)
class _False(_Const):
    def __init__(self, option_strings, dest, default=True, required=False, help=None): super().__init__(option_strings, dest, False, default, required, help)
class _Append(Action):
    def __call__(self, p, ns, v, o=None): setattr(ns, self.dest, list(getattr(ns, self.dest, None) or []) + [v])
class _AppendConst(_Const):
    def __call__(self, p, ns, v, o=None): setattr(ns, self.dest, list(getattr(ns, self.dest, None) or []) + [self.const])
class _Extend(Action):
    def __call__(self, p, ns, v, o=None): setattr(ns, self.dest, list(getattr(ns, self.dest, None) or []) + list(v))
class _Count(Action):
    def __init__(self, option_strings, dest, default=None, required=False, help=None): super().__init__(option_strings, dest, nargs=0, default=default, required=required, help=help)
    def __call__(self, p, ns, v, o=None): setattr(ns, self.dest, (getattr(ns, self.dest, None) or 0) + 1)
class _Help(Action):
    def __init__(self, option_strings, dest=SUPPRESS, default=SUPPRESS, help=None): super().__init__(option_strings, dest, nargs=0, default=default, help=help)
    def __call__(self, p, ns, v, o=None): p.print_help(); p.exit()
class _Version(Action):
    def __init__(self, option_strings, version=None, dest=SUPPRESS, default=SUPPRESS, help="show program's version number and exit"): super().__init__(option_strings, dest, nargs=0, default=default, help=help); self.version = version
    def __call__(self, p, ns, v, o=None): p._print_message(_tw.fill(self.version % {"prog": p.prog}, 200) + "\n", _sys.stdout); p.exit()
class BooleanOptionalAction(Action):
    def __init__(self, option_strings, dest, default=None, type=None, choices=None, required=False, help=None, metavar=None): super().__init__([y for x in option_strings for y in ([x, "--no-" + x[2:]] if x.startswith("--") else [x])], dest, nargs=0, default=default, required=required, help=help)
    def __call__(self, p, ns, v, o=None): setattr(ns, self.dest, not o.startswith("--no-"))
    def format_usage(self): return " | ".join(self.option_strings)
class _SubParsers(Action):
    def __init__(self, option_strings, prog, parser_class, dest=SUPPRESS, required=False, help=None, metavar=None): self._prog = prog; self._pc = parser_class; self._map = {}; self._help_choices = []; super().__init__(option_strings, dest, nargs=PARSER, choices=self._map, required=required, help=help, metavar=metavar)
    def add_parser(self, name, *, help=None, aliases=(), **kw):
        if kw.get("prog") is None: kw["prog"] = f"{self._prog} {name}"
        if help is not None: a = Action([], name + (f" ({', '.join(aliases)})" if aliases else ""), nargs=None, help=help); a.metavar = a.dest; self._help_choices.append(a)
        p = self._pc(**kw); self._map[name] = p
        for x in aliases: self._map[x] = p
        return p
    def __call__(self, parser, ns, values, o=None):
        name, *rest = values
        if self.dest is not SUPPRESS: setattr(ns, self.dest, name)
        if name not in self._map: raise ArgumentError(self, f"unknown parser {name!r} (choices: {', '.join(self._map)})")
        sub, extra = self._map[name].parse_known_args(rest, None)
        for k, v in vars(sub).items(): setattr(ns, k, v)
        if extra: setattr(ns, "_unrecognized_args", getattr(ns, "_unrecognized_args", []) + extra)
_ACT = {None: _Store, "store": _Store, "store_const": _Const, "store_true": _True, "store_false": _False, "append": _Append, "append_const": _AppendConst, "extend": _Extend, "count": _Count, "help": _Help, "version": _Version}
class _Group:
    def __init__(self, parser, title=None, description=None): self._p = parser; self.title = title; self.description = description; self._a = []
    def add_argument(self, *a, **k): x = self._p._make(a, k); self._a.append(x); self._p._actions.append(x); return x
    def add_mutually_exclusive_group(self, *, required=False): g = _Mutex(self._p, required, self); self._p._mutex.append(g); return g
class _Mutex(_Group):
    def __init__(self, parser, required, home): super().__init__(parser); self.required = required; self._home = home
    def add_argument(self, *a, **k):
        x = self._p._make(a, k)
        if x.required: raise ValueError("mutually exclusive arguments must be optional")
        self._a.append(x); self._p._actions.append(x); (self._home or (self._p._opt if x.option_strings else self._p._pos))._a.append(x); return x
class ArgumentParser:
    def __init__(self, prog=None, usage=None, description=None, epilog=None, parents=(), formatter_class=HelpFormatter, prefix_chars="-", fromfile_prefix_chars=None, argument_default=None, conflict_handler="error", add_help=True, allow_abbrev=True, exit_on_error=True):
        self.prog = prog if prog is not None else _os.path.basename(_sys.argv[0]); self.usage = usage; self.description = description; self.epilog = epilog; self.formatter_class = formatter_class; self.add_help = add_help; self.allow_abbrev = allow_abbrev; self.exit_on_error = exit_on_error
        self._actions = []; self._mutex = []; self._defaults = {}; self._sub = None; self._pos = _Group(self, "positional arguments"); self._opt = _Group(self, "options"); self._groups = [self._pos, self._opt]
        if add_help: self.add_argument("-h", "--help", action="help", default=SUPPRESS, help="show this help message and exit")
        for p in parents:
            for a in p._actions: self._actions.append(a); (self._opt if a.option_strings else self._pos)._a.append(a)
            self._defaults.update(p._defaults)
    def _make(self, args, kw):
        kw = dict(kw)
        if not args or len(args) == 1 and args[0][:1] != "-":
            if args and "dest" in kw: raise ValueError("dest supplied twice for positional argument")
            if "required" in kw: raise TypeError("'required' is an invalid argument for positionals")
            dest = args[0] if args else kw.pop("dest"); opts = []
            if kw.get("nargs") not in ("?", "*") and kw.get("action") not in ("store_true",): kw["required"] = True
        else:
            opts = list(args)
            for o in opts:
                if o[:1] != "-": raise ValueError(f"invalid option string {o!r}: must start with a character '-'")
            dest = kw.pop("dest", None)
            if dest is None:
                long = [o for o in opts if o.startswith("--") and len(o) > 2]; dest = (long or opts)[0].lstrip("-").replace("-", "_")
                if not dest: raise ValueError(f"dest= is required for options like {opts[0]!r}")
        act = kw.pop("action", None); cls = _ACT.get(act, act) if not isinstance(act, type) else act
        if isinstance(cls, str): raise ValueError(f"unknown action {act!r}")
        if cls is _Version or cls is _Help: kw.pop("required", None)
        elif "default" not in kw and dest in self._defaults: kw["default"] = self._defaults[dest]
        t = kw.get("type")
        if t is not None and not callable(t): raise ValueError(f"{t!r} is not callable")
        for x in self._actions:
            c = [o for o in opts if o in x.option_strings]
            if c: raise ArgumentError(Action(opts, dest), f"conflicting option string{'s' if len(c) > 1 else ''}: {', '.join(c)}")
        a = cls(option_strings=opts, dest=dest, **kw) if cls not in (_Version, _Help) else cls(option_strings=opts, **kw); return a
    def add_argument(self, *a, **k): x = self._make(a, k); self._actions.append(x); (self._opt if x.option_strings else self._pos)._a.append(x); return x
    def add_argument_group(self, title=None, description=None): g = _Group(self, title, description); self._groups.append(g); return g
    def add_mutually_exclusive_group(self, *, required=False): g = _Mutex(self, required, None); self._mutex.append(g); return g
    def add_subparsers(self, *, title=None, description=None, prog=None, dest=SUPPRESS, required=False, help=None, metavar=None, parser_class=None):
        if prog is None: prog = " ".join([self.prog] + [self._fmt()._part(a) for a in self._actions if not a.option_strings])
        a = _SubParsers([], prog, parser_class or type(self), dest, required, help, metavar); self._actions.append(a); self._sub = a
        if title or description: g = _Group(self, title or "subcommands", description); self._groups.append(g); g._a.append(a)
        else: self._pos._a.append(a)
        return a
    def set_defaults(self, **kw):
        self._defaults.update(kw)
        for a in self._actions:
            if a.dest in kw: a.default = kw[a.dest]
    def get_default(self, dest): return next((a.default for a in self._actions if a.dest == dest and a.default is not None), self._defaults.get(dest))
    def _fmt(self): return self.formatter_class(prog=self.prog)
    def _sorted(self): return self._actions
    def format_usage(self): return self._fmt().usage(self.usage, self._actions, self._mutex)
    def format_help(self):
        f = self._fmt(); parts = [self.format_usage()]; subst = lambda t: t % {"prog": self.prog} if "%(prog)" in t else t
        if self.description: parts.append(f._desc(subst(self.description)) + "\n")
        secs = [(g.title, g._a, g.description) for g in self._groups]; m = f.longest(secs)
        for t, a, d in secs:
            s = f.section(t, a, d, m)
            if s: parts.append(s)
        if self.epilog: parts.append(f._desc(subst(self.epilog)) + "\n")
        return "\n".join(parts)
    def print_help(self, file=None): self._print_message(self.format_help(), file or _sys.stdout)
    def print_usage(self, file=None): self._print_message(self.format_usage(), file or _sys.stdout)
    def _print_message(self, m, file=None): (file or _sys.stderr).write(m)
    def exit(self, status=0, message=None):
        if message: self._print_message(message, _sys.stderr)
        _sys.exit(status)
    def error(self, message): self.print_usage(_sys.stderr); self.exit(2, f"{self.prog}: error: {message}\n")
    def parse_args(self, args=None, namespace=None):
        ns, extra = self.parse_known_args(args, namespace)
        if extra: self.error("unrecognized arguments: " + " ".join(extra))
        return ns
    def parse_known_args(self, args=None, namespace=None):
        args = list(_sys.argv[1:] if args is None else args); ns = namespace if namespace is not None else Namespace()
        for a in self._actions:
            if a.dest is not SUPPRESS and a.default is not SUPPRESS and not hasattr(ns, a.dest): setattr(ns, a.dest, a.default)
        for k, v in self._defaults.items():
            if not hasattr(ns, k): setattr(ns, k, v)
        try: extra = self._parse(args, ns)
        except ArgumentError as e:
            if not self.exit_on_error: raise
            self.error(str(e))
        if hasattr(ns, "_unrecognized_args"): extra += ns._unrecognized_args; del ns._unrecognized_args
        return ns, extra
    def _value(self, a, s):
        if a.type is None: v = s
        else:
            try: v = a.type(s)
            except ArgumentTypeError as e: raise ArgumentError(a, str(e))
            except (TypeError, ValueError): raise ArgumentError(a, f"invalid {getattr(a.type, '__name__', repr(a.type))} value: {s!r}")
        return v
    def _choice(self, a, v):
        if a.choices is not None and v not in a.choices: raise ArgumentError(a, f"invalid choice: {v!r} (choose from {', '.join(map(str, a.choices))})")
    def _values(self, a, L):
        n = a.nargs
        if n not in (PARSER, REMAINDER): L = [x for i, x in enumerate(L) if not (x == "--" and i == L.index("--"))]
        if not L and n == "?":
            v = a.const if a.option_strings else a.default
            if isinstance(v, str): v = self._value(a, v); self._choice(a, v)
            return v
        if not L and n == "*" and not a.option_strings: return a.default if a.default is not None else L
        if n is None or n == "?": v = self._value(a, L[0]); self._choice(a, v); return v
        if n == REMAINDER: return [self._value(a, x) for x in L]
        if n == PARSER: v = [self._value(a, x) for x in L]; self._choice(a, v[0]); return v
        v = [self._value(a, x) for x in L]
        for x in v: self._choice(a, x)
        return v
    def _find(self, s, optmap):
        if not s or s[0] != "-": return None
        if s in optmap: return [optmap[s], s, None]
        if len(s) == 1: return None
        if "=" in s:
            o, v = s.split("=", 1)
            if o in optmap: return [optmap[o], o, v]
        if s.startswith("--"):
            o, _, v = s.partition("=")
            if self.allow_abbrev:
                m = [x for x in optmap if x.startswith(o)]
                if len(m) > 1: raise ArgumentError(None, f"ambiguous option: {s} could match {', '.join(m)}")
                if m: return [optmap[m[0]], m[0], v if "=" in s else None]
        elif s[:2] in optmap: return [optmap[s[:2]], s[:2], s[2:]]
        if _re.match(r"^-\d+$|^-\d*\.\d+$", s) and not any(_re.match(r"^-\d+$", x) for x in optmap): return None
        if " " in s: return None
        return [None, s, None]
    def _parse(self, args, ns):
        optmap = {o: a for a in self._actions for o in a.option_strings}; pos = [a for a in self._actions if not a.option_strings]; seen = set(); extras = []; kinds = []; found = {}; dd = False
        for i, s in enumerate(args):
            if dd: kinds.append("A"); continue
            if s == "--": kinds.append("-"); dd = True; continue
            f = self._find(s, optmap)
            if f is None: kinds.append("A")
            else: kinds.append("O"); found[i] = f
        kinds = "".join(kinds)
        def take(a, vals, opt=None):
            v = self._values(a, vals) if a.nargs != 0 else []
            seen.add(a)
            if v is not a.default or a.option_strings:
                for g in self._mutex:
                    if a in g._a:
                        for o in g._a:
                            if o is not a and o in seen and getattr(o, "_hit", True): raise ArgumentError(a, f"not allowed with argument {o._name()}")
            a(self, ns, v, opt)
        pat = {None: "(-*A-*)", "?": "(-*A?-*)", "*": "(-*[A-]*)", "+": "(-*A[A-]*)", REMAINDER: "([-AO]*)", PARSER: "(-*A[-AO]*)"}
        nre = lambda a: pat[a.nargs] if not isinstance(a.nargs, int) else "(-*" + "-*".join("A" * a.nargs) + "-*)"
        def positionals(i):
            for n in range(len(pos), 0, -1):
                m = _re.match("".join(nre(a) for a in pos[:n]), kinds[i:])
                if m:
                    L = [len(g) for g in m.groups()]
                    while n and "O" in kinds[i:] and L[n - 1] == 0 and pos[n - 1].nargs in ("*", "?"): n -= 1
                    L = L[:n]
                    for a, k in zip(pos[:n], L): take(a, args[i:i + k]); i += k
                    del pos[:n]; break
            return i
        i = 0; last = max(found, default=-1)
        while i <= last:
            nxt = min(k for k in found if k >= i)
            if i != nxt:
                j = positionals(i)
                if j > i: i = j; continue
            if i not in found: extras += args[i:nxt]; i = nxt
            a, opt, val = found[i]
            if a is None: extras.append(args[i]); i += 1; continue
            while True:
                if val is not None:
                    if a.nargs == 0 and opt[:2] != "--" and val != "":
                        take(a, [], opt); o = "-" + val[0]; rest = val[1:]
                        if o in optmap: a = optmap[o]; opt = o; val = rest or None; continue
                        raise ArgumentError(a, f"ignored explicit argument {val!r}")
                    if a.nargs == 0: raise ArgumentError(a, f"ignored explicit argument {val!r}")
                    if a.nargs in (None, "?", "*", "+", 1): take(a, [val], opt); i += 1; break
                    raise ArgumentError(a, f"ignored explicit argument {val!r}")
                if a.nargs == 0: take(a, [], opt); i += 1; break
                m = _re.match(nre(a).replace("-*", "").replace("-", ""), kinds[i + 1:])
                if m is None: raise ArgumentError(a, {None: "expected one argument", "?": "expected at most one argument", "+": "expected at least one argument"}.get(a.nargs, f"expected {a.nargs} argument{'s' if a.nargs != 1 else ''}"))
                k = len(m[1]); take(a, args[i + 1:i + 1 + k], opt); i += 1 + k; break
        j = positionals(i); extras += [x for x in args[j:]]
        miss = []
        for a in self._actions:
            if a in seen: continue
            if a.required: miss.append(a._name())
            elif isinstance(a.default, str) and a.dest is not SUPPRESS and getattr(ns, a.dest, None) is a.default: setattr(ns, a.dest, self._value(a, a.default))
        if miss: self.error("the following arguments are required: " + ", ".join(map(str, miss)))
        for g in self._mutex:
            if g.required and not any(a in seen for a in g._a): self.error(f"one of the arguments {' '.join(str(a._name()) for a in g._a if a.help is not SUPPRESS)} is required")
        return extras
class FileType:
    def __init__(self, mode="r", bufsize=-1, encoding=None, errors=None): self.m = mode; self.e = encoding
    def __call__(self, s):
        if s == "-": return _sys.stdin if "r" in self.m else _sys.stdout
        try: return open(s, self.m, encoding=self.e)
        except OSError as e: raise ArgumentTypeError(f"can't open '{s}': {e}")
`;
P.datetime = String.raw`
from _tools import strftime as _fmt, trail as _trail
import time as _time, re as _re
MINYEAR = 1; MAXYEAR = 9999
_DM = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; _MN = [None, "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; _DN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
def _leap(y): return y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)
def _dim(y, m): return 29 if m == 2 and _leap(y) else _DM[m]
def _dby(y): y -= 1; return y * 365 + y // 4 - y // 100 + y // 400
def _ord(y, m, d): return _dby(y) + sum(_dim(y, i) for i in range(1, m)) + d
def _ymd(n):
    y = n * 400 // 146097 + 1
    while _dby(y) >= n: y -= 1
    while _dby(y + 1) < n: y += 1
    n -= _dby(y); m = 1
    while n > _dim(y, m): n -= _dim(y, m); m += 1
    return y, m, n
def _int(*v):
    for x in v:
        if isinstance(x, float): raise TypeError("'float' object cannot be interpreted as an integer")
        if not isinstance(x, int): raise TypeError(f"'{type(x).__name__}' object cannot be interpreted as an integer")
def _ckd(y, m, d):
    _int(y, m, d)
    if not 1 <= y <= 9999: raise ValueError(f"year {y} is out of range")
    if not 1 <= m <= 12: raise ValueError("month must be in 1..12")
    if not 1 <= d <= _dim(y, m): raise ValueError("day is out of range for month")
def _ckt(h, m, s, u):
    _int(h, m, s, u)
    if not 0 <= h <= 23: raise ValueError("hour must be in 0..23")
    if not 0 <= m <= 59: raise ValueError("minute must be in 0..59")
    if not 0 <= s <= 59: raise ValueError("second must be in 0..59")
    if not 0 <= u <= 999999: raise ValueError("microsecond must be in 0..999999")
class timedelta:
    __slots__ = ("_d", "_s", "_u")
    def __init__(self, days=0, seconds=0, microseconds=0, milliseconds=0, minutes=0, hours=0, weeks=0):
        if all(isinstance(x, int) for x in (days, seconds, microseconds, milliseconds, minutes, hours, weeks)): t = ((days + weeks * 7) * 86400 + hours * 3600 + minutes * 60 + seconds) * 1000000 + milliseconds * 1000 + microseconds
        else: t = round((days + weeks * 7) * 86400000000) + round(hours * 3600000000) + round(minutes * 60000000) + round(seconds * 1000000) + round(milliseconds * 1000) + round(microseconds)
        self._d, r = divmod(t, 86400000000); self._s, self._u = divmod(r, 1000000)
        if abs(self._d) > 999999999: raise OverflowError(f"days={self._d}; must have magnitude <= 999999999")
    days = property(lambda s: s._d); seconds = property(lambda s: s._s); microseconds = property(lambda s: s._u)
    def _t(self): return (self._d * 86400 + self._s) * 1000000 + self._u
    def total_seconds(self): return self._t() / 1000000
    def __repr__(self): a = ([f"days={self._d}"] if self._d else []) + ([f"seconds={self._s}"] if self._s else []) + ([f"microseconds={self._u}"] if self._u else []); return f"datetime.timedelta({', '.join(a) or 0})"
    def __str__(self):
        m, s = divmod(self._s, 60); h, m = divmod(m, 60); r = f"{h}:{m:02d}:{s:02d}"
        if self._d: r = f"{self._d} day{'s' if abs(self._d) != 1 else ''}, {r}"
        return r + (f".{self._u:06d}" if self._u else "")
    def __add__(self, o): return timedelta(microseconds=self._t() + o._t()) if isinstance(o, timedelta) else NotImplemented
    __radd__ = __add__
    def __sub__(self, o): return timedelta(microseconds=self._t() - o._t()) if isinstance(o, timedelta) else NotImplemented
    def __neg__(self): return timedelta(microseconds=-self._t())
    def __abs__(self): return -self if self._d < 0 else self
    def __mul__(self, n): return timedelta(microseconds=round(self._t() * n)) if isinstance(n, (int, float)) else NotImplemented
    __rmul__ = __mul__
    def __truediv__(self, o): return self._t() / o._t() if isinstance(o, timedelta) else timedelta(microseconds=round(self._t() / o)) if isinstance(o, (int, float)) else NotImplemented
    def __floordiv__(self, o): return self._t() // o._t() if isinstance(o, timedelta) else timedelta(microseconds=self._t() // o) if isinstance(o, int) else NotImplemented
    def __mod__(self, o): return timedelta(microseconds=self._t() % o._t())
    def __bool__(self): return self._t() != 0
    def __eq__(self, o): return isinstance(o, timedelta) and self._t() == o._t()
    def __lt__(self, o): return self._t() < o._t() if isinstance(o, timedelta) else NotImplemented
    def __le__(self, o): return self._t() <= o._t() if isinstance(o, timedelta) else NotImplemented
    def __gt__(self, o): return self._t() > o._t() if isinstance(o, timedelta) else NotImplemented
    def __ge__(self, o): return self._t() >= o._t() if isinstance(o, timedelta) else NotImplemented
    def __hash__(self): return hash(self._t())
class tzinfo: pass
def _off(td, colon=":"):
    t = td._t() // 1000000; sg = "-" if t < 0 else "+"; t = abs(t); h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{sg}{h:02d}{colon}{m:02d}" + (f"{colon}{s:02d}" if s else "")
class timezone(tzinfo):
    def __init__(self, offset, name=None):
        if not isinstance(offset, timedelta): raise TypeError("timezone() argument 1 must be datetime.timedelta, not " + type(offset).__name__)
        if not -86400 < offset.total_seconds() < 86400: raise ValueError(f"offset must be a timedelta strictly between -timedelta(hours=24) and timedelta(hours=24), not {offset!r}.")
        self._o = offset; self._n = name
    def utcoffset(self, dt): return self._o
    def dst(self, dt): return None
    def tzname(self, dt): return self._n or ("UTC" if not self._o else "UTC" + _off(self._o))
    def __repr__(self): return "datetime.timezone.utc" if self is timezone.utc else f"datetime.timezone({self._o!r}" + (f", {self._n!r})" if self._n else ")")
    def __str__(self): return self.tzname(None)
    def __eq__(self, o): return isinstance(o, timezone) and self._o == o._o
    def __hash__(self): return hash(self._o)
timezone.utc = timezone(timedelta(0)); UTC = timezone.utc
def _cmp(op):
    def f(a, b):
        k = a._key(b)
        return NotImplemented if k is None else op(*k)
    return f
class date:
    def __new__(cls, year, month=None, day=None): _ckd(year, month, day); o = object.__new__(cls); o._y, o._m, o._d = year, month, day; return o
    year = property(lambda s: s._y); month = property(lambda s: s._m); day = property(lambda s: s._d)
    @classmethod
    def today(cls): t = _time.localtime(); return cls(t[0], t[1], t[2])
    @classmethod
    def fromtimestamp(cls, t): t = _time.localtime(t); return cls(t[0], t[1], t[2])
    @classmethod
    def fromordinal(cls, n): return cls(*_ymd(n))
    @classmethod
    def fromisoformat(cls, s):
        m = _re.fullmatch(r"(\d{4})-?(\d\d)-?(\d\d)", s)
        if not m: raise ValueError(f"Invalid isoformat string: {s!r}")
        return cls(int(m[1]), int(m[2]), int(m[3]))
    def toordinal(self): return _ord(self._y, self._m, self._d)
    def weekday(self): return (self.toordinal() + 6) % 7
    def isoweekday(self): return self.weekday() + 1
    def isocalendar(self): y, w = self.strftime("%G %V").split(); return _Iso((int(y), int(w), self.isoweekday()))
    def isoformat(self): return f"{self._y:04d}-{self._m:02d}-{self._d:02d}"
    def __str__(self): return self.isoformat()
    def __repr__(self): return f"{_mod(self)}({self._y}, {self._m}, {self._d})"
    def _ms(self): return (self.toordinal() - 719163) * 86400000
    def strftime(self, f): return _fmt(f, self._ms())
    def ctime(self): return self.strftime("%a %b %e %H:%M:%S %Y")
    def __format__(self, f): return self.strftime(f) if f else str(self)
    def timetuple(self): return _time.gmtime(self._ms() / 1000)
    def replace(self, year=None, month=None, day=None): return type(self)(year or self._y, month or self._m, day or self._d)
    def __add__(self, o): return type(self).fromordinal(self.toordinal() + o.days) if isinstance(o, timedelta) else NotImplemented
    __radd__ = __add__
    def __sub__(self, o): return type(self).fromordinal(self.toordinal() - o.days) if isinstance(o, timedelta) else timedelta(self.toordinal() - o.toordinal()) if isinstance(o, date) else NotImplemented
    def _key(self, o): return (self.toordinal(), o.toordinal()) if isinstance(o, date) and not isinstance(o, datetime) else None
    def __eq__(self, o): k = self._key(o); return k is not None and k[0] == k[1]
    __lt__ = _cmp(lambda a, b: a < b); __le__ = _cmp(lambda a, b: a <= b); __gt__ = _cmp(lambda a, b: a > b); __ge__ = _cmp(lambda a, b: a >= b)
    def __hash__(self): return hash((self._y, self._m, self._d))
class _Iso(tuple):
    year = property(lambda s: s[0]); week = property(lambda s: s[1]); weekday = property(lambda s: s[2])
    def __repr__(self): return f"datetime.IsoCalendarDate(year={self[0]}, week={self[1]}, weekday={self[2]})"
def _mod(o): return "datetime." + type(o).__name__ if type(o).__module__ == "datetime" else type(o).__qualname__
def _tiso(h, m, s, u, spec="auto"):
    if spec == "auto": spec = "microseconds" if u else "seconds"
    if spec == "hours": return f"{h:02d}"
    if spec == "minutes": return f"{h:02d}:{m:02d}"
    if spec == "seconds": return f"{h:02d}:{m:02d}:{s:02d}"
    if spec == "milliseconds": return f"{h:02d}:{m:02d}:{s:02d}.{u // 1000:03d}"
    if spec == "microseconds": return f"{h:02d}:{m:02d}:{s:02d}.{u:06d}"
    raise ValueError("Unknown timespec value")
_TRE = r"(\d\d)(?::?(\d\d)(?::?(\d\d)(?:[.,](\d{1,9}))?)?)?(Z|[+-]\d\d(?::?\d\d(?::?\d\d)?)?)?"
def _tparse(m, i):
    z = m[i + 4]; tz = None
    if z: tz = timezone.utc if z == "Z" else timezone((-1 if z[0] == "-" else 1) * timedelta(hours=int(z[1:3]), minutes=int(z[3:].replace(":", "")[:2] or 0)))
    if tz == timezone.utc: tz = timezone.utc
    return int(m[i]), int(m[i + 1] or 0), int(m[i + 2] or 0), int((m[i + 3] or "0").ljust(6, "0")[:6]), tz
class time:
    def __new__(cls, hour=0, minute=0, second=0, microsecond=0, tzinfo=None, *, fold=0): _ckt(hour, minute, second, microsecond); o = object.__new__(cls); o._h, o._n, o._s, o._u, o._z = hour, minute, second, microsecond, tzinfo; return o
    hour = property(lambda s: s._h); minute = property(lambda s: s._n); second = property(lambda s: s._s); microsecond = property(lambda s: s._u); tzinfo = property(lambda s: s._z)
    @classmethod
    def fromisoformat(cls, s):
        m = _re.fullmatch("T?" + _TRE, s)
        if not m: raise ValueError(f"Invalid isoformat string: {s!r}")
        return cls(*_tparse(m, 1))
    def isoformat(self, timespec="auto"): return _tiso(self._h, self._n, self._s, self._u, timespec) + (_off(self._z.utcoffset(None)) if self._z else "")
    __str__ = isoformat
    def __repr__(self): return f"datetime.time({self._h}, {self._n}" + (f", {self._s}" if self._s or self._u else "") + (f", {self._u}" if self._u else "") + (f", tzinfo={self._z!r}" if self._z else "") + ")"
    def _k(self): return (self._h, self._n, self._s, self._u)
    def _key(self, o): return (self._k(), o._k()) if isinstance(o, time) else None
    def strftime(self, f): return datetime(1900, 1, 1, *self._k()).strftime(f)
    def __format__(self, f): return self.strftime(f) if f else str(self)
    def replace(self, hour=None, minute=None, second=None, microsecond=None): return time(*(b if a is None else a for a, b in zip((hour, minute, second, microsecond), self._k())), self._z)
    def __eq__(self, o): return isinstance(o, time) and self._k() == o._k()
    __lt__ = _cmp(lambda a, b: a < b); __le__ = _cmp(lambda a, b: a <= b); __gt__ = _cmp(lambda a, b: a > b); __ge__ = _cmp(lambda a, b: a >= b)
    def __hash__(self): return hash(self._k())
time.min = time(0, 0); time.max = time(23, 59, 59, 999999)
class datetime(date):
    def __new__(cls, year, month=None, day=None, hour=0, minute=0, second=0, microsecond=0, tzinfo=None, *, fold=0): _ckd(year, month, day); _ckt(hour, minute, second, microsecond); o = object.__new__(cls); o._y, o._m, o._d, o._h, o._n, o._s, o._u, o._z = year, month, day, hour, minute, second, microsecond, tzinfo; return o
    hour = property(lambda s: s._h); minute = property(lambda s: s._n); second = property(lambda s: s._s); microsecond = property(lambda s: s._u); tzinfo = property(lambda s: s._z); fold = 0
    @classmethod
    def _us(cls, us, tz=None): d, r = divmod(us, 86400000000); y, m, day = _ymd(d + 719163); s, u = divmod(r, 1000000); return cls(y, m, day, s // 3600, s // 60 % 60, s % 60, u, tz)
    @classmethod
    def now(cls, tz=None): r = cls._us(_time.time_ns() // 1000); return r if tz is None else r.replace(tzinfo=timezone.utc).astimezone(tz)
    today = now
    @classmethod
    def utcnow(cls):
        import warnings
        warnings.warn("datetime.datetime.utcnow() is deprecated and scheduled for removal in a future version. Use timezone-aware objects to represent datetimes in UTC: datetime.datetime.now(datetime.UTC).", DeprecationWarning, 1); return cls._us(_time.time_ns() // 1000)
    @classmethod
    def fromtimestamp(cls, t, tz=None): r = cls._us(round(t * 1000000)); return r if tz is None else r.replace(tzinfo=timezone.utc).astimezone(tz)
    @classmethod
    def utcfromtimestamp(cls, t): return cls._us(round(t * 1000000))
    @classmethod
    def fromordinal(cls, n): return cls(*_ymd(n))
    @classmethod
    def combine(cls, d, t, tzinfo=None): return cls(d.year, d.month, d.day, t.hour, t.minute, t.second, t.microsecond, tzinfo or t.tzinfo)
    @classmethod
    def fromisoformat(cls, s):
        if not isinstance(s, str): raise TypeError("fromisoformat: argument must be str")
        m = _re.fullmatch(r"(\d{4})-?(\d\d)-?(\d\d)(?:[T ]" + _TRE + ")?", s)
        if not m: raise ValueError(f"Invalid isoformat string: {s!r}")
        return cls(int(m[1]), int(m[2]), int(m[3]), *(_tparse(m, 4) if m[4] else ()))
    @classmethod
    def strptime(cls, s, f): return cls(*_strptime(s, f))
    def date(self): return date(self._y, self._m, self._d)
    def time(self): return time(self._h, self._n, self._s, self._u)
    def timetz(self): return time(self._h, self._n, self._s, self._u, self._z)
    def utcoffset(self): return self._z.utcoffset(self) if self._z is not None else None
    def tzname(self): return self._z.tzname(self) if self._z is not None else None
    def _t(self): return ((self.toordinal() - 719163) * 86400 + self._h * 3600 + self._n * 60 + self._s) * 1000000 + self._u
    def _utc(self): return self._t() - self.utcoffset()._t() if self._z is not None else self._t()
    def timestamp(self): return self._utc() / 1000000
    def astimezone(self, tz=None): tz = tz or timezone.utc; return type(self)._us(self._utc() + tz.utcoffset(None)._t(), tz)
    def replace(self, year=None, month=None, day=None, hour=None, minute=None, second=None, microsecond=None, tzinfo=True, *, fold=None): return type(self)(*(b if a is None else a for a, b in zip((year, month, day, hour, minute, second, microsecond), (self._y, self._m, self._d, self._h, self._n, self._s, self._u))), self._z if tzinfo is True else tzinfo)
    def isoformat(self, sep="T", timespec="auto"): return date.isoformat(self) + sep + _tiso(self._h, self._n, self._s, self._u, timespec) + (_off(self.utcoffset()) if self._z is not None else "")
    def __str__(self): return self.isoformat(" ")
    def __repr__(self): return f"{_mod(self)}({self._y}, {self._m}, {self._d}, {self._h}, {self._n}" + (f", {self._s}" if self._s or self._u else "") + (f", {self._u}" if self._u else "") + (f", tzinfo={self._z!r}" if self._z is not None else "") + ")"
    def strftime(self, f):
        z = self.utcoffset(); f = _re.sub(r"%(.)", lambda m: f"{self._u:06d}" if m[1] == "f" else (_off(z, "") if z is not None else "") if m[1] == "z" else (self.tzname() or "") if m[1] == "Z" else m[0], f); return _fmt(f, self._t() // 1000)
    def timetuple(self): return _time.gmtime(self._t() / 1000000)
    utctimetuple = timetuple
    def __add__(self, o): return type(self)._us(self._t() + o._t(), self._z) if isinstance(o, timedelta) else NotImplemented
    __radd__ = __add__
    def __sub__(self, o):
        if isinstance(o, timedelta): return type(self)._us(self._t() - o._t(), self._z)
        if not isinstance(o, datetime): return NotImplemented
        if (self._z is None) != (o._z is None): raise TypeError("can't subtract offset-naive and offset-aware datetimes")
        return timedelta(microseconds=self._utc() - o._utc())
    def _key(self, o):
        if not isinstance(o, datetime):
            if isinstance(o, date): raise TypeError(f"can't compare {type(self).__module__}.{type(self).__name__} to {type(o).__module__}.{type(o).__name__}")
            return None
        if (self._z is None) != (o._z is None): raise TypeError("can't compare offset-naive and offset-aware datetimes")
        return self._utc(), o._utc()
    def __eq__(self, o): return isinstance(o, datetime) and (self._z is None) == (o._z is None) and self._utc() == o._utc()
    __lt__ = _cmp(lambda a, b: a < b); __le__ = _cmp(lambda a, b: a <= b); __gt__ = _cmp(lambda a, b: a > b); __ge__ = _cmp(lambda a, b: a >= b)
    def __hash__(self): return hash(self._utc())
_FN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]; _DL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
_alt = lambda L: "(?i:" + "|".join(L) + ")"
_D = {"d": r"3[0-1]|[1-2]\d|0[1-9]|[1-9]| [1-9]", "f": r"[0-9]{1,6}", "H": r"2[0-3]|[0-1]\d|\d", "I": r"1[0-2]|0[1-9]|[1-9]", "j": r"36[0-6]|3[0-5]\d|[1-2]\d\d|0[1-9]\d|00[1-9]|[1-9]\d|0[1-9]|[1-9]", "m": r"1[0-2]|0[1-9]|[1-9]", "M": r"[0-5]\d|\d", "S": r"6[0-1]|[0-5]\d|\d", "y": r"\d\d", "Y": r"\d\d\d\d", "z": r"[+-]\d\d:?[0-5]\d(?::?[0-5]\d(?:\.\d{1,6})?)?|(?-i:Z)", "A": _alt(_DL), "a": _alt(_DN), "B": _alt(_FN), "b": _alt(_MN[1:]), "p": "(?i:am|pm)", "Z": "(?i:utc|gmt)", "w": "[0-6]", "u": "[1-7]"}
_X = {"T": "%H:%M:%S", "R": "%H:%M", "D": "%m/%d/%y", "F": "%Y-%m-%d", "c": "%a %b %d %H:%M:%S %Y", "x": "%m/%d/%y", "X": "%H:%M:%S", "h": "%b", "e": "%d"}
def _bad(e, line, text): return _trail(e, [("_strptime.py", 554, "_strptime_datetime", "tt, fraction, gmtoff_fraction = _strptime(data_string, format)", "_strptime(data_string, format)"), ("_strptime.py", line, "_strptime", text)])
def _strptime(s, f):
    for a in (s, f):
        if not isinstance(a, str): raise TypeError(f"strptime() argument {1 if a is s else 2} must be str, not {type(a).__name__}")
    p = ""; names = []; g = f
    for k, v in _X.items(): g = g.replace("%" + k, v)
    i = 0
    while i < len(g):
        c = g[i]
        if c == "%":
            i += 1
            if i >= len(g): raise _bad(ValueError(f"stray %% in format {f!r}"), 356, 'raise ValueError("stray %% in format \'%s\'" % format)')
            c = g[i]
            if c == "%": p += "%"
            elif c not in _D: raise _bad(ValueError(f"'{c}' is a bad directive in format {f!r}"), 353, "raise ValueError(\"'%s' is a bad directive in format '%s'\" %")
            else: names.append(c); p += "(" + _D[c] + ")"
        elif c.isspace():
            p += r"\s+"
            while i + 1 < len(g) and g[i + 1].isspace(): i += 1
        else: p += _re.escape(c)
        i += 1
    m = _re.match(p, s, _re.IGNORECASE)
    if not m: raise _bad(ValueError(f"time data {s!r} does not match format {f!r}"), 333, 'raise ValueError("time data %r does not match format %r" %')
    if m.end() != len(s): raise _bad(ValueError(f"unconverted data remains: {s[m.end():]}"), 336, 'raise ValueError("unconverted data remains: %s" %')
    d = dict(zip(names, m.groups())); n = lambda k, x: int(d[k]) if k in d else x; y = n("Y", 1900); mo = n("m", 1); h = n("H", 0)
    if "y" in d: y = int(d["y"]); y += 2000 if y <= 68 else 1900
    if "b" in d: mo = [x.lower() for x in _MN[1:]].index(d["b"].lower()) + 1
    if "B" in d: mo = [x.lower() for x in _FN].index(d["B"].lower()) + 1
    if "I" in d: h = int(d["I"]) % 12 + (12 if d.get("p", "").lower() == "pm" else 0)
    tz = None
    if "z" in d: tz = timezone.utc if d["z"] in "Zz" else datetime.fromisoformat("2000-01-01T00:00" + d["z"]).tzinfo
    day = n("d", 1)
    if "j" in d and "d" not in d: _, mo, day = _ymd(_dby(y) + int(d["j"]))
    return y, mo, day, h, n("M", 0), n("S", 0), int(d.get("f", "0").ljust(6, "0")), tz
date.min = date(1, 1, 1); date.max = date(9999, 12, 31); datetime.min = datetime(1, 1, 1); datetime.max = datetime(9999, 12, 31, 23, 59, 59, 999999); timedelta.max = timedelta(999999999, 86399, 999999); timedelta.min = timedelta(-999999999)
`;
P.pathlib = String.raw`
import os as _os, io as _io, fnmatch as _fn, glob as _g, stat as _st
from _tools import trail as _trail
def _wrap(f, L):
    try: return f()
    except OSError as e: raise _trail(e, L)
class PurePath(_os.PathLike):
    def __new__(cls, *args): return object.__new__(PosixPath if cls is Path else PurePosixPath if cls is PurePath else cls)
    def __init__(self, *args):
        a = []
        for x in args:
            if isinstance(x, PurePath): a.append(str(x))
            else:
                x = _os.fspath(x) if not isinstance(x, str) else x
                if not isinstance(x, str): raise TypeError(f"argument should be a str or an os.PathLike object where __fspath__ returns a str, not {type(x).__name__!r}")
                a.append(x)
        p = _os.path.join(*a) if a else ""; parts = [x for x in p.split("/") if x and x != "."]
        self._root = "//" if p.startswith("//") and not p.startswith("///") else "/" if p.startswith("/") else ""; self._parts = parts
    def _mk(self, root, parts): o = type(self).__new__(type(self)); o._root = root; o._parts = parts; return o
    def __str__(self): return self._root + "/".join(self._parts) or "."
    def __fspath__(self): return str(self)
    def __repr__(self): return f"{self.__class__.__name__}({str(self)!r})"
    def __eq__(self, o): return isinstance(o, PurePath) and str(self) == str(o)
    def __hash__(self): return hash(str(self))
    def _k(self): return ([self._root] if self._root else []) + self._parts
    def __lt__(self, o): return self._k() < o._k() if isinstance(o, PurePath) else NotImplemented
    def __le__(self, o): return self._k() <= o._k() if isinstance(o, PurePath) else NotImplemented
    def __gt__(self, o): return self._k() > o._k() if isinstance(o, PurePath) else NotImplemented
    def __truediv__(self, o):
        if not isinstance(o, (str, PurePath)): return NotImplemented
        return type(self)(str(self) if self._root or self._parts else "", o)
    def __rtruediv__(self, o): return type(self)(o, self)
    def joinpath(self, *a): return type(self)(self, *a)
    parts = property(lambda s: tuple(s._k())); root = property(lambda s: s._root); anchor = root; drive = property(lambda s: "")
    name = property(lambda s: s._parts[-1] if s._parts else "")
    @property
    def suffix(self): n = self.name; i = n.rfind("."); return n[i:] if 0 < i < len(n) - 1 else ""
    @property
    def suffixes(self): n = self.name; return [] if n.endswith(".") else ["." + s for s in n.lstrip(".").split(".")[1:]]
    @property
    def stem(self): n = self.name; i = n.rfind("."); return n[:i] if 0 < i < len(n) - 1 else n
    @property
    def parent(self): return self._mk(self._root, self._parts[:-1]) if self._parts else self
    @property
    def parents(self): return tuple(self._mk(self._root, self._parts[:i]) for i in range(len(self._parts) - 1, -1, -1))
    def with_name(self, n):
        if not self.name: raise ValueError(f"{self!r} has an empty name")
        return self._mk(self._root, self._parts[:-1] + [n])
    def with_suffix(self, s):
        if s and (not s.startswith(".") or s == "."): raise ValueError(f"Invalid suffix {s!r}")
        n = self.name
        if not n: raise ValueError(f"{self!r} has an empty name")
        return self.with_name((n[:-len(self.suffix)] if self.suffix else n) + s)
    def with_stem(self, s): return self.with_name(s + self.suffix)
    def is_absolute(self): return bool(self._root)
    def as_posix(self): return str(self)
    def as_uri(self): return "file://" + str(self)
    def relative_to(self, *o, walk_up=False):
        o = type(self)(*o); n = len(o._parts)
        if self._root != o._root or self._parts[:n] != o._parts: raise ValueError(f"{str(self)!r} is not in the subpath of {str(o)!r}")
        return self._mk("", self._parts[n:])
    def is_relative_to(self, *o): o = type(self)(*o); return self._root == o._root and self._parts[:len(o._parts)] == o._parts
    def match(self, pat): p = pat.split("/"); q = self._parts[-len(p):]; return len(q) == len(p) and all(_fn.fnmatch(a, b) for a, b in zip(q, p))
class PurePosixPath(PurePath): pass
class Path(PurePath):
    @classmethod
    def cwd(cls): return cls(_os.getcwd())
    @classmethod
    def home(cls): return cls(_os.path.expanduser("~"))
    def stat(self, *, follow_symlinks=True): return _wrap(lambda: _os.stat(self, follow_symlinks=follow_symlinks), [("pathlib.py", 840, "stat", "return os.stat(self, follow_symlinks=follow_symlinks)", "os.stat(self, follow_symlinks=follow_symlinks)")])
    def lstat(self): return _os.lstat(self)
    def exists(self, *, follow_symlinks=True): return _os.path.exists(self)
    def is_file(self): return _os.path.isfile(self)
    def is_dir(self): return _os.path.isdir(self)
    def is_symlink(self): return _os.path.islink(self)
    def _u(self, i): import pwd as _p, grp as _q; s = self.stat(); return _p.getpwuid(s.st_uid)[0] if i else _q.getgrgid(s.st_gid)[0]
    def owner(self): return self._u(1)
    def group(self): return self._u(0)
    def open(self, mode="r", buffering=-1, encoding=None, errors=None, newline=None): return _wrap(lambda: open(self, mode, buffering, encoding, errors, newline), [("pathlib.py", 1013, "open", "return io.open(self, mode, buffering, encoding, errors, newline)", "io.open(self, mode, buffering, encoding, errors, newline)")])
    def _via(self, line, name, text, *a): return _wrap(lambda: self.open(*a), [("pathlib.py", line, name, text, text[5:-6]), ("pathlib.py", 1013, "open", "return io.open(self, mode, buffering, encoding, errors, newline)", "io.open(self, mode, buffering, encoding, errors, newline)")])
    def read_text(self, encoding=None, errors=None):
        with self._via(1027, "read_text", "with self.open(mode='r', encoding=encoding, errors=errors) as f:", "r", -1, encoding, errors) as f: return f.read()
    def read_bytes(self):
        with self._via(1019, "read_bytes", "with self.open(mode='rb') as f:", "rb") as f: return f.read()
    def write_text(self, data, encoding=None, errors=None, newline=None):
        if not isinstance(data, str): raise TypeError(f"data must be str, not {data.__class__.__name__}")
        with self._via(1048, "write_text", "with self.open(mode='w', encoding=encoding, errors=errors, newline=newline) as f:", "w", -1, encoding, errors, newline) as f: return f.write(data)
    def write_bytes(self, data):
        with self._via(1036, "write_bytes", "with self.open(mode='wb') as f:", "wb") as f: return f.write(data)
    def iterdir(self):
        for n in _os.listdir(self): yield self / n
    def glob(self, pattern, *, case_sensitive=None):
        if not pattern: raise ValueError(f"Unacceptable pattern: {pattern!r}")
        if pattern.startswith("/"): raise NotImplementedError("Non-relative patterns are unsupported")
        for n in _g.glob(pattern, root_dir=self, recursive=True, include_hidden=True): yield self / n
    def rglob(self, pattern): return self.glob("**/" + pattern)
    def walk(self, top_down=True, on_error=None, follow_symlinks=False):
        for r, d, f in _os.walk(self, top_down): yield Path(r), d, f
    def mkdir(self, mode=0o777, parents=False, exist_ok=False):
        if parents: _os.makedirs(self, exist_ok=exist_ok); return
        try: _os.mkdir(self, mode)
        except OSError as e:
            if not exist_ok or not self.is_dir(): raise _trail(e, [("pathlib.py", 1311, "mkdir", "os.mkdir(self, mode)")])
    def touch(self, mode=0o666, exist_ok=True):
        if self.exists():
            if not exist_ok: raise FileExistsError(17, "File exists", str(self))
            _os.utime(self, None)
        else: open(self, "w").close()
    def unlink(self, missing_ok=False):
        try: _os.unlink(self)
        except FileNotFoundError as e:
            if not missing_ok: raise _trail(e, [("pathlib.py", 1342, "unlink", "os.unlink(self)")])
    def rmdir(self): _wrap(lambda: _os.rmdir(self), [("pathlib.py", 1351, "rmdir", "os.rmdir(self)")])
    def rename(self, t): _wrap(lambda: _os.rename(self, t), [("pathlib.py", 1363, "rename", "os.rename(self, target)")]); return type(self)(t)
    replace = rename
    def chmod(self, mode, *, follow_symlinks=True): _os.chmod(self, mode)
    def symlink_to(self, t, target_is_directory=False): _os.symlink(t, self)
    def readlink(self): return type(self)(_os.readlink(self))
    def absolute(self): return type(self)(_os.getcwd(), self)
    def resolve(self, strict=False):
        if strict: self.stat()
        return type(self)(_os.path.realpath(self))
    def expanduser(self): return type(self)(_os.path.expanduser(str(self)))
    def samefile(self, o): return _os.path.samefile(self, o)
class PosixPath(Path, PurePosixPath): pass
`;
P.logging = String.raw`
import sys as _sys, time as _time, os as _os, traceback as _tb, io as _io
from _tools import funcname as _where
CRITICAL = FATAL = 50; ERROR = 40; WARNING = WARN = 30; INFO = 20; DEBUG = 10; NOTSET = 0
_names = {50: "CRITICAL", 40: "ERROR", 30: "WARNING", 20: "INFO", 10: "DEBUG", 0: "NOTSET"}
def getLevelName(l): return _names.get(l, next((k for k, v in _names.items() if v == l), f"Level {l}"))
def addLevelName(l, n): _names[l] = n
def getLevelNamesMapping(): return {v: k for k, v in _names.items()}
def _level(l):
    if isinstance(l, int): return l
    if isinstance(l, str):
        for k, v in _names.items():
            if v == l: return k
        raise ValueError(f"Unknown level: {l!r}")
    raise TypeError(f"Level not an integer or a valid string: {l!r}")
class LogRecord:
    def __init__(self, name, level, pathname, lineno, msg, args, exc_info, func=None): self.name = name; self.levelno = level; self.levelname = getLevelName(level); self.pathname = pathname; self.filename = _os.path.basename(pathname); self.module = self.filename.rsplit(".", 1)[0]; self.lineno = lineno; self.msg = msg; self.args = args[0] if len(args) == 1 and isinstance(args[0], dict) else args; self.exc_info = exc_info; self.funcName = func; self.created = _time.time(); self.msecs = int(self.created * 1000) % 1000; self.process = _os.getpid(); self.processName = "MainProcess"; self.thread = 139700000000000; self.threadName = __import__("threading").current_thread().name; self.exc_text = None
    def getMessage(self): m = str(self.msg); return m % self.args if self.args else m
class Formatter:
    def __init__(self, fmt=None, datefmt=None, style="%", validate=True, *, defaults=None): self._style = style; self._fmt = fmt or {"%": "%(message)s", "{": "{message}", "$": "\x24{message}"}[style]; self.datefmt = datefmt; self._def = defaults or {}
    def formatTime(self, r, datefmt=None): t = _time.localtime(r.created); return _time.strftime(datefmt, t) if datefmt else _time.strftime("%Y-%m-%d %H:%M:%S", t) + ",%03d" % r.msecs
    def formatException(self, ei): return _tb.format_exc().rstrip("\n") if ei is True else "".join(_tb.format_exception(ei)).rstrip("\n")
    def format(self, r):
        r.message = r.getMessage(); r.asctime = self.formatTime(r, self.datefmt); d = {**self._def, **r.__dict__}
        try: s = self._fmt % d if self._style == "%" else self._fmt.format(**d) if self._style == "{" else __import__("string").Template(self._fmt).substitute(d)
        except KeyError as e: raise ValueError(f"Formatting field not found in record: {e}")
        if r.exc_info: s += "\n" + self.formatException(r.exc_info)
        return s
_default = Formatter()
class Filterer:
    def __init__(self): self.filters = []
    def addFilter(self, f): self.filters.append(f)
    def removeFilter(self, f): self.filters.remove(f)
    def filter(self, r): return all((f.filter(r) if hasattr(f, "filter") else f(r)) for f in self.filters)
class Filter:
    def __init__(self, name=""): self.name = name
    def filter(self, r): return not self.name or r.name == self.name or r.name.startswith(self.name + ".")
class Handler(Filterer):
    def __init__(self, level=0): super().__init__(); self.level = _level(level); self.formatter = None
    def setLevel(self, l): self.level = _level(l)
    def setFormatter(self, f): self.formatter = f
    def format(self, r): return (self.formatter or _default).format(r)
    def handle(self, r):
        if self.filter(r): self.emit(r)
    def emit(self, r): raise NotImplementedError("emit must be implemented by Handler subclasses")
    def flush(self): pass
    def close(self): pass
    def handleError(self, r): _tb.print_exc()
class StreamHandler(Handler):
    terminator = "\n"
    def __init__(self, stream=None): super().__init__(); self.stream = stream
    def emit(self, r): (self.stream if self.stream is not None else _sys.stderr).write(self.format(r) + self.terminator)
    def __repr__(self): return f"<{self.__class__.__name__} <stderr> ({getLevelName(self.level)})>"
class FileHandler(StreamHandler):
    def __init__(self, filename, mode="a", encoding=None, delay=False, errors=None): super().__init__(); self.baseFilename = _os.path.abspath(filename); self.stream = open(filename, mode, encoding=encoding)
    def emit(self, r): super().emit(r); self.stream.flush()
    def close(self): self.stream.close()
class NullHandler(Handler):
    def emit(self, r): pass
class _Last(StreamHandler): pass
lastResort = _Last(); lastResort.setLevel(WARNING)
class Logger(Filterer):
    def __init__(self, name, level=0): super().__init__(); self.name = name; self.level = _level(level); self.parent = None; self.propagate = True; self.handlers = []; self.disabled = False
    def setLevel(self, l): self.level = _level(l)
    def getEffectiveLevel(self):
        l = self
        while l:
            if l.level: return l.level
            l = l.parent
        return 0
    def isEnabledFor(self, l): return l >= self.getEffectiveLevel() and l > _off[0]
    def addHandler(self, h):
        if h not in self.handlers: self.handlers.append(h)
    def removeHandler(self, h):
        if h in self.handlers: self.handlers.remove(h)
    def hasHandlers(self): return bool(self.handlers) or bool(self.parent and self.propagate and self.parent.hasHandlers())
    def _log(self, level, msg, args, exc_info=None, extra=None, stack_info=False, stacklevel=1):
        fn, line, path = _where()
        if isinstance(exc_info, tuple): exc_info = exc_info[1]
        r = LogRecord(self.name, level, path, line, msg, args, exc_info, fn)
        for k, v in (extra or {}).items(): setattr(r, k, v)
        if self.disabled or not self.filter(r): return
        l = self; n = 0
        while l:
            for h in l.handlers:
                n += 1
                if level >= h.level: h.handle(r)
            if not l.propagate: break
            l = l.parent
        if not n and level >= lastResort.level: lastResort.handle(r)
    def log(self, level, msg, *args, **kw):
        if self.isEnabledFor(level): self._log(level, msg, args, **kw)
    def debug(self, msg, *a, **k): self.log(10, msg, *a, **k)
    def info(self, msg, *a, **k): self.log(20, msg, *a, **k)
    def warning(self, msg, *a, **k): self.log(30, msg, *a, **k)
    warn = warning
    def error(self, msg, *a, **k): self.log(40, msg, *a, **k)
    def exception(self, msg, *a, exc_info=True, **k): self.log(40, msg, *a, exc_info=exc_info, **k)
    def critical(self, msg, *a, **k): self.log(50, msg, *a, **k)
    fatal = critical
    def getChild(self, s): return getLogger(s if self is root else f"{self.name}.{s}")
    def __repr__(self): return f"<{self.__class__.__name__} {self.name} ({getLevelName(self.getEffectiveLevel())})>"
class RootLogger(Logger): pass
_off = [0]; root = RootLogger("root", WARNING); _loggers = {}
def getLogger(name=None):
    if not name or name == "root": return root
    if name not in _loggers:
        l = _loggers[name] = Logger(name); p = name; l.parent = root
        while "." in p:
            p = p.rsplit(".", 1)[0]
            if p in _loggers: l.parent = _loggers[p]; break
        for n, c in _loggers.items():
            if n.startswith(name + ".") and (c.parent is root or len(c.parent.name) < len(name)): c.parent = l
    return _loggers[name]
def disable(level=50): _off[0] = _level(level)
def basicConfig(*, filename=None, filemode="a", format="%(levelname)s:%(name)s:%(message)s", datefmt=None, style="%", level=None, stream=None, handlers=None, force=False, encoding=None, errors=None):
    if force: root.handlers.clear()
    if root.handlers: return
    if handlers is None: handlers = [FileHandler(filename, filemode, encoding) if filename else StreamHandler(stream)]
    for h in handlers:
        if h.formatter is None: h.setFormatter(Formatter(format, datefmt, style))
        root.addHandler(h)
    if level is not None: root.setLevel(level)
def _r(n):
    def f(msg, *a, **k):
        if not root.handlers: basicConfig()
        getattr(root, n)(msg, *a, **k)
    return f
debug = _r("debug"); info = _r("info"); warning = warn = _r("warning"); error = _r("error"); exception = _r("exception"); critical = fatal = _r("critical")
def log(level, msg, *a, **k):
    if not root.handlers: basicConfig()
    root.log(level, msg, *a, **k)
def shutdown(): pass
def captureWarnings(c): pass
class LoggerAdapter:
    def __init__(self, logger, extra=None): self.logger = logger; self.extra = extra
    def __getattr__(self, n): return getattr(self.logger, n)
__path__ = []
`;
P['logging.handlers'] = String.raw`
from logging import FileHandler, Handler
import os as _os
class RotatingFileHandler(FileHandler):
    def __init__(self, filename, mode="a", maxBytes=0, backupCount=0, encoding=None, delay=False, errors=None): super().__init__(filename, mode, encoding); self.maxBytes = maxBytes; self.backupCount = backupCount
    def emit(self, r):
        if self.maxBytes and _os.path.getsize(self.baseFilename) + len(self.format(r)) + 1 >= self.maxBytes:
            self.stream.close()
            for i in range(self.backupCount - 1, 0, -1):
                if _os.path.exists(f"{self.baseFilename}.{i}"): _os.replace(f"{self.baseFilename}.{i}", f"{self.baseFilename}.{i + 1}")
            if self.backupCount: _os.replace(self.baseFilename, self.baseFilename + ".1")
            self.stream = open(self.baseFilename, "w")
        super().emit(r)
class TimedRotatingFileHandler(FileHandler):
    def __init__(self, filename, when="h", interval=1, backupCount=0, **k): super().__init__(filename)
class SysLogHandler(Handler):
    def __init__(self, address=None, facility=1, **k): super().__init__()
    def emit(self, r): __import__("subprocess").run(["logger", self.format(r)])
`;
P.unittest = String.raw`
import sys as _sys, time as _time, traceback as _tb, difflib_ as _dl, pprint as _pp, re as _re
from _tools import tty as _tty
class SkipTest(Exception): pass
class _Raises:
    def __init__(self, tc, exc, rx=None): self.tc = tc; self.exc = exc; self.rx = rx; self.exception = None
    def __enter__(self): return self
    def __exit__(self, t, v, tb):
        n = " or ".join(e.__name__ for e in self.exc) if isinstance(self.exc, tuple) else self.exc.__name__
        if t is None: raise self.tc.failureException(f"{n} not raised")
        if not issubclass(t, self.exc): return False
        self.exception = v
        if self.rx is not None and not _re.search(self.rx, str(v)): raise self.tc.failureException(f"{(self.rx if isinstance(self.rx, str) else self.rx.pattern)!r} does not match {str(v)!r}")
        return True
class TestCase:
    failureException = AssertionError; maxDiff = 640; longMessage = True
    def __init__(self, methodName="runTest"): self._m = methodName; self._clean = []; self._sub = None; self._testMethodDoc = getattr(getattr(self, methodName, None), "__doc__", None)
    def setUp(self): pass
    def tearDown(self): pass
    @classmethod
    def setUpClass(cls): pass
    @classmethod
    def tearDownClass(cls): pass
    def addCleanup(self, f, *a, **k): self._clean.append((f, a, k))
    def id(self): return f"{type(self).__module__}.{type(self).__qualname__}.{self._m}"
    def __str__(self): return f"{self._m} ({self.id()})"
    def shortDescription(self): return self._testMethodDoc.strip().split("\n")[0].strip() if self._testMethodDoc else None
    def skipTest(self, reason): raise SkipTest(reason)
    def _f(self, m, std): raise self.failureException(std if m is None else f"{std} : {m}")
    def fail(self, msg=None): raise self.failureException(msg)
    def assertTrue(self, x, msg=None):
        if not x: self._f(msg, f"{x!r} is not true")
    def assertFalse(self, x, msg=None):
        if x: self._f(msg, f"{x!r} is not false")
    def assertEqual(self, a, b, msg=None):
        if a == b: return
        if type(a) is type(b):
            if isinstance(a, str): self._f(msg, f"{a!r} != {b!r}\n" + _dl.text(a, b))
            if isinstance(a, (list, tuple)): self._seq(a, b, msg)
            if isinstance(a, (set, frozenset)):
                s = ""
                if a - b: s += "Items in the first set but not the second:\n" + "\n".join(map(repr, a - b)) + "\n"
                if b - a: s += "Items in the second set but not the first:\n" + "\n".join(map(repr, b - a)) + "\n"
                self._f(msg, s.rstrip("\n"))
            if isinstance(a, dict): self._f(msg, f"{_short(a, b)}\n" + _dl.lines(_pp.pformat(a).splitlines(), _pp.pformat(b).splitlines()))
        self._f(msg, _short(a, b))
    def _seq(self, a, b, msg):
        k = "Lists" if isinstance(a, list) else "Tuples"; n = k[:-1]; s = f"{k} differ: {_short(a, b)}\n"
        for i in range(min(len(a), len(b))):
            if a[i] != b[i]: s += f"\nFirst differing element {i}:\n{a[i]!r}\n{b[i]!r}\n"; break
        if len(a) > len(b): s += f"\nFirst {k[:-1].lower()} contains {len(a) - len(b)} additional elements.\nFirst extra element {len(b)}:\n{a[len(b)]!r}\n"
        elif len(b) > len(a): s += f"\nSecond {k[:-1].lower()} contains {len(b) - len(a)} additional elements.\nFirst extra element {len(a)}:\n{b[len(a)]!r}\n"
        self._f(msg, s + "\n" + _dl.lines(_pp.pformat(a).splitlines(), _pp.pformat(b).splitlines()))
    assertListEqual = assertTupleEqual = assertDictEqual = assertSetEqual = assertSequenceEqual = assertMultiLineEqual = assertEqual
    def assertNotEqual(self, a, b, msg=None):
        if not a != b: self._f(msg, f"{a!r} == {b!r}")
    def assertAlmostEqual(self, a, b, places=None, msg=None, delta=None):
        if a == b: return
        d = abs(a - b)
        if delta is not None:
            if d > delta: self._f(msg, f"{a!r} != {b!r} within {delta!r} delta ({d!r} difference)")
        elif round(d, 7 if places is None else places) != 0: self._f(msg, f"{a!r} != {b!r} within {7 if places is None else places} places ({d!r} difference)")
    def assertIn(self, a, b, msg=None):
        if a not in b: self._f(msg, f"{a!r} not found in {b!r}")
    def assertNotIn(self, a, b, msg=None):
        if a in b: self._f(msg, f"{a!r} unexpectedly found in {b!r}")
    def assertIs(self, a, b, msg=None):
        if a is not b: self._f(msg, f"{a!r} is not {b!r}")
    def assertIsNot(self, a, b, msg=None):
        if a is b: self._f(msg, f"unexpectedly identical: {a!r}")
    def assertIsNone(self, a, msg=None):
        if a is not None: self._f(msg, f"{a!r} is not None")
    def assertIsNotNone(self, a, msg=None):
        if a is None: self._f(msg, "unexpectedly None")
    def assertIsInstance(self, a, c, msg=None):
        if not isinstance(a, c): self._f(msg, f"{a!r} is not an instance of {c!r}")
    def assertNotIsInstance(self, a, c, msg=None):
        if isinstance(a, c): self._f(msg, f"{a!r} is an instance of {c!r}")
    def assertGreater(self, a, b, msg=None):
        if not a > b: self._f(msg, f"{a!r} not greater than {b!r}")
    def assertGreaterEqual(self, a, b, msg=None):
        if not a >= b: self._f(msg, f"{a!r} not greater than or equal to {b!r}")
    def assertLess(self, a, b, msg=None):
        if not a < b: self._f(msg, f"{a!r} not less than {b!r}")
    def assertLessEqual(self, a, b, msg=None):
        if not a <= b: self._f(msg, f"{a!r} not less than or equal to {b!r}")
    def assertRegex(self, t, r, msg=None):
        if not _re.search(r, t): self._f(msg, f"Regex didn't match: {(r if isinstance(r, str) else r.pattern)!r} not found in {t!r}")
    def assertNotRegex(self, t, r, msg=None):
        m = _re.search(r, t)
        if m: self._f(msg, f"Regex matched: {m[0]!r} matches {(r if isinstance(r, str) else r.pattern)!r} in {t!r}")
    def assertCountEqual(self, a, b, msg=None):
        from collections import Counter
        if Counter(a) != Counter(b): self._f(msg, "Element counts were not equal:\n" + "\n".join(f"First has {Counter(a)[k]}, Second has {Counter(b)[k]}:  {k!r}" for k in dict.fromkeys([*a, *b]) if Counter(a)[k] != Counter(b)[k]))
    def assertRaises(self, exc, *a, **k):
        c = _Raises(self, exc)
        if not a: return c
        with c: a[0](*a[1:], **k)
    def assertRaisesRegex(self, exc, rx, *a, **k):
        c = _Raises(self, exc, rx)
        if not a: return c
        with c: a[0](*a[1:], **k)
    def subTest(self, msg=None, **params): return _Sub(self, msg, params)
class _Sub:
    def __init__(self, tc, msg, params): self.tc = tc; self.d = (f" [{msg}]" if msg else "") + (" (" + ", ".join(f"{k}={v!r}" for k, v in params.items()) + ")" if params else "")
    def __enter__(self): return self
    def __exit__(self, t, v, tb):
        if t is None or not issubclass(t, Exception) or issubclass(t, SkipTest): return False
        self.tc._res._bad(self.tc, v, str(self.tc) + self.d); self.tc._subbad = True; return True
def _short(a, b):
    a, b = repr(a), repr(b)
    if max(len(a), len(b)) <= 80: return f"{a} != {b}"
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]: i += 1
    j = max(0, i - 5) if i > 20 else 0; pre = a[:5] + f"[{j - 5} chars]" if j > 12 else a[:j]; j = j if j > 12 else 0; pre = pre if j else ""
    def c(s): t = s[j:]; return pre + (t if len(t) <= 60 else t[:40] + f"[{len(t) - 52} chars]" + t[-12:])
    return f"{c(a)} != {c(b)}"
class TestSuite:
    def __init__(self, tests=()): self._t = list(tests)
    def addTest(self, t): self._t.append(t)
    def addTests(self, t): self._t.extend(t)
    def __iter__(self): return iter(self._t)
    def flat(self): return [y for t in self._t for y in (t.flat() if isinstance(t, TestSuite) else [t])]
    def countTestCases(self): return len(self.flat())
class _FailedTest(TestCase):
    def __init__(self, name, f): setattr(self, name, _FailedCall(f)); super().__init__(name)
    def __str__(self): return f"{self._m} (unittest.loader._FailedTest.{self._m})"
class _FailedCall:
    def __init__(self, f): self.f = f
    def __call__(self): return self.f(None)
class TestLoader:
    def getTestCaseNames(self, c): return sorted(n for n in dir(c) if n.startswith("test") and callable(getattr(c, n)))
    def loadTestsFromTestCase(self, c): return TestSuite([c(n) for n in self.getTestCaseNames(c)])
    def loadTestsFromModule(self, m): return TestSuite([self.loadTestsFromTestCase(v) for k, v in sorted(vars(m).items()) if isinstance(v, type) and issubclass(v, TestCase) and v is not TestCase])
    def _bad(self, name, e, gone=False):
        import traceback
        text = f"Failed to import test module: {name}\n" + "".join(traceback.format_exception(e))
        def test(self): raise ImportError(text)
        test.__name__ = name; t = _FailedTest(name, test); return t
    def loadTestsFromName(self, name, module=None):
        parts = name.split("."); o = module
        if o is None:
            for i in range(len(parts), 0, -1):
                try: o = __import__(".".join(parts[:i]), fromlist=["x"]); parts = parts[i:]; break
                except Exception as e:
                    if i == 1: return TestSuite([self._bad(parts[0], e, isinstance(e, ModuleNotFoundError) and e.name == parts[0])])
        for i, p in enumerate(parts):
            if isinstance(o, type) and issubclass(o, TestCase): return TestSuite([o(p)])
            o = getattr(o, p)
        return self.loadTestsFromTestCase(o) if isinstance(o, type) else self.loadTestsFromModule(o)
    def discover(self, start_dir=".", pattern="test*.py", top_level_dir=None):
        import os, fnmatch
        s = TestSuite(); _sys.path.insert(0, os.path.abspath(start_dir))
        def look(d, pre):
            for n in sorted(os.listdir(d)):
                p = os.path.join(d, n)
                if os.path.isdir(p):
                    if n.isidentifier() and os.path.isfile(os.path.join(p, "__init__.py")): look(p, pre + n + ".")
                elif fnmatch.fnmatch(n, pattern):
                    m = pre + n[:-3]
                    try:
                        o = __import__(m)
                        for q in m.split(".")[1:]: o = getattr(o, q)
                        s.addTest(self.loadTestsFromModule(o))
                    except SkipTest: pass
                    except Exception as e: s.addTest(self._bad(m, e))
        look(start_dir, ""); return s
defaultTestLoader = TestLoader()
class TestResult:
    def __init__(self, stream, verb): self.s = stream; self.v = verb; self.testsRun = 0; self.errors = []; self.failures = []; self.skipped = []; self.expectedFailures = []; self.unexpectedSuccesses = []; self.dots = 0
    def wasSuccessful(self): return not (self.errors or self.failures or self.unexpectedSuccesses)
    def _say(self, long, short): self.s.write(long + "\n" if self.v > 1 else short if self.v == 1 else "")
    def _desc(self, t): d = t.shortDescription(); return str(t) + ("\n" + d if d else "")
    def _bad(self, t, e, name=None):
        fail = isinstance(e, t.failureException); (self.failures if fail else self.errors).append((name or self._desc(t), "".join(_tb.format_exception(e)))); return fail
def _run(suite, stream, verb, failfast=False):
    r = TestResult(stream, verb); cur = None; dead = None; tests = suite.flat()
    for t in tests:
        c = type(t)
        if c is not cur:
            if cur is not None and not dead: cur.tearDownClass()
            cur = c; dead = None
            try: c.setUpClass()
            except Exception as e: dead = e; r.errors.append((f"setUpClass ({c.__module__}.{c.__qualname__})", "".join(_tb.format_exception(e)))); r._say("", "E")
        if dead: continue
        r.testsRun += 1; t._res = r; t._subbad = False
        if verb > 1: stream.write(r._desc(t) + " ... ")
        f = getattr(t, t._m); why = getattr(f, "__skip__", None) or getattr(c, "__skip__", None); xf = getattr(f, "__xfail__", False); err = None
        if why is not None: r.skipped.append((t, why)); r._say(f"skipped {why!r}", "s"); continue
        try:
            t.setUp()
            try: f()
            finally: t.tearDown()
        except SkipTest as e: r.skipped.append((t, str(e))); r._say(f"skipped {str(e)!r}", "s"); continue
        except KeyboardInterrupt: raise
        except Exception as e: err = e
        for g, a, k in reversed(t._clean): g(*a, **k)
        if xf:
            if err: r.expectedFailures.append(t); r._say("expected failure", "x")
            else: r.unexpectedSuccesses.append(t); r._say("unexpected success", "u")
        elif err:
            fail = r._bad(t, err); r._say("FAIL" if fail else "ERROR", "F" if fail else "E")
            if failfast: break
        elif t._subbad: r._say("FAIL", "F")
        else: r._say("ok", ".")
    if cur is not None and not dead: cur.tearDownClass()
    return r
class TextTestRunner:
    def __init__(self, stream=None, descriptions=True, verbosity=1, failfast=False, buffer=False, resultclass=None, warnings=None, **k): self.stream = stream; self.verbosity = verbosity; self.failfast = failfast
    def run(self, test):
        s = self.stream or _sys.stderr; t0 = _time.perf_counter(); r = _run(test, s, self.verbosity, self.failfast); took = _time.perf_counter() - t0
        if self.verbosity: s.write("\n")
        for kind, L in (("ERROR", r.errors), ("FAIL", r.failures)):
            for n, tb in L: s.write("=" * 70 + f"\n{kind}: {n}\n" + "-" * 70 + "\n" + tb + "\n")
        n = r.testsRun; s.write("-" * 70 + f"\nRan {n} test{'s' if n != 1 else ''} in {took:.3f}s\n\n"); info = [f"{k}={len(L)}" for k, L in (("failures", r.failures), ("errors", r.errors), ("skipped", r.skipped), ("expected failures", r.expectedFailures), ("unexpected successes", r.unexpectedSuccesses)) if L]
        s.write((("OK" if n or r.skipped else "NO TESTS RAN") if r.wasSuccessful() else "FAILED") + (f" ({', '.join(info)})" if info else "") + "\n"); return r
def skip(reason):
    def d(f): f.__skip__ = reason; return f
    return d
def skipIf(c, reason): return skip(reason) if c else (lambda f: f)
def skipUnless(c, reason): return skipIf(not c, reason)
def expectedFailure(f): f.__xfail__ = True; return f
def main(module="__main__", defaultTest=None, argv=None, testRunner=None, testLoader=defaultTestLoader, exit=True, verbosity=1, failfast=False, **k):
    argv = list(argv or _sys.argv); names = []; m = _sys.modules[module] if isinstance(module, str) else module; disc = module is None
    for a in argv[1:]:
        if a in ("-v", "--verbose"): verbosity = 2
        elif a in ("-q", "--quiet"): verbosity = 0
        elif a in ("-f", "--failfast"): failfast = True
        elif a in ("-h", "--help"): print(f"usage: {argv[0].split('/')[-1]} [-h] [-v] [-q] [-f] [tests ...]"); _sys.exit(0)
        elif a == "discover" and disc: pass
        else: names.append(a[:-3].replace("/", ".") if a.endswith(".py") else a)
    if disc: s = TestSuite([testLoader.loadTestsFromName(n) for n in names]) if names else testLoader.discover()
    else: s = TestSuite([testLoader.loadTestsFromName(n, m) for n in names]) if names else testLoader.loadTestsFromModule(m)
    r = TextTestRunner(verbosity=verbosity, failfast=failfast).run(s)
    if exit: _sys.exit(5 if not r.testsRun and not r.skipped and r.wasSuccessful() else not r.wasSuccessful())
__path__ = []
`;
P.difflib_ = String.raw`
def _lcs(a, b):
    n, m = len(a), len(b); T = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1): T[i][j] = T[i + 1][j + 1] + 1 if a[i] == b[j] else max(T[i + 1][j], T[i][j + 1])
    i = j = 0; out = []
    while i < n and j < m:
        if a[i] == b[j]: out.append((" ", i, j)); i += 1; j += 1
        elif T[i + 1][j] >= T[i][j + 1]: out.append(("-", i, j)); i += 1
        else: out.append(("+", i, j)); j += 1
    return out + [("-", k, j) for k in range(i, n)] + [("+", n, k) for k in range(j, m)]
def _marks(x, y):
    if len(x) * len(y) > 40000: return None
    ops = _lcs(x, y); same = sum(1 for o in ops if o[0] == " ")
    if 2 * same / max(1, len(x) + len(y)) <= 0.75: return None
    r = [" "] * len(x); s = [" "] * len(y); k = 0
    while k < len(ops):
        if ops[k][0] == " ": k += 1; continue
        d = []; a = []
        while k < len(ops) and ops[k][0] != " ": (d if ops[k][0] == "-" else a).append(ops[k][1] if ops[k][0] == "-" else ops[k][2]); k += 1
        n = min(len(d), len(a))
        for q, i in enumerate(d): r[i] = "^" if q < n else "-"
        for q, i in enumerate(a): s[i] = "^" if q < n else "+"
    return "".join(r).rstrip(), "".join(s).rstrip()
def lines(a, b):
    out = []; ops = _lcs(a, b); k = 0
    while k < len(ops):
        if ops[k][0] == " ": out.append("  " + a[ops[k][1]]); k += 1; continue
        d = []; e = []
        while k < len(ops) and ops[k][0] != " ": (d if ops[k][0] == "-" else e).append(a[ops[k][1]] if ops[k][0] == "-" else b[ops[k][2]]); k += 1
        if len(d) == len(e):
            for x, y in zip(d, e):
                m = _marks(x, y); out.append("- " + x)
                if m and m[0]: out.append("? " + m[0] + "\n")
                out.append("+ " + y)
                if m and m[1]: out.append("? " + m[1] + "\n")
        else: out += ["- " + x for x in d] + ["+ " + y for y in e]
    return "\n".join(out)
def text(a, b): return "".join(l + ("\n" if not l.endswith("\n") else "") for l in lines(a.splitlines(), b.splitlines()).split("\n"))
`;
P.ipaddress = String.raw`
import re as _re
from functools import total_ordering as _to
IPV4LENGTH = 32; IPV6LENGTH = 128
class AddressValueError(ValueError): pass
class NetmaskValueError(ValueError): pass
def _p4(s):
    if not s: raise AddressValueError("Address cannot be empty")
    o = s.split(".")
    if len(o) != 4: raise AddressValueError(f"Expected 4 octets in {s!r}")
    n = 0
    for x in o:
        if not x: raise AddressValueError(f"Empty octet not permitted in {s!r}")
        if not (x.isascii() and x.isdigit()): raise AddressValueError(f"Only decimal digits permitted in {x!r} in {s!r}")
        if len(x) > 3: raise AddressValueError(f"At most 3 characters permitted in {x!r} in {s!r}")
        if x != "0" and x[0] == "0": raise AddressValueError(f"Leading zeros are not permitted in {x!r} in {s!r}")
        if int(x) > 255: raise AddressValueError(f"Octet {int(x)} (> 255) not permitted in {s!r}")
        n = n * 256 + int(x)
    return n
def _p6(s):
    if not s: raise AddressValueError("Address cannot be empty")
    t = s
    if "." in t: h, _, v4 = t.rpartition(":"); n = _p4(v4); t = f"{h}:{n >> 16:x}:{n & 0xffff:x}"
    if t.count("::") > 1: raise AddressValueError(f"At most one '::' permitted in {s!r}")
    a, d, b = t.partition("::"); L = a.split(":") if a else []; R = b.split(":") if b else []
    if d: L += ["0"] * (8 - len(L) - len(R)) + R
    if len(L) < 3 and not d: raise AddressValueError(f"At least 3 parts expected in {s!r}")
    if len(L) != 8: raise AddressValueError(f"Exactly 8 parts expected without '::' in {s!r}")
    n = 0
    for x in L:
        if not _re.fullmatch("[0-9a-fA-F]+", x): raise AddressValueError(f"Only hex digits permitted in {x!r} in {s!r}")
        if len(x) > 4: raise AddressValueError(f"At most 4 characters permitted in {x!r} in {s!r}")
        n = n << 16 | int(x, 16)
    return n
def _s6(n):
    h = [n >> 112 - 16 * i & 0xffff for i in range(8)]; best = (0, 0); i = 0
    while i < 8:
        j = i
        while j < 8 and h[j] == 0: j += 1
        if j - i > best[1] and j - i > 1: best = (i, j - i)
        i = max(j, i + 1)
    f = lambda L: ":".join(f"{x:x}" for x in L)
    return f(h[:best[0]]) + "::" + f(h[sum(best):]) if best[1] else f(h)
class _Base:
    def _in(self, *nets): return any(self in ip_network(n) for n in nets)
@_to
class IPv4Address(_Base):
    version = 4; max_prefixlen = 32
    def __init__(self, address):
        if isinstance(address, bytes): address = int.from_bytes(address, "big")
        if isinstance(address, int):
            if address < 0: raise AddressValueError(f"{address} (< 0) is not permitted as an IPv{self.version} address")
            if address >> self.max_prefixlen: raise AddressValueError(f"{address} (>= 2**{self.max_prefixlen}) is not permitted as an IPv{self.version} address")
            self._ip = address
        else:
            s = str(address)
            if "/" in s: raise AddressValueError(f"Unexpected '/' in {address!r}")
            self._ip = self._parse(s)
    _parse = staticmethod(_p4)
    def _str(self): return ".".join(str(self._ip >> s & 255) for s in (24, 16, 8, 0))
    def __str__(self): return self._str()
    def __repr__(self): return f"{self.__class__.__name__}({str(self)!r})"
    def __int__(self): return self._ip
    __index__ = __int__
    def __eq__(self, o): return isinstance(o, _Base) and type(o) is type(self) and self._ip == o._ip
    def __lt__(self, o):
        if not isinstance(o, _Base) or not hasattr(o, "_ip"): return NotImplemented
        if o.version != self.version: raise TypeError(f"{self} and {o} are not of the same version")
        return self._ip < o._ip
    def __hash__(self): return hash(hex(self._ip))
    def __add__(self, n): return self.__class__(self._ip + n) if isinstance(n, int) else NotImplemented
    def __sub__(self, n): return self.__class__(self._ip - n) if isinstance(n, int) else NotImplemented
    packed = property(lambda s: s._ip.to_bytes(s.max_prefixlen // 8, "big")); compressed = property(str); exploded = property(str)
    reverse_pointer = property(lambda s: ".".join(reversed(str(s).split("."))) + ".in-addr.arpa")
    is_private = property(lambda s: s._in("0.0.0.0/8", "10.0.0.0/8", "127.0.0.0/8", "169.254.0.0/16", "172.16.0.0/12", "192.0.0.0/29", "192.0.0.170/31", "192.0.2.0/24", "192.168.0.0/16", "198.18.0.0/15", "198.51.100.0/24", "203.0.113.0/24", "240.0.0.0/4", "255.255.255.255/32"))
    is_global = property(lambda s: not s._in("100.64.0.0/10") and not s.is_private); is_loopback = property(lambda s: s._in("127.0.0.0/8")); is_multicast = property(lambda s: s._in("224.0.0.0/4")); is_link_local = property(lambda s: s._in("169.254.0.0/16")); is_reserved = property(lambda s: s._in("240.0.0.0/4")); is_unspecified = property(lambda s: s._ip == 0)
class IPv6Address(IPv4Address):
    version = 6; max_prefixlen = 128; _parse = staticmethod(_p6)
    def _str(self): return _s6(self._ip)
    exploded = property(lambda s: ":".join(f"{s._ip >> 112 - 16 * i & 0xffff:04x}" for i in range(8)))
    is_private = property(lambda s: s._in("::1/128", "::/128", "::ffff:0:0/96", "64:ff9b:1::/48", "100::/64", "2001::/23", "2001:db8::/32", "2002::/16", "fc00::/7", "fe80::/10")); is_loopback = property(lambda s: s._ip == 1); is_multicast = property(lambda s: s._in("ff00::/8")); is_link_local = property(lambda s: s._in("fe80::/10")); is_global = property(lambda s: not s.is_private)
class IPv4Network(_Base):
    version = 4; max_prefixlen = 32; _A = IPv4Address
    def __init__(self, address, strict=True):
        if isinstance(address, tuple): a, m = address
        elif isinstance(address, (int, bytes)): a, m = address, None
        else:
            q = str(address).split("/")
            if len(q) > 2: raise AddressValueError(f"Only one '/' permitted in {address!r}")
            a, m = q[0], q[1] if len(q) == 2 else None
        ip = self._A(a); N = self.max_prefixlen
        if m is None: p = N
        elif isinstance(m, int): p = m
        elif m.isascii() and m.isdigit(): p = int(m)
        else:
            try: v = _p4(m) if self.version == 4 else None
            except AddressValueError: v = None
            if v is None: raise NetmaskValueError(f"{m!r} is not a valid netmask")
            b = f"{v:032b}"
            if "01" not in b: p = b.count("1")
            elif "10" not in b: p = b.count("0")
            else: raise NetmaskValueError(f"{m!r} is not a valid netmask")
        if not 0 <= p <= N: raise NetmaskValueError(f"{m!r} is not a valid netmask" if isinstance(m, str) else f"{m} is not a valid netmask")
        self._prefixlen = p; self._mask = (1 << N) - (1 << N - p); n = int(ip) & self._mask
        if n != int(ip) and strict: raise ValueError(f"{self._A(int(ip))}/{p} has host bits set")
        self._n = n; self._addr(ip)
    def _addr(self, ip): self.network_address = self._A(self._n)
    prefixlen = property(lambda s: s._prefixlen); netmask = property(lambda s: s._A(s._mask)); hostmask = property(lambda s: s._A(s._mask ^ (1 << s.max_prefixlen) - 1)); broadcast_address = property(lambda s: s._A(s._n | (1 << s.max_prefixlen - s._prefixlen) - 1)); num_addresses = property(lambda s: 1 << s.max_prefixlen - s._prefixlen)
    with_prefixlen = property(str); with_netmask = property(lambda s: f"{s.network_address}/{s.netmask}"); is_private = property(lambda s: s.network_address.is_private and s.broadcast_address.is_private)
    def __str__(self): return f"{self.network_address}/{self._prefixlen}"
    def __repr__(self): return f"{self.__class__.__name__}({str(self)!r})"
    def _k(self): return (self._n, self._prefixlen)
    def __eq__(self, o): return type(o) is type(self) and self._k() == o._k()
    def __lt__(self, o): return self._k() < o._k()
    def __hash__(self): return hash(self._k())
    def __contains__(self, o): return o.version == self.version and hasattr(o, "_ip") and int(o) & self._mask == self._n
    def __iter__(self):
        for i in range(self._n, self._n + self.num_addresses): yield self._A(i)
    def __getitem__(self, i):
        n = self.num_addresses
        if i < 0: i += n
        if not 0 <= i < n: raise IndexError("address out of range")
        return self._A(self._n + i)
    def hosts(self):
        if self._prefixlen >= self.max_prefixlen - 1: return iter(list(self))
        a = self._n + 1; b = self._n + self.num_addresses - (1 if self.version == 4 else 0); return (self._A(i) for i in range(a, b))
    def overlaps(self, o): return self.network_address in o or self.broadcast_address in o or o.network_address in self or o.broadcast_address in self
    def subnet_of(self, o): return o._n <= self._n and self._prefixlen >= o._prefixlen and self.network_address in o
    def supernet_of(self, o): return o.subnet_of(self)
    def subnets(self, prefixlen_diff=1, new_prefix=None):
        p = new_prefix if new_prefix is not None else self._prefixlen + prefixlen_diff
        if p < self._prefixlen: raise ValueError("new prefix must be longer")
        if p > self.max_prefixlen: raise ValueError(f"prefix length diff {p - self._prefixlen} is invalid for netblock {self}")
        for n in range(self._n, self._n + self.num_addresses, 1 << self.max_prefixlen - p): yield self._cls()((n, p))
    def supernet(self, prefixlen_diff=1, new_prefix=None): p = new_prefix if new_prefix is not None else self._prefixlen - prefixlen_diff; return self._cls()((self._n, p), strict=False)
    def _cls(self): return IPv4Network
class IPv6Network(IPv4Network):
    version = 6; max_prefixlen = 128; _A = IPv6Address
    def _cls(self): return IPv6Network
class IPv4Interface(IPv4Address):
    def __init__(self, a): self.network = IPv4Network(a, strict=False); super().__init__(str(a).split("/")[0]); self.ip = IPv4Address(self._ip)
    def __str__(self): return f"{self._str()}/{self.network.prefixlen}"
def ip_address(a):
    for c in (IPv4Address, IPv6Address):
        try: return c(a)
        except (AddressValueError, NetmaskValueError): pass
    raise ValueError(f"{a!r} does not appear to be an IPv4 or IPv6 address")
def ip_network(a, strict=True):
    for c in (IPv4Network, IPv6Network):
        try: return c(a, strict)
        except (AddressValueError, NetmaskValueError): pass
    raise ValueError(f"{a!r} does not appear to be an IPv4 or IPv6 network")
def ip_interface(a): return IPv4Interface(a)
def summarize_address_range(first, last):
    a, b = int(first), int(last)
    while a <= b:
        n = 0
        while n < 32 and a % (1 << n + 1) == 0 and a + (1 << n + 1) - 1 <= b: n += 1
        yield IPv4Network((a, 32 - n)); a += 1 << n
def collapse_addresses(L):
    s = {ip_network(x) for x in L}; done = False
    while not done:
        done = True
        for n in sorted(s):
            if n.prefixlen and any(o is not n and n.subnet_of(o) for o in s): s.discard(n); done = False; break
            if n.prefixlen:
                p = n.supernet()
                if all(q in s for q in p.subnets()): s -= set(p.subnets()); s.add(p); done = False; break
    return iter(sorted(s))
`;
P.configparser = String.raw`
import re as _re
from collections import ChainMap as _CM
DEFAULTSECT = "DEFAULT"
class Error(Exception):
    def __init__(self, msg=""): self.message = msg; Exception.__init__(self, msg)
class NoSectionError(Error):
    def __init__(self, s): Error.__init__(self, f"No section: {s!r}"); self.section = s
class NoOptionError(Error):
    def __init__(self, o, s): Error.__init__(self, f"No option {o!r} in section: {s!r}")
class DuplicateSectionError(Error): pass
class MissingSectionHeaderError(Error): pass
class ParsingError(Error): pass
_B = {"1": True, "yes": True, "true": True, "on": True, "0": False, "no": False, "false": False, "off": False}; _X = object()
class SectionProxy:
    def __init__(self, p, n): self._p = p; self.name = n
    def __getitem__(self, k):
        if not self._p.has_option(self.name, k): raise KeyError(k)
        return self._p.get(self.name, k)
    def __setitem__(self, k, v): self._p.set(self.name, k, v)
    def __contains__(self, k): return self._p.has_option(self.name, k)
    def __iter__(self): return iter(self._p.options(self.name))
    def __len__(self): return len(self._p.options(self.name))
    def keys(self): return self._p.options(self.name)
    def items(self): return [(k, self[k]) for k in self]
    def get(self, k, fallback=None): return self._p.get(self.name, k, fallback=fallback)
    def getint(self, k, fallback=None): return self._p.getint(self.name, k, fallback=fallback)
    def getfloat(self, k, fallback=None): return self._p.getfloat(self.name, k, fallback=fallback)
    def getboolean(self, k, fallback=None): return self._p.getboolean(self.name, k, fallback=fallback)
    def __repr__(self): return f"<Section: {self.name}>"
class ConfigParser:
    def __init__(self, defaults=None, allow_no_value=False, *, delimiters=("=", ":"), comment_prefixes=("#", ";"), inline_comment_prefixes=None, interpolation=True, strict=True, **k): self._d = dict(defaults or {}); self._s = {}; self._i = interpolation; self._nv = allow_no_value; self._ic = inline_comment_prefixes or ()
    def optionxform(self, o): return o.lower()
    def read(self, names, encoding=None):
        ok = []
        for n in ([names] if isinstance(names, str) or hasattr(names, "__fspath__") else names):
            try:
                with open(n, encoding=encoding) as f: self.read_string(f.read(), str(n))
            except OSError: continue
            ok.append(n)
        return ok
    def read_file(self, f, source=None): self.read_string(f.read(), source or getattr(f, "name", "<???>"))
    def read_dict(self, d):
        for s, kv in d.items(): self[s] = kv
    def read_string(self, text, source="<string>"):
        cur = None; key = None
        for n, l in enumerate(text.splitlines(), 1):
            if l.strip()[:1] in ("#", ";"): continue
            for c in self._ic: l = _re.split(r"\s" + _re.escape(c), l)[0]
            if not l.strip(): continue
            if l[0].isspace() and cur is not None and key: cur[key] += "\n" + l.strip(); continue
            m = _re.match(r"\[(.+)\]", l.strip())
            if m:
                if m[1] == DEFAULTSECT: cur = self._d
                else:
                    if m[1] in self._s: raise DuplicateSectionError(f"While reading from {source!r} [line {n:2d}]: section {m[1]!r} already exists")
                    cur = self._s.setdefault(m[1], {})
                key = None; continue
            if cur is None: raise MissingSectionHeaderError(f"File contains no section headers.\nfile: {source!r}, line: {n}\n{l + chr(10)!r}")
            m = _re.match(r"(.*?)\s*[=:]\s*(.*)$", l.strip())
            if not m:
                if self._nv: key = self.optionxform(l.strip()); cur[key] = None; continue
                raise ParsingError(f"Source contains parsing errors: {source!r}\n\t[line {n:2d}]: {l + chr(10)!r}")
            key = self.optionxform(m[1]); cur[key] = m[2]
    def sections(self): return list(self._s)
    def has_section(self, s): return s in self._s
    def add_section(self, s):
        if s in self._s: raise DuplicateSectionError(f"Section {s!r} already exists")
        self._s[s] = {}
    def options(self, s):
        if s != DEFAULTSECT and s not in self._s: raise NoSectionError(s)
        return list({**self._s.get(s, {}), **self._d})
    def has_option(self, s, o): return self.optionxform(o) in {**self._d, **self._s.get(s, {})}
    def get(self, s, o, *, raw=False, vars=None, fallback=_X):
        if s != DEFAULTSECT and s not in self._s:
            if fallback is not _X: return fallback
            raise NoSectionError(s)
        d = {**self._d, **self._s.get(s, {}), **(vars or {})}; o = self.optionxform(o)
        if o not in d:
            if fallback is not _X: return fallback
            raise NoOptionError(o, s)
        v = d[o]
        if self._i and not raw and v and "%" in v: v = _re.sub(r"%\((\w+)\)s", lambda m: self.get(s, m[1]), v).replace("%%", "%")
        return v
    def _conv(self, f, s, o, fallback): v = self.get(s, o, fallback=fallback); return v if v is fallback else f(v)
    def getint(self, s, o, *, fallback=_X, **k): return self._conv(int, s, o, fallback)
    def getfloat(self, s, o, *, fallback=_X, **k): return self._conv(float, s, o, fallback)
    def _bool(self, v):
        if v.lower() not in _B: raise ValueError(f"Not a boolean: {v}")
        return _B[v.lower()]
    def getboolean(self, s, o, *, fallback=_X, **k): return self._conv(self._bool, s, o, fallback)
    def set(self, s, o, v=None):
        if not isinstance(v, str) and not (v is None and self._nv): raise TypeError("option values must be strings")
        if s != DEFAULTSECT and s not in self._s: raise NoSectionError(s)
        (self._d if s == DEFAULTSECT else self._s[s])[self.optionxform(o)] = v
    def remove_section(self, s): return self._s.pop(s, None) is not None
    def remove_option(self, s, o): return self._s[s].pop(self.optionxform(o), None) is not None
    def items(self, s=None): return [(n, self[n]) for n in self] if s is None else [(k, self.get(s, k)) for k in self.options(s)]
    def write(self, f, space_around_delimiters=True):
        d = " = " if space_around_delimiters else "="
        for n, kv in ([(DEFAULTSECT, self._d)] if self._d else []) + list(self._s.items()): f.write(f"[{n}]\n" + "".join(f"{k}{d}{v}\n" if v is not None else f"{k}\n" for k, v in kv.items()) + "\n")
    def __getitem__(self, s):
        if s != DEFAULTSECT and s not in self._s: raise KeyError(s)
        return SectionProxy(self, s)
    def __setitem__(self, s, d): self._s[s] = {self.optionxform(str(k)): str(v) for k, v in d.items()}
    def __contains__(self, s): return s == DEFAULTSECT or s in self._s
    def __iter__(self): return iter([DEFAULTSECT] + list(self._s))
    def __len__(self): return len(self._s) + 1
    def defaults(self): return self._d
class RawConfigParser(ConfigParser):
    def __init__(self, *a, **k): super().__init__(*a, **{**k, "interpolation": None})
`;
P['urllib'] = '__path__ = []\n';
P['urllib.parse'] = String.raw`
import re as _re
from collections import namedtuple as _nt
_SAFE = frozenset(b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_.-~")
def quote(string, safe="/", encoding=None, errors=None): b = string if isinstance(string, bytes) else string.encode(encoding or "utf-8"); s = _SAFE | set(safe.encode()); return "".join(chr(c) if c in s else f"%{c:02X}" for c in b)
def quote_plus(string, safe="", encoding=None, errors=None): return quote(string, safe + " ").replace(" ", "+")
def unquote_to_bytes(s): s = s.encode() if isinstance(s, str) else s; return _re.sub(rb"%([0-9a-fA-F]{2})", lambda m: bytes([int(m[1], 16)]), s)
def unquote(s, encoding="utf-8", errors="replace"): return unquote_to_bytes(s).decode(encoding, errors) if "%" in s else s
def unquote_plus(s, encoding="utf-8", errors="replace"): return unquote(s.replace("+", " "), encoding, errors)
def urlencode(query, doseq=False, safe="", encoding=None, errors=None, quote_via=quote_plus):
    q = query.items() if hasattr(query, "items") else query; out = []
    for k, v in q:
        for x in (v if doseq and isinstance(v, (list, tuple)) else [v]): out.append(quote_via(k if isinstance(k, bytes) else str(k), safe) + "=" + quote_via(x if isinstance(x, bytes) else str(x), safe))
    return "&".join(out)
def parse_qsl(qs, keep_blank_values=False, strict_parsing=False, encoding="utf-8", errors="replace", max_num_fields=None, separator="&"):
    r = []
    for p in qs.split(separator):
        if not p: continue
        k, e, v = p.partition("=")
        if not e and strict_parsing: raise ValueError(f"bad query field: {p!r}")
        if v or keep_blank_values: r.append((unquote_plus(k), unquote_plus(v)))
    return r
def parse_qs(qs, *a, **k):
    d = {}
    for x, y in parse_qsl(qs, *a, **k): d.setdefault(x, []).append(y)
    return d
class _Net:
    __slots__ = ()
    def _hp(self):
        h = self.netloc.rpartition("@")[2]
        if h.startswith("["): a, _, b = h[1:].partition("]"); return a, b.lstrip(":") or None
        a, c, b = h.partition(":"); return a, b or None
    @property
    def hostname(self): return self._hp()[0].lower() or None
    @property
    def port(self):
        p = self._hp()[1]
        if p is None: return None
        if not (p.isascii() and p.isdigit()): raise ValueError(f"Port could not be cast to integer value as {p!r}")
        if int(p) > 65535: raise ValueError("Port out of range 0-65535")
        return int(p)
    @property
    def username(self): u, a, _ = self.netloc.rpartition("@"); return u.partition(":")[0] if a else None
    @property
    def password(self): u, a, _ = self.netloc.rpartition("@"); return u.partition(":")[2] or None if a else None
    def geturl(self): return urlunparse(self) if len(self) == 6 else urlunsplit(self)
class SplitResult(_Net, _nt("SplitResult", "scheme netloc path query fragment", module="urllib.parse")): pass
class ParseResult(_Net, _nt("ParseResult", "scheme netloc path params query fragment", module="urllib.parse")): pass
def urlsplit(url, scheme="", allow_fragments=True):
    url = url.lstrip(" ").replace("\n", "").replace("\r", "").replace("\t", ""); net = q = f = ""; m = _re.match(r"([a-zA-Z][a-zA-Z0-9+.-]*):(.*)$", url)
    if m: scheme, url = m[1].lower(), m[2]
    if url[:2] == "//": n = _re.search(r"[/?#]", url[2:]); i = n.start() + 2 if n else len(url); net, url = url[2:i], url[i:]
    if allow_fragments and "#" in url: url, _, f = url.partition("#")
    if "?" in url: url, _, q = url.partition("?")
    return SplitResult(scheme, net, url, q, f)
def urlparse(url, scheme="", allow_fragments=True):
    s, n, p, q, f = urlsplit(url, scheme, allow_fragments); i = p.rfind(";", p.rfind("/") + 1); par = ""
    if i >= 0 and s in ("", "http", "https", "ftp"): p, par = p[:i], p[i + 1:]
    return ParseResult(s, n, p, par, q, f)
def urlunsplit(t):
    s, n, p, q, f = t
    if n: p = "//" + n + ("/" if p and p[0] != "/" else "") + p
    return (s + ":" if s else "") + p + ("?" + q if q else "") + ("#" + f if f else "")
def urlunparse(t): s, n, p, par, q, f = t; return urlunsplit((s, n, p + (";" + par if par else ""), q, f))
def urldefrag(u): a, _, b = u.partition("#"); return a, b
def urljoin(base, url, allow_fragments=True):
    if not base: return url
    if not url: return base
    b, u = urlsplit(base), urlsplit(url, urlsplit(base).scheme)
    if u.scheme != b.scheme: return url
    if u.netloc: return urlunsplit(u)
    if not u.path: return urlunsplit((b.scheme, b.netloc, b.path, u.query or b.query, u.fragment))
    p = u.path if u.path.startswith("/") else b.path.rpartition("/")[0] + "/" + u.path; out = []
    for x in p.split("/")[1:] if p.startswith("/") else p.split("/"):
        if x == "..": out[-1:] = []
        elif x != ".": out.append(x)
    if p.split("/")[-1] in (".", ".."): out.append("")
    return urlunsplit((b.scheme, b.netloc, "/" + "/".join(out), u.query, u.fragment))
`;
P.pickle = String.raw`
# Not the real format on the inside: a small readable one with the same behaviour, also the dangerous one: an object can name a function that load() calls.
import json as _j, sys as _sys
class PickleError(Exception): pass
class PicklingError(PickleError): pass
class UnpicklingError(PickleError): pass
HIGHEST_PROTOCOL = 5; DEFAULT_PROTOCOL = 4
def _name(f): return [f.__module__, getattr(f, "__qualname__", f.__name__)]
def _e(o):
    t = type(o)
    if o is None or t in (bool, int, float, str): return o
    if t is bytes: return {"b": o.hex()}
    if t in (list, tuple, set, frozenset): return {t.__name__[0]: [_e(x) for x in o]}
    if t is dict: return {"d": [[_e(k), _e(v)] for k, v in o.items()]}
    if isinstance(o, type) or callable(o) and hasattr(o, "__name__"):
        if o.__name__ == "<lambda>": raise PicklingError(f"Can't pickle {o!r}: attribute lookup <lambda> on {o.__module__} failed")
        return {"g": _name(o)}
    r = getattr(o, "__reduce__", None)
    if r is not None: f, a = r()[:2]; return {"r": [_name(f), _e(a)]}
    if t.__name__ in ("TextIOWrapper", "BufferedReader", "BufferedWriter", "generator", "module", "lock"): raise TypeError(f"cannot pickle {t.__name__!r} {'object' if t.__name__ != 'TextIOWrapper' else 'instances'}")
    s = o.__getstate__() if "__getstate__" in dir(t) else getattr(o, "__dict__", {}); return {"o": [_name(t), _e(s), _e(o.args) if isinstance(o, BaseException) else None]}
def dumps(obj, protocol=None, **k): return b"\x80\x04\x95" + _j.dumps(_e(obj), separators=(",", ":")).encode() + b"."
def dump(obj, file, protocol=None, **k): file.write(dumps(obj))
class Unpickler:
    def __init__(self, file, **k): self.f = file
    def find_class(self, module, name):
        __import__(module); o = _sys.modules[module]
        for n in name.split("."):
            if not hasattr(o, n): raise AttributeError(f"Can't get attribute {name!r} on {_sys.modules[module]!r}")
            o = getattr(o, n)
        return o
    def persistent_load(self, pid): raise UnpicklingError("unsupported persistent id encountered")
    def load(self):
        b = self.f.read()
        if not b: raise EOFError("Ran out of input")
        if not b.startswith(b"\x80\x04\x95"): raise UnpicklingError(f"invalid load key, {chr(b[0])!r}.")
        return self._d(_j.loads(b[3:-1].decode()))
    def _d(self, x):
        if not isinstance(x, dict): return x
        (k, v), = x.items()
        if k == "b": return bytes.fromhex(v)
        if k in "ltsf": return {"l": list, "t": tuple, "s": set, "f": frozenset}[k](self._d(i) for i in v)
        if k == "d": return {self._d(a): self._d(b) for a, b in v}
        if k == "g": return self.find_class(*v)
        if k == "r": return self.find_class(*v[0])(*self._d(v[1]))
        c = self.find_class(*v[0]); o = c.__new__(c); s = self._d(v[1])
        if v[2] is not None: o.args = self._d(v[2])
        if hasattr(o, "__setstate__"): o.__setstate__(s)
        else: o.__dict__.update(s)
        return o
def loads(data, **k):
    import io
    return Unpickler(io.BytesIO(data)).load()
def load(file, **k): return Unpickler(file).load()
class Pickler:
    def __init__(self, file, protocol=None, **k): self.f = file
    def dump(self, o): dump(o, self.f)
`;
P.calendar = String.raw`
import datetime as _d
month_name = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]; month_abbr = [m[:3] for m in month_name]; day_name = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]; day_abbr = [d[:3] for d in day_name]
def isleap(y): return y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)
def weekday(y, m, d): return _d.date(y, m, d).weekday()
def monthrange(y, m): return weekday(y, m, 1), 29 if m == 2 and isleap(y) else [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
def monthcalendar(y, m): f, n = monthrange(y, m); L = [0] * f + list(range(1, n + 1)); L += [0] * (-len(L) % 7); return [L[i:i + 7] for i in range(0, len(L), 7)]
def month(y, m, w=0, l=0): return f"{month_name[m]} {y}".center(20).rstrip() + "\nMo Tu We Th Fr Sa Su\n" + "".join(" ".join(f"{d:2d}" if d else "  " for d in wk).rstrip() + "\n" for wk in monthcalendar(y, m))
def prmonth(y, m, w=0, l=0): print(month(y, m), end="")
def timegm(t): return int(_d.datetime(*t[:6]).timestamp())
`;
P.difflib = String.raw`
from difflib_ import _lcs
from _tools import closest as _c
def ndiff(a, b): from difflib_ import lines; yield from lines(list(a), list(b)).split("\n")
def get_close_matches(word, possibilities, n=3, cutoff=0.6): r = [(SequenceMatcher(None, p, word).ratio(), p) for p in possibilities]; return [p for s, p in sorted([x for x in r if x[0] >= cutoff], reverse=True)[:n]]
class SequenceMatcher:
    def __init__(self, isjunk=None, a="", b="", autojunk=True): self.a = a; self.b = b
    def ratio(self): t = len(self.a) + len(self.b); return 2.0 * sum(1 for o in _lcs(self.a, self.b) if o[0] == " ") / t if t else 1.0
def unified_diff(a, b, fromfile="", tofile="", fromfiledate="", tofiledate="", n=3, lineterm="\n"):
    ops = _lcs(list(a), list(b)); ch = [i for i, o in enumerate(ops) if o[0] != " "]
    if not ch: return
    yield f"--- {fromfile}{lineterm}"; yield f"+++ {tofile}{lineterm}"; groups = []
    for i in ch:
        if groups and i - groups[-1][1] <= 2 * n: groups[-1][1] = i
        else: groups.append([i, i])
    for s, e in groups:
        s = max(0, s - n); e = min(len(ops), e + n + 1); G = ops[s:e]; la = sum(1 for o in G if o[0] != "+"); lb = sum(1 for o in G if o[0] != "-"); r = lambda st, l: f"{st + (1 if l else 0)}" + (f",{l}" if l != 1 else "")
        yield f"@@ -{r(G[0][1], la)} +{r(G[0][2], lb)} @@{lineterm}"
        for k, i, j in G: yield k + (b[j] if k == "+" else a[i])
`;
P.http = String.raw`
from enum import IntEnum as _I
class HTTPStatus(_I):
    CONTINUE = 100; OK = 200; CREATED = 201; ACCEPTED = 202; NO_CONTENT = 204; PARTIAL_CONTENT = 206; MOVED_PERMANENTLY = 301; FOUND = 302; SEE_OTHER = 303; NOT_MODIFIED = 304; TEMPORARY_REDIRECT = 307; PERMANENT_REDIRECT = 308; BAD_REQUEST = 400; UNAUTHORIZED = 401; PAYMENT_REQUIRED = 402; FORBIDDEN = 403; NOT_FOUND = 404; METHOD_NOT_ALLOWED = 405; REQUEST_TIMEOUT = 408; CONFLICT = 409; GONE = 410; LENGTH_REQUIRED = 411; UNPROCESSABLE_ENTITY = 422; UNAVAILABLE_FOR_LEGAL_REASONS = 451; IM_A_TEAPOT = 418; TOO_MANY_REQUESTS = 429; INTERNAL_SERVER_ERROR = 500; NOT_IMPLEMENTED = 501; BAD_GATEWAY = 502; SERVICE_UNAVAILABLE = 503; GATEWAY_TIMEOUT = 504
    @property
    def phrase(self): return {200: "OK", 418: "I'm a Teapot"}.get(self.value, self.name.replace("_", " ").title())
__path__ = []
`;
P['http.client'] = String.raw`
from _http import request as _req
import io as _io
class HTTPException(Exception): pass
class BadStatusLine(HTTPException): pass
class RemoteDisconnected(ConnectionResetError, BadStatusLine): pass
class IncompleteRead(HTTPException): pass
class HTTPMessage:
    def __init__(self, L): self._h = L
    def get(self, k, d=None): return next((v for n, v in self._h if n.lower() == k.lower()), d)
    def get_all(self, k, d=None): return [v for n, v in self._h if n.lower() == k.lower()] or d
    __getitem__ = get
    def __contains__(self, k): return self.get(k) is not None
    def items(self): return list(self._h)
    def keys(self): return [k for k, v in self._h]
    def values(self): return [v for k, v in self._h]
    def __iter__(self): return iter(self.keys())
    def __len__(self): return len(self._h)
    def get_content_type(self): return self.get("Content-Type", "text/plain").split(";")[0].strip().lower()
    def get_content_charset(self, d=None): c = self.get("Content-Type", ""); return c.partition("charset=")[2].strip('"') or d
    def __str__(self): return "".join(f"{k}: {v}\n" for k, v in self._h) + "\n"
class HTTPResponse(_io.BytesIO):
    def __init__(self, status, reason, headers, body, url=""): super().__init__(body); self.status = self.code = status; self.reason = self.msg = reason; self.headers = self.msg = HTTPMessage(headers); self.url = url; self.version = 11
    def getheader(self, k, d=None): return self.headers.get(k, d)
    def getheaders(self): return self.headers.items()
    def info(self): return self.headers
    def geturl(self): return self.url
    def getcode(self): return self.status
    def __repr__(self): return "<http.client.HTTPResponse object at 0x7f1a2c40d0f0>"
def _call(method, host, port, path, headers, body, timeout, tls):
    if isinstance(body, str): body = body.encode("iso-8859-1")
    h = {k: str(v) for k, v in headers.items()}
    if body is not None and not any(k.lower() == "content-length" for k in h): h["Content-Length"] = str(len(body))
    r = _req(method, host, port, path or "/", [(k, v) for k, v in h.items()], body, timeout, tls)
    if r[0] == "bad": raise BadStatusLine(r[1]) if r[1] else RemoteDisconnected("Remote end closed connection without response")
    if r[0] == "notls": raise OSError("[SSL: WRONG_VERSION_NUMBER] wrong version number (_ssl.c:1000)")
    if r[0] == "tls": return (400, "Bad Request", [("Server", "nginx/1.24.0 (Ubuntu)"), ("Content-Type", "text/html")], b"<h1>400 Bad Request</h1>\nThe plain HTTP request was sent to HTTPS port\n")
    return r
class HTTPConnection:
    default_port = 80; _tls = False
    def __init__(self, host, port=None, timeout=None, **k):
        if port is None and ":" in host: host, _, port = host.partition(":")
        self.host = host; self.port = int(port or self.default_port); self.timeout = timeout; self._r = None
    def connect(self): pass
    def request(self, method, url, body=None, headers={}, **k):
        try: self._r = _call(method, self.host, self.port, url, {"Host": self.host, "Accept-Encoding": "identity", **headers}, body, self.timeout, self._tls)
        except TimeoutError: raise TimeoutError("timed out") from None
    def getresponse(self):
        if self._r is None: raise HTTPException("Idle")
        r = HTTPResponse(*self._r); self._r = None; return r
    def close(self): pass
class HTTPSConnection(HTTPConnection): default_port = 443; _tls = True
`;
P['urllib.error'] = String.raw`
class URLError(OSError):
    def __init__(self, reason, filename=None): self.args = reason,; self.reason = reason
    def __str__(self): return f"<urlopen error {self.reason}>"
class HTTPError(URLError):
    def __init__(self, url, code, msg, hdrs, fp): self.code = self.status = code; self.msg = self.reason = msg; self.hdrs = self.headers = hdrs; self.fp = fp; self.filename = self.url = url; self.args = ()
    def __str__(self): return f"HTTP Error {self.code}: {self.msg}"
    def __repr__(self): return f"<HTTPError {self.code}: {self.msg!r}>"
    def read(self, n=-1): return self.fp.read(n)
    def getcode(self): return self.code
    def info(self): return self.headers
    def close(self): pass
    def __enter__(self): return self
    def __exit__(self, *a): pass
`;
P['urllib.request'] = String.raw`
from http.client import _call, HTTPResponse as _R
from urllib.error import URLError, HTTPError
from urllib.parse import urlsplit as _s, urljoin as _j, quote, unquote, urlencode
from _tools import trail as _t
class Request:
    def __init__(self, url, data=None, headers={}, origin_req_host=None, unverifiable=False, method=None):
        self.full_url = url; self.data = data; self.headers = {k.capitalize(): v for k, v in headers.items()}; self.method = method; u = _s(url); self.type = u.scheme; self.host = u.netloc; self.selector = (u.path or "/") + ("?" + u.query if u.query else "")
        if not u.scheme: raise ValueError(f"unknown url type: {url!r}")
    def add_header(self, k, v): self.headers[k.capitalize()] = v
    def get_header(self, k, d=None): return self.headers.get(k, d)
    def has_header(self, k): return k in self.headers
    def header_items(self): return list(self.headers.items())
    def get_method(self): return self.method or ("POST" if self.data is not None else "GET")
    def get_full_url(self): return self.full_url
_OPEN = [("urllib/request.py", 215, "urlopen", "return opener.open(url, data, timeout)", "opener.open(url, data, timeout)"), ("urllib/request.py", 515, "open", "response = self._open(req, data)", "self._open(req, data)")]
_FAIL = [("urllib/request.py", 215, "urlopen", "return opener.open(url, data, timeout)", "opener.open(url, data, timeout)"), ("urllib/request.py", 521, "open", "response = meth(req, response)", "meth(req, response)"), ("urllib/request.py", 630, "http_response", "response = self.parent.error("), ("urllib/request.py", 559, "error", "return self._call_chain(*args)", "self._call_chain(*args)"), ("urllib/request.py", 639, "http_error_default", "raise HTTPError(req.full_url, code, msg, hdrs, fp)")]
def urlopen(url, data=None, timeout=None, *, context=None, **k):
    r = Request(url) if isinstance(url, str) else url
    if data is not None: r.data = data
    if isinstance(r.data, str): raise TypeError("POST data should be bytes, an iterable of bytes, or a file object. It cannot be of type str.")
    m = r.get_method(); target = r.full_url; body = r.data; n = 0
    while True:
        u = _s(target)
        if u.scheme not in ("http", "https"):
            raise _t(URLError(f"unknown url type: {u.scheme}"), _OPEN)
        h = {"Accept-encoding": "identity", "Host": u.netloc, "User-agent": "Python-urllib/3.12", **r.headers}
        if body is not None: h.setdefault("Content-type", "application/x-www-form-urlencoded")
        try: s, reason, hs, b = _call(m, u.hostname or "", u.port or (443 if u.scheme == "https" else 80), (u.path or "/") + ("?" + u.query if u.query else ""), h, body, timeout, u.scheme == "https")
        except OSError as e:
            if isinstance(e, TimeoutError) and "read" in str(e): raise TimeoutError("timed out") from None
            raise _t(URLError(_t(e, [("urllib/request.py", 1344, "do_open", "h.request(req.get_method(), req.selector, req.data, headers,"), ("http/client.py", 1331, "request", "self._send_request(method, url, body, headers, encode_chunked)"), ("socket.py", 837, "create_connection", "sock.connect(sa)")])), _OPEN + [("urllib/request.py", 1347, "do_open", "raise URLError(err)")])
        resp = _R(s, reason, hs, b, target); loc = resp.headers.get("Location")
        if s in (301, 302, 303, 307, 308) and loc and m in ("GET", "HEAD", "POST"):
            n += 1
            if n > 10: raise HTTPError(target, s, "The HTTP server returned a redirect error that would lead to an infinite loop.\nThe last 30x error message was:\n" + reason, resp.headers, resp)
            target = _j(target, loc)
            if s < 307: body = None; m = "GET" if m == "POST" else m
            continue
        if not 200 <= s < 300: raise _t(HTTPError(target, s, reason, resp.headers, resp), _FAIL)
        return resp
def urlretrieve(url, filename=None, *a):
    r = urlopen(url)
    with open(filename, "wb") as f: f.write(r.read())
    return filename, r.headers
def build_opener(*h):
    class O:
        addheaders = []
        def open(self, u, data=None, timeout=None): return urlopen(u, data, timeout)
    return O()
`;
P['html.parser'] = String.raw`
import re as _re
from html import unescape as _un
_tag = _re.compile(r"<(/?)([a-zA-Z][^\s/>]*)((?:[^>\"']|\"[^\"]*\"|'[^']*')*)>")
_attr = _re.compile(r"([^\s=/\"'>]+)(?:\s*=\s*(\"[^\"]*\"|'[^']*'|[^\s\"'>]+))?")
class HTMLParser:
    """Find tags and other markup and call handler functions."""
    CDATA_CONTENT_ELEMENTS = ("script", "style")
    def __init__(self, *, convert_charrefs=True): self.convert_charrefs = convert_charrefs; self.reset()
    def reset(self): self.rawdata = ""; self._line = 1; self._off = 0; self._raw = None; self._last = ""
    def getpos(self): return self._line, self._off
    def get_starttag_text(self): return self._last
    def close(self): self._go(True)
    def feed(self, data): self.rawdata += data; self._go(False)
    def _text(self, s):
        if s: self.handle_data(s if self._raw or not self.convert_charrefs else _un(s))
    def _move(self, s):
        n = s.count("\n")
        if n: self._line += n; self._off = len(s) - s.rfind("\n") - 1
        else: self._off += len(s)
    def _go(self, end):
        d = self.rawdata; i = 0
        while i < len(d):
            j = d.find("</" + self._raw, i) if self._raw else d.find("<", i)
            if j < 0:
                if end or not self._raw: self._text(d[i:]); self._move(d[i:]); i = len(d)
                break
            self._text(d[i:j]); self._move(d[i:j]); i = j
            if d.startswith("<!--", i):
                k = d.find("-->", i + 4)
                if k < 0: break
                self.handle_comment(d[i + 4:k]); k += 3
            elif d.startswith("<!", i) or d.startswith("<?", i):
                k = d.find(">", i)
                if k < 0: break
                (self.handle_decl if d[i + 1] == "!" else self.handle_pi)(d[i + 2:k]); k += 1
            else:
                m = _tag.match(d, i)
                if not m:
                    if d.find(">", i) < 0 and not end and _re.match(r"</?[a-zA-Z]", d[i:]): break
                    self._text("<"); k = i + 1
                else:
                    k = m.end(); name = m[2].lower()
                    if m[1]: self._raw = None; self.handle_endtag(name)
                    else:
                        self._last = m[0]; rest = m[3]; at = [(a.lower(), None if v is None or v == "" and "=" not in rest else _un(v[1:-1] if v[:1] in "\"'" and v else v)) for a, v in ((x[1], x[2]) for x in _attr.finditer(rest))]
                        if rest.rstrip().endswith("/"): self.handle_startendtag(name, at)
                        else:
                            self.handle_starttag(name, at)
                            if name in self.CDATA_CONTENT_ELEMENTS: self._raw = name
            self._move(d[i:k]); i = k
        self.rawdata = d[i:]
    def handle_startendtag(self, tag, attrs): self.handle_starttag(tag, attrs); self.handle_endtag(tag)
    def handle_starttag(self, tag, attrs): pass
    def handle_endtag(self, tag): pass
    def handle_data(self, data): pass
    def handle_comment(self, data): pass
    def handle_decl(self, decl): pass
    def handle_pi(self, data): pass
`;
P.requests = String.raw`
import json as _json, time as _time, datetime as _dt
from http.client import _call, HTTPException as _HE
from urllib.parse import urlsplit as _s, urlencode as _q, urljoin as _j, urlunsplit as _u
from base64 import b64encode as _b
__version__ = "2.31.0"
class RequestException(IOError):
    def __init__(self, *a, response=None, request=None): super().__init__(*a); self.response = response; self.request = request
class HTTPError(RequestException): pass
class ConnectionError(RequestException): pass
class Timeout(RequestException): pass
class ConnectTimeout(ConnectionError, Timeout): pass
class ReadTimeout(Timeout): pass
class TooManyRedirects(RequestException): pass
class MissingSchema(RequestException, ValueError): pass
class InvalidSchema(RequestException, ValueError): pass
class InvalidURL(RequestException, ValueError): pass
class SSLError(ConnectionError): pass
class JSONDecodeError(RequestException, _json.JSONDecodeError):
    def __init__(self, msg, doc, pos): self._j = msg, doc, pos; l = doc.count("\n", 0, pos) + 1; c = pos - doc.rfind("\n", 0, pos); RequestException.__init__(self, f"{msg}: line {l} column {c} (char {pos})")
    msg = property(lambda s: s._j[0]); doc = property(lambda s: s._j[1]); pos = property(lambda s: s._j[2]); lineno = property(lambda s: s._j[1].count("\n", 0, s._j[2]) + 1); colno = property(lambda s: s._j[2] - s._j[1].rfind("\n", 0, s._j[2]))
for _c in (RequestException, HTTPError, ConnectionError, Timeout, ConnectTimeout, ReadTimeout, TooManyRedirects, MissingSchema, InvalidSchema, InvalidURL, SSLError, JSONDecodeError): _c.__module__ = "requests.exceptions"
class CaseInsensitiveDict:
    def __init__(self, items=()): self._d = {k.lower(): (k, v) for k, v in items}
    def __getitem__(self, k): return self._d[k.lower()][1]
    def __setitem__(self, k, v): self._d[k.lower()] = (k, v)
    def get(self, k, d=None): return self._d.get(k.lower(), (k, d))[1]
    def __contains__(self, k): return k.lower() in self._d
    def items(self): return list(self._d.values())
    def keys(self): return [k for k, v in self._d.values()]
    def values(self): return [v for k, v in self._d.values()]
    def update(self, o):
        for k, v in o.items(): self[k] = v
    def __iter__(self): return iter(self.keys())
    def __len__(self): return len(self._d)
    def __repr__(self): return repr(dict(self._d.values()))
class PreparedRequest:
    def __init__(self, method, url, headers, body): self.method = method; self.url = url; self.headers = headers; self.body = body
    def __repr__(self): return f"<PreparedRequest [{self.method}]>"
class Response:
    def __init__(self, status, reason, headers, body, url): self.status_code = status; self.reason = reason; self.headers = CaseInsensitiveDict(headers); self.content = body; self.url = url; self.history = []; self.encoding = "utf-8" if "utf-8" in self.headers.get("Content-Type", "") else "ISO-8859-1" if "text" in self.headers.get("Content-Type", "") else None; self.elapsed = _dt.timedelta(0); self.request = None; self.cookies = {}
    @property
    def text(self): return self.content.decode(self.encoding or "utf-8", "replace")
    @property
    def ok(self): return self.status_code < 400
    @property
    def is_redirect(self): return "location" in self.headers and self.status_code in (301, 302, 303, 307, 308)
    def json(self, **k):
        try: return _json.loads(self.text, **k)
        except _json.JSONDecodeError as e: raise JSONDecodeError(e.msg, e.doc, e.pos)
    def iter_lines(self): return iter(self.content.splitlines())
    def iter_content(self, n=1): return iter([self.content[i:i + n] for i in range(0, len(self.content), n)])
    def raise_for_status(self):
        if 400 <= self.status_code < 600: raise HTTPError(f"{self.status_code} {'Client' if self.status_code < 500 else 'Server'} Error: {self.reason} for url: {self.url}", response=self)
    def close(self): pass
    def __bool__(self): return self.ok
    def __enter__(self): return self
    def __exit__(self, *a): pass
    def __repr__(self): return f"<Response [{self.status_code}]>"
class Session:
    def __init__(self): self.headers = CaseInsensitiveDict([("User-Agent", "python-requests/" + __version__), ("Accept-Encoding", "gzip, deflate"), ("Accept", "*/*"), ("Connection", "keep-alive")]); self.auth = None; self.cookies = {}; self.params = {}; self.verify = True
    def __enter__(self): return self
    def __exit__(self, *a): pass
    def close(self): pass
    def request(self, method, url, params=None, data=None, headers=None, cookies=None, files=None, auth=None, timeout=None, allow_redirects=True, proxies=None, hooks=None, stream=None, verify=None, cert=None, json=None):
        u = _s(url)
        if not u.scheme: raise MissingSchema(f"Invalid URL {url!r}: No scheme supplied. Perhaps you meant https://{url}?")
        if u.scheme not in ("http", "https"): raise InvalidSchema(f"No connection adapters were found for {url!r}")
        if not u.hostname: raise InvalidURL(f"Invalid URL {url!r}: No host supplied")
        q = "&".join(x for x in (u.query, _q(params, doseq=True) if isinstance(params, (dict, list)) else params or "") if x); target = _u((u.scheme, u.netloc, u.path or "/", q, u.fragment)); h = dict(self.headers.items()); h.update(headers or {}); body = None
        if json is not None: body = _json.dumps(json).encode(); h.setdefault("Content-Type", "application/json")
        elif data is not None: body = data.encode() if isinstance(data, str) else data if isinstance(data, bytes) else _q(data, doseq=True).encode(); (isinstance(data, (str, bytes)) or h.setdefault("Content-Type", "application/x-www-form-urlencoded"))
        a = auth or self.auth
        if a: h["Authorization"] = "Basic " + _b(f"{a[0]}:{a[1]}".encode()).decode()
        ck = {**self.cookies, **(cookies or {})}
        if ck: h["Cookie"] = "; ".join(f"{k}={v}" for k, v in ck.items())
        hist = []; t = timeout[0] if isinstance(timeout, tuple) else timeout; t0 = _time.perf_counter()
        while True:
            u = _s(target); port = u.port or (443 if u.scheme == "https" else 80); path = (u.path or "/") + ("?" + u.query if u.query else ""); pool = f"HTTP{'S' if u.scheme == 'https' else ''}ConnectionPool(host={u.hostname!r}, port={port})"; obj = f"<urllib3.connection.HTTP{'S' if u.scheme == 'https' else ''}Connection object at 0x7f1a2c40d0f0>"
            try: s, reason, hs, b = _call(method, u.hostname, port, path, {"Host": u.netloc, **h}, body, t, u.scheme == "https")
            except TimeoutError as e: raise ConnectTimeout(f"{pool}: Max retries exceeded with url: {path} (Caused by ConnectTimeoutError({obj}, 'Connection to {u.hostname} timed out. (connect timeout={t})'))") if "read" not in str(e) else ReadTimeout(f"{pool}: Read timed out. (read timeout={t})")
            except _HE as e: raise ConnectionError(("Connection aborted.", e))
            except OSError as e:
                w = f"NameResolutionError(\"{obj}: Failed to resolve {u.hostname!r} ({e})\")" if type(e).__name__ == "gaierror" else f"NewConnectionError('{obj}: Failed to establish a new connection: {e}')"
                raise ConnectionError(f"{pool}: Max retries exceeded with url: {path} (Caused by {w})")
            r = Response(s, reason, hs, b, target); r.request = PreparedRequest(method, target, CaseInsensitiveDict(list(h.items())), body); r.elapsed = _dt.timedelta(seconds=_time.perf_counter() - t0); c = r.headers.get("Set-Cookie")
            if c: k, _, v = c.split(";")[0].partition("="); self.cookies[k] = v; r.cookies = {k: v}
            if r.is_redirect and allow_redirects:
                if len(hist) >= 30: raise TooManyRedirects("Exceeded 30 redirects.")
                hist.append(r); target = _j(target, r.headers["Location"])
                if s < 307 and method != "HEAD": method = "GET"; body = None
                continue
            r.history = hist; return r
    def get(self, url, **k): return self.request("GET", url, **k)
    def post(self, url, data=None, json=None, **k): return self.request("POST", url, data=data, json=json, **k)
    def put(self, url, data=None, **k): return self.request("PUT", url, data=data, **k)
    def patch(self, url, data=None, **k): return self.request("PATCH", url, data=data, **k)
    def delete(self, url, **k): return self.request("DELETE", url, **k)
    def options(self, url, **k): return self.request("OPTIONS", url, **k)
    def head(self, url, **k): k.setdefault("allow_redirects", False); return self.request("HEAD", url, **k)
def request(method, url, **k): return Session().request(method, url, **k)
def get(url, params=None, **k): return request("GET", url, params=params, **k)
def post(url, data=None, json=None, **k): return request("POST", url, data=data, json=json, **k)
def put(url, data=None, **k): return request("PUT", url, data=data, **k)
def patch(url, data=None, **k): return request("PATCH", url, data=data, **k)
def delete(url, **k): return request("DELETE", url, **k)
def head(url, **k): k.setdefault("allow_redirects", False); return request("HEAD", url, **k)
def options(url, **k): return request("OPTIONS", url, **k)
class codes: ok = 200; created = 201; not_found = 404; forbidden = 403; unauthorized = 401
import sys as _sys
exceptions = type(_sys)("requests.exceptions")
for _c in (RequestException, HTTPError, ConnectionError, Timeout, ConnectTimeout, ReadTimeout, TooManyRedirects, MissingSchema, InvalidSchema, InvalidURL, SSLError, JSONDecodeError): setattr(exceptions, _c.__name__, _c)
_sys.modules["requests.exceptions"] = exceptions; __path__ = []
`;
export default P;
