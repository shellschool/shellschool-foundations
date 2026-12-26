# Coverage

What each lab teaches, the standards it maps to, and the result of the quality gate.

## Module status

| # | Module | Labs | QC score | Rounds | Status |
|---|--------|------|----------|--------|--------|
| 1 | How computers work | 10 | 91 | 3 | Published, owner review open |
| 2 | Linux 101 | 13 | 92 | 3 | Published, owner review open |

A module needs 85 or more and no hard fail. The scores below were given by the build process (automated tests plus a visual and factual review by Claude). They are not an independent audit.

| Category | Weight | Module 1 | Module 2 | Evidence |
|---|---|---|---|---|
| Functional completeness | 20 | 19 | 20 | Every lab played from start to finish in Chrome at desktop, laptop, tablet and phone size, with wrong answers first |
| Realism | 20 | 17 | 18 | Invented products on purpose, so tools feel familiar but are not copies |
| Technical accuracy | 20 | 18 | 18 | Every numeric answer in Linux 101 is recomputed by a command in the tests. Wording and mappings still need an expert reader |
| UI and UX | 15 | 14 | 14 | Screenshots reviewed at four sizes. Text contrast is 4.5 to 1 or better |
| Learning design | 10 | 9 | 9 | Not yet tried by real beginners |
| Performance and robustness | 10 | 9 | 8 | No console errors. Tens of thousands of odd command lines without a crash |
| Safety and legal | 5 | 5 | 5 | Fictional data, no working malware, no vendor logos |

## 1. How computers work

| Lab | Objectives | Standards |
|---|---|---|
| 1. Build and boot a PC | Name the main parts and say what each one does. Read a failed power-on self-test. Explain the boot chain and Secure Boot | T1542, T1091, SP 800-193, SP 800-147 |
| 2. Read raw bytes | Convert between binary decimal hex and text. Read a hex dump. Identify a file by its signature instead of its name | T1036.008, T1204.002, SP 800-86 |
| 3. Step through a CPU | Explain fetch decode and execute. Follow registers flags and the program counter. Explain an integer overflow | CWE-190, CWE-191 |
| 4. The race to feed the CPU | Order registers cache RAM and disks by speed. Explain cache hits and misses. Say why timing can leak secrets | CWE-1420, CWE-208 |
| 5. Memory, addresses and a famous bug | Read variables from raw memory. Translate a virtual address with a page table. Explain and fix a buffer overflow | CWE-121, CWE-120, CWE-242, T1203 |
| 6. Processes and the task manager | Explain what a process is. Follow parents and children. Tell a normal system process from an odd one | T1057, T1547.001, SP 800-61r3 |
| 7. Threads, scheduling and races | Compare scheduling rules. Explain why more cores do not always help. Spot and fix a race condition | CWE-362, CWE-367 |
| 8. Watch a program talk to the kernel | Explain user mode and kernel mode. Record and filter system calls. Spot behaviour that does not fit a program | T1555.003, T1041, SP 800-83 |
| 9. Deleted is not gone | Explain partitions blocks and file systems. Recover a deleted file. Erase data so it stays erased | T1070.004, SP 800-88r2 |
| 10. Case file: the slow laptop | Run a small investigation from start to finish. Remove malware so it does not come back. Write a clear report | T1496, T1036.005, T1547.001, T1204.002, T1059.001, SP 800-61r3 |

## 2. Linux 101

| Lab | Objectives | Standards |
|---|---|---|
| 1. Meet the shell | Run commands and read their output. Find help without leaving the terminal. Use history and tab completion | T1059.004, T1033, T1082 |
| 2. Finding your way around | Move with absolute and relative paths. List files by size and date and hidden status. Know what the main folders are for | T1083, T1564.001 |
| 3. Make, move and remove | Create copy move and delete safely. Use wildcards and braces. Explain links and inodes | T1070.004, T1036.008 |
| 4. Read anything | Pick the right command for the size of the file. Search inside a pager. Compare files and look inside binary ones | T1005, T1027, SP 800-92 |
| 5. Edit files with nano and vim | Edit and save with nano. Use the vim modes without panic. Change many lines at once | T1565.001 |
| 6. Find anything | Search by any property of a file. Search text with patterns. Act on every match | T1083, T1552.001 |
| 7. Pipes and redirection | Explain the three standard streams. Send output and errors where you want. Build pipelines | T1059.004, T1074.001 |
| 8. Cut, sort, sed and awk | Pull columns out of text. Summarise a log in one line. Verify a file with a checksum | T1110, T1132.001, SP 800-92 |
| 9. Users and permissions | Read and set permissions in letters and numbers. Use sudo well. Find dangerous permissions | T1222.002, T1548.001, T1548.003, CWE-732 |
| 10. Processes, jobs and system health | Read ps and top. Stop processes with the right signal. Run jobs in the background. Check disk and memory | T1057, T1496 |
| 11. Your shell and your first scripts | Use variables and the environment. Make settings permanent. Write scripts with arguments, tests and loops | T1059.004, T1574.007, T1546.004 |
| 12. Archives, packages and the network | Create and open archives. Install and inspect packages. Check the network, fetch files and use ssh | T1560.001, T1105, T1021.004, T1016, T1049 |
| 13. Case file: the break-in on web01 | Build a timeline from logs. Find and remove persistence. Report findings with evidence | T1110.001, T1078, T1505.003, T1053.003, T1098.004, T1560.001, T1041, SP 800-61r3, SP 800-86 |

## Commands in the Linux terminal

- **Getting around:** `pwd` `cd` `ls` `tree` `pushd` `popd` `dirs` `realpath` `readlink` `basename` `dirname` `clear`
- **Files and folders:** `touch` `mkdir` `rmdir` `cp` `mv` `rm` `ln` `stat` `file` `mktemp` `shred`
- **Reading files:** `cat` `less` `more` `head` `tail` `wc` `nl` `tac` `rev` `fold` `diff` `cmp` `comm` `strings` `xxd` `hexdump`
- **Editing:** `nano` `vim` `vi`
- **Searching:** `find` `locate` `grep` `which` `whereis` `xargs`
- **Text processing:** `sort` `uniq` `cut` `tr` `paste` `tee` `column` `sed` `awk` `base64` `md5sum` `sha1sum` `sha256sum`
- **Permissions and users:** `chmod` `chown` `chgrp` `umask` `whoami` `id` `groups` `sudo` `su` `passwd` `who` `w` `last`
- **Processes and jobs:** `ps` `pstree` `top` `kill` `pkill` `killall` `pgrep` `jobs` `fg` `bg` `wait` `nohup` `nice` `renice` `sleep` `time` `timeout` `watch`
- **Shell and scripting:** `echo` `printf` `export` `env` `printenv` `set` `unset` `alias` `unalias` `source` `history` `type` `read` `test` `seq` `true` `false` `bash` `exit` `yes`
- **Archives:** `tar` `gzip` `gunzip` `zcat` `zip` `unzip`
- **Packages:** `apt` `dpkg`
- **Network:** `ip` `ping` `ss` `curl` `wget` `dig` `host` `nslookup` `traceroute` `ssh` `scp`
- **System info:** `uname` `hostname` `uptime` `date` `cal` `df` `du` `free` `lsblk` `lscpu`
- **Help:** `man` `apropos` `whatis` `help` `updatedb`
