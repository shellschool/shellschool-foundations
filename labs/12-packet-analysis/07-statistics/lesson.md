# Statistics: from thousands of packets to one answer

## What you'll learn
- To get an overview of an unknown recording in one minute
- To find the largest talkers and the direction of the data
- To draw a graph over time, and to compare two lines in it
- What Expert Information tells you, and what it does not
- To go from "it is slow" to a cause that you can prove

## An overview in one minute
A recording of an hour has thousands or millions of packets. Do not start to read. Let the viewer count. The menu **Statistics** has a fixed order that works for most questions:

| Step | Entry | Answers |
|---|---|---|
| 1 | Capture File Properties | How long, how much, from when to when? |
| 2 | Protocol Hierarchy | Which protocols, and what share does each have? |
| 3 | Conversations | Who talks with whom, how much, in which direction? |
| 4 | I/O Graphs | When? |
| 5 | Expert Information (menu Analyze) | Does TCP complain? |
| 6 | A filter | The details, now that you know where to look |

On the command line, `tshark -q -z ...` prints the same tables. Lab 14 is about that.

## Protocol Hierarchy
Every packet is counted on every layer: a web page counts for Ethernet, for IP, for TCP and for HTTP. So the numbers in the column do not add up to 100%.

Look at **Percent Bytes**, not only at Percent Packets. A download produces a small confirmation for every second packet. These are many packets, but no data.

What should make you curious: a protocol that nobody expects here, a large share of `Data` (the viewer does not know the language), or one protocol that takes nearly everything. A right-click turns a line into a filter.

## Conversations and endpoints
**Conversations** lists pairs. Every tab is one layer: Ethernet, IPv4, TCP, UDP. A click on the title **Bytes** brings the largest to the top.

Two pairs of columns show the **direction**: A to B and B to A. Reading a website brings a lot in and little out. A backup, a video conference, or somebody who steals data sends a lot **out**. The same table finds both, the slow line and the thief.

**Duration** and **Bits/s** tell you if somebody took a lot at once, or a little all day.

**Endpoints** lists each address alone, with everything that it sent and received.

**Resolved Addresses** collects the names from the DNS answers in the recording. It asks nobody outside.

## I/O Graphs
A line over time: every point is an interval, for example a minute. Below the picture stands a table of the graphs. Each has a name, a **display filter**, a colour, a style and a unit: packets, bytes or bits.

1. Set the **interval** so that the picture gets a shape. For an hour, 1 min is good, for a minute 100 ms.
2. Take **Bytes** or Bits when it is about a full line.
3. Add a second graph with a filter, for example `ip.addr == 198.51.100.210`. If both lines rise and fall together, you have found who makes the traffic.

A click on the picture goes to the first packet of this interval. A few shapes to recognise: a **plateau** is a line or a program at its limit. Regular **needles** are a program that calls home every few minutes. A **sudden gap** is a failure.

## Expert Information
The viewer checks every connection and collects remarks. The coloured dot at the bottom left shows the worst level.

| Level | Examples |
|---|---|
| **Error** | Damaged packets |
| **Warning** | A connection was cut off (RST), a gap in the numbers, the window is full |
| **Note** | Sent again, the same confirmation twice |
| **Chat** | The normal course: connection opened, page asked for |

These are hints of a program that sees only this recording. Some retransmissions are normal in every network. As a rule of thumb, below 0.1% nobody notices, above 1% it hurts. Divide the number of repetitions by the number of data packets before you worry anybody.

## HTTP and DNS
**Statistics > HTTP > Requests** counts which pages were asked for. **DNS** counts questions, types and results. Many answers with **No such name** can mean a wrong setting, or a program that tries names by chance.

The field `http.time` is the time from the request to the answer. With it, a feeling ("the intranet is slow") becomes a list with numbers.

## From the symptom to the cause
Users describe a symptom. Go in steps, and write each one down with its number:

1. **Is it true?** Answers of the intranet took up to a second instead of 5 milliseconds.
2. **Since when?** The graph shows the minute.
3. **What is different at that time?** One conversation with three quarters of all bytes.
4. **Who and where to?** An address of ours, a name outside, a direction.
5. **Is it allowed?** Ask the owner of the computer. A backup to a known company is something else than the same amount to an unknown address.
6. **What helps?** Often a change of the time, or a limit for the speed.

Do not say "attack" before step 5. And do not say "harmless" either.

## Walkthrough
1. Statistics > Capture File Properties, the line Elapsed
2. Statistics > Protocol Hierarchy, column Percent Bytes
3. Statistics > Conversations, tab IPv4, click the title Bytes
4. The other address in the same line
5. Compare Bytes A → B with Bytes B → A
6. Statistics > Resolved Addresses
7. Statistics > I/O Graphs. Interval 1 min, and Y Axis Bytes in the first line of the table
8. The plus sign below the table, then the filter in the new line
9. Filter `ip.addr == 198.51.100.210 && tcp.flags.syn == 1`, View > Time Display Format > Time of Day
10. Analyze > Expert Information, or the coloured dot
11. Statistics > HTTP > Requests
12. Filter `http.time > 0.3`
13. Think about the name, the server, the time and the direction

## Further reading
- [Wireshark User's Guide, chapter 8: Statistics](https://www.wireshark.org/docs/wsug_html_chunked/ChStatistics.html)
- [Expert Information](https://www.wireshark.org/docs/wsug_html_chunked/ChAdvExpert.html)
- [rsync manual, the option --bwlimit](https://download.samba.org/pub/rsync/rsync.1)
