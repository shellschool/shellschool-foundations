# ICMP, ping and traceroute

The network has its own messenger. Learn what every message of ping and traceroute means, and use them to find out why small packets arrive and large ones do not.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/11-icmp) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## An echo

### 1. Record on `eth0` in the Packet Viewer, ping `www.example` once, and open the request (ICMP)

ping sends a small packet, and the other side sends it back. You have used it often. Now look inside: record one ping, and open the request.

```
ping -c 1 www.example
```

### 2. Open the line Internet Control Message Protocol. Which **Type** has the request?

Every ICMP message begins with a type. It is a number, and all systems in the world use the same ones. A request and its reply have different types.

- Open the line "Internet Control Message Protocol" with the small arrow.
- The first field is called Type.

**Answer:** `8`

### 3. The reply arrives with a certain TTL. It started with 64. How many routers were on the way?

Each router takes away 1 from the TTL. The server started its answer with 64. If you know what is left, you know how many routers were on the way.

- Look for `ttl=` in the output of ping.
- 64 minus the TTL that you see.

**Answer:** `4`

## Follow the way

### 4. Send one ping to `www.example` with a TTL of only 1. Which address answers?

What happens when the TTL is used up? The router throws the packet away, and tells you. So it also tells you its own address. With a TTL of 1, that is the very first router.

- In ping on Linux, the option for the TTL is `-t`.
- `ping -c 1 -t 1 www.example`, and look at the line that begins with From.

**Answer:** `10.20.4.1`

### 5. Let `traceroute` do this for every router. Which address is in line 3?

You could go on with TTL 2, 3 and 4. `traceroute` does it for you, three packets for each step. The option `-n` leaves out the names, and that is faster.

- `traceroute -n www.example`
- The number of the line is the TTL that was used.

**Answer:** `198.51.100.1`

### 6. Do the same on Windows: follow the way to `198.51.100.10` from `pc2`

On Windows the program has a shorter name, from the time when a file name could have only eight letters. It sends echo requests instead of UDP. The result is the same.

```
[pc2] tracert 198.51.100.10
```

## Messages about trouble

### 7. Ticket 2431: `web01` does not answer ping. Prove that it is alive all the same

The monitoring sends a ping, gets no answer, and shouts "down". But silence proves nothing. Many servers ignore pings on purpose. Ask for the service that people need.

```
ping -c 1 web01
curl http://web01/
```

### 8. Ping `10.20.7.99`, an address in the yard that nobody has. Which address reports this?

Here you do get a message. The word **From** is the important part: it tells you which device has given up. Up to there, the way works.

- `ping -c 1 10.20.7.99`. It takes some seconds, because somebody asks with ARP three times.
- Look at the address after From.

**Answer:** `10.20.0.2`

### 9. Knock with UDP at port 9999 of `r2`, where no program waits. The answer has Type 3. Which **Code**?

UDP cannot refuse a connection, because it has none. So the target uses ICMP to say that no program waits there. `nc` prints nothing. The Packet Viewer shows what has come back.

- Send it with `nc -vzu 10.20.7.1 9999`, while the capture is running.
- In the Packet Viewer, look for the line "Destination unreachable (Port unreachable)".

**Answer:** `3`

## The pictures that never arrive

### 10. Ticket 2432: send `scale1` a packet of the full size, 1500 bytes, which nobody may cut

Settings are small, pictures are large. So test with a large packet. Normally routers may cut it into pieces. You forbid that with `-M do`, and then you hear from the router where it does not fit.

```
ping -c 1 -M do -s 1472 scale1
```

### 11. What is the size of the largest packet that gets through to `scale1`?

The router is so kind and tells you the size that would fit. `tracepath` finds it out by itself, and also shows where on the way the narrow place is.

- Read the message of the last ping to the end.
- In brackets it says mtu =

**Answer:** `1400`

### 12. Check it: send `scale1` a ping whose packet has exactly this size

Trust, but check. A packet of exactly 1400 bytes has to arrive. One more byte, and it does not.

```
ping -c 1 -M do -s 1372 scale1
```

### 13. The change of last week was a mistake. Give the interface Gi0/1 of `r2` the normal MTU of 1500

The narrow place is the interface of r2 to the yard. A normal Ethernet cable takes 1500 bytes, so there is no reason for 1400. Set it right where it is wrong.

```
[r2] enable
[r2] configure terminal
[r2] interface Gi0/1
[r2] mtu 1500
```

### 14. Prove it: the packet of 1500 bytes arrives now

A repair is finished when you have seen it work. Send the same packet that failed before. Then you can close both tickets, and suggest that the monitoring checks the web page and not the ping.

```
ping -c 1 -M do -s 1472 scale1
```
