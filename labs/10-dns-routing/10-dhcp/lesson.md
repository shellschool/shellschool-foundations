# DHCP in depth

## What you'll learn
- The four messages, and what is inside them
- How to set up pools, exclusions and reservations
- How one server can serve many networks
- What a rogue DHCP server does, and how a switch stops it

In module 8 you have used DHCP. Now you run it.

## Four messages
A new computer knows nothing: no address, no gateway, no server. So it calls to everybody. **DHCP** (Dynamic Host Configuration Protocol) uses UDP, port 67 for the server and port 68 for the client.

| | Message | From | Says |
|---|---|---|---|
| **D** | Discover | Client, to everybody | Is there a DHCP server? |
| **O** | Offer | Server | You may have 10.20.4.11 |
| **R** | Request | Client, to everybody | I take the offer of 10.20.4.1 |
| **A** | Acknowledge (ACK) | Server | It is yours for 24 hours |

The third message also goes to everybody, so that other servers see: their offer was not chosen. On Linux, you can watch it:

```
$ sudo dhclient -v eth0
DHCPDISCOVER on eth0 to 255.255.255.255 port 67 interval 3
DHCPOFFER of 10.20.4.11 from 10.20.4.1
DHCPREQUEST for 10.20.4.11 on eth0 to 255.255.255.255 port 67
DHCPACK of 10.20.4.11 from 10.20.4.1
bound to 10.20.4.11 -- renewal in 43200 seconds.
```

There are more: **NAK** (no, you may not have this one), **Release** (I give it back), **Decline** (somebody else already uses it), **Inform** (I have an address, tell me only the rest).

### Options
The address alone is not enough. Everything else travels as numbered **options**:

| Number | Contents |
|---|---|
| 1 | Subnet mask |
| 3 | Default gateway |
| 6 | DNS servers |
| 12 | Name of the client |
| 15 | Domain for short names |
| 50 | Address that the client would like to have |
| 51 | Lease time in seconds |
| 53 | Which of the messages this is |
| 54 | Address of the DHCP server |
| 61 | Client identifier: who is asking. Mostly 01 and the MAC address |
| 66, 67 | Boot server and file, for telephones and computers without a disk |

`tcpdump -v` prints all of them.

## The lease
An address is only lent. The **lease time** says for how long. After **half** of it, the client asks its server quietly whether it may keep the address. If there is no answer, it asks everybody after 7/8 of the time. If still nobody answers, it must give the address up in the end.

A day is good for an office. In a guest network with many visitors, an hour is better, or the addresses run out.

If no server answers, Windows and many devices choose an address that begins with **169.254** (APIPA). It has no gateway. When you see such an address, search for the DHCP server, not for the cable.

## A server on a router
Small networks often let the router do it:

```
r1(config)# ip dhcp excluded-address 10.20.4.1 10.20.4.50
r1(config)# ip dhcp pool LAN
r1(dhcp-config)# network 10.20.4.0 255.255.255.0
r1(dhcp-config)# default-router 10.20.4.1
r1(dhcp-config)# dns-server 10.20.4.2
r1(dhcp-config)# domain-name harbourline.lab
r1(dhcp-config)# lease 1
```

| Command | Shows |
|---|---|
| `show ip dhcp binding` | Who has which address, and until when |
| `show ip dhcp pool` | How full the pools are |
| `show running-config` | The settings |

In the list of bindings, `01` stands in front of the MAC address. That is the type: Ethernet. `0152.5400.50aa.bb` is the card 52:54:00:50:aa:bb.

**Excluded** are all addresses that somebody has set by hand: routers, servers, printers. If you forget one, DHCP hands it out, and two devices have the same address.

### A reservation
A printer must be found, so it always needs the same address. You can type it in at the printer. Better is a **reservation**: the printer asks as usual, but the server recognises it. So all addresses are managed in one place.

```
r1(config)# ip dhcp pool PRINTER
r1(dhcp-config)# host 10.20.4.50 255.255.255.0
r1(dhcp-config)# client-identifier 0152.5400.50aa.bb
```

