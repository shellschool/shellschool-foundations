# One line per connection: Zeek logs

Nobody can keep all packets for a year. But one line for each connection fits on every disk, and answers most questions. Turn six hours of a Saturday into logs, and jump from one log to the next.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/15-connection-logs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## From packets to notes

### 1. Zeek writes its logs into the **current folder**. So make the folder `logs` in your home folder, go into it, and run `zeek -C -r /srv/captures/saturday.pcap`

Zeek reads the recording once and writes down what happened. It asks for no file name, so make an empty folder for it first, or your home folder fills with logs.

```
mkdir -p /home/learner/logs; cd /home/learner/logs; zeek -C -r /srv/captures/saturday.pcap
```

### 2. `conn.log` has one line for each connection. Pick one column with `zeek-cut uid < conn.log`, and count. How many connections were there in six hours?

The first lines of the file begin with a hash sign and explain the columns. zeek-cut leaves them out, so what remains can be counted.

- `zeek-cut uid < conn.log | wc -l`

**Answer:** `283`

### 3. The column `service` names the protocol that Zeek has recognised. Count them. Which one is the most frequent (after the lines with `-`, unknown)?

In module 8 you learned that port 80 usually means HTTP. Zeek does not trust ports. It looks at how the conversation begins.

- `zeek-cut service < conn.log | sort | uniq -c | sort -rn`
- 60 connections with TLS. Zeek uses the older name for it.

**Answer:** `ssl`

## How they end

### 4. `conn_state` tells how a connection ended. **S0** means: a SYN and never an answer. Which address do these connections want to reach?

A connection that never gets an answer is a question into the dark. Somewhere stands an old address in a setting.

- `zeek-cut conn_state id.orig_h id.resp_h id.resp_p < conn.log | grep S0 | sort | uniq -c`
- 16 lines, all from your own computer to the same address.

**Answer:** `10.20.4.9`

### 5. **REJ** means: refused. One device tries it on mail01 every half hour. Which one?

Refused is something else than silent: the server is there, but nobody listens on this port. The printer wants to send mail, and mail01 does not accept it from here.

- The same command with REJ.
- The originator stands in `id.orig_h`.

**Answer:** `10.20.4.60`

## The odd ones

### 6. Now `duration`. Which address **outside** belongs to the longest connection of the day? It lasts more than four hours

Most connections last less than a second. Sort by duration, and look at the very top.

- `zeek-cut duration id.orig_h id.resp_h id.resp_p < conn.log | sort -rn | head`
- The first line has more than 14,000 seconds.

**Answer:** `198.51.100.23`

### 7. It goes to port 8443, which looks like a website. What does Zeek say, which service is it really?

Somebody has chosen a port that firewalls like, for a protocol that they do not like. This may be a clever colleague who works from home, or a tunnel. Ask Owen.

- Add the column `service` to the command before.

**Answer:** `ssh`

### 8. Who sent the most bytes (`orig_bytes`) on this day? Add them up for each `id.orig_h`

Adding up is a job for awk: a list with one sum for each computer. You can use this line for years.

- `zeek-cut id.orig_h orig_bytes < conn.log | awk '{s[$1] += $2} END {for (h in s) print s[h], h}' | sort -rn`
- At the top stands files01. Compare with the README: a copy at noon.

**Answer:** `10.20.4.30`

## From log to log

### 9. `files.log` lists every file that Zeek has seen, with its **real** type. One of them is `application/zip`. What is the `uid` of its connection?

A name can lie, the first bytes of a file seldom do. Zeek writes down what it has seen in the content.

- `zeek-cut uid mime_type < files.log | grep zip`

**Answer:** `CzYN1KcMEFac7caDJH`

### 10. With this uid you can jump. Look for it in `http.log`. Under which name was the file fetched (`uri`)?

Now take the uid into the other log. It is the same connection, seen from another side.

- `zeek-cut uid host uri < http.log | grep` and the uid.
- The website is free-forms.example.

**Answer:** `/invoice-1188.pdf`

### 11. At what time (UTC) was it? `zeek-cut -u` turns the seconds of `ts` into a readable time

Seconds since 1970 are good for computers. For your report you want a time that people can read, and that everybody understands in the same way: UTC.

- `zeek-cut -u ts mime_type < files.log | grep zip`

**Answer:** `10:17`

### 12. What did Martin's computer do afterwards? In `dns.log`, look for `NXDOMAIN` from 10.20.4.43. How many names below `free-forms.example` did it ask for in vain?

One minute after the download, the computer begins to ask for names that do not exist, one every ten minutes. Perhaps whatever was in the archive looks for its owner.

- `zeek-cut id.orig_h rcode_name query < dns.log | grep NXDOMAIN`

**Answer:** `3`

### 13. The program that collects logs wants **JSON**. Make the folder `json` in your home folder, and run Zeek there again with `LogAscii::use_json=T` at the end

Now each line explains itself, but needs more space. People prefer the first form, programs the second. zeek-cut understands only the first.

```
mkdir -p /home/learner/json; cd /home/learner/json; zeek -C -r /srv/captures/saturday.pcap LogAscii::use_json=T
```
