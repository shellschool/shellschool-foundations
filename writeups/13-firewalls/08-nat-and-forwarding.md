# NAT and port forwarding

The office cannot get out, and customers cannot get in. Translate addresses on a Linux firewall, open one door from outside, reach your own server by its public address, and let a neighbour show you why NAT protects nobody.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/08-nat-and-forwarding) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Out

### 1. On `pc1`, `curl -m 3 http://www.example/` gets no answer. Watch the packets where they leave `fw1`: `sudo timeout 20 tcpdump -n -i eth1 port 80`. Which **source address** do they carry?

The packet does leave the building, but with a source address that nobody outside can answer. The provider throws it away. Always look at the place where a packet leaves the last device that belongs to you.

- Start `tcpdump` in the terminal first. Then `curl` in the window `pc1`.
- In each line stands `IP source > destination`. The last number of each address is the port.

**Answer:** `10.20.4.21`

### 2. Translate everything from the office that leaves through `eth1` to the address of this card, with `MASQUERADE`

The source is changed at the very end of the way, so the chain is POSTROUTING. `-o eth1` limits the rule to what really goes out to the internet.

```
sudo iptables -t nat -A POSTROUTING -s 10.20.4.0/24 -o eth1 -j MASQUERADE
[pc1] curl http://www.example/
```

### 3. Look at the entry in the connection table. To which **address** will `www.example` send its answer?

Read the entry as two sentences. "10.20.4.21 asks 198.51.100.10." And: "198.51.100.10 will answer to ...". The firewall has put its own address into the second one.

- `sudo conntrack -L -p tcp`, soon after the `curl`. If the entry is gone, repeat it.
- The line has two parts with `src=` and `dst=`. Take the second `dst=`.

**Answer:** `203.0.113.2`

### 4. Nobody has opened a door from outside. Now be the neighbour: on `nb1`, tell the computer that `10.20.8.0/24` is behind `203.0.113.2`, and fetch the page of `10.20.8.20`

This is the experiment that ends the fairy tale. The neighbour needs no hacking tool. He tells his own computer where the way to your private network leads, and your firewall passes everything on politely.

```
[nb1] sudo ip route add 10.20.8.0/24 via 203.0.113.2
[nb1] curl http://10.20.8.20/
```

## Closed

### 5. Close this. FORWARD gets the policy `DROP`. Known connections are allowed, new ones only if they come in through `eth0` or `eth2`

The filter decides who may begin. Office and servers may, in all directions. From outside, only answers come in. The nat rules stay as they are.

```
sudo iptables -A FORWARD -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
sudo iptables -A FORWARD -i eth0 -j ACCEPT
sudo iptables -A FORWARD -i eth2 -j ACCEPT
sudo iptables -P FORWARD DROP
```

## In

### 6. Now a door for customers: what arrives on `eth1` for port 8080 goes to `web01`, port 80. Write this rule for the **destination**, and try it on `out1` with `curl -m 3 http://203.0.113.2:8080/`

The destination must be changed before Linux decides where the packet goes, so the chain is PREROUTING. The page will not come yet. Watch the counter of your rule: it has worked.

```
sudo iptables -t nat -A PREROUTING -i eth1 -p tcp --dport 8080 -j DNAT --to-destination 10.20.8.20:80
[out1] curl -m 3 http://203.0.113.2:8080/
```

### 7. The address is translated, but the filter drops the packet. Allow it. Which port must stand in this rule?

When the packet reaches the filter, the translation is already done. The filter sees the inside address and the inside port. This one sentence saves hours.

```
sudo iptables -A FORWARD -i eth1 -d 10.20.8.20 -p tcp --dport 80 -j ACCEPT
[out1] curl http://203.0.113.2:8080/
```

### 8. Fetch the page on `out1` once more. From which **address** does the visitor come, as `web01` sees it?

DNAT changes only the destination. The server sees who is really asking. If all visitors had the same address in the log, nobody could ever block an attacker.

- On `out1`: `curl http://203.0.113.2:8080/`
- The page itself says it: `You come from ...`

**Answer:** `203.0.113.130`

## In by the outside

### 9. `pc1` should see the timetable at the same address, `http://203.0.113.2:8080/`. Change the rule, so that it asks for the destination **address** instead of the card

A link in a mail contains the public address. Then it should work everywhere, also at the desk. The packets of pc1 come in through `eth0`, so your rule with `-i eth1` does not see them.

```
sudo iptables -t nat -D PREROUTING 1
sudo iptables -t nat -A PREROUTING -d 203.0.113.2 -p tcp --dport 8080 -j DNAT --to-destination 10.20.8.20:80
[pc1] curl http://203.0.113.2:8080/
```

### 10. `app01` stands in the same network as `web01`, and gets no page from `http://203.0.113.2:8080/`. Translate the **source**, too, when a server speaks to `web01` in this way

app01 asks the firewall, but the answer comes from its neighbour web01. It does not know that they belong together. If the firewall also puts its own address in as the source, web01 answers to the firewall, and everything fits.

```
sudo iptables -t nat -A POSTROUTING -s 10.20.8.0/24 -d 10.20.8.20 -p tcp --dport 80 -j MASQUERADE
[app01] curl http://203.0.113.2:8080/
```

### 11. Port 2222 leads to SSH on `web01` (port 22), but only for Paige at home, `203.0.113.130`

Two rules again: one translates, one allows. The limit to Paige's address belongs into the filter. It could stand in the nat rule as well, but the filter is where everybody looks.

```
sudo iptables -t nat -A PREROUTING -d 203.0.113.2 -p tcp --dport 2222 -j DNAT --to-destination 10.20.8.20:22
sudo iptables -A FORWARD -i eth1 -s 203.0.113.130 -d 10.20.8.20 -p tcp --dport 22 -j ACCEPT
[out1] nc -zv 203.0.113.2 2222
```

### 12. The servers should go out with their own address, `203.0.113.3`. Use `SNAT`, and fetch `http://www.example/` on `app01`

Some partners allow only certain addresses. If the servers have one of their own, a virus in the office does not spoil its reputation. `MASQUERADE` always takes the first address of the card, so here you name the other one.

```
sudo iptables -t nat -A POSTROUTING -s 10.20.8.0/24 -o eth1 -j SNAT --to-source 203.0.113.3
[app01] curl http://www.example/
```

### 13. Save everything. It must all still work after a restart

Both tables must survive, `filter` and `nat`. If only one of them came back, you would either have no internet, or no protection.

```
sudo netfilter-persistent save
```
