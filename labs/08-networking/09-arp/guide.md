# When all is well
## empty > The ARP cache
Your computer remembers the neighbours that it has talked to. This list is the **ARP cache**. To watch how it is filled, begin with an empty one. The kernel does the work, so you need `sudo`.
? The command for neighbours is `ip neigh`, and you want to flush them.
? You want to flush all of them.
? `sudo ip neigh flush all`. Then `ip n` shows nothing.
! sudo ip neigh flush all
~ cmd /^ip n\w* flush/: Only the administrator may delete the entries. Put `sudo` in front.
## ask > The missing piece
You know the IP address of web01, but the network card needs a MAC address. So your computer asks everybody. The question and the answer come before the first ping.
? Open the Packet Viewer, and double-click `eth0`. Then send the ping from the Terminal.
? `ping -c 1 web01`. In the list, look at the column Protocol.
? Click the first line with **ARP**: Who has 10.20.4.20? Tell 10.20.4.21
! ping -c 1 web01
~ if pinged(pc1, web01) && pk.live && !frame.ARP: The packets are recorded. Click a line with the protocol ARP. If there is none, empty the cache again, and ping once more.
## everybody > The missing piece
The sender does not know whom to ask. So the frame goes to a special address that every network card accepts. All 48 bits of it are 1.
? Open the line "Ethernet II" of the question, or look at the column Destination.
? The name of this address is Broadcast. Write it as a MAC address.
? **ff:ff:ff:ff:ff:ff**
~ ans 00:00:00:00:00:00: That is the field Target MAC address, which is still empty. To which address does the Ethernet frame go?
## answer > The missing piece
Only the owner of the address answers, and only to the one who asked. The second ARP packet has everything that your computer needs. It writes it into the cache.
? Look at the second ARP packet, or type `ip n`.
? The Info column says: 10.20.4.20 is at ...
? **00:50:56:0a:14:20**
! ip n
~ ans 00:1b:21:3a:4f:10: That is your own card. Take the sender of the answer.
## windows > The ARP cache
Windows does the same, with another command. It calls learned entries **dynamic**. The table exists on every device that speaks IPv4, even on the printer.
? In the window of `pc2`, first `ping -n 1 10.20.4.20`.
? The command is `arp`, with the option that means "all".
? `ping -n 1 10.20.4.20`, then `arp -a`
! [pc2] ping -n 1 10.20.4.20
! [pc2] arp -a
~ if arp-a && noarp(pc2, 10.20.4.20): pc2 has not talked to web01 yet. Ping it first.
## gateway > Only for neighbours
www.example is far away, in another network. Your computer does not even try to find its MAC address, because ARP does not pass a router. It needs somebody who takes the packet out.
? `ping -c 1 www.example`, then look at the ARP questions in the Packet Viewer, or at `ip n`.
? It asks for the address that `ip r` shows after `default via`.
? It asks for **10.20.4.1**, the default gateway.
! ping -c 1 www.example
! ip n
~ ans 198.51.100.10: This address never appears in an ARP question. Look at who is asked for.
# Somebody lies
## odd > How you notice it
Paige was right, something is wrong. Look at your cache again, and compare it with what you saw a minute ago. The gateway has a new MAC address, although nobody has changed the router.
? Type `ip n`, and look at the line of 10.20.4.1.
? Compare it with `cat ~/inventory.txt`.
? It is now **08:00:27:e4:77:5a**. The router really has 00:1b:21:77:00:01.
! ip n
! cat ~/inventory.txt
~ if noarp(pc1, 10.20.4.1): Your cache has no entry for the gateway at the moment. `ping -c 1 www.example` fills it. Look again two seconds later.
~ ans 00:1b:21:77:00:01: That is the right one from the inventory. What does your own cache say at the moment?
## port > Find the device
A MAC address is not a place. But the switch knows behind which port it has seen the address, and the inventory says where this cable goes.
? Ask the switch for its MAC address table.
? On sw1: `enable`, `show mac address-table`. The switch writes 0800.27e4.775a.
? It is behind **Gi0/6**, the socket in the meeting room.
! [sw1] enable
! [sw1] show mac address-table
~ ans gi0/8: That is the real router, 001b.2177.0001.
~ ans gi0/1: That is your own computer.
## middle > The lie: ARP spoofing
The laptop has told your computer "I am the router", and the router "I am pc1". All packets between you and the internet pass through it. It sends them on, so everything seems to work. HTTP is not encrypted, so it can read every word.
? `curl http://www.example/` in the Terminal.
? Then open the Network Lab, and there the tab **What happens** on the right.
? After the curl, look for lines of `guest1`: "I read it, and send it on, so nobody notices."
! curl http://www.example/
~ if typed(/^curl .*www\.example/) && !caught(guest1): This time your packets went the right way, because the lie comes only every two seconds. Type the same curl once more.
~ if caught(guest1) && typed(/^curl .*www\.example/): The packets went through `guest1`. Now open the tab What happens in the Network Lab, and see it for yourself.
# Stop it
## static > Protection
First help yourself. An entry that you write by hand is fixed: your computer ignores all messages that say something else. The right MAC address is in the inventory.
? The command is `sudo ip neigh replace`, with the address, `lladdr` and the MAC address, and the card.
? The router r1 has 00:1b:21:77:00:01.
? `sudo ip neigh replace 10.20.4.1 lladdr 00:1b:21:77:00:01 dev eth0`
! sudo ip neigh replace 10.20.4.1 lladdr 00:1b:21:77:00:01 dev eth0
~ cmd /^sudo ip n\w* add/: The entry exists already, so `add` does not work. Use `replace`.
~ if arp(pc1, 10.20.4.1, fixed) && !arp(pc1, 10.20.4.1, r1): The entry is fixed now, but with the wrong MAC address! Take the one from the inventory.
~ if neigh-flush && !arp(pc1, 10.20.4.1, fixed) && arp(pc1, 10.20.4.1, guest1): Deleting the entry does not help. The next lie comes within two seconds. Write a fixed entry.
## trust > Dynamic ARP inspection
You cannot write fixed entries on every computer. The switch sees all ARP messages, so it is the right place. It has a list of who belongs where. The router is not in this list, so tell the switch first that it may trust this port.
? On sw1, go into the configuration, and there into the interface Gi0/8.
? The command begins with `ip arp inspection`. Try `ip arp inspection ?`.
? `enable`, `configure terminal`, `interface Gi0/8`, `ip arp inspection trust`
! [sw1] enable
! [sw1] configure terminal
! [sw1] interface Gi0/8
! [sw1] ip arp inspection trust
~ if trusted(sw1, 6): You have trusted the port of the attacker! Take it back: `interface Gi0/6`, `no ip arp inspection trust`.
## inspect > Dynamic ARP inspection
Now switch the inspection on. From this moment, the switch compares every ARP message with its list, and throws away what does not fit. Every two seconds, a lie from Gi0/6 is dropped.
? It is a setting of the whole switch, not of one interface. `exit` goes one step back.
? You name the virtual network. Here there is only VLAN 1.
? `exit`, then `ip arp inspection vlan 1`. After `end`, `show ip arp inspection` counts the dropped messages.
! [sw1] exit
! [sw1] ip arp inspection vlan 1
~ if dai(sw1) && !trusted(sw1, 8): Careful! The router is not in the list, and its port is not trusted. Now nobody finds the gateway. `interface Gi0/8`, `ip arp inspection trust`.
## gone > Find the device
The lies do no harm any more, but the laptop is still connected. Switch its port off, and then go to the meeting room together with somebody from security. The laptop itself is evidence: do not touch it.
? The port is Gi0/6.
? `interface Gi0/6`, and then the same command as in the lab about switches.
? `interface Gi0/6`, `shutdown`
! [sw1] interface Gi0/6
! [sw1] shutdown
~ if port(sw1, 8, off): That was the port of the router! `interface Gi0/8`, `no shutdown`.
