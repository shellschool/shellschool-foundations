# Subnetting in practice

## What you'll learn
- How to cut a network into parts
- How to find network and broadcast in your head
- How to plan networks of different sizes
- How to set up the plan on a router

## Why cut a network?
One large network for everybody is easy, and dangerous. Everybody hears all broadcasts, and an infected scale in the warehouse can talk to the computers of the accounting. **Subnetting** means: cut one network into smaller ones, one for each purpose, and put a router or firewall between them.

## Every cut takes one bit
A network has network bits and device bits. If you take one bit away from the devices and give it to the network, you get **two** networks, each half as large:

| Bits taken | Networks | From a /24 you get | Devices in each |
|---|---|---|---|
| 0 | 1 | /24 | 254 |
| 1 | 2 | /25 | 126 |
| 2 | 4 | /26 | 62 |
| 3 | 8 | /27 | 30 |
| 4 | 16 | /28 | 14 |
| 5 | 32 | /29 | 6 |
| 6 | 64 | /30 | 2 |

In the Subnet Bench, the tab **Cut networks** shows it as a bar. Click a part, and cut it in half, or join it with its other half.

## The trick with the block size
You do not need a calculator, and no binary numbers. Three steps:

1. Take the number of the mask that is neither 255 nor 0. **256 minus this number is the block size.**
2. The networks begin at multiples of the block size: 0, then once, twice, three times...
3. Find the block in which the address lies. Its beginning is the network address. The last address before the next block is the broadcast.

Example: 10.20.4.77/26

| Step | |
|---|---|
| Mask | 255.255.255.**192** |
| Block size | 256 - 192 = **64** |
| Networks begin at | 0, **64**, 128, 192 |
| 77 lies in | 64 to 127 |
| Network | 10.20.4.**64** |
| First and last device | 10.20.4.65 and 10.20.4.126 |
| Broadcast | 10.20.4.**127** |

For prefixes smaller than /24, do the same in the third number. Example: 10.20.77.5/20 has the mask 255.255.**240**.0. The block size is 16, 77 lies between 64 and 79, so the network is 10.20.64.0 and the broadcast is 10.20.79.255.

| Prefix | Last number of the mask | Block size |
|---|---|---|
| /25 | 128 | 128 |
| /26 | 192 | 64 |
| /27 | 224 | 32 |
| /28 | 240 | 16 |
| /29 | 248 | 8 |
| /30 | 252 | 4 |

## Choose the right size
How large must a network be for 50 devices? Add 2 for the network address and the broadcast, and go up to the next power of two: 52, so 64. A block of 64 is a /26. Do not forget to count the **router**: it needs an address in every network, too. And leave some room to grow.

## Plan different sizes
Not every area needs the same. **VLSM** (variable length subnet mask) means: every network gets its own size. The order matters:

1. Sort the wishes from **large to small**.
2. Give the largest one the first block.
3. Put the next one directly behind it, and so on.

If you begin with the small ones, the large ones may not find an allowed start any more, because a network of 128 addresses can only begin at 0 or 128.

Example for 192.168.5.0/24 with 60, 25 and 10 devices:

| Wish | Size | Network |
|---|---|---|
| 60 devices | /26 (64) | 192.168.5.0/26 |
| 25 devices | /27 (32) | 192.168.5.64/27 |
| 10 devices | /28 (16) | 192.168.5.96/28 |
| Free | | 192.168.5.112 to 192.168.5.255 |

`ipcalc 192.168.5.0/24 -s 60 25 10` does the same on Linux. Use it to check your plan.

## Bring it onto the router
A router needs one interface and one address in every network. Usually it gets the first one. The command line works as on the switch: `enable`, `configure terminal`, then choose the interface. The mask is written in the long form.

```
r1> enable
r1# configure terminal
r1(config)# interface GigabitEthernet0/0
r1(config-if)# ip address 192.168.5.1 255.255.255.192
r1(config-if)# no shutdown
```

`no shutdown` is important: the interfaces of a new router are switched off. `show ip interface brief` lists all of them, and `show ip route` shows the networks that the router knows. Networks that are directly connected appear by themselves, with a **C**.

If you see `Bad mask`, the address is the network address or the broadcast. If you see `overlaps with`, two of your networks use the same addresses.

## Walkthrough
1. Cut networks: cut the /24 in half, then both halves
2. 10.20.4.128
3. Start again: cut the /24, cut the second half, cut its second half
4. Practice, "Network address", three times
5. "Broadcast address", twice
6. "How large?", three times
7. "A bit of everything", five in a row
8. Office 10.20.8.0/25, warehouse 10.20.8.128/26, gate 10.20.8.192/28, line 10.20.8.208/30
9. 256 - 128 - 64 - 16 - 4 = 44
10. On r1: `enable`, `configure terminal`, `interface Gi0/0`, `ip address 10.20.8.1 255.255.255.128`, `no shutdown`
11. `interface Gi0/1`, `ip address 10.20.8.129 255.255.255.192`, `no shutdown`, `interface Gi0/2`, `ip address 10.20.8.193 255.255.255.240`, `no shutdown`
12. `sudo ip addr add 10.20.8.126/25 dev eth0`, `sudo ip route add default via 10.20.8.1`
13. `ping -c 1 10.20.8.140`, `ping -c 1 10.20.8.200`

## Further reading
- [RFC 4632, CIDR address strategy](https://www.rfc-editor.org/rfc/rfc4632)
- [RFC 950, Internet Standard Subnetting Procedure](https://www.rfc-editor.org/rfc/rfc950)
