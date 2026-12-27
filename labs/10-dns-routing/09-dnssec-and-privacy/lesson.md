# Signed and private DNS

## What you'll learn
- What DNSSEC proves, and what it does not
- How the chain of trust goes from the root to a domain
- How a resolver checks, and what its errors mean
- What DNS over TLS and DNS over HTTPS hide

## Two different problems
| Question | Technology |
|---|---|
| Is this answer genuine? | **DNSSEC**: signed data |
| Who can read what I ask? | **DNS over TLS** (DoT), **DNS over HTTPS** (DoH): an encrypted way |

They do not replace each other. DNSSEC hides nothing: every name stays readable. DoT and DoH prove nothing about the data: if the resolver has a false answer, it brings it to you safely encrypted.

## DNSSEC: signed records
The owner of a zone has a pair of keys. With the private one, he signs each set of records. The public one stands in the zone. Whoever gets an answer can check it, no matter how many caches it has passed through.

| Record | Holds |
|---|---|
| **RRSIG** | The signature for a set of records |
| **DNSKEY** | The public keys of the zone |
| **DS** (delegation signer) | A fingerprint of the key, one level **above** |
| **NSEC**, **NSEC3** | The signed proof that a name does **not** exist |

```
$ dig +dnssec www.lanternbank.example +noall +answer
www.lanternbank.example. 300  IN  A      198.51.100.80
www.lanternbank.example. 300  IN  RRSIG  A 13 3 300 20261129000000 20261115000000 985 lanternbank.example. Nkrz+...
```

In the RRSIG line: the type that is signed, the method (13 is ECDSA with P-256), the number of labels, the TTL, **valid until**, **valid from**, the number of the key, the zone that has signed, and the signature. A signature has an end date and must be renewed in time. Forgotten renewals are a frequent reason for failures.

### Two keys
Most zones have two. The **ZSK** (zone signing key, number 256) signs the records. The **KSK** (key signing key, number 257) signs only the keys. So the ZSK can be changed often, without asking the zone above.

## The chain of trust
Anybody can make a key. Why should you trust this one? Because the zone above vouches for it, and the zone above that for the next one, up to the root:

```
root key      known to every resolver (trust anchor)
  signs  DS of example
example       its key fits this DS
  signs  DS of lanternbank.example
lanternbank   its key fits this DS
  signs  www.lanternbank.example A 198.51.100.80
```

The **DS** record is the link. It holds the key number, the method, and a fingerprint of the KSK. If the owner changes the key, he has to give the new DS to his registrar. If he forgets it, the chain is broken.

If the zone above has **no** DS record, the domain is not signed. Then there is nothing to check, and the answer counts as **insecure**. That is still normal for most domains.

> In this lab, key numbers, fingerprints and the chain are calculated as in reality. Only the signatures themselves are shortened stand-ins.

## The resolver checks
Normal computers do not check signatures. The resolver does it for them. In BIND, one line in `named.conf.options` is enough:

```
    dnssec-validation auto;
```

`auto` uses the root key that comes with the program. `no` switches the check off.

| Result | What you see |
|---|---|
| **Secure**: signed, everything fits | The flag `ad` (authenticated data) |
| **Insecure**: not signed | A normal answer without `ad` |
| **Bogus**: signed, but something does not fit | `SERVFAIL`, and no address |

The last one is hard, and that is on purpose. A forged answer and a mistake of the owner look the same from outside. No answer is better than a wrong one.

### Is it DNSSEC?
SERVFAIL has many reasons. With two questions you know:

| Question | If it is DNSSEC |
|---|---|
| `dig NAME` | SERVFAIL |
| `dig +cd NAME` (checking disabled) | An address. So the servers work, only the check fails |
| `delv NAME` | Says what is wrong |

```
$ delv www.brokenbuoy.example
;; validating brokenbuoy.example/DNSKEY: no valid signature found (DS)
;; no valid RRSIG resolving 'brokenbuoy.example/DNSKEY/IN': 10.20.4.2#53
;; broken trust chain resolving 'www.brokenbuoy.example/A/IN': 10.20.4.2#53
;; resolution failed: broken trust chain
```

