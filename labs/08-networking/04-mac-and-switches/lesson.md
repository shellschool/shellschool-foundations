# MAC addresses and switches

## What you'll learn
- What a MAC address is, and what it tells you
- How a switch learns where everybody is
- How to use the command line of a switch
- How to protect ports in places where strangers sit

## MAC addresses
Every network card has an address of its own, the **MAC address**. It has 6 bytes, written as 12 hexadecimal digits:

| Written | Where |
|---|---|
| `00:1b:21:3a:4f:10` | Linux, macOS |
| `00-1B-21-3A-4F-10` | Windows |
| `001b.213a.4f10` | Many switches and routers |

The first half is the **OUI**. It belongs to the maker of the card, and the public list is kept by the IEEE. The second half is a serial number.

- `ff:ff:ff:ff:ff:ff` means everybody. A frame with this receiver is a **broadcast**.
- An address with a 2, 6, a or e in the second place was made up by software, for example by a virtual machine, or by a phone that hides its real address in a foreign Wi-Fi.
- With one command, everybody can give their card another address. So a MAC address is a name tag, not an identity card.

MAC addresses count only inside your own network. To the outside, the IP address is used. How both belong together is the subject of the lab about ARP.

```
$ ip link show eth0          your own card
$ ip n                       the neighbours that you have talked to
```

## The Ethernet frame
| Field | Size | Meaning |
|---|---|---|
| Destination | 6 bytes | Who should take this frame |
| Source | 6 bytes | Who has sent it |
| Type | 2 bytes | What is inside: `0x0800` IPv4, `0x0806` ARP |
| Content | 46 to 1,500 bytes | For example an IP packet |
| Checksum (FCS) | 4 bytes | Finds damage on the way |

## How a switch learns
Nobody tells a switch where the devices are. It finds out by itself, with three rules:

1. **Learn**: look at the source address of every frame, and write down on which port it came in.
2. **Forward**: if the destination is in the table, send the frame only out of that port.
3. **Flood**: if it is not in the table, or if the frame is for everybody, send it out of all other ports.

The list is called the **MAC address table**. An entry that is not used is deleted after 5 minutes, because devices move.

A **hub** knows none of this. It repeats every signal on all ports. So everybody on a hub can read along. On a switch, you see only your own frames and the broadcasts. That is one reason why hubs have disappeared, and why attackers try to fill the MAC table with invented addresses: a switch with a full table floods like a hub (**MAC flooding**).

## The command line of a switch
Large switches have a command line. The style in this lab is used by many makers, with small differences. You move between **modes**, and the prompt tells you where you are:

| Prompt | Mode | How you get there |
|---|---|---|
| `sw1>` | User mode: look at a few things | At the beginning |
| `sw1#` | Privileged mode: see everything | `enable` |
| `sw1(config)#` | Change the whole switch | `configure terminal` |
| `sw1(config-if)#` | Change one interface | `interface GigabitEthernet0/3` |

`exit` goes one step back, and `end` goes back to `#`.

| Good to know | |
|---|---|
| `?` | Shows what you can type here. `show ?` shows what comes after show |
| Tab | Completes a word |
| Short forms | As long as it is clear, you may shorten: `sh mac add` is `show mac address-table`, `conf t` is `configure terminal`, `int g0/3` is an interface |
| `no` in front | Takes a setting back: `no shutdown` switches a port on |
| `do` in front | Uses a show command while you are in the configuration |
| `^` | Points to the place in your line that the switch did not understand |

Ports are called `GigabitEthernet0/3`, short `Gi0/3`: kind of port, number of the unit, number of the port.

| Command | Shows |
|---|---|
| `show mac address-table` | Who is behind which port |
| `show interfaces status` | All ports: connected, speed, VLAN |
| `show running-config` | The configuration that is in use |
| `clear mac address-table dynamic` | Forgets what was learned |

On a real switch you connect with a console cable or with SSH, and the privileged mode has a password. Long outputs stop with `--More--`. This lab leaves these three things out.

## Protect the ports
A socket in a waiting room is a door into the network. Three simple measures:

```
sw1# configure terminal
sw1(config)# interface Gi0/3
sw1(config-if)# description web01
sw1(config-if)# exit
sw1(config)# interface Gi0/8
sw1(config-if)# shutdown
```

1. **Describe** every port. In a hurry, nobody knows what port 3 was.
2. **Switch off** what nobody uses.
3. **Port security** limits how many MAC addresses may use a port:

```
sw1(config)# interface Gi0/5
sw1(config-if)# switchport mode access
sw1(config-if)# switchport port-security
sw1(config-if)# switchport port-security maximum 1
```
If one more address appears, the switch stops the port. The state is called `err-disabled`. After you have removed the reason, `shutdown` and then `no shutdown` bring it back.

Because MAC addresses can be copied, this stops curious visitors, not determined attackers. For real protection, every device has to prove who it is before the port opens. The standard for that is **802.1X**.

### Save it
Changes work at once, but they live in the memory of the switch (`running-config`). After a power cut they are gone. This saves them for the next start (`startup-config`):

```
sw1# copy running-config startup-config
```
`write memory`, short `wr`, does the same.

## Walkthrough
1. `ip link show eth0`: 00:1b:21:3a:4f:10
2. `ping -c 1 kiosk1`, `ip n`, `cat ~/oui.txt`: B8-27-EB is Raspberry Pi Foundation
3. On sw1: `enable`
4. `show mac address-table`
5. `ping -c 1 web01`, `ip n`: 00:50:56:0a:14:20. In the table of the switch: Gi0/3
6. `clear mac address-table dynamic`, then `ping -c 1 web01`
7. Clear again, Simulation, ping, Capture / Forward: pc2, web01, printer1 and hub1, so 4
8. guest1
9. Delete the cable between kiosk1 and hub1, and connect kiosk1 with sw1
10. `configure terminal`, `interface Gi0/3`, `description web01`
11. `interface Gi0/8`, `shutdown`
12. `interface Gi0/5`, `switchport mode access`, `switchport port-security`
13. Connect kiosk1 with hub1 again, then ping web01 from kiosk1 and from guest1: the port stops
14. `end`, `copy running-config startup-config`

## Further reading
- [IEEE public list of makers (OUI)](https://standards-oui.ieee.org/)
- [RFC 7042, IETF Protocol and Documentation Usage for IEEE 802 Parameters](https://www.rfc-editor.org/rfc/rfc7042)
- [MITRE ATT&CK T1200, Hardware Additions](https://attack.mitre.org/techniques/T1200/)
