# DHCP in depth

Four messages, and a computer has an address, a gateway and a name server. Run the service yourself, bring it across a router, and throw out a stranger who gives false answers.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/10-dhcp) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Four messages

### 1. On `pc1`, ask for an address again and watch: `sudo dhclient -v eth0`. Which message does the server send first?

Your computer has an address from DHCP. Let it ask again, and look over its shoulder. `-v` prints each message. Every line begins with DHCP and the name of the message.

- `sudo dhclient -v eth0`
- DISCOVER is the question. What comes back?

**Answer:** `dhcpoffer`

### 2. Look at a recorded start in full: `tcpdump -v -n -r /srv/captures/lease.pcap`. For how many seconds is the address given?

A recording shows what is inside the messages. With `-v`, tcpdump prints all options. The address is not a gift, it is only lent.

- `tcpdump -v -n -r /srv/captures/lease.pcap`
- Look for `Lease-Time`.

**Answer:** `86400`

### 3. All settings travel as numbered options. Which number has the DNS server?

Each setting has a number, and every maker of devices uses the same ones. You will need these numbers when you read rules of firewalls, or set up telephones.

- In the same output, look at the Offer.
- The number stands in brackets behind `Domain-Name-Server`.

**Answer:** `6`

## The office

### 4. Where is the printer today? Its MAC address ends with `50aa.bb`. Find it on `r1` with `show ip dhcp binding`

The printer has a new address every few days, and the old one is in all computers. The server knows where it is. On r1, the list shows each lease with the MAC address. In front of it stands 01, for Ethernet.

- On r1: `enable`, then `show ip dhcp binding`
- The MAC address of the printer is written `0152.5400.50aa.bb` there.

**Answer:** `10.20.4.10`

### 5. The first 50 addresses belong to servers and printers. Tell `r1` that it must not hand out `10.20.4.1` to `10.20.4.50`

Before you give the printer a fixed place, keep the area free. In `~/dhcp.txt` stands which addresses DHCP must not touch. If it handed out the address of a server, two devices would fight for it.

```
[r1] enable
[r1] show ip dhcp binding
[r1] configure terminal
[r1] ip dhcp excluded-address 10.20.4.1 10.20.4.50
```

### 6. Reserve `10.20.4.50` for the printer: a pool of its own with `host` and `client-identifier`

The printer goes on asking as always, but the server will recognise it. Such a pool holds one single host: the address, and the client identifier of the device. You know it from the list: 01 and the MAC address.

```
[r1] ip dhcp pool PRINTER
[r1] host 10.20.4.50 255.255.255.0
[r1] client-identifier 0152.5400.50aa.bb
[r1] end
```

### 7. The printer asks only when it starts. Switch its port Gi0/4 on `sw1` off and on again, and ping `10.20.4.50`

The printer still believes that its old address is valid until tomorrow. Take away the network for a moment. When the cable is back, it asks anew. You can do this from the switch, without walking to the printer.

```
[sw1] enable
[sw1] configure terminal
[sw1] interface Gi0/4
[sw1] shutdown
[sw1] no shutdown
[sw1] end
ping -c 3 10.20.4.50
```

## The yard

### 8. Now the yard. Tyler's computer `pc7` has got no answer, and chose an address itself. With which two numbers does it begin?

Tyler has a new computer in the yard. It has asked four times and got no answer. So it has helped itself. Look at its address.

- On pc7: `ipconfig`
- Look at the line `Autoconfiguration IPv4 Address`.

**Answer:** `169.254`

### 9. Create a pool `YARD` on `r1`: network `10.20.7.0/24`, router `10.20.7.1`, DNS server `10.20.4.2`

r1 is to serve the yard as well, but it has no addresses for this network yet. Create a second pool. The gateway is the router in the yard, not r1.

```
[r1] enable
[r1] configure terminal
[r1] ip dhcp pool YARD
[r1] network 10.20.7.0 255.255.255.0
[r1] default-router 10.20.7.1
[r1] dns-server 10.20.4.2
[r1] end
```

### 10. The question of `pc7` ends at `r2`. Let `r2` pass it on to `10.20.0.1`, and renew the address of `pc7`

The pool alone does not help. The question of pc7 is a broadcast, and r2 does not let it through. Tell r2 where the server is. The command belongs on the interface that looks into the yard.

```
[r2] enable
[r2] configure terminal
[r2] interface Gi0/1
[r2] ip helper-address 10.20.0.1
[r2] end
[pc7] ipconfig /renew
```

## The stranger

### 11. Back to the office: type `ipconfig /renew` on `pc2`. Everything all right?

All good in the yard. Now a quick check in the office. Paige's computer asks for its address once more. Remember what you see: gateway 10.20.4.1.

```
[pc2] ipconfig /renew
```

### 12. Paige calls: "Nothing works since lunch!" Renew her address once more. Which `DHCP Server` does `ipconfig /all` show now?

After lunch, Paige cannot open any page. Her computer has asked for an address again, and this time somebody else was faster. `ipconfig /all` tells you who.

- On pc2: `ipconfig /renew`, then `ipconfig /all`
- Look at the line `DHCP Server`.

**Answer:** `10.20.4.77`

### 13. Only the port of `r1` (Gi0/8) may hand out addresses. Set up DHCP snooping on `sw1`, and renew the address of `pc2`

You could search for the device. But first, take its voice away. The switch sees every packet. From now on, only the port of the router may answer. Four lines, then Paige tries again.

```
[sw1] enable
[sw1] configure terminal
[sw1] ip dhcp snooping
[sw1] ip dhcp snooping vlan 1
[sw1] interface Gi0/8
[sw1] ip dhcp snooping trust
[sw1] end
[pc2] ipconfig /renew
```

### 14. The stranger is silenced, but still there. Find the port of `10.20.4.77`, and switch it off

Its answers do not arrive any more. But it is still in your network. You know its address. The way from an address to a socket in the wall you have walked before: ping, MAC address, port.

```
ping -c 1 10.20.4.77
ip n
[sw1] show mac address-table
[sw1] configure terminal
[sw1] interface Gi0/3
[sw1] shutdown
```
