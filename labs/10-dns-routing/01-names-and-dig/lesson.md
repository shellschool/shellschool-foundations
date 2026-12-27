# Names, the tree, and dig

## What you'll learn
- Why computers need names at all
- How a name is built, and who is responsible for each part
- How to read every line that `dig` prints
- What NOERROR, NXDOMAIN, SERVFAIL and REFUSED mean

## Why names?
Packets need an address, such as 198.51.100.61. People do not want to remember that. And the address may change tomorrow, when the server moves to another provider. So people use a **name**, and a service translates it at the moment when it is needed. This service is the **Domain Name System**, in short **DNS**.

Until the 1980s, there was a single file with all names of the network, HOSTS.TXT. Everybody copied it from one computer in California. With some hundred computers that was fine. With some thousand it was not, so DNS was invented in 1983. Its idea: nobody has the whole list. Each part of the list is kept by the people who own it.

| Word | Meaning |
|---|---|
| **Name server** | A program that answers questions about names. It waits on port 53 |
| **Record** | One line of data that belongs to a name, for example its address |
| **Lookup**, to **resolve** a name | To find the record for a name |
| **Resolver** | A name server that does the whole search for you. In an office, usually your DNS server |

Almost everything begins with a lookup: each web page, each mail, each update. So if DNS does not work, "the internet is down", although every cable is fine. And whoever controls the answers controls where you end up.

## The tree
A name is read **from right to left**. Each dot is a step down.

```
                    .                     the root
          __________|__________
         |                     |
      example                 lab         top-level domains (TLD)
      ___|_____                |
     |         |          harbourline     domains
 ferryline  northpier       ___|___
  ___|___                  |       |
 |       |               www     mail     names inside the domain
www   timetable
```

| Part of `www.ferryline.example.` | Name | Who decides |
|---|---|---|
| the last `.` | **Root** | A few organisations run the root servers |
| `example` | **Top-level domain** | A **registry**. Real ones are `com`, `org`, `uk`, `de` |
| `ferryline` | **Domain** | The company that has registered it, through a **registrar** |
| `www` | A name inside | The same company. It can invent as many as it likes |

A part between two dots is a **label**: at most 63 characters, letters, digits and hyphens. A whole name has at most 253 characters. Capital letters make no difference.

A name that goes all the way up to the root is a **fully qualified domain name**, in short **FQDN**. Written exactly, it ends with a dot: `www.ferryline.example.` Most programs add the dot for you.

One warning for later: the important part of a name is on the **right**. `ferryline.example.login-help.lab` does not belong to the ferry company, but to the owner of `login-help.lab`. Many false links work like this.

> The internet in these labs is a small one. It has only two top-level domains, `example` and `lab`, and its root servers are called `a.root.lab` and `b.root.lab`. In the real world, there are more than a thousand top-level domains, and 13 root server names, `a.root-servers.net` to `m.root-servers.net`. Everything else works in the same way.

## dig, line by line
`dig` asks a name server and shows you everything that comes back. It is the tool that professionals use.

```
$ dig www.ferryline.example

; <<>> DiG 9.18.28-0ubuntu0.24.04.1-Ubuntu <<>> www.ferryline.example
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 62010
;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;www.ferryline.example.         IN      A

;; ANSWER SECTION:
www.ferryline.example.  300     IN      A       198.51.100.61

;; Query time: 63 msec
;; SERVER: 10.20.4.2#53(10.20.4.2) (UDP)
;; WHEN: Wed Nov 18 09:14:09 UTC 2026
;; MSG SIZE  rcvd: 66
```

| Line | What it says |
|---|---|
| `status` | Did it work? See the next section |
| `id` | A random number. Question and answer have the same one |
| `flags` | Small yes-or-no signs, see below |
| `ANSWER: 1` | How many records are in each section |
| `OPT PSEUDOSECTION` | EDNS: both sides agree on extras, such as answers larger than 512 bytes |
| `; COOKIE: ... (good)` | You will often see this in reality, not in this lab. A random number that both sides remember, against forged senders |
| `QUESTION SECTION` | What you have asked. The type `A` means: the IPv4 address |
| `ANSWER SECTION` | The result. This is the line you want |
| `Query time` | How long it took. Near 0 means that the answer was already in a cache |
| `SERVER` | Who has answered. `#53` is the port |

