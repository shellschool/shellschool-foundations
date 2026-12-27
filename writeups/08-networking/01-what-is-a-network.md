# What is a network?

Look inside a small office. Send your first packets, stop the time while they travel, pull a cable, and follow the way out to the internet.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/01-what-is-a-network) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look around

### 1. Click the switch `sw1` in the Network Lab and look inside

The picture shows a whole office. Rectangles with a row of small sockets are switches: all cables of the office meet there. Click a device, and the panel shows what is inside.

- Open the Network Lab and click the flat box `sw1` once.
- The panel then shows its ports and its MAC table.

### 2. How many cables end at the switch?

One cable per device, and all of them end at one point: this shape is called a **star**. The panel of the switch lists the ports, and says where each cable goes.

- Click `sw1` and look at the part "Ports" in the panel. Or count the lines in the picture.
- Two computers, a server, a printer, and one more.

**Answer:** `5`

### 3. Open the Terminal. Which IP address does your computer `pc1` have?

Every host in a network has an address, so that others can send it something. `ip -br a` lists the network cards of your computer with their addresses. `lo` is the computer talking to itself.

- Open the Terminal. The command is `ip`, with the letter `a` for address.
- `ip -br a` gives a short table. The network card is called eth0.

**Answer:** `10.20.4.21`

## Your first packets

### 4. Send your first ping, from `pc1` to `pc2`

`ping` asks another computer for a sign of life. In the Network Lab you can send one with two clicks. The tool is the envelope, **Add Simple PDU**. PDU is the general word for a piece of data on its way.

```
ping -c 1 10.20.4.22
```

### 5. Switch to Simulation mode, send another ping, and open an ICMP event

A packet is on the cable for less than a millisecond. So stop the time! In **Simulation** mode, nothing moves until you press **Capture / Forward**. Each press goes on to the next event. Click an event or an envelope to see what is in it. ICMP is the protocol of ping.

- Simulation, Add Simple PDU from pc1 to pc2, Capture / Forward several times, then click a line with **ICMP** in the Event List.
- Go back to **Realtime** afterwards.

### 6. `web01` is a web server. What is the word of the day on its page?

A server waits for questions, and a client asks. `curl` is a small web client for the Terminal. It asks the web server for a page and prints it, with the marks that a browser would hide.

- The command is in the task. Type it into the Terminal.
- `curl http://web01/`, then read the line with "Word of the day".

**Answer:** `bollard`

## When something fails

### 7. Switch off one device, so that `pc1` reaches nobody any more

A star has one weak point. If one computer is off, the others still work. But one device in this office is needed by everybody. It is a **single point of failure**.

- Click `sw1`, then **Switch off**.

### 8. Prove it: ping `10.20.4.22` once from the Terminal, and read what your computer says

Never trust the picture alone. Test it. With the switch off, your computer asks for pc2, and nobody answers. Read the message: **Destination Host Unreachable** comes from your own computer.

```
ping -c 1 10.20.4.22
```

### 9. Switch it on again and test the connection to the printer

Every repair has two parts: repair it, and test it. The switch has forgotten everything it knew, but it learns again within a moment.

```
ping -c 1 10.20.4.50
```

## To the outside

### 10. Which device connects the office with the outside world?

Your office is a LAN. The internet consists of other networks. A special device stands in both: it has one card in the office and one outside, and passes packets from one to the other.

- It is the only device with two cables to different areas of the picture.
- Click the devices between the office and the cloud. One of them has two interfaces with two addresses.

**Answer:** `r1`

### 11. Reach a computer far away: ping `www.example`

From your computer, there is no difference in the command. You use the name of a computer on the other side of the sea, and the routers find the way. Watch in the Network Lab how the packet leaves the office.

```
ping -c 1 www.example
```

### 12. How long does the way to `www.example` and back take, in whole milliseconds?

Look at `time=` in the answer. Inside the office it was a small part of a millisecond. The packet to www.example travels through long cables, and even light needs time for that. This time is the **latency**.

- Look at the line that begins with "64 bytes from www.example".
- Send two pings, and take the number after `time=`, without what stands behind the dot.

**Answer:** `24`
