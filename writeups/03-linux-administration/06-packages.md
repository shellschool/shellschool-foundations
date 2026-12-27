# Packages, updates and trust

Repair a broken package source, update a server without surprises, and find a program that somebody has secretly replaced.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/06-packages) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Repair the updates

### 1. `sudo apt update` fails. Which file contains the broken source?

apt gets its lists from several **sources**. If one of them has disappeared, the whole update fails. The error message names the address. Then you look for the file that contains it.

- Run `sudo apt update` and read the line that begins with `Err`.
- The address contains "crane-tools". Search for that word in the folder with the sources: `grep -r crane /etc/apt`.

**Answer:** `crane-tools.list`

### 2. Switch that source off, and fetch the package lists without an error

Nobody needs this tool any more. You can delete the file, or put a `#` in front of the line. After that, the update works again for the first time since August.

```
sudo rm /etc/apt/sources.list.d/crane-tools.list
sudo apt update
```

### 3. How many packages can be upgraded?

The lists are fresh now, so apt knows what is new. `apt list --upgradable` shows each package with its new and its old version. The last line of `apt update` also gives the number.

- The option is called `--upgradable`.
- Type `apt list --upgradable` and count the lines, without the first one.

**Answer:** `5`

### 4. Three of them are security updates. Two are the database and the kernel. What is the third?

After the slash, you see which source the update comes from. `noble-security` means that it repairs a hole that attackers could use. Those should never wait long.

- Look at the word after the slash in each line of `apt list --upgradable`.
- `apt list --upgradable | grep security` leaves three lines.

**Answer:** `openssl`

## Update with care

### 5. The database team needs time. Hold back `postgresql-16`

The database team wants to test the new version first. If you **hold** a package, `apt upgrade` leaves it alone. Remember that it also gets no security repairs until you release it.

```
sudo apt-mark hold postgresql-16
```

### 6. Install all other updates

Now install the rest. apt shows its plan before it begins: read the line "kept back", it should name the database. `-s` would show the plan without doing anything.

```
sudo apt upgrade -y
```

### 7. The server wants a restart now. Which package is the reason?

Most updates work at once. A few need a restart, because the old version is still in memory. Ubuntu leaves a note in `/var/run`.

- Look at the files with "reboot" in their name: `ls /var/run`.
- `cat /var/run/reboot-required.pkgs` names the packages.

**Answer:** `linux-image-generic`

## Know your software

### 8. Which package did the program `/usr/bin/ss` come from?

Every program belongs to a package. dpkg remembers which file came from where. That is useful if a program is missing, and also if you find one that belongs to **no** package.

- `dpkg` has an option to search for a file. It is a capital letter.
- `dpkg -S` and the full path.

**Answer:** `iproute2`

### 9. Which version of `nginx` is installed?

"Are we affected?" is the first question when a new hole becomes known. The answer is in the exact version, also in the part after the dash: there, Ubuntu counts its own repairs.

- `apt-cache policy` shows the installed version and the available one.
- `apt-cache policy nginx`. Read the line "Installed".

**Answer:** `1.24.0-2ubuntu7.1`

### 10. Install `tcpdump`. What else comes with it?

Many packages need others. apt works that out, and asks before it installs more than you wanted. Read that question. It is the moment to say no.

- Install it, and read the line "additional packages".
- `sudo apt install tcpdump` tells you what it will add.

**Answer:** `libpcap0.8t64`

## Trust, but check

### 11. Compare the installed programs with their packages. Which program has been changed?

Attackers like to replace tools with versions that hide something. dpkg keeps a fingerprint of every file that it installed, and can compare them. If everything is original, it prints nothing.

- Another option of `dpkg` with a capital letter: V, for verify.
- `sudo dpkg -V` checks all packages. A `5` in the line means that the contents have changed.

**Answer:** `/usr/bin/lsof`

### 12. Put the original back

You can install a package again over itself. Then all its files are original. On a real server, you would first save a copy of the changed file as evidence, and call the security team.

```
sudo apt install --reinstall lsof
```

### 13. `telnetd` sends passwords in the open. Remove it, together with its configuration

telnet is a remote login without any encryption: everybody on the way can read the password. `remove` would leave its settings behind. `purge` takes them too.

```
sudo apt purge -y telnetd
```

### 14. Something was installed only because `telnetd` needed it. Remove that as well

apt remembers which packages you wanted, and which came only because another one needed them. When that one is gone, they are left over. `autoremove` cleans them up.

```
sudo apt autoremove -y
```

### 15. Let the server install security updates by itself from now on

For three months, nobody noticed that the updates had stopped. The package unattended-upgrades is already here, but switched off. `"0"` means never, `"1"` means every day.

```
sudo sed -i 's/"0"/"1"/' /etc/apt/apt.conf.d/20auto-upgrades
```
