# Yesterday
## one > One line, field by field
Begin with a single line, and read it from left to right. This one is not a TCP connection, so there are no flags at the end.
? `grep` finds the line by its time. The file belongs to the system, so you need `sudo`.
? `sudo grep '02:31:44' /var/log/fw1-2026-11-17.log`
? `PROTO=UDP` and `DPT=1194`. The answer is **1194/udp**. That is OpenVPN: somebody was looking for a VPN gateway
! sudo grep '02:31:44' /var/log/fw1-2026-11-17.log
~ cmd /^(grep|cat|less|head) .*fw1-2026/: Permission denied? Only root and the group adm may read this file. Put `sudo` in front.
~ ans /^\d{4,5}\/udp$/i: Take the destination port, `DPT`. `SPT` is the random port of the sender.
## count > Counting and sorting
More than five hundred knocks at one single address on one day. That is normal for the internet. No need to be afraid, but a good reason for a firewall.
? `grep -c` counts lines.
? The prefix is `fw1-in:`
? `sudo grep -c 'fw1-in:' /var/log/fw1-2026-11-17.log` says **548**
! sudo grep -c 'fw1-in:' /var/log/fw1-2026-11-17.log
~ ans 826: That is the whole file. Count only the lines with `fw1-in:`.
~ ans 278: Those are the lines with `fw1-fwd:`, packets that wanted to pass through.
## top > Counting and sorting
Now cut out only the address, and count equal ones. The four commands at the end are worth learning by heart: `sort | uniq -c | sort -rn | head`.
? `grep -o 'SRC=[0-9.]*'` prints only this part of each line.
? `sudo grep 'fw1-in:' /var/log/fw1-2026-11-17.log | grep -o 'SRC=[0-9.]*' | sort | uniq -c | sort -rn | head`
? The first line has the count 137: **198.51.100.223**. It always tries port 22, so it looks for SSH passwords
! sudo grep 'fw1-in:' /var/log/fw1-2026-11-17.log | grep -o 'SRC=[0-9.]*' | sort | uniq -c | sort -rn | head -5
~ ans 10.20.4.57: This address is inside. Count only the lines with `fw1-in:`.
~ ans 203.0.113.77: This one is second. Look at the first line of the sorted list.
## scan > Five patterns
The number of lines alone does not show a scan. What counts is how many **different** ports one address has tried.
? If you only want to look: `sudo grep '13:42' /var/log/fw1-2026-11-17.log | less`
? Or let the computer count pairs of address and port, with the long `sed` line from the lesson.
? The address is **203.0.113.77**, from 13:42:08 on, sixty ports in eighteen seconds
! sudo grep 'fw1-in:' /var/log/fw1-2026-11-17.log | sed 's/.*SRC=\([0-9.]*\).*DPT=\([0-9]*\).*/\1 \2/' | sort -u | cut -d' ' -f1 | uniq -c | sort -rn | head -3
~ ans 198.51.100.223: It has the most lines, but all of them are for port 22. Look for many different ports.
## sweep > Five patterns
A visitor's laptop asks thirty servers in thirty seconds. It is not interested in one computer, it is looking for one service. This is how a worm spreads.
? `sudo grep 'SRC=10.20.30.66' /var/log/fw1-2026-11-17.log`
? Compare the fields `DST` and `DPT` from line to line.
? `DPT=445` in all lines, so **445**. That is SMB, the file shares of Windows
! sudo grep 'SRC=10.20.30.66' /var/log/fw1-2026-11-17.log | head -4
~ ans 30: That is how many servers it has tried. Which port?
## beacon > Five patterns
Here the direction is what matters. Packets that want to get **out** and are dropped show programs that nobody has allowed. A person does not come back every ten minutes at three o'clock in the night.
? You need the lines with `IN=eth0 OUT=eth1`. The ones with `ACK FIN` are harmless late packets, so look for ` SYN `.
? `sudo grep 'IN=eth0 OUT=eth1' /var/log/fw1-2026-11-17.log | grep ' SYN ' | tail`
? It is always **10.20.4.57**, always to 198.51.100.200, port 8443
! sudo grep 'IN=eth0 OUT=eth1' /var/log/fw1-2026-11-17.log | grep ' SYN ' | tail -4
~ ans 198.51.100.200: That is the target outside. Which computer of the office wants to go there?
~ ans 10.20.4.21: This computer only sends late packets with `ACK FIN`. They are harmless. Look for lines with ` SYN `.
~ ans 10.20.4.22: This computer only sends late packets with `ACK FIN`. They are harmless. Look for lines with ` SYN `.
## isolate > Five patterns
Isolate, but do not switch off: in the memory of the computer is the evidence. The firewall can only stop what passes through it. In the office network itself, the switch would have to help.
? The rule must stand before all others, or the known ones let the computer through.
? `-I FORWARD 1`, with the source and DROP.
? `sudo iptables -I FORWARD 1 -s 10.20.4.57 -j DROP`
! sudo iptables -I FORWARD 1 -s 10.20.4.57 -j DROP
~ cmd /-A FORWARD .*10\.20\.4\.57/: At the end of the list, this rule comes too late. The office may already use port 80 of the servers. Insert it at place 1.
~ if noreach(pc2, web01, 80): Now Paige is cut off as well. Only `10.20.4.57` should be isolated.
~ cmd /INPUT .*10\.20\.4\.57/: INPUT protects the firewall itself. What passes through meets FORWARD.
# Today: three tickets
## print > Is it the firewall?
Repeat the mistake, and look at the log at the same moment. The line tells you all four facts that your rule needs: source, target, protocol, port.
? On `pc2`: `nc -zv -w 2 printer1 9100`. On `fw1`: `sudo journalctl -k | tail`
? The line says `SRC=10.20.4.22 DST=10.20.8.60 ... DPT=9100`. The new rule must stand before the one with `-j LOGDROP`.
? `sudo iptables -I FORWARD 2 -s 10.20.4.22 -d 10.20.8.60 -p tcp --dport 9100 -m comment --comment "ticket 412" -j ACCEPT`
! [pc2] nc -zv -w 2 printer1 9100
! sudo journalctl -k | grep DPT=9100 | tail -2
! sudo iptables -I FORWARD 2 -s 10.20.4.22 -d 10.20.8.60 -p tcp --dport 9100 -m comment --comment "ticket 412" -j ACCEPT
~ cmd /-A FORWARD .*9100/: Your rule stands behind the jump to LOGDROP, so nothing reaches it. Insert it further up with `-I`.
~ if reach(pc2, printer1, 9100) && reach(guest1, printer1, 9100): Now the guests can print, too. Name the source: `-s 10.20.4.22`, or the office.
~ if reach(pc2, printer1, 23): Too much is open. Allow only port 9100.
## silent > Is it the firewall?
No line does not mean "not guilty". The counter in the first column betrays the rule: it grows with each attempt. The person who wrote it did not think of a log.
? First repeat it on `app01`: `nc -zv -w 2 198.51.100.10 443`
? Then on `fw1`: `sudo iptables -L FORWARD -n -v --line-numbers`. Which rule with DROP has counted packets, and has nothing to do with your own rule?
? It is the rule for `10.20.8.40`, with the comment **old scanner, 2019**
! [app01] nc -zv -w 2 198.51.100.10 443
! sudo iptables -L FORWARD -n -v --line-numbers
~ ans /old mail/i: The counter of this rule is at 0. Look for the one that has met packets.
~ ans /ticket 412/i: That is your own rule, and it accepts. Look for one with DROP.
## old > Is it the firewall?
The scanner has been in the bin for years. Its address was free, and somebody gave it to the new server. You can delete a rule by repeating its words. `iptables -S` prints them in the right form.
? `sudo iptables -S FORWARD | grep 2019`
? Copy the line, and write `-D` instead of `-A`. Or use the number of the rule.
? `sudo iptables -D FORWARD -s 10.20.8.40/32 -m comment --comment "old scanner, 2019" -j DROP`
! sudo iptables -D FORWARD -s 10.20.8.40/32 -m comment --comment "old scanner, 2019" -j DROP
! [app01] nc -zv -w 2 198.51.100.10 443
~ if noruleLike(fw1, /old mail server/): You have deleted the rule for the mail server, or both. Is that right? If you are not sure, use Reset.
~ if fwLike(fw1, /-s 10\.20\.8\.40\/32 .*-j ACCEPT/): An extra rule that allows it would work, but then two rules contradict each other. Remove the old one.
## host > Is it the firewall?
Martin is right: fw1 lets him through. The packet arrives, and dies at the last metre. A server can have its own firewall, and `db01` has one.
? Repeat it on `pc1`, or look at the counters: the rule with 5432 on fw1 counts his packets. So go to `db01`.
? On `db01`: `sudo grep BLOCK /var/log/ufw.log | tail -2` and `sudo ufw status`
? On `db01`: `sudo ufw allow from 10.20.4.21 to any port 5432 proto tcp`
! [db01] sudo ufw status numbered
! [db01] sudo ufw allow from 10.20.4.21 to any port 5432 proto tcp
~ if reach(pc2, db01, 5432): Now others get to the database, too. Allow only `10.20.4.21`.
~ cmd /iptables .*(5432|10\.20\.4\.21)/: fw1 is not guilty here, it already allows port 5432. The block sits on `db01`.
~ cmd /ufw disable/: Then the server stands there without protection. Add a rule instead.
## evidence > What to write down
LOG writes and goes on, so it changes nothing for the users. With `--ctstate NEW` you get one line for each connection. If the database is ever robbed, this list is worth gold.
? The rule must stand before the one that accepts port 5432. So insert it near the top.
? `-d 10.20.8.30 -p tcp --dport 5432 -m conntrack --ctstate NEW -j LOG --log-prefix "db-new: "`
? `sudo iptables -I FORWARD 2 -d 10.20.8.30 -p tcp --dport 5432 -m conntrack --ctstate NEW -j LOG --log-prefix "db-new: "`, then `nc -zv -w 2 10.20.8.30 5432` on `pc2`
! sudo iptables -I FORWARD 2 -d 10.20.8.30 -p tcp --dport 5432 -m conntrack --ctstate NEW -j LOG --log-prefix "db-new: "
! [pc2] nc -zv -w 2 10.20.8.30 5432
! sudo journalctl -k | grep db-new
~ if fwLike(fw1, /(--ctstate NEW|--state NEW|--tcp-flags FIN,SYN,RST,ACK SYN) .*-j LOG .*db-new/): The rule is there. Now somebody has to connect: `nc -zv -w 2 10.20.8.30 5432` on `pc2`. If no line appears, the rule stands too far down.
~ if fwLike(fw1, /-j LOG .*db-new/): Your rule writes a line for every packet. Add `-m conntrack --ctstate NEW`.
~ cmd /-A FORWARD .*db-new/: At the end of the chain nothing arrives any more. Insert it at the top with `-I`.
