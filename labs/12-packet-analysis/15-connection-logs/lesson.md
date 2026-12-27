# One line per connection: Zeek logs

## What you'll learn
- Why connection logs are the memory of a network
- To make them from a recording, and to read them
- To jump from log to log with the uid
- Which columns show odd things quickly

## Between packets and nothing
Full recordings are exact, but huge: an office with a busy line of 100 Mbit/s produces about a terabyte per day. So they are usually kept for hours or days. Intruders, however, are often found only after weeks. What then?

**Zeek** (formerly called Bro) reads the traffic and writes **what happened** as text: one line for each connection, one for each DNS question, each web request, each file. It is not a scanner and gives no alarm by itself. It takes notes. A year of notes fits where two days of packets were.

| Kind | Size | Answers |
|---|---|---|
| Full packets | Huge | Everything, if you still have them |
| Zeek logs | About one hundredth | Who, when, how long, how much, which name, which file |
| NetFlow, IPFIX from routers | Even smaller | Who, when, how much |

Usually Zeek listens at a mirror port all day. It can also read a file:

```
mkdir logs
cd logs
zeek -C -r /srv/captures/saturday.pcap
```
It writes the logs into the folder in which you stand. `-C` ignores wrong checksums, which are normal in recordings made on the sending computer itself.

## The logs
| File | One line for each |
|---|---|
| `conn.log` | Connection, also UDP and ping |
| `dns.log` | Question, with its answer |
| `http.log`, `ssl.log`, `ssh.log` | Request, TLS handshake, SSH login |
| `files.log` | File that was transferred, with its real type |
| `x509.log`, `smtp.log`, `ftp.log`, `smb_files.log` ... | Certificate, mail and so on, if they occur |

The files begin with some lines with `#`. The line `#fields` names the columns. They are separated by tabs. An empty value is a `-`.

Nobody counts columns. **zeek-cut** takes them by name:
```
zeek-cut id.orig_h id.resp_h service < conn.log | sort | uniq -c | sort -rn
```

## conn.log
| Column | Means |
|---|---|
| `ts` | Beginning, in seconds since 1970. `zeek-cut -u ts` makes it readable, in UTC |
| `uid` | Name of this connection, the same in all logs |
| `id.orig_h`, `id.orig_p` | Originator: who began, and its port |
| `id.resp_h`, `id.resp_p` | Responder: who answered, and its port |
| `service` | The recognised protocol, whatever the port is |
| `duration` | Seconds |
| `orig_bytes`, `resp_bytes` | Content sent by each side |
| `conn_state` | How it ended |
| `local_orig`, `local_resp` | T if Zeek counts the address as your own network. That is a setting |

| `conn_state` | Means |
|---|---|
| `SF` | Normal: begun and ended |
| `S0` | Asked, never answered. Wrong address, firewall or scan |
| `REJ` | Refused |
| `S1` | Still open when the recording ended |
| `RSTO`, `RSTR` | Broken off by the originator or by the responder |
| `OTH` | No beginning seen |

## Jumping with the uid
The strength lies in the connection of the logs. You find something in one log, take the **uid**, and search for it in the others:

```
files.log:  application/zip      CzYN...
http.log:   CzYN...              GET /invoice.pdf from free-forms.example
conn.log:   CzYN...              10:17, 0.2 seconds, 322 bytes
```
`grep CzYN *.log` shows all of them at once.

## Questions for every day
- **The longest connections.** Sort by `duration`. Backups and video calls are known. A quiet connection over hours, with little data, can be a tunnel or remote control
- **Wrong ports.** `service` and `id.resp_p` do not fit together: SSH on 8443, HTTP on 53
- **The most bytes to the outside.** Add up `orig_bytes` for each computer
- **False types.** The name says .pdf, `mime_type` says program or archive
- **Many S0 or REJ** from one address: a scan, or a forgotten setting
- **NXDOMAIN**: many names that do not exist, from one computer

> A line in a log is a reason to look closer, never a verdict. Owen may have good reasons for his long connection. Ask him.

In companies, programs such as a SIEM collect these logs. They often prefer **JSON**, where each value carries its name: `{"ts":1797667230.0,"uid":"CRex...","id.orig_h":"10.20.4.44",...}`.

Logs of connections are personal data, too, because they show who did what. Fix how long you keep them, and who may read them.

## Walkthrough
1. `mkdir ~/logs`, `cd ~/logs`, then the zeek command
2. `zeek-cut uid < conn.log | wc -l`
3. `zeek-cut service < conn.log | sort | uniq -c | sort -rn`
4. `zeek-cut conn_state id.orig_h id.resp_h id.resp_p < conn.log | grep S0 | sort | uniq -c`
5. The same with REJ
6. `zeek-cut duration id.orig_h id.resp_h id.resp_p < conn.log | sort -rn | head`
7. Add `service` to the columns
8. `zeek-cut id.orig_h orig_bytes < conn.log | awk '{s[$1] += $2} END {for (h in s) print s[h], h}' | sort -rn`
9. `zeek-cut uid mime_type < files.log | grep zip`
10. `grep UID http.log`, with the uid that you found. Or `zeek-cut uid host uri < http.log | grep UID`
11. `zeek-cut -u ts uid mime_type < files.log | grep zip`
12. `zeek-cut id.orig_h rcode_name query < dns.log | grep NXDOMAIN`
13. `mkdir ~/json`, `cd ~/json`, then the zeek command with the setting at the end

## Further reading
- [The Zeek documentation: conn.log](https://docs.zeek.org/en/master/logs/conn.html)
- [The Zeek documentation: logs](https://docs.zeek.org/en/master/logs/index.html)
- [NIST SP 800-94: Guide to Intrusion Detection and Prevention Systems](https://csrc.nist.gov/pubs/sp/800/94/final)
