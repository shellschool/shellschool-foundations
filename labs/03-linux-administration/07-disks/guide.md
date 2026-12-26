# Understand what is there
## full > The layers
Start with the question that people ask: "Why can I not save?" `df -h` shows every file system with its size and how much is used.
? You know the command from Linux 101. Look at the column Use%.
? `df -h`. One line is close to 100%.
? It is **/srv/yard**.
~ ans /: That one has some room left. Look for the highest number in Use%.
~ ans /srv: That one has a lot of room. Its trouble is another one, and comes later.
## vg > The layers
The name in the first column begins with `/dev/mapper`. That means **LVM**: the file system is a piece of a larger pool. The pool is called a volume group. `vgs` lists them, and it needs `sudo`.
? The name of the device already contains it, before the dash.
? `sudo vgs` lists all volume groups. The column VFree shows what is left.
? It is **vg_data**, and it has nothing left. So the pool has to grow first.
~ ans lv_yard: That is the volume inside the group. What is the pool around it called?
## new > The layers
`lsblk` shows all disks as a tree. A disk that is in use has something below it, or a mount point behind it.
? Look for a disk that stands alone, without anything below it.
? `lsblk`. Compare vdb, vdc and vdd.
? It is **vdd**, with 30 GB.
~ ans vdc: That one is in the pool already. Something hangs below it in the tree.
# Grow without a break
## pv > Make it larger
Before a disk can join the pool, LVM writes a small label on it. This is called a **physical volume**. Everything on the disk is lost, so check the name twice.
? The command begins with `pv`, and it creates something.
? `pvcreate`, with `sudo`, and the device.
? `sudo pvcreate /dev/vdd`
! sudo pvcreate /dev/vdd
~ cmd /pvcreate .*vd[abc]/: Stop! That disk is in use. The empty one is `/dev/vdd`.
~ cmd /^pvcreate/: Only root may change disks. Use `sudo`.
## ext > Make it larger
Now put the disk into the pool. The group gets larger at once, and nobody notices anything.
? The command begins with `vg`, and it extends something.
? `vgextend`, then the name of the group, then the disk.
? `sudo vgextend vg_data /dev/vdd`. `sudo vgs` now shows free space.
! sudo vgextend vg_data /dev/vdd
~ cmd /vgcreate/: That makes a second pool. You want to enlarge the one that exists: `vgextend`.
## grow > Make it larger
There are two layers to enlarge: the volume, and the file system in it. `lvextend` does the first. With `-r`, it does both. The people in the yard can go on working all the time.
? The command begins with `lv`. You want "10 GB more", not "10 GB in total".
? `-L +10G` with a plus sign means more. `-r` takes the file system along.
? `sudo lvextend -r -L +10G /dev/vg_data/lv_yard`. Then look at `df -h` again.
! sudo lvextend -r -L +10G /dev/vg_data/lv_yard
~ if lvextend == lv_yard && !fssize(/srv/yard, 29): The volume is larger, but the file system does not know it yet. `sudo resize2fs /dev/vg_data/lv_yard`.
~ cmd /lvextend .*-L 10G/: That means 10 GB in total, less than now. Write `+10G`.
~ cmd /lvextend/: Check the name of the volume, `/dev/vg_data/lv_yard`, and if the group has free space: `sudo vgs`.
# Something new
## cam > The layers
The cameras get a volume of their own. Then they can never fill the space of the others. A new volume needs a size, a name and the group from which it is cut.
? `lvcreate`, with three pieces of information.
? `-L` for the size, `-n` for the name, and the group at the end.
? `sudo lvcreate -L 5G -n lv_cams vg_data`
! sudo lvcreate -L 5G -n lv_cams vg_data
~ if lvcreate && !lvkb(lv_cams, 5): The name or the size is different. It should be `lv_cams`, with 5 GB. Remove the wrong one with `sudo lvremove`.
## mount > The layers
A new volume is empty space. It needs a file system, a folder, and a mount, just like a partition.
? Three commands: `mkfs.ext4`, `mkdir`, `mount`.
? The device is `/dev/vg_data/lv_cams`.
? `sudo mkfs.ext4 /dev/vg_data/lv_cams`, `sudo mkdir /srv/cams`, `sudo mount /dev/vg_data/lv_cams /srv/cams`.
! sudo mkfs.ext4 /dev/vg_data/lv_cams
! sudo mkdir /srv/cams
! sudo mount /dev/vg_data/lv_cams /srv/cams
~ if mkfs == lv_cams && !exists(/srv/cams): The file system is ready. Now make the folder `/srv/cams`.
~ if mkfs == lv_cams && exists(/srv/cams): Both are ready. Now mount it.
~ if mkfs == lv_yard: Oh no. That was the volume with the photos, and they are gone. Good that this is a simulation: press Reset.
## tab > The layers
Without a line in `/etc/fstab`, the mount is gone after the next restart. The name of an LVM volume never changes, so here you may use it instead of the UUID.
? The line has six parts. Look at the others in the file: `cat /etc/fstab`.
? `/dev/vg_data/lv_cams /srv/cams ext4 defaults 0 2`. Add it at the end, with `sudo nano`. Then test it.
? Add that line, save, then `sudo mount -a`. No output means that all lines are fine.
! echo '/dev/vg_data/lv_cams /srv/cams ext4 defaults 0 2' | sudo tee -a /etc/fstab
! sudo mount -a
~ if has(/etc/fstab, /\/srv\/cams\s+ext4/) && mount-a != 0: The line is there. Now test it: `sudo mount -a`, or `sudo findmnt --verify`.
~ if !has(/etc/fstab, /vda1/): The other lines are gone! With `tee`, you need `-a` to add something. Press Reset, or write them again.
# When full does not mean full
## ino > Inodes
Every file needs an **inode**, a small card with its details. A file system has only a certain number of them. When they are used up, you cannot make new files, although there is a lot of space left.
? `df` can count inodes instead of space, with one letter.
? `df -i /srv`. Look at the column IUse%.
? It is **100**%. Not one single file can be added.
~ ans 19: That is the space. You want the inodes: `df -i /srv`.
## tiny > Inodes
Such a file system has millions of very small files somewhere. Usually an old program made them, and nobody ever cleaned up.
? Look at the folders in `/srv`. One of them belongs to a website that no longer exists.
? `ls /srv`, then read the README files: `cat /srv/*/README`.
? It is **/srv/sessions**. After asking the owner, you would delete them with `find -mtime +30 -delete`.
~ ans /srv/yard: That one has its own file system. Look for a folder with tiny files.
~ ans /srv/share: Only a few files there. Look at the others.
## swap > Swap
**Swap** is a reserve on the disk for the time when memory runs out. It can simply be a file. Four steps: reserve the space, protect it, prepare it, switch it on.
? The four commands are `fallocate`, `chmod`, `mkswap` and `swapon`.
? `sudo fallocate -l 1G /swap2.img`, and then `sudo chmod 600 /swap2.img`, because it can contain secrets from memory.
? After these two: `sudo mkswap /swap2.img`, then `sudo swapon /swap2.img`. `swapon --show` shows it.
! sudo fallocate -l 1G /swap2.img
! sudo chmod 600 /swap2.img
! sudo mkswap /swap2.img
! sudo swapon /swap2.img
~ if exists(/swap2.img) && !mode(/swap2.img, 600): Others could read it, and with it parts of the memory. `sudo chmod 600 /swap2.img`.
~ if fallocate == /swap2.img && mode(/swap2.img, 600) && !mkswap: Now prepare it: `sudo mkswap /swap2.img`.
~ if mkswap == /swap2.img && swapon != /swap2.img: Ready. Switch it on: `sudo swapon /swap2.img`.
## busy > Unplug it properly
You cannot unmount a file system while somebody uses it. That protects the data. To find out who it is, ask for the open files on it.
? Try `sudo umount /srv/yard`. It says "target is busy".
? The command that lists open files is `lsof`. Give it the folder.
? `sudo lsof /srv/yard` shows **yard-scan**. You would ask ops before you stop it.
~ ans ops: That is the user. The program is in the first column.
~ ans 5210: That is the process number. What is the program called?
