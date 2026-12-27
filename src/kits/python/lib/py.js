// Modules of the standard library that are written in Python, for this simulator. They are run by the interpreter itself, and do not show up in error messages.
const P = {};
P.collections = String.raw`
from keyword import iskeyword
def namedtuple(typename, field_names, *, rename=False, defaults=None, module=None):
    if isinstance(field_names, str): field_names = field_names.replace(",", " ").split()
    names = tuple(map(str, field_names)); seen = set()
    if rename: names = tuple(n if n.isidentifier() and not iskeyword(n) and not n.startswith("_") and n not in names[:i] else f"_{i}" for i, n in enumerate(names))
    for n in (typename,) + names:
        if not n.isidentifier(): raise ValueError(f"Type names and field names must be valid identifiers: {n!r}")
        if iskeyword(n): raise ValueError(f"Type names and field names cannot be a keyword: {n!r}")
    for n in names:
        if n.startswith("_") and not rename: raise ValueError(f"Field names cannot start with an underscore: {n!r}")
        if n in seen: raise ValueError(f"Encountered duplicate field name: {n!r}")
        seen.add(n)
    dflt = {}; count = len(names)
    if defaults is not None:
        defaults = tuple(defaults)
        if len(defaults) > count: raise TypeError("Got more default values than field names")
        dflt = dict(zip(names[count - len(defaults):], defaults))
    fn = f"{typename}.__new__()"
    def __new__(cls, *args, **kw):
        if len(args) > count: raise TypeError(f"{fn} takes {count + 1} positional arguments but {len(args) + 1} were given" if not dflt else f"{fn} takes from {count + 1 - len(dflt)} to {count + 1} positional arguments but {len(args) + 1} were given")
        vals = list(args); miss = []
        for k in kw:
            if k not in names: raise TypeError(f"{fn} got an unexpected keyword argument {k!r}")
            if names.index(k) < len(args): raise TypeError(f"{fn} got multiple values for argument {k!r}")
        for n in names[len(args):]:
            if n in kw: vals.append(kw[n])
            elif n in dflt: vals.append(dflt[n])
            else: miss.append(repr(n))
        if miss: raise TypeError(f"{fn} missing {len(miss)} required positional argument{'s' if len(miss) > 1 else ''}: {_list(miss)}")
        return tuple.__new__(cls, vals)
    def _make(cls, iterable):
        vals = tuple(iterable)
        if len(vals) != count: raise TypeError(f"Expected {count} arguments, got {len(vals)}")
        return tuple.__new__(cls, vals)
    def _replace(self, /, **kw):
        r = self._make(kw.pop(n, v) for n, v in zip(names, self))
        if kw: raise ValueError(f"Got unexpected field names: {list(kw)!r}")
        return r
    def _asdict(self): return dict(zip(names, self))
    def __repr__(self): return self.__class__.__name__ + "(" + ", ".join(f"{n}={v!r}" for n, v in zip(names, self)) + ")"
    ns = {"__doc__": f"{typename}({', '.join(names)})", "__slots__": (), "_fields": names, "_field_defaults": dflt, "__new__": __new__, "_make": classmethod(_make), "_replace": _replace, "_asdict": _asdict, "__repr__": __repr__, "__match_args__": names}
    def getter(i): return lambda self: self[i]
    for i, n in enumerate(names): ns[n] = property(getter(i), None, None, f"Alias for field number {i}")
    if module is None:
        from _tools import callers
        module = callers().get("__name__", "__main__")
    ns["__module__"] = module
    return type(typename, (tuple,), ns)
def _list(q): return q[0] if len(q) == 1 else " and ".join(q) if len(q) == 2 else ", ".join(q[:-1]) + ", and " + q[-1]
class Counter(dict):
    "Dict subclass for counting hashable items. The items are the keys, the counts are the values."
    def __init__(self, iterable=None, /, **kwds): super().__init__(); self.update(iterable, **kwds)
    def __missing__(self, key): return 0
    def total(self): return sum(self.values())
    def most_common(self, n=None):
        items = sorted(self.items(), key=_second, reverse=True)
        return items if n is None else items[:max(0, n)]
    def elements(self):
        for k, c in self.items():
            for _ in range(c): yield k
    @classmethod
    def fromkeys(cls, iterable, v=None): raise NotImplementedError("Counter.fromkeys() is undefined.  Use Counter(iterable) instead.")
    def update(self, iterable=None, /, **kwds):
        if iterable is not None:
            get = self.get
            if isinstance(iterable, dict):
                for k, c in iterable.items(): self[k] = get(k, 0) + c
            else:
                for k in iterable: self[k] = get(k, 0) + 1
        if kwds: self.update(kwds)
    def subtract(self, iterable=None, /, **kwds):
        if iterable is not None:
            for k, c in (iterable.items() if isinstance(iterable, dict) else ((k, 1) for k in iterable)): self[k] = self.get(k, 0) - c
        if kwds: self.subtract(kwds)
    def copy(self): return self.__class__(self)
    def __delitem__(self, k):
        if k in self: super().__delitem__(k)
    def __repr__(self):
        if not self: return f"{self.__class__.__name__}()"
        try: d = dict(self.most_common())
        except TypeError: d = dict(self)
        return f"{self.__class__.__name__}({d!r})"
    def _merge(self, other, f):
        if not isinstance(other, Counter): return NotImplemented
        r = Counter()
        for k in list(self) + [k for k in other if k not in self]:
            n = f(self[k], other[k])
            if n > 0: r[k] = n
        return r
    def __add__(self, o): return self._merge(o, lambda a, b: a + b)
    def __sub__(self, o): return self._merge(o, lambda a, b: a - b)
    def __or__(self, o): return self._merge(o, max)
    def __and__(self, o): return self._merge(o, min)
    def __iadd__(self, o): self.update(o); return self
    def __pos__(self): return Counter({k: v for k, v in self.items() if v > 0})
def _second(kv): return kv[1]
class defaultdict(dict):
    def __init__(self, default_factory=None, /, *a, **k):
        if default_factory is not None and not callable(default_factory): raise TypeError("first argument must be callable or None")
        super().__init__(*a, **k); self.default_factory = default_factory
    def __missing__(self, key):
        if self.default_factory is None: raise KeyError(key)
        v = self[key] = self.default_factory(); return v
    def __repr__(self): return f"defaultdict({self.default_factory!r}, {dict(self)!r})"
    def copy(self): return defaultdict(self.default_factory, self)
class OrderedDict(dict):
    def move_to_end(self, key, last=True):
        v = self.pop(key)
        if last: self[key] = v
        else: rest = list(self.items()); self.clear(); self[key] = v; self.update(rest)
    def popitem(self, last=True):
        if not self: raise KeyError("dictionary is empty")
        k = list(self)[-1 if last else 0]; return k, self.pop(k)
    def __repr__(self): return f"OrderedDict({dict(self)!r})" if self else "OrderedDict()"
    def copy(self): return OrderedDict(self)
class deque:
    def __init__(self, iterable=(), maxlen=None):
        if maxlen is not None and maxlen < 0: raise ValueError("maxlen must be non-negative")
        self._d = []; self._h = 0; self.maxlen = maxlen
        for x in iterable: self.append(x)
    def _l(self): return self._d[self._h:]
    def append(self, x):
        self._d.append(x)
        if self.maxlen is not None and len(self) > self.maxlen: self.popleft()
    def appendleft(self, x):
        if self._h: self._h -= 1; self._d[self._h] = x
        else: self._d.insert(0, x)
        if self.maxlen is not None and len(self) > self.maxlen: self._d.pop()
    def pop(self):
        if not len(self): raise IndexError("pop from an empty deque")
        return self._d.pop()
    def popleft(self):
        if not len(self): raise IndexError("pop from an empty deque")
        x = self._d[self._h]; self._d[self._h] = None; self._h += 1
        if self._h > 64 and self._h * 2 > len(self._d): del self._d[:self._h]; self._h = 0
        return x
    def extend(self, it):
        for x in list(it): self.append(x)
    def extendleft(self, it):
        for x in list(it): self.appendleft(x)
    def _set(self, l): self._d = l; self._h = 0
    def rotate(self, n=1):
        l = self._l()
        if l: n %= len(l); self._set(l[-n:] + l[:-n] if n else l)
    def clear(self): self._set([])
    def copy(self): return deque(self._l(), self.maxlen)
    __copy__ = copy
    def count(self, x): return self._l().count(x)
    def index(self, x, *a):
        try: return self._l().index(x, *a)
        except ValueError: raise ValueError(f"{x!r} is not in deque") from None
    def insert(self, i, x):
        if self.maxlen is not None and len(self) >= self.maxlen: raise IndexError("deque already at its maximum size")
        l = self._l(); l.insert(i, x); self._set(l)
    def remove(self, x):
        l = self._l()
        if x not in l: raise ValueError("deque.remove(x): x not in deque")
        l.remove(x); self._set(l)
    def reverse(self): self._set(self._l()[::-1])
    def __len__(self): return len(self._d) - self._h
    def __iter__(self): return iter(self._l())
    def __reversed__(self): return iter(self._l()[::-1])
    def __contains__(self, x): return x in self._l()
    def _i(self, i):
        n = len(self)
        if not isinstance(i, int): raise TypeError(f"sequence index must be integer, not '{type(i).__name__}'")
        if i < 0: i += n
        if not 0 <= i < n: raise IndexError("deque index out of range")
        return i + self._h
    def __getitem__(self, i): return self._d[self._i(i)]
    def __setitem__(self, i, v): self._d[self._i(i)] = v
    def __delitem__(self, i): del self._d[self._i(i)]
    def __eq__(self, o): return isinstance(o, deque) and self._l() == o._l()
    def __add__(self, o): return deque(self._l() + list(o), self.maxlen)
    def __repr__(self): return f"deque({self._l()!r}" + (f", maxlen={self.maxlen})" if self.maxlen is not None else ")")
    __hash__ = None
class ChainMap:
    def __init__(self, *maps): self.maps = list(maps) or [{}]
    def __getitem__(self, k):
        for m in self.maps:
            if k in m: return m[k]
        raise KeyError(k)
    def get(self, k, d=None): return self[k] if k in self else d
    def __contains__(self, k): return any(k in m for m in self.maps)
    def __setitem__(self, k, v): self.maps[0][k] = v
    def __delitem__(self, k): del self.maps[0][k]
    def _all(self):
        d = {}
        for m in reversed(self.maps): d.update(m)
        return d
    def __iter__(self): return iter(self._all())
    def __len__(self): return len(self._all())
    def keys(self): return self._all().keys()
    def values(self): return self._all().values()
    def items(self): return self._all().items()
    def new_child(self, m=None): return ChainMap({} if m is None else m, *self.maps)
    def __repr__(self): return f"ChainMap({', '.join(map(repr, self.maps))})"
class UserDict(dict): pass
class UserList(list): pass
class UserString(str): pass
__path__ = []
`;
P['collections.abc'] = String.raw`
class _M(type):
    def __instancecheck__(cls, o):
        if type.__instancecheck__(cls, o): return True
        return all(getattr(type(o), x, None) is not None for x in cls._need) and not isinstance(o, cls._no)
def _abc(name, need, no=()): return _M(name, (), {"_need": need, "_no": no, "__module__": "collections.abc", "__class_getitem__": classmethod(lambda c, i: c)})
Hashable = _abc("Hashable", ("__hash__",), (list, dict, set, bytearray)); Callable = _abc("Callable", ("__call__",)); Iterable = _abc("Iterable", ("__iter__",)); Iterator = _abc("Iterator", ("__next__",)); Generator = _abc("Generator", ("send",)); Sized = _abc("Sized", ("__len__",)); Container = _abc("Container", ("__contains__",)); Collection = _abc("Collection", ("__len__", "__iter__", "__contains__"))
Sequence = _abc("Sequence", ("__getitem__", "__len__", "index", "count")); MutableSequence = _abc("MutableSequence", ("append", "insert")); Mapping = _abc("Mapping", ("keys", "items", "__getitem__")); MutableMapping = _abc("MutableMapping", ("setdefault", "items")); Set = _abc("Set", ("isdisjoint",)); MutableSet = _abc("MutableSet", ("discard",))
`;
P.functools = String.raw`
from _functools import partial, reduce, lru_cache, cache
WRAPPER_ASSIGNMENTS = ("__module__", "__name__", "__qualname__", "__doc__")
def update_wrapper(wrapper, wrapped, assigned=WRAPPER_ASSIGNMENTS, updated=()):
    for a in assigned:
        try: setattr(wrapper, a, getattr(wrapped, a))
        except AttributeError: pass
    for k, v in getattr(wrapped, "__dict__", {}).items(): setattr(wrapper, k, v)
    wrapper.__wrapped__ = wrapped
    return wrapper
def wraps(wrapped, assigned=(), updated=()): return lambda f: update_wrapper(f, wrapped)
def total_ordering(cls):
    d = cls.__dict__
    if "__lt__" in d: ops = {"__gt__": lambda a, b: not (a < b or a == b), "__le__": lambda a, b: a < b or a == b, "__ge__": lambda a, b: not a < b}
    elif "__gt__" in d: ops = {"__lt__": lambda a, b: not (a > b or a == b), "__ge__": lambda a, b: a > b or a == b, "__le__": lambda a, b: not a > b}
    elif "__le__" in d: ops = {"__ge__": lambda a, b: not a <= b or a == b, "__lt__": lambda a, b: a <= b and not a == b, "__gt__": lambda a, b: not a <= b}
    elif "__ge__" in d: ops = {"__le__": lambda a, b: not a >= b or a == b, "__gt__": lambda a, b: a >= b and not a == b, "__lt__": lambda a, b: not a >= b}
    else: raise ValueError("must define at least one ordering operation: < > <= >=")
    for n, f in ops.items():
        if n not in d: setattr(cls, n, f)
    return cls
def cmp_to_key(mycmp):
    class K:
        def __init__(self, obj): self.obj = obj
        def __lt__(self, o): return mycmp(self.obj, o.obj) < 0
        def __gt__(self, o): return mycmp(self.obj, o.obj) > 0
        def __eq__(self, o): return mycmp(self.obj, o.obj) == 0
    return K
class cached_property:
    def __init__(self, func): self.func = func; self.__doc__ = func.__doc__
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, owner=None):
        if obj is None: return self
        if self.name in obj.__dict__: return obj.__dict__[self.name]
        v = obj.__dict__[self.name] = self.func(obj); return v
def singledispatch(func):
    table = {}
    def wrapper(*a, **k):
        for c in type(a[0]).__mro__:
            if c in table: return table[c](*a, **k)
        return func(*a, **k)
    def register(cls, f=None):
        if f is None:
            if isinstance(cls, type): return lambda g: register(cls, g)
            f = cls; cls = next(iter(f.__annotations__.values()))
        table[cls] = f; return f
    wrapper.register = register
    return update_wrapper(wrapper, func)
`;
P.contextlib = String.raw`
class AbstractContextManager:
    def __enter__(self): return self
    def __exit__(self, *a): return None
class ContextDecorator:
    def _recreate(self): return self
    def __call__(self, f):
        def inner(*a, **k):
            with self._recreate(): return f(*a, **k)
        inner.__name__ = f.__name__; return inner
class _GeneratorContextManager(ContextDecorator):
    def __init__(self, func, args, kwds): self.gen = func(*args, **kwds); self.func, self.args, self.kwds = func, args, kwds
    def _recreate(self): return self.__class__(self.func, self.args, self.kwds)
    def __enter__(self):
        try: return next(self.gen)
        except StopIteration: raise RuntimeError("generator didn't yield") from None
    def __exit__(self, typ, value, tb):
        if typ is None:
            try: next(self.gen)
            except StopIteration: return False
            raise RuntimeError("generator didn't stop")
        if value is None: value = typ()
        try: self.gen.throw(value)
        except StopIteration as e: return e is not value
        except BaseException as e:
            if e is value: return False
            raise
        raise RuntimeError("generator didn't stop after throw()")
def contextmanager(func):
    def helper(*args, **kwds): return _GeneratorContextManager(func, args, kwds)
    helper.__name__ = func.__name__; helper.__doc__ = func.__doc__; helper.__wrapped__ = func
    return helper
class suppress:
    def __init__(self, *exceptions): self._e = exceptions
    def __enter__(self): pass
    def __exit__(self, t, v, tb): return t is not None and issubclass(t, self._e)
class closing:
    def __init__(self, thing): self.thing = thing
    def __enter__(self): return self.thing
    def __exit__(self, *a): self.thing.close()
class nullcontext:
    def __init__(self, enter_result=None): self.r = enter_result
    def __enter__(self): return self.r
    def __exit__(self, *a): pass
class _Redirect:
    def __init__(self, new_target): self._new = new_target; self._old = []
    def __enter__(self):
        import sys
        self._old.append(getattr(sys, self._s)); setattr(sys, self._s, self._new); return self._new
    def __exit__(self, *a):
        import sys
        setattr(sys, self._s, self._old.pop())
class redirect_stdout(_Redirect): _s = "stdout"
class redirect_stderr(_Redirect): _s = "stderr"
`;
P.enum = String.raw`
class auto:
    def __init__(self, value=None): self.value = value
class EnumType(type):
    def __new__(m, name, bases, ns, **kw):
        base = next((b for b in bases if isinstance(b, EnumType)), None); members = {}; last = []; clean = {}
        gen = ns.get("_generate_next_value_") or (base.__dict__.get("_generate_next_value_") or getattr(base, "_generate_next_value_", None) if base else None)
        gen = getattr(gen, "__func__", gen)
        for k, v in ns.items():
            if base is None or k.startswith("_") or callable(v) and not isinstance(v, type) or isinstance(v, (property, staticmethod, classmethod)): clean[k] = v; continue
            if isinstance(v, auto): v = gen(k, 1, len(last), last)
            members[k] = v; last.append(v)
        if base is not None and base._member_map_: raise TypeError(f"<enum {name!r}> cannot extend {base!r}")
        cls = super().__new__(m, name, bases, clean); cls._member_map_ = {}; cls._names_ = []
        prim = next((b for c in cls.__mro__ for b in (int, str, float) if c is b), None)
        for k, v in members.items():
            e = next((x for x in cls._member_map_.values() if x._value_ == v), None)
            if e is None:
                args = v if isinstance(v, tuple) else (v,); e = prim.__new__(cls, *args) if prim else object.__new__(cls)
                e._value_ = v; e._name_ = k
                if "__init__" in clean: e.__init__(*args)
                cls._names_.append(k)
            cls._member_map_[k] = e; type.__setattr__(cls, k, e)
        return cls
    def __call__(cls, value, names=None, **kw):
        if names is not None:
            if isinstance(names, str): names = names.replace(",", " ").split()
            return EnumType(value, (cls,), dict(names if isinstance(names, dict) else [(n, i + 1) if isinstance(n, str) else n for i, n in enumerate(names)]))
        for e in cls._member_map_.values():
            if e is value or e._value_ == value: return e
        if issubclass(cls, Flag) and isinstance(value, int): return cls._make(value)
        r = cls._missing_(value)
        if r is not None: return r
        raise ValueError(f"{value!r} is not a valid {cls.__qualname__}")
    def __iter__(cls): return iter([cls._member_map_[n] for n in cls._names_])
    def __reversed__(cls): return iter([cls._member_map_[n] for n in cls._names_][::-1])
    def __len__(cls): return len(cls._names_)
    def __getitem__(cls, name): return cls._member_map_[name]
    def __contains__(cls, v): return isinstance(v, cls) or any(e._value_ == v for e in cls._member_map_.values())
    def __bool__(cls): return True
    def __setattr__(cls, k, v):
        if k in cls.__dict__.get("_member_map_", {}): raise AttributeError(f"cannot reassign member {k!r}")
        type.__setattr__(cls, k, v)
    @property
    def __members__(cls): return dict(cls._member_map_)
    def __repr__(cls): return f"<{'flag' if issubclass(cls, Flag) else 'enum'} {cls.__name__!r}>"
EnumMeta = EnumType
class Flag: pass
class Enum(metaclass=EnumType):
    _member_map_ = {}
    def _generate_next_value_(name, start, count, last): return max([v for v in last if isinstance(v, int)], default=start - 1) + 1
    @classmethod
    def _missing_(cls, value): return None
    @property
    def name(self): return self._name_
    @property
    def value(self): return self._value_
    def __repr__(self): return f"<{self.__class__.__name__}.{self._name_}: {self._value_!r}>"
    def __str__(self): return f"{self.__class__.__name__}.{self._name_}"
    def __hash__(self): return hash(self._name_)
    def __eq__(self, o): return self is o
    def __format__(self, spec): return format(str(self), spec)
    def __setattr__(self, k, v):
        if k in ("name", "value"): raise AttributeError(f"<enum {self.__class__.__name__!r}> cannot set attribute {k!r}")
        object.__setattr__(self, k, v)
class IntEnum(int, Enum):
    def __str__(self): return str(self._value_)
    def __repr__(self): return f"<{self.__class__.__name__}.{self._name_}: {self._value_!r}>"
    def __eq__(self, o): return int(self) == o
    def __hash__(self): return hash(int(self))
    def __format__(self, spec): return format(int(self), spec)
class StrEnum(str, Enum):
    def _generate_next_value_(name, start, count, last): return name.lower()
    def __str__(self): return self._value_
    def __repr__(self): return f"<{self.__class__.__name__}.{self._name_}: {self._value_!r}>"
    def __eq__(self, o): return isinstance(o, str) and self._value_ == str(o)
    def __hash__(self): return hash(self._value_)
    def __format__(self, spec): return format(self._value_, spec)
class Flag(Enum):
    def _generate_next_value_(name, start, count, last): return 2 ** (max(last).bit_length()) if last else 1
    @classmethod
    def _make(cls, v):
        for e in cls._member_map_.values():
            if e._value_ == v: return e
        e = object.__new__(cls); e._value_ = v; e._name_ = "|".join(x._name_ for x in cls if x._value_ & v) or None; return e
    def __or__(self, o): return self._make(self._value_ | o._value_)
    def __and__(self, o): return self._make(self._value_ & o._value_)
    def __xor__(self, o): return self._make(self._value_ ^ o._value_)
    def __invert__(self): return self._make(sum(x._value_ for x in type(self)) & ~self._value_)
    def __contains__(self, o): return o._value_ & self._value_ == o._value_
    def __bool__(self): return bool(self._value_)
    def __iter__(self): return iter([x for x in type(self) if x._value_ & self._value_])
    def __eq__(self, o): return isinstance(o, Flag) and self._value_ == o._value_
    def __hash__(self): return hash(self._value_)
    def __repr__(self): return f"<{self.__class__.__name__}.{self._name_}: {self._value_!r}>" if self._name_ else f"<{self.__class__.__name__}: {self._value_}>"
    def __str__(self): return f"{self.__class__.__name__}.{self._name_}" if self._name_ else f"{self.__class__.__name__}({self._value_})"
IntFlag = Flag
def unique(cls):
    d = [(k, v._name_) for k, v in cls._member_map_.items() if k != v._name_]
    if d: raise ValueError(f"duplicate values found in {cls!r}: {', '.join(f'{a} -> {b}' for a, b in d)}")
    return cls
`;
P.dataclasses = String.raw`
from collections import _list
class _Missing:
    def __repr__(self): return "<dataclasses._MISSING_TYPE object>"
MISSING = _Missing()
class FrozenInstanceError(AttributeError): pass
class Field:
    def __init__(self, default, default_factory, init, repr, hash, compare, metadata, kw_only): self.name = None; self.type = None; self.default = default; self.default_factory = default_factory; self.init = init; self.repr = repr; self.hash = hash; self.compare = compare; self.metadata = metadata or {}; self.kw_only = kw_only
def field(*, default=MISSING, default_factory=MISSING, init=True, repr=True, hash=None, compare=True, metadata=None, kw_only=False):
    if default is not MISSING and default_factory is not MISSING: raise ValueError("cannot specify both default and default_factory")
    return Field(default, default_factory, init, repr, hash, compare, metadata, kw_only)
def _process(cls, init, repr_, eq, order, unsafe_hash, frozen, match_args, kw_only, slots):
    fields = {}
    for b in cls.__mro__[-1:0:-1]:
        for f in getattr(b, "__dataclass_fields__", {}).values(): fields[f.name] = f
    for name, typ in cls.__dict__.get("__annotations__", {}).items():
        if "ClassVar" in repr(typ): continue
        d = cls.__dict__.get(name, MISSING)
        if isinstance(d, Field):
            f = d
            if f.default is MISSING: delattr(cls, name)
            else: setattr(cls, name, f.default)
        else:
            if isinstance(d, (list, dict, set)): raise ValueError(f"mutable default {type(d)} for field {name} is not allowed: use default_factory")
            f = field(default=d)
        f.name = name; f.type = typ; f.kw_only = f.kw_only or kw_only; fields[name] = f
    fl = list(fields.values()); seen = None; opt = lambda f: f.default is not MISSING or f.default_factory is not MISSING
    pos = [f for f in fl if f.init and not f.kw_only]; nm = cls.__name__
    for f in pos:
        if opt(f): seen = f.name
        elif seen: raise TypeError(f"non-default argument {f.name!r} follows default argument {seen!r}")
    cls.__dataclass_fields__ = fields
    if init and "__init__" not in cls.__dict__:
        def __init__(self, *args, **kw):
            fn = f"{nm}.__init__()"; vals = {}; need = sum(1 for f in pos if not opt(f)) + 1
            if len(args) > len(pos): raise TypeError(f"{fn} takes " + (f"from {need} to {len(pos) + 1}" if need <= len(pos) else str(len(pos) + 1)) + f" positional argument{'s' if len(pos) else ''} but {len(args) + 1} were given")
            for f, v in zip(pos, args): vals[f.name] = v
            for k, v in kw.items():
                if k in vals: raise TypeError(f"{fn} got multiple values for argument {k!r}")
                if k not in fields or not fields[k].init: raise TypeError(f"{fn} got an unexpected keyword argument {k!r}")
                vals[k] = v
            miss = [repr(f.name) for f in pos if f.name not in vals and not opt(f)]
            if miss: raise TypeError(f"{fn} missing {len(miss)} required positional argument{'s' if len(miss) > 1 else ''}: {_list(miss)}")
            for f in fl:
                if f.name in vals: v = vals[f.name]
                elif f.default is not MISSING: v = f.default
                elif f.default_factory is not MISSING: v = f.default_factory()
                elif f.init: raise TypeError(f"{fn} missing 1 required keyword-only argument: {f.name!r}")
                else: continue
                object.__setattr__(self, f.name, v)
            post = getattr(self, "__post_init__", None)
            if post: post()
        cls.__init__ = __init__
    if repr_ and "__repr__" not in cls.__dict__: cls.__repr__ = lambda self: self.__class__.__qualname__ + "(" + ", ".join(f"{f.name}={getattr(self, f.name)!r}" for f in fl if f.repr) + ")"
    key = lambda s: tuple(getattr(s, f.name) for f in fl if f.compare)
    if eq and "__eq__" not in cls.__dict__:
        cls.__eq__ = lambda a, b: key(a) == key(b) if a.__class__ is b.__class__ else NotImplemented
        if not frozen and not unsafe_hash and "__hash__" not in cls.__dict__: cls.__hash__ = None
    if frozen or unsafe_hash: cls.__hash__ = lambda s: hash(key(s))
    if order:
        cls.__lt__ = lambda a, b: key(a) < key(b) if a.__class__ is b.__class__ else NotImplemented
        cls.__le__ = lambda a, b: key(a) <= key(b) if a.__class__ is b.__class__ else NotImplemented
        cls.__gt__ = lambda a, b: key(a) > key(b) if a.__class__ is b.__class__ else NotImplemented
        cls.__ge__ = lambda a, b: key(a) >= key(b) if a.__class__ is b.__class__ else NotImplemented
    if frozen:
        def __setattr__(self, k, v): raise FrozenInstanceError(f"cannot assign to field {k!r}")
        def __delattr__(self, k): raise FrozenInstanceError(f"cannot delete field {k!r}")
        cls.__setattr__ = __setattr__; cls.__delattr__ = __delattr__
    if match_args: cls.__match_args__ = tuple(f.name for f in pos)
    return cls
def dataclass(cls=None, /, *, init=True, repr=True, eq=True, order=False, unsafe_hash=False, frozen=False, match_args=True, kw_only=False, slots=False, weakref_slot=False):
    w = lambda c: _process(c, init, repr, eq, order, unsafe_hash, frozen, match_args, kw_only, slots)
    return w if cls is None else w(cls)
def fields(c): return tuple(c.__dataclass_fields__.values())
def is_dataclass(o): return hasattr(o, "__dataclass_fields__")
def asdict(o, *, dict_factory=dict):
    if not hasattr(type(o), "__dataclass_fields__"): raise TypeError("asdict() should be called on dataclass instances")
    def go(v):
        if hasattr(type(v), "__dataclass_fields__"): return dict_factory([(f.name, go(getattr(v, f.name))) for f in fields(v)])
        if isinstance(v, (list, tuple)): return type(v)(go(x) for x in v)
        if isinstance(v, dict): return {go(k): go(x) for k, x in v.items()}
        return v
    return go(o)
def astuple(o): return tuple(astuple(v) if hasattr(type(v), "__dataclass_fields__") else v for v in (getattr(o, f.name) for f in fields(o)))
def replace(o, /, **ch): return o.__class__(**{**{f.name: getattr(o, f.name) for f in fields(o) if f.init}, **ch})
`;
P.typing = String.raw`
class _F:
    def __init__(self, name, args=()): self._n = name; self._a = args
    def __getitem__(self, i): return _F(self._n, i if isinstance(i, tuple) else (i,))
    def __repr__(self):
        r = lambda x: x.__name__ if isinstance(x, type) and x.__module__ == "builtins" else "None" if x is None else "..." if x is ... else repr(x)
        return "typing." + self._n + ("[" + ", ".join(map(r, self._a)) + "]" if self._a else "")
    def __call__(self, *a, **k):
        t = {"List": list, "Dict": dict, "Set": set, "Tuple": tuple}.get(self._n)
        if t is None: raise TypeError(f"Cannot instantiate {self!r}")
        return t(*a, **k)
    def __or__(self, o): return _F("Union", (self, o))
    __ror__ = lambda s, o: _F("Union", (o, s))
for _n in "Any Union Optional List Dict Set FrozenSet Tuple Callable Iterable Iterator Generator Sequence Mapping MutableMapping Type ClassVar Final Literal Annotated NoReturn Never Self TypeAlias IO TextIO BinaryIO Pattern Match Hashable Sized Collection DefaultDict Counter Deque AnyStr Text SupportsInt Required NotRequired".split(): globals()[_n] = _F(_n)
del _n
class TypeVar:
    def __init__(self, name, *c, bound=None, covariant=False, contravariant=False): self.__name__ = name
    def __repr__(self): return "~" + self.__name__
class Generic:
    def __class_getitem__(cls, i): return cls
class Protocol:
    def __class_getitem__(cls, i): return cls
TYPE_CHECKING = False
def cast(t, v): return v
def overload(f): return f
def final(f): return f
def override(f): return f
def runtime_checkable(c): return c
def get_type_hints(o, *a, **k): return dict(getattr(o, "__annotations__", {}))
def NewType(name, tp):
    f = lambda x: x
    f.__name__ = name; return f
class _NTMeta(type):
    def __new__(m, name, bases, ns):
        if ns.get("_root"): return super().__new__(m, name, bases, ns)
        from collections import namedtuple
        ann = ns.get("__annotations__", {})
        t = namedtuple(name, list(ann), defaults=[ns[n] for n in ann if n in ns], module=ns.get("__module__"))
        for k, v in ns.items():
            if k not in ann and k not in ("__module__", "__qualname__", "__annotations__"): setattr(t, k, v)
        t.__annotations__ = ann; return t
    def __call__(cls, name, fields=()):
        from collections import namedtuple
        return namedtuple(name, [f[0] for f in fields])
class NamedTuple(metaclass=_NTMeta): _root = True
class _TDMeta(type):
    def __new__(m, name, bases, ns): return super().__new__(m, name, bases, ns) if ns.get("_root") else type(name, (dict,), dict(ns))
class TypedDict(metaclass=_TDMeta): _root = True
`;
P.json = String.raw`
from _json import JSONDecodeError, loads as _l, dumps as _d
def loads(s, *, cls=None, object_hook=None, parse_float=None, parse_int=None, parse_constant=None, object_pairs_hook=None, **kw): return _l(s, object_hook, object_pairs_hook, parse_float, parse_int)
def load(fp, *, cls=None, object_hook=None, parse_float=None, parse_int=None, parse_constant=None, object_pairs_hook=None, **kw): return _l(fp.read(), object_hook, object_pairs_hook, parse_float, parse_int, True)
class JSONEncoder:
    def __init__(self, *, skipkeys=False, ensure_ascii=True, check_circular=True, allow_nan=True, sort_keys=False, indent=None, separators=None, default=None):
        self.skipkeys = skipkeys; self.ensure_ascii = ensure_ascii; self.allow_nan = allow_nan; self.sort_keys = sort_keys; self.indent = indent
        self.item_separator, self.key_separator = separators if separators is not None else (", ", ": ") if indent is None else (",", ": ")
        if default is not None: self.default = default
    def default(self, o): raise TypeError(f"Object of type {o.__class__.__name__} is not JSON serializable")
    def encode(self, o): return _d(o, self.indent, self.item_separator, self.key_separator, self.sort_keys, self.ensure_ascii, self.default, self.skipkeys, self.allow_nan)
    def iterencode(self, o): yield self.encode(o)
class JSONDecoder:
    def __init__(self, *, object_hook=None, parse_float=None, parse_int=None, parse_constant=None, strict=True, object_pairs_hook=None): self.a = (object_hook, object_pairs_hook, parse_float, parse_int)
    def decode(self, s): return _l(s, *self.a)
def dumps(obj, *, skipkeys=False, ensure_ascii=True, check_circular=True, allow_nan=True, cls=None, indent=None, separators=None, default=None, sort_keys=False, **kw):
    if cls is not None: return cls(skipkeys=skipkeys, ensure_ascii=ensure_ascii, allow_nan=allow_nan, indent=indent, separators=separators, default=default, sort_keys=sort_keys, **kw).encode(obj)
    a, b = separators if separators is not None else (", ", ": ") if indent is None else (",", ": ")
    return _d(obj, indent, a, b, sort_keys, ensure_ascii, default, skipkeys, allow_nan)
def dump(obj, fp, **kw): fp.write(dumps(obj, **kw))
__path__ = []
`;
P['json.decoder'] = 'from json import JSONDecodeError, JSONDecoder\n';
P.csv = String.raw`
from _csv import Error, reader as _r, writer as _w
QUOTE_MINIMAL, QUOTE_ALL, QUOTE_NONNUMERIC, QUOTE_NONE, QUOTE_STRINGS, QUOTE_NOTNULL = range(6)
class Dialect: delimiter = ","; quotechar = '"'; escapechar = None; doublequote = True; skipinitialspace = False; lineterminator = "\r\n"; quoting = 0; strict = False
class excel(Dialect): pass
class excel_tab(excel): delimiter = "\t"
class unix_dialect(Dialect): lineterminator = "\n"; quoting = 1
_reg = {"excel": excel, "excel-tab": excel_tab, "unix": unix_dialect}
_names = ("delimiter", "quotechar", "escapechar", "doublequote", "skipinitialspace", "lineterminator", "quoting", "strict")
def _opt(d):
    if isinstance(d, str):
        if d not in _reg: raise Error("unknown dialect")
        d = _reg[d]
    return d if isinstance(d, dict) else {n: getattr(d, n) for n in _names}
def register_dialect(name, dialect=None, **kw): _reg[name] = {**_opt(dialect or "excel"), **kw}
def list_dialects(): return list(_reg)
def reader(csvfile, dialect="excel", **kw): return _r(csvfile, _opt(dialect), **kw)
def writer(csvfile, dialect="excel", **kw): return _w(csvfile, _opt(dialect), **kw)
class DictReader:
    def __init__(self, f, fieldnames=None, restkey=None, restval=None, dialect="excel", *args, **kwds): self._fieldnames = fieldnames; self.restkey = restkey; self.restval = restval; self.reader = reader(f, dialect, *args, **kwds); self.dialect = dialect; self.line_num = 0
    def __iter__(self): return self
    @property
    def fieldnames(self):
        if self._fieldnames is None:
            try: self._fieldnames = next(self.reader)
            except StopIteration: pass
        self.line_num = self.reader.line_num
        return self._fieldnames
    @fieldnames.setter
    def fieldnames(self, v): self._fieldnames = v
    def __next__(self):
        if self.line_num == 0: self.fieldnames
        row = next(self.reader); self.line_num = self.reader.line_num
        while row == []: row = next(self.reader)
        names = self.fieldnames; d = dict(zip(names, row)); lf, lr = len(names), len(row)
        if lf < lr: d[self.restkey] = row[lf:]
        elif lf > lr:
            for k in names[lr:]: d[k] = self.restval
        return d
class DictWriter:
    def __init__(self, f, fieldnames, restval="", extrasaction="raise", dialect="excel", *args, **kwds): self.fieldnames = list(fieldnames); self.restval = restval; self.extrasaction = extrasaction; self.writer = writer(f, dialect, *args, **kwds)
    def writeheader(self): return self.writerow(dict(zip(self.fieldnames, self.fieldnames)))
    def _row(self, d):
        if self.extrasaction == "raise":
            wrong = [k for k in d if k not in self.fieldnames]
            if wrong: raise ValueError("dict contains fields not in fieldnames: " + ", ".join(repr(x) for x in wrong))
        return [d.get(k, self.restval) for k in self.fieldnames]
    def writerow(self, d): return self.writer.writerow(self._row(d))
    def writerows(self, rows): return self.writer.writerows(map(self._row, rows))
`;
P.random = String.raw`
from _random import MT as _MT
from math import log as _log, exp as _exp, sqrt as _sqrt, cos as _cos, sin as _sin, floor as _floor, ceil as _ceil, tau as _T
from _tools import trail as _trail
from operator import index as _index
_NV = 4 * _exp(-0.5) / _sqrt(2.0)
class Random:
    def __init__(self, x=None): self._m = _MT(); self.random = self._m.random; self.getrandbits = self._m.getrandbits; self._randbelow = self._m.below; self.seed(x)
    def seed(self, a=None, version=2): self._m.seed(a); self.gauss_next = None
    def getstate(self): return self._m.getstate()
    def setstate(self, s): self._m.setstate(s)
    def randbytes(self, n): return self.getrandbits(n * 8).to_bytes(n, "little")
    def randrange(self, start, stop=None, step=1):
        a = _index(start)
        if stop is None:
            if a > 0: return self._randbelow(a)
            raise ValueError("empty range for randrange()")
        b = _index(stop); w = b - a; s = _index(step)
        if s == 1:
            if w > 0: return a + self._randbelow(w)
            raise ValueError(f"empty range in randrange({start}, {stop})")
        if s == 0: raise ValueError("zero step for randrange()")
        n = (w + s - 1) // s if s > 0 else (w + s + 1) // s
        if n <= 0: raise ValueError(f"empty range in randrange({start}, {stop}, {step})")
        return a + s * self._randbelow(n)
    def randint(self, a, b): return self.randrange(a, b + 1)
    def choice(self, seq):
        if not len(seq): raise _trail(IndexError("Cannot choose from an empty sequence"), [("random.py", 347, "choice", "raise IndexError('Cannot choose from an empty sequence')")])
        return seq[self._randbelow(len(seq))]
    def shuffle(self, x):
        for i in reversed(range(1, len(x))): j = self._randbelow(i + 1); x[i], x[j] = x[j], x[i]
    def sample(self, population, k, *, counts=None):
        if isinstance(population, (set, dict)) or not hasattr(population, "__getitem__"): raise TypeError("Population must be a sequence.  For dicts or sets, use sorted(d).")
        if counts is not None: population = [x for x, c in zip(population, counts) for _ in range(c)]
        n = len(population)
        if not 0 <= k <= n: raise ValueError("Sample larger than population or is negative")
        result = [None] * k; setsize = 21
        if k > 5: setsize += 4 ** _ceil(_log(k * 3, 4))
        if n <= setsize:
            pool = list(population)
            for i in range(k): j = self._randbelow(n - i); result[i] = pool[j]; pool[j] = pool[n - i - 1]
        else:
            sel = set()
            for i in range(k):
                j = self._randbelow(n)
                while j in sel: j = self._randbelow(n)
                sel.add(j); result[i] = population[j]
        return result
    def choices(self, population, weights=None, *, cum_weights=None, k=1):
        n = len(population)
        if cum_weights is None:
            if weights is None: n += 0.0; return [population[_floor(self.random() * n)] for _ in range(k)]
            from itertools import accumulate
            cum_weights = list(accumulate(weights))
        if len(cum_weights) != n: raise ValueError("The number of weights does not match the population")
        total = cum_weights[-1] + 0.0
        if total <= 0.0: raise ValueError("Total of weights must be greater than zero")
        from bisect import bisect
        return [population[bisect(cum_weights, self.random() * total, 0, n - 1)] for _ in range(k)]
    def uniform(self, a, b): return a + (b - a) * self.random()
    def normalvariate(self, mu=0.0, sigma=1.0):
        while True:
            u1 = self.random(); u2 = 1.0 - self.random(); z = _NV * (u1 - 0.5) / u2
            if z * z / 4.0 <= -_log(u2): return mu + z * sigma
    def gauss(self, mu=0.0, sigma=1.0):
        z = self.gauss_next; self.gauss_next = None
        if z is None: x2 = self.random() * _T; g = _sqrt(-2.0 * _log(1.0 - self.random())); z = _cos(x2) * g; self.gauss_next = _sin(x2) * g
        return mu + z * sigma
    def expovariate(self, lambd=1.0): return -_log(1.0 - self.random()) / lambd
class SystemRandom(Random):
    def seed(self, *a, **k): self._m.seed(None); self.gauss_next = None
_inst = Random()
for _n in "seed random uniform randint choice randrange sample shuffle choices normalvariate gauss expovariate getrandbits randbytes getstate setstate".split(): globals()[_n] = getattr(_inst, _n)
del _n
`;
P.string = String.raw`
whitespace = " \t\n\r\v\f"; ascii_lowercase = "abcdefghijklmnopqrstuvwxyz"; ascii_uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; ascii_letters = ascii_lowercase + ascii_uppercase; digits = "0123456789"; hexdigits = digits + "abcdef" + "ABCDEF"; octdigits = "01234567"; punctuation = r"""!"#$%&'()*+,-./:;<=>?@[\]^_""" + chr(96) + "{|}~"; printable = digits + ascii_letters + punctuation + whitespace
def capwords(s, sep=None): return (sep or " ").join(map(str.capitalize, s.split(sep)))
import re as _re
class Template:
    def __init__(self, template): self.template = template
    def _sub(self, m, safe):
        def f(x):
            if x[1]: return "$"
            n = x[2] or x[3]
            if n is None:
                if safe: return x[0]
                raise ValueError(f"Invalid placeholder in string: line {self.template[:x.start()].count(chr(10)) + 1}, col {x.start() + 1}")
            if safe and n not in m: return x[0]
            return str(m[n])
        return _re.sub(r"\$(?:(\$)|([_a-zA-Z][_a-zA-Z0-9]*)|\{([_a-zA-Z][_a-zA-Z0-9]*)\}|)", f, self.template)
    def substitute(self, mapping={}, /, **kws): return self._sub({**mapping, **kws}, False)
    def safe_substitute(self, mapping={}, /, **kws): return self._sub({**mapping, **kws}, True)
`;
P.heapq = String.raw`
def _down(h, start, pos):
    new = h[pos]
    while pos > start:
        p = (pos - 1) >> 1
        if not new < h[p]: break
        h[pos] = h[p]; pos = p
    h[pos] = new
def _up(h, pos):
    end = len(h); start = pos; new = h[pos]; c = 2 * pos + 1
    while c < end:
        if c + 1 < end and not h[c] < h[c + 1]: c += 1
        h[pos] = h[c]; pos = c; c = 2 * pos + 1
    h[pos] = new; _down(h, start, pos)
def heappush(h, x): h.append(x); _down(h, 0, len(h) - 1)
def heappop(h):
    last = h.pop()
    if h: r = h[0]; h[0] = last; _up(h, 0); return r
    return last
def heapreplace(h, x): r = h[0]; h[0] = x; _up(h, 0); return r
def heappushpop(h, x):
    if h and h[0] < x: x, h[0] = h[0], x; _up(h, 0)
    return x
def heapify(x):
    for i in reversed(range(len(x) // 2)): _up(x, i)
def nlargest(n, it, key=None): return sorted(it, key=key, reverse=True)[:n]
def nsmallest(n, it, key=None): return sorted(it, key=key)[:n]
def merge(*its, key=None, reverse=False): yield from sorted([x for it in its for x in it], key=key, reverse=reverse)
`;
P.bisect = String.raw`
def bisect_right(a, x, lo=0, hi=None, *, key=None):
    if lo < 0: raise ValueError("lo must be non-negative")
    if hi is None: hi = len(a)
    while lo < hi:
        m = (lo + hi) // 2
        if x < (a[m] if key is None else key(a[m])): hi = m
        else: lo = m + 1
    return lo
def bisect_left(a, x, lo=0, hi=None, *, key=None):
    if hi is None: hi = len(a)
    while lo < hi:
        m = (lo + hi) // 2
        if (a[m] if key is None else key(a[m])) < x: lo = m + 1
        else: hi = m
    return lo
def insort_right(a, x, lo=0, hi=None, *, key=None): a.insert(bisect_right(a, x if key is None else key(x), lo, hi, key=key), x)
def insort_left(a, x, lo=0, hi=None, *, key=None): a.insert(bisect_left(a, x if key is None else key(x), lo, hi, key=key), x)
bisect = bisect_right; insort = insort_right
`;
P.statistics = String.raw`
from math import sqrt as _sqrt, fsum as _fsum
class StatisticsError(ValueError): pass
def _d(data, n, what):
    d = list(data)
    if len(d) < n: raise StatisticsError(what)
    return d
def _n(r, d): return int(r) if all(isinstance(x, int) for x in d) and float(r).is_integer() else r
def mean(data): d = _d(data, 1, "mean requires at least one data point"); return _n((sum(d) if all(isinstance(x, int) for x in d) else _fsum(d)) / len(d), d)
def fmean(data, weights=None): d = _d(data, 1, "fmean requires at least one data point"); return _fsum(d) / len(d) if weights is None else _fsum(a * b for a, b in zip(d, weights)) / _fsum(weights)
def median(data): d = sorted(_d(data, 1, "no median for empty data")); n = len(d); return d[n // 2] if n % 2 else (d[n // 2 - 1] + d[n // 2]) / 2
def median_low(data): d = sorted(_d(data, 1, "no median for empty data")); return d[(len(d) - 1) // 2]
def median_high(data): d = sorted(_d(data, 1, "no median for empty data")); return d[len(d) // 2]
def _count(data):
    c = {}
    for x in data: c[x] = c.get(x, 0) + 1
    return c
def mode(data):
    c = _count(data)
    if not c: raise StatisticsError("no mode for empty data")
    return max(c, key=c.get)
def multimode(data): c = _count(data); m = max(c.values(), default=0); return [k for k, v in c.items() if v == m]
def _ss(d): m = _fsum(d) / len(d); return _fsum((x - m) ** 2 for x in d)
def variance(data, xbar=None): d = _d(data, 2, "variance requires at least two data points"); return _n(_ss(d) / (len(d) - 1), d)
def pvariance(data, mu=None): d = _d(data, 1, "pvariance requires at least one data point"); return _n(_ss(d) / len(d), d)
def stdev(data, xbar=None): d = _d(data, 2, "stdev requires at least two data points"); return _sqrt(_ss(d) / (len(d) - 1))
def pstdev(data, mu=None): d = _d(data, 1, "pstdev requires at least one data point"); return _sqrt(_ss(d) / len(d))
def quantiles(data, *, n=4, method="exclusive"):
    d = sorted(data); ld = len(d)
    if ld < 2: raise StatisticsError("must have at least two data points")
    r = []; m = ld + 1
    for i in range(1, n):
        if method == "inclusive": j, x = divmod(i * (ld - 1), n); r.append((d[j] * (n - x) + d[j + 1] * x) / n)
        else: j = min(max(i * m // n, 1), ld - 1); x = i * m - j * n; r.append((d[j - 1] * (n - x) + d[j] * x) / n)
    return r
`;
P.textwrap = String.raw`
import re as _re
def dedent(text):
    text = _re.sub(r"(?m)^[ \t]+$", "", text); margin = None
    for ind in _re.findall(r"(?m)(^[ \t]*)(?:[^ \t\n])", text):
        if margin is None: margin = ind
        while not ind.startswith(margin): margin = margin[:-1]
    return _re.sub(r"(?m)^" + margin, "", text) if margin else text
def indent(text, prefix, predicate=None): return "".join(prefix + l if (predicate(l) if predicate else l.strip()) else l for l in text.splitlines(True))
class TextWrapper:
    def __init__(self, width=70, initial_indent="", subsequent_indent="", expand_tabs=True, replace_whitespace=True, fix_sentence_endings=False, break_long_words=True, drop_whitespace=True, break_on_hyphens=True, tabsize=8, *, max_lines=None, placeholder=" [...]"): self.width = width; self.i = initial_indent; self.s = subsequent_indent; self.b = break_long_words; self.h = break_on_hyphens; self.m = max_lines; self.p = placeholder
    def wrap(self, text):
        if self.width <= 0: raise ValueError(f"invalid width {self.width!r} (must be > 0)")
        text = _re.sub(r"[\t\n\v\f\r ]", " ", text.expandtabs())
        chunks = [c for c in _re.split(r"(\s+|[^\s\w]*\w+[^0-9\W]-(?=\w+[^0-9\W]))" if self.h else r"(\s+)", text) if c]; lines = []; chunks.reverse()
        while chunks:
            ind = self.s if lines else self.i; w = self.width - len(ind); cur = []; n = 0
            if not chunks[-1].strip() and lines: chunks.pop()
            while chunks and n + len(chunks[-1]) <= w: c = chunks.pop(); cur.append(c); n += len(c)
            if chunks and len(chunks[-1]) > w:
                if self.b: space = max(1, w - n); cur.append(chunks[-1][:space]); chunks[-1] = chunks[-1][space:]
                elif not cur: cur.append(chunks.pop())
            if cur and not cur[-1].strip(): cur.pop()
            if cur:
                if self.m is not None and len(lines) + 1 >= self.m and any(c.strip() for c in chunks):
                    while cur and (not cur[-1].strip() or len("".join(cur)) + len(self.p) > w): cur.pop()
                    lines.append(ind + "".join(cur) + (self.p if cur else self.p.lstrip())); break
                lines.append(ind + "".join(cur))
        return lines
    def fill(self, text): return "\n".join(self.wrap(text))
def wrap(text, width=70, **kw): return TextWrapper(width=width, **kw).wrap(text)
def fill(text, width=70, **kw): return TextWrapper(width=width, **kw).fill(text)
def shorten(text, width, **kw): return TextWrapper(width=width, max_lines=1, **kw).fill(" ".join(text.strip().split()))
`;
P.shlex = String.raw`
import re as _re
def split(s, comments=False, posix=True):
    out = []; cur = None; i = 0; n = len(s)
    while i < n:
        c = s[i]
        if c.isspace():
            if cur is not None: out.append(cur); cur = None
        elif comments and c == "#" and cur is None:
            while i < n and s[i] != "\n": i += 1
        elif c == "\\":
            i += 1
            if i >= n: raise ValueError("No escaped character")
            cur = (cur or "") + s[i]
        elif c in "'\"":
            q = c; i += 1; cur = cur or ""
            while i < n and s[i] != q:
                if q == '"' and s[i] == "\\" and i + 1 < n and s[i + 1] in '"\\': i += 1
                cur += s[i]; i += 1
            if i >= n: raise ValueError("No closing quotation")
        else: cur = (cur or "") + c
        i += 1
    if cur is not None: out.append(cur)
    return out
def quote(s):
    if not s: return "''"
    if _re.search(r"[^\w@%+=:,./-]", s, _re.ASCII) is None: return s
    return "'" + s.replace("'", "'\"'\"'") + "'"
def join(split_command): return " ".join(quote(a) for a in split_command)
`;
P.subprocess = String.raw`
from _subprocess import run as _run
from _tools import trail as _trail
import io as _io
PIPE = -1; STDOUT = -2; DEVNULL = -3
class SubprocessError(Exception): pass
class CalledProcessError(SubprocessError):
    def __init__(self, returncode, cmd, output=None, stderr=None): self.returncode = returncode; self.cmd = cmd; self.output = output; self.stderr = stderr
    def __str__(self): return f"Command '{self.cmd}' returned non-zero exit status {self.returncode}."
    @property
    def stdout(self): return self.output
class TimeoutExpired(SubprocessError):
    def __init__(self, cmd, timeout, output=None, stderr=None): self.cmd = cmd; self.timeout = timeout; self.output = output; self.stderr = stderr
    def __str__(self): return f"Command '{self.cmd}' timed out after {self.timeout} seconds"
class CompletedProcess:
    def __init__(self, args, returncode, stdout=None, stderr=None): self.args = args; self.returncode = returncode; self.stdout = stdout; self.stderr = stderr
    def __repr__(self): return "CompletedProcess(" + ", ".join([f"args={self.args!r}", f"returncode={self.returncode!r}"] + ([f"stdout={self.stdout!r}"] if self.stdout is not None else []) + ([f"stderr={self.stderr!r}"] if self.stderr is not None else [])) + ")"
    def check_returncode(self):
        if self.returncode: raise CalledProcessError(self.returncode, self.args, self.stdout, self.stderr)
_CHILD = [("subprocess.py", 1026, "__init__", "self._execute_child(args, executable, preexec_fn, close_fds,"), ("subprocess.py", 1955, "_execute_child", "raise child_exception_type(errno_num, err_msg, err_filename)")]
class _Pipe:
    def __init__(self): self.data = b""
    def write(self, s): self.data += s.encode() if isinstance(s, str) else s; return len(s)
    def close(self): pass
    def flush(self): pass
class Popen:
    def __init__(self, args, bufsize=-1, executable=None, stdin=None, stdout=None, stderr=None, preexec_fn=None, close_fds=True, shell=False, cwd=None, env=None, universal_newlines=None, startupinfo=None, creationflags=0, restore_signals=True, start_new_session=False, pass_fds=(), *, encoding=None, errors=None, text=None, user=None, group=None, process_group=None):
        self.args = args; self._o = (stdin, stdout, stderr, shell, cwd, env); self._t = bool(text or universal_newlines or encoding); self.returncode = None; self.pid = 4242; self._done = None; self.stdin = _Pipe() if stdin == PIPE else None
        if stdin != PIPE: self._go(None)
    def _go(self, data):
        import sys
        if self._done is not None: return
        stdin, stdout, stderr, shell, cwd, env = self._o
        if data is None and stdin not in (None, PIPE, DEVNULL) and hasattr(stdin, "read"): data = stdin.read()
        if isinstance(data, str): data = data.encode()
        code, out, err = _run(self.args, shell, data if data is not None else b"" if stdin == DEVNULL else None, cwd, env)
        if code is None:
            no, m = {"EACCES": (13, "Permission denied"), "ENOTDIR": (20, "Not a directory")}.get(out, (2, "No such file or directory"))
            raise _trail(OSError(no, m, str(cwd) if out == "cwd" else self.args if isinstance(self.args, str) else str(self.args[0])), _CHILD)
        if stderr == STDOUT: out += err; err = b""
        def send(b, where, dflt):
            if where is None: dflt.write(b.decode("utf-8", "replace")); return None
            if where in (DEVNULL, STDOUT): return None
            if where == PIPE: return b.decode() if self._t else b
            where.write(b if "b" in getattr(where, "mode", "") else b.decode()); return None
        self._done = (send(out, stdout, sys.stdout), send(err, stderr, sys.stderr)); self._code = code; E = _io.StringIO if self._t else _io.BytesIO
        self.stdout, self.stderr = (E(x) if x is not None else None for x in self._done)
    def communicate(self, input=None, timeout=None): self._go(input if input is not None else self.stdin.data if self.stdin else None); self.returncode = self._code; return self._done
    def wait(self, timeout=None): self.communicate(); return self._code
    poll = wait
    def kill(self): pass
    terminate = kill
    def __enter__(self): return self
    def __exit__(self, *a): self.wait()
    def __repr__(self): return f"<Popen: returncode: {self.returncode} args: {self.args!r}>"
def run(*popenargs, input=None, capture_output=False, timeout=None, check=False, **kwargs):
    if input is not None:
        if kwargs.get("stdin") is not None: raise ValueError("stdin and input arguments may not both be used.")
        kwargs["stdin"] = PIPE
    if capture_output:
        if kwargs.get("stdout") is not None or kwargs.get("stderr") is not None: raise ValueError("stdout and stderr arguments may not be used with capture_output.")
        kwargs["stdout"] = PIPE; kwargs["stderr"] = PIPE
    try: p = Popen(*popenargs, **kwargs); out, err = p.communicate(input)
    except OSError as e: raise _trail(e, [("subprocess.py", 548, "run", "with Popen(*popenargs, **kwargs) as process:", "Popen(*popenargs, **kwargs)")] + _CHILD)
    if check and p.returncode: raise _trail(CalledProcessError(p.returncode, p.args, out, err), [("subprocess.py", 571, "run", "raise CalledProcessError(retcode, process.args,")])
    return CompletedProcess(p.args, p.returncode, out, err)
def call(*a, timeout=None, **k): return run(*a, **k).returncode
def check_call(*a, **k): return run(*a, check=True, **k).returncode
def check_output(*a, timeout=None, **k): return run(*a, stdout=PIPE, check=True, **k).stdout
def getstatusoutput(cmd, **k): r = run(cmd, shell=True, text=True, stdout=PIPE, stderr=STDOUT); o = r.stdout; return r.returncode, o[:-1] if o.endswith("\n") else o
def getoutput(cmd, **k): return getstatusoutput(cmd)[1]
`;
P.shutil = String.raw`
from _shutil import copyfile as _cp, rmtree as _rm, tree as _tree, usage as _us
import os as _os
from collections import namedtuple as _nt
class Error(OSError): pass
class SameFileError(Error): pass
_du = _nt("usage", "total used free", module="shutil")
def _same(a, b):
    d = _os.path.join(b, _os.path.basename(a)) if _os.path.isdir(b) else b
    if _os.path.exists(a) and _os.path.exists(d) and _os.path.samefile(a, d): raise SameFileError(f"{_os.fspath(a)!r} and {_os.fspath(d)!r} are the same file")
def copyfile(src, dst, *, follow_symlinks=True): _same(src, dst); _cp(src, dst, 0); return dst
def copy(src, dst, *, follow_symlinks=True): _same(src, dst); return _cp(src, dst, 1)
def copy2(src, dst, *, follow_symlinks=True): _same(src, dst); return _cp(src, dst, 2)
def copytree(src, dst, symlinks=False, ignore=None, copy_function=copy2, ignore_dangling_symlinks=False, dirs_exist_ok=False): return _tree(src, dst)
def rmtree(path, ignore_errors=False, onerror=None, *, onexc=None, dir_fd=None):
    try: _rm(path)
    except OSError:
        if not ignore_errors: raise
def move(src, dst, copy_function=copy2):
    d = dst
    if _os.path.isdir(dst):
        d = _os.path.join(dst, _os.path.basename(str(src).rstrip("/")))
        if _os.path.exists(d): raise Error(f"Destination path {d!r} already exists")
    _os.rename(src, d); return d
def which(cmd, mode=1, path=None):
    if _os.path.dirname(cmd): return cmd if _os.path.isfile(cmd) and _os.access(cmd, mode) else None
    for d in (path or _os.environ.get("PATH", _os.defpath)).split(":"):
        p = _os.path.join(d, cmd)
        if _os.path.isfile(p) and _os.access(p, mode): return p
def disk_usage(path): _os.stat(path); return _du(*_us(path))
def get_terminal_size(fallback=(80, 24)):
    try: return _os.get_terminal_size()
    except OSError: return _nt("terminal_size", "columns lines", module="os")(*fallback)
`;
P.tempfile = String.raw`
import os as _os, random as _random, shutil as _shutil
def gettempdir(): return _os.environ.get("TMPDIR", "/tmp")
def _name(suffix, prefix, dir): return _os.path.join(dir or gettempdir(), (prefix if prefix is not None else "tmp") + "".join(_random.SystemRandom().choices("abcdefghijklmnopqrstuvwxyz0123456789_", k=8)) + (suffix or ""))
def mkdtemp(suffix=None, prefix=None, dir=None): p = _name(suffix, prefix, dir); _os.mkdir(p, 0o700); return p
def mkstemp(suffix=None, prefix=None, dir=None, text=False): p = _name(suffix, prefix, dir); open(p, "x").close(); _os.chmod(p, 0o600); return 9, p
class _T:
    def __init__(self, f, name, delete): self.file = f; self.name = name; self.delete = delete
    def __getattr__(self, n): return getattr(self.file, n)
    def __iter__(self): return iter(self.file)
    def close(self):
        self.file.close()
        if self.delete and _os.path.exists(self.name): _os.unlink(self.name)
    def __enter__(self): return self
    def __exit__(self, *a): self.close()
def NamedTemporaryFile(mode="w+b", buffering=-1, encoding=None, newline=None, suffix=None, prefix=None, dir=None, delete=True, *, errors=None, delete_on_close=True): fd, p = mkstemp(suffix, prefix, dir); return _T(open(p, mode, encoding=encoding, newline=newline), p, delete)
def TemporaryFile(mode="w+b", **k): return NamedTemporaryFile(mode, **k)
class TemporaryDirectory:
    def __init__(self, suffix=None, prefix=None, dir=None, ignore_cleanup_errors=False, *, delete=True): self.name = mkdtemp(suffix, prefix, dir)
    def cleanup(self): _shutil.rmtree(self.name, ignore_errors=True)
    def __enter__(self): return self.name
    def __exit__(self, *a): self.cleanup()
    def __repr__(self): return f"<TemporaryDirectory {self.name!r}>"
`;
P.threading = String.raw`
import _thread
Lock = _thread.Lock; RLock = _thread.RLock; get_ident = _thread.get_ident
_n = 0; _active = {}
class Thread:
    def __init__(self, group=None, target=None, name=None, args=(), kwargs=None, *, daemon=None):
        global _n
        self._target = target; self._args = args; self._kwargs = kwargs or {}; self._h = None; self.daemon = bool(daemon); self.ident = None
        if name is None: _n += 1; name = f"Thread-{_n}" + (f" ({target.__name__})" if hasattr(target, "__name__") else "")
        self.name = name
    def run(self):
        if self._target: self._target(*self._args, **self._kwargs)
    def start(self):
        if self._h is not None: raise RuntimeError("threads can only be started once")
        _active[self.name] = self; self.ident = 139872000 + len(_active); self._h = _thread.start(self.run, self.name, self.daemon)
    def join(self, timeout=None):
        if self._h is None: raise RuntimeError("cannot join thread before it is started")
        _thread.wait(lambda: self._h.done, timeout)
    def is_alive(self): return self._h is not None and not self._h.done
    def __repr__(self): return f"<{self.__class__.__name__}({self.name}, {'initial' if self._h is None else 'stopped' if self._h.done else 'started'}{' daemon' if self.daemon else ''})>"
class _Main(Thread):
    def __init__(self): self.name = "MainThread"; self.daemon = False; self.ident = 139700000000000; self._h = None
    def is_alive(self): return True
_main = _Main()
def main_thread(): return _main
def current_thread(): return _active.get(_thread.current(), _main)
def active_count(): return _thread.alive()
def enumerate(): return [_main] + [t for t in _active.values() if t.is_alive()]
class Event:
    def __init__(self): self._f = False
    def is_set(self): return self._f
    def set(self): self._f = True
    def clear(self): self._f = False
    def wait(self, timeout=None): _thread.wait(lambda: self._f, timeout); return self._f
class Semaphore:
    def __init__(self, value=1): self._v = value
    def acquire(self, blocking=True, timeout=None):
        if self._v <= 0:
            if not blocking: return False
            _thread.wait(lambda: self._v > 0, timeout)
            if self._v <= 0: return False
        self._v -= 1; return True
    def release(self, n=1): self._v += n
    def __enter__(self): self.acquire(); return True
    def __exit__(self, *a): self.release()
BoundedSemaphore = Semaphore
class Timer(Thread):
    def __init__(self, interval, function, args=None, kwargs=None): super().__init__(target=function, args=args or (), kwargs=kwargs); self.interval = interval; self.finished = Event()
    def cancel(self): self.finished.set()
    def run(self):
        self.finished.wait(self.interval)
        if not self.finished.is_set(): super().run()
class local: pass
`;
P.queue = String.raw`
import _thread, heapq as _h
class Empty(Exception): pass
class Full(Exception): pass
class Queue:
    def __init__(self, maxsize=0): self.maxsize = maxsize; self._q = []; self._t = 0
    def qsize(self): return len(self._q)
    def empty(self): return not self._q
    def full(self): return 0 < self.maxsize <= len(self._q)
    def _put(self, x): self._q.append(x)
    def _get(self): return self._q.pop(0)
    def put(self, item, block=True, timeout=None):
        if self.full():
            if block: _thread.wait(lambda: not self.full(), timeout)
            if self.full(): raise Full
        self._put(item); self._t += 1
    def get(self, block=True, timeout=None):
        while not self._q:
            if block: _thread.wait(lambda: bool(self._q), timeout)
            if not self._q and (not block or timeout is not None): raise Empty
        return self._get()
    def put_nowait(self, x): self.put(x, False)
    def get_nowait(self): return self.get(False)
    def task_done(self):
        if self._t <= 0: raise ValueError("task_done() called too many times")
        self._t -= 1
    def join(self): _thread.wait(lambda: self._t == 0)
class LifoQueue(Queue):
    def _get(self): return self._q.pop()
class PriorityQueue(Queue):
    def _put(self, x): _h.heappush(self._q, x)
    def _get(self): return _h.heappop(self._q)
`;
P.concurrent = '__path__ = []\n';
P['concurrent.futures'] = String.raw`
import threading as _t, queue as _q, _thread
class Future:
    def __init__(self): self._d = False; self._r = None; self._e = None; self._cb = []
    def _set(self, r, e):
        self._r = r; self._e = e; self._d = True
        for cb in self._cb: cb(self)
    def done(self): return self._d
    def result(self, timeout=None):
        _thread.wait(lambda: self._d, timeout)
        if not self._d: raise TimeoutError()
        if self._e is not None: raise self._e
        return self._r
    def exception(self, timeout=None): _thread.wait(lambda: self._d, timeout); return self._e
    def cancel(self): return False
    def add_done_callback(self, f): f(self) if self._d else self._cb.append(f)
class ThreadPoolExecutor:
    def __init__(self, max_workers=None, thread_name_prefix="", initializer=None, initargs=()):
        if max_workers is None: max_workers = 8
        if max_workers <= 0: raise ValueError("max_workers must be greater than 0")
        self._max = max_workers; self._work = _q.Queue(); self._threads = []; self._stop = False
    def _worker(self):
        while True:
            job = self._work.get()
            if job is None: return
            f, fn, a, k = job
            try: r = fn(*a, **k)
            except BaseException as e: f._set(None, e)
            else: f._set(r, None)
    def submit(self, fn, /, *args, **kwargs):
        if self._stop: raise RuntimeError("cannot schedule new futures after shutdown")
        f = Future(); self._work.put((f, fn, args, kwargs))
        if len(self._threads) < self._max: t = _t.Thread(target=self._worker, name=f"ThreadPoolExecutor-0_{len(self._threads)}", daemon=True); self._threads.append(t); t.start()
        return f
    def map(self, fn, *iterables, timeout=None, chunksize=1):
        fs = [self.submit(fn, *a) for a in zip(*iterables)]
        def it():
            for f in fs: yield f.result()
        return it()
    def shutdown(self, wait=True, *, cancel_futures=False):
        self._stop = True
        for _ in self._threads: self._work.put(None)
        if wait:
            for t in self._threads: t.join()
    def __enter__(self): return self
    def __exit__(self, *a): self.shutdown()
def as_completed(fs, timeout=None):
    todo = list(fs)
    while todo:
        _thread.wait(lambda: any(f.done() for f in todo))
        for f in [f for f in todo if f.done()]: todo.remove(f); yield f
`;
P.gzip = String.raw`
from _gzip import compress as _c, decompress as _d
import io as _io, builtins as _b
class BadGzipFile(OSError): pass
def compress(data, compresslevel=9, *, mtime=None): return _c(data)
def decompress(data):
    r = _d(data)
    if r is None: raise BadGzipFile(f"Not a gzipped file ({bytes(data[:2])!r})")
    return r
class _W:
    def __init__(self, name, enc): self.n = name; self.e = enc; self.b = b""
    def write(self, x): self.b += x.encode(self.e or "utf-8") if isinstance(x, str) else x; return len(x)
    def close(self):
        with _b.open(self.n, "wb") as f: f.write(compress(self.b))
    def __enter__(self): return self
    def __exit__(self, *a): self.close()
def open(filename, mode="rb", compresslevel=9, encoding=None, errors=None, newline=None):
    if "r" not in mode: return _W(filename, encoding)
    with _b.open(filename, "rb") as f: data = decompress(f.read())
    return _io.StringIO(data.decode(encoding or "utf-8", errors or "strict")) if "t" in mode else _io.BytesIO(data)
`;
P.timeit = String.raw`
import time
default_timer = time.perf_counter
def timeit(stmt="pass", setup="pass", timer=None, number=1000000, globals=None):
    g = dict(globals or {})
    if callable(setup): setup()
    else: exec(setup, g)
    c = None if callable(stmt) else compile(stmt, "<timeit-src>", "exec"); t = default_timer()
    for _ in range(number): stmt() if c is None else exec(c, g)
    return default_timer() - t
def repeat(stmt="pass", setup="pass", timer=None, repeat=5, number=1000000, globals=None): return [timeit(stmt, setup, timer, number, globals) for _ in range(repeat)]
`;
P.ast = String.raw`
"""The syntax tree of Python code"""
from _ast import literal as _lit, tree as _tree
_POS = ("lineno", "col_offset", "end_lineno", "end_col_offset")
class AST:
    _fields = (); _attributes = ()
    def __init__(self, *args, **kwargs):
        if len(args) > len(self._fields): raise TypeError(f"{type(self).__name__} constructor takes at most {len(self._fields)} positional argument{'' if len(self._fields) == 1 else 's'}")
        for k, v in zip(self._fields, args): setattr(self, k, v)
        for k, v in kwargs.items(): setattr(self, k, v)
class mod(AST): pass
class stmt(AST): _attributes = _POS
class expr(AST): _attributes = _POS
class expr_context(AST): pass
class boolop(AST): pass
class operator(AST): pass
class unaryop(AST): pass
class cmpop(AST): pass
class excepthandler(AST): _attributes = _POS
def _make(base, table):
    for line in table.split(";"):
        name, _, fields = line.strip().partition(" "); globals()[name] = type(name, (base,), {"_fields": tuple(fields.split()), "__module__": "ast"})
_make(mod, "Module body type_ignores;Expression body")
_make(stmt, "FunctionDef name args body decorator_list returns type_comment type_params;ClassDef name bases keywords body decorator_list type_params;Return value;Delete targets;Assign targets value type_comment;AugAssign target op value;AnnAssign target annotation value simple;For target iter body orelse type_comment;While test body orelse;If test body orelse;With items body type_comment;Raise exc cause;Try body handlers orelse finalbody;Assert test msg;Import names;ImportFrom module names level;Global names;Nonlocal names;Expr value;Pass;Break;Continue")
_make(expr, "BoolOp op values;NamedExpr target value;BinOp left op right;UnaryOp op operand;Lambda args body;IfExp test body orelse;Dict keys values;Set elts;ListComp elt generators;SetComp elt generators;DictComp key value generators;GeneratorExp elt generators;Yield value;YieldFrom value;Compare left ops comparators;Call func args keywords;FormattedValue value conversion format_spec;JoinedStr values;Constant value kind;Attribute value attr ctx;Subscript value slice ctx;Starred value ctx;Name id ctx;List elts ctx;Tuple elts ctx;Slice lower upper step")
_make(expr_context, "Load;Store;Del"); _make(boolop, "And;Or"); _make(operator, "Add;Sub;Mult;MatMult;Div;Mod;Pow;LShift;RShift;BitOr;BitXor;BitAnd;FloorDiv"); _make(unaryop, "Invert;Not;UAdd;USub"); _make(cmpop, "Eq;NotEq;Lt;LtE;Gt;GtE;Is;IsNot;In;NotIn")
_make(excepthandler, "ExceptHandler type name body")
class arg(AST): _fields = ("arg", "annotation", "type_comment"); _attributes = _POS; type_comment = None
class arguments(AST): _fields = ("posonlyargs", "args", "vararg", "kwonlyargs", "kw_defaults", "kwarg", "defaults")
class keyword(AST): _fields = ("arg", "value"); _attributes = _POS
class alias(AST): _fields = ("name", "asname"); _attributes = _POS
class withitem(AST): _fields = ("context_expr", "optional_vars")
class comprehension(AST): _fields = ("target", "iter", "ifs", "is_async")
def _build(x):
    if type(x) is list: return [_build(y) for y in x]
    if type(x) is not tuple: return x
    kind, F, *at = x; n = globals()[kind].__new__(globals()[kind]); values = [_build(y) for y in F[1::2]]
    for k, v in zip(F[::2], values): setattr(n, k, v)
    if kind == "Constant" and n.kind == "Ellipsis": n.value = ...; n.kind = None
    if n._attributes and at[0] is not None:
        for k, v in zip(_POS, at): setattr(n, k, v)
    return n
def parse(source, filename="<unknown>", mode="exec", *, type_comments=False, feature_version=None):
    if isinstance(source, bytes): source = source.decode()
    if not isinstance(source, str): raise TypeError("compile() arg 1 must be a string, bytes or AST object")
    if mode not in ("exec", "eval"): raise ValueError("compile() mode must be 'exec', 'eval' or 'single'")
    return _build(_tree(source, filename, mode))
def literal_eval(s):
    if isinstance(s, str): return _lit(s.lstrip(" \t"))
    if isinstance(s, Expression): s = s.body
    if isinstance(s, Constant): return s.value
    if isinstance(s, Tuple): return tuple(literal_eval(x) for x in s.elts)
    if isinstance(s, List): return [literal_eval(x) for x in s.elts]
    if isinstance(s, Set): return {literal_eval(x) for x in s.elts}
    if isinstance(s, Dict): return {literal_eval(k): literal_eval(v) for k, v in zip(s.keys, s.values)}
    if isinstance(s, UnaryOp) and isinstance(s.op, (UAdd, USub)) and isinstance(s.operand, Constant): return +s.operand.value if isinstance(s.op, UAdd) else -s.operand.value
    raise ValueError("malformed node or string" + (f" on line {s.lineno}" if getattr(s, "lineno", None) else "") + f": {s!r}")
def iter_fields(node):
    for f in node._fields:
        try: yield f, getattr(node, f)
        except AttributeError: pass
def iter_child_nodes(node):
    for name, v in iter_fields(node):
        if isinstance(v, AST): yield v
        elif isinstance(v, list):
            for x in v:
                if isinstance(x, AST): yield x
def walk(node):
    todo = [node]
    while todo: n = todo.pop(0); todo.extend(iter_child_nodes(n)); yield n
def get_docstring(node, clean=True):
    if not isinstance(node, (FunctionDef, ClassDef, Module)): raise TypeError(f"{type(node).__name__!r} can't have docstrings")
    if not (node.body and isinstance(node.body[0], Expr) and isinstance(node.body[0].value, Constant) and isinstance(node.body[0].value.value, str)): return None
    import inspect
    text = node.body[0].value.value; return inspect.cleandoc(text) if clean and hasattr(inspect, "cleandoc") else text
def get_source_segment(source, node, *, padded=False):
    L = source.splitlines(keepends=True)[node.lineno - 1:node.end_lineno]; L[-1] = L[-1][:node.end_col_offset]; L[0] = L[0][node.col_offset:]; return "".join(L)
def dump(node, annotate_fields=True, include_attributes=False, *, indent=None):
    if not isinstance(node, AST): raise TypeError(f"expected AST, got {type(node).__name__!r}")
    if isinstance(indent, int): indent = " " * indent
    def go(n, lv):
        pre, sep = ("\n" + indent * (lv + 1), ",\n" + indent * (lv + 1)) if indent is not None else ("", ", ")
        if isinstance(n, AST):
            A = []; simple = True; named = annotate_fields
            for f, v in iter_fields(n):
                if v is None and f in ("kind", "type_comment", "returns", "annotation", "vararg", "kwarg", "asname", "value", "cause", "exc", "msg", "name", "type", "optional_vars", "format_spec", "lower", "upper", "step", "module") and not (f == "value" and isinstance(n, Constant)): named = True; continue
                t, s = go(v, lv + 1); simple = simple and s; A.append(f"{f}={t}" if named else t)
            if include_attributes:
                for f in n._attributes:
                    if hasattr(n, f): t, s = go(getattr(n, f), lv + 1); simple = simple and s; A.append(f"{f}={t}")
            if simple and len(A) <= 3: return f"{type(n).__name__}({', '.join(A)})", not A
            return f"{type(n).__name__}({pre}{sep.join(A)})", False
        if isinstance(n, list): return ("[]", True) if not n else (f"[{pre}{sep.join(go(x, lv + 1)[0] for x in n)}]", False)
        return repr(n), True
    return go(node, 0)[0]
class NodeVisitor:
    def visit(self, node): return getattr(self, "visit_" + type(node).__name__, self.generic_visit)(node)
    def generic_visit(self, node):
        for n in iter_child_nodes(node): self.visit(n)
`;
P.pprint = String.raw`
def _key(kv):
    k = kv[0]; return ("", k) if isinstance(k, (int, float)) else (str(type(k)), k) if isinstance(k, str) else (str(type(k)), repr(k))
def _one(o, sd):
    if type(o) is dict: return "{" + ", ".join(f"{_one(k, sd)}: {_one(v, sd)}" for k, v in (sorted(o.items(), key=_key) if sd else o.items())) + "}"
    if type(o) is list: return "[" + ", ".join(_one(x, sd) for x in o) + "]"
    if type(o) is tuple: return "(" + ", ".join(_one(x, sd) for x in o) + (",)" if len(o) == 1 else ")")
    if type(o) is set and o: return "{" + ", ".join(repr(x) for x in sorted(o, key=lambda x: _key((x, 0)))) + "}"
    return repr(o)
def _f(o, ind, width, sd, col, tail):
    s = _one(o, sd)
    if len(s) <= width - col - tail or type(o) not in (dict, list, tuple, set) or not o: return s
    pad = " " * (ind - 1); c = col + ind
    if type(o) is dict:
        items = sorted(o.items(), key=_key) if sd else list(o.items()); L = []
        for i, (k, v) in enumerate(items): r = _one(k, sd); L.append(f"{r}: " + _f(v, ind, width, sd, c + len(r) + 2, 1 if i < len(items) - 1 else tail + 1))
        return "{" + pad + (",\n" + " " * c).join(L) + "}"
    a, b = ("[", "]") if type(o) is list else ("(", ")") if type(o) is tuple else ("{", "}"); seq = sorted(o, key=lambda x: _key((x, 0))) if type(o) is set else o
    return a + pad + (",\n" + " " * c).join(_f(x, ind, width, sd, c, 1 if i < len(seq) - 1 else tail + 1) for i, x in enumerate(seq)) + b
def pformat(object, indent=1, width=80, depth=None, *, compact=False, sort_dicts=True, underscore_numbers=False): return _f(object, indent, width, sort_dicts, 0, 0)
def pprint(object, stream=None, indent=1, width=80, depth=None, *, compact=False, sort_dicts=True, underscore_numbers=False): print(pformat(object, indent, width, sort_dicts=sort_dicts), file=stream)
def pp(object, *a, sort_dicts=False, **k): pprint(object, *a, sort_dicts=sort_dicts, **k)
class PrettyPrinter:
    def __init__(self, indent=1, width=80, depth=None, stream=None, *, compact=False, sort_dicts=True, underscore_numbers=False): self.a = (indent, width); self.s = sort_dicts; self.f = stream
    def pprint(self, o): pprint(o, self.f, *self.a, sort_dicts=self.s)
    def pformat(self, o): return pformat(o, *self.a, sort_dicts=self.s)
`;
P.html = String.raw`
import re as _re
def escape(s, quote=True):
    s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return s.replace('"', "&quot;").replace("'", "&#x27;") if quote else s
_N = {"amp": "&", "lt": "<", "gt": ">", "quot": '"', "apos": "'", "nbsp": "\xa0", "copy": "\xa9", "euro": "\u20ac"}
def _u(m):
    t = m[1].rstrip(";")
    if t[0] != "#": return _N.get(t, m[0])
    return chr(int(t[2:], 16) if t[1] in "xX" else int(t[1:]))
def unescape(s): return _re.sub(r"&(#[0-9]+;?|#[xX][0-9a-fA-F]+;?|\w+;)", _u, s)
`;
P.this = 'print("This is a list of short rules by Tim Peters, called The Zen of Python.\\nThe real one has 19 lines. Two of them:\\n\\nReadability counts.\\nErrors should never pass silently.")\n';
P.uuid = String.raw`
import os as _os, hashlib as _h, builtins as _b
class UUID:
    def __init__(self, hex=None, bytes=None, int=None, version=None):
        if hex is not None:
            h = hex.replace("urn:", "").replace("uuid:", "").strip("{}").replace("-", "")
            if len(h) != 32: raise ValueError("badly formed hexadecimal UUID string")
            int = _b.int(h, 16)
        elif bytes is not None: int = _b.int.from_bytes(bytes, "big")
        if version is not None: int &= ~(0xc000 << 48); int |= 0x8000 << 48; int &= ~(0xf000 << 64); int |= version << 76
        self.int = int
    @property
    def hex(self): return "%032x" % self.int
    @property
    def bytes(self): return self.int.to_bytes(16, "big")
    @property
    def version(self): return (self.int >> 76) & 0xf
    def __str__(self): h = self.hex; return f"{h[:8]}-{h[8:12]}-{h[12:16]}-{h[16:20]}-{h[20:]}"
    def __repr__(self): return f"UUID({str(self)!r})"
    def __eq__(self, o): return isinstance(o, UUID) and self.int == o.int
    def __hash__(self): return hash(self.int)
def uuid4(): return UUID(bytes=_os.urandom(16), version=4)
def uuid1(node=None, clock_seq=None): return UUID(bytes=_os.urandom(16), version=1)
def uuid5(ns, name): return UUID(bytes=_h.sha1(ns.bytes + name.encode()).digest()[:16], version=5)
NAMESPACE_DNS = UUID("6ba7b810-9dad-11d1-80b4-00c04fd430c8"); NAMESPACE_URL = UUID("6ba7b811-9dad-11d1-80b4-00c04fd430c8")
`;
P.antigravity = 'print("The real Python opens a comic in your browser now. Here you stay on the ground.")\n'; P.__hello__ = 'def main(): print("Hello world!")\nif __name__ == "__main__": main()\n';
export default P;
