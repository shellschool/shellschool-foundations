# Pipes and redirection

## What you'll learn
- Where output goes, and how to change that
- How to connect commands like building blocks
- The pipeline analysts type every day

## Three streams
Every program starts with three open channels:

| Number | Name | Usually |
|---|---|---|
| 0 | Standard input | Your keyboard |
| 1 | Standard output | Your screen |
| 2 | Standard error | Your screen, too |

Output and errors look mixed on the screen, but they are separate, so you can send them to different places.

## Redirection
| Write | Means |
|---|---|
| `> file` | Output into a file, replacing it |
| `>> file` | Output added to the end |
| `< file` | Input from a file |
| `2> file` | Errors into a file |
| `2>/dev/null` | Throw errors away |
| `> file 2>&1` | Output and errors into the same file |
| `<<END` | Input typed right here, until a line that says END |

## Pipes
`a | b` connects the output of `a` to the input of `b`. No file in between, and both run at the same time.

Unix commands are small on purpose. Each does one thing. The pipe turns them into whatever you need:

`grep Failed auth.log | awk '{print $11}' | sort | uniq -c | sort -rn | head`

Read it left to right: keep the failures, take the address, group equal ones, count, largest first, top ten.

## Helpers
- `tee file` saves a copy and passes everything on. With sudo: `echo x | sudo tee /etc/file`.
- `xargs cmd` turns input lines into arguments. `xargs -n 1` runs one at a time.
- `$(cmd)` puts the output of a command inside another command.

## Joining commands
| Write | Second command runs |
|---|---|
| `a ; b` | Always |
| `a && b` | Only if a worked |
| `a \|\| b` | Only if a failed |

## Walkthrough
1. `date > log.txt`, then `uptime >> log.txt`
2. `sort < hosts.txt`
3. `find /etc -name '*.conf' 2>/dev/null`
4. `ls /etc /nope > both.txt 2>&1`
5. `ls /etc | wc -l`
6. `sort hosts.txt | uniq -c | sort -rn`: web01, three times.
7. `sort hosts.txt | tee sorted.txt`
8. `mkdir out && cd out`, then `cd`
9. `echo "I am $(whoami)"`
10. `cat old-reports.txt | xargs rm`

## Further reading
- [Bash manual: Redirections](https://www.gnu.org/software/bash/manual/html_node/Redirections.html)
