# A folder from another computer
## list > Exports and mounts
**NFS** (Network File System) was made by Sun in 1984, so that many Unix computers could use one disk. The folders that a server offers are called **exports**. Behind each folder stands who may use it.
? `showmount -e nas01`
? Every line that begins with a slash is one folder.
? `/srv/plans`, `/srv/contracts`, `/srv/tools`: **3**
! showmount -e nas01
~ prog showmount
## mount > Exports and mounts
SMB opens a session for a user. NFS **mounts** a folder into the tree of files, for the whole computer. After that, all programs can use it, without knowing that it is far away.
? `mount` needs two things: what, and where. The server and the folder are joined by a colon.
? `nas01:/srv/plans` is what, `/mnt` is where.
? `sudo mount nas01:/srv/plans /mnt`
! sudo mount nas01:/srv/plans /mnt
~ cmd /^mount nas01/: Only root may mount. Put `sudo` in front.
~ cmd /mount nas01\/|mount nas01 /: Between the server and the folder stands a colon: `nas01:/srv/plans`
## depth > Exports and mounts
`ls`, `cat`, `grep`: everything works as usual. Behind each access there are packets, and if the server stops, programs wait for it, often without any message.
? `ls /mnt`
? `cat /mnt/pier4.txt`
? `Pier 4, depth 11.5 m`: **11.5**
! ls -l /mnt
! cat /mnt/pier4.txt
~ ans 4: That is the number of the pier. How deep is the water there?
## leave > Exports and mounts
The opposite of `mount` is `umount`, without the first n. It works only if nobody uses the folder any more. If your shell stands in it, you hear `device is busy`.
? `sudo umount /mnt`
? Does it say busy? Then leave the folder with `cd`.
? `cd`, then `sudo umount /mnt`
! cd
! sudo umount /mnt
~ cmd /unmount/: The command has no first n: `umount`
# The claim
## claim > The space in the exports
The computer in the yard stands in a small house, and many people have the key. Martin has allowed the contracts only for 10.20.4.23, he says. Try it, he has asked you to.
? In the window yard1, the same command as before, with the other folder.
? `sudo mount nas01:/srv/contracts /mnt`
? It is accepted without an error. So Tyler is right.
! [yard1] sudo mount nas01:/srv/contracts /mnt
~ if noexport(nas01, /srv/contracts, 10.20.4.41): Somebody has repaired the exports already. Reset the lab if you want to see the mistake.
~ if nfs(pc1, /mnt): That was your own computer. Do it in the window `yard1`.
## owner > The server believes a number
The folder is there, but `ls /mnt` says Permission denied, even with sudo. It belongs to Mary, mode 700. On the network, owners are only **numbers** (UID). yard1 knows no user with this number, and so it shows the number itself.
? In the window yard1: `ls -ld /mnt`
? The third column is the owner.
? `drwx------ 2 1201 1201`: the owner is **1201**
! [yard1] ls -ld /mnt
~ ans mary: That is right on nas01. What does yard1 show?
~ ans root: Is the folder still mounted? `mount | grep nfs`
## become > The server believes a number
The classic NFS has no password. The client says: "user 1201 wants to read this", and the server believes it. But on yard1, root decides who has the number 1201. This is no hole in the program. It is how `sec=sys` was meant, for computers that trust each other.
? Create a user with this number: `sudo useradd -u 1201 test1201`
? Do something as this user: `sudo -u test1201 cat /mnt/ferry-2027.txt`
? The text says `Price per landing:` **412**
! [yard1] sudo useradd -u 1201 test1201
! [yard1] sudo -u test1201 cat /mnt/ferry-2027.txt
~ ans 2027: That is the year. What does one landing cost?
~ if user-added: The user exists. Now read the file as this user: `sudo -u test1201 cat /mnt/ferry-2027.txt`
## wire > The server believes a number
NFS talks through **RPC**, calls to functions on another computer. Each call has a part "Credentials". With the flavour `AUTH_UNIX` it contains the name of the computer and some numbers, and no proof at all. The content of the file is readable, too.
? Open the file, filter `nfs`, click the line `V4 Call ... READ`.
? In the middle pane: Remote Procedure Call, then Credentials.
? The line is `UID: 1201`, so the answer is **1201**
~ ans 0: That is the call of root at the mounting. Take the call `READ`.
# Repairing the exports
## world > The space in the exports
`/etc/exports` is what somebody **wanted**. `exportfs -v` shows what the server has **understood**. If the two differ, there is a mistake in the file.
? In the window nas01: `sudo exportfs -v`
? Compare the two lines with `/srv/contracts`. One says `ro`, the other `rw`.
? The line with rw begins with **<world>**, and that means everybody
! [nas01] sudo exportfs -v
! [nas01] cat /etc/exports
~ ans 10.20.4.23: Her computer has only `ro`, the default. Who has got the `rw` that was meant for her?
## space > The space in the exports
Between `10.20.4.23` and `(rw,...)` stands a **space**. So the server reads two entries: Mary's computer with default rights, and a bracket without an address, for the whole world. One invisible character has turned the rule upside down.
? `sudo nano /etc/exports`, and remove the space in front of the bracket.
? Then `sudo exportfs -ra`, and look again with `sudo exportfs -v`.
? `sudo sed -i 's/10.20.4.23 (/10.20.4.23(/' /etc/exports`, then `sudo exportfs -ra`
! [nas01] sudo sed -i 's/10.20.4.23 (/10.20.4.23(/' /etc/exports
! [nas01] sudo exportfs -ra
! [nas01] sudo exportfs -v
~ if fileLike(nas01:/etc/exports, /10\.20\.4\.23\(rw/): The file is right. Now the server has to read it: `sudo exportfs -ra`
~ if noexport(nas01, /srv/contracts, 10.20.4.23): Now not even Mary gets in. Her address is 10.20.4.23, with `(rw,sync,no_subtree_check)` directly behind it.
## root > Root on the other side
Normally, a server does not trust the root of a client. `no_root_squash` switches this protection off. It is sometimes needed for backups or computers without a disk, and often it was only copied from a forum.
? On yard1: `sudo umount /mnt`, then `sudo mount nas01:/srv/tools /mnt`
? `sudo touch /mnt/test.txt`, then `ls -l /mnt`
? The new file belongs to **root**, on the server as well
! [yard1] sudo umount /mnt
! [yard1] sudo mount nas01:/srv/tools /mnt
! [yard1] sudo touch /mnt/test.txt
! [yard1] ls -l /mnt
~ ans 1201: Is the folder of the contracts still mounted? First `sudo umount /mnt`.
~ ans nobody: So it should be. Have you already changed the exports? The question is about the state before.
## squash > Root on the other side
With **root_squash**, root of a client becomes the user `nobody`. This is the default, so it is enough to delete the word `no_root_squash`. For folders with programs, `ro` would be even better.
? `sudo nano /etc/exports`, the last line.
? Afterwards `sudo exportfs -ra`
? `sudo sed -i 's/,no_root_squash//' /etc/exports`, then `sudo exportfs -ra`
! [nas01] sudo sed -i 's/,no_root_squash//' /etc/exports
! [nas01] sudo exportfs -ra
~ if !fileLike(nas01:/etc/exports, /no_root_squash/): The file is right. Now `sudo exportfs -ra`
## nobody > Root on the other side
The folder still allows writing for everybody, because its mode is 777. But a file of `nobody` is harmless: the script of root cannot be changed any more.
? On yard1: `sudo touch /mnt/test2.txt`, then `ls -l /mnt`
? Compare the owner of the two test files.
? `test2.txt` belongs to **nobody**
! [yard1] sudo touch /mnt/test2.txt
! [yard1] ls -l /mnt
~ ans root: That is the first file. Look at `test2.txt`. If it belongs to root as well, `exportfs -ra` is missing.
