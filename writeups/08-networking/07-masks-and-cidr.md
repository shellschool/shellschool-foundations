# Masks and CIDR

The mask decides who is a neighbour and who is far away. Read it, write it, and repair two computers whose mask is wrong.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/07-masks-and-cidr) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read a mask

### 1. Which prefix does your computer use now, the number after the slash?

The number after the slash is the **prefix**. It says how many bits, from the left, name the network. The rest is the number of the device. Last week it was 24 in this office.

- Show your address: `ip -br a`.
- Look at the line of eth0, behind the slash.

**Answer:** `25`

### 2. Set this prefix in the Subnet Bench. What does the same mask look like in the long form?

A mask can also be written like an address: as many ones as the prefix says, then only zeros, cut into four numbers. Windows and many devices want this form.

- In the Subnet Bench, move the slider for the prefix to 25.
- 25 ones are three full bytes (255.255.255), and one more bit.

**Answer:** `255.255.255.128`

### 3. How many devices fit into your half of the network?

Seven bits are left for the devices, because 32 - 25 = 7. With 7 bits you can count from 0 to 127. Two of these numbers are not for devices.

- The Bench shows it, or type `ipcalc 10.20.4.21/25`.
- 2 to the power of 7 is 128. The first and the last address are taken.

**Answer:** `126`

### 4. What is the last address of your network, the one for everybody?

The last address of a network means "everybody here". All device bits are 1. A packet to it reaches all neighbours, but it does not pass the router.

- Your network begins at 10.20.4.0 and has 128 addresses.
- The next network begins at 10.20.4.128. The broadcast is one before that.

**Answer:** `10.20.4.127`

## Neighbour or stranger?

### 5. Is `nas1` (10.20.4.140) in the same network as `10.20.4.21/25`? Ask the Subnet Bench

10.20.4.21 and 10.20.4.140 look like neighbours, because the first three numbers are the same. But the network has 25 bits now, and bit 25 is not the same.

- Type `10.20.4.140` into the field "Is another address in the same network?".
- It says: another network.

### 6. What does your computer do with a packet for `nas1`? To which address does it hand it?

Your computer makes this decision for every packet. If the receiver is in another network, the packet goes to the **gateway**. You can ask Linux what it would do, without sending anything.

- The command is in the task.
- The address after `via` is the next stop.

**Answer:** `10.20.4.1`

### 7. Practice: 3 times from prefix to mask, 3 times from mask to prefix

You will write masks again and again. The Bench asks for both directions, until you do not have to think any more. The row is 128, 192, 224, 240, 248, 252.

- Three right answers with "Prefix to mask", then three with "Mask to prefix".

## The ticket

### 8. Now the ticket. Ping `10.20.4.140` from `pc2` and see it fail

First see the fault with your own eyes. Before the weekend, everything was one network. Open the command prompt of `pc2`. On Windows, `-n` is the number of pings.

```
[pc2] ping -n 1 10.20.4.140
```

### 9. Which subnet mask does `pc2` have?

A computer decides only with its own mask. Compare the one of pc2 with your own. On Windows, `ipconfig` shows address, mask and gateway.

- Type `ipconfig` in the window of pc2.
- Look for the line "Subnet Mask".

**Answer:** `255.255.255.0`

### 10. Give `pc2` the right mask, so that it reaches `nas1`

Only the mask is wrong. Address and gateway stay as they are. You can use the panel of the Network Lab, or the command line of Windows.

```
[pc2] netsh interface ip set address "Ethernet" static 10.20.4.22 255.255.255.128 10.20.4.1
[pc2] ping -n 1 10.20.4.140
```

### 11. The laptop `lap1` has the prefix /30. How many devices fit into such a network?

The laptop has the opposite problem. Its network is so small that almost everybody is a stranger, even its own router. How small is a /30?

- 32 - 30 = 2 bits are left for the devices.
- 2 to the power of 2 is 4, and two of them are not for devices.

**Answer:** `2`

### 12. Repair `lap1` as well: right prefix, and `10.20.4.1` as its gateway. It must reach `nas1`

On Linux, `ip addr add` does not replace the old address. So first remove the wrong one, then add the right one. A default gateway is missing as well. It could never be set, because the router was not in the tiny network.

```
[lap1] sudo ip addr del 10.20.4.25/30 dev eth0
[lap1] sudo ip addr add 10.20.4.25/25 dev eth0
[lap1] sudo ip route add default via 10.20.4.1
```
