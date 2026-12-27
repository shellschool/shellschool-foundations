# Attacks on names

## What you'll learn
- How a forged answer works, and how a recording gives it away
- How data is smuggled out inside of names, and how a log shows it
- What dangling records are, and why they are dangerous
- What helps against each of them

You look at these attacks from the side of the defence: in recordings, in logs, and in your own zone. Try nothing of this in networks that do not belong to you, or without written permission.

## DNS believes easily
DNS was made in 1983, for a small network of people who trusted each other. A question is one packet, an answer is one packet, and neither is signed. A computer accepts an answer if four things fit:

- the address and port it comes from
- the port it goes to
- the 16-bit number (transaction ID)
- the question that is repeated in it

And it takes the **first** answer that fits.

## The forged answer
An attacker in the same network can read the question. So he knows the number and the port, and only has to be **faster** than the real server. To see the question at all, he first puts himself in the middle, for example with false ARP messages (module 8, lab 9). This is called **DNS spoofing**.

In a recording it looks like this:

```
14:02:07.602699 IP 10.20.4.23.44575 > 10.20.4.2.53: 49771+ A? www.ferryline.example. (39)
14:02:07.602827 IP 10.20.4.2.53 > 10.20.4.23.44575: 49771 1/0/0 A 10.20.4.66 (55)
14:02:07.647300 IP 10.20.4.2.53 > 10.20.4.23.44575: 49771 1/0/0 A 198.51.100.61 (55)
```

| Sign | Here |
|---|---|
| Two different answers to one question | The same number 49771, twice |
| The first one is suspiciously fast | 0.1 milliseconds, the real one 45 |
| The address does not fit | A private address for a company on the internet |
| The MAC address is not that of the server | `tcpdump -e` shows it |

The sender address in a packet can be invented. The MAC address in the switch tells you at which **port** the device really sits.

### Poisoned caches
It is worse when the false answer gets into the **cache of a resolver**. Then all its users are led astray, until the TTL is over. This is called **cache poisoning**. From far away, the attacker does not see the question, so he has to guess. With only 65,536 numbers, that was possible within seconds, as Dan Kaminsky showed in 2008. Since then, resolvers also choose a random source port for each question. Now both have to be guessed at the same time.

### What helps
| Measure | Against |
|---|---|
| ARP inspection and port security on the switch | Somebody getting into the middle |
| Random ports, an up-to-date resolver | Guessing from far away |
| **DNSSEC** | Forged data, wherever it comes from |
| **DNS over TLS** or **HTTPS** | Reading and changing on the way to the resolver |
| **HTTPS** with a valid certificate | The false page. The browser warns, because the certificate does not fit |

## Secrets in questions
Many companies let no computer send data to the internet freely. But nearly all of them let it ask for names. This is what a **DNS tunnel** uses. A malicious program cuts a file into pieces, writes them as digits, and asks for names like this:

```
000.46494c45206372616e65.t.cloud-sync.example   TXT
```

The computer asks its own resolver, and the resolver asks the name server of `cloud-sync.example`. That one belongs to the attacker. He only has to read his log. In the other direction, commands come back as TXT records. No packet of the computer itself ever leaves the company.

| Normal | Tunnel |
|---|---|
| Few different names, many repetitions | Each name only once |
| Short, readable labels | Labels up to 63 characters, only digits and letters |
| Many domains | One single domain |
| Mostly A and AAAA | Often TXT, sometimes NULL or CNAME |
| During the working day | Evenly, also at night |

Some useful services look similar, for example virus scanners that ask for a checksum by DNS. So look first, then judge.

### Count in the log
A name server can write down every question (`sudo rndc querylog on`):

```
17-Nov-2026 23:41:00.968 client @0x7f1c4c0ab168 10.20.4.33#57463 (000.4649...): query: 000.4649... IN TXT +E(0)K (10.20.4.2)
```

The fifth field is the address and port of the client. How many questions did each one ask?

