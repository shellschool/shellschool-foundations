# NAT in depth

A whole company behind one address. Set up the translation, read its table, open one door from outside, and see why none of this is a firewall.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/11-nat) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two sides of a router

### 1. Both recordings show the same connection. In `inside.pcap`, pc1 is 10.20.4.21. Which address does it have in `outside.pcap`?

The old router did its job, and somebody recorded both sides at the same moment. Look at the first packet of each file. The destination is the same, the port is the same, and one thing is different.

- `tcpdump -n -r /srv/captures/inside.pcap | head -2`, then the same with `outside.pcap`
- The sender stands before the `>`. The last number is the port.

**Answer:** `203.0.113.2`

### 2. The new router does not translate yet. Tell `r1` which side is which: Gi0/0 is `inside`, Gi0/1 is `outside`

The new router passes packets on, but it does not translate. First it must know which side is which. The plan is in `~/nat.txt`.

```
[r1] enable
[r1] configure terminal
[r1] interface Gi0/0
[r1] ip nat inside
[r1] interface Gi0/1
[r1] ip nat outside
[r1] exit
```

### 3. Access list 1 already names the office. Translate everything that it permits to the address of Gi0/1, and ping `198.51.100.10` from `pc1`

Now the rule itself. Read it from left to right: take the inside source, if list 1 permits it, and give it the address of Gi0/1. `overload` means that many may share it.

```
[r1] ip nat inside source list 1 interface Gi0/1 overload
ping -c 1 198.51.100.10
```

### 4. The page `http://www.example/` tells you from where you come. Which address does it see?

Ask the other side whom it sees. Many pages do that, and it is the quickest way to find out your public address.

- `curl http://www.example/`
- The page prints the sender of your packets.

**Answer:** `203.0.113.2`

## The table

### 5. How does r1 know whom the answers belong to? Look at `show ip nat translations`. What is the title of the column with 10.20.4.21?

The answer goes to 203.0.113.2, and there are three hundred computers behind it. r1 has a list. Look at the line that you have just made with curl. The names of the columns are strange at first: local means as it is called inside, global as the world sees it.

- On r1: `end`, then `show ip nat translations`. From the configuration, `do show ip nat translations` works, too.
- In which column stands 10.20.4.21?

**Answer:** `inside local`

### 6. Two computers use the same port: `nc -p 5000 -zv 198.51.100.10 80`, first on `pc1`, then on `pc2`. Which outside port does r1 give to pc2?

A computer chooses its source port itself. Normally it is random. Now force two of them to take the same: port 5000. To the server, both look like 203.0.113.2, port 5000. That cannot work, so the router must do something.

- On pc1: `nc -p 5000 -zv 198.51.100.10 80`. On pc2 the same.
- On r1: `show ip nat translations`. Compare the first two columns in the line with 10.20.4.22.

**Answer:** `1024`

### 7. The guests (10.20.30.0/24) still cannot get out. Add them: `Gi0/2` is inside, and list 1 permits their network

The guests have the same problem as you had before. Two things are missing: their side is not marked, and they are not on the list. The wildcard 0.0.0.255 means: the last part of the address does not matter.

```
[r1] interface Gi0/2
[r1] ip nat inside
[r1] exit
[r1] access-list 1 permit 10.20.30.0 0.0.0.255
[guest1] ping -c 1 198.51.100.10
```

## From outside

### 8. Now a door from outside: port 8080 of r1 leads to port 80 of `web01`. Test it on `out1` with `curl http://203.0.113.2:8080/`

Paige wants to show her page to a customer. The server has a private address, so nobody finds it. You write a fixed line into the table: port 8080 outside leads to port 80 of web01.

```
[r1] ip nat inside source static tcp 10.20.4.20 80 interface Gi0/1 8080
[out1] curl http://203.0.113.2:8080/
```

### 9. Nobody has opened a door to the camera. On `out1`, try its IPv6 address: `curl http://[2001:db8:4::60]/`. Which word stands before `CAMERA`?

You have opened exactly one door. So the camera at the crane is safe, isn't it? It also has an IPv6 address. IPv6 has enough addresses for everybody, and nobody translates anything.

- On out1, the address stands in square brackets.
- `curl http://[2001:db8:4::60]/`

**Answer:** `crane`

### 10. Lines that nobody uses disappear. Ping `198.51.100.10` once, let two minutes pass, and look at the table. How many `icmp` lines are left?

The table does not grow for ever. A ping has no end that the router could notice, so it waits a minute after the last packet, and then deletes the line.

- On pc1: `ping -c 1 198.51.100.10`, then `sleep 120`
- On r1: `show ip nat translations`. The lines for tcp stay longer.

**Answer:** `0`

### 11. The depot has a forwarded port as well, but nobody reaches it. Look at the outside address of `r9` (Gi0/1). Which one is it?

The people in the north have done everything right, and still nobody gets in. Do not look at the forwarding. Look at the address on which the router waits. Is it one that the world can find?

- On r9: `show ip interface brief`
- Gi0/1 is the side of the provider.

**Answer:** `100.64.7.2`

### 12. Save the configuration of `r1`

All of this is only in the memory of the router. Save it, or the next power cut takes the whole company off the internet.

```
[r1] end
[r1] write memory
```
