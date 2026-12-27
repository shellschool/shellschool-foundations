# Routing in depth

Two ways to the same place, and one is slow. Find out why packets take the wrong one, build a backup line that takes over by itself, and end a game of ping-pong between two routers.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/12-routing) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Your own computer

### 1. Your computer is slow. Ask it which way a packet to `198.51.100.10` takes: `ip route get 198.51.100.10`. To which router does it go?

Your pages load slowly, and nobody else complains. So look at your own computer first. Do not guess from the list of routes. Ask the system which one it would take for this address.

- `ip route get` and the address
- The router stands behind `via`.

**Answer:** `10.20.4.9`

### 2. There are two default routes in `ip route`. Which metric does the winner have?

Two entries with the same target, 0.0.0.0/0. The prefix cannot decide, so the metric does. It is a price: the cheaper way wins.

- `ip route`
- Look at the line with 10.20.4.9.

**Answer:** `50`

### 3. Change that: the way over `10.20.4.1` has to win, and the mobile router stays as a reserve with metric `700`

Somebody has given the mobile router the best place. It should be the last resort. An entry with another metric is another entry, so remove the old one and add a new one.

```
sudo ip route del default via 10.20.4.9
sudo ip route add default via 10.20.4.9 metric 700
```

### 4. The harbour office `198.51.100.77` must be reached over the mobile router. Write a route for exactly this one address

The harbour office accepts only the address of the mobile line. All other traffic should stay on the fast way. The most exact route wins, so write one that fits exactly one address.

```
sudo ip route add 198.51.100.77/32 via 10.20.4.9
ip route get 198.51.100.77
```

## The way to the yard

### 5. Now to `r1`. Two lines in its table fit for `yard2` (10.20.7.200). To which address does it send the packets?

Now to the router. Some computers in the yard are fast, others slow. yard1 is 10.20.7.30, yard2 is 10.20.7.200. Look for the lines that fit yard2, or ask the router directly.

- On r1: `enable`, then `show ip route 10.20.7.200`
- A /25 beginning with 10.20.7.128 covers 128 to 255. It is more exact than the /24.

**Answer:** `10.20.0.6`

### 6. This line belongs to the old radio link. Remove it from `r1`, so that everything in the yard is reached over the fibre

Somebody once sent half of the yard over the radio link, to share the load. Now this line does harm. It must go. The /24 over the fibre then counts for everybody.

```
[r1] enable
[r1] configure terminal
[r1] no ip route 10.20.7.128 255.255.255.128
```

### 7. And the way back? On `yard1`, follow the way to `10.20.4.21` with `traceroute -n`. Which address is in line 2?

The way there is fine now. But a page consists mostly of answers, and they come from the other side. r2 decides about them, and it does not ask r1. So stand on the other side, and look back.

- On yard1: `traceroute -n 10.20.4.21`
- Line 1 is r2. Which address follows?

**Answer:** `10.20.0.9`

### 8. Repair `r2`: its answers should take the fibre, too

On r2, the default route already leads over the fibre. But a more exact line for the office wins against it. You know this pattern by now.

```
[r2] enable
[r2] show ip route
[r2] configure terminal
[r2] no ip route 10.20.4.0 255.255.255.0
```

## A reserve

### 9. On `r1`, add a second route to the yard over the radio link (`10.20.0.6`), with the distance `200`

The radio link is not useless. If the fibre breaks, it is better than nothing. So write a second route to the same network, and tell r1 that it trusts this one less. r2 has already got its own reserve.

```
[r1] ip route 10.20.7.0 255.255.255.0 10.20.0.6 200
```

### 10. Test the emergency: switch off the fibre at `r1` (Gi0/1). Then ping `yard1` from `pc1`

A reserve that nobody has tested is only a hope. Switch off the fibre yourself, at a quiet hour, with your hand on the switch.

```
[r1] interface Gi0/1
[r1] shutdown
[r1] do show ip route static
ping -c 1 yard1
```

### 11. The excavator has gone home. Switch the fibre on again. Which way does `r1` take now, all by itself?

Switch it on again, and touch nothing else. The better route comes back into the table, and the reserve steps aside.

```
[r1] no shutdown
[r1] do show ip route static
```

## Ping-pong

### 12. Ping `10.20.9.9`, a network that was planned and never built. Which message comes back? (The three or four words at the end)

Somebody planned a network 10.20.9.0/24 behind the yard. r1 already has a route for it, r2 has never heard of it. What happens to a packet for this network?

- `ping -c 1 10.20.9.9`
- Then `traceroute -n -m 6 10.20.9.9`. Two routers appear in turn.

**Answer:** `time to live exceeded`

### 13. r1 and r2 throw this packet at each other. End it: on `r2`, send `10.20.9.0/24` to `Null0`

r2 sends the packet back, because its default route leads to r1. The network belongs to the yard, so r2 should end it. An exit into nothing is better than a loop.

```
[r2] ip route 10.20.9.0 255.255.255.0 Null0
ping -c 1 10.20.9.9
```
