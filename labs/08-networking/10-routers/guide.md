# The gateway
## noway > A switch connects devices, a router connects networks
Your computer has an address, but nobody told it who leads out of the office. Read the message carefully. It comes at once, because your computer has not sent anything. It does not know where to send it.
? Type `ping -c 1 198.51.100.10`.
? The message stands after "ping: connect:".
? **Network is unreachable**
~ ans destination host unreachable: That would mean that it tried and nobody answered. Read the message again.
## gate > A switch connects devices, a router connects networks
The door out of the office is the router `r1`. Its address in your network is 10.20.4.1. Now add it as the **default** route, for everything that is not in your own network.
? The command is `sudo ip route add default via` and an address.
? Click `r1` in the Network Lab. It has three addresses. Only one of them is in your network 10.20.4.0/24.
? `sudo ip route add default via 10.20.4.1`
! sudo ip route add default via 10.20.4.1
~ if route-bad: This address is not your neighbour, so your computer cannot reach it. Take the one that begins with 10.20.4.
~ prog ip
## connected > The routing table of a router
A router makes the same decision as your computer, only with more lines. Networks in which it stands itself are marked with **C**. They appear without any work, as soon as the interface has an address.
? Open the command line of `r1`, and type `show ip route`.
? Count only the lines that begin with C. The lines with L are the addresses of the router itself.
? 10.20.4.0/24 and 203.0.113.0/30. That makes **2**. The line to r2 (10.20.0.0/30) is missing, because the other end is still switched off.
! [r1] show ip route
~ ans 4: The lines with L are not networks, but the addresses of the router itself. Count only C.
~ ans 3: The line to r2 is not up yet, so it is not in the table. Count the lines that begin with C.
~ ans 5: You have counted every line. Count only those that begin with C.
## last > The routing table of a router
No router knows all networks of the world. For everything else, there is the default route. It is marked with a star, and it is also called the gateway of last resort.
? Look at the line with `S*`.
? The address stands after `via`.
? **203.0.113.1**, the router of the provider.
~ ans 0.0.0.0: That is the target: everything. Where does the packet go? Look after `via`.
# The new router
## line > Set up a router
The interfaces of a new router have no address, and they are switched off. The first one leads to r1. The plan is in `~/routes.txt`. The network is a /30, because only two routers live there. In the long form this is 255.255.255.252.
? On r2: `enable`, `configure terminal`, then choose `interface Gi0/0`.
? `ip address` needs the address and the mask in the long form. Then switch the interface on.
? `ip address 10.20.0.2 255.255.255.252`, then `no shutdown`
! [r2] enable
! [r2] configure terminal
! [r2] interface Gi0/0
! [r2] ip address 10.20.0.2 255.255.255.252
! [r2] no shutdown
~ if addr(r2, 10.20.0.2/30) && !port(r2, eth0, on): The address is right, but the interface is still off: `no shutdown`.
~ if addr(r2, 10.20.0.1/30): That is the address of r1. Two devices with the same address will not talk to each other. r2 is 10.20.0.2.
## yard > Set up a router
The second interface stands in the yard. The computers there already use 10.20.7.1 as their gateway, but until now nobody has answered.
? `interface Gi0/1`, and then the same two commands.
? A /24 is 255.255.255.0.
? `interface Gi0/1`, `ip address 10.20.7.1 255.255.255.0`, `no shutdown`
! [r2] interface Gi0/1
! [r2] ip address 10.20.7.1 255.255.255.0
! [r2] no shutdown
~ if addr(r2, 10.20.7.1/24) && !port(r2, eth1, on): Switch it on: `no shutdown`.
## hello > Set up a router
Test each step before you go on. If the two routers do not see each other, no route in the world will help. A router can ping, too. Each exclamation mark is one answer.
? In the window of `r1`, not of r2.
? `ping 10.20.0.2`
? On r1: `ping 10.20.0.2` shows `!!!!!`.
! [r1] ping 10.20.0.2
~ if pinged(r2, 10.20.0.1): That was from r2. It works, too, but please do it from r1 as well.
# There and back
## lost > The routing table of a router
Both routers work, and still yard1 does not answer. Follow the packet. r1 does not know the network 10.20.7.0/24. So which line of its table fits? Only the last one, for everything else.
? `traceroute -n 10.20.7.30` shows the way. Stop it with Ctrl+C when you have seen enough.
? Look at the line with the number 2.
? r1 sends it to **203.0.113.1**, out to the internet. There, nobody knows your private network.
! ping -c 1 -W 1 10.20.7.30
~ ans 10.20.4.1: That is the first hop, r1 itself. What does r1 do with it?
~ ans 10.20.0.2: That would be right, but r1 does not know it yet. What does traceroute show?
## there > Static routes
Tell r1 where the yard is. A route has three parts: the network, its mask, and the next stop. The next stop must be a neighbour of r1, and you have already seen that it answers.
? On r1: `enable`, `configure terminal`.
? The command is `ip route`, with the network, the mask, and the next hop.
? `ip route 10.20.7.0 255.255.255.0 10.20.0.2`
! [r1] enable
! [r1] configure terminal
! [r1] ip route 10.20.7.0 255.255.255.0 10.20.0.2
~ if route(r1, 10.20.7.0/24, 10.20.7.1): The next hop has to be a neighbour of r1. That is 10.20.0.2, the other end of the line.
## back > The way back
Now the ping arrives in the yard. yard1 answers, and gives the answer to r2. But r2 knows only its own two networks, and throws it away. Every packet needs a route, and the answer is a packet, too.
? r2 is a small site with only one way out. So one default route is enough.
? On r2, `exit` leads back to `(config)#`. The network 0.0.0.0 with the mask 0.0.0.0 means everything.
? `ip route 0.0.0.0 0.0.0.0 10.20.0.1`
! [r2] exit
! [r2] ip route 0.0.0.0 0.0.0.0 10.20.0.1
~ if route(r2, default, 10.20.0.2): That is r2 itself. The next hop is the other end of the line: 10.20.0.1.
## works > The way back
Now both directions are complete. Look at the TTL in the answer: it is 62, because two routers have each taken away 1.
? The same ping as before.
? `ping -c 1 yard1`
? `ping -c 1 10.20.7.30`
! ping -c 1 yard1
~ if pingfail(pc1, 10.20.7.30) && !pinged(pc1, yard1): If it still fails: does r1 have the route to 10.20.7.0/24, and r2 the way back?
## hops > Follow the way
Look at the way once more. Each router is one line, and the last line is the target. This small command shows you more about a foreign network than any drawing.
? `traceroute -n yard1`
? Line 1 is r1, line 2 is r2.
? yard1 appears in line **3**.
! traceroute -n yard1
~ ans 2: Two routers are on the way. The target comes after them.
## longest > The routing table of a router
Two lines fit for this address. The router does not take the first one or the newest one. It takes the one that describes the target most exactly.
? Which of the two prefixes is longer?
? 0 bits have to be the same, or 24 bits.
? **/24** wins. The default route is used only when nothing better fits.
~ ans /0: That one fits everything, so it is the least exact. It is used only when nothing else fits.
## keep > Set up a router
Your work is still only in the memory of the two routers. After the next power cut, the yard would be alone again, and nobody would remember why.
? `end` leads to the privileged mode. Then save.
? On both routers: `end`, `write memory`
? `copy running-config startup-config` does the same.
! [r1] end
! [r1] write memory
! [r2] end
! [r2] write memory
~ if saved(r1) && !saved(r2): r1 is saved. Now r2.
~ if saved(r2) && !saved(r1): r2 is saved. Now r1.
