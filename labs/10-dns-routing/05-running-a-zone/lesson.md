# Running a zone

## What you'll learn
- How a zone file is built
- Why a missing dot breaks the mail of a whole company
- How a second server gets its copy, and what the serial number does
- Why strangers must not get this copy

## What is a zone?
A **zone** is the part of the tree that one organisation looks after. For Harbourline, that is `harbourline.lab` and everything below it, as long as it is not handed on to somebody else. All its records stand in one text file, the **zone file**. The program that serves it here is **BIND**, the oldest and one of the most common name servers. Its process is called `named`.

| File on `ns1` | Contents |
|---|---|
| `/etc/bind/named.conf.options` | General settings: who may ask what |
| `/etc/bind/named.conf.local` | The list of your zones, with the names of their files |
| `/etc/bind/db.harbourline.lab` | The zone file |

## The zone file
```
; The public zone of Harbourline
$TTL 1h
@       IN SOA  ns1 hostmaster (
                2026111801 ; serial
                2h         ; refresh
                1h         ; retry
                2w         ; expire
                5m )       ; how long "no such name" is kept
@       IN NS   ns1
@       IN NS   ns2
@       IN MX   10 mail
ns1     IN A    203.0.113.18
mail    IN A    203.0.113.25
www     IN CNAME @
```

| Sign | Means |
|---|---|
| `;` | The rest of the line is a comment |
| `$TTL 1h` | The TTL for all records that have none of their own. `s m h d w` stand for seconds to weeks |
| `@` | The zone itself, `harbourline.lab.` |
| `( )` | The record goes on over several lines |
| Name without a dot at the end | The zone is **added**: `mail` becomes `mail.harbourline.lab.` |
| Name **with** a dot at the end | Complete, nothing is added |
| Line that begins with a space | Same name as in the line above |

### The dot
The last two rules are the source of the most common mistake. Look at this line:

```
@   IN MX  10 mail.harbourline.lab
```

There is no dot at the end, so the server adds the zone. The mail now goes to `mail.harbourline.lab.harbourline.lab`, a name that does not exist. The file is correct in the eyes of the server. Write either `mail` or `mail.harbourline.lab.`

## Change, check, load
A zone file is changed in four steps. Always in this order:

1. **Edit** the file: `sudo nano /etc/bind/db.harbourline.lab`
2. **Raise the serial number.** Usual form: year, month, day, and two digits. 2026111801 becomes 2026111802.
3. **Check**: `named-checkzone harbourline.lab /etc/bind/db.harbourline.lab`
4. **Load**: `sudo rndc reload harbourline.lab`

The check costs a second and saves you a failure:

```
$ named-checkzone harbourline.lab /etc/bind/db.harbourline.lab
zone harbourline.lab/IN: loaded serial 2026111802
OK
```

| Message | Cause |
|---|---|
| `near '203.0.113.265': bad dotted quad` | Not a valid IPv4 address. In front stands the line number |
| `unknown RR type 'AA'` | No such type of record |
| `CNAME and other data` | A name with a CNAME has a second record. That is not allowed |
| `has no NS records`, `has no SOA record` | Every zone needs these |
| `has no address records (A or AAAA)` | An MX or NS points to a name without an address. Often a missing dot |

If you load a zone with a mistake, BIND keeps the old version when it still has one. After a restart it has none, and the whole domain is gone. The reasons stand in the journal: `sudo journalctl -u named`. The settings are checked with `sudo named-checkconf -z`.

## Two servers, one zone
Every domain should have at least two name servers. Nobody wants to edit two files. So one server is the **primary** (older books say master), where the file is edited. The others are **secondary** servers (slave), and fetch a copy.

```
primary ns1                                  secondary ns2
    |  1. NOTIFY: harbourline.lab has changed     |
    |-------------------------------------------->|
    |  2. SOA? which serial do you have?          |
    |<--------------------------------------------|
    |  3. AXFR: please send me everything         |
    |<--------------------------------------------|
```

