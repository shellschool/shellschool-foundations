# Statistics: from thousands of packets to one answer

Nobody reads 4700 packets one after the other. Let the viewer count. Who talks most, with which protocol, and when did it begin? In six steps you find out why the office was slow on Wednesday morning.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/07-statistics) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Overview

### 1. Begin with **Statistics > Capture File Properties**. How many full minutes does the recording last?

Somebody gives you a file and says "Wednesday morning". Check it. Is it the right day, is the whole time covered, is the content complete?

- Menu Statistics, Capture File Properties.
- The line **Elapsed** shows hours, minutes and seconds.

**Answer:** `59`

### 2. **Protocol Hierarchy**: which protocol makes up about three quarters of all **bytes**?

The tree shows what the traffic consists of. The outer layers always have large shares, because they carry everything else. Interesting is what is at the end of a branch.

- Statistics > Protocol Hierarchy. Compare the column Percent Bytes.
- Below Transmission Control Protocol, one line has far more than Transport Layer Security.

**Answer:** `ssh`

## Who

### 3. **Conversations**, IPv4: sort by bytes. Which address **outside** takes part in the largest one?

Now you know what. The next question is who. In a list sorted by bytes, the answer stands at the top.

- Statistics > Conversations, the tab IPv4.
- Click the title Bytes, until the largest number is at the top.

**Answer:** `198.51.100.210`

### 4. And which computer of ours is on the other side? Look into the README, or into your head: what is its name?

An address is not yet an answer. Which computer is it, and what is its job? A file server that sends a lot has another meaning than the computer of a trainee.

- The other address in the same line is 10.20.4.30.
- `cat /srv/captures/README.txt` in the terminal says who that is.

**Answer:** `files01`

### 5. In which direction does most of the data flow? Answer `out` (from us to the internet) or `in`

The direction decides about the meaning. A lot of data in: a download. A lot of data out: a backup, a video conference, or a theft.

- Compare the columns Bytes A → B and Bytes B → A. A is the address on the left.
- From 10.20.4.30 to the internet flow 2766 kB, back come 67 kB.

**Answer:** `out`

### 6. **Resolved Addresses** or the DNS packets know the name of the address outside. What is it?

Before a computer talks to a stranger, it usually asks for the address behind a name. This question is in the recording, and it tells you more than the number.

- Statistics > Resolved Addresses lists all names from the DNS answers.
- Or filter `dns.a == 198.51.100.210`.

**Answer:** `vault.ropewalk-backup.example`

## When

### 7. When did it happen? Open the **I/O Graphs**, set the interval to **1 min**, and let the first graph show **Bytes** instead of packets

A table cannot show when something began. A picture can. And you can show it to somebody who has never seen a packet.

- In the table of the graphs, set Y Axis to Bytes in the line All Packets.

### 8. Is this one conversation to blame? Add a second graph that shows only the traffic with `ip.addr == 198.51.100.210`

One line shows that there was a lot. Two lines show whose it was. If the second covers the first, there is nothing left to discuss.

- From minute 31 on, both lines are nearly the same.

### 9. At what time did this connection begin, to the minute?

Mary said "from about 09:20 on". Now you can name the minute. That helps to find the reason, because many things start at a fixed time.

- Filter `ip.addr == 198.51.100.210 && tcp.flags.syn == 1`.
- View > Time Display Format > Time of Day.

**Answer:** `09:21`

## Checks

### 10. **Expert Information**: how many times did TCP have to send a piece again (fast retransmission)?

When a line is full, routers throw packets away, and TCP has to repeat them. Is that the case here, and how bad is it?

- Click the coloured dot at the bottom left, or Analyze > Expert Information.
- Look for the line with **fast retransmission**, and its number on the right.

**Answer:** `17`

### 11. **HTTP > Requests**: which page of the intranet was asked for most often?

What did the people do who complained? The statistics for HTTP list all pages with their number.

- Statistics > HTTP > Requests.

**Answer:** `/tides`

### 12. Did the users imagine it? Filter for answers that took longer than 0.3 seconds (`http.time`). How many are there?

Take the complaints seriously, but measure them. Normally the intranet answers within 10 milliseconds.

- The filter is `http.time > 0.3`. The status line counts.

**Answer:** `8`

### 13. Put it together. What was the reason?

You have all the pieces: the file server, SSH, a lot of data outwards, a name with the word vault, and a start at exactly 21 minutes past nine. Somebody wanted 21:21 and forgot the evening.

- Look at the name of the partner outside.
- A file server that sends everything to a "vault" once a day makes a copy for bad times.

**Answer:** `backup`
