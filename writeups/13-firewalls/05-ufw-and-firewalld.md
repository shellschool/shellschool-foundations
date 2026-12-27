# ufw and firewalld on real servers

Two servers far away, one with ufw and one with firewalld, and only SSH leads to them. Lock yourself out once on purpose, then learn to open, limit and close ports without fear.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/05-ufw-and-firewalld) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Locked out

### 1. Log in to `test01` and ask ufw how it is. Which word stands behind `Status:`?

On Ubuntu, ufw is installed but switched off. So a fresh server is open, until somebody thinks of it.

- First log in: `ssh test01`. The first time, SSH asks if you trust the server: `yes`.
- Then `sudo ufw status`

**Answer:** `inactive`

### 2. Now the classic mistake, on purpose: switch on ufw on `test01`, without any rule. **Keep this session open**, and try a second login: `ssh -o ConnectTimeout=5 test01` from `pc1` (or `exit` first, if you are brave)

This happens to everybody once, better here than at work. ufw even warns you. Your open session goes on, because its packets belong to a known connection. The next login is a new one, and nobody has allowed it.

```
ssh test01
sudo ufw enable
exit
ssh -o ConnectTimeout=5 test01
```

### 3. Repair it: let SSH in again on `test01`. The firewall stays on

If the old session is still open, use it. If not, there is the console of the data centre: the window `test01`. It works without the network, like a keyboard at the machine.

```
[test01] sudo ufw allow OpenSSH
```

## The right way

### 4. Now the right order on `web01`: first allow `OpenSSH`, then switch on the firewall

First the door, then the wall. Afterwards you test with a new login, while the old window is still open.

```
ssh web01
sudo ufw allow OpenSSH
sudo ufw enable
```

### 5. The web pages are gone! Open the ports 80 and 443 with the application profile `Nginx Full`

Everything that you did not think of is closed now. That is how it should be. A profile is easier to read in the list than two numbers, and it cannot be mistyped.

```
sudo ufw app list
sudo ufw allow "Nginx Full"
```

### 6. SSH should be open only for the office, `10.20.4.0/24`. Add the narrow rule first, then delete the wide one

As long as the wide rule is there, the narrow one changes nothing. In this order you never lose the connection: first add, then delete.

```
sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp
sudo ufw delete allow OpenSSH
```

### 7. `10.20.30.66` misbehaves. Forbid everything from this address. Mind the order: the rule must stand at place 1

At the end of the list, this rule would be useless, because `Nginx Full` allows port 80 for everybody before. `insert` takes the number of the place.

```
sudo ufw insert 1 deny from 10.20.30.66
sudo ufw status numbered
```

### 8. Something in the guest network knocks at `web01` every few seconds. Read `/var/log/ufw.log` or the log of the kernel. At which **port**?

ufw writes down what its default has denied. This one comes from a camera. Somebody has taken it over, and it looks for other devices with an old login.

- `sudo tail /var/log/ufw.log`, or `sudo journalctl -k | grep UFW`. If there is nothing yet, wait half a minute.
- Which address stands behind `SRC=` again and again, and which number behind `DPT=`?

**Answer:** `23`

## Zones

### 9. Now to `files01`. Here `firewalld` is at work. In which **zone** are its two network cards?

firewalld always asks first which card a packet comes from. Here both cards are in the same zone, so guests and office get the same. That is the mistake that you will repair.

- First `ssh files01`.
- `sudo firewall-cmd --get-active-zones`

**Answer:** `public`

### 10. Open the service `samba` in the zone `public`, so that it works now **and** after a restart

The files are the memory of firewalld. `--permanent` writes only into the files, and `--reload` reads them. Forget one of the two, and it works only today, or only tomorrow.

```
exit
ssh files01
sudo firewall-cmd --permanent --add-service=samba
sudo firewall-cmd --reload
```

### 11. The guests reach Samba and SSH, too, on the second card. Put `eth1` into the zone `dmz`, take the service `ssh` out of this zone, and open `http` there. Permanently

Now the two cards get different rules. A card can only be in one zone, so `--change-interface` takes it out of the old one. What the guests may do now stands in the zone `dmz`, and nowhere else.

```
sudo firewall-cmd --permanent --zone=dmz --change-interface=eth1
sudo firewall-cmd --permanent --zone=dmz --remove-service=ssh
sudo firewall-cmd --permanent --zone=dmz --add-service=http
sudo firewall-cmd --reload
```

### 12. In the zone `public`, only **your** computer (`10.20.4.21`) should get SSH. That needs a rich rule instead of the service `ssh`. Permanently

A service is open for everybody in the zone. A rich rule can name a source as well. As always: first the new rule, then remove the old one. You are connected over SSH right now.

```
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="10.20.4.21" service name="ssh" accept'
sudo firewall-cmd --permanent --remove-service=ssh
sudo firewall-cmd --reload
```

### 13. Paige wants to show something on port 8080, for five minutes. Open `8080/tcp` in the zone `public`, so that it closes **by itself**

Nobody remembers to close a port that was opened "for a moment". With a timeout, nobody has to. It cannot be combined with `--permanent`, for a good reason.

```
sudo firewall-cmd --add-port=8080/tcp --timeout=300
```
