# The slow one and the dead one
## slow > Is it the cable?
When something is slow, begin at the bottom. `ethtool` asks the network card what it knows about the cable: the speed on which both ends agreed, and if there is a link at all. The card of `pc1` and the switch can both do 1000 Mbit/s.
? Type the command from the task into the Terminal. You need no `sudo` for reading.
? Look at the line that begins with `Speed:`.
? It says `Speed: 100Mb/s`, so the answer is **100**. That is ten times less than possible.
~ ans 1000: That is what the card could do. What does the line `Speed:` say?
## wires > Two pairs or four
A network cable has eight wires in four pairs. The tester sends a signal through each of them. 100 Mbit/s needs only two pairs, but 1 Gbit/s needs all four. So a half broken cable still works, but slowly.
? In the Network Lab, click the line between `pc1` and `sw1`.
? The panel shows a cable tester with eight coloured lines. Broken ones have a gap and an x.
? The lines 4, 5, 7 and 8 have a gap: that makes **4**.
~ ans 2: Two pairs, that is right. A pair has two wires.
~ ans 8: Then there would be no link at all, as with `pc2`.
## gigabit > Two pairs or four
Nobody repairs the inside of a cable. You throw it away and take a new one. The two ends then agree on a new speed by themselves.
? Click the cable of `pc1` again, and look at the buttons below the tester.
? The button is called **Replace with a new cable**.
? Click the cable between pc1 and sw1, then **Replace with a new cable**. Check it with `ethtool eth0`.
~ if cable(pc1, sw1, 1000) && !clean(pc1, sw1): The speed is right, but the cable is still damaged.
~ if nocable(pc1, sw1): You have unplugged it. Connect `pc1` and `sw1` again with the tool Connections.
## dead > Is it the cable?
No light at the socket means no link. Then every test further up is a waste of time. Look at the cable first. And after a repair, always test the way to the other side.
? The red dashed line in the picture is the one. Click it.
? Replace the cable of `pc2`. Then send a ping from the Terminal.
? Click the cable between pc2 and sw1, **Replace with a new cable**, then `ping -c 1 pc2`.
! ping -c 1 pc2
~ if clean(pc2, sw1) && !pinged(pc1, pc2): The link is there. Prove it with `ping -c 1 pc2`.
~ if !clean(pc2, sw1) && pingfail(pc1, pc2): No answer, because the cable is still broken.
# The one that loses packets
## loss > Is it the cable?
A dead cable is easy to find. A cable that works most of the time is much worse. One ping tells you nothing here, so send many. `-c 20` sends twenty, and `-i 0.2` waits only a fifth of a second between them.
? Type the command from the task. Then look at the last lines.
? Some numbers of `icmp_seq` are missing, and the end shows `packet loss`.
? `ping -c 20 -i 0.2 nas1`
! ping -c 20 -i 0.2 nas1
~ prog ping
## errors > Is it the cable?
Every frame ends with a checksum. If a bit was changed on the way, the card notices it, throws the frame away, and counts it. The counters of a card tell you what nobody complains about.
? Open the command line of `nas1`: double-click it in the Network Lab, or use the dock.
? Type `ethtool -S eth0` there. One counter has the word for the checksum in its name.
? It is **rx_crc_errors**. rx means received, and CRC is the checksum.
~ ans rx_dropped: These frames were thrown away for another reason. Which one counts wrong checksums?
~ ans tx_errors: That is about sending. The damaged frames were received.
~ ans collisions: Collisions belong to old networks with half duplex. Look for the checksum.
## nas > Is it the cable?
`iperf3` sends as much data as possible for a few seconds, and shows how much got through. On a good link with 1 Gbit/s you see about 940 Mbit/s. The rest is used by the headers of the packets.
? First replace the cable, as before.
? Then measure from `pc1`. `-c` means client, and after it stands the name of the other side.
? Replace the cable between nas1 and sw1, then type `iperf3 -c nas1`.
! iperf3 -c nas1
~ if clean(nas1, sw1) && !iperf >= 900: The cable is new. Now measure: `iperf3 -c nas1`.
~ if iperf < 900: Much less than 900 Mbit/s. TCP slows down when packets are lost. Replace the cable of `nas1`, then measure again.
# Far away
## gate > Glass fibre
The gatehouse is 300 metres away. Copper ends at 100 metres. The signal becomes too weak, and there is no link. Light in a glass fibre does not have this problem.
? Choose the tool **Connections**. A list next to it shows the kinds of cable.
? Choose **Fibre** in the list. Then click `sw1`, and after it `sw2`.
? Connections, Fibre, then drag from sw1 to sw2. If you have already used copper, click that cable and change its kind to Fibre.
~ if !nocable(sw1, sw2) && !cable(sw1, sw2): There is a cable, but no link. 300 metres are too far for copper. Click the cable, and change its kind.
## camera > The boxes in the cabinet
Now two switches are connected, and all devices behind them belong to one network. For your computer, the camera is a neighbour, although it is 300 metres away.
? Send one ping to the camera.
? `ping -c 1 cam1`
! ping -c 1 cam1
~ if nocable(sw1, sw2): The gatehouse is not connected yet.
~ prog ping
# In the air
## air > Bands and channels
The analyser shows all networks that the laptop can hear. Each hill is one network. The middle of the hill is its channel, and the height is its strength. Where hills overlap, the networks disturb each other.
? Open the **Wi-Fi Analyser** from the dock. Look at the list below the picture.
? Find the line with the name Harbourline, and read the column "Channel".
? It is channel **4**. Its hill overlaps with the one of Cafe Kai on channel 1.
~ ans 1: That is the cafe next door.
~ ans 11: That is the marina.
## channel > Bands and channels
On 2.4 GHz only the channels 1, 6 and 11 leave each other alone. The cafe uses 1, and the marina uses 11. You can change only the access point that belongs to you.
? Click `ap1` in the Network Lab. The panel shows its network with the channel.
? One of the three good channels is still free.
? Click `ap1`, and choose channel **6**. The analyser then shows three hills side by side.
~ if ssid(ap1, Harbourline, band, 5): 5 GHz is a good idea in real life. But the old scanners in the depot know only 2.4 GHz. Choose from 1, 6 and 11.
~ if !ssid(ap1, Harbourline, chan, 4) && !quietair(ap1, Harbourline): This channel still overlaps with a neighbour. The analyser shows it.
## join > Signal strength
Now the laptop. It has no cable, so it needs the name of the network and the password. The password is in a file on your own computer. The connection is made on the laptop.
? `cat ~/wifi.txt` on `pc1` shows the password.
? Open the command line of `lap1`, or click it in the Network Lab, and choose the network there.
? On lap1: `nmcli dev wifi connect Harbourline password seagull-on-the-crane`
! [lap1] nmcli dev wifi connect Harbourline password seagull-on-the-crane
~ if wifi-failed: The password was not right. It is `seagull-on-the-crane`.
~ cmd /^nmcli .*wifi connect Marina/: That is the open network of the marina. Everybody there can read along. Take Harbourline.
## signal > Signal strength
Connected does not mean good. The number next to the dotted line is the signal in dBm. Closer to 0 is stronger, and from -60 dBm on, everything works well. Distance is the most important part.
? In the Network Lab, drag `lap1` with the mouse or your finger. The number changes while you move it.
? Closer to `ap1` is better. The button **Radio** shows how far the access point reaches.
? Drag `lap1` close to `ap1`, or `ap1` to the laptop, until the line says -60 dBm or a number closer to 0.
~ if !wifi(lap1, Harbourline): The laptop has lost the network. Connect it again.
