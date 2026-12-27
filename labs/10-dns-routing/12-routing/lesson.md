# Routing in depth

## What you'll learn
- In which order a table decides: prefix, distance, metric
- How to build a backup line that takes over by itself
- What asymmetric ways are, and when they do harm
- How a routing loop starts, and how to end it

In module 8, lab 10, you have set up routers and written your first static routes. Here you deal with several ways to the same place.

## Ask the table
You do not have to calculate which route wins. Linux tells you:

```
$ ip route get 198.51.100.10
198.51.100.10 via 10.20.4.9 dev eth0 src 10.20.4.21
```

On a router, the same question is `show ip route 10.20.7.200`. It prints the one entry that is used, and where it comes from.

## Three questions, in this order
When several routes fit, a table decides like this:

| | Question | Winner |
|---|---|---|
| 1 | How exact is it? | The **longest prefix**. A /25 beats a /24, and that beats the default route |
| 2 | How trustworthy is the source? (routers) | The lowest **administrative distance** |
| 3 | How expensive is the way? | The lowest **metric** |

The first question decides nearly always. The other two only count between routes with **exactly the same** network and prefix.

### Metric on Linux
Laptops often have two ways out, cable and wireless, or cable and a mobile modem. Then there are two default routes:

```
default via 10.20.4.9 dev eth0 metric 50
default via 10.20.4.1 dev eth0 metric 100
```

The lower metric wins. A metric cannot be edited, because it is part of the entry. So delete it and add it anew:

```
sudo ip route del default via 10.20.4.9
sudo ip route add default via 10.20.4.9 metric 700
```

This holds until the next restart. To keep it, write it into the network settings of the system (netplan, NetworkManager).

### A route for a single address
A prefix of `/32` means exactly one address. It is the longest possible prefix, so it beats everything else:

```
sudo ip route add 198.51.100.77/32 via 10.20.4.9
```

VPN programs work like this: they add exact routes for the company, and leave the default route alone (**split tunnel**). Malicious programs can do the same. So on a strange computer, always look at the table as well.

### Distance on a router
A router can learn the same network from several sources. The **administrative distance** says whom it believes most:

| Source | Distance |
|---|---|
| Directly connected | 0 |
| Static route | 1 |
| BGP from another provider | 20 |
| OSPF | 110 |
| RIP | 120 |

In the table you see both numbers in brackets: `[110/2]` is distance 110, metric 2.

## A backup that takes over
A static route may have another distance, as a last number. This makes a reserve:

```
r1(config)# ip route 10.20.7.0 255.255.255.0 10.20.0.2
r1(config)# ip route 10.20.7.0 255.255.255.0 10.20.0.6 200
```

As long as the first one is valid, the second does not show up in `show ip route`, only in the configuration. When the interface of the first line goes down, its route disappears, and the second one takes its place. That is a **floating static route**. When the line is back, everything returns by itself.

Two things to remember:
- **Both** sides need a reserve. Otherwise the requests arrive, and the answers get lost.
- The router notices only that its **own** interface is down. If the line breaks somewhere in the middle, the interface may stay up, and the packets disappear. For this, routers test the way with pings, or use a routing protocol. That is the next lab.

And test the emergency before it comes, at a quiet hour.

## There and back on different ways
Each router decides for itself. So the answer can take another way than the request. This is an **asymmetric** route. On the internet that is normal. In your own network it leads to riddles:

- One direction is fast, the other one slow
- `traceroute` shows only the way **there**. So also run it from the other side
- A **stateful firewall** remembers connections. If it sees only the answers, and never saw a request, it takes them for an intruder

## The game of ping-pong
r1 sends 10.20.9.0/24 to r2. r2 does not know this network, and its default route leads to r1. So the packet flies back and forth. This is a **routing loop**. Only the TTL ends it:

```
$ ping -c 1 10.20.9.9
From 10.20.0.2 icmp_seq=1 Time to live exceeded
$ traceroute -n -m 6 10.20.9.9
 2  10.20.0.2
 3  10.20.0.1
 4  10.20.0.2
 5  10.20.0.1
```

One packet becomes more than sixty. Whoever sends thousands of them to such an address can fill the line. So whoever is responsible for a network should also say what happens with the parts that do not exist. For this there is an exit that leads nowhere, **Null0**:

```
r2(config)# ip route 10.20.9.0 255.255.255.0 Null0
```

The packets are thrown away at once, and the sender gets `Destination Net Unreachable`. If you add the network later, its more exact or direct entry wins, and the trap can stay. Providers use the same trick during an attack: the address of a victim is sent to Null0, so that at least the others keep working (**blackholing**).

## Fewer lines: summaries
Routes with the same next hop can often be put together. 10.20.0.0/24 to 10.20.7.0/24 are eight lines, or one: 10.20.0.0/21. That saves work. But a summary also covers what does not exist, and there you find the next loop. So: summary and Null0 belong together.

## Walkthrough
1. `ip route get 198.51.100.10`: 10.20.4.9
2. `ip route`: metric 50
3. `sudo ip route del default via 10.20.4.9`, `sudo ip route add default via 10.20.4.9 metric 700`
4. `sudo ip route add 198.51.100.77/32 via 10.20.4.9`
5. On r1: `enable`, `show ip route 10.20.7.200`: 10.20.0.6
6. `configure terminal`, `no ip route 10.20.7.128 255.255.255.128`
7. On yard1: `traceroute -n 10.20.4.21`: 10.20.0.9
8. On r2: `no ip route 10.20.4.0 255.255.255.0`
9. On r1: `ip route 10.20.7.0 255.255.255.0 10.20.0.6 200`
10. `interface Gi0/1`, `shutdown`. On pc1: `ping -c 1 yard1`
11. `no shutdown`, then `do show ip route`
12. `ping -c 1 10.20.9.9`: Time to live exceeded
13. On r2: `ip route 10.20.9.0 255.255.255.0 Null0`

## Further reading
- [ip-route(8) manual page](https://man7.org/linux/man-pages/man8/ip-route.8.html)
- [RFC 1812, requirements for IP version 4 routers](https://www.rfc-editor.org/rfc/rfc1812)
- [RFC 3882, blackhole routing against floods](https://www.rfc-editor.org/rfc/rfc3882)
