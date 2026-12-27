# Building the lab

Clone an attack machine from a golden image, lock the target into its network, prove both, and write a script that resets everything in seconds.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/03-build-the-lab) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## From one image

### 1. `base-linux` is the golden image. What is the name of its snapshot?

Simon has prepared one machine carefully, and all others come from it. Its snapshot is the exact state that everybody clones.

- In Slipway: choose base-linux, then the view Snapshots. In the terminal there is a command for it.
- `slipway snapshot base-linux list`

**Answer:** `fresh-2026-11-02`

### 2. Make a **linked clone** of `base-linux` from this snapshot, called `attack01`

A **linked clone** stores only what is different from its parent. It is made in a second and takes a few hundred kilobytes instead of gigabytes.

```
slipway clonevm base-linux --name=attack01 --register --snapshot=fresh-2026-11-02 --options=link
```

### 3. Give `attack01` 4096 MB of memory and 2 processors

The image is small, so that it fits everywhere. The attack machine needs more, as in your plan.

```
slipway modifyvm attack01 --memory=4096 --cpus=2
```

## The network

### 4. Give it two network cards: the first one **host-only**, the second one **NAT**

Card 1 leads to the targets, card 2 to the internet, for updates only. The order matters, because you will look for the address of the first one.

```
slipway modifyvm attack01 --nic1=hostonly --nic2=nat
```

### 5. `web-old` stands in the network of the office, because its card is bridged. Attach it to the host-only network, before anybody starts it

Somebody has given you a machine that is weak on purpose, and its card is **bridged**. If you started it now, everybody in the office could reach it.

```
slipway modifyvm web-old --nic1=hostonly
```

### 6. Start both machines, without a window

**Headless** means without a screen. That is how servers run, and it saves memory.

```
slipway startvm attack01 web-old --type=headless
```

### 7. The clone is a twin of `base-linux`. Sign in with ssh, give it the host name `attack01` as in module 7, and then SSH **host keys** of its own

You know the host name from module 7. The clone also shares the **host keys** of its parent, and with these it proves who it is. After the change, `ssh` on kestrel warns you, because the machine really has a new key.

```
ssh learner@192.168.56.102
sudo hostnamectl set-hostname attack01
sudo rm /etc/ssh/ssh_host_ed25519_key /etc/ssh/ssh_host_ed25519_key.pub
sudo ssh-keygen -A
exit
ssh-keygen -R 192.168.56.102
```

### 8. Now from **inside** `attack01`: read the page of `web-old` with `curl`. What is the word of the day?

The first proof: the attack machine reaches the target. Do it from the inside, because that is where you will work.

- If ssh says REMOTE HOST IDENTIFICATION HAS CHANGED, that is your own new host key: `ssh-keygen -R 192.168.56.102` forgets the old one.
- You need the address of `web-old`. On kestrel, ask for it with `slipway guestproperty get web-old /VirtualBox/GuestInfo/Net/0/V4/IP`.
- Sign in to attack01, and use `curl http://192.168.56.110` there. Or do both in one line: `ssh learner@192.168.56.102 curl -s http://192.168.56.110`

**Answer:** `LIGHTSHIP`

### 9. And the proof for the other direction: sign in to `web-old`, and try to reach `web01` of the office (`10.20.4.20`) or the internet (`192.0.2.80`) with `ping -c 1`

The second proof is a test that **must fail**. People like to forget it, because a failure does not feel like a success.

```
ssh learner@192.168.56.110
ping -c 1 192.0.2.80
exit
```

## Exercise and reset

### 10. Everything works. Take a snapshot of **both** machines, called `clean`

Now the state is good, and you want to come back to it as often as you like. Machines that belong together get snapshots with the same name.

```
slipway snapshot attack01 take clean
slipway snapshot web-old take clean
```

### 11. Write a script `~/lab/reset-lab.sh`: for both machines, switch off, go back to `clean`, and start again. Then run it

Going back takes three commands for each machine, and a loop does it for both. From now on, a broken lab costs you ten seconds. So break something first: `ssh -t learner@192.168.56.110 sudo rm -r /srv/www`. The option `-t` gives sudo a terminal to ask for the password.

```
ssh -t learner@192.168.56.110 sudo rm -r /srv/www
printf '#!/bin/bash\nfor vm in attack01 web-old; do\n  slipway controlvm "$vm" poweroff\n  slipway snapshot "$vm" restore clean\n  slipway startvm "$vm" --type=headless\ndone\n' > ~/lab/reset-lab.sh
bash ~/lab/reset-lab.sh
```

### 12. `web-older` keeps two snapshots that nobody can explain. Delete them, and keep `clean`

A snapshot costs disk for as long as it exists. "before-easter" of which year? If nobody knows, it goes. The machine itself does not change.

```
slipway snapshot web-older delete test-2
slipway snapshot web-older delete before-easter
```

## Better for next time

### 13. Make the golden image better, so that no future clone is a twin. Start `base-linux`, and in its window delete `/etc/ssh/ssh_host_*` and empty `/etc/machine-id`. Switch it off, and take the snapshot `fresh-2026-11-18`

Whatever is unique must not be in the golden image at all. Then a clone cannot inherit it. The old snapshot stays, because `attack01` hangs on it.

- Back on kestrel: `slipway controlvm base-linux acpipowerbutton`, then `slipway snapshot base-linux take fresh-2026-11-18`
