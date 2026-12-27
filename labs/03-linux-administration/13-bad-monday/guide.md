# Find the cause
## web > A plan for bad days
Start with what people notice: the website is down. So look at the web server first. Its status usually shows the last thing that it said before it stopped.
? You know the command from the first lab: `systemctl status`, with the name of the web server.
? `systemctl status nginx`. Read the last lines, or use `journalctl -u nginx -n 20`.
? It says **No space left on device**. So the web server is not the cause. The disk is.
~ ans exit-code: That is only the result. Read what nginx said just before.
## full > A full disk
"Device" means a disk. A server has several file systems, and only one of them is full. `df -h` shows all of them, with their size and where they are mounted.
? Which command shows how full the disks are? You used it in Linux 101.
? `df -h`. Look for 100% in the column Use%.
? The last column of that line says **/**. That is the main file system.
~ ans /srv: That one has a lot of room. Look for 100%.
~ ans /boot/efi: That one is small, but not full. Look for 100%.
## big > A full disk
Now go from the whole disk down to one file. Logs are the usual suspects. `du` measures folders, and `find -size` looks for large files. You need `sudo` to see everything.
? Search for files that are larger than one gigabyte: `find` has the option `-size`.
? `sudo find /var -size +1G`, or `sudo du -h /var/log | sort -h | tail`.
? It is **/var/log/gantry/debug.log**, with 8.4 GB.
~ ans /var/log: That is the folder. Which file in it?
~ ans /var/log/syslog: That one is normal. Search for files over 1 GB: `sudo find /var -size +1G`.
## hold > A full disk
Before you touch the file, find out if somebody is using it. A program that writes into it will not notice that you deleted it, and the space would stay taken. `lsof` lists open files.
? The command is `lsof`, short for "list open files". It needs `sudo` to see other people's programs.
? `sudo lsof /var/log/gantry/debug.log`. The first column is the program.
? It is **gantryd**, the control of the cranes. You should not simply kill that.
~ ans root: That is the user. The program is in the first column.
# Repair it
## free > A full disk
You want the space back, but the program needs its file. So you do not delete it. You **empty** it. `truncate -s 0` sets the size to zero, and the program simply goes on writing.
? There is a command that cuts a file to a certain size. You want size 0.
? `truncate -s 0`, with `sudo`, and the full path.
? `sudo truncate -s 0 /var/log/gantry/debug.log`. Then look at `df -h` again.
! sudo truncate -s 0 /var/log/gantry/debug.log
~ if gone(/var/log/gantry/debug.log) && !usage(/, 1): The file is gone, but the disk is still full: `sudo lsof +L1` shows why. Restart the program, so that it lets go: `sudo systemctl restart gantry`.
~ if gone(/var/log/gantry/debug.log) && usage(/, 1): The space is free now. Give the program a new, empty file: `sudo touch /var/log/gantry/debug.log`.
~ cmd /^truncate/: The log belongs to root, so you need `sudo`.
~ cmd /^sudo (>|echo|cat).*> *\/var/: The arrow is done by your own shell, without root rights. Use `sudo truncate -s 0`.
## cause > A plan for bad days
In a few hours the disk would be full again. Something changed three days ago: read `/var/log/gantry/gantry.log`, and then the settings in `/etc/gantry`. At level `debug`, a program writes down everything it does.
? Look at `/etc/gantry/gantry.env`. One line sets the log level.
? Change `debug` to `info`, with `sudo nano`. The service reads the file only when it starts.
? `sudo nano /etc/gantry/gantry.env`, change the line to `LOG_LEVEL=info`, save. Then `sudo systemctl restart gantry`.
! sudo sed -i 's/=debug/=info/' /etc/gantry/gantry.env
! sudo systemctl restart gantry
~ if has(/etc/gantry/gantry.env, /^LOG_LEVEL=info/m) && unit-restarted != gantry.service: The file is right. Now the service has to read it: `sudo systemctl restart gantry`.
~ if unit-restarted == gantry.service && has(/etc/gantry/gantry.env, /^LOG_LEVEL=debug/m): It started again with the old level. Change the file first.
## up > A plan for bad days
There is room again, so the web server can start. Afterwards, check it from the outside, as a customer would. "The service is running" and "the website works" are not the same.
? Start the service, then fetch the page.
? `sudo systemctl start nginx`, then `curl` with the address of the intranet.
? `sudo systemctl start nginx`, then `curl http://intranet.harbourline.lab`.
! sudo systemctl start nginx
! curl http://intranet.harbourline.lab
~ cmd /systemctl (re)?start nginx/: It did not start. Is there really free space? Check `df -h /`.
# So that it stays repaired
## rot > A full disk
Nobody had a rule for this log, so it could grow without a limit. You know **logrotate** from the lab about logs. The star in the path covers every log in the folder.
? Make a new file in `/etc/logrotate.d`. Look at the one for nginx as an example.
? You need the path with a star, curly brackets, and the lines `daily`, `rotate 5` and `compress`.
? In `sudo nano /etc/logrotate.d/gantry`: `/var/log/gantry/*.log {`, `daily`, `size 100M`, `rotate 5`, `compress`, `copytruncate`, `}`. Test it with `sudo logrotate -d /etc/logrotate.d/gantry`.
! printf '/var/log/gantry/*.log {\n    daily\n    size 100M\n    rotate 5\n    compress\n    copytruncate\n}\n' | sudo tee /etc/logrotate.d/gantry
~ if exists(/etc/logrotate.d/gantry) && !has(/etc/logrotate.d/gantry, /rotate 5/): "Keep 5" is the line `rotate 5`.
~ if exists(/etc/logrotate.d/gantry) && !has(/etc/logrotate.d/gantry, /compress/): Nearly. The line `compress` is missing.
~ if exists(/etc/logrotate.d/gantry) && !has(/etc/logrotate.d/gantry, /\/var\/log\/gantry\/\S*log/): The first line should be the path: `/var/log/gantry/*.log {`.
# The new disk
## part > Add a disk
A new disk is empty: no partitions, no file system. `lsblk` shows all disks as a tree, so the empty one stands alone. `fdisk` changes nothing until you type `w`, so look at it calmly.
? `lsblk` shows three disks. Which one has nothing below it?
? It is `vdc`, with 50 GB. Open it with `sudo fdisk /dev/vdc`. `m` shows the help.
? `sudo fdisk /dev/vdc`, then `g` for a new table, `n` for a new partition, Enter three times, and `w` to write it.
~ cmd /^sudo fdisk \/dev\/vd[ab]/: Careful! That disk is in use. The new one is `/dev/vdc`. Leave with `q`.
~ cmd /^fdisk/: Only root may change disks. Use `sudo`.
~ cmd /^lsblk/: Which disk has no partitions below it? Open that one with `sudo fdisk`.
## fs > Add a disk
A partition is only an empty space. A **file system** makes it possible to store files there. Then you choose a folder, and mount it: from now on, that folder leads to the new disk.
? Three steps: make the file system, make a folder, mount it.
? `sudo mkfs.ext4 -L archive /dev/vdc1`. The folder is `/srv/archive`. Then `mount`, the partition, the folder.
? `sudo mkfs.ext4 -L archive /dev/vdc1`, `sudo mkdir /srv/archive`, `sudo mount /dev/vdc1 /srv/archive`. Check with `df -h`.
! sudo mkfs.ext4 -L archive /dev/vdc1
! sudo mkdir /srv/archive
! sudo mount /dev/vdc1 /srv/archive
~ if mkfs == vdc1 && !exists(/srv/archive): The file system is ready. Now make the folder: `sudo mkdir /srv/archive`.
~ if mkfs == vdc1 && exists(/srv/archive): Both are ready. Connect them: `sudo mount /dev/vdc1 /srv/archive`.
~ cmd /mount .*vdc /: You need the partition, not the whole disk: `/dev/vdc1`.
~ cmd /mount .*vdc1/: It has no file system yet, or the folder is missing. First `sudo mkfs.ext4 /dev/vdc1`.
## tab > Add a disk
A mount is gone after a restart, unless it is written in `/etc/fstab`. Use the **UUID**, because names like vdc can change. And test the line: a mistake here can keep a server from starting.
? Get the UUID with `sudo blkid /dev/vdc1`. Then add one line at the end of `/etc/fstab`.
? The line has six parts: `UUID=...`, `/srv/archive`, `ext4`, `defaults,nofail`, `0`, `2`. There are no quotes around the UUID.
? `sudo nano /etc/fstab`, add `UUID=(yours) /srv/archive ext4 defaults,nofail 0 2`, save. Then `sudo mount -a`. No output means that it is fine.
! echo "UUID=$(sudo blkid /dev/vdc1 | sed 's/.* UUID="\([^"]*\)".*/\1/') /srv/archive ext4 defaults,nofail 0 2" | sudo tee -a /etc/fstab
! sudo mount -a
~ if has(/etc/fstab, /\/dev\/vdc1/): That works, but the name can change when another disk is added. Use `UUID=` from `sudo blkid`.
~ if has(/etc/fstab, /^UUID=\S+\s+\/srv\/archive\s+ext4/m) && mount-a != 0: The line is there. Now test it: `sudo mount -a`.
~ if !has(/etc/fstab, /vda1/): The other lines of `/etc/fstab` are gone! You probably used one arrow instead of `tee -a`. Reset the lab, or write them again.
# Backups that work
## copy > Backups
There has been no backup since August, so this is the most important step of the day. `rsync -a` keeps owners, times and permissions. The slash at the end of the source means "everything inside".
? The command is `rsync`. It needs an option for "archive", a source and a target.
? Try it first with `-n`: `sudo rsync -avn /srv/share/ /srv/archive/share/`. Then without the n.
? `sudo rsync -av /srv/share/ /srv/archive/share/`
! sudo rsync -av /srv/share/ /srv/archive/share/
~ if rsync ~ /^dry/ && !exists(/srv/archive/share): That was the dry run. It looks good, so now do it without `-n`.
~ if exists(/srv/archive/share/share): You copied the folder into the folder. Remove the extra one, and write the source with a slash at the end: `/srv/share/`.
~ if exists(/srv/archive/shipments.csv): The files are there, but not in `/srv/archive/share`. Write the target with `/share/` at the end.
~ if exists(/srv/archive/share/shipments.csv) && !owner(/srv/archive/share/shipments.csv, priya): The files belong to somebody else now. `-a` keeps the owner, but only with `sudo`.
~ cmd /^rsync/: Without `sudo`, you cannot write there, and you cannot keep the owners.
## night > Backups
A backup that depends on somebody's memory will be forgotten. So let cron do it, at 02:30, when nobody works. It has to run as root, because only root may read everything and keep the owners.
? Root has a crontab as well. You open it with `sudo`.
? The time is `30 2 * * *`. After it comes the same `rsync` command as before, without `sudo`.
? `sudo crontab -e`, add `30 2 * * * rsync -a /srv/share/ /srv/archive/share/`, save and leave.
! echo '30 2 * * * rsync -a /srv/share/ /srv/archive/share/' | sudo crontab -
~ if crontab(learner, /rsync/): That is your own crontab. It would not be allowed to copy everything. Use `sudo crontab -e`.
~ if crontab(root, /^2 30/m): Minute and hour are the wrong way round. The minute comes first: `30 2`.
~ if crontab(root, /rsync/): The command is there. Check the time (`30 2 * * *`) and both paths.
## test > Backups
Many companies found out on their worst day that their backups were empty. So restore something, right now. One file is enough to know that it works.
? Copy one file back out of the archive, to your own folder.
? The source is `/srv/archive/share/shipments.csv`, the target is your home, `~`.
? `sudo cp /srv/archive/share/shipments.csv ~`, then `head ~/shipments.csv`.
! sudo cp /srv/archive/share/shipments.csv ~
~ cmd /^(sudo )?cp \/srv\/share/: That is the original. Take the copy from `/srv/archive`.
# Finish the day
## patch > Updates
Three updates are waiting, and one of them is openssl, which protects every encrypted connection. Fetch the list first, then install. Afterwards, think about a restart.
? Two commands with `apt`: one for the list, one for the installation.
? `sudo apt update`, then `sudo apt upgrade`.
? `sudo apt update`, then `sudo apt upgrade`, and answer `y`. `apt list --upgradable` is empty afterwards.
! sudo apt update
! sudo apt upgrade -y
~ cmd /^sudo apt(-get)? update/: That fetched the list. Now install: `sudo apt upgrade`.
~ cmd /^apt/: Installing needs `sudo`.
## rep > Write it down
Open **Incident Report** in the dock. Your notes are in the terminal: scroll up, or press the up arrow. A good report says what people noticed, what the cause was, and what prevents it next time.
? Every field that does not fit tells you where to look.
? The day of the change is in `/var/log/gantry/gantry.log`. The rest you have seen yourself.
? The website was down. The disk / was full. /var/log/gantry/debug.log. Someone set the log level to debug. 2026-11-15. Log rotation, and an alarm at 80%.
