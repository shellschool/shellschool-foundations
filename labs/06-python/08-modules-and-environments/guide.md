# The standard library
## file > What import does
`import` sounds like magic, but it only looks for a file and runs it. The variable `__file__` of a module says which file it was. This is the first thing to check when a module behaves strangely.
? Start `python3` and import the module first.
? Then type `random.__file__`, with two underscores on each side.
? It is **/usr/lib/python3.12/random.py**.
~ ans random.py: Nearly. The complete path, please.
~ ans /usr/lib/python3.12: That is the folder. The path ends with the name of the file.
## seed > Random is not random
Somebody fixed the start value of the random numbers, perhaps for a test, and forgot it there. Since then every colleague has had the same PIN. Even without this line, `random` is the wrong module for secrets.
? Run `python3 pin.py` two or three times.
? Look at the number. Does it change?
? `random.seed(1991)` makes it the same every time: **7987**.
~ ans 1991: That is the seed in the program. Which PIN does it print?
## newpass > Random is not random
Now do it right. `secrets` asks the operating system for random numbers that nobody can predict. A password from a program like this, kept in a password manager, beats everything that a person can invent.
? You need all allowed characters in one text, and then one random choice per place.
? `string.ascii_letters + string.digits` is the text. `secrets.choice(signs)` picks one. `"".join(...)` glues them together.
? `print("".join(secrets.choice(signs) for _ in range(int(sys.argv[1]))))`, with `import secrets, string, sys` at the top.
! cat > newpass.py << 'EOF'
! import secrets
! import string
! import sys
! 
! signs = string.ascii_letters + string.digits
! print("".join(secrets.choice(signs) for _ in range(int(sys.argv[1]))))
! EOF
! python3 newpass.py 20
~ if passes(newpass) && pyLike(newpass.py, /random\.(choice|randint|sample)/): The length is right, but `random` can be predicted. Take `secrets.choice`.
~ if pyerrLike(/IndexError: list index out of range/) && pyran(newpass.py): It needs a length: `python3 newpass.py 20`.
~ if pyLike(newpass.py, /range\(sys\.argv/): Arguments are text. Write `int(sys.argv[1])`.
## shadow > What import does
The program did not change, and Python did not change. But the folder did. Python looks next to the program first, so a file with the name of a module wins against the real one. Attackers have used this on purpose, too.
? Which files are in `game`? Look at their dates.
? `random.py` in this folder is not the module, but the notes of Marble.
? Rename it: `mv game/random.py game/ideas.txt`. Then `python3 game/dice.py`.
! python3 game/dice.py
! ls -l game
! mv game/random.py game/ideas.txt
! python3 game/dice.py
~ if gone(/home/learner/game/random.py) && !passes(dice): The file is gone. Now run `python3 game/dice.py`.
~ cmd /^cat game\/dice\.py/: This file is fine. What else is in the folder?
# Your own package
## use > Your own package
As soon as you copy a function from one program into another, put it into a module. Then a repair helps all programs at once. `use.py` is waiting for a folder `tools` with a file `clean.py` inside.
? First the folder: `mkdir tools`. Then an empty file: `touch tools/__init__.py`.
? In `tools/clean.py` you define the function `tidy(text)`. The two methods are `strip()` and `lower()`.
? `def tidy(text):` with `return text.strip().lower()`. Then `python3 use.py`.
! mkdir tools
! touch tools/__init__.py
! printf 'def tidy(text):\n    return text.strip().lower()\n' > tools/clean.py
! python3 use.py
~ if exists(/home/learner/clean.py): `clean.py` lies in your home. `tools.clean` means: in the folder `tools`.
~ if exists(/home/learner/tools/clean.py) && !tested(use): Now run `python3 use.py`.
~ if pyerrLike(/cannot import name 'tidy'/) && failed(use): Python found the file, but no function `tidy` in it. Check the name after `def`, and whether the file is saved.
# Packages from others
## managed > Packages from the internet
Parts of Ubuntu itself are written in Python. If you replaced one of their packages, tools of the system could break. So the system refuses, and the message even says what to do instead. Always read such messages to the end.
? Type the command from the task, without sudo.
? `pip3 install requests`. The first line of the answer begins with `error:`.
? The error is the goal here: `externally-managed-environment`. The solution is in the text: a virtual environment.
! pip3 install requests
~ cmd /sudo pip/: Never with sudo: then code of a stranger runs as root. Try it without.
~ cmd /break-system-packages/: The name of this option is a warning. Better use an environment, as in the next task.
## venv > Virtual environments
A **virtual environment** is a folder in your project with its own packages. Whatever you install there does not touch the system or your other projects. The usual name is `.venv`.
? First go into the folder of the project: `cd app`.
? Python has a module that makes environments. You start modules with `-m`.
? `python3 -m venv .venv`.
! cd ~/app
! python3 -m venv .venv
~ if exists(/home/learner/.venv/bin/python): You made it in your home. The project is in `app`: `cd ~/app`, then once more.
~ cmd /^python3 venv/: venv is a module. Start it with `-m`: `python3 -m venv .venv`.
## active > Virtual environments
Activating only changes the variable `PATH`: the shell finds the Python of the environment first. You see it in front of your prompt. The script changes your own shell, so you must load it with `source` and not start it.
? The script is `.venv/bin/activate`.
? `source .venv/bin/activate`. Then ask the shell which `python3` it takes.
? `source .venv/bin/activate`, then `which python3`.
! source .venv/bin/activate
! which python3
~ cmd /^(\.\/)?\.venv\/bin\/activate/: Started like this, it would change a shell of its own and end. Load it into yours: `source .venv/bin/activate`.
~ cmd /^which python3?$/: If the answer is `/usr/bin/python3`, the environment is not active yet.
## typo > Whom do you trust?
Two letters make the difference between a well-known package and one of a stranger. The code of a package can run during the installation, with your rights. This trick is called **typosquatting**, and it works because nobody reads carefully.
? `cat requirements.txt`. Two names. Say them letter by letter.
? One of them is written the British way. The authors of the real one spell it differently.
? The real package is `colorama`. The list has **colourama**.
~ ans requests: That one is right. Look at the other one.
~ ans colorama: That is the right name. How is it written in the file?
## install > Lists of requirements
With `-r`, pip reads the list. It also fetches what these packages need themselves. That is why two lines become more than two packages. Each one is code that you trust.
? Correct the file first, in the editor or with `sed`.
? `pip install -r requirements.txt`, while the environment is active.
? `sed -i 's/colourama/colorama/' requirements.txt`, then `pip install -r requirements.txt`.
! sed -i 's/colourama/colorama/' requirements.txt
! pip install -r requirements.txt
~ cmd /^pip3? install -r/: If pip finds no version of `colourama`, be glad: here nobody has taken the name. Correct it in the file.
~ cmd /^pip3? install requirements\.txt/: That looks for a package called requirements.txt. Add `-r`.
## run > Virtual environments
The same program can give different results with different packages. This one prints the version it uses, so you can see that the Python of your environment is at work. "It works on my computer" is often a story about versions.
? The environment is still active, so a normal start is enough.
? `python3 report.py`, in the folder `app`.
? It should print `requests 2.32.3`. If it says 2.31.0, activate the environment first.
! python3 report.py
~ cmd /report\.py/: If the version is 2.31.0, the system's Python has answered. `source .venv/bin/activate` first.
## freeze > Lists of requirements
You wrote two names, but six packages are installed. If you want the same result next year, write all of them down with their versions. Then a colleague gets exactly what you have tested.
? pip has a command that prints the installed packages in the right format.
? It is `pip freeze`. Send its output into the file with `>`.
? `pip freeze > requirements.txt`, then look at it with `cat requirements.txt`.
! pip freeze > requirements.txt
! cat requirements.txt
~ cmd /^pip3? list ?>/: `pip list` makes a table for people. For the file you need `pip freeze`.
~ cmd /^pip3? freeze\s*$/: That is the right list. Now send it into the file: `pip freeze > requirements.txt`.
## system > Virtual environments
Outside, the server still has its old version, and nothing of your work has touched it. When a scanner reports an outdated package, always ask: in which environment?
? One word leaves the environment.
? `deactivate`, then `pip3 show requests`.
? The line `Version:` says **2.31.0**.
~ ans 2.32.3: That is the one in your environment. Type `deactivate` first.
