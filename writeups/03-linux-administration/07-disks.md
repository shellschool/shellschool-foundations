# Disks that grow

Make a full file system larger while people are using it, add new ones, and learn what LVM, inodes and swap are for.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/07-disks) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Understand what is there

### 1. Which file system is nearly full? Give its mount point

Start with the question that people ask: "Why can I not save?" `df -h` shows every file system with its size and how much is used.

- You know the command from Linux 101. Look at the column Use%.
- `df -h`. One line is close to 100%.

**Answer:** `/srv/yard`

### 2. It does not lie directly on a disk, but in a volume group. What is that group called?

The name in the first column begins with `/dev/mapper`. That means **LVM**: the file system is a piece of a larger pool. The pool is called a volume group. `vgs` lists them, and it needs `sudo`.

- The name of the device already contains it, before the dash.
- `sudo vgs` lists all volume groups. The column VFree shows what is left.

**Answer:** `vg_data`

### 3. Which disk is completely unused?

`lsblk` shows all disks as a tree. A disk that is in use has something below it, or a mount point behind it.

- Look for a disk that stands alone, without anything below it.
- `lsblk`. Compare vdb, vdc and vdd.

**Answer:** `vdd`

## Grow without a break

### 4. Prepare that disk for LVM

Before a disk can join the pool, LVM writes a small label on it. This is called a **physical volume**. Everything on the disk is lost, so check the name twice.

```
sudo pvcreate /dev/vdd
```

### 5. Add it to the volume group

Now put the disk into the pool. The group gets larger at once, and nobody notices anything.

```
sudo vgextend vg_data /dev/vdd
```

### 6. Give `/srv/yard` 10 GB more, while it stays in use

There are two layers to enlarge: the volume, and the file system in it. `lvextend` does the first. With `-r`, it does both. The people in the yard can go on working all the time.

```
sudo lvextend -r -L +10G /dev/vg_data/lv_yard
```

## Something new

### 7. Make a new volume `lv_cams` with 5 GB in the same group

The cameras get a volume of their own. Then they can never fill the space of the others. A new volume needs a size, a name and the group from which it is cut.

```
sudo lvcreate -L 5G -n lv_cams vg_data
```

### 8. Put ext4 on it, and mount it at `/srv/cams`

A new volume is empty space. It needs a file system, a folder, and a mount, just like a partition.

```
sudo mkfs.ext4 /dev/vg_data/lv_cams
sudo mkdir /srv/cams
sudo mount /dev/vg_data/lv_cams /srv/cams
```

### 9. Mount it at every boot, and test the line

Without a line in `/etc/fstab`, the mount is gone after the next restart. The name of an LVM volume never changes, so here you may use it instead of the UUID.

```
echo '/dev/vg_data/lv_cams /srv/cams ext4 defaults 0 2' | sudo tee -a /etc/fstab
sudo mount -a
```

## When full does not mean full

### 10. `/srv` has plenty of space, but nobody can create a file there. How many percent of its inodes are used?

Every file needs an **inode**, a small card with its details. A file system has only a certain number of them. When they are used up, you cannot make new files, although there is a lot of space left.

- `df` can count inodes instead of space, with one letter.
- `df -i /srv`. Look at the column IUse%.

**Answer:** `100`

### 11. Which folder in `/srv` holds the millions of tiny files?

Such a file system has millions of very small files somewhere. Usually an old program made them, and nobody ever cleaned up.

- Look at the folders in `/srv`. One of them belongs to a website that no longer exists.
- `ls /srv`, then read the README files: `cat /srv/*/README`.

**Answer:** `/srv/sessions`

### 12. Add 1 GB of swap in the file `/swap2.img`

**Swap** is a reserve on the disk for the time when memory runs out. It can simply be a file. Four steps: reserve the space, protect it, prepare it, switch it on.

```
sudo fallocate -l 1G /swap2.img
sudo chmod 600 /swap2.img
sudo mkswap /swap2.img
sudo swapon /swap2.img
```

### 13. `/srv/yard` cannot be unmounted, because a program uses it. Which one?

You cannot unmount a file system while somebody uses it. That protects the data. To find out who it is, ask for the open files on it.

- Try `sudo umount /srv/yard`. It says "target is busy".
- The command that lists open files is `lsof`. Give it the folder.

**Answer:** `yard-scan`
