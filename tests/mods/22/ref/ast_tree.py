import ast
src = '''"""doc"""
import os, a.b as c
from . import x as y
from flask import Flask
@app.get("/x")
@login_required
def f(a, /, b: int = 1, *c, d, e=2.5, **k) -> str:
    "text"
    x = y = [1, "a", b"b", None, True, ...]
    x[1:2], z.q = {**a, "k": 1}, {1, 2}
    for i, j in range(3):
        if i < j <= 3 and not i or -j: continue
        else: break
    while x: x += 1
    with open(f"a{b!r:>{w}}c") as g, h: pass
    try: raise ValueError("x") from e
    except (A, B) as e: del a, b
    except C: pass
    else: assert a, "m"
    finally: global q
    v: int = lambda x, *y: x if y else (yield)
    return [x for x in y if x], {a: b for a in c}, (n for n in m), f(*a, k=1, **b), (w := 3)
class K(Base, metaclass=M):
    pass
'''
def show(n):
    if isinstance(n, ast.AST): return type(n).__name__ + "(" + ", ".join(f"{k}={show(getattr(n, k, None))}" for k in n._fields if k != "type_ignores" and not (k in ("type_params",))) + ")" + (f"@{n.lineno}:{n.col_offset}" if isinstance(n, (ast.stmt, ast.expr)) and not isinstance(n, (ast.Constant, ast.JoinedStr)) else "")
    if isinstance(n, list): return "[" + ", ".join(show(x) for x in n) + "]"
    return repr(n)
for s in ast.parse(src).body:
    for t in (s.body if isinstance(s, ast.FunctionDef) else [s]): print(show(t))
f = ast.parse(src).body[4]
print(f.name, [show(d) for d in f.decorator_list], show(f.args), show(f.returns), ast.get_docstring(f), ast.get_docstring(ast.parse(src)))
print(show(ast.parse("12 * 4", mode="eval")), sorted({type(n).__name__ for n in ast.walk(ast.parse(src))}))
for bad in ("12 *", "a b"):
    try: ast.parse(bad, mode="eval")
    except SyntaxError as e: print(type(e).__name__, e.msg)
print(ast.literal_eval("[1, -2, {'a': (1,)}]"), ast.literal_eval(ast.parse("(1, 'x')", mode="eval")))
try: ast.literal_eval("12 * 4")
except ValueError as e: print(str(e)[:40])
class V(ast.NodeVisitor):
    def visit_Call(self, n): print("call", ast.get_source_segment(src, n.func)); self.generic_visit(n)
V().visit(ast.parse(src))
print(isinstance(ast.Add(), ast.operator), ast.Constant(value=3).value, ast.Constant.__name__, ast.Name("a", ast.Load()).id)
