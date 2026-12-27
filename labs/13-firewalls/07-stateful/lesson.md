# The memory of a firewall

## What you'll learn
- Why a rule for single packets is not enough
- To read the table of known connections
- The states NEW, ESTABLISHED, RELATED and INVALID
- Why FTP needs help
- What happens when the memory is too short, or full

## Without memory
The first firewalls looked at each packet alone. Such a filter is called **stateless**. An access list on a router (module 10) often still works like this.

The trouble is the answers. If the office may open web pages, then packets must also come back from the web servers. A stateless filter can only describe them by their looks:

```
from the servers, source port 80, to the office: allow
```

But the source port is chosen by the **sender**. Whoever controls a server can start any connection from port 80, and this rule lets it in:

```
$ sudo nc -p 80 -v pc1 22
```

So the rule for the answers was a door in the wrong direction. Checking the ACK flag as well helps only a little, because the sender sets this flag, too.

## The table of connections
A **stateful** firewall remembers who has begun a conversation. In Linux this is called **connection tracking**, or conntrack. Everything that passes makes an entry:

```
$ sudo conntrack -L
tcp      6 431995 ESTABLISHED src=10.20.4.22 dst=10.20.8.20 sport=40112 dport=5432 src=10.20.8.20 dst=10.20.4.22 sport=5432 dport=40112 [ASSURED] mark=0 use=1
udp      17 27 src=10.20.4.21 dst=10.20.8.20 sport=51813 dport=514 [UNREPLIED] src=10.20.8.20 dst=10.20.4.21 sport=514 dport=51813 mark=0 use=1
```

| Part | Meaning |
|---|---|
| `tcp 6` | protocol, by name and number |
| `431995` | so many seconds until the entry is forgotten |
| `ESTABLISHED` | the state of the TCP connection |
| first `src` ... `dport` | the packet that began it |
| second `src` ... `dport` | how the answer must look |
| `[UNREPLIED]` | nobody has answered yet |
| `[ASSURED]` | traffic in both directions. Such entries are not thrown away early |

The second half is the clever part. When a packet arrives, the kernel compares it with both halves. If it looks like an expected answer, it belongs to this connection. With NAT, the two halves differ, and this is how translation works (lab 8).

| Command | Shows |
|---|---|
| `sudo conntrack -L -p tcp --dport 22` | only these entries |
| `sudo conntrack -L -s 10.20.4.22` | begun by this address |
| `sudo conntrack -C` | how many there are |
| `sudo conntrack -E` | every change, live. Ctrl+C ends it |
| `sudo conntrack -D -s 10.20.4.22` | deletes entries |

UDP and ping have no connections, but they have questions and answers. So they get entries as well, only with a short life.

## The four states
For each packet, the table gives one word, which you can use in rules:

| State | The packet ... |
|---|---|
| `NEW` | begins something that the table does not know |
| `ESTABLISHED` | belongs to a connection in which both sides have spoken |
| `RELATED` | is new, but belongs to a known connection |
| `INVALID` | fits nothing, and cannot begin anything either |

With them, one rule covers all answers of all services, in all directions:

```
iptables -A FORWARD -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
```

Everything else describes only who may **begin**.

This rule normally stands at the top, because nearly all packets fit it. That has a consequence: a new ban further down does **not** touch running connections. If a computer has a virus, you want both: a ban above this rule, and an end for what is already open.

```
sudo iptables -I FORWARD 1 -s 10.20.4.22 -j DROP
sudo conntrack -D -s 10.20.4.22
```

**INVALID** packets come from broken programs, from connections that the firewall has forgotten, and from port scans. An ACK scan (module 9) sends an ACK without a connection. The target answers with a reset, and the attacker knows that the firewall lets packets through.

Linux is generous here: an ACK that it does not know counts as the middle of an old connection, and it makes a new entry. This is meant for the time after a restart of the firewall. The setting `nf_conntrack_tcp_loose = 0` switches it off. Then only a SYN can begin a connection, and everything else is INVALID and can be dropped.

## Helpers for difficult protocols
FTP uses two connections (module 11). The first one, to port 21, carries the commands. For each file, the server names another port, and the client connects to that. A firewall that knows only port 21 blocks the second connection: login works, listing files hangs.