```
awk '{print $5}' /var/log/named/query.log | cut -d'#' -f1 | sort | uniq -c | sort -rn
```

### Read the digits
Two hexadecimal digits are one character. `xxd -r -p` turns them back:

```
$ echo 48656c6c6f | xxd -r -p
Hello
```

## Block a domain
Your resolver is a good place to stop such a domain, because everybody has to come past it. The simplest way: you create a zone with this name yourself, and leave it empty. Your server then believes that it is responsible, and answers NXDOMAIN for everything below.

```
zone "cloud-sync.example" {
    type primary;
    file "/etc/bind/db.blocked";
};
```

For thousands of domains there are lists that BIND reads as **response policy zones** (RPZ). Many providers offer such protection as a service.

## Only one way out
All of this is worth nothing if a computer may ask any server in the world. So the border should let DNS through only for the company's resolver, UDP **and** TCP port 53, and also DNS over TLS on port 853. On a router with access lists:

```
r1(config)# ip access-list extended DNS-ONLY
r1(config-ext-nacl)# permit udp host 10.20.4.2 any eq 53
r1(config-ext-nacl)# deny udp any any eq 53
r1(config-ext-nacl)# permit ip any any
r1(config-ext-nacl)# exit
r1(config)# interface Gi0/0
r1(config-if)# ip access-group DNS-ONLY in
```

The list is read from top to bottom, and the first line that fits counts. At the end stands an invisible "deny everything", so the last line is needed. This list closes only UDP. To close the rest, add the same two lines with `tcp` in place of `udp`, and `deny tcp any any eq 853` for DNS over TLS. Firewalls are the subject of module 13.

## Dangling records
An alias (CNAME) leads to a service of another company: a shop, a ticket system, the page for a party. The party is over, the contract is cancelled, and the place at the provider is free again. But the alias in your zone remains. It dangles.

If somebody else now registers exactly this free name at the provider, **his** page appears under **your** name. This is a **subdomain takeover**. Visitors trust the address, cookies may be readable, and he can even get a certificate, because he controls the page.

How you find them:

```
$ dig gala.harbourline.lab
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN
gala.harbourline.lab.   3600  IN  CNAME  harbourline-gala.eventpier.example.
```

An alias in the answer, and NXDOMAIN as status: the name exists, its target does not. Some providers answer with an address for every name, and only their web page says "there is no such site". So also look at the page. A records can dangle, too, when a cloud server has been given back and its address now belongs to somebody else.

**The order matters.** First remove the record, then cancel the service. And go through your zone once a year.

## Walkthrough
1. `tcpdump -n -r /srv/captures/ferry.pcap udp port 53`: 10.20.4.66 came first
2. With `-e`: 52:54:00:66:0a:0b
3. `ping -c 1 10.20.4.66`, on sw1 `show mac address-table`: Gi0/6. Then `interface Gi0/6`, `shutdown`
4. On dns1, count the clients: 10.20.4.33
5. `grep 10.20.4.33 /var/log/named/query.log | head`: cloud-sync.example
6. `echo 46494c45206372616e652d706c616e2e637376 | xxd -r -p`: crane-plan.csv
7. On dns1, add the zone to `/etc/bind/named.conf.local`, then `sudo rndc reload`
8. `dig test.t.cloud-sync.example txt`: NXDOMAIN
9. `dig @198.51.100.53 www.northpier.example +short`: 198.51.100.55
10. On r1: the access list above. Then the same dig fails
11. `for n in $(cat ~/aliases.txt); do echo $n; dig $n | grep status; done`: gala.harbourline.lab
12. On ns1: delete the line `gala`, raise the serial, `sudo rndc reload`

## Further reading
- [RFC 5452, measures for making DNS more resilient against forged answers](https://www.rfc-editor.org/rfc/rfc5452)
- [MITRE ATT&CK T1071.004, application layer protocol: DNS](https://attack.mitre.org/techniques/T1071/004/)
- [OWASP, test for subdomain takeover](https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/10-Test_for_Subdomain_Takeover)
