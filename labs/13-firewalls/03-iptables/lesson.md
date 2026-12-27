# iptables: rules by hand

## What you'll learn
- Which way a packet takes through Linux, and where a rule can stop it
- To write, order, change and delete rules
- To forbid everything that is not allowed, without locking yourself out
- To see in the log what was dropped
- To save the rules, and to do the same for IPv6

## Tables and chains
The packet filter is part of the Linux kernel. It is called **netfilter**. `iptables` is the program with which you give it rules.

Rules stand in **chains**. A chain is a list that is read from top to bottom. The kernel has five of them, at five points on the way of a packet:

| Chain | Which packets? |
|---|---|
| `PREROUTING` | everything that comes in, before Linux decides where it goes |
| `INPUT` | packets for this computer itself |
| `FORWARD` | packets that only pass through, on a router or firewall |
| `OUTPUT` | packets that programs on this computer send |
| `POSTROUTING` | everything that goes out, at the very end |

So a packet for a program on this server meets `PREROUTING` and `INPUT`. A packet that passes through meets `PREROUTING`, `FORWARD` and `POSTROUTING`, but never `INPUT`. This is the most common mistake: a rule in the wrong chain does nothing.

A **table** is a group of chains for one job:

| Table | Job | Chains |
|---|---|---|
| `filter` | allow and forbid. The table without `-t` | INPUT, FORWARD, OUTPUT |
| `nat` | change addresses and ports (lab 8) | PREROUTING, INPUT, OUTPUT, POSTROUTING |
| `mangle` | change other fields, set marks | all five |
| `raw` | before the connection table, for exceptions | PREROUTING, OUTPUT |

Always read rules with numbers and counters:

```
$ sudo iptables -L -n -v --line-numbers
Chain INPUT (policy DROP 14 packets, 728 bytes)
num   pkts bytes target     prot opt in     out     source               destination
1       12  1204 ACCEPT     0    --  lo     *       0.0.0.0/0            0.0.0.0/0
2      418 51830 ACCEPT     0    --  *      *       0.0.0.0/0            0.0.0.0/0            ctstate RELATED,ESTABLISHED
3        3   156 ACCEPT     6    --  *      *       10.20.4.0/24         0.0.0.0/0            tcp dpt:22
```

`-n` shows numbers and is fast. Without `-v` you do not see the cards, and rule 1 looks as if it allowed everything to everybody. `sudo iptables -S` prints the same rules as commands. Protocol 0 means all, 6 is TCP, 17 is UDP, 1 is ICMP.

## Writing a rule
```
iptables -A INPUT -s 10.20.4.0/24 -p tcp --dport 22 -j ACCEPT
         ───┬────  ──────────────┬──────────────────  ───┬────
        where to put it        match                  target
```

| Command | Effect |
|---|---|
| `-A INPUT ...` | append: add the rule at the end |
| `-I INPUT 1 ...` | insert it as rule 1, at the top |
| `-R INPUT 3 ...` | replace rule 3 |
| `-D INPUT 3` | delete rule 3. The others move up! |
| `-D INPUT -s ... -j ACCEPT` | delete the rule with exactly these words |
| `-F INPUT` | flush: delete all rules of the chain |
| `-P INPUT DROP` | the policy |
| `-Z` | set the counters to zero |

| Match | Fits |
|---|---|
| `-p tcp`, `-p udp`, `-p icmp` | the protocol |
| `--dport 22`, `--sport 53` | destination or source port, only after `-p tcp` or `-p udp` |
| `--dport 6000:6010` | a range |
| `-m multiport --dports 80,443` | several ports in one rule |
| `-s 10.20.4.0/24`, `-d 10.20.8.20` | source and destination address |
| `-i eth0`, `-o eth1` | the card where the packet comes in or goes out |
| `-p icmp --icmp-type echo-request` | the question of `ping` |
| `-m conntrack --ctstate NEW` | the state of the connection |
| `-m limit --limit 5/min` | only so often |
| `-m comment --comment "why"` | a note for the next person |
| `!` in front | the opposite: `! -i eth0` |

All matches of a rule must fit. "Or" needs two rules.

| Target | What happens |
|---|---|
| `ACCEPT` | the packet may go on |
| `DROP` | it disappears without a word |
| `REJECT` | it is refused, and the sender is told |
| `LOG` | a line in the log, then **the next rule** |
| `RETURN` | back to the chain from which it came |
| your own chain | go on reading there |

## The first two rules
```
iptables -A INPUT -i lo -j ACCEPT
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
```

`lo` is the computer talking to itself. Many programs need that.

The second rule is the heart of a modern firewall. Linux remembers all connections (**connection tracking**, lab 7). `ESTABLISHED` is a packet of a connection in which both sides have already spoken. `RELATED` is something new that belongs to a known connection, such as an ICMP error message. With this rule, you only have to write down who may **begin** a conversation. All answers pass by themselves. It stands near the top, because nearly all packets fit it.

## First rule that fits
The rules are read in order, and the first one with ACCEPT, DROP or REJECT decides. So:

- Exceptions stand before the general rule.
- `-A` puts a new rule at the end. If a rule above already decides, yours is never reached. Then you need `-I`.
- A rule with a counter that stays at 0 is either not needed, or something above it takes its packets.

