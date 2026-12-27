# Reading firewall logs

## What you'll learn
- What every field of a log line means
- To count, sort and compare with a few commands
- To recognise a scan, a sweep and a beacon
- To find out which device really blocks a connection
- What is worth a line in the log, and what is not

## One line, field by field
```
Nov 17 02:31:44 fw1 kernel: fw1-in: IN=eth1 OUT= MAC=... SRC=192.0.2.45 DST=203.0.113.2 LEN=68 ... TTL=51 ID=4711 PROTO=UDP SPT=40112 DPT=1194 LEN=48
```

| Field | Meaning |
|---|---|
| `Nov 17 02:31:44 fw1` | when, and on which computer. Is its clock right (module 11)? |
| `fw1-in: ` | the prefix. The person who wrote the rule has chosen it |
| `IN=eth1` | the card where the packet came in |
| `OUT=` | the card where it wanted to go out. Empty: it was for the firewall itself |
| `MAC=` | the hardware addresses: target, sender (the last router!), type |
| `SRC`, `DST` | from, to |
| `LEN`, `TTL`, `ID` | size, hops that are left, number of the packet |
| `PROTO` | TCP, UDP, ICMP |
| `SPT`, `DPT` | source port, destination port |
| `SYN`, `ACK FIN` ... | flags of TCP |

Good prefixes tell you the rule. If all rules write `DROP`, you have to guess.

Other firewalls write other lines, but always the same facts: time, action, from, to, ports, protocol, rule.

## Counting and sorting
A log with a thousand lines is not read, it is counted. This chain of commands answers most questions:

```
grep 'fw1-in:' log | grep -o 'SRC=[0-9.]*' | sort | uniq -c | sort -rn | head
```

| Part | Does |
|---|---|
| `grep 'fw1-in:'` | only the lines that you want |
| `grep -o 'SRC=[0-9.]*'` | only the address of each line |
| `sort \| uniq -c` | count equal ones |
| `sort -rn \| head` | the biggest first |

With `DPT=[0-9]*` you get the favourite ports, with `DST=` the favourite targets. For pairs, `sed` cuts out two fields:

```
sed 's/.*SRC=\([0-9.]*\).*DPT=\([0-9]*\).*/\1 \2/' log | sort -u | cut -d' ' -f1 | uniq -c | sort -rn | head
```

This counts **how many different ports** each address has tried. Read it from left to right: address and port, each pair only once, then count the addresses.

## Five patterns
| Pattern | In the log | What it means |
|---|---|---|
| **Noise** | many sources, few tries each, ports such as 23, 22, 445 | the background of the internet. Machines search all addresses, day and night |
| **Brute force** | one source, one port, hundreds of times | somebody tries passwords. If the port is closed, it is harmless |
| **Port scan** | one source, one target, many ports, in seconds | somebody is interested in this computer |
| **Sweep** | one source, one port, many targets | somebody looks for a certain service. Inside a network, port 445 is typical for malware that spreads |
| **Beacon** | one source **inside**, one target outside, in regular intervals | a program calls home. Perhaps an update, perhaps a malicious program that waits for orders |

The direction decides how serious it is. From outside to inside, the firewall has done its work, and you can go on. From **inside to outside**, or from one inside network to another, something is already there. Then the question is not "how do I block it?", but "what is this computer doing?".

And one harmless thing that looks strange: packets with `ACK FIN` or `RST`, but without `SYN`. They are late farewells of connections that the firewall has already forgotten. Many firewalls log them, and beginners get a fright. A new connection always begins with `SYN` alone.

If you find an infected computer: isolate it, but do not switch it off and do not delete anything. Others will want to look at it (module 30). Its first beacon in the log tells you since when it has been infected.

## Is it the firewall?
"The firewall blocks me" is the most frequent sentence in this job. Often it is wrong. Work along the way of the packet:

1. **Repeat it**, while you are watching. `nc -zv -w 2 host port` is enough. Timeout means that somebody drops, or that the target does not exist. "Refused" means that the packet has arrived, but no program is waiting, or that somebody rejects it.
2. **Look into the log** of the firewall, at this moment: `sudo journalctl -k | grep SRC=...`
3. **No line? Look at the counters.** A rule can drop without writing. Note the numbers, repeat the attempt, and see which counter has grown.
4. **Look at both cards** with `tcpdump`. The packet comes in and does not go out: it is this firewall. It goes out and no answer comes: look further on.
5. **Look at the target.** Is the program running (`ss -tln`)? On which address does it listen? Does the server have **its own** firewall? There, too, stands a log: `/var/log/ufw.log`.

Then allow exactly what is needed: source, target, protocol, port. Not "everything from Paige". And write a comment with the number of the ticket, so that the next person knows why.

Old rules are a danger of their own. An address is given to a new device, and suddenly a rule from 2019 counts for it. Go through the list once a year. Counters that have been at zero for months show the candidates.

## What to write down
| Log it | Do not log it |
|---|---|
| what the default drops, with a limit per minute | every single packet |
| dropped packets from **inside** | broadcasts and other known noise |
| new connections to important servers, **also allowed ones** | every visit of the public web page (the web server does that) |
| every change of the rules | |

The allowed connections are the evidence. When a server was broken into, nobody asks which packets were dropped. The question is who got in, and when.

```
iptables -I FORWARD -d 10.20.8.30 -p tcp --dport 5432 -m conntrack --ctstate NEW -j LOG --log-prefix "db-new: "
```

`NEW` is important: one line per connection, not one per packet. LOG does not decide anything, so the packet goes on to the next rule.

Send the logs to another server (module 11). An attacker who takes over the firewall deletes its log first. And think of privacy: such logs show who has done what and when. In many countries there are rules for how long you may keep them.

## Walkthrough
1. `sudo grep '02:31:44' /var/log/fw1-2026-11-17.log`
2. `sudo grep -c 'fw1-in:' ...`
3. `SRC=` with `sort | uniq -c | sort -rn | head`
4. Address and port with `sed`, `sort -u`, then count
5. `sudo grep 'SRC=10.20.30.66' ...`
6. `sudo grep 'IN=eth0 OUT=eth1' ... | grep ' SYN '`, count `SRC=`
7. `sudo iptables -I FORWARD 1 -s 10.20.4.57 -j DROP`
8. On `pc2`: `nc -zv -w 2 printer1 9100`, then `sudo iptables -I FORWARD 2 -s 10.20.4.22 -d 10.20.8.60 -p tcp --dport 9100 -j ACCEPT`
9. On `app01`: `nc -zv -w 2 198.51.100.10 443`, then the counters
10. `sudo iptables -D FORWARD ...` with the words of the rule
11. On `db01`: `sudo ufw allow from 10.20.4.21 to any port 5432 proto tcp`
12. The rule with `LOG` and `db-new: `, then a test

## Further reading
- [NIST SP 800-92: Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final)
- [MITRE ATT&CK T1046: Network Service Discovery](https://attack.mitre.org/techniques/T1046/)
- [MITRE ATT&CK T1071: Application Layer Protocol, how malware calls home](https://attack.mitre.org/techniques/T1071/)
