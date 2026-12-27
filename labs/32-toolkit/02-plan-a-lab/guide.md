# The computer
## offer > The computer
A lab runs several machines at once, so memory comes first. Without **virtualisation** in the processor nothing starts, and a hard disk makes everything slow.
? `cat offers.csv` shows six offers. Cross out what misses one of the conditions.
? Out: too little memory (old-laptop), hard disk (used-server), no virtualisation (tablet-pro), too expensive (workstation). Two are left.
? `awk -F, 'NR>1 && $3>=16 && $5=="yes" && $6=="ssd" && $2<=400' offers.csv` shows both. The one with more memory is **mini-pc**.
! awk -F, 'NR>1 && $3>=16 && $5=="yes" && $6=="ssd" && $2<=400' offers.csv
~ ans office-pc: It fits as well, but it has 16 GB. The other one has twice as much.
~ ans used-server: 64 GB sound good, but it has a hard disk. Four machines on one hard disk are no fun.
~ ans workstation: The best one, and far above 400.
## sum > The sum
Memory is the limit in nearly every home lab. What counts is the memory of all machines that run at the same time.
? The second column of `machines.csv` has the numbers.
? `awk` can add up a column: `{s+=$2} END{print s}`.
? `awk -F, 'NR>1{s+=$2} END{print s}' machines.csv` prints **13312**.
! awk -F, 'NR>1{s+=$2} END{print s}' machines.csv
~ ans 224: That is the disk, in the third column. The memory is in the second.
# The plan
## fit > The sum
Now put it on paper. In the **Lab Planner**, the machines have generous values that do not fit. A target with nobody working on it needs much less than a computer on a desk.
? Open the Lab Planner. Tick attack01, web-old, dc01 and pc01. The bar for the memory turns red.
? Lower the numbers. Under each field stands the least that this system needs.
? For example 4096 for attack01, 1024 for web-old, 4096 for dc01 and 4096 for pc01.
~ if plan.all == ok && plan.mem == no: All four are on, but the memory is still not enough. Lower the biggest numbers first.
~ if plan.all == ok && plan.min == no: One machine has got less than it needs to start. The card tells you which one.
~ if plan.logs.on == true: `logs01` alone needs 12 GB. Switch it off for now.
## disk > The sum
From the moment of a snapshot, every change goes into an extra file. People who forget that find a full disk in the middle of an exercise.
? Above the machines there is a field for the snapshots, in percent.
? Write 50 there and press Enter.
? 224 GB for the machines and 112 GB for snapshots are 336 GB. 440 GB are free, so it fits.
~ if plan.spare >= 1 && plan.spare < 50: That is a beginning. Take 50 percent.
~ if plan.disk == no: Now the disk is too small. Is `logs01` still switched on?
## where > Who may talk to whom?
Before you give out the networks, decide on seven cases. Ask each time: who has to reach this thing, and who must not?
? Open the **Case Desk**. Weak or unknown things stay in the lab network.
? Things of the family and of the firm are no part of the lab. They stay in the home network. NAT is for things that have to go out.
? Lab network: the old web server, the unknown file, the target for a friend. NAT: the card for updates. Home network: photo backup and work laptop. Nowhere: real customers.
~ if deck.where == no: Some cards need another look. The reason stands on each of them.
## targets > Who may talk to whom?
At the moment, all machines are **bridged**: the weak Windows is a neighbour of the family photos, and it can reach the internet.
? Each machine in the Lab Planner has a list called Network.
? For a target, choose Host-only or Internal. Take the same one for all three.
? Set web-old, dc01 and pc01 to **Host-only**.
~ if plan.web.net == nat || plan.dc.net == nat || plan.client.net == nat: NAT goes out to the internet and even into your home network. A target needs a network without a way out.
~ if plan.tout == no: At least one target can still go out. Look at the network of all three.
## attack > Who may talk to whom?
The attack machine stands in two worlds: it must reach the targets, and it must fetch updates. Two cards solve that, and the targets still have no way out, because the attack machine does not pass anything on.
? Choose an entry with a plus sign.
? It must contain the same network as the targets.
? With targets in the host-only network, choose **Host-only + NAT** for attack01.
~ if plan.meet == no && plan.upd == ok: It has internet, but it does not reach all the targets. Both must be in the same lab network, host-only or internal.
~ if plan.meet == ok && plan.upd == no: It reaches the targets, but it gets no updates, or it is a member of your home network. Use the second card with NAT.
## save > Who may talk to whom?
A plan in your head is gone in two weeks. The file is also the first page of the notes about your lab.
? Look at the list "What this plan means". Is every line green?
? If a line is red, it tells you what is missing.
? Press **Save the plan** at the bottom.
~ if plan.saved == draft: Saved, but only as a draft. One of the lines is still red.
# The doors
## door > What must never touch the internet
A plan is one thing, the house is another. Port forwarding in a router is the classic hole: set for a moment, forgotten for years.
? `cat router.conf`. Each line with `forward` lets something in from the internet.
? The device list at the bottom says which address is which machine. `web-old` is a practice target.
? `web-old` has 192.168.1.77, and the rule for it begins with port **8080**.
! cat router.conf
~ ans 80: That is the port on the machine inside. Which port is open on the outside?
~ ans 32400: That leads to the media box. Not wonderful, but not a practice target.
~ ans 51820: That is the VPN, the one door that is made for coming home.
## shut > What must never touch the internet
A comment sign in front of the line switches the rule off, and you still see later what was there. Deleting is also right.
? Open the file with `nano router.conf` and put a `#` in front of the line with 8080.
? With one command: `sed -i` with a pattern that fits only this line.
? `sed -i 's/^forward 8080/# forward 8080/' router.conf`
! sed -i 's/^forward 8080/# forward 8080/' router.conf
~ if !has(/home/learner/lab/router.conf, /^forward 51820/m): The VPN is gone, too. Put its line back: `forward 51820 -> 192.168.1.10 51820`.
~ if !has(/home/learner/lab/router.conf, /^forward 32400/m): The media box is gone, too. Put its line back: `forward 32400 -> 192.168.1.20 32400`.
## range > Addresses
The same address in two places is a trap. Compare each idea with each network that is in use. Remember: `/16` fixes two numbers, `/24` fixes three, and `/22` covers four blocks.
? A begins with 10.30, and so does the VPN of the firm. D begins with 172.17, like the containers.
? 192.168.40.0/22 goes from 192.168.40.0 to 192.168.43.255. Is 192.168.42.0 inside?
? Yes, so B is out as well. **C** is free.
~ ans B: 192.168.40.0/22 is four times as big as a /24. It covers 192.168.40, 41, 42 and 43.
~ ans A: The VPN of the firm has 10.30.0.0/16. That is everything that begins with 10.30.
~ ans D: The containers have 172.17.0.0/16. That is everything that begins with 172.17.
## days > Trial versions
Evaluation versions are the legal way to a Windows for practice. After the last day, the machine shuts down by itself every hour, usually in the middle of something.
? `date` can calculate. The option `-d` takes a text like `+90 days`.
? `+%F` prints year, month and day.
? `date -d '+90 days' +%F` prints **2027-02-16**.
! date -d '+90 days' +%F
~ ans 2027-02-18: Three months are not 90 days. Let `date` count.
~ ans 2027-05-17: That is 180 days, the time for Windows Server.
