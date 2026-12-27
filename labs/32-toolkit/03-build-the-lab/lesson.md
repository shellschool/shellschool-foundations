# Building the lab

The plan is ready, now build it. The difference between a lab that you use for years and one that you throw away after a week is not the hardware. It is three habits: clone instead of install, prove instead of believe, and reset instead of repair.

## What you'll learn

- How one golden image gives you as many machines as you want
- How to give each machine an identity of its own
- How to prove who can reach whom
- How a snapshot and a small script reset the whole lab

## The golden image

Installing a system takes half an hour, and every time you forget another detail. So do it once, properly: install, update, add your usual tools and settings, switch it off, take a snapshot. That machine is the **golden image**. Nobody works in it. Everything else is cloned from it.

From module 7 you know the **full clone**. The other kind, the **linked clone**, stores only the differences to its parent. It is made in a second and stays small, but it cannot live without the parent. Take it for a machine for one week or one client, and the full clone for a machine that you keep or give away.

```bash
slipway clonevm base-linux --name=attack01 --register \
        --snapshot=fresh-2026-11-02 --options=link
```

Slipway is an invented program. Its commands work like those of `VBoxManage` from VirtualBox, so you can use them there with small changes. In VirtualBox, the snapshot name of the golden image could contain the date as well. Do that: a name like `fresh-2026-11-02` still helps in a year, `test-2` does not.

Every month: start the golden image, install the updates, take a new snapshot with the date, and clone from that one in future.

## Clones are twins

A clone is a copy, and a copy believes that it is the original. Change what must be unique:

| Thing | Where | How |
|---|---|---|
| Host name | `/etc/hostname` | `sudo hostnamectl set-hostname attack01` |
| MAC address | in the hypervisor | a new one for each clone (Slipway does that by itself) |
| SSH host keys | `/etc/ssh/ssh_host_*` | delete them, then `sudo ssh-keygen -A` |
| Machine ID | `/etc/machine-id` | empty the file, it is filled at the next start |

Two machines with the same **host key** cannot be told apart by `ssh`. Whoever has one of them can pretend to be the other. After you have made new ones, `ssh` warns you loudly that the identification has changed. This time you know why, and `ssh-keygen -R ADDRESS` forgets the old key. If you do **not** know why, stop.

It is better not to have the problem. Whatever must be unique does not belong into the golden image. Before you take its snapshot:

```bash
sudo rm /etc/ssh/ssh_host_*
sudo truncate -s 0 /etc/machine-id
sudo poweroff
```

The machine ID comes back by itself at the next start. Host keys do not: run `sudo ssh-keygen -A` once in each new clone. Images for the cloud do it with a small program at the first start, `cloud-init`.

## Network cards

From your plan: the target gets one card, and it is host-only. The attack machine gets two.

```bash
slipway modifyvm attack01 --memory=4096 --cpus=2 --nic1=hostonly --nic2=nat
slipway modifyvm web-old --nic1=hostonly
```

Memory, processors and the kind of a card can be changed while the machine is off. In the windows of Slipway you find the same under Settings, System and Settings, Network.

A machine that you have **downloaded or got from somebody** may bring its own settings: a bridged card, a shared folder, a password that everybody knows. Look at them before the first start, not after it. `slipway showvminfo web-old` prints them all.

## Prove it

Settings say what should be. A test says what is. Do both directions:

1. The attack machine **must** reach the target: `curl http://192.168.56.110`
2. The target **must not** get out: `ping -c 1 192.0.2.80`, and to the office or your home as well.

A test that must fail is as valuable as a test that must work. If the second one succeeds, stop, and look for the forgotten card.

You can start machines without a window (`--type=headless`) and work with `ssh`. The hypervisor tells you the address:

```bash
slipway startvm attack01 web-old --type=headless
slipway guestproperty get attack01 /VirtualBox/GuestInfo/Net/0/V4/IP
ssh learner@192.168.56.102
```

`Net/0` is the first card. The command only works if the guest tools are installed in the machine.

## A snapshot before every exercise

An exercise leaves traces: accounts, changed files, a service that no longer starts. The next exercise then behaves differently, and you search for a mistake that is not yours. So:

1. Build until everything works.
2. Take a snapshot of **all** machines that belong together, with the same name.
3. Do the exercise, and write down what you learned.
4. Go back to the snapshot. Do not repair.

Why all of them? A Windows computer and its domain controller, for example, share secrets that change. If only one goes back in time, they no longer trust each other.

Snapshots are for days or weeks. Each one keeps a file that grows. An old one that nobody can explain is not a treasure, it is a full disk in the making. Deleting a snapshot does not change the machine: Slipway merges the differences.

And a snapshot is **no backup**. It lies on the same disk.

## One script to reset it all

What you do three times by hand, you do with a script the fourth time:

```bash
#!/bin/bash
# back to the clean lab
for vm in attack01 web-old; do
  slipway controlvm "$vm" poweroff
  slipway snapshot "$vm" restore clean
  slipway startvm "$vm" --type=headless
done
```

`controlvm poweroff` pulls the plug. That is fine here, because the disk is thrown away anyway.

People who do this on a larger scale describe their whole lab in a file and let a program build it. The tools are called Vagrant, Packer, Ansible or Terraform. The idea is the same as in your script, and you meet it again in lab 14.

## Walkthrough

1. List the snapshots of `base-linux`.
2. `slipway clonevm` with `--options=link`.
3. `slipway modifyvm` for memory and processors.
4. The same command with `--nic1` and `--nic2`.
5. `web-old` gets `--nic1=hostonly`.
6. Start both with `slipway startvm`.
7. Sign in with `ssh`: host name, new host keys. Then `ssh-keygen -R` on kestrel.
8. From `attack01`: `curl` the address of `web-old`.
9. From `web-old`: a `ping` that must fail.
10. Snapshot `clean` for both.
11. Delete `/srv/www` in `web-old`, then write and run `reset-lab.sh`.
12. Delete the two old snapshots of `web-older`.
13. Clean `base-linux`, and take a new snapshot with the date.

## Further reading

- [VirtualBox manual: VBoxManage](https://www.virtualbox.org/manual/ch08.html)
- [NIST SP 800-125, Guide to Security for Full Virtualization Technologies](https://csrc.nist.gov/pubs/sp/800/125/final)
- [machine-id(5), what makes an installation unique](https://www.freedesktop.org/software/systemd/man/latest/machine-id.html)
