# Word lists and own scripts

Clean and merge word lists, fit them to a client, throw out what nobody may own, and put your own scripts into a repository that you could show to anybody.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/08-wordlists) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Clean the lists

### 1. Three lists lie in `lists`. How many lines do `common.txt`, `harbour.txt` and `developers.txt` have together?

First count, so that you can see later what the cleaning has changed.

- `wc -l` counts lines.
- Send all three files through one pipe: `cat lists/*.txt | wc -l`. The star with `.txt` leaves out `SOURCES.md`.

**Answer:** `119`

### 2. One of the three comes from a Windows computer: its lines end differently. Which file is it?

Windows ends a line with two signs, `\r\n`, Linux with one. The extra one is invisible, but a tool would ask the server for `berth` plus this sign, and nothing would ever be found.

- `file` tells you which kind of text a file is.
- `file lists/*.txt`, and look for "CRLF".

**Answer:** `harbour.txt`

### 3. Repair it, so that the lines end like in the other two

One invisible sign at the end of each line has to go. After that, a word from this file looks the same to the computer as the same word from the other files.

```
sed -i 's/\r$//' lists/harbour.txt
```

### 4. Make one list `web.txt` out of the three: sorted, every word once, no comments, no empty lines

Four small programs, joined by pipes, turn three dirty lists into one clean one. The more such lines you know, the fewer special tools you need.

```
cat lists/*.txt | grep -v '^#' | grep -v '^$' | sort -u > web.txt
```

## Lists that fit

### 5. `README`s on the internet recommend lists with 220,000 words. Your client allows 20 requests in a second. How many hours would that take? Round to a whole number

A number that you should have in your head before you press Enter.

- 220,000 words divided by 20 requests in a second gives seconds.
- 11,000 seconds. An hour has 3,600.

**Answer:** `3`

### 6. The client asks for passwords with **10 characters or more**. Take only those from `passwords/seen-often.txt`, each one once, and write them to `policy10.txt`

A rule of the client makes your list shorter: if every password needs 10 characters, you can throw away all the others.

```
awk 'length >= 10' passwords/seen-often.txt | sort -u > policy10.txt
```

### 7. `seen-often.txt` is sorted by how often a password was seen, so its order is valuable. Remove the double lines **without** changing the order, into `top.txt`

Here the first line is worth more than the last. If three tries are allowed, you want the three most frequent ones, not three that begin with 1.

```
awk '!seen[$0]++' passwords/seen-often.txt > top.txt
```

## What you must not own

### 8. One file in `passwords` contains real people: addresses with passwords. Which file must you not keep?

A list of passwords is a tool. A list of persons with their passwords is something else, no matter how you got it.

- Look at the first lines of both files in `passwords`.
- An e-mail address has an `@`. `grep -l '@' passwords/*` prints the names of the files.

**Answer:** `export-2025.txt`

### 9. Delete it

There is no good reason to keep it. Not encrypted, not "for later", and certainly not for trying if the passwords still work.

```
rm passwords/export-2025.txt
```

### 10. `lists/SOURCES.md` names a list that may not be used for paid work. Which one?

A good habit of Simon: he has written down the sources. One of them has a condition that a firm cannot fulfil.

- `cat lists/SOURCES.md`, and read the column Licence.
- "Research only, no commercial use" is the problem.

**Answer:** `university-list.txt`

## The repository

### 11. Now the folder `~/toolkit`. The script `bin/mklist` breaks when a file name has a space, and it keeps comments and empty lines. Repair it

The script does by itself what you have just typed. But try it with a file called `my words.txt`, and it falls to pieces.

```
cd ~/toolkit
printf '%s\n' '#!/bin/bash' '# mklist: makes one clean word list out of several' 'if [ $# -lt 2 ]; then echo "Use: mklist OUTPUT INPUT..." >&2; exit 2; fi' 'out=$1' 'shift' "cat -- \"\$@\" | tr -d '\r' | grep -v '^#' | grep -v '^\$' | sort -u > \"\$out\"" > bin/mklist
bin/mklist /tmp/x.txt samples/*
```

### 12. Before anything goes into a repository: look for secrets with `gitleaks`. In which file is one?

Git forgets nothing. So look before the first commit, not after the first push.

- In `~/toolkit`: `gitleaks dir . -v`.
- Each finding shows the file and the line.

**Answer:** `bin/notify.sh`

### 13. Take the token out of the script: it shall come from the environment, as `$CHAT_TOKEN`

The script needs the token, but it does not have to own it. It only has to know the name of the variable.

```
sed -i '/^chat_token=/d; s/\$chat_token/$CHAT_TOKEN/' bin/notify.sh
```

### 14. Make `~/toolkit` a Git repository, with a `.gitignore` that keeps `*.log` and the folder `loot/` out, copy `web.txt` into `lists/`, and commit everything

Now it is clean, and it can begin its history. The `.gitignore` comes with the first commit, so that logs and results never get in by mistake.

```
cd ~/toolkit
git init
printf '*.log\nloot/\n' > .gitignore
mkdir -p lists
cp ~/words/web.txt lists/
git add .
git commit -m "Scripts and lists of the team"
```
