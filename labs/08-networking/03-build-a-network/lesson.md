# Build a network

## What you'll learn
- How to plan a small network before you touch a cable
- How to give out addresses, by hand and automatically
- How to recognise two devices with the same address
- Why a circle of switches is dangerous, and what stops it

## First the plan
A network without a plan works on the first day. After a year, nobody knows which address belongs to what. So write four things down:

| Question | Example |
|---|---|
| Which network? | `10.20.6.0/24`: all addresses from 10.20.6.1 to 10.20.6.254 |
| Who has a fixed address? | Router .1, servers from .10, printers from .50 |
| Which range does DHCP give out? | .100 to .199 |
| What is connected where? | Switch port 3: weighbridge |

The size `/24` means that the first three numbers are the same for everybody in the office, and only the last one is different. Two later labs explain it in full.

A list of all devices is also the first step of every security plan. You cannot protect what you do not know.

## Devices and cables in the Network Lab
| What | How |
|---|---|
| Add a device | Click it in the bar at the bottom, or drag it into the picture |
| Connect two | Tool **Connections**: click one, then the other. Or drag from one to the other |
| Change something | Tool **Select**, click the device or the cable, use the panel |
| Remove something | Select it, then **Delete**, or press the Delete key |
| Open its command line | Double-click it |

New devices get a name with a number: `pc2`, `sw1`, `printer1`. A switch needs no address to do its work. Put it in the middle, and connect everything with it: a **star**.

Simulators for certificates such as the CCNA work almost the same way. They also ask you to choose between a straight and a crossed copper cable. Real devices of the last 20 years find that out by themselves, so this lab does not ask.

## Addresses by hand
On Linux, this gives the card `eth0` an address at once:

```
sudo ip addr add 10.20.6.21/24 dev eth0
```

| Part | Meaning |
|---|---|
| `sudo` | Only the administrator may change the network |
| `10.20.6.21/24` | The address and the size of the network. Do not forget the `/24` |
| `dev eth0` | On which card |

`sudo ip addr del 10.20.6.21/24 dev eth0` takes it away again. A card can have several addresses, so `add` does not replace the old one.

These settings live only until the next restart. NetworkManager keeps them:

```
sudo nmcli con mod "Wired connection 1" ipv4.method manual ipv4.addresses 10.20.6.21/24 ipv4.gateway 10.20.6.1
sudo nmcli con up "Wired connection 1"
```

## The same address twice
Every address may exist only **once** in a network. If two devices use the same one, the neighbours send their packets to one of them, and a minute later to the other. The connection seems to work, breaks off, and works again. Everybody looks for the fault in the wrong place.

It happens when somebody "just takes a free address", or when a fixed address lies in the range of the DHCP server. Many systems notice it and warn you: Windows shows a message about an IP address conflict. On Linux you can test an address before you use it:

```
sudo arping -D -c 2 10.20.6.22
```
An answer means: somebody already has it.

## Addresses with DHCP
Nobody types addresses into 200 laptops. A **DHCP** server gives them out. Often it runs on the router. Four messages are enough:

1. **Discover**: "Is there anybody who can give me an address?" (to everybody)
2. **Offer**: "You can have 10.20.6.100."
3. **Request**: "Yes, I take it."
4. **Acknowledge**: "It is yours for the next 24 hours."

With the address come the mask, the gateway and the DNS server. The time is called the **lease**, and the computer renews it before it ends.

| Fixed address | DHCP |
|---|---|
| Servers, printers, routers, cameras | Laptops, phones, desks |
| Always found under the same number | Nothing to type |
| Must be written down | Can also reserve a fixed address for one device |

## Circles and the spanning tree
Two cables between two switches sound clever: if one breaks, the other still works. But a frame for everybody (a broadcast) goes out of all ports. The second switch sends it back through the other cable, the first one sends it out again, and so on. Frames have no counter that stops them. Within a second the network is full of copies. This is called a **broadcast storm**, and it takes down the whole office.

So switches talk to each other with the **Spanning Tree Protocol** (STP). They find the circle and **block** one of its cables. In the Network Lab, it is shown in amber and dashed. If the other cable fails, the blocked one is opened. (Real switches with the old version of STP need up to 50 seconds to decide. This lab does it at once.)

Cheap switches without STP cannot do that. There, one cable with both ends in the same switch, plugged in by a helpful person, is enough for a storm.

## The way out
In its own network, a computer sends everything directly. For all other addresses, it needs a **default gateway**: the address of the router in its own network.

```
sudo ip route add default via 10.20.6.1
```

`ip r` shows the result, in the line that begins with `default via`. Computers that use DHCP get the gateway by themselves.

## Check in this order
1. Cable: is the light green?
2. Address: does `ip -br a` show the right one, with the right size?
3. Neighbour: does `ping` to a device in the same office work?
4. Gateway: does `ping 10.20.6.1` work?
5. Outside: does `ping 198.51.100.10` work?

## Walkthrough
1. Click **Switch** in the bar at the bottom
2. Connections, `pc1`, `sw1`
3. Click **Computer**, then Connections, `pc2`, `sw1`
4. `sudo ip addr add 10.20.6.21/24 dev eth0`
5. Click `pc2`, write `10.20.6.22/24` into "IP address / size", Enter
6. `ping -c 1 10.20.6.22`
7. Add another computer, connect it, and give `pc3` the address `10.20.6.22/24`
8. Change it to `10.20.6.23/24`
9. Add **Printer**, connect it, `10.20.6.50/24`, then `ping -c 1 10.20.6.50`
10. Add another switch, and connect `sw1` and `sw2` twice
11. Cable from `sw1` to `r1`, port GigabitEthernet0/0
12. Add a computer, connect it, and tick "Ask for an address (DHCP)": 10.20.6.100
13. `sudo ip route add default via 10.20.6.1`, then `ping -c 1 198.51.100.10`

## Further reading
- [RFC 2131, Dynamic Host Configuration Protocol](https://www.rfc-editor.org/rfc/rfc2131)
- [ip-address(8) manual page](https://man7.org/linux/man-pages/man8/ip-address.8.html)
- [CIS Critical Security Controls](https://www.cisecurity.org/controls/cis-controls-list)
