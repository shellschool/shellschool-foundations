# ARP, from IP to MAC

How does your computer find a neighbour? By asking everybody, and by believing the answer. Watch it work, then catch somebody who lies.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/09-arp) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## When all is well

### 1. Delete everything that your computer knows about its neighbours

Your computer remembers the neighbours that it has talked to. This list is the **ARP cache**. To watch how it is filled, begin with an empty one. The kernel does the work, so you need `sudo`.

```
sudo ip neigh flush all
```

### 2. Record in the Packet Viewer on `eth0`, ping `web01`, and open the first ARP packet

You know the IP address of web01, but the network card needs a MAC address. So your computer asks everybody. The question and the answer come before the first ping.

```
ping -c 1 web01
```

### 3. To which MAC address is the question sent?

The sender does not know whom to ask. So the frame goes to a special address that every network card accepts. All 48 bits of it are 1.

- Open the line "Ethernet II" of the question, or look at the column Destination.
- The name of this address is Broadcast. Write it as a MAC address.

**Answer:** `ff:ff:ff:ff:ff:ff`

### 4. Which MAC address is in the answer of `web01`?

Only the owner of the address answers, and only to the one who asked. The second ARP packet has everything that your computer needs. It writes it into the cache.

- Look at the second ARP packet, or type `ip n`.
- The Info column says: 10.20.4.20 is at ...

**Answer:** `00:50:56:0a:14:20`

### 5. Look at the same table on Windows: on `pc2`, ping `10.20.4.20`, then show the ARP cache

Windows does the same, with another command. It calls learned entries **dynamic**. The table exists on every device that speaks IPv4, even on the printer.

```
[pc2] ping -n 1 10.20.4.20
[pc2] arp -a
```

### 6. Now ping `www.example`, far away. For which address does your computer ask with ARP this time?

www.example is far away, in another network. Your computer does not even try to find its MAC address, because ARP does not pass a router. It needs somebody who takes the packet out.

- `ping -c 1 www.example`, then look at the ARP questions in the Packet Viewer, or at `ip n`.
- It asks for the address that `ip r` shows after `default via`.

**Answer:** `10.20.4.1`

## Somebody lies

### 7. Something has changed since a moment ago. Look at `ip n`: which MAC address does `10.20.4.1` have now?

Paige was right, something is wrong. Look at your cache again, and compare it with what you saw a minute ago. The gateway has a new MAC address, although nobody has changed the router.

- Type `ip n`, and look at the line of 10.20.4.1.
- Compare it with `cat ~/inventory.txt`.

**Answer:** `08:00:27:e4:77:5a`

### 8. That is not the router. Behind which port of `sw1` is this MAC address?

A MAC address is not a place. But the switch knows behind which port it has seen the address, and the inventory says where this cable goes.

- Ask the switch for its MAC address table.
- On sw1: `enable`, `show mac address-table`. The switch writes 0800.27e4.775a.

**Answer:** `gi0/6`

### 9. Get `http://www.example/` with curl. The page arrives, so nobody notices. But who reads it on the way? Look at it in the Network Lab, in What happens

The laptop has told your computer "I am the router", and the router "I am pc1". All packets between you and the internet pass through it. It sends them on, so everything seems to work. HTTP is not encrypted, so it can read every word.

```
curl http://www.example/
```

## Stop it

### 10. Protect your own computer first: write down the right MAC address of `10.20.4.1`, fixed

First help yourself. An entry that you write by hand is fixed: your computer ignores all messages that say something else. The right MAC address is in the inventory.

```
sudo ip neigh replace 10.20.4.1 lladdr 00:1b:21:77:00:01 dev eth0
```

### 11. Now protect everybody. On `sw1`, trust the port of the router, Gi0/8, for ARP

You cannot write fixed entries on every computer. The switch sees all ARP messages, so it is the right place. It has a list of who belongs where. The router is not in this list, so tell the switch first that it may trust this port.

```
[sw1] enable
[sw1] configure terminal
[sw1] interface Gi0/8
[sw1] ip arp inspection trust
```

### 12. Switch on ARP inspection for VLAN 1, and see the lies being dropped

Now switch the inspection on. From this moment, the switch compares every ARP message with its list, and throws away what does not fit. Every two seconds, a lie from Gi0/6 is dropped.

```
[sw1] exit
[sw1] ip arp inspection vlan 1
```

### 13. Switch off the port of the attacker

The lies do no harm any more, but the laptop is still connected. Switch its port off, and then go to the meeting room together with somebody from security. The laptop itself is evidence: do not touch it.

```
[sw1] interface Gi0/6
[sw1] shutdown
```
