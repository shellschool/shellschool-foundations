# Read
## lines > Read a file
`open()` gives you a file object, and `readlines()` makes a list of its lines. For small files that is the quickest way. For big ones you use a loop, which keeps only one line in memory.
? Start `python3`. The file name is text, so it stands in quotes.
? `open("logs/auth.log").readlines()` is a list. You know the function that counts.
? `len(open("logs/auth.log").readlines())` gives **13**.
~ ans 1271: That is the number of characters, or close to it. Count the lines: `readlines()`.
~ ans 12: Nearly. Let Python count, and do not start at zero.
## again > Read a file
A file object is like a finger in a book: it stays where you stopped. After reading everything it stands at the end. This surprises people who read a file once to count and a second time to search.
? Type the lines one after the other. The first number is the size of the file.
? What is left to read after you have read everything?
? The second `len(f.read())` gives **0**. `f.seek(0)` would go back to the beginning.
~ ans 98: That is the first number. Type `len(f.read())` once more.
## head > Arguments from the command line
Now a tool that takes the file name from the command line, as real tools do. `enumerate()` gives you the number together with each line. Do not read the whole file for five lines: leave the loop.
? `import sys`, then `sys.argv[1]` is the file name. Open it with `with`.
? `for number, line in enumerate(f, start=1):` counts from 1. When the number is over 5: `break`.
? Print with `print(f"{number}: {line.rstrip()}")`. The `rstrip()` removes the line end that is in the line already.
! cat > head.py << 'EOF'
! import sys
! 
! with open(sys.argv[1]) as f:
!     for number, line in enumerate(f, start=1):
!         if number > 5:
!             break
!         print(f"{number}: {line.rstrip()}")
! EOF
! python3 head.py logs/auth.log
~ if pyerrLike(/IndexError: list index out of range/) && pyran(head.py): You started it without a file name, so `sys.argv[1]` does not exist. Try `python3 head.py logs/auth.log`.
~ if pyLike(head.py, /\{line\}/) && failed(head): There are empty lines in between, because each line has its own line end. Use `line.rstrip()`.
~ if pyLike(head.py, /enumerate\(f\)/): It begins to count at 0. Write `enumerate(f, start=1)`.
~ if failed(head, a short file) && !failed(head, a long file): Your program needs five lines. Use a loop with `break`, then a shorter file works too.
# Write
## failed > Write a file
Taking out the interesting lines makes a small file that you can send to a colleague. You can open both files in one `with` line. Mode `"w"` begins a new file every time, so a second run does not double everything.
? You read from one file and write to another one, line by line.
? `with open(sys.argv[1]) as source, open("failed.txt", "w") as result:` opens both.
? In the loop: `if "Failed" in line:`, then `result.write(line)` and `count += 1`. After it, `print(count, "lines")`.
! cat > failed.py << 'EOF'
! import sys
! 
! count = 0
! with open(sys.argv[1]) as source, open("failed.txt", "w") as result:
!     for line in source:
!         if "Failed" in line:
!             result.write(line)
!             count += 1
! print(count, "lines")
! EOF
! python3 failed.py logs/auth.log
! cat failed.txt
~ if pyLike(failed.py, /open\(["']failed\.txt["'], ["']a["']\)/): With mode a, each run adds the same lines again. Use `"w"`.
~ if pyLike(failed.py, /write\(line \+/): The line has its line end already. `result.write(line)` is enough.
~ if pyerrLike(/not writable/): You opened the file for reading. Add the mode: `open("failed.txt", "w")`.
## journal > Write a file
A journal of what you did, and when, is worth gold after an incident. New entries go to the end, and the old ones must never disappear. That is what mode `"a"` is for, from the word append.
? Which mode adds at the end?
? `write()` does not make a line end. You have to add `"\n"`.
? `with open("journal.txt", "a") as f:` and below it `f.write(sys.argv[1] + "\n")`.
! cat > journal.py << 'EOF'
! import sys
! 
! with open("journal.txt", "a") as f:
!     f.write(sys.argv[1] + "\n")
! EOF
! python3 journal.py "replaced the disk in backup01"
! cat journal.txt
~ if pyLike(journal.py, /["']w["']/): Mode w has emptied the file. Everything from before is gone. Use `"a"`.
~ if failed(journal) && !pyLike(journal.py, /\\n|print\(/): All entries stand in one line. Add `"\n"` at the end.
## conf > Settings files
Most Linux programs keep their settings in small text files. You will read such files to check whether a server is set up safely. The trick is to be generous with spaces and strict with everything else.
? Go through the lines. Three kinds: empty, comment, setting.
? `line = line.strip()`, then `continue` when the line is empty or starts with `#`. Cut the others at the first `=`.
? `key, value = line.split("=", 1)`, and when `key.strip()` is `sys.argv[2]`, print `value.strip()`.
! cat > conf.py << 'EOF'
! import sys
! from pathlib import Path
! 
! wanted = sys.argv[2]
! for line in Path(sys.argv[1]).read_text().splitlines():
!     line = line.strip()
!     if not line or line.startswith("#"):
!         continue
!     key, value = line.split("=", 1)
!     if key.strip() == wanted:
!         print(value.strip())
! EOF
! python3 conf.py ship.conf port
~ if failed(conf, an equals sign in the value): `split("=")` cuts everywhere. Write `split("=", 1)`, then it cuts once.
~ if failed(conf, comments and empty lines) && pyerrLike(/not enough values to unpack/): An empty line has no equals sign. Skip it before you cut.
~ if pyLike(conf.py, /if line\[0\]/): An empty line has no first character. Ask `if not line or line.startswith("#")`.
# When files are difficult
## show > Paths with pathlib
A traceback is for the person who wrote the program. The person who uses it needs one clear sentence. And the shell needs an exit code that is not 0, so that a script can notice that something went wrong.
? Before you open the file, ask whether it is there. `Path(...)` has a method for that.
? `sys.exit("some text")` prints to the error output and ends with code 1.
? `path = Path(sys.argv[1])`, then `if not path.exists():` with `sys.exit(f"no such file: {path}")`, then print `path.read_text()`.
! python3 show.py nowhere.txt
! cat > show.py << 'EOF'
! # Prints a file. Usage: python3 show.py FILE
! import sys
! from pathlib import Path
! 
! path = Path(sys.argv[1])
! if not path.exists():
!     sys.exit(f"no such file: {path}")
! print(path.read_text(), end="")
! EOF
! python3 show.py nowhere.txt
~ if failed(show, a missing file) && pyLike(show.py, /print\(f?["']no such file/): The sentence is right, but the program ends with code 0, as if all was well. Use `sys.exit(...)` instead of `print(...)`.
~ if pyerrLike(/name 'Path' is not defined/): Get it first: `from pathlib import Path`.
## latin > When the file is not text as you know it
In 1998 nobody at the harbour had heard of UTF-8. The error names the byte that does not fit: `0xf6`. In the encoding latin-1 this byte is a letter. `open()` takes the encoding as a named argument.
? Try `open("logs/crew.txt").read()` first and read the last line of the error.
? Add an argument: `encoding=` with the name of the old Western European encoding.
? `open("logs/crew.txt", encoding="latin-1").read()`. On crane 1 works **Nöbbel Flürk** (you may type oe and ue).
~ ans j: With the right encoding, you see the complete name. Try `encoding="latin-1"`.
~ ans zwoë quill: That is crane 2. Who is on crane 1?
## biggest > Paths with pathlib
A full disk is a common reason why servers stop, and the first question is always: which file is it? `rglob()` walks through a folder and everything below. This is `find`, in one line of Python.
? Collect all files first: `Path(sys.argv[1]).rglob("*")`. This gives folders too, so ask for `is_file()`.
? `max()` takes a `key`, like `sorted()`. The size is `p.stat().st_size`.
? `top = max(files, key=lambda p: p.stat().st_size)`, then `print(top.name, top.stat().st_size)`.
! cat > biggest.py << 'EOF'
! import sys
! from pathlib import Path
! 
! files = [p for p in Path(sys.argv[1]).rglob("*") if p.is_file()]
! top = max(files, key=lambda p: p.stat().st_size)
! print(top.name, top.stat().st_size)
! EOF
! python3 biggest.py archive
~ if failed(biggest, the archive) && pyLike(biggest.py, /\.glob\(|iterdir\(/): The biggest file lies in a folder below. `rglob` looks there too.
~ if pyLike(biggest.py, /print\(top, /): Print only the name: `top.name`.
~ if pyLike(biggest.py, /max\(files\)/): That is the last name in the alphabet. Tell `max` what to compare: `key=lambda p: p.stat().st_size`.
## lower > Paths with pathlib
On Linux, `crane.LOG` and `crane.log` are two names, and a search for `*.log` misses the first one. So a rule for names is more than tidiness. Before you rename for real, let the program print what it would do.
? `rglob("*.LOG")` finds the files, also below. Each one is a `Path`.
? `path.with_suffix(".log")` gives you the new path. It does not rename anything yet.
? In the loop: `path.rename(path.with_suffix(".log"))`. Then run `python3 lower.py archive`.
! cat > lower.py << 'EOF'
! import sys
! from pathlib import Path
! 
! for path in Path(sys.argv[1]).rglob("*.LOG"):
!     path.rename(path.with_suffix(".log"))
! EOF
! python3 lower.py archive
! ls -R archive
~ if passes(lower) && exists(/home/learner/archive/GATE.LOG): The tests pass. Now run it on the real folder: `python3 lower.py archive`.
~ if pyLike(lower.py, /with_suffix\(["']log["']\)/): The ending needs its point: `with_suffix(".log")`.
~ if failed(lower) && pyLike(lower.py, /\.glob\(/): `glob` stays in the first folder. `rglob` goes into those below.
# The way out of the folder
## steal > The way out of the folder
Look at `serve.py` as an attacker would: a name comes from outside and is glued to a folder. What if the name is not only a name? This hole is called **path traversal**. Try it on this program, which is yours, and never on a website of somebody else.
? Two points mean "one folder up", in Python too.
? From `public`, one folder up is your home. From there it goes down into `private`.
? `python3 serve.py ../private/salaries.txt`.
! python3 serve.py menu.txt
! python3 serve.py ../private/salaries.txt
~ cmd /serve\.py private\//: The program looks for `public/private/salaries.txt`. You have to leave `public` first: `../`.
~ cmd /^cat .*salaries/: You may read your own file, of course. Can a visitor make `serve.py` print it?
## serve > The way out of the folder
Do not try to clean the name. Work out where the path really leads, and then ask one question: is this place inside of the folder? `resolve()` removes every `..` and follows links, and `is_relative_to()` answers.
? Make a `Path` of the folder, join the name with `/`, and call `resolve()` on the result.
? `if not path.is_relative_to(public):` is the question. If the answer is no, leave with `sys.exit("not allowed")`.
? `public = Path("/home/learner/public").resolve()`, `path = (public / sys.argv[1]).resolve()`, then the question, then print `path.read_text()`.
! cat > serve.py << 'EOF'
! # Gives visitors a file from the folder public. Usage: python3 serve.py NAME
! import sys
! from pathlib import Path
! 
! public = Path("/home/learner/public").resolve()
! path = (public / sys.argv[1]).resolve()
! if not path.is_relative_to(public):
!     sys.exit("not allowed")
! print(path.read_text(), end="")
! EOF
! python3 serve.py menu.txt
! python3 serve.py ../private/salaries.txt
~ if pyLike(serve.py, /replace\(["']\.\.\/?["']/): Removing the points is not enough: `....//` turns into `../`. Check where the path leads instead.
~ if failed(serve, a neighbour with a similar name): `/home/learner/public2` begins with `/home/learner/public` too. Compare paths with `is_relative_to`, not text with `startswith`.
~ if failed(serve, a detour that stays inside): `tides/../menu.txt` is harmless. Do not forbid the two points, check the result.
~ if failed(serve, a complete path): A name that begins with `/` throws the folder away. Check the finished path.
