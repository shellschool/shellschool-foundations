# The Packet Viewer, a full tour

A recording has thousands of lines, and one of them matters. Set up the window so that it shows you what you need, find a packet, mark it, comment on it, and hand over a clean file.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/05-packet-viewer) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The window

### 1. Open the recording `/srv/captures/office.pcap` with **File > Open**

Every analysis begins with a file. The list fills with lines, one per packet, and the status line at the bottom says how many there are.

- Choose `/srv/captures/office.pcap` from the list.

### 2. Use all three parts of the window: choose a DNS packet in the list, open **Domain Name System** in the details, and click the field with the **name** that was asked for

List, details, bytes: the same packet at three depths. When you click a field, you see where it stands in the packet. This is how people learn protocols, one click after the other.

- Click the line that begins with **Name:**.
- On the right, its bytes light up.

## Time

### 3. Change the time column to **Date and Time of Day**. At what time was packet 100 recorded?

Logs, colleagues and cameras speak of times of the day, not of seconds since the beginning. If you change the format, you can put them side by side.

- View > Time Display Format > Date and Time of Day.
- Ctrl+G, or Go > Go to Packet, takes you to a packet by its number.

**Answer:** `09:01:35`

### 4. Now show the **Seconds Since Previous Captured Packet**, and sort by the time column. How many full seconds did the longest silence last?

In this format, the time column shows how long nothing happened before a packet. Sorted by it, the longest pause stands at the end. In an office at nine in the morning, a pause of half a minute is normal. In the middle of a download it is not.

- View > Time Display Format > Seconds Since Previous Captured Packet.
- Then click the title Time. The arrow shows the direction of the sorting.

**Answer:** `43`

## Columns and colours

### 5. Go back to the order of the packets. Then make a new column: find an HTTP request, open its details, and use **Apply as Column** on **Request URI**

A column shows one field of all packets at once. For a question about web pages, the address of the page is worth more than the length of the packet.

- Right-click Request URI, and choose Apply as Column.

### 6. One page was asked for that does not exist. Sort by your new column or look for the answer 404. Which page was it?

The answer 404 means "not found". Somebody has an old link. Nobody complained about it, but the recording knows.

- Empty the filter line. Which answers do not say 200 OK?
- The filter `http.response.code == 404` finds the answer. The request stands just above it when the filter is empty.

**Answer:** `/berths/12`

### 7. Make failures visible: **View > Coloring Rules**. Add a rule with the filter `dns.flags.rcode == 3`, in a colour that you cannot overlook

rcode is the result in a DNS answer, and 3 means: there is no such name. A colour makes these lines jump out at you, while you still see everything around them.

- Click OK.
- The lines with the answer "No such name" have your colour now.

### 8. Which name does Owen's computer (10.20.4.46) ask for three times in the first 20 seconds, although it does not exist?

A computer asks for a server that was switched off long ago, again and again. That is a leftover in some setting. An attacker who listens would like it, because he could answer in the place of the old server.

- Your coloured lines are among the first 20 packets.
- Read the name in the column Info.

**Answer:** `old-server.harbourline.lab`

## Find and note

### 9. Somebody printed a berth plan. Use **Edit > Find Packet** and look for the text `harbour-master` in the **packet bytes**. Which number has the packet?

A filter shows what fits and hides the rest. A search jumps to the place and leaves everything around it visible. For the question "what happened before this?", the search is better.

- Ctrl+F opens the line for searching.
- Choose Packet bytes on the left and String on the right, type `harbour-master`, and press Find.

**Answer:** `38`

### 10. Mark this packet, and write a comment to it that names the printer

Marks are for you, for today. Comments are for the next person. In a week, you are the next person yourself.

- Write for example: `Berth plan sent to the printer in plain text`, and click OK.

### 11. Save the recording as `/home/learner/office-notes.pcapng`, so that your comment is kept

The file in /srv/captures belongs to somebody else and stays as it is. Never write into the original. Your notes go into a copy, in a format that can store them.

- If your comment does not contain the word printer, change it with Ctrl+Alt+C and save again.

## Your own workshop

### 12. Switch on **Resolve Network Addresses** (View > Name Resolution). Which name belongs to 203.0.113.77?

The recording contains the DNS answers, so the viewer knows which name belongs to which address. It changes only what you see. In a report, write both, because a name can point somewhere else tomorrow.

- View > Name Resolution > Resolve Network Addresses.
- Then look for 203.0.113.77. The filter `ip.addr == 203.0.113.77` shows its lines.

**Answer:** `news.harbourtimes.example`

### 13. Your window is made for web questions now. Keep it: create a **profile** with the name `Web`, and in it a filter button for `http.request`

You have built a window for web questions. In a profile, it is there again with one click, and the profile Default stays as it was.

- The new button stands at the end of the filter line.
- A click on it applies the filter.