If no rule fits, the **policy** decides. There are two styles:

| Style | Policy | Rules say |
|---|---|---|
| allow list, default deny | DROP | what is allowed |
| block list, default allow | ACCEPT | what is forbidden |

Only the first one is safe, because you cannot know every bad thing in advance. What you forgot is closed, somebody calls you, and you open it. With the second style, what you forgot is open, and nobody calls.

**The order of work over SSH:** first the rule for known connections, then the rule for SSH, then test it, and only then the policy. In the other order you cut off your own session. People who work far away from the server also use `iptables-apply` (not in this lab): it loads new rules, asks "can you still reach me?", and goes back to the old ones if nobody answers.

## DROP or REJECT
| | `DROP` | `REJECT` |
|---|---|---|
| The other side sees | nothing, and waits until its time is up | an answer at once |
| `nc` says | timed out | connection refused |
| A port scan says | filtered | closed, or filtered |
| Good for | the internet | your own network |

Inside a company, REJECT saves everybody time: the program reports the error at once. For TCP, `--reject-with tcp-reset` is the most natural answer, because a closed port answers in the same way. Without this option, the sender gets an ICMP message "port unreachable".

## Own chains and the log
`LOG` is a target, too, but it does not end the way of the packet. So you need two rules, and it is handy to put them into a chain of your own:

```
iptables -N LOGDROP
iptables -A LOGDROP -m limit --limit 5/min -j LOG --log-prefix "web01-drop: "
iptables -A LOGDROP -j DROP
iptables -A INPUT -j LOGDROP
```

`-j LOGDROP` jumps there. Without the limit, somebody could fill your disk with packets. The space at the end of the prefix belongs there, or it sticks to the next word.

The lines are messages of the kernel. Read them with `sudo journalctl -k`, `sudo dmesg`, or in `/var/log/syslog`:

```
web01-drop: IN=eth0 OUT= MAC=... SRC=10.20.30.66 DST=10.20.8.20 LEN=60 ... PROTO=TCP SPT=41044 DPT=3389 ... SYN
```

| Field | Meaning |
|---|---|
| `IN`, `OUT` | the card. An empty `OUT` means: for this computer |
| `SRC`, `DST` | from, to |
| `SPT`, `DPT` | source port, destination port |
| `SYN` | the first packet of a TCP connection |

## IPv6 is a second firewall
`iptables` looks **only at IPv4**. For IPv6 there is `ip6tables`, with the same words and its own chains. A server with a perfect IPv4 firewall and an open IPv6 side is a common finding in security tests.

One thing is different. IPv6 needs ICMPv6 for its daily work: it replaces ARP, and it finds routers. So always allow `-p icmpv6`, or IPv6 stops working after a short time.

```
ip6tables -A INPUT -i lo -j ACCEPT
ip6tables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
ip6tables -A INPUT -p icmpv6 -j ACCEPT
```

## Saving the rules
Rules live in the memory of the kernel. After a restart they are gone. On Ubuntu and Debian, the package `iptables-persistent` keeps them:

| Command | Effect |
|---|---|
| `sudo netfilter-persistent save` | writes `/etc/iptables/rules.v4` and `rules.v6` |
| `sudo iptables-save > backup.txt` | prints all rules, for a copy |
| `sudo iptables-restore < backup.txt` | loads a file, all rules at once or none |

Make a copy before each change. Loading a whole file is also safer than fifty single commands: there is no moment with half a firewall.

Two more facts for real life. Today `iptables` on most systems is only a different front door to **nftables** (lab 4), which is why `iptables -V` says `nf_tables`. And if a server runs `ufw`, `firewalld` or Docker, these programs write rules, too. Decide for one tool, and do not mix them.

## Walkthrough
1. `sudo iptables -L -n -v`: the word behind `policy`
2. The same list: look behind `dpt:`
3. `sudo iptables -D INPUT 1`
4. `sudo iptables -A INPUT -i lo -j ACCEPT` and the rule for ESTABLISHED,RELATED
5. `sudo iptables -A INPUT -s 10.20.4.0/24 -p tcp --dport 22 -j ACCEPT`
6. `sudo iptables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT`
7. `sudo iptables -A INPUT -p icmp --icmp-type echo-request -j ACCEPT`
8. `sudo iptables -P INPUT DROP`
9. `sudo iptables -A INPUT -s 10.20.4.0/24 -p tcp -j REJECT --reject-with tcp-reset`
10. `-N LOGDROP`, two rules in it, and `-A INPUT -j LOGDROP`
11. `sudo journalctl -k`: the number behind `DPT=`
12. `sudo iptables -I INPUT 1 -s 10.20.30.66 -j DROP`
13. The same rules with `ip6tables`, plus `-p icmpv6`, then the policy
14. `sudo netfilter-persistent save`, `sudo reboot`

## Further reading
- [iptables(8), the manual](https://man7.org/linux/man-pages/man8/iptables.8.html)
- [iptables-extensions(8): all matches and targets](https://man7.org/linux/man-pages/man8/iptables-extensions.8.html)
- [NIST SP 800-41: Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
