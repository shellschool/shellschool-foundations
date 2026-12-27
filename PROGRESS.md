# Module 06, Python: progress
**Kit** `src/kits/python`: lex, parse, compile (bytecode), vm, obj, num, ops, fmt, types, tb (tracebacks) = the language. builtins.js = built-in functions. io.js = files. host.js = one running Python (class Proc: sys, import, stdin/stdout, exit). proc.js = import Proc from here.
`lib/`: kit.js (helpers), base.js (math, time, itertools, random core, copy, traceback...), re.js + regex.js (own engine with a step limit), data.js (json, base64, struct, hashlib, csv core), hashes.js, osys.js (os, glob, subprocess core...), py.js + py2.js (modules written in Python, hidden from tracebacks), net.js (socket, http).
**Compare with real Python 3.12**: `/root/.local/bin/python3.12` (from `uv python install 3.12`). `node --max-old-space-size=1200 tests/mods/python/run.mjs [--real] [file]`; programs in tests/mods/python/*.txt. Own scratch: /tmp/py06/cmp.sh file.py
## Done
- simulator: language, library, prompt, pdb, pip and venv (packages follow the active environment), editor with debugger and tests, network with pages, logins and cookies
- labs 01 to 16, each played at desktop size, rabbit holes opened
## Next
1. whole module at laptop, tablet, phone; look at screenshots; 20 odd inputs per tool
2. final report
## Decisions
- standard library is our own code, not copied from CPython
- checks: tests of a program (inputs, expected output) run in a copy of the computer
- 16 labs and not 15: sockets and web requests, and tools and tests, need a lab each
