# Big files without waiting

## What you'll learn
- How to look into a file that no editor can open
- Which commands are cheap, and which ones are expensive
- How to split, pack and sample
- Why an average can lie, and what a percentile is

## Do not open it
An editor loads the whole file into memory. With 40 GB, that ends badly, sometimes for the whole server. First ask how big it is, then take small looks:

| Command | Reads |
|---|---|
| `ls -lh file` | Nothing, only the entry of the file |
| `head -n 5 file` | Only the beginning, then it stops |
| `tail -n 5 file` | Only the end. It jumps there |
| `less file` | Page by page. `q` quits, `/word` searches, `G` goes to the end |
| `wc -l file` | Everything, but it is fast |

In this lab, the file has 40,000 lines. All commands work the same with 400 million, only the waiting is different.

## Cheap and expensive
| Kind | Examples | With a file 10 times as big |
|---|---|---|
| Stops early | `head`, `grep -m 1`, `sed 5q` | The same time |
| Reads once, remembers little | `grep`, `wc`, `cut`, `awk` | 10 times the time |
| Must see everything first | `sort`, `tac` | More than 10 times, and much disk space |

From this follow a few habits:

1. **Filter first.** `grep` early in the pipe makes everything behind it faster.
2. **Sort last.** Count with an array in awk, and sort only the short result.
3. **Cut early.** If you need two columns, throw the others away before sorting.
4. **No useless cat.** `grep x file` is better than `cat file | grep x`.
5. **Do not read twice.** One awk program can answer five questions in one run.

`LC_ALL=C sort` compares bytes and not letters of a language. With big files, this is often several times faster, for grep too. The order is then a little different: capital letters come before small ones.

`time` in front of a command shows how long it took. `real` is the time on the clock.

## A fair sample
To get a feeling for the data, a few hundred lines are enough. But not the first ones: they show only the first minutes. `shuf -n 100 file` takes 100 random lines from everywhere.

A sample answers "what kinds of lines are there" and "about how many percent". It does not find the one rare line that you need. For that, search the whole file.

## Split
```
split -l 10000 -d requests.log ~/parts/part_
```

| Option | Means |
|---|---|
| `-l 10000` | 10,000 lines for each piece |
| `-b 100M` | 100 MB for each piece. It may cut a line in the middle |
| `-d` | Number the pieces: 00, 01 ... Without it: aa, ab ... |
| The last word | The beginning of the names |

`cat part_*` puts them together again, because the names are in order.

Small pieces can be worked on **at the same time**, one for each processor. `xargs -P 4` starts up to four programs at once:

```
ls ~/parts/part_* | xargs -P 4 -n 1 grep -c ERROR
```

On a real machine, the results then come in any order: the fastest piece first. In this simulation, they run one after the other.

## Packed files
Logs shrink a lot, because their lines are so similar. A tenth of the size is normal.

| Command | Does |
|---|---|
| `gzip file` | Pack. The original disappears |
| `gzip -k file` | Pack, and keep the original |
| `gzip -l file.gz` | Show both sizes |
| `zcat`, `zgrep`, `zless` | Read without unpacking to the disk |

Reading a packed file is often even faster than the original, because the disk has less to do. A newer tool, `zstd`, is much quicker with the same result. You may meet `.zst` files, with `zstdcat` and `zstdgrep`.

## Average and percentile
Ten requests take 10, 10, 10, 10, 10, 10, 10, 10, 10 and 910 ms. The **average** is 100 ms. But nobody had to wait 100 ms: nine were quick, and one was terrible. For the question "how does it feel", another number is better.

Sort all values. The one in the middle is the **median**: half of the requests were faster. The value after 95 of 100 is the **95th percentile**, p95 for short. It says: 95 percent were at least this fast, and 5 percent were slower.

```
awk '{print $6}' requests.log | sort -n | sed -n '38000p'
```

95 percent of 40,000 is 38,000. So this is the line that you need. For the median, take line 20,000.

An average per group, for example per path, is two arrays in awk: one for the sum and one for the number.

```
awk '{s[$5] += $6; n[$5]++} END {for (p in s) print s[p] / n[p], p}' requests.log | sort -rn
```

## When a program is still running
`Ctrl+C` stops it. `tail -f file` shows new lines as they come. If you expect a long wait on a server, start the work in `tmux`, so that it goes on when your connection breaks. And run heavy work with `nice`, so that the service on this machine does not suffer from your curiosity.

## Walkthrough
1. `ls -lh requests.log`
2. `head -n 1 requests.log; tail -n 1 requests.log`
3. `shuf -n 100 requests.log > ~/sample.txt`
4. `grep -m 1 ' 503 ' requests.log`
5. `awk '!s[$3]++ {n++} END {print n}' requests.log`
6. `awk '{c[$3]++} END {for (k in c) print c[k], k}' requests.log | sort -rn | head -3`
7. `mkdir ~/parts`, `split -l 10000 -d requests.log ~/parts/part_`
8. `grep -cE ' 5[0-9]{2} c-' ~/parts/*`
9. `awk '$2 >= 500 {c[substr($1, 12, 2)]++} END {for (h in c) print c[h], h}' requests.log | sort -rn`
10. The average per path
11. `awk '{print $6}' requests.log | sort -n | sed -n '38000p'`
12. `gzip -k requests.log`
13. `zgrep -c ' 503 ' requests.log.gz`

## Further reading
- [GNU coreutils: split](https://www.gnu.org/software/coreutils/manual/html_node/split-invocation.html)
- [The tail at scale, by Jeffrey Dean and Luiz Barroso](https://research.google/pubs/the-tail-at-scale/)
