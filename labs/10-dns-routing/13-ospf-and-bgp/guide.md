# Inside: OSPF
## neighbour > OSPF: a map for everybody
Before routers share a map, they have to meet. Every ten seconds they say hello at each interface. Look at whom r1 knows. On the map in the Network Lab, it is connected to two routers.
? On r1: `enable`, then `show ip ospf neighbor`
? Each line is one neighbour. `FULL` means that both have the same map.
? **1**: only r2. The new router r3 does not speak OSPF yet.
~ ans 2: Two routers are connected. How many does the table list?
## learned > The cost
Nobody has written a route to the yard. r1 has calculated it. In front of the line stands an O. The brackets hold two numbers: how much r1 trusts the source, and how expensive the way is.
? On r1: `show ip route`, line 10.20.7.0/24
? `show ip route ospf` shows only what OSPF has learned.
? **[110/2]**: 110 is the distance of OSPF, 2 the cost
~ ans [20/0]: That line has a B, for BGP. Look for the line with O and 10.20.7.0.
## join > OSPF: a map for everybody
Now r3. It already has its addresses. Two lines are enough, and it introduces itself. The second value behind `network` is a wildcard: a zero means that this part must fit.
? On r3: `enable`, `configure terminal`, `router ospf 1`
? All addresses that begin with 10.20: `10.20.0.0 0.0.255.255`
? `network 10.20.0.0 0.0.255.255 area 0`
! [r3] enable
! [r3] configure terminal
! [r3] router ospf 1
! [r3] network 10.20.0.0 0.0.255.255 area 0
! [r3] end
~ cmd /^network .*255\.255\.0\.0/: That is a normal mask. OSPF wants the wildcard: 0.0.255.255
~ if ospf-net && !ospfnb(r3, r1): Compare the area: all three routers are in area 0.
## cost > The cost
There are two ways to the yard now: directly over the radio link, or over r3 with fibre. OSPF counts only costs, and every line costs 1. So it takes the direct way, although that is slow. Tell it the truth.
? On r1: `configure terminal`, `interface Gi0/1`
? `ip ospf cost 50`
? `do show ip route ospf`: the way to the yard now goes via 10.20.0.6 and costs 3.
! [r1] enable
! [r1] configure terminal
! [r1] interface Gi0/1
! [r1] ip ospf cost 50
! [r1] do show ip route ospf
~ if ospf-cost && !nexthop(r1, 10.20.7.30, 10.20.0.6): Was that the right interface? The radio link is Gi0/1. And r3 has to take part.
## failover > Routers that talk to each other
In the last lab you wrote a reserve by hand, on both sides. Here you do nothing. Cut the fibre, and watch the messages in the window of r1.
? On r1: `interface Gi0/2`, `shutdown`
? The neighbour goes DOWN, and `do show ip route ospf` shows the old way over 10.20.0.2.
? On pc1: `ping -c 1 yard1`
! [r1] interface Gi0/2
! [r1] shutdown
! [r1] do show ip route ospf
! ping -c 1 yard1
~ if port(r1, eth2, off) && !pinged(pc1, 10.20.7.30): The fibre is off. Now ping yard1 from pc1.
## passive > Not with everybody
Switch the fibre on again. Then think like an attacker: r1 also says hello in the office network. A laptop with the right program could answer and become a neighbour. So close this ear, but go on announcing the network.
? On r1: `no shutdown` on Gi0/2
? Then `router ospf 1` and `passive-interface Gi0/0`
! [r1] no shutdown
! [r1] router ospf 1
! [r1] passive-interface Gi0/0
! [r1] end
~ if passive(r1, eth1) || passive(r1, eth2): There are routers at this interface. If it is passive, you lose a neighbour. Remove it with `no`. The office is Gi0/0.
~ if passive(r1, eth0) && !ospfnb(r1, r3): The office is quiet. The fibre is still off: `interface Gi0/2`, `no shutdown`
# Outside: BGP
## origin > BGP: the internet
Beyond r1, other rules count. Each organisation has a number, and each route brings the list of numbers on the way. Read the path like a delivery note: who has passed it on, and who was the first?
? On pc1: `curl http://www.ferryline.example/`. On r1: `show ip bgp`
? The path is in the last column. The i at the end only means that it came from inside of the last AS.
? 64501 64502 **64510**: at the end stands the ferry company
~ ans 64501: That is the nearest one, our provider. The owner stands at the end.
~ ans 64502: That one is in the middle. The owner stands at the end.
## hijack > The hijack
A moment later. The address in the browser is the same, the name is the same, and yet another page comes. DNS is innocent this time. Look at the table of r1 again.
? `curl http://www.ferryline.example/`, then on r1 `show ip bgp`
? There is a line more than before. Compare the prefixes.
? **198.51.100.0/25**. It covers 198.51.100.0 to 127, and is more exact than the /24.
~ ans 198.51.100.0/24: That is the right one, it was there before. Which one is new?
~ if learned(r1, 198.51.100.0/25, B) && typed(/^curl/): The page asks for a sign-in. Do not trust it, look at the routes.
## who > The hijack
The false route has a path, too, and so a sender. In reality you would now look up the number in a public database, and call the provider in front of it.
? The same table, last column of the new line
? The origin stands at the end of the path.
? 64501 64502 **64505**
~ ans 64510: That is the real owner. Who announces the /25?
~ ans 64502: That is the provider that has believed it, and passed it on.
## rpki > What helps
You could refuse the route on r1. That would not help: your packets still go to your provider, and he believes the lie. It must be stopped where it comes in. Northcable lets you onto its router. The ferry company has signed who may announce its addresses, and the router only has to look.
? On isp2: `enable`, `configure terminal`, `router bgp 64502`
? `bgp rpki server tcp 192.0.2.250 port 323 refresh 600`
! [isp2] enable
! [isp2] configure terminal
! [isp2] router bgp 64502
! [isp2] bgp rpki server tcp 192.0.2.250 port 323 refresh 600
! [isp2] end
~ if rov(r1) && !rov(isp2): r1 now refuses the lie, but its provider still believes it. Do the same on isp2.
## code > What helps
The router now compares each route with the signed list. Look at the result. In front of each line stands a letter, and the title explains them.
? On isp2: `show ip bgp`
? Look at the line with 198.51.100.0/25.
? **I**, invalid. There is a statement, and neither the AS nor the length fits.
~ ans v: That is the right route of the ferry company. Look at the /25.
~ ans n: N stands for networks that nobody has signed. Look at the line with /25.
## proof > What helps
Without the false route, only the /24 is left, and it leads to the owner. Test it as a visitor.
? On pc1, load the page again.
? `curl http://www.ferryline.example/`
! curl http://www.ferryline.example/
~ if !rov(isp2): The false route is still there. First the task before.
## own > BGP: the internet
So far, Harbourline only listens. Tell the world where your own addresses are. r1 already has a route for this network to Null0, because BGP announces only what is in its own table.
? On r1: `configure terminal`, `router bgp 64500`
? This time it is a normal mask, behind the word `mask`.
? `network 203.0.113.0 mask 255.255.255.0`
! [r1] configure terminal
! [r1] router bgp 64500
! [r1] network 203.0.113.0 mask 255.255.255.0
! [r1] end
~ if bgp-net && !learned(ferry, 203.0.113.0/24, B): Exactly this prefix must be in the table of r1: 203.0.113.0 with the mask 255.255.255.0
