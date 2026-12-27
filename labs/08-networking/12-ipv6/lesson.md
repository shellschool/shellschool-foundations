# IPv6 without fear

## What you'll learn
- How to read, write and shorten IPv6 addresses
- Which kinds of addresses there are
- How a computer finds its router and makes its own address
- What replaced ARP
- How somebody can abuse this, and how a switch stops it

## Why a new version
IPv4 has about 4.3 billion addresses. That was plenty in 1981, and it is far too few today. In 2011 the last large blocks were given out. Since then, most homes and offices hide many devices behind one address, with NAT.

**IPv6** has addresses of **128 bits**. That is a number with 39 digits, enough for every device that will ever be built. It has been in use for years: large websites, mobile networks and many providers use it. IPv4 and IPv6 run side by side on the same cable. This is called **dual stack**.

The good news: nearly everything you have learned stays the same. Networks, prefixes, routes and gateways work as before. Only the addresses look different, and some helpers have new names.

## Read and shorten an address
An address has **eight groups** of four hexadecimal digits, with colons in between.

```
2001:0db8:0004:0000:0000:0000:0000:0020
```

Two rules make it shorter:

1. Leave out the **zeros at the beginning** of each group: `0db8` becomes `db8`, `0004` becomes `4`, `0000` becomes `0`. Zeros at the end must stay: `0020` is `20` and not `2`.
2. Replace **one** row of groups that are only zeros by `::`. Only once in each address, or nobody knows how many groups are missing.

```
2001:db8:4:0:0:0:0:20       after rule 1
2001:db8:4::20              after rule 2
```

A single group of zeros stays a `0`. Tools use `::` only when at least two groups are missing. So you see 2001:db8:4:**0**:21b:21ff:fe3a:4f10, although a `::` in this place would be understood, too.

To make it long again, count the groups that you see, and fill up to eight. Capital and small letters mean the same. Tools write small ones.

In a web address, put brackets around it, because the colon also stands before the port: `http://[2001:db8:4::20]:80/`

### The prefix
As in IPv4, a slash says how many bits belong to the network. A normal network is always a **/64**: 64 bits for the network, 64 for the device. A company often gets a **/48**. That is room for 65,536 networks of this size. So nobody has to calculate small subnets any more.

## Kinds of addresses
| Begins with | Name | Valid |
|---|---|---|
| `fe80::` | **Link-local** | Only on your own cable. Every card has one |
| `2...` or `3...` | **Global** | In the whole internet, like public IPv4 addresses |
| `fd...` | **Unique local** | Inside a company, like 10.0.0.0/8 |
| `ff02::1`, `ff02::2` | **Multicast** | All devices, all routers on this cable |
| `::1` | **Loopback** | The computer itself, like 127.0.0.1 |
| `2001:db8:` | Documentation | Only for examples, as in this lab |

There is no broadcast any more. Groups (multicast) have replaced it.

A card normally has **several** addresses: one link-local, and one or more global ones. That is not a fault.

### Link-local needs the card
fe80:: exists on every cable. If you use such an address, your computer has to know which card you mean. Write it behind a percent sign:

```
ping -c 1 fe80::21b:21ff:fe3a:4f22%eth0
```

Without it, ping only says `connect: Invalid argument`.

On Windows a number stands there, such as `%11`.

## Where the last 64 bits come from
The classic way is called **EUI-64**. The card takes its MAC address, puts `ff:fe` in the middle, and flips one bit in the first byte.

```
MAC address      00:1b:21:3a:4f:10
with ff:fe       00:1b:21:ff:fe:3a:4f:10
bit flipped      02:1b:21:ff:fe:3a:4f:10
as an address    fe80::21b:21ff:fe3a:4f10
```

So you can also read it backwards: take out `ff:fe`, and flip the bit back. fe80::**a00:27**ff:fe**5b:11c3** belongs to 08:00:27:5b:11:c3.

That is practical for administrators, and bad for privacy: the same last half follows the device into every network. So **Windows, macOS, phones and most Linux desktops use random numbers today**, and often a second, temporary address that changes every day. The computers in this lab use EUI-64, so that you can recognise them.

## Neighbours without ARP
IPv6 does not use ARP. The job is done by **Neighbour Discovery**, with messages of ICMPv6:

| Message | ICMPv6 type | Like |
|---|---|---|
| Router Solicitation (RS) | 133 | Is there a router here? |
| Router Advertisement (RA) | 134 | I am a router, and this is our prefix |
| Neighbour Solicitation (NS) | 135 | ARP: who has this address? |
| Neighbour Advertisement (NA) | 136 | ARP: I have it, and this is my MAC address |

The question does not go to everybody, but to a small group that is worked out from the address. So most other devices are not disturbed.

```
$ ip -6 n
fe80::21b:21ff:fe3a:4f22 dev eth0 lladdr 00:1b:21:3a:4f:22 REACHABLE
```

