# Lists, dictionaries and sets

Security data comes in heaps. Keep it in lists, look it up in dictionaries, compare it with sets, and count who failed to log in most often.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/04-lists-and-dictionaries) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Lists

### 1. Load `inventory.py` into the prompt with `python3 -i inventory.py`. Show `open_ports` sorted, the biggest first

A **list** keeps many values in one variable, in an order. `sorted()` gives you a new, sorted list and leaves the old one alone. That is what you want when you only look at data.

```
python3 -i inventory.py
sorted(open_ports, reverse=True)
```

### 2. How many different addresses are in `visitors`?

The log has 20 lines, but some visitors come often. A **set** keeps every value only once. How many different addresses there are is a question you ask of every log.

- Which of the four collections has no repeats?
- `set(visitors)` throws the repeats away. Then count.

**Answer:** `8`

### 3. Make a list of all entries in `visitors` that begin with `10.`, with one line at the prompt

Private addresses are your own network, everything else is outside. With a **list comprehension** you pick entries from a list in one line. It reads almost like the sentence "all v in visitors that start with 10."

```
[v for v in visitors if v.startswith("10.")]
```

### 4. Type `a = [22, 80]`, then `b = a`, then `b.append(443)`. How many entries does `a` have now?

This surprises everybody once. `b = a` does not copy the list. Both names stick on the same one, so a change through `b` is visible through `a`. If you want a second list, write `a.copy()`.

- Type the three commands at the prompt, then look at `a`.
- You added something to `b`. Is `a` another list?

**Answer:** `3`

### 5. Write `extra.py`: it prints every port of `open_ports` that is not in `allowed`, one per line, the smallest first

Compare what is open with what may be open: that is the heart of every port scan report. Ports 3389 and 5432 on a web server would be remote desktop and a database, and both should not be open to the world.

```
exit()
cat > extra.py << 'EOF'
from inventory import open_ports, allowed

for port in sorted(open_ports):
    if port not in allowed:
        print(port)
EOF
python3 extra.py
```

## Dictionaries

### 6. Who looks after `web01`? Ask the dictionary `owners`

A **dictionary** has pairs of a key and a value. You ask with the key in square brackets and get the value. It stays fast with a million entries, because Python does not have to search.

- Load the data again: `python3 -i inventory.py`. The key is the name of the server.
- The key is text, so it needs quotes, and it stands in square brackets.

**Answer:** `martin`

### 7. Ask `owners` for `printer`, so that you get `'nobody'` and not an error

Square brackets insist: no key, then an error. `get()` is polite: you can say what you want to have in that case. Which one is better? For a typing mistake in your own program, the error. For data from outside, `get()`.

```
python3 -i inventory.py
owners.get("printer", "nobody")
```

### 8. `services.py` stops at a port that it does not know. Let it print `unknown` instead and go on

One strange port, and the whole report is gone. Programs that read data from outside have to expect what nobody expected. You already know the method that does not insist.

```
exit()
echo 22 9100 80 | python3 services.py
sed -i 's/names\[int(port)\]/names.get(int(port), "unknown")/' services.py
echo 22 9100 80 | python3 services.py
```

### 9. Write `tally.py`: it counts how often each address is in `failed` and prints `address count`, the highest count first

Who tried most often? With a dictionary you need one pass over the data, however many addresses there are. This pattern, count and then sort by the count, is worth learning by heart.

```
cat > tally.py << 'EOF'
from inventory import failed

counts = {}
for address in failed:
    counts[address] = counts.get(address, 0) + 1

for address in sorted(counts, key=counts.get, reverse=True):
    print(address, counts[address])
EOF
python3 tally.py
```

## Compare and combine

### 10. Which computer is in `today` but not in `yesterday`?

Yesterday and today are two sets of computers. With a minus sign you get what is only in the first one. A computer that nobody knows is the most interesting line of a morning report.

- Load the data into the prompt. Sets can be subtracted, like numbers.
- The order matters: what is in today, without everything from yesterday?

**Answer:** `kiosk-9`

### 11. Write `drift.py`: it prints `New: name` for every new computer and `Gone: name` for every missing one, both sorted

**Drift** means that something moved away from the known state. Put it into a program, and it will tell you every morning. When nothing has changed, the best report is an empty one.

```
cat > drift.py << 'EOF'
from inventory import yesterday, today

for name in sorted(today - yesterday):
    print("New:", name)
for name in sorted(yesterday - today):
    print("Gone:", name)
EOF
python3 drift.py
```

### 12. Write `patch.py`: it lists the servers whose last update is more than 30 days ago, the oldest first

A list of dictionaries is how tables look in Python. Filter it, sort it, print it: with these three steps you answer most questions of an inventory. Old servers without updates are where attackers get in.

```
cat > patch.py << 'EOF'
from inventory import servers

late = [s for s in servers if s["days"] > 30]
late.sort(key=lambda s: s["days"], reverse=True)
for s in late:
    print(f"{s['name']} ({s['owner']}): {s['days']} days")
EOF
python3 patch.py
```
