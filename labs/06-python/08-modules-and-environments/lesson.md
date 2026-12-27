# Modules and environments

## What you'll learn
- What happens at `import`, and where Python looks
- Which modules of the standard library you will need
- How to put your own code into a package
- How to install packages without harm to your system
- How attackers use packages, and what to check

## What import does
A **module** is a file with Python code. `import json` looks for the file, runs it once, and gives you its content under the name `json`.

| You write | You use |
|---|---|
| `import math` | `math.sqrt(2)` |
| `from math import sqrt` | `sqrt(2)` |
| `import datetime as dt` | `dt.date.today()` |
| `from math import *` | Everything, without a name in front. Avoid it: nobody sees where a name comes from |

Python looks in the folders of the list `sys.path`, one after the other:

1. The folder of the program that you started
2. The standard library, here `/usr/lib/python3.12`
3. Installed packages, in `site-packages` or `dist-packages`

The first hit wins. `json.__file__` shows which file it was. If nothing fits: `ModuleNotFoundError`.

### The trap of the same name
Because your own folder comes first, a file with the name `json.py` hides the real module `json`. The message sounds strange: `module 'json' has no attribute 'loads'`. When a module seems to have lost its functions, look for a file with its name next to your program.

After an import you see a folder `__pycache__`. Python keeps the translated modules there. You may delete it at any time.

## The standard library
Python comes with about 200 modules. They need no installation. These you will meet in this course:

| Module | For |
|---|---|
| `sys`, `os`, `pathlib` | Arguments, the system, files |
| `re`, `json`, `csv` | Search text, read and write data |
| `datetime`, `time` | Date and time |
| `collections` | `Counter` and other helpers |
| `hashlib`, `base64`, `secrets` | Checksums, encodings, secure random values |
| `socket`, `urllib`, `ipaddress` | The network |
| `argparse`, `logging`, `unittest` | Command-line tools, messages, tests |
| `subprocess` | Start other programs |

## Random is not random
`random` uses a formula. From one start value, the **seed**, it always gives the same row of numbers:

```
>>> import random
>>> random.seed(7); random.randint(1, 100)
42
>>> random.seed(7); random.randint(1, 100)
42
```

That is good for games and tests. For anything secret it is a hole, number CWE-338: who knows the seed, or has seen enough numbers, knows the next ones too. For passwords, tokens and keys use **secrets**, which asks the operating system:

| You write | You get |
|---|---|
| `secrets.choice(signs)` | One entry of a text or a list |
| `secrets.token_hex(16)` | 32 hexadecimal digits |
| `secrets.token_urlsafe(24)` | Text that fits into a web address |
| `secrets.randbelow(10)` | A number from 0 to 9 |

`string.ascii_letters` and `string.digits` from the module `string` save you typing the alphabet.

## Your own package
A **package** is a folder with modules. An empty file `__init__.py` marks it.

```
report.py
harbour/
    __init__.py
    tides.py        def high_tide(day): ...
    ships.py
```

`report.py` can then say `from harbour.tides import high_tide`. The point stands for the folder.

## Packages from the internet
Everybody can publish a package on the **Python Package Index**, short PyPI, at pypi.org. There are more than 600,000. The program `pip` installs them.

On Debian and Ubuntu, `pip3 install` for the whole system is refused: `error: externally-managed-environment`. Parts of the system are written in Python and need their own versions. Do not force it with `--break-system-packages`. Use an environment.

## Virtual environments
A **virtual environment** is a folder with a Python of its own and its own packages. Make one for each project.

| Step | Command |
|---|---|
| Make it | `python3 -m venv .venv` |
| Enter it | `source .venv/bin/activate` |
| See which Python is active | `which python3` |
| Install something | `pip install rich` |
| Leave it | `deactivate` |
| Remove it | Delete the folder `.venv` |

While it is active, its name stands in front of your prompt: `(.venv)`. Activating only puts `.venv/bin` in front of your `PATH`. So `.venv/bin/python tool.py` works too, without activating. That is useful for cron. On Windows the command is `.venv\Scripts\activate`.

## Lists of requirements
The file `requirements.txt` names what a project needs, one package per line. `rich==13.9.4` is a fixed version. This is called **pinning**.

| Command | Does |
|---|---|
| `pip install -r requirements.txt` | Installs everything on the list |
| `pip freeze > requirements.txt` | Writes down what is installed now, with exact versions |
| `pip list`, `pip show rich` | What is there? Details |

`pip freeze` also shows the packages that came along because another one needs them.

## Whom do you trust?
`pip install` downloads code of a stranger, and this code may run while it is installed. It runs with your rights. Attackers know this:

- **Typosquatting**: they publish harmful packages under names that people mistype. A missing letter, a British spelling, a dash too many.
- **Stolen accounts**: a good package gets a bad new version.
- **Confusion**: a public package gets the same name as an internal one of your company.

All of this belongs to **supply chain attacks**. In MITRE ATT&CK it is T1195. Before you install:

1. Read the name letter by letter. Copy it from the official documentation.
2. Look at the page on pypi.org: how old, how many versions, which source code?
3. Pin the version. With `pip install --require-hashes` pip compares checksums, too.
4. Install in a virtual environment, never as root.

## What is different here
This simulation knows a small part of the index. Only `requests` really works after the installation. The other packages can be installed and listed, but they are empty.

## Walkthrough
1. `python3 -c 'import random; print(random.__file__)'`
2. `python3 pin.py`: always 7987
3. `newpass.py`: `"".join(secrets.choice(signs) for _ in range(...))`
4. `mv game/random.py game/ideas.txt`
5. `mkdir tools`, an empty `tools/__init__.py`, and `tidy()` in `tools/clean.py`
6. `pip3 install requests`: refused
7. `cd app`, `python3 -m venv .venv`
8. `source .venv/bin/activate`, `which python3`
9. The wrong name is `colourama`
10. `colorama==0.4.6`, then `pip install -r requirements.txt`
11. `python3 report.py`
12. `pip freeze > requirements.txt`
13. `deactivate`, `pip3 show requests`: 2.31.0

## Further reading
- [Modules, in the Python Tutorial](https://docs.python.org/3.12/tutorial/modules.html)
- [Virtual environments and packages](https://docs.python.org/3.12/tutorial/venv.html)
- [secrets: secure random numbers](https://docs.python.org/3.12/library/secrets.html)
- [MITRE ATT&CK T1195.001: dependencies and development tools](https://attack.mitre.org/techniques/T1195/001/)
