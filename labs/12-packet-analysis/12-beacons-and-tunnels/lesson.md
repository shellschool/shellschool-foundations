# A heartbeat in the traffic: beacons and DNS tunnels

## What you'll learn
- What a beacon is, and how to see its rhythm
- Which honest programs have a rhythm, too
- How data can leave a network inside of names
- How to build a filter from what you have found

> The traffic in this lab is made up. No malicious program is on your computer, and the list that you decode is invented.

## Command and control
A malicious program inside a network wants orders. The firewall lets nobody in from outside, so the program goes **out**, like a browser, and asks: "Is there something for me?" The server behind it is called **command and control**, short **C2**. The regular question is the **beacon**, named after the light on the coast.

Most of the day the answer is "nothing". So a beacon looks like this:

| Property | Typical |
|---|---|
| Destination | Always the same, and nobody else in the house talks to it |
| Rhythm | Every 60 seconds, 5 minutes or an hour, day and night |
| Size | Nearly the same each time, and small |
| Program | A fingerprint (JA4) that no browser has |
| Name, certificate | New domain, certificate issued by itself or only days old |

A single property proves nothing. Three or four together are a case.

## Making the rhythm visible
Two views help:

**The I/O graph.** Choose an interval that is shorter than the rhythm, and a filter for one destination. People make hills and gaps, programs make a comb.

**The list of pauses.** Filter only the beginnings of the connections, such as `tls.handshake.type == 1 && ip.dst == ...`, and choose View > Time Display Format > **Seconds Since Previous Displayed Packet**. Now the column Time shows the pauses.

Many programs change each pause a little on purpose, for example by ten percent. This is called **jitter**. The single pauses then differ, but the average stays.

Look also for the exception. If one answer is much larger than all others, it probably was an **order**, or a new part of the program. Write down the time: whatever happens on this computer afterwards belongs to it.

## Honest rhythms
| Who | How often |
|---|---|
| Clocks (NTP) | Every 64 to 1024 seconds |
| Cameras, sensors, monitoring | Every 10 to 300 seconds |
| Mail programs, chat, widgets | Every minute to every hour |
| Updates | Every few hours |

So ask: what is the destination, which program is it, and since when does it do that? Write the known ones on a list. What remains is short.

## The fingerprint comes back
A blocked address costs the attacker nothing, he takes the next one. A new domain costs a few pounds. To change the way in which his program speaks TLS, he must change the program. Remember lab 9:

```
t13i130800_f57a46bbacb6_97f8aa674fd9     Friday, without a name
t13d130900_f57a46bbacb6_97f8aa674fd9     today, with a name
```

Only the first part is different: `d` instead of `i`, and one extension more, the SNI. The hashes of the ciphers and of the other extensions are the same. So search for the end, not for the whole value.

## Data inside of names
Many companies let their computers talk only to a few places, but DNS must work everywhere. That is what a **DNS tunnel** uses:

1. The program asks for `<piece of data>.x.bad-domain.example`
2. The own name server does not know this name, and asks the server of bad-domain.example
3. This server belongs to the attacker. He writes the name into a file, piece by piece
4. In the answer, for example of the type **TXT**, he can send something back

A name may have up to 253 characters, and each part between two dots up to 63. The pieces are written as hexadecimal text or Base32, because names know only letters, digits and hyphens.

How to see it:

| Sign | Filter or tool |
|---|---|
| Very long names | `dns.qry.name.len > 60` |
| Rare types | `dns.qry.type == 16` (TXT), 10 (NULL) |
| Hundreds of different names below one domain | Statistics > DNS |
| Much more DNS than usual from one computer | Statistics > Conversations, UDP |

Some honest programs use long names, too, such as virus scanners and mail filters, which ask for hashes. Again, the domain decides.

## Decoding
On the command line, tools fit together like building blocks:
```
tshark -r file.pcap -Y 'dns.qry.name.len > 60 && dns.flags.response == 0' -T fields -e dns.qry.name
        | sed 's/\.x\..*//'      cut off everything from .x. on
        | tr -d '.\n'            remove dots and line ends
        | xxd -r -p              from hexadecimal to text
```
Write it in one line. `dns.flags.response == 0` is important, or you get each piece twice.

## What helps
- Computers may ask only your own DNS server, and it writes a log of all questions
- An alarm for long names and for domains that are only a few days old
- A proxy that lets only known programs out
- When you find a beacon: do not block it at once. Record, look for the **same fingerprint on other computers**, then separate all of them at the same time

## Walkthrough
1. Filter `tls.handshake.ja4 contains "f57a46bbacb6_97f8aa674fd9"`, column Destination
2. In the column Info, behind SNI
3. The status line counts them
4. Statistics > I/O Graphs, interval 1 min, the button with the plus, then the filter
5. Divide the three hours by the number, or count in the graph
6. Filter `tls.handshake.type == 1 && ip.dst == 198.51.100.177`, View > Time Display Format > Seconds Since Previous Displayed Packet, then sort by Time
7. Statistics > Conversations, TCP, sort by bytes. Or filter `ip.src == 198.51.100.177 && frame.len > 1500`, with the time of day
8. Filter `tls.handshake.extensions_server_name == "www.quayweather.example"`
9. Filter `dns.qry.name.len > 60`, look at Info
10. In the details of such a packet: `[Name Length: ...]`
11. The commands from the section Decoding, then `| head`
12. The same with `| tail -n +3 | wc -l`
13. Type the filter, click the plus at the right end of the filter line, give it a name

## Further reading
- [MITRE ATT&CK: Application Layer Protocol, DNS (T1071.004)](https://attack.mitre.org/techniques/T1071/004/)
- [MITRE ATT&CK: Exfiltration Over Alternative Protocol (T1048)](https://attack.mitre.org/techniques/T1048/)
- [RFC 1035: Domain names, size limits in section 2.3.4](https://www.rfc-editor.org/rfc/rfc1035)
