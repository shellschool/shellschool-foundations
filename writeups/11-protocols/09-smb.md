# SMB: folders for the whole office

Shared folders are the heart of every office network, and the favourite target of ransomware. Look at a file server as a guest, find what should not be open, and make it a safe one.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/09-smb) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## With the eyes of a stranger

### 1. Which folders does `files01` offer to somebody without a password? List them. **How many** of the type Disk do you see?

**SMB** (Server Message Block) is the protocol behind shared folders in offices. A folder that a server offers is called a **share**. On Linux, the program **Samba** speaks SMB. The list of shares is the first thing that a visitor asks for.

- `smbclient -L files01` asks for the list. `-N` means: no password.
- Count only the lines with `Disk`. `IPC$` is not a folder.

**Answer:** `2`

### 2. Open the share `plans` as a guest and fetch `berths.txt`

`Anonymous login successful` should ring a bell. Nobody has asked who you are. In a company, this means: every visitor, every infected device, everybody in the Wi-Fi.

```
smbclient //files01/plans -N
ls
get berths.txt
exit
```

### 3. Reading is one thing. Can a guest **write** there, too? Try to leave your file `hello.txt`

Whoever can write can also overwrite. Ransomware does nothing else: it opens every file it can reach, writes it back encrypted, and leaves a letter. So the question "who can write?" is more important than "who can read?".

```
smbclient //files01/plans -N -c 'put hello.txt'
```

### 4. There is a third share. Its name ends with `$`, so lists do not show it. Read `/etc/samba/smb.conf` on `files01`. What is it called?

A `$` at the end, or `browseable = no`, takes a share out of the list. Many people believe that this is a lock. It is only a missing sign on the door, and attackers have lists of popular names.

- In the window files01: `cat /etc/samba/smb.conf`
- Each share begins with its name in square brackets.

**Answer:** `archive$`

### 5. Hidden does not mean locked. Open it as a guest and read the file that lies there. For which **device** does it contain the password?

Such files exist in almost every company: passwords in a text file, "only for a short time", on a share that everybody can open. Whoever breaks in searches for exactly this first.

- The `$` has a meaning in the shell. In single quotes it stays a normal character.
- `smbclient '//files01/archive$' -N`, then `ls` and `more router-access.txt`

**Answer:** `router`

## Two gates

### 6. The same server from Windows: on `pc2`, connect the share `plans` with the drive letter `P:`, and look into it with `dir P:`

On Windows, a share is written with backslashes: `\\files01\plans`. `net use` gives it a drive letter, and for the user it looks like a disk of his own. Programs, also evil ones, see it in the same way.

```
[pc2] net use P: \\files01\plans
[pc2] dir P:
```

### 7. Lily may open the share `wages`, and still she cannot read the file in it. Try it as `lily` (password `Tern-Island-5`) with `get 2026-11.csv`. Which **NT_STATUS** do you get?

A request has to pass two gates. First the **share**: `valid users` lets Lily in. Then the **file system**: the file belongs to root, mode 600. Both must say yes.

- `smbclient //files01/wages -U lily` asks for the password.
- Then `ls` works, but `get 2026-11.csv` does not.

**Answer:** `NT_STATUS_ACCESS_DENIED`

### 8. What can a stranger on the way read? In `/srv/captures/smb.pcap`, Paige opens a file. Which one?

In SMB2 and SMB3, passwords do not travel in plain text. But without encryption, everything else does: user, share, file names, and content. The second recording, `smb-enc.pcap`, shows the same action with encryption.

- Open the file, filter `smb2`, and read the column Info.
- Look for a `Create Request`. In SMB, opening a file is called create.

**Answer:** `crane-check.txt`

## Closing the doors

### 9. Now close the doors. In `/etc/samba/smb.conf`: no guests any more, neither in `plans` nor in `archive$`. Then restart `smbd`

Two things make a guest: `guest ok = yes` at the share, and `map to guest = bad user`, which turns every unknown name into a guest. Remove the first one everywhere. Then nobody gets in without an account.

```
[files01] sudo sed -i 's/guest ok = yes/guest ok = no/' /etc/samba/smb.conf
[files01] testparm -s
[files01] sudo systemctl restart smbd
```

### 10. The papers in `archive$` are only for you: add `valid users = learner` there, and restart

No guests means: everybody with an account. For the papers of the IT this is still too many. `valid users` is a list of names. A group is written with an `@` in front: `@office`.

```
[files01] sudo sed -i '/^\[archive\$\]/a\   valid users = learner' /etc/samba/smb.conf
[files01] sudo systemctl restart smbd
```

### 11. The server still accepts the protocol from the 1980s. Set `server min protocol` to `SMB3`, and demand encryption with `server smb encrypt = required`

SMB1 is from the 1980s, and the malware WannaCry went through a hole in it in 2017. SMB3 can encrypt. Both settings belong into the part `[global]`. Old scanners and copiers sometimes know only SMB1. Give them another way, such as SFTP or mail.

```
[files01] sudo sed -i 's/server min protocol = NT1/server min protocol = SMB3\n   server smb encrypt = required/' /etc/samba/smb.conf
[files01] sudo systemctl restart smbd
```

### 12. Try all of it: as a guest you get no list any more, and with your own account you can still read `berths.txt`

Always test both: what must fail, and what must work. A server that nobody can use is safe, too, but it helps nobody.

```
smbclient -L files01 -N
smbclient //files01/plans -U learner%shellschool -c 'get berths.txt'
```
