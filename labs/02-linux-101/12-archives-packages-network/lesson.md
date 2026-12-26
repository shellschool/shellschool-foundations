# Archives, packages and the network

## What you'll learn
- The one tar command everybody forgets, and how to remember it
- Where software comes from on Linux
- How to look at the network and move files over it

## Archives
| Command | Does |
|---|---|
| `tar -czf a.tar.gz folder` | **C**reate, g**z**ip, **f**ile |
| `tar -tzf a.tar.gz` | Lis**t** |
| `tar -xzf a.tar.gz -C dir` | E**x**tract, into dir |
| `gzip f`, `gunzip f.gz` | Compress and unpack one file |
| `zcat f.gz` | Read a compressed file |
| `zip -r a.zip folder`, `unzip a.zip` | The format Windows users expect |

`tar` puts many files into one. `gzip` makes one file smaller. `.tar.gz` is both.

List an unknown archive before you open it. A hostile one can hold paths like `../../etc/`, or thousands of files.

## Packages
| Command | Does |
|---|---|
| `sudo apt update` | Refresh the list of what exists |
| `sudo apt upgrade` | Install newer versions of what you have |
| `sudo apt install x` | Install |
| `sudo apt remove x` | Remove |
| `apt search x`, `apt show x` | Look for packages, read about one |
| `dpkg -l`, `dpkg -S /path` | List what is installed, find which package owns a file |

Packages are **signed**, so nobody can swap them on the way to you. A script from a random web page has no such protection.

## Looking at the network
| Command | Answers |
|---|---|
| `ip a` | What are my addresses? |
| `ip route` | Where do packets go? |
| `ping -c 3 host` | Does it answer? |
| `traceroute host` | Which way do packets take? |
| `dig +short name`, `host name` | Which address does this name have? |
| `ss -tuln` | What is listening here? `-p` shows the program |

## Moving data
| Command | Does |
|---|---|
| `curl url` | Prints it. `-O` saves, `-I` only headers, `-L` follows redirects |
| `wget url` | Downloads a file |
| `ssh user@host` | A shell on another computer, encrypted |
| `ssh user@host cmd` | Runs one command there |
| `scp f user@host:` | Copies a file there |
| `scp user@host:f .` | Copies a file here |

Everything after the colon in `scp` is a path on the other computer.

## Walkthrough
1. `tar -czf project.tar.gz project`
2. `tar -tzf project.tar.gz`
3. `mkdir restored`, `tar -xzf project.tar.gz -C restored`
4. `cp notes.txt n.txt`, `gzip n.txt`, `zcat n.txt.gz`
5. `sudo apt update`, `sudo apt install htop`
6. `ip a`: 10.20.4.17
7. `ss -tlnp`: 8712
8. `dig +short web01.harbourline.lab`: 10.20.4.20
9. `curl http://api.harbourline.lab/v2/status`: east
10. `wget http://intranet.harbourline.lab/tools/checklist.txt`
11. `ssh learner@backup01`, `ls /backups`, `exit`
12. `scp project.tar.gz learner@backup01:`

## Further reading
- [OpenSSH manual pages](https://www.openssh.com/manual.html)
- [MITRE ATT&CK T1021.004: SSH](https://attack.mitre.org/techniques/T1021/004/)
