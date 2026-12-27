# A heartbeat in the traffic: beacons and DNS tunnels

The program from Friday was blocked on Monday. On Thursday it is back, with a new address and a harmless name. Find it by its rhythm, tell it from honest rhythms, and read what leaves the house inside of names.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/12-beacons-and-tunnels) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The heartbeat

### 1. The address is blocked, but the program still says hello in the same way. Filter `tls.handshake.ja4 contains "f57a46bbacb6_97f8aa674fd9"`. Which address **outside** does it use now?

Blocking an address is quick, and so is the attacker with a new one. What stays the same is his program. You have written down its fingerprint on Friday, and now this pays off.

- Take only the two hashes at the end, not the first part.
- `tls.handshake.ja4 contains "f57a46bbacb6_97f8aa674fd9"`

**Answer:** `198.51.100.177`

### 2. This time it uses a name, so that it looks harmless. Which one?

A CDN delivers pictures and scripts for websites, and "metrics" sounds like statistics. Such names make people nod and go on. Nobody else in the office talks to this one.

- Look at the column Info of these packets, behind SNI.

**Answer:** `cdn.tidewater-metrics.example`

### 3. How many connections did it open in the three hours?

One visit could be chance. Count them. No person visits the same website so often without looking at a single page.

- The status line shows Displayed. Filter only Client Hellos to this address.

**Answer:** `36`

### 4. Make the rhythm visible: **Statistics > I/O Graphs**, interval **1 min**, and a graph with the filter `ip.addr == 198.51.100.177`

A person makes hills and gaps. A program makes a comb: tooth, gap, tooth, gap, for three hours.

- If the first graph hides the comb, switch it off with the box at the beginning of its line.

### 5. Every how many minutes does the program report, on average?

The number you write into the report is the average. It helps others to look for the same thing in their own network.

- Three hours have 180 minutes.

**Answer:** `5`

### 6. It is not exact, and that is on purpose. How long is the **shortest** pause between two reports, in whole seconds?

A rule like "alarm for connections every 300 seconds" would find nothing here. No pause is exactly as long as the one before.

- Filter `tls.handshake.type == 1 && ip.dst == 198.51.100.177`, then View > Time Display Format > Seconds Since Previous Displayed Packet.
- Click the title Time to sort. The very first one has 0, it has no predecessor.

**Answer:** `273`

### 7. Nearly all connections have the same size. In one of them the server sent much more. At what time (UTC)?

35 times the server said "nothing to do", in the same few bytes. Once it had more to say. You cannot read it, but you can look at what Tyler's computer did afterwards.

- Statistics > Conversations, tab TCP, and sort by Bytes.
- Or filter `ip.src == 198.51.100.177 && frame.len > 1500`, with View > Time Display Format > UTC Time of Day.

**Answer:** `10:41`

## The honest ones

### 8. Rhythm alone is no crime. Which of our computers asks www.quayweather.example **every ten minutes**, because of a weather widget?

If you reported everything with a rhythm, nobody would listen to you after a week. Get to know the honest ones, and put them on a list.

- Filter `tls.handshake.extensions_server_name == "www.quayweather.example"`.
- One address appears again and again, always at the same distance.

**Answer:** `10.20.4.44`

## Inside of names

### 9. Twenty minutes after the order, something odd happens in the DNS. Filter `dns.qry.name.len > 60`. Which **record type** do these questions ask for?

At 10:41 came the order, at 11:02 the answer begins. It does not go to 198.51.100.177 at all. It goes, very innocently, to our own name server.

- Filter `dns.qry.name.len > 60`, and look at the column Info.
- Behind "Standard query" stands a number, and then the type.

**Answer:** `txt`

### 10. How many characters does the longest of these names have (`dns.qry.name.len`)?

Nobody would type such a name. The longest honest name of this morning has 29 characters.

- Open such a packet: Domain Name System, Queries, then the question. There stands `[Name Length: ...]`.

**Answer:** `145`

### 11. The first two parts of each name are hexadecimal text. Put them together in the terminal and decode them with `xxd -r -p`. What is the **name of the file** in the first line?

Hexadecimal text is no encryption, only another way of writing. Whoever has the recording can read it. This is your chance to find out exactly what is lost.

- First only the names: `tshark -r /srv/captures/thursday-morning.pcap -Y 'dns.qry.name.len > 60 && dns.flags.response == 0' -T fields -e dns.qry.name`
- Then add `| sed 's/\.x\..*//' | tr -d '.\n' | xxd -r -p | head`

**Answer:** `customers-2027.csv`

### 12. How many **customers** are in the decoded list? The first two lines are the file name and the titles

Now you know not only that something was stolen, but what. Mary can call these customers, before somebody else does.

- Leave out the first two lines with `tail -n +3`, and count with `wc -l`.

**Answer:** `40`

### 13. Next time you want to see it with one click. Make a **filter button** for the fingerprint (`tls.handshake.ja4 contains ...`), or for long DNS names

A find is worth more if the next person does not have to search for it. A button in the filter line is the smallest form of a detection rule.

- Click the **plus** at the right end of the line, type a name such as Beacon, then OK.
