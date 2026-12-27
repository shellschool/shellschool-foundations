# Word lists and own scripts

Many tools do nothing but try words: names of folders on a web server, names of users, passwords in a test that the client has ordered. Such a tool is as good as its list. And the small scripts that you write yourself are as good as the day on which somebody else can use them. This lab is about both, and about what must never be in either.

## What you'll learn

- How to clean, merge and shorten word lists
- How long a list takes, and what the target feels of it
- Which data you must not own, and what a licence allows
- How to keep your own scripts in a repository without secrets

## Dirt in lists

Lists come from many hands. Look at a new one before you use it:

```bash
wc -l list.txt            # how many lines
file list.txt             # which kind of text
head list.txt
sort list.txt | uniq -d   # words that come more than once
```

| Dirt | What happens | Remove it with |
|---|---|---|
| Double words | the same request twice | `sort -u` |
| Windows line ends (CRLF) | an invisible sign hangs at every word, so **nothing** is found | `sed -i 's/\r$//' list.txt` or `dos2unix` |
| Comments and empty lines | senseless requests | `grep -v '^#'` and `grep -v '^$'` |
| Spaces at the end | like CRLF | `sed -i 's/ *$//' list.txt` |

All steps in one line, with pipes:

```bash
cat lists/*.txt | tr -d '\r' | grep -v '^#' | grep -v '^$' | sort -u > web.txt
```

`sort -u` sorts and keeps each line once.

## Size and time

Before you start, calculate:

> words / requests in a second = seconds

220,000 words with 20 requests in a second are 11,000 seconds, which is about three hours. At 200 requests in a second it would be 18 minutes, and perhaps the end of the test system. More about that in lab 13.

So **small and fitting beats big**. A list of 100 words from the world of the client (berth, ferry, timetable) finds more than the first hour of a giant list. Good sources are the website of the client, its documents, and the names of its products.

For passwords, the rules of the client make the list shorter. If a password needs 10 characters or more, nobody has a shorter one:

```bash
awk 'length >= 10' seen-often.txt
```

Sometimes the **order** is the most valuable part: the frequent ones first. Often only three tries are allowed before an account is locked. `sort -u` would destroy that order. This removes double lines and keeps it:

```bash
awk '!seen[$0]++' seen-often.txt > top.txt
```

`seen` is a table that counts each line. Only when the counter was 0, the line is printed.

Password tests are only for clients who have ordered them, with accounts that the rules allow.

## What you must not own

There are lists of passwords that were counted in old leaks, without any names. Researchers and testers use them, and browsers warn with them. That is something else than the leak itself:

| | Allowed? |
|---|---|
| A list of common passwords, without persons | yes, if the licence fits |
| Addresses or names **with** their passwords | **no**. Personal data, collected without consent |
| Data of an old client | no. They belong to the client, see lab 11 |
| A list from a university, "research only" | not for paid work |

In Europe, the GDPR covers each address of a person, even on your own laptop. So write down the **source** and the **licence** of each list, in a small file next to them.

## Your own scripts

A script that works on your computer today should also work on another one in a year. Four habits:

1. **Quotation marks** around every variable: `"$out"`, and `"$@"` for all arguments. Otherwise a name with a space falls into pieces.
2. Say how it is used, and stop with an exit code that is not 0 when something is missing.
3. Let `shellcheck` read it. It finds what you do not see, and explains it.
4. No fixed secrets, no names of clients.

```bash
#!/bin/bash
# mklist: makes one clean word list out of several
if [ $# -lt 2 ]; then
  echo "Use: mklist OUTPUT INPUT..." >&2
  exit 2
fi
out=$1
shift
cat -- "$@" | tr -d '\r' | grep -v '^#' | grep -v '^$' | sort -u > "$out"
```

`shift` throws away the first argument, so that `"$@"` holds only the input files.

## A repository that you can show

Tools, lists and templates go into a **private Git repository**. Then you have a history, a copy on another computer, and the same state as your colleagues. What does not belong there: results, logs, data of clients, passwords, keys.

`.gitignore` keeps the usual accidents out:

```
*.log
loot/
.env
```

Look for secrets **before** the first commit, because Git forgets nothing. You know that from module 26. `gitleaks` searches files for patterns of keys and tokens:

```bash
gitleaks dir . -v
```

Versions before 8.19, as in Ubuntu 24.04, do not know `dir`. There it is `gitleaks detect --no-git -s . -v`.

It finds what looks like a key. It does not find "the password of the boss is his dog" in a note. So it helps you, and it does not replace you.

A secret that a script needs comes from the environment. The script then holds only the name:

```bash
curl -H "Authorization: Bearer ${CHAT_TOKEN:?is not set}" ...
```

`${NAME:?text}` stops with the text if the variable is empty. The value itself lies in your password manager (lab 10).

## Walkthrough

1. `cat lists/*.txt | wc -l`.
2. `file lists/*.txt`.
3. Remove the `\r` with `sed`.
4. One pipe makes `web.txt`.
5. 220,000 / 20, and then into hours.
6. `awk 'length >= 10'` and `sort -u`.
7. `awk '!seen[$0]++'`.
8. Look for `@` in the password files.
9. Delete the file.
10. Read the licences in `SOURCES.md`.
11. Repair `mklist`: quotation marks, comments, empty lines.
12. `gitleaks dir . -v` in `~/toolkit`.
13. Replace the token by `$CHAT_TOKEN`.
14. `git init`, `.gitignore`, `git add`, `git commit`.

## Further reading

- [ShellCheck wiki: SC2068, quote array expansions](https://www.shellcheck.net/wiki/SC2068)
- [Gitleaks](https://github.com/gitleaks/gitleaks)
- [SecLists, a well-known collection of lists for testers](https://github.com/danielmiessler/SecLists)
- [NIST SP 800-63B-4, Password verifiers and lists of common passwords](https://pages.nist.gov/800-63-4/sp800-63b.html)
