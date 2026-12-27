# NAT and port forwarding

## What you'll learn
- The three kinds of translation in Linux, and where they happen
- To let a whole office out, and one service in
- Which rule sees which address
- To reach a server inside by its public address
- What NAT does not do

## Three ways to translate
You know the idea from module 10: private addresses mean nothing on the internet, so a router replaces them. On a Linux firewall, the rules for this stand in the table `nat`.

| Target | Changes | Chain | For |
|---|---|---|---|
| `MASQUERADE` | the source, to the address of the outgoing card | POSTROUTING | an office behind a line whose address may change |
| `SNAT --to-source A` | the source, to an address that you name | POSTROUTING | a fixed address, or several of them |
| `DNAT --to-destination A:P` | the destination | PREROUTING | port forwarding: from outside to a server inside |
| `REDIRECT --to-ports P` | the destination, to this computer itself | PREROUTING | send web traffic to a proxy on the firewall |

```
iptables -t nat -A POSTROUTING -s 10.20.4.0/24 -o eth1 -j MASQUERADE
iptables -t nat -A POSTROUTING -s 10.20.8.0/24 -o eth1 -j SNAT --to-source 203.0.113.3
iptables -t nat -A PREROUTING -d 203.0.113.2 -p tcp --dport 8080 -j DNAT --to-destination 10.20.8.20:80
```

Always write `-o eth1` in the rules for the source. Without it, you also translate what comes in, and every visitor in your logs has the address of the firewall.

Two things must be there as well: the computer must pass on packets at all (`net.ipv4.ip_forward = 1`), and the filter must allow it.

`tcpdump` on both cards is the best way to find a mistake. On `eth0` you see the packet before the translation, on `eth1` after it.

## One entry, two halves
Only the **first** packet of a connection asks the rules in the table `nat`. The result is written into the connection table (lab 7), and all other packets follow it:

```
tcp 6 431999 ESTABLISHED src=10.20.4.21 dst=198.51.100.10 sport=40112 dport=80 src=198.51.100.10 dst=203.0.113.2 sport=80 dport=40112 [ASSURED]
```

The first half is the packet from inside. The second half is the answer that the firewall expects: it will be sent to `203.0.113.2`. When it comes, the kernel finds the entry and puts `10.20.4.21` back in.

That has three consequences:

- You never write rules for the way back.
- The counters of nat rules count connections, not packets.
- If you change a nat rule, running connections keep the old translation until their entry is gone (`conntrack -D`).

`sudo conntrack -L -n` lists only entries with a changed source, `-g` those with a changed destination.

## The way through the firewall
The order decides which address a rule sees:

```
packet in → PREROUTING (DNAT) → where does it go? → FORWARD (filter) → POSTROUTING (SNAT) → out
```

| Chain | A packet from outside to port 8080 looks like this |
|---|---|
| PREROUTING, before DNAT | from 203.0.113.130 to **203.0.113.2, port 8080** |
| FORWARD | from 203.0.113.130 to **10.20.8.20, port 80** |
| POSTROUTING | the same |

So the filter rule names the **inside** address and the **inside** port:

```
iptables -A FORWARD -i eth1 -d 10.20.8.20 -p tcp --dport 80 -j ACCEPT
```

This is the most common mistake with port forwarding: the rule names 8080, and nothing works.

You can also say it in a more general way. `-m conntrack --ctstate DNAT` fits every packet whose destination was translated. Then one filter rule is enough for all forwarded ports, and somebody who sends packets directly to the inside address does not fit.

The web server sees the real address of the visitor, because DNAT leaves the source alone. That is important: logs, blocks and statistics depend on it.

## Hairpin NAT
A colleague types the public address of your own server while he is sitting in the office. The packet does not come in through `eth1`, so a rule with `-i eth1` does not fit. Ask for the destination instead: `-d 203.0.113.2`.

If the client stands in the **same network** as the server, there is a second trap:

1. app01 (10.20.8.40) asks 203.0.113.2.
2. The firewall changes the destination to 10.20.8.20 and sends the packet back into the same network.
3. web01 sees the source 10.20.8.40, a neighbour, and answers **directly**.
4. app01 gets an answer from 10.20.8.20, but it has asked 203.0.113.2. It refuses the packet.

The packet has to go in and out by the same card, like a hairpin. The cure is to translate the source as well, so that the answer comes back to the firewall:

```
iptables -t nat -A POSTROUTING -s 10.20.8.0/24 -d 10.20.8.20 -p tcp --dport 80 -j MASQUERADE
```

The price: web01 sees the address of the firewall for these clients. Many companies avoid all this with **split DNS**: inside, the name of the server leads directly to its private address.

## NAT is not a firewall
You hear it often: "We are safe, we are behind NAT". It is wrong, for four reasons.

| Reason | |
|---|---|
| NAT does not judge | It only knows how to translate. A packet that arrives with the private address as its destination needs no translation, and is passed on |
| Everything gets out | A malicious program calls home, and NAT helps it |
| A forwarded port is open | for the whole world, day and night |
| IPv6 | normally works without NAT. Every device has a public address, and only the filter stands in front of it |

The first point surprises most people. Normally nobody on the internet can send you packets for 10.20.8.20, because no router there knows the way. But a computer on the **same line** needs no router. It writes your firewall into its own routing table, and is inside. This can be another customer, or a hacked device of the provider.

So the filter does the protecting: policy DROP in FORWARD, and a rule for each thing that is allowed.

A forwarded port deserves some thought:

- Is it needed at all, or would a VPN be better (lab 11)?
- Can you limit the source with `-s`?
- Is the server up to date, and does it stand in a network of its own (a DMZ, lab 2)?
- Who removes the rule when nobody needs it any more?

Another port such as 2222 for SSH keeps the log quieter. It does not make anything safer, because scanners try all ports.

## Walkthrough
1. In the terminal: `sudo timeout 20 tcpdump -n -i eth1 port 80`, on `pc1`: `curl -m 3 http://www.example/`
2. `-t nat -A POSTROUTING -s 10.20.4.0/24 -o eth1 -j MASQUERADE`, then `curl` again
3. `sudo conntrack -L`: the second `dst`
4. On `nb1`: `sudo ip route add 10.20.8.0/24 via 203.0.113.2`, `curl http://10.20.8.20/`
5. Three rules in FORWARD, then the policy
6. `-t nat -A PREROUTING -i eth1 -p tcp --dport 8080 -j DNAT --to-destination 10.20.8.20:80`
7. `-A FORWARD -i eth1 -d 10.20.8.20 -p tcp --dport 80 -j ACCEPT`
8. On `out1`: `curl http://203.0.113.2:8080/`
9. Replace `-i eth1` by `-d 203.0.113.2`
10. `-t nat -A POSTROUTING -s 10.20.8.0/24 -d 10.20.8.20 -p tcp --dport 80 -j MASQUERADE`
11. DNAT for port 2222, and a filter rule with `-s 203.0.113.130`
12. `-t nat -A POSTROUTING -s 10.20.8.0/24 -o eth1 -j SNAT --to-source 203.0.113.3`
13. `sudo netfilter-persistent save`

## Further reading
- [iptables-extensions(8): DNAT, SNAT, MASQUERADE, REDIRECT](https://man7.org/linux/man-pages/man8/iptables-extensions.8.html)
- [Linux NAT HOWTO, by the author of iptables](https://www.netfilter.org/documentation/HOWTO/NAT-HOWTO.html)
- [RFC 4787: how NAT should behave](https://www.rfc-editor.org/rfc/rfc4787)
