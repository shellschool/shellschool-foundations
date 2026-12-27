# Files: save, cut, split and protect

## What you'll learn
- To write recordings to a file, and to read them again
- To record for days without filling the disk
- `capinfos`, `editcap` and `mergecap`, the scissors and the glue
- What to do with a damaged file
- To keep a recording as evidence, and private

## Writing to a file
```
sudo tcpdump -i eth0 -w /tmp/web.pcap
```

With `-w`, tcpdump writes the packets as they are, and prints nothing. That is faster than text, so fewer packets are lost. **pcap** is the name of the format, short for packet capture. Nearly every program can read it. With `tcpdump -r` you can look at it again and again, with other options and other filters.

On Ubuntu and Debian, the new file belongs to the user `tcpdump`, although you used sudo. The program opens the network card as root, and then gives up its power, so that a mistake in it can do less harm. You may read the file, but to change or delete it you need sudo. `-Z learner` chooses another owner.

### Only the beginning of each packet
`-s 96` keeps the first 96 bytes of each packet (**snapshot length**). Ethernet, IP and TCP headers need 54 to 94 bytes. So you know who talked with whom, when and how much, but not what. The file becomes ten times smaller, and private content is not in it. `length` in the output still shows the original size.

### pcap and pcapng
**pcapng** (next generation) is the newer format. It can hold several interfaces, comments and the names of the programs. The Packet Viewer, `editcap` and `mergecap` write it, unless you say `-F pcap`. Newer versions of tcpdump can read both.

## Recording for a long time
The fault appears only once a week, always at night. You cannot store a week of traffic. The solution is a **ring buffer**: many small files, and the newest replaces the oldest.

| Options | Effect |
|---|---|
| `-C 100` | A new file after 100 million bytes: `x.pcap`, `x.pcap1`, `x.pcap2` ... |
| `-C 100 -W 20` | At most 20 files, then the first one is overwritten. That is the ring |
| `-G 3600` | A new file every hour. The name must contain the time: `-w 'night-%Y%m%d-%H%M.pcap'` |
| `-G 3600 -W 24` | Stop after 24 files. Here `-W` does not make a ring |
| `-z gzip` | Compress each file when it is finished |

`%H%M%S` are the hour, minute and second at the beginning of the file. With `-G` alone, delete old files by a script, or your disk fills up after all.

Calculate before you start: 2 Mbit/s on average are about 900 megabytes per hour.

## Facts about a file
`capinfos` answers the first questions about a file from somebody else: how many packets, from when to when, how much per second.

```
capinfos /srv/captures/office.pcap
capinfos -c -u -T -m *.pcap
```

The second line prints a table with commas for many files: number of packets and duration. If the **Packet size limit** is small, the content was cut off. If **Strict time order** is False, two sources were mixed.

## Cut, split and merge
| Task | Command |
|---|---|
| A span of time | `editcap -A '2026-12-01 09:05:00' -B '2026-12-01 09:10:00' in.pcap out.pcapng` |
| Some packets by number | `editcap -r in.pcap out.pcapng 100-200 350` (`-r` keeps them, without it they are removed) |
| Parts of 500 packets | `editcap -c 500 in.pcap part.pcap` |
| Parts of 60 seconds | `editcap -i 60 in.pcap part.pcap` |
| Remove duplicates | `editcap -d in.pcap out.pcapng` |
| The clock was wrong by an hour | `editcap -t 3600 in.pcap out.pcapng` |
| Two files into one, by time | `mergecap -w all.pcapng a.pcap b.pcap` |
| Only what fits a filter | `tcpdump -r in.pcap -w out.pcap 'host 10.20.4.45'` |

`-A` means from this time on, `-B` before this time. Times are in the time zone of your computer. In this lab that is UTC.

If two sensors have different clocks, the merged file is nonsense: answers come before questions. Compare the clocks first, or shift one file with `-t`.

Splitting is also the solution when a window cannot open a file of ten gigabytes. Filter it on the command line first, and open the small result.

## A damaged file
A recording ends in the middle of a packet when the disk is full, the computer loses power, or a copy is stopped. The programs say so:

```
tcpdump: pcap_loop: truncated dump file; tried to read 60 captured bytes, only got 19
```

Everything before this place is fine. Read it, and write the whole packets to a new file: `editcap broken.pcap repaired.pcapng`. What is missing at the end stays missing. Say so in your report.

## Evidence
If the recording may play a role in a dispute, or in an investigation, these rules apply from the first minute:

1. **Never work on the original.** Make a copy, and set the original to read only.
2. **Hash it at once**: `sha256sum office.pcap > office.sha256`. If one bit changes, the hash is a different one.
3. **Write down** who recorded, where, when, with which command, and who got the file. This is the **chain of custody**.
4. **Check the clock** of the sensor, and note how wrong it was.
5. **Keep it private.** `chmod 600` lets only the owner read it. Send it encrypted. Cut out what the receiver does not need.
6. **Delete it** on the day that the permission names.

`sha256sum -c office.sha256` compares later and says OK, or FAILED.

## Walkthrough
1. `sudo tcpdump -i eth0 -c 20 -w /tmp/web.pcap`
2. `ls -l /tmp/web.pcap`, the third column
3. The same with `-s 96` and `/tmp/heads.pcap`
4. `sudo tcpdump -i eth0 -G 10 -W 3 -w /tmp/ring-%H%M%S.pcap`, and half a minute of patience
5. `capinfos /srv/captures/office.pcap`, the line Average packet size
6. `editcap` with `-A` and `-B`, see the table
7. `tcpdump -r ... -w tyler.pcap 'host 10.20.4.45'`
8. `mkdir parts`, then `editcap -c 500 /srv/captures/office.pcap parts/office.pcap`
9. `mergecap -w yard.pcapng /srv/captures/yard-a.pcap /srv/captures/yard-b.pcap`
10. `tcpdump -r /srv/captures/broken.pcap --count`
11. `editcap /srv/captures/broken.pcap repaired.pcapng`
12. `sha256sum /srv/captures/office.pcap > office.sha256`
13. `chmod 600 tyler.pcap`

## Further reading
- [Manual page of editcap](https://www.wireshark.org/docs/man-pages/editcap.html)
- [Manual page of capinfos](https://www.wireshark.org/docs/man-pages/capinfos.html)
- [NIST SP 800-86, chapter 6: Using data from network traffic](https://csrc.nist.gov/pubs/sp/800/86/final)
- [Draft of the pcapng format](https://datatracker.ietf.org/doc/draft-ietf-opsawg-pcapng/)
