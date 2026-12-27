# Masks and CIDR

## What you'll learn
- How an address is divided into network and device
- How to write a prefix as a mask, and back
- How a computer decides if somebody is a neighbour
- What happens when a mask is wrong

## Two parts in one address
An IP address has two parts, like a phone number with an area code:

- the **network part**: the same for all devices in one network
- the **device part** (also called host part): different for each device

The **mask** says where the first part ends. It has 32 bits, like the address: first only ones, then only zeros. Where the mask has a 1, the bit of the address belongs to the network.

```
Address   10.20.4.21       00001010.00010100.00000100.0 0010101
Mask      255.255.255.128  11111111.11111111.11111111.1 0000000
                           <------- network -------->   <device>
```

### Two ways to write it
| Prefix (CIDR) | Mask | Devices |
|---|---|---|
| `/8` | 255.0.0.0 | 16,777,214 |
| `/16` | 255.255.0.0 | 65,534 |
| `/24` | 255.255.255.0 | 254 |
| `/25` | 255.255.255.128 | 126 |
| `/26` | 255.255.255.192 | 62 |
| `/27` | 255.255.255.224 | 30 |
| `/28` | 255.255.255.240 | 14 |
| `/29` | 255.255.255.248 | 6 |
| `/30` | 255.255.255.252 | 2 |
| `/32` | 255.255.255.255 | 1, a single address |

The **prefix** counts the ones. This way of writing is called **CIDR**. Linux and most documents use it. Windows and older devices want the long form. A *larger* prefix means a *smaller* network.

To learn the last number of a mask, remember the row 128, 192, 224, 240, 248, 252, 254, 255. Each step switches one more bit on.

(Before 1993 there were only three fixed sizes, called class A, B and C. You still hear "a class C network" for a /24.)

## Network address and broadcast
In every network, two addresses are not for devices:

| Address | How to find it | In 10.20.4.0/25 |
|---|---|---|
| **Network address** | All device bits are 0 | 10.20.4.0 |
| First device | One more | 10.20.4.1 |
| Last device | One before the broadcast | 10.20.4.126 |
| **Broadcast** | All device bits are 1 | 10.20.4.127 |

So the number of devices is 2 to the power of the device bits, minus 2. A /25 has 7 device bits: 128 - 2 = 126.

The only exceptions are `/31`, which has two addresses and uses both for a line between two routers, and `/32` for a single address.

On Linux, `ipcalc 10.20.4.21/25` prints all of this. The **Subnet Bench** shows it as switches.

## Neighbour or not?
Before a computer sends a packet, it asks one question: **is the receiver in my own network?** It takes its own mask, and compares the network parts.

- The same: the receiver is a neighbour. The packet goes to it directly.
- Different: the packet goes to the **default gateway**, the router. It will know the way.

Example with 10.20.4.21/25:

| Receiver | Bit 25 | Decision |
|---|---|---|
| 10.20.4.100 | 0, as for .21 | Neighbour, directly |
| 10.20.4.140 | 1, not the same | To the gateway |

`ip route get ADDRESS` on Linux shows what your computer decides. If there is a `via` in the answer, the packet goes to a router.

## When the mask is wrong
Each computer decides only with its **own** mask. Nobody checks if it is the right one. So a wrong mask leads to strange faults:

| Mistake | What happens |
|---|---|
| Prefix too short, `/24` instead of `/25` (network too large) | The computer takes strangers for neighbours. It calls them in its own network, and nobody answers. Real neighbours work |
| Prefix too long, `/30` instead of `/25` (network too small) | It takes neighbours for strangers. If the gateway is outside its tiny network, it cannot even use that |

"I can reach some computers, but not others" is the typical sentence. Then look at the mask, on both sides.

### Repair it
On Linux, remove the wrong address and add the right one:

```
sudo ip addr del 10.20.4.25/30 dev eth0
sudo ip addr add 10.20.4.25/25 dev eth0
sudo ip route add default via 10.20.4.1
```

On Windows, in a command prompt with administrator rights:

```
netsh interface ip set address "Ethernet" static 10.20.4.22 255.255.255.128 10.20.4.1
```
The three numbers are the address, the mask and the gateway. The network settings window asks for the same.

## Why small networks are safer
A broadcast reaches everybody in the network. An attacker in the same network can listen, and lie to the neighbours. Between two networks stands a router, and there you can put a firewall. So smaller networks are not only tidier. They are a border that you can guard.

## Walkthrough
1. `ip -br a`: 25
2. Subnet Bench, prefix 25: 255.255.255.128
3. `ipcalc 10.20.4.21/25`: 126
4. 10.20.4.127
5. Subnet Bench: 10.20.4.21 with prefix 25, other address 10.20.4.140
6. `ip route get 10.20.4.140`: via 10.20.4.1
7. Tab Practice: three of each kind
8. On pc2: `ping -n 1 10.20.4.140`
9. On pc2: `ipconfig`: 255.255.255.0
10. `netsh interface ip set address "Ethernet" static 10.20.4.22 255.255.255.128 10.20.4.1`
11. 2
12. On lap1: remove /30, add /25, add the default route

## Further reading
- [RFC 4632, Classless Inter-domain Routing (CIDR)](https://www.rfc-editor.org/rfc/rfc4632)
- [RFC 3021, Using 31-Bit Prefixes](https://www.rfc-editor.org/rfc/rfc3021)
- [ip-route(8) manual page](https://man7.org/linux/man-pages/man8/ip-route.8.html)
