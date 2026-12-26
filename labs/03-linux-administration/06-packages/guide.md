# Repair the updates
## bad > Sources
apt gets its lists from several **sources**. If one of them has disappeared, the whole update fails. The error message names the address. Then you look for the file that contains it.
? Run `sudo apt update` and read the line that begins with `Err`.
? The address contains "crane-tools". Search for that word in the folder with the sources: `grep -r crane /etc/apt`.
? It is **crane-tools.list**, in `/etc/apt/sources.list.d`.
~ ans sources.list: That is the main file, and it is fine. Look in `/etc/apt/sources.list.d`.
## upd > Sources
Nobody needs this tool any more. You can delete the file, or put a `#` in front of the line. After that, the update works again for the first time since August.
? The file belongs to root. Delete it, or edit it.
? `sudo rm` and the full path. Then fetch the lists again.
? `sudo rm /etc/apt/sources.list.d/crane-tools.list`, then `sudo apt update`.
! sudo rm /etc/apt/sources.list.d/crane-tools.list
! sudo apt update
~ if gone(/etc/apt/sources.list.d/crane-tools.list) && apt == update-failed: The bad source is gone. Now try again: `sudo apt update`.
~ cmd /^apt update/: Fetching the lists changes the system, so it needs `sudo`.
## count > The daily commands
The lists are fresh now, so apt knows what is new. `apt list --upgradable` shows each package with its new and its old version. The last line of `apt update` also gives the number.
? The option is called `--upgradable`.
? Type `apt list --upgradable` and count the lines, without the first one.
? There are **5**.
## sec > The daily commands
After the slash, you see which source the update comes from. `noble-security` means that it repairs a hole that attackers could use. Those should never wait long.
? Look at the word after the slash in each line of `apt list --upgradable`.
? `apt list --upgradable | grep security` leaves three lines.
? The third one is **openssl**. It protects nearly every encrypted connection of this server.
~ ans curl: That one comes from noble-updates. Look for noble-security.
~ ans tzdata: That one comes from noble-updates. Look for noble-security.
# Update with care
## hold > Hold something back
The database team wants to test the new version first. If you **hold** a package, `apt upgrade` leaves it alone. Remember that it also gets no security repairs until you release it.
? The command is `apt-mark`.
? `apt-mark hold` and the name of the package, with `sudo`.
? `sudo apt-mark hold postgresql-16`. `apt-mark showhold` shows all of them.
! sudo apt-mark hold postgresql-16
~ cmd /^apt-mark hold/: This changes the system, so it needs `sudo`.
## up > The daily commands
Now install the rest. apt shows its plan before it begins: read the line "kept back", it should name the database. `-s` would show the plan without doing anything.
? You have the lists already. Now comes the second command.
? `sudo apt upgrade`. Check the plan, then answer `y`.
? Type `sudo apt upgrade`, then `y`. The database stays at its old version.
! sudo apt upgrade -y
~ if !pkg(postgresql-16, hold): Wait! Hold the database back first: `sudo apt-mark hold postgresql-16`.
~ if pkgver(postgresql-16, 16.6-0ubuntu0.24.04.1): The database was updated too. Reset the lab, and hold it back first.
~ cmd /^sudo apt install (openssl|curl)/: That updates one package. `sudo apt upgrade` takes all of them.
## boot > Restart or not?
Most updates work at once. A few need a restart, because the old version is still in memory. Ubuntu leaves a note in `/var/run`.
? Look at the files with "reboot" in their name: `ls /var/run`.
? `cat /var/run/reboot-required.pkgs` names the packages.
? It is **linux-image-generic**, the kernel. You would plan the restart for the evening, and tell everybody.
~ ans openssl: Services that use it need a restart, but not the whole computer. Read `/var/run/reboot-required.pkgs`.
# Know your software
## own > Whose file is this?
Every program belongs to a package. dpkg remembers which file came from where. That is useful if a program is missing, and also if you find one that belongs to **no** package.
? `dpkg` has an option to search for a file. It is a capital letter.
? `dpkg -S` and the full path.
? `dpkg -S /usr/bin/ss` says **iproute2**.
~ ans procps: That one brings `ps` and `top`. Ask with `dpkg -S /usr/bin/ss`.
## ver > The daily commands
"Are we affected?" is the first question when a new hole becomes known. The answer is in the exact version, also in the part after the dash: there, Ubuntu counts its own repairs.
? `apt-cache policy` shows the installed version and the available one.
? `apt-cache policy nginx`. Read the line "Installed".
? It is **1.24.0-2ubuntu7.1**.
## inst > The daily commands
Many packages need others. apt works that out, and asks before it installs more than you wanted. Read that question. It is the moment to say no.
? Install it, and read the line "additional packages".
? `sudo apt install tcpdump` tells you what it will add.
? It is **libpcap0.8t64**, a library that catches network packets. Wireshark uses it too.
# Trust, but check
## dbg > Has somebody replaced a program?
Attackers like to replace tools with versions that hide something. dpkg keeps a fingerprint of every file that it installed, and can compare them. If everything is original, it prints nothing.
? Another option of `dpkg` with a capital letter: V, for verify.
? `sudo dpkg -V` checks all packages. A `5` in the line means that the contents have changed.
? It is **/usr/bin/lsof**, the tool that shows open files and connections. That is hardly an accident.
~ ans /usr/bin/ss: That one is original. Check with `sudo dpkg -V`.
## fix > Has somebody replaced a program?
You can install a package again over itself. Then all its files are original. On a real server, you would first save a copy of the changed file as evidence, and call the security team.
? `apt install` has an option for this. It means "install again".
? The option is `--reinstall`.
? `sudo apt install --reinstall lsof`. Check with `sudo dpkg -V lsof`: no output is good.
! sudo apt install --reinstall lsof
~ cmd /^sudo apt install lsof/: apt says that it is already the newest version. Add `--reinstall`.
## purge > The daily commands
telnet is a remote login without any encryption: everybody on the way can read the password. `remove` would leave its settings behind. `purge` takes them too.
? There are two words for removing. You need the thorough one.
? `sudo apt purge` and the name.
? `sudo apt purge telnetd`, then `y`.
! sudo apt purge -y telnetd
~ if pkg(telnetd, rc): The program is gone, but its settings are still there. `sudo apt purge telnetd` removes them too.
~ cmd /^sudo apt remove telnetd/: That keeps the configuration. Use `purge`.
## auto > The daily commands
apt remembers which packages you wanted, and which came only because another one needed them. When that one is gone, they are left over. `autoremove` cleans them up.
? The last command told you what to type.
? It is `sudo apt autoremove`. Read the list before you say yes.
? `sudo apt autoremove`, then `y`. It removes openbsd-inetd.
! sudo apt autoremove -y
## daily > Updates by themselves
For three months, nobody noticed that the updates had stopped. The package unattended-upgrades is already here, but switched off. `"0"` means never, `"1"` means every day.
? Open the file with `sudo nano`. It has two lines.
? Change both numbers from 0 to 1, and leave the quotes and the semicolons.
? In `sudo nano /etc/apt/apt.conf.d/20auto-upgrades`, both lines end in `"1";`.
! sudo sed -i 's/"0"/"1"/' /etc/apt/apt.conf.d/20auto-upgrades
~ if has(/etc/apt/apt.conf.d/20auto-upgrades, /Unattended-Upgrade "1"/) && has(/etc/apt/apt.conf.d/20auto-upgrades, /Lists "0"/): It would install updates, but never fetch the list. Change the first line too.
~ if has(/etc/apt/apt.conf.d/20auto-upgrades, /Lists "1"/) && has(/etc/apt/apt.conf.d/20auto-upgrades, /Upgrade "0"/): It would fetch the list, but install nothing. Change the second line too.