The secondary compares the **serial numbers**. Is the one of the primary higher? Then it fetches the zone. This is called a **zone transfer**, in short **AXFR** (or IXFR, when only the changes are sent). It uses TCP port 53. Without NOTIFY, the secondary looks for a new version by itself, each time the refresh time is over.

If you forget to raise the serial, the secondary believes that nothing has changed. From then on, half of the world gets the old data, and the other half the new. Compare both servers when people see different things:

```
dig @203.0.113.18 harbourline.lab soa +short
dig @203.0.113.19 harbourline.lab soa +short
```

For the outside, both servers are equal. Both have the flag `aa`.

## Close the zone transfer
Everybody can ask for the copy, not only your secondary:

```
$ dig @203.0.113.18 harbourline.lab axfr
```

If the server is not told otherwise, BIND up to version 9.18 sends **everything**: every name, also test systems, old cameras and the server for the payroll. Each name alone can be asked for anyway. But the full list saves an attacker weeks of guessing. For testers with a permission, it is one of the first questions, and for you one of the first things to close.

In `named.conf.options`, for all zones:

```
options {
    directory "/var/cache/bind";
    recursion no;
    allow-transfer { 203.0.113.19; };
};
```

The brackets hold a list, and each entry ends with a semicolon. `none` means nobody. The same line inside a `zone { ... }` block counts only for this zone. Then `sudo rndc reload`.

An address can be forged or taken over. Larger companies therefore also use a shared key for transfers, called **TSIG**.

Refused attempts are written down:

```
named[4103]: client @0x7f1c4c0ab168 10.20.4.21#40112 (harbourline.lab): zone transfer 'harbourline.lab/AXFR/IN' denied
```

### Also part of the job
- `recursion no` on public servers. They answer for their own zones, and do not search for strangers.
- Remove names of machines that no longer exist.
- Keep the zone file in a version control system, so that you see who has changed what.

## Delegate a part
If `quay.harbourline.lab` gets a zone of its own on **other** servers, the zone above has to say so with NS records, and with glue if the servers lie inside:

```
quay        IN NS  ns1.quay
ns1.quay    IN A   198.51.100.200
```

Here both zones are on the same server, so it also finds the smaller one without this.

## Walkthrough
1. mail.harbourline.lab, because the zone is added
2. On ns1: `sudo nano /etc/bind/db.harbourline.lab`: line `shop IN A 203.0.113.22`, serial 2026111802. Then `named-checkzone harbourline.lab /etc/bind/db.harbourline.lab` and `sudo rndc reload harbourline.lab`
3. `dig @203.0.113.19 harbourline.lab soa +short`: 2026111802
4. `named-checkzone quay.harbourline.lab /etc/bind/db.quay.harbourline.lab`: line 7
5. berth1 is 203.0.113.26. Now www.quay.harbourline.lab has a CNAME and other data
6. Delete the TXT line, write `mail.harbourline.lab.` with a dot, then `sudo rndc reload`
7. `dig @203.0.113.18 harbourline.lab axfr`: 8 addresses
8. In `/etc/bind/named.conf.options`: `allow-transfer { 203.0.113.19; };`, then `sudo rndc reload`
9. The same dig: `Transfer failed.`
10. On ns1: `sudo journalctl -u named | grep denied`: 10.20.4.21
11. `pier IN A 203.0.113.27`, serial 2026111803, reload
12. Delete two lines, serial 2026111804, reload

## Further reading
- [BIND 9 Administrator Reference Manual](https://bind9.readthedocs.io/en/latest/)
- [RFC 1996, NOTIFY](https://www.rfc-editor.org/rfc/rfc1996)
- [RFC 5936, the zone transfer protocol AXFR](https://www.rfc-editor.org/rfc/rfc5936)
- [NIST SP 800-81, Secure DNS Deployment Guide](https://csrc.nist.gov/pubs/sp/800/81/r3/final)
