# Case file: the silent harbour

At seven in the morning nobody can reach Harbourline, and Harbourline can reach nobody. Six faults in different places, and behind them one visitor in the night. Find them all.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/14-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Your own computer first

### 1. Begin at your own computer. `ping 198.51.100.10` works, names do not. Which DNS server did `pc1` get from DHCP?

Four calls, and all of them sound different. Begin where you sit. An address answers, a name does not. So the way out is fine, and only names are missing. Whom does your computer ask?

- `resolvectl status`
- Look at `DNS Servers`, and compare it with `~/plan.txt`.

**Answer:** `10.20.4.3`

### 2. This server was switched off in summer. Correct the pool `OFFICE` on `r1`, and fetch the new settings on `pc1`

Nobody typed this into your computer. It came from DHCP, and so to all the others in the office. Correct it at the source, or everybody will get the wrong value again tomorrow.

```
[r1] enable
[r1] configure terminal
[r1] ip dhcp pool OFFICE
[r1] dns-server 10.20.4.2
[r1] exit
sudo dhclient -v eth0
```

### 3. Still no names. On `dns1`, the service `named` does not start. In which line of `/etc/bind/named.conf.options` is the mistake?

The right server is asked now, and it says `connection refused`. So the computer is on, and the program is not. Try to start it, and ask why it refuses.

- On dns1: `sudo systemctl start named` fails. The journal tells you why.
- `sudo named-checkconf` says it shorter: file, line, reason.

**Answer:** `5`

### 4. Repair the line, start `named`, and look up `www.ferryline.example` on `pc1`

In these files, every address in braces ends with a semicolon, also the last one. One sign, and a whole company has no names.

```
[dns1] sudo sed -i 's|10.20.7.0/24 }|10.20.7.0/24; }|' /etc/bind/named.conf.options
[dns1] sudo named-checkconf
[dns1] sudo systemctl start named
resolvectl flush-caches
dig www.ferryline.example
```

## What the world sees

### 5. Now the lost mail. Ask `ns1` (203.0.113.18) for the `mx` records of `harbourline.lab`. Which server gets our mail first?

Lily's mail did not come back with an error. So somebody has taken it. The world finds our mail server through DNS, in the public zone on ns1. Ask that server directly.

- The type is `mx`, the lowest number wins.
- `dig @203.0.113.18 harbourline.lab mx +short`

**Answer:** `mx1.harbour1ine.example`

### 6. Look at the name twice: a 1 in place of an l. On `ns1`, bring the zone back to the state of the backup, with a serial number that is higher than the forged one

The name is made to be overlooked. On ns1 there is a copy of the zone from yesterday evening. Compare both files, so that you do not miss a second change. Then remove what does not belong there.

```
[ns1] diff /var/backups/db.harbourline.lab.2026-11-17 /etc/bind/db.harbourline.lab
[ns1] sudo sed -i -e '/harbour1ine/d' -e 's/2026111704/2026111705/' /etc/bind/db.harbourline.lab
[ns1] sudo rndc reload harbourline.lab
```

### 7. Other mail servers may still remember the false record. For how many seconds at most?

The zone is clean. But every mail server that has asked during the night still remembers the wrong line. The ferry company should wait that long, or better: call them.

- The TTL stands in the second column of the answer.
- `dig @203.0.113.18 harbourline.lab mx`

**Answer:** `3600`

### 8. The web page. From `out1`, `http://203.0.113.2/` does not answer. Repair the port forwarding on `r1`

Owen cannot open the page. Inside, web01 works. So test from where Owen is: outside. The name leads to 203.0.113.2, and that is r1. It should pass port 80 on to web01.

```
[r1] no ip nat inside source static tcp 10.20.4.25 80 interface Gi0/1 80
[r1] ip nat inside source static tcp 10.20.4.20 80 interface Gi0/1 80
[out1] curl http://203.0.113.2/
```

## The yard

### 9. The yard. Compare the routes of `r1` with the plan, and correct the way to `10.20.7.0/24`

Tyler has no connection. Follow a packet from your side: it goes out to the internet, where it has no business. So r1 does not know the yard. Somebody has only changed one digit.

```
[r1] no ip route 10.20.70.0 255.255.255.0
[r1] ip route 10.20.7.0 255.255.255.0 10.20.0.2
```

### 10. Now the way back on `r2`. At the end, `pc1` has to reach `yard1` (10.20.7.30)

The packet arrives now, and no answer comes. You know this. r2 has to send the answer to r1, and it does something else.

```
[r2] enable
[r2] show ip route
[r2] configure terminal
[r2] no ip route 0.0.0.0 0.0.0.0 10.20.7.254
[r2] ip route 0.0.0.0 0.0.0.0 10.20.0.1
ping -c 1 10.20.7.30
```

## Who was here?

### 11. Six faults in one night are no accident. From which address was `r1` changed after 22:00? Look into `~/evidence`

Everything runs again. Mary asks for the invoice of the electrician. But this was no electrician: a wrong server, a broken file, a forged name, three false addresses. The devices have written a diary.

- `cat ~/evidence/r1-syslog.txt`
- `CONFIG_I` means that somebody has changed the configuration. Look at the time and the address in brackets.

**Answer:** `10.20.30.15`

### 12. Which device had this address in the night? Its name is in the DHCP log

10.20.30.15 is in the guest network. Which device was it on that evening? DHCP knows, because it gave out the address.

- `cat ~/evidence/dhcp.txt`
- The name stands in the last column.

**Answer:** `meeting-tv`

### 13. Guests may only go to the internet. On `r1`, refuse everything from Gi0/2 to `10.20.0.0/16`, and allow the rest

A television has no business on a router. In the plan it says: guests may only go to the internet. Nobody ever set that up. Two lines, and the order counts.

```
[r1] ip access-list extended GUESTS
[r1] deny ip any 10.20.0.0 0.0.255.255
[r1] permit ip any any
[r1] exit
[r1] interface Gi0/2
[r1] ip access-group GUESTS in
[r1] end
[r1] write memory
```

### 14. Write a short report into `~/report.txt`. It must name the address of the intruder, the false mail server, and what you have changed

Mary needs something that she can give to the insurance and to the ferry company. Short sentences, facts, times. What happened, how did it come about, what have you done?

```
echo "On 17 November at 22:42, somebody signed in to r1 from 10.20.30.15 (meeting-tv) with a guessed password. The same address signed in to dns1 and ns1. Changed were the DNS server in DHCP, the settings of dns1, two routes, the port forwarding and the MX record of our zone. Mail went to mx1.harbour1ine.example. All settings are restored, and guests can no longer reach the router. Open: new passwords, examine the television." > ~/report.txt
```
