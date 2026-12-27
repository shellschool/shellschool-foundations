# OSPF, BGP and hijacks

## What you'll learn
- Why larger networks use routing protocols
- How OSPF finds the cheapest way, and a detour when a line fails
- How BGP holds the internet together
- How a BGP hijack works, and what helps against it

## Routers that talk to each other
With three networks, static routes are fine. With thirty, nobody can keep them in order, and a broken line at night means that somebody has to get up. With a **routing protocol**, the routers tell each other what they know. The tables are written by themselves.

| | OSPF | BGP |
|---|---|---|
| Where | Inside one organisation | Between organisations |
| Aim | The cheapest way | The way that fits contracts and politics |
| Knows | Every router and every line | For each network, the list of organisations on the way |
| Speed | Reacts within seconds | Up to minutes for the whole world |
| Trust | All routers belong to us | Neighbours that you have a contract with |

## OSPF: a map for everybody
**OSPF** (Open Shortest Path First) works in three steps:

1. **Find neighbours.** Every 10 seconds, each router says hello at its interfaces. If it hears nothing for 40 seconds, the neighbour is gone.
2. **Share the map.** Each router describes its lines and networks, and all of them pass these descriptions on. In the end, every router has the same map.
3. **Calculate.** Each one calculates the cheapest way from its own place to every network.

```
r3(config)# router ospf 1
r3(config-router)# network 10.20.0.0 0.0.255.255 area 0
```

The number 1 is only the name of the process on this router. `network` says at which interfaces OSPF is spoken: at all whose address begins with 10.20. The second value is a **wildcard**, so a mask turned round. **Area 0** is the backbone. Small companies need no other area.

| Command | Shows |
|---|---|
| `show ip ospf neighbor` | The neighbours. `FULL` means that both have the same map |
| `show ip route ospf` | What has been learned. The letter is **O** |
| `show ip ospf interface brief` | Interfaces and their costs |

### The cost
In `[110/2]`, 110 is the distance of OSPF, and 2 is the sum of the costs along the way. The cost normally comes from the speed: 100 Mbit/s divided by the speed of the line, and at least 1. So all lines from 100 Mbit/s upwards cost 1, if nobody changes that. A slow line must be made expensive by hand:

```
r1(config)# interface Gi0/1
r1(config-if)# ip ospf cost 50
```

The value counts only for packets that leave through this interface. So set it at both ends of the line.

### Not with everybody
In the office network, there are no routers, only computers. If r1 says hello there, a computer could answer, pretend to be a router, and tell false ways. So make this interface **passive**. Its network is still announced, but nobody can become a neighbour there:

```
r1(config-router)# passive-interface Gi0/0
```

Between routers, a shared key protects the messages (**authentication**).

## BGP: the internet
The internet consists of about 80,000 networks under their own administration: providers, companies, universities. Each of them is an **autonomous system** (**AS**), and has a number. The numbers 64496 to 64511 are reserved for examples like this one.

Between them, routers speak **BGP** (Border Gateway Protocol), over TCP port 179. Neighbours are entered by hand, and each one tells the other: "I can reach these networks, on this way."

```
r1# show ip bgp
     Network          Next Hop            Metric LocPrf Weight Path
  *>  198.51.100.0/24  192.0.2.1                             0 64501 64502 64510 i
```

The **path** is read from left to right: first our provider 64501, then 64502, and at the end 64510. The last one is the **origin**, the owner of the network. Each AS puts its own number in front when it passes the message on. If a router sees its own number in a path, it refuses it. So there are no loops. Among several paths, the shorter one often wins, but contracts come first.

To announce a network yourself:

```
r1(config)# router bgp 64500
r1(config-router)# neighbor 192.0.2.1 remote-as 64501
r1(config-router)# network 203.0.113.0 mask 255.255.255.0
```

A router only announces what is in its own table with exactly this prefix. If no interface has it, a route to `Null0` is the usual trick.

## The hijack
BGP is as trusting as DNS and ARP. When an AS says "198.51.100.0/25 is here", its neighbours pass it on. Whether it is true, nobody asks at first.

And a /25 is more exact than a /24. You know the rule: **the longest prefix wins**, on every router in the world. So half of the ferry company's addresses now lead to a stranger. That is a **BGP hijack**.

Mostly it is a mistake: a typing error, an internal route that got out. Sometimes it is intended: to read traffic, to steal money from users of online currencies, or to send spam from clean addresses. For the victim it looks as if his servers were down, although everything is running.

| Sign | Where to look |
|---|---|
| Another origin AS for your network | Public services that watch BGP, such as RIPEstat |
| A more exact prefix that you did not announce | The same |
| Pages with a wrong certificate, or suddenly slow | Your users |

HTTPS helps the visitor here: the stranger has the address, but not the certificate. The browser warns.

### What helps
- **RPKI.** The owner of addresses signs a statement: this network, up to this prefix length, may be announced by this AS. The statement is called **ROA** (route origin authorisation). Routers fetch the checked list from a server and compare:

| State | Letter | Means |
|---|---|---|
| Valid | V | Origin and prefix length fit |
| Invalid | I | There is a ROA, and this does not fit. Refused |
| Not found | N | Nobody has signed anything for it. Still accepted |

- **Filters.** A provider should accept from a customer only the networks that belong to him.
- **Watch** your own networks, and have the telephone numbers of your providers at hand.

RPKI checks only the **origin**. A forged path with the right AS at the end is not noticed. And it protects you only if the **others** check: if your provider believes the false route, your packets go to the wrong place, whatever your own router thinks.

> In this lab, OSPF and BGP calculate their result at once, without waiting times and without packets that you could record. The commands and the rules of decision are the real ones.

## Walkthrough
1. On r1: `enable`, `show ip ospf neighbor`: 1
2. `show ip route`: [110/2]
3. On r3: `enable`, `configure terminal`, `router ospf 1`, `network 10.20.0.0 0.0.255.255 area 0`
4. On r1: `configure terminal`, `interface Gi0/1`, `ip ospf cost 50`
5. `interface Gi0/2`, `shutdown`. On pc1: `ping -c 1 yard1`
6. `no shutdown`, `router ospf 1`, `passive-interface Gi0/0`
7. `curl http://www.ferryline.example/`, `do show ip bgp`: 64510
8. Again: 198.51.100.0/25
9. 64505
10. On isp2: `configure terminal`, `router bgp 64502`, `bgp rpki server tcp 192.0.2.250 port 323 refresh 600`
11. `do show ip bgp`: I
12. `curl http://www.ferryline.example/`
13. On r1: `router bgp 64500`, `network 203.0.113.0 mask 255.255.255.0`

## Further reading
- [RFC 2328, OSPF Version 2](https://www.rfc-editor.org/rfc/rfc2328)
- [RFC 4271, a Border Gateway Protocol 4](https://www.rfc-editor.org/rfc/rfc4271)
- [RIPE NCC, YouTube hijacking, a case study](https://www.ripe.net/about-us/news/youtube-hijacking-a-ripe-ncc-ris-case-study/)
- [NIST SP 800-189, Resilient Interdomain Traffic Exchange](https://csrc.nist.gov/pubs/sp/800/189/final)
