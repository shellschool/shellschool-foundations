# Text and numbers

Every tool turns text into numbers and back. Cut banners and mail addresses apart, clean what people typed, calculate with it, and print a result that somebody can read.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/02-text-and-numbers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Kinds of values

### 1. What type does Python give to `"443"`, with the quotes? Ask with `type()`

For a person, `443` and `"443"` look the same. Python treats them differently: one is a number, the other is a row of three characters. Many first errors come from mixing them, so learn to ask.

- Start `python3`. There is a function that tells you the type of a value.
- Put the value with its quotes between the brackets: `type("443")`.

**Answer:** `str`

### 2. At the prompt, turn the text `"443"` into a number and add 1 to it

Everything that comes from outside is text: input, files, answers from servers. `int()` makes a number out of it. If the text is not a number, you get a `ValueError`, which is much better than a wrong result.

```
python3
int("443") + 1
```

### 3. A log has 10000 lines. You cut it into files of 750 lines. How many lines are in the last, incomplete file?

There are three ways to divide. `/` gives a fraction, `//` how often it fits, and `%` what is left over. The last one is called **modulo**, and you will meet it again in loops, clocks and encryption.

- You need the rest of a division, not the result.
- The sign is `%`.

**Answer:** `250`

## Work with text

### 4. Load `samples.py` with `python3 -i samples.py`. How many characters does `token` have?

`python3 -i file.py` runs a file and then leaves you at the prompt, with all its variables. That is handy for looking at data. `len()` counts characters, and works for lists and other things too.

- Leave the prompt first if you are still in it: `exit()`. Then start the file with `-i`.
- The function for the length is `len`.

**Answer:** `21`

### 5. Cut `OpenSSH_8.9p1` out of `banner`, at the same prompt

Servers introduce themselves with a **banner**. The version in it tells you which updates are missing, so scanners cut it out all day. You can count the positions, or split at a sign and cut the rest.

```
exit()
python3 -i samples.py
banner.split()[0][8:]
```

### 6. Make a clean address out of `messy`: no spaces around it, only small letters

Block lists miss an address when somebody writes it with a capital or a space. So tools bring everything into one form before they compare. This is called **normalising**, and forgetting it has made many filters useless.

```
messy.strip().lower()
```

### 7. How many characters does Python count in `"C:\new"`?

The backslash gives the next letter a special meaning. In `"C:\new"` this happens by accident. The program does not crash, it looks for a file that does not exist. Such mistakes are hard to see.

- Try it: `print("C:\new")`. What happened to the n?
- `\n` is one single character: a new line. Now count with `len("C:\new")`.

**Answer:** `5`

## Your own programs

### 8. `containers.py` stops with an error. Repair it

A colleague wrote this for the yard, tested it with nothing, and went home. The message is about types: `input()` always gives text. This is the most frequent error of all beginners, so meet it once on purpose.

```
exit()
echo 30 | python3 containers.py
sed -i 's/input(\(.*\))/int(input(\1))/' containers.py
echo 30 | python3 containers.py
```

### 9. Write `mask.py`: it asks for a secret and prints its first 4 characters, three dots, and how long it is

Tokens in log files are a gift for attackers. Good tools print only the beginning, so that you can recognise a token without being able to use it. You need a slice for the start and `len()` for the length.

```
cat > mask.py << 'EOF'
secret = input("Secret: ")
print(f"{secret[:4]}... ({len(secret)} characters)")
EOF
echo hl_live_7QxM2vRt9KpLw | python3 mask.py
```

### 10. Write `mail.py`: it asks for a mail address and prints two lines, `User: ...` and `Domain: ...`

The part before the `@` is the account and the part behind it is the domain. Almost every report about phishing starts with counting the domains. Clean first, then split.

```
cat > mail.py << 'EOF'
address = input("Mail address: ").strip().lower()
user, domain = address.split("@")
print("User:", user)
print("Domain:", domain)
EOF
echo '  Lily@Harbourline.LAB ' | python3 mail.py
```

### 11. Write `disk.py`: it asks for the used GB, then for the total GB, and prints for example `Used: 62.5 %`

Nobody reads `62.54128440366973 percent`. In an f-string you say after a colon how a number should look. The calculation may stand inside the braces too.

```
cat > disk.py << 'EOF'
used = float(input("Used GB: "))
total = float(input("Total GB: "))
print(f"Used: {used / total * 100:.1f} %")
EOF
printf '37.5\n60\n' | python3 disk.py
```

### 12. Write `crack.py`: it asks for a length and prints how many passwords of small letters exist, and how many hours it takes to try them all

This is the calculation behind every password rule. Each letter more multiplies the work by 26. With three letters more, 21 seconds turn into four days. A computer with good graphics cards really tries ten thousand million simple hashes per second.

```
cat > crack.py << 'EOF'
length = int(input("Length: "))
passwords = 26 ** length
hours = passwords / 10_000_000_000 / 3600
print(f"{passwords:,} passwords")
print(f"{hours:.2f} hours")
EOF
echo 11 | python3 crack.py
```
