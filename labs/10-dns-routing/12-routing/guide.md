# Your own computer
## get > Ask the table
Your pages load slowly, and nobody else complains. So look at your own computer first. Do not guess from the list of routes. Ask the system which one it would take for this address.
? `ip route get` and the address
? The router stands behind `via`.
? **10.20.4.9**, the slow mobile router
~ ans 10.20.4.1: That would be right. But what does the command say?
~ ans 10.20.4.21: That is your own address, behind `src`.
## metric > Metric on Linux
Two entries with the same target, 0.0.0.0/0. The prefix cannot decide, so the metric does. It is a price: the cheaper way wins.
? `ip route`
? Look at the line with 10.20.4.9.
? **50**, and that is less than 100
~ ans 100: That is the metric of the way over r1. It lost, because it is higher.
## prefer > Metric on Linux
Somebody has given the mobile router the best place. It should be the last resort. An entry with another metric is another entry, so remove the old one and add a new one.
? First `sudo ip route del default via 10.20.4.9`
? Then add it again, with `metric 700` at the end.
? `sudo ip route add default via 10.20.4.9 metric 700`
! sudo ip route del default via 10.20.4.9
! sudo ip route add default via 10.20.4.9 metric 700
~ if nexthop(pc1, 198.51.100.10, 10.20.4.1) && !backup(pc1, default, 10.20.4.9): The fast way wins. Now add the mobile router again, as a reserve with metric 700.
~ if gw(pc1, none): Now you have no default route at all. `sudo ip route add default via 10.20.4.1 metric 100`
~ prog ip
## host > A route for a single address
The harbour office accepts only the address of the mobile line. All other traffic should stay on the fast way. The most exact route wins, so write one that fits exactly one address.
? One single address has the prefix `/32`.
? `sudo ip route add 198.51.100.77/32 via 10.20.4.9`
? Check it with `ip route get 198.51.100.77`.
! sudo ip route add 198.51.100.77/32 via 10.20.4.9
! ip route get 198.51.100.77
~ if nexthop(pc1, 198.51.100.78, 10.20.4.9): Your route covers more than one address. Delete it, and use `/32`.
# The way to the yard
## which > Three questions, in this order
Now to the router. Some computers in the yard are fast, others slow. yard1 is 10.20.7.30, yard2 is 10.20.7.200. Look for the lines that fit yard2, or ask the router directly.
? On r1: `enable`, then `show ip route 10.20.7.200`
? A /25 beginning with 10.20.7.128 covers 128 to 255. It is more exact than the /24.
? **10.20.0.6**, over the radio link
~ ans 10.20.0.2: That is the next hop of the /24. There is a more exact line for this address.
## remove > Three questions, in this order
Somebody once sent half of the yard over the radio link, to share the load. Now this line does harm. It must go. The /24 over the fibre then counts for everybody.
? On r1: `configure terminal`. A `no` in front of a command removes it.
? The mask of a /25 is 255.255.255.128.
? `no ip route 10.20.7.128 255.255.255.128`
! [r1] enable
! [r1] configure terminal
! [r1] no ip route 10.20.7.128 255.255.255.128
~ if noroute(r1, 10.20.7.0/24): You have removed the wrong line. `ip route 10.20.7.0 255.255.255.0 10.20.0.2`
## back > There and back on different ways
The way there is fine now. But a page consists mostly of answers, and they come from the other side. r2 decides about them, and it does not ask r1. So stand on the other side, and look back.
? On yard1: `traceroute -n 10.20.4.21`
? Line 1 is r2. Which address follows?
? **10.20.0.9**. That is r3 on the hill, so the slow radio link.
~ ans 10.20.0.1: That would be the fibre. What does traceroute show on yard1?
~ ans 10.20.7.1: That is line 1.
## symmetric > There and back on different ways
On r2, the default route already leads over the fibre. But a more exact line for the office wins against it. You know this pattern by now.
? On r2: `enable`, `show ip route`
? The line for 10.20.4.0/24 leads to 10.20.0.9.
? `configure terminal`, `no ip route 10.20.4.0 255.255.255.0`
! [r2] enable
! [r2] show ip route
! [r2] configure terminal
! [r2] no ip route 10.20.4.0 255.255.255.0
~ if route(r2, 10.20.4.0/24, 10.20.0.1): That works as well: an exact route over the fibre.
# A reserve
## floating > A backup that takes over
The radio link is not useless. If the fibre breaks, it is better than nothing. So write a second route to the same network, and tell r1 that it trusts this one less. r2 has already got its own reserve.
? The command is the same as for a normal static route. The distance stands at the end.
? `ip route 10.20.7.0 255.255.255.0 10.20.0.6 200`
? `do show ip route` does not show it. That is right: it waits.
! [r1] ip route 10.20.7.0 255.255.255.0 10.20.0.6 200
~ if route(r1, 10.20.7.0/24, 10.20.0.6) && !backup(r1, 10.20.7.0/24, 10.20.0.6): Without a distance, both are equal. Remove it with `no`, and write 200 at the end.
## cut > A backup that takes over
A reserve that nobody has tested is only a hope. Switch off the fibre yourself, at a quiet hour, with your hand on the switch.
? On r1: `interface Gi0/1`, `shutdown`
? `do show ip route` now shows `[200/0] via 10.20.0.6`.
? On pc1: `ping -c 1 yard1`. The TTL is one less than before.
! [r1] interface Gi0/1
! [r1] shutdown
! [r1] do show ip route static
! ping -c 1 yard1
~ if port(r1, eth1, off) && !nexthop(r1, 10.20.7.30, 10.20.0.6): The fibre is off, and there is no reserve. Is the second route there?
## again > A backup that takes over
Switch it on again, and touch nothing else. The better route comes back into the table, and the reserve steps aside.
? `no shutdown` on the same interface
? `do show ip route static`
! [r1] no shutdown
! [r1] do show ip route static
~ if port(r1, eth1, on) && !backup(r1, 10.20.7.0/24, 10.20.0.6): The reserve is gone. Please leave it in the configuration.
# Ping-pong
## loop > The game of ping-pong
Somebody planned a network 10.20.9.0/24 behind the yard. r1 already has a route for it, r2 has never heard of it. What happens to a packet for this network?
? `ping -c 1 10.20.9.9`
? Then `traceroute -n -m 6 10.20.9.9`. Two routers appear in turn.
? **Time to live exceeded**. The packet flew back and forth until its counter was at 0.
~ ans destination host unreachable: Read the message of the ping again.
## nowhere > The game of ping-pong
r2 sends the packet back, because its default route leads to r1. The network belongs to the yard, so r2 should end it. An exit into nothing is better than a loop.
? On r2, in the configuration mode
? The target is not an address, but the interface `Null0`.
? `ip route 10.20.9.0 255.255.255.0 Null0`
! [r2] ip route 10.20.9.0 255.255.255.0 Null0
! ping -c 1 10.20.9.9
~ if nexthop(r1, 10.20.9.9, none): That was r1. It works, too, but the network belongs to the yard. Please do it on r2.
