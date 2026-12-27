# MAC addresses and switches

How does a switch know where to send a frame? Watch it learn, make it forget, use its command line, and lock a socket in the waiting room.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/04-mac-and-switches) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Name tags

### 1. Which MAC address does the card `eth0` of your computer have?

Every network card has a number of its own, the **MAC address**. `ip link` shows the cards of your computer. The number stands after `link/ether`.

- Type `ip link` into the Terminal. `lo` is not a real card, so look at eth0.
- Six pairs of hexadecimal digits with colons between them.

**Answer:** `00:1b:21:3a:4f:10`

### 2. Ping `kiosk1`, then look at `ip n`. Who made its network card?

The first three bytes belong to the maker of the card. So a MAC address often tells you what kind of device you have found. `ip n` lists the neighbours that your computer has talked to. That is why you need the ping first.

- `ping -c 1 kiosk1`, then `ip n`. The MAC address stands after `lladdr`.
- It begins with `b8:27:eb`. Compare it with the list: `cat ~/oui.txt`.

**Answer:** `raspberry pi foundation`

## The switch learns

### 3. Open the command line of `sw1`, and enter the privileged mode

Double-click the switch in the Network Lab to open its command line. The prompt `sw1>` means that you may look at only a few things. In the privileged mode, the prompt ends with `#`.

```
[sw1] enable
```

### 4. Show the MAC address table of the switch

This table is the memory of the switch: which MAC address is behind which port. You may shorten the words, as long as they are clear, and Tab completes them.

```
[sw1] show mac address-table
```

### 5. Behind which port is `web01`? Its MAC address is in your `ip n`, after a ping

You need two lists. Your computer knows which MAC address belongs to web01. The switch knows on which port this MAC address is. Watch out: the switch writes the number in groups of four digits.

- `ping -c 1 web01` and `ip n` on your computer give you the MAC address.
- It is 00:50:56:0a:14:20. The switch writes 0050.560a.1420. Look at the column Ports.

**Answer:** `gi0/3`

### 6. Let the switch forget everything it has learned, then ping `web01` again. The table fills up by itself

The switch learns from every frame that comes in: this sender is behind this port. You can watch it. Make it forget everything, and send one ping. Two entries come back at once.

```
[sw1] clear mac address-table dynamic
ping -c 1 web01
[sw1] show mac address-table
```

### 7. Clear the table once more, and ping `web01` in Simulation mode. To how many devices does `sw1` send the first ICMP frame, because it does not know the receiver?

What does a switch do when it does not know the receiver? It cannot throw the frame away. So it sends the frame to everybody, except back to the sender. This is called **flooding**. Only the right one takes it, and answers.

- Clear the table, switch the Network Lab to Simulation, and send the ping. Your computer still knows the MAC address, so the first event is ICMP, not ARP.
- Press Capture / Forward twice, and count the envelopes that leave `sw1`.

**Answer:** `4`

## The waiting room

### 8. `kiosk1` talks to `web01`. Which device in the waiting room gets a copy of every frame, although it is none of its business?

A hub does not learn. It repeats every frame on all ports. So everybody on the hub gets everything, and only the politeness of the network cards keeps them from reading it. Try it: ping web01 from the kiosk, in Simulation mode, and watch the hub.

- Look at the devices that hang on the same hub as `kiosk1`.
- Follow a ping from kiosk1 to web01 in the Event List. Where does the hub send it?

**Answer:** `guest1`

### 9. Take `kiosk1` off the hub, and connect it directly with port Gi0/6 of `sw1`

The kiosk belongs on the switch. There, only the frames that are meant for a device arrive at its port.

- Delete the cable kiosk1 to hub1, then Connections, `kiosk1`, `sw1`.
- The switch takes the next free port, Gi0/6.

### 10. Write down where the cable goes: give port Gi0/3 the description `web01`

In a real cabinet, 48 cables look the same. A **description** at the port saves an hour in the night when something breaks. You have to go into the configuration, and there into the interface.

```
[sw1] configure terminal
[sw1] interface Gi0/3
[sw1] description web01
```

### 11. Port Gi0/8 is not used. Switch it off

A port that nobody uses is an open window. Switched off, it does nothing, even if somebody plugs in a cable.

```
[sw1] interface Gi0/8
[sw1] shutdown
```

### 12. The socket in the waiting room (Gi0/5): allow only one MAC address there

The hub hangs on Gi0/5. **Port security** remembers the first MAC address that it sees there. If another one appears, the switch stops the port. It works only on a port in access mode, so set that first.

```
[sw1] interface Gi0/5
[sw1] switchport mode access
[sw1] switchport port-security
```

### 13. Test it: plug `kiosk1` back into the hub, and let both devices ping `web01`. What does the switch do?

A protection that nobody has tested is only a hope. Bring a second device onto the protected port, and watch. The switch shows the port as `err-disabled`.

```
[guest1] ping -c 1 web01
[kiosk1] ping -c 1 web01
```

### 14. Save the configuration, so that it survives a power cut

Your changes are in the memory of the switch, and a power cut deletes them. Every administrator has forgotten this once. Copy the running configuration to the one for the next start.

```
[sw1] end
[sw1] write memory
```
