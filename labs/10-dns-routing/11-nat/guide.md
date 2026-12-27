# Two sides of a router
## compare > One address for many
The old router did its job, and somebody recorded both sides at the same moment. Look at the first packet of each file. The destination is the same, the port is the same, and one thing is different.
? `tcpdump -n -r /srv/captures/inside.pcap | head -2`, then the same with `outside.pcap`
? The sender stands before the `>`. The last number is the port.
? **203.0.113.2**, the outside address of the router
~ ans 10.20.4.21: That is the inside. Look into `outside.pcap`.
~ ans 198.51.100.10: That is the server, the destination.
## sides > Set up source NAT
The new router passes packets on, but it does not translate. First it must know which side is which. The plan is in `~/nat.txt`.
? On r1: `enable`, `configure terminal`, `interface Gi0/0`, `ip nat inside`
? Then `interface Gi0/1`, `ip nat outside`
! [r1] enable
! [r1] configure terminal
! [r1] interface Gi0/0
! [r1] ip nat inside
! [r1] interface Gi0/1
! [r1] ip nat outside
! [r1] exit
~ if natside(r1, eth0, outside): You have mixed up the sides. Gi0/0 looks into the office: `ip nat inside`
## nat > Set up source NAT
Now the rule itself. Read it from left to right: take the inside source, if list 1 permits it, and give it the address of Gi0/1. `overload` means that many may share it.
? `ip nat inside source list 1 interface Gi0/1 overload`
? Then on pc1: `ping -c 1 198.51.100.10`
! [r1] ip nat inside source list 1 interface Gi0/1 overload
! ping -c 1 198.51.100.10
~ if nat(r1, eth1) && !pinged(pc1, 198.51.100.10): The rule is there. Test it: `ping -c 1 198.51.100.10` on pc1
## seen > One address for many
Ask the other side whom it sees. Many pages do that, and it is the quickest way to find out your public address.
? `curl http://www.example/`
? The page prints the sender of your packets.
? **203.0.113.2**. The server knows nothing of pc1.
~ ans 10.20.4.21: That is your address inside. What does the page say?
# The table
## table > The table
The answer goes to 203.0.113.2, and there are three hundred computers behind it. r1 has a list. Look at the line that you have just made with curl. The names of the columns are strange at first: local means as it is called inside, global as the world sees it.
? On r1: `end`, then `show ip nat translations`. From the configuration, `do show ip nat translations` works, too.
? In which column stands 10.20.4.21?
? **Inside local**
! [r1] do show ip nat translations
~ ans inside global: There stands 203.0.113.2, so how the world sees you.
~ ans outside local: There stands the server.
## clash > The table
A computer chooses its source port itself. Normally it is random. Now force two of them to take the same: port 5000. To the server, both look like 203.0.113.2, port 5000. That cannot work, so the router must do something.
? On pc1: `nc -p 5000 -zv 198.51.100.10 80`. On pc2 the same.
? On r1: `show ip nat translations`. Compare the first two columns in the line with 10.20.4.22.
? **1024**, the first free port above 1023. pc2 believes that it uses 5000.
! nc -p 5000 -zv 198.51.100.10 80
! [pc2] nc -p 5000 -zv 198.51.100.10 80
! [r1] do show ip nat translations
~ ans 5000: That is what pc2 believes. Look at the column Inside global.
## guests > Set up source NAT
The guests have the same problem as you had before. Two things are missing: their side is not marked, and they are not on the list. The wildcard 0.0.0.255 means: the last part of the address does not matter.
? On r1: `interface Gi0/2`, `ip nat inside`, `exit`
? `access-list 1 permit 10.20.30.0 0.0.0.255`
? Test on guest1: `ping -c 1 198.51.100.10`
! [r1] interface Gi0/2
! [r1] ip nat inside
! [r1] exit
! [r1] access-list 1 permit 10.20.30.0 0.0.0.255
! [guest1] ping -c 1 198.51.100.10
~ if natside(r1, eth2, inside) && !reach(guest1, 198.51.100.10): The side is right. Is their network on list 1? `access-list 1 permit 10.20.30.0 0.0.0.255`
~ cmd /^access-list 1 permit 10\.20\.30\.0 255/: That is the normal mask. The list wants it the other way round: 0.0.0.255
# From outside
## forward > A door from outside: port forwarding
Paige wants to show her page to a customer. The server has a private address, so nobody finds it. You write a fixed line into the table: port 8080 outside leads to port 80 of web01.
? The command begins with `ip nat inside source static tcp`.
? Then come the inside address and port, the interface, and the outside port.
? `ip nat inside source static tcp 10.20.4.20 80 interface Gi0/1 8080`. On out1: `curl http://203.0.113.2:8080/`
! [r1] ip nat inside source static tcp 10.20.4.20 80 interface Gi0/1 8080
! [out1] curl http://203.0.113.2:8080/
~ if nat-forward && !reach(out1, 203.0.113.2, 8080): Compare the order: inside address, inside port 80, interface, outside port 8080. A wrong line goes away with `no` in front.
~ if curl-failed: If you tried from pc1: many routers do not do this from inside. Test it on out1.
## camera > Why NAT is not a firewall
You have opened exactly one door. So the camera at the crane is safe, isn't it? It also has an IPv6 address. IPv6 has enough addresses for everybody, and nobody translates anything.
? On out1, the address stands in square brackets.
? `curl http://[2001:db8:4::60]/`
? **CRANE** CAMERA 2, live, and no password. Somebody should set up a firewall for IPv6.
~ ans live: That word comes later. Which one stands directly before CAMERA?
~ cmd /curl http:\/\/2001/: An IPv6 address in a URL needs square brackets: `http://[2001:db8:4::60]/`
## timeout > Lines disappear
The table does not grow for ever. A ping has no end that the router could notice, so it waits a minute after the last packet, and then deletes the line.
? On pc1: `ping -c 1 198.51.100.10`, then `sleep 120`
? On r1: `show ip nat translations`. The lines for tcp stay longer.
? **0**
! ping -c 1 198.51.100.10
! sleep 120
! [r1] do show ip nat translations
~ ans 1: Have two minutes passed? `sleep 120` on pc1, then look again.
## north > NAT behind NAT
The people in the north have done everything right, and still nobody gets in. Do not look at the forwarding. Look at the address on which the router waits. Is it one that the world can find?
? On r9: `show ip interface brief`
? Gi0/1 is the side of the provider.
? **100.64.7.2**. This range belongs to carrier-grade NAT, so the provider translates once more.
~ ans 10.20.9.1: That is the inside of the depot.
~ ans 203.0.113.134: That is the outside of the provider's router. What does r9 itself have?
## keep > Set up source NAT
All of this is only in the memory of the router. Save it, or the next power cut takes the whole company off the internet.
? `end` leads out of the configuration.
? `write memory`
! [r1] end
! [r1] write memory
~ cmd /^copy run\w*\s*$/: The target is missing: `copy running-config startup-config`
