# Give and take
## none > Return is not print
A function can **show** something or **give back** something. For you at the prompt it looks almost the same. For a program it is a big difference, because it can only go on with what it gets back.
? `python3 -i shout.py`, then the line from the task. Something appears on the screen.
? The text was printed. But what was stored in `x`? Type `print(x)`.
? `shout()` has no `return`, so `x` is **None**.
~ ans SHIP AHOY!: That was on the screen. But what is in `x`? Type `print(x)`.
~ ans ship ahoy: That is what you gave to the function. What came back? Type `print(x)`.
## net > Write a function
Your first own function. It answers one question, and its name says which one. Every log tool needs it: is this address one of ours, or does it come from outside? The tests import your file and call the function.
? Two lines are enough: `def` with the name and the parameter, and a `return`.
? Text has a method that answers with True or False: `startswith`.
? `def is_internal(address):` and below it, indented, `return address.startswith("10.20.4.")`.
! cat > net.py << 'EOF'
! def is_internal(address):
!     return address.startswith("10.20.4.")
! EOF
! python3 net.py
~ if failed(net, addresses that look similar) && !failed(net, answers with True and False): Mind the points. `10.20.40.1` begins with `10.20.4` too, but not with `10.20.4.`, and an address inside of another text does not count.
~ if pyLike(net.py, /print\(/) && !pyLike(net.py, /return/): `print` shows the answer, but the test gets None. Use `return`.
~ if exists(/home/learner/net.py) && !tested(net): Run the file once: `python3 net.py`. It prints nothing, but the tests start.
## mask > Default values and names
A **default value** makes a function easy for most people and flexible for the rest. Here, four characters are the normal case. Think of short secrets as well: if you show four of four characters, nothing is hidden.
? The first line is `def mask(secret, show=4):`.
? First the special case: is the secret as short as the part that you show? Then return only the dots.
? `if len(secret) <= show:` with `return "..."`, and after it `return secret[:show] + "..."`.
! cat > safe.py << 'EOF'
! def mask(secret, show=4):
!     """Give the first characters of a secret and hide the rest."""
!     if len(secret) <= show:
!         return "..."
!     return secret[:show] + "..."
! EOF
! python3 safe.py
~ if failed(safe, short secrets) && !failed(safe, shows four characters): `mask("1234")` would show the whole secret. Return only `...` when the secret is not longer than `show`.
~ if failed(safe, shows as many as you say): Use the parameter `show` for the slice, not a fixed 4.
## named > Default values and names
You can give arguments by position or by name. With the name, everybody understands the call without looking up the function. It also lets you skip other parameters that have a default.
? Start `python3` in the same folder. Get the function with `from safe import mask`.
? Write the name of the parameter, an equals sign, and the value.
? Type `mask("Quay-Lantern-42", show=2)`.
! python3
! from safe import mask
! mask("Quay-Lantern-42", show=2)
~ cmd /^mask\(["']Quay-Lantern-42["'], ?2\)/: That works by position. Now with the name: `show=2`.
~ cmd /^mask\(Quay/: The secret is text and needs quotes.
## docs > Say what it does
In half a year you will not remember what your function does with short secrets. One sentence in the right place helps you, your colleagues, `help()` and the editor. It says what comes back.
? The **docstring** stands directly below the `def` line, indented like the body, in triple quotes.
? Python has loaded the old file already. After the change, leave the prompt and start it again.
? Below `def mask(...)` write `"""Give the first characters of a secret and hide the rest."""`. Then `python3`, `from safe import mask`, `help(mask)`.
! exit()
! cat > safe.py << 'EOF'
! def mask(secret, show=4):
!     """Give the first characters of a secret and hide the rest."""
!     if len(secret) <= show:
!         return "..."
!     return secret[:show] + "..."
! EOF
! python3 safe.py
! python3
! from safe import mask
! help(mask)
~ if replLike(/help\(\s*mask/) && !pyLike(safe.py, /"""|'''/): `help()` works, but there is no text yet. Add a line in triple quotes below `def mask(...)`.
~ if pyLike(safe.py, /^("""|''')[\s\S]*def mask/): This text is above the function, so it belongs to the file. Put it below the `def` line.
## target > Return is not print
Tools accept `web01` and `web01:443`. One function understands both and gives back two values, so that the rest of the program does not have to think about it. The port must be a number, because `connect` will want one.
? Two cases: with a colon and without. `if ":" in text:` tells them apart.
? `host, port = text.split(":")` gives two texts. Return the host, and the port as a number.
? With a colon: `return host, int(port)`. Without one: `return text, 80`.
! exit()
! cat > target.py << 'EOF'
! def split_target(text):
!     if ":" in text:
!         host, port = text.split(":")
!         return host, int(port)
!     return text, 80
! EOF
! python3 target.py
~ if failed(target, with a port) && pyLike(target.py, /return host, port/): The port is still text. Give back `int(port)`.
~ if failed(target, without a port) && !failed(target, with a port): Without a colon, `split` gives only one part. Handle that case separately and give back 80.
# Three traps
## scope > Which names a function sees
Read the message well: it says that `total` has no value, although `total = 0` stands in line 2. Both are true. Because the function assigns to `total`, Python makes a **local** name of it, and that one is empty.
? Run the file: `python3 yard.py`.
? The kind of error stands in front of the colon in the last line.
? The last line begins with **UnboundLocalError**.
~ ans NameError: Related, but this one has its own name. Read the last line again.
~ ans total: That is the name of the variable. The kind of error stands at the start of the line.
## yard > Which names a function sees
You could write `global total`, and the error would be gone. But then the second ship begins with the weight of the first. A function should get everything through its arguments and start fresh each time.
? What is the right place for `total = 0`, if every ship should start at zero?
? Move the line into the function, above the loop, with four spaces.
? In `weigh()`, the first line is `    total = 0`. The one at the top of the file can go.
! cat > yard.py << 'EOF'
! # Adds up the weight of all containers on a ship, in tons
! 
! 
! def weigh(containers):
!     total = 0
!     for tons in containers:
!         total += tons
!     return total
! 
! 
! print("On board:", weigh([12, 8, 30]), "tons")
! EOF
! python3 yard.py
~ if pyLike(yard.py, /global total/): The error is gone, but call it twice: the second ship carries the first one too. Put `total = 0` into the function instead.
~ if pyLike(yard.py, /for tons in containers:\s*\n\s+total = 0/): Now it starts at zero for every container. Set it once, above the loop.
## notes > Default values and names
api has a finding that belongs to web01. In a real report, this mistake would send somebody to the wrong server. The default list is made once, when Python reads the `def` line, and all calls share it.
? A default value that can change is the problem. `None` cannot change.
? Use `findings=None` in the first line, and make a new list inside when it is None.
? `def note(finding, findings=None):`, then `if findings is None:` with `findings = []`, and the rest stays.
! python3 notes.py
! cat > notes.py << 'EOF'
! # Puts a finding on a list. Without a list, it should begin a new one
! 
! 
! def note(finding, findings=None):
!     if findings is None:
!         findings = []
!     findings.append(finding)
!     return findings
! 
! 
! print("web01:", note("old nginx"))
! print("api:", note("no login needed"))
! EOF
! python3 notes.py
~ if pyLike(notes.py, /findings=\[\]/) && pyLike(notes.py, /^\s+findings = \[\]/m): Now even a list that somebody gives you is thrown away. Make a new one only `if findings is None`.
~ if failed(notes, with and without a list) && !failed(notes, two servers with one finding each): When somebody hands over a list, the finding belongs on that list.
# Build with them
## policy > Write a function
In the lab about loops, this check asked questions and printed. Now it takes a password and returns what is wrong, all of it at once. People hate forms that show a new mistake after each try. And a web page can use this function as well.
? Start with an empty list, add a text for each broken rule, and return the list at the end.
? Three separate `if`, no `elif`, because several rules can be broken at once. `password.isdigit()` is True when there are only digits.
? `found = []`, then for example `if len(password) < 12:` with `found.append("too short")`. The last line is `return found`.
! cat > policy.py << 'EOF'
! def problems(password):
!     found = []
!     if len(password) < 12:
!         found.append("too short")
!     if "harbour" in password.lower():
!         found.append("company name")
!     if password.isdigit():
!         found.append("only digits")
!     return found
! EOF
! python3 policy.py
~ if failed(policy, several problems at once) && pyLike(policy.py, /elif/): `elif` stops after the first problem. Use three times `if`.
~ if failed(policy, a good one): For a good password, the function should return the empty list. Is `return found` at the end, outside of every `if`?
## pick > Functions are values
You do not know what the caller is looking for, and you do not have to. The caller hands you a function that decides. `sorted(..., key=...)` works like that, and many libraries do too.
? `test` is a function. You can call it: `test(line)`.
? Take the lines for which `test(line)` is true. A comprehension is good for that.
? `def pick(lines, test):` and `return [line for line in lines if test(line)]`.
! cat > pick.py << 'EOF'
! def pick(lines, test):
!     return [line for line in lines if test(line)]
! EOF
! python3 pick.py
~ if pyLike(pick.py, /if test\s*\]|if test:/): `test` alone is the function itself, and that always counts as true. Call it with the line: `test(line)`.
## main > Tool and module
Python runs a file from top to bottom when it is imported. So `morning.py` gets a report that nobody asked for. Real tools could start a scan or delete something in this way. One line tells the two situations apart.
? Run `python3 morning.py` and count the lines. Only one belongs to it.
? `__name__` is `"__main__"` only in the file that you start.
? In `report.py`, write `if __name__ == "__main__":` above the two print lines and indent them. Then run `python3 report.py` and `python3 morning.py`.
! python3 morning.py
! sed -i 's/^print/    print/; s/^    print("Report/if __name__ == "__main__":\n&/' report.py
! cat report.py
! python3 report.py
! python3 morning.py
~ if passes(alone) && failed(morning): `report.py` is fine on its own. The print lines have to stand below `if __name__ == "__main__":`, indented.
~ if failed(alone): When you start `report.py` directly, it should still print its report. Do not delete the lines.
~ if pyLike(report.py, /if __name__ == ["']main["']/): It has two underscores on each side: `"__main__"`.
