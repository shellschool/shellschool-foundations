# VLANs, many networks on one switch

Office, cameras and guests hang on the same switches, and everybody can reach everybody. Separate them without a single new cable, and then decide who may talk to whom.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/13-vlans) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One big network

### 1. Is it true? From the laptop of the visitor, `guest1`, ping your computer `10.20.10.21`

The visitor has given his laptop an address of the office. Nobody stopped him. Check whether his story is true, before you change anything. Then you can compare afterwards.

```
[guest1] ping -c 1 10.20.10.21
```

### 2. Look at the VLANs of `sw1`. In which VLAN are all ports now?

A new switch puts all its ports into the same VLAN. So everything that you plug in is in one network, no matter who it is.

- On sw1, the command begins with `show vlan`.
- `show vlan brief`. Which line has the ports Gi0/1 to Gi0/8?

**Answer:** `1`

## Three networks

### 3. Create the VLANs `10`, `20` and `30` on `sw1`, with the names from `~/vlan-plan.txt`

First the switch has to know the new VLANs. A VLAN has a number and a name. The number is what counts, the name is for people. The plan has both.

```
cat ~/vlan-plan.txt
[sw1] enable
[sw1] configure terminal
[sw1] vlan 10
[sw1] name office
[sw1] vlan 20
[sw1] name cameras
[sw1] vlan 30
[sw1] name guests
```

### 4. Put the ports Gi0/1 and Gi0/2 into the VLAN of the office

A port for a single computer is an access port. It belongs to exactly one VLAN. You can set several ports together with `interface range`.

```
[sw1] interface range Gi0/1 - 2
[sw1] switchport mode access
[sw1] switchport access vlan 10
```

### 5. Put the camera on Gi0/3 and the guest socket Gi0/5 into their VLANs

Now the camera and the visitor. As soon as you have finished, three separate networks run on the same switch, and no cable was moved.

```
[sw1] interface Gi0/3
[sw1] switchport mode access
[sw1] switchport access vlan 20
[sw1] interface Gi0/5
[sw1] switchport mode access
[sw1] switchport access vlan 30
```

### 6. Repeat the ping from `guest1`. Now it must fail

Always test that the forbidden thing really fails. The laptop asks with ARP for your computer. The question is a broadcast, and it stays in VLAN 30. So nobody answers, although the address would fit.

```
[guest1] ping -c 1 10.20.10.21
```

## Two switches

### 7. `pc1` has lost `pc2` on the other switch. Make the cable between the switches a **trunk**, on both ends

Your computer is in VLAN 10 now, but the cable to sw2 is still in VLAN 1. So the colleagues upstairs are gone. This one cable has to carry all VLANs. That is a trunk, and it needs the same setting at both ends.

```
[sw1] interface Gi0/7
[sw1] switchport mode trunk
[sw2] enable
[sw2] configure terminal
[sw2] interface Gi0/7
[sw2] switchport mode trunk
```

### 8. Record on `sw1: Gi0/7`, ping `pc2`, and open the ICMP packet. Which **Type** stands in the line Ethernet II now?

How does sw2 know to which VLAN a frame belongs? sw1 writes it into the frame. Record on the cable between them, and compare the frame with what you know from the lab about layers.

- In the Packet Viewer, double-click `sw1: Gi0/7`. It stands below, at the other devices.
- Then `ping -c 1 pc2` in the Terminal. Click the ICMP packet, and open Ethernet II.

**Answer:** `0x8100`

### 9. Allow only the VLANs `10,20,30` on the trunk, on both switches

A trunk carries all VLANs as long as you do not limit it, also those that somebody creates tomorrow. Allow only what is needed. VLAN 1 is not on the list, because nobody should be there.

```
[sw1] interface Gi0/7
[sw1] switchport trunk allowed vlan 10,20,30
[sw2] interface Gi0/7
[sw2] switchport trunk allowed vlan 10,20,30
```

## The way between them

### 10. Office and cameras need a router. Make Gi0/8 of `sw1` a trunk, too, but only for `10,20`

Office and cameras are two networks now, and between networks there has to be a router. It is connected with a single cable. So this cable becomes a trunk, too. The guests are missing here on purpose.

```
[sw1] interface Gi0/8
[sw1] switchport mode trunk
[sw1] switchport trunk allowed vlan 10,20
```

### 11. Give `r1` one interface for each: Gi0/0.10 for VLAN 10, and Gi0/0.20 for VLAN 20

The router has one cable, but it needs a foot in both networks. So you split the interface into two subinterfaces. Each gets the number of its VLAN and an address. This address is the gateway of the computers there.

```
[r1] enable
[r1] configure terminal
[r1] interface Gi0/0.10
[r1] encapsulation dot1q 10
[r1] ip address 10.20.10.1 255.255.255.0
[r1] interface Gi0/0.20
[r1] encapsulation dot1q 20
[r1] ip address 10.20.20.1 255.255.255.0
```

### 12. Reach the recorder `nvr1` in the other VLAN from `pc1`

Your computer is in VLAN 10, the recorder in VLAN 20 on the other switch. The packet goes to the router with the tag 10, and comes back on the same cable with the tag 20.

```
ping -c 1 nvr1
```

### 13. Which device carries the packets from one VLAN to the other? Give the address in line 1 of `traceroute -n nvr1`

Although both are on the same switches, every packet makes a detour over the router. That is wanted. This is the place where somebody can check it, with a firewall.

- `traceroute -n nvr1`
- The first line is the first router.

**Answer:** `10.20.10.1`

### 14. Switch off the ports of `sw1` that nobody uses, Gi0/4 and Gi0/6

Two ports are free, and they are still in VLAN 1 and switched on. Whoever plugs in there would at least hear something. A port that nobody needs is switched off. If you need it, it takes ten seconds to switch it on.

```
[sw1] interface range Gi0/4, Gi0/6
[sw1] shutdown
```