The value is the one in the list of bindings, with 01 in front. With this **client identifier** (option 61), a device tells the server who it is, and nearly all devices send one. `hardware-address 5254.0050.aabb` is for devices that send none. If a reservation is ignored, try the other command.

The device notices it at its next start, or when its lease is renewed. A reservation is no protection: a MAC address can be copied.

## Across the router: the relay
Discover is a broadcast, and routers do not pass broadcasts on. So does every network need its own server? No. The router in between becomes a **relay**. It takes the shout, writes its own address into the message (the field **giaddr**), and sends it to the server as a normal packet. From this address the server sees which network the client is in, and takes the right pool.

```
r2(config)# interface Gi0/1
r2(config-if)# ip helper-address 10.20.0.1
```

The command belongs on the interface where the **clients** are. The server needs a pool for this network, and a route back.

## The stranger who gives answers
DHCP has no password. Whoever answers first, wins. Often it is not even an attack: somebody brings a small router from home and plugs it in the wrong way round. Suddenly, half of the office has addresses from a false server.

An attacker does it on purpose. He gives out good addresses, but names **himself** as gateway and DNS server. Everything still works, and passes through him.

| Sign | Where |
|---|---|
| Another DHCP server | `ipconfig /all`, line `DHCP Server` |
| Gateway or DNS server that you do not know | The same place |
| Only some computers are affected, those that started recently | On the telephone |

### DHCP snooping
A managed switch can help. With **DHCP snooping**, it looks into every DHCP packet. Offers and acknowledgements may come only from **trusted** ports. All other ports may ask, but not answer.

```
sw1(config)# ip dhcp snooping
sw1(config)# ip dhcp snooping vlan 1
sw1(config)# interface Gi0/8
sw1(config-if)# ip dhcp snooping trust
```

Trusted are the port of the real server and the lines to other switches, and nothing else. If you forget the trust, nobody gets an address any more. As a bonus, the switch now knows which address belongs to which port. ARP inspection (module 8, lab 9) uses this list.

### The empty pool
Another attack: a program asks again and again with invented MAC addresses, until no address is left (**DHCP starvation**). Against that, limit the number of MAC addresses at each port (port security) and the number of DHCP packets per second.

## Walkthrough
1. `sudo dhclient -v eth0`: DHCPOFFER
2. `tcpdump -v -n -r /srv/captures/lease.pcap`: Lease-Time 86400
3. Domain-Name-Server (6)
4. On r1: `enable`, `show ip dhcp binding`: 10.20.4.10
5. `configure terminal`, `ip dhcp excluded-address 10.20.4.1 10.20.4.50`
6. `ip dhcp pool PRINTER`, `host 10.20.4.50 255.255.255.0`, `client-identifier 0152.5400.50aa.bb`
7. On sw1: `interface Gi0/4`, `shutdown`, `no shutdown`. On pc1: `ping -c 1 10.20.4.50`
8. On pc7: `ipconfig`: 169.254
9. On r1: `ip dhcp pool YARD`, `network 10.20.7.0 255.255.255.0`, `default-router 10.20.7.1`, `dns-server 10.20.4.2`
10. On r2: `interface Gi0/1`, `ip helper-address 10.20.0.1`. On pc7: `ipconfig /renew`
11. On pc2: `ipconfig /renew`
12. Once more, then `ipconfig /all`: 10.20.4.77
13. On sw1: the four lines above. On pc2: `ipconfig /renew`
14. `ping -c 1 10.20.4.77`, `show mac address-table`: Gi0/3, `shutdown`

## Further reading
- [RFC 2131, Dynamic Host Configuration Protocol](https://www.rfc-editor.org/rfc/rfc2131)
- [RFC 2132, DHCP options](https://www.rfc-editor.org/rfc/rfc2132)
- [MITRE ATT&CK T1557.003, DHCP spoofing](https://attack.mitre.org/techniques/T1557/003/)
