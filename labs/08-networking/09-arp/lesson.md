# ARP, from IP to MAC

## What you'll learn
- How a computer finds the MAC address of a neighbour
- How to read the ARP cache
- How an attacker uses ARP to get between two computers
- What you can do against it

## The missing piece
Your program knows an IP address. The network card needs a MAC address for the frame. Something has to connect the two: the **Address Resolution Protocol**, ARP.

It works like a question in a room full of people:

1. "Who has 10.20.4.20? Tell 10.20.4.21." The question goes to everybody, to the MAC address `ff:ff:ff:ff:ff:ff`.
2. Everybody hears it. All except one stay silent.
3. 10.20.4.20 answers, directly: "10.20.4.20 is at 00:50:56:0a:14:20."
4. Your computer writes the answer into its **ARP cache**, and sends the packet.

If nobody answers after three questions, you see `Destination Host Unreachable`.

### Only for neighbours
ARP does not pass routers. If the receiver is in another network, your computer does not ask for him at all. It asks for the MAC address of the **default gateway**, and sends the packet there. So in the cache you will find neighbours and the router, but never a server on the internet.

## The ARP cache
| System | Show | Delete |
|---|---|---|
| Linux | `ip neigh`, short `ip n` | `sudo ip neigh flush all` |
| Linux, older | `arp -n` | `sudo arp -d ADDRESS` |
| Windows | `arp -a` | `arp -d *` |
| Router | `show ip arp` | `clear arp-cache` |

Linux adds a state to each line:

| State | Meaning |
|---|---|
| `REACHABLE` | Confirmed a moment ago |
| `STALE` | Older. It is used, but checked again |
| `INCOMPLETE` | Asked, no answer yet |
| `FAILED` | Nobody answered |
| `PERMANENT` | Written by hand. It never changes |

Entries disappear after a while, because devices and cards change. Windows calls learned entries `dynamic` and fixed ones `static`.

### In the Packet Viewer
The display filter is `arp`. In a question, the field **Target MAC address** is all zeros: this is what the sender wants to know. A computer may also announce its address without being asked (**gratuitous ARP**), for example after a change.

## The lie: ARP spoofing
ARP is from 1982. Nobody checks if an answer is true. Nobody even checks if there was a question. If a message says "10.20.4.1 is at 08:00:27:e4:77:5a", most computers write it down.

An attacker in the same network uses that. He tells your computer: "I am the router." And he tells the router: "I am your computer." From now on, all packets between the two go through his machine. He passes them on, so everything still works. This position is called **man in the middle** (or adversary in the middle), and the trick is **ARP spoofing** or ARP poisoning. He can read everything that is not encrypted, change it, or simply stop it.

It works only inside one network. An attacker on the other side of the world cannot do it.

### How you notice it
- The MAC address of the gateway is not the one in your inventory
- Two IP addresses have the same MAC address
- In a capture, there are many ARP answers without questions. The Packet Viewer warns: `duplicate use of 10.20.4.1 detected!`
- The entry changes back and forth

Keep an inventory: which address, which MAC address, which port. Without it, you cannot tell right from wrong.

### Find the device
The switch knows behind which port a MAC address is: `show mac address-table`. Then follow the cable.

## Protection
| Measure | Where | Good for |
|---|---|---|
| Encryption: HTTPS, SSH, VPN | Everywhere | The most important one. The attacker sees only noise |
| A fixed ARP entry | One computer | A few important machines. Nobody does it for 200 laptops |
| **Dynamic ARP inspection** (DAI) | The switch | Everybody in the network |
| Small networks (VLANs) | The switch | Guests cannot reach the office at all |

A fixed entry on Linux:

```
sudo ip neigh replace 10.20.4.1 lladdr 00:1b:21:77:00:01 dev eth0
```

### Dynamic ARP inspection
The switch keeps a list: which IP address belongs to which MAC address on which port. Usually it learns this list by watching DHCP (**DHCP snooping**). You can also write it by hand. With DAI, the switch compares every ARP message on normal ports with this list, and drops what does not fit.

Ports to other switches and to the router are **trusted**: the switch does not check them.

```
sw1(config)# interface Gi0/8
sw1(config-if)# ip arp inspection trust
sw1(config-if)# exit
sw1(config)# ip arp inspection vlan 1
sw1# show ip arp inspection
```

First trust the router port, then switch it on. In the other order you cut off the router, because it is not in the list. `show ip source binding` prints the list.

## Allowed or not?
Do not try ARP spoofing in a network that is not yours. It redirects the traffic of other people, and that is a crime in most countries. In this lab, a simulated laptop does it, and you are the one who finds it.

## Walkthrough
1. `sudo ip neigh flush all`
2. Packet Viewer, `eth0`, then `ping -c 1 web01`, click the first line with ARP
3. ff:ff:ff:ff:ff:ff
4. 00:50:56:0a:14:20
5. On pc2: `ping -n 1 10.20.4.20`, `arp -a`
6. `ping -c 1 www.example`: it asks for 10.20.4.1
7. `ip n`: 08:00:27:e4:77:5a
8. On sw1: `show mac address-table`: Gi0/6
9. `curl http://www.example/`, then Network Lab, What happens: guest1 reads it and sends it on
10. `sudo ip neigh replace 10.20.4.1 lladdr 00:1b:21:77:00:01 dev eth0`
11. On sw1: `enable`, `configure terminal`, `interface Gi0/8`, `ip arp inspection trust`
12. `exit`, `ip arp inspection vlan 1`
13. `interface Gi0/6`, `shutdown`

## Further reading
- [RFC 826, An Ethernet Address Resolution Protocol](https://www.rfc-editor.org/rfc/rfc826)
- [MITRE ATT&CK T1557.002, ARP Cache Poisoning](https://attack.mitre.org/techniques/T1557/002/)
- [ip-neighbour(8) manual page](https://man7.org/linux/man-pages/man8/ip-neighbour.8.html)
