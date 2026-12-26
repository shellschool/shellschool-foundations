# Cut, sort, sed and awk

## What you'll learn
- How to answer a question from a log in one line
- How to change text without an editor
- What encodings and checksums are for

## Tools
| Command | Does |
|---|---|
| `cut -d, -f2` | Takes columns. `-d` is the separator, `-c1-5` takes characters |
| `sort` | Sorts. `-n` numbers, `-r` reverse, `-k2` by column 2, `-t,` separator, `-h` sizes like 2K, `-u` unique |
| `uniq -c` | Counts repeated neighbours. `-d` shows only repeats |
| `tr a-z A-Z` | Swaps characters. `-d` deletes, `-s` squeezes repeats |
| `paste a b` | Puts files side by side |
| `column -t` | Lines columns up |
| `sed` | Edits a stream |
| `awk` | A small language for rows and columns |

## sed in five lines
| Write | Does |
|---|---|
| `sed 's/old/new/g'` | Replace everywhere |
| `sed -n '10,12p'` | Print only lines 10 to 12 |
| `sed '/^#/d'` | Delete lines that match |
| `sed -E 's/(\w+) (\w+)/\2 \1/'` | Reuse parts of the match |
| `sed -i.bak 's/a/b/g' f` | Change the file and keep a copy |

## awk in five lines
| Write | Does |
|---|---|
| `awk '{print $1, $3}'` | Print columns 1 and 3 |
| `awk -F: '{print $1}'` | Use `:` as the separator |
| `awk '$9 == 404'` | Keep rows that match |
| `awk '{s += $4} END {print s}'` | Add up a column |
| `awk '{n[$1]++} END {for (k in n) print n[k], k}'` | Count by group |

## Encoding, hashing, encryption
| | Purpose | Can be undone by |
|---|---|---|
| **Encoding** (`base64`) | Carry bytes safely as text | Anyone |
| **Hashing** (`sha256sum`) | Fingerprint a file | Nobody |
| **Encryption** | Keep a secret | Whoever has the key |

`sha256sum -c SHA256SUMS` checks files against a list. Use SHA-256. `md5sum` and `sha1sum` still catch accidents, but attackers can fool them.

## Walkthrough
1. `cut -d, -f2 /srv/share/shipments.csv | sort | uniq -c`: north 27.
2. `awk -F, '$5 == "held"' /srv/share/shipments.csv | wc -l`: 18.
3. `awk -F, 'NR>1 {s += $4} END {print s}' /srv/share/shipments.csv`: 697916.
4. `grep 'Failed password' /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' | sort | uniq -c | sort -rn`: 203.0.113.77.
5. `awk '$9 == 404' /var/log/nginx/access.log | wc -l`: 105.
6. `hostname | tr a-z A-Z`
7. `sed -n '10,12p' /etc/passwd`
8. `sed -i 's/localhost/10.20.4.25/g' app.env`
9. `column -t -s, /srv/share/shipments.csv | head`
10. `base64 -d message.b64`
11. `cd downloads`, `sha256sum -c SHA256SUMS`: tool-b.sh FAILED. `cat tool-b.sh` shows a line that downloads and runs a script.

## Further reading
- [GNU awk manual](https://www.gnu.org/software/gawk/manual/gawk.html)
- [GNU sed manual](https://www.gnu.org/software/sed/manual/sed.html)
