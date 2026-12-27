# What belongs in a toolkit

A carpenter knows every tool on the wall: what it is for, where it was bought, and when the blade was last sharpened. Many people in security cannot say that about their own computer. This module is about the workshop: the lab, the tools, the notes, the keys and the backups. It is less exciting than an attack, and it decides whether you can be trusted with the systems of a client.

## What you'll learn

- What a toolkit is made of, and how to keep an inventory of it
- Who decides what you may do with a tool
- How to read a permission, with its addresses and dates
- How to build a guard, so that a typing mistake does not become a crime

## The parts of a toolkit

| Part | Examples | Lab in this module |
|---|---|---|
| A place to work and to practise | host, attack machine, targets | 2 and 3 |
| Programs | scanners, a proxy, a terminal | 4 to 7 |
| Material | word lists, own scripts, templates | 8 |
| Memory | notes, evidence, logs | 6 and 9 |
| Secrets | passwords, keys, data of clients | 10 and 11 |
| Protection | safe handling of files, rules during a test | 12 and 13 |
| A way back | backups, a script that rebuilds it all | 14 |

You need fewer programs than you think. Ten tools that you know well beat a hundred that you have only installed.

## An inventory of your tools

Write down for each program: **name, purpose, source, version, licence** and the **date of the last update**. A table in a text file is enough, for example as **CSV** (comma-separated values):

```
name,purpose,source,version,licence,updated
exiftool,evidence,apt,12.76,GPL-1.0 or Artistic,2026-04-08
```

That small file answers the questions that will come:

- *A weakness was found in version 2.2. Do we have it?* Look at `version`.
- *May I use this for a paying client?* Look at `licence`. "Non-commercial" means: not for paid work.
- *Is anybody still looking after it?* A tool without an update for years may still work, but nobody repairs its holes.
- *Where did this come from?* If the answer is "from a chat", it does not stay.

Compare the list with the disk from time to time. A program that is on no list is either forgotten or unwanted:

```bash
for f in bin/*; do
  n=$(basename "$f")
  grep -q "^$n," inventory.csv || echo "not on the list: $n"
done
```

Read an unknown script with `cat` or `less`. Never start it "to see what it does".

## The rule before all others

A tool is neither good nor bad. The same port scan is exercise on your own machine and an offence on the machine of somebody else. In the United Kingdom, the Computer Misuse Act 1990 makes **unauthorised access** a crime, even if nothing is damaged. In the United States it is the Computer Fraud and Abuse Act, in the European Union each country has its law after Directive 2013/40/EU. The words differ, the core is the same: **who owns the system decides, and you need the permission before you begin.**

| Situation | May you? |
|---|---|
| Your own machine, in your own lab | Yes |
| The system of a client, named in a signed permission, within the dates | Yes, by its rules |
| A system of the same client that is not on the list | Ask first |
| A firm that publishes a programme for people who find bugs | By the rules of that programme |
| A rented server | Read the rules of the provider, load tests are usually forbidden |
| Somebody else's account, or data from a leak | No |

How a permission is made and what belongs in it was the subject of module 25. Here you need the three facts that you check **every day** before you start: the addresses, the dates, and the telephone number for trouble.

## A guard against typing mistakes

`198.51.100.48` instead of `198.51.100.84`: two digits changed places, and you are scanning a stranger. People make such mistakes, especially in the evening. So let the computer check.

The list of allowed addresses stands in a file, one in each line. `grep` can compare:

| Option | Meaning |
|---|---|
| `-F` | take the text as it is. A point is a point, not "any character" |
| `-x` | the **whole** line must fit, not only a part of it |
| `-q` | print nothing, only answer with the exit code |
| `-f FILE` | take the search words from a file |
| `-v` | show the lines that do **not** fit |

```bash
grep -vxFf scope.txt targets.txt      # targets that are not in the scope
```

As a script, with an **exit code** that other programs understand (0 is yes, everything else is no):

```bash
#!/bin/bash
scope=~/client/scope.txt
if grep -qxF -- "$1" "$scope"; then
  echo "$1: go ahead"
else
  echo "$1: NOT in the scope" >&2
  exit 1
fi
```

`&&` runs the second command only if the first one said yes:

```bash
guard 198.51.100.80 && keel -host 198.51.100.80
```

`keel` is an invented program of these labs. It asks a computer if a few ports are open.

## Walkthrough

1. Count the lines with `,recon,` in the inventory.
2. Find the licence that forbids paid work.
3. Sort by the last column. The oldest date comes first.
4. Compare the files in `bin` with the names in the inventory.
5. Read the unknown script and find the address in it.
6. Delete the script.
7. Decide the eight situations in the Case Desk.
8. Read the last day of the permission.
9. Compare `targets.txt` with `scope.txt`.
10. Repair `guard` with `grep -qxF` and an exit code.
11. Use `guard` and `keel` in one line, joined with `&&`.
12. Bring the inventory up to date.

## Further reading

- [Computer Misuse Act 1990](https://www.legislation.gov.uk/ukpga/1990/18/contents) (legislation.gov.uk)
- [NIST SP 800-115, Technical Guide to Information Security Testing and Assessment](https://csrc.nist.gov/pubs/sp/800/115/final)
- [CIS Critical Security Control 2: Inventory and Control of Software Assets](https://www.cisecurity.org/controls/inventory-and-control-of-software-assets)
