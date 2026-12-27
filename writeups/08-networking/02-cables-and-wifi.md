# Cables, Wi-Fi and hardware

A slow computer, a dead one, a server that loses packets, and a laptop without signal. Test the cables, lay a glass fibre, and find a free channel in the air.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/02-cables-and-wifi) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The slow one and the dead one

### 1. Ask the network card of `pc1` about its cable. How fast is the link?

When something is slow, begin at the bottom. `ethtool` asks the network card what it knows about the cable: the speed on which both ends agreed, and if there is a link at all. The card of `pc1` and the switch can both do 1000 Mbit/s.

- Type the command from the task into the Terminal. You need no `sudo` for reading.
- Look at the line that begins with `Speed:`.

**Answer:** `100`

### 2. Click the cable of `pc1` in the Network Lab. How many of its eight wires are broken?

A network cable has eight wires in four pairs. The tester sends a signal through each of them. 100 Mbit/s needs only two pairs, but 1 Gbit/s needs all four. So a half broken cable still works, but slowly.

- In the Network Lab, click the line between `pc1` and `sw1`.
- The panel shows a cable tester with eight coloured lines. Broken ones have a gap and an x.

**Answer:** `4`

### 3. Replace this cable. Then the link has the full speed of 1 Gbit/s

Nobody repairs the inside of a cable. You throw it away and take a new one. The two ends then agree on a new speed by themselves.

- Click the cable between pc1 and sw1, then **Replace with a new cable**.
- Check it with `ethtool eth0`.

### 4. `pc2` has no link at all. Find the reason, repair it, and ping it

No light at the socket means no link. Then every test further up is a waste of time. Look at the cable first. And after a repair, always test the way to the other side.

```
ping -c 1 pc2
```

## The one that loses packets

### 5. Send 20 fast pings to `nas1`. What happens to some of them?

A dead cable is easy to find. A cable that works most of the time is much worse. One ping tells you nothing here, so send many. `-c 20` sends twenty, and `-i 0.2` waits only a fifth of a second between them.

```
ping -c 20 -i 0.2 nas1
```

### 6. Look at the counters of the card in `nas1`. Which counter shows damaged frames?

Every frame ends with a checksum. If a bit was changed on the way, the card notices it, throws the frame away, and counts it. The counters of a card tell you what nobody complains about.

- Open the command line of `nas1`: double-click it in the Network Lab, or use the dock.
- Type `ethtool -S eth0` there. One counter has the word for the checksum in its name.

**Answer:** `rx_crc_errors`

### 7. Repair the connection of `nas1`, and measure it with `iperf3`

`iperf3` sends as much data as possible for a few seconds, and shows how much got through. On a good link with 1 Gbit/s you see about 940 Mbit/s. The rest is used by the headers of the packets.

```
iperf3 -c nas1
```

## Far away

### 8. Connect `sw1` with `sw2` in the gatehouse, 300 metres away

The gatehouse is 300 metres away. Copper ends at 100 metres. The signal becomes too weak, and there is no link. Light in a glass fibre does not have this problem.

- Connections, Fibre, then drag from sw1 to sw2.
- If you have already used copper, click that cable and change its kind to Fibre.

### 9. Is the camera at the gate alive? Ping `cam1`

Now two switches are connected, and all devices behind them belong to one network. For your computer, the camera is a neighbour, although it is 300 metres away.

```
ping -c 1 cam1
```

## In the air

### 10. Open the Wi-Fi Analyser. On which channel is the network Harbourline?

The analyser shows all networks that the laptop can hear. Each hill is one network. The middle of the hill is its channel, and the height is its strength. Where hills overlap, the networks disturb each other.

- Open the **Wi-Fi Analyser** from the dock. Look at the list below the picture.
- Find the line with the name Harbourline, and read the column "Channel".

**Answer:** `4`

### 11. Two neighbours disturb it. Give `ap1` a channel where nobody else is

On 2.4 GHz only the channels 1, 6 and 11 leave each other alone. The cafe uses 1, and the marina uses 11. You can change only the access point that belongs to you.

- Click `ap1`, and choose channel **6**.
- The analyser then shows three hills side by side.

### 12. Connect the laptop `lap1` to Harbourline. The password is in `~/wifi.txt`

Now the laptop. It has no cable, so it needs the name of the network and the password. The password is in a file on your own computer. The connection is made on the laptop.

```
[lap1] nmcli dev wifi connect Harbourline password seagull-on-the-crane
```

### 13. The signal is weak. Move the laptop or the access point until it is -60 dBm or better

Connected does not mean good. The number next to the dotted line is the signal in dBm. Closer to 0 is stronger, and from -60 dBm on, everything works well. Distance is the most important part.

- Drag `lap1` close to `ap1`, or `ap1` to the laptop, until the line says -60 dBm or a number closer to 0.
