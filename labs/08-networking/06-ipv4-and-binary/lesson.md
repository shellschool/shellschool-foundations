# IPv4 addresses and binary

## What you'll learn
- How an IP address is built
- How to change numbers between decimal and binary
- Which addresses are private, and which are special
- Why the internet sees another address than your computer shows

## An address is a number
An IPv4 address such as `10.20.4.21` is really one long number with **32 bits**. Nobody can read 32 zeros and ones, so they are cut into four groups of 8 bits. Each group is written as a normal number, with dots between them:

| 10 | 20 | 4 | 21 |
|---|---|---|---|
| 00001010 | 00010100 | 00000100 | 00010101 |

Eight bits are also called a **byte** or an **octet**. The smallest one is 0 (all bits off), and the largest is 255 (all bits on). So no part of an address can be larger than 255, and there are always exactly four parts.

32 bits give 4,294,967,296 addresses, about 4.3 billion. In 1981 that seemed endless. Today there are more devices than that. The central supply was empty in 2011.

## Binary in five minutes
In a decimal number, each place is worth ten times more than the one to its right. In a binary number, each place is worth **twice** as much:

| 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |

**From binary to decimal**: add the places where a 1 stands. 128 + 64 = 192.

**From decimal to binary**: begin on the left. Does the place fit into the number? Then write a 1, and subtract it. Otherwise write a 0. Example with 172:

1. 128 fits: **1**, 44 is left
2. 64 does not fit: **0**
3. 32 fits: **1**, 12 is left
4. 16 does not fit: **0**
5. 8 fits: **1**, 4 is left
6. 4 fits: **1**, 0 is left
7. 2 and 1: **0**, **0**

172 is `10101100`.

A few numbers come back all the time, because they begin with ones only: 128, 192, 224, 240, 248, 252, 254, 255. You meet them again as masks in the next lab.

In the **Subnet Bench**, every bit is a switch. The tab **Practice** asks you as long as you like.

## Private and public addresses
A **public** address exists only once in the whole world. A **private** address may be used by everybody inside their own network, again and again. Routers on the internet do not pass private addresses on. Three ranges are reserved for this (RFC 1918):

| Range | From | To | Often found in |
|---|---|---|---|
| `10.0.0.0/8` | 10.0.0.0 | 10.255.255.255 | Companies |
| `172.16.0.0/12` | 172.16.0.0 | 172.31.255.255 | Companies, containers |
| `192.168.0.0/16` | 192.168.0.0 | 192.168.255.255 | Homes |

The middle one is a trap: 172.31 is private, 172.32 is not.

## Special addresses
| Address | Meaning |
|---|---|
| `127.0.0.1`, and all of 127.0.0.0/8 | **Loopback**: the computer itself. Never leaves it |
| `169.254.0.0/16` | **Link-local**: chosen by the device itself when no DHCP server answers |
| `0.0.0.0` | "No address yet", or "all my addresses" when a program listens |
| `255.255.255.255` | Everybody in this network (broadcast) |
| `224.0.0.0` to `239.255.255.255` | Groups (multicast) |
| `100.64.0.0/10` | Between a provider and its customers |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` | Only for examples. All "internet" addresses in this course come from here |

An address in 169.254 is a good hint when you look for a fault: the device asked for an address, and nobody answered.

(The three example ranges are reserved, so they are not really public. In this lab they play the role of public addresses.)

## NAT: many behind one
The office has many devices and only one public address. When a packet leaves, the router replaces the private sender address with its own public one, and remembers who has asked. When the answer comes back, it puts the private address in again. This is **NAT**, network address translation.

So two answers to the question "what is my address?" are correct:

```
$ ip -br a                          the address inside
$ curl http://whoami.example/       the address that the internet sees
```

For security this means: in the log of a web server, a whole office can hide behind one address. And NAT is not a firewall. It hides devices, but it does not decide what is allowed.

## Walkthrough
1. In the Subnet Bench, click bits of the first number until it says 192
2. 128 + 64 = 192: 11000000
3. 255
4. Tab Practice, "Binary to number", three right answers
5. Tab Practice, "Number to binary", three right answers
6. `cat ~/labels.txt`: 10.20.**256**.7
7. `cat ~/visitors.txt`: 203.0.113.77
8. `ping -c 1 127.0.0.1`
9. Network Lab, scanner1: 169.254
10. `curl http://whoami.example/`: 203.0.113.2
11. r1
12. 2 to the power of 32: about 4.3 billion

## Further reading
- [RFC 791, Internet Protocol](https://www.rfc-editor.org/rfc/rfc791)
- [RFC 1918, Address Allocation for Private Internets](https://www.rfc-editor.org/rfc/rfc1918)
- [IANA, special-purpose IPv4 addresses](https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml)
