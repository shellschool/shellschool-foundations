# Port scans from both sides

## What you'll learn
- What a port scanner does, and what open, closed and filtered mean
- To use nmap for hosts, ports and versions
- Why some scans leave traces and others hardly any
- To recognise a scan in a log and in a recording
- What really helps against scans

## First the permission
A port scan knocks at many doors of a computer and writes down which ones open. It breaks nothing, but it is the first step of nearly every attack, and nobody can see from outside what you intend. In several countries a scan without permission can be punished, and providers and employers may end your contract.

So the rule is simple: scan only what is **yours**, or what the owner has allowed **in writing**. A good permission says: which addresses, when, what is not allowed, and whom you can call. Professional testers carry it with them. For practising at home, your own computers and virtual machines are fine.

## Three answers
You know them from the lab about the handshake. The scanner gives them names:

| State | What came back | Means |
|---|---|---|
| **open** | SYN-ACK | A program is waiting there |
| **closed** | RST | The computer is there, but no program on this port |
| **filtered** | nothing, or an ICMP message "prohibited" | A firewall is in between. No statement about the port behind it |

For UDP there is also `open|filtered`: silence, and nobody can say which of the two.

With `--reason`, nmap says how it knows: `syn-ack`, `reset`, `no-response`. Seen from the defender: closed ports tell a stranger that you exist. Filtered ones make the scan slow, because the scanner has to wait for each of them.

## nmap
**nmap** (network mapper) is the standard tool, since 1997. A scan has up to three steps: which computers are there, which ports are open, what is behind them.

| Command | Does |
|---|---|
| `sudo nmap -sn 10.20.4.0/24` | Finds computers, touches no ports. In your own network with ARP, otherwise with ping and others |
| `nmap web01` | The 1000 most common TCP ports |
| `nmap -p 22,80,8000-8100 web01` | Exactly these |
| `sudo nmap -p- web01` | All 65535 TCP ports |
| `nmap -sV web01` | Also asks the open ports: which program, which version? |
| `sudo nmap -sU --top-ports 20 web01` | UDP. Very slow in real life |
| `nmap -Pn web01` | Do not test first if the computer is up. For hosts that ignore pings |
| `nmap -oN result.txt web01` | Also writes the result into a file |

```
$ nmap web01
Starting Nmap 7.94SVN ( https://nmap.org ) at 2026-11-18 09:14 UTC
Nmap scan report for web01 (10.20.4.20)
Host is up (0.00012s latency).
Not shown: 997 closed tcp ports (conn-refused)
PORT     STATE    SERVICE
22/tcp   open     ssh
80/tcp   open     http
8443/tcp filtered https-alt
```

Two traps for beginners. The column SERVICE is only the usual name for this number. What is really there, only `-sV` finds out. And the default looks at 1000 ports, not at all of them. A program on port 47001 stays invisible.

This nmap runs only against the simulated network. The options are the ones of the real program, but scripts (`-sC`), and tricks to hide a scan, are left out.

## Two ways to knock
| | Connect scan, `-sT` | SYN scan, `-sS` |
|---|---|---|
| Who | every user | needs root, because it builds its own packets |
| Steps | SYN, SYN-ACK, **ACK**, then RST | SYN, SYN-ACK, **RST** |
| The service hears of it | yes, a connection was opened | no, it never came to that |
| Default | without root | with sudo |

In the SYN scan, nmap sends the SYN past the operating system. When the SYN-ACK arrives, the system does not know such a connection, and answers with RST. So the handshake stays half finished. That is why people call it "stealth scan". The name is from another time. Every firewall and every sensor sees it today.

## What the defender sees
| Place | Connect scan | SYN scan |
|---|---|---|
| Log of the service (`/var/log/auth.log` for SSH) | `Connection reset by 10.20.4.21` | nothing |
| Firewall log (`/var/log/ufw.log`) | a `[UFW BLOCK]` line for ports that are not allowed | the same |
| Recording of the network | everything | everything |

A line of the firewall log has all you need: `SRC` is the scanner, `DPT` the port, `SYN` the flag. ufw writes at most a few lines per minute, so that nobody can fill your disk with it. So ten lines may stand for a thousand attempts.

The pattern of a scan is easy to recognise: **one source, many ports, in a short time**, and mostly refused. Careful attackers knock only once every few minutes, or from many addresses. Then you need a system that collects logs for days.

From the internet, scans come all day long. Do not chase each of them. A scan **from inside** your own network is something else. It means that a computer there does something it should not, and you should look at it today.

## What helps
You cannot forbid anybody to knock. You decide what they find:

1. **Switch off** what nobody needs. A closed door cannot be broken.
2. **Listen only where it is needed.** You did this two labs ago.
3. **A firewall that says no by default**, and lets through only what is on a list. On Ubuntu:
```
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw enable
```
First allow SSH, then enable. Otherwise you lock yourself out of a server that stands somewhere else.
4. **Updates** for everything that must stay open.
5. **Scan yourself**, regularly, and compare with the last time. A new open port is a question that needs an answer.

## Walkthrough
1. `cat ~/permission.txt`
2. `sudo nmap -sn 10.20.4.0/24`
3. `nmap web01`
4. `sudo nmap -p- web01`
5. `nmap -sV -p 47001 web01`
6. `sudo nmap -p 22,23,8443 --reason web01`
7. Packet Viewer, `eth0`. Then `sudo nmap -sS -p 80 web01`
8. `nmap -sT -p 22 web01`, then in the window web01: `tail /var/log/auth.log`
9. Window web01: `sudo ufw allow 22/tcp`, `sudo ufw allow 80/tcp`, `sudo ufw enable`
10. `nmap web01`, then in the window web01: `sudo tail /var/log/ufw.log`
11. `tcpdump -n -r /srv/captures/last-night.pcap 'tcp[tcpflags] == tcp-syn'`
12. The same for this address, with `sort -u` and `wc -l`

## Further reading
- [Nmap reference guide](https://nmap.org/book/man.html)
- [Legal issues around port scanning, from the Nmap book](https://nmap.org/book/legal-issues.html)
- [NIST SP 800-115: Technical guide to information security testing](https://csrc.nist.gov/pubs/sp/800/115/final)
