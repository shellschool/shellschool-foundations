# Types of records

## What you'll learn
- What the most important types of records are for
- How to read the numbers inside MX, SOA and SRV
- What you must not do with a CNAME
- What the records of a domain tell a stranger

## One name, many records
A name is like an entry in an address book. There can be an address, a telephone number and a note, all under the same name. In DNS each of these is a **record**, and each record has a **type**. You always ask for one type. If you do not say which, dig asks for `A`.

| Type | Holds | Example |
|---|---|---|
| **A** | An IPv4 address | `203.0.113.20` |
| **AAAA** | An IPv6 address ("quad A", four times as long) | `2001:db8:113::20` |
| **CNAME** | Another name, where everything stands | `harbourline.lab.` |
| **MX** | The mail server, with a preference | `10 mail.harbourline.lab.` |
| **NS** | A name server of this zone | `ns1.northpier.example.` |
| **SOA** | Facts about the zone itself | see below |
| **TXT** | Any text | `"v=spf1 mx -all"` |
| **PTR** | The name that belongs to an address | `mail.ferryline.example.` |
| **SRV** | Host and port of a service | `10 60 5060 pbx.harbourline.lab.` |
| **CAA** | Who may issue certificates | `0 issue "tideca.example"` |

Several records of the same type are fine. A web site with three A records has three addresses, and the clients spread over them.

## Another name: CNAME
A **CNAME** (canonical name) says: this is a nickname, the real name is over there. The resolver then looks up the real name by itself.

```
www.harbourline.lab.      3600  IN  CNAME  harbourline.lab.
harbourline.lab.          3600  IN  A      203.0.113.20
```

Two rules:
- Beside a CNAME there may be **no other record** at the same name. So the domain itself cannot be a CNAME, because it always has NS and SOA records.
- MX and NS must point to a real name, never to a CNAME.

A CNAME may lead into another company. `tickets.harbourline.lab` belongs to Harbourline, but the page behind it is run by a provider for ticket systems. That is practical, and it has a risk: when the contract ends and the record stays, somebody else may be able to take that place. You will see this in the lab about attacks.

## Mail: MX
**MX** (mail exchanger) names the servers that take mail for a domain. The number in front is the **preference**. The sender tries the **lowest** number first, and the others only when it does not answer.

```
harbourline.lab.   3600  IN  MX  10 mail.harbourline.lab.
harbourline.lab.   3600  IN  MX  20 backup-mx.northpier.example.
```

`MX 0 .` with a single dot means: this domain takes no mail at all.

## Who is responsible: NS and SOA
**NS** records name the servers of the zone. They stand in two places: in the zone itself, and one level above, as the delegation.

Every zone has exactly one **SOA** record (start of authority):

```
$ dig harbourline.lab soa +short
ns1.northpier.example. hostmaster.harbourline.lab. 2026111701 7200 3600 1209600 300
```

| Part | Meaning |
|---|---|
| `ns1.northpier.example.` | The primary name server |
| `hostmaster.harbourline.lab.` | The mail address of the person in charge. The first dot stands for the @: hostmaster@harbourline.lab |
| `2026111701` | **Serial**, the version of the zone. Often the date and a counter |
| `7200` | Refresh: the other servers look for a new version every 2 hours |
| `3600` | Retry: if that fails, again after 1 hour |
| `1209600` | Expire: after 14 days without contact, stop answering |
| `300` | How long a "no such name" may be remembered |

With `+multiline`, dig explains the numbers beside them.

## Text for machines: TXT
**TXT** was made for notes. Today it is mostly read by machines:
- **Mail protection**: which servers may send for this domain (SPF, DKIM, DMARC, lab 8)
- **Proof of ownership**: a service gives you a code, you write it into your zone, and the service looks for it. Only the owner can do that.

These codes stay for years. So everybody can read which services a company uses, or once used.

## Services and ports: SRV
An address does not say on which port a service listens. An **SRV** record does. Its name has a fixed form: `_service._protocol.domain`.

```
$ dig _sip._tcp.harbourline.lab srv +short
10 60 5060 pbx.harbourline.lab.
```

The four parts are priority, weight, **port** and host. Again, the lowest priority is used first. Between hosts with the same priority, the weight decides how often each one is taken. Telephones, chat programs and Windows domains find their servers in this way: a computer in an Active Directory asks for `_ldap._tcp.dc._msdcs` and its domain.

## Certificates: CAA
**CAA** (certification authority authorisation) lists the organisations that may issue certificates for the domain. All others must refuse. This is checked when the certificate is made, not by the browser. Without a CAA record, every authority may do it.

## Backwards: PTR
For an address you want the name. The question needs a name, too, so the address is turned round and gets the ending `in-addr.arpa`:

| Address | Name in the question |
|---|---|
| 198.51.100.62 | `62.100.51.198.in-addr.arpa` |
| 2001:db8::1 | `1.0.0.0. ... .8.b.d.0.1.0.0.2.ip6.arpa`, digit by digit |

Why backwards? Names become more exact to the left, addresses to the right. Turned round, both fit together, and a network can be delegated like a domain. Mail servers often refuse mail from an address without a PTR record.

## Everything else: the wildcard
A record with a star, `*.preview.harbourline.lab`, answers for every name that has no record of its own. That is why `banana.preview.harbourline.lab` has an address. Remember this when you count names: an answer does not prove that somebody made this name on purpose.

## What records give away
Records are public. Nobody needs permission to look one up, and it leaves hardly a trace with the owner. A stranger learns who runs the mail, which cloud services are in use, how servers are called, and who looks after the domain. This is the first thing that attackers do, and also the first thing in a permitted security test. You cannot hide what must be public. But you can clean up: remove old names, old codes and links to services that you no longer use.

| Question | Record |
|---|---|
| Who runs their mail? | MX, and SPF in TXT |
| Which services have they registered with? | TXT |
| Where is their DNS? | NS |
| Which tools run on other people's servers? | CNAME |

## Walkthrough
1. `dig harbourline.lab aaaa +short`: 2001:db8:113::20
2. `dig www.harbourline.lab cname +short`: harbourline.lab
3. `dig tickets.harbourline.lab cname +short`: harbourline.deskly.example
4. `dig harbourline.lab mx +short`: the lowest number is 10, mail.harbourline.lab
5. `dig harbourline.lab ns`
6. `dig harbourline.lab soa +short`: 2026111701
7. hostmaster@harbourline.lab
8. `dig harbourline.lab txt +short`: docwriter
9. `dig _sip._tcp.harbourline.lab srv +short`: port 5060
10. `dig harbourline.lab caa +short`: tideca.example
11. `dig -x 198.51.100.62`: 62.100.51.198.in-addr.arpa
12. `dig banana.preview.harbourline.lab +short`: 203.0.113.40
13. `for t in ns mx txt caa; do dig +noall +answer harbourline.lab $t; done > ~/records.txt`

## Further reading
- [RFC 1035, domain names: implementation and specification](https://www.rfc-editor.org/rfc/rfc1035)
- [RFC 2782, SRV records](https://www.rfc-editor.org/rfc/rfc2782)
- [RFC 8659, CAA records](https://www.rfc-editor.org/rfc/rfc8659)
- [IANA, list of all record types](https://www.iana.org/assignments/dns-parameters/dns-parameters.xhtml)
