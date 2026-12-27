# Subnetting in practice

Cut one network into many. Learn the trick with the block size, train until it is fast, then plan a real site and build it on the router.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/08-subnetting) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Cut

### 1. Cut `10.20.4.0/24` into four networks of the same size

A cut takes one bit from the devices and gives it to the network. The result is two halves. Cut both halves again, and you have four equal parts. The bar shows how the addresses are divided.

- Cut in half, click the first half, cut, click the last part, cut.
- The bar now shows four times /26.

### 2. At which address does the third of these four networks begin?

Four equal parts of 256 addresses have 64 addresses each. So they begin at 0, 64, and so on. The table below the bar shows all of them with their first and last address.

- Read the third line of the table.
- 0, 64, ... what comes next?

**Answer:** `10.20.4.128`

### 3. Now cut it into one large network, one of half the size, and two small ones: /25, /26, /27, /27

Real areas do not have the same size. So you cut only where you need small parts. This is how one /24 becomes a large network, a medium one, and two small ones.

- Cut the /24, click the second half and cut it, click the last part and cut it.
- The result is /25, /26, /27, /27.

## Train

### 4. Practice: find the network address 3 times

Now without looking it up. 256 minus the last number of the mask is the block size. Find the block in which the address lies, and its beginning is the network.

- Example: 10.0.0.150/27.
- Blocks of 32: 128, 160. 150 lies between them, so the answer is 10.0.0.128.

### 5. Practice: find the broadcast address 2 times

The broadcast is the last address of the block, so it is one before the next block begins. If you know the network and the block size, you know the broadcast.

- Example: 10.0.0.150/27 lies in the block from 128 to 159, so the broadcast is 10.0.0.159.

### 6. Practice: choose the right size 3 times (How large?)

Somebody says: we are 50 people. Now you choose the network. Add 2, go up to the next power of two, and count the bits that are left for the network.

- Take the smallest one that is large enough. 30 devices fit into a /27, and 31 need a /26.

### 7. A bit of everything: 5 right answers in a row

Now everything mixed, as in real life. After a mistake, the row starts again, and the Bench explains the way. Take your time. Speed comes by itself.

- Five right answers one after another. "Best" shows your longest row.

## Plan and build

### 8. Make the plan for the new pier, in the tab Plan. The wishes are in `~/pier.txt`

Now a real task. Four areas share 10.20.8.0/24. Sort them by size, and put one block behind the other. The Bench draws your plan, and tells you what does not fit.

- Office `10.20.8.0/25`, warehouse `10.20.8.128/26`, gate `10.20.8.192/28`, line `10.20.8.208/30`

### 9. How many addresses of 10.20.8.0/24 are still free for later?

Good plans leave room. Add the sizes of your four networks, and subtract them from the 256 addresses of the whole /24. The sentence below your plan shows it, too.

- The blocks have 128, 64, 16 and 4 addresses.
- 128 + 64 + 16 + 4 = 212

**Answer:** `44`

### 10. Give the router its address for the office on Gi0/0, and switch the interface on

The router stands in all networks at the same time. In each of them it gets the first address, as the rule of ops says. The mask of a /25 in the long form is 255.255.255.128.

```
[r1] enable
[r1] configure terminal
[r1] interface Gi0/0
[r1] ip address 10.20.8.1 255.255.255.128
[r1] no shutdown
```

### 11. Set up Gi0/1 for the warehouse and Gi0/2 for the gate in the same way

The same for the other two. Be careful with the masks: the warehouse has a /26, and the gate a /28. If two networks overlap, the router tells you.

```
[r1] interface Gi0/1
[r1] ip address 10.20.8.129 255.255.255.192
[r1] no shutdown
[r1] interface Gi0/2
[r1] ip address 10.20.8.193 255.255.255.240
[r1] no shutdown
```

### 12. Give `pc1` the last usable address of the office, and the router as its gateway

Your own computer still has no address. In the office network 10.20.8.0/25, the block goes from 0 to 127. The last one is the broadcast, so the last usable address is one lower.

```
sudo ip addr add 10.20.8.126/25 dev eth0
sudo ip route add default via 10.20.8.1
```

### 13. Prove it: reach the warehouse (`10.20.8.140`) and the gate (`10.20.8.200`) from `pc1`

Three networks, one router, and a ping that crosses the borders. If it works, your plan was right on paper and in reality. Look at the TTL: it is one lower than usual, because one router was on the way.

```
ping -c 1 10.20.8.140
ping -c 1 10.20.8.200
```
