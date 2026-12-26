# Finding your way around

## What you'll learn
- How Linux arranges everything in one tree
- How to move and look around quickly
- What a listing is really telling you

## One tree
There are no drive letters. Everything hangs from one folder called **root**, written `/`. Other disks are attached somewhere inside the tree.

| Folder | Holds |
|---|---|
| `/etc` | Settings for the whole system |
| `/home` | A folder for each person |
| `/root` | The home of the root user |
| `/var` | Data that changes: logs, caches, queues |
| `/usr` | Installed programs and libraries |
| `/bin`, `/sbin` | Links to programs in `/usr` |
| `/opt` | Extra software |
| `/srv` | Data this server hands out |
| `/tmp` | Temporary files. Anyone can write here |
| `/dev` | Devices, shown as files |
| `/proc`, `/sys` | Live information from the kernel, shown as files |
| `/boot` | The kernel and boot loader |
| `/mnt`, `/media` | Places to attach other disks |

## Paths
An **absolute** path starts with `/` and works from anywhere: `/var/log/syslog`.
A **relative** path starts from where you are: `log/syslog`, if you are in `/var`.

| Short form | Means |
|---|---|
| `.` | This folder |
| `..` | The folder above |
| `~` | Your home |
| `~priya` | Priya's home |
| `-` | The previous folder, for `cd` |

## Commands
| Command | Does |
|---|---|
| `pwd` | Where am I? |
| `cd` | Go somewhere. With nothing after it, go home |
| `ls` | List a folder |
| `tree` | Draw a folder and everything below it. `-L 2` limits the depth |
| `pushd`, `popd`, `dirs` | Remember folders on a stack, and go back |
| `realpath` | Turn any path into a full one |
| `readlink` | Show where a link points |
| `basename`, `dirname` | The last part of a path, or all but the last |

## Reading `ls -l`
`-rw-r----- 1 syslog adm 86742 Nov 18 08:59 auth.log`

Type and permissions, number of names, owner, group, size, date, name. The first letter is the type: `-` file, `d` folder, `l` link.

Useful options: `-a` hidden too, `-h` readable sizes, `-t` newest first, `-S` largest first, `-r` reverse, `-R` with subfolders, `-d` the folder itself.

## Walkthrough
1. `pwd`
2. `cd /`, then `ls`
3. `cd /var/log`, then `ls -lhS`: auth.log is the largest.
4. `cd ../..`
5. `cd -`
6. `cd`
7. `ls -a`, then `cat .attic/letter.txt`
8. `tree /srv`: 5 files.
9. `pushd /etc`, then `popd`
10. The settings live in `/etc`.

## Further reading
- [Filesystem Hierarchy Standard](https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html)
- [MITRE ATT&CK T1564.001: Hidden Files and Directories](https://attack.mitre.org/techniques/T1564/001/)
