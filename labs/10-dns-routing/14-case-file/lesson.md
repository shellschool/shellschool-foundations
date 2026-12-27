# Case file: the silent harbour

## What you'll learn
- How to search when everything is broken at the same time
- How to tell apart faults of DHCP, DNS, NAT and routing
- How to use a backup and a plan as witnesses
- How to find out who was there

This lab puts the whole module together. There is one new idea in it: when many things break in one night, look for the reason behind the reasons.

## When everything is broken
"Nothing works" is never one fault. Do not try to understand all of it at once. Take **one** question, from **one** place, and go through it in a fixed order. Only when it is answered, take the next one.

| Step | Question | Test |
|---|---|---|
| 1 | Do I have an address, a gateway, a DNS server? | `ip a`, `ip r`, `resolvectl status` |
| 2 | Do I reach my gateway? | `ping 10.20.4.1` |
| 3 | Do I get out? | `ping 198.51.100.10`, an address and not a name |
| 4 | Do I get names? | `dig NAME`, and `dig @SERVER NAME` |
| 5 | Does the service answer? | `curl`, `nc -zv HOST PORT` |
| 6 | Does it work from **outside**, too? | The same from another place |

Between step 3 and 4 lies the most useful line of all. If an address answers and a name does not, then cable, address, gateway, routes and NAT are fine, and you only have to look at names.

### Which service is to blame?
| You see | Think of |
|---|---|
| Address begins with 169.254 | DHCP does not answer |
| Good address, wrong gateway or DNS server | DHCP answers, with wrong settings. Or a stranger answers |
| `connection refused` from the DNS server | The computer is on, the service is not |
| `timed out` from the DNS server | The computer is off, or the way is blocked |
| `SERVFAIL` | The server works, but cannot find out |
| Wrong answer | A forged record, an old cache, the hosts file |
| Inside it works, outside it does not | NAT, port forwarding, public DNS |
| `Destination Net Unreachable`, or the traceroute goes to the internet | A missing route |
| The ping arrives, no answer comes back | The way back |

## Compare with a witness
You do not have to know by heart how it should be. Look for something that remembers:

- **The plan.** Go through it line by line, next to `show running-config`.
- **The backup.** `diff OLD NEW` shows only the lines that are different. `<` stands for the first file, `>` for the second.
- **The check program.** `named-checkconf`, `named-checkzone`: they find in a second what you would search for an hour.

```
$ diff /var/backups/db.harbourline.lab.2026-11-17 /etc/bind/db.harbourline.lab
6a7
> @       IN MX   5  mx1.some-host.example.
```

## Mail that nobody misses
A forged MX record is a quiet attack. The lowest number wins, so a new line with 5 beats the old one with 10. All mail to the company goes to the stranger first. His server says OK, reads everything, and often passes it on. Nobody gets an error message.

Often the name of such a server looks familiar: `harbour1ine` with a 1, `rn` in place of `m`. Read names letter by letter, or copy them into a program that compares them.

After the repair, the old record lives on in the caches, for as long as its TTL allows. So also tell your partners.

When you restore a zone, take the old contents, but **never the old serial number**. It has to be higher than the forged one. Otherwise secondary servers keep the forged version.

## Who was here?
Now to the reason behind the reasons. Devices write down who signs in and who changes something:

```
r1: %SEC_LOGIN-5-LOGIN_SUCCESS: Login Success [user: admin] [Source: 10.20.30.15] [localport: 22]
r1: %SYS-5-CONFIG_I: Configured from console by admin on vty0 (10.20.30.15)
```

An address is not yet a device, because DHCP changes them. So take address **and** time, and look into the DHCP log. There you find the MAC address and often a name.

If you suspect an intrusion, save logs and settings **before** you repair. Best on another computer, because an intruder deletes traces where he can. Write down what you do, and when.

## Close the door
Two weaknesses came together here. A guest network that reaches the administration of the router, and a password that could be guessed.

- **Separate.** Guests may go to the internet, and nowhere else. On r1 with an access list at the interface of the guests:

```
r1(config)# ip access-list extended GUESTS
r1(config-ext-nacl)# deny ip any 10.20.0.0 0.0.255.255
r1(config-ext-nacl)# permit ip any any
r1(config-ext-nacl)# exit
r1(config)# interface Gi0/2
r1(config-if)# ip access-group GUESTS in
```

- **Administration only from inside**, from a few addresses, and with keys or strong passwords.
- **Logs to another computer**, and a message when somebody changes the configuration at night.
- **Televisions, cameras and printers** are computers, too. They need updates, and a network of their own.

## The report
Whoever was not there must understand it. Five points are enough: what was noticed and when, what was the cause, what have you changed, what remains open, what should be done so that it does not happen again. Facts and assumptions stand apart from each other.

## Walkthrough
1. `resolvectl status`: 10.20.4.3
2. On r1: `ip dhcp pool OFFICE`, `dns-server 10.20.4.2`. On pc1: `sudo dhclient -v eth0`
3. On dns1: `sudo named-checkconf`: line 5
4. `sudo nano /etc/bind/named.conf.options`, a semicolon after the second address, `sudo systemctl start named`. On pc1: `resolvectl flush-caches`, `dig www.ferryline.example`
5. `dig @203.0.113.18 harbourline.lab mx`: mx1.harbour1ine.example
6. On ns1: delete the line, serial 2026111705, `sudo rndc reload`
7. The TTL is 3600 seconds
8. On r1: `no ip nat inside source static tcp 10.20.4.25 80 interface Gi0/1 80`, then the same without `no` and with 10.20.4.20
9. `no ip route 10.20.70.0 255.255.255.0`, `ip route 10.20.7.0 255.255.255.0 10.20.0.2`
10. On r2: `no ip route 0.0.0.0 0.0.0.0 10.20.7.254`, `ip route 0.0.0.0 0.0.0.0 10.20.0.1`. On pc1: `ping -c 1 10.20.7.30`
11. `grep CONFIG_I ~/evidence/r1-syslog.txt`: 10.20.30.15
12. `grep 10.20.30.15 ~/evidence/dhcp.txt`: meeting-tv
13. On r1: the access list GUESTS
14. `nano ~/report.txt`

## Further reading
- [NIST SP 800-61, Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [MITRE ATT&CK T1584.002, compromise infrastructure: DNS server](https://attack.mitre.org/techniques/T1584/002/)
- [CISA, securing network infrastructure devices](https://www.cisa.gov/news-events/news/securing-network-infrastructure-devices)
