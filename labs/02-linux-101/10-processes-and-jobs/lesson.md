# Processes, jobs and system health

## What you'll learn
- How to read a process list
- How to stop something the right way
- How to run several things from one terminal

## Looking
| Command | Shows |
|---|---|
| `ps aux` | Every process, once |
| `ps -ef` | The same with parent IDs |
| `ps aux --sort=-%cpu` | Busiest first |
| `pstree` | Who started what |
| `top` | A live view. `M` sorts by memory, `P` by CPU, `k` kills, `q` leaves |
| `pgrep nginx` | Only the process IDs |
| `watch -n 2 cmd` | Repeats a command every two seconds |
| `uptime` | Load average over 1, 5 and 15 minutes |

In `ps aux`, look at **USER**, **PID**, **%CPU**, **%MEM**, **STAT** and **COMMAND**. STAT `R` is running, `S` sleeping, `T` stopped, `Z` a zombie: finished, but its parent has not noticed.

## Signals
`kill` sends a **signal**. Despite the name, most are polite.

| Signal | Name | Means |
|---|---|---|
| 1 | HUP | The terminal closed. Many services reload their settings |
| 2 | INT | Ctrl+C |
| 9 | KILL | Stop now. Cannot be ignored |
| 15 | TERM | Please finish. The default |
| 18, 19 | CONT, STOP | Continue, pause |

`pkill name` and `killall name` work by name. Check with `pgrep -l name` first.

## Jobs
| Write | Does |
|---|---|
| `cmd &` | Start in the background |
| `Ctrl+Z` | Pause what is running |
| `jobs` | List your jobs |
| `bg`, `fg` | Continue in the background, or bring to the front |
| `fg %2`, `kill %2` | Pick a job by number |
| `wait` | Wait for all background jobs |
| `nohup cmd &` | Keep going after you log out |

## Priority and time
- `nice -n 10 cmd` starts something with lower priority. `renice` changes it later. Only root may go below zero.
- `time cmd` tells you how long it took.
- `timeout 10 cmd` stops it after ten seconds.

## Is the machine healthy?
| Command | Answers |
|---|---|
| `df -h` | How full is each disk? |
| `du -sh folder` | How big is this folder? `du -sh * \| sort -h` finds the largest |
| `free -h` | How much memory is left? Look at the column **available** |
| `lsblk` | Which disks and partitions exist? |
| `lscpu` | Which processor, and how many cores? |

A full disk breaks more servers than attackers do. Databases stop and logs go missing, often in the middle of the night.

## Walkthrough
1. `ps aux | grep nginx`: the master is 934.
2. `pstree`
3. `top`: reindex, by marble, near 96%. `q`
4. `sudo kill 3301`. Still there. `sudo kill -9 3301`
5. `pkill oldsync`
6. `sleep 300 &`, then `jobs`
7. `sleep 200`, Ctrl+Z, `bg`
8. `fg`, Ctrl+C
9. `nohup sleep 500 &`
10. `nice -n 10 ls`
11. `df -h`: 78% on `/`
12. `du -sh /var/* | sort -h`, then `free -h`

## Further reading
- [Linux manual: signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html)
