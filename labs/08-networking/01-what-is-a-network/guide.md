# Look around
## look > The parts of a network
The picture shows a whole office. Rectangles with a row of small sockets are switches: all cables of the office meet there. Click a device, and the panel shows what is inside.
? The switch is the flat box in the middle of the picture.
? Choose **Select** in the toolbar, then click the device with the name sw1.
? Open the Network Lab and click the flat box `sw1` once. The panel then shows its ports and its MAC table.
~ if lab.device && !lab.device == sw1: That is another device. The switch is called `sw1`, in the middle.
## count > The shape of a network
One cable per device, and all of them end at one point: this shape is called a **star**. The panel of the switch lists the ports, and says where each cable goes.
? Click `sw1` and look at the part "Ports" in the panel. Or count the lines in the picture.
? Two computers, a server, a printer, and one more.
? pc1, pc2, web01, printer1 and r1 make **5**.
~ ans 4: One is missing. The router `r1` is connected with the switch, too.
~ ans 6: The cable between the router and the internet does not end at the switch.
~ ans 8: The switch has 8 ports, but not all of them are used.
## me > The parts of a network
Every host in a network has an address, so that others can send it something. `ip -br a` lists the network cards of your computer with their addresses. `lo` is the computer talking to itself.
? Open the Terminal. The command is `ip`, with the letter `a` for address.
? `ip -br a` gives a short table. The network card is called eth0.
? The line of eth0 says **10.20.4.21**.
~ ans 127.0.0.1: That is `lo`, the computer itself. Look at eth0.
# Your first packets
## first > Ping: are you there?
`ping` asks another computer for a sign of life. In the Network Lab you can send one with two clicks. The tool is the envelope, **Add Simple PDU**. PDU is the general word for a piece of data on its way.
? Choose **Add Simple PDU** in the toolbar. Then click two devices.
? The first click is the sender, `pc1`. The second one is the receiver, `pc2`.
? Click Add Simple PDU, then `pc1`, then `pc2`. You can also type `ping -c 1 10.20.4.22` in the Terminal.
! ping -c 1 10.20.4.22
~ if lab.pinged && !pinged(pc1, pc2): A PDU was sent, but not from `pc1` to `pc2`. The first click is the sender.
## inside > Watch it in the Network Lab
A packet is on the cable for less than a millisecond. So stop the time! In **Simulation** mode, nothing moves until you press **Capture / Forward**. Each press goes on to the next event. Click an event or an envelope to see what is in it. ICMP is the protocol of ping.
? The switch between Realtime and Simulation is at the bottom right of the Network Lab.
? In Simulation mode, send a PDU from `pc1` to `pc2` as before. Then press **Capture / Forward** until the type ICMP appears in the Event List.
? Simulation, Add Simple PDU from pc1 to pc2, Capture / Forward several times, then click a line with **ICMP** in the Event List. Go back to **Realtime** afterwards.
~ if lab.mode == simulation && !lab.step: The time stands still. Send a PDU, then press Capture / Forward.
~ if frame.ARP && !frame.ICMP: That was ARP, the question before the ping: your computer has to find out where its neighbour is. Press Capture / Forward until ICMP appears.
## word > Clients and servers
A server waits for questions, and a client asks. `curl` is a small web client for the Terminal. It asks the web server for a page and prints it, with the marks that a browser would hide.
? The command is in the task. Type it into the Terminal.
? `curl http://web01/`, then read the line with "Word of the day".
? The word is **BOLLARD**. That is the post on a quay to which ships are tied.
~ ans northern lark: That is the ship. The word of the day is one line above.
# When something fails
## switchoff > The shape of a network
A star has one weak point. If one computer is off, the others still work. But one device in this office is needed by everybody. It is a **single point of failure**.
? Where do all cables meet?
? Click the switch, and look at the buttons in the panel.
? Click `sw1`, then **Switch off**.
~ if lab.power ~ /off/ && power(sw1): That device is off, but `pc1` still reaches the others. Which one do all of them need?
## proof > Ping: are you there?
Never trust the picture alone. Test it. With the switch off, your computer asks for pc2, and nobody answers. Read the message: **Destination Host Unreachable** comes from your own computer.
? In the Terminal, send one ping to the address in the task.
? `ping -c 1` and then the address.
? `ping -c 1 10.20.4.22`
! ping -c 1 10.20.4.22
~ if power(sw1): The switch is on, so the ping works. Switch `sw1` off first.
~ prog ping
## repair > Ping: are you there?
Every repair has two parts: repair it, and test it. The switch has forgotten everything it knew, but it learns again within a moment.
? Switch `sw1` on in the same place where you switched it off.
? The printer has the address 10.20.4.50. Its name is printer1.
? Click `sw1`, **Switch on**. Then `ping -c 1 10.20.4.50`.
! ping -c 1 10.20.4.50
~ if !power(sw1): The switch is still off.
~ if power(sw1) && !pinged(pc1, printer1): The switch is on. Now ping the printer.
# To the outside
## door > LAN, WAN and the internet
Your office is a LAN. The internet consists of other networks. A special device stands in both: it has one card in the office and one outside, and passes packets from one to the other.
? It is the only device with two cables to different areas of the picture.
? Click the devices between the office and the cloud. One of them has two interfaces with two addresses.
? It is the router, **r1**.
~ ans sw1: The switch connects devices inside the office. Who has a cable to the outside?
~ ans isp: That is the provider, already outside. Who stands between the office and the provider?
~ ans internet: That is the outside world. Which device of the office leads there?
## far > LAN, WAN and the internet
From your computer, there is no difference in the command. You use the name of a computer on the other side of the sea, and the routers find the way. Watch in the Network Lab how the packet leaves the office.
? The same command as before, with a name instead of an address.
? `ping -c 1` and the name.
? `ping -c 1 www.example`
! ping -c 1 www.example
~ if !power(sw1): The switch is off, so nothing gets out.
~ prog ping
## time > Bandwidth and latency
Look at `time=` in the answer. Inside the office it was a small part of a millisecond. The packet to www.example travels through long cables, and even light needs time for that. This time is the **latency**.
? Look at the line that begins with "64 bytes from www.example".
? Send two pings, and take the number after `time=`, without what stands behind the dot.
? About **24** milliseconds.
~ ans 0: That is the time inside the office. Ping `www.example`.
