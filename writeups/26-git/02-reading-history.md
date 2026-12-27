# Reading history

Ask a repository who changed what, when and why, and find one line in years of work.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/02-reading-history) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The log

### 1. How many commits does this repository have?

The number of commits tells you at once what kind of project you see: a weekend experiment or years of work. The Repo Graph window shows the same commits as a picture.

- Print the log with one line per commit, then count the lines.
- `git log --oneline` gives one line per commit. `wc -l` counts lines.

**Answer:** `14`

### 2. Who made the newest commit?

The log starts with the newest commit. With `-1` you see only that one, with author, date and message.

- Limit the log to one commit.
- `git log -1`

**Answer:** `Mary Oakley`

### 3. Look into the commit Rename settings.ini to board.conf. Which other file was changed in it?

A commit is one step, and all files that belong to that step are in it. When a file is renamed, other files that use its name must change too. A good commit does both at once.

- First find the hash of the commit in `git log --oneline`. Then open it.
- `git show`, a space and the first characters of the hash. With `--stat` you see only the file names.

**Answer:** `show.sh`

### 4. Which ship was at berth 2 in version `v1.0`?

Tags are fixed names for versions. With `version:file` you can read any file in any version, without changing anything in your folder.

- The command is `git show`. It takes the tag and the file, joined with a colon.
- `git show v1.0:berths.csv`

**Answer:** `Gannet`

## Filters

### 5. How many commits are from Paige Riley?

In an investigation, you often start with one person or one account: what did it touch? `--author` compares your text with the name and the address. Remember that both can be faked.

- There is an option called `--author`.
- `git log --author=Paige --oneline`, and count the lines. Or let `git shortlog -sn` count for everybody.

**Answer:** `4`

### 6. Why does the board refresh every 30 seconds? Find the commit message. Who complained?

The change itself shows that 60 became 30. Only the message says why. That is the reason to write a second paragraph when the reason is not obvious.

- Search the messages with `--grep`. A word like Refresh is enough.
- `git log --grep=Refresh`, and read the whole message.

**Answer:** `the night shift`

### 7. How many commits were made after 10 November 2026?

Something broke on the 11th. What was changed since? A limit in time makes the list short. Without a time of day, Git uses the current time, so be exact when it matters.

- The option is `--since`. Its value is a date, for example `2026-11-10`.
- `git log --oneline --since="2026-11-10 23:59"`

**Answer:** `4`

### 8. `board.conf` had another name before. Follow its history. In how many commits was this file touched, with both names?

Git does not store renames. It notices that a file disappeared while a very similar one appeared. `--follow` uses that to continue with the older name.

- `git log -- board.conf` stops at the rename. An extra option goes on.
- The option is `--follow`.

**Answer:** `5`

## Search and compare

### 9. Compare `v1.0` with `v2.0`. How many files are different?

Before an update, you want to know what is different between two versions. `git diff` compares any two commits. For an overview, take the summary.

- `git diff` with two names, and an option for a summary.
- `git diff v1.0 v2.0 --stat`. The last line counts the files. A renamed file counts as one.

**Answer:** `3`

### 10. A phone number stood in the readme for a while. Search all commits for `7946`. What was the full number?

This is how leaked data is found. The readme of today looks innocent, but the history remembers what stood there. A search over all commits takes less than a second, for you and for an attacker.

- `git log -S` followed by the text shows the commits that added or removed it.
- Add `-p`, so that you also see the lines: `git log -S 7946 -p`.

**Answer:** `+44 20 7946 0917`

### 11. Who wrote the line `timeout=30` in `board.conf`?

`git blame` answers one question: which commit changed this line last? From there you go to the message and find the reason. Here the reason is a slow network in the hall.

- The command has an unfriendly name: `git blame`, followed by the file.
- `git blame board.conf`, then look at the line with the timeout.

**Answer:** `Lily Bright`

### 12. Make the short command `git lg`, for a log with one line per commit, the graph and all branches. Then use it

You will want this view many times a day. An alias saves the typing. It is an ordinary setting in your `~/.gitconfig`, so it works in all repositories.

```
git config --global alias.lg "log --oneline --graph --all"
git lg
```
