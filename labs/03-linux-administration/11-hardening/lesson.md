# Harden a server

## What you'll learn
- How to measure how safe a server is
- How to find services, programs and files that are a risk
- How to record who changes important files
- How to block people who guess passwords

## What hardening means
A fresh server wants to be useful to everybody. **Hardening** means taking away everything that *this* server does not need. Every service, every right and every account that is gone is one thing less to attack. Together they are called the **attack surface**.

Work in this order: measure, change one thing, test it, measure again. And write down what you changed, because somebody will ask.

Nobody has to invent the rules. The **CIS Benchmarks** are long checklists for every system, and tools like **lynis** check them for you. `sudo lynis audit system` only looks, it changes nothing.

## Services that nobody needs
`sudo ss -tlnp` shows what listens. For every line, ask: who needs this? If nobody knows, find out, then switch it off.

| Command | Does |
|---|---|
| `sudo systemctl disable --now NAME` | Stop it, and do not start it at boot |
| `sudo systemctl mask --now NAME` | Nothing can start it any more |
| `sudo apt purge NAME` | Remove the program as well |

Some old services are always a mistake, because they send everything unencrypted: **telnet** (port 23), **ftp** (21), **rsh** (514). SSH replaces them all.

## Programs with too many rights
A program with the **SUID bit** runs with the rights of its owner. `passwd` needs that, because it has to change a file of root. An unknown one is a gift for an attacker.

```
find / -perm -4000 -type f 2>/dev/null
```
Everything in `/usr/bin` and `/usr/lib` came with the system. Look closely at `/usr/local`, `/opt`, `/tmp` and home folders. `sudo chmod u-s FILE` takes the bit away.

## Files that everybody can change
```
find /etc /opt /usr/local -type f -perm -o+w
```
If root runs a script that everybody can write to, then everybody is root: write one line into it, and wait. Such a file should have the mode 755 or stricter.

## The login
| Setting in sshd_config | Why |
|---|---|
| `PermitRootLogin no` | Everybody knows the name root. And with sudo, you see who did what |
| `PasswordAuthentication no` | Keys cannot be guessed. First check that all keys work |
| `MaxAuthTries 3` | Fewer attempts for each connection |
| `Banner /etc/issue.net` | A legal notice before the login |

The banner does not stop an attacker. But in court, nobody can say "I did not know that I was not allowed". It should not name the system or its version.

**Passwords**: length helps more than special characters. `minlen` in `/etc/security/pwquality.conf` sets the minimum for new ones.

## Who changed that? auditd
**auditd** works inside the kernel. It records who touched a file, with which program, and when. A rule looks like this:

```
-w /etc/shadow -p wa -k accounts
```

| Part | Means |
|---|---|
| `-w /etc/shadow` | Watch this file or folder |
| `-p wa` | Writing, and changes of the attributes. `r` is reading, `x` is running |
| `-k accounts` | A name, so that you find it again |

Rules live in `/etc/audit/rules.d/`, in files that end in `.rules`. `sudo augenrules --load` loads them, `sudo auditctl -l` lists them, and `sudo ausearch -k accounts -i` searches. The field **auid** is the best one: it is the user who logged in, even after `sudo`.

## Block those who guess: fail2ban
**fail2ban** reads the logs. If an address fails too often, it adds a firewall rule against it for a while. Never change `jail.conf`. Write your settings into `/etc/fail2ban/jail.local`:

```
[sshd]
enabled  = true
maxretry = 3
bantime  = 1h
```

| Command | Does |
|---|---|
| `sudo fail2ban-client status` | Which jails are active? |
| `sudo fail2ban-client status sshd` | Who is blocked? |
| `sudo fail2ban-client set sshd unbanip ADDRESS` | Let somebody in again |

## Even more
- Mount `/tmp` with `noexec,nosuid`
- Install security updates by themselves, with `unattended-upgrades`
- Keep AppArmor switched on: `sudo aa-status`. It is a second lock around each program
- Lock services in: `NoNewPrivileges=yes`, `ProtectSystem=strict` in the unit file
- Send the logs to another server, so that an attacker cannot delete them

## Walkthrough
1. `sudo lynis audit system`: 40
2. `sudo ss -tlnp`: telnetd on port 23
3. `sudo systemctl disable --now telnetd`
4. `sudo systemctl mask --now cups`
5. `find / -perm -4000 -type f 2>/dev/null`: /usr/local/bin/disk-helper
6. `sudo chmod u-s /usr/local/bin/disk-helper`
7. `find /etc /opt /usr/local -type f -perm -o+w`: /opt/harbour/deploy.sh
8. `sudo chmod 755 /opt/harbour/deploy.sh`
9. In a new file `/etc/ssh/sshd_config.d/10-harbour.conf`: `PermitRootLogin no` and `Banner /etc/issue.net`. Then `sudo sshd -t` and `sudo systemctl reload ssh`
10. `echo "Authorised use only. All activity is recorded." | sudo tee /etc/issue.net`
11. In `/etc/security/pwquality.conf`: `minlen = 14`
12. `echo "-w /etc/shadow -p wa -k accounts" | sudo tee /etc/audit/rules.d/harbour.rules`, `sudo augenrules --load`
13. `sudo useradd probe`, `sudo ausearch -k accounts -i`
14. `/etc/fail2ban/jail.local` as shown above, then `sudo systemctl enable --now fail2ban`
15. `sudo fail2ban-client status sshd`, `sudo fail2ban-client set sshd unbanip 10.20.4.31`
16. `sudo lynis audit system`

## Further reading
- [NIST SP 800-123, Guide to General Server Security](https://csrc.nist.gov/pubs/sp/800/123/final)
- [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks)
- [Lynis](https://cisofy.com/lynis/)
