# NFS: the server believes your number

Linux servers share folders with NFS, and the classic version trusts what the client says about its users. Mount a folder, become somebody else, find one wrong space, and repair the exports.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/10-nfs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A folder from another computer

### 1. Which folders does `nas01` offer over the network? Ask it with `showmount -e nas01`. **How many** are there?

**NFS** (Network File System) was made by Sun in 1984, so that many Unix computers could use one disk. The folders that a server offers are called **exports**. Behind each folder stands who may use it.

- `showmount -e nas01`
- Every line that begins with a slash is one folder.

**Answer:** `3`

### 2. Hang the folder `/srv/plans` of `nas01` into your own computer, at `/mnt`

SMB opens a session for a user. NFS **mounts** a folder into the tree of files, for the whole computer. After that, all programs can use it, without knowing that it is far away.

```
sudo mount nas01:/srv/plans /mnt
```

### 3. Now it looks like a folder of your own. How **deep** is the water at pier 4, in metres?

`ls`, `cat`, `grep`: everything works as usual. Behind each access there are packets, and if the server stops, programs wait for it, often without any message.

- `ls /mnt`
- `cat /mnt/pier4.txt`

**Answer:** `11.5`

### 4. Take the folder off again

The opposite of `mount` is `umount`, without the first n. It works only if nobody uses the folder any more. If your shell stands in it, you hear `device is busy`.

```
cd
sudo umount /mnt
```

## The claim

### 5. Now Tyler's claim. In the window `yard1`, try to mount `/srv/contracts` at `/mnt`. Only Mary's computer should be able to

The computer in the yard stands in a small house, and many people have the key. Martin has allowed the contracts only for 10.20.4.23, he says. Try it, he has asked you to.

```
[yard1] sudo mount nas01:/srv/contracts /mnt
```

### 6. It works! But the folder belongs to somebody. What does `ls -ld /mnt` on `yard1` show as the **owner**?

The folder is there, but `ls /mnt` says Permission denied, even with sudo. It belongs to Mary, mode 700. On the network, owners are only **numbers** (UID). yard1 knows no user with this number, and so it shows the number itself.

- In the window yard1: `ls -ld /mnt`
- The third column is the owner.

**Answer:** `1201`

### 7. The server believes this number. Create a user with the number 1201 on `yard1`, and read `ferry-2027.txt` as this user. What is the **price** per landing?

The classic NFS has no password. The client says: "user 1201 wants to read this", and the server believes it. But on yard1, root decides who has the number 1201. This is no hole in the program. It is how `sec=sys` was meant, for computers that trust each other.

- Create a user with this number: `sudo useradd -u 1201 test1201`
- Do something as this user: `sudo -u test1201 cat /mnt/ferry-2027.txt`

**Answer:** `412`

### 8. How does the client tell the server who asks? In `/srv/captures/nfs.pcap`, click the call `READ` and open Remote Procedure Call, then Credentials. Which **UID** does the computer of Mary claim?

NFS talks through **RPC**, calls to functions on another computer. Each call has a part "Credentials". With the flavour `AUTH_UNIX` it contains the name of the computer and some numbers, and no proof at all. The content of the file is readable, too.

- Open the file, filter `nfs`, click the line `V4 Call ... READ`.
- In the middle pane: Remote Procedure Call, then Credentials.

**Answer:** `1201`

## Repairing the exports

### 9. Why was yard1 allowed to do this? On `nas01`, `sudo exportfs -v` shows what is really in force. `/srv/contracts` appears **twice**. For whom is the line with `rw`?

`/etc/exports` is what somebody **wanted**. `exportfs -v` shows what the server has **understood**. If the two differ, there is a mistake in the file.

- In the window nas01: `sudo exportfs -v`
- Compare the two lines with `/srv/contracts`. One says `ro`, the other `rw`.

**Answer:** `<world>`

### 10. Repair `/etc/exports` on `nas01`: only `10.20.4.23` may use the contracts, with `rw`. Then run `sudo exportfs -ra`

Between `10.20.4.23` and `(rw,...)` stands a **space**. So the server reads two entries: Mary's computer with default rights, and a bracket without an address, for the whole world. One invisible character has turned the rule upside down.

```
[nas01] sudo sed -i 's/10.20.4.23 (/10.20.4.23(/' /etc/exports
[nas01] sudo exportfs -ra
[nas01] sudo exportfs -v
```

### 11. One more line looks bad: `/srv/tools`. Mount it on `yard1`, and create a file there with `sudo touch /mnt/test.txt`. To **whom** does the file belong on the server?

Normally, a server does not trust the root of a client. `no_root_squash` switches this protection off. It is sometimes needed for backups or computers without a disk, and often it was only copied from a forum.

- On yard1: `sudo umount /mnt`, then `sudo mount nas01:/srv/tools /mnt`
- `sudo touch /mnt/test.txt`, then `ls -l /mnt`

**Answer:** `root`

### 12. The script in this folder runs as root on `nas01` every night, and yard1 could change it. Take `no_root_squash` away, and export again

With **root_squash**, root of a client becomes the user `nobody`. This is the default, so it is enough to delete the word `no_root_squash`. For folders with programs, `ro` would be even better.

```
[nas01] sudo sed -i 's/,no_root_squash//' /etc/exports
[nas01] sudo exportfs -ra
```

### 13. Test it from `yard1`: `sudo touch /mnt/test2.txt`. Who owns **this** file?

The folder still allows writing for everybody, because its mode is 777. But a file of `nobody` is harmless: the script of root cannot be changed any more.

- On yard1: `sudo touch /mnt/test2.txt`, then `ls -l /mnt`
- Compare the owner of the two test files.

**Answer:** `nobody`
