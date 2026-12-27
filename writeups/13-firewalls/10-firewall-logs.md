# Reading firewall logs

A day of dropped packets, more than 800 lines. Find the scan, the search for open file shares and the computer that calls home. Then solve three tickets of colleagues who say "the firewall blocks me", and one of them is wrong.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/10-firewall-logs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Yesterday

### 1. In the log of the 17th, look for the line of `02:31:44`. Which **port** did the stranger want, and with which protocol?

Begin with a single line, and read it from left to right. This one is not a TCP connection, so there are no flags at the end.

- `grep` finds the line by its time. The file belongs to the system, so you need `sudo`.
- `sudo grep '02:31:44' /var/log/fw1-2026-11-17.log`

**Answer:** `1194/udp`

### 2. How many packets from **outside** were dropped on this day? These lines have the prefix `fw1-in:`

More than five hundred knocks at one single address on one day. That is normal for the internet. No need to be afraid, but a good reason for a firewall.

- `grep -c` counts lines.
- The prefix is `fw1-in:`

**Answer:** `548`

### 3. Which **address** outside has knocked most often?

Now cut out only the address, and count equal ones. The four commands at the end are worth learning by heart: `sort | uniq -c | sort -rn | head`.

- `grep -o 'SRC=[0-9.]*'` prints only this part of each line.
- `sudo grep 'fw1-in:' /var/log/fw1-2026-11-17.log | grep -o 'SRC=[0-9.]*' | sort | uniq -c | sort -rn | head`

**Answer:** `198.51.100.223`

### 4. Another one has tried **60 different ports** within 20 seconds. A port scan! Which address?

The number of lines alone does not show a scan. What counts is how many **different** ports one address has tried.

- If you only want to look: `sudo grep '13:42' /var/log/fw1-2026-11-17.log | less`
- Or let the computer count pairs of address and port, with the long `sed` line from the lesson.

**Answer:** `203.0.113.77`

### 5. In the guest network, `10.20.30.66` did the opposite: always the same port, but one server after the other. Which **port**?

A visitor's laptop asks thirty servers in thirty seconds. It is not interested in one computer, it is looking for one service. This is how a worm spreads.

- `sudo grep 'SRC=10.20.30.66' /var/log/fw1-2026-11-17.log`
- Compare the fields `DST` and `DPT` from line to line.

**Answer:** `445`

### 6. The most important one is quiet. A computer in the **office** tries to reach the same address outside, day and night, every ten minutes. Which computer is it?

Here the direction is what matters. Packets that want to get **out** and are dropped show programs that nobody has allowed. A person does not come back every ten minutes at three o'clock in the night.

- You need the lines with `IN=eth0 OUT=eth1`. The ones with `ACK FIN` are harmless late packets, so look for `SYN`.
- `sudo grep 'IN=eth0 OUT=eth1' /var/log/fw1-2026-11-17.log | grep ' SYN ' | tail`

**Answer:** `10.20.4.57`

### 7. This computer is probably infected. Until somebody has looked at it, nothing from it may pass `fw1` any more, not even to the servers

Isolate, but do not switch off: in the memory of the computer is the evidence. The firewall can only stop what passes through it. In the office network itself, the switch would have to help.

```
sudo iptables -I FORWARD 1 -s 10.20.4.57 -j DROP
```

## Today: three tickets

### 8. Ticket 412: Paige cannot print. Repeat it on `pc2` (`nc -zv -w 2 printer1 9100`), find the line in the log, and allow **exactly this** on `fw1`

Repeat the mistake, and look at the log at the same moment. The line tells you all four facts that your rule needs: source, target, protocol, port.

```
[pc2] nc -zv -w 2 printer1 9100
sudo journalctl -k | grep DPT=9100 | tail -2
sudo iptables -I FORWARD 2 -s 10.20.4.22 -d 10.20.8.60 -p tcp --dport 9100 -m comment --comment "ticket 412" -j ACCEPT
```

### 9. Ticket 413: `app01` cannot get out, and there is **no line** in the log. Repeat it on `app01` (`nc -zv -w 2 198.51.100.10 443`), and look at the counters of the chain FORWARD. What does the **comment** of the rule say that drops silently?

No line does not mean "not guilty". The counter in the first column betrays the rule: it grows with each attempt. The person who wrote it did not think of a log.

- First repeat it on `app01`: `nc -zv -w 2 198.51.100.10 443`
- Then on `fw1`: `sudo iptables -L FORWARD -n -v --line-numbers`. Which rule with DROP has counted packets, and has nothing to do with your own rule?

**Answer:** `old scanner, 2019`

### 10. The address once belonged to another device. Nobody needs this rule any more. Remove it

The scanner has been in the bin for years. Its address was free, and somebody gave it to the new server. You can delete a rule by repeating its words. `iptables -S` prints them in the right form.

```
sudo iptables -D FORWARD -s 10.20.8.40/32 -m comment --comment "old scanner, 2019" -j DROP
[app01] nc -zv -w 2 198.51.100.10 443
```

### 11. Ticket 414: Martin cannot reach the database from `pc1`, but `fw1` lets him through. Find out who really blocks him, and repair it **there**, only for `10.20.4.21`

Martin is right: fw1 lets him through. The packet arrives, and dies at the last metre. A server can have its own firewall, and `db01` has one.

```
[db01] sudo ufw status numbered
[db01] sudo ufw allow from 10.20.4.21 to any port 5432 proto tcp
```

### 12. Dropped packets are only half of the story. Write every **new** connection to `db01`, port 5432, into the log of `fw1` as well, with the prefix `db-new: `, although it is allowed. Then test it with a connection from `pc1` or `pc2`

LOG writes and goes on, so it changes nothing for the users. With `--ctstate NEW` you get one line for each connection. If the database is ever robbed, this list is worth gold.

```
sudo iptables -I FORWARD 2 -d 10.20.8.30 -p tcp --dport 5432 -m conntrack --ctstate NEW -j LOG --log-prefix "db-new: "
[pc2] nc -zv -w 2 10.20.8.30 5432
sudo journalctl -k | grep db-new
```
