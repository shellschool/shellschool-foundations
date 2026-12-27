# Boot, kernel and recovery

A server does not come up after a restart. Bring it back from emergency mode, then learn to control what the kernel does.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/09-boot) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Bring it back

### 1. Read the log of this start. Which mount point could not be mounted?

systemd stopped, because something from `/etc/fstab` could not be mounted. Only this shell is running, and you are already **root**, so you do not need `sudo`. The log of this start names the problem.

- The message on the screen tells you the command: `journalctl -xb`.
- `journalctl -b -p err` shows only errors, of this start. Look for "Dependency failed".

**Answer:** `/srv/archive`

### 2. The log says that it waited for a disk. But the disk is there. Which partition has the label `archive`?

"Timed out waiting for device" can mean two things: the disk is missing, or the line in fstab has a mistake. So look at what is really there. `lsblk -f` shows labels and UUIDs of every file system.

- `lsblk -f` shows a column LABEL. `blkid` works too.
- Look for the word archive. Which name stands at the beginning of the line?

**Answer:** `/dev/vdc1`

### 3. Compare its UUID with the one in `/etc/fstab`. Correct the line, and test it

The **UUID** is the real name of a file system. Compare it character by character: Martin typed it by hand. After the change, `mount -a` tries everything in the file. No output means that all is well.

```
sed -i 's/80d2e4b7/80d2e4b1/' /etc/fstab
mount -a
```

### 4. Let the server continue its normal start

The reason is gone, so systemd can go on where it stopped. You do not even need a restart.

```
systemctl default
```

### 5. A missing archive should never stop the whole server again. Add the option for that

An archive disk is useful, but the website runs without it. The option **nofail** says: try to mount it, and if that does not work, start anyway.

```
sed -i '/archive/s/defaults/defaults,nofail/' /etc/fstab
```

## Control the start

### 6. This server starts a graphical desktop that nobody uses. Let it start in text mode

A **target** is a group of units that belong together. `graphical.target` brings a desktop. A server without a screen does not need it, and every program that does not run cannot be attacked.

```
systemctl set-default multi-user.target
```

### 7. Which service takes the longest at the start?

If a server takes minutes to start, somebody has to wait for it. `systemd-analyze` measures the start, and one of its words tells you who is to blame.

- The word is `blame`.
- `systemd-analyze blame`. The slowest one is at the top.

**Answer:** `harbour-sync`

### 8. Which kernel is running?

Several kernels can be installed, but only one is running. After an update, it is the old one until you restart. So always check which one it really is.

- The command is `uname`, with an option for the release.
- `uname -r`

**Answer:** `6.8.0-49-generic`

### 9. If the new kernel makes trouble, which older one could you start instead?

Ubuntu keeps the previous kernel, as a safety net. All of them are in `/boot`. The name of the file begins with `vmlinuz`.

- `ls /boot`
- Two files begin with vmlinuz. Which one is not running?

**Answer:** `6.8.0-48-generic`

### 10. The boot menu is hidden, so nobody could choose it. Show it for 5 seconds

A safety net helps only if you can reach it. The menu is hidden, and waits for 0 seconds. You change that in `/etc/default/grub`, and then `update-grub` writes the real configuration.

```
sed -i -e 's/^GRUB_TIMEOUT=0/GRUB_TIMEOUT=5/' -e 's/STYLE=hidden/STYLE=menu/' /etc/default/grub
update-grub
```

## Control the kernel

### 11. Tell the kernel to ignore redirects from the network, now and after every restart

With a redirect, another computer can say: "send your packets to me, I know a better way". A server should not believe that. `sysctl -w` changes the kernel at once, but only a file in `/etc/sysctl.d` survives a restart.

```
echo "net.ipv4.conf.all.accept_redirects = 0" > /etc/sysctl.d/60-harbour.conf
sysctl --system
```

### 12. Nobody should copy data to a USB stick here. Unload the module `usb_storage`, and block it

A USB stick needs the driver `usb_storage`. Without it, the kernel sees the stick, but cannot read it. First you take the module out. Then a small file makes sure that it never comes back.

```
modprobe -r usb_storage
echo "install usb_storage /bin/false" > /etc/modprobe.d/no-usb.conf
```

### 13. Prove it: try to load the module

A rule that nobody has tested is only a hope. This time, an error message is the result that you want.

```
modprobe usb_storage
```
