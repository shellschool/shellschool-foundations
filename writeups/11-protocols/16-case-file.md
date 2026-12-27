# Case file: Invoice 4518

A forged invoice knows too much. Follow one stranger through mail, SSH and shared folders, find what he has left behind, lock him out, and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/16-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The trail

### 1. Begin with the forged letter, `payment.eml`. From which **IP address** did our mail server get it?

In a case file, nobody tells you the next command. Begin with the thing that you hold in your hands, and ask: where does it come from? The line `Received` that our own server has written is the only one that you can trust.

- `cat payment.eml`. You know such headers from labs 6 and 7.
- Look at the line `Received`. The address in square brackets is what our server has seen.

**Answer:** `198.51.100.77`

### 2. The letter knows the exact amount, `8412.50`. In which **file** on `files01` does it stand?

The amount is on no website, and the supplier has told nobody. So it comes from us. If you know in which file it stands, you know which server you have to look at next.

- In the window files01: `grep` with `-r` searches through all folders, and `-l` shows only the names of the files.
- `grep -rl 8412.50 /srv`

**Answer:** `2026-11-pier-supplies.txt`

### 3. Somebody has recorded the traffic of `files01` in the night to 17 November: `/srv/captures/files01-night.pcap`. **Which computer** fetched this file?

Shared folders mean SMB, and SMB without encryption tells everything: who connects, to which share, and which file is opened. The answer is a surprise. The file did not go to the internet directly.

- Open the recording in the Packet Viewer, filter `smb2`.
- Look for `Create Request File: 2026-11-pier-supplies.txt`. Which address stands under Source?

**Answer:** `jump01`

### 4. So the stranger sat on `jump01`. Search `/var/log/auth.log` there for the address from the first task. With which **account** did he log in at 02:31?

jump01 is the way in for people who work from home. Everybody who comes from outside leaves a line there. You have an address and a time, so you know what to look for.

- On jump01: `sudo grep 198.51.100.77 /var/log/auth.log`
- Look at the line `Accepted password`.

**Answer:** `tyler`

### 5. He knew the password already. From where? Look into `/var/log/mail.log` on `mail01`. At what **time** did this address log in there successfully for the first time?

One wrong attempt, then the right password: he did not guess here, he only mistyped. So he had learned the password somewhere else, before 02:31. The same person often uses the same address everywhere.

- On mail01: `sudo grep 198.51.100.77 /var/log/mail.log`
- Eight names, one attempt each. Then a line that says `Login:`.

**Answer:** `02:12`

### 6. One mail in Tyler's mailbox showed him the way on. Read `/var/mail/tyler` on `mail01`. What is its **subject**?

A mailbox is a treasure for a stranger. It explains how the company works, who is responsible for what, and sometimes it contains the next door together with the key. Read Tyler's mails only because Mary has asked you to clear up this case.

- On mail01: `sudo cat /var/mail/tyler`
- One mail names jump01, and in the same breath the share.

**Answer:** `Working from home`

### 7. On 18 November he came back to `jump01`, without a password. He has left something in the account of Tyler. Which **comment** stands at the end of his key?

Look at the log of jump01 again. On 18 November it says `Accepted publickey for tyler`, from the address of the stranger. A password change would not have disturbed him any more.

- The keys of an account stand in its file `~/.ssh/authorized_keys`. You need sudo for it.
- On jump01: `sudo cat /home/tyler/.ssh/authorized_keys`

**Answer:** `root@vps77`

## Locking him out

### 8. You have all the traces, and Mary gives you a free hand. First: remove his key. The real key of Tyler stays

First take away what he has brought, then what he has stolen, and then close the doors through which he came. If you did it the other way round, he would perhaps notice it, and still be in the house.

```
[jump01] sudo sed -i '/vps77/d' /home/tyler/.ssh/authorized_keys
```

### 9. Second: Tyler's password must not work any more, neither on `mail01` nor on `jump01`. Give him a new one on both

The password was used twice, so it has to be changed twice. Tyler will get his new ones by telephone, and a different one for each system. He can put them into a password manager.

```
[mail01] sudo passwd tyler
[jump01] sudo passwd tyler
```

### 10. Third: from now on, `jump01` accepts only keys. Forbid logins with a password, and let SSH read its configuration again

With keys only, guessing and stolen passwords are worthless at this door. Tyler and Martin both have a key already, so nobody is locked out.

```
[jump01] sudo sed -i 's/^PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config
[jump01] sudo sshd -t
[jump01] sudo systemctl reload ssh
```

### 11. Fourth: the share `invoices$` on `files01` opens without a name. Only `paige` may use it

The comment of the share says "only for Paige". The settings said the opposite. A `$` at the end, a comment, a friendly mail: none of these is a lock.

```
[files01] sudo sed -i 's/guest ok = yes/guest ok = no\n   valid users = paige/' /etc/samba/smb.conf
[files01] testparm -s
[files01] sudo systemctl restart smbd
```

## The report

### 12. Write the report for Mary, and submit it

Everything that you know is worth nothing until somebody else can use it. Mary needs one page: what happened, what is certain, what was done, what changes. Open the window Report.

- 02:12, tyler, one password for many names, SMB, a key on jump01, pay nothing and call, a second factor
