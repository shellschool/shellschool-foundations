# Many files, one question: tshark in the shell

## What you'll learn
- To print exactly the fields that you need
- To count and sort them with the tools of the shell
- To ask the same question of many files
- To make tables and small recordings for others

## tshark is the Packet Viewer without a window
**tshark** understands the same protocols, the same display filters and the same preferences. It has three advantages: it works on servers without a screen, it can handle many files, and a command can be repeated, saved and explained.

| Option | Does |
|---|---|
| `-r FILE` | Read a recording |
| `-Y 'FILTER'` | Display filter. Always in single quotes |
| `-w FILE` | Write the packets that fit into a new recording |
| `-T fields -e NAME` | Print only this field. `-e` may be repeated |
| `-t ud` | Time with date in UTC |
| `-c 100` | Stop after 100 packets. Good for trying out |
| `-O PROTO` | All details of one protocol |
| `-q -z NAME` | Only a statistic, for example `-z conv,ip` |
| `-n` | No names for addresses |

**capinfos** gives the facts of files. With `-T` you get a table, one line per file: `capinfos -T -c -a -u *.pcapng`.

## From packets to columns
The most useful pattern of this lab has four parts:

```
tshark -r monday.pcapng -Y 'dns.flags.response == 0' -T fields -e dns.qry.name | sort | uniq -c | sort -rn
        which packets                                 which field                 count    largest first
```

`uniq -c` counts equal lines that stand **next to each other**, so `sort` must come first. The last `sort -rn` sorts by number, largest at the top.

Where do you get the name of a field? In the Packet Viewer, click a line in the details, and the name stands at the bottom left. In the shell:
```
tshark -G fields | grep -i 'user-agent'
```
The third column is the name for filters. Several protocols can have a field with this title, so the real program may show more lines. Take the one with `http` in the fifth column.

Three traps:
- If a packet has no such field, tshark prints an **empty line**. A filter with the same field avoids this: `-Y http.user_agent`
- If a field appears several times in a packet, the values are joined with a comma. `-E occurrence=f` takes only the first
- Some fields point forward to a later packet, such as `icmp.resp_in`, "the answer is in packet ...". The real tshark reads a file only once, and fills them only with the option `-2` (two passes)

## One question, many files
tshark reads one file at a time. The shell does the rest:

```
for f in /srv/captures/week/*; do
  tshark -r $f -Y 'dns.flags.rcode == 3' -T fields -e dns.qry.name
done | sort | uniq -c | sort -rn
```

The pipe behind `done` takes the output of **all** rounds. If you want to know which file a line comes from, print its name inside the loop: `echo $f $(tshark -r $f -Y '...' | wc -l)`. The part in `$( )` is run first, and its output takes its place.

Another way is `mergecap -w week.pcapng *.pcapng`. Then you have one file for the viewer. With hundreds of large files, the loop is better.

## Statistics
`-z` has the same tables as the menu Statistics:

| Option | Menu |
|---|---|
| `-z io,phs` | Protocol Hierarchy |
| `-z conv,ip`, `-z conv,tcp` | Conversations |
| `-z endpoints,ip` | Endpoints |
| `-z io,stat,60` | I/O graph as a table, here with steps of 60 seconds |
| `-z http,tree`, `-z dns,tree` | HTTP, DNS |
| `-z expert` | Expert Information |

`tshark -z help` lists them all. Use `-q` with them, or the packets are printed, too.

## Tables for others
Not everybody has tshark, but everybody can open a table. **CSV** is text with one line per row and a comma between the columns:

```
tshark -r monday.pcapng -Y http.request -T fields -E header=y -E separator=, -e ip.src -e http.host > web.csv
```

`-E quote=d` puts values into quotation marks, which is necessary if a value can contain a comma. For programs, `-T json` or `-T ek` is better.

Think about what you hand over. Names of websites show what people do. Give away only the columns that are needed, and only to those who need them.

## Rare is interesting
With a list of counts, look at **both ends**. At the top stand the noisy ones: a device with an old setting that asks for the same dead name every 90 seconds. At the bottom stand things that happened only once in a week: a typing mistake, or somebody who carried something out. `uniq -u` prints only lines that appear exactly once.

## Walkthrough
1. `capinfos -T -c -a -u /srv/captures/week/*`
2. `tshark -G fields | grep -i 'user-agent'`
3. The pattern with four parts, field `dns.qry.name`
4. Add `-e ip.src` before the other field
5. A loop, the filter from the task, and `wc -l` at the end
6. A loop with `-Y http.request -T fields -e http.user_agent`
7. A loop with `-Y 'http.user_agent contains "/9.0"' -T fields -e ip.src`
8. A loop with `-Y http.time -T fields -e http.time`, then `sort -n | tail -1`
9. A loop with `-Y 'tls.handshake.type == 1' -T fields -e tls.handshake.extensions_server_name`, then `sort | uniq -c`
10. `-Y` with the address and `-w ~/paste.pcapng`
11. `tshark -r /srv/captures/week/4-thu.pcapng -q -z io,stat,60`
12. `-E header=y -E separator=,` and `> ~/names.csv`
13. A loop with `echo $(basename $f) $(tshark ... | wc -l)`, and `> ~/week.txt` behind `done`

## Further reading
- [tshark manual page](https://www.wireshark.org/docs/man-pages/tshark.html)
- [Wireshark Display Filter Reference](https://www.wireshark.org/docs/dfref/)
- [RFC 4180: Format of CSV files](https://www.rfc-editor.org/rfc/rfc4180)
