# Module 06, Python: progress
**Kit** `src/kits/python`: lex, parse, compile (bytecode), vm, obj, num, ops, fmt, types, tb (tracebacks) = the language. builtins.js = built-in functions. io.js = files. host.js = one running Python (class Proc: sys, import, stdin/stdout, exit). proc.js = import Proc from here.
`lib/`: kit.js (helpers), base.js (math, time, itertools, random core, copy, traceback...), re.js + regex.js (own engine with a step limit), data.js (json, base64, struct, hashlib, csv core), hashes.js, osys.js (os, glob, subprocess core...), py.js + py2.js (modules written in Python, hidden from tracebacks), net.js (socket, http).
**Compare with real Python 3.12**: `/root/.local/bin/python3.12` (from `uv python install 3.12`). `node --max-old-space-size=1200 tests/mods/python/run.mjs [--real] [file]`; programs in tests/mods/python/*.txt. Own scratch: /tmp/py06/cmp.sh file.py
## Done
- language, built-ins, syntax errors, tracebacks (291 error programs compared), re, itertools, json etc. in JS
## Next
1. py.js, py2.js (argparse, datetime, pathlib, logging, unittest, ipaddress), net.js
2. index.js of the kit: command python3, prompt (>>>), help(), code editor with Run/Tests, conditions for lab.yaml
3. labs 01 to 15, by-hand tests, rabbit holes
## Decisions
- standard library is our own code, not copied from CPython
- checks: tests of a program (inputs, expected output) run in a copy of the computer
