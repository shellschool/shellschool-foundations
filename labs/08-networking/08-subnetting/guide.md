# Cut
## four > Every cut takes one bit
A cut takes one bit from the devices and gives it to the network. The result is two halves. Cut both halves again, and you have four equal parts. The bar shows how the addresses are divided.
? The tab is called **Cut networks**. Click a part of the bar to choose it.
? Cut the whole network in half first. Then cut each half once more.
? Cut in half, click the first half, cut, click the last part, cut. The bar now shows four times /26.
~ if split.list == 25,25: Two halves. Now cut each of them once more.
~ if split.list ~ /27/ && !split.list == "26,26,26,26": One part is too small. Join it with its other half, or start again.
## third > Every cut takes one bit
Four equal parts of 256 addresses have 64 addresses each. So they begin at 0, 64, and so on. The table below the bar shows all of them with their first and last address.
? Read the third line of the table.
? 0, 64, ... what comes next?
? The third network begins at **10.20.4.128**.
~ ans 10.20.4.64: That is the second one. The first begins at 0.
~ ans 10.20.4.192: That is the fourth one.
## uneven > Plan different sizes
Real areas do not have the same size. So you cut only where you need small parts. This is how one /24 becomes a large network, a medium one, and two small ones.
? Press "Start again". Then cut the whole network in half.
? Leave the first half as it is. Cut only the second half.
? Cut the /24, click the second half and cut it, click the last part and cut it. The result is /25, /26, /27, /27.
~ if split.list == 25,26,26: Now cut the last part once more.
~ if split.list == 26,26,25 || split.list == 27,27,26,25: The sizes are fine, but the large one should come first.
# Train
## netaddr > The trick with the block size
Now without looking it up. 256 minus the last number of the mask is the block size. Find the block in which the address lies, and its beginning is the network.
? Open the tab **Practice**, and choose "Network address".
? /26 has 192, so blocks of 64. /27 has 224, so blocks of 32. /28 has 240, so blocks of 16.
? Example: 10.0.0.150/27. Blocks of 32: 128, 160. 150 lies between them, so the answer is 10.0.0.128.
## bc > The trick with the block size
The broadcast is the last address of the block, so it is one before the next block begins. If you know the network and the block size, you know the broadcast.
? Choose "Broadcast address" in the tab Practice.
? Network plus block size minus 1.
? Example: 10.0.0.150/27 lies in the block from 128 to 159, so the broadcast is 10.0.0.159.
## large > Choose the right size
Somebody says: we are 50 people. Now you choose the network. Add 2, go up to the next power of two, and count the bits that are left for the network.
? Choose "How large?" in the tab Practice. You answer with a prefix such as /27.
? 126 fit into a /25, 62 into a /26, 30 into a /27, 14 into a /28, 6 into a /29, 2 into a /30.
? Take the smallest one that is large enough. 30 devices fit into a /27, and 31 need a /26.
## streak > The trick with the block size
Now everything mixed, as in real life. After a mistake, the row starts again, and the Bench explains the way. Take your time. Speed comes by itself.
? Choose "A bit of everything" in the list.
? Write the table of block sizes on paper: 128, 64, 32, 16, 8, 4.
? Five right answers one after another. "Best" shows your longest row.
~ if drill.wrong && !drill.best >= 5: Read the explanation below the wrong answer. It shows the block, step by step.
# Plan and build
## plan > Plan different sizes
Now a real task. Four areas share 10.20.8.0/24. Sort them by size, and put one block behind the other. The Bench draws your plan, and tells you what does not fit.
? `cat ~/pier.txt` shows the wishes. 100 devices need a /25, 50 need a /26.
? The office begins at 10.20.8.0. The warehouse begins where the office ends: 10.20.8.128.
? Office `10.20.8.0/25`, warehouse `10.20.8.128/26`, gate `10.20.8.192/28`, line `10.20.8.208/30`
~ if plan.fit == 3: Three networks fit. Read what the Bench says about the last one.
## free > Plan different sizes
Good plans leave room. Add the sizes of your four networks, and subtract them from the 256 addresses of the whole /24. The sentence below your plan shows it, too.
? The blocks have 128, 64, 16 and 4 addresses.
? 128 + 64 + 16 + 4 = 212
? 256 - 212 = **44**
~ ans 212: That is how many are used.
~ ans 92: Count whole blocks, not only the devices.
## r0 > Bring it onto the router
The router stands in all networks at the same time. In each of them it gets the first address, as the rule of ops says. The mask of a /25 in the long form is 255.255.255.128.
? Open the command line of `r1`. The way is `enable`, `configure terminal`, `interface Gi0/0`.
? Then `ip address`, with the address and the mask. A new interface is switched off, so one more command is needed.
? `ip address 10.20.8.1 255.255.255.128`, then `no shutdown`
! [r1] enable
! [r1] configure terminal
! [r1] interface Gi0/0
! [r1] ip address 10.20.8.1 255.255.255.128
! [r1] no shutdown
~ if addr(r1, 10.20.8.1/25) && !port(r1, eth0, on): The address is there, but the interface is off. Type `no shutdown`.
~ if tried(/ip address 10\.20\.8\.0 /): 10.20.8.0 is the network itself. The first address for a device is 10.20.8.1.
## r12 > Bring it onto the router
The same for the other two. Be careful with the masks: the warehouse has a /26, and the gate a /28. If two networks overlap, the router tells you.
? `interface Gi0/1` for the warehouse: the first address after 10.20.8.128, mask 255.255.255.192.
? `interface Gi0/2` for the gate: the first address after 10.20.8.192, mask 255.255.255.240. Do not forget `no shutdown`.
? Gi0/1: `ip address 10.20.8.129 255.255.255.192`. Gi0/2: `ip address 10.20.8.193 255.255.255.240`. After each one, `no shutdown`.
! [r1] interface Gi0/1
! [r1] ip address 10.20.8.129 255.255.255.192
! [r1] no shutdown
! [r1] interface Gi0/2
! [r1] ip address 10.20.8.193 255.255.255.240
! [r1] no shutdown
~ if addr(r1, 10.20.8.129/26) && addr(r1, 10.20.8.193/28) && !port(r1, eth2, on): Gi0/2 is still off: `interface Gi0/2`, `no shutdown`.
## host > The trick with the block size
Your own computer still has no address. In the office network 10.20.8.0/25, the block goes from 0 to 127. The last one is the broadcast, so the last usable address is one lower.
? The broadcast is 10.20.8.127.
? So the address is 10.20.8.126/25. The gateway is the address of the router in the office.
? `sudo ip addr add 10.20.8.126/25 dev eth0`, then `sudo ip route add default via 10.20.8.1`
! sudo ip addr add 10.20.8.126/25 dev eth0
! sudo ip route add default via 10.20.8.1
~ if addr(pc1, 10.20.8.127/25): That is the broadcast, the address for everybody. Take one less.
~ if addr(pc1, 10.20.8.126/24): The size must be /25, as in your plan.
## proof > Bring it onto the router
Three networks, one router, and a ping that crosses the borders. If it works, your plan was right on paper and in reality. Look at the TTL: it is one lower than usual, because one router was on the way.
? Ping both addresses from your own Terminal.
? If one of them fails, ping the router first: `ping -c 1 10.20.8.1`.
? `ping -c 1 10.20.8.140`, then `ping -c 1 10.20.8.200`
! ping -c 1 10.20.8.140
! ping -c 1 10.20.8.200
