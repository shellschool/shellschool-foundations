# The stranger
## open > Evidence first
The recording has everything that the switch in the server room saw in this night. You only read it. So nothing can go wrong, and you can begin again as often as you like.
? In the Packet Viewer: File, Open. Or use tcpdump, if you prefer the Terminal.
? `tcpdump` reads a file with the option `-r`.
? `tcpdump -n -r /srv/captures/night.pcap`
! tcpdump -n -r /srv/captures/night.pcap
~ cmd /^cat .*pcap/: A recording is not a text. Open it in the Packet Viewer, or with `tcpdump -n -r`.
## stranger > Begin with the inventory
Do not begin with the content. Begin with the question: who was there? The inventory has the MAC address of every device that belongs to the house. Cross them off, one by one.
? `cat ~/inventory.txt`, and next to it the recording with MAC addresses: the option `-e`.
? This command gives you each sender once: `tcpdump -e -n -r /srv/captures/night.pcap | awk '{print $2}' | sort -u`
? **0a:5e:07:c4:11:e7** is not in the list.
! cat ~/inventory.txt
! tcpdump -e -n -r /srv/captures/night.pcap | awk '{print $2}' | sort -u
~ ans ff:ff:ff:ff:ff:ff: That is the address for everybody, not a device.
~ ans 00:1b:21:c4:00:77: That is the camera on the stairs. It is in the inventory.
## address > DHCP says more than an address
A device that has just been plugged in has no address. The router gives it one. In this conversation, the MAC address and the IP address stand together. From now on you can follow both.
? In the Packet Viewer, use the filter `dhcp`.
? Look at the Offer or the ACK: Your (client) IP address.
? The router gave it **10.20.4.160**.
! tcpdump -n -r /srv/captures/night.pcap udp port 67
~ ans 0.0.0.0: That is the sender of a device without an address. What does the server offer?
~ ans 255.255.255.255: That is the address for everybody. Look at the answers of the server.
## name > DHCP says more than an address
Many devices introduce themselves to the DHCP server by name. The short lines of tcpdump do not show it, so use the Packet Viewer, or `tcpdump -v`. It is a small line in the options, and whoever built this box has not thought of it.
? Open the first DHCP packet in the Packet Viewer, and there the line "Dynamic Host Configuration Protocol".
? Look for the option (12) Host Name.
? It calls itself **gull7**.
~ ans pc2: Look only at the DHCP packets from 0a:5e:07:c4:11:e7.
# What it did
## hosts > Follow one device
Now it looks around: ping .18, .19, .20 and so on, several in one second. That is a scan. The answers are interesting, because this is what the stranger knows about you now.
? Filter: `icmp.type == 0 && ip.dst == 10.20.4.160`. Type 0 is the reply.
? Count each sender only once, and only those that begin with 10.20.4.
? 10.20.4.1, 10.20.4.20 and 10.20.4.22 answered. That makes **3**.
! tcpdump -n -r /srv/captures/night.pcap icmp and host 10.20.4.160
~ ans 8: So many it asked. How many answered?
~ ans 4: 203.0.113.77 is not in our network. It comes later in the story.
## file > Follow one device
It has found the web server, and reads: first the start page, then a folder, then a file. Nobody asked for a password. And because it is HTTP and not HTTPS, you can read everything along.
? Filter: `http.request && ip.src == 10.20.4.160`
? There are three GET requests. Take the last one.
? **/plans/berths.csv**, the berth plan. With Follow: TCP Stream you see what was in it.
! tcpdump -n -r /srv/captures/night.pcap host 10.20.4.160 and tcp port 80 | grep GET
~ ans /plans/: That is the folder. One request later it gets a file.
~ ans /drop: That is where it sent something. What did it get before that?
## out > Follow one device
Four seconds later, something leaves the house. A **POST** request sends data, a GET request asks for it. Look at the content: it is one line from the plan, the one with the Ardent Tern.
? Look for the word POST in the column Info.
? The destination of this packet does not begin with 10.
? It went to **203.0.113.77**, unencrypted.
! tcpdump -A -n -r /srv/captures/night.pcap host 203.0.113.77 and tcp port 80
~ ans 10.20.4.20: That is our own web server. Where does the POST request go?
~ ans 203.0.113.1: That is the router of our provider. Look at the destination of the POST request.
## beat > Follow one device
Then the box is quiet. Almost. It sends a tiny packet to the same address again and again. People are irregular, programs are not. Look at the times.
? Filter: `icmp && ip.dst == 203.0.113.77`
? Compare the times of two requests that follow each other.
? 23:41:27, 23:42:27, 23:43:27: every **60** seconds.
! tcpdump -n -r /srv/captures/night.pcap icmp and dst host 203.0.113.77
~ ans 0.03: That is how long the answer takes. How long is it until the next request?
# Find it
## uplink > From the address to the wall
The recording is from last night. Is the box still there? It gives a sign of life all the time, so the switches should know its MAC address at this moment.
? On sw1: `show mac address-table`
? The switch writes the address as 0a5e.07c4.11e7.
? It is behind **Gi0/7**. The inventory says: that is the cable to sw2.
! [sw1] show mac address-table
~ ans gi0/8: That is the router. Look for the line with 0a5e.07c4.11e7.
~ ans gi0/5: That is right on sw2. The question is about sw1.
## socket > From the address to the wall
Gi0/7 leads to another switch. So the search goes on there with the same question. After that, you only need the name of the port. Somebody has taken the trouble to write a description.
? On sw2: `show mac address-table`. The box is behind Gi0/5.
? `show interfaces description` shows what is written about each port.
? Gi0/5 is the "socket **pilot room**".
! [sw2] show mac address-table
! [sw2] show interfaces description
~ ans stairs: That is the camera on Gi0/2. Behind which port is 0a5e.07c4.11e7?
~ ans gi0/5: That is the port. And which room belongs to it? `show interfaces description`
# Stop it
## isolate > Stop it, and keep the evidence
Do not switch it off: what is in its memory would be lost. Put it into a VLAN that leads nowhere. It keeps running, and talks into the void.
? On sw2: `enable`, `configure terminal`, `vlan 999`, `name quarantine`
? Then the port: `interface Gi0/5`
? `switchport mode access`, `switchport access vlan 999`
! [sw2] enable
! [sw2] configure terminal
! [sw2] vlan 999
! [sw2] name quarantine
! [sw2] interface Gi0/5
! [sw2] switchport mode access
! [sw2] switchport access vlan 999
~ if port(sw2, 5, off): You have switched the port off. That stops it, too, but the task is quarantine: `no shutdown`, and then VLAN 999.
~ if vlan(sw2, 5, 999) && !devLike(sw2, /"999":"quarantine"/i): It is cut off. Now give the VLAN its name: `vlan 999`, `name quarantine`.
~ if vlan(sw2, 2, 999): That is the camera! Set Gi0/2 back to VLAN 1.
## unused > Close the door
The box could get in because a socket was live that nobody used. The inventory says what belongs to sw2: the camera on Gi0/2 and the cable to sw1 on Gi0/8. Gi0/5 is quarantined. All others can go off.
? You can choose several ports with `interface range`, separated by commas.
? The free ones are 1, 3, 4, 6 and 7.
? `interface range Gi0/1, Gi0/3 - 4, Gi0/6 - 7`, then `shutdown`
! [sw2] interface range Gi0/1, Gi0/3 - 4, Gi0/6 - 7
! [sw2] shutdown
~ if port(sw2, 8, off): You have cut off the whole floor! `interface Gi0/8`, `no shutdown`.
~ if port(sw2, 2, off): The camera is dark now. `interface Gi0/2`, `no shutdown`.
~ if port(sw2, 5, off): Leave Gi0/5 on, the box should keep running in quarantine. `interface Gi0/5`, `no shutdown`.
## rep > The report
Now write it down, before you forget it. Only facts that you can prove. The time is important: it tells the others which door cameras and visitor lists to look at.
? Open the Incident Report. All answers are in the recording, in the inventory and on the two switches.
? The time of the first packet: `tcpdump -n -r /srv/captures/night.pcap udp port 67`
? 23:40, 0a:5e:07:c4:11:e7, Pilot room, /plans/berths.csv, 203.0.113.77, it stays as it is, unused sockets switched off.
~ if app(report) && !report.ok: The report tells you behind each field what does not fit yet.
