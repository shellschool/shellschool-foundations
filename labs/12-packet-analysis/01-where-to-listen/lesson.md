# Where to listen, and when you may

## What you'll learn
- Why your own computer hears so little of the network
- Promiscuous mode, loopback, hub, mirror port and tap
- To choose the right place for a question
- To set up a mirror port on a switch, and to remove it
- What a permission to record must contain, and how to treat what you see

## First the permission
A recording can contain passwords, letters, the websites that somebody visited, and the hours when they work. In most countries, listening to other people's traffic without the right to do so is a crime. In the United Kingdom, for example, it is an offence under section 3 of the Investigatory Powers Act 2016, in the USA under the Wiretap Act (18 U.S.C. § 2511). Data protection laws like the GDPR come on top, because an IP address together with a time points to a person.

So before the first packet, you need a **written permission** from somebody who may give it. It says:

| Point | Example |
|---|---|
| Who records, and for what | Training, a fault, a test, an incident |
| Where | Networks and cables, by name. And what is **not** included |
| How long | First and last day |
| Storage | On which computers, who may read it, when it is deleted |
| Private content | What you do if you come across it |

At home it is simple: record your own devices. In a company, tests and recordings need a letter like the one in this lab, even for the administrator. Guests are a special case, because the company cannot agree in their name.

Three habits protect everybody. Record **as little as possible**: one computer, one port, five minutes. Keep the files where only the people in charge can read them. And delete them on the agreed day.

## What your own card hears
A **switch** learns which MAC address is behind which port. It sends a frame only to the port of the receiver. So at your desk you record:
- what your computer sends and receives
- **broadcasts**, which go to everybody: ARP questions, DHCP, some announcements
- now and then a frame for somebody else, when the switch does not know the receiver yet

Conversations between two colleagues do not pass your cable. No program can record what never arrives.

**Promiscuous mode** does not change that. Normally a network card throws away frames for other MAC addresses. In promiscuous mode it keeps them. tcpdump and the Packet Viewer switch it on. It helps only where such frames arrive: at a hub, a mirror port or a tap.

For many questions your own card is still the best place: "Why does this program on my computer not work?" It needs no switch, and no private traffic of others is in the file.

### Talking to yourself
When a program talks to another one on the same computer, the packets never reach a network card. They go through the **loopback** interface, `lo`, with the address 127.0.0.1. To see them, record on `lo`.

## Places where you hear more
| Place | How it works | Good | Not so good |
|---|---|---|---|
| **Hub** | An old box that repeats every signal on all ports | Everybody hears everything | Slow, long out of use. Good to know, because Wi-Fi works in a similar way |
| **Mirror port** | A setting of the switch: copy everything of port A to port B. Other names: SPAN, port mirroring | No new hardware, set up in a minute | Copies are dropped when there is too much traffic. Needs access to the switch |
| **Tap** | A box in the cable that gives a copy to a second line | Complete, independent of the switch, cannot be reached over the network | Costs money, and the cable must be unplugged once |
| **On the server itself** | tcpdump on the server | Sees what the server sees, without switch | You need an account there, and it takes disk space |

The computer behind a mirror port or a tap is called a **sensor**. It has one card for logging in, and one or more cards that only listen. Those have **no IP address**, so nobody can talk to them.

In this lab, the tap looks like a hub in the picture, because it copies the signal in the same way. A real tap lets nothing in from the monitoring side.

## A mirror port on the switch
On switches with the usual command line, a **monitor session** has sources and one destination:

```
sw1> enable
sw1# configure terminal
sw1(config)# monitor session 1 source interface Gi0/2
sw1(config)# monitor session 1 destination interface Gi0/8
sw1(config)# end
sw1# show monitor session 1
```

By default both directions are copied, what comes in and what goes out. `rx` or `tx` behind the source limits it to one. You can name several sources, but remember: they all have to fit through one port. Four busy lines of 1 Gbit/s do not fit into one.

`no monitor session 1` removes the session. **Always do that at the end.** A forgotten mirror port is a hole: whoever plugs in there reads along. Attackers know this, too. MITRE ATT&CK lists the technique as "Network Sniffing" (T1040).

## The place decides what you see
Think of the question first, then of the place.

| Question | Place |
|---|---|
| Why does this one computer have trouble? | On this computer, or mirror its port |
| Who uses this server? | On the server, or mirror its port |
| What leaves the company? | Mirror the port to the router: everything for the internet passes there |
| Which computer inside has opened this connection? | **Inside** of the router |

The last line is important. The router replaces the private addresses by its own public one (NAT). Outside of the router, all connections come from the same address. A tap between router and provider shows you what really leaves the house, but not who it was. For that you must listen inside.

Listening at the router has a gap, too: what two computers in the office say to each other never gets there. No single place sees everything.

## Walkthrough
1. `cat permission.txt`
2. The line that begins with Not
3. Packet Viewer: double-click eth0. Then `curl http://web01/` in the terminal
4. Filter `http && ip.addr == 10.20.4.42`, and wait a little
5. Capture > Options, double-click Loopback: lo. Then `curl http://localhost:8080/`
6. Window old1: the command from the task
7. Window sw1: `enable`, `configure terminal`, then the two lines
8. Window sensor: `sudo tcpdump -n -i eth1 -c 6 host 10.20.4.42`
9. The line with HTTP: GET
10. `no monitor session 1`, then source Gi0/1 and destination Gi0/8
11. Network Lab: tool Cable, click sensor, then tap1
12. Window sensor: `sudo tcpdump -n -i eth2 -c 6 host 203.0.113.20`
13. Window sw1: `no monitor session 1` in configuration mode

## Further reading
- [NIST SP 800-86, Guide to Integrating Forensic Techniques into Incident Response, chapter 6](https://csrc.nist.gov/pubs/sp/800/86/final)
- [Wireshark Wiki: Ethernet capture setup](https://wiki.wireshark.org/CaptureSetup/Ethernet)
- [MITRE ATT&CK T1040: Network Sniffing](https://attack.mitre.org/techniques/T1040/)
- [Investigatory Powers Act 2016, section 3](https://www.legislation.gov.uk/ukpga/2016/25/section/3)
