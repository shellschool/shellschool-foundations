# Decisions and loops

A program becomes useful when it can choose and repeat. Sort ports, count failed logins, stop a program that runs for ever, and find the PIN of a toy lock.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/03-decisions-and-loops) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Decide

### 1. Ask Python: is `"10" < "9"`? Mind the quotes

Text is compared letter by letter, as in a dictionary, and not by its value. Version numbers and ports that came from a file are text. Whoever forgets `int()` gets wrong results without any error message.

- Start `python3` and type the question with its quotes.
- `"10" < "9"`. Compare the first characters: 1 and 9.

**Answer:** `True`

### 2. Write `port.py`: it asks for a port and prints `well-known` (0 to 1023), `registered` (1024 to 49151), `dynamic` (49152 to 65535) or `not a port`

The official ranges of ports are a good first decision. Python takes the first condition that is true and skips the rest, so put them in a clever order. The tests try the numbers at the borders, because mistakes sit there.

```
cat > port.py << 'EOF'
port = int(input("Port: "))
if port < 0 or port > 65535:
    print("not a port")
elif port < 1024:
    print("well-known")
elif port < 49152:
    print("registered")
else:
    print("dynamic")
EOF
echo 8080 | python3 port.py
```

### 3. `login.py` should look closer at admin and root only. Try it with `mary`, then repair it

This mistake has let the wrong people into real systems. The line reads well in English, but Python takes `"root"` as a question of its own, and a text that is not empty counts as true.

```
echo mary | python3 login.py
sed -i 's/or "root"/or user == "root"/' login.py
echo mary | python3 login.py
```

## Repeat

### 4. How many numbers are in `range(1, 1024)`?

`range()` begins with the first number and stops **before** the last one. That feels odd for a day and practical for the rest of your life. A port scan with `range(1, 1024)` never touches port 1024.

- `len()` counts numbers in a range too.
- Type `len(range(1, 1024))` at the prompt.

**Answer:** `1023`

### 5. Write `hosts.py`: it asks for the first and the last host number and prints every address, for example `10.20.4.1` to `10.20.4.5`

Lists of addresses are the start of every inventory and every scan. The loop gives you the numbers, and an f-string builds the addresses. The last host that the user names should be on the list.

```
cat > hosts.py << 'EOF'
first = int(input("First: "))
last = int(input("Last: "))
for host in range(first, last + 1):
    print(f"10.20.4.{host}")
EOF
printf '1\n5\n' | python3 hosts.py
```

### 6. Write `count.py`: it reads lines until an empty line comes, then prints `Failed logins:` and how many lines had the word `Failed`

You do not know how many lines will come, so `for` with a number does not fit. An endless loop with a way out does: read, check whether it is over, count. Programs that read from a network work in the same way.

```
cat > count.py << 'EOF'
failed = 0
while True:
    line = input()
    if line == "":
        break
    if "Failed" in line:
        failed += 1
print("Failed logins:", failed)
EOF
printf 'Failed password for root\nAccepted password for mary\n\n' | python3 count.py
```

### 7. Start `beacon.py`. It does not stop as it should. Stop it with Ctrl+C

Every programmer writes an endless loop some day, usually on a Friday. The program is not broken and not evil, it only waits for something that never happens. Ctrl+C sends it a signal, and Python stops where it is.

- `python3 beacon.py`, wait for some lines, then press Ctrl+C.
- Python answers `KeyboardInterrupt`.

### 8. Repair `beacon.py`, so that it sends `ping 1` to `ping 5` and then prints `done`

The message after Ctrl+C shows where the program was. The condition is `n <= 5`, and nothing in the loop ever changes `n`. So the answer is always the same: yes, go on.

```
sed -i 's/^    time.sleep(0.5)/&\n    n += 1/' beacon.py
python3 beacon.py
```

## Put it together

### 9. Write `pin.py`: it gives three tries for the PIN 4071 and prints `Open`, or `Locked` after the third mistake

A limit for wrong tries is the cheapest protection against guessing. Here you build it yourself. The interesting part is the end: the program has to know whether the loop was left by `break` or used up all its rounds.

```
cat > pin.py << 'EOF'
for attempt in range(3):
    pin = input("PIN: ")
    if pin == "4071":
        print("Open")
        break
    print("Wrong")
else:
    print("Locked")
EOF
printf '1\n2\n3\n' | python3 pin.py
```

### 10. How many PINs from 0000 to 9999 have no 0 in them? Let a loop count

Password rules make guessing easier when they forbid too much. If a PIN may not have a zero, an attacker has a third less to try. `f"{n:04d}"` turns 7 into `0007`, so that you really look at four digits.

- A counter, a loop over `range(10000)`, and one `if`.
- The question in the loop: `if "0" not in f"{n:04d}":`. When it is true, the counter grows by 1.

**Answer:** `6561`

### 11. The toy lock in `lock.py` has forgotten its owner. Let a loop try all PINs. Which one opens it?

The lock keeps a **hash** of its PIN, not the PIN. You will learn more about hashes in a later lab. Nobody can calculate the PIN backwards, but with only 10,000 possibilities nobody has to. This is **brute force**.

- Import the function, then loop over all PINs as in the task before.
- In the loop: `pin = f"{n:04d}"`, then `if opens(pin):` prints it and stops.

**Answer:** `7319`

### 12. Write `policy.py`: it asks for a new password until one is good, and then prints `Accepted`

A good password check tells people what is wrong and asks again. Long is more important than complicated: NIST says so since 2017. And the name of the company is the first word that an attacker tries.

```
cat > policy.py << 'EOF'
while True:
    password = input("New password: ")
    if len(password) < 12:
        print("Too short")
        continue
    if "harbour" in password.lower():
        print("Not the company name")
        continue
    print("Accepted")
    break
EOF
printf 'ship\nblue crane over berth 4\n' | python3 policy.py
```
