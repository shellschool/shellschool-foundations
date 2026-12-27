# People and privileges

## What you'll learn
- How to create, change and remove accounts
- What the files behind them mean
- How to give sudo rights without giving everything
- How groups and ACLs share files

## The three files
| File | One line looks like | Who may read it |
|---|---|---|
| `/etc/passwd` | `miso:x:1005:1005:Miso:/home/miso:/bin/bash` | everyone |
| `/etc/shadow` | `miso:$y$j9T$...:20775:0:99999:7:::` | only root |
| `/etc/group` | `analysts:x:1500:learner,prism` | everyone |

The fields in `passwd` are: name, a placeholder, **user number** (UID), group number, full name, home folder, login shell. Number **0 is root**, whatever the name says. Numbers below 1000 belong to services, people start at 1000.

In `shadow`, the second field is the scrambled password. `!` in front of it means locked. After that come the day of the last change and the rules for expiry.

## Create an account
| Command | Does |
|---|---|
| `sudo adduser miso` | Asks for everything. Comfortable on Debian and Ubuntu |
| `sudo useradd -m -s /bin/bash miso` | Works everywhere, good for scripts |
| `sudo useradd -r -s /usr/sbin/nologin svc-app` | For a service. No home, no login |
| `sudo passwd miso` | Set the password |
| `sudo chage -d 0 miso` | She must choose a new one at the next login |

New home folders are copied from `/etc/skel`.

## Groups
| Command | Does |
|---|---|
| `id miso` | Her number and all her groups |
| `sudo groupadd berth` | A new group |
| `sudo usermod -aG berth miso` | Add. **Never forget the `-a`** |
| `sudo gpasswd -d miso berth` | Remove |
| `getent group berth` | Who is in it? |

A new group counts from the next login. Until then, `id` shows the old list.

## When somebody leaves
1. **Lock** the password: `sudo usermod -L marble`
2. **End** the account, because SSH keys work without a password: `sudo usermod -e 2026-11-17 marble`, or `chage -E`
3. Stop what still runs: `pgrep -u marble`, and look at `crontab -u marble -l`
4. Hand over the files: `sudo find /srv -user marble -exec chown prism {} +`
5. Later, delete it: `sudo userdel -r marble`. `-r` also removes the home folder

If you delete too early, the files keep only a number. The next new account may get the same number, and with it the files.

## Find what should not be there
| Question | Command |
|---|---|
| Who else is root? | `awk -F: '$3 == 0' /etc/passwd` |
| Who can log in? | `grep -v nologin /etc/passwd` |
| Who has admin rights? | `getent group sudo` |
| Which files belong to nobody? | `sudo find / -nouser` |
| Who logged in last? | `last` |

A second account with number 0 is a classic back door.

## sudo rules
The rules are in `/etc/sudoers`, and in small files in `/etc/sudoers.d`. Edit them only with `visudo`: it checks the text before it saves.

```
who     where = (as whom)  what
miso    ALL   = (root)     /usr/bin/systemctl restart nginx
%ops    ALL   = (ALL)      ALL
deploy  ALL   = (root)     NOPASSWD: /usr/bin/systemctl reload nginx
```

| Part | Means |
|---|---|
| `%ops` | A group |
| `ALL` in the last place | Everything. Be careful |
| `NOPASSWD:` | Does not ask for a password |
| A command with its options | Only exactly this |
| A full path | Necessary, always |

Two traps. A file in `/etc/sudoers.d` whose name contains a dot is ignored. And a program that can start other programs, such as `vim`, `less`, `find` or `tar`, gives away a root shell. The list [GTFOBins](https://gtfobins.github.io/) shows which ones.

`sudo -l` shows your own rights, `sudo -l -U miso` those of somebody else.

## Shared folders
Normally, a new file belongs to the main group of its creator, and colleagues cannot open it. The **setgid** bit on a folder changes that: new files get the group of the folder.

```
sudo mkdir /srv/berths
sudo chgrp berth /srv/berths
sudo chmod 2770 /srv/berths
```
The 2 at the front is setgid. `ls -ld` shows it as an `s`: `drwxrws---`. The number 1 at the front is the **sticky bit**: in a folder like `/tmp`, people may delete only their own files.

## One more person: ACLs
Sometimes one single person needs access, and a new group would be too much. An **access control list** adds that person to the file.

| Command | Does |
|---|---|
| `setfacl -m u:auditor:r file` | auditor may read it |
| `setfacl -m g:berth:rw file` | So may a group, with writing |
| `getfacl file` | Show it |
| `setfacl -x u:auditor file` | Take it back |

`ls -l` shows a `+` at the end of the rights when a file has such a list.

## Walkthrough
1. `sudo useradd -m -s /bin/bash -c "Miso Lindqvist" miso`
2. `sudo passwd miso`, then `sudo chage -d 0 miso`
3. `sudo usermod -aG berth prism`, check with `id prism`
4. `sudo usermod -aG analysts miso`
5. `awk -F: '$3 == 0' /etc/passwd`: svc-old
6. `sudo usermod -L -e 2026-11-17 marble`
7. `sudo find /srv/share -user marble -exec chown prism {} +`
8. `sudo userdel -r tempuser`
9. `sudo useradd -r -s /usr/sbin/nologin svc-tide`
10. `sudo cat /etc/sudoers.d/deploy`
11. `sudo visudo -f /etc/sudoers.d/miso`, write `miso ALL=(root) /usr/bin/systemctl restart nginx`
12. `sudo rm /etc/sudoers.d/deploy`
13. `sudo visudo -c` does not list `ops.bak`
14. `sudo mkdir /srv/berths`, `sudo chgrp berth /srv/berths`, `sudo chmod 2770 /srv/berths`
15. `sudo setfacl -m u:auditor:r /srv/share/rates-2026.csv`

## Further reading
- [sudoers manual](https://www.sudo.ws/docs/man/sudoers.man/)
