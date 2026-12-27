# OSPF, BGP and hijacks

Routers that tell each other the way. Let three of them find a detour by themselves, then watch how one false message leads a part of the internet to the wrong place, and stop it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/13-ospf-and-bgp) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Inside: OSPF

### 1. Which routers has `r1` already met? Type `show ip ospf neighbor` there. How many neighbours are listed?

Before routers share a map, they have to meet. Every ten seconds they say hello at each interface. Look at whom r1 knows. On the map in the Network Lab, it is connected to two routers.

- On r1: `enable`, then `show ip ospf neighbor`
- Each line is one neighbour. `FULL` means that both have the same map.

**Answer:** `1`

### 2. `r1` has learned the way to the yard. In `show ip route`, which two numbers stand in brackets behind 10.20.7.0/24?

Nobody has written a route to the yard. r1 has calculated it. In front of the line stands an O. The brackets hold two numbers: how much r1 trusts the source, and how expensive the way is.

- On r1: `show ip route`, line 10.20.7.0/24
- `show ip route ospf` shows only what OSPF has learned.

**Answer:** `[110/2]`

### 3. Let `r3` take part: process 1, all networks that begin with 10.20, area 0

Now r3. It already has its addresses. Two lines are enough, and it introduces itself. The second value behind `network` is a wildcard: a zero means that this part must fit.

```
[r3] enable
[r3] configure terminal
[r3] router ospf 1
[r3] network 10.20.0.0 0.0.255.255 area 0
[r3] end
```

### 4. The direct line between `r1` and `r2` is a slow radio link. Give it the cost `50` at `r1` (Gi0/1), so that packets to the yard take the fibre over `r3`

There are two ways to the yard now: directly over the radio link, or over r3 with fibre. OSPF counts only costs, and every line costs 1. So it takes the direct way, although that is slow. Tell it the truth.

```
[r1] enable
[r1] configure terminal
[r1] interface Gi0/1
[r1] ip ospf cost 50
[r1] do show ip route ospf
```

### 5. Now an excavator: switch off Gi0/2 at `r1`, and ping `yard1` from `pc1`. Write no routes

In the last lab you wrote a reserve by hand, on both sides. Here you do nothing. Cut the fibre, and watch the messages in the window of r1.

```
[r1] interface Gi0/2
[r1] shutdown
[r1] do show ip route ospf
ping -c 1 yard1
```

### 6. Switch Gi0/2 on again. Then make sure that `r1` does not look for neighbours in the office network, where anybody could answer

Switch the fibre on again. Then think like an attacker: r1 also says hello in the office network. A laptop with the right program could answer and become a neighbour. So close this ear, but go on announcing the network.

```
[r1] no shutdown
[r1] router ospf 1
[r1] passive-interface Gi0/0
[r1] end
```

## Outside: BGP

### 7. Now outside. Load `http://www.ferryline.example/` on `pc1`, then look at `show ip bgp` on `r1`. Which AS number stands at the end of the path to 198.51.100.0/24?

Beyond r1, other rules count. Each organisation has a number, and each route brings the list of numbers on the way. Read the path like a delivery note: who has passed it on, and who was the first?

- On pc1: `curl http://www.ferryline.example/`. On r1: `show ip bgp`
- The path is in the last column. The i at the end only means that it came from inside of the last AS.

**Answer:** `64510`

### 8. Load the page again. Something has changed! Which new, more exact network does `show ip bgp` on `r1` list now?

A moment later. The address in the browser is the same, the name is the same, and yet another page comes. DNS is innocent this time. Look at the table of r1 again.

- `curl http://www.ferryline.example/`, then on r1 `show ip bgp`
- There is a line more than before. Compare the prefixes.

**Answer:** `198.51.100.0/25`

### 9. Which AS announces it?

The false route has a path, too, and so a sender. In reality you would now look up the number in a public database, and call the provider in front of it.

- The same table, last column of the new line
- The origin stands at the end of the path.

**Answer:** `64505`

### 10. Northcable has given you access to `isp2`. Connect its router to the RPKI server (`192.0.2.250`, port 323, refresh 600), so that it refuses invalid routes

You could refuse the route on r1. That would not help: your packets still go to your provider, and he believes the lie. It must be stopped where it comes in. Northcable lets you onto its router. The ferry company has signed who may announce its addresses, and the router only has to look.

```
[isp2] enable
[isp2] configure terminal
[isp2] router bgp 64502
[isp2] bgp rpki server tcp 192.0.2.250 port 323 refresh 600
[isp2] end
```

### 11. On `isp2`, `show ip bgp` now has a letter in front of each line. Which letter does the false route have?

The router now compares each route with the signed list. Look at the result. In front of each line stands a letter, and the title explains them.

- On isp2: `show ip bgp`
- Look at the line with 198.51.100.0/25.

**Answer:** `i`

### 12. Load `http://www.ferryline.example/` on `pc1` once more. The right page has to come

Without the false route, only the /24 is left, and it leads to the owner. Test it as a visitor.

```
curl http://www.ferryline.example/
```

### 13. Last: tell the world about your own addresses. On `r1`, let BGP announce `203.0.113.0/24`

So far, Harbourline only listens. Tell the world where your own addresses are. r1 already has a route for this network to Null0, because BGP announces only what is in its own table.

```
[r1] configure terminal
[r1] router bgp 64500
[r1] network 203.0.113.0 mask 255.255.255.0
[r1] end
```
