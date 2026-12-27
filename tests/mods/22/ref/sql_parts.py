from psycopg import sql
S=sql
q=S.SQL('SELECT {} FROM {t} ORDER BY {} , {l} {p}').format(S.Identifier('a"b'),S.Identifier('s','x'),t=S.Identifier('t'),l=S.Literal("o'n"),p=S.Placeholder('k')); print(q.as_string(None)); print(q)
print(S.SQL(', ').join([S.Identifier('a'),S.Identifier('b')]).as_string(None), (S.SQL('a ')+S.Literal(None)+S.Literal(True)+S.Literal(-3)+S.Placeholder()).as_string(None))
print(S.SQL("x {0} {1} {0}").format(1,"b\\c").as_string(None))
for f in (lambda:S.SQL(3),lambda:S.Identifier(),lambda:S.SQL("{:x}").format(1),lambda:S.SQL("{0}{}").format(1,2)):
    try: f()
    except Exception as e: print(type(e).__name__,e)
