# Four messages
## offer > Four messages
Your computer has an address from DHCP. Let it ask again, and look over its shoulder. `-v` prints each message. Every line begins with DHCP and the name of the message.
? `sudo dhclient -v eth0`
? DISCOVER is the question. What comes back?
? **DHCPOFFER**: you may have this address
~ ans dhcpdiscover: That one comes from your computer. What does the server answer?
~ ans dhcpack: That is the last one. What came first from the server?
## time > Options
A recording shows what is inside the messages. With `-v`, tcpdump prints all options. The address is not a gift, it is only lent.
? `tcpdump -v -n -r /srv/captures/lease.pcap`
? Look for `Lease-Time`.
? **86400** seconds, one day
~ ans 43200: That is the time after which the client asks again. Look for Lease-Time.
~ ans 4: That is the length of the value in bytes. The value stands behind the colon.
## option > Options
Each setting has a number, and every maker of devices uses the same ones. You will need these numbers when you read rules of firewalls, or set up telephones.
? In the same output, look at the Offer.
? The number stands in brackets behind `Domain-Name-Server`.
? Option **6**
~ ans 3: That is the gateway.
~ ans 15: That is the domain name, not the DNS server.
# The office
## lost > A server on a router
The printer has a new address every few days, and the old one is in all computers. The server knows where it is. On r1, the list shows each lease with the MAC address. In front of it stands 01, for Ethernet.
? On r1: `enable`, then `show ip dhcp binding`
? The MAC address of the printer is written `0152.5400.50aa.bb` there.
? **10.20.4.10**
~ ans 10.20.4.50: That is where it should be. Where is it now?
## exclude > A server on a router
Before you give the printer a fixed place, keep the area free. In `~/dhcp.txt` stands which addresses DHCP must not touch. If it handed out the address of a server, two devices would fight for it.
? On r1: `configure terminal`
? The command begins with `ip dhcp excluded-address`, then the first and the last address.
? `ip dhcp excluded-address 10.20.4.1 10.20.4.50`
! [r1] enable
! [r1] show ip dhcp binding
! [r1] configure terminal
! [r1] ip dhcp excluded-address 10.20.4.1 10.20.4.50
~ cmd /^ip dhcp exc\w* 10\.20\.4\.\d+$/: That is only one address. Write the first and the last one.
## reserve > A reservation
The printer goes on asking as always, but the server will recognise it. Such a pool holds one single host: the address, and the client identifier of the device. You know it from the list: 01 and the MAC address.
? `ip dhcp pool PRINTER`, then two lines.
? `host 10.20.4.50 255.255.255.0`
? `client-identifier 0152.5400.50aa.bb`
! [r1] ip dhcp pool PRINTER
! [r1] host 10.20.4.50 255.255.255.0
! [r1] client-identifier 0152.5400.50aa.bb
! [r1] end
~ if typed(/^hardware-address/) && !reserved(r1, 52:54:00:50:aa:bb, 10.20.4.50): This command is for devices that send no client identifier. The printer sends one: `client-identifier 0152.5400.50aa.bb`
~ cmd /^client-identifier 5254/: The client identifier has 01 in front: `0152.5400.50aa.bb`
## restart > A reservation
The printer still believes that its old address is valid until tomorrow. Take away the network for a moment. When the cable is back, it asks anew. You can do this from the switch, without walking to the printer.
? On sw1: `enable`, `configure terminal`, `interface Gi0/4`
? `shutdown`, then `no shutdown`
? On pc1: `ping -c 1 10.20.4.50`
! [sw1] enable
! [sw1] configure terminal
! [sw1] interface Gi0/4
! [sw1] shutdown
! [sw1] no shutdown
! [sw1] end
! ping -c 3 10.20.4.50
~ if port(sw1, 4, off): The port is still off. `no shutdown`
~ if addr(prn1, 10.20.4.50/24) && !pinged(pc1, 10.20.4.50): The printer has its address. Now ping it.
# The yard
## alone > The lease
Tyler has a new computer in the yard. It has asked four times and got no answer. So it has helped itself. Look at its address.
? On pc7: `ipconfig`
? Look at the line `Autoconfiguration IPv4 Address`.
? **169.254**. Whenever you see these numbers, DHCP has not answered.
~ ans 10.20: That is what it should have. What does ipconfig show?
## pool > A server on a router
r1 is to serve the yard as well, but it has no addresses for this network yet. Create a second pool. The gateway is the router in the yard, not r1.
? On r1: `configure terminal`, `ip dhcp pool YARD`
? `network 10.20.7.0 255.255.255.0`
? `default-router 10.20.7.1`, `dns-server 10.20.4.2`
! [r1] enable
! [r1] configure terminal
! [r1] ip dhcp pool YARD
! [r1] network 10.20.7.0 255.255.255.0
! [r1] default-router 10.20.7.1
! [r1] dns-server 10.20.4.2
! [r1] end
~ if poolfor(r1, 10.20.7.9, 10.20.4.1): The gateway must be in the network of the client: 10.20.7.1
## relay > Across the router: the relay
The pool alone does not help. The question of pc7 is a broadcast, and r2 does not let it through. Tell r2 where the server is. The command belongs on the interface that looks into the yard.
? On r2: `enable`, `configure terminal`, `interface Gi0/1`
? `ip helper-address 10.20.0.1`
? On pc7: `ipconfig /renew`
! [r2] enable
! [r2] configure terminal
! [r2] interface Gi0/1
! [r2] ip helper-address 10.20.0.1
! [r2] end
! [pc7] ipconfig /renew
~ if helper && !lease(pc7): Did you type it on Gi0/1, the side of the yard? And does r1 have the pool? Then `ipconfig /renew` on pc7.
# The stranger
## renew > The lease
All good in the yard. Now a quick check in the office. Paige's computer asks for its address once more. Remember what you see: gateway 10.20.4.1.
? On pc2: `ipconfig /renew`
? It takes a moment. The new values are printed.
! [pc2] ipconfig /renew
## rogue > The stranger who gives answers
After lunch, Paige cannot open any page. Her computer has asked for an address again, and this time somebody else was faster. `ipconfig /all` tells you who.
? On pc2: `ipconfig /renew`, then `ipconfig /all`
? Look at the line `DHCP Server`.
? **10.20.4.77**. Nobody knows this device, and it also claims to be the gateway.
~ ans 10.20.4.1: That is the right one. Renew once more, and look at `DHCP Server` again.
~ ans 10.20.4.2: That is our DNS server. Look for `DHCP Server`.
## snoop > DHCP snooping
You could search for the device. But first, take its voice away. The switch sees every packet. From now on, only the port of the router may answer. Four lines, then Paige tries again.
? On sw1: `ip dhcp snooping`, `ip dhcp snooping vlan 1`
? `interface Gi0/8`, `ip dhcp snooping trust`
? On pc2: `ipconfig /renew`
! [sw1] enable
! [sw1] configure terminal
! [sw1] ip dhcp snooping
! [sw1] ip dhcp snooping vlan 1
! [sw1] interface Gi0/8
! [sw1] ip dhcp snooping trust
! [sw1] end
! [pc2] ipconfig /renew
~ if dropped(sw1, snoop) && !lease(pc2): The switch now blocks every server. Trust the port of the router: `interface Gi0/8`, `ip dhcp snooping trust`
~ if gw(pc2, 10.20.4.77): pc2 still has the false address. Is snooping on? Then `ipconfig /renew` on pc2.
## out > The stranger who gives answers
Its answers do not arrive any more. But it is still in your network. You know its address. The way from an address to a socket in the wall you have walked before: ping, MAC address, port.
? On pc1: `ping -c 1 10.20.4.77`, then `ip n` shows its MAC address.
? On sw1: `show mac address-table`. It is Gi0/3.
? `configure terminal`, `interface Gi0/3`, `shutdown`
! ping -c 1 10.20.4.77
! ip n
! [sw1] show mac address-table
! [sw1] configure terminal
! [sw1] interface Gi0/3
! [sw1] shutdown
~ if port(sw1, 1, off) || port(sw1, 2, off) || port(sw1, 4, off) || port(sw1, 5, off) || port(sw1, 8, off): That was the wrong port. Switch it on again with `no shutdown`. The stranger has the MAC address 52:54:00:77:0d:0d.
