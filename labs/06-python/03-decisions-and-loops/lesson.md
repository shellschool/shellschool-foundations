# Decisions and loops

## What you'll learn
- How to compare values and decide with `if`
- How to repeat with `for` and `while`
- How to leave a loop, and how to stop a program that never ends
- The mistakes in conditions that everybody makes once

## Compare
A comparison is a question. The answer is `True` or `False`.

| You write | The question |
|---|---|
| `a == b` | Are they the same? Two equals signs |
| `a != b` | Are they different? |
| `a < b`, `a <= b` | Is a smaller? Smaller or the same? |
| `a > b`, `a >= b` | Is a greater? Greater or the same? |
| `x in y` | Is x somewhere in y? Works for text and for lists |
| `0 <= port <= 65535` | Is port between the two? Python allows this short form |

You join questions with words:

| Word | True when |
|---|---|
| `a and b` | Both are true |
| `a or b` | At least one is true |
| `not a` | a is false |

**Text is compared letter by letter**, like in a dictionary. So `"10" < "9"` is `True`, because the character 1 comes before 9. This happens when you forget `int()`. Capital letters come before small ones: `"Z" < "a"` is `True`.

Some values count as false on their own: `0`, `""`, `None`, `False` and empty lists. Everything else counts as true. So `if name:` means "if name is not empty".

## Decide with if
```python
score = int(input("Failed logins: "))
if score >= 20:
    print("attack")
elif score >= 5:
    print("suspicious")
else:
    print("normal")
```

- After the condition stands a **colon**. Without it: `SyntaxError: expected ':'`.
- The lines below are **indented** by four spaces. They are the **block** that belongs to the condition. Python has no braces, the spaces are the grammar.
- `elif` means "else if". You can have many. Python goes from top to bottom, takes the **first** that is true and skips the others.
- `else` takes the rest. You may leave it out.

Because the first match wins, the order matters. In the example, `elif score >= 5` does not need `and score < 20`: a score of 20 never gets there.

### The classic mistake
```python
if user == "admin" or "root":      # wrong: always true
if user == "admin" or user == "root":
if user in ("admin", "root"):      # the same, shorter
```

Read the first line as Python does: "is user admin? or: is the text root true?" A text that is not empty counts as true. So the check lets everybody through. Mistakes like this one are found in real login code.

Test your conditions **at the border**: if a rule says "at least 12", try 11, 12 and 13.

## Repeat with for
A `for` loop goes through things one by one:

```python
for letter in "ssh":
    print(letter)

for port in range(20, 26):
    print(port)          # 20 21 22 23 24 25
```

| You write | Numbers |
|---|---|
| `range(5)` | 0, 1, 2, 3, 4 |
| `range(20, 26)` | 20 to 25. The last number is **not** included |
| `range(0, 100, 10)` | 0, 10, 20 ... 90, in steps of ten |
| `range(5, 0, -1)` | 5, 4, 3, 2, 1 |

`range(first, last + 1)` includes the last one. To forget this `+ 1` is called an **off-by-one error**.

**Counting** is always the same pattern: a variable starts at 0 before the loop, and grows inside:

```python
hits = 0
for n in range(1000):
    if "7" in str(n):
        hits += 1
print(hits)
```

The last line is not indented, so it runs once, after the loop.

## Repeat with while
`while` repeats as long as a condition is true. Use it when you do not know how often:

```python
tries = 0
while tries < 3:
    print("knock")
    tries += 1
```

Something in the block must change the condition. If you forget `tries += 1`, the loop is **endless**. Press **Ctrl+C** to stop such a program. (`time.sleep(1)` in a program is no error: it waits for one second.) Python then shows `KeyboardInterrupt` and the line where it was.

Sometimes you want an endless loop and leave it from inside:

```python
while True:
    line = input()
    if line == "":
        break
    print("You said:", line)
```

## Leave or skip
| Word | Does |
|---|---|
| `break` | Leaves the loop at once |
| `continue` | Skips the rest of this round and starts the next one |
| `else` after a loop | Runs when the loop ended by itself, without `break` |

The `else` of a loop is rare in other languages. It is good for "nothing was found":

```python
for n in range(3):
    if input("PIN: ") == "0815":
        print("Open")
        break
else:
    print("Locked")
```

## Try everything
A **brute force** attack tries all possible values. It needs no trick, only a loop:

```python
for n in range(10000):
    pin = f"{n:04d}"       # 7 becomes 0007
```

Four digits are 10,000 values. A program has them in a moment. The defence is not a secret algorithm but counting: after a few mistakes the account is locked for a while, or each new try takes longer. CWE-307 is the official number of this weakness: "Improper Restriction of Excessive Authentication Attempts".

Here you attack a toy lock that belongs to your training room. Guess PINs or passwords only on systems that you own, or for which you have written permission.

## Walkthrough
1. `"10" < "9"` is `True`: text is compared letter by letter
2. `port.py`: `if`, two times `elif`, `else`
3. `login.py`: `if user == "admin" or user == "root":`
4. `len(range(1, 1024))` is 1023
5. `hosts.py`: `for host in range(first, last + 1):`
6. `count.py`: `while True`, `break` at an empty line, `if "Failed" in line`
7. `python3 beacon.py`, then Ctrl+C
8. `beacon.py`: `n += 1` inside the loop
9. `pin.py`: `for attempt in range(3)`, with `break` and `else`
10. A loop over `range(10000)` with `f"{n:04d}"`: 6561
11. The same loop with `opens(pin)`: 7319
12. `policy.py`: `while True`, two times `continue`, one `break`

## Further reading
- [if, for, range, break and else in the Python Tutorial](https://docs.python.org/3.12/tutorial/controlflow.html)
- [What counts as true and false](https://docs.python.org/3.12/library/stdtypes.html#truth-value-testing)
- [CWE-307: no limit for login attempts](https://cwe.mitre.org/data/definitions/307.html)
