# Boot, kernel and recovery

## What you'll learn
- What happens between power on and login
- How to get out of emergency mode
- How to change the boot menu and the kernel settings
- How to block parts of the kernel that you do not want

## From power on to login
| Step | Who | Does |
|---|---|---|
| 1 | Firmware (UEFI) | Tests the hardware, finds the boot loader |
| 2 | GRUB | Shows a menu, loads the kernel and the initramfs |
| 3 | Kernel | Takes over memory, CPU and devices |
| 4 | initramfs | A tiny system in memory. It has the drivers for the real disk |
| 5 | systemd | Mounts the file systems, starts the services |
| 6 | Login | On the console, or through SSH |

If something goes wrong, the step where it stops tells you where to look.

## Emergency mode
When systemd cannot mount something from `/etc/fstab`, it does not guess. It stops, and gives you a shell as root. Nothing else runs, not even SSH. So you need the console: a screen, or the console of the cloud provider.

1. `journalctl -xb -p err` shows what failed
2. `lsblk -f` and `blkid` show what is really there
3. `nano /etc/fstab`
4. `mount -a` must give no error
5. `systemctl default` continues the normal start

Sometimes `/` is mounted read-only there. Then, first of all: `mount -o remount,rw /`.

The option **`nofail`** in fstab tells systemd: if this disk is missing, start anyway. Use it for everything that is not needed to run. `x-systemd.device-timeout=10s` shortens the wait.

## Targets
A **target** is a state of the system, made of many units.

| Target | Means |
|---|---|
| `multi-user.target` | Normal server, text only |
| `graphical.target` | With a desktop |
| `rescue.target` | One user, few services |
| `emergency.target` | Only a shell |

`systemctl get-default` shows where it goes, `sudo systemctl set-default multi-user.target` changes it. A server does not need a desktop: it costs memory, and it is one more thing to attack.

`systemd-analyze` shows how long the start took, and `systemd-analyze blame` lists the slowest services.

## The boot menu
GRUB's settings are in `/etc/default/grub`. After a change, `sudo update-grub` writes the real file, `/boot/grub/grub.cfg`. Never edit that one yourself.

| Setting | Means |
|---|---|
| `GRUB_TIMEOUT=5` | Wait 5 seconds |
| `GRUB_TIMEOUT_STYLE=menu` | Show the menu. `hidden` hides it |
| `GRUB_DEFAULT=0` | Which line starts by itself |
| `GRUB_CMDLINE_LINUX_DEFAULT` | Options for the kernel, like `quiet` |

Old kernels stay in `/boot` for a while. If a new one does not work, you choose the old one in the menu, under "Advanced options".

**Forgotten root password?** In the menu, press `e`, add `rd.break` or `init=/bin/bash` at the end of the line that starts with `linux`, and press Ctrl+X. You get a root shell, without a password. That is useful, and it shows why a computer that others can touch needs an encrypted disk.

## Kernel settings: sysctl
Many settings of the kernel can be changed while it runs.

| Command | Does |
|---|---|
| `sysctl -a` | Show all |
| `sysctl net.ipv4.ip_forward` | Show one |
| `sudo sysctl -w name=value` | Change it now, until the next restart |
| a file in `/etc/sysctl.d/` | Change it for good |
| `sudo sysctl --system` | Read all files again |

Good values for a server:

| Setting | Value | Why |
|---|---|---|
| `net.ipv4.conf.all.accept_redirects` | 0 | Nobody may send your traffic another way |
| `net.ipv4.ip_forward` | 0 | Only routers and container hosts need 1 |
| `net.ipv4.tcp_syncookies` | 1 | Helps against floods of connections |
| `kernel.randomize_va_space` | 2 | Makes memory attacks harder |
| `kernel.dmesg_restrict` | 1 | Kernel messages only for root |

## Kernel modules
Drivers are **modules**. The kernel loads them when it needs them.

| Command | Does |
|---|---|
| `lsmod` | What is loaded? |
| `modinfo name` | What is it? |
| `sudo modprobe name` | Load it |
| `sudo modprobe -r name` | Unload it |

To forbid a module, write a file in `/etc/modprobe.d`:

```
install usb_storage /bin/false
```
"Instead of loading it, run `false`", so it always fails. The word `blacklist` alone is weaker: it only stops automatic loading.

A module has all rights. Attackers use them to hide processes and files, which is called a **rootkit**.

## Walkthrough
1. `journalctl -b -p err`: /srv/archive
2. `lsblk -f` or `blkid`: vdc1
3. The last character differs: b1, not b7. `nano /etc/fstab`, then `mount -a`
4. `systemctl default`
5. In `/etc/fstab`: `defaults,nofail`
6. `systemctl set-default multi-user.target`
7. `systemd-analyze blame`: harbour-sync
8. `uname -r`: 6.8.0-49-generic
9. `ls /boot`: 6.8.0-48-generic
10. In `/etc/default/grub`: `GRUB_TIMEOUT_STYLE=menu`, `GRUB_TIMEOUT=5`. Then `update-grub`
11. `echo "net.ipv4.conf.all.accept_redirects = 0" > /etc/sysctl.d/60-harbour.conf`, `sysctl --system`
12. `modprobe -r usb_storage`, `echo "install usb_storage /bin/false" > /etc/modprobe.d/no-usb.conf`
13. `modprobe usb_storage` fails

## Further reading
- [Kernel documentation: sysctl](https://docs.kernel.org/admin-guide/sysctl/index.html)