A **helper** reads the commands on port 21. When it sees the number of the port, it writes an **expectation**: one connection to exactly this port is allowed, and it counts as RELATED.

```
iptables -t raw -A PREROUTING -p tcp --dport 21 -j CT --helper ftp
```

Old kernels did this by themselves. New ones do not, for good reasons: a helper trusts what it reads, and a clever attacker can write commands that open a port. So switch it on only for the servers that need it. And it is blind when the connection is encrypted, as in FTPS. The best answer is SFTP, which needs only port 22.

## Timeouts
Entries that nobody uses must go, or the table grows for ever. The defaults:

| Entry | Seconds |
|---|---|
| TCP, established | 432000 (five days) |
| TCP, first packet sent | 120 |
| TCP, being closed | 120 and less |
| UDP, one direction | 30 |
| UDP, both directions | 120 |
| ICMP | 30 |

They are kernel settings, for example `net.netfilter.nf_conntrack_tcp_timeout_established`. `sudo sysctl -w NAME=VALUE` changes one until the next start. For good, write it into a file such as `/etc/sysctl.d/60-conntrack.conf`, and load it with `sudo sysctl --system`.

Too long wastes memory. Too short cuts silent connections: somebody leaves an SSH window open during lunch, and after it nothing works any more, without an error message. Many company firewalls forget after one hour. Then the programs must send a sign of life, for example with `ServerAliveInterval 60` in the SSH configuration.

## A full table
The table has a size, `net.netfilter.nf_conntrack_max`. When it is full, the kernel drops every packet that would need a new entry, and writes:

```
nf_conntrack: nf_conntrack: table full, dropping packet
```

People who are connected notice nothing, new ones do not get through. This happens by accident, when a server becomes popular, and on purpose, when somebody opens as many connections as possible (**flooding**, module 9).

1. Read the log. The message is clear, but you must know where to look.
2. Give the table more room: `sudo sysctl -w net.netfilter.nf_conntrack_max=65536`. One entry needs about 300 bytes.
3. Find out who it is. This line counts the entries per sender:

```
sudo conntrack -L 2>/dev/null | grep -o 'src=[0-9.]*' | sort | uniq -c | sort -n | tail
```

4. Limit the source. `connlimit` counts open connections:

```
iptables -I FORWARD 1 -s 10.20.30.0/24 -p tcp --dport 80 -m connlimit --connlimit-above 20 --connlimit-mask 24 -j DROP
```

`--connlimit-mask 32` counts for each address, `24` for a whole network together. The second one is needed when the sender uses many false addresses of his network.

## Walkthrough
1. `sudo conntrack -L`: the line with `src=10.20.4.22`
2. On `web01`: `sudo nc -v -w 2 -p 80 pc1 22`
3. Add a rule with ESTABLISHED,RELATED at the top, delete both rules with `--sports` and `--sport`
4. On `pc1`: `echo test | nc -u -w 1 web01 514`, then `sudo conntrack -L -p udp`
5. `sudo iptables -I FORWARD 1 -s 10.20.4.22 -j DROP` and `sudo conntrack -D -s 10.20.4.22`
6. On `guest1`: `sudo nmap -Pn -sA -p 80 web01`
7. `sudo sysctl -w net.netfilter.nf_conntrack_tcp_loose=0`, and a rule for INVALID at the top. Scan again
8. `sudo iptables -t raw -A PREROUTING -p tcp --dport 21 -j CT --helper ftp`, then the `curl` again
9. `sysctl net.netfilter.nf_conntrack_tcp_timeout_established`
10. A file in `/etc/sysctl.d/`, then `sudo sysctl --system`
11. `sudo journalctl -k | tail` and `sysctl net.netfilter.nf_conntrack_max`
12. `sudo sysctl -w net.netfilter.nf_conntrack_max=65536`
13. A rule with `connlimit` at the top

## Further reading
- [conntrack-tools: the user manual](https://conntrack-tools.netfilter.org/manual.html)
- [Linux kernel: settings of nf_conntrack](https://www.kernel.org/doc/html/latest/networking/nf_conntrack-sysctl.html)
- [Secure use of iptables and connection tracking helpers](https://home.regit.org/netfilter-en/secure-use-of-helpers/)
