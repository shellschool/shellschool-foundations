# TTL and caches

## What you'll learn
- What the TTL of a record does
- How to see whether an answer is fresh or remembered
- Why a no is remembered, too
- How to change an address without anybody noticing

## An answer with a best-before date
If every computer asked the root for every name, DNS would break down within seconds. So everybody who gets an answer keeps it for a while. This store is a **cache**.

How long? The owner of the name decides. Each record has a **TTL** (time to live) in seconds. After that, the copy must be thrown away, and the next question goes out again.

```
www.ferryline.example.  300     IN      A       198.51.100.61
                        ^^^ keep this for at most 300 seconds
```

| TTL | Is | Typical for |
|---|---|---|
| 60 | 1 minute | Services that must switch quickly |
| 300 | 5 minutes | Web sites behind large providers |
| 3600 | 1 hour | Most records |
| 86400 | 1 day | Things that seldom change, such as MX and NS |
| 172800 | 2 days | Delegations of top-level domains |

The TTL in DNS has nothing to do with the TTL of an IP packet. That one counts routers, this one counts seconds.

## Fresh or remembered?
The responsible server always gives the **full** TTL. A cache counts **down**. So ask twice, with a pause:

```
$ dig www.ferryline.example +noall +answer
www.ferryline.example.  300     IN      A       198.51.100.61
$ sleep 60
$ dig www.ferryline.example +noall +answer
www.ferryline.example.  240     IN      A       198.51.100.61
```

| Sign | Fresh | From the cache |
|---|---|---|
| TTL | Full and round: 300, 3600 | Any number, smaller each time |
| Query time | 10 to 200 msec | 0 or 1 msec |
| Flag `aa` | Yes, if you ask the responsible server itself | No |

> `sleep 60` lets a minute pass. In this lab, that takes only a few seconds, and even a whole day (`sleep 1d`) goes by quickly.

## Many caches in a row
Between you and the responsible server, there may be several caches: the browser, the operating system, the router at home, the resolver of the company or the provider. Each one keeps its own copy. If the resolver has a copy that is 40 seconds old, it passes on a TTL that is already 40 seconds shorter. So all copies run out at the same time.

## Look into the cache
On a server with BIND, the program `rndc` controls the name server.

| Command | Effect |
|---|---|
| `sudo rndc dumpdb -cache` | Writes the cache to `/var/cache/bind/named_dump.db` |
| `sudo rndc flushname NAME` | Forgets one name |
| `sudo rndc flushtree DOMAIN` | Forgets a domain and everything below it |
| `sudo rndc flush` | Forgets everything. For a while, all lookups are slower |

Forget as little as possible. And remember that this works only on **your** server. Nobody can empty the caches of the others.

## A no is remembered, too
If a name does not exist, the server keeps that as well. Otherwise, one wrong name in a program would cause the same useless search a thousand times. This is **negative caching**.

How long? That stands in the SOA record of the zone, which comes with every NXDOMAIN in the AUTHORITY section. It is the **last number** (or the TTL of the SOA record itself, if that is smaller).

```
$ dig pier9.ferryline.example
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN
;; AUTHORITY SECTION:
ferryline.example.  300  IN  SOA  ns1.ferryline.example. hostmaster.ferryline.example. 2026111203 7200 3600 1209600 300
```

This leads to a typical story: you test a new name **before** it has been created. You get a no, and your resolver keeps it. Then the name is created, everybody can use it, and only you cannot. So create first, then test. If it has already happened: `rndc flushname`.

## Whom do you believe?
When two people see different things, ask in this order:

1. `dig @RESPONSIBLE-SERVER NAME`: what is true?
2. `dig NAME`: what does my resolver believe?
3. If they differ, a cache is in between. Wait for the TTL, or flush it.

People often say "DNS needs 48 hours to spread". Nothing spreads. Old copies run out, and how long that takes stood in the TTL.

## A move that nobody notices
An address changes. A visitor who still has the old one lands on the old machine. How long that can last is decided by the TTL **from before the change**. So a good move has five steps:

1. **Look**: which TTL does the record have? For example 86400.
2. **Lower** it, for example to 60. The address stays as it is.
3. **Wait** for one **old** TTL, here a day. Only then has nobody a copy with the long time.
4. **Change** the address. After one minute, everybody sees the new one. Let both machines run for a while.
5. **Raise** the TTL again when everything works.

If something goes wrong in step 4, you are back within a minute, too.

### In the zone file
The zone file is on the primary server. A TTL can stand in the line itself. Without it, the value from `$TTL` at the top counts.

```
$TTL 3600
@       IN SOA  ns1 hostmaster ( 2026111801 7200 3600 1209600 300 )
www     86400 IN A 203.0.113.20
```

With **every** change, raise the serial number, otherwise the copies on other servers do not notice it. Then load the zone:

```
sudo nano /etc/bind/db.harbourline.lab
sudo rndc reload harbourline.lab
```

The next lab is all about zone files.

## Caches and security
A cache is a memory that believes what it is told. If an attacker manages to put a false answer into it, all its users are led astray until the TTL runs out. This is called **cache poisoning**, see lab 7. And the other way round: a cache protects you when a name server fails, for as long as the copies live.

## Walkthrough
1. `dig @ns1.ferryline.example www.ferryline.example`: 300
2. `dig www.ferryline.example`, `sleep 60`, `dig www.ferryline.example`
3. Query time: 0 msec
4. On dns1: `sudo rndc dumpdb -cache`, `sudo cat /var/cache/bind/named_dump.db`
5. `dig pier9.ferryline.example`: the last number of the SOA record is 300
6. `dig @ns1.ferryline.example pier9.ferryline.example +short`: 198.51.100.63
7. On dns1: `sudo rndc flushname pier9.ferryline.example`, then `dig pier9.ferryline.example`
8. `dig www.harbourline.lab`: 86400 seconds are 24 hours
9. On ns1: `sudo nano /etc/bind/db.harbourline.lab`, TTL 60, serial 2026111802, `sudo rndc reload`
10. `sleep 1d`
11. On ns1: address 203.0.113.21, serial 2026111803, `sudo rndc reload`
12. `curl http://www.harbourline.lab/`
13. On ns1: TTL 3600, serial 2026111804, `sudo rndc reload`

## Further reading
- [RFC 2308, negative caching of DNS queries](https://www.rfc-editor.org/rfc/rfc2308)
- [rndc manual, BIND 9](https://bind9.readthedocs.io/en/latest/manpages.html#rndc-name-server-control-utility)
- [RFC 8767, serving stale data to improve DNS resiliency](https://www.rfc-editor.org/rfc/rfc8767)
