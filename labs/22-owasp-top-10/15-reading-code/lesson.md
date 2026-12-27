# Reading code

Somebody has written a program, and you are asked: is it good? You cannot try everything, and the code is long. This lab shows a way that works for ten lines and for ten thousand. First you read with a plan. Then a tool reads. Then you write a small tool of your own, for the things that only your house knows.

## What you'll learn

- to read code with a checklist, from the doors inwards
- to follow an input to the place where it is used
- to sort the findings of a scanner into real, harmless and false
- to repair a finding, or to explain it in the code
- to write a small scanner for your own rules

## Begin at the doors

To look at the code of somebody else is called a **code review**. The aim is not to find a guilty person. Four eyes see more than two, and the author learns with you.

Do not begin at line 1. Begin where an attacker begins: at the addresses. In Flask, each one is a line `@app...` above a function. In Express, it is `app.get(...)` or `app.post(...)`.

```bash
flask --app app routes
grep -n '^@app' app.py
```

For each door, ask the same questions:

1. Who may come in? Where is that checked?
2. Does it change something? Then it must be a POST, and it needs a lock.
3. Whose data does it show? Is that checked too?

A **checklist** helps, because a missing line is invisible. You only notice it if you ask for it.

## Follow an input

An input is every text that comes from outside: forms, addresses, headers, cookies, files, and the answers of other services. Mark each one, and follow it until its end.

| It ends in | Danger | Cure |
| --- | --- | --- |
| a page | cross-site scripting | encoding, lab 13 |
| a query | SQL injection | parameters, lab 6 |
| a command | command injection | a list without a shell, lab 6 |
| a path | files that nobody should see | only names from a list |
| `eval`, `exec`, `pickle` | a program of a stranger runs | do without it |
| an address of a server | requests in your name | a list of permitted hosts, lab 2 |

A path has a trap in Python:

```python
Path("data/sheets") / "../users.json"   # data/sheets/../users.json
Path("data/sheets") / "/etc/passwd"     # /etc/passwd, the first part is gone
```

The good question is not "which signs must I remove?". It is "which files are there?". Compare the name with this list.

## What a static scanner does

A **static scanner** reads code without running it. For Python, `bandit` is a well-known one. For JavaScript, `eslint` with a security plugin does a similar work.

```bash
bandit -r .          # all Python files in this folder
bandit -r . -ll      # only Medium and High
```

Each finding has:

- a number, for example B307, with a page that explains it
- a **severity**: how bad can this kind of mistake be?
- a **confidence**: how sure is the tool that it has seen this kind?
- the place in the code

The tool does not know your program. It does not know who may choose a value, or what it is good for.

## Sort the findings

To sort findings is called **triage**, a word from hospitals. Look at the place in the code, and decide:

| Result | Example from this lab | What to do |
| --- | --- | --- |
| Real | `eval` with a text from a form | repair now |
| True, but harmless today | `shell=True` with a fixed text | repair soon, it is cheap |
| False alarm | md5 as a mark for changes | explain it in the code |

Do not follow the severity alone. In this lab, the two loudest findings do no harm. The worst one has only "Medium". It is also a mistake to close all findings as false because the first ten were. Look at each one.

## The real one

`eval` takes a text and runs it as Python. It is often used "to calculate a little". A visitor can then read every file and start every command that the program may.

```python
eval("12 * 4")                      # 48
eval('open("/etc/passwd").read()')  # all lines of the file
```

`ast.literal_eval` accepts only fixed values such as `12` or `[1, 2]`. It is safe, but it does not calculate. For numbers, check the form with `re.fullmatch`, and then use `int()`.

In JavaScript, the same family is `eval`, `new Function` and `setTimeout` with a text.

## What the scanner did not see

The two other holes in this program have no finding at all:

- A **missing** line. The function `remove` does nothing forbidden. It only forgets to ask who is there.
- A **normal** call. To open a file is everyday work. That the name comes from a visitor, a simple scanner does not see.
- And a whole **language**. bandit reads only Python. The script for the browser was never opened.

A silent tool does not say "this is good". It says "I have found nothing of what I know, in the files that I can read".

True story: in February 2014, Apple repaired a mistake in the way its systems checked the certificates of websites. In the code, the line `goto fail;` stood twice. The second one jumped over the last check, so everybody could pretend to be another website. The code looked normal at first sight. A careful second reader, a test, or a warning for code that is never reached could have found it.

## Repair or explain

If you repair something small, nobody has to think about it again. For a real false alarm, write the reason where the next reader looks:

```python
tip = random.choice(TIPS)  # nosec B311 # a tip, no secret
```

Three rules for exceptions:

- one test, with its number, in one line. Never the whole file.
- with a reason that can be checked
- if there is an argument that says the same, take that one, for example `usedforsecurity=False` for `md5`

## Rules of your own house

Every house has rules that no foreign tool knows. "Every address has `@login_required`." "We never use `innerHTML`." "All sums are `Decimal`." Write them into a small program.

```python
RULES = [
    (".js", r"\.innerHTML\s*\+?=", "a text becomes HTML, use textContent"),
]
```

A table with patterns is enough for forbidden words. For something that is **missing**, the program must remember a little: here was a door, there came no lock, and now the function begins.

Such a scanner reads lines, not Python. A door that is written in an unusual way escapes it. That is fine, as long as you know it. It should find the mistakes that people make by accident, and it must have no false alarms. A tool that complains without reason is soon switched off.

Big tools for this are `semgrep` and `CodeQL`. You write rules for them in a similar way, and they understand the language itself.

## What each reader is good for

| Reader | Good at | Blind for |
| --- | --- | --- |
| Scanner | thousands of lines, known dangerous calls, never tired | missing checks, the purpose of the program |
| Own rules | the habits of your team | everything that you did not think of |
| A person | meaning, order, what is missing | line 800 on a Friday afternoon |

So let the tools go first. Then the person has time for the questions that only a person can ask. Read in small portions: two hundred lines are a good size, and two thousand are not read, only approved.

## Walkthrough

1. Count the doors.
2. Find the one without a lock.
3. Follow the inputs to a path.
4. Run `bandit -r .`, and read the summary.
5. Sort the nine findings.
6. Repair `count()`: a number, not a program.
7. Repair `sheet()`: only names from the list.
8. Give `remove()` its lock.
9. Repair the script for the browser.
10. Repair or explain the small findings.
11. Finish your own scanner.
12. Run all three.

## Further reading

- [OWASP Code Review Guide](https://owasp.org/www-project-code-review-guide/)
- [Bandit: the documentation with all tests](https://bandit.readthedocs.io/en/latest/)
- [Python: the module ast, literal_eval](https://docs.python.org/3/library/ast.html#ast.literal_eval)
- [NVD: CVE-2014-1266, the mistake with goto fail](https://nvd.nist.gov/vuln/detail/CVE-2014-1266)
