# Disks that grow

## What you'll learn
- How disks, volumes and file systems fit together
- How to make a file system larger without a break
- Why a disk can be full although it is not
- What swap is for

## The layers
```
file system    /srv/yard        ext4
logical volume lv_yard          a piece, as large as you like
volume group   vg_data          one big pool
physical vol.  /dev/vdc  /dev/vdd
disk           vdc       vdd
```

Without **LVM**, a file system sits in a partition, and a partition cannot simply grow. LVM puts a pool in between. You throw disks into the pool, and cut volumes out of it. Both can happen while the server is running.

| Layer | Show | Create | Enlarge |
|---|---|---|---|
| Physical volume (PV) | `sudo pvs` | `pvcreate /dev/vdd` | |
| Volume group (VG) | `sudo vgs` | `vgcreate vg_data /dev/vdc` | `vgextend vg_data /dev/vdd` |
| Logical volume (LV) | `sudo lvs` | `lvcreate -L 5G -n lv_cams vg_data` | `lvextend -L +10G ...` |
| File system | `df -h` | `mkfs.ext4 /dev/vg_data/lv_cams` | `resize2fs ...` |

`lsblk` shows all layers as a tree. Volumes have two names for the same thing: `/dev/vg_data/lv_yard` and `/dev/mapper/vg_data-lv_yard`.

## Make it larger
1. `sudo pvcreate /dev/vdd` prepares the new disk
2. `sudo vgextend vg_data /dev/vdd` puts it into the pool
3. `sudo lvextend -r -L +10G /dev/vg_data/lv_yard` enlarges the volume, and with `-r` the file system too

| Size | Means |
|---|---|
| `-L +10G` | 10 GB more |
| `-L 10G` | 10 GB in total |
| `-l +100%FREE` | Everything that is left |

Leave something free in the pool. You will need it one day, and then you will be glad. Making a file system **smaller** is risky, and possible only while it is not mounted. XFS cannot shrink at all.

## Unplug it properly
`umount` refuses while somebody uses the file system: "target is busy".

| Command | Shows |
|---|---|
| `sudo lsof /srv/yard` | Open files on it, with the programs |
| `sudo fuser -m /srv/yard` | Only the process numbers |

Your own shell counts as well: leave the folder first. `mount -o remount,ro /srv/yard` makes a file system read-only without unmounting it.

## Inodes
For every file, the file system keeps a small card with owner, rights, times and the place of the data: the **inode**. Their number is fixed when the file system is made. Millions of tiny files can use up all inodes, although there is a lot of space left. The error message is the same: "No space left on device".

| Command | Shows |
|---|---|
| `df -i` | Used and free inodes |
| `sudo du --inodes -s /srv/* \| sort -n` | Which folder has the most files, on a real server |
| `ls folder \| wc -l` | How many are in this one? |

## Swap
**Swap** is disk space that helps out when the memory is full. It is much slower than real memory, so it only buys time. Without any swap, the kernel has to stop a program at once.

```
sudo fallocate -l 1G /swap2.img
sudo chmod 600 /swap2.img
sudo mkswap /swap2.img
sudo swapon /swap2.img
```
The mode 600 matters: swap can contain passwords from memory. For every boot, add `/swap2.img none swap sw 0 0` to `/etc/fstab`.

## Which file system?
| Name | Good to know |
|---|---|
| ext4 | The usual one. Reliable, can grow and shrink |
| XFS | Default on Red Hat. Good with large files, cannot shrink |
| Btrfs, ZFS | Snapshots, checksums, compression |
| vfat | For the small EFI partition and USB sticks |

## Several disks together: RAID
| Level | Disks | Survives | Costs |
|---|---|---|---|
| RAID 0 | 2 or more | nothing | nothing, but one broken disk loses everything |
| RAID 1 | 2 | 1 disk | half the space |
| RAID 5 | 3 or more | 1 disk | one disk |
| RAID 6 | 4 or more | 2 disks | two disks |
| RAID 10 | 4 or more | 1 disk per pair | half the space |

On Linux, `mdadm` manages RAID, and `cat /proc/mdstat` shows its health. **RAID is not a backup.**

## Encryption
A stolen disk can be read by anybody, unless it is encrypted. **LUKS** adds a layer for that: `cryptsetup luksFormat`, then `cryptsetup open`. After that, you use it like every other disk. Laptops and servers in foreign rooms should have it.

## Walkthrough
1. `df -h`: /srv/yard is at 97%
2. `sudo vgs`: vg_data. No free space left in it
3. `lsblk`: vdd has nothing below it
4. `sudo pvcreate /dev/vdd`
5. `sudo vgextend vg_data /dev/vdd`
6. `sudo lvextend -r -L +10G /dev/vg_data/lv_yard`
7. `sudo lvcreate -L 5G -n lv_cams vg_data`
8. `sudo mkfs.ext4 /dev/vg_data/lv_cams`, `sudo mkdir /srv/cams`, `sudo mount /dev/vg_data/lv_cams /srv/cams`
9. Add `/dev/vg_data/lv_cams /srv/cams ext4 defaults 0 2` to `/etc/fstab`, then `sudo mount -a`
10. `df -i /srv`: 100%
11. `ls /srv`, `cat /srv/sessions/README`
12. `sudo fallocate -l 1G /swap2.img`, `sudo chmod 600 /swap2.img`, `sudo mkswap /swap2.img`, `sudo swapon /swap2.img`
13. `sudo umount /srv/yard` is refused. `sudo lsof /srv/yard`: yard-scan

## Further reading
- [LVM manual page](https://man7.org/linux/man-pages/man8/lvm.8.html)
