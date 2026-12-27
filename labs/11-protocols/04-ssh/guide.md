# The first meeting
## greeting > The greeting
SSH begins with one line in plain text from each side. It names the version of the protocol and the program. Scanners collect these lines, so an old version is noticed quickly.
? `nc files01 22` shows the line. End it with Ctrl+C.
? `nc -w 1 files01 22 < /dev/null` ends by itself.
? `SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5`. The program is **OpenSSH_9.6p1**
! nc -w 1 files01 22 < /dev/null
~ ans SSH-2.0: That is the version of the protocol. The program comes after the second hyphen.
~ ans Ubuntu: That is the system. Which program answers, with its version?
## origin > The host key and its fingerprint
Every SSH server has a key pair of its own, the **host key**. A key is long, so people compare its **fingerprint**, a short checksum. The best place to read it is the server itself, where nobody can stand in between.
? Open the window `files01`. The command is `ssh-keygen -lf` and the file with `.pub`.
? `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`
? `256 SHA256:B7FB8D1arcF0...`, so the four characters are **B7FB**
! [files01] ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
~ cmd /ssh_host_ed25519_key$/: That is the private key. Only root may read it. Take the file with `.pub`.
~ ans b7fb: Capital and small letters count. Copy them exactly.
## first > The host key and its fingerprint
At the first meeting, your computer cannot know the server. So it shows the fingerprint and asks **you**. After your yes, it stores the key in `~/.ssh/known_hosts` and never asks again.
? `ssh files01`
? Compare the line `ED25519 key fingerprint is ...` with the one that you have seen at the server, or with `cat fingerprints.txt`.
? `ssh files01`, compare, `yes`, `shellschool`, then `exit`
! ssh files01
! exit
~ cmd /^telnet/: Telnet has no host key, and no secrets either. Take `ssh`.
~ if ssh-failed == files01: No connection. Is the name spelled right? `files01`
# On the wire
## open > What a stranger sees
A few packets at the beginning are readable, because the two sides must first agree on how they want to encrypt. This is called the **key exchange**.
? Packet Viewer, menu File, Open. The file is in `/srv/captures`.
? Type `ssh` into the filter line and press Enter.
? Open `/srv/captures/ssh.pcap`, filter `ssh`
~ if pk.file == /srv/captures/ssh.pcap: The file is open. Now the filter: `ssh`, then Enter.
## kex > What a stranger sees
Client and server each send lists, sorted by taste. The first entry of the client that the server knows, too, is used. The first one here mixes two methods. One of them should resist even the quantum computers of the future.
? Click the first packet with `Client: Key Exchange Init`.
? In the middle pane, open SSH Protocol, then Key Exchange, then `kex_algorithms`.
? The list begins with **sntrup761x25519-sha512@openssh.com**
~ ans curve25519-sha256: That is the second one. The first one is longer.
~ ans ssh-ed25519: That is the type of the host key, one line below. Look at `kex_algorithms`.
~ ans chacha20-poly1305@openssh.com: That is the encryption afterwards. Look at `kex_algorithms`.
## last > What a stranger sees
With this message each side says: from now on, everything I send is encrypted. The user name, the password and all commands come after it. Remember where they stood with Telnet.
? Read the column Info from top to bottom.
? After it, all lines only say `Encrypted packet`.
? The last message with a name is **New Keys**
~ ans encrypted packet: That is what comes after it. What stands in the last line before that?
~ ans key exchange init: That is the beginning. Read further down.
# A changed key
## changed > When the key has changed
Your computer knows backup01 from earlier, and today the server shows another key. SSH stops and becomes loud. That is good: at this moment it cannot know if there is a harmless reason.
? `ssh backup01`
? Read the text. It names the new fingerprint, and the line in `known_hosts` with the old key.
? Only type `ssh backup01`. The connection is refused, and that is right.
! ssh backup01
## scan > When the key has changed
Do not decide with your stomach. There is a reason in Martin's message, and there is his list. `ssh-keyscan` fetches the key without a login, so you risk nothing.
? `ssh-keyscan backup01` prints the key. `ssh-keygen -lf -` makes a fingerprint out of what comes through the pipe.
? `ssh-keyscan backup01 | ssh-keygen -lf -`
? Then `cat fingerprints.txt`. Both must be the same to the last character.
! ssh-keyscan backup01 | ssh-keygen -lf -
! cat fingerprints.txt
~ if keyscan == backup01: That is the key. Send it through a pipe to `ssh-keygen -lf -`, then you can compare it.
~ cmd /ssh-keygen -lf ?$/: The minus sign at the end is missing. It means: read from the pipe.
## renew > When the key has changed
The fingerprints are the same, and there is a reason. Now the old key may go, and only this one. Whoever deletes the whole file `known_hosts` throws away the memory for all servers.
? The warning has told you the command: `ssh-keygen -R` and the name.
? `ssh-keygen -R backup01`, then `ssh backup01`. It asks like at the first time.
? `ssh-keygen -R backup01`, `ssh backup01`, `yes`, `shellschool`, `exit`
! ssh-keygen -R backup01
! ssh backup01
! exit
~ cmd /^rm .*known_hosts/: That also deletes the keys of all other servers. Next time, use `ssh-keygen -R backup01`.
~ if !has(/home/learner/.ssh/known_hosts, /^backup01 /m): The old key is gone. Now log in: `ssh backup01`
# A wrong computer
## web > The same warning, another reason
This time there is no announcement, and the fingerprint is not on the list. So you do not continue. A name is only as good as the name server that translates it, and everybody can put a computer into a network.
? `ssh web01` shows the warning. Compare the fingerprint with `fingerprints.txt`.
? Ask the name server: `dig +short web01`, or `getent hosts web01`.
? The answer is **10.20.4.66**. According to the list, web01 is 10.20.4.20.
! ssh web01
! dig +short web01
~ ans 10.20.4.20: That is the address on Martin's list. What does the name server say? `dig +short web01`
~ if hostkey-changed == web01: Good that you have stopped here. Now look where the name leads: `dig +short web01`
## real > The same warning, another reason
If you had switched the check off, you would have typed your password into a strange computer. It could even have passed everything on to the real server, and you would have noticed nothing. That is called **man in the middle**.
? `cat fingerprints.txt` shows the address and the fingerprint of web01.
? `ssh 10.20.4.20`, and compare before you say yes. SSH even tells you that it knows this key already, under the name web01.
? `ssh 10.20.4.20`, `yes`, `shellschool`, `exit`
! ssh 10.20.4.20
! exit
~ if has(/home/learner/.ssh/known_hosts, /aGt1bmtub3duNwaQ7/): Your computer has stored the key of the strange computer. Remove it: `ssh-keygen -R web01`
~ if ssh == web01: That was the wrong computer. Change your password everywhere, and in this lab: `ssh-keygen -R web01`, then `ssh 10.20.4.20`
## strict > Switching the check off
`StrictHostKeyChecking no` is popular, because the questions stop. `UserKnownHostsFile /dev/null` makes it worse: nothing is remembered. The connection is encrypted, but nobody knows with whom.
? `nano ~/.ssh/config`. Delete the lines with `StrictHostKeyChecking` and `UserKnownHostsFile`.
? In one line: `sed -i '/StrictHost\|UserKnown/d' ~/.ssh/config`
? Then `ssh yard1`, compare the fingerprint with the list, `yes`, `shellschool`, `exit`
! sed -i '/StrictHost\|UserKnown/d' ~/.ssh/config
! ssh yard1
! exit
~ if !has(/home/learner/.ssh/config, /StrictHostKeyChecking no/): The file is clean. Now log in: `ssh yard1`. This time you are asked.
~ if hostkey-unchecked == yard1: See the first line? `Permanently added`, without any question. Remove the lines from `~/.ssh/config`.
## visitor > What the log says
sshd writes every attempt into `/var/log/auth.log`, with name, address and method. Many names in a short time from one address: somebody is guessing. Tell Martin about 10.20.4.66, and let him find the cable.
? On files01: `sudo grep 10.20.4.66 /var/log/auth.log`
? `root` appears several times. Count each name only once. `invalid user` means that this name does not exist here.
? The names are root, admin, pi and oracle: **4**
! [files01] sudo grep 10.20.4.66 /var/log/auth.log
~ ans 8: That is the number of attempts. How many different names are there?
~ ans 3: These are the invalid ones. root counts as well.
