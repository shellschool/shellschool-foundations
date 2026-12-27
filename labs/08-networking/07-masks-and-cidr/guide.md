# Read a mask
## prefix > Two parts in one address
The number after the slash is the **prefix**. It says how many bits, from the left, name the network. The rest is the number of the device. Last week it was 24 in this office.
? Show your address: `ip -br a`.
? Look at the line of eth0, behind the slash.
? 10.20.4.21/**25**
~ ans 24: That was before the weekend. What does your computer show now?
~ ans 21: That is the last number of your address. The prefix stands after the slash.
## mask > Two ways to write it
A mask can also be written like an address: as many ones as the prefix says, then only zeros, cut into four numbers. Windows and many devices want this form.
? In the Subnet Bench, move the slider for the prefix to 25.
? 25 ones are three full bytes (255.255.255), and one more bit.
? The one more bit is worth 128, so the mask is **255.255.255.128**.
~ ans 255.255.255.0: That is /24. One more bit belongs to the network now.
~ ans 255.255.255.192: That is /26. One bit too many.
## size > Network address and broadcast
Seven bits are left for the devices, because 32 - 25 = 7. With 7 bits you can count from 0 to 127. Two of these numbers are not for devices.
? The Bench shows it, or type `ipcalc 10.20.4.21/25`.
? 2 to the power of 7 is 128. The first and the last address are taken.
? 128 - 2 = **126**
~ ans 128: Two addresses are not for devices: the network itself and the broadcast.
~ ans 254: That is a /24, twice as large.
## bcast > Network address and broadcast
The last address of a network means "everybody here". All device bits are 1. A packet to it reaches all neighbours, but it does not pass the router.
? Your network begins at 10.20.4.0 and has 128 addresses.
? The next network begins at 10.20.4.128. The broadcast is one before that.
? **10.20.4.127**
~ ans 10.20.4.255: That was right as long as the network was a /24.
~ ans 10.20.4.126: That is the last address for a device. The broadcast is one higher.
~ ans 10.20.4.128: There, the other half begins.
# Neighbour or stranger?
## same > Neighbour or not?
10.20.4.21 and 10.20.4.140 look like neighbours, because the first three numbers are the same. But the network has 25 bits now, and bit 25 is not the same.
? In the Bench, the address must be 10.20.4.21 with the prefix 25.
? Below the results is a field for another address.
? Type `10.20.4.140` into the field "Is another address in the same network?". It says: another network.
~ if sub.pair ~ /10\.20\.4\.140$/: The other address is right. Set your own address to 10.20.4.21, with the prefix 25.
## route > Neighbour or not?
Your computer makes this decision for every packet. If the receiver is in another network, the packet goes to the **gateway**. You can ask Linux what it would do, without sending anything.
? The command is in the task.
? The address after `via` is the next stop.
? `ip route get 10.20.4.140` says: via **10.20.4.1**. That is the router.
! ip route get 10.20.4.140
~ ans 10.20.4.140: That is the end of the journey. Who gets the packet first?
~ ans 10.20.4.129: That is the router seen from the other half. Which address does your computer use?
## drill1 > Two ways to write it
You will write masks again and again. The Bench asks for both directions, until you do not have to think any more. The row is 128, 192, 224, 240, 248, 252.
? Open the tab **Practice** in the Subnet Bench. Choose "Prefix to mask" in the list.
? /27 is three bits more than /24: the first three steps of the row lead to 224.
? Three right answers with "Prefix to mask", then three with "Mask to prefix".
~ if drill.mask >= 3 && !drill.len >= 3: One kind is done. Now choose "Mask to prefix".
# The ticket
## fail > When the mask is wrong
First see the fault with your own eyes. Before the weekend, everything was one network. Open the command prompt of `pc2`. On Windows, `-n` is the number of pings.
? The window `pc2` is in the dock, or double-click the computer in the Network Lab.
? `ping -n 1 10.20.4.140`
? `ping -n 1 10.20.4.140` says "Destination host unreachable", and the message comes from pc2 itself.
! [pc2] ping -n 1 10.20.4.140
~ if pingfail(pc1, 10.20.4.140): That was from `pc1`. The ticket is about `pc2`.
## wrong > When the mask is wrong
A computer decides only with its own mask. Compare the one of pc2 with your own. On Windows, `ipconfig` shows address, mask and gateway.
? Type `ipconfig` in the window of pc2.
? Look for the line "Subnet Mask".
? It is **255.255.255.0**. For pc2, the file server is a neighbour, so it calls for it in the wrong half.
! [pc2] ipconfig
~ ans 255.255.255.128: That is how it should be. What does pc2 show?
## fix2 > Repair it
Only the mask is wrong. Address and gateway stay as they are. You can use the panel of the Network Lab, or the command line of Windows.
? In the Network Lab, click `pc2`, and correct what stands after the slash.
? In the command prompt, `netsh` needs address, mask and gateway.
? `netsh interface ip set address "Ethernet" static 10.20.4.22 255.255.255.128 10.20.4.1`
! [pc2] netsh interface ip set address "Ethernet" static 10.20.4.22 255.255.255.128 10.20.4.1
! [pc2] ping -n 1 10.20.4.140
~ if addr(pc2, 10.20.4.22/25) && gw(pc2, none): The mask is right, but the gateway is gone. pc2 needs 10.20.4.1.
## lap > Network address and broadcast
The laptop has the opposite problem. Its network is so small that almost everybody is a stranger, even its own router. How small is a /30?
? 32 - 30 = 2 bits are left for the devices.
? 2 to the power of 2 is 4, and two of them are not for devices.
? **2**. Such networks are used for a line between two routers.
~ ans 4: The first and the last address are not for devices.
~ ans 0: 2 bits give 4 addresses. Subtract the two special ones.
## fix3 > Repair it
On Linux, `ip addr add` does not replace the old address. So first remove the wrong one, then add the right one. A default gateway is missing as well. It could never be set, because the router was not in the tiny network.
? In the Network Lab, click `lap1`: address with /25, and the gateway below it. Or use the Terminal of lap1.
? `sudo ip addr del 10.20.4.25/30 dev eth0`, then `sudo ip addr add 10.20.4.25/25 dev eth0`
? After that: `sudo ip route add default via 10.20.4.1`, and test it with `ping -c 1 nas1`.
! [lap1] sudo ip addr del 10.20.4.25/30 dev eth0
! [lap1] sudo ip addr add 10.20.4.25/25 dev eth0
! [lap1] sudo ip route add default via 10.20.4.1
~ if addr(lap1, 10.20.4.25/25) && addr(lap1, 10.20.4.25/30): Now it has both addresses. Remove the wrong one: `sudo ip addr del 10.20.4.25/30 dev eth0`.
~ if addr(lap1, 10.20.4.25/25) && gw(lap1, none): The address is right. The gateway is still missing: `sudo ip route add default via 10.20.4.1`.
