# Your first program

Talk to Python at its prompt, write a program in the editor, run it, and learn to read the message when it breaks.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/01-first-program) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## At the prompt

### 1. Which version of Python is on this server?

The program that runs Python is called the **interpreter**, and here it is the command `python3`. The version matters: Python 2 is long gone, and some features only exist in newer versions.

- Most commands tell their version with the same option.
- The option has two dashes and is the word version.

**Answer:** `3.12.3`

### 2. Start Python in the terminal and add 17 and 25

Without a file name, `python3` starts a **prompt**. You type one line and Python answers at once. This is the best place to try things, because nothing can go wrong.

```
python3
17 + 25
```

### 3. How many passwords are possible with exactly 8 small letters? Let Python work out 26 to the power of 8

Two stars mean "to the power of". Attackers think in such numbers: each more letter in a password multiplies the work by 26. Eight small letters look like a lot, but a fast computer tries them all in minutes.

- There are 26 letters, and 8 places. That is 26 times 26 times 26, eight times.
- "To the power of" is written with two stars.

**Answer:** `208827064576`

### 4. Store 22 under the name `port`. Then let Python show `port + 1`

A **variable** is a name for a value. With one equals sign you store something, and later you use the name instead. You do not have to say what kind of value it is.

```
port = 22
port + 1
```

### 5. Ask Python for help about `print`. What is the name of the argument that stands between the values?

Nobody knows every function by heart. `help()` shows what a function does and which **arguments** it takes. Professionals look things up all day.

- `help` is a function too, so it needs round brackets.
- Type `help(print)` and look for the word "between".

**Answer:** `sep`

### 6. Leave the Python prompt and get back to your shell

At `>>>` Linux commands do not work, and at `$` Python does not. So always look at the prompt. To leave, you call a function, or press the same keys that close a shell.

```
exit()
```

## Your own programs

### 7. Write a program `hello.py` that prints `Hello, Harbourline`, and run it

A **program** is a text file with lines of Python. In a program you need `print()` to show something. The file name ends in `.py`, so that people and editors know what is inside.

```
cat > hello.py << 'EOF'
print("Hello, Harbourline")
EOF
python3 hello.py
```

### 8. Write `greet.py`: it asks for a name with `input()` and answers `Welcome aboard,` and the name

`input()` shows a question, waits for a line, and gives it back to you. Store it under a name, or it is gone. The lab tests your program with other names than yours, so do not write a fixed name into it.

```
cat > greet.py << 'EOF'
name = input("What is your name? ")
print("Welcome aboard,", name)
EOF
echo Paige | python3 greet.py
```

## When it breaks

### 9. Run `berth.py`. In which line does Python find the mistake?

Somebody wrote `berth.py` in a hurry. The message that Python prints is called a **traceback**. It looks long, but it answers the two questions you have: what is wrong, and where.

- Run it: `python3 berth.py`. Read the last line first.
- The line above has the number. It begins with `File`.

**Answer:** `4`

### 10. Repair `berth.py`, so that it prints both lines

The last line of the traceback even suggests the right name. Open the file in the editor: the editor marks the same place with a dotted line, before you run anything.

```
sed -i 's/shp/ship/' berth.py
python3 berth.py
```

### 11. Make `hello.py` start with `./hello.py`, like any other command

Shell scripts name their interpreter in the first line, and Python programs can do it too. After that, and with the right permission, nobody has to know in which language your tool is written.

```
sed -i '1i #!/usr/bin/env python3' hello.py
chmod +x hello.py
./hello.py
```
