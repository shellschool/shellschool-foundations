# Planning a home lab

Choose the computer, calculate memory and disk, give every machine its network, and close the door to the internet before anything is built.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/02-plan-a-lab) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The computer

### 1. Read `offers.csv`. You need 16 GB of memory or more, virtualisation, and an SSD, for 400 at most. Two offers fit. Which one has more memory?

A lab runs several machines at once, so memory comes first. Without **virtualisation** in the processor nothing starts, and a hard disk makes everything slow.

- `cat offers.csv` shows six offers. Cross out what misses one of the conditions.
- Out: too little memory (old-laptop), hard disk (used-server), no virtualisation (tablet-pro), too expensive (workstation). Two are left.

**Answer:** `mini-pc`

### 2. How much memory do the four machines in `machines.csv` need together, in MB?

Memory is the limit in nearly every home lab. What counts is the memory of all machines that run at the same time.

- The second column of `machines.csv` has the numbers.
- `awk` can add up a column: `{s+=$2} END{print s}`.

**Answer:** `13312`

## The plan

### 3. Open the **Lab Planner**. Switch on the four machines that every exercise needs, and make them fit into the memory

Now put it on paper. In the **Lab Planner**, the machines have generous values that do not fit. A target with nobody working on it needs much less than a computer on a desk.

- For example 4096 for attack01, 1024 for web-old, 4096 for dc01 and 4096 for pc01.

### 4. Snapshots need room, too. Keep 50 % of the disks free for them, and look if the disk is still big enough

From the moment of a snapshot, every change goes into an extra file. People who forget that find a full disk in the middle of an exercise.

- 224 GB for the machines and 112 GB for snapshots are 336 GB. 440 GB are free, so it fits.

### 5. **Case Desk**, `What goes where?`: decide for seven things

Before you give out the networks, decide on seven cases. Ask each time: who has to reach this thing, and who must not?

- Lab network: the old web server, the unknown file, the target for a friend.
- NAT: the card for updates.
- Home network: photo backup and work laptop.
- Nowhere: real customers.

### 6. Back in the planner: give all three targets a network in which nobody but the lab can reach them

At the moment, all machines are **bridged**: the weak Windows is a neighbour of the family photos, and it can reach the internet.

- Set web-old, dc01 and pc01 to **Host-only**.

### 7. Give the attack machine two cards: one to the targets, and one to the internet for updates

The attack machine stands in two worlds: it must reach the targets, and it must fetch updates. Two cards solve that, and the targets still have no way out, because the attack machine does not pass anything on.

- With targets in the host-only network, choose **Host-only + NAT** for attack01.

### 8. Everything is green? Save the plan

A plan in your head is gone in two weeks. The file is also the first page of the notes about your lab.

- Press **Save the plan** at the bottom.

## The doors

### 9. `router.conf` shows what the router lets in from the internet. Which outside port leads to a practice target?

A plan is one thing, the house is another. Port forwarding in a router is the classic hole: set for a moment, forgotten for years.

- `cat router.conf`. Each line with `forward` lets something in from the internet.
- The device list at the bottom says which address is which machine. `web-old` is a practice target.

**Answer:** `8080`

### 10. Close that door: switch the rule off in `router.conf`. The other two must stay

A comment sign in front of the line switches the rule off, and you still see later what was there. Deleting is also right.

```
sed -i 's/^forward 8080/# forward 8080/' router.conf
```

### 11. `networks.txt` has four ideas for the addresses of the lab. Which one collides with nothing?

The same address in two places is a trap. Compare each idea with each network that is in use. Remember: `/16` fixes two numbers, `/24` fixes three, and `/22` covers four blocks.

- A begins with 10.30, and so does the VPN of the firm. D begins with 172.17, like the containers.
- 192.168.40.0/22 goes from 192.168.40.0 to 192.168.43.255. Is 192.168.42.0 inside?

**Answer:** `C`

### 12. The trial version of Windows for `pc01` runs for 90 days. You install it today. On which date does it stop?

Evaluation versions are the legal way to a Windows for practice. After the last day, the machine shuts down by itself every hour, usually in the middle of something.

- `date` can calculate. The option `-d` takes a text like `+90 days`.
- `+%F` prints year, month and day.

**Answer:** `2027-02-16`