An answer line has five columns: the name, the **TTL** (for how many seconds you may remember this), the class (always `IN` for internet), the type, and the data.

### The flags
| Flag | Means |
|---|---|
| `qr` | This is an answer (query response) |
| `rd` | You wanted the server to do the whole search (recursion desired) |
| `ra` | The server offers that (recursion available) |
| `aa` | **Authoritative answer**: the server is responsible for this name itself |
| `ad` | The server has checked the signatures (DNSSEC, lab 9) |

### Short forms
| Command | Effect |
|---|---|
| `dig NAME +short` | Only the data |
| `dig NAME +noall +answer` | Only the answer lines |
| `dig NAME mx` | Another type of record. `mx` is the mail server |
| `dig @SERVER NAME` | Ask this server, and not your own |
| `dig -x ADDRESS` | Backwards, from the address to the name |

## The status words
| Status | Means | What to do |
|---|---|---|
| `NOERROR` | The name exists. Is there an answer? `ANSWER: 0` means: not with this type | Ask for another type |
| `NXDOMAIN` | This name does not exist | Look for a typing mistake |
| `SERVFAIL` | The server tried and could not find out | Ask another server. The fault may be on the other side |
| `REFUSED` | The server does not want to answer **you** | Ask your own server |

If there is no answer at all, you see `communications error ... timed out` and `no servers could be reached`. Then the problem is the way to the server, not the name.

The difference between NXDOMAIN and an empty NOERROR is important. The first says "there is no such person", the second says "I know this person, but he has no telephone".

## Other tools
| Tool | Good for |
|---|---|
| `host NAME` | Short sentences instead of tables. `host -t mx NAME` asks for a type |
| `nslookup NAME` | Exists on Windows, too. `nslookup -type=mx NAME` |
| `getent hosts NAME` | Shows what normal programs get. It also reads the file `/etc/hosts` |

`Non-authoritative answer` in nslookup means the same as a missing `aa`: the server has this from somebody else.

## From an address back to a name
Log files are full of addresses. `dig -x 203.0.113.25` asks for the name. Behind this is a second tree with the strange name `in-addr.arpa`, in which addresses stand backwards: `25.113.0.203.in-addr.arpa`. The owner of the **address** writes this name, usually the provider. Nobody checks whether it is true, so do not take it as proof.

## Walkthrough
1. `host www.ferryline.example`: 198.51.100.61
2. `dig www.ferryline.example`: NOERROR
3. The line `SERVER`: 10.20.4.2
4. `dig timetable.ferryline.example`: 2 records, first another name, then its address
5. `dig . ns`: 2 root servers
6. `dig example. ns +short`: a.nic.example and b.nic.example
7. `dig www.ferrylin.example`: NXDOMAIN
8. `dig www.ferryline.example mx`: NOERROR with ANSWER: 0
9. `dig @ns1.ferryline.example www.ferryline.example`: the flag aa
10. `dig @ns1.ferryline.example www.example`: REFUSED
11. `dig -x 203.0.113.25 +short`: mail.harbourline.lab
12. `nslookup -type=mx harbourline.lab` or `host -t mx harbourline.lab`
13. `dig +short www.ferryline.example mail.harbourline.lab www.example > ~/addresses.txt`

## Further reading
- [RFC 1034, Domain names: concepts and facilities](https://www.rfc-editor.org/rfc/rfc1034)
- [dig manual, BIND 9](https://bind9.readthedocs.io/en/latest/manpages.html#dig-dns-lookup-utility)
- [IANA, the root zone database with all top-level domains](https://www.iana.org/domains/root/db)