On Windows: `netsh interface ipv6 show neighbors`.

To see who is there, ask the group of all devices: `ping -c 2 ff02::1%eth0`. Linux computers and routers answer. The note `(DUP!)` only means that more than one answer came to the same question. Windows stays silent.

## How a computer gets its address
1. The card comes up, and gives itself a link-local address.
2. It asks the group of all routers: Router Solicitation.
3. The router answers with a **Router Advertisement**: our network is 2001:db8:4::/64, and I am the way out.
4. The computer puts the prefix and its own 64 bits together. Before it uses the address, it asks if somebody else has it.

This is called **SLAAC**, stateless address autoconfiguration. No server keeps a list. Companies that want a list use DHCPv6 in addition.

The default route points to the **link-local** address of the router. This surprises people, but it is right: the next stop only has to be reachable on your own cable.

```
$ ip -6 r
default via fe80::21b:21ff:fe77:1 dev eth0 proto ra metric 1024
```

## Switch it on at the router
```
r1(config)# ipv6 unicast-routing
r1(config)# interface GigabitEthernet0/0
r1(config-if)# ipv6 address 2001:db8:4::1/64
```

Without the first line, the router has IPv6 addresses, but it forwards nothing and announces nothing. Notice that the length is written with a slash here, not as a mask.

| Command | Shows |
|---|---|
| `show ipv6 interface brief` | Addresses of all interfaces |
| `show ipv6 route` | The routing table for IPv6 |
| `show ipv6 neighbors` | The neighbours |

## Names
An IPv4 address stands in DNS as an **A** record, an IPv6 address as **AAAA**, because it is four times as long.

```
dig AAAA www.example +short
```

If a name has both, programs normally prefer IPv6. The `ping` of this lab takes IPv4 first, so write `-6` when you want IPv6: `ping -6`, `curl -6`, `traceroute -6`.

## IPv6 and security
**Everything has a public address.** Without NAT, a device is reachable from the internet if the firewall allows it. NAT was never meant as protection, but many people relied on it. With IPv6, the firewall has to do this job alone, with its own rules for IPv6.

**The door that nobody watches.** Systems have IPv6 switched on from the start. A company that "does not use it" has it all the same, and often nobody looks at it.

**False routers.** Any device on the cable can send a Router Advertisement, and all computers believe it. Often this is an accident, such as a laptop that shares its connection. An attacker does it on purpose, and then sees the traffic, like with ARP spoofing. What you notice:

- a second `default` line in `ip -6 r`
- an address with a prefix that you do not know
- IPv6 pages that hang, although IPv4 works

Your computer now has two global addresses. If it sends with the one from the false prefix, the answer goes to a network that is not yours, and never arrives.

### RA guard
A switch can check who may send Router Advertisements. On ports for computers they are forbidden, and only the port of the router may send them.

```
sw1(config)# interface GigabitEthernet0/6
sw1(config-if)# ipv6 nd raguard
```

In a real network, you set this for all ports of computers at once. What a computer has already learned stays until its time is over. Restarting the connection makes it forget and ask again:

```
sudo nmcli con up "Wired connection 1"
```

## Walkthrough
1. `ip -6 a`: fe80::21b:21ff:fe3a:4f10
2. `cat ~/ipv6-plan.txt`: 2001:db8:4::20
3. `ping -c 1 fe80::21b:21ff:fe3a:4f22%eth0`
4. `ip -6 n`: 00:1b:21:3a:4f:22
5. On r1: `enable`, `configure terminal`, `ipv6 unicast-routing`
6. `interface Gi0/0`, `ipv6 address 2001:db8:4::1/64`
7. `ip -6 a`: 2001:db8:4:0:21b:21ff:fe3a:4f10
8. `ip -6 r`: default via fe80::21b:21ff:fe77:1
9. `dig AAAA www.example +short`: 2001:db8:99::10
10. `curl -6 http://www.example/`
11. `ip -6 r`: the second one is fe80::a00:27ff:fe5b:11c3
12. On sw1: `show mac address-table`: 0800.275b.11c3 is on Gi0/6
13. `configure terminal`, `interface Gi0/6`, `ipv6 nd raguard`
14. `sudo nmcli con up "Wired connection 1"`, then `ping -6 -c 1 www.example`

## Further reading
- [RFC 4291, IP Version 6 Addressing Architecture](https://www.rfc-editor.org/rfc/rfc4291)
- [RFC 4861, Neighbor Discovery for IP version 6](https://www.rfc-editor.org/rfc/rfc4861)
- [RFC 6105, IPv6 Router Advertisement Guard](https://www.rfc-editor.org/rfc/rfc6105)
- [NIST SP 800-119, Guidelines for the Secure Deployment of IPv6](https://csrc.nist.gov/pubs/sp/800/119/final)
