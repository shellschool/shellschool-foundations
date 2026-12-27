# Regular expressions

Describe what a text looks like and let Python find it. Pull addresses and accounts out of logs, black out passwords, and repair two patterns that would let an attacker in.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/09-regular-expressions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## First patterns

### 1. Load `samples.py` with `python3 -i samples.py`. How many groups of digits does `re.findall(r"\d+", line)` find?

`\d+` means "one or more digits". `findall` goes through the text and gives you a list of all hits. Look at the list: the clock time falls into three pieces, and the address into four, because the colon and the point are not digits.

- `python3 -i samples.py`. The module `re` is loaded already.
- Type the search from the task and count, or let `len()` count.

**Answer:** `12`

### 2. Find the two correct phone numbers in `phones`: three digits, a dash, four digits, and no more

A pattern that is too loose finds wrong numbers in the middle of others. `\b` is the border of a word: it checks that no other digit follows or comes before. Without it, you would find 555-0142 in 5555-01423 as well.

```
python3 -i samples.py
re.findall(r"\b\d{3}-\d{4}\b", phones)
```

### 3. Take the account and the address out of `line` with two groups. The result should be `('admin', '203.0.113.45')`

Round brackets take a part out of the hit. Keep the words around it, `for` and `from`: they make sure that you catch the right place. The words "invalid user " come only sometimes, so they need a question mark.

```
re.search(r"for (?:invalid user )?(\S+) from (\S+)", line).groups()
```

### 4. Get the three links out of `page`: `['/schedule', '/contact', '/tides']`

Patterns are greedy. `".*"` begins at the first quote and runs to the **last** one in the line. "Everything that is not a quote" stops in time. This habit saves you hours with logs and web pages.

```
re.findall(r'href="([^"]*)"', page)
```

## Tools for logs

### 5. Write `ips.py FILE`: it prints every IPv4 address in a file, each one only once, in the order of the file

Addresses are what you search for most often: for a block list, for a question to a colleague, for a report. The point in the pattern needs a backslash. Without it, it stands for any character, and a time or a version number could slip in.

```
exit()
cat > ips.py << 'EOF'
import re
import sys

seen = []
with open(sys.argv[1]) as f:
    for line in f:
        for ip in re.findall(r"\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b", line):
            if ip not in seen:
                seen.append(ip)
for ip in seen:
    print(ip)
EOF
python3 ips.py logs/auth.log
```

### 6. Write `failed.py FILE`: for every failed password it prints time, account and address, like `01:02:42 admin 203.0.113.45`

Out of long lines, make three columns. This is what the big log systems do all day: they call it **parsing**. Lines that do not fit give `None`, and you must expect that.

```
cat > failed.py << 'EOF'
import re
import sys

pattern = re.compile(r"(\d\d:\d\d:\d\d) .*Failed password for (?:invalid user )?(\S+) from (\S+)")
with open(sys.argv[1]) as f:
    for line in f:
        hit = pattern.search(line)
        if hit:
            time, user, address = hit.groups()
            print(time, user, address)
EOF
python3 failed.py logs/auth.log
```

### 7. `logs/app.log` should go to a supplier. Write `redact.py FILE`: it prints the file, and every value after `password=` and `token=` becomes `***`

Before a log goes to a supplier or into a ticket, the secrets have to go. Afterwards read the result with your own eyes. A secret that has left the house once must be changed, even when it was only in a log.

```
cat > redact.py << 'EOF'
import re
import sys

with open(sys.argv[1]) as f:
    text = f.read()
print(re.sub(r"(password|token)=[^\s&]+", r"\1=***", text, flags=re.IGNORECASE), end="")
EOF
python3 redact.py logs/app.log
```

### 8. Write `defang.py` with `defang(text)`: `http://evil.example` becomes `hxxp://evil[.]example`

In a report about phishing, nobody should be able to click on the harmful link. So analysts write `hxxp` and put points in square brackets. This is called **defanging**. Programs can turn it back when they need the original.

```
cat > defang.py << 'EOF'
import re


def defang(text):
    text = re.sub(r"http(s?)://", r"hxxp\1://", text)
    return re.sub(r"\.(?=\w)", "[.]", text)
EOF
python3 defang.py
```

## Patterns as guards

### 9. `trusted.py` should accept only `web01.harbourline.lab`. It accepts `web01.harbourline.lab.evil.example` as well. Repair it

This check guards the ship list. An attacker needs no password, only a domain: he registers `evil.example` and names a computer `web01.harbourline.lab` in it. There are two holes in one short line.

```
python3 -c 'from trusted import *; print(is_trusted("web01.harbourline.lab.evil.example"))'
cat > trusted.py << 'EOF'
# Only our web server may ask for the ship list
import re


def is_trusted(host):
    return bool(re.fullmatch(r"web01\.harbourline\.lab", host))
EOF
python3 trusted.py
```

### 10. Start `address.py` and type 40 times the letter a and a `!`. Then repair the pattern, so that it always finishes

41 characters are enough to stop this program. In the pattern, a plus stands inside of a group with another plus. For 40 letters there are hundreds of billions of ways to cut them into pieces, and Python tries them all before it says no. This is **ReDoS**.

```
echo aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa! | python3 address.py
cat > address.py << 'EOF'
# Checks the first part of a mail address: words with points between them
import re


def is_name(text):
    return bool(re.fullmatch(r"\w+(\.\w+)*", text))


if __name__ == "__main__":
    print(is_name(input("Name: ")))
EOF
echo aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa! | python3 address.py
```

### 11. Write `search.py PATTERN FILE`: it prints matching lines with their numbers, like `3: text`. A broken pattern gives the message `bad pattern` and the exit code 2

Your own `grep`. The pattern comes from a person, so it can be broken. A traceback would be rude: catch `re.error`, say what is wrong, and end with code 2. The real `grep` does the same.

```
cat > search.py << 'EOF'
import re
import sys

try:
    pattern = re.compile(sys.argv[1])
except re.error as error:
    print("bad pattern:", error, file=sys.stderr)
    sys.exit(2)

with open(sys.argv[2]) as f:
    for number, line in enumerate(f, start=1):
        if pattern.search(line):
            print(f"{number}: {line.rstrip()}")
EOF
python3 search.py 'Accepted .* for \w+' logs/auth.log
```

### 12. How many different accounts did 203.0.113.45 try in `logs/auth.log`? Use your own tools

Many accounts from one address: somebody guesses names. Many addresses for one account: somebody wants exactly this one. The count tells you which attack you are looking at. Your two tools give the answer in a second.

- `python3 failed.py logs/auth.log`, and look at the lines with this address.
- You can send the output through a pipe: `| grep 203.0.113.45`. Count each account only once.

**Answer:** `4`
