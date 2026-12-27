# Read the message
## where > Read a long traceback
Three functions call each other here, so the traceback has a block for each. "Most recent call last" means that the last block is the place where it stopped. After `in` you read the name of the function.
? Run `python3 cargo.py cargo.txt`.
? Look at the last line that begins with `File`. What stands behind `in`?
? The last block says `in parse_weight`, so it is **parse_weight**.
~ ans <module>: That is where it all began, outside of every function. Go down to the last block.
~ ans total: This function called another one, which called another one. Take the last block.
~ ans parse_line: Nearly. There is one more block below.
## value > Read a long traceback
A good error message shows the value that caused it. So you do not have to look at a thousand lines of data: you know what to search for. Somebody has typed the unit, too.
? It is in the last line, in quotes, after the colon.
? `invalid literal for int()` means: this text is not a whole number.
? The text is **12t**. With `grep 12t cargo.txt` you find its line.
~ ans HLXU-1003: That is the container. Which text is not a number?
~ ans 12: That would be a number. There is one more sign.
## cargo > Catch an error
Lists that people type always have some bad lines. Skipping them is right here, but not in silence: a report that leaves something out must say so. Catch only the ValueError, so that a missing file is still an error.
? Which line can fail? In `total()`, it is the one that calls `parse_line`.
? Put `try:` above it and `except ValueError:` below, at the same depth.
? In the loop: `try:`, then `tons += parse_line(line)`, then `except ValueError:`, then `print("skipped:", line.strip())`.
! python3 cargo.py cargo.txt
! cat > cargo.py << 'EOF'
! # Adds up the weights of a cargo list. Usage: python3 cargo.py FILE
! import sys
! 
! 
! def parse_weight(text):
!     return int(text)
! 
! 
! def parse_line(line):
!     number, weight = line.split()
!     return parse_weight(weight)
! 
! 
! def total(path):
!     tons = 0
!     with open(path) as f:
!         for line in f:
!             try:
!                 tons += parse_line(line)
!             except ValueError:
!                 print("skipped:", line.strip())
!     return tons
! 
! 
! print("Total:", total(sys.argv[1]))
! EOF
! python3 cargo.py cargo.txt
~ if failed(cargo, a line with one word) && !failed(cargo, the list of today): A line with one word fails in `parse_line`, not in `parse_weight`. Put the `try` around the call in `total()`.
~ if failed(cargo, a list that is missing): Now it hides a missing file as well. Name the exception: `except ValueError:`, and keep the `try` inside the loop.
~ if pyLike(cargo.py, /except[^\n]*:\s*\n\s+pass/): The total is right, but nobody learns that something was left out. Print `skipped:` and the line.
# Catch the right thing
## hidden > Catch an error
`except:` without a name catches everything and tells the same story each time. The program looks healthy and is not. A security tool with such a line reports "no findings" for years. To see the truth, let the error through.
? Run it with `web01`. The server is in the list, so something else goes wrong.
? Name the error that you expect: `except KeyError:`. Everything else is shown then.
? Now you see `NameError: name 'SERVER' is not defined`. It hides a **NameError**.
~ ans KeyError: That is what the author expected. Change the line to `except KeyError:` and run it with web01.
~ ans TypeError: No guessing. Change `except:` to `except KeyError:` and run it with web01.
## quiet > Catch an error
Two repairs. The name was a typing mistake, and Python itself suggests the right one. And the `except` should name what it is made for, or the next typing mistake will hide in the same way.
? Compare the name in line 2 with the name in line 6.
? The error for a missing key in a dictionary is `KeyError`.
? `SERVERS[name]` in line 6, and `except KeyError:` in line 7.
! sed -i 's/SERVER\[/SERVERS[/; s/except:/except KeyError:/' quiet.py
! echo web01 | python3 quiet.py
~ if passes(quiet) && pyLike(quiet.py, /except\s*:/): It works, but `except:` still hides everything. Name the error: `except KeyError:`.
~ if passes(quiet) && pyLike(quiet.py, /except Exception/): `Exception` is nearly as wide as a naked `except:`. Name the one that you expect: `KeyError`.
~ if failed(quiet, a server that does not exist): An unknown name must not end in a traceback. Catch `KeyError`.
## ask > Catch an error
People type words where a number should be. Do not check every letter yourself: try `int()`, and catch the ValueError. Python programmers have a saying for this: it is easier to ask for forgiveness than for permission.
? An endless loop, with `break` when the port is good. You know this from the password check.
? `port = int(input("Port: "))` stands in the `try`. In `except ValueError:` print the message and `continue`.
? After the `try`: `if 1 <= port <= 65535: break`, in two lines, and below it `print("not a port")`. After the loop, print `Using port` and the number.
! cat > ask.py << 'EOF'
! while True:
!     try:
!         port = int(input("Port: "))
!     except ValueError:
!         print("not a number")
!         continue
!     if 1 <= port <= 65535:
!         break
!     print("not a port")
! print("Using port", port)
! EOF
! printf 'ssh\n70000\n22\n' | python3 ask.py
~ if failed(ask, a word first) && pyerrLike(/invalid literal/): The word still ends your program. The `int(...)` must be inside the `try`.
~ if pyLike(ask.py, /isdigit/) && failed(ask): With `isdigit()` you miss `-5` and ` 22`. Let `int()` decide, and catch the `ValueError`.
~ if failed(ask, numbers that are no ports) && !failed(ask, a word first): 0 and 70000 are numbers, but not ports. Check `1 <= port <= 65535`.
## ports > Raise an error
Now you are on the other side: your function finds out that something is wrong and has to tell the caller. It does not print, because it does not know who calls it. It raises an exception and lets the caller decide.
? `int(text)` raises a ValueError for words already. You only have to add the check of the range.
? The word is `raise`, followed by the exception with a message in brackets.
? `if not 1 <= port <= 65535:` and below it `raise ValueError(f"not a port: {port}")`. At the end `return port`.
! cat > ports.py << 'EOF'
! def parse_port(text):
!     port = int(text)
!     if not 1 <= port <= 65535:
!         raise ValueError(f"not a port: {port}")
!     return port
! EOF
! python3 ports.py
~ if pyLike(ports.py, /return ValueError/): That gives the exception back like a normal value. Use `raise`.
~ if pyLike(ports.py, /print\(/) && failed(ports): Do not print. The caller must notice: `raise ValueError(...)`.
~ if failed(ports, words): For a word, the ValueError of `int()` should come through. Do not catch it in this function.
# Look inside
## debug > Look inside with the debugger
The worst mistakes give no message. The average of 120, 80, 95 and 105 is 100, and the program says 70. A **debugger** stops the program where you want and shows you what it knows at this moment.
? In the editor: open `times.py`, click left of the 8, and start the debugger with F5. In the terminal: `python3 -m pdb times.py`.
? In the terminal, type `b 8` for a breakpoint, then `c` to run until there, then `p total`.
? At line 8, `total` is **280**. The right sum would be 400. Leave with `q`.
~ ans 400: That would be right. But what does the program have? Look with `p total`.
~ ans 70: That is the result, 70.0. What is `total` before the division?
~ ans 0: You looked too early. Set a breakpoint in line 8 and continue with `c`.
## times > Look inside with the debugger
400 minus 280 is 120: the first value is missing. Now you do not have to guess any more. A list begins with number 0, and this loop does not. Loops with an index are a nest for such mistakes.
? With which index does the loop begin?
? You do not need an index at all. Go through the values themselves.
? `for value in values:` and `total = total + value`. Or shorter, without a loop: `return sum(values) / len(values)`.
! cat > times.py << 'EOF'
! # Average answer time of the web server, in milliseconds
! 
! 
! def average(values):
!     total = 0
!     for value in values:
!         total = total + value
!     return total / len(values)
! 
! 
! if __name__ == "__main__":
!     print("Average:", average([120, 80, 95, 105]))
! EOF
! python3 times.py
~ if pyLike(times.py, /len\(values\) - 1/): Now two mistakes hide each other, and only for some data. The division is right. Repair the loop.
## logs > Write a log
The author left good messages in the program, but nobody sees them: the level is set to WARNING, and they are DEBUG. You do not need new `print` lines, only one word in the line with `basicConfig`.
? Run it, then look at line 5. Which messages does it let through?
? Change the level to `logging.DEBUG` and run it again.
? With `level=logging.DEBUG`, one line shows more than 3000 ms: **files01**.
~ ans all: Only one line has a number above 3000. Change the level in line 5 to see the times.
## gate > What an error tells an attacker
One line of output gives away a host, an account and a password. Visitors need one sentence. You need the details, in a file that only you can read. And the password belongs in neither of them.
? Three changes: the text of the exception, a log file, and what the visitor sees.
? `logging.basicConfig(filename="gate.log")` sends messages to a file. `logging.error("%s", error)` writes one.
? Take the password out of the text in `connect()`. In `except`: `logging.error("%s", error)`, then `sys.exit("The database is not available")`. Do not forget `import logging`.
! python3 gate.py db01
! cat > gate.py << 'EOF'
! # Opens the ship database for a visitor. Usage: python3 gate.py HOST
! import logging
! import sys
! 
! logging.basicConfig(filename="gate.log", level=logging.INFO)
! 
! PASSWORD = "Quay-Lantern-42"
! 
! 
! def connect(host):
!     # the database of this training lab is always switched off
!     raise ConnectionError(f"{host}: login as ops failed")
! 
! 
! try:
!     connect(sys.argv[1])
! except ConnectionError as error:
!     logging.error("%s", error)
!     sys.exit("The database is not available")
! EOF
! python3 gate.py db01
! cat gate.log
~ if failed(gate, what the log gets) && !failed(gate, what the visitor sees): Look into `gate.log`. It needs the name of the host, and it must not have the password.
~ if failed(gate, what the visitor sees) && pyLike(gate.py, /print\(["']The database/): The sentence is right, but the program ends with code 0. Use `sys.exit("The database is not available")`.
~ if failed(gate, the visitor gets a sentence): The visitor needs one sentence: `The database is not available`.
## berths > Find a bug, step by step
Three mistakes, and Python shows only one at a time: first what it cannot read, then what it does not know, then what does not fit together. Repair one, run it again, read the next message. The editor marks the first one while you look.
? `python3 berths.py`. What does Python expect at the end of line 5?
? After the colon there is a typing mistake in line 9. After that, `join` complains: it glues texts only, and berths are numbers.
? Line 5 ends with `:`, line 9 has `number`, and the last line needs `", ".join(str(n) for n in free(berths))`.
! python3 berths.py
! sed -i 's/free(berths)$/free(berths):/; s/numbr/number/' berths.py
! python3 berths.py
! sed -i 's/join(free(berths))/join(str(n) for n in free(berths))/' berths.py
! python3 berths.py
~ if pyerrLike(/expected str instance, int found/) && failed(berths): One left. `join` wants texts: `", ".join(str(n) for n in free(berths))`.
~ if pyerrLike(/'numbr' is not defined/) && failed(berths): The first one is repaired. Now read the suggestion of Python about `numbr`.
