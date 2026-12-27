# Modules and environments

Do not write what others have written well. Use the standard library, split your own code into modules, and install packages from the internet without breaking your system or trusting a stranger.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/08-modules-and-environments) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The standard library

### 1. Modules are files. In which file does Python find the module `random`? Print `random.__file__`

`import` sounds like magic, but it only looks for a file and runs it. The variable `__file__` of a module says which file it was. This is the first thing to check when a module behaves strangely.

- Start `python3` and import the module first.
- Then type `random.__file__`, with two underscores on each side.

**Answer:** `/usr/lib/python3.12/random.py`

### 2. Run `pin.py` a few times. Which PIN does every new colleague get?

Somebody fixed the start value of the random numbers, perhaps for a test, and forgot it there. Since then every colleague has had the same PIN. Even without this line, `random` is the wrong module for secrets.

- Run `python3 pin.py` two or three times.
- Look at the number. Does it change?

**Answer:** `7987`

### 3. Write `newpass.py LENGTH`: it prints a password of letters and digits, made with the module `secrets`

Now do it right. `secrets` asks the operating system for random numbers that nobody can predict. A password from a program like this, kept in a password manager, beats everything that a person can invent.

```
cat > newpass.py << 'EOF'
import secrets
import string
import sys

signs = string.ascii_letters + string.digits
print("".join(secrets.choice(signs) for _ in range(int(sys.argv[1]))))
EOF
python3 newpass.py 20
```

### 4. `game/dice.py` worked yesterday. Today it says that `random` has no `randint`. Find the reason and remove it

The program did not change, and Python did not change. But the folder did. Python looks next to the program first, so a file with the name of a module wins against the real one. Attackers have used this on purpose, too.

```
python3 game/dice.py
ls -l game
mv game/random.py game/ideas.txt
python3 game/dice.py
```

## Your own package

### 5. Make a package `tools` with a module `clean.py`. Its function `tidy(text)` removes the space around a text and gives back small letters. Then run `use.py`

As soon as you copy a function from one program into another, put it into a module. Then a repair helps all programs at once. `use.py` is waiting for a folder `tools` with a file `clean.py` inside.

```
mkdir tools
touch tools/__init__.py
printf 'def tidy(text):\n    return text.strip().lower()\n' > tools/clean.py
python3 use.py
```

## Packages from others

### 6. Try to install `requests` for the whole server with `pip3 install requests`, and read why it refuses

Parts of Ubuntu itself are written in Python. If you replaced one of their packages, tools of the system could break. So the system refuses, and the message even says what to do instead. Always read such messages to the end.

```
pip3 install requests
```

### 7. Go into the folder `app` and make a virtual environment there with the name `.venv`

A **virtual environment** is a folder in your project with its own packages. Whatever you install there does not touch the system or your other projects. The usual name is `.venv`.

```
cd ~/app
python3 -m venv .venv
```

### 8. Activate it. Then ask `which python3`: the answer must be inside of `.venv`

Activating only changes the variable `PATH`: the shell finds the Python of the environment first. You see it in front of your prompt. The script changes your own shell, so you must load it with `source` and not start it.

```
source .venv/bin/activate
which python3
```

### 9. Read `requirements.txt` before you install anything. One package has a name that is nearly right. Which one?

Two letters make the difference between a well-known package and one of a stranger. The code of a package can run during the installation, with your rights. This trick is called **typosquatting**, and it works because nobody reads carefully.

- `cat requirements.txt`. Two names. Say them letter by letter.
- One of them is written the British way. The authors of the real one spell it differently.

**Answer:** `colourama`

### 10. Correct the name and install everything from `requirements.txt` into the environment

With `-r`, pip reads the list. It also fetches what these packages need themselves. That is why two lines become more than two packages. Each one is code that you trust.

```
sed -i 's/colourama/colorama/' requirements.txt
pip install -r requirements.txt
```

### 11. Run `report.py` with the packages of the environment

The same program can give different results with different packages. This one prints the version it uses, so you can see that the Python of your environment is at work. "It works on my computer" is often a story about versions.

```
python3 report.py
```

### 12. Write the exact versions of all installed packages into `requirements.txt`

You wrote two names, but six packages are installed. If you want the same result next year, write all of them down with their versions. Then a colleague gets exactly what you have tested.

```
pip freeze > requirements.txt
cat requirements.txt
```

### 13. Leave the environment. Which version of `requests` does the system have?

Outside, the server still has its old version, and nothing of your work has touched it. When a scanner reports an outdated package, always ask: in which environment?

- One word leaves the environment.
- `deactivate`, then `pip3 show requests`.

**Answer:** `2.31.0`
