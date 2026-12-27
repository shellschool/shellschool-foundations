# At the prompt
## ver > Why Python
The program that runs Python is called the **interpreter**, and here it is the command `python3`. The version matters: Python 2 is long gone, and some features only exist in newer versions.
? Most commands tell their version with the same option.
? The option has two dashes and is the word version.
? Type `python3 --version`. It answers **3.12.3**.
~ ans 2: Python 2 ended in 2020 and is not on this server. Ask `python3 --version`.
~ ans 3.12: Nearly. The complete version has a third number.
## start > The Python prompt
Without a file name, `python3` starts a **prompt**. You type one line and Python answers at once. This is the best place to try things, because nothing can go wrong.
? Type `python3` and press Enter. The prompt changes to `>>>`.
? At `>>>`, type the sum like on a calculator.
? Type `python3`, then `17 + 25`.
! python3
! 17 + 25
~ cmd /^17 ?\+/: That is right for Python, but you are still in the shell. Start `python3` first, and look for `>>>`.
~ cmd /^python *$/: On this server the command has a 3 at the end: `python3`.
## power > Calculate and remember
Two stars mean "to the power of". Attackers think in such numbers: each more letter in a password multiplies the work by 26. Eight small letters look like a lot, but a fast computer tries them all in minutes.
? There are 26 letters, and 8 places. That is 26 times 26 times 26, eight times.
? "To the power of" is written with two stars.
? Type `26 ** 8`. It is **208827064576**, about 209 billion.
~ ans 208: Python writes `*` for times. For "to the power of" you need two stars: `26 ** 8`.
## var > Calculate and remember
A **variable** is a name for a value. With one equals sign you store something, and later you use the name instead. You do not have to say what kind of value it is.
? First the name, then an equals sign, then the value.
? `port = 22` prints nothing. That is normal. Then use the name.
? Type `port = 22`, and in the next line `port + 1`.
! port = 22
! port + 1
~ cmd /^port ?== ?22/: Two equals signs ask "is it the same?". One equals sign stores a value.
~ cmd /^22 ?= ?port/: The name stands on the left: `port = 22`.
## helpme > Getting help
Nobody knows every function by heart. `help()` shows what a function does and which **arguments** it takes. Professionals look things up all day.
? `help` is a function too, so it needs round brackets.
? Type `help(print)` and look for the word "between".
? The argument is **sep**, short for separator. `print("a", "b", sep="-")` gives `a-b`.
~ ans end: That one comes after the last value. You need the one between the values.
~ ans file: That one says where the text goes. Look for "between values".
~ ans separator: That is what it means. In Python, the name is shorter.
## leave > The Python prompt
At `>>>` Linux commands do not work, and at `$` Python does not. So always look at the prompt. To leave, you call a function, or press the same keys that close a shell.
? Type the word `exit` and see what Python tells you.
? It is a function: it needs brackets.
? Type `exit()`, or press Ctrl+D on an empty line.
! exit()
~ cmd /^(quit|exit|logout|bye)$/: Python tells you how: `exit()` with brackets, or Ctrl+D.
# Your own programs
## hello > Write a program
A **program** is a text file with lines of Python. In a program you need `print()` to show something. The file name ends in `.py`, so that people and editors know what is inside.
? Open the Code Editor with its blue icon. File, New File gives you an empty page.
? Text stands in quotes, and the quotes in brackets: `print("...")`. Ctrl+S saves the file.
? Write `print("Hello, Harbourline")`, save it as `hello.py`, and press the green arrow. Or type `python3 hello.py` in the terminal.
! cat > hello.py << 'EOF'
! print("Hello, Harbourline")
! EOF
! python3 hello.py
~ if failed(hello): Your program runs, but it prints something else. Compare it with `Hello, Harbourline`, comma included.
~ if exists(/home/learner/hello.py) && !pyran(hello.py): The file is there. Now run it: `python3 hello.py`.
~ cmd /^hello\.py/: The shell looks for a command with this name. Say who runs it: `python3 hello.py`.
~ cmd /^print/: That is Python. For this task the line belongs into a file: write it in the editor, save it as `hello.py` and run it.
## greet > Ask the user
`input()` shows a question, waits for a line, and gives it back to you. Store it under a name, or it is gone. The lab tests your program with other names than yours, so do not write a fixed name into it.
? You need two lines: one asks and stores the answer, the other one prints.
? The first line: `name = input("What is your name? ")`. The second uses `print` with the text, a comma, and `name` without quotes.
? Write `name = input("What is your name? ")` and below it `print("Welcome aboard,", name)`. Save it as `greet.py` and run it.
! cat > greet.py << 'EOF'
! name = input("What is your name? ")
! print("Welcome aboard,", name)
! EOF
! echo Prism | python3 greet.py
~ if pyLike(greet.py, /print\(.*["']name["']/): `"name"` in quotes prints the word name. Without quotes, Python takes the stored value.
~ if failed(greet, greets Lens Bright) && !failed(greet, greets Miso): It works for one name. Use what the person typed, not a fixed name.
~ if failed(greet): Look at Testing in the editor. It shows what your program printed and what was expected.
# When it breaks
## line > When it breaks
Somebody wrote `berth.py` in a hurry. The message that Python prints is called a **traceback**. It looks long, but it answers the two questions you have: what is wrong, and where.
? Run it: `python3 berth.py`. Read the last line first.
? The line above has the number. It begins with `File`.
? The traceback says `line` **4**, and it marks the place with `^^^`.
~ ans 5: Line 5 would be next, but the program never got there.
~ ans 2: Line 2 is where the right name is written. Python noticed the problem later.
## fix > When it breaks
The last line of the traceback even suggests the right name. Open the file in the editor: the editor marks the same place with a dotted line, before you run anything.
? Which name was given a value in line 2? Which one is used in line 4?
? One letter is missing in line 4.
? In line 4, change `shp` to `ship`. Save, and run it again.
! sed -i 's/shp/ship/' berth.py
! python3 berth.py
~ if pyLike(berth.py, /^shp\s*=/m): That works too, but then two names mean the same thing. Repair the name in line 4 instead.
~ if failed(berth) && pyran(berth.py): There is still something wrong. Read the last line of the message again.
## direct > Start it like a command
Shell scripts name their interpreter in the first line, and Python programs can do it too. After that, and with the right permission, nobody has to know in which language your tool is written.
? Three steps: the first line of the file, the permission to execute, then start it with `./`.
? The first line is `#!/usr/bin/env python3`. The permission: `chmod +x hello.py`.
? Put `#!/usr/bin/env python3` above your print line, then `chmod +x hello.py`, then `./hello.py`.
! sed -i '1i #!/usr/bin/env python3' hello.py
! chmod +x hello.py
! ./hello.py
~ cmd /^\.\/hello\.py/: "Permission denied" means the file is not executable: `chmod +x hello.py`. An odd syntax error means the first line is missing, so bash tries to read your Python.
~ if mode(/home/learner/hello.py, 755) && !pyLike(hello.py, /^#!/): It is executable now. The first line has to say who runs it: `#!/usr/bin/env python3`.
