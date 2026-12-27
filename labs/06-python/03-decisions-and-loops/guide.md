# Decide
## cmp > Compare
Text is compared letter by letter, as in a dictionary, and not by its value. Version numbers and ports that came from a file are text. Whoever forgets `int()` gets wrong results without any error message.
? Start `python3` and type the question with its quotes.
? `"10" < "9"`. Compare the first characters: 1 and 9.
? The answer is **True**, because the character 1 comes before the character 9.
~ ans False: That would be right for numbers. Type it with the quotes: `"10" < "9"`.
## port > Decide with if
The official ranges of ports are a good first decision. Python takes the first condition that is true and skips the rest, so put them in a clever order. The tests try the numbers at the borders, because mistakes sit there.
? First get the number: `int(input("Port: "))`. Then throw out what is not a port.
? After `if port < 0 or port > 65535:` come two times `elif` and one `else`. Every one ends with a colon.
? `elif port < 1024:` prints well-known, `elif port < 49152:` prints registered, and `else:` prints dynamic.
! cat > port.py << 'EOF'
! port = int(input("Port: "))
! if port < 0 or port > 65535:
!     print("not a port")
! elif port < 1024:
!     print("well-known")
! elif port < 49152:
!     print("registered")
! else:
!     print("dynamic")
! EOF
! echo 8080 | python3 port.py
~ if failed(port, port 1023) || failed(port, port 1024) || failed(port, port 49151): Look at the borders. 1023 is still well-known, 1024 is registered, 49151 is still registered.
~ if failed(port, port 70000): Numbers above 65535 are not ports. Ask for that first.
~ if pyLike(port.py, /=\s*input\([^\n]*\)\s*$/m) && !pyLike(port.py, /int\(/): `input()` gives text. Compare numbers: `int(input("Port: "))`.
## login > Decide with if
This mistake has let the wrong people into real systems. The line reads well in English, but Python takes `"root"` as a question of its own, and a text that is not empty counts as true.
? Run it with the name miso. What does it say?
? On the right side of `or` there must be a complete question: is the user root?
? Line 3 becomes `if user == "admin" or user == "root":`.
! echo miso | python3 login.py
! sed -i 's/or "root"/or user == "root"/' login.py
! echo miso | python3 login.py
~ if pyLike(login.py, /and\s+user\s*==/): Nobody is called admin and root at the same time. You need `or`.
~ if failed(login, root): root is a powerful account too. Both names belong into the condition.
# Repeat
## rng > Repeat with for
`range()` begins with the first number and stops **before** the last one. That feels odd for a day and practical for the rest of your life. A port scan with `range(1, 1024)` never touches port 1024.
? `len()` counts numbers in a range too.
? Type `len(range(1, 1024))` at the prompt.
? It is **1023**: from 1 up to 1023.
~ ans 1024: The last number is not included. Ask `len(range(1, 1024))`.
~ ans 1022: Count again: from 1 to 1023, and both of these belong to it.
## hosts > Repeat with for
Lists of addresses are the start of every inventory and every scan. The loop gives you the numbers, and an f-string builds the addresses. The last host that the user names should be on the list.
? Two questions, both with `int(input(...))`. Then a `for` loop with `range`.
? `range(first, last)` stops one too early. What do you have to add?
? `for host in range(first, last + 1):` and below it, indented, `print(f"10.20.4.{host}")`.
! cat > hosts.py << 'EOF'
! first = int(input("First: "))
! last = int(input("Last: "))
! for host in range(first, last + 1):
!     print(f"10.20.4.{host}")
! EOF
! printf '1\n5\n' | python3 hosts.py
~ if pyLike(hosts.py, /range\(\s*first\s*,\s*last\s*\)/): The last address is missing. `range` stops before its second number, so write `last + 1`.
~ if pyLike(hosts.py, /print\(\s*["']10\.20/): The f before the quotes is missing.
## count > Repeat with while
You do not know how many lines will come, so `for` with a number does not fit. An endless loop with a way out does: read, check whether it is over, count. Programs that read from a network work in the same way.
? You need a counter that starts at 0 **before** the loop.
? `while True:` repeats for ever. Inside, `if line == "":` with `break` leaves the loop.
? In the loop: `line = input()`, then `if line == "": break` in two lines, then `if "Failed" in line:` with `failed += 1`. After the loop, print the counter.
! cat > count.py << 'EOF'
! failed = 0
! while True:
!     line = input()
!     if line == "":
!         break
!     if "Failed" in line:
!         failed += 1
! print("Failed logins:", failed)
! EOF
! printf 'Failed password for root\nAccepted password for miso\n\n' | python3 count.py
~ if failed(count, none at all) && !failed(count, two of three): It should print 0 when nothing failed. Is the counter set before the loop, and the print after it?
~ if pyLike(count.py, /^\s+print\(["']Failed logins/m): The print line is inside the loop. Without spaces in front, it runs once at the end.
~ if pyLike(count.py, /while True:\s*\n\s+failed = 0/): The counter goes back to 0 in every round. Set it before the loop.
## stop > Repeat with while
Every programmer writes an endless loop some day, usually on a Friday. The program is not broken and not evil, it only waits for something that never happens. Ctrl+C sends it a signal, and Python stops where it is.
? Run `python3 beacon.py` and look at the number.
? The key Ctrl together with C stops a running program in the terminal.
? `python3 beacon.py`, wait for some lines, then press Ctrl+C. Python answers `KeyboardInterrupt`.
~ if pyran(beacon.py) && !pyerrLike(/KeyboardInterrupt/): It ended by itself. For this task, start the first version and stop it with Ctrl+C.
## beacon > Repeat with while
The message after Ctrl+C shows where the program was. The condition is `n <= 5`, and nothing in the loop ever changes `n`. So the answer is always the same: yes, go on.
? What has to happen to `n` in every round?
? `n` must grow by 1. The line belongs into the loop, so it needs four spaces in front.
? Below `time.sleep(0.5)` write `    n += 1`, with four spaces.
! sed -i 's/^    time.sleep(0.5)/&\n    n += 1/' beacon.py
! python3 beacon.py
~ if pyLike(beacon.py, /^n \+= 1/m): The line is there, but outside of the loop. Give it four spaces.
~ if pyLike(beacon.py, /n = \+ ?1|n =\+ ?1/): `n =+ 1` sets n to 1 again and again. It is `n += 1`.
# Put it together
## pin > Leave or skip
A limit for wrong tries is the cheapest protection against guessing. Here you build it yourself. The interesting part is the end: the program has to know whether the loop was left by `break` or used up all its rounds.
? Three rounds: `for attempt in range(3):`. Ask inside the loop.
? When the PIN is right, print and `break`. An `else` below the loop, without indentation, runs only when there was no `break`.
? `if pin == "4071":` with `print("Open")` and `break`. Then `else:` directly under `for`, with `print("Locked")`.
! cat > pin.py << 'EOF'
! for attempt in range(3):
!     pin = input("PIN: ")
!     if pin == "4071":
!         print("Open")
!         break
!     print("Wrong")
! else:
!     print("Locked")
! EOF
! printf '1\n2\n3\n' | python3 pin.py
~ if failed(pin, no fourth try): After three mistakes the program must not ask again. Count the rounds.
~ if pyLike(pin.py, /pin == 4071/): `input()` gives text, so compare with the text `"4071"`.
~ if failed(pin, right at once): When the PIN is right, stop asking. `break` leaves the loop.
## nozero > Try everything
Password rules make guessing easier when they forbid too much. If a PIN may not have a zero, an attacker has a third less to try. `f"{n:04d}"` turns 7 into `0007`, so that you really look at four digits.
? A counter, a loop over `range(10000)`, and one `if`.
? The question in the loop: `if "0" not in f"{n:04d}":`. When it is true, the counter grows by 1.
? The loop counts **6561** PINs. You can check it: 9 digits at 4 places are `9 ** 4`.
~ ans 7380: That comes out when 7 stays 7. Fill with zeros first: `f"{n:04d}"`.
~ ans 3439: These are the PINs with a zero. The question is about the others.
~ ans 10000: That is all of them. Count only those without a 0.
## lock > Try everything
The lock keeps a **hash** of its PIN, not the PIN. You will learn more about hashes in a later lab. Nobody can calculate the PIN backwards, but with only 10,000 possibilities nobody has to. This is **brute force**.
? Import the function, then loop over all PINs as in the task before.
? In the loop: `pin = f"{n:04d}"`, then `if opens(pin):` prints it and stops.
? The program: `from lock import opens`, `for n in range(10000):`, `pin = f"{n:04d}"`, `if opens(pin): print(pin)`. It finds **7319**.
~ ans 0000: That one stands in the example. Let the loop try all of them.
~ ans 4071: That is the door from the task before. This lock has another PIN.
## policy > Leave or skip
A good password check tells people what is wrong and asks again. Long is more important than complicated: NIST says so since 2017. And the name of the company is the first word that an attacker tries.
? `while True:` around everything. A good password leaves the loop, a bad one goes to the next round.
? For each rule: `if` it is broken, print the reason and `continue`. Below all rules, print Accepted and `break`.
? `if len(password) < 12:` and `if "harbour" in password.lower():`, both with `print(...)` and `continue`. At the end `print("Accepted")` and `break`.
! cat > policy.py << 'EOF'
! while True:
!     password = input("New password: ")
!     if len(password) < 12:
!         print("Too short")
!         continue
!     if "harbour" in password.lower():
!         print("Not the company name")
!         continue
!     print("Accepted")
!     break
! EOF
! printf 'ship\nblue crane over berth 4\n' | python3 policy.py
~ if failed(policy, company name): Harbour with a capital H must be found too. Compare `password.lower()`.
~ if failed(policy, exactly 12 characters): At least 12 means that 12 is enough: `< 12` is too short, not `<= 12`.
