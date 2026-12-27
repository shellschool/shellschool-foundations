# Find anything

Search a whole server by name, size, age and owner, then search inside files with grep.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/06-find-and-grep) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Find by property

### 1. Somewhere on this computer is `lost-manifest.txt`. Which folder is it in?

`find` walks through a folder and everything below it. Say where to look, then what to look for: `find /home -name notes.txt`. Folders you may not open cause errors, and `2>/dev/null` hides those.

- You know the name, but not the place. So search from the very top.
- `find`, then where to start, then `-name` and the name. Many folders are closed to you, so add `2>/dev/null` to hide those errors.

**Answer:** `/var/cache/depot/north/old`

### 2. How many files under `/etc` end in `.conf`?

Patterns work here too, but put them in quotes: `'*.conf'`. Otherwise the shell replaces the star before `find` sees it. `| wc -l` counts the lines.

- Search in /etc for every name that ends in .conf, then count the lines.
- The pattern is `'*.conf'`, with quotes. Send the result to `wc -l`.

**Answer:** `3`

### 3. Which file under `/var/log` is larger than 100 KB?

`-size +10k` means larger than 10 KB, and `-size -10k` means smaller. This is how you find what is filling a disk.

- `find` can compare sizes. The plus sign means "more than".
- `-size +100k` means larger than 100 KB. Start in /var/log.

**Answer:** `access.log`

### 4. Something in `/etc` changed in the last day. What?

When something breaks, ask what changed. `-mtime -7` finds what changed in the last week. Add `-type f` to see only files.

- `find` can also compare dates. The option is `-mtime`, and it counts days.
- `-1` means less than one day ago. Add `-type f`, so you see only files.

**Answer:** `night-job`

### 5. Which file in `/srv/share` belongs to martin?

Every file has an owner. After somebody leaves, or an account is hacked, this shows you everything that account left behind.

- Every file has an owner, and `find` can search for it.
- The option is `-user`, followed by the name.

**Answer:** `draft-budget.txt`

### 6. Delete every `.tmp` file under `scratch`, and nothing else, with one `find` command

`find` can also act on what it finds. Always run it without the action first and read the list. Then add `-delete` at the end.

```
find scratch -name '*.tmp' -delete
```

### 7. Find out which file runs when you type `python3`

When you type a name, the shell searches a list of folders and runs the first match. `which` tells you which one it picked. It is useful when two versions are installed.

```
which python3
```

## Search inside files

### 8. How many lines in `/var/log/syslog` contain `error`, in any mix of capitals?

`grep` prints the lines that contain a word: `grep word file`. Add `-i` to ignore capitals and `-c` to get only the number.

- `grep` can count for you, and it can ignore capital letters.
- `-c` counts and `-i` ignores case. You can join them.

**Answer:** `43`

### 9. A password is written in a file under `/etc`. Which file?

With `-r`, `grep` searches every file below a folder and prints the name in front of each match. Attackers run exactly this after getting in.

- Search inside all files of /etc for the word "password".
- `-r` goes through all folders, and `-i` also finds PASSWORD. Hide the errors with `2>/dev/null`.

**Answer:** `/etc/harbour-sync/sync.conf`

### 10. Show `/etc/ssh/sshd_config` without comments and empty lines

`-v` turns the search around, so it shows lines that do **not** match. `^` is the start of a line and `$` the end. With `-E` you can give two patterns, separated by `|`.

```
grep -vE '^#|^$' /etc/ssh/sshd_config
```

### 11. Print a line of the log together with the lines around it

One line seldom tells the whole story. `-A` shows lines after the match, `-B` before it, and `-C` on both sides.

```
grep -C 2 ERROR /var/log/syslog
```

### 12. One file under `/opt` holds a flag. Find it

You know what the text looks like, but not where it is. All flags start with the same word, so search for that.

- The flag is inside a file, so search by content, not by name.
- Every flag starts with SHELLSCHOOL. Search all of /opt for it.

**Answer:** `SHELLSCHOOL{grep_finds_it_all}`
