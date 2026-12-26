# Users and permissions

## What you'll learn
- How Linux decides who may do what
- How to say it in letters and in numbers
- Which mistakes attackers hope for

## Users and groups
Every user has a number (**UID**) and belongs to one or more **groups**. Root is number 0 and may do everything.

| File | Holds |
|---|---|
| `/etc/passwd` | Users, home folders, shells. Anyone can read it. No passwords inside |
| `/etc/shadow` | Password hashes. Only root |
| `/etc/group` | Groups and their members |

`whoami`, `id` and `groups` tell you about yourself. `who`, `w` and `last` tell you who else is, or was, here.

## Reading `rwxr-x---`
Three blocks of three: **owner**, **group**, **everyone else**.

| Letter | Number | On a file | On a folder |
|---|---|---|---|
| `r` | 4 | Read it | List the names |
| `w` | 2 | Change it | Add and delete files |
| `x` | 1 | Run it | Enter it |

Add the numbers in each block: `rwx` 7, `rw-` 6, `r-x` 5, `r--` 4.

| Mode | Typical use |
|---|---|
| `644` | Normal files |
| `755` | Programs and folders |
| `600` | Private keys, secrets |
| `700` | Private folders |
| `640` | Logs that one group may read |

## Changing
| Command | Does |
|---|---|
| `chmod 640 f` | Set the mode with numbers |
| `chmod u+x,o-r f` | Change it with letters: `u` owner, `g` group, `o` others, `a` all |
| `chown priya:analysts f` | Change owner and group. Needs root. `-R` for a whole folder |
| `chgrp analysts f` | Change only the group |
| `umask 077` | Which rights to leave out on new files |
| `passwd` | Change a password |

## Special bits
| Bit | Looks like | Effect |
|---|---|---|
| setuid, 4000 | `rws------` | Runs as the file's owner. `passwd` needs it to change `/etc/shadow` |
| setgid, 2000 | `rwxrws---` | On a folder: new files keep the folder's group |
| sticky, 1000 | `rwxrwxrwt` | On `/tmp`: you may delete only your own files |

## Root, with care
- `sudo command` runs one command as root, and writes it to the log. Prefer this.
- `sudo -l` shows what you may do.
- `sudo -i` and `su -` open a root shell. Leave with `exit` when you are done.

**Least privilege** means giving each person and program exactly what they need. It is the cheapest protection there is.

## Walkthrough
1. `id`: you are in analysts. `grep analysts /etc/group`
2. Open the Permission Calculator and set 640.
3. `chmod +x report.sh`, then `./report.sh`
4. `chmod 600 keys/id_backup`
5. `find /srv -type f -perm -o+w`: payments.csv
6. `sudo chmod o-w /srv/share/payments.csv`
7. `sudo chown www-data:www-data /srv/www/intranet/upload`
8. `cat /etc/shadow`, then `sudo cat /etc/shadow`
9. `find / -type f -perm -4000 2>/dev/null | wc -l`: 3
10. `umask 077`, then `touch diary.txt`
11. `sudo -i`, `whoami`, `exit`

## Further reading
- [CWE-732: Incorrect Permission Assignment](https://cwe.mitre.org/data/definitions/732.html)
- [MITRE ATT&CK T1548.001: Setuid and Setgid](https://attack.mitre.org/techniques/T1548/001/)
