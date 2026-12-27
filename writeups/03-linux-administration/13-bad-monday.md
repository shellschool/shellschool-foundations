# Case file: a very bad Monday

The website is down, the disk is full, and nobody has seen a backup since August. Repair it, and make sure that it never happens again.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/13-bad-monday) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Find the cause

### 1. Look at the web server. Which error stopped it?

Start with what people notice: the website is down. So look at the web server first. Its status usually shows the last thing that it said before it stopped.

- You know the command from the first lab: `systemctl status`, with the name of the web server.
- `systemctl status nginx`. Read the last lines, or use `journalctl -u nginx -n 20`.

**Answer:** `no space left on device`

### 2. Which file system is full? Give its mount point

"Device" means a disk. A server has several file systems, and only one of them is full. `df -h` shows all of them, with their size and where they are mounted.

- Which command shows how full the disks are? You used it in Linux 101.
- `df -h`. Look for 100% in the column Use%.

**Answer:** `/`

### 3. Find the file that fills it

Now go from the whole disk down to one file. Logs are the usual suspects. `du` measures folders, and `find -size` looks for large files. You need `sudo` to see everything.

- Search for files that are larger than one gigabyte: `find` has the option `-size`.
- `sudo find /var -size +1G`, or `sudo du -h /var/log | sort -h | tail`.

**Answer:** `/var/log/gantry/debug.log`

### 4. Which program still writes into it?

Before you touch the file, find out if somebody is using it. A program that writes into it will not notice that you deleted it, and the space would stay taken. `lsof` lists open files.

- The command is `lsof`, short for "list open files". It needs `sudo` to see other people's programs.
- `sudo lsof /var/log/gantry/debug.log`. The first column is the program.

**Answer:** `gantryd`

## Repair it

### 5. Make the space free, without deleting the open file

You want the space back, but the program needs its file. So you do not delete it. You **empty** it. `truncate -s 0` sets the size to zero, and the program simply goes on writing.

```
sudo truncate -s 0 /var/log/gantry/debug.log
```

### 6. Stop the cause: set the log level back to `info`, and restart that service

In a few hours the disk would be full again. Something changed three days ago: read `/var/log/gantry/gantry.log`, and then the settings in `/etc/gantry`. At level `debug`, a program writes down everything it does.

```
sudo sed -i 's/=debug/=info/' /etc/gantry/gantry.env
sudo systemctl restart gantry
```

### 7. Bring the website back

There is room again, so the web server can start. Afterwards, check it from the outside, as a customer would. "The service is running" and "the website works" are not the same.

```
sudo systemctl start nginx
curl http://intranet.harbourline.lab
```

## So that it stays repaired

### 8. Let logrotate look after `/var/log/gantry/*.log`: daily, or when it reaches 100M. Keep 5, compressed

Nobody had a rule for this log, so it could grow without a limit. You know **logrotate** from the lab about logs. The star in the path covers every log in the folder.

```
printf '/var/log/gantry/*.log {\n    daily\n    size 100M\n    rotate 5\n    compress\n    copytruncate\n}\n' | sudo tee /etc/logrotate.d/gantry
```

## The new disk

### 9. Find the new, empty disk, and make one partition on it

A new disk is empty: no partitions, no file system. `lsblk` shows all disks as a tree, so the empty one stands alone. `fdisk` changes nothing until you type `w`, so look at it calmly.

- `sudo fdisk /dev/vdc`, then `g` for a new table, `n` for a new partition, Enter three times, and `w` to write it.

### 10. Put an ext4 file system on it, and mount it at `/srv/archive`

A partition is only an empty space. A **file system** makes it possible to store files there. Then you choose a folder, and mount it: from now on, that folder leads to the new disk.

```
sudo mkfs.ext4 -L archive /dev/vdc1
sudo mkdir /srv/archive
sudo mount /dev/vdc1 /srv/archive
```

### 11. Mount it at every boot. Use the UUID, and test the line before you trust it

A mount is gone after a restart, unless it is written in `/etc/fstab`. Use the **UUID**, because names like vdc can change. And test the line: a mistake here can keep a server from starting.

```
echo "UUID=$(sudo blkid /dev/vdc1 | sed 's/.* UUID="\([^"]*\)".*/\1/') /srv/archive ext4 defaults,nofail 0 2" | sudo tee -a /etc/fstab
sudo mount -a
```

## Backups that work

### 12. Copy `/srv/share` to `/srv/archive/share`. Keep owners, times and permissions

There has been no backup since August, so this is the most important step of the day. `rsync -a` keeps owners, times and permissions. The slash at the end of the source means "everything inside".

```
sudo rsync -av /srv/share/ /srv/archive/share/
```

### 13. Do that every night at 02:30, as root

A backup that depends on somebody's memory will be forgotten. So let cron do it, at 02:30, when nobody works. It has to run as root, because only root may read everything and keep the owners.

```
echo '30 2 * * * rsync -a /srv/share/ /srv/archive/share/' | sudo crontab -
```

### 14. A backup counts only if you can restore it. Restore `shipments.csv` from the archive into your home folder

Many companies found out on their worst day that their backups were empty. So restore something, right now. One file is enough to know that it works.

```
sudo cp /srv/archive/share/shipments.csv ~
```

## Finish the day

### 15. Install the waiting updates

Three updates are waiting, and one of them is openssl, which protects every encrypted connection. Fetch the list first, then install. Afterwards, think about a restart.

```
sudo apt update
sudo apt upgrade -y
```

### 16. Submit the incident report

Open **Incident Report** in the dock. Your notes are in the terminal: scroll up, or press the up arrow. A good report says what people noticed, what the cause was, and what prevents it next time.

- The website was down.
- The disk / was full. /var/log/gantry/debug.log.
- Someone set the log level to debug. 2026-11-15.
- Log rotation, and an alarm at 80%.
