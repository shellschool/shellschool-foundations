# First patterns
## nums > What a pattern is
`\d+` means "one or more digits". `findall` goes through the text and gives you a list of all hits. Look at the list: the clock time falls into three pieces, and the address into four, because the colon and the point are not digits.
? `python3 -i samples.py`. The module `re` is loaded already.
? Type the search from the task and count, or let `len()` count.
? `len(re.findall(r"\d+", line))` gives **12**.
~ ans 29: That is how many digits there are. With the plus, digits next to each other are one hit.
~ ans 11: Count again, or let Python do it. The 2 at the end of ssh2 is one, too.
## phone > Signs in a pattern
A pattern that is too loose finds wrong numbers in the middle of others. `\b` is the border of a word: it checks that no other digit follows or comes before. Without it, you would find 555-0142 in 5555-01423 as well.
? Three digits are `\d{3}`, four are `\d{4}`.
? Put `\b` at the beginning and at the end.
? Type `re.findall(r"\b\d{3}-\d{4}\b", phones)`.
! python3 -i samples.py
! re.findall(r"\b\d{3}-\d{4}\b", phones)
~ cmd /findall\(r?["']\\d\{3\}-\\d\{4\}["']/: Three hits, and one of them is the middle of a longer number. Add `\b` on both sides.
~ cmd /findall\(["']\\b/: Without the `r`, Python reads `\b` as a control character. Write `r"..."`.
## groups > Take parts out with groups
Round brackets take a part out of the hit. Keep the words around it, `for` and `from`: they make sure that you catch the right place. The words "invalid user " come only sometimes, so they need a question mark.
? `\S+` is a row of signs without a space. It fits accounts and addresses.
? `for (\S+) from (\S+)` does not fit yet, because "invalid user " stands in between. Write it as `(?:invalid user )?`.
? Type `re.search(r"for (?:invalid user )?(\S+) from (\S+)", line).groups()`.
! re.search(r"for (?:invalid user )?(\S+) from (\S+)", line).groups()
~ cmd /re\.match\(/: `match` looks only at the beginning of the line. Take `re.search`.
~ cmd /search\(r?["']for \(\\S\+\) from/: That gives nothing here: between "for" and the name stands "invalid user ". Make it optional: `(?:invalid user )?`.
~ cmd /search\([^)]*\([^)]*\([^)]*\)[^)]*\)[^)]*\)\s*$/: You see a match object. Add `.groups()` to get the parts.
## lazy > Greedy and lazy
Patterns are greedy. `".*"` begins at the first quote and runs to the **last** one in the line. "Everything that is not a quote" stops in time. This habit saves you hours with logs and web pages.
? The part that you want stands between `href="` and the next quote.
? "Any character but not a quote" is `[^"]`. Put a star behind it and round brackets around both.
? Type `re.findall(r'href="([^"]*)"', page)`.
! re.findall(r'href="([^"]*)"', page)
~ cmd /href="\(\.\*\)"/: Greedy: one long hit up to the last quote. Use `([^"]*)` or `(.*?)`.
~ cmd /findall\(r?'"?\[\^"\]/: Brackets make the group, and `findall` gives you only what is inside of it. Say what stands before it: `href="`.
# Tools for logs
## ips > Five functions
Addresses are what you search for most often: for a block list, for a question to a colleague, for a report. The point in the pattern needs a backslash. Without it, it stands for any character, and a time or a version number could slip in.
? Search each line with `re.findall`. There can be more than one address in a line.
? The pattern is four times `\d{1,3}` with `\.` between them and `\b` at both ends. A list remembers what you have seen.
? `for ip in re.findall(r"\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b", line):`, then `if ip not in seen:` with `seen.append(ip)`. Print the list at the end.
! exit()
! cat > ips.py << 'EOF'
! import re
! import sys
! 
! seen = []
! with open(sys.argv[1]) as f:
!     for line in f:
!         for ip in re.findall(r"\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b", line):
!             if ip not in seen:
!                 seen.append(ip)
! for ip in seen:
!     print(ip)
! EOF
! python3 ips.py logs/auth.log
~ if failed(ips, the auth log) && pyLike(ips.py, /set\(/): A set has no order. Use a list and ask `if ip not in seen`.
~ if failed(ips, two in one line) && pyLike(ips.py, /re\.search/): `search` finds only the first one in a line. Take `findall`.
~ if pyLike(ips.py, /\(\\d\{1,3\}\\\.\)\{3\}/): With a group, `findall` gives you only the group. Write `(?:...)`.
## failed > Take parts out with groups
Out of long lines, make three columns. This is what the big log systems do all day: they call it **parsing**. Lines that do not fit give `None`, and you must expect that.
? Three groups: the time, the account, the address. Between them may stand anything: `.*`.
? The time is `(\d\d:\d\d:\d\d)`. The rest you know from the prompt. `hit = pattern.search(line)`, then `if hit:`.
? The pattern: `(\d\d:\d\d:\d\d) .*Failed password for (?:invalid user )?(\S+) from (\S+)`. Then `print(*hit.groups())`.
! cat > failed.py << 'EOF'
! import re
! import sys
! 
! pattern = re.compile(r"(\d\d:\d\d:\d\d) .*Failed password for (?:invalid user )?(\S+) from (\S+)")
! with open(sys.argv[1]) as f:
!     for line in f:
!         hit = pattern.search(line)
!         if hit:
!             time, user, address = hit.groups()
!             print(time, user, address)
! EOF
! python3 failed.py logs/auth.log
~ if pyerrLike(/'NoneType' object has no attribute 'group/) && failed(failed): Not every line fits, and then there is no hit. Ask `if hit:` first.
~ if failed(failed, normal and invalid users) && !pyLike(failed.py, /invalid user/): For unknown accounts, the line says "invalid user admin". Make these words optional: `(?:invalid user )?`.
## redact > Replace
Before a log goes to a supplier or into a ticket, the secrets have to go. Afterwards read the result with your own eyes. A secret that has left the house once must be changed, even when it was only in a log.
? `re.sub` replaces every hit. Keep the word before the equals sign, and replace only the value.
? The word goes into a group and comes back as `\1`. The value ends at a space or at `&`: `[^\s&]+`.
? `re.sub(r"(password|token)=[^\s&]+", r"\1=***", text, flags=re.IGNORECASE)`.
! cat > redact.py << 'EOF'
! import re
! import sys
! 
! with open(sys.argv[1]) as f:
!     text = f.read()
! print(re.sub(r"(password|token)=[^\s&]+", r"\1=***", text, flags=re.IGNORECASE), end="")
! EOF
! python3 redact.py logs/app.log
~ if failed(redact, in a web address) && !failed(redact, capitals): `\S+` also swallows `&full=1`. Stop at the sign: `[^\s&]+`.
~ if failed(redact, capitals): Somebody writes `Password=`. Add `flags=re.IGNORECASE`.
~ if pyLike(redact.py, /,\s*["']\\1=/): The new text needs an `r` too: `r"\1=***"`. Otherwise `\1` is a control character.
## defang > Replace
In a report about phishing, nobody should be able to click on the harmful link. So analysts write `hxxp` and put points in square brackets. This is called **defanging**. Programs can turn it back when they need the original.
? Two steps, two times `re.sub`: first `http`, then the points.
? For the points: a point with a letter or digit behind it is `\.(?=\w)`. The replacement is `[.]`.
? `text = re.sub(r"http(s?)://", r"hxxp\1://", text)`, then `return re.sub(r"\.(?=\w)", "[.]", text)`.
! cat > defang.py << 'EOF'
! import re
! 
! 
! def defang(text):
!     text = re.sub(r"http(s?)://", r"hxxp\1://", text)
!     return re.sub(r"\.(?=\w)", "[.]", text)
! EOF
! python3 defang.py
~ if failed(defang, the end of a sentence) && !failed(defang, a link): The point at the end of a sentence should stay. Replace only points before a letter or digit: `\.(?=\w)`.
~ if pyLike(defang.py, /re\.sub\(r?["']\.["']/): A point alone means every character. Write `\.`.
# Patterns as guards
## trusted > Patterns that let too much through
This check guards the ship list. An attacker needs no password, only a domain: he registers `evil.example` and names a computer `web01.harbourline.lab` in it. There are two holes in one short line.
? At the prompt: `from trusted import is_trusted`, then try names that should not work.
? `match` looks only at the beginning. And what does a point mean in a pattern?
? `re.fullmatch(r"web01\.harbourline\.lab", host)`. Or without any pattern: `host == "web01.harbourline.lab"`.
! python3 -c 'from trusted import *; print(is_trusted("web01.harbourline.lab.evil.example"))'
! cat > trusted.py << 'EOF'
! # Only our web server may ask for the ship list
! import re
! 
! 
! def is_trusted(host):
!     return bool(re.fullmatch(r"web01\.harbourline\.lab", host))
! EOF
! python3 trusted.py
~ if failed(trusted, another sign for the point) && !failed(trusted, more behind it): One hole is closed. The points still stand for any character: write `\.`.
~ if failed(trusted, more behind it) && !failed(trusted, another sign for the point): One hole is closed. But `match` does not look at the end. Use `fullmatch`.
## address > Patterns that never finish
41 characters are enough to stop this program. In the pattern, a plus stands inside of a group with another plus. For 40 letters there are hundreds of billions of ways to cut them into pieces, and Python tries them all before it says no. This is **ReDoS**.
? Try it: 40 times a, then `!`. The simulation stops it for you. Your real server would not.
? Between two words there must be a point. Say it like that: a word, then any number of "point and word".
? `return bool(re.fullmatch(r"\w+(\.\w+)*", text))`.
! echo aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa! | python3 address.py
! cat > address.py << 'EOF'
! # Checks the first part of a mail address: words with points between them
! import re
! 
! 
! def is_name(text):
!     return bool(re.fullmatch(r"\w+(\.\w+)*", text))
! 
! 
! if __name__ == "__main__":
!     print(is_name(input("Name: ")))
! EOF
! echo aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa! | python3 address.py
~ if failed(address, bad names) && !failed(address, 60 letters and a !): It is fast now, but it accepts too much. Two points in a row are not allowed, and an empty text neither.
~ if failed(address, good names): `mary.oakley` must still work: a word, and then any number of times a point and a word.
## search > Five functions
Your own `grep`. The pattern comes from a person, so it can be broken. A traceback would be rude: catch `re.error`, say what is wrong, and end with code 2. The real `grep` does the same.
? `re.compile(sys.argv[1])` checks the pattern before you open the file.
? `except re.error as error:`, print the message to `sys.stderr`, then `sys.exit(2)`.
? After that, `enumerate(f, start=1)`, `if pattern.search(line):` and `print(f"{number}: {line.rstrip()}")`.
! cat > search.py << 'EOF'
! import re
! import sys
! 
! try:
!     pattern = re.compile(sys.argv[1])
! except re.error as error:
!     print("bad pattern:", error, file=sys.stderr)
!     sys.exit(2)
! 
! with open(sys.argv[2]) as f:
!     for number, line in enumerate(f, start=1):
!         if pattern.search(line):
!             print(f"{number}: {line.rstrip()}")
! EOF
! python3 search.py 'Accepted .* for \w+' logs/auth.log
~ if failed(search, anchors work) && !failed(search, finds lines): Does your program use `pattern.search(line)`? `match` and a simple `in` do not do the same.
~ if failed(search, a broken pattern) && !failed(search, finds lines): Put `re.compile(...)` into a `try`, catch `re.error`, and end with `sys.exit(2)`.
## tried > Take parts out with groups
Many accounts from one address: somebody guesses names. Many addresses for one account: somebody wants exactly this one. The count tells you which attack you are looking at. Your two tools give the answer in a second.
? `python3 failed.py logs/auth.log`, and look at the lines with this address.
? You can send the output through a pipe: `| grep 203.0.113.45`. Count each account only once.
? root, admin, oracle and ops: **4** different accounts.
~ ans 6: That is how often it failed. The question is about different accounts.
~ ans 3: There is one more at 01:04.
