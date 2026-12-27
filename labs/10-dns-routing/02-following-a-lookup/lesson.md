# Following a lookup

## What you'll learn
- The four roles in a lookup
- How a server sends you on to the next one
- How to read `dig +trace`
- What a resolver remembers, and why the internet survives when a server fails

## Four roles
When you type a name, four kinds of programs work together.

| Role | Job | In this lab |
|---|---|---|
| **Client** (stub resolver) | Asks one question, and waits for the final answer | `pc1` |
| **Resolver** (recursive server) | Finds the answer, step by step, and remembers it | `dns1`, 10.20.4.2 |
| **Root and TLD servers** | Know who is responsible for the next step | `root` and `tld` |
| **Authoritative server** | Has the real data of a domain | `ns1` |

The question of the client is **recursive**: please do everything for me. The questions of the resolver are **iterative**: tell me what you know, I will do the rest. You see the difference in the flags. `rd` (recursion desired) is only in the first kind.

## Four steps
1. `pc1` asks `dns1`: address of www.ferryline.example?
2. `dns1` asks a **root server**. It does not know the name, but it knows who is responsible for `example`. This answer is a **referral**.
3. `dns1` asks a server of `example`. Again a referral: ask the servers of `ferryline.example`.
4. `dns1` asks `ns1.ferryline.example`. It is **authoritative**, so it has the answer. `dns1` keeps it, and gives it to `pc1`.

Where does the resolver know the root servers from? Their addresses come with the program, in a small file called **root hints**. It is the only thing that somebody has to know beforehand.

## A referral
```
$ dig @192.0.2.4 www.ferryline.example
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 24101
;; flags: qr rd; QUERY: 1, ANSWER: 0, AUTHORITY: 2, ADDITIONAL: 3
;; WARNING: recursion requested but not available

;; AUTHORITY SECTION:
example.                172800  IN      NS      a.nic.example.
example.                172800  IN      NS      b.nic.example.

;; ADDITIONAL SECTION:
a.nic.example.          172800  IN      A       192.0.2.40
b.nic.example.          172800  IN      A       198.51.100.40
```

| You see | It means |
|---|---|
| `ANSWER: 0` | I do not know it |
| `AUTHORITY SECTION` with `NS` | But these servers are responsible for the part `example` |
| `ADDITIONAL SECTION` | And here are their addresses, so that you can begin at once |
| no `aa`, no `ra` | I am not responsible, and I do not search for others |

The responsibility for a part of the tree is a **zone**. When the owner of `example` hands `ferryline.example` to somebody else, this is a **delegation**. It is made of NS records in the zone above.

### Glue
`ns1.ferryline.example` lies inside of `ferryline.example`. To find its address, you would have to ask... `ns1.ferryline.example`. To break this circle, the level above gives you the address together with the name. These extra records are called **glue**. If they are wrong or missing, a whole domain disappears, although its own servers are fine.

## dig +trace
With `+trace`, dig plays the resolver itself, and shows each step:

```
$ dig +trace www.ferryline.example
.                       518400  IN      NS      a.root.lab.
;; Received 98 bytes from 10.20.4.2#53(10.20.4.2) in 0 ms

example.                172800  IN      NS      a.nic.example.
;; Received 118 bytes from 192.0.2.4#53(a.root.lab) in 0 ms

ferryline.example.      172800  IN      NS      ns1.ferryline.example.
;; Received 118 bytes from 192.0.2.40#53(a.nic.example) in 0 ms

www.ferryline.example.  300     IN      A       198.51.100.61
;; Received 66 bytes from 198.51.100.60#53(ns1.ferryline.example) in 0 ms
```

Read the block, and then the `Received` line below it: that is where the block came from. The first block comes from your own server. dig only asks it for the list of root servers.

`+trace` does not use the cache of your resolver. So it answers the question "what is true out there right now?", and a normal `dig` answers "what does my server believe?". If the two differ, you probably see an old answer in the cache. Do not forget: `+trace` sends packets from **your** computer to many servers. In a company, a firewall may allow only the resolver to do that.

## What the resolver remembers
Each record has a **TTL**, a time to live in seconds. The resolver keeps an answer that long, and answers from its **cache**. It keeps the referrals, too, often for two days (172800 seconds). So for the second name in the same domain, it goes directly to the last server.

This has two effects:
- **Speed.** Three questions the first time, one or none later.
- **Safety.** When a TLD server fails, all domains that the resolver already knows keep working. Only names from domains that it has never seen end with `SERVFAIL`.

And domains have at least two name servers, if possible in different networks. In October 2021, all name servers of a very large social network could not be reached for six hours. The web servers were running, but nobody could find them.

## Recorded packets
In a recording made on the resolver, both sides of its work can be seen. `tcpdump` prints a question like this:

```
22:15:00.000842 IP 10.20.4.2.39122 > 192.0.2.4.53: 30111 [1au] A? www.ferryline.example. (50)
```

`A?` is the type of the question, `30111` its number, and `[1au]` one additional record, the EDNS line that you know from dig. The filter `src host 10.20.4.2` shows only what the server itself has sent. `tcpdump` marks a question that wants recursion with a plus sign behind the number. The questions of a resolver to others have none.

## Look into DNS in the Packet Viewer
Open a `.pcap` file from the Files window with a double click, or in the Packet Viewer. In a DNS packet you find the same parts as in dig: Flags, Queries, Answers, Authoritative nameservers, Additional records. The display filter `dns` hides all others, and `dns.flags.response == 0` shows only questions.

## Walkthrough
1. `dig @192.0.2.4 www.ferryline.example`: the servers of `example`
2. `dig @192.0.2.40 www.ferryline.example`: ns1.ferryline.example
3. The address is in the ADDITIONAL section (glue)
4. `dig @198.51.100.60 www.ferryline.example`
5. `dig +trace www.ferryline.example`
6. 4 times `Received`
7. `tcpdump -n -r /srv/captures/lookup.pcap src host 10.20.4.2`: 3 questions about www
8. Only 1 for mail
9. In the Files window, open `/srv/captures/lookup.pcap`, then click a DNS packet
10. `dig www.ferryline.example` and `dig mail.ferryline.example`
11. `dig timetable.ferryline.example`: NOERROR, although `tld` is off
12. `dig www.northpier.example`: SERVFAIL

## Further reading
- [RFC 1034, section 5: resolvers](https://www.rfc-editor.org/rfc/rfc1034#section-5)
- [RFC 9499, DNS terminology](https://www.rfc-editor.org/rfc/rfc9499)
- [Meta Engineering, more details about the October 4 outage](https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/)
- [Root servers: who runs them and where they are](https://root-servers.org/)
