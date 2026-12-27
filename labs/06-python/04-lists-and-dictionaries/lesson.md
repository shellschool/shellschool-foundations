# Lists, dictionaries and sets

## What you'll learn
- How to keep many values in one variable
- How to look something up by its name
- How to count things, and how to compare two states
- Which of the four collections fits which job

## Four collections
| Type | Looks like | Made for |
|---|---|---|
| `list` | `[22, 80, 443]` | A row of values with an order. You can change it |
| `tuple` | `("10.20.4.20", 443)` | A small fixed group. You cannot change it |
| `dict` | `{"web01": "marcus"}` | Pairs: a **key** and its **value**. Look up by key |
| `set` | `{"web01", "api"}` | Different values without an order. Good for comparing |

`len(x)` counts the entries of all four, `v in x` asks whether something is there, and `for v in x:` goes through them. With a dictionary, both work on the keys.

## Lists
```python
ports = [22, 80]
ports.append(443)        # adds one at the end
ports[0]                 # 22. Index and slices work as with text
ports[0] = 2222          # changes an entry
ports.remove(80)         # removes this value
last = ports.pop()       # takes the last one out and gives it to you
```

| You write | You get |
|---|---|
| `sorted(ports)` | A **new** sorted list |
| `sorted(ports, reverse=True)` | The biggest first |
| `ports.sort()` | Sorts the list itself and gives `None` |
| `sum(ports)`, `min(ports)`, `max(ports)` | Sum, smallest, biggest |
| `", ".join(names)` | One text out of a list of texts |
| `"a b c".split()` | A list out of a text |

An index that does not exist is an error: `IndexError: list index out of range`.

### Two names for one list
```python
a = [22, 80]
b = a              # not a copy: a second name for the same list
b.append(443)
print(a)           # [22, 80, 443]
```

A variable is a label that sticks on a value. With `b = a` two labels stick on one list. For a second list, write `b = a.copy()`. Numbers and text have no such trap, because they never change.

## A list from a list
You often need a list with some of the entries of another one, or with changed entries. The long way:

```python
short = []
for name in names:
    if len(name) < 6:
        short.append(name.upper())
```

The short way is a **list comprehension**. Read it from the middle: for every name in names, if it is short, take name.upper():

```python
short = [name.upper() for name in names if len(name) < 6]
```

Leave out the `if` when you want all of them. If the line gets too long to read, use the long way.

## Dictionaries
A **dictionary** gives you a value for a key, as a phone book gives you a number for a name.

```python
room = {"mira": 12, "priya": 7}
room["mira"]             # 12
room["lena"] = 3         # adds a pair, or changes the old value
del room["priya"]
"lena" in room           # True
```

| You write | You get |
|---|---|
| `room["marcus"]` | `KeyError: 'marcus'`, when there is no such key |
| `room.get("marcus")` | `None` |
| `room.get("marcus", 0)` | The second value, here `0` |
| `for name in room:` | All keys |
| `for name, number in room.items():` | Keys and values together |

Keys must be values that cannot change: text, numbers, tuples. A list as a key gives `TypeError: unhashable type: 'list'`.

## Count things
This pattern is in half of all log tools:

```python
counts = {}
for user in ["root", "mira", "root"]:
    counts[user] = counts.get(user, 0) + 1
# {'root': 2, 'mira': 1}
```

`counts.get(user, 0)` means: the number so far, or 0 when we see this user for the first time. To print the highest first, sort the keys by their value:

```python
for user in sorted(counts, key=counts.get, reverse=True):
    print(user, counts[user])
```

`key=` takes a function. Python calls it for every entry and sorts by the results. The module `collections` has a ready-made counter: `Counter(users).most_common(3)`. You should know both.

## Sets
A **set** keeps every value only once. `set(visitors)` throws away the repeats, so `len(set(visitors))` counts the different ones.

| You write | You get |
|---|---|
| `a - b` | What is only in a |
| `a & b` | What is in both |
| `a \| b` | Everything from both |
| `a ^ b` | What is in only one of them |

An empty set is `set()`, because `{}` is an empty dictionary. A set has no order: print `sorted(s)` when people read it.

This makes a set the best tool for **drift**: what changed since yesterday? New computers, new accounts and new open ports are what you want to see each morning.

## Data inside data
A list of dictionaries is the usual form of a table. It is also what most web services send you.

```python
hosts = [
    {"name": "files01", "ports": [22, 445]},
    {"name": "web01", "ports": [22, 80, 443]},
]
hosts[1]["name"]            # 'web01'
hosts[1]["ports"][0]        # 22

many = [h for h in hosts if len(h["ports"]) > 2]
hosts.sort(key=lambda h: h["name"])
```

`lambda h: h["name"]` is a tiny function without a name: it takes `h` and gives back `h["name"]`. Here it tells `sort` what to compare. In an f-string, use the other kind of quotes inside the braces: `f"{h['name']}"`.

## Data in a file of its own
`inventory.py` holds only data. Another program in the same folder gets it with `from inventory import owners`. In this lab, the tests replace this file with other data. So take everything from there and write nothing of it into your program.

## Walkthrough
1. `python3 -i inventory.py`, then `sorted(open_ports, reverse=True)`
2. `len(set(visitors))` is 8
3. `[v for v in visitors if v.startswith("10.")]`
4. `a` has 3 entries, because `b` is the same list
5. `extra.py`: a loop over `sorted(open_ports)` with `if port not in allowed`
6. `owners["web01"]`: marcus
7. `owners.get("printer", "nobody")`
8. `services.py`: `names.get(int(port), "unknown")`
9. `tally.py`: count with `counts.get(address, 0) + 1`, print with `sorted(counts, key=counts.get, reverse=True)`
10. `today - yesterday`: kiosk-9
11. `drift.py`: two loops, over `today - yesterday` and `yesterday - today`
12. `patch.py`: a comprehension with `s["days"] > 30`, then `sort` with `lambda`

## Further reading
- [Data structures in the Python Tutorial](https://docs.python.org/3.12/tutorial/datastructures.html)
- [How to sort: the official guide](https://docs.python.org/3.12/howto/sorting.html)
- [collections: Counter and other helpers](https://docs.python.org/3.12/library/collections.html)
