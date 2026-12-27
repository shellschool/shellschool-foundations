# Snapshots and a safe test lab

## What you'll learn
- How to keep a moment of a machine, and return to it
- Why a snapshot is not a backup
- How to copy machines, and what every copy needs
- How to build a room for dangerous tests, and close its doors

## Snapshots
A **snapshot** keeps the state of a virtual machine at one moment: the disk, the settings, and, if the machine is running, also the memory. It takes seconds, even for a large disk.

How can that be so fast? Nothing is copied. The hypervisor stops writing to the disk file, and puts all later changes into a new file:

```
testbox.qcow2                 the disk until the snapshot. Never changed again
Snapshots/{3f0c...}.qcow2     everything that changed later
Snapshots/{3f0c...}.sav       the memory at that moment
```

To go back, the hypervisor throws the later file away and starts a new one. To delete a snapshot, it merges the changes back into one file.

| | Taken while running | Taken while powered off |
|---|---|---|
| Contains | Disk, settings, memory | Disk, settings |
| After restoring | The machine is Saved. Start it, and all programs are open | The machine is off, and boots |
| Space | As much as the machine has memory | Almost nothing |
| Good for | Tests that you repeat often | Databases and updates |

You cannot restore a snapshot while the machine runs. Power it off first. Its present state is lost anyway, unless you take one more snapshot.

Snapshots can follow each other, and they can branch: go back to an old one, change something, take a new one. The manager shows them as a tree, with **Current State** at the place where you are.

| Task | Command |
|---|---|
| Take | `slipway snapshot testbox take clean` |
| Show the tree. The star marks the current one | `slipway snapshot testbox list` |
| Go back | `slipway controlvm testbox poweroff`, then `slipway snapshot testbox restore clean` |
| Delete | `slipway snapshot testbox delete clean` |

## Not a backup
| Snapshot | Backup |
|---|---|
| Needs the original disk file | Stands alone |
| On the same drive | In another place |
| For hours or days | For months or years |
| Grows with every change | Stays as it is |

Use a snapshot before an update, a test or a risky change. When everything works, **delete it**. A forgotten snapshot grows until the drive of the host is full, and then every machine on it stops.

One more warning: what you go back to is old. Passwords that you changed since then are the old ones again, and updates are missing.

## Clones and templates
A **clone** is a second machine with the same content.

| | Full clone | Linked clone |
|---|---|---|
| Content | Everything is copied | Only the differences are stored |
| Time and space | Much | Almost none |
| Needs the original | No | Yes, for ever |

A **template** is a machine that is never started, only cloned. You prepare one good system with all updates, and make every new server from it.

A clone is a twin, and twins cause trouble. Each copy needs its own:
- **Host name**: `sudo hostnamectl set-hostname NAME`
- **MAC address**, the hardware address of the network card. The manager makes a new one, unless you ask it to keep the old one. Lab 3 shows what happens then
- **SSH host keys**. Otherwise all copies prove to be the same server. On Ubuntu: delete `/etc/ssh/ssh_host_*`, then `sudo dpkg-reconfigure openssh-server` (this program is not part of the simulation)
- **Machine ID** in `/etc/machine-id`, which some services use to tell computers apart

Real templates do these steps by themselves at the first start. The tool for that is often **cloud-init**.

## A room for dangerous tests
A virtual machine is a good place for a program that you do not trust, but only when you close the doors first. The wall between guest and host is strong. The doors were built for comfort.

| Door | Risk | Close it |
|---|---|---|
| Shared folder | The program changes files on your own computer | Settings, Shared Folders: remove it |
| Shared clipboard | It reads the password that you copied last | Settings, General, Advanced: Disabled |
| Network | It spreads in the office, sends data out, fetches more | Settings, Network: Internal Network or Not attached |
| USB devices | It infects the stick that you use tomorrow | Do not pass them on |
| Same passwords | It steals them, and they work elsewhere | Never use real accounts in a test machine |

The order is always the same:
1. Close the doors.
2. Take a snapshot.
3. Start the program, and watch.
4. Write down what you have seen.
5. Go back to the snapshot. Do not clean up by hand: you cannot know that you found everything.

Do this only with a sample that you may have, and never on a computer that others need. For real malware, people use a separate computer and a separate network, not the laptop with their mail.

## What to look for
| Question | Commands in the guest |
|---|---|
| Which files are new or changed? | `ls -lat`, `find ~ -mmin -10` |
| Does it start again by itself? | `tail ~/.bashrc`, `crontab -l`, `ls ~/.config/autostart` |
| What is running? | `ps aux` |
| Whom does it call? | `ss -tp`, and the text of the program |

A program can notice that it runs in a virtual machine, and then behave well. So "nothing happened" is not a proof.

## Walkthrough
1. testbox, Snapshots, Take, name `clean`
2. Show. In the window: `rm -r ~/Documents`
3. Stop, Power Off. Snapshots, click `clean`, Restore. Start
4. `ls ~/VMs/testbox/Snapshots`: the file that ends with .sav
5. Settings: Shared Folders, remove it. General, Advanced, Shared Clipboard: Disabled
6. Settings, Network, Attached to: Internal Network. Tools shows the result
7. Take `before sample`
8. In the window: `~/Downloads/tide-viewer.sh`
9. `ls ~/Documents`: every name ends with .locked
10. `tail -3 ~/.bashrc`
11. `cat ~/Downloads/tide-viewer.sh`: cargo-tracker.example
12. Power Off, `before sample`, Restore
13. Clone: `paige-box`, Full clone
14. Start it, then `sudo hostnamectl set-hostname paige-box`

## Further reading
- [Virtualization/Sandbox Evasion, MITRE ATT&CK T1497](https://attack.mitre.org/techniques/T1497/)
- [NIST SP 800-83, Guide to Malware Incident Prevention and Handling](https://csrc.nist.gov/pubs/sp/800/83/r1/final)
- [Snapshots in the manual of VirtualBox](https://www.virtualbox.org/manual/ch01.html#snapshots)
- [cloud-init documentation](https://docs.cloud-init.io/en/latest/)
