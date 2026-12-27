# Display filters: ask the recording

The recording is there, and now you ask questions. Learn the filter language of the Packet Viewer, from a single address to patterns in names, and see why "is not" is the most dangerous of all filters.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/06-display-filters) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Simple questions

### 1. The recording is open. How many packets has Lily's computer, 10.20.4.44, sent or received?

The filter line sits above the packet list. It hides what does not fit, and the status line counts what is left. Nothing is deleted.

- The field for "address, no matter if sender or receiver" is `ip.addr`.
- `ip.addr == 10.20.4.44`, then Enter.

**Answer:** `269`

### 2. Build a filter with the mouse. Find a TLS packet with **Client Hello (SNI=www.quayweather.example)**, open its details down to **Server Name**, and use **Apply as Filter > Selected**

You do not know the name of the field? No problem. If you see it in the details, the viewer writes the filter for you, with the right name and the right value.

- Right-click this line, Apply as Filter, Selected.

### 3. How many DNS packets belong to Tyler's computer, 10.20.4.45?

Two conditions at the same time make the circle smaller. Protocol names and fields can be mixed freely.

- Combine them with `&&` or `and`.
- `dns && ip.addr == 10.20.4.45`

**Answer:** `10`

### 4. Compare two filters: `ip.addr != 10.20.4.20` and `!(ip.addr == 10.20.4.20)`. The second one shows 30 packets more. Which protocol do these 30 belong to?

This difference has cost many people a lot of time. "The address is not X" and "it is not so that the address is X" sound the same, but a packet without any IP address answers them differently.

- Type both filters, one after the other, and compare the numbers: 1108 and 1138.
- Which packets have no IP header? `!(ip.addr == 10.20.4.20) && !ip` shows them.

**Answer:** `arp`

## Sets and texts

### 5. Most TCP traffic uses port 80 or 443. How many TCP packets use neither? Try it with `in`

Everything outside of the usual ports is worth a look. With `in` you name several values at once, instead of a long chain of or.

- First what you do not want: `tcp.port in {80, 443}`. Then turn it round, and keep only TCP.
- `tcp && !(tcp.port in {80, 443})`

**Answer:** `66`

### 6. How many requests to the intranet are about berths? The address of the page contains `berth`

Texts can be searched, too. `contains` is satisfied with a part of the text.

- The field for the address of the page is `http.request.uri`.
- `http.request.uri contains "berth"`

**Answer:** `5`

### 7. How many DNS **questions** are about names that end in `.example`, so names outside of the company?

With a regular expression you describe a pattern: how a name begins, how it ends, what may stand in between.

- The end of a text is `$`: `dns.qry.name matches "example$"`
- Only questions: add `dns.flags.response == 0`.

**Answer:** `20`

### 8. Show the first packet of every TCP connection: SYN is set, ACK is not. How many are there?

Type `tcp.flags.syn` once without a value, and look at the number. Then with it. You will not forget this again.

- A bit is compared with 1 or 0.
- `tcp.flags.syn == 1 && tcp.flags.ack == 0`

**Answer:** `66`

## Special questions

### 9. Which computer has a network card whose address begins with `a4:83:e7`? Filter for the first three bytes of the sender

The first three bytes of a MAC address belong to the maker of the card. With square brackets you cut them out of the field.

- `[0:3]` means: begin at place 0, take 3 bytes.
- `eth.src[0:3] == a4:83:e7`

**Answer:** `10.20.4.44`

### 10. How many packets were recorded from 09:05:00 on, and before 09:10:00, on 1 December 2026?

Somebody says "it was shortly after nine". With a filter for the time you see only these minutes, but keep the whole recording.

- The field is `frame.time`. The value is a text with date and time.
- `frame.time >= "2026-12-01 09:05:00" && frame.time < "2026-12-01 09:10:00"`

**Answer:** `253`

### 11. One ping got no answer. The viewer adds the field `icmp.resp_in` to every question that was answered. Which computer sent the one without it?

The viewer connects question and answer. A question without the note "reply in" was never answered. With this trick you find lost packets among thousands.

- Questions have `icmp.type == 8`. The unanswered ones do not have the field `icmp.resp_in`.
- `icmp.type == 8 && !icmp.resp_in`

**Answer:** `10.20.4.45`

### 12. The field `http.time` holds how long the server needed for an answer. One page needed **more than 8 milliseconds**. Which one?

"The intranet is slow" is a feeling. `http.time` is a number. The viewer measures from the request to the answer, for every page.

- `http.time > 0.008`. The field counts in seconds, so 8 milliseconds are 0.008.
- Choose the line that is left, open Hypertext Transfer Protocol, and look for Request URI at the end.

**Answer:** `/tides`

### 13. The filter for new connections is worth keeping. Make a **filter button** of it

This filter answers the question who wanted to talk to whom. You will use it in every one of the next labs, and in daily work, too.

- Click the plus sign behind it, and give the button a short name, for example `New`.
