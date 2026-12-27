# SSH: who is at the other end?

SSH encrypts everything, but with whom? Read the greeting and the key exchange, compare fingerprints, and decide twice what a changed key means. Once it is harmless, once it is not.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/04-ssh) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The first meeting

### 1. Knock at port 22 of `files01` with `nc`. Which program and version greets you, before anything is encrypted?

SSH begins with one line in plain text from each side. It names the version of the protocol and the program. Scanners collect these lines, so an old version is noticed quickly.

- `nc files01 22` shows the line. End it with Ctrl+C.
- `nc -w 1 files01 22 < /dev/null` ends by itself.

**Answer:** `OpenSSH_9.6p1`

### 2. Go to `files01` itself (its own window) and show the fingerprint of its host key. What are the first **four** characters after `SHA256:`?

Every SSH server has a key pair of its own, the **host key**. A key is long, so people compare its **fingerprint**, a short checksum. The best place to read it is the server itself, where nobody can stand in between.

- Open the window `files01`. The command is `ssh-keygen -lf` and the file with `.pub`.
- `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`

**Answer:** `B7FB`

### 3. Now log in to `files01` with SSH from your computer. Compare before you answer the question

At the first meeting, your computer cannot know the server. So it shows the fingerprint and asks **you**. After your yes, it stores the key in `~/.ssh/known_hosts` and never asks again.

```
ssh files01
exit
```

## On the wire

### 4. What does a stranger see of this? Open `/srv/captures/ssh.pcap` in the Packet Viewer, with the display filter `ssh`

A few packets at the beginning are readable, because the two sides must first agree on how they want to encrypt. This is called the **key exchange**.

- Open `/srv/captures/ssh.pcap`, filter `ssh`

### 5. Both sides send lists of what they can do. Which **key exchange algorithm** does the client like best, so that it stands first?

Client and server each send lists, sorted by taste. The first entry of the client that the server knows, too, is used. The first one here mixes two methods. One of them should resist even the quantum computers of the future.

- Click the first packet with `Client: Key Exchange Init`.
- In the middle pane, open SSH Protocol, then Key Exchange, then `kex_algorithms`.

**Answer:** `sntrup761x25519-sha512@openssh.com`

### 6. At some point the readable part ends. How is the **last message** called that the Packet Viewer can still name?

With this message each side says: from now on, everything I send is encrypted. The user name, the password and all commands come after it. Remember where they stood with Telnet.

- Read the column Info from top to bottom.
- After it, all lines only say `Encrypted packet`.

**Answer:** `New Keys`

## A changed key

### 7. Try to log in to `backup01`

Your computer knows backup01 from earlier, and today the server shows another key. SSH stops and becomes loud. That is good: at this moment it cannot know if there is a harmless reason.

```
ssh backup01
```

### 8. Your computer remembers another key. Fetch the key that `backup01` shows now, without logging in, and turn it into a fingerprint. Compare it with Martin's list

Do not decide with your stomach. There is a reason in Martin's message, and there is his list. `ssh-keyscan` fetches the key without a login, so you risk nothing.

```
ssh-keyscan backup01 | ssh-keygen -lf -
cat fingerprints.txt
```

### 9. It is the new key, as announced. Remove the old one from your list, then log in to `backup01`

The fingerprints are the same, and there is a reason. Now the old key may go, and only this one. Whoever deletes the whole file `known_hosts` throws away the memory for all servers.

```
ssh-keygen -R backup01
ssh backup01
exit
```

## A wrong computer

### 10. `ssh web01` gives the same warning. But nobody has touched web01, and the fingerprint is on no list. To which **address** does the name lead?

This time there is no announcement, and the fingerprint is not on the list. So you do not continue. A name is only as good as the name server that translates it, and everybody can put a computer into a network.

- `ssh web01` shows the warning. Compare the fingerprint with `fingerprints.txt`.
- Ask the name server: `dig +short web01`, or `getent hosts web01`.

**Answer:** `10.20.4.66`

### 11. The entry in the name server is wrong. Reach the real web server by its address from Martin's list, compare the fingerprint, and log in

If you had switched the check off, you would have typed your password into a strange computer. It could even have passed everything on to the real server, and you would have noticed nothing. That is called **man in the middle**.

```
ssh 10.20.4.20
exit
```

### 12. In your `~/.ssh/config`, somebody has switched the check off for `yard1`. Remove the two lines that do it, and log in to `yard1` with a real check

`StrictHostKeyChecking no` is popular, because the questions stop. `UserKnownHostsFile /dev/null` makes it worse: nothing is remembered. The connection is encrypted, but nobody knows with whom.

```
sed -i '/StrictHost\|UserKnown/d' ~/.ssh/config
ssh yard1
exit
```

### 13. The strange computer 10.20.4.66 has been busy. Look into `/var/log/auth.log` on `files01`: how many **different user names** did it try last night?

sshd writes every attempt into `/var/log/auth.log`, with name, address and method. Many names in a short time from one address: somebody is guessing. Tell Martin about 10.20.4.66, and let him find the cable.

- On files01: `sudo grep 10.20.4.66 /var/log/auth.log`
- `root` appears several times. Count each name only once. `invalid user` means that this name does not exist here.

**Answer:** `4`
