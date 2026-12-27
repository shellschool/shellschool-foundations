# Routers and the way between networks

Two sites, two routers, and no way between them. Set up interfaces, write routes in both directions, and follow a packet from hop to hop.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/10-routers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The gateway

### 1. Ping `198.51.100.10` from `pc1`. What does your computer say?

Your computer has an address, but nobody told it who leads out of the office. Read the message carefully. It comes at once, because your computer has not sent anything. It does not know where to send it.

- Type `ping -c 1 198.51.100.10`.
- The message stands after "ping: connect:".

**Answer:** `network is unreachable`

### 2. Give `pc1` its default gateway

The door out of the office is the router `r1`. Its address in your network is 10.20.4.1. Now add it as the **default** route, for everything that is not in your own network.

```
sudo ip route add default via 10.20.4.1
```

### 3. Open `r1` and show its routing table. How many networks are directly connected (**C**)?

A router makes the same decision as your computer, only with more lines. Networks in which it stands itself are marked with **C**. They appear without any work, as soon as the interface has an address.

- Open the command line of `r1`, and type `show ip route`.
- Count only the lines that begin with C. The lines with L are the addresses of the router itself.

**Answer:** `2`

### 4. To which address does `r1` send everything that it does not know?

No router knows all networks of the world. For everything else, there is the default route. It is marked with a star, and it is also called the gateway of last resort.

- Look at the line with `S*`.
- The address stands after `via`.

**Answer:** `203.0.113.1`

## The new router

### 5. Set up `r2`: Gi0/0 gets the address `10.20.0.2/30`, and is switched on

The interfaces of a new router have no address, and they are switched off. The first one leads to r1. The plan is in `~/routes.txt`. The network is a /30, because only two routers live there. In the long form this is 255.255.255.252.

```
[r2] enable
[r2] configure terminal
[r2] interface Gi0/0
[r2] ip address 10.20.0.2 255.255.255.252
[r2] no shutdown
```

### 6. Then Gi0/1 for the yard: `10.20.7.1/24`, switched on

The second interface stands in the yard. The computers there already use 10.20.7.1 as their gateway, but until now nobody has answered.

```
[r2] interface Gi0/1
[r2] ip address 10.20.7.1 255.255.255.0
[r2] no shutdown
```

### 7. Do the two routers see each other? Ping `10.20.0.2` from `r1`

Test each step before you go on. If the two routers do not see each other, no route in the world will help. A router can ping, too. Each exclamation mark is one answer.

```
[r1] ping 10.20.0.2
```

## There and back

### 8. Ping `yard1` from `pc1`. No answer. To which address does `r1` send the packet?

Both routers work, and still yard1 does not answer. Follow the packet. r1 does not know the network 10.20.7.0/24. So which line of its table fits? Only the last one, for everything else.

- `traceroute -n 10.20.7.30` shows the way. Stop it with Ctrl+C when you have seen enough.
- Look at the line with the number 2.

**Answer:** `203.0.113.1`

### 9. Tell `r1` the way to the yard

Tell r1 where the yard is. A route has three parts: the network, its mask, and the next stop. The next stop must be a neighbour of r1, and you have already seen that it answers.

```
[r1] enable
[r1] configure terminal
[r1] ip route 10.20.7.0 255.255.255.0 10.20.0.2
```

### 10. Still no answer, because `r2` does not know the way back. Give `r2` a default route to `r1`

Now the ping arrives in the yard. yard1 answers, and gives the answer to r2. But r2 knows only its own two networks, and throws it away. Every packet needs a route, and the answer is a packet, too.

```
[r2] exit
[r2] ip route 0.0.0.0 0.0.0.0 10.20.0.1
```

### 11. Reach `yard1` from `pc1`

Now both directions are complete. Look at the TTL in the answer: it is 62, because two routers have each taken away 1.

```
ping -c 1 yard1
```

### 12. Follow the way with `traceroute`. In which line does `yard1` itself appear?

Look at the way once more. Each router is one line, and the last line is the target. This small command shows you more about a foreign network than any drawing.

- `traceroute -n yard1`
- Line 1 is r1, line 2 is r2.

**Answer:** `3`

### 13. For `10.20.7.30`, two lines in the table of `r1` fit now: 0.0.0.0/0 and 10.20.7.0/24. Which prefix wins?

Two lines fit for this address. The router does not take the first one or the newest one. It takes the one that describes the target most exactly.

- Which of the two prefixes is longer?
- 0 bits have to be the same, or 24 bits.

**Answer:** `/24`

### 14. Save the configuration of both routers

Your work is still only in the memory of the two routers. After the next power cut, the yard would be alone again, and nobody would remember why.

```
[r1] end
[r1] write memory
[r2] end
[r2] write memory
```
