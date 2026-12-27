# Cables, Wi-Fi and hardware

## What you'll learn
- Which cable fits which speed and distance
- How to find a broken cable, with a tester and from the Terminal
- How Wi-Fi shares the air, and why the channel matters
- What the boxes in a network cabinet do

## Copper cables
The usual network cable has eight copper wires. They are twisted in four **pairs**, because twisting keeps disturbances out. So it is called **twisted pair**. The plug has eight contacts and is known as **RJ45**.

| Category | Speed | Length | Remark |
|---|---|---|---|
| Cat 5 | 100 Mbit/s | 100 m | Old. Replace it when you see it |
| Cat 5e | 1 Gbit/s | 100 m | Fine for most desks. 2.5 Gbit/s often works |
| Cat 6 | 1 Gbit/s, 10 Gbit/s | 100 m, up to 55 m | The usual choice today |
| Cat 6A | 10 Gbit/s | 100 m | Thicker, for new buildings |
| Cat 8 | 40 Gbit/s | 30 m | Inside data centres |

The limit of **100 metres** counts for the whole way, with the plugs and the short cables at both ends.

**U/UTP** has no metal around the pairs. **S/FTP** has a shield of foil and mesh, for places with strong disturbances, such as a machine hall. With **PoE** (Power over Ethernet), the same cable also brings electricity to cameras, phones and access points.

### Two pairs or four
| Speed | Pairs in use | Pins |
|---|---|---|
| 10 and 100 Mbit/s | 2 | 1, 2, 3, 6 |
| 1 Gbit/s and more | 4 | all eight |

This explains a common riddle. Two devices agree on the best speed that works on both sides, which is called **autonegotiation**. If the pair on pins 4 and 5 or 7 and 8 is broken, they fall back to 100 Mbit/s. The computer still works, only ten times slower, and nobody looks at the cable.

## Glass fibre
In a **fibre**, light carries the data. It is thinner than a hair, it does not care about electricity or lightning, and it reaches far.

| Kind | Reach | Use |
|---|---|---|
| **Multi-mode** | Up to about 300 to 550 m | Between racks and floors |
| **Single-mode** | 10 km, with stronger lasers 80 km and more | Between buildings and cities, across the sea |

A fibre needs special plugs and modules (**SFP**) in the switch. Never look into the end of one: the light is invisible, and it can hurt your eye.

## Is it the cable?
Start at the bottom. No setting in the world repairs a broken wire.

| Question | How to find out |
|---|---|
| Is there a link? | The small light at the socket. `ip -br a` says `UP` or `DOWN` |
| How fast is it? | `ethtool eth0`, the line `Speed` |
| Do frames arrive damaged? | `ethtool -S eth0`, or `ip -s link`: errors |
| Are packets lost? | `ping -c 20 -i 0.2 host`: the last line shows `packet loss` |
| How much really gets through? | `iperf3 -c host`. The other side runs `iperf3 -s` |
| Which wire is broken? | A **cable tester**. It sends a signal through all eight wires |

Every Ethernet frame ends with a checksum, called **CRC**. The network card calculates it again. If the two numbers are different, the frame is thrown away without a word, and the counter `rx_crc_errors` goes up. A few errors in a year are normal. Many errors mean a bad cable, a loose plug or a dying port.

```
$ ethtool eth0
        Speed: 100Mb/s
        Duplex: Full
        Link detected: yes
```
**Full duplex** means that both sides send at the same time. **Half duplex** means that they take turns, as in old networks. If one side uses full and the other half, frames are lost all the time.

In the Network Lab, click a cable to see the tester, the speed and the damaged frames. The button "Replace with a new cable" does what it says. With the tool **Connections** you connect two devices, and next to it you choose the kind of cable.

## Wi-Fi
Wi-Fi is a network by radio. An **access point** (AP) connects the radio with the cable. The name of a network is its **SSID**, for example Harbourline.

### Bands and channels
| Band | Reach | Room |
|---|---|---|
| 2.4 GHz | Far, also through walls | Only 3 channels without overlap: **1, 6, 11**. Often full |
| 5 GHz | Shorter | Many channels, much faster |
| 6 GHz | Shorter still | Very much room, only for new devices |

The air is shared by everybody. On the same channel, all networks take turns, like people in one conversation. That works, but everybody becomes slower. If two networks use **overlapping** channels, such as 1 and 4, it is worse: they do not understand each other, and talk at the same time.

On 2.4 GHz, a channel is 5 MHz further than the one before, but a network is about 20 MHz wide. So you leave a gap of five: 1, 6, 11.

### Signal strength
The signal is measured in **dBm**. The numbers are negative, and closer to 0 is stronger. Every 3 dB less is half the power.

| Signal | Means |
|---|---|
| -30 to -55 dBm | Excellent |
| -56 to -67 dBm | Good, also for calls and video |
| -68 to -75 dBm | Weak. Web pages work, calls stutter |
| below -80 dBm | Hardly usable |

Distance, walls, metal and water make the signal weaker. A better place for the access point helps more than more power.

| Name | Standard | Year |
|---|---|---|
| Wi-Fi 4 | 802.11n | 2009 |
| Wi-Fi 5 | 802.11ac | 2013 |
| Wi-Fi 6 and 6E | 802.11ax | 2021 |
| Wi-Fi 7 | 802.11be | 2024 |

On Linux, `nmcli dev wifi list` shows the networks around you, and this connects:

```
nmcli dev wifi connect Harbourline password "the password"
```

## The boxes in the cabinet
| Device | What it does | Looks at |
|---|---|---|
| **Network card** (NIC) | Connects a computer with a cable or by radio | Everything it receives |
| **Modem** | Translates between your network and the line of the provider | The signal |
| **Hub** | Repeats every signal on all ports. Extinct, and a gift for eavesdroppers | Nothing |
| **Switch** | Sends each frame only where it belongs | MAC addresses |
| **Access point** | A bridge between radio and cable | MAC addresses |
| **Router** | Connects networks | IP addresses |
| **Firewall** | Decides what may pass | Addresses, ports, content |
| **Patch panel** | Where all cables from the walls end. No electronics | Nothing |

The box from your internet provider is five of these in one: modem, router, switch, access point and firewall.

## Physical security
A network socket in a waiting room is a door into your network. Whoever can touch the cabinet can plug in a device, or cut everybody off. So: lock the cabinet, switch unused ports off, and label the cables. Glass fibre is harder to listen to than copper, but not impossible.

## Walkthrough
1. `ethtool eth0`: Speed 100Mb/s
2. Click the cable between pc1 and sw1: 4 wires are broken
3. Replace with a new cable
4. Click the cable of pc2 and replace it, then `ping -c 1 pc2`
5. `ping -c 20 -i 0.2 nas1`: some are lost
6. On nas1: `ethtool -S eth0`: `rx_crc_errors`
7. Replace the cable of nas1, then `iperf3 -c nas1`
8. Choose Connections, then Fibre, and connect sw1 with sw2
9. `ping -c 1 cam1`
10. Wi-Fi Analyser: channel 4
11. Click `ap1`: channel 6
12. On lap1: `nmcli dev wifi connect Harbourline password seagull-on-the-crane`
13. Drag `lap1` closer to `ap1`

## Further reading
- [Wi-Fi Alliance: Discover Wi-Fi](https://www.wi-fi.org/discover-wi-fi)
- [ethtool(8) manual page](https://man7.org/linux/man-pages/man8/ethtool.8.html)
- [nmcli reference](https://networkmanager.dev/docs/api/latest/nmcli.html)
