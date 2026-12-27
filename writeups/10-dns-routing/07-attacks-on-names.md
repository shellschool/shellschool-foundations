# Attacks on names

Forged answers, secrets smuggled out in questions, and names that lead into nothing. Find all three in the traces of one night, and close the doors behind them.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/07-attacks-on-names) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The strange ferry page

### 1. Read the DNS packets in `/srv/captures/ferry.pcap`. Lily asked once for `www.ferryline.example`, and two different answers came. Which address did the first one name?

Lily typed the right address, and landed on a page that asked for her password. The switch has recorded the moment. Look only at the DNS packets, and follow the number of the question: an answer always has the same one.

- `tcpdump -n -r /srv/captures/ferry.pcap udp port 53`
- Find `A? www.ferryline.example.` from 10.20.4.23. Below it stand answers with the same number.

**Answer:** `10.20.4.66`

### 2. Both answers claim to come from dns1. Which MAC address has really sent the false one?

As sender, both answers have 10.20.4.2, the address of dns1. Anybody can write that into a packet. One layer below stands the address of the network card that really sent it.

- tcpdump shows MAC addresses with the option `-e`.
- In each line, the first MAC address is the sender. Take the line with `A 10.20.4.66`.

**Answer:** `52:54:00:66:0a:0b`

### 3. Ping `10.20.4.66`, find its MAC address in the table of `sw1`, and switch off the port behind which it sits

Now find the place in the building. A switch knows which MAC address sits behind which port. Ping the device first, so that the switch has seen it recently. Then switch off exactly this port.

```
ping -c 1 10.20.4.66
[sw1] enable
[sw1] show mac address-table
[sw1] configure terminal
[sw1] interface Gi0/6
[sw1] shutdown
```

## The questions of the night

### 4. Now the night. On `dns1`, count the questions in `/var/log/named/query.log` for each client. Which one asks most?

Now the second case. dns1 writes down each question. A few hundred lines, but you do not have to read them. Count how many come from each client. The address is in the fifth field, together with the port.

- `awk '{print $5}'` takes the field, `cut -d'#' -f1` cuts off the port.
- Then `sort | uniq -c | sort -rn` counts.

**Answer:** `10.20.4.33`

### 5. Look at the questions of this client. Under which domain are they all?

The terminal in the crane office asks more than anybody else, and that at midnight. What does it want to know? Look at some of its questions. No human types such names.

- `grep 10.20.4.33 /var/log/named/query.log | head`
- What do all the names have at the end?

**Answer:** `cloud-sync.example`

### 6. The long part in the first question is text, written as hexadecimal digits. Turn it back with `xxd -r -p`. Which file was carried away?

Each question carries a piece of something. The digits 0 to 9 and a to f are text in hexadecimal form. Take the long part of the first question, number 000, and turn it back.

- Copy only the part between the first and the second dot.
- `echo DIGITS | xxd -r -p`

**Answer:** `crane-plan.csv`

## Close the doors

### 7. On `dns1`, make the whole domain `cloud-sync.example` disappear: a zone of your own with the file `/etc/bind/db.blocked`

The kiosk will be examined later. First, stop the flow for everybody. If dns1 believes that this domain is its own, it does not ask anybody else. The empty zone file is already there: `/etc/bind/db.blocked`.

```
[dns1] echo 'zone "cloud-sync.example" { type primary; file "/etc/bind/db.blocked"; };' | sudo tee -a /etc/bind/named.conf.local
[dns1] sudo named-checkconf
[dns1] sudo rndc reload
```

### 8. Test it from `pc1`: ask for `test.t.cloud-sync.example`. Which status do you get now?

Test it as the malicious program would do: a name that has never been asked for, type txt.

- `dig test.t.cloud-sync.example txt`
- Look at the status. The flag `aa` tells you that dns1 now speaks for this domain itself.

**Answer:** `nxdomain`

### 9. But you can go past dns1. Ask `198.51.100.53` for `www.northpier.example` yourself. Which address comes back?

But why should a program ask dns1 at all? Any computer in the office can ask any server in the world. Try it. The block on dns1 does not help then.

- With `@` you choose the server.
- `dig @198.51.100.53 www.northpier.example`

**Answer:** `198.51.100.55`

### 10. On `r1`, allow DNS to the outside only for dns1, and refuse it for all others. Then try the same question again

The border has to help. Three lines on r1: dns1 may ask, all others may not, and everything else stays as it was. The order counts. If you forget the last line, nothing goes out any more.

```
[r1] enable
[r1] configure terminal
[r1] ip access-list extended DNS-ONLY
[r1] permit udp host 10.20.4.2 any eq 53
[r1] deny udp any any eq 53
[r1] permit ip any any
[r1] exit
[r1] interface Gi0/0
[r1] ip access-group DNS-ONLY in
dig @198.51.100.53 www.northpier.example
```

## Names that lead into nothing

### 11. Last point: names that lead to other companies. Check the four in `~/aliases.txt`. Which one leads to a place that no longer exists?

Harbourline has four aliases that lead to other companies. For three, somebody still pays. The fourth was for a party last year. You look for an alias whose target does not exist any more.

- A loop asks for all four: `for n in $(cat ~/aliases.txt); do echo $n; dig $n | grep status; done`
- An alias in the answer, and the status NXDOMAIN

**Answer:** `gala.harbourline.lab`

### 12. Remove this alias from the zone on `ns1`

At eventpier.example, anybody could now order a page with the name harbourline-gala, and it would appear under your name. So the alias has to go, today. You know the four steps: edit, serial, check, load.

```
[ns1] sudo sed -i -e '/^gala/d' -e 's/2026111801/2026111802/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```
