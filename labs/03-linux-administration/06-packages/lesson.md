# Packages, updates and trust

## What you'll learn
- Where software comes from, and why you can trust it
- How to update without breaking something important
- How to find out which package a file belongs to
- How to notice that a program has been replaced

## Two layers
| Tool | Does |
|---|---|
| `dpkg` | Installs single `.deb` files, and remembers which file belongs to which package |
| `apt` | Finds packages on the internet, with everything they need, and calls `dpkg` |

On Red Hat, Rocky and Fedora, the same pair is called `rpm` and `dnf`. On Alpine it is `apk`, on Arch `pacman`.

## Sources
apt reads its sources from `/etc/apt/sources.list` and from the files in `/etc/apt/sources.list.d`. One line looks like this:

```
deb [signed-by=/usr/share/keyrings/tool.gpg] https://apt.example.com stable main
```

| Part | Means |
|---|---|
| `signed-by` | Only packages with this signature are accepted |
| the address | Where to look |
| `stable` | The version, on Ubuntu for example `noble`, `noble-updates`, `noble-security` |
| `main` | The section |

One broken source makes `apt update` fail, and then **no** updates arrive. Put a `#` in front of the line, or remove the file.

Every source that you add may replace every program on your computer. So add few, and only from people you trust.

## The daily commands
| Command | Does |
|---|---|
| `sudo apt update` | Fetch the lists |
| `apt list --upgradable` | What is new? |
| `sudo apt upgrade` | Install all updates |
| `sudo apt install name` | Install, or update one package |
| `apt show name`, `apt search word` | Look before you install |
| `apt-cache policy name` | Installed version, and which one is available |
| `sudo apt remove name` | Remove, but keep the configuration |
| `sudo apt purge name` | Remove everything |
| `sudo apt autoremove` | Remove what nobody needs any more |
| `sudo apt install --reinstall name` | Put the original files back |
| `-s` | With any of them: only show what would happen |

## Hold something back
Sometimes one program must stay as it is for a while: a database, or a driver.

```
sudo apt-mark hold postgresql-16
apt-mark showhold
sudo apt-mark unhold postgresql-16
```
A held package gets no security updates either. Give it an end date.

## Restart or not?
Most updates work after the service has restarted. A new kernel needs a restart of the whole computer. Ubuntu then creates `/var/run/reboot-required`, and the file next to it, `reboot-required.pkgs`, names the packages.

## Whose file is this?
| Question | Command |
|---|---|
| Which package owns this file? | `dpkg -S /usr/bin/ss` |
| Which files are in the package? | `dpkg -L nginx` |
| Is it installed? | `dpkg -l nginx` |
| Were its files changed? | `sudo dpkg -V nginx` |

In `dpkg -l`, `ii` means installed, `hi` held, and `rc` means removed, but the configuration is still there.

## Has somebody replaced a program?
Attackers sometimes replace tools such as `ps`, `ss` or `lsof` with versions that hide their traces. `dpkg -V` compares every file with the fingerprint from the package. No output is good. A `5` in the line means that the contents are different:

```
??5??????   /usr/bin/lsof
```
`--reinstall` brings the original back. But the change is evidence of a break-in: copy the file first, and find out how it got there. And remember that an attacker with root rights could change the list of fingerprints too.

## Updates by themselves
Security updates should not wait for a person. The package `unattended-upgrades` installs them every night. Two lines in `/etc/apt/apt.conf.d/20auto-upgrades` switch it on:

```
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
```

A good plan for servers: security updates at once and automatically, everything else once a week, first on a test server.

## Walkthrough
1. `sudo apt update` names crane-tools.example. `grep -r crane /etc/apt` finds `crane-tools.list`
2. `sudo rm /etc/apt/sources.list.d/crane-tools.list`, `sudo apt update`
3. `apt list --upgradable`: 5
4. In the same list, noble-security: linux-image-generic, postgresql-16, openssl
5. `sudo apt-mark hold postgresql-16`
6. `sudo apt upgrade`
7. `cat /var/run/reboot-required.pkgs`: linux-image-generic
8. `dpkg -S /usr/bin/ss`: iproute2
9. `apt-cache policy nginx`: 1.24.0-2ubuntu7.1
10. `sudo apt install tcpdump`: libpcap0.8t64
11. `sudo dpkg -V`: /usr/bin/lsof
12. `sudo apt install --reinstall lsof`
13. `sudo apt purge telnetd`
14. `sudo apt autoremove`
15. `sudo nano /etc/apt/apt.conf.d/20auto-upgrades`, both values to 1

## Further reading
- [NIST SP 800-40r4, Enterprise Patch Management](https://csrc.nist.gov/pubs/sp/800/40/r4/final)
