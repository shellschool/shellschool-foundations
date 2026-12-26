# Case file: a very bad Monday

## What you'll learn
- How to work through an outage without panic
- How to find and free disk space
- How to add a disk to a running server
- How to make a backup that you can trust

## A plan for bad days
1. **What exactly is broken?** Look yourself. `systemctl --failed`, `journalctl -p err -n 30`.
2. **What changed?** Most outages follow a change: an update, a setting, a new disk.
3. **Repair first, improve later.** Customers wait. But write down what you do.
4. **Check that it works.** From the outside, as a customer would.
5. **Make sure that it stays repaired.** Then write a short report.

Look at the simple things first: is the disk full, is there memory left, does the service run, does the network answer?

## A full disk
| Command | Answers |
|---|---|
| `df -h` | Which file system is full? |
| `sudo du -xh / --max-depth=2 \| sort -h \| tail` | Which folder is it? |
| `sudo find / -xdev -size +500M` | Which files are huge? |
| `sudo lsof FILE` | Who uses it? |
| `sudo lsof +L1` | Which deleted files are still open? |
| `df -i` | Is it out of inodes, so out of room for new names? |

A full disk causes strange errors. Services cannot write their files, logs stop, and databases refuse to work.

**Do not delete a log that is in use.** The program keeps the file open, and the space stays taken. Empty it instead: `sudo truncate -s 0 file`.

Quick places to find space: old logs, `sudo apt clean`, `sudo journalctl --vacuum-size=100M`, forgotten archives in `/tmp` and in home folders.

## Add a disk
| Step | Command |
|---|---|
| 1. Find it | `lsblk` shows a disk without partitions |
| 2. Partition | `sudo fdisk /dev/vdc`, then `g`, `n`, Enter three times, `w` |
| 3. File system | `sudo mkfs.ext4 -L archive /dev/vdc1` |
| 4. A place for it | `sudo mkdir /srv/archive` |
| 5. Mount | `sudo mount /dev/vdc1 /srv/archive` |
| 6. For every boot | a line in `/etc/fstab` |

**Look twice at the name of the disk.** `mkfs` on the wrong one deletes everything on it.

A line in `/etc/fstab` has six fields:

```
UUID=1b2c3d4e-...  /srv/archive  ext4  defaults,nofail  0  2
```

| Field | Here | Means |
|---|---|---|
| 1 | UUID | Which file system. `sudo blkid` shows it |
| 2 | `/srv/archive` | Where |
| 3 | `ext4` | Type |
| 4 | `defaults,nofail` | Options. `nofail` lets the server start even if the disk is missing |
| 5 | `0` | Old, always 0 |
| 6 | `2` | Order of the check at start. 1 for `/`, 2 for others |

Test it with `sudo findmnt --verify` and `sudo mount -a`, before the next restart does.

**LVM** is a layer between disks and file systems, and many servers use it. With it, you can make a file system larger while it is in use: `pvcreate`, `vgextend`, `lvextend -r`.

## Backups
`rsync` copies only what has changed, so the second run is fast.

| Option | Does |
|---|---|
| `-a` | Keep folders, owners, times and permissions |
| `-v` | Say what is copied |
| `-n` | Only show what would happen |
| `--delete` | Remove files that no longer exist at the source |

**The slash at the end matters.** `/srv/share/` means "what is inside". `/srv/share` means "the folder itself".

A good backup follows the rule **3-2-1**: three copies, on two kinds of storage, one of them in another place. And one of them should be offline or write-protected, because ransomware looks for backups first.

**An untested backup is only a hope.** Restore something regularly.

## Updates
| Command | Does |
|---|---|
| `sudo apt update` | Fetch the list |
| `apt list --upgradable` | What is waiting? |
| `sudo apt upgrade` | Install it |
| `/var/run/reboot-required` | If this file exists, restart when you can |

Many break-ins use holes that had a repair available for months. The package `unattended-upgrades` installs security updates by itself.

## Write it down
A good report is short: what people noticed, the cause, what you did, and how to prevent it. It is not about who is to blame. If one wrong word in a file can stop a website, the system is the problem, not the person.

## Walkthrough
1. `systemctl status nginx`: No space left on device
2. `df -h`: `/` is at 100%
3. `sudo du -xh /var/log | sort -h | tail` or `sudo find /var -size +1G`: `/var/log/gantry/debug.log`
4. `sudo lsof /var/log/gantry/debug.log`: gantryd
5. `sudo truncate -s 0 /var/log/gantry/debug.log`
6. `sudo sed -i 's/=debug/=info/' /etc/gantry/gantry.env`, `sudo systemctl restart gantry`
7. `sudo systemctl start nginx`, `curl http://intranet.harbourline.lab`
8. `sudo nano /etc/logrotate.d/gantry` with `daily`, `rotate 5`, `compress`
9. `lsblk`, `sudo fdisk /dev/vdc`: `g`, `n`, Enter, Enter, Enter, `w`
10. `sudo mkfs.ext4 -L archive /dev/vdc1`, `sudo mkdir /srv/archive`, `sudo mount /dev/vdc1 /srv/archive`
11. `sudo blkid /dev/vdc1`, then add the line to `/etc/fstab`, `sudo mount -a`
12. `sudo rsync -av /srv/share/ /srv/archive/share/`
13. `sudo crontab -e`, add `30 2 * * * rsync -a /srv/share/ /srv/archive/share/`
14. `sudo cp /srv/archive/share/shipments.csv ~`
15. `sudo apt update`, `sudo apt upgrade`
16. Report: down, `/` full, `/var/log/gantry/debug.log`, debug, 2026-11-15, rotation and alarm

## Further reading
- [NIST SP 800-34, Contingency Planning Guide](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final)