The first line names the place: the keys of brokenbuoy.example do not fit the DS record above. delv does its own check, from the root key down. So it also finds this when your resolver does not check anything.

Then call the owner. Do not switch off the check for everybody. BIND can make an exception for one domain and a limited time: `sudo rndc nta brokenbuoy.example` (negative trust anchor). It ends by itself after an hour, and `-remove` ends it earlier.

## Who is listening?
Plain DNS goes over the line in clear text. Everybody on the way can read it: the owner of the wireless network, the provider, a listener. The page itself is encrypted with HTTPS, but the name of the page has already been told.

| | Port | Looks like |
|---|---|---|
| Plain DNS | 53, UDP and TCP | Readable |
| **DoT**, DNS over TLS | 853, TCP | Encrypted, but everybody sees that it is DNS |
| **DoH**, DNS over HTTPS | 443 | Like visiting a web page |

dig can do both:

```
dig +tls   @203.0.113.130 www.example
dig +https @203.0.113.130 www.example
```

> In this lab, the packets of DoT and DoH have the real outer form of TLS 1.3, and the server name in the first message can be read as in reality. The contents are only scrambled, not encrypted with a real key, and no certificate is checked. Do not take this as a test of real encryption.

### What stays visible
- The address of the resolver, and that you talk to it
- In the first message of TLS, the name of the server that you call (**SNI**). For DoT that is the name of the resolver. For a web page, it is the name of the page, at least as long as Encrypted Client Hello is not in use
- After that, the address of the page that you visit
- Everything, for the **operator of the resolver**. Encryption moves the trust, it does not remove it

## At home and in a company
At home and on the road, encrypted DNS is a gain. In a company, it depends: the company's resolver blocks known bad domains, writes logs, and knows the internal names. A browser that asks somewhere else by DoH goes past all of this. A good compromise is an own resolver that offers DoT inside and speaks encrypted to the outside, and a rule at the border: DNS to the internet only from there.

On Ubuntu, systemd-resolved can use DoT: `DNSOverTLS=yes` in `/etc/systemd/resolved.conf`. In Windows 11, it is in the settings of the network card, "DNS over HTTPS".

## Walkthrough
1. `dig +dnssec www.lanternbank.example`: RRSIG
2. 20261129000000, so 29 November 2026
3. `dig lanternbank.example ds +short`: 47430
4. `dig lanternbank.example dnskey +multiline`: key id 47430 is the KSK
5. `dig ferryline.example ds +short`: nothing, so 0
6. `dig www.brokenbuoy.example`: NOERROR, nobody checks
7. On dns1: `sudo nano /etc/bind/named.conf.options`, `dnssec-validation auto;`, then `sudo rndc reload` and `sudo rndc flush`
8. `dig www.lanternbank.example`: the flag ad
9. `dig www.brokenbuoy.example`: SERVFAIL
10. `dig +cd www.brokenbuoy.example`, `delv www.brokenbuoy.example`
11. `tcpdump -n -r /srv/captures/plain.pcap`: www.lanternbank.example
12. `tcpdump -n -r /srv/captures/private.pcap`: port 853
13. `tcpdump -A -n -r /srv/captures/private.pcap | less`: dns.quietdns.example
14. `dig +tls @203.0.113.130 www.example`

## Further reading
- [RFC 9364, DNS Security Extensions, an overview](https://www.rfc-editor.org/rfc/rfc9364)
- [ICANN, what is DNSSEC and why is it important?](https://www.icann.org/resources/pages/dnssec-what-is-it-why-important-2019-03-05-en)
- [RFC 7858, DNS over TLS](https://www.rfc-editor.org/rfc/rfc7858)
- [RFC 8484, DNS queries over HTTPS](https://www.rfc-editor.org/rfc/rfc8484)
