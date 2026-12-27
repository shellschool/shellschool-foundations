# VLANs, many networks on one switch

## What you'll learn
- Why networks are cut into parts
- How a switch becomes several switches
- What a trunk is, and what a tagged frame looks like
- How a router connects VLANs, and who decides what may pass
- Which settings protect you against tricks

## Why separate at all
In a flat network, every device can talk to every other one. That is comfortable, also for an attacker. If he gets into the camera in the yard, he can try the computer of the accountant next.

Separating a network into parts is called **segmentation**. It brings three things:

| | |
|---|---|
| **Security** | A break-in stays in one part. The way to the others leads through a point where you can check |
| **Less noise** | Broadcasts, such as ARP, reach only the devices of the same part |
| **Order** | Rules can be written for groups: "guests only to the internet" |

Typical parts: office, servers, printers, cameras and machines, telephones, guests, and one for the administration of switches and routers.

## One switch, several networks
You could buy one switch for each part. It is cheaper with **VLANs** (virtual LAN). You tell the switch which port belongs to which VLAN. Frames never leave their VLAN. For the devices it looks as if they were on different switches.

A VLAN has a **number** from 1 to 4094 and a name. From the start, all ports are in **VLAN 1**. The numbers 1002 to 1005 in the list are left over from old techniques.

The devices know nothing about it. A computer sends normal frames, and the port decides. That is why a visitor gains nothing by giving himself an address of the office: his frames never get there.

```
sw1# show vlan brief

VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Gi0/4, Gi0/6
10   office                           active    Gi0/1, Gi0/2
20   cameras                          active    Gi0/3
30   guests                           active    Gi0/5
```

### Create a VLAN
```
sw1(config)# vlan 10
sw1(config-vlan)# name office
```

### Put a port into it
A port for one VLAN is called an **access port**.

```
sw1(config)# interface GigabitEthernet0/1
sw1(config-if)# switchport mode access
sw1(config-if)# switchport access vlan 10
```

For several ports at once: `interface range Gi0/1 - 2`.

Normally each VLAN gets its own IP network. The number of the VLAN often appears in the address, here 10.20.**10**.0/24 for VLAN 10. That is not a rule, but it helps people.

## Trunks: many VLANs on one cable
Office computers hang on both switches. Do you need one cable for each VLAN between them? No. A **trunk** carries many VLANs. So that the other switch knows where a frame belongs, the sender puts a **tag** into it. The standard is **IEEE 802.1Q**, often written dot1q.

```
without a tag   | to | from | Type 0x0800 | IP packet ...
with a tag      | to | from | 0x8100 | VLAN 10 | Type 0x0800 | IP packet ...
```

The tag has 4 bytes. The first two are always **0x8100**: "a tag follows". 12 of the other bits are the number of the VLAN. The last switch takes the tag out again, before the frame goes to a computer.

```
sw1(config)# interface GigabitEthernet0/7
sw1(config-if)# switchport mode trunk
sw1(config-if)# switchport trunk allowed vlan 10,20,30
```

Both ends must have the same settings. `show interfaces trunk` shows them. If one side is a trunk and the other an access port, only one VLAN gets through, or none.

Other makers use other words for the same thing: an access port is an **untagged** port, and a trunk carries **tagged** VLANs.

### The native VLAN
One VLAN may travel on a trunk without a tag. It is called the **native VLAN**, and normally it is VLAN 1. Use a number for it that has no devices: `switchport trunk native vlan 999`, on both ends.

### See a tag
In the Packet Viewer of this lab, you can record on the cable between the switches, `sw1: Gi0/7`. Real life is harder: a computer sees no tags on its own port. Administrators connect a computer to a **mirror port**, or put a small device called a tap into the cable.

## A router between VLANs
Two VLANs are two networks. Between them, there is no way without a router. A router with one cable is enough, if this cable is a trunk. This is called **router on a stick**. The router gets one **subinterface** for each VLAN:

```
r1(config)# interface GigabitEthernet0/0.10
r1(config-subif)# encapsulation dot1q 10
r1(config-subif)# ip address 10.20.10.1 255.255.255.0
```

First the tag, then the address. The number behind the dot is only a name, but everybody uses the VLAN number. The computers use this address as their gateway.

Large companies use a switch that can route by itself (a **layer 3 switch**), or let the **firewall** do it. That is the best place for security: every packet from one VLAN to another passes it.

**Important:** a router without rules connects everything again. The VLANs then bring order, but no protection. In this lab, the guests are safe because VLAN 30 does not reach the router. For office and cameras, the next step would be a rule: the office may open connections to the recorder, the cameras may not open any to the office. How to write such rules is the subject of the module about firewalls.

## Tricks, and what helps
| Trick | How it works | What helps |
|---|---|---|
| Plugging in somewhere | A free socket leads into VLAN 1 | Switch unused ports off, or put them into a VLAN that leads nowhere |
| Pretending to be a switch | Some switches agree on a trunk with whoever asks. Then the attacker gets all VLANs | `switchport mode access` on every port for computers. On many devices also `switchport nonegotiate` |
| Two tags in one frame | The first switch removes one tag, the second reads the other. It works only one way, and only from the native VLAN | A native VLAN without devices |
| Attacking the gate | The router or firewall is reachable from all VLANs | Allow its administration only from one VLAN |

Jumping from one VLAN into another is called **VLAN hopping**. On switches with proper settings it does not work.

## Check your work
| Command | Question |
|---|---|
| `show vlan brief` | Which port is in which VLAN? |
| `show interfaces trunk` | Which VLANs travel on which trunk? |
| `show interfaces status` | What is connected, off, or a trunk? |
| `show mac address-table` | In which VLAN did the switch see this device? |

And always test both sides: does what should work still work, and does what must not work really fail?

## Walkthrough
1. On guest1: `ping -c 1 10.20.10.21`
2. On sw1: `show vlan brief`: all in VLAN 1
3. `enable`, `configure terminal`, `vlan 10`, `name office`, `vlan 20`, `name cameras`, `vlan 30`, `name guests`
4. `interface range Gi0/1 - 2`, `switchport mode access`, `switchport access vlan 10`
5. `interface Gi0/3`, `switchport access vlan 20`, `interface Gi0/5`, `switchport access vlan 30`
6. On guest1: `ping -c 1 10.20.10.21`: Destination Host Unreachable
7. On sw1 and sw2: `interface Gi0/7`, `switchport mode trunk`
8. In the Packet Viewer, double-click `sw1: Gi0/7`, `ping -c 1 pc2`: Type 802.1Q Virtual LAN (0x8100)
9. On both: `switchport trunk allowed vlan 10,20,30`
10. On sw1: `interface Gi0/8`, `switchport mode trunk`, `switchport trunk allowed vlan 10,20`
11. On r1: `interface Gi0/0.10`, `encapsulation dot1q 10`, `ip address 10.20.10.1 255.255.255.0`, and the same for 20
12. `ping -c 1 nvr1`
13. `traceroute -n nvr1`: 10.20.10.1
14. On sw1: `interface range Gi0/4, Gi0/6`, `shutdown`

## Further reading
- [IEEE 802.1Q, Bridges and Bridged Networks](https://standards.ieee.org/ieee/802.1Q/10323/)
- [CISA: Layering Network Security Through Segmentation](https://www.cisa.gov/resources-tools/resources/layering-network-security-through-segmentation-infographic)
- [NIST SP 800-207, Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
