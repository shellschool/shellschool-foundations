# Regular expressions

## What you'll learn
- How to describe text with a pattern
- How to take parts of a line out with groups
- How to replace text, for example secrets
- Which mistakes in patterns open doors

## What a pattern is
A **regular expression**, or regex, describes what a text looks like: "three digits, a dash, four digits". You know patterns from `grep`. In Python the module is `re`.

```python
import re
re.findall(r"\d+", "berth 4, crane 12")      # ['4', '12']
```

Always write patterns as **raw strings** with an `r` in front. Otherwise Python changes some backslashes before `re` sees them.

## Signs in a pattern
Most signs stand for themselves. These have a meaning:

| Sign | Means |
|---|---|
| `.` | Any one character, but no line end |
| `\d` `\w` `\s` | A digit. A letter, digit or `_`. A space, tab or line end |
| `\D` `\W` `\S` | The opposite of each |
| `[abc]` `[a-f0-9]` | One of these characters |
| `[^&]` | One character that is **not** in the list |
| `^` `$` | The beginning, the end |
| `\b` | The border of a word. It takes no character |
| `a\|b` | a or b |
| `\.` | A real point. A backslash takes the meaning away |

**Quantifiers** say how often the thing before them may come:

| Sign | How often |
|---|---|
| `*` | Any number, also zero |
| `+` | At least once |
| `?` | Once or not at all |
| `{3}` `{1,3}` | Exactly 3 times, 1 to 3 times |

Example: `\b\d{2}:\d{2}\b` finds `08:15`. An address like 10.20.4.31 is `\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b`. This also takes 999.1.1.1. For a real check, use the module `ipaddress`.

## Five functions
| You write | You get |
|---|---|
| `re.search(p, text)` | The first place that fits, or `None` |
| `re.match(p, text)` | The same, but only at the beginning of the text |
| `re.fullmatch(p, text)` | Only if the **whole** text fits |
| `re.findall(p, text)` | A list of everything that fits |
| `re.sub(p, new, text)` | The text with every hit replaced |

`re.compile(p)` prepares a pattern that you use often: then it is `pattern.search(line)`. A pattern with a mistake raises `re.error`.

## Take parts out with groups
Round brackets make a **group**. What fits into it can be taken out:

```python
hit = re.search(r"user=(\w+) port=(\d+)", "login user=lena port=2222 ok")
if hit:
    hit.group(1)       # 'lena'
    hit.groups()       # ('lena', '2222')
    hit.group(0)       # 'user=lena port=2222', the whole hit
```

- Always ask `if hit:` first. Without a hit, `None.group()` is an error.
- `(?:...)` groups without taking out. `(?:very )?good` means that "very " may be missing.
- `(?P<user>\w+)` gives the group a name. Then `hit["user"]` works.
- With **one** group, `findall` gives a list of what is inside of the group. With several, it gives tuples.

A good pattern for a log line keeps the words around the interesting part: `for (\S+) from (\S+)`. The words are your handrails.

## Greedy and lazy
Quantifiers are **greedy**: they take as much as they can.

```python
text = "say 'yes' or 'no'"
re.findall(r"'.*'", text)       # ["'yes' or 'no'"]
re.findall(r"'.*?'", text)      # ["'yes'", "'no'"]
re.findall(r"'([^']*)'", text)  # ['yes', 'no']
```

With a `?` behind it, a quantifier becomes **lazy** and takes as little as possible. The third way is the best one: "everything that is not a quote". It cannot run too far.

For real web pages, use a real parser like `html.parser`. HTML can be nested, and patterns cannot count.

## Replace
```python
re.sub(r"\d", "#", "crane 12")                    # 'crane ##'
re.sub(r"(user)=\w+", r"\1=someone", "user=mira") # 'user=someone'
```

`\1` in the new text is what the first group has found. With `flags=re.IGNORECASE`, capitals do not matter.

**Redaction** means blacking out secrets before a file leaves your hands. Look at the result yourself: a pattern finds only what you thought of. `password=` is found, `pwd:` is not.

**Defanging** makes harmful links in reports harmless, so that nobody clicks on them by accident: `hxxp://evil[.]example`. Analysts everywhere write them like that.

`(?=...)` is a **lookahead**: it checks what comes next, without taking it. `\.(?=\w)` is a point before a letter or digit, but not the point at the end of a sentence.

## Patterns that let too much through
A pattern that guards a door must be exact. Three classic mistakes:

| Mistake | Lets through | Better |
|---|---|---|
| `re.match("api.ship.lab", h)` | `api.ship.lab.evil.example` | `re.fullmatch` |
| A point without a backslash | `apixship.lab` | `\.` |
| `^` and `$` with a list `a\|b` | `^a\|b$` is "begins with a, or ends with b" | `^(?:a\|b)$` |

A detail: `$` also fits before a line end at the end of the text. `fullmatch` does not have this gap. And if you need no pattern, use none: `host == "api.ship.lab"` cannot be wrong.

## Patterns that never finish
Python tries every way to make a pattern fit. With `^(\d+)*$` and the text `1111111111111111111111111111x` there are millions of ways to cut the row of ones into pieces. Every additional digit doubles the work. An attacker sends 60 characters, and your server is busy for years. This is **ReDoS**, number CWE-1333.

- Beware of a quantifier around another one: `(a+)+`, `(\w+\.?)+`, `(.*,)*`.
- Say exactly what separates the pieces: `\w+(\.\w+)*`. Between two words there **must** be a point, so there is only one way to cut.
- Limit the length of the input before you search.

## Walkthrough
1. `len(re.findall(r"\d+", line))` is 12
2. `re.findall(r"\b\d{3}-\d{4}\b", phones)`
3. `re.search(r"for (?:invalid user )?(\S+) from (\S+)", line).groups()`
4. `re.findall(r'href="([^"]*)"', page)`
5. `ips.py`: `findall` with the pattern for addresses, and a list `seen`
6. `failed.py`: three groups, `if hit:`
7. `redact.py`: `re.sub(r"(password|token)=[^\s&]+", r"\1=***", ...)`
8. `defang.py`: two times `re.sub`
9. `trusted.py`: `re.fullmatch(r"web01\.harbourline\.lab", host)`
10. `address.py`: `re.fullmatch(r"\w+(\.\w+)*", text)`
11. `search.py`: `re.compile` in a `try`, `enumerate`
12. `python3 failed.py logs/auth.log`: root, admin, oracle and ops are 4

## Further reading
- [Regular expression HOWTO, from the Python documentation](https://docs.python.org/3.12/howto/regex.html)
- [The module re](https://docs.python.org/3.12/library/re.html)
- [CWE-1333: inefficient regular expressions](https://cwe.mitre.org/data/definitions/1333.html)
