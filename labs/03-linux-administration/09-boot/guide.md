# Bring it back
## log > Emergency mode
systemd stopped, because something from `/etc/fstab` could not be mounted. Only this shell is running, and you are already **root**, so you do not need `sudo`. The log of this start names the problem.
? The message on the screen tells you the command: `journalctl -xb`.
? `journalctl -b -p err` shows only errors, of this start. Look for "Dependency failed".
? It was **/srv/archive**.
~ ans /srv: That one works. Read the line with "Dependency failed" again.
## dev > Emergency mode
"Timed out waiting for device" can mean two things: the disk is missing, or the line in fstab has a mistake. So look at what is really there. `lsblk -f` shows labels and UUIDs of every file system.
? `lsblk -f` shows a column LABEL. `blkid` works too.
? Look for the word archive. Which name stands at the beginning of the line?
? It is **/dev/vdc1**. The disk is there, so the mistake must be in fstab.
~ ans vdc: That is the whole disk. Which partition on it?
## fix > Emergency mode
The **UUID** is the real name of a file system. Compare it character by character: Martin typed it by hand. After the change, `mount -a` tries everything in the file. No output means that all is well.
? `blkid /dev/vdc1` and `tail -1 /etc/fstab`. Look at the end of the two numbers.
? The right one ends in **b1**, the wrong one in b7. Correct it with `nano /etc/fstab`.
? Change the last character from 7 to 1, save, then type `mount -a`. `df -h` now shows /srv/archive.
! sed -i 's/80d2e4b7/80d2e4b1/' /etc/fstab
! mount -a
~ if has(/etc/fstab, /^UUID=7be41c90-5d2f-4e0a-9c37-1a6f80d2e4b1\s+\/srv\/archive/m) && !mounted(/srv/archive): The line looks right now. Test it: `mount -a`.
~ if !has(/etc/fstab, /^UUID=\S+\s+\/srv\/archive/m) && !mounted(/srv/archive): Without the line, the server would start, but the archive would be missing. Write it again, with the right UUID.
## go > Emergency mode
The reason is gone, so systemd can go on where it stopped. You do not even need a restart.
? The message at the beginning named the command.
? It begins with `systemctl`.
? Type `systemctl default`. Then check with `systemctl --failed`.
! systemctl default
~ if boot-again == failed: Something in fstab still does not work. `mount -a` shows what.
## nofail > Emergency mode
An archive disk is useful, but the website runs without it. The option **nofail** says: try to mount it, and if that does not work, start anyway.
? It belongs into the fourth field of the line, the options.
? Change `defaults` to `defaults,nofail`. No space after the comma.
? In `nano /etc/fstab`, the line ends in `ext4 defaults,nofail 0 2`.
! sed -i '/archive/s/defaults/defaults,nofail/' /etc/fstab
~ if has(/etc/fstab, /archive.*defaults, nofail/): There is a space after the comma. Then nofail counts as another field. Remove the space.
# Control the start
## tgt > Targets
A **target** is a group of units that belong together. `graphical.target` brings a desktop. A server without a screen does not need it, and every program that does not run cannot be attacked.
? `systemctl get-default` shows the target of the next start.
? There is also `set-default`. The normal target of a server is `multi-user.target`.
? `systemctl set-default multi-user.target`
! systemctl set-default multi-user.target
~ if get-default: That is the target for the next start. Change it with `systemctl set-default multi-user.target`.
## blame > Targets
If a server takes minutes to start, somebody has to wait for it. `systemd-analyze` measures the start, and one of its words tells you who is to blame.
? The word is `blame`.
? `systemd-analyze blame`. The slowest one is at the top.
? It is **harbour-sync**, with nearly 5 seconds.
~ ans nginx: That one needs about one second. Look at the first line.
## kern > From power on to login
Several kernels can be installed, but only one is running. After an update, it is the old one until you restart. So always check which one it really is.
? The command is `uname`, with an option for the release.
? `uname -r`
? It is **6.8.0-49-generic**.
## old > The boot menu
Ubuntu keeps the previous kernel, as a safety net. All of them are in `/boot`. The name of the file begins with `vmlinuz`.
? `ls /boot`
? Two files begin with vmlinuz. Which one is not running?
? It is **6.8.0-48-generic**.
~ ans 6.8.0-49-generic: That one is running now. Which other one is there?
## grub > The boot menu
A safety net helps only if you can reach it. The menu is hidden, and waits for 0 seconds. You change that in `/etc/default/grub`, and then `update-grub` writes the real configuration.
? Two lines need a change: one is the time, the other one is the style.
? `GRUB_TIMEOUT_STYLE=menu` and `GRUB_TIMEOUT=5`. The file explains in its first line what to do afterwards.
? Change both lines with `nano /etc/default/grub`, save, then `update-grub`.
! sed -i -e 's/^GRUB_TIMEOUT=0/GRUB_TIMEOUT=5/' -e 's/STYLE=hidden/STYLE=menu/' /etc/default/grub
! update-grub
~ if has(/etc/default/grub, /^GRUB_TIMEOUT=5/m) && has(/etc/default/grub, /STYLE=hidden/): The time is right, but the menu is still hidden. Set the style to `menu`.
~ if has(/etc/default/grub, /^GRUB_TIMEOUT=5/m) && has(/etc/default/grub, /STYLE=menu/) && !update-grub: The file is right. Now run `update-grub`.
~ cmd /nano .*grub\.cfg/: That file is made by a program. Your change would be lost. Edit `/etc/default/grub`.
# Control the kernel
## ctl > Kernel settings: sysctl
With a redirect, another computer can say: "send your packets to me, I know a better way". A server should not believe that. `sysctl -w` changes the kernel at once, but only a file in `/etc/sysctl.d` survives a restart.
? Write a file in `/etc/sysctl.d`, for example `60-harbour.conf`. It needs one line.
? The line is `net.ipv4.conf.all.accept_redirects = 0`. Then let the kernel read all files: `sysctl --system`.
? `echo "net.ipv4.conf.all.accept_redirects = 0" > /etc/sysctl.d/60-harbour.conf`, then `sysctl --system`.
! echo "net.ipv4.conf.all.accept_redirects = 0" > /etc/sysctl.d/60-harbour.conf
! sysctl --system
~ if ctl(net.ipv4.conf.all.accept_redirects, 0) && !has(/etc/sysctl.d/60-harbour.conf, /accept_redirects/): It works now, but only until the next restart. Write it into `/etc/sysctl.d/60-harbour.conf`.
~ if has(/etc/sysctl.d/60-harbour.conf, /accept_redirects\s*=\s*0/) && !ctl(net.ipv4.conf.all.accept_redirects, 0): The file is ready. Load it: `sysctl --system`.
## usb > Kernel modules
A USB stick needs the driver `usb_storage`. Without it, the kernel sees the stick, but cannot read it. First you take the module out. Then a small file makes sure that it never comes back.
? `modprobe` loads modules. With one option, it removes them.
? `modprobe -r usb_storage`. The file belongs into `/etc/modprobe.d`, and it should be called `no-usb.conf`.
? After removing it: `echo "install usb_storage /bin/false" > /etc/modprobe.d/no-usb.conf`.
! modprobe -r usb_storage
! echo "install usb_storage /bin/false" > /etc/modprobe.d/no-usb.conf
~ if nomod(usb_storage) && !exists(/etc/modprobe.d/no-usb.conf): It is unloaded, but the next stick would load it again. Write the file `/etc/modprobe.d/no-usb.conf`.
~ if has(/etc/modprobe.d/no-usb.conf, /blacklist/) && !has(/etc/modprobe.d/no-usb.conf, /install/): `blacklist` only stops automatic loading. Use `install usb_storage /bin/false`.
~ if has(/etc/modprobe.d/no-usb.conf, /install\s+usb_storage/) && !nomod(usb_storage): The rule is there, but the module is still loaded. `modprobe -r usb_storage`.
## proof > Kernel modules
A rule that nobody has tested is only a hope. This time, an error message is the result that you want.
? Try to load the module by hand.
? `modprobe` and its name.
? `modprobe usb_storage`. The error means that your rule works.
! modprobe usb_storage
